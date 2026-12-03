import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11RootActivation} from '../src/reading/expert-v11-root-activation.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput,months=0)=>prepareExpertReading('root-activation',b,ref,months?{startMonth:{year:2026,month:2},monthCount:months}:undefined);
describe('root availability and actual luck exposure',()=>{
 it('audits the identical 84 calendar chart corpus and newly generated exact links',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={};
  const add=(k:string,v:unknown)=>{counts[k]=(counts[k]??0)+1;examples[k]??=v;};
  for(let i=0;i<120&&seen.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const b=birth(year,month,day,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b,1);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11RootActivation(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p)).toBe(before);
   for(const q of s.roots){
    add('prior_'+q.originalRootState,{b,id:q.id});add('local_'+q.localState,{b,id:q.id});
    if(q.originalRootState==='withheld')add('prior_gap_'+q.activation+'_'+q.potential,{b,root:q.id,grade:q.grade});
    if(q.originalRootState!=='withheld')expect(q.localState).toBe(q.originalRootState);
    if(q.storageContactEffect!=='not_established')add('storage_non_inference',{b,id:q.id});
    if(q.activation==='latent_no_exposure')expect(q.wholeStemFunction).toBe('withheld');
   }
   for(const f of [...s.independent,...s.combined])if(f.status==='resolved')for(const q of f.links){
    add('link_'+q.kind,{b,frame:f.frameId,q});
    if(!q.originalLink)add('additional_'+q.kind,{b,frame:f.frameId,q});
    expect(q.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id))).toBe(true);
   }
   for(const t of s.transitions){add(t.sourceEnded?'sourceEnded':'supportNotReobserved',{b,t});expect(t.actualFunctionEnding).toBe('withheld');}
   expect(s.stemDependencies.every(d=>d.wholeTransformation==='withheld')).toBe(true);
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
  }
  expect(seen.size).toBe(84);
  expect(counts.prior_withheld).toBe(587);
  expect(counts.additional_incoming_principal_root_for_natal_stem).toBeGreaterThan(0);
  expect((counts.additional_major_luck_latent_root_exposure??0)+(counts.additional_short_layer_latent_root_exposure??0)).toBeGreaterThan(0);
  writeFileSync('expert-v11-root-activation-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples},null,2),{flag:'wx'});
  console.log('ROOT_ACTIVATION_AUDIT',JSON.stringify(counts));
 },240000);
 it('unknown birth hour and missing original evidence cannot generate an activation',()=>{
  const p=prepare(birth(1989,5,30,4,'female'),1);
  const id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const invalid={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==id)}};
  for(const r of [reviewV11RootActivation(invalid),reviewV11RootActivation(prepare({...birth(1989,5,30,4,'female'),time:{known:false}}))]){
   expect(r.scenarios.every(s=>s.status==='withheld'&&s.roots.every(q=>q.localState==='withheld')&&[...s.independent,...s.combined].every(f=>f.links.length===0))).toBe(true);
  }
 });
 it('actual incoming root activation does not assign whole-stem function or alter prior specialist results',()=>{
  const p=prepare(birth(1989,5,30,4,'female'),2);
  const before=JSON.stringify(p),r=reviewV11RootActivation(p),s=r.scenarios[0]!;
  expect(JSON.stringify(p)).toBe(before);
  expect([...s.independent,...s.combined].some(f=>f.status==='resolved'&&f.links.length)).toBe(true);
  expect(r.previous.previous.previous.base.previous.promotion.actualPromotion).toBe('not_assessed');
  expect(s.roots.every(q=>q.wholeStemFunction==='withheld')).toBe(true);
  expect(r.maySell).toBe(false);
 },30000);
});
