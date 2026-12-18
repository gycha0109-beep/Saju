import {createHash,createPublicKey,sign,verify} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {gzipSync,gunzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import process from 'node:process';
import console from 'node:console';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {encodeStoredArchive,openStoredArchive,archiveParts as archivePartsIterator,openPagedNativeGraph,DiskPacketMap,hashCanonicalJson,nativeArchiveChunks} from './expert-v11-service-storage.mjs';
import {executeUnsignedExpertSource,verifySourceStructure,buildNativeGraph} from './expert-v11-service-handoff.mjs';
import {buildPacketSet,createPacketReader,graphFieldToken,selectedRefs,openNativeGraph,MAX_DELIVERY_BYTES} from './expert-v11-service-delivery.mjs';
import {expertProductChapterRegistry} from '../dist/reading/expert-reading-registry.js';

export const SERVICE_DELIVERY_VERSION='myeongha-expert-v11-service-delivery-v3';
export const SERVICE_REQUEST_VERSION='myeongha-expert-v11-service-request-v1';
export const SERVICE_FIELD_VERSION='myeongha-expert-v11-service-field-v1';
export const SERVICE_MAX_MONTHS=120;
export {MAX_DELIVERY_BYTES};
const DOMAIN='myeongha/saju/expert-v11/service-delivery/v3\0';
const FIELD_DOMAIN='myeongha/saju/expert-v11/service-field/v1\0';
const AUTH_DOMAIN='myeongha/saju/expert-v11/service-request/v1\0';
const hex=/^[a-f0-9]{64}$/;
const ref=/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const bytes=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const canonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const rawDigest=v=>createHash('sha256').update(v).digest('hex');
const digest=v=>rawDigest(canonical(v));
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const registry=expertProductChapterRegistry();
function profile(stage){if(process.env.MYEONGHA_DELIVERY_PROFILE==='1'){const m=process.memoryUsage();console.log('PROFILE',JSON.stringify({stage,ms:performance.now(),rss:m.rss,heap:m.heapUsed,external:m.external,maxRSSKiB:process.resourceUsage().maxRSS}))}}
const exact=(v,required,optional=[])=>{check(v&&typeof v==='object'&&!Array.isArray(v)&&required.every(k=>Object.hasOwn(v,k))&&Object.keys(v).every(k=>required.includes(k)||optional.includes(k)),'INVALID_CONTRACT_SHAPE')};
const instant=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const validRef=v=>typeof v==='string'&&ref.test(v);
const publicKey=k=>k?.type==='public'&&k.asymmetricKeyType==='ed25519';
const privateKey=k=>k?.type==='private'&&k.asymmetricKeyType==='ed25519';
const signature=(domain,payload,key)=>sign(null,Buffer.from(domain+digest(payload)),key).toString('base64url');
const verifySignature=(domain,payload,sig,key)=>typeof sig==='string'&&/^[A-Za-z0-9_-]{86}$/.test(sig)&&verify(null,Buffer.from(domain+digest(payload)),key,Buffer.from(sig,'base64url'));
function validatePerson(p,target=false){
 exact(p,['personRef','birthRevisionId','birth',...(target?['relationshipContext']:[])]);
 check(validRef(p.personRef)&&validRef(p.birthRevisionId),'INVALID_PERSON_BINDING');
 const b=p.birth;exact(b,['calendarType','date','time','sexForTraditionalCalculation'],['isLeapMonth']);
 check(['solar','lunar'].includes(b.calendarType)&&['male','female','unspecified'].includes(b.sexForTraditionalCalculation),'INVALID_BIRTH_INPUT');
 exact(b.date,['year','month','day']);const {year,month,day}=b.date;
 check(Number.isInteger(year)&&year>=1900&&year<=2100&&Number.isInteger(month)&&month>=1&&month<=12&&Number.isInteger(day)&&day>=1&&day<=31,'INVALID_BIRTH_DATE');
 if(b.calendarType==='solar')check(new Date(Date.UTC(year,month-1,day)).toISOString().slice(0,10)===String(year)+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')&&!Object.hasOwn(b,'isLeapMonth'),'INVALID_SOLAR_BIRTH');
 else check(typeof b.isLeapMonth==='boolean','UNKNOWN_LUNAR_LEAP');
 if(b.time?.known===true){exact(b.time,['known','hour','minute']);check(Number.isInteger(b.time.hour)&&b.time.hour>=0&&b.time.hour<24&&Number.isInteger(b.time.minute)&&b.time.minute>=0&&b.time.minute<60,'INVALID_BIRTH_TIME')}
 else {exact(b.time,['known']);check(b.time.known===false,'INVALID_BIRTH_TIME')}
}
export function validateServiceRequest(q){
 exact(q,['version','mode','requestId','attemptId','requesterRef','referenceDateTime','period','subject','domains','chapters'],['target']);
 check(q.version===SERVICE_REQUEST_VERSION&&q.mode==='isolated_service_delivery'&&[q.requestId,q.attemptId,q.requesterRef].every(validRef)&&instant(q.referenceDateTime),'INVALID_SERVICE_REQUEST');
 exact(q.period,['startMonth','monthCount']);exact(q.period.startMonth,['year','month']);
 const {year,month}=q.period.startMonth,n=q.period.monthCount;
 check(Number.isInteger(year)&&year>=1801&&year<=2299&&Number.isInteger(month)&&month>=1&&month<=12&&Number.isInteger(n)&&n>=1&&n<=SERVICE_MAX_MONTHS&&year*12+month-1+n<=2300*12,'INVALID_SERVICE_PERIOD');
 validatePerson(q.subject);
 if(q.target){validatePerson(q.target,true);check(q.target.personRef!==q.subject.personRef&&q.target.birthRevisionId!==q.subject.birthRevisionId&&['married_couple','romantic_partner','friend','family','colleague','unspecified'].includes(q.target.relationshipContext),'INVALID_PAIR_BINDING')}
 check(Array.isArray(q.chapters)&&q.chapters.length>0&&new Set(q.chapters).size===q.chapters.length&&q.chapters.every(id=>registry.some(c=>c.id===id)),'INVALID_PRODUCT_SCOPE');
 const domains=[...new Set(q.chapters.map(id=>registry.find(c=>c.id===id).domain))];
 check(Array.isArray(q.domains)&&new Set(q.domains).size===q.domains.length&&q.domains.length===domains.length&&domains.every(d=>q.domains.includes(d)),'INVALID_DOMAIN_SCOPE');
 return true;
}
function validateTrust(t){
 check(t?.mode==='isolated_test_only'&&validRef(t.issuer)&&validRef(t.audience)&&validRef(t.keyId)&&validRef(t.requestAuthorityId)&&validRef(t.requestKeyId)&&/^[a-f0-9]{40}$/.test(t.engineCommit)&&t.engineVersion==='expert-v11-product-integration.1'&&publicKey(t.verificationKey)&&publicKey(t.requestVerificationKey)&&!t.verificationKey.equals(t.requestVerificationKey),'INVALID_SERVICE_TRUST');
}
function assertRuntime(t){
 const cwd=dirname(fileURLToPath(import.meta.url));
 const git=(...args)=>execFileSync("git",["-C",cwd,...args],{encoding:"utf8",timeout:10000}).trim();
 check(git("rev-parse","HEAD")===t.engineCommit,"RUNTIME_COMMIT_MISMATCH");
 check(!git("status","--porcelain","--untracked-files=normal","--","../src","../package.json","../package-lock.json","expert-v11-service-handoff.mjs","expert-v11-service-delivery.mjs","expert-v11-service-delivery-v3.mjs","expert-v11-service-storage.mjs"),"RUNTIME_SOURCE_DIRTY");
}
function claims(q,t){return {version:SERVICE_REQUEST_VERSION,authority:'isolated_test_only',issuer:t.requestAuthorityId,audience:t.issuer,keyId:t.requestKeyId,engineCommit:t.engineCommit,engineVersion:t.engineVersion,requestId:q.requestId,attemptId:q.attemptId,requestHash:digest(q),officialIssueAuthorized:false,maySell:false}}
export function authorizeServiceRequest(q,t,key){
 validateServiceRequest(q);validateTrust(t);
 check(privateKey(key)&&createPublicKey(key).equals(t.requestVerificationKey),'WRONG_REQUEST_KEY');
 const payload=claims(q,t);return {payload,signature:signature(AUTH_DOMAIN,payload,key)};
}
export function verifyServiceAuthorization(q,t,a){
 try{validateServiceRequest(q);validateTrust(t);return digest(a.payload)===digest(claims(q,t))&&verifySignature(AUTH_DOMAIN,a.payload,a.signature,t.requestVerificationKey)}catch{return false}
}

// Every physical packet, including index nodes and split scalar values, is <=128 KiB.
// The content-addressed tree is independent from the old logical packet layout.
const CHUNK=90*1024,FANOUT=256;
export function createPacketTransport(packets=new Map()){
 function put(v){check(bytes(v)<=MAX_DELIVERY_BYTES,'PHYSICAL_PACKET_OVER_LIMIT');const h=digest(v);packets.set(h,v);return h}
 function tree(items,kind){
  let layer=[];for(let i=0;i<items.length;i+=FANOUT)layer.push(put({kind:kind+'-leaf',items:items.slice(i,i+FANOUT)}));
  if(!layer.length)layer.push(put({kind:kind+'-leaf',items:[]}));
  while(layer.length>1){const next=[];for(let i=0;i<layer.length;i+=FANOUT)next.push(put({kind:kind+'-branch',children:layer.slice(i,i+FANOUT)}));layer=next}
  return layer[0];
 }
 function blob(value){
  const raw=Buffer.isBuffer(value)?value:Buffer.from(JSON.stringify(value),'utf8');
  const chunks=[];for(let i=0;i<raw.length;i+=CHUNK)chunks.push(put({kind:'bytes',base64:raw.subarray(i,i+CHUNK).toString('base64')}));
  return put({kind:'blob',length:raw.length,sha256:rawDigest(raw),chunks:tree(chunks,'chunks')});
 }
 function logical(v){
  const direct={kind:'logical',value:v};
  if(bytes(direct)<=MAX_DELIVERY_BYTES)return put(direct);
  const raw=Buffer.from(JSON.stringify(v),'utf8'),z=gzipSync(raw,{level:1});
  return z.length<raw.length?put({kind:'logical-gzip',root:blob(z),length:raw.length,sha256:rawDigest(raw)}):blob(raw);
 }
 function indexRefs(map){return tree([...map].sort(([a],[b])=>a.localeCompare(b)),'index')}
 function index(map){return indexRefs(new Map([...map].map(([h,v])=>[h,logical(v)])))}
 function archiveParts(raw){const ids=[];for(const part of archivePartsIterator(raw))ids.push(blob(part));return put({kind:'archive-parts',encoding:raw.encoding,byteLength:raw.byteLength,sha256:hashServiceArchive(raw),parts:tree(ids,'archive-parts')})}
 function archiveValue(value){const h=createHash('sha256'),ids=[];let byteLength=0;for(const part of nativeArchiveChunks(value)){h.update(part);byteLength+=part.length;ids.push(blob(part))}const hash=h.digest('hex');return {hash,root:put({kind:'archive-parts',encoding:ARCHIVE_ENCODING,byteLength,sha256:hash,parts:tree(ids,'archive-parts')})}}
 return {packets,put,blob,logical,index,indexRefs,archiveParts,archiveValue,readOwnBlob:root=>openTransport(h=>packets.get(h)).blob(root)};
}
function openTransport(read){
 const visited=new Set();
 function packet(h){check(typeof h==='string'&&hex.test(h),'INVALID_PACKET_HASH');const v=read(h);check(v&&digest(v)===h&&bytes(v)<=MAX_DELIVERY_BYTES,'PACKET_MISSING_OR_TAMPERED');visited.add(h);return v}
 function* tree(h,kind,ancestors=new Set()){
  check(!ancestors.has(h),'PACKET_CYCLE');const p=packet(h);const next=new Set(ancestors).add(h);
  if(p.kind===kind+'-leaf'){check(Array.isArray(p.items)&&p.items.length<=FANOUT,'INVALID_LEAF');yield* p.items}
  else {check(p.kind===kind+'-branch'&&Array.isArray(p.children)&&p.children.length>0&&p.children.length<=FANOUT,'INVALID_BRANCH');for(const child of p.children)yield* tree(child,kind,next)}
 }
 function blob(h){
  const p=packet(h);check(p.kind==='blob'&&Number.isSafeInteger(p.length)&&p.length>=0&&hex.test(p.sha256),'INVALID_BLOB');
  const parts=[];let len=0;
  for(const id of tree(p.chunks,'chunks')){const c=packet(id);check(c.kind==='bytes'&&typeof c.base64==='string','INVALID_CHUNK');const b=Buffer.from(c.base64,'base64');check(b.toString('base64')===c.base64&&b.length<=CHUNK,'INVALID_CHUNK_ENCODING');len+=b.length;check(len<=p.length,'BLOB_LENGTH_MISMATCH');parts.push(b)}
  const raw=Buffer.concat(parts);check(raw.length===p.length&&rawDigest(raw)===p.sha256,'BLOB_INTEGRITY');return raw;
 }
 function logical(h){const p=packet(h);if(p.kind==='logical')return p.value;if(p.kind==='logical-gzip'){check(Number.isSafeInteger(p.length)&&p.length>0,'INVALID_LOGICAL_LENGTH');const raw=gunzipSync(blob(p.root),{maxOutputLength:p.length});check(raw.length===p.length&&rawDigest(raw)===p.sha256,'LOGICAL_INTEGRITY');return JSON.parse(raw.toString('utf8'))}return JSON.parse(blob(h).toString('utf8'))}
 function index(root){const map=new Map();for(const row of tree(root,'index')){check(Array.isArray(row)&&row.length===2&&hex.test(row[0])&&hex.test(row[1])&&!map.has(row[0]),'INVALID_INDEX');map.set(...row)}return map}
 function archiveParts(h){const p=packet(h);check(p.kind==='archive-parts'&&p.encoding===ARCHIVE_ENCODING&&Number.isSafeInteger(p.byteLength)&&p.byteLength>0&&hex.test(p.sha256),'INVALID_ARCHIVE_PARTS');const ids=[...tree(p.parts,'archive-parts')];return {encoding:p.encoding,byteLength:p.byteLength,storage:'packet-archive-v1',partCount:ids.length,readPart:i=>blob(ids[i]),sha256:p.sha256}}
 return {packet,blob,logical,index,visited,archiveParts};
}

// Length-bounded, line-framed native graph. Native nodes and token IDs are unchanged.
// Unlike a single JSON string, the archive can exceed V8's maximum string length.
const ARCHIVE_ENCODING='native-object-graph-ndjson-v1';
export function encodeServiceArchive(value){
 profile('native-graph-start');const g=buildNativeGraph(value);profile('native-graph-built');const parts=[];let lines=[],length=0,total=0;
 function flush(){if(lines.length){const b=Buffer.from(lines.join(''),'utf8');parts.push(b);total+=b.length;lines=[];length=0}}
 function line(v){const s=JSON.stringify(v)+'\n',n=Buffer.byteLength(s);if(length+n>1024*1024)flush();lines.push(s);length+=n}
 line({encoding:ARCHIVE_ENCODING,version:g.version,root:g.root,nodeCount:g.nodes.length});
 for(const node of g.nodes)line(node);
 flush();profile('archive-serialized');return {encoding:ARCHIVE_ENCODING,parts,byteLength:total};
}
export function hashServiceArchive(raw){
 check(raw?.encoding===ARCHIVE_ENCODING&&Number.isSafeInteger(raw.byteLength)&&raw.byteLength>0,'INVALID_ARCHIVE');
 const h=createHash('sha256');let n=0;
 for(const part of archivePartsIterator(raw)){check(Buffer.isBuffer(part)&&part.length>0,'INVALID_ARCHIVE_PART');h.update(part);n+=part.length}
 check(n===raw.byteLength,'ARCHIVE_LENGTH_MISMATCH');return h.digest('hex');
}
export function decodeServiceArchive(raw){
 if(raw.storage==='disk-gzip-v1')return openPagedNativeGraph(raw).graph;
 hashServiceArchive(raw);
 let header=null;const nodes=[];
 for(const part of raw.parts){
  check(part.at(-1)===10,'ARCHIVE_FRAME_BOUNDARY');
  const lines=part.toString('utf8').split('\n');lines.pop();
  for(const s of lines){const v=JSON.parse(s);if(header===null){header=v;check(v.encoding===ARCHIVE_ENCODING&&v.version==='native-object-graph-v1'&&Number.isSafeInteger(v.nodeCount)&&v.nodeCount>=0,'INVALID_ARCHIVE_HEADER')}else nodes.push(v)}
 }
 check(header&&nodes.length===header.nodeCount,'ARCHIVE_NODE_COUNT_MISMATCH');profile('archive-decoded');return openNativeGraph({version:header.version,root:header.root,nodes});
}

function sourcePayload(q,t,a,source,archiveDigest){
 return {version:SERVICE_DELIVERY_VERSION,authority:'isolated_test_only',issuer:t.issuer,audience:t.audience,keyId:t.keyId,engineCommit:t.engineCommit,engineVersion:t.engineVersion,requestId:q.requestId,attemptId:q.attemptId,requestHash:digest(q),authorizationHash:digest(a),nativeGraphHash:archiveDigest??hashServiceArchive(source.raw),readerSourceHash:hashCanonicalJson(source.readerSource),officialIssueAuthorized:false,productReleaseAuthorized:false,maySell:false,mayGenerateNewMeaning:false};
}

function verifyPeriodProjection(source,graph){
 const periods=source.readerSource.periods;
 check(periods.length===source.readerSource.charts.length,'PERIOD_PERSON_COUNT');
 for(const [i,p] of periods.entries()){
  const chart=source.readerSource.charts[i],chronology=graph.rootField([i===0?'subjectChronology':'targetChronology']);
  check(p.personRef===chart.personRef&&p.snapshotId===chart.snapshotId&&digest(graph.decode(graph.child(chronology,'request')))===digest(p.requestedInterval),'NATIVE_PERIOD_BINDING');
  const scenarios=graph.list(graph.child(chronology,'scenarios'));
  check(scenarios.length===p.scenarios.length,'NATIVE_SCENARIO_COUNT');
  for(const [j,s] of p.scenarios.entries()){
   const native=scenarios[j],claim=graph.child(native,'claim');
   const primary=graph.list(graph.child(native,'frames')),parents=graph.list(graph.child(native,'parentFrames'));
   check(s.scenarioRef===(graph.scalar(graph.child(claim,'scenarioRef'))??null)&&s.chronologyClaimId===graph.scalar(graph.child(claim,'claimId'))&&s.primaryCount===primary.length&&s.frames.length===primary.length+parents.length,'NATIVE_SCENARIO_BINDING');
   for(const [k,token] of [...primary,...parents].entries()){
    const f=graph.decode(token),projected={frameId:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,eligible:f.eligible,dayunKnown:f.dayunKnown,finalClaimId:f.finalClaimId,methodClaimIds:f.methodClaimIds,holdReasons:f.holdReasons,records:f.records};
    check(digest(projected)===digest(s.frames[k]),'NATIVE_FRAME_MISMATCH');
   }
   for(const [key,v] of Object.entries(s.series)){
    const token=graph.child(native,key);
    if(Array.isArray(v)){const list=graph.list(token);check(list.length===v.length,'NATIVE_SERIES_COUNT');for(let k=0;k<list.length;k++)check(digest(graph.decode(list[k]))===digest(v[k]),'NATIVE_SERIES_MISMATCH')}
    else check(digest(graph.decode(token))===digest(v),'NATIVE_SERIES_MISMATCH');
   }
  }
 }
}

function buildDelivery(source,{packetMap=new Map(),nativeGraph,archiveDigest}={}){
 const t=createPacketTransport(packetMap);
 const graph=nativeGraph??decodeServiceArchive(source.raw);
 const hash=archiveDigest??hashServiceArchive(source.raw);
 verifyPeriodProjection(source,graph);profile('period-projection-verified');
 const refs=new Map();
 const sink={set(h,v){if(!refs.has(h))refs.set(h,t.logical(v))}};
 const {directory,domainPackets,chapterPackets}=buildPacketSet(source.readerSource,undefined,{logical:true,nativeGraph:graph,archiveDigest:hash,packetSink:sink});
 profile('logical-packets-built');const directoryRoot=t.logical(directory),indexRoot=t.indexRefs(refs);profile('physical-packets-built');
 return {directoryRoot,indexRoot,packets:t.packets,domainPackets,chapterPackets,logicalPacketCount:refs.size};
}
/** Caller owns durable one-time attempt reservation. A second call with the same attempt must be rejected by the store. */
export async function generateServiceDelivery(q,t,a,signingKey,reserveAttempt){return generate(q,t,a,signingKey,reserveAttempt)}
export async function generateStoredServiceDelivery(q,t,a,signingKey,reserveAttempt,directory){check(typeof directory==="string"&&directory.length>0,"INVALID_STORAGE_DIRECTORY");return generate(q,t,a,signingKey,reserveAttempt,directory)}
async function generate(q,t,a,signingKey,reserveAttempt,directory){
 q=globalThis.structuredClone(q);a=globalThis.structuredClone(a);t={...t};
 check(verifyServiceAuthorization(q,t,a),'UNAUTHORIZED_SERVICE_REQUEST');
 check(privateKey(signingKey)&&createPublicKey(signingKey).equals(t.verificationKey),'WRONG_DELIVERY_KEY');
 assertRuntime(t);
 check(typeof reserveAttempt==='function'&&await reserveAttempt({requestId:q.requestId,attemptId:q.attemptId,requestHash:digest(q),requesterRef:q.requesterRef})===true,'ATTEMPT_REPLAY_OR_UNAVAILABLE');
 if(directory)mkdirSync(directory,{recursive:false,mode:0o700});
 const start=performance.now(),source=executeUnsignedExpertSource(q,{archiveEncoder:directory?v=>encodeStoredArchive(v,join(directory,'archive'),profile):encodeServiceArchive,serviceDetails:true,observe:profile});
 check(source.engineVersion===t.engineVersion&&verifySourceStructure(source.readerSource,q),'SOURCE_STRUCTURE_INVALID');
 const opened=directory?openPagedNativeGraph(source.raw,source.raw.manifest.sha256):null;
 const built=buildDelivery(source,opened?{packetMap:new DiskPacketMap(join(directory,'packets'),{create:true}),nativeGraph:opened.graph,archiveDigest:opened.hash}:{});
 const payload={...sourcePayload(q,t,a,source,opened?.hash),directoryRoot:built.directoryRoot,indexRoot:built.indexRoot};
 const receipt={payload,signature:signature(DOMAIN,payload,signingKey)};profile('receipt-signed');
 check(bytes(receipt)<=MAX_DELIVERY_BYTES,'RECEIPT_OVER_LIMIT');
 if(directory){const start=performance.now();built.packets.seal();encodeStoredArchive(source.readerSource,join(directory,'source'),stage=>profile('source-'+stage),{sortKeys:false});writeFileSync(join(directory,'receipt.json'),JSON.stringify(receipt),{flag:'wx',mode:0o600});profile('stored-delivery-sealed');profile('stored-persistence-'+Math.round(performance.now()-start)+'ms')}
 return {archive:{raw:source.raw,readerSource:source.readerSource},delivery:{receipt,packets:built.packets,domainPackets:built.domainPackets,chapterPackets:built.chapterPackets},metrics:{...source.metrics,deliveryMs:performance.now()-start-source.metrics.prepareMs-source.metrics.interpretMs-source.metrics.archiveMs,logicalPacketCount:built.logicalPacketCount}};
}
export function verifyServiceReceipt(receipt,q,t,a){
 try{
  if(!verifyServiceAuthorization(q,t,a))return false;
  const p=receipt.payload;
  return bytes(receipt)<=MAX_DELIVERY_BYTES&&p.version===SERVICE_DELIVERY_VERSION&&p.authority==='isolated_test_only'&&p.issuer===t.issuer&&p.audience===t.audience&&p.keyId===t.keyId&&p.engineCommit===t.engineCommit&&p.engineVersion===t.engineVersion&&p.requestId===q.requestId&&p.attemptId===q.attemptId&&p.requestHash===digest(q)&&p.authorizationHash===digest(a)&&[p.directoryRoot,p.indexRoot,p.nativeGraphHash,p.readerSourceHash].every(h=>hex.test(h))&&p.officialIssueAuthorized===false&&p.productReleaseAuthorized===false&&p.maySell===false&&p.mayGenerateNewMeaning===false&&verifySignature(DOMAIN,p,receipt.signature,t.verificationKey);
 }catch{return false}
}
function openInternal(receipt,q,t,a,read){
 receipt=globalThis.structuredClone(receipt);q=globalThis.structuredClone(q);a=globalThis.structuredClone(a);t={...t};
 check(verifyServiceReceipt(receipt,q,t,a),'UNVERIFIED_SERVICE_RECEIPT');
 const store=openTransport(read),p=receipt.payload;
 const directory=store.logical(p.directoryRoot),index=store.index(p.indexRoot);
 check(directory.archiveHash===p.nativeGraphHash&&directory.engineVersion===t.engineVersion&&directory.chapters.map(c=>c.id).join('|')===q.chapters.join('|')&&directory.charts.length===(q.target?2:1)&&directory.charts.every((c,i)=>c.personRef===(i?q.target:q.subject).personRef&&c.birthRevisionId===(i?q.target:q.subject).birthRevisionId&&c.role===(i?'target':'subject')&&c.referenceDateTime===q.referenceDateTime)&&directory.relationshipContext===(q.target?.relationshipContext??null)&&directory.constraints.researchOnly===true&&directory.constraints.officialIssueAuthorized===false&&directory.constraints.productReleaseAuthorized===false&&directory.constraints.maySell===false&&directory.constraints.mayGenerateNewMeaning===false,'DIRECTORY_SCOPE_MISMATCH');
 function packet(h){check(index.has(h),'UNAUTHORIZED_LOGICAL_PACKET');const v=store.logical(index.get(h));check(digest(v)===h,'LOGICAL_HASH_MISMATCH');return v}
 return {...makeScopedNativeReader(directory,packet,q),store,directory,index};
}
function makeScopedNativeReader(directory,packet,q){
 const reader=createPacketReader(directory,packet);
 const allowed=new Map();
 function allowedRef(chapterId,ref){if(!allowed.has(chapterId))allowed.set(chapterId,new Set(selectedRefs(reader,chapterId).map(digest)));check(allowed.get(chapterId).has(digest(ref)),'FIELD_OUTSIDE_SELECTED_CHAPTER')}
 function selectChapter(id){return reader.selectChapter(id)}
 function resolveMetadata(chapterId,ref){allowedRef(chapterId,ref);return reader.resolveMetadata(ref)}
 function periodFrames(role){
 const chart=directory.charts.find(x=>x.role===role);check(chart,'UNSELECTED_PERSON');
 const period=directory.periods.find(x=>x.personRef===chart.personRef&&x.snapshotId===chart.snapshotId);
 const {year,month}=q.period.startMonth;
 const expected={start:new Date(Date.UTC(year,month-1,1)-9*3600000).toISOString(),endExclusive:new Date(Date.UTC(year,month-1+q.period.monthCount,1)-9*3600000).toISOString(),referenceDateTime:q.referenceDateTime};
 check(period&&digest(period.requestedPeriod)===digest(q.period)&&digest(period.requestedInterval)===digest(expected),'PERIOD_SCOPE_MISMATCH');
 return {...period,scenarios:period.scenarios.map(s=>{
  const frames=s.frameHashes.map((h,i)=>{const f=packet(h);check(f.kind==='frame'&&f.personRef===chart.personRef&&f.snapshotId===chart.snapshotId&&f.frameRole===(i<s.primaryCount?'primary':'parent'),'FRAME_PERSON_MISMATCH');return {...f,records:reader.list(f.records)}});
  const primary=frames.slice(0,s.primaryCount),parents=frames.slice(s.primaryCount);
  check(Number.isInteger(s.primaryCount)&&s.primaryCount>=0&&s.primaryCount<=frames.length&&new Set(frames.map(f=>f.frameId)).size===frames.length,'FRAME_IDENTITY_MISMATCH');
  check(frames.every(f=>instant(f.start)&&instant(f.endExclusive)&&f.start<f.endExclusive&&f.layers.every(l=>l.start<=f.start&&l.endExclusive>=f.endExclusive)),'FRAME_LAYER_RANGE');
  check(primary.every((f,i)=>f.start>=expected.start&&f.endExclusive<=expected.endExclusive&&(i===0||primary[i-1].endExclusive<=f.start)),'PRIMARY_FRAME_RANGE');
  const series=packet(s.seriesHash);check(series.kind==='period-series'&&series.personRef===chart.personRef&&series.snapshotId===chart.snapshotId,'SERIES_PERSON_MISMATCH');
  const seriesValue=Object.fromEntries(Object.entries(series.series).map(([k,v])=>[k,v.kind==='list'?reader.list(v.value):v.value]));
  const fullCoverage=primary.length>0&&primary[0].start===expected.start&&primary.at(-1).endExclusive===expected.endExclusive&&primary.every((f,i)=>i===0||primary[i-1].endExclusive===f.start);
  check(fullCoverage||seriesValue.coverageHolds.length>0,'UNEXPLAINED_PERIOD_GAP');
  return {...s,frames,primaryFrames:primary,parentFrames:parents,fullCoverage,series:seriesValue};
 })};
}
 return {reader,allowedRef,publicReader:{selectChapter,resolveMetadata,periodFrames}};
}
/** Private native projection from an admitted single account request. This does
 * not use the isolated receipt generator or issue/relabel a commercial product.
 * The caller owns prior workload/lease admission, pinned commit review and
 * cleanup of this fresh 0700 temp directory. Nothing here signs or releases. */
export function buildFamilyPilotNativeSourceViewV1(admitted,directory){
 check(admitted&&admitted.lease&&admitted.period?.monthCount===12&&
  admitted.subject?.personRef===admitted.lease.subjectId&&
  admitted.subject.birthRevisionId===admitted.lease.birthRevisionId&&
  /^[a-f0-9]{64}$/.test(admitted.lease.sourceRequestHash)&&
  admitted.domains?.length===1&&typeof directory==='string'&&directory.length>0,
  'FAMILY_PILOT_NATIVE_SCOPE');
 const chapterOrder={
  'wealth.base':['wealth.acquire','wealth.accumulate','wealth.manage','wealth.invest'],
  'business.base':['business.aptitude','business.start','business.manage','business.partner','business.expand'],
  'romance.base':['romance.new','romance.develop'],
 };
 const kind=admitted.lease.productId;
 check(Object.hasOwn(chapterOrder,kind)&&admitted.domains[0]===kind.split('.')[0]&&
    digest(admitted.chapters)===digest(chapterOrder[kind]),'FAMILY_PILOT_NATIVE_CHAPTERS');
 const q={requestId:admitted.lease.readingId,referenceDateTime:admitted.referenceDateTime,
  period:admitted.period,subject:admitted.subject,domains:admitted.domains,chapters:admitted.chapters};
 const archivePath=join(directory,'native');
 const source=executeUnsignedExpertSource(q,{archiveEncoder:v=>encodeStoredArchive(v,archivePath,()=>{}),serviceDetails:true});
 check(verifySourceStructure(source.readerSource,q),'FAMILY_PILOT_NATIVE_GRAPH');
 const opened=openPagedNativeGraph(source.raw,source.raw.manifest.sha256);
 const packets=new DiskPacketMap(join(directory,'packets'),{create:true});
 const built=buildDelivery(source,{packetMap:packets,nativeGraph:opened.graph,archiveDigest:opened.hash});
 packets.seal();
 const store=openTransport(h=>packets.get(h));
 const dir=store.logical(built.directoryRoot),index=store.index(built.indexRoot);
 check(dir.archiveHash===opened.hash&&dir.engineVersion===source.engineVersion&&
  dir.charts.length===1&&dir.charts[0].personRef===q.subject.personRef&&
  dir.charts[0].birthRevisionId===q.subject.birthRevisionId&&dir.charts[0].referenceDateTime===q.referenceDateTime&&
  digest(dir.chapters.map(x=>x.id))===digest(q.chapters),'FAMILY_PILOT_NATIVE_BINDING');
 const read=h=>{check(index.has(h),'FAMILY_PILOT_NATIVE_FIELD');const v=store.logical(index.get(h));check(digest(v)===h,'FAMILY_PILOT_NATIVE_HASH');return v};
 const r=makeScopedNativeReader(dir,read,q);
 const frames=r.publicReader.periodFrames('subject');
 check(frames.scenarios.length>0&&frames.scenarios.every(x=>x.fullCoverage),'FAMILY_PILOT_NATIVE_TIMING');
 const chapterProvenance=q.chapters.map(chapterId=>({chapterId,nativeEvidenceHash:dir.chapters.find(x=>x.id===chapterId).hash}));
 const reader={...r.publicReader,resolve(chapterId,ref){
  r.allowedRef(chapterId,ref);return {metadata:r.reader.resolveMetadata(ref),value:opened.graph.decode(graphFieldToken(opened.graph,ref))};
 }};
 return {nativeSourceHash:opened.hash,engineVersion:source.engineVersion,chapterProvenance,reader};
}
export function openServiceDeliveryReader(receipt,q,t,a,read){return openInternal(receipt,q,t,a,read).publicReader}
export function openStoredServiceDelivery(directory){const receipt=JSON.parse(readFileSync(join(directory,'receipt.json'),'utf8'));return {receipt,packets:new DiskPacketMap(join(directory,'packets'))}}
export function openStoredServiceArchive(directory){
 const delivery=openStoredServiceDelivery(directory),raw=openStoredArchive(join(directory,'archive'));
 let readerSource;
 if(existsSync(join(directory,'source','archive.json'))){const {graph}=openPagedNativeGraph(openStoredArchive(join(directory,'source')));readerSource=graph.decode(graph.rootField([]))}
 else readerSource=JSON.parse(readFileSync(join(directory,'source.json'),'utf8'));
 return {archive:{raw,readerSource},delivery};
}
function verifyArchiveGraph(receipt,packets,archive,q,t,a){
 check(verifyServiceReceipt(receipt,q,t,a)&&hashCanonicalJson(archive.readerSource)===receipt.payload.readerSourceHash&&verifySourceStructure(archive.readerSource,q),'UNVERIFIED_SERVICE_SOURCE');
 profile('verification-start');
 const opened=archive.raw.storage==='disk-gzip-v1'?openPagedNativeGraph(archive.raw,receipt.payload.nativeGraphHash):null;
 if(!opened)check(hashServiceArchive(archive.raw)===receipt.payload.nativeGraphHash,'ARCHIVE_INTEGRITY');
 const graph=opened?.graph??decodeServiceArchive(archive.raw);
 const seen=new Set();
 const sink={get size(){return seen.size},set(h){if(!seen.has(h)){const v=packets.get(h);check(v&&digest(v)===h&&bytes(v)<=MAX_DELIVERY_BYTES,'PACKET_MISSING_OR_TAMPERED');seen.add(h)}return this}};
 const expected=buildDelivery(archive,{packetMap:sink,nativeGraph:graph,archiveDigest:receipt.payload.nativeGraphHash});profile('verification-rebuilt');
 check(expected.directoryRoot===receipt.payload.directoryRoot&&expected.indexRoot===receipt.payload.indexRoot&&seen.size===packets.size,'PACKET_SET_MISMATCH');
 return graph;
}
export function verifyServiceArchive(receipt,packets,archive,q,t,a){
 try{verifyArchiveGraph(receipt,packets,archive,q,t,a);return true}catch{return false}
}
export function openVerifiedServiceDelivery(receipt,packets,archive,q,t,a){
 receipt=globalThis.structuredClone(receipt);q=globalThis.structuredClone(q);a=globalThis.structuredClone(a);t={...t};
 let graph;try{graph=verifyArchiveGraph(receipt,packets,archive,q,t,a)}catch(e){throw Error('UNVERIFIED_SERVICE_ARCHIVE',{cause:e})}
 const r=openInternal(receipt,q,t,a,h=>packets.get(h));profile('verified-reader-open');
 function resolve(chapterId,ref){r.allowedRef(chapterId,ref);return {metadata:r.reader.resolveMetadata(ref),value:graph.decode(graphFieldToken(graph,ref))}}
 return {...r.publicReader,resolve,createFieldDelivery(key,chapterId,ref){return signServiceField(receipt,q,t,a,key,chapterId,ref,resolve)},createStoredFieldDelivery(key,chapterId,ref,directory){return signServiceField(receipt,q,t,a,key,chapterId,ref,resolve,directory)}};
}
export function createServiceFieldDelivery(archive,delivery,q,t,a,key,chapterId,ref){
 const reader=openVerifiedServiceDelivery(delivery.receipt,delivery.packets,archive,q,t,a);
 return reader.createFieldDelivery(key,chapterId,ref);
}
function signServiceField(parent,q,t,a,key,chapterId,ref,resolve,directory){
 check(verifyServiceReceipt(parent,q,t,a)&&privateKey(key)&&createPublicKey(key).equals(t.verificationKey),'WRONG_DELIVERY_KEY');
 const {value}=resolve(chapterId,ref);
 if(directory!==undefined){check(typeof directory==='string'&&directory.length>0,'INVALID_STORAGE_DIRECTORY');mkdirSync(directory,{recursive:false,mode:0o700})}
 const transport=createPacketTransport(directory?new DiskPacketMap(join(directory,'packets'),{create:true}):new Map());
 const {root,hash}=transport.archiveValue({response:{value}});
 const payload={version:SERVICE_FIELD_VERSION,authority:'isolated_test_only',issuer:t.issuer,audience:t.audience,keyId:t.keyId,engineCommit:t.engineCommit,parentReceiptHash:digest(parent),requestHash:digest(q),chapterId,refHash:digest(ref),nativeGraphHash:parent.payload.nativeGraphHash,root,fieldGraphHash:hash,officialIssueAuthorized:false,maySell:false};
 const receipt={payload,signature:signature(FIELD_DOMAIN,payload,key)};
 check(bytes(receipt)<=MAX_DELIVERY_BYTES,'FIELD_RECEIPT_OVER_LIMIT');if(directory){transport.packets.seal();writeFileSync(join(directory,'field-receipt.json'),JSON.stringify(receipt),{flag:'wx',mode:0o600})}return {receipt,packets:transport.packets};
}
export function openStoredServiceFieldDelivery(directory){return {receipt:JSON.parse(readFileSync(join(directory,'field-receipt.json'),'utf8')),packets:new DiskPacketMap(join(directory,'packets'))}}
export function readServiceField(field,readField,parent,q,t,a,readParent,chapterId,ref){
 const reader=openServiceDeliveryReader(parent,q,t,a,readParent),metadata=reader.resolveMetadata(chapterId,ref),p=field.payload;
 check(bytes(field)<=MAX_DELIVERY_BYTES&&p.version===SERVICE_FIELD_VERSION&&p.authority==='isolated_test_only'&&p.issuer===t.issuer&&p.audience===t.audience&&p.keyId===t.keyId&&p.engineCommit===t.engineCommit&&p.parentReceiptHash===digest(parent)&&p.requestHash===digest(q)&&p.chapterId===chapterId&&p.refHash===digest(ref)&&p.nativeGraphHash===parent.payload.nativeGraphHash&&p.officialIssueAuthorized===false&&p.maySell===false&&verifySignature(FIELD_DOMAIN,p,field.signature,t.verificationKey),'UNVERIFIED_SERVICE_FIELD');
 const raw=openTransport(readField).archiveParts(p.root);check(raw.sha256===p.fieldGraphHash,'FIELD_GRAPH_MISMATCH');
 const {graph}=openPagedNativeGraph(raw,p.fieldGraphHash);return {metadata,value:graph.decode(graph.responseField(['value']))};
}
