import {describe,it,expect} from 'vitest';
import type { BirthInput } from '../src/contracts/calculation.js';
import {calculateCanonicalSajuSnapshot} from '../src/calculation/calculation-engine.js';
import {PRODUCTION_DEFAULT_CALCULATION_POLICY} from '../src/production/production-calculation-policy.js';
import {buildExpertNatalResearchAssessment} from '../src/interpretation/expert-natal-research-assessment.js';
import {buildExpertTemporalChronology} from '../src/reading/expert-temporal-chronology.js';
import {runInterpretation} from '../src/interpretation/interpretation-engine.js';
import {createGeneralNatalMultifactorRegistry} from '../src/research/general-natal-multifactor-candidate.js';
import {createCareerMultifactorResearchRegistry} from '../src/research/career-natal-multifactor-candidate.js';
import {createWealthNatalMultifactorRegistry} from '../src/research/wealth-natal-multifactor-candidate.js';
import {createBusinessNatalMultifactorRegistry} from '../src/research/business-natal-multifactor-candidate.js';
import {createRelationshipNatalMultifactorRegistry} from '../src/research/relationship-natal-multifactor-candidate.js';
import {buildGeneralNatalMultifactorReport} from '../src/preview/general-natal-multifactor-report.js';
import {buildCareerMultifactorResearchReport} from '../src/preview/career-natal-multifactor-report.js';
import {buildWealthNatalMultifactorReport} from '../src/preview/wealth-natal-multifactor-report.js';
import {buildBusinessNatalMultifactorReport} from '../src/preview/business-natal-multifactor-report.js';
import {buildRelationshipNatalMultifactorReport} from '../src/preview/relationship-natal-multifactor-report.js';
import {attachExpertDomainContext} from '../src/reading/expert-domain-context.js';



const now=new Date('2026-12-01T00:00:00Z');
const registries={general:createGeneralNatalMultifactorRegistry(),career:createCareerMultifactorResearchRegistry(),wealth:createWealthNatalMultifactorRegistry(),business:createBusinessNatalMultifactorRegistry(),relationship:createRelationshipNatalMultifactorRegistry()};
function freeze<T>(v:T,seen=new WeakSet<object>()):T{
  if(v===null||typeof v!=='object'||seen.has(v))return v;
  seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
}
function fixture(input:BirthInput){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const a=runInterpretation(snapshot,registries.general,{now}),b=runInterpretation(snapshot,registries.career,{now}),c=runInterpretation(snapshot,registries.wealth,{now}),d=runInterpretation(snapshot,registries.business,{now}),e=runInterpretation(snapshot,registries.relationship,{now});
  const reports={general:buildGeneralNatalMultifactorReport(snapshot,a,registries.general),career:buildCareerMultifactorResearchReport(snapshot,b,registries.career),wealth:buildWealthNatalMultifactorReport(snapshot,c,registries.wealth),business:buildBusinessNatalMultifactorReport(snapshot,d,registries.business),relationship:buildRelationshipNatalMultifactorReport(snapshot,e,registries.relationship)};
  return {snapshot,assessment,reports,executions:{general:a,career:b,wealth:c,business:d,relationship:e}};
}
const dated={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'} as const;
const link=(f:ReturnType<typeof fixture>,chronology?:ReturnType<typeof buildExpertTemporalChronology>)=>attachExpertDomainContext(f.snapshot,f.reports,f.executions,f.assessment,chronology);


import {shinsalTarget,SHINSAL_CATALOG,evaluateResearchShinsal} from '../src/reading/expert-shinsal-research.js';
import type {EarthlyBranch} from '../src/contracts/calculation.js';

const fromDate=(date:string,hour:number,minute=30,sex:'male'|'female'='female')=>{
 const [year,month,day]=date.split('-').map(Number) as [number,number,number];
 return fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
};
const domain=(r:ReturnType<typeof link>,name:string)=>r.domains.find(d=>d.domain===name)!.synthesis;
const supplement=(r:ReturnType<typeof link>,name:string)=>r.supplements.find(d=>d.domain===name)!;
describe('T7 문헌 한정 실행 규칙',()=>{
 it.each([
  [['인','오','술'],'신','술','묘'],
  [['신','자','진'],'인','진','유'],
  [['사','유','축'],'해','축','오'],
  [['해','묘','미'],'사','미','자'],
 ] as const)('삼합 기준군 %j의 역마·화개·함지 위치를 구별',(members,horse,canopy,peach)=>{
  for(const member of members){
   expect(shinsalTarget('horse',member)).toBe(horse);
   expect(shinsalTarget('canopy',member)).toBe(canopy);
   expect(shinsalTarget('peach',member)).toBe(peach);
  }
 });
 it('13 동일 역마 사화의 원국 통근 작용 차이가 보조 해석에 반영된다',()=>{
  const a=link(fromDate('1983-08-29',9)),b=link(fromDate('1987-05-29',22,30,'male'));
  const ma=a.researchShinsal.rules.find(r=>r.rule.id==='horse')!,mb=b.researchShinsal.rules.find(r=>r.rule.id==='horse')!;
  expect(ma.target).toBe('사');expect(mb.target).toBe('사');
  expect(ma.hits.find(h=>h.slot==='hour')?.context).toBe('working_host');
  expect(mb.hits.find(h=>h.slot==='month')?.context).toBe('restricted_host');
  expect(ma.hits[0]?.meaning).not.toEqual(mb.hits[0]?.meaning);
  expect(supplement(a,'career').claim.upstreamClaimRefs).toContain(ma.claim.claimId);
  expect(supplement(a,'wealth').claim.upstreamClaimRefs).not.toContain(ma.claim.claimId);
  expect(a.shinsal.registeredRules).toEqual([]);
  expect(a.productReleaseAuthorized).toBe(false);
 });
 it('함지 후보는 납음 및 현대 연애 의미를 확정하지 않는다',()=>{
  const f=fromDate('1981-11-17',9,30,'male'),r=link(f);
  const peach=r.researchShinsal.rules.find(x=>x.rule.id==='peach')!;
  expect(peach.meaningState).toBe('calculation_only');
  expect(peach.rule.temporal).toBe('candidate_only');
  expect(r.romanceExtension.directModernRomanceAuthority).toBe(false);
 });
 it('시주 미상 및 여러 시나리오를 확정 효력으로 승격하지 않는다',()=>{
  const f=fixture({...dated,time:{known:false}});
  const r=evaluateResearchShinsal(f.snapshot);
  expect(r.rules.every(x=>x.hits.every(h=>h.context==='unsettled'))).toBe(true);
  expect(r.rules.every(x=>x.calculationState!=='not_observed')).toBe(true);
 });
 it('공식 규칙과 분리된 T7 Claim, 근거 및 결정성',()=>{
  const f=fromDate('1983-08-29',9);freeze(f);
  const a=link(f),b=link(f);
  expect(SHINSAL_CATALOG).toHaveLength(3);
  expect(a.researchShinsal.rules.map(x=>x.claim.claimId)).toEqual(b.researchShinsal.rules.map(x=>x.claim.claimId));
  const catalog=new Set(a.evidenceCatalog.map(x=>x.claimId)),idx=new Set(a.evidenceIndex.map(x=>x.claimId));
  for(const r of a.researchShinsal.rules){
   expect(r.claim.taxonomy.tier).toBe('T7');
   expect(r.claim.sourceRefs).toContain(r.rule.source);
   expect(catalog.has(r.claim.claimId)&&idx.has(r.claim.claimId)).toBe(true);
   expect(r.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&idx.has(id))).toBe(true);
  }
  expect(a.researchShinsal.productReleaseAuthorized).toBe(false);
 });
 it('연지 기반 규칙에서 기준 연주 자신은 검출 대상에 포함하지 않는다',()=>{
  const f=fromDate('1983-08-29',9);
  expect(evaluateResearchShinsal(f.snapshot).rules.every(x=>x.hits.every(h=>(h.slot as string)!=='year'))).toBe(true);
  expect(shinsalTarget('horse','?' as EarthlyBranch)).toBeUndefined();
 });
});
describe('잔여 유형 고정 대조',()=>{
 it('08 동일 편재 유효 경로와 다른 월령 격국을 분리한 재물 해석',()=>{
  const a=link(fromDate('1983-08-29',9)),b=link(fromDate('1988-08-07',3));
  const has=(r:typeof a)=>domain(r,'wealth').functions.some(f=>f.occurrence.tenGod==='편재'&&f.occurrence.channel==='stem'&&f.localPaths.some(p=>p.method==='bingyak'&&p.state==='effective'));
  expect(has(a)&&has(b)).toBe(true);
  expect(supplement(a,'wealth').pattern).toBe('상관');expect(supplement(b,'wealth').pattern).toBe('정재');
  expect(supplement(a,'wealth').paragraphs[0]).not.toEqual(supplement(b,'wealth').paragraphs[0]);
 });
 it('09 동일 편관 유효 경로의 방법론별 사용과 반대 근거를 구별',()=>{
  const a=link(fromDate('1985-08-11',16)),b=link(fromDate('1986-01-13',5));
  const has=(r:typeof a)=>domain(r,'career').functions.some(f=>f.occurrence.tenGod==='편관'&&f.occurrence.channel==='stem'&&f.localPaths.some(p=>p.method==='bingyak'&&p.state==='effective'));
  expect(has(a)&&has(b)).toBe(true);
  expect(supplement(a,'career').relevantMethods.some(p=>p.tenGod==='편관'&&p.method==='tiaohou'&&p.direction==='favorable'&&p.certainty==='confirmed')).toBe(true);
  expect(supplement(b,'career').relevantMethods.some(p=>p.tenGod==='편관'&&p.method==='tongguan'&&p.direction==='counterevidence'&&p.certainty==='confirmed')).toBe(true);
 });
 it('10 동일 무계합과 시간 계수의 제어 효력 차이',()=>{
  const a=link(fromDate('1988-04-19',17)),b=link(fromDate('1958-02-18',9,17));
  const pair=(r:typeof a)=>supplement(r,'general').settlements.find(s=>s.pair.join('')==='무계'&&s.participants.controlled.pillar==='hour')!;
  expect(pair(a).pairControlEffective).toBe(true);expect(pair(b).pairControlEffective).toBe(false);
  expect(pair(a).participants.controlled.functionState).toBe('impaired');expect(pair(b).participants.controlled.functionState).toBe('constrained');
  expect(supplement(a,'general').paragraphs.some(p=>p.includes('무계합')&&p.includes('실효 확인'))).toBe(true);
  expect(supplement(b,'general').paragraphs.some(p=>p.includes('무계합')&&p.includes('실효 미확정'))).toBe(true);
 });
 it('12 같은 일시 해사충에서 추가 연일 충과 다른 격국을 구분',()=>{
  const a=link(fromDate('1981-11-17',9,30,'male')),b=link(fromDate('2001-10-03',9,17));
  const same=(r:typeof a)=>r.romanceExtension.contacts.some(c=>c.kind==='branch_clash'&&c.participants.some(p=>p.pillar==='day'&&p.value==='해')&&c.participants.some(p=>p.pillar==='hour'&&p.value==='사'));
  expect(same(a)&&same(b)).toBe(true);
  expect(a.romanceExtension.contacts).toHaveLength(1);expect(b.romanceExtension.contacts).toHaveLength(2);
  expect(supplement(a,'general').pattern).toBe('정재');expect(supplement(b,'general').pattern).toBe('식신');
  expect(a.romanceExtension.effects.every(e=>e.verdict.status==='withheld')).toBe(true);
  expect(b.romanceExtension.effects.every(e=>e.verdict.status==='withheld')).toBe(true);
  expect(a.romanceExtension.paragraphs).not.toEqual(b.romanceExtension.paragraphs);
 });
 it('19 현대 연애 직접 근거가 아닌 결속 조건의 독립 연구 문단과 배우자 배정 구별',()=>{
  const r=link(fromDate('1981-11-17',9,30,'male')),sp=r.kin.find(k=>k.rule.role==='spouse')!;
  expect(r.romanceExtension.claim.sourceRefs).toContain('SRC-EXPERT-SANMING-SIKU-02-HE');
  expect(sp.claim.sourceRefs).not.toContain('SRC-EXPERT-SANMING-SIKU-02-HE');
  expect(r.romanceExtension.scope).toBe('conditional_modern_application');
  expect(r.romanceExtension.directModernRomanceAuthority).toBe(false);
  expect(r.romanceExtension.paragraphs.join(' ')).toContain('현대 연애 관계의 독립 직접 예측 규칙은 확보되지 않았습니다');
 });
});

describe('기존 실행 근거에 대한 추가 대조',()=>{
 it('03 비겁의 재성 제어는 실제 손상 확인과 조건부 압력을 구별한다',()=>{
  const a=link(fromDate('1992-06-25',1,17)),b=link(fromDate('1986-04-14',14,30,'male'));
  const x=supplement(a,'wealth').pressures,y=supplement(b,'wealth').pressures;
  expect(x.some(p=>p.state==='confirmed'&&p.sourcePathIds.includes('year:visible_stem:임')&&p.targetPathIds.includes('month:visible_stem:병'))).toBe(true);
  expect(y.some(p=>p.state==='conditional'&&p.sourcePathIds.includes('hour:visible_stem:기')&&p.targetPathIds.includes('month:visible_stem:임'))).toBe(true);
  expect(y.every(p=>p.state!=='confirmed')).toBe(true);
  expect(supplement(a,'wealth').paragraphs.some(p=>p.includes('국소 확인 국소 압력'))).toBe(true);
 });
 it('05 관인상생의 실제 근 및 국소 연결 충족·미충족을 분리하되 격 전체를 확정하지 않는다',()=>{
  const a=link(fromDate('1987-05-29',22,30,'male')),b=link(fromDate('1983-06-21',17,30,'male'));
  expect(supplement(a,'career').officerResource.some(r=>r.active&&r.completed&&r.helper.activeRoots.includes('year')&&r.state==='withheld')).toBe(true);
  expect(supplement(b,'career').officerResource.some(r=>!r.active&&!r.completed&&r.helper.activeRoots.length===0)).toBe(true);
  expect(supplement(a,'career').officerResource.every(r=>r.state!=='confirmed')).toBe(true);
 });
 it('06 식신의 칠살 국소 제어와 제살 후보의 미성립을 구별한다',()=>{
  const a=link(fromDate('1981-04-12',0,30,'male')),b=link(fromDate('1980-02-11',5,30,'male'));
  expect(supplement(a,'career').pressures.some(p=>p.state==='confirmed'&&p.sourcePathIds.includes('month:visible_stem:임')&&p.targetPathIds.includes('hour:visible_stem:병'))).toBe(true);
  expect(supplement(b,'career').foodKill.some(r=>!r.active&&!r.completed&&r.state==='withheld')).toBe(true);
  expect(supplement(a,'career').foodKill.every(r=>r.state!=='confirmed')).toBe(true);
 });
 it('17 동일 국소 시간 출처의 종료와 후속 기능 전체 소멸을 구분',()=>{
  const f=fixture(dated);
  const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1986,month:1},monthCount:4,referenceDateTime:'1986-02-15T03:00:00Z'});
  freeze(f);freeze(c);
  const r=link(f,c),s=supplement(r,'general');
  const x=s.timeChanges.find(t=>t.change.state==='source_ended'&&t.change.sourceOccurrences.some(o=>o.startsWith('occurrence/monthly/')));
  expect(x?.change.certainty).toBe('confirmed');
  expect(x?.at).toBe('1986-03-05T21:12:00.000Z');
  expect(s.paragraphs.some(p=>p.includes('해당 시간 출처의 종료이며 구조 전체의 소멸은 아님'))).toBe(true);
  expect(r.dayunMeaning.every(d=>d.links.every(l=>l.records.every(rec=>r.dayun.find(y=>y.period.occurrenceKey===d.occurrenceKey)?.frames.some(frame=>frame.records.some(z=>z.key===rec.key)))))).toBe(true);
  expect(r.researchShinsal.rules.every(s=>s.temporal.every(t=>c.scenarios[0]!.periodSummaries.some(p=>p.occurrenceKey===t.occurrenceKey)))).toBe(true);
 },45_000);
 it('16 월운 관련 출처가 종료된 뒤 실제 근 회복을 별도 확인, 일시적 보완 전체로 확대하지 않음',()=>{
  const f=fromDate('1988-04-19',17);
  const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:2026,month:2},monthCount:3,referenceDateTime:'2026-03-15T03:00:00Z'});
  const r=link(f,c),s=supplement(r,'general');
  const x=s.timeChanges.find(t=>t.change.target==='natal:year:무'&&t.change.state==='recovered');
  expect(x?.change.certainty).toBe('confirmed');
  expect(x?.at).toBe('2026-02-03T20:02:00.000Z');
  expect(x?.change.sourceOccurrences.some(o=>o.includes('/기축'))).toBe(true);
 },45_000);
 it('육친 및 대운 새 의미 Claim은 기존 판정과 발급 계약을 수정하지 않는다',()=>{
  const f=fromDate('1992-06-25',1,17);freeze(f);
  const r=link(f);
  const catalog=new Set(r.evidenceCatalog.map(c=>c.claimId));
  for(const k of r.kinMeaning){
    expect(k.claim.upstreamClaimRefs.every(id=>catalog.has(id))).toBe(true);
    expect(k.paragraphs.at(-1)).toContain('생사를 판단하지 않습니다');
  }
  expect(r.productReleaseAuthorized).toBe(false);
 });
});

describe('17 제한된 월운 경로의 종료',()=>{
 it('신묘 월운에서 제한된 근 경로가 절입에서 종료되며 기능 전체 소멸을 추정하지 않는다',()=>{
  const f=fromDate('1981-04-12',0,30,'male');
  const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:2026,month:2},monthCount:3,referenceDateTime:'2026-03-15T03:00:00Z'});
  const r=link(f,c),s=supplement(r,'general');
  const x=s.timeChanges.find(t=>t.change.target.includes('/신묘:stem:신')&&t.change.state==='source_ended'&&t.change.beforeStates.includes('limited'));
  expect(x?.change.certainty).toBe('confirmed');
  expect(x?.at).toBe('2026-04-04T18:40:00.000Z');
  expect(x?.change.sourceOccurrences).toEqual(['occurrence/monthly/2026-03-05T13:59:00.000Z/신묘']);
  expect(s.paragraphs.some(p=>p.includes('해당 시간 출처의 종료이며 구조 전체의 소멸은 아님'))).toBe(true);
 },45_000);
});

describe('작업 1 실제 달력 합성 명식 최종 연결',()=>{
 it('관인과 제살의 실제 국소 근·감당 조건을 격 전체 성립과 분리',()=>{
  const a=link(fromDate('1987-05-29',22,30,'male')),b=link(fromDate('1983-06-21',17,30,'male'));
  expect(a.closure.routes.some(r=>r.kind==='officer_resource'&&r.conditions.rooted&&r.conditions.connected&&r.state==='withheld')).toBe(true);
  expect(b.closure.routes.some(r=>r.kind==='officer_resource'&&!r.conditions.rooted&&!r.conditions.connected&&r.state!=='confirmed')).toBe(true);
  const c=link(fromDate('1981-04-12',0,30,'male')),d=link(fromDate('1980-02-11',5,30,'male'));
  expect(supplement(c,'career').pressures.some(p=>p.state==='confirmed'&&p.sourcePathIds.includes('month:visible_stem:임')&&p.targetPathIds.includes('hour:visible_stem:병'))).toBe(true);
  expect(d.closure.routes.some(r=>r.kind==='food_kill'&&!r.conditions.balanceResolved&&r.state!=='confirmed')).toBe(true);
  expect(c.closure.routes.filter(r=>r.kind==='food_kill').every(r=>r.state!=='confirmed')).toBe(true);
 });
 it('함지 두 문헌의 조건 차이와 기본 관찰을 보존하며 현대 연애 권한을 생성하지 않음',()=>{
  const a=link(fromDate('1981-11-17',9,30,'male'));
  const b=link(fromDate('1983-08-29',9));
  for(const r of [a,b]){
   const p=r.researchShinsal.rules.find(s=>s.rule.id==='peach')!;
   expect(r.xianchiWitness.branchMatches).toEqual(p.hits.map(h=>({slot:h.slot,target:h.target})));
   expect(r.xianchiWitness.universalNayinRequired).toBe(false);
   expect(r.xianchiWitness.sikuAdditionalCondition).toBe('nayin_same_element_unresolved');
   expect(r.xianchiWitness.claim.sourceRefs).toContain('SRC-EXPERT-SANMING-02-XIANCHI-BASE');
   expect(r.xianchiWitness.claim.sourceRefs).toContain('SRC-EXPERT-SANMING-SIKU-02-XIANCHI');
   expect(r.romanceScope.directRomanceAuthority).toBe(false);
   expect(r.romanceScope.claim.upstreamClaimRefs).toContain(r.xianchiWitness.claim.claimId);
  }
 });
 it('새 판독의 근거는 원국·시점 결과 불변, 기존 Claim 및 기간 참조 연결',()=>{
  const f=fixture(dated),c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1986,month:1},monthCount:4,referenceDateTime:'1986-02-15T03:00:00Z'});
  freeze(f);freeze(c);
  const r=link(f,c),again=link(f,c);
  const catalog=new Set(r.evidenceCatalog.map(x=>x.claimId)),idx=new Set(r.evidenceIndex.map(x=>x.claimId));
  for(const x of [r.closure,r.xianchiWitness,r.romanceScope]){
   expect(x.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&idx.has(id))).toBe(true);
   expect(x.unresolvedUpstreamIds).toEqual([]);
  }
  expect(r.closure.claim.claimId).toBe(again.closure.claim.claimId);
  expect(r.closure.monthly.every(m=>m.annualExtensionAuthorized===false)).toBe(true);
  expect(r.closure.domainRelations.every(m=>m.nettingAuthorized===false)).toBe(true);
  expect(r.productReleaseAuthorized).toBe(false);
 },60_000);
});
