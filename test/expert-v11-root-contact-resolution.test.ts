import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11RootContactResolution} from '../src/reading/expert-v11-root-contact-resolution.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput)=>prepareExpertReading('root-contact-ren',b,ref);
describe('Ren source-specific actual elemental contacts',()=>{
 it('84 original calendar charts check each new local rule and preserve earlier results',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={},rows=[];
  const add=(k:string,v:unknown)=>{counts[k]=(counts[k]??0)+1;examples[k]??=v;};
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11RootContactResolution(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p)).toBe(before);
   for(const q of s.roots){
    add('prior_'+q.originalModelState,{b,id:q.id});add('ren_'+q.renLocalState,{b,id:q.id});
    if(q.originalModelState!=='withheld')expect(q.renLocalState).toBe(q.originalModelState);
    if(q.renLatentPreservation){expect(q.renLocalState).toBe('withheld');add('latent_preservation',{b,id:q.id,rule:q.renRule});}
    if(q.originalModelState==='withheld'&&q.renLocalState!=='withheld'){
     expect(q.renContactIds.length).toBeGreaterThan(0);expect(q.renConditions.length).toBeGreaterThan(0);expect(q.renSourceIds).toHaveLength(1);
     expect(q.renExposureSlots.length+q.renOtherPolaritySlots.length).toBeGreaterThan(0);add(q.renRule,{b,sig,root:q});
    }
    expect(q.wholeStemFunction).toBe('withheld');
   }
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
   rows.push({b,sig,improved:s.roots.filter(q=>q.originalModelState==='withheld'&&q.renLocalState!=='withheld').map(q=>({id:q.id,state:q.renLocalState,rule:q.renRule,contacts:q.renContactIds}))});
  }
  expect(seen.size).toBe(84);expect(counts.prior_withheld).toBe(587);expect(counts.ren_withheld).toBeLessThan(587);
  writeFileSync('expert-v11-root-ren-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples,rows},null,2),{flag:'wx'});
  console.log('REN_ROOT_AUDIT',JSON.stringify(counts));
 },120000);
 it('no activation or new contact result for missing proof or unknown hour',()=>{
  const p=prepare(birth(1984,8,20,1,'female')),id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const q={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==id)}};
  for(const result of [reviewV11RootContactResolution(q),reviewV11RootContactResolution(prepare({...birth(1984,8,20,1,'female'),time:{known:false}}))]){
   expect(result.scenarios.every(s=>s.status==='withheld'&&s.roots.every(q=>q.renLocalState==='withheld'))).toBe(true);
   expect(result.maySell).toBe(false);
  }
 });
});
