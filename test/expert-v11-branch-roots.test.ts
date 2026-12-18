import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11BranchRoots} from '../src/reading/expert-v11-branch-roots.js';
import {reviewV11StemDepth} from '../src/reading/expert-v11-stem-depth.js';
import {getHiddenStemMembership} from '../src/calculation/hidden-stems.js';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput,monthCount=0)=>prepareExpertReading('branch-root-v11',b,ref,monthCount?{startMonth:{year:2026,month:2},monthCount}:undefined);
describe('individual branch-root effectiveness, source limits and integration',()=>{
 it('exact stem and other polarity roots are separate, canonical storage order is not rank',()=>{
  const p=prepare(birth(1908,7,8,8)),s=reviewV11BranchRoots(p).scenarios[0]!;
  expect(s.status).toBe('resolved');
  expect(s.roots.every(r=>getHiddenStemMembership(r.branch).includes(r.stem))).toBe(true);
  expect(new Set(s.roots.map(r=>r.id)).size).toBe(s.roots.length);
  expect(s.paths.some(x=>x.sameElementRootIds.length>0)).toBe(true);
  expect(s.paths.every(x=>x.exactRootIds.every(id=>!x.sameElementRootIds.includes(id)))).toBe(true);
  expect(s.roots.every(r=>r.quality.actualMonthCommand==='withheld')).toBe(true);
 });
 it('real positive and negative non-day transformation dependencies are linked without altering prior judgment',()=>{
  for(const [b,expected] of [[birth(1907,2,8,4),true],[birth(1907,2,13,6),true],[birth(1979,10,10,4),false],[birth(1907,2,6,14),false],[birth(1940,9,15,16),false]] as const){
   const p=prepare(b),before=JSON.stringify(p),old=reviewV11StemDepth(p),result=reviewV11BranchRoots(p);
   expect(result.previous).toEqual(old);
   expect(JSON.stringify(p)).toBe(before);
   const s=result.scenarios[0]!;
   expect(s.stemDependencies.some(x=>x.independentEffectiveRootIds.length>0)).toBe(expected);
   expect(s.stemDependencies.every(x=>x.wholeTransformation==='withheld'&&x.rootDiversion==='withheld')).toBe(true);
   console.log('ROOT_TARGET',JSON.stringify({b,roots:s.roots.map(r=>({id:r.id,state:r.state,reason:r.reason})),dependencies:s.stemDependencies.map(d=>({id:d.judgmentId,roots:d.independentEffectiveRootIds}))}));
  }
 });
 it('missing and duplicate proof suppress actual local root findings',()=>{
  const p=prepare(birth(1979,10,10,4)),claim=p.person.assessment.scenarios[0]!.tongguanUse.claim;
  for(const modified of [{...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==claim.claimId)}},{...p,context:{...p.context,evidenceCatalog:[...p.context.evidenceCatalog,claim]}}]){
   const s=reviewV11BranchRoots(modified).scenarios[0]!;
   expect(s.roots.every(r=>r.state==='withheld')).toBe(true);
   expect(s.claim.upstreamClaimRefs).not.toContain(claim.claimId);
  }
 });
 it('unknown hour is not a resolved root graph',()=>{
  const p=prepare({...birth(1984,5,5,9),time:{known:false}}),r=reviewV11BranchRoots(p);
  expect(r.scenarios.every(s=>s.status==='withheld'&&s.roots.length===0)).toBe(true);
 });
 it('exact temporal claims and source ending remain distinct from functional recovery',()=>{
  const p=prepare(birth(1940,10,17,11),2),r=reviewV11BranchRoots(p).scenarios[0]!;
  const f=[...r.independent,...r.combined].filter(x=>x.status==='resolved');
  expect(f.length).toBeGreaterThan(0);
  expect(f.every(x=>x.roots.length===r.roots.length)).toBe(true);
  expect(f.every(x=>x.roots.every(q=>q.wholeRecovery==='withheld'))).toBe(true);
  expect(r.transitions.every(x=>x.wholeRecovery==='withheld')).toBe(true);
  expect(r.claim.upstreamClaimRefs.every(id=>p.context.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
  expect(r.claim.upstreamClaimRefs).toEqual(r.index.upstreamClaimRefs);
  console.log('ROOT_TIME',JSON.stringify({frames:f.length,newRoots:f.flatMap(x=>x.newRoots).map(x=>x.state),states:f.flatMap(x=>x.roots).reduce<Record<string,number>>((a,x)=>(a[x.state]=(a[x.state]??0)+1,a),{}),transitions:r.transitions.length}));
 },30000);
 it('fixed prior 84 calendar charts preserve original outputs and root identity',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>(),metrics:Record<string,number>={},kinds:Record<string,number>={},examples:Record<string,unknown>={};
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const b=birth(year,month,day,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const before=JSON.stringify(p.person.snapshot),r=reviewV11BranchRoots(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p.person.snapshot)).toBe(before);
   expect(s.roots.every(x=>x.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id)))).toBe(true);
   for(const x of s.roots){metrics[x.state]=(metrics[x.state]??0)+1;if(!examples[x.state])examples[x.state]={b,sig,root:x};}
   for(const c of s.contacts)kinds[c.kind]=(kinds[c.kind]??0)+1;
   for(const x of s.paths)if(x.parallelSupport){metrics.parallel=(metrics.parallel??0)+1;examples.parallel??={b,sig,path:x};}
   expect(s.paths.every(x=>x.wholeFunctionLoss==='withheld')).toBe(true);
   expect(r.previous.productReleaseAuthorized).toBe(false);
  }
  expect(sigs.size).toBe(84);
  expect(metrics.working).toBeGreaterThan(0);expect(metrics.withheld).toBeGreaterThan(0);
  console.log('ROOT_CORPUS',JSON.stringify({charts:sigs.size,metrics,kinds,examples}));
 },120000);
});


it('actual calendar local clash loss and preservation remain distinct from overlapping contacts',()=>{
 const cases=[[birth(1956,8,17,20,'female'),'hour','lost'],[birth(1958,4,29,0,'female'),'year','lost'],[birth(1952,10,17,0,'female'),'month','lost'],[birth(1952,10,17,2,'female'),'month','withheld'],[birth(2057,5,30,18,'female'),'month','working'],[birth(1954,5,6,4,'female'),'month','lost']] as const;
 for(const [b,slot,state] of cases){const p=prepare(b),s=reviewV11BranchRoots(p).scenarios[0]!;const element=p.person.assessment.scenarios[0]!.pillars.day!.stem.element;expect(s.roots.some(r=>r.slot===slot&&r.element===element&&r.state===state)).toBe(true);expect(s.paths.every(r=>r.wholeFunctionLoss==='withheld')).toBe(true);}
});
it('source-scoped wood bureau and independent root support: actual calendar targets',()=>{
 const cases=[birth(1975,12,3,4),birth(1975,12,3,6),birth(1975,12,3,2),birth(1975,3,18,14),birth(1995,3,13,14),birth(1998,3,17,14),birth(1970,1,28,4),birth(1970,9,9,22),birth(1970,4,10,2),birth(1970,11,9,0),birth(1971,5,12,12),birth(1977,3,30,8),birth(1981,5,9,12),birth(1984,5,24,20),birth(1984,6,3,12)];
 const reports=cases.map(b=>reviewV11BranchRoots(prepare(b)).scenarios[0]!);
 for(const [i,s] of reports.entries())console.log('ROOT_BUREAU',JSON.stringify({b:cases[i],limited:s.roots.filter(r=>r.state==='limited'),compensations:s.compensations}));
 expect(reports.some(s=>s.roots.some(r=>r.state==='limited'))).toBe(true);
 expect(reports.some(s=>s.compensations.length>0)).toBe(true);
 expect(reports.every(s=>s.compensations.every(c=>c.repair==='withheld'&&c.sufficiency==='withheld'&&c.independentRootIds.every(id=>!c.affectedRootIds.includes(id))))).toBe(true);
});
it('prior clash source targets and root identity checks',()=>{
 for(const b of [birth(1979,10,10,4),birth(1907,2,6,14),birth(1940,9,15,16),birth(1963,2,10,6,'female'),birth(1956,8,17,20,'female'),birth(1958,4,29,0,'female'),birth(1968,2,15,0,'female'),birth(1952,10,17,0,'female'),birth(1952,10,17,2,'female'),birth(2057,5,30,18,'female'),birth(1954,5,6,4,'female')]){
  const p=prepare(b),s=reviewV11BranchRoots(p).scenarios[0]!;
  expect(s.roots.every(r=>getHiddenStemMembership(r.branch).includes(r.stem))).toBe(true);expect(s.paths.every(r=>r.wholeFunctionLoss==='withheld')).toBe(true);
  console.log('ROOT_PROBE',JSON.stringify({b,root:s.roots.map(r=>[r.id,r.state,r.reason]),paths:s.paths.map(r=>[r.id,r.state,r.workingRootIds,r.lightRootIds]),dep:s.stemDependencies.map(d=>[d.judgmentId,d.independentEffectiveRootIds,d.lightSupportRootIds]),old:p.person.assessment.scenarios[0]!.clashRootEffects?.effects.map(e=>[e.root,e.supportFunction,e.extraRelationIds,e.localCounterevidence]),strength:p.person.assessment.scenarios[0]!.strengthJudgment.roots.map(r=>[r.position,r.state])}));
 }
});

it('bounded actual calendar scan of previous non-day targets and time root evidence',()=>{
 const ts=[birth(1979,10,10,4),birth(1979,10,11,0),birth(1979,10,11,20),birth(1979,10,12,16),birth(1979,10,17,16),birth(1907,2,5,14),birth(1907,2,5,16),birth(1907,2,5,18),birth(1907,2,5,20),birth(1907,2,6,14),birth(1907,2,8,4),birth(1907,2,8,6),birth(1907,2,13,4),birth(1907,2,13,6),birth(1907,2,14,0),birth(1907,2,14,2),birth(1907,2,14,4),birth(1907,2,14,8),birth(1907,2,14,18)];
 const positive=[],light=[],none=[];
 for(const b of ts){const s=reviewV11BranchRoots(prepare(b)).scenarios[0]!; const d=s.stemDependencies.find(x=>x.independentEffectiveRootIds.length); if(d)positive.push({b,roots:d.independentEffectiveRootIds});else if(s.stemDependencies.some(x=>x.lightSupportRootIds.length))light.push(b);else none.push(b);}
 expect(positive.length).toBe(7);expect(light.length).toBe(5);expect(none.length).toBe(7);
 console.log('ROOT_TRANSFORMATION_TARGETS',JSON.stringify({positive,light,none}));
 const metrics:Record<string,number>={},examples:Record<string,unknown>={};
 let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};const sigs=new Set<string>();
 for(let i=0;i<120&&sigs.size<84;i++){
  const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
  const b=birth(year,month,day,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b,1);
  const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
  if(sigs.has(sig))continue;sigs.add(sig);const s=reviewV11BranchRoots(p).scenarios[0]!;
  for(const r of s.roots){const k='natal_'+r.state;metrics[k]=(metrics[k]??0)+1;examples[k]??={b,id:r.id,reason:r.reason};}
  for(const r of s.paths.filter(x=>x.parallelSupport)){metrics.natal_parallel=(metrics.natal_parallel??0)+1;examples.natal_parallel??={b,id:r.id};}
  for(const f of [...s.independent,...s.combined])if(f.status==='resolved'){
   for(const r of f.roots){const k='root_'+r.state;metrics[k]=(metrics[k]??0)+1;examples[k]??={b,id:r.id,frame:f.frameId,reason:r.reason};}
   for(const r of f.newRoots){const k='new_'+r.state;metrics[k]=(metrics[k]??0)+1;examples[k]??={b,id:r.id,frame:f.frameId};}
   for(const r of f.pathChanges){const k='path_'+r.state;metrics[k]=(metrics[k]??0)+1;examples[k]??={b,id:r.id,frame:f.frameId};}
  }
  for(const t of s.transitions){expect(t.wholeRecovery).toBe('withheld');metrics.linkNoLongerObserved=(metrics.linkNoLongerObserved??0)+t.linkNoLongerObserved.length;metrics.sourceEnded=(metrics.sourceEnded??0)+t.sourceEnded.length;if(t.sourceEnded.length)examples.sourceEnded??={b,transition:t};}
 }
 expect(sigs.size).toBe(84);
 expect(metrics.new_new_root).toBeGreaterThan(0);expect(metrics.root_maintained).toBeGreaterThan(0);expect(metrics.sourceEnded).toBeGreaterThan(0);
 console.log('ROOT_TIME_CORPUS',JSON.stringify({metrics,examples}));
},180000);
