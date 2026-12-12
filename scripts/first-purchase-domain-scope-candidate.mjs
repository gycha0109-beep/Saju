// Research comparison only. No service signing, purchase, or production route.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {executeUnsignedExpertSource,verifySourceStructure,buildNativeGraph} from './expert-v11-service-handoff.mjs';
import {buildPacketSet,createPacketReader,graphFieldToken,openNativeGraph} from './expert-v11-service-delivery.mjs';
import {expertProductChapterRegistry} from '../dist/reading/expert-reading-registry.js';
import {validateServiceRequest,SERVICE_REQUEST_VERSION} from './expert-v11-service-delivery-v3.mjs';

// Hash values structurally, irrespective of object sharing or native graph node
// numbers. Include undefined, null, conditions, order and all actual values.
const hash=s=>createHash('sha256').update(s).digest('hex');
const memo=new WeakMap();
function semantic(v){
 if(v===null||typeof v!=='object')return hash(JSON.stringify([typeof v,typeof v==='number'?Object.is(v,-0)?'-0':String(v):v]));
 const previous=memo.get(v);if(previous)return previous;
 const result=hash(JSON.stringify(v instanceof Date?['date',v.toISOString()]:Array.isArray(v)?['array',Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)?semantic(v[i]):'hole')]:['object',Object.keys(v).sort().map(k=>[k,semantic(v[k])])]));
 memo.set(v,result);return result;
}
const [mode,domain,output,other]=process.argv.slice(2);
if(mode==='compare'){
 const before=JSON.parse(readFileSync(domain,'utf8')),after=JSON.parse(readFileSync(output,'utf8'));
 assert.equal(before.mode,'full');assert.equal(after.mode,'scoped');
 assert.equal(before.domain,after.domain);assert.equal(before.profile,after.profile);
 assert.deepEqual(after.selected,before.selected,'Purchased domain, chapters, section permissions or original evidence changed');
 assert.deepEqual(after.charts,before.charts);assert.deepEqual(after.periods,before.periods);
 assert.deepEqual(after.natal,before.natal);
 assert.equal(after.domains,1);assert.equal(before.domains,9);
 console.log('FIRST_PURCHASE_DOMAIN_SCOPE_PARITY_PASS '+JSON.stringify({domain:before.domain,profile:before.profile,chapters:after.selected.length,full:before.metrics,scoped:after.metrics}));
}else{
 assert.ok(mode==='full'||mode==='scoped');assert.ok(domain&&output);
 const profile=other??'known';
 assert.ok(['known','unknown'].includes(profile));
 const chapters=expertProductChapterRegistry().filter(c=>c.domain===domain).map(c=>c.id);
 assert.ok(chapters.length);
 const q={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:'scope-comparison',attemptId:'scope-comparison-attempt',requesterRef:'scope-comparison-requester',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:2026,month:12},monthCount:12},subject:{personRef:'scope-comparison-person',birthRevisionId:'scope-comparison-birth',birth:{calendarType:'solar',date:{year:1974,month:2,day:6},time:profile==='known'?{known:true,hour:4,minute:30}:{known:false},sexForTraditionalCalculation:'male'}},domains:[domain],chapters};
 validateServiceRequest(q);
 const started=performance.now();
 const result=executeUnsignedExpertSource(q,{requestedDomainsOnly:mode==='scoped',serviceDetails:true,archiveEncoder:buildNativeGraph});
 assert.equal(verifySourceStructure(result.readerSource,q,{requestedDomainsOnly:mode==='scoped'}),true);
 // The legacy full-domain verifier must continue to reject scoped output.
 assert.equal(verifySourceStructure(result.readerSource,q),mode==='full');
 const graph=openNativeGraph(result.raw);
 const built=buildPacketSet(result.readerSource,undefined,{logical:true,nativeGraph:graph,archiveDigest:'comparison-only'});
 const reader=createPacketReader(built.directory,h=>built.packets.get(h));
 const decoded=new Map(),fieldCache=new Map();
 function field(ref){
  const {nativeClaimIndex,tokenHash,metadataHash,reviewIndex,...identity}=ref;
  const key=JSON.stringify(identity);
  if(!fieldCache.has(key)){
   const {nativeClaimIndex:idx,snapshotId,...metadata}=reader.resolveMetadata(ref);
   assert.equal(idx,nativeClaimIndex);
   fieldCache.set(key,{identity,metadata:semantic(metadata),value:semantic(graph.decode(graphFieldToken(graph,ref),decoded))});
  }
  return fieldCache.get(key);
 }
 function panel(p){return {id:p.id,title:p.title,state:p.state,meaningState:p.meaningState,coverage:p.coverage,paragraphs:p.paragraphs,sourceRefs:p.sourceRefs,claimRefs:p.claimRefs.map(field),unresolvedClaimRefs:p.unresolvedClaimRefs,pairEvidence:p.pairEvidence.map(x=>({...x,claimRefs:x.claimRefs.map(field)})),children:p.children.map(panel)}}
 const selected=chapters.map(id=>{
  const c=reader.selectChapter(id);
  return {id,approval:c.approval,panel:semantic(panel(c.panel)),sections:c.sections.map(s=>({id:s.sectionId,state:s.state,reason:s.reason,officialSupport:s.officialSupport,fields:semantic(s.sourceFields.map(field)),context:semantic(s.contextRefs.map(field)),units:semantic(s.unitRefs.map(h=>panel(reader.panel(h)))),limits:semantic(s.limits.map(l=>({chapterId:l.chapterId,limit:l.limit,claimRefs:l.claimRefs.map(field)})))}))};
 });
 const metrics={...result.metrics,totalMs:performance.now()-started,nativeNodes:result.raw.nodes.length,logicalPackets:built.packets.size,peakRssKiB:process.resourceUsage().maxRSS};
 const summary={mode,domain,profile,domains:result.readerSource.domains.length,selected,charts:semantic(result.readerSource.charts),periods:semantic(result.readerSource.periods),natal:semantic(result.readerSource.natal),metrics};
 writeFileSync(output,JSON.stringify(summary));
 console.log('FIRST_PURCHASE_DOMAIN_SCOPE_MEASURED '+JSON.stringify({mode,domain,profile,metrics}));
}
