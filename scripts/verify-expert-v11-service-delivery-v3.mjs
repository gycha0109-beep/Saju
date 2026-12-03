import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Buffer} from 'node:buffer';
import process from 'node:process';
import console from 'node:console';
import {performance} from 'node:perf_hooks';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual} from 'node:util';
import {archiveParts} from './expert-v11-service-storage.mjs';
import {expertProductChapterRegistry} from 'myeonghwa-saju-engine/expert-v11-product';
import {SERVICE_REQUEST_VERSION,authorizeServiceRequest,generateServiceDelivery,generateStoredServiceDelivery,openStoredServiceDelivery,openStoredServiceFieldDelivery,openVerifiedServiceDelivery,openServiceDeliveryReader,verifyServiceReceipt,verifyServiceArchive,readServiceField,createPacketTransport,validateServiceRequest,MAX_DELIVERY_BYTES} from 'myeonghwa-saju-engine/expert-v11-service-delivery-v3';
const [monthsArg='1',scope='selected',pairArg='single',birthArg='known',storageArg='memory']=process.argv.slice(2);
const stored=storageArg==='stored';
const storageRoot=stored?mkdtempSync(join(tmpdir(),'expert-v11-stored-')):null;
const storageDirectory=stored?join(storageRoot,'delivery'):null;
try{
const n=Number(monthsArg),pair=pairArg==='pair',all=scope==='all',known=birthArg==='known';
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const engine=generateKeyPairSync('ed25519'),requestKey=generateKeyPairSync('ed25519');
const trust={mode:'isolated_test_only',issuer:'engine-test',audience:'service-test',keyId:'delivery-test',requestAuthorityId:'service-request-test',requestKeyId:'request-key-test',engineCommit:commit,engineVersion:'expert-v11-product-integration.1',verificationKey:engine.publicKey,requestVerificationKey:requestKey.publicKey};
const ids=all?expertProductChapterRegistry().map(c=>c.id):[scope==='selected'?(pair?'marriage.conjugal':'wealth.invest'):scope];
const q={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:'request-'+randomUUID(),attemptId:'attempt-'+randomUUID(),requesterRef:'fixture-member',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:known&&!pair?{year:1986,month:2}:{year:2026,month:12},monthCount:n},subject:{personRef:'fixture-person-a',birthRevisionId:'fixture-revision-a',birth:{calendarType:'solar',date:known?{year:1974,month:2,day:6}:{year:1992,month:7,day:14},time:known?{known:true,hour:4,minute:30}:{known:false},sexForTraditionalCalculation:known?'male':'unspecified'}},...(pair?{target:{personRef:'fixture-person-b',birthRevisionId:'fixture-revision-b',relationshipContext:scope==='selected'||scope==='marriage.conjugal'?'married_couple':'romantic_partner',birth:{calendarType:'solar',date:{year:1987,month:5,day:29},time:known?{known:true,hour:22,minute:30}:{known:false},sexForTraditionalCalculation:known?'female':'unspecified'}}}:{}),domains:[...new Set(ids.map(id=>id.split('.')[0]))],chapters:ids};
const a=authorizeServiceRequest(q,trust,requestKey.privateKey),attempts=new Set();
const requests=new Set();const reserve=x=>{if(attempts.has(x.attemptId)||requests.has(x.requestId))return false;attempts.add(x.attemptId);requests.add(x.requestId);return true};
const t=performance.now();
console.log('START',JSON.stringify({n,scope,pair,known,commit}));
const result=stored?await generateStoredServiceDelivery(q,trust,a,engine.privateKey,reserve,storageDirectory):await generateServiceDelivery(q,trust,a,engine.privateKey,reserve);
console.log('GENERATED',JSON.stringify({...result.metrics,elapsedMs:performance.now()-t,archiveBytes:result.archive.raw.byteLength,packets:result.delivery.packets.size,rssKiB:process.resourceUsage().maxRSS}));
const {archive,delivery}=result,{receipt,packets}=delivery;
assert(verifyServiceReceipt(receipt,q,trust,a));
await assert.rejects(generateServiceDelivery(q,trust,a,engine.privateKey,reserve),/ATTEMPT_REPLAY/);
const retry={...q,attemptId:'retry-'+randomUUID()};await assert.rejects(generateServiceDelivery(retry,trust,authorizeServiceRequest(retry,trust,requestKey.privateKey),engine.privateKey,reserve),/ATTEMPT_REPLAY/);
assert(!verifyServiceReceipt(receipt,{...q,attemptId:'wrong-attempt'},trust,a));
assert(!verifyServiceReceipt(receipt,{...q,period:{...q.period,monthCount:n===1?2:1}},trust,a));
assert(!verifyServiceReceipt(receipt,{...q,subject:{...q.subject,birthRevisionId:'wrong-revision'}},trust,a));
assert(!verifyServiceReceipt(receipt,{...q,requesterRef:'wrong-owner'},trust,a));
assert(!verifyServiceReceipt(receipt,q,{...trust,engineCommit:'0'.repeat(40)},a));
assert(!verifyServiceReceipt(receipt,q,{...trust,verificationKey:generateKeyPairSync('ed25519').publicKey},a));
assert(!verifyServiceReceipt({...receipt,signature:'A'.repeat(86)},q,trust,a));
assert(!verifyServiceReceipt(receipt,q,trust,{...a,signature:'A'.repeat(86)}));
assert.throws(()=>validateServiceRequest({...q,chapters:['romance.reunion'],domains:['romance']}));
assert.throws(()=>validateServiceRequest({...q,period:{...q.period,monthCount:121}}));
if(pair)assert(!verifyServiceReceipt(receipt,{...q,target:{...q.target,personRef:q.subject.personRef}},trust,a));
const u=performance.now(),reader=openVerifiedServiceDelivery(receipt,packets,archive,q,trust,a),verifiedMs=performance.now()-u;
const sections=new Set(),approvals=[];
let chosen,pairEvidenceStats=null;
for(const id of ids){const c=reader.selectChapter(id);assert.equal(c.chapterId,id);assert.equal(c.approval.limit,expertProductChapterRegistry().find(x=>x.id===id).limit);assert.equal(c.sections.length,7);approvals.push(c.approval);for(const s of c.sections){if(s.sourceFields.length||s.contextRefs.length||s.limits.length)sections.add(s.domainId+':'+s.sectionId);assert.equal(s.officialSupport,'unapproved');for(const f of [...s.sourceFields,...s.contextRefs,...s.limits.flatMap(l=>l.claimRefs)])assert.equal(reader.resolveMetadata(id,f).claimId,f.claimId)}
let pairTemporalRef;
if(pair&&!all&&id==='marriage.conjugal'){
 const personRefs=new Set([q.subject.personRef,q.target.personRef]),refsByRole={subject:0,target:0};
 const walk=p=>[...p.pairEvidence,...p.children.flatMap(walk)];
 for(const e of walk(c.panel)){
  assert(personRefs.has(e.personRef));
  for(const ref of e.claimRefs){const meta=reader.resolveMetadata(id,ref);assert.equal(meta.claimId,ref.claimId);assert.equal(meta.role,ref.role);assert.equal(ref.role==='subject'?q.subject.personRef:q.target.personRef,e.personRef);refsByRole[ref.role]++}
 }
 const candidates=c.sections.find(s=>s.sectionId==='period-flows')?.sourceFields.filter(f=>f.kind==='review-field')??[];
 let coexistence=0,pairedFindings=0;
 for(const ref of candidates){
  const v=reader.resolve(id,ref).value;
  if(v?.id==='pair_period_coexistence'){
   const refs=new Set(v.evidence.map(e=>e.personRef));assert(refs.has(q.subject.personRef)&&refs.has(q.target.personRef));assert.equal(v.state,'withheld');
   coexistence++;if(!pairTemporalRef)pairTemporalRef=ref;
  }
  if(new Set((v?.evidence??[]).map(e=>e.personRef)).size===2)pairedFindings++;
 }
 pairEvidenceStats={context:q.target.relationshipContext,refsByRole,coexistence,pairedFindings,selectedTemporalProof:!!pairTemporalRef};
}
const longRef=stored&&n>12?c.sections.find(s=>s.sectionId==='period-flows')?.sourceFields.find(f=>f.kind==='review-field'):undefined;
const f=pairTemporalRef??longRef??c.panel.claimRefs[0]??c.sections.flatMap(s=>s.sourceFields)[0];if(!chosen&&f)chosen={id,f};if(n===1&&!all&&!pair&&known){const refs=c.sections.find(s=>s.sectionId==='period-flows')?.sourceFields??[];for(const candidate of refs){try{const value=reader.resolve(id,candidate).value;if(Buffer.byteLength(JSON.stringify(value))>MAX_DELIVERY_BYTES){chosen={id,f:candidate};break}}catch{/* A value that cannot be represented as plain JSON is not used for the size probe. */}}}}
if(all){assert.equal(sections.size,63);assert.equal(approvals.filter(x=>x.approval==='bounded').length,8)}
const periods=['subject',...(pair?['target']:[])].map(role=>{const p=reader.periodFrames(role);assert.deepEqual(p.requestedPeriod,q.period);const frames=p.scenarios.flatMap(s=>s.primaryFrames);assert(frames.length>0);assert(frames.every(f=>f.start<f.endExclusive));return {role,scenarios:p.scenarios.length,frames:frames.length,fullCoverage:p.scenarios.every(s=>s.fullCoverage),parents:p.scenarios.reduce((n,s)=>n+s.parentFrames.length,0),first:frames.map(f=>f.start).sort()[0],last:frames.map(f=>f.endExclusive).sort().at(-1)}});
const accessed=new Set();const replayStart=performance.now();const lazy=openServiceDeliveryReader(receipt,q,trust,a,h=>{accessed.add(h);return packets.get(h)});assert.deepEqual(lazy.selectChapter(ids[0]),reader.selectChapter(ids[0]));const replayMs=performance.now()-replayStart;
assert.throws(()=>lazy.selectChapter('romance.reunion'));
let fieldStats=null;
if(chosen&&(n<=12||stored)){const fieldStart=performance.now();const {id,f}=chosen;const field=stored?reader.createStoredFieldDelivery(engine.privateKey,id,f,join(storageDirectory,"field")):reader.createFieldDelivery(engine.privateKey,id,f);if(stored){const reopened=openStoredServiceFieldDelivery(join(storageDirectory,"field"));assert.deepEqual(reopened.receipt,field.receipt)}const value=readServiceField(field.receipt,h=>field.packets.get(h),receipt,q,trust,a,h=>packets.get(h),id,f);assert(isDeepStrictEqual(value.value,reader.resolve(id,f).value));assert.throws(()=>readServiceField(field.receipt,()=>undefined,receipt,q,trust,a,h=>packets.get(h),id,f));assert.throws(()=>readServiceField(field.receipt,h=>field.packets.get(h),receipt,q,trust,a,h=>packets.get(h),'romance.reunion',f));let maxBytes=0;for(const packet of field.packets.values())maxBytes=Math.max(maxBytes,Buffer.byteLength(JSON.stringify(packet)));fieldStats={packets:field.packets.size,maxBytes,elapsedMs:performance.now()-fieldStart,kind:f.kind??"claim-field",path:f.path};}
const first=receipt.payload.directoryRoot;
if(n===1){const firstId=packets.keys().next().value;const missing={size:packets.size-1,get:h=>h===firstId?undefined:packets.get(h)};assert(!verifyServiceArchive(receipt,missing,archive,q,trust,a));}
if(stored){const raw=archive.raw;const tampered={...raw,readPart:i=>i===0?Buffer.concat([raw.readPart(i),Buffer.from(' ')]):raw.readPart(i)};assert(!verifyServiceArchive(receipt,packets,{...archive,raw:tampered},q,trust,a));}else{const changedParts=[...archive.raw.parts];changedParts[0]=Buffer.concat([changedParts[0],Buffer.from(' ')]);assert(!verifyServiceArchive(receipt,packets,{...archive,raw:{...archive.raw,parts:changedParts,byteLength:archive.raw.byteLength+1}},q,trust,a));}
assert.throws(()=>openServiceDeliveryReader(receipt,q,trust,a,h=>h===first?undefined:packets.get(h)));
assert.throws(()=>openServiceDeliveryReader(receipt,q,trust,a,h=>h===first?{...packets.get(h),tampered:true}:packets.get(h)));
const sizes=[];for(const packet of packets.values()){const b=Buffer.byteLength(JSON.stringify(packet));assert(b<=MAX_DELIVERY_BYTES);sizes.push(b)}
const transport=createPacketTransport(),oversize='한글😀'.repeat(60000);const root=transport.blob({oversize});assert(transport.packets.has(root));assert.deepEqual(JSON.parse(transport.readOwnBlob(root).toString('utf8')),{oversize});assert([...transport.packets.values()].every(x=>Buffer.byteLength(JSON.stringify(x))<=MAX_DELIVERY_BYTES));
let diskReplay=false,diskReplayMs=null;
if(stored){const replayStart=performance.now();const reopened=openStoredServiceDelivery(storageDirectory);assert.equal(reopened.receipt.signature,receipt.signature);const diskReader=openServiceDeliveryReader(reopened.receipt,q,trust,a,h=>reopened.packets.get(h));assert.deepEqual(diskReader.selectChapter(ids[0]),reader.selectChapter(ids[0]));const manifest={request:q,authorization:a,trust:{...trust,verificationKey:trust.verificationKey.export({type:'spki',format:'pem'}),requestVerificationKey:trust.requestVerificationKey.export({type:'spki',format:'pem'})},chapterId:ids[0]};writeFileSync(join(storageDirectory,'test-trust.json'),JSON.stringify(manifest));const result=execFileSync(process.execPath,['--max-old-space-size=4096','scripts/verify-expert-v11-service-delivery-v3-replay.mjs',storageDirectory,'stored'],{encoding:'utf8',timeout:120000});assert(result.includes('DISK_REPLAY_PASS'));diskReplay=true;diskReplayMs=performance.now()-replayStart;}
else if(n===1&&!all&&!pair&&known){const dir=mkdtempSync(join(tmpdir(),'expert-v11-v3-replay-'));try{const write=(f,x)=>writeFileSync(join(dir,f),JSON.stringify(x));write('manifest.json',{request:q,authorization:a,trust:{...trust,verificationKey:trust.verificationKey.export({type:'spki',format:'pem'}),requestVerificationKey:trust.requestVerificationKey.export({type:'spki',format:'pem'})},receipt,encoding:archive.raw.encoding,byteLength:archive.raw.byteLength,partCount:archive.raw.parts.length,packetKeys:[...packets.keys()],chapterId:ids[0]});write('source.json',archive.readerSource);archive.raw.parts.forEach((p,i)=>writeFileSync(join(dir,'archive-'+i+'.bin'),p));for(const [h,p] of packets)write('packet-'+h+'.json',p);const result=execFileSync(process.execPath,['--max-old-space-size=8192','scripts/verify-expert-v11-service-delivery-v3-replay.mjs',dir],{encoding:'utf8',timeout:120000});assert(result.includes('DISK_REPLAY_PASS'));diskReplay=true;}finally{rmSync(dir,{recursive:true,force:true})}}
const compressed=stored?archive.raw.compressedBytes:[...archiveParts(archive.raw)].reduce((n,p)=>n+gzipSync(p,{level:1}).length,0);
const summary={n,scope,pair,known,stored,commit,relationshipContext:q.target?.relationshipContext??null,pairEvidenceStats,chapters:ids.length,linkedSections:sections.size,approvals,periods,...result.metrics,verifiedMs,replayMs,archiveBytes:archive.raw.byteLength,compressedBytes:compressed,packets:packets.size,totalPacketBytes:sizes.reduce((a,b)=>a+b,0),maxPacketBytes:Math.max(...sizes),selectedReads:accessed.size,fieldStats,diskReplay,diskReplayMs,peakRssKiB:process.resourceUsage().maxRSS,officialIssueAuthorized:false,maySell:false};
mkdirSync('.cache/service-v3',{recursive:true});writeFileSync('.cache/service-v3/'+n+'-'+scope+'-'+pairArg+'-'+birthArg+(stored?'-stored':'')+'.json',JSON.stringify(summary,null,2));console.log('PASS',JSON.stringify(summary));

}finally{if(storageRoot)rmSync(storageRoot,{recursive:true,force:true})}
