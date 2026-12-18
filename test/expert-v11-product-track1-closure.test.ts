import {describe,it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewExpertV11ProductTrack1} from '../src/reading/expert-v11-product-track1-review.js';
const birth=(year:number,month:number,day:number,hour:number,minute=30):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'});
const dir='.cache/track1-20261203';
describe('트랙 1 필수 실제 표적 마감',()=>{
 it('기존 생재 양성·반례에서 직업 및 독립 운영 자원 전환을 구분한다',()=>{
  const rows=[birth(2003,8,2,17,17),birth(1980,11,11,22)].map(b=>{
   const p=prepareExpertReading('track1-generation',b,'2026-02-15T03:00:00.000Z');
   const native=runExpertReading(p,{chapters:['wealth.acquire','career.aptitude','business.aptitude']});
   const results=(['career.aptitude','business.aptitude'] as const).map(id=>reviewExpertV11ProductTrack1(p,id));
   return {birth:b,native:native.originals.seven.map(x=>({id:x.chapterId,routes:x.rules.flatMap(e=>e.routes.filter(r=>r.state==='confirmed'))})),results:results.map(r=>({id:r.chapterId,findings:r.findings,paragraphs:r.paragraphs,connections:r.connections}))};
  });
  writeFileSync(dir+'/closure-generation.json',JSON.stringify(rows,null,2));
  expect(rows[0]!.native[0]!.routes.length).toBeGreaterThan(0);
  for(const id of ['production_application_link','business_conversion']){
   expect(rows[0]!.results.flatMap(r=>r.findings).find(f=>f.id===id)?.state).toBe('established');
   expect(rows[1]!.results.flatMap(r=>r.findings).find(f=>f.id===id)?.state).not.toBe('established');
  }
 });
 it('월운 단독 신규 근의 실제 형성과 기존 활동 기반을 구별한다',()=>{
  const b=birth(1988,2,19,4);
  const p=prepareExpertReading('track1-new-role',b,'2026-07-15T03:00:00.000Z',{startMonth:{year:2026,month:7},monthCount:1});
  const c=p.person.chronology!.scenarios[0]!;
  const r=reviewExpertV11ProductTrack1(p,'career.change');
  const native=c.trajectories.flatMap(t=>t.transitions.flatMap(x=>x.changes.filter(q=>q.state==='formed'&&q.certainty==='confirmed').map(q=>({scope:t.kind,at:x.at,change:q}))));
  const formations=native.filter(x=>x.scope==='monthly'&&x.change.target.endsWith(':stem:을'));
  writeFileSync(dir+'/closure-formation.json',JSON.stringify({birth:b,native,formations,findings:r.findings,paragraphs:r.paragraphs,time:r.time.map(t=>({family:t.family,changes:t.changes.map(x=>({at:x.at,change:x.change,occurrence:x.occurrence})),formedObservations:t.observations.filter(o=>o.record.state==='formed')}))},null,2));
  expect(formations.length).toBeGreaterThan(0);
  expect(r.findings.find(x=>x.id==='alternative_formation')?.state).toBe('established');
  expect(r.findings.find(x=>x.id==='peer')?.state).toBe('established');
  expect(r.time.flatMap(t=>t.changes).some(x=>x.scope==='monthly'&&x.change.id===formations[0]!.change.id&&x.after?.sourceFrameId&&x.before===undefined)).toBe(true);
  expect(r.findings.find(x=>x.id==='alternative_formation')?.evidence.recordRefs.length).toBeGreaterThan(0);
  expect(r.findings.find(x=>x.id==='same_boundary_independent_paths')?.state).not.toBe('established');
 },120000);
});