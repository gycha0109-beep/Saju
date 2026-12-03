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
function exactSettlement(stem:HeavenlyStem,slot:PillarSlot,before:'preserved'|'impaired'|'constrained',after:'preserved'|'impaired'|'constrained'):ExpertTemporalStemSettlementOverlayResultV1 {
  return {status:'resolved',observations:[{overlayId:'synthetic-settlement',baseSettlementId:'synthetic-exact-function',sourcePeriodKeys:['annual:synthetic'],temporalInfluences:[],
    controller:{pillar:slot,stem,before,after,changed:true},
    controlled:{pillar:'year',stem:'갑',before:'preserved',after:'preserved',changed:false},
    pairControlEffectiveBefore:true,pairControlEffectiveAfter:false,stateChanged:true}]};
}

describe('Temporal Tongguan targeted structural probes (not actual birth charts)',()=>{
  it('maintains established routes without confirmed function change',()=>{
    const s=fixture();
    const {o}=run(s,[layer('무인')]);
    expect(o.candidates.some(c=>c.baselineState==='established')).toBe(true);
    expect(o.state).toBe('maintained');
  });
  it('strengthens rooted mediator and records a new connection without declaring relief',()=>{
    const {o,actual}=run(fixture(),[layer('병인','dayun')]);
    expect(actual.newRootRoutes.some(r=>r.stem==='병')).toBe(true);
    expect(o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).toBe('strengthened');
    expect(o.newCandidates.some(c=>c.state==='formed_candidate'&&c.sourceConnection&&c.targetConnection)).toBe(true);
    expect(o.state).toBe('strengthened');
  });
  it('forms a conditional new route where the natal mediator was hidden only',()=>{
    const s=fixture(chart('갑인','무인','갑인','무인'));
    expect(s.tongguanUse.candidates.every(c=>c.state!=='established')).toBe(true);
    const {o}=run(s,[layer('병인','monthly')]);
    expect(o.newCandidates.some(c=>c.state==='formed_candidate'&&c.certainty==='conditional')).toBe(true);
    expect(s.tongguanUse.candidates.every(c=>c.state!=='established')).toBe(true);
  });
  it('does not treat hidden mediator or unrooted exposed mediator as a formed route',()=>{
    const s=fixture(chart('갑인','무인','갑인','무인'));
    for(const p of ['무인','병자']){
      const {o}=run(s,[layer(p)]);
      expect(o.newCandidates.length).toBeGreaterThan(0);
      expect(o.newCandidates.every(c=>c.state==='conditional_candidate')).toBe(true);
    }
  });
  it('retains clash as uncertainty, not automatic damage or collapse',()=>{
    const {o,actual}=run(fixture(),[layer('경신')]);
    expect(actual.contacts.some(c=>c.kind==='branch_clash')).toBe(true);
    expect(o.candidates.some(c=>c.pathEffect?.state==='withheld')).toBe(true);
    expect(o.state).not.toBe('collapse_candidate');
  });
  it('weakens an exposed path when every exact root is weakened (injected upstream root verdict)',()=>{
    const {o}=run(fixture(),[layer('무인')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='병'?{...r,state:'weakened'}:r)}));
    expect(o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).toBe('weakened');
    expect(o.state).toBe('weakened');
  });
  it('records partial root limitation with surviving independent root (injected verdict)',()=>{
    const {o}=run(fixture(),[layer('무인')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='병'&&r.slot==='year'?{...r,state:'weakened'}:r)}));
    const c=o.candidates.find(c=>c.pathId==='day:visible_stem:병')!;
    expect(c.state).toBe('limited');
    expect(c.pathEffect?.parallelSupport).toBe(true);
  });
  it('damages only the exact affected exposed path and preserves another route (injected settlement)',()=>{
    const {o}=run(fixture(),[layer('무인')],exactSettlement('병','day','preserved','impaired'));
    expect(o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).toBe('damaged');
    expect(o.candidates.find(c=>c.pathId==='hour:visible_stem:정')?.state).toBe('maintained');
    expect(o.compensation).toBe('parallel_route_preserved');
  });
  it('records collapse only as candidate when all originally established routes suffer exact damage',()=>{
    const s=fixture(chart('갑인','무인','병인','갑인'));
    const {o}=run(s,[layer('무인')],exactSettlement('병','day','preserved','impaired'));
    expect(o.state).toBe('collapse_candidate');
    expect(o.candidates.filter(c=>c.baselineState==='established').every(c=>c.state==='damaged')).toBe(true);
  });
  it('records exact restored function as recovery candidate, not permanent natal repair',()=>{
    const {o,effects}=run(fixture(),[layer('무인')],exactSettlement('병','day','impaired','preserved'));
    expect(o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).toBe('recovery_candidate');
    expect(effects.natalClaimMutationAuthorized).toBe(false);
  });
  it('separates source relief from mediator integrity; weakened target is not automatically relief',()=>{
    const source=run(fixture(),[layer('무인')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='갑'?{...r,state:'weakened'}:r)}));
    expect(source.o.needChange).toBe('relief_candidate');
    expect(source.o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).toBe('maintained');
    const target=run(fixture(),[layer('무인')],emptySettlement,a=>({...a,roots:a.roots.map(r=>r.stem==='무'?{...r,state:'weakened'}:r)}));
    expect(target.o.needChange).toBe('pressure_change_candidate');
  });
  it('recomputes overlap and expiry without inheriting dayun strength into conflicting monthly contact',()=>{
    const s=fixture(),dayun=layer('병인','dayun'),annual=layer('무인','annual'),month=layer('경신','monthly');
    const a=run(s,[dayun,annual]);
    const joint=run(s,[dayun,annual,month]);
    const expired=run(s,[dayun,annual]);
    expect(a.o.candidates.some(c=>c.state==='strengthened')).toBe(true);
    expect(joint.o.candidates.find(c=>c.pathId==='day:visible_stem:병')?.state).not.toBe('strengthened');
    expect(joint.effects.layerIds).toEqual([dayun.layerId,annual.layerId,month.layerId]);
    expect(expired.effects.claim.claimId).toBe(a.effects.claim.claimId);
    expect(joint.effects.claim.claimId).not.toBe(a.effects.claim.claimId);
  });
  it('records cross-layer exact hidden membership without promoting unverified support',()=>{
    const {effects}=run(fixture(),[layer('병자','annual'),layer('무인','monthly')]);
    const p=effects.temporalPaths.find(p=>p.id==='annual:병자:stem:병')!;
    expect(p.rootLayerIds).toContain('monthly:무인');
    expect(p.state).not.toBe('rooted_season_supported');
  });
});
