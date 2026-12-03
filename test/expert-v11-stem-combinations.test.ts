import {describe,it,expect} from 'vitest';
import {calculateCanonicalSajuSnapshot} from '../src/calculation/calculation-engine.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {assessV11NatalStemCombinations,reviewV11StemCombinations} from '../src/reading/expert-v11-stem-combinations.js';
import type {BirthInput,CalculationPolicySnapshot} from '../src/contracts/calculation.js';
import {unavailable} from '../src/contracts/common.js';

const policy:CalculationPolicySnapshot={policyId:'stem-v11-test',policyVersion:'1.0.0',dayBoundary:'midnight',trueSolarTime:{enabled:false,longitudeSource:'not-applicable',applyEquationOfTime:false,applyHistoricalDst:false},timeZonePolicy:{source:'service-default',timeZone:'Asia/Seoul'},unknownBirthTimePolicy:'preserve-unknown-and-enumerate-boundaries'};
const birth=(year:number,month:number,day:number,hour:number):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:'male'});
const calc=(b:BirthInput)=>calculateCanonicalSajuSnapshot(b,policy,{now:new Date('2026-12-02T00:00:00Z')});
const dates=[
 [birth(1908,1,5,0),'JIA_JI','토'],
 [birth(1908,1,1,8),'YI_GENG','금'],
 [birth(1908,1,2,6),'BING_XIN','수'],
 [birth(1908,1,1,0),'DING_REN','목'],
 [birth(1908,1,4,2),'WU_GUI','화'],
] as const;
describe('V1.1 independent stem combination engine using calendar-calculated charts',()=>{
 it.each(dates)('five families and original relationship evidence %#',(b,id,element)=>{
  const snapshot=calc(b), before=JSON.stringify(snapshot);
  const result=assessV11NatalStemCombinations(snapshot);
  expect(result.status).toBe('resolved');
  const j=result.judgments.find(j=>j.pairId===id)!;
  expect(j.transformationElement).toBe(element);
  expect(j.formation.binaryEffectiveCombination).toBe('established_in_bounded_model');
  const r=snapshot.derivedFacts.structuralRelations;
  expect(r?.status==='resolved'&&r.value.some(r=>r.relationId===j.relationId)).toBe(true);
  expect(j.participants.every(p=>snapshot.pillars[p.pillar].status==='resolved')).toBe(true);
  expect(JSON.stringify(snapshot)).toBe(before);
 });
 it('day master pair without seasonal support is not combined away or transformed',()=>{
  const j=assessV11NatalStemCombinations(calc(birth(1908,1,5,0))).judgments.find(j=>j.pairId==='JIA_JI')!;
  expect(j.formation.binaryEffectiveCombination).toBe('established_in_bounded_model');
  expect(j.transformation.status).toBe('not_confirmed');
  expect(j.binding.combinationRemoval).toBe('own_pair_not_removal');
  expect(j.transformation.blockerCodes).toContain('SEASONAL_MODELS_NOT_IN_STRICT_INTERSECTION');
 });
 it.each([birth(1908,7,8,8),birth(1908,9,22,18)])('strict source conditions met without changing original identities %#',b=>{
  const s=calc(b),j=assessV11NatalStemCombinations(s).judgments.find(j=>j.participants.some(p=>p.isDayMaster))!;
  expect(j.transformation.status).toBe('conditions_met_in_bounded_model');
  expect(j.transformation.blockerCodes).toEqual([]);
  expect(j.transformation.support.transformationElementRootOccurrences.length).toBeGreaterThan(0);
  expect(j.transformation.support.renShiFiveChenPositions.length).toBeGreaterThan(0);
  expect(j.transformation.downstreamTenGodReassignmentAuthorized).toBe(false);
 });
 it('exact classical intervening Geng blocks Jia Ji without removing relation',()=>{
  const j=assessV11NatalStemCombinations(calc(birth(1908,2,15,6))).judgments.find(j=>j.pairId==='JIA_JI')!;
  expect(j.formation.state).toBe('blocked_by_intervening_control');
  expect(j.formation.interveningStems).toEqual(['경']);
  expect(j.formation.binaryEffectiveCombination).toBe('blocked_in_source_example');
 });
 it('source-specific Ding Ren interception limits access only to that occurrence',()=>{
  const j=assessV11NatalStemCombinations(calc(birth(1908,1,3,0))).judgments.find(j=>j.binding.combinationRemoval==='restricted_occurrence')!;
  expect(j.pairId).toBe('DING_REN');
  expect(j.binding.participantAvailability).toBe('restricted_for_day_master');
  expect(j.binding.functionLoss).toBe('not_established');
 });
 it('rival candidates retain exact identity and no global winner',()=>{
  const js=assessV11NatalStemCombinations(calc(birth(1908,1,1,2))).judgments.filter(j=>j.pairId==='DING_REN');
  expect(js).toHaveLength(2);
  expect(js.every(j=>j.competition.status==='present'&&j.competition.selectedCandidateId===null)).toBe(true);
 });
 it('remote association is not an established transformation or total loss',()=>{
  const j=assessV11NatalStemCombinations(calc(birth(1908,1,7,8))).judgments.find(j=>j.pairId==='DING_REN')!;
  expect(j.formation.state).toBe('remote_partial');
  expect(j.binding.functionLoss).toBe('not_established');
  expect(j.transformation.status).toBe('not_applicable_scope');
 });
 it('missing or inconsistent original hidden stems and relation records are withheld',()=>{
  const s=calc(birth(1908,7,8,8));
  const h=s.derivedFacts.hiddenStems!;
  expect(assessV11NatalStemCombinations({...s,derivedFacts:{...s.derivedFacts,hiddenStems:{...h,hour:unavailable('test-missing')}}}).status).toBe('withheld');
  expect(assessV11NatalStemCombinations({...s,derivedFacts:{...s.derivedFacts,structuralRelations:{status:'resolved',value:[]}}}).status).toBe('withheld');
 });
 it('actual annual and major luck frames introduce candidates without changing natal data',()=>{
  const p=prepareExpertReading('stem-v11-temporal',birth(1941,10,13,3),'2026-02-15T03:00:00.000Z',{startMonth:{year:2026,month:2},monthCount:1});
  const before=JSON.stringify(p.person.snapshot),r=reviewV11StemCombinations(p);
  const frames=r.scenarios.flatMap(s=>[...s.independent,...s.combined]).filter(f=>f.status==='resolved');
  expect(frames.length).toBeGreaterThan(0);
  expect(frames.some(f=>f.newPairCandidates.length>0||f.existingPairChanges.length>0)).toBe(true);
  expect(frames.every(f=>!f.semantics.natalSnapshotMutated&&!f.semantics.transformationRecomputed)).toBe(true);
  expect(JSON.stringify(p.person.snapshot)).toBe(before);
 },30000);
});
