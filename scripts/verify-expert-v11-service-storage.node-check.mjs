import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildNativeGraph} from './expert-v11-service-handoff.mjs';
import {nativeGraphLines,encodeStoredArchive,openStoredArchive,openPagedNativeGraph,hashCanonicalJson,DiskPacketMap} from './expert-v11-service-storage.mjs';
import {encodeServiceArchive,hashServiceArchive,createPacketTransport,MAX_DELIVERY_BYTES} from './expert-v11-service-delivery-v3.mjs';
const hash=v=>createHash('sha256').update(v).digest('hex');
const legacyCanonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
test('native graph streaming preserves exact old node identity, holes, Unicode and byte stream',()=>{
 const shared={text:'한글😀'.repeat(60000),undefinedValue:undefined,n:-0,date:new Date('2026-12-01T00:00:00Z')};
 const value={z:shared,a:[undefined,shared,undefined,NaN],cycle:null,'10':1,'2':2};value.cycle=value;delete value.a[0];
 const graph=buildNativeGraph(value);
 const expected=[JSON.stringify({encoding:'native-object-graph-ndjson-v1',version:graph.version,root:graph.root,nodeCount:graph.nodes.length}),...graph.nodes.map(n=>JSON.stringify(n))].join('\n')+'\n';
 assert.equal([...nativeGraphLines(value)].join(''),expected);
 const dir=mkdtempSync(join(tmpdir(),'expert-storage-codec-'));
 try{
  const raw=encodeStoredArchive(value,join(dir,'archive'));
  assert.equal(hashServiceArchive(raw),hashServiceArchive(encodeServiceArchive(value)));
  const {graph:g}=openPagedNativeGraph(openStoredArchive(join(dir,'archive')),hash(expected));
  const replay=g.decode(g.rootField([]));assert.equal(replay.cycle,replay);assert.equal(replay.a[1],replay.z);assert.equal(0 in replay.a,false);assert.equal(replay.z.text,shared.text);assert(Object.is(replay.z.n,-0));assert.equal(replay.z.date.toISOString(),shared.date.toISOString());
  const file=join(dir,'archive','part-0.gz'),original=readFileSync(file);writeFileSync(file,Buffer.concat([original,Buffer.from('x')]));
  assert.throws(()=>openPagedNativeGraph(openStoredArchive(join(dir,'archive')),hash(expected)));
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('streaming source digest matches v3 canonical JSON including sparse arrays and numeric keys',()=>{
 const v={z:undefined,a:[undefined,undefined,NaN,-0,{z:'한글😀',a:4}],date:new Date('2026-12-01T00:00:00Z'),'10':1,'2':2,'01':3};
 delete v.a[0];assert.equal(hashCanonicalJson(v),hash(legacyCanonical(v)));
 const large={rows:Array.from({length:1000},(_,i)=>({id:i,text:'근거😀'.repeat(100),refs:['b','a']}))};
 assert.equal(hashCanonicalJson(large),hash(legacyCanonical(large)));
 const dir=mkdtempSync(join(tmpdir(),'expert-source-order-'));try{const raw=encodeStoredArchive(large,join(dir,'source'),()=>{},{sortKeys:false});const {graph}=openPagedNativeGraph(raw);const restored=graph.decode(graph.rootField([]));assert.equal(JSON.stringify(restored),JSON.stringify(large));assert.equal(hashCanonicalJson(restored),hashCanonicalJson(large))}finally{rmSync(dir,{recursive:true,force:true})}
});
test('disk packet store preserves physical packet set, bounds and missing packet detection',()=>{
 const dir=mkdtempSync(join(tmpdir(),'expert-packets-codec-'));
 try{
  const disk=new DiskPacketMap(join(dir,'packets'),{create:true}),mem=createPacketTransport(),stored=createPacketTransport(disk);
  const value={kind:'large',text:'한글😀'.repeat(60000),ids:Array.from({length:10000},(_,i)=>'id-'+i)};
  const a=mem.logical(value),b=stored.logical(value);assert.equal(a,b);const oldField=mem.archiveParts(encodeServiceArchive({response:{value}})),newField=stored.archiveValue({response:{value}});assert.equal(newField.root,oldField);assert.equal(newField.hash,hashServiceArchive(encodeServiceArchive({response:{value}})));disk.seal();
  const reopened=new DiskPacketMap(join(dir,'packets'));
  assert.deepEqual([...reopened.keys()].sort(),[...mem.packets.keys()].sort());
  for(const [id,p] of reopened){assert.deepEqual(p,mem.packets.get(id));assert(Buffer.byteLength(JSON.stringify(p))<=MAX_DELIVERY_BYTES)}
  assert.throws(()=>disk.set('f'.repeat(64),{text:'x'.repeat(MAX_DELIVERY_BYTES)}));
  rmSync(join(dir,'packets',b+'.json'));assert.equal(reopened.get(b),undefined);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
