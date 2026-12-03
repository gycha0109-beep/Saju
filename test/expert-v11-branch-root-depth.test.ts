import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11BranchRootDepth} from '../src/reading/expert-v11-branch-root-depth.js';
import {writeFileSync} from 'node:fs';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput,monthCount=0)=>prepareExpertReading('branch-root-depth-v11',b,ref,monthCount?{startMonth:{year:2026,month:2},monthCount}:undefined);
const add=(m:Record<string,number>,k:string)=>{m[k]=(m[k]??0)+1;};
describe('branch root depth with actual calendar fixtures',()=>{
 it('audits the exact prior 84 chart corpus and all original withheld roots',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>(),old:Record<string,number>={},now:Record<string,number>={},categories:Record<string,number>={},newRules:Record<string,number>={},findingRules:Record<string,number>={},temporal:Record<string,number>={},newLinks:Record<string,number>={},remaining:Record<string,number>={},improvedByScope:Record<string,number>={},examples:Record<string,unknown>={},rows=[];
  for(let i=0;i<120&&sigs.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b,1);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const before=JSON.stringify(p),r=reviewV11BranchRootDepth(p),s=r.scenarios[0]!;
   expect(JSON.stringify(p)).toBe(before);
   expect(s.status).toBe('resolved');
   expect(s.roots).toHaveLength(r.previous.scenarios[0]!.roots.length);
   for(const q of s.roots){
    add(old,q.previousState);add(now,q.state);if(q.previousState==='withheld'){add(categories,q.auditCategory);if(q.state!=='withheld'){add(newRules,q.rule);add(improvedByScope,q.availabilityScope);examples[q.rule]??={b,sig,root:q};}}
    if(q.state==='withheld')add(remaining,q.auditCategory);
    if(q.previousState!=='withheld')expect(q.state).toBe(q.previousState);
    expect(q.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id))).toBe(true);
   }
   for(const f of [...s.independent,...s.combined])if(f.status==='resolved')for(const q of f.newRoots)add(newLinks,q.depthState);
   for(const t of s.rootLinkTransitions)add(newLinks,t.state);
   for(const x of s.paths)if(x.independentRootRetention)add(newLinks,'natal_independent_root_retention');
   for(const f of s.findings.filter(f=>f.state==='supported')){add(findingRules,f.rule);examples['finding_'+f.rule]??={b,sig,f};}
   for(const f of [...s.independent,...s.combined])if(f.status==='resolved')for(const q of f.roots){add(temporal,q.state);examples['temporal_'+q.state]??={b,sig,f:f.frameId,q};}
   expect(s.claim.upstreamClaimRefs.every(id=>p.context.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
   rows.push({b,sig,roots:s.roots.map(q=>({id:q.id,prior:q.previousState,state:q.state,category:q.auditCategory,rule:q.rule,contacts:q.contactIds,exposures:q.exactExposureNodeIds,counters:q.relationFindings.flatMap(f=>f.counterIds)}))});
  }
  expect(sigs.size).toBe(84);expect(old.withheld).toBe(639);
  expect(Object.values(categories).reduce((a,b)=>a+b,0)).toBe(639);
  expect(now.withheld).toBeLessThan(639);
  const report={charts:sigs.size,old,now,categories,newRules,findingRules,temporal,newLinks,remaining,improvedByScope,examples,rows};
  writeFileSync('expert-v11-branch-root-depth-audit-final-20261202.json',JSON.stringify(report,null,2));
  console.log('DEPTH_AUDIT',JSON.stringify({charts:sigs.size,old,now,categories,newRules,findingRules,temporal,newLinks,remaining,improvedByScope,examples}));
 },240000);
 it('missing or duplicated evidence does not promote roots',()=>{
  const p=prepare(birth(1979,10,10,4)),claim=p.person.assessment.scenarios[0]!.tongguanUse.claim;
  for(const modified of [{...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==claim.claimId)}},{...p,context:{...p.context,evidenceCatalog:[...p.context.evidenceCatalog,claim]}}]){
   const s=reviewV11BranchRootDepth(modified).scenarios[0]!;
   expect(s.status).toBe('withheld');expect(s.roots.every(r=>r.state==='withheld')).toBe(true);
  }
 });
 it('unknown hour remains unresolved and does not create a complete root graph',()=>{
  const p=prepare({...birth(1984,5,5,9),time:{known:false}}),r=reviewV11BranchRootDepth(p);
  expect(r.scenarios.every(s=>s.status==='withheld'&&s.roots.length===0)).toBe(true);
 });
});


it('bounded calendar targets verify source-specific relations and counterconditions',()=>{
 const input=[
 [1974,2,8,6],[1974,2,20,6],[1974,3,4,6],[1974,3,16,0],[1974,3,16,6],[1974,3,16,14],[1974,3,16,18],[1974,3,28,0],[1974,3,28,6],[1974,3,28,14],[1974,3,28,18],[1974,8,25,18],
 [1974,4,5,14],[1974,4,12,0],[1974,4,17,14],[1974,4,24,0],[1974,4,29,14],[1974,5,6,0],[1974,6,17,0],
 [1974,2,9,0],[1974,2,9,6],[1974,2,9,14],[1974,2,9,18],[1974,2,21,0],[1974,2,21,6],[1974,2,21,14],[1974,2,21,18],[1974,3,5,0],[1974,3,5,6],[1974,3,5,14],[1974,3,5,18],[1974,3,17,0],[1974,3,17,6],[1974,3,17,14],[1974,3,17,18],[1974,3,29,0],[1974,3,29,6],
 [1974,2,15,0],[1974,2,15,6],[1974,2,15,14],[1974,2,15,18],[1974,2,27,0],[1974,2,27,6],[1974,2,27,14],[1974,2,27,18],[1974,3,11,0],[1974,3,11,6],[1974,3,11,14],[1974,3,11,18],[1974,3,23,0],[1974,3,23,6],[1974,3,23,14],[1974,3,23,18],[1974,4,4,0],[1974,4,4,6],
 [1974,2,1,0],[1974,2,2,14],[1974,2,4,0],[1974,2,4,14],[1974,2,5,0],[1974,2,5,14],[1974,2,6,14],[1974,2,7,14]
 ] as const;
 const rows=input.map(([y,m,d,h])=>{const b=birth(y,m,d,h,'female'),p=prepare(b),s=reviewV11BranchRootDepth(p).scenarios[0]!;expect(s.status).toBe('resolved');return {b,pillars:Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')),findings:s.findings,roots:s.roots.map(r=>({id:r.id,state:r.state,rule:r.rule,prior:r.previousState,availability:r.availabilityScope})),paths:s.paths.map(q=>({id:q.id,available:q.rootDepthAvailableIds,restricted:q.rootDepthRestrictedIds,parallel:q.independentRootRetention}))};});
 const counts:Record<string,number>={},examples:Record<string,unknown>={};
 for(const row of rows){for(const f of row.findings){const k=f.rule+'_'+f.state;add(counts,k);examples[k]??={b:row.b,pillars:row.pillars,f};}for(const r of row.roots)if(r.prior==='withheld'&&r.state!=='withheld'){const k='root_'+r.rule;add(counts,k);examples[k]??={b:row.b,pillars:row.pillars,r};}}
 writeFileSync('expert-v11-branch-root-depth-target-evidence-final-20261202.json',JSON.stringify({count:rows.length,counts,examples,rows},null,2));
 console.log('DEPTH_TARGETS',JSON.stringify({count:rows.length,counts}));
 expect(rows.some(r=>r.findings.some(f=>f.state==='supported'))).toBe(true);
 expect(rows.some(r=>r.findings.some(f=>f.state==='withheld'))).toBe(true);
},120000);
it('non-day root clash is exact and cannot become whole-stem loss',()=>{
 const s=reviewV11BranchRootDepth(prepare(birth(1984,11,12,9,'female'))).scenarios[0]!;
 const r=s.roots.find(q=>q.id==='natal:hour:병');
 expect(r?.previousState).toBe('withheld');expect(r?.state).toBe('damaged');
 expect(r?.rule).toBe('ren_exact_hidden_clash_damage');
 expect(s.roots.filter(q=>q.slot==='hour'&&q.stem!=='병').every(q=>q.rule!=='ren_exact_hidden_clash_damage')).toBe(true);
 expect(s.paths.every(q=>!q.wholeStemReassigned)).toBe(true);
});
it('combination relief operates on exact contact and leaves original identity',()=>{
 const s=reviewV11BranchRootDepth(prepare(birth(1984,8,20,1,'female'))).scenarios[0]!;
 expect(s.findings.some(f=>f.rule==='isolated_combination_relief'&&f.state==='supported')).toBe(true);
 expect(s.roots.find(q=>q.id==='natal:hour:기')?.state).toBe('working');
 expect(s.stemDependencies.every(d=>d.wholeTransformation==='withheld')).toBe(true);
});

it('actual isolated six-combination and complete directional root support, with overlapping counterexample',()=>{
 const six=reviewV11BranchRootDepth(prepare(birth(1974,4,7,18,'female'))).scenarios[0]!;
 expect(six.findings.some(f=>f.rule==='six_combination_output_root_support'&&f.state==='supported')).toBe(true);
 expect(six.roots.find(r=>r.id==='natal:hour:신')?.rootAvailability).toBe('available');
 const directional=reviewV11BranchRootDepth(prepare(birth(1974,3,16,14,'female'))).scenarios[0]!;
 expect(directional.findings.some(f=>f.rule==='complete_directional_root_support'&&f.state==='supported')).toBe(true);
 expect(directional.roots.find(r=>r.id==='natal:year:갑')?.rootAvailability).toBe('available');
 const contrary=reviewV11BranchRootDepth(prepare(birth(1974,2,8,6,'female'))).scenarios[0]!;
 expect(contrary.findings.some(f=>f.rule==='complete_directional_root_support'&&f.state==='withheld')).toBe(true);
});
it('Sanming harm and punishment restrict the named hidden root, not the whole branch',()=>{
 const h=reviewV11BranchRootDepth(prepare(birth(1974,4,17,14,'female'))).scenarios[0]!;
 expect(h.roots.find(r=>r.id==='natal:day:계')?.state).toBe('limited');
 expect(h.roots.find(r=>r.id==='natal:day:계')?.rule).toBe('sanming_harm_local_pressure');
 const x=reviewV11BranchRootDepth(prepare(birth(1974,3,17,0,'female'))).scenarios[0]!;
 expect(x.roots.find(r=>r.id==='natal:day:무')?.rule).toBe('sanming_punishment_local_pressure');
 expect(x.roots.find(r=>r.id==='natal:day:무')?.state).toBe('limited');
 expect(x.roots.filter(r=>r.slot==='day'&&r.stem!=='무').every(r=>r.rule!=='sanming_punishment_local_pressure')).toBe(true);
});
it('same-element root support does not invent an exact exposed stem',()=>{
 const s=reviewV11BranchRootDepth(prepare(birth(1974,5,6,0,'female'))).scenarios[0]!;
 const r=s.roots.find(r=>r.id==='natal:year:병');
 expect(r?.rule).toBe('xu_uncontested_element_root_support');
 expect(r?.exactExposureNodeIds).toEqual([]);
 expect(r?.otherPolarityExposureNodeIds.length).toBeGreaterThan(0);
 expect(r?.availabilityScope).toBe('same_element_only');
});
it('actual incoming links and temporal roots retain exact evidence and source-ending distinctions',()=>{
 const s=reviewV11BranchRootDepth(prepare(birth(1989,5,30,4,'female'),2)).scenarios[0]!;
 const frames=[...s.independent,...s.combined].filter(f=>f.status==='resolved');
 expect(frames.length).toBeGreaterThan(0);
 const links=frames.flatMap(f=>f.newRoots);
 expect(links.some(r=>r.depthState!=='withheld')).toBe(true);
 expect(links.every(r=>r.wholeStemFunction==='withheld')).toBe(true);
 expect(s.rootLinkTransitions.every(r=>r.wholeFunctionEnding==='withheld')).toBe(true);
 expect(s.transitions.every(r=>r.wholeRecovery==='withheld')).toBe(true);
},30000);
