import {describe,it,expect} from 'vitest';
import type {BirthInput,EarthlyBranch} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {commandPhaseAt,MONTH_COMMAND_TABLES,resolveMonthCommand} from '../src/calculation/expert-v11-month-command.js';
import {reviewV11MonthRootEffects} from '../src/reading/expert-v11-month-root-effects.js';
import {writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const dayMs=86400000,ref='2026-02-15T03:00:00.000Z';
const birth=(year:number,month:number,day:number,hour:number,minute=30,sex:'male'|'female'='female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
const prepare=(b:BirthInput)=>prepareExpertReading('month-root-v11',b,ref);
describe('source-specific actual solar month command',()=>{
 it('all 24 source tables cover half-open actual months without overlap or phantom canonical roots',()=>{
  for(const model of ['sanming','xu'] as const)for(const branch of Object.keys(MONTH_COMMAND_TABLES[model]) as EarthlyBranch[]){
   const phases:readonly {days:number}[]=MONTH_COMMAND_TABLES[model][branch];expect(phases.reduce((n,x)=>n+x.days,0)).toBe(30);
   for(const length of [29*dayMs,30*dayMs,31.5*dayMs]){
    let start=0;
    for(const [i,q] of phases.entries()){
     const end=i===phases.length-1?length:Math.min(length,start+q.days*dayMs);
     if(start<end){expect(commandPhaseAt(model,branch,start,length)?.phase).toBe(i);expect(commandPhaseAt(model,branch,end-1,length)?.phase).toBe(i);}
     start=end;
    }
    expect(commandPhaseAt(model,branch,-1,length)).toBeUndefined();expect(commandPhaseAt(model,branch,length,length)).toBeUndefined();
   }
  }
  expect(commandPhaseAt('sanming','진',8*dayMs,30*dayMs)?.nonCanonicalSourceStems).toEqual(['임']);
  expect(commandPhaseAt('xu','진',10*dayMs,30*dayMs)?.exactCanonicalStems).toEqual(['계']);
  expect(commandPhaseAt('sanming','묘',3*dayMs,30*dayMs)?.exactCanonicalStems).toEqual([]);
  expect(commandPhaseAt('xu','신',3*dayMs,30*dayMs)?.sourceStems).toEqual(['무','기']);
 });
 it('real calendar cases distinguish actual jie from middle solar term, source agreement and disagreement',()=>{
  const a=resolveMonthCommand(prepare(birth(1984,2,10,1,0)).person.snapshot);
  expect(a.status).toBe('resolved');if(a.status!=='resolved')return;
  expect(a.branch).toBe('인');expect(a.jie.instantUtc).toBe('1984-02-04T15:19:00.000Z');
  expect(a.sanming.sourceStems).toEqual(['병']);expect(a.xu.sourceStems).toEqual(['무']);expect(a.agreement).toBe('different_element');
  const b=resolveMonthCommand(prepare(birth(1984,2,12,1,0)).person.snapshot);
  expect(b.status).toBe('resolved');if(b.status==='resolved')expect(b.agreedExact).toEqual(['병']);
  const c=resolveMonthCommand(prepare(birth(1984,2,25,0,0)).person.snapshot);
  expect(c.status).toBe('resolved');if(c.status==='resolved'){expect(c.jie.instantUtc).toBe(a.jie.instantUtc);expect(c.agreedExact).toEqual(['갑']);}
 });
 it('real solar boundary before and at Lichun selects the correct month',()=>{
  const before=resolveMonthCommand(prepare(birth(1984,2,5,0,18)).person.snapshot);
  const after=resolveMonthCommand(prepare(birth(1984,2,5,0,19)).person.snapshot);
  expect(before.status).toBe('resolved');expect(after.status).toBe('resolved');
  if(before.status==='resolved'&&after.status==='resolved'){expect(before.branch).toBe('축');expect(after.branch).toBe('인');expect(after.elapsedMs).toBe(0);}
 });
 it('actual source-scoped local storage loss and command support preserve the whole-function boundary',()=>{
  const a=reviewV11MonthRootEffects(prepare(birth(1989,7,16,9))).scenarios[0]!;
  const root=a.roots.find(r=>r.id==='natal:month:을');
  expect(root?.monthRule).toBe('ren_sole_storage_root_clash_loss');
  expect(root?.monthLocalState).toBe('lost');
  expect(a.command.status==='resolved'&&a.command.agreement).toBe('different_element');
  expect(root?.wholeStemFunction).toBe('withheld');
  const b=reviewV11MonthRootEffects(prepare(birth(1988,7,11,20,30,'male'))).scenarios[0]!;
  const support=b.roots.find(r=>r.id==='natal:month:정');
  expect(support?.monthLocalState).toBe('working');
  expect(support?.monthRule).toBe('agreed_command_visible_root_without_local_control');
  expect(b.roots.filter(r=>r.id!=='natal:month:정').every(r=>r.monthRule!=='agreed_command_visible_root_without_local_control')).toBe(true);
 });
 it('unknown birth hour or inconsistent solar term evidence does not generate a command',()=>{
  const snapshot=prepare(birth(1984,2,12,0)).person.snapshot;
  expect(resolveMonthCommand({...snapshot,solarTermContext:undefined} as unknown as typeof snapshot).status).toBe('withheld');
  expect(resolveMonthCommand(prepare({...birth(1984,2,12,0),time:{known:false}}).person.snapshot).status).toBe('withheld');
  const p=prepare(birth(1984,2,12,0)),id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const result=reviewV11MonthRootEffects({...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(x=>x.claimId!==id)}});
  expect(result.scenarios.every(s=>s.status==='withheld'&&s.roots.every(r=>r.monthRule==='previous_local_state'))).toBe(true);
 });
 it('same 84 calendar charts measure real new local outcomes and model disagreements without relabeling latent roots',()=>{
  let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>(),counts:Record<string,number>={},examples:Record<string,unknown>={},rows=[];
  const add=(key:string,value:unknown)=>{counts[key]=(counts[key]??0)+1;examples[key]??=value;};
  for(let i=0;i<120&&seen.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const input=birth(year,month,day,Math.floor(random()*24),30,i%2?'male':'female'),p=prepare(input);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(seen.has(sig))continue;seen.add(sig);
   const before=JSON.stringify(p),r=reviewV11MonthRootEffects(p),s=r.scenarios[0]!;
   expect(JSON.stringify(p)).toBe(before);expect(s.status).toBe('resolved');expect(s.command.status).toBe('resolved');
   if(s.command.status==='resolved')add('agreement_'+s.command.agreement,{input,sig,command:s.command});
   for(const q of s.roots){
    add('prior_'+q.renLocalState,{input,id:q.id});add('now_'+q.monthLocalState,{input,id:q.id});
    if(q.monthQi.startsWith('agreed'))add('qi_'+q.commandFunction,{input,id:q.id,qi:q.monthQi});
    if(q.renLocalState!=='withheld')expect(q.monthLocalState).toBe(q.renLocalState);
    if(q.renLocalState==='withheld'&&q.monthLocalState!=='withheld'){
     expect(q.monthConditions.length).toBeGreaterThan(0);expect(q.monthSourceIds.length).toBeGreaterThan(0);
     expect(q.commandExposureSlots.length+q.commandOtherPolaritySlots.length).toBeGreaterThan(0);add(q.monthRule,{input,sig,root:q});
    }
    expect(q.wholeStemFunction).toBe('withheld');
   }
   expect(s.claim.upstreamClaimRefs).toEqual(s.index.upstreamClaimRefs);
   rows.push({input,sig,command:s.command,improved:s.roots.filter(q=>q.renLocalState==='withheld'&&q.monthLocalState!=='withheld').map(q=>({id:q.id,state:q.monthLocalState,rule:q.monthRule,contacts:q.monthAppliedContactIds}))});
  }
  expect(seen.size).toBe(84);expect(counts.prior_withheld).toBe(567);
  expect(counts.now_withheld).toBeLessThan(567);expect(counts.agreed_command_visible_root_without_local_control).toBeGreaterThan(0);expect(counts.ren_sole_storage_root_clash_loss).toBeGreaterThan(0);expect(counts.agreement_different_element).toBeGreaterThan(0);expect(counts.agreement_exact_canonical).toBeGreaterThan(0);
  writeFileSync('expert-v11-month-root-audit-final-20261203-'+randomUUID()+'.json',JSON.stringify({charts:seen.size,counts,examples,rows},null,2),{flag:'wx'});
  console.log('MONTH_ROOT_AUDIT',JSON.stringify(counts));
 },120000);
});
