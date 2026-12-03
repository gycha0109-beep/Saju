import { describe, expect, it } from 'vitest';
import type { EarthlyBranch, FiveElement, HeavenlyStem, PillarFact, PillarSlot } from '../src/contracts/calculation.js';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { judgeExpertNatalTongguanUse } from '../src/interpretation/expert-natal-tongguan-use.js';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { assessTemporalActualEffects, type TemporalActualEffects } from '../src/reading/expert-temporal-actual-effects.js';
import { assessTemporalTongguanEffects } from '../src/reading/expert-temporal-tongguan-effects.js';
import type { ExpertTemporalPillarLayerV1, ExpertTemporalStemSettlementOverlayResultV1 } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { assessTongguanInteractions, type TongguanComparisonRoute, type TongguanMethodInputs } from '../src/reading/expert-temporal-tongguan-interactions.js';
import type { IntegratedYongshinMethod } from '../src/interpretation/expert-natal-integrated-yongshin.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../src/preview/expert-temporal-integrated-yongshin-reading.js';


const STEMS: Readonly<Record<HeavenlyStem, { hanja: string; element: FiveElement; yinYang: '양' | '음' }>> = {
  갑: { hanja: '甲', element: '목', yinYang: '양' }, 을: { hanja: '乙', element: '목', yinYang: '음' },
  병: { hanja: '丙', element: '화', yinYang: '양' }, 정: { hanja: '丁', element: '화', yinYang: '음' },
  무: { hanja: '戊', element: '토', yinYang: '양' }, 기: { hanja: '己', element: '토', yinYang: '음' },
  경: { hanja: '庚', element: '금', yinYang: '양' }, 신: { hanja: '辛', element: '금', yinYang: '음' },
  임: { hanja: '壬', element: '수', yinYang: '양' }, 계: { hanja: '癸', element: '수', yinYang: '음' },
};
const BRANCHES: Readonly<Record<EarthlyBranch, { hanja: string; element: FiveElement; yinYang: '양' | '음' }>> = {
  자: { hanja: '子', element: '수', yinYang: '양' }, 축: { hanja: '丑', element: '토', yinYang: '음' },
  인: { hanja: '寅', element: '목', yinYang: '양' }, 묘: { hanja: '卯', element: '목', yinYang: '음' },
  진: { hanja: '辰', element: '토', yinYang: '양' }, 사: { hanja: '巳', element: '화', yinYang: '음' },
  오: { hanja: '午', element: '화', yinYang: '양' }, 미: { hanja: '未', element: '토', yinYang: '음' },
  신: { hanja: '申', element: '금', yinYang: '양' }, 유: { hanja: '酉', element: '금', yinYang: '음' },
  술: { hanja: '戌', element: '토', yinYang: '양' }, 해: { hanja: '亥', element: '수', yinYang: '음' },
};
function pillar(pair: string): PillarFact {
  const stem = pair[0] as HeavenlyStem;
  const branch = pair[1] as EarthlyBranch;
  return {
    stem: { value: stem, ...STEMS[stem] },
    branch: { value: branch, ...BRANCHES[branch] },
  };
}
function chart(year: string, month: string, day: string, hour: string) {
  return {
    year: pillar(year), month: pillar(month), day: pillar(day), hour: pillar(hour),
  } satisfies Readonly<Record<PillarSlot, PillarFact>>;
}

const now=new Date('2026-12-01T00:00:00Z');
const snapshot=calculateCanonicalSajuSnapshot({calendarType:'solar',date:{year:1980,month:2,day:14},time:{known:true,hour:12,minute:30},sexForTraditionalCalculation:'male'},PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
const base=buildExpertNatalResearchAssessment(snapshot,{now}).scenarios[0]!;
const emptySettlement:ExpertTemporalStemSettlementOverlayResultV1={status:'resolved',observations:[]};

function fixture(pillars=chart('갑인','무인','병인','정미')){
  const tongguanUse=judgeExpertNatalTongguanUse({snapshotId:'isolated-synthetic-tongguan-'+JSON.stringify(pillars),pillars});
  return {...base,pillars,tongguanUse,clashRootEffects:undefined,integratedYongshin:{...base.integratedYongshin,methods:[],relationships:[]}};
}
function layer(pair:string,kind:ExpertTemporalPillarLayerV1['layer']='annual'):ExpertTemporalPillarLayerV1 {
  const p=pillar(pair),hiddenStems=getHiddenStemMembership(p.branch.value);
  return {layerId:kind+':'+pair,layer:kind,periodKey:kind+':synthetic',pillar:p,tenGod:'비견',hiddenStems,
    temporalStemRootedInOwnBranch:hiddenStems.includes(p.stem.value),sourceFactRefs:['synthetic:'+kind]};
}
function run(scenario:ReturnType<typeof fixture>,layers:ExpertTemporalPillarLayerV1[],settlement=emptySettlement,amend?:(a:TemporalActualEffects)=>TemporalActualEffects){
  const actual=assessTemporalActualEffects(scenario,layers,settlement);
  const effects=assessTemporalTongguanEffects(scenario,layers,amend?amend(actual):actual,settlement);
  const o=effects.oppositionEffects.find(o=>o.sourceElement==='목'&&o.targetElement==='토'&&o.baselineState==='confirmed');
  expect(o).toBeDefined();
  return {effects,o:o!,actual};
}

const scoped=(pair:string,kind:ExpertTemporalPillarLayerV1['layer'],start?:string,end?:string):ExpertTemporalPillarLayerV1=>{
  const ranges={dayun:['1980-01-01T00:00:00+09:00','1990-01-01T00:00:00+09:00'],annual:['1986-01-01T00:00:00+09:00','1987-01-01T00:00:00+09:00'],monthly:['1986-02-04T00:00:00+09:00','1986-03-06T00:00:00+09:00']};
  return {...layer(pair,kind),startLocalDateTime:start??ranges[kind][0]!,endExclusiveLocalDateTime:end??ranges[kind][1]!};
};
const clean=()=>fixture(chart('갑인','무인','병인','갑인'));
const link=(effects:ReturnType<typeof run>['effects'],kind:string)=>effects.rootLinks.links.find(r=>r.stemLayerId.startsWith(kind+':'))!;

describe('통관 잔여 기능: 명식 구조 표적과 독립 근거 주입 검증',()=>{
  it('대운 천간 병화에 세운 인목의 동일 병화 근이 보완된다: 동일 기간, 상 계절, 관계 접촉 없음',()=>{
    const {effects}=run(clean(),[scoped('병자','dayun'),scoped('무인','annual')]);
    const r=link(effects,'dayun');
    expect(r.crossRootIds).toContain('annual:무인:hidden:병');
    expect(r.roots.find(x=>x.rootLayerId==='annual:무인')?.state).toBe('available');
    expect(r.state).toBe('strengthened');
    expect(r.settlementOverrideAuthorized).toBe(false);
  });
  it('세운 천간에 월운 지장간 근이 공통 절입 구간에서만 유효하다',()=>{
    const {effects}=run(clean(),[scoped('병자','annual'),scoped('무인','monthly')]);
    const r=link(effects,'annual');
    expect(r.crossSupported).toBe(true);
    expect(effects.rootLinks.activeInterval).toEqual({status:'overlap',start:'1986-02-03T15:00:00.000Z',endExclusive:'1986-03-05T15:00:00.000Z'});
    expect(r.roots.find(x=>x.rootScope==='cross_temporal')?.rootPeriodKey).toBe('monthly:synthetic');
  });
  it('같은 글자의 근이 있어도 병자-정미 해 등 관계 접촉이 남으면 효력을 유보한다',()=>{
    const {effects}=run(fixture(),[scoped('병자','annual'),scoped('무인','monthly')]);
    const r=link(effects,'annual');
    expect(r.roots.some(x=>x.rootScope==='cross_temporal'&&x.state==='withheld')).toBe(true);
    expect(r.crossSupported).toBe(false);
  });
  it('중간 오행 근은 보완되어도 양단 기능 손상이 있으면 연결 전체 강화로 확정하지 않는다',()=>{
    const {effects,o}=run(clean(),[scoped('병자','dayun'),scoped('무인','annual')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='무'?{...r,state:'weakened'}:r)}));
    expect(link(effects,'dayun').crossSupported).toBe(true);
    expect(o.chainEffect).not.toBe('strengthened');
    expect(o.newCandidates.every(c=>c.state!=='formed_candidate')).toBe(true);
  });
  it('월운이 빠지면 이전 세운에 추가 근 효력을 상속하지 않는다',()=>{
    const s=clean(),annual=scoped('병자','annual'),monthly=scoped('무인','monthly');
    const during=run(s,[annual,monthly]),after=run(s,[annual]);
    expect(link(during.effects,'annual').crossSupported).toBe(true);
    expect(link(after.effects,'annual').crossSupported).toBe(false);
    expect(after.o.newCandidates.every(c=>c.state==='conditional_candidate')).toBe(true);
    expect(after.effects.claim.claimId).not.toBe(during.effects.claim.claimId);
  });
  it('월운과 세운 지지가 모두 정확한 근을 제공하지만 다른 근 손상은 원래 근 복구로 처리하지 않는다',()=>{
    const {effects}=run(clean(),[scoped('병자','dayun'),scoped('무인','annual'),scoped('갑인','monthly')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='병'&&r.slot==='year'?{...r,state:'weakened'}:r)}));
    const r=link(effects,'dayun');
    expect(r.crossRootIds).toHaveLength(2);
    expect(r.state).toBe('parallel_compensation');
    expect(r.roots.find(x=>x.rootId==='natal:year:병')?.state).toBe('weakened');
    expect(r.actualChainEstablished).toBe(false);
  });
  it('원국 근을 확인하되 스스로 무근인 시간 천간을 전역 성립으로 승격하지 않는다',()=>{
    const {effects,o}=run(clean(),[scoped('병자','annual')]);
    const r=link(effects,'annual');
    expect(r.roots.some(x=>x.rootScope==='natal'&&x.state==='available')).toBe(true);
    expect(r.crossSupported).toBe(false);
    expect(o.newCandidates.find(c=>c.pathId==='annual:병자:stem:병')?.connectionAssessment).toBe('root_available_chain_conditional');
  });
  it('강화된 화 매개가 인접한 금 경로에 부수 극제 위험을 남긴다. 실제 손상은 미확정',()=>{
    const {effects}=run(fixture(chart('갑인','무인','병인','경오')),[scoped('병인','annual')]);
    const risk=effects.newSideEffects.find(x=>x.targetKey==='hour:stem:경'&&x.influence==='control_pressure');
    expect(risk?.state).toBe('side_effect_candidate');
    expect(risk?.certainty).toBe('conditional');
    expect(risk?.settlementIds).toHaveLength(0);
  });
});

type Other=Exclude<IntegratedYongshinMethod,'tongguan'>;
type ActualPath=TemporalActualEffects['methods'][number]['paths'][number];
// Deliberately inject narrow, independent method conclusions at the comparison
// boundary; these are not evidence of a real birth chart or expert judgment.
function comparisonProbe(other:Other,direction:'favorable'|'unfavorable',samePath=false,options:{conditional?:boolean;differentRoot?:boolean;differentPeriod?:boolean;disjoint?:boolean;missingDomain?:boolean;sideEffect?:boolean}={}){
  const s=clean(),annual=scoped('병인','annual');
  const scenario={...s,integratedYongshin:{...s.integratedYongshin,methods:base.integratedYongshin.methods,relationships:base.integratedYongshin.relationships}};
  const actual=assessTemporalActualEffects(scenario,[annual],emptySettlement);
  const root=actual.roots.find(r=>r.stem==='병'&&r.slot==='year')!;
  expect(root.state).toBe('strengthened');
  const projectedPath=s.tongguanUse.paths.find(p=>p.id==='day:visible_stem:병')!;
  const o=s.tongguanUse.oppositions.find(p=>p.state==='confirmed')!;
  const route:TongguanComparisonRoute={oppositionId:o.id,pathId:projectedPath.id,key:'day:stem:병',element:'화',projectedPath,endpointKeys:['year:stem:갑','month:stem:무'],endpointPathIds:[...o.sourcePathIds,...o.targetPathIds],
    rootIds:[root.id],settlementIds:[],supportLayerIds:[annual.layerId],state:'strengthened',certainty:'local_path_evidence',sign:'increase',evidence:['병인 세운의 동일 글자 독립 통근과 연결 경로']};
  const key=samePath?'day:stem:병':'year:branch:병',slot=samePath?'day':'year',component=samePath?'stem':'branch';
  const rootIds=options.differentRoot?['natal:month:병']:[root.id];
  const path:ActualPath={key,element:'화',role:'independent_role',direction,certainty:options.conditional?'conditional':'confirmed',baselineState:'effective',state:'strengthened',
    rootIds,settlementIds:[],conditions:[],risks:[],unresolved:false,parallelSupport:false,action:'independent method action'};
  const upstream=actual.methods.find(m=>m.method===other)!;
  const amended={...actual,methods:[{...upstream,paths:[path]}]};
  const claim=upstream.baselineClaimId;
  const domainBase={layerIds:options.differentPeriod?['monthly:outside']:[annual.layerId],sourceRefs:['source:independent'],factRefs:['fact:independent'],baselineClaimIds:[claim]};
  const change={key,state:'strengthened',rootIds,settlementIds:[],baselineActive:true,role:'independent_role',position:slot,component,stem:'병',element:'화',slot,channel:component};
  const bPath={...change,pathId:slot+':'+(samePath?'visible_stem':'hidden_stem')+':병',channel:samePath?'visible_stem':'hidden_stem',baselineState:'effective'};
  const domain={
    pattern:other==='geju'||other==='jonggyeok'?{...domainBase,geju:{baseline:{status:'established'},state:'strengthened',coreChanges:[],
      routes:other==='geju'?[{basis:'independent rescue',action:'rescue',state:'reinforced',completed:true,balancePending:false,helper:change,supporting:[],opposing:[]}]:[]},
      jonggyeok:{baseline:{status:'established'},targetRoles:['independent_role'],pathChanges:other==='jonggyeok'?[{...change,baselineState:'effective'}]:[],targetForceState:'strengthened',purityState:'no_new_counter_route_observed'}}:null,
    fuyi:other==='fuyi'?{...domainBase,pathChanges:[{...change,function:direction==='favorable'?'regulation':'cause',certainty:'confirmed',balanceEffect:direction==='favorable'?'toward_balance':'away_from_balance',kinds:['regulation'] }]}:null,
    tiaohou:other==='tiaohou'?{...domainBase,pathChanges:[{...change,kind:direction==='favorable'?'direct':'blocker',certainty:'confirmed',effect:direction==='favorable'?'toward_need':'away_from_need',need:'warmth',notes:['independent need evidence']}]}:null,
    bingyak:other==='bingyak'?{...domainBase,claim:{claimId:'synthetic-bingyak-temporal'},diseaseEffects:direction==='unfavorable'?[{diseaseId:'disease-probe',baselineState:'confirmed',state:'strengthened',sourcePathEffects:[bPath],blockerPathEffects:[],evidence:['independent disease source strengthened']}]:[],
      medicineEffects:direction==='favorable'?[{medicineId:'medicine-probe',baselineState:'effective',state:'strengthened',pathEffects:[bPath],temporalConstraintPathIds:[],evidence:['independent medicine reinforced']}]:[],newDiseaseCandidates:[]}:null,
  } as unknown as TongguanMethodInputs;
  return assessTongguanInteractions(scenario,[annual],amended,emptySettlement,[route],options.missingDomain?undefined:domain,!options.disjoint);
}
describe('다섯 방법론의 독립 기능 근거와 통관 경로 비교 (주입 표적)',()=>{
  it.each(['geju','fuyi','tiaohou','bingyak','jonggyeok'] as const)('%s: 동일 실제 근에 연결된 별도 유효 기능이 보완된다',other=>{
    const rel=comparisonProbe(other,'favorable').methodRelationships.find(r=>r.right===other)!;
    expect(rel.relation).toBe('complementary');
    expect(rel.matchedEffects[0]?.rootIds).toEqual(['natal:year:병']);
    expect(rel.matchedEffects[0]?.otherEvidence.some(r=>r.confirmed)).toBe(true);
    expect(rel.matchedEffects[0]?.domainFactRefs).toContain('fact:independent');
  });
  it.each(['fuyi','tiaohou','bingyak'] as const)('%s: 동일 기능 강화가 확정 불리 방향이면 국소 상반을 기록한다',other=>{
    const result=comparisonProbe(other,'unfavorable',true);
    const rel=result.methodRelationships.find(r=>r.right===other)!;
    expect(rel.relation).toBe('actual_opposition');
    expect(rel.actualOppositions[0]?.otherEvidence.some(r=>r.confirmed)).toBe(true);
  });
  it('동일 경로·동일 실제 작용·같은 유리 방향은 공통 방향이다',()=>{
    expect(comparisonProbe('fuyi','favorable',true).methodRelationships.find(r=>r.right==='fuyi')?.relation).toBe('common_direction');
  });
  it('같은 오행이지만 다른 근이면 실제 상반이 아니다',()=>{
    const r=comparisonProbe('fuyi','unfavorable',false,{differentRoot:true}).methodRelationships.find(r=>r.right==='fuyi')!;
    expect(r.relation).toBe('withheld');
  });
  it('다른 시간 구간의 독립 근거는 실제 상반으로 비교하지 않는다',()=>{
    const r=comparisonProbe('tiaohou','unfavorable',true,{differentPeriod:true}).methodRelationships.find(r=>r.right==='tiaohou')!;
    expect(r.relation).toBe('conditional_coexistence');
    expect(r.actualOppositions).toHaveLength(0);
  });
  it('비중첩 구간의 경로는 비교하지 않는다',()=>{
    const r=comparisonProbe('bingyak','unfavorable',true,{disjoint:true});
    expect(r.scopeValid).toBe(false);
    expect(r.methodRelationships.every(x=>x.relation==='withheld')).toBe(true);
  });
  it('조건부 방법론 또는 독립 판정 누락은 실제 상반을 확정하지 않는다',()=>{
    for(const options of [{conditional:true},{missingDomain:true}]){
      const r=comparisonProbe('bingyak','unfavorable',true,options).methodRelationships.find(r=>r.right==='bingyak')!;
      expect(r.actualOppositions).toHaveLength(0);
      expect(r.relation).toBe('conditional_coexistence');
    }
  });
});

describe('기존 달력 기반 표적 두 명식과 원국 불변',()=>{
  it.each([4,6])('1974-02-06 %i:30 합성 입력의 1986 병인 세운은 목화토 연결을 보강한다',hour=>{
    const snapshot=calculateCanonicalSajuSnapshot({calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour,minute:30},sexForTraditionalCalculation:'male'},PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
    const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
    const original=JSON.stringify(assessment);
    const s=assessment.scenarios[0]!;
    const reading=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:1986,targetMonth:2,referenceDateTime:'1986-02-15T03:00:00Z'});
    const result=reading.scenarios[0]!;
    expect(JSON.stringify(assessment)).toBe(original);
    expect(result.natalClaims).toContain(s.tongguanUse.claim);
    const t=result.annual.tongguanEffects;
    expect(t.oppositionEffects.some(o=>o.mediatorElement==='화'&&o.state==='strengthened')).toBe(true);
    expect(t.oppositionEffects.some(o=>o.newCandidates.some(c=>c.state==='formed_candidate'))).toBe(true);
    expect(t.claim.upstreamClaimRefs).toContain(s.tongguanUse.needClaim.claimId);
    expect(t.claim.upstreamClaimRefs).toContain(result.annual.bingyakEffects.claim.claimId);
    expect(result.temporalEvidence).toContain(t.index);
    expect(t.productReleaseAuthorized).toBe(false);
    if(hour===4){
      // 1986 병인 세운 and first 寅 month: exact 丙 membership in the
      // monthly branch can supplement the independently rooted annual 丙.
      const monthlyCross=result.timepoints.flatMap(x=>x.tongguanEffects?.rootLinks.links??[])
        .find(x=>x.stem==='병'&&x.stemLayerId===result.annual.layer.layerId&&x.crossSupported);
      expect(monthlyCross).toBeDefined();
      expect(monthlyCross?.roots.some(r=>r.rootScope==='cross_temporal'&&r.state==='available')).toBe(true);
      // The same independently rooted 丙 also supports the separately
      // evaluated seasonal climate need; this is not a new global winner.
      const climate=t.methodRelationships.find(r=>r.right==='tiaohou');
      expect(climate?.relation).toBe('complementary');
      expect(climate?.linkedTemporalEffects.some(r=>r.relation==='complementary'&&r.layerId===result.annual.layer.layerId)).toBe(true);
    }
    const html=renderExpertTemporalIntegratedYongshinHtml(reading);
    expect(html).toContain('시간 계층 사이의 실제 통근 효력');
    expect(html).toContain('신규 통관에 따른 부작용 후보');
    expect(html).toContain('방법론 실제 관계 상세');
    expect(html).toContain('상품 발급: HOLD');
  });
});

describe('신규 통관 부작용의 병약 근거 연결',()=>{
  it('동일 시간 천간·극제 대상의 신규 병 후보와 약 제한 후보를 연결하되 확정하지 않는다',()=>{
    const s=fixture(chart('갑인','무인','병인','경오')),annual=scoped('병인','annual');
    const actual=assessTemporalActualEffects(s,[annual],emptySettlement);
    const p=s.tongguanUse.paths.find(p=>p.id==='day:visible_stem:병')!;
    const o=s.tongguanUse.oppositions.find(o=>o.state==='confirmed')!;
    const route:TongguanComparisonRoute={oppositionId:o.id,pathId:'annual:병인:stem:병',key:'annual:병인:stem:병',element:'화',projectedPath:p,
      endpointKeys:['year:stem:갑','month:stem:무'],endpointPathIds:[...o.sourcePathIds,...o.targetPathIds],rootIds:[],settlementIds:[],
      supportLayerIds:[annual.layerId],state:'formed_candidate',certainty:'conditional',sign:'increase',evidence:['신규 화 매개 및 인접 금의 극제 후보']};
    const targetId='synthetic-gyeong-target',target={id:targetId,slot:'hour',channel:'visible_stem',stem:'경'};
    const scenario={...s,bingyakUse:{...s.bingyakUse,paths:[...s.bingyakUse.paths,target as unknown as (typeof s.bingyakUse.paths)[number]]}};
    const b={layerIds:[annual.layerId],sourceRefs:['source:bingyak'],factRefs:['fact:bingyak'],baselineClaimIds:[s.bingyakUse.claim.claimId],claim:{claimId:'synthetic-temporal-bingyak'},
      diseaseEffects:[],medicineEffects:[{medicineId:'medicine-risk',baselineState:'effective',state:'limited',pathEffects:[target],temporalConstraintPathIds:['annual:병인:visible_stem:병'],evidence:['약 경로 제어 후보']}],
      temporalPaths:[{id:'annual:병인:visible_stem:병',layerId:annual.layerId,stem:'병',element:'화',channel:'visible_stem'}],
      newDiseaseCandidates:[{id:'disease-risk',sourceLayerId:annual.layerId,sourceElement:'화',targetPathId:targetId}]};
    const result=assessTongguanInteractions(scenario,[annual],actual,emptySettlement,[route],{pattern:null,fuyi:null,tiaohou:null,bingyak:b as unknown as TongguanMethodInputs['bingyak']},true);
    const risk=result.newSideEffects.find(r=>r.targetKey==='hour:stem:경');
    expect(risk?.linkedBingyakDiseaseIds).toEqual(['disease-risk']);
    expect(risk?.linkedBingyakMedicineIds).toEqual(['medicine-risk']);
    expect(risk?.state).toBe('side_effect_candidate');
    expect(risk?.certainty).toBe('conditional');
    expect(result.temporalClaimRefs).toContain('synthetic-temporal-bingyak');
  });
});
describe('국소 부작용의 정확한 인과 경계 (상위 결산값 주입)',()=>{
  it('동일 기간·중간 오행의 직접 극제 결산과 다른 방법론의 확정 제한 근거가 함께 있을 때만 국소 제한을 관찰한다',()=>{
    const s=fixture(chart('갑인','무인','병인','경사')),annual=scoped('병인','annual');
    const scenario={...s,integratedYongshin:{...s.integratedYongshin,methods:base.integratedYongshin.methods}};
    const actual=assessTemporalActualEffects(scenario,[annual],emptySettlement);
    const target=s.tongguanUse.paths.find(p=>p.id==='hour:visible_stem:경')!;
    expect(target.state).toBe('effective');
    const mediator=s.tongguanUse.paths.find(p=>p.id==='day:visible_stem:병')!;
    const o=s.tongguanUse.oppositions.find(o=>o.state==='confirmed')!;
    const route:TongguanComparisonRoute={oppositionId:o.id,pathId:mediator.id,key:'day:stem:병',element:'화',projectedPath:mediator,
      endpointKeys:['year:stem:갑','month:stem:무'],endpointPathIds:[...o.sourcePathIds,...o.targetPathIds],rootIds:[],settlementIds:[],
      supportLayerIds:[annual.layerId],state:'strengthened',certainty:'local_path_evidence',sign:'increase',evidence:['상위 통관 국소 강화 판정 주입']};
    const key='hour:stem:경',rootIds=['natal:hour:경'],settlementIds=['exact-control'];
    const path:ActualPath={key,element:'금',role:'regulation',direction:'favorable',certainty:'confirmed',baselineState:'effective',state:'limited',
      rootIds,settlementIds,conditions:[],risks:[],unresolved:false,parallelSupport:false,action:'확정 억부 조절 경로 제한'};
    const method=actual.methods.find(m=>m.method==='fuyi')!;
    const amended={...actual,methods:[{...method,paths:[path]}]};
    const domain={layerIds:[annual.layerId],sourceRefs:['source:fuyi'],factRefs:['fact:fuyi'],baselineClaimIds:[method.baselineClaimId],
      pathChanges:[{key,state:'limited',rootIds,settlementIds,function:'regulation',certainty:'confirmed',balanceEffect:'away_from_balance',role:'regulation',kinds:['regulation']}],newActions:[]};
    const inputs={pattern:null,fuyi:domain as unknown as TongguanMethodInputs['fuyi'],tiaohou:null,bingyak:null};
    for(const sourceElement of ['화','목'] as const){
      const settlement:ExpertTemporalStemSettlementOverlayResultV1={status:'resolved',observations:[{
        overlayId:'injected-overlay',baseSettlementId:'exact-control',sourcePeriodKeys:[annual.periodKey],
        temporalInfluences:[{influenceId:'injected-influence',sourceLayer:'annual',sourcePeriodKey:annual.periodKey,sourceStem:'병',sourceElement,targetRole:'controller',targetStem:'경',targetElement:'금',kind:'control'}],
        controller:{pillar:'hour',stem:'경',before:'preserved',after:'impaired',changed:true},controlled:{pillar:'year',stem:'갑',before:'preserved',after:'preserved',changed:false},
        pairControlEffectiveBefore:true,pairControlEffectiveAfter:false,stateChanged:true}]};
      const r=assessTongguanInteractions(scenario,[annual],amended,settlement,[route],inputs,true).newSideEffects.find(r=>r.targetKey===key);
      expect(r?.state).toBe(sourceElement==='화'?'local_constraint_observed':'side_effect_candidate');
      expect(r?.certainty).toBe('conditional');
      expect(r?.affectedMethods.some(m=>m.observedLocalChange)).toBe(sourceElement==='화');
    }
  });
});