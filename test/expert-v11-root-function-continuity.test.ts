import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11RootFunctionContinuity} from '../src/reading/expert-v11-root-function-continuity.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput,months=1)=>prepareExpertReading('root-function-continuity',b,ref,{startMonth:{year:2026,month:2},monthCount:months});
describe('exact root path continuity',()=>{
 it('84 actual calendar charts verify independent incoming root and retention in matching frames',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={};
  const add=(key:string,value:unknown)=>{counts[key]=(counts[key]??0)+1;examples[key]??=value;};
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11RootFunctionContinuity(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p)).toBe(before);
   const activation=r.previous.previous.previous.previous.scenarios[0]!;
   for(const f of [...s.independent,...s.combined])if(f.status==='resolved'){
    const af=[...activation.independent,...activation.combined].find(x=>x.frameId===f.frameId);
    expect(af?.status).toBe('resolved');
    for(const q of f.paths){
     add(q.state,{b,sig,frame:f.frameId,q});
     expect(q.wholeStemFunction).toBe('withheld');
     expect(q.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id))).toBe(true);
     if(q.incomingRootIds.length){
      expect(q.exactStemFree).toBe(true);
      expect(q.incomingRootIds.every(id=>af?.links.some(l=>l.rootId===id&&l.stem===q.stem&&l.exposedOccurrence==='natal:'+q.slot))).toBe(true);
      expect(q.incomingRootIds.every(id=>f.activeOccurrences.some(o=>id.startsWith(o+':')))).toBe(true);
     }
     if(q.state==='reinforced_exact_root_support')expect(q.retainedRootIds.length*q.incomingRootIds.length).toBeGreaterThan(0);
     if(q.state==='independent_replacement_root_support')expect(q.natalRestrictedRootIds.length).toBeGreaterThan(0);
    }
   }
   for(const m of s.methodLinks)for(const link of m.temporalExactPaths){
    const f=s.combined.find(q=>q.frameId===link.frameId);
    const path=f?.paths.find(q=>q.id===m.exactStemPathKey);
    expect(path).toBeDefined();expect(link.rootIds).toEqual(path?.incomingRootIds);expect(link.claimIds).toEqual(path?.claimIds);
    add('method_exact_temporal_link',{b,sig,method:m.method,path:m.exactStemPathKey,link});
   }
   for(const t of s.transitions){
    expect(t.wholeStemRecovery).toBe('withheld');
    if(t.regainedSameRootIds.length)add('local_recovery', {b,sig,t});
    if(t.endedSourceRootIds.length)add('source_ended',{b,sig,t});
   }
  }
  expect(seen.size).toBe(84);
  writeFileSync('expert-v11-root-function-continuity-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples},null,2),{flag:'wx'});
  console.log('ROOT_CONTINUITY_AUDIT',JSON.stringify(counts));
  expect((counts.reinforced_exact_root_support??0)+(counts.new_exact_root_support??0)+(counts.independent_replacement_root_support??0)).toBeGreaterThan(0);
 },240000);
 it('unknown birth hour and missing original evidence do not create local support paths',()=>{
  const p=prepare(birth(1989,5,30,4)),id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const invalid={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==id)}};
  for(const r of [reviewV11RootFunctionContinuity(invalid),reviewV11RootFunctionContinuity(prepare({...birth(1989,5,30,4),time:{known:false}}))]){
   expect(r.scenarios.every(s=>s.status==='withheld'&&[...s.independent,...s.combined].every(f=>f.paths.length===0))).toBe(true);expect(r.maySell).toBe(false);
  }
 });
});
