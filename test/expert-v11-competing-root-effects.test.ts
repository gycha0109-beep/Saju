import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11CompetingRootEffects} from '../src/reading/expert-v11-competing-root-effects.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput)=>prepareExpertReading('competing-root-v11',b,ref);
describe('source specific competing branch and half bureau',()=>{
 it('84 actual charts preserve previous results and verify new rule evidence',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={},rows=[];
  const add=(k:string,v:unknown)=>{counts[k]=(counts[k]??0)+1;examples[k]??=v;};
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),i%2?'male':'female'),p=prepare(b);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11CompetingRootEffects(p),s=r.scenarios[0]!;
   expect(s.status).toBe('resolved');expect(JSON.stringify(p)).toBe(before);
   for(const f of s.findings){
    add(f.kind+'_'+f.state,{b,sig,f});if(f.state==='supported')expect(f.conditions.length).toBeGreaterThan(0);
    if(f.kind.includes('half_bureau')||f.kind.includes('visible_center')){expect(f.members).toHaveLength(2);if(f.state==='supported'){expect(f.exposureSlots.length).toBeGreaterThan(0);expect(f.counterIds).toEqual([]);}}
   }
   for(const q of s.roots){
    add('prior_'+q.monthLocalState,{b,id:q.id});add('now_'+q.competingLocalState,{b,id:q.id});
    if(q.monthLocalState!=='withheld')expect(q.competingLocalState).toBe(q.monthLocalState);
    if(q.monthLocalState==='withheld'&&q.competingLocalState!=='withheld'){
     expect(q.competingFindingIds).toHaveLength(1);expect(s.findings.some(f=>f.id===q.competingFindingIds[0]&&f.state==='supported')).toBe(true);
     expect(q.competingExposureSlots.length+q.competingOtherPolaritySlots.length).toBeGreaterThan(0);add('new_'+q.competingRule,{b,sig,id:q.id,state:q.competingLocalState});
    }
    expect(q.wholeStemFunction).toBe('withheld');
   }
   rows.push({b,sig,findings:s.findings,improved:s.roots.filter(q=>q.monthLocalState==='withheld'&&q.competingLocalState!=='withheld').map(q=>({id:q.id,rule:q.competingRule,state:q.competingLocalState}))});
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
  }
  expect(seen.size).toBe(84);expect(counts.prior_withheld).toBe(563);
  writeFileSync('expert-v11-competing-root-audit-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples,rows},null,2),{flag:'wx'});
  console.log('COMPETING_ROOT_AUDIT',JSON.stringify(counts));
  expect(Object.keys(counts).some(k=>k.startsWith('xu_centered_half_bureau_'))).toBe(true);
  expect(counts.xu_centered_half_bureau_blocked).toBeGreaterThan(0);
 },120000);
 it('unknown hour or missing evidence cannot resolve competing contacts',()=>{
  const p=prepare(birth(1984,2,12,0)),id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const bad={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(q=>q.claimId!==id)}};
  for(const r of [reviewV11CompetingRootEffects(bad),reviewV11CompetingRootEffects(prepare({...birth(1984,2,12,0),time:{known:false}}))]){
   expect(r.scenarios.every(s=>s.status==='withheld'&&s.findings.length===0)).toBe(true);expect(r.maySell).toBe(false);
  }
 });
});


it('bounded actual calendar targets confirm the source-specific positive and blocked formations',()=>{
 const input={"scanned":14000,"targets":{"half":[{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":12},"time":{"known":true,"hour":18,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/계축/신유"},{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":20},"time":{"known":true,"hour":2,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/신유/기축"},{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":20},"time":{"known":true,"hour":4,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/신유/경인"},{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":20},"time":{"known":true,"hour":22,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/신유/기해"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":6},"time":{"known":true,"hour":12,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/무인/무오"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":10},"time":{"known":true,"hour":4,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/임오/임인"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":10},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/임오/계묘"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":10},"time":{"known":true,"hour":8,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/임오/갑진"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":10},"time":{"known":true,"hour":18,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/임오/기유"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":11},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/계미/을묘"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":18},"time":{"known":true,"hour":12,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/경인/임오"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":19},"time":{"known":true,"hour":14,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/신묘/을미"}],"arch":[{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":16},"time":{"known":true,"hour":2,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/정사/신축"},{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":24},"time":{"known":true,"hour":10,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/을축/을축/신사"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":6},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/무인/임술"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":14},"time":{"known":true,"hour":0,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/병술/무자"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":14},"time":{"known":true,"hour":4,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/병술/경인"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":14},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/병술/무술"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":18},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/경인/병술"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":26},"time":{"known":true,"hour":0,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/무술/임자"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":26},"time":{"known":true,"hour":4,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/무술/갑인"},{"b":{"calendarType":"solar","date":{"year":1974,"month":2,"day":26},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/무술/임술"},{"b":{"calendarType":"solar","date":{"year":1974,"month":3,"day":2},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병인/임인/경술"},{"b":{"calendarType":"solar","date":{"year":1984,"month":2,"day":10},"time":{"known":true,"hour":0,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/병인/갑술/갑자"}],"relief":[{"b":{"calendarType":"solar","date":{"year":1974,"month":1,"day":2},"time":{"known":true,"hour":18,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계축/갑자/계묘/신유"},{"b":{"calendarType":"solar","date":{"year":1974,"month":12,"day":22},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병자/정유/계묘"},{"b":{"calendarType":"solar","date":{"year":1974,"month":12,"day":28},"time":{"known":true,"hour":18,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑인/병자/계묘/신유"},{"b":{"calendarType":"solar","date":{"year":1984,"month":1,"day":4},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"계해/갑자/정유/계묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":9,"day":14},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/신해/신묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":9,"day":18},"time":{"known":true,"hour":10,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/을묘/신사"},{"b":{"calendarType":"solar","date":{"year":1984,"month":9,"day":24},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/신유/신묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":9,"day":30},"time":{"known":true,"hour":2,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/정묘/신축"},{"b":{"calendarType":"solar","date":{"year":1984,"month":9,"day":30},"time":{"known":true,"hour":22,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/정묘/신해"},{"b":{"calendarType":"solar","date":{"year":1984,"month":10,"day":4},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/계유/신미/신묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":12,"day":11},"time":{"known":true,"hour":18,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/병자/기묘/계유"},{"b":{"calendarType":"solar","date":{"year":1984,"month":12,"day":29},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/병자/정유/계묘"}],"duplicate":[{"b":{"calendarType":"solar","date":{"year":1984,"month":3,"day":10},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/정묘/계묘/임술"},{"b":{"calendarType":"solar","date":{"year":1984,"month":3,"day":17},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/정묘/경술/기묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":3,"day":22},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/정묘/을묘/병술"},{"b":{"calendarType":"solar","date":{"year":1984,"month":3,"day":29},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/정묘/임술/계묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":4,"day":3},"time":{"known":true,"hour":20,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/정묘/정묘/경술"},{"b":{"calendarType":"solar","date":{"year":1984,"month":10,"day":12},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/갑술/기묘/정묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":10,"day":24},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/갑술/신묘/신묘"},{"b":{"calendarType":"solar","date":{"year":1984,"month":11,"day":5},"time":{"known":true,"hour":6,"minute":30},"sexForTraditionalCalculation":"female"},"sig":"갑자/갑술/계묘/을묘"}]}} as {scanned:number;targets:Record<string,{b:BirthInput;sig:string}[]>};
 const rows=Object.entries(input.targets).flatMap(([target,cases])=>cases.map(({b,sig})=>{
  const p=prepare(b),s=reviewV11CompetingRootEffects(p).scenarios[0]!;
  expect(s.status).toBe('resolved');expect(Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/')).toBe(sig);
  return {target,b,sig,findings:s.findings,improved:s.roots.filter(r=>r.monthLocalState==='withheld'&&r.competingLocalState!=='withheld').map(r=>({id:r.id,state:r.competingLocalState,rule:r.competingRule}))};
 }));
 const counts:Record<string,number>={};
 for(const r of rows)for(const f of r.findings){const k=f.kind+'_'+f.state;counts[k]=(counts[k]??0)+1;}
 writeFileSync('expert-v11-competing-root-target-evidence-20261203-'+randomUUID()+'.json',JSON.stringify({scanned:input.scanned,counts,rows},null,2),{flag:'wx'});
 console.log('COMPETING_TARGETS',JSON.stringify(counts));
 expect(rows.some(r=>r.findings.some(f=>f.kind==='xu_centered_half_bureau'&&f.state==='supported'))).toBe(true);
 expect(rows.some(r=>r.findings.some(f=>f.kind==='xu_birth_storage_visible_center'&&f.state==='supported'))).toBe(true);
 expect(rows.some(r=>r.findings.some(f=>f.kind==='ziping_duplicate_punishment_reactivated'&&f.state==='supported'))).toBe(true);
 expect(rows.some(r=>r.findings.some(f=>f.state==='blocked'))).toBe(true);
},120000);

it('Ren Yin-Hai source calendar reproduction keeps the water route and wood roots separate',()=>{
 const cases=[];
 for(const y of [1911,1971,2031])for(let d=5;d<=28;d++){
  const b=birth(y,2,d,14);
  const p=prepare(b),sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
  if(sig==='신해/경인/병자/을미')cases.push({b,p,sig});
 }
 expect(cases.length).toBeGreaterThan(0);
 const rows=cases.map(({b,p,sig})=>{const s=reviewV11CompetingRootEffects(p).scenarios[0]!;return {b,sig,findings:s.findings,roots:s.roots.map(r=>({id:r.id,state:r.competingLocalState,prior:r.monthLocalState,rule:r.competingRule}))};});
 writeFileSync('expert-v11-ren-yin-hai-source-20261203-'+randomUUID()+'.json',JSON.stringify(rows,null,2),{flag:'wx'});
 expect(rows.some(r=>r.findings.some(f=>f.kind==='ren_yin_hai_water_generates_wood'&&f.state==='supported'))).toBe(true);
 expect(rows.every(r=>r.roots.filter(q=>q.id.endsWith(':임')).every(q=>q.rule!=='ren_yin_hai_water_generates_wood'))).toBe(true);
},120000);
