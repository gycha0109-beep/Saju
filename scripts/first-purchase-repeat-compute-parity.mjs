// Full source parity against the pinned calculator, without source filtering.
// The archive callback hashes every native value rather than writing files;
// all calculated records and upstream claims remain included in the digest.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync} from 'node:fs';
import {executeUnsignedExpertSource,verifySourceStructure} from './expert-v11-service-handoff.mjs';
import {expertProductChapterRegistry} from '../dist/reading/expert-reading-registry.js';
import {validateServiceRequest,SERVICE_REQUEST_VERSION} from './expert-v11-service-delivery-v3.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
function structuralDigest(root){
 const memo=new WeakMap(),active=new WeakSet();
 function digest(v){
  if(v===null||typeof v!=='object')return hash(JSON.stringify([typeof v,typeof v==='number'?Object.is(v,-0)?'-0':String(v):v]));
  const prior=memo.get(v);if(prior)return prior;
  assert.ok(!active.has(v),'Unexpected cycle in engine source');active.add(v);
  const result=hash(JSON.stringify(v instanceof Date?['date',v.toISOString()]:Array.isArray(v)?['array',Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)?digest(v[i]):'hole')]:['object',Object.keys(v).sort().map(k=>[k,digest(v[k])])]));
  active.delete(v);memo.set(v,result);return result;
 }
 return digest(root);
}
const [mode,profile,output]=process.argv.slice(2);
if(mode==='compare'){
 const baseline=JSON.parse(readFileSync(profile,'utf8')),candidate=JSON.parse(readFileSync(output,'utf8'));
 assert.equal(candidate.profile,baseline.profile);
 assert.deepEqual(candidate.hashes,baseline.hashes,'Complete native source, claims, evidence, or reader source changed');
 console.log('FIRST_PURCHASE_REPEAT_COMPUTE_PARITY_PASS '+JSON.stringify({profile:baseline.profile,baseline:baseline.metrics,candidate:candidate.metrics}));
}else{
 assert.equal(mode,'measure');
 const fixtures={
  wealth:{domain:'wealth',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sex:'male',months:12},
  career:{domain:'career',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sex:'female',months:12},
  family:{domain:'family',date:{year:1996,month:1,day:9},time:{known:true,hour:9,minute:30},sex:'male',months:12},
  unknown:{domain:'wealth',date:{year:1987,month:5,day:29},time:{known:false},sex:'female',months:1}
 };
 const f=fixtures[profile];assert.ok(f&&output);
 const chapters=expertProductChapterRegistry().filter(c=>c.domain===f.domain).map(c=>c.id);
 const q={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:'repeat-compute-parity',attemptId:'repeat-compute-attempt',requesterRef:'repeat-compute-fixture',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:2026,month:12},monthCount:f.months},subject:{personRef:'repeat-compute-person',birthRevisionId:'repeat-compute-birth',birth:{calendarType:'solar',date:f.date,time:f.time,sexForTraditionalCalculation:f.sex}},domains:[f.domain],chapters};
 validateServiceRequest(q);
 const start=performance.now();
 const result=executeUnsignedExpertSource(q,{serviceDetails:true,archiveEncoder:structuralDigest});
 assert.equal(verifySourceStructure(result.readerSource,q),true);
 assert.equal(result.readerSource.domains.length,9);
 const hashes={native:result.raw,readerSource:structuralDigest(result.readerSource),engineVersion:result.engineVersion};
 const metrics={...result.metrics,totalMs:performance.now()-start,peakRssKiB:process.resourceUsage().maxRSS};
 writeFileSync(output,JSON.stringify({profile,hashes,metrics}));
 console.log('FIRST_PURCHASE_REPEAT_COMPUTE_MEASURED '+JSON.stringify({profile,metrics}));
}
