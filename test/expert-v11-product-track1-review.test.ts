import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewExpertV11ProductTrack1,TRACK1_CHAPTERS} from '../src/reading/expert-v11-product-track1-review.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number,minute=30):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'});
describe('트랙 1 독립 상품 연구',()=>{
 it('기존 실제 달력 명식에서 선택 챕터·출처·제약·권한을 구별한다',()=>{
  const p=prepareExpertReading('track1',birth(1992,6,25,1,17),reference,period);
  const results=TRACK1_CHAPTERS.map(id=>reviewExpertV11ProductTrack1(p,id));
  expect(results.map(x=>x.chapterId)).toEqual(TRACK1_CHAPTERS);
  for(const r of results){
   expect(r.personRef).toBe('track1');expect(r.snapshotId).toBe(p.person.snapshot.snapshotId);
   expect(r.calculationHash).toBe(p.person.snapshot.calculationHash);expect(r.maySell).toBe(false);expect(r.eventPredictionAuthorized).toBe(false);
   expect(r.findings.some(x=>x.state==='established'||x.state==='limited')).toBe(true);
   expect(r.findings.filter(x=>x.state==='established'||x.state==='limited').every(x=>x.evidence.claimIds.length>0)).toBe(true);
   expect(r.paragraphs.length).toBeGreaterThan(3);
  }
  expect(results[0]!.findings.find(x=>x.id==='capital_preservation_pressure')?.state).toBe('limited');
  expect(results[1]!.findings.slice(0,4).map(x=>x.id)).toEqual(['officer','resource','output','wealth']);
  expect(results[2]!.requiredInputs.length).toBeGreaterThan(0);
  expect(results[3]!.findings.map(x=>x.id)).toContain('independent_operation');
  expect(new Set(results.map(x=>x.findings.map(f=>f.id).join('/'))).size).toBe(4);
 },120000);
 it('시간 입력 없는 경우 이직 전환을 유보하고 재직 맥락을 분리한다',()=>{
  const p=prepareExpertReading('track1-no-period',birth(1984,5,5,9),reference);
  const r=reviewExpertV11ProductTrack1(p,'career.change',{employment:'employed',currentRole:'개발'});
  expect(r.requiredInputs).toEqual([]);
  expect(r.findings.find(x=>x.id==='same_boundary_independent_paths')?.state).toBe('withheld');
  expect(r.findings.find(x=>x.id==='role_function_end')?.state).toBe('withheld');
 });
 it('시각 미상은 다른 시나리오를 합쳐 확정하지 않는다',()=>{
  const p=prepareExpertReading('track1-unknown',{...birth(1992,6,25,1),time:{known:false}},reference);
  const r=reviewExpertV11ProductTrack1(p,'career.aptitude');
  expect(r.findings.every(x=>x.state==='withheld')).toBe(true);
 });
 it('동기간 관찰을 동일 원본 기능 종료·형성으로 승격하지 않는다',()=>{
  const p=prepareExpertReading('track1-contrast',birth(1984,5,5,9),reference,period);
  const r=reviewExpertV11ProductTrack1(p,'career.change');
  for(const t of r.time)for(const x of t.changes){
   if(x.change.state==='source_ended')expect(x.change.state).not.toBe('ended');
   if(x.change.state==='newly_observed')expect(x.change.state).not.toBe('formed');
   if(x.before&&x.after)expect(x.before.occurrence.factPath).toBe(x.after.occurrence.factPath);
  }
  const f=r.findings.find(x=>x.id==='same_boundary_independent_paths')!;
  if(f.state==='established')expect(f.evidence.recordRefs.length).toBeGreaterThan(1);
 },120000);
});
