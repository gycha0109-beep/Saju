import {createHash} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {mkdirSync,writeFileSync,readFileSync,existsSync,statSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';
import {openNativeGraph,MAX_DELIVERY_BYTES} from './expert-v11-service-delivery.mjs';

const ENCODING='native-object-graph-ndjson-v1';
const sha=b=>createHash('sha256').update(b).digest('hex');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const bytes=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const hex=/^[a-f0-9]{64}$/;

// Preorder identity assignment identical to the original native graph encoder.
// Only references to original objects are retained, not a second graph of token objects.
function indexNativeGraph(value,{sortKeys=true}={}){
 const keys=v=>sortKeys?Object.keys(v).sort():Object.keys(v);
 const seen=new WeakMap(),objects=[];
 function visit(v){
  if(v===null||typeof v!=='object'||seen.has(v))return;
  seen.set(v,objects.length);objects.push(v);
  if(Array.isArray(v)){for(let i=0;i<v.length;i++)if(Object.hasOwn(v,i))visit(v[i]);}
  else if(v instanceof Date){/* Date has no child tokens. */}
  else if(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null){for(const k of keys(v))visit(v[k]);}
  else throw TypeError('Unsupported native graph object '+v.constructor?.name);
 }
 function token(v){
  if(v===undefined)return ['undefined'];
  if(v===null||typeof v==='string'||typeof v==='boolean')return ['scalar',v];
  if(typeof v==='number')return ['number',Object.is(v,-0)?'-0':String(v)];
  if(typeof v!=='object'||!seen.has(v))throw TypeError('Unsupported native graph value');
  return ['ref',seen.get(v)];
 }
 visit(value);
 const header={encoding:ENCODING,version:'native-object-graph-v1',root:token(value),nodeCount:objects.length};
 function getNode(i){
  check(Number.isSafeInteger(i)&&i>=0&&i<objects.length,'INVALID_NODE_ID');
  const v=objects[i];
  if(Array.isArray(v))return ['array',Array.from({length:v.length},(_,j)=>Object.hasOwn(v,j)?token(v[j]):['hole'])];
  if(v instanceof Date)return ['date',v.toISOString()];
  return ['object',keys(v).map(k=>[k,token(v[k])])];
 }
 function* lines(){
  yield JSON.stringify(header)+'\n';
  for(let i=0;i<objects.length;i++)yield JSON.stringify(getNode(i))+'\n';
 }
 return {header,getNode,lines};
}
export function* nativeGraphLines(value,options){yield* indexNativeGraph(value,options).lines()}

/** Calculate the existing exact graph digest without materializing the archive.
 * The original computed values remain request-local, and getNode encodes only
 * the node being read. No raw archive bytes or compressed files are retained. */
export function openEphemeralNativeGraph(value){
 const indexed=indexNativeGraph(value),h=createHash('sha256');
 let byteLength=0;
 for(const line of indexed.lines()){h.update(line,'utf8');byteLength+=Buffer.byteLength(line,'utf8')}
 const graph=openNativeGraph({version:indexed.header.version,root:indexed.header.root,getNode:indexed.getNode});
 return {graph,hash:h.digest('hex'),byteLength,nodeCount:indexed.header.nodeCount};
}

export function* nativeArchiveChunks(value){
 let lines=[],length=0;
 for(const line of nativeGraphLines(value)){const n=Buffer.byteLength(line);if(lines.length&&length+n>1024*1024){yield Buffer.from(lines.join(''),'utf8');lines=[];length=0}lines.push(line);length+=n}
 if(lines.length)yield Buffer.from(lines.join(''),'utf8');
}
function writeNew(path,data){writeFileSync(path,data,{flag:'wx',mode:0o600})}
export function encodeStoredArchive(value,directory,observe=()=>{},options={}){
 mkdirSync(directory,{recursive:false,mode:0o700});
 const descriptors=[];let lines=[],length=0,total=0,compressedBytes=0;
 const h=createHash('sha256');
 function flush(){
  if(!lines.length)return;
  const part=Buffer.from(lines.join(''),'utf8'),z=gzipSync(part,{level:1}),name='part-'+descriptors.length+'.gz';
  writeNew(join(directory,name),z);
  descriptors.push({name,length:part.length,compressedLength:z.length,sha256:sha(part),lineCount:lines.length});
  h.update(part);total+=part.length;compressedBytes+=z.length;lines=[];length=0;
 }
 for(const line of nativeGraphLines(value,options)){
  const n=Buffer.byteLength(line);if(length+n>1024*1024)flush();lines.push(line);length+=n;
  if(descriptors.length===1&&lines.length===1)observe('stored-first-part');
 }
 flush();
 const manifest={version:'service-archive-storage-v1',encoding:ENCODING,byteLength:total,compressedBytes,sha256:h.digest('hex'),descriptors};
 writeNew(join(directory,'archive.json'),JSON.stringify(manifest));
 observe('stored-archive-written');
 return openStoredArchive(directory);
}
export function openStoredArchive(directory){
 const m=JSON.parse(readFileSync(join(directory,'archive.json'),'utf8'));
 check(m.version==='service-archive-storage-v1'&&m.encoding===ENCODING&&Array.isArray(m.descriptors)&&m.descriptors.length>0&&Number.isSafeInteger(m.byteLength)&&m.byteLength>0&&hex.test(m.sha256),'INVALID_STORED_ARCHIVE');
 let size=0,compressed=0;
 for(const [i,d] of m.descriptors.entries()){
  check(d.name==='part-'+i+'.gz'&&Number.isSafeInteger(d.length)&&d.length>0&&Number.isSafeInteger(d.compressedLength)&&d.compressedLength>0&&Number.isSafeInteger(d.lineCount)&&d.lineCount>0&&hex.test(d.sha256),'INVALID_ARCHIVE_DESCRIPTOR');size+=d.length;compressed+=d.compressedLength;
 }
 check(size===m.byteLength&&compressed===m.compressedBytes,'STORED_ARCHIVE_SIZE');
 function readPart(i){
  const d=m.descriptors[i];check(d,'INVALID_ARCHIVE_PART_INDEX');
  const f=join(directory,d.name);check(statSync(f).size===d.compressedLength,'COMPRESSED_SIZE_MISMATCH');
  const b=gunzipSync(readFileSync(f),{maxOutputLength:d.length});
  check(b.length===d.length&&sha(b)===d.sha256&&b.at(-1)===10,'STORED_ARCHIVE_PART_INTEGRITY');return b;
 }
 return {encoding:ENCODING,byteLength:m.byteLength,compressedBytes:m.compressedBytes,storage:'disk-gzip-v1',partCount:m.descriptors.length,readPart,manifest:m};
}
export function* archiveParts(raw){
 if(Array.isArray(raw.parts)){yield* raw.parts;return}
 check(['disk-gzip-v1','packet-archive-v1'].includes(raw.storage)&&Number.isSafeInteger(raw.partCount)&&raw.partCount>0&&typeof raw.readPart==='function','INVALID_STORED_ARCHIVE');
 for(let i=0;i<raw.partCount;i++)yield raw.readPart(i);
}

// Index line ranges once, never parse or retain every native node.
// Re-read cached pages only after checking their digest from the authenticated scan.
export function openPagedNativeGraph(raw,expectedHash,{cacheBytes=64*1024*1024}={}){
 const pages=[],cache=new Map();let header,nodeCount=0,total=0,cached=0,part=0;
 const h=createHash('sha256');
 for(const b of archiveParts(raw)){
  check(Buffer.isBuffer(b)&&b.length>0&&b.at(-1)===10,'ARCHIVE_FRAME_BOUNDARY');
  h.update(b);total+=b.length;
  let start=0;
  if(part===0){const e=b.indexOf(10);header=JSON.parse(b.subarray(0,e).toString('utf8'));check(header.encoding===ENCODING&&header.version==='native-object-graph-v1'&&Number.isSafeInteger(header.nodeCount)&&header.nodeCount>=0,'INVALID_ARCHIVE_HEADER');start=e+1;}
  let count=0,pos=start;
  while(pos<b.length){const end=b.indexOf(10,pos);check(end>=pos,'ARCHIVE_LINE_BOUNDARY');count++;pos=end+1}
  if(count)pages.push({part,first:nodeCount,end:nodeCount+count,start,hash:sha(b),length:b.length});
  nodeCount+=count;part++;
 }
 const hash=h.digest('hex');check(header&&nodeCount===header.nodeCount&&total===raw.byteLength&&(!expectedHash||hash===expectedHash),'ARCHIVE_INTEGRITY');
 function getNode(i){
  check(Number.isSafeInteger(i)&&i>=0&&i<nodeCount,'INVALID_NODE_ID');
  let low=0,high=pages.length-1;
  while(low<=high){const mid=(low+high)>>>1,p=pages[mid];if(i<p.first)high=mid-1;else if(i>=p.end)low=mid+1;else{
   let c=cache.get(mid);
   if(!c){
    const b=Array.isArray(raw.parts)?raw.parts[p.part]:raw.readPart(p.part);
    check(b.length===p.length&&sha(b)===p.hash,'ARCHIVE_PART_CHANGED');
    const lines=b.toString('utf8',p.start).split('\n');lines.pop();check(lines.length===p.end-p.first,'ARCHIVE_PAGE_COUNT');
    c={lines,nodes:new Map(),cost:b.length*4};
    while(cache.size&&cached+c.cost>cacheBytes){const first=cache.keys().next().value;cached-=cache.get(first).cost;cache.delete(first)}
    cache.set(mid,c);cached+=c.cost;
   }else{cache.delete(mid);cache.set(mid,c)}
   const k=i-p.first;if(!c.nodes.has(k))c.nodes.set(k,JSON.parse(c.lines[k]));return c.nodes.get(k)
  }}
  throw Error('NATIVE_NODE_NOT_FOUND');
 }
 return {hash,graph:openNativeGraph({version:header.version,root:header.root,nodeCount,getNode}),stats:()=>({pages:pages.length,cachePages:cache.size,cacheEstimatedBytes:cached})};
}

// Private, request-scoped content addressed packet store. All reads are rehashed by v3 reader.
export class DiskPacketMap{
 constructor(directory,{create=false}={}){
  this.directory=directory;
  if(create)mkdirSync(directory,{recursive:false,mode:0o700});
  this.ids=new Set();
  if(!create){
   const m=JSON.parse(readFileSync(join(directory,'packets.json'),'utf8'));
   check(Array.isArray(m)&&m.every(h=>typeof h==='string'&&hex.test(h))&&new Set(m).size===m.length,'INVALID_PACKET_INDEX');
   this.ids=new Set(m);
  }
 }
 get size(){return this.ids.size}
 path(h){check(typeof h==='string'&&hex.test(h),'INVALID_PACKET_HASH');return join(this.directory,h+'.json')}
 set(h,v){check(bytes(v)<=MAX_DELIVERY_BYTES,'PHYSICAL_PACKET_OVER_LIMIT');if(!this.ids.has(h)){writeNew(this.path(h),JSON.stringify(v));this.ids.add(h)}return this}
 has(h){return this.ids.has(h)&&existsSync(this.path(h))}
 get(h){if(!this.has(h))return undefined;const p=this.path(h);check(statSync(p).size<=MAX_DELIVERY_BYTES,'PHYSICAL_PACKET_OVER_LIMIT');return JSON.parse(readFileSync(p,'utf8'))}
 keys(){return this.ids.keys()}
 *values(){for(const h of this.ids)yield this.get(h)}
 *entries(){for(const h of this.ids)yield [h,this.get(h)]}
 [Symbol.iterator](){return this.entries()}
 seal(){const p=join(this.directory,'packets.json');writeNew(p+'.tmp',JSON.stringify([...this.ids]));renameSync(p+'.tmp',p)}
}

// Exact JSON.stringify sorted-key digest, emitted in bounded pieces.
// Canonical object property order retains ECMAScript array-index ordering.
export function hashCanonicalJson(value){
 const h=createHash('sha256'),ancestors=new Set();let parts=[],length=0;
 function flush(){if(parts.length){h.update(parts.join(''),'utf8');parts=[];length=0}}
 function emit(s){if(length+s.length>262144)flush();parts.push(s);length+=s.length}
 function normalized(v,key){return v&&typeof v==='object'&&typeof v.toJSON==='function'?v.toJSON(key):v}
 const index=k=>/^(0|[1-9]\d*)$/.test(k)&&Number(k)<4294967295;
 const absent=v=>v===undefined||typeof v==='function'||typeof v==='symbol';
 function visit(v){
  if(v===null||typeof v!=='object'){const json=JSON.stringify(v);check(json!==undefined,'INVALID_CANONICAL_VALUE');emit(json);return}
  check(!ancestors.has(v),'CYCLIC_CANONICAL_VALUE');ancestors.add(v);
  if(Array.isArray(v)){
   emit('[');for(let i=0;i<v.length;i++){if(i)emit(',');const x=normalized(v[i],String(i));visit(absent(x)?null:x)}emit(']');
  }else{
   const keys=Object.keys(v),ordered=[...keys.filter(index),...keys.filter(k=>!index(k)).sort()];
   emit('{');let first=true;
   for(const k of ordered){const x=normalized(v[k],k);if(absent(x))continue;if(!first)emit(',');first=false;emit(JSON.stringify(k));emit(':');visit(x)}
   emit('}');
  }
  ancestors.delete(v);
 }
 visit(normalized(value,''));flush();return h.digest('hex');
}
