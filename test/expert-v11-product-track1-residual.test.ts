import {describe,it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewExpertV11ProductTrack1,type Track1Chapter} from '../src/reading/expert-v11-product-track1-review.js';
const dir='.cache/track1-20261203';
const birth=(year:number,month:number,day:number,hour:number,minute:number,sex:'female'|'male'='female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
const read=(b:BirthInput,year:number,month:number,chapterId:Track1Chapter)=>{
 const p=prepareExpertReading('track1-final-residual',b,new Date(Date.UTC(year,month-1,15,3)).toISOString(),{startMonth:{year,month},monthCount:1});
 const r=reviewExpertV11ProductTrack1(p,chapterId);
 const catalog=new Set(p.context.evidenceCatalog.map(c=>c.claimId));
 const indexes=new Set(p.context.evidenceIndex.map(c=>c.claimId));
 for(const f of r.findings.filter(f=>['established','limited'].includes(f.state))){
  expect(f.evidence.claimIds.length).toBeGreaterThan(0);
  expect(f.evidence.claimIds.every(id=>(catalog.has(id)&&indexes.has(id))||id===r.originalClaimId)).toBe(true);
 }
 expect(r.productReleaseAuthorized).toBe(false);expect(r.eventPredictionAuthorized).toBe(false);
 return r;
};
describe('트랙1 최종 잔여 의미 표적',()=>{
 it('원국의 재성 제어가 공존해도 기존 자원의 독립 대운 유지는 별도 확인한다',()=>{
  const r=read(birth(1956,4,22,13,47),2026,2,'wealth.invest');
  const f=r.findings.find(x=>x.id==='capital_maintained')!;
  expect(f.state).toBe('established');expect(f.reason).toContain('대운 단독');expect(f.reason).toContain('— 유지');
  expect(r.findings.find(x=>x.id==='capital_preparation_conflict')?.state).toBe('limited');
  const matches=r.time.find(t=>t.family==='wealth')!.changes.filter(x=>x.scope==='dayun'&&x.change.state==='maintained'&&x.occurrence.stem==='임'&&x.before&&x.after&&f.evidence.recordRefs.some(id=>x.evidence.recordRefs.includes(id)));
  expect(matches.length).toBeGreaterThan(0);
  expect(matches.every(x=>x.before!.occurrence.factPath===x.after!.occurrence.factPath&&x.before!.endExclusive===x.after!.start)).toBe(true);
  expect(matches.map(x=>x.change.state)).not.toContain('formed');
  writeFileSync(dir+'/residual-capital-maintenance.json',JSON.stringify({finding:f,paragraphs:r.paragraphs,changes:matches},null,2));
 },30000);
 it('실제 월운 재성 제한을 손상·기능 종료·단순 합충 관찰로 확대하지 않는다',()=>{
  const r=read(birth(1978,11,28,4,37),2024,10,'wealth.invest');
  const f=r.findings.find(x=>x.id==='capital_limited')!;
  expect(f.state).toBe('limited');expect(f.reason).toContain('— 국소 제한');expect(f.reason).not.toContain('— 국소 손상');expect(f.reason).not.toContain('— 국소 기능 종료');
  const matches=r.time.find(t=>t.family==='wealth')!.changes.filter(x=>x.change.id==='temporal_flow_change_3a01e0519e253b26828b560a');
  expect(matches).toHaveLength(1);
  const x=matches[0]!;expect(x.scope).toBe('monthly');expect(x.before?.record.state).toBe('maintained');expect(x.after?.record.state).toBe('limited');
  expect(x.change.causeCodes).toContain('exact_stem_settlement_observed');
  expect(x.change.evidence).toContain('천간 기능 결산 year:무 constrained→impaired');
  expect(f.evidence.recordRefs).toContain('natal:hour:무');
  writeFileSync(dir+'/residual-capital-limitation.json',JSON.stringify({finding:f,paragraphs:r.paragraphs,change:x},null,2));
 },30000);
 it('확정 제어의 보완 근거가 없는 두 실제 명식은 존재 자체를 구응 성립으로 올리지 않는다',()=>{
  const cases=[{b:birth(1956,4,22,13,47),id:'capital_preparation_conflict'},{b:birth(1992,6,25,1,17),id:'capital_preservation_pressure'}];
  const rows=cases.map(({b,id})=>{
   const r=read(b,2026,2,'wealth.invest');
   const f=r.findings.find(x=>x.id===id)!,m=r.findings.find(x=>x.id===id+'_remedy')!;
   expect(f.state).toBe('limited');expect(m.state).toBe('withheld');
   const control=r.controls.find(x=>x.finding.id===id)!;
   expect(control.diseases.length).toBeGreaterThan(0);expect(control.remedies).toEqual([]);
   return {birth:b,finding:f,remedy:m,controls:control,paragraphs:r.paragraphs};
  });
  writeFileSync(dir+'/residual-remedy-counterexamples.json',JSON.stringify(rows,null,2));
 },30000);
});
describe('이직의 정확한 기존 역할 제약과 출처 종료',()=>{
 it('이미 제약된 관성의 동일 원본 결산이 추가 약화된 경우만 실제 제약으로 소비한다',()=>{
  const r=read(birth(1997,2,18,11,47),2027,12,'career.change');
  const f=r.findings.find(x=>x.id==='role_limitation')!;
  expect(f.state).toBe('limited');expect(f.reason).toContain('국소 제한');
  expect(f.evidence.factPaths).toContain('derivedFacts.tenGods.value.year.stem.value');
  expect(f.evidence.factPaths).toContain('derivedFacts.hiddenStems.hour.value.0');
  const x=r.time.find(t=>t.family==='officer')!.changes.find(x=>x.change.id==='temporal_flow_change_0944972895a2c14b335b3ad3')!;
  expect(x.scope).toBe('monthly');expect(x.before?.record.state).toBe('maintained');expect(x.after?.record.state).toBe('limited');
  expect(x.change.evidence).toContain('천간 기능 결산 year:정 constrained→impaired');
  expect(r.findings.find(q=>q.id==='role_function_end')?.state).toBe('withheld');
  expect(r.findings.find(q=>q.id==='same_boundary_independent_paths')?.state).toBe('withheld');
  writeFileSync(dir+'/residual-role-limitation.json',JSON.stringify({finding:f,paragraphs:r.paragraphs,change:x},null,2));
 },30000);
 it('세운 출처 종료가 발생해도 원국 역할 소멸을 확정하지 않는다',()=>{
  const r=read(birth(1989,5,30,4,30),2027,2,'career.change');
  const f=r.findings.find(x=>x.id==='source_end_only')!;
  expect(f.state).toBe('established');expect(f.reason).toContain('세운 단독');expect(f.reason).toContain('시간 출처 종료');
  const xs=r.time.find(t=>t.family==='officer')!.changes.filter(x=>x.change.state==='source_ended'&&x.scope==='annual');
  expect(xs.length).toBeGreaterThan(0);
  expect(xs.every(x=>x.before&&x.after===undefined&&x.change.afterRefs.length===0)).toBe(true);
  expect(r.findings.find(q=>q.id==='role_function_end')?.state).toBe('withheld');
  writeFileSync(dir+'/residual-role-source-end.json',JSON.stringify({finding:f,paragraphs:r.paragraphs,changes:xs},null,2));
 },30000);
});
