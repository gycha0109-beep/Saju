import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {stdout} from 'node:process';
import {URL} from 'node:url';
import {log} from 'node:console';
import {prepareExpertReading,runExpertReading} from '../dist/reading/expert-reading-registry.js';
import {calculateAuthorizedMyeonghwaProductionSnapshot} from '../dist/production/production-calculation-runtime.js';
import {reviewExpertPromotionAndBusinessExpansion} from '../dist/reading/expert-promotion-business-expansion.js';

const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const freeze=(v,seen=new WeakSet())=>{if(v===null||typeof v!=='object'||seen.has(v))return v;seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);};
const signature=p=>Object.values(p.person.assessment.scenarios[0].pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
const count=(rows,key)=>rows.reduce((o,x)=>(o[key(x)]=(o[key(x)]??0)+1,o),{});
function audit(p,r){
 const compound=r.sharedCompoundReview.scenarios[0];
 assert.ok(compound);
 for(const item of [r.promotion,r.businessExpansion]){
  assert.equal(item.support,'partial');
  assert.equal(item.eventPredictionAuthorized,false);
  assert.equal(item.productReleaseAuthorized,false);
  assert.equal(item.claim.snapshotId,p.person.snapshot.snapshotId);
  assert.ok(item.claim.upstreamClaimRefs.includes(item.native.claim.claimId));
  assert.ok(item.claim.upstreamClaimRefs.includes(compound.claim.claimId));
  const claimIds=new Set(item.evidence.claims.map(x=>x.claimId));
  const indexIds=new Set(item.evidence.indexes.map(x=>x.claimId));
  assert.ok(claimIds.has(item.claim.claimId)&&indexIds.has(item.claim.claimId));
  assert.ok(claimIds.has(item.native.claim.claimId)&&indexIds.has(item.native.claim.claimId));
  assert.ok(claimIds.has(compound.claim.claimId)&&indexIds.has(compound.claim.claimId));
  assert.ok(item.claim.upstreamClaimRefs.every(id=>claimIds.has(id)&&indexIds.has(id)));
  assert.ok(item.sourceReferences.every(s=>item.claim.sourceRefs.includes(s.sourceId)));
  assert.ok(item.ruleEvidence.every(x=>x.sourceIds.every(id=>item.sourceReferences.some(s=>s.sourceId===id))));
  assert.ok(item.ruleEvidence.every(x=>x.claimIds.every(id=>claimIds.has(id)&&indexIds.has(id))));
  if(item.missingUpstreamIds.length)assert.equal(item.coverage,'withheld');
 }
 for(const c of r.promotion.responsibilityChain.candidates){
  const officer=c.nodes.find(n=>['정관','편관'].includes(n.tenGod));
  assert.ok(officer);
  assert.ok(c.samePathOfficerStrengthening.every(x=>x.key===officer.id));
  assert.ok(c.samePathOfficerContinuity.every(x=>x.key===officer.id));
 }
 for(const c of r.businessExpansion.expansionChain.candidates){
  assert.ok(c.samePathOutputContinuity.every(x=>x.key===c.nodes[0].id));
  assert.ok(c.samePathWealthStrengthening.every(x=>x.key===c.nodes[1].id));
  assert.ok(c.samePathResponsibilityGrowth.every(x=>x.key===c.nodes[2].id));
  assert.ok(c.samePathLimitations.every(x=>c.nodes.some(n=>n.id===x.key)));
 }
 return {
  promotion:{coverage:r.promotion.coverage,holds:r.promotion.holds,roleState:r.promotion.roleStructure.state,visibleOfficerPaths:r.promotion.roleStructure.activePathCount,restrictedOfficerPaths:r.promotion.roleStructure.restrictedPathCount,candidates:r.promotion.responsibilityChain.candidates.length,connected:r.promotion.responsibilityChain.candidates.filter(x=>x.connection==='confirmed').length,capacityConfirmed:r.promotion.wholeCapacityConfirmed,roleStrengthening:r.promotion.existingRole.confirmedChanges.length,samePathStrengthening:r.promotion.existingRole.samePathStrengthening.length,samePathContinuity:r.promotion.existingRole.samePathContinuity.length,formationCandidates:r.promotion.responsibilityChain.formationCandidates.length,missing:r.promotion.missingUpstreamIds.length,ruleEvidence:r.promotion.ruleEvidence.map(x=>({id:x.ruleId,state:x.state,sourceCount:x.sourceIds.length,claimCount:x.claimIds.length}))},
  businessExpansion:{coverage:r.businessExpansion.coverage,holds:r.businessExpansion.holds,productionState:r.businessExpansion.production.state,wealthState:r.businessExpansion.resources.state,officerState:r.businessExpansion.responsibility.state,visibleProductionPaths:r.businessExpansion.production.paths.filter(x=>x.visibility==='visible').length,visibleWealthPaths:r.businessExpansion.resources.paths.filter(x=>x.visibility==='visible').length,visibleOfficerPaths:r.businessExpansion.responsibility.paths.filter(x=>x.visibility==='visible').length,candidates:r.businessExpansion.expansionChain.candidates.length,connected:r.businessExpansion.expansionChain.candidates.filter(x=>x.connection==='confirmed').length,capacityConfirmed:r.businessExpansion.wholeCapacityConfirmed,productionContinuity:r.businessExpansion.production.continuity.length,samePathContinuity:r.businessExpansion.production.samePathContinuity.length,wealthStrengthening:r.businessExpansion.resources.samePathStrengthening.length,responsibilityGrowth:r.businessExpansion.responsibility.samePathGrowth.length,formationCandidates:r.businessExpansion.expansionChain.formationCandidates.length,series:r.businessExpansion.temporal.series.length,missing:r.businessExpansion.missingUpstreamIds.length,ruleEvidence:r.businessExpansion.ruleEvidence.map(x=>({id:x.ruleId,state:x.state,sourceCount:x.sourceIds.length,claimCount:x.claimIds.length}))}
 };
}
function makeBirth(year,month,day,hour,minute,sex){return {calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex};}

const started=new Date().toISOString();
const t0=performance.now();
let seed=0x4d591201;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
const signatures=new Set(),corpus=[];
for(let i=0;i<120&&signatures.size<84;i++){
 const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
 const birth=makeBirth(year,month,day,Math.floor(random()*24),30,i%2?'male':'female');
 const snapshot=calculateAuthorizedMyeonghwaProductionSnapshot(birth,{now:new Date(reference)}).snapshot;
 const sig=Object.values(snapshot.pillars).map(p=>p.status==='resolved'?p.value.stem.value+p.value.branch.value:'?').join('/');
 if(signatures.has(sig))continue;
 signatures.add(sig);
 const p=prepareExpertReading('promotion-business-84',birth,reference,period);
 assert.equal(signature(p),sig);
 const before={hash:p.person.snapshot.calculationHash,integrated:p.person.assessment.scenarios[0].integratedYongshin.claim.claimId,chronology:p.person.chronology?.scenarios.map(x=>x.claim.claimId)??[]};
 const baseline=runExpertReading(p,{chapters:['career.promotion','business.expand']});
 freeze(p);
 const r=reviewExpertPromotionAndBusinessExpansion(p);
 const after=runExpertReading(p,{chapters:['career.promotion','business.expand']});
 assert.deepEqual(after.chapters.map(x=>x.claimIds),baseline.chapters.map(x=>x.claimIds));
 assert.deepEqual(after.meaningReviews,baseline.meaningReviews);
 const summary=audit(p,r);
 assert.equal(p.person.snapshot.calculationHash,before.hash);
 assert.equal(p.person.assessment.scenarios[0].integratedYongshin.claim.claimId,before.integrated);
 assert.deepEqual(p.person.chronology?.scenarios.map(x=>x.claim.claimId)??[],before.chronology);
 corpus.push({birth,signature:sig,...summary});
 if(corpus.length%10===0)stdout.write('84-chart corpus '+corpus.length+'/84\n');
}
assert.equal(corpus.length,84);
const focusedBirths=[
 makeBirth(1988,6,5,14,30,'female'),
 makeBirth(1967,5,27,0,30,'female'),
 makeBirth(1979,3,25,13,30,'female'),
 makeBirth(1971,1,31,9,30,'male'),
 makeBirth(1943,2,11,19,30,'female'),
 makeBirth(2025,3,15,10,30,'male')
];
const focused=[];
for(let i=0;i<focusedBirths.length;i++){
 const p=prepareExpertReading('promotion-business-focused',focusedBirths[i],reference,period);
 const r=reviewExpertPromotionAndBusinessExpansion(freeze(p));
 focused.push({birth:focusedBirths[i],...audit(p,r)});
}
const temporalBirth=makeBirth(1971,1,31,9,30,'male');
const temporalStart=performance.now();
const temporalPrepared=prepareExpertReading('promotion-business-12m',temporalBirth,reference,{startMonth:{year:2026,month:1},monthCount:12});
const temporal=reviewExpertPromotionAndBusinessExpansion(freeze(temporalPrepared));
const temporalSummary=audit(temporalPrepared,temporal);
assert.equal(temporal.promotion.temporal.available,true);
assert.equal(temporal.businessExpansion.temporal.available,true);
assert.ok(temporal.businessExpansion.temporal.independentFrames.length>0);
assert.ok(temporal.businessExpansion.temporal.series.every(x=>x.claimIds.length>0&&x.recordRefs.length>0));
const result={
 schema:'expert-promotion-business-expansion-verification.v1',
 startedAt:started,finishedAt:new Date().toISOString(),elapsedMs:Math.round(performance.now()-t0),
 corpus:{source:'test/expert-v11-compound-judgment.test.ts fixed-seed canonical-snapshot preflight',seed:'0x4d591201',uniqueNatalSignatures:corpus.length,baselineComparison:{chapters:['career.promotion','business.expand'],charts:corpus.length},period:'2026-02',coveragePromotion:count(corpus,x=>x.promotion.coverage),coverageBusinessExpansion:count(corpus,x=>x.businessExpansion.coverage),promotionCapacityConfirmed:corpus.filter(x=>x.promotion.capacityConfirmed).length,businessCapacityConfirmed:corpus.filter(x=>x.businessExpansion.capacityConfirmed).length,promotionMissingUpstream:corpus.filter(x=>x.promotion.missing>0).length,businessMissingUpstream:corpus.filter(x=>x.businessExpansion.missing>0).length,visibleOfficerPathObserved:corpus.filter(x=>x.promotion.visibleOfficerPaths>0).length,visibleProductionPathObserved:corpus.filter(x=>x.businessExpansion.visibleProductionPaths>0).length,visibleWealthPathObserved:corpus.filter(x=>x.businessExpansion.visibleWealthPaths>0).length,visibleResponsibilityPathObserved:corpus.filter(x=>x.businessExpansion.visibleOfficerPaths>0).length,records:corpus},
 focusedTargets:focused,
 temporal12m:{birth:temporalBirth,elapsedMs:Math.round(performance.now()-temporalStart),promotion:{...temporalSummary.promotion,independentFrames:temporal.promotion.temporal.independentFrames.length,series:temporal.promotion.temporal.series.length,transitions:temporal.promotion.temporal.transitions.length},businessExpansion:{...temporalSummary.businessExpansion,independentFrames:temporal.businessExpansion.temporal.independentFrames.length,series:temporal.businessExpansion.temporal.series.length,transitions:temporal.businessExpansion.temporal.transitions.length}}
};
writeFileSync(new URL('../expert-promotion-business-expansion-final-20261202.json',import.meta.url),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
log(JSON.stringify({elapsedMs:result.elapsedMs,corpus:result.corpus.uniqueNatalSignatures,coveragePromotion:result.corpus.coveragePromotion,coverageBusinessExpansion:result.corpus.coverageBusinessExpansion,promotionCapacityConfirmed:result.corpus.promotionCapacityConfirmed,businessCapacityConfirmed:result.corpus.businessCapacityConfirmed,missingPromotion:result.corpus.promotionMissingUpstream,missingBusiness:result.corpus.businessMissingUpstream,temporal12m:result.temporal12m.businessExpansion.series}));
