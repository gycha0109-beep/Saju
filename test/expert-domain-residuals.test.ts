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
import {attachExpertDomainContext,describeExpertDomainContext} from '../src/reading/expert-domain-context.js';

import {renderNatalFiveDomainMultifactorResearchHtml} from '../src/preview/natal-five-domain-multifactor-reader.js';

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

import {historicalKinRules,DOMAIN_RESIDUAL_SOURCES} from '../src/research/expert-domain-residual-sources.js';

describe('육친 연구 범위와 실제 명식',()=>{
  it('문헌에 따른 성별별 배우자성·자녀성 적용 조건과 궁위를 분리한다',()=>{
    const get=(sex:'male'|'female'|'unspecified',role:string)=>historicalKinRules(sex).find(r=>r.role===role)!;
    expect(get('male','spouse').stars).toEqual(['정재','편재']);
    expect(get('female','spouse').stars).toEqual(['정관','편관']);
    expect(get('male','children').stars).toEqual(['편관','정관']);
    expect(get('female','children').stars).toEqual(['식신','상관']);
    expect(get('unspecified','spouse').stars).toEqual([]);
    expect(get('unspecified','children').stars).toEqual([]);
    expect(get('male','father').palaces).toEqual(['year','month']);
    expect(get('female','father').palaces).toEqual(['month']);
    expect(get('male','mother').stars).toEqual(['정인']);
    expect(get('female','siblings').stars).toEqual(['비견','겁재']);
    expect(DOMAIN_RESIDUAL_SOURCES.every(s=>s.provenanceTier==='cross_reference')).toBe(true);
  });
  it('배우자성과 배우자궁은 별개이며 기존 위치-only 보고서를 보존한다',()=>{
    const r=link(fixture(dated)),sp=r.kin.find(k=>k.rule.role==='spouse')!;
    expect(sp.rule.palaces).toEqual(['day']);
    expect(sp.stars.every(o=>['정재','편재'].includes(o.tenGod)&&o.channel!=='branch')).toBe(true);
    expect(sp.palaceOccurrences.every(o=>o.slot==='day'&&o.channel==='hidden')).toBe(true);
    expect(r.spouse.mayPredictMarriage).toBe(false);
    expect(sp.claim.sourceRefs).toContain('SRC-EXPERT-YUANHAI-SIX-KIN-20261201');
    expect(sp.claim.sourceRefs).toContain('SRC-EXPERT-DITIAN-SIX-KIN-COUNTER-20261201');
    expect(sp.claim.factRefs).toContain('pillars.day');
  });
  it('부모·형제·자녀의 성과 궁위가 분리되고 시주 미상은 보존된다',()=>{
    const r=link(fixture({...dated,time:{known:false}}));
    expect(r.kin.find(k=>k.rule.role==='father')!.stars.every(o=>o.tenGod==='편재')).toBe(true);
    expect(r.kin.find(k=>k.rule.role==='mother')!.stars.every(o=>o.tenGod==='정인')).toBe(true);
    expect(r.kin.find(k=>k.rule.role==='siblings')!.stars.every(o=>['비견','겁재'].includes(o.tenGod))).toBe(true);
    const children=r.kin.find(k=>k.rule.role==='children')!;
    expect(children.rule.palaces).toEqual(['hour']);
    expect(children.palaceOccurrences).toEqual([]);
    expect(children.paragraphs.join(' ')).toContain('미확정');
    expect(r.family.every(x=>x.interpretationCoverage==='insufficient_evidence')).toBe(true);
  });
  it('미지정 성별에서 배우자와 자녀 배정 유보, 다른 가족 구조 유지',()=>{
    const r=link(fixture({...dated,sexForTraditionalCalculation:'unspecified'}));
    for(const role of ['spouse','children']){
      const k=r.kin.find(x=>x.rule.role===role)!;
      expect(k.stars).toEqual([]);expect(k.coverage).toBe('insufficient_structure');
    }
    expect(r.kin.find(k=>k.rule.role==='father')?.rule.stars).toEqual(['편재']);
  });
  it('등록되지 않은 신살은 추가하지 않으며 발급 권한을 부여하지 않는다',()=>{
    const r=link(fixture(dated));
    expect(r.shinsal.registeredRules).toEqual([]);
    expect(r.shinsal.state).toBe('not_connected');
    expect(r.productReleaseAuthorized).toBe(false);
  });
});

describe('분야별 종합 및 독립 대운',()=>{
  it('기존 원국·시간 판정을 동결하고 독립 대운·분야·육친 Claim을 결속한다',()=>{
    const f=fixture(dated);
    const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1986,month:1},monthCount:2,referenceDateTime:'1986-02-15T03:00:00Z'});
    freeze(f);freeze(c);
    const r=link(f,c),again=link(f,c),ids=new Set(r.evidenceCatalog.map(x=>x.claimId)),indices=new Set(r.evidenceIndex.map(x=>x.claimId));
    expect(r.dayun.length).toBeGreaterThan(0);
    for(const d of r.dayun){
      expect(d.frames.length).toBeGreaterThan(0);
      expect(d.frames.every(x=>c.scenarios[0]!.parentFrames.some(p=>p.id===x.id&&p.layers.length===1&&p.layers[0]?.kind==='dayun'))).toBe(true);
      expect(d.claim.taxonomy.tier).toBe('T9');
      expect(d.paragraphs.join(' ')).toContain('실제 관찰');
      expect(d.claim.upstreamClaimRefs.every(id=>ids.has(id)&&indices.has(id))).toBe(true);
    }
    expect(r.romance.claim.taxonomy.subcategory).not.toBe(r.humanReading.claim.taxonomy.subcategory);
    expect(r.romance.paragraphs).not.toEqual(r.humanReading.paragraphs);
    expect(r.romance.claim.upstreamClaimRefs).toContain(r.kin.find(k=>k.rule.role==='spouse')!.claim.claimId);
    expect(r.humanReading.claim.upstreamClaimRefs).not.toContain(r.kin.find(k=>k.rule.role==='spouse')!.claim.claimId);
    for(const item of [...r.domains.map(d=>d.synthesis),...r.kin,...r.dayun,r.romance,r.humanReading]){
      expect(ids.has(item.claim.claimId)&&indices.has(item.claim.claimId)).toBe(true);
      expect(item.claim.upstreamClaimRefs.every(id=>ids.has(id)&&indices.has(id))).toBe(true);
    }
    expect(again.domains.map(d=>d.synthesis.claim.claimId)).toEqual(r.domains.map(d=>d.synthesis.claim.claimId));
    expect(again.kin.map(k=>k.claim.claimId)).toEqual(r.kin.map(k=>k.claim.claimId));
    expect(r.domains.map(d=>d.synthesis.title)).toEqual(['명식의 중심과 조절 구조','재성의 확보·생재·감당 조건','역할·책임과 관인·제살 구조','산출과 자원의 연결 및 협력 제약','교류·자기 기준과 관계 조정']);
    expect(r.domains.every(d=>d.synthesis.paragraphs.length===6)).toBe(true);
    expect(r.domains.find(d=>d.domain==='wealth')!.synthesis.paragraphs).not.toEqual(r.domains.find(d=>d.domain==='career')!.synthesis.paragraphs);
    const html=renderNatalFiveDomainMultifactorResearchHtml(f.snapshot,f.reports,{assessmentContext:f.assessment,assessment:[],additionalReading:[],domainContext:r});
    for(const s of ['독립 대운 통변','연애 · 전통 관계 구조','일반 인간관계 · 교류와 조정','형제·자매 관련 · 문헌 한정 구조 통변','배우자 관련 · 문헌 한정 구조 통변'])expect(html).toContain(s);
    expect(describeExpertDomainContext(r).length).toBeGreaterThan(15);
  },60_000);
  it('서로 다른 달력 명식의 육친성 및 독립 작용 근거를 구별한다',()=>{
    const a=link(fixture(dated));
    const b=link(fixture({...dated,date:{year:1974,month:2,day:7}}));
    const k=(r:typeof a)=>r.kin.map(x=>[x.rule.role,x.stars.map(o=>o.factPath+':'+o.tenGod),x.functions.flatMap(f=>f.localPaths.map(p=>p.state))]);
    expect(k(a)).not.toEqual(k(b));
    expect(a.domains.find(d=>d.domain==='general')!.synthesis.paragraphs).not.toEqual(b.domains.find(d=>d.domain==='general')!.synthesis.paragraphs);
    expect(a.kin.find(x=>x.rule.role==='spouse')!.claim.claimId).not.toEqual(b.kin.find(x=>x.rule.role==='spouse')!.claim.claimId);
  },30_000);
});

const fromDate=(date:string,hour:number,minute=30,sex:'male'|'female'='female')=>{
  const [year,month,day]=date.split('-').map(Number) as [number,number,number];
  return fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
};
const domain=(r:ReturnType<typeof link>,name:string)=>r.domains.find(d=>d.domain===name)!.synthesis;
describe('기존 24유형 중 고정 대조 명식',()=>{
  it('02 식상생재: 실제 뿌리를 둔 식신과 재성 지지의 연결을 미성립 후보와 구별',()=>{
    const a=domain(link(fromDate('2003-08-02',17,17)),'wealth');
    const b=domain(link(fromDate('1980-11-11',22)),'wealth');
    expect(a.routes.some(r=>r.action==='뿌리를 둔 식신이 바로 아래 지지의 재성을 생함'&&r.state==='confirmed')).toBe(true);
    expect(b.routes.some(r=>r.action==='식신이 재성을 생함'&&r.state==='withheld')).toBe(true);
    expect(b.routes.some(r=>r.state==='confirmed'&&r.action.includes('재성을 생함'))).toBe(false);
  });
  it('04 관성: 손상된 시간 정관과 유효한 시간 관성 경로를 구분',()=>{
    const a=domain(link(fromDate('1986-12-16',13)),'career');
    const b=domain(link(fromDate('1985-08-11',16)),'career');
    const at=(s:typeof a,stem:string)=>s.functions.find(f=>f.occurrence.slot==='hour'&&f.occurrence.channel==='stem'&&f.occurrence.stem===stem)!;
    expect(at(a,'신').localPaths.some(p=>p.method==='bingyak'&&p.state==='damaged')).toBe(true);
    expect(at(b,'무').localPaths.some(p=>p.method==='bingyak'&&p.state==='effective')).toBe(true);
    expect(a.paragraphs[3]).toContain('제한된 경로');
  });
  it('07 동일 편재라도 계절·근·실효의 차이를 보존',()=>{
    const a=domain(link(fromDate('1985-08-25',3,30,'male')),'wealth');
    const b=domain(link(fromDate('1983-08-29',9)),'wealth');
    const ap=a.functions.find(f=>f.occurrence.tenGod==='편재'&&f.occurrence.channel==='stem')!.localPaths.find(p=>p.method==='bingyak')!;
    const bp=b.functions.find(f=>f.occurrence.tenGod==='편재'&&f.occurrence.channel==='stem')!.localPaths.find(p=>p.method==='bingyak')!;
    expect(ap.phase).toBe('旺');expect(bp.phase).toBe('相');
    expect(ap.rootPositions.length).toBeGreaterThan(bp.rootPositions.length);
    expect(ap.state).toBe('conditional');expect(bp.state).toBe('effective');
  });
  it('11 여명 배우자성 관살의 손상과 유효 경로를 분리',()=>{
    const a=link(fromDate('1986-12-16',13)).kin.find(k=>k.rule.role==='spouse')!;
    const b=link(fromDate('1985-08-11',16)).kin.find(k=>k.rule.role==='spouse')!;
    expect(a.functions.some(f=>f.occurrence.stem==='신'&&f.occurrence.channel==='stem'&&f.localPaths.some(p=>p.state==='damaged'))).toBe(true);
    expect(b.functions.some(f=>f.occurrence.stem==='무'&&f.occurrence.channel==='stem'&&f.localPaths.some(p=>p.state==='effective'))).toBe(true);
  });
  it('14 동일 원국에서 실제 대운 교체 전후 독립 판독을 구별',()=>{
    const f=fixture(dated);
    const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1993,month:6},monthCount:1,referenceDateTime:'1993-06-15T03:00:00Z'});
    const r=link(f,c);
    expect(r.dayun).toHaveLength(2);
    expect(r.dayun[0]!.period.pillar).not.toBe(r.dayun[1]!.period.pillar);
    expect(r.dayun[0]!.period.effectiveEndExclusive).toBe(r.dayun[1]!.period.effectiveStart);
    expect(r.dayun.every(d=>d.changes.some(t=>t.boundaries.includes('dayun_replacement')))).toBe(true);
    expect(r.dayun[0]!.tenGod).not.toBe(r.dayun[1]!.tenGod);
  },30_000);
  it('15 같은 대운에서 입춘 전후 세운 T9 주제와 실제 구간이 달라진다',()=>{
    const f=fixture(dated);
    const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1986,month:2},monthCount:1,referenceDateTime:'1986-02-15T03:00:00Z'});
    const r=link(f,c);
    expect(r.dayun).toHaveLength(1);
    const annual=r.domains.find(d=>d.domain==='wealth')!.periodThemes.filter(t=>t.scope==='annual');
    expect(new Set(annual.map(t=>t.occurrenceKey)).size).toBe(2);
    expect(new Set(annual.map(t=>t.tenGod)).size).toBe(2);
    expect(new Set(annual.map(t=>t.profileId)).size).toBe(2);
  },30_000);
  it('21 근거 없는 역할을 분야 중심 경로에 강제로 포함하지 않는다',()=>{
    const a=link(fromDate('1983-08-29',9)),wealth=a.domains.find(d=>d.domain==='wealth')!;
    const sourcePaths=new Set(wealth.sections.flatMap(s=>s.occurrences.map(o=>o.factPath)));
    expect(wealth.synthesis.occurrences.every(o=>['정재','편재'].includes(o.tenGod)||sourcePaths.has(o.factPath))).toBe(true);
    const spouse=a.kin.find(k=>k.rule.role==='spouse')!;
    expect(spouse.stars.every(o=>['정관','편관'].includes(o.tenGod))).toBe(true);
    expect(spouse.palaceOccurrences.every(o=>o.slot==='day')).toBe(true);
  });
});

describe('재성 근 제한과 성립의 기존 대조',()=>{
  it('01 재생관의 편재 근 제한과 완성 경로를 구분',()=>{
    const a=domain(link(fromDate('1957-01-04',10,41)),'wealth');
    const b=domain(link(fromDate('1957-01-04',19,30)),'wealth');
    expect(a.routes.some(r=>r.helper.role==='편재'&&r.helper.rootLimitations.length>0)).toBe(true);
    expect(b.routes.some(r=>r.action==='재성이 정관을 생함'&&r.helper.role==='편재'&&r.completed)).toBe(true);
  });
});