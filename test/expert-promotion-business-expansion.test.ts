import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {EXPERT_CHAPTER_REGISTRY,prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {runExpertSevenChapter} from '../src/reading/expert-seven-chapters.js';
import {reviewExpertPromotionAndBusinessExpansion} from '../src/reading/expert-promotion-business-expansion.js';
import {reviewExpertCareerPromotion} from '../src/reading/expert-career-promotion.js';
import {reviewExpertBusinessExpansion} from '../src/reading/expert-business-expansion.js';

const reference='2026-02-15T03:00:00.000Z';
const oneMonth={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number,minute:number,sex:'male'|'female'|'unspecified'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
const unknownTime=(year:number,month:number,day:number):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:false},sexForTraditionalCalculation:'unspecified'});
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{if(v===null||typeof v!=='object'||seen.has(v))return v;seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);};

describe('승진·사업 확장 독립 전문 판정',()=>{
 it('두 전문 모듈은 공통 판정을 한 번 공유하고 서로 다른 전문 결과를 반환',()=>{
  const p=freeze(prepareExpertReading('shared',birth(1971,1,31,9,30),reference,oneMonth));
  const before=JSON.stringify({snapshot:p.person.snapshot,context:p.context});
  const r=reviewExpertPromotionAndBusinessExpansion(p);
  expect(r.promotion.native.chapterId).toBe('career.promotion');
  expect(r.businessExpansion.native.chapterId).toBe('business.expand');
  expect(r.promotion.compoundReview).toBe(r.sharedCompoundReview);
  expect(r.businessExpansion.compoundReview).toBe(r.sharedCompoundReview);
  expect(r.promotion.claim.upstreamClaimRefs).toContain(r.promotion.nativeClaimId);
  expect(r.businessExpansion.claim.upstreamClaimRefs).toContain(r.businessExpansion.nativeClaimId);
  expect(r.promotion.claim.claimId).not.toBe(r.businessExpansion.claim.claimId);
  expect(JSON.stringify({snapshot:p.person.snapshot,context:p.context})).toBe(before);
 },30_000);

 it('승진은 기존 관성 경로 강화와 신규 책임 경로 후보를 분리하고 실제 인사 사건을 판정하지 않음',()=>{
  const p=prepareExpertReading('promotion',birth(1971,1,31,9,30),reference,oneMonth);
  const r=reviewExpertCareerPromotion(p);
  expect(r).toMatchObject({chapterId:'career.promotion',support:'partial',actualPromotion:'not_assessed',employmentContext:'not_supplied',eventPredictionAuthorized:false});
  expect(r.conditions.employmentContextSupplied).toBe(false);
  expect(r.distinctions.existingRoleVsNewFormation).toContain('서로 다른 항목');
  expect(r.claim.sourceRefs).toEqual(expect.arrayContaining(r.sourceReferences.map(s=>s.sourceId)));
  expect(r.ruleEvidence.every(x=>x.sourceIds.every(id=>r.sourceReferences.some(s=>s.sourceId===id)))).toBe(true);
  expect(r.claim.upstreamClaimRefs).toContain(r.native.claim.claimId);
  expect(r.evidence.claims.some(c=>c.claimId===r.native.claim.claimId)).toBe(true);
  expect(r.evidence.indexes.some(e=>e.claimId===r.claim.claimId)).toBe(true);
  expect(r.missingUpstreamIds).toEqual([]);
 });

 it('visible stem 기능 경로를 factPath 접두어가 아닌 실제 occurrence key로 구분',()=>{
  const p=prepareExpertReading('visible-paths',birth(1971,1,31,9,30),reference,oneMonth);
  const r=reviewExpertPromotionAndBusinessExpansion(p);
  expect(r.promotion.roleStructure.activePathCount).toBeGreaterThan(0);
  expect(r.promotion.roleStructure.officerPaths.some(x=>x.visibility==='visible'&&x.state==='working')).toBe(true);
  expect(r.businessExpansion.production.state).toBe('working');
  expect(r.businessExpansion.resources.state).toBe('working');
  expect(r.businessExpansion.responsibility.state).toBe('working');
  for(const c of r.businessExpansion.expansionChain.candidates){
   expect(c.samePathOutputContinuity.every(x=>x.key===c.nodes[0]!.id)).toBe(true);
   expect(c.samePathWealthStrengthening.every(x=>x.key===c.nodes[1]!.id)).toBe(true);
   expect(c.samePathResponsibilityGrowth.every(x=>x.key===c.nodes[2]!.id)).toBe(true);
  }
 });

 it.each([
  [1988,6,5,14,30,'female'],
  [1967,5,27,0,30,'female'],
  [1979,3,25,13,30,'female']
 ] as const)('공통 연구의 재→관→인 표적 원국은 승진 사건·전체 감당으로 승격하지 않음 %#',(year,month,day,hour,minute,sex)=>{
  const p=prepareExpertReading('common-officer-resource-target',birth(year,month,day,hour,minute,sex),reference,oneMonth);
  const r=reviewExpertCareerPromotion(p);
  const connected=r.responsibilityChain.candidates.filter(x=>x.connection==='confirmed');
  expect(connected.length).toBeGreaterThan(0);
  expect(connected.every(x=>x.capacity!=='confirmed')).toBe(true);
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.coverage).not.toBe('bounded_structure');
  expect(r.actualPromotion).toBe('not_assessed');
 });

 it.each([
  [1971,1,31,9,30,'male'],
  [1943,2,11,19,30,'female'],
  [2025,3,15,10,30,'male']
 ] as const)('공통 연구의 식상→재→관 표적 원국은 사업 확장 전체 감당으로 승격하지 않음 %#',(year,month,day,hour,minute,sex)=>{
  const p=prepareExpertReading('common-output-wealth-officer-target',birth(year,month,day,hour,minute,sex),reference,oneMonth);
  const r=reviewExpertBusinessExpansion(p);
  const connected=r.expansionChain.candidates.filter(x=>x.connection==='confirmed');
  expect(connected.length).toBeGreaterThan(0);
  expect(connected.every(x=>x.capacity!=='confirmed')).toBe(true);
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.coverage).not.toBe('bounded_structure');
  expect(r.actualExpansion).toBe('not_assessed');
 });

 it('재생관의 월령 본기 국소 연결은 관인상생 전체 및 승진 책임 연쇄로 승격하지 않음',()=>{
  const p=prepareExpertReading('promotion-local',birth(1957,12,1,14,43,'female'),reference,oneMonth);
  const r=reviewExpertCareerPromotion(p);
  expect(r.responsibilityChain.specialMechanisms.some(x=>x.kind==='principal_wealth_officer')).toBe(true);
  expect(r.responsibilityChain.candidates.every(x=>x.connection!=='confirmed'||x.capacity!=='confirmed')).toBe(true);
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.actualPromotion).toBe('not_assessed');
 });

 it('식신 아래 재성 지지의 국소 생재만으로 사업 확장 전체 연쇄를 확정하지 않음',()=>{
  const p=prepareExpertReading('business-seat',birth(2003,8,2,17,17,'female'),reference,oneMonth);
  const r=reviewExpertBusinessExpansion(p);
  expect(r.expansionChain.specialMechanisms.some(x=>x.kind==='food_wealth_seat')).toBe(true);
  expect(r.expansionChain.candidates.every(x=>x.connection!=='confirmed'||x.capacity!=='confirmed')).toBe(true);
  expect(r.ruleEvidence.every(x=>x.sourceIds.every(id=>r.sourceReferences.some(s=>s.sourceId===id)))).toBe(true);
  expect(r.conditions.wholeCapacityConfirmed).toBe(false);
  expect(r.actualExpansion).toBe('not_assessed');
  expect(r.existingBusinessContext).toBe('not_supplied');
 });

 it('같은 재성·관성 경로가 연결되어도 감당이 제한되면 사업 확장 확정으로 바꾸지 않음',()=>{
  const p=prepareExpertReading('business-limited',birth(1971,1,31,9,30),reference,oneMonth);
  const r=reviewExpertBusinessExpansion(p);
  const candidate=r.expansionChain.candidates.find(x=>x.connection==='confirmed');
  expect(candidate).toBeDefined();
  expect(candidate?.capacity).toBe('limited');
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.coverage).not.toBe('bounded_structure');
 });

 it('순수 식신·재성·관성 후보의 미확정 감당과 반대 근거를 그대로 보존',()=>{
  const p=prepareExpertReading('business-pure-counter',birth(1941,10,13,3,30),reference,oneMonth);
  const r=reviewExpertBusinessExpansion(p);
  expect(r.expansionChain.candidates.length).toBeGreaterThan(0);
  expect(r.expansionChain.candidates.every(x=>x.capacity!=='confirmed')).toBe(true);
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.holds).toContain('whole_chain_capacity_not_confirmed');
 });

 it('식신제살은 승진의 재생관·관인상생으로 오인하지 않고 제한 근거로만 소비',()=>{
  const p=prepareExpertReading('promotion-food-kill',birth(1976,1,22,11,35,'female'),reference,oneMonth);
  const r=reviewExpertCareerPromotion(p);
  expect(r.responsibilityChain.specialMechanisms.some(x=>x.kind==='food_kill')).toBe(true);
  expect(r.wholeCapacityConfirmed).toBe(false);
  expect(r.actualPromotion).toBe('not_assessed');
 });

 it('사업 시작·경영과 사업 확장의 의미 축을 구별',()=>{
  const p=prepareExpertReading('business-distinction',birth(2003,8,2,17,17,'female'),reference,oneMonth);
  const input={snapshot:p.person.snapshot,context:p.context,...(p.person.chronology?{chronology:p.person.chronology}:{})};
  const start=runExpertSevenChapter(input,'business.start');
  const manage=runExpertSevenChapter(input,'business.manage');
  const expand=reviewExpertBusinessExpansion(p);
  expect(expand.native.chapterId).toBe('business.expand');
  expect(expand.distinctions.businessStart).toContain('신규 활동');
  expect(expand.distinctions.businessManagement).toContain('운영 제약');
  expect(expand.native.rules.map(x=>[x.from,x.to])).toEqual([['output','wealth'],['wealth','officer']]);
  expect(start.chapterId).not.toBe(expand.native.chapterId);
  expect(manage.chapterId).not.toBe(expand.native.chapterId);
 });

 it('시주 미상·성별 미확정은 시간별 역할 강화와 생산 지속을 만들어내지 않음',()=>{
  const p=prepareExpertReading('unknown-time',unknownTime(1984,5,5),reference);
  const r=reviewExpertPromotionAndBusinessExpansion(p);
  expect(r.promotion.temporal.available).toBe(false);
  expect(r.businessExpansion.temporal.available).toBe(false);
  expect(r.promotion.existingRole.strengthening).toBe('not_confirmed');
  expect(r.businessExpansion.production.continuity).toEqual([]);
  expect(r.promotion.actualPromotion).toBe('not_assessed');
  expect(r.businessExpansion.actualExpansion).toBe('not_assessed');
 });

 it('실제 시간별 관찰은 동일 경로의 Claim·Evidence를 보존하고 출처 종료를 기능 회복·종료로 승격하지 않음',()=>{
  const p=prepareExpertReading('temporal',birth(1971,1,31,9,30),reference,oneMonth);
  const r=reviewExpertPromotionAndBusinessExpansion(p);
  expect(r.promotion.temporal.available).toBe(true);
  expect(r.businessExpansion.temporal.available).toBe(true);
  for(const item of [r.promotion,r.businessExpansion]){
   expect(item.claim.upstreamClaimRefs).toContain(item.native.claim.claimId);
   expect(item.claim.upstreamClaimRefs).toContain(r.sharedCompoundReview.scenarios[0]!.claim.claimId);
   expect(item.claim.state).toBe('active');
   expect(item.index.upstreamClaimRefs).toEqual(item.claim.upstreamClaimRefs);
   expect(item.evidence.claims.some(c=>c.claimId===r.sharedCompoundReview.scenarios[0]!.claim.claimId)).toBe(true);
   expect(item.temporal.independentFrames.length).toBeGreaterThan(0);
   expect(item.temporal.series.every(f=>f.claimIds.length>0&&f.recordRefs.length>0)).toBe(true);
  }
  expect(r.businessExpansion.temporal.series.length).toBeGreaterThan(0);
 });

 it('원본 Claim 또는 Evidence Index 누락은 전문 판정 전체를 유보',()=>{
  const p=prepareExpertReading('missing-proof',birth(1971,1,31,9,30),reference,oneMonth);
  const source=p.context.evidenceCatalog.find(c=>c.claimType==='CAREER_NATAL_MULTIFACTOR_WEALTH_OFFICER_VISIBLE_STEMS');
  expect(source).toBeDefined();
  const broken={...p,context:{...p.context,evidenceCatalog:p.context.evidenceCatalog.filter(c=>c.claimId!==source!.claimId),evidenceIndex:p.context.evidenceIndex.filter(e=>e.claimId!==source!.claimId)}};
  const r=reviewExpertCareerPromotion(broken);
  expect(r.missingUpstreamIds).toContain(source!.claimId);
  expect(r.coverage).toBe('withheld');
  expect(r.holds).toContain('upstream_claim_or_evidence_missing');
 });

 it('기존 19개 지원 챕터의 판정·근거와 공식 권한을 변경하지 않음',()=>{
  const p=freeze(prepareExpertReading('baseline-protection',birth(1992,6,25,1,17,'female'),reference,oneMonth));
  const ids=EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='implemented').map(x=>x.id);
  expect(ids).toHaveLength(19);
  expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='partial')).toHaveLength(15);
  expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='unsupported')).toHaveLength(1);
  const before=runExpertReading(p,{chapters:ids});
  const r=reviewExpertPromotionAndBusinessExpansion(p);
  const after=runExpertReading(p,{chapters:ids});
  expect(after.chapters).toEqual(before.chapters);
  expect(after.meaningReviews).toEqual(before.meaningReviews);
  expect(after.evidenceCatalog).toEqual(before.evidenceCatalog);
  expect(after.evidenceIndex).toEqual(before.evidenceIndex);
  expect(r.promotion.support).toBe('partial');
  expect(r.businessExpansion.support).toBe('partial');
  expect(r.promotion.productReleaseAuthorized).toBe(false);
  expect(r.businessExpansion.productReleaseAuthorized).toBe(false);
  expect(r.promotion.eventPredictionAuthorized).toBe(false);
  expect(r.businessExpansion.eventPredictionAuthorized).toBe(false);
 });
});
