import {describe,it,expect} from 'vitest';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewV11StemDepth} from '../src/reading/expert-v11-stem-depth.js';
import {reviewV11StemAndCompound} from '../src/reading/expert-v11-stem-combinations.js';
import type {BirthInput} from '../src/contracts/calculation.js';
const birth=(year:number,month:number,day:number,hour:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
const ref='2026-02-15T03:00:00.000Z';
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{if(v===null||typeof v!=='object'||seen.has(v))return v;seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);};
const prepare=(b:BirthInput,period?:{startMonth:{year:number;month:number};monthCount:number},reference=ref)=>prepareExpertReading('stem-depth',b,reference,period);
describe('V1.1 stem depth: source-scoped replay, original occurrence proof and temporal conditions',()=>{
 it('Ren repeated stem example reproduced by a bounded calendar search, not generalized',()=>{
  const p=freeze(prepare(birth(1985,9,2,10)));
  expect(Object.values(p.person.snapshot.pillars).map(x=>x.status==='resolved'?x.value.stem.value+x.value.branch.value:'?')).toEqual(['을축','갑신','갑진','기사']);
  const s=reviewV11StemDepth(p).scenarios[0]!;
  const r=s.pairs.find(j=>j.sourceVerdict==='ren_exact_day_master_transformation');
  expect(r?.pairId).toBe('JIA_JI');
  expect(r?.wholeTransformation).toBe('withheld');
  expect(s.pairs.filter(x=>x.sourceVerdict==='ren_exact_day_master_transformation')).toHaveLength(1);
 });
 it('Ren exact non-day transformation is source-limited and separate from day-master huaqi',()=>{
  const p=prepare(birth(1937,12,20,16,'female')),r=reviewV11StemDepth(p).scenarios[0]!;
  const x=r.pairs.find(x=>x.sourceVerdict==='ren_exact_non_day_wood_transformation');
  expect(x?.scope).toBe('non_day_master_pair');
  expect(x?.transformationElement).toBe('목');
  expect(x?.wholeTransformation).toBe('withheld');
  expect(x?.sourceIds).toContain('SRC-V11-STEM-REN-NON-DAY-EXAMPLE');
  expect(r.pairs.filter(x=>x.sourceVerdict==='ren_exact_non_day_wood_transformation')).toHaveLength(1);
 });
 it('nearby calendar input and changed hour are not the Ren examples',()=>{
  for(const b of [birth(1937,12,20,14,'female'),birth(1985,9,2,12)]){
   const r=reviewV11StemDepth(prepare(b)).scenarios[0]!;
   expect(r.pairs.every(x=>!x.sourceVerdict.startsWith('ren_exact'))).toBe(true);
  }
 });
 it('Xu remote association is not a universal distance rule or transformation',()=>{
  const r=reviewV11StemDepth(prepare(birth(1945,8,16,20))).scenarios[0]!;
  const j=r.pairs.find(x=>x.sourceVerdict==='xu_exact_remote_association');
  expect(j?.formation).toBe('remote_partial');
  expect(j?.wholeTransformation).toBe('withheld');
 });
 it('separated rivalry source exception does not erase the competing occurrence',()=>{
  const r=reviewV11StemDepth(prepare(birth(1930,9,11,22))).scenarios[0]!;
  const js=r.pairs.filter(x=>x.pairId==='YI_GENG');
  expect(js).toHaveLength(2);
  expect(js.filter(x=>x.sourceVerdict==='ziping_exact_separated_rivalry')).toHaveLength(1);
 });
 it('reads existing function damage only for exact settlement and actual path',()=>{
  const p=prepare(birth(1908,1,1,0)),r=reviewV11StemDepth(p).scenarios[0]!;
  const rows=r.pairs.flatMap(x=>x.participants);
  expect(rows.some(x=>x.state==='limited'||x.state==='damaged')).toBe(true);
  expect(rows.filter(x=>x.state==='limited'||x.state==='damaged').every(x=>x.settlementId&&x.pathId&&x.claimIds.length)).toBe(true);
  expect(rows.every(x=>x.wholeFunctionLoss==='withheld')).toBe(true);
 });
 it('missing Claim Evidence fails closed without changing previous official rules',()=>{
  const p=prepare(birth(1908,1,1,0)),id=p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId;
  const modified={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(e=>e.claimId!==id)}};
  const r=reviewV11StemDepth(modified).scenarios[0]!;
  expect(r.pairs.flatMap(x=>x.participants).every(x=>x.state!=='damaged'&&x.state!=='limited')).toBe(true);
  expect(r.claim.upstreamClaimRefs).not.toContain(id);
 });
 it('actual wood major-luck obstruction versus non-wood major-luck counterexample',()=>{
  const b=birth(1908,7,8,8,'female');
  for(const [year,expected] of [[1945,true],[1935,false]] as const){
   const p=prepare(b,{startMonth:{year,month:8},monthCount:1},new Date(Date.UTC(year,7,15)).toISOString());
   const r=reviewV11StemDepth(p).scenarios[0]!;
   const rows=[...r.independent,...r.combined].filter(f=>f.status==='resolved');
   expect(rows.length).toBeGreaterThan(0);
   expect(rows.some(f=>f.observations.some(o=>o.condition==='source_scoped_wood_obstruction'))).toBe(expected);
   expect(rows.every(f=>f.observations.every(o=>o.wholeRecovery==='withheld'))).toBe(true);
  }
 },30000);
 it('consumes actual time-scope claims and keeps existing specialist results unchanged',()=>{
  const p=freeze(prepare(birth(1941,10,13,3),{startMonth:{year:2026,month:2},monthCount:1}));
  const base=reviewV11StemAndCompound(p),r=reviewV11StemDepth(p);
  expect(r.base).toEqual(base);
  expect(r.links.length).toBeGreaterThan(0);
  const s=r.scenarios[0]!;
  expect(s.chainReview.length).toBeGreaterThan(0);
  expect(s.chainReview.every(c=>c.effects.length>0&&!c.wholeCapacityReassigned)).toBe(true);
  expect(s.specialistReview.map(x=>x.chapterId)).toEqual(['career.promotion','business.expand']);
  expect(s.specialistReview.every(x=>!x.supportChanged&&x.chainReview.every(c=>x.chainIds.includes(c.chainId)))).toBe(true);
  expect(s.methodImpact.every(m=>!m.originalResultReplaced&&m.originalPathId)).toBe(true);
  console.log('STEM_DEPTH_LINKS',JSON.stringify({chains:s.chainReview.length,methods:s.methodImpact.length,gates:s.chainReview.map(x=>x.researchCapacityGate),specialists:s.specialistReview.map(x=>({chapter:x.chapterId,chains:x.chainReview.length}))}));
  expect(s.combined.some(x=>x.status==='resolved')).toBe(true);
  const valid=new Set(p.context.evidenceCatalog.map(c=>c.claimId));
  expect(s.claim.upstreamClaimRefs.every(id=>valid.has(id))).toBe(true);
  expect(s.index.upstreamClaimRefs).toEqual(s.claim.upstreamClaimRefs);
  expect(s.transitions.every(x=>x.wholeFunctionEnding==='withheld'&&x.wholeFunctionRecovery==='withheld')).toBe(true);
  expect(r.productReleaseAuthorized).toBe(false);
 },30000);
 it('actual wood luck boundary distinguishes obstacle expiration from recovery',()=>{
  const b=birth(1908,7,8,8,'female'),p=prepare(b,{startMonth:{year:1958,month:7},monthCount:4},new Date(Date.UTC(1958,7,15)).toISOString());
  const r=reviewV11StemDepth(p).scenarios[0]!;
  const changes=r.transitions.flatMap(t=>t.conditionChanges);
  expect(changes.some(c=>c.sourceScopedObstructionNoLongerObserved)).toBe(true);
  expect(r.transitions.every(t=>t.wholeFunctionRecovery==='withheld'&&t.wholeFunctionEnding==='withheld')).toBe(true);
  console.log('STEM_DEPTH_LUCK_BOUNDARY',JSON.stringify({frames:r.combined.length,transitions:r.transitions.length,sourceEnds:changes.filter(c=>c.sourceScopedObstructionNoLongerObserved).length}));
 },30000);
 it('unknown birth hour does not manufacture a definitive natal pair',()=>{
  const b={...birth(1985,9,2,10),time:{known:false} as const};
  const r=reviewV11StemDepth(prepare(b));
  expect(r.scenarios.every(s=>s.pairs.length===0)).toBe(true);
 });
});

describe('bounded additional calendar targets and exact source scope',()=>{
 it('source retains an officer occurrence separately from the constrained officer and root evidence',()=>{
  const p=prepare(birth(1966,3,26,14)),r=reviewV11StemDepth(p).scenarios[0]!;
  const j=r.pairs.find(j=>j.sourceVerdict==='ziping_one_officer_retained');
  expect(j?.retainedRole?.key).toBe('hour:stem:신');
  expect(j?.participants.some(x=>x.key==='month:stem:신')).toBe(true);
  expect(j?.participants.every(x=>x.wholeFunctionLoss==='withheld')).toBe(true);
  expect(j?.retainedRole?.claimIds).toContain(p.person.assessment.scenarios[0]!.tongguanUse.claim.claimId);
 });
 it('calendar targets with exact local damage distinguish canonical settlement and original path evidence',()=>{
  const targets=[birth(1908,11,11,0),birth(1908,11,12,0),birth(1908,11,12,8),birth(1908,11,16,0),birth(1908,11,18,4)];
  const rows=targets.flatMap(b=>reviewV11StemDepth(prepare(b)).scenarios[0]!.pairs.flatMap(j=>j.participants));
  const damaged=rows.filter(x=>x.state==='damaged');
  expect(damaged.length).toBeGreaterThan(0);
  expect(damaged.every(x=>x.upstreamFunction==='impaired'&&x.pathState==='damaged'&&x.settlementId&&x.claimIds.length)).toBe(true);
  expect(damaged.every(x=>x.wholeFunctionLoss==='withheld')).toBe(true);
  console.log('STEM_DEPTH_DAMAGE',JSON.stringify({charts:targets.length,damaged:damaged.length,limited:rows.filter(x=>x.state==='limited').length,roots:damaged.flatMap(x=>x.roots).map(x=>x.rootFunction)}));
 });
 it('non-day seasonal and independent support conditions are not whole transformation',()=>{
  const targets=[...([birth(1940,9,15,0),birth(1940,9,15,8),birth(1940,9,15,12),birth(1940,9,15,16),birth(1940,9,25,0),birth(1940,9,25,8)].map(b=>[b,'YI_GENG','withheld'] as const)),[birth(1979,10,10,4),'JIA_JI','independent_support_observed'] as const,[birth(1907,2,6,14),'DING_REN','independent_support_observed'] as const];
  const rows=targets.map(([b,id,state])=>{const matches=reviewV11StemDepth(prepare(b)).scenarios[0]!.pairs.filter(j=>j.scope==='non_day_master_pair'&&j.pairId===id);expect(matches).toHaveLength(1);expect(matches[0]!.nonDaySupport).toBe(state);return matches[0]!;});
  expect(rows).toHaveLength(targets.length);
  const supported=rows.filter(r=>r.nonDaySupport==='independent_support_observed');
  expect(supported.length).toBeGreaterThan(0);
  expect(rows.some(r=>r.nonDaySupport==='withheld')).toBe(true);
  expect(rows.every(r=>r.wholeTransformation==='withheld')).toBe(true);
  console.log('STEM_DEPTH_NON_DAY',JSON.stringify({charts:targets.length,supported:supported.length,withheld:rows.length-supported.length,rows:rows.map(r=>({support:r.nonDaySupport,paths:r.independentSupportPathIds,pressure:r.pressurePathIds,rootMembership:r.nonDayConditions.rootMembership.length}))}));
 });
 it('temporal new contacts have an exact original occurrence and never imply functional formation',()=>{
  const p=prepare(birth(1940,10,17,11),{startMonth:{year:2026,month:2},monthCount:2}),r=reviewV11StemDepth(p).scenarios[0]!;
  const frames=[...r.independent,...r.combined].filter(f=>f.status==='resolved');
  const candidates=frames.flatMap(f=>f.candidateReviews);
  expect(candidates.length).toBeGreaterThan(0);
  expect(candidates.every(c=>c.contactState==='exact_contact_observed'&&c.contactIds.length===1&&c.wholeBinding==='withheld')).toBe(true);
  expect(r.transitions.some(t=>t.sourceEndedCandidateIds.length>0)).toBe(true);
  expect(r.transitions.every(t=>t.wholeFunctionEnding==='withheld')).toBe(true);
  console.log('STEM_DEPTH_TIME',JSON.stringify({frames:frames.length,contacts:candidates.length,transitions:r.transitions.length,sourceEnds:r.transitions.reduce((n,t)=>n+t.sourceEndedCandidateIds.length,0),memberChanges:r.transitions.reduce((n,t)=>n+t.memberChanges.length,0),conditions:frames.flatMap(f=>f.observations).map(o=>o.conditionStrength)}));
 },30000);
});
