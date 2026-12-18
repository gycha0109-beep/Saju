import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11RelativeRootFunction} from '../src/reading/expert-v11-relative-root-function.js';
import {getHiddenStemMembership} from '../src/calculation/hidden-stems.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput,months=0)=>prepareExpertReading('relative-root-v11',b,ref,months?{startMonth:{year:2026,month:2},monthCount:months}:undefined);
describe('exact root relative force and downstream consumption',()=>{
 it('fixed 84 actual charts preserve prior local decisions and audit new relative force',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={},rows=[];
  const add=(k:string,v:unknown)=>{counts[k]=(counts[k]??0)+1;examples[k]??=v;};
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11RelativeRootFunction(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p)).toBe(before);
   for(const q of s.roots){
    add('prior_'+q.competingLocalState,{b,id:q.id});add('now_'+q.relativeLocalState,{b,id:q.id});
    expect(getHiddenStemMembership(q.branch).includes(q.stem)).toBe(true);
    if(q.competingLocalState!=='withheld')expect(q.relativeLocalState).toBe(q.competingLocalState);
    if(q.competingLocalState==='withheld'&&q.relativeLocalState!=='withheld'){
     expect(q.relativeFindings.length).toBeGreaterThan(0);add(q.relativeRule,{b,sig,root:q});
     expect(q.relativeFindings.every(f=>f.rootId===q.id&&f.sourceRootIds.every(id=>s.roots.some(r=>r.id===id))&&f.sourceIds.length>0)).toBe(true);
    }
   }
   for(const q of s.paths){
    add('path_'+q.relativePathState,{b,sig,q});
    expect(q.workingExactIds.every(id=>s.roots.some(r=>r.id===id&&r.stem===q.stem&&r.relativeLocalState==='working'))).toBe(true);
    expect(q.otherPolarityIds.every(id=>s.roots.some(r=>r.id===id&&r.stem!==q.stem&&r.element===q.element))).toBe(true);
    expect(q.wholeStemFunction).toBe('withheld');
   }
   for(const d of s.stemDependencies){
    if(d.independentEffectiveRootIds.length)add('independent_effective_transformation_support',{b,sig,d});
    for(const x of d.repeatControl)if(x.relativeControl==='actual_rooted_control_route')add('repeat_control_route',{b,sig,x});
    expect(d.wholeTransformation).toBe('withheld');expect(d.memberRoots.every(x=>x.rootDiversion==='withheld')).toBe(true);
   }
   for(const c of s.chainLinks)if(c.relativeNodes.some(n=>n.relativeRoots.some(r=>r.state==='working')))add('compound_exact_support',{b,sig,c});
   for(const c of s.specialistLinks)for(const x of c.relativeChains)add('specialist_'+c.chapterId,{b,sig,x});
   rows.push({b,sig,findings:s.findings,improved:s.roots.filter(r=>r.competingLocalState==='withheld'&&r.relativeLocalState!=='withheld').map(r=>({id:r.id,state:r.relativeLocalState,rule:r.relativeRule}))});
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
  }
  expect(seen.size).toBe(84);expect(counts.prior_withheld).toBe(563);
  writeFileSync('expert-v11-relative-root-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples,rows},null,2),{flag:'wx'});
  console.log('RELATIVE_ROOT_AUDIT',JSON.stringify(counts));
  expect(counts.now_withheld).toBe(563-rows.reduce((n,row)=>n+row.improved.length,0));
  expect(counts.sanming_exact_earth_lu_root_support).toBeGreaterThan(0);
 },120000);
 it('actual stem dependency targets consume new root results without general transformation or role replacement',()=>{
  for(const b of [birth(1907,2,8,4,'male'),birth(1907,2,13,6,'male'),birth(1979,10,10,4,'male'),birth(1907,2,6,14,'male'),birth(1940,9,15,16,'male'),birth(1985,9,2,10),birth(1937,12,20,16)]){
   const r=reviewV11RelativeRootFunction(prepare(b)),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');
   expect(s.stemDependencies.every(d=>d.wholeTransformation==='withheld'&&d.memberRoots.every(x=>x.rootDiversion==='withheld'))).toBe(true);
   for(const d of s.stemDependencies)for(const id of d.independentEffectiveRootIds)expect(s.roots.some(r=>r.id===id&&r.relativeLocalState==='working')).toBe(true);
  }
 });
 it('unknown hour and missing or duplicate original evidence do not confirm relative root effects',()=>{
  const p=prepare(birth(1984,2,12,0)),c=p.person.assessment.scenarios[0]!.tongguanUse.claim;
  const bad={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==c.claimId)}};
  const duplicate={...p,context:{...p.context,evidenceCatalog:[...p.context.evidenceCatalog,c]}};
  for(const q of [bad,duplicate,prepare({...birth(1984,2,12,0),time:{known:false}})]){
   const s=reviewV11RelativeRootFunction(q).scenarios[0]!;
   expect(s.status).toBe('withheld');expect(s.findings).toEqual([]);expect(s.roots.every(r=>r.relativeLocalState==='withheld')).toBe(true);
  }
 });
 it('same-scope actual independent and combined periods keep support and recovery separate',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={};
  const add=(k:string,v:unknown)=>{counts[k]=(counts[k]??0)+1;examples[k]??=v;};
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b,1);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const s=reviewV11RelativeRootFunction(p).scenarios[0]!;
   for(const f of [...s.independent,...s.combined])if(f.status==='resolved'){
    expect(f.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id))).toBe(true);
    for(const x of f.findings)add('finding_'+x.rule,{b,sig,frame:f.frameId,x});
    for(const x of f.roots)add('root_'+x.state,{b,sig,frame:f.frameId,x});
    for(const x of f.incomingRoots){add('incoming_'+x.state,{b,sig,frame:f.frameId,x});if(x.findings.length)expect(x.findings.every(z=>z.rootId===x.id)).toBe(true);}
    for(const x of f.paths){add('path_'+x.relativePathState,{b,sig,frame:f.frameId,x});for(const id of x.relativeAddedEffectiveIds){add('newly_consumed_incoming_root',{b,sig,frame:f.frameId,x,id});expect(f.incomingRoots.some(r=>r.id===id&&r.stem===x.stem&&r.state==='working'&&r.findings.some(z=>z.supportPathIds.includes(x.id)))).toBe(true);}expect(x.relativeIncomingIds.every(id=>!f.incomingRoots.some(r=>r.id===id&&['limited','damaged','lost'].includes(r.state)))).toBe(true);}
   }
   for(const d of s.stemDependencies)for(const f of [...d.relativeIndependent,...d.relativeCombined]){
    expect(f.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id))).toBe(true);
    expect(f.wholeTransformation).toBe('withheld');
    const frame=[...s.independent,...s.combined].find(x=>x.frameId===f.frameId);
    for(const x of f.independentSupport){
     const path=frame?.paths.find(q=>q.id===x.key);expect(x.retained).toEqual(path?.relativeRetainedIds);expect(x.incoming).toEqual(path?.relativeIncomingIds);
    }
   }
   for(const m of s.methodLinks)for(const q of m.relativeTemporalPaths){
    const path=s.combined.find(f=>f.frameId===q.frameId)?.paths.find(x=>x.id===m.exactStemPathKey);
    expect(q.incoming).toEqual(path?.relativeIncomingIds);expect(q.restricted).toEqual(path?.relativeRestrictedIds);
   }
   for(const t of s.transitions){
    if(t.localRecovery!=='withheld')add('recovery',{b,sig,t});
    expect(t.wholeRecovery).toBe('withheld');
   }
  }
  expect(seen.size).toBe(84);
  writeFileSync('expert-v11-relative-root-time-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples},null,2),{flag:'wx'});
  console.log('RELATIVE_TIME_AUDIT',JSON.stringify(counts));
  expect(Object.keys(counts).some(k=>k.startsWith('finding_'))).toBe(true);expect(counts.newly_consumed_incoming_root??0).toBeGreaterThan(0);
 },240000);
});


it('actual Xu source positions distinguish interposed fire from strong metal overcoming relief',()=>{
 const a=reviewV11RelativeRootFunction(prepare(birth(2017,2,23,16,'male'))).scenarios[0]!;
 const b=reviewV11RelativeRootFunction(prepare(birth(2051,8,30,4,'male'))).scenarios[0]!;
 expect(a.status).toBe('resolved');expect(b.status).toBe('resolved');
 expect(a.roots.find(r=>r.id==='natal:month:갑')?.relativeLocalState).toBe('working');
 expect(a.roots.find(r=>r.id==='natal:hour:경')?.relativeLocalState).toBe('limited');
 expect(b.roots.find(r=>r.id==='natal:hour:갑')?.relativeLocalState).toBe('limited');
 const near=reviewV11RelativeRootFunction(prepare(birth(2017,2,23,14,'male'))).scenarios[0]!;
 expect(near.findings.every(f=>!f.rule.startsWith('xu_exact_'))).toBe(true);
 console.log('XU_SOURCE_WITNESS',JSON.stringify([a,b].map(s=>s.findings.filter(f=>f.rule.startsWith('xu_exact_')))));
});
it('actual Ren major luck case restricts only the named natal root in the exact independent scope',()=>{
 const input=birth(2048,10,3,10,'male');
 const p=prepareExpertReading('ren-source-luck',input,'2072-02-15T03:00:00.000Z',{startMonth:{year:2072,month:2},monthCount:1});
 const s=reviewV11RelativeRootFunction(p).scenarios[0]!;
 const frames=s.independent.filter(f=>f.findings.some(x=>x.rule==='ren_exact_jiazi_luck_uproots_wu'));
 expect(frames.length).toBeGreaterThan(0);
 expect(frames.every(f=>f.roots.some(r=>r.id==='natal:day:정'&&r.state==='lost'))).toBe(true);
 expect(s.combined.every(f=>f.findings.every(x=>x.rule!=='ren_exact_jiazi_luck_uproots_wu'))).toBe(true);
 const earlier=prepareExpertReading('ren-source-luck',input,'2062-02-15T03:00:00.000Z',{startMonth:{year:2062,month:2},monthCount:1});
 expect(reviewV11RelativeRootFunction(earlier).scenarios[0]!.independent.every(f=>f.findings.every(x=>x.rule!=='ren_exact_jiazi_luck_uproots_wu'))).toBe(true);
 console.log('REN_SOURCE_WITNESS',JSON.stringify(frames.map(f=>({frame:f.frameId,start:f.start,end:f.endExclusive,findings:f.findings}))));
},30000);
