
import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {EXPERT_DOMAIN_REGISTRY,EXPERT_CHAPTER_REGISTRY,EXPERT_CHAPTER_PREVIOUS_REGISTRY,EXPERT_SHINSAL_REGISTRY,prepareExpertReading,runExpertReading,type ExpertChapterId,type ExpertDomainId,type ExpertReadingPanel} from '../src/reading/expert-reading-registry.js';
import {prepareExpertCompatibilityPerson,compareExpertCompatibilityPeople} from '../src/reading/expert-compatibility-context.js';
import {runExpertSevenChapter} from '../src/reading/expert-seven-chapters.js';
import {executeExpertHealthChapter} from '../src/reading/expert-health-domain.js';
import {runExpertAcademicChapter} from '../src/reading/expert-academic-final.js';
import {renderExpertIntegratedResearchHtml,describeExpertIntegratedReading,renderNatalFiveDomainMultifactorResearchHtml} from '../src/preview/natal-five-domain-multifactor-reader.js';
const referenceDateTime='2026-12-01T00:00:00.000Z';
const birth:BirthInput={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'};
const other:BirthInput={calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'};
const period={startMonth:{year:1986,month:2},monthCount:1};
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{
 if(v===null||typeof v!=='object'||seen.has(v))return v;
 seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
};
const allPanels=(p:ExpertReadingPanel):ExpertReadingPanel[]=>[p,...(p.detail??[]).flatMap(allPanels)];
const ids=EXPERT_CHAPTER_REGISTRY.map(c=>c.id);
const domains=EXPERT_DOMAIN_REGISTRY.map(d=>d.id);
describe('9개 분야 공통 연구 실행 및 Reader',()=>{
 it('35 후보의 소속 및 실제 지원 범위를 독립 상품 권한과 분리',()=>{
  expect(new Set(ids).size).toBe(35);
  expect(new Set(domains).size).toBe(9);
  expect(Object.fromEntries(domains.map(d=>[d,ids.filter(id=>EXPERT_CHAPTER_REGISTRY.find(c=>c.id===id)?.domain===d).length]))).toEqual({wealth:4,career:5,business:5,romance:3,interpersonal:4,marriage:3,family:4,health:3,academic:4});
  expect(EXPERT_CHAPTER_PREVIOUS_REGISTRY.filter(c=>c.support==='implemented')).toHaveLength(14);
  expect(EXPERT_CHAPTER_REGISTRY.filter(c=>c.support==='implemented')).toHaveLength(19);
  expect(EXPERT_CHAPTER_REGISTRY.filter(c=>c.support==='implemented'&&EXPERT_CHAPTER_PREVIOUS_REGISTRY.find(x=>x.id===c.id)?.support==='partial').map(c=>c.id)).toEqual(['career.employment','career.honor','business.start','academic.learning','academic.exam']);
  expect(EXPERT_CHAPTER_PREVIOUS_REGISTRY.filter(c=>c.support==='partial')).toHaveLength(20);
  expect(EXPERT_CHAPTER_REGISTRY.filter(c=>c.support==='partial')).toHaveLength(15);
  expect(EXPERT_CHAPTER_REGISTRY.filter(c=>c.support==='unsupported').map(c=>c.id)).toEqual(['romance.reunion']);
  expect(EXPERT_SHINSAL_REGISTRY.map(s=>s.support)).toEqual(['conditional_meaning','conditional_meaning','calculation_candidate_only','calculation_candidate_only','calculation_candidate_only']);
 });
 it('전체 9개 기본·35개 후보와 기존 결과의 정확한 근거, 결정성 및 불변성',()=>{
  const p=freeze(prepareExpertReading('subject',birth,referenceDateTime,period));
  const before=JSON.stringify({snapshot:p.person.snapshot,assessment:p.person.assessment,chronology:p.person.chronology,context:p.context});
  const r=runExpertReading(p,{domains,chapters:ids,includeNatal:true,includeShinsal:true});
  expect(r.domains.map(d=>d.id)).toEqual(domains);expect(r.chapters.map(c=>c.id)).toEqual(ids);
  expect(r.originals.seven).toHaveLength(28);expect(r.originals.health).toHaveLength(4);expect(r.originals.academic).toHaveLength(5);
  expect(r.chapters.find(c=>c.id==='romance.reunion')?.coverage).toBe('unsupported');
  const catalog=new Map(r.evidenceCatalog.map(c=>[c.claimId,c])),index=new Map(r.evidenceIndex.map(e=>[e.claimId,e]));
  for(const panel of r.panels.flatMap(allPanels)){
    expect(panel.paragraphs.length+(panel.detail?.length??0)).toBeGreaterThan(0);
    for(const id of panel.claimIds){expect(catalog.has(id)&&index.has(id)).toBe(true);expect(catalog.get(id)!.snapshotId).toBe(p.person.snapshot.snapshotId);}
  }
  expect(r.evidenceCatalog.filter(c=>c.claimType==='EXPERT_ACADEMIC_STAR_CANDIDATE_REFERENCE')).toHaveLength(2);
  expect(r.originals.academicStars?.meaningState).toBe('calculation_candidate_only');
  expect(r.productReleaseAuthorized).toBe(false);expect(r.maySell).toBe(false);
  const again=runExpertReading(p,{domains,chapters:ids,includeNatal:true,includeShinsal:true});
  expect(again.chapters.map(c=>c.claimIds)).toEqual(r.chapters.map(c=>c.claimIds));
  expect(again.domains.map(c=>c.claimIds)).toEqual(r.domains.map(c=>c.claimIds));
  expect(JSON.stringify({snapshot:p.person.snapshot,assessment:p.person.assessment,chronology:p.person.chronology,context:p.context})).toBe(before);
  const html=renderExpertIntegratedResearchHtml(r);
  expect(html).toContain('상품 발급 및 판매 HOLD');
  for(const id of [...domains,...ids])expect(html).toContain('data-panel="'+id+'"');
  expect(describeExpertIntegratedReading(r)).toContain('전공 적성 탐색');
  const legacy=renderNatalFiveDomainMultifactorResearchHtml(p.person.snapshot,p.reports,{assessmentContext:p.person.assessment,assessment:[],additionalReading:[],integratedReading:r});
  expect(legacy).toContain('명하 통합 연구 판독');
 },120_000);
 it('선택 실행과 기존 단일 챕터 반환값 일치, 중복 선택 방지',()=>{
  const p=freeze(prepareExpertReading('subject',birth,referenceDateTime,period));
  const {snapshot,assessment,chronology}=p.person;
  const original={snapshot,context:p.context,assessment,...(chronology?{chronology}:{})};
  const r=runExpertReading(p,{chapters:['wealth.acquire','health.balance','academic.exam','wealth.acquire']});
  expect(r.domains).toEqual([]);expect(r.chapters.map(c=>c.id)).toEqual(['wealth.acquire','health.balance','academic.exam']);
  expect(r.originals.seven).toEqual([runExpertSevenChapter(original,'wealth.acquire')]);
  expect(r.originals.health).toEqual([executeExpertHealthChapter('balance',snapshot,assessment,chronology)]);
  expect(r.originals.academic).toEqual([runExpertAcademicChapter(original,'exam')]);
  expect(r.originals.comparison).toBeUndefined();
  expect(renderExpertIntegratedResearchHtml(r)).not.toContain('data-panel="wealth.manage"');
  expect(runExpertReading(p,{}).panels).toEqual([]);
  expect(()=>runExpertReading(p,{chapters:['missing' as ExpertChapterId]})).toThrow('Unknown expert chapter');
  expect(()=>runExpertReading(p,{domains:['general' as ExpertDomainId]})).toThrow('Unknown expert domain');
 });
 it('시각 및 시간 미상·입력 불일치와 근거 부족의 유보',()=>{
  const p=prepareExpertReading('subject',{...birth,time:{known:false},sexForTraditionalCalculation:'unspecified'},referenceDateTime);
  const r=runExpertReading(p,{domains:['family','academic','health'],chapters:['health.time','marriage.spouse','academic.exam'],includeShinsal:true});
  expect(r.chapters.find(c=>c.id==='health.time')?.coverage).toBe('withheld');
  expect(r.chapters.find(c=>c.id==='marriage.spouse')?.coverage).not.toBe('bounded');
  expect(r.chapters.find(c=>c.id==='academic.exam')?.coverage).not.toBe('bounded');
  expect(()=>runExpertReading({...p,context:{...p.context,snapshotId:'mismatch'}},{chapters:['wealth.acquire']})).toThrow('Prepared expert evidence mismatch');
 });
 it('기존 역마와 궁위 기능을 해당 챕터에만 연결하며 원래 지원 범위를 유지',()=>{
  const p=prepareExpertReading('subject',{calendarType:'solar',date:{year:1983,month:8,day:29},time:{known:true,hour:9,minute:30},sexForTraditionalCalculation:'female'},referenceDateTime);
  const r=runExpertReading(p,{domains:['career'],chapters:['career.change','wealth.acquire','marriage.spouse']});
  const horse=p.context.researchShinsal.rules.find(x=>x.rule.id==='horse')!;
  expect(horse.hits.some(h=>h.slot==='hour'&&h.context==='working_host')).toBe(true);
  expect(r.chapters.find(x=>x.id==='career.change')?.detail?.some(x=>x.claimIds.includes(horse.claim.claimId))).toBe(true);
  expect(r.chapters.find(x=>x.id==='career.change')?.support).toBe('partial');
  expect(r.chapters.find(x=>x.id==='wealth.acquire')?.detail).toBeUndefined();
  const palace=r.chapters.find(x=>x.id==='marriage.spouse')?.detail?.find(x=>x.id==='marriage.spouse.palace');
  expect(palace?.claimIds).toEqual([p.context.kin.find(k=>k.rule.role==='spouse')!.claim.claimId]);
  expect(r.domains[0]?.detail?.[0]?.coverage).toBe(p.context.domains.find(d=>d.domain==='career')!.synthesis.coverage==='bounded_structure'?'bounded':p.context.domains.find(d=>d.domain==='career')!.synthesis.coverage==='conditional_structure'?'partial':'withheld');
 });
 it('두 명식의 결과를 재사용하고 재회 미지원·일반 관계 의미의 경계 유지',()=>{
  const p=freeze(prepareExpertReading('subject',birth,referenceDateTime,period));
  const target=freeze(prepareExpertCompatibilityPerson('target',other,referenceDateTime,period));
  const req={requestId:'integration-pair',subjectPersonRef:'subject',targetPersonRef:'target',referenceDateTime,period,relationshipContext:'romantic_partner' as const};
  const original=compareExpertCompatibilityPeople(p.person,target,req);
  const before=JSON.stringify({subject:p.person,target,sections:original.sections});
  const r=runExpertReading(p,{chapters:['romance.reunion','romance.develop','marriage.spouse','interpersonal.cooperate','business.partner'],comparison:{result:original}});
  expect(r.originals.comparison).toBe(original);
  expect(r.chapters.find(c=>c.id==='romance.reunion')?.coverage).toBe('unsupported');
  expect(r.chapters.find(c=>c.id==='business.partner')?.detail?.flatMap(allPanels).every(p=>!p.pairEvidence&&!p.id.endsWith('.comparison'))).toBe(true);
  expect(r.meaningReviews.some(x=>x.chapterId==='business.partner')).toBe(true);
  const people=r.panels.flatMap(allPanels).filter(p=>p.pairEvidence);
  expect(people.length).toBeGreaterThan(0);
  for(const panel of people)for(const [i,e] of panel.pairEvidence!.persons.entries()){
   const own=i===0?p.person:target;
   expect(e.personRef).toBe(own.personRef);expect(e.snapshotId).toBe(own.snapshot.snapshotId);
   expect(e.claimIds.every(id=>own.assessment.evidenceIndex[id]||own.chronology?.scenarios.some(c=>c.index.claimId===id||c.upstreamEvidence.some(x=>x.claimId===id)))).toBe(true);
  }
  const interpersonal=r.chapters.find(c=>c.id==='interpersonal.cooperate')!.detail!.flatMap(allPanels);
  expect(interpersonal.every(p=>!p.pairEvidence||p.pairEvidence.sectionId==='direction')).toBe(true);
  expect(renderExpertIntegratedResearchHtml(r)).toContain('두 명식의 분리된 근거');
  expect(JSON.stringify({subject:p.person,target,sections:original.sections})).toBe(before);
  expect(()=>runExpertReading(p,{comparison:{result:{...original,subject:{...original.subject,personRef:'wrong'}}}})).toThrow('Comparison subject or research scope mismatch');
  const viaRequest=runExpertReading(p,{comparison:{target,request:req}});
  expect(viaRequest.originals.comparison?.directionalContexts).toEqual(original.directionalContexts);
  expect(viaRequest.originals.comparison?.relatedTimeComparisons).toEqual(original.relatedTimeComparisons);
 },120_000);
});
