import type {
  EarthlyBranch,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  SolarTermContext,
  StemInteractionSettlementFact,
  StructuralRelationCandidate,
} from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import type { inspectGeneralNatalYongxiSources } from '../research/general-natal-yongxi-source-reading.js';
import { seasonalElementPhase, type SeasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import type { assessNatalClashRootEffects } from './natal-clash-root-effect.js';
import { deterministicContentHash } from './rule-registry.js';
import {
  INTERPRETATION_METHODOLOGY_SOURCES,
} from '../research/interpretation-methodology-catalog.js';
import {
  TIAOHOU_MONTHLY_RULE_INDEX,
  TIAOHOU_MONTHLY_RULE_SOURCE,
  type TiaohouMonthRule,
  type TiaohouNeed,
} from '../research/general-natal-tiaohou-monthly-rules.js';
import type { judgeExpertNatalFuyiUse } from './expert-natal-fuyi-use.js';
import type { judgeExpertNatalGejuUse } from './expert-natal-geju-use.js';

const SLOTS = ['year','month','day','hour'] as const satisfies readonly PillarSlot[];
const STEM_ELEMENT: Readonly<Record<HeavenlyStem,'목'|'화'|'토'|'금'|'수'>> = Object.freeze({
  갑:'목',을:'목',병:'화',정:'화',무:'토',기:'토',경:'금',신:'금',임:'수',계:'수',
});
const GENERATES: Readonly<Record<'목'|'화'|'토'|'금'|'수','목'|'화'|'토'|'금'|'수'>> = Object.freeze({
  목:'화',화:'토',토:'금',금:'수',수:'목',
});
const CONTROLS: Readonly<Record<'목'|'화'|'토'|'금'|'수','목'|'화'|'토'|'금'|'수'>> = Object.freeze({
  목:'토',화:'금',토:'수',금:'목',수:'화',
});
type Element = keyof typeof GENERATES;
type Pillars = { [K in PillarSlot]?: PillarFact | undefined };
type LegacyWinterJia = ReturnType<typeof inspectGeneralNatalYongxiSources>['climate'];
type ClashEffects = ReturnType<typeof assessNatalClashRootEffects>;
type GejuUse = ReturnType<typeof judgeExpertNatalGejuUse>;
type FuyiUse = ReturnType<typeof judgeExpertNatalFuyiUse>;
type PathState = 'effective'|'conditional'|'damaged'|'hidden_only'|'absent';
type ClimateStatus = 'low_or_not_required'|'requirement_confirmed'|'satisfied'|'partially_satisfied'|'insufficient'|'damaged'|'rescued'|'withheld';
type NeedState = 'effective'|'rescued'|'conditional'|'blocked'|'missing'|'withheld';
export interface BranchBreakObservation {
  relationId:string;
  participants:readonly {pillar:PillarSlot;branch:EarthlyBranch}[];
}
export interface RootObservation {
  position:PillarSlot;
  state:'effective'|'conditional'|'damaged';
  relationIds:readonly string[];
  notes:readonly string[];
}
export interface TiaohouRoute {
  stem:HeavenlyStem;
  element:Element;
  seasonalPhase?:SeasonalElementPhase|undefined;
  need:TiaohouNeed;
  role:'direct_climate'|'supporting'|'day_master_contribution';
  sourcePriority:number;
  sourcePriorityLabel:string;
  visiblePositions:readonly PillarSlot[];
  rootPositions:readonly PillarSlot[];
  roots:readonly RootObservation[];
  paths:readonly {
    position:PillarSlot;
    component:'stem'|'branch';
    state:PathState;
    relationIds:readonly string[];
    notes:readonly string[];
  }[];
  status:PathState;
  notes:readonly string[];
}
export interface TiaohouNeedResult {
  need:TiaohouNeed;
  description:string;
  candidates:readonly HeavenlyStem[];
  supportingCandidates:readonly HeavenlyStem[];
  routes:readonly TiaohouRoute[];
  blockers:readonly TiaohouRoute[];
  supporting:readonly TiaohouRoute[];
  dayMasterContribution?:TiaohouRoute|undefined;
  state:NeedState;
  notes:readonly string[];
}
const MONTH_CLIMATE:Readonly<Record<EarthlyBranch,{
  season:string;temperature:'cold'|'cool'|'mild'|'warm'|'hot';moisture:'damp'|'balanced'|'dry';transition:boolean;description:string;
}>> = Object.freeze({
  인:{season:'초봄',temperature:'cold',moisture:'balanced',transition:true,description:'겨울의 잔한이 남아 봄기운으로 전환'},
  묘:{season:'중춘',temperature:'mild',moisture:'damp',transition:false,description:'양기가 상승하고 목기가 자라는 시기'},
  진:{season:'늦봄',temperature:'mild',moisture:'damp',transition:true,description:'봄의 습토와 계절 전환을 함께 고려'},
  사:{season:'초여름',temperature:'warm',moisture:'dry',transition:true,description:'화기가 당령하고 건조가 시작되는 시기'},
  오:{season:'한여름',temperature:'hot',moisture:'dry',transition:false,description:'열기가 가장 강한 시기'},
  미:{season:'늦여름',temperature:'hot',moisture:'damp',transition:true,description:'열기와 습토, 삼복 생한의 전환을 함께 고려'},
  신:{season:'초가을',temperature:'warm',moisture:'dry',transition:true,description:'여열이 남고 금기가 시작되는 시기'},
  유:{season:'중가을',temperature:'cool',moisture:'dry',transition:false,description:'금기가 강하고 조기가 두드러지는 시기'},
  술:{season:'늦가을',temperature:'cool',moisture:'dry',transition:true,description:'건조한 토와 한기 전환을 함께 고려'},
  해:{season:'초겨울',temperature:'cold',moisture:'damp',transition:true,description:'수기가 왕하고 한습이 시작되는 시기'},
  자:{season:'한겨울',temperature:'cold',moisture:'damp',transition:false,description:'한수의 기세가 강한 시기'},
  축:{season:'늦겨울',temperature:'cold',moisture:'damp',transition:true,description:'한습과 동토, 입춘 전환을 함께 고려'},
});

export function describeTiaohouMonthClimate(branch: EarthlyBranch) {
  return MONTH_CLIMATE[branch];
}

const DIRECT_STEMS:Readonly<Record<TiaohouNeed,readonly HeavenlyStem[]>> = {
  warmth:['병','정'],
  cooling:['임','계'],
  moisture:['임','계'],
  drying:['병','정','무','기'],
  water_regulation:['무','기'],
};
const SUPPORT_STEMS:Readonly<Record<TiaohouNeed,readonly HeavenlyStem[]>> = {
  warmth:['갑','을'],
  cooling:['경','신'],
  moisture:['경','신'],
  drying:['갑','을'],
  water_regulation:['갑','을'],
};
const OPPOSING_STEMS:Readonly<Record<TiaohouNeed,readonly HeavenlyStem[]>> = {
  warmth:['임','계'],
  cooling:['병','정'],
  moisture:['병','정'],
  drying:['임','계'],
  water_regulation:['갑','을'],
};
const NEED_DESCRIPTION:Readonly<Record<TiaohouNeed,string>> = {
  warmth:'월령과 일간별 조건에서 한기를 덜고 온기를 확보하는 요구',
  cooling:'열기가 과도한 구조에서 열을 식히는 요구',
  moisture:'건조한 구조에 수분을 보태고 수원을 유지하는 요구',
  drying:'습기가 과도한 구조를 덥히거나 말리는 요구',
  water_regulation:'범람·습윤한 수기를 제어하되 필요한 수분까지 막지 않는 요구',
};
const SOURCE_IDS = [
  TIAOHOU_MONTHLY_RULE_SOURCE.id,
  INTERPRETATION_METHODOLOGY_SOURCES.qiongtongBaojian.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
  'R034_TIAOHOU_PRIORITY',
  'R039_YONGXI_CASE_CORPUS',
  'R137_TIAOHOU_STRUCTURE_CONFLICT',
  'R040_NONCOLLAPSING_YONGXI_EVIDENCE',
];
const FACT_REFS = [
  'pillars.year','pillars.month','pillars.day','pillars.hour',
  'pillars.month.branch','pillars.day.stem','solarTermContext.previous','solarTermContext.next',
  'derivedFacts.hiddenStems','derivedFacts.structuralRelations','derivedFacts.stemInteractionSettlements',
];

function distinct<T>(items:readonly T[]):T[]{return [...new Set(items)];}
function adjacent(a:PillarSlot,b:PillarSlot):boolean{return Math.abs(SLOTS.indexOf(a)-SLOTS.indexOf(b))<=1;}
function needsStem(stem:HeavenlyStem,need:TiaohouNeed):boolean{return DIRECT_STEMS[need].includes(stem);}
function supportsStem(stem:HeavenlyStem,need:TiaohouNeed):boolean{return SUPPORT_STEMS[need].includes(stem);}
function resolveMonthRule(rule:TiaohouMonthRule,term:SolarTermContext['previous'],legacy:LegacyWinterJia){
  if(rule.reuseWinterJia){
    if(!legacy) return {sourceOrder:[] as readonly HeavenlyStem[],supporting:[] as readonly HeavenlyStem[],phase:'legacy_missing' as const,notes:['기존 겨울 갑목 연구 규칙을 재사용할 수 없습니다.']};
    return {sourceOrder:legacy.primary,supporting:legacy.supporting,phase:'legacy_reused' as const,notes:['기존 WINTER_JIA 규칙을 재사용했습니다. 별도 월별 후보표를 중복 작성하지 않았습니다.']};
  }
  if(rule.split){
    if(!term) return {sourceOrder:[] as readonly HeavenlyStem[],supporting:[] as readonly HeavenlyStem[],phase:'term_unresolved' as const,notes:['절기 경계가 확인되지 않아 상·하반기 분기 판정을 유보합니다.']};
    if(term.name===rule.split.startTerm) return {sourceOrder:rule.split.beforeOrder??rule.sourceOrder,supporting:rule.split.beforeSupporting??rule.supporting,phase:'before_split' as const,notes:[rule.split.note,'현재 절입 이후 중기 전 구간으로 해석했습니다.']};
    if(term.name===rule.split.markerTerm) return {sourceOrder:rule.split.afterOrder??rule.sourceOrder,supporting:rule.split.afterSupporting??rule.supporting,phase:'after_split' as const,notes:[rule.split.note,'현재 중기 절입 이후 구간으로 해석했습니다.']};
    return {sourceOrder:[] as readonly HeavenlyStem[],supporting:[] as readonly HeavenlyStem[],phase:'term_mismatch' as const,notes:[`이 월령 분기에서 예상한 절기 ${rule.split.startTerm}/${rule.split.markerTerm}와 현재 절기 ${term.name}가 일치하지 않습니다.`]};
  }
  return {sourceOrder:rule.sourceOrder,supporting:rule.supporting,phase:'unsplit' as const,notes:[] as string[]};
}
function stemCombinationState(slot:PillarSlot,stem:HeavenlyStem,relations:readonly StructuralRelationCandidate[],settlements:readonly StemInteractionSettlementFact[]){
  const matches=relations.filter(r=>r.kind==='stem_five_combination'&&r.participants.some(p=>p.pillar===slot&&p.component==='stem'&&p.value===stem));
  if(!matches.length) return {state:'effective' as const,relationIds:[] as string[],notes:[] as string[]};
  const states=matches.map(relation=>{
    const settlement=settlements.find(s=>s.relationId===relation.relationId);
    if(!settlement) return {state:'conditional' as const,id:relation.relationId,note:'천간 오합 후보가 있으나 이 위치의 기능 결산이 없습니다.'};
    const part=[settlement.participants.controller,settlement.participants.controlled].find(p=>p.pillar===slot&&p.stem===stem);
    const state=part?.functionState;
    return {state:state===undefined?'conditional' as const:state==='impaired'?'damaged' as const:state==='constrained'?'conditional' as const:'effective' as const,id:relation.relationId,note:`오합 후 기능 상태: ${state??'미확인'}`};
  });
  return {state:states.some(s=>s.state==='damaged')?'damaged' as const:states.some(s=>s.state==='conditional')?'conditional' as const:'effective' as const,
    relationIds:states.map(s=>s.id),notes:states.map(s=>s.note)};
}
function rootObservation(position:PillarSlot,stem:HeavenlyStem,relations:readonly StructuralRelationCandidate[],clashes:ClashEffects|undefined,breaks:readonly BranchBreakObservation[]):RootObservation{
  const ids:string[]=[];const notes:string[]=[];
  const clash=relations.filter(r=>r.kind==='branch_clash'&&r.participants.some(p=>p.pillar===position&&p.component==='branch'));
  for(const relation of clash) ids.push(relation.relationId);
  if(clash.length){
    const effect=clashes?.effects.find(e=>e.root===position&&e.rootStems.includes(stem));
    if(effect?.verdict.status==='preserved') notes.push('충의 영향 검토에서 해당 뿌리 보존 근거가 확인됨');
    else if(effect?.verdict.status==='damaged') return {position,state:'damaged',relationIds:ids,notes:['충의 국소 결산에서 해당 뿌리 손상 판정',...notes]};
    else notes.push('충은 확인되나 해당 뿌리의 보존·손상 결산이 미확정');
    if(!effect||effect.verdict.status==='withheld') return {position,state:'conditional',relationIds:ids,notes};
  }
  const combinations=relations.filter(r=>(r.kind==='branch_six_combination'||r.kind==='branch_three_combination')&&r.participants.some(p=>p.pillar===position&&p.component==='branch'));
  if(combinations.length){
    ids.push(...combinations.map(r=>r.relationId));
    notes.push('합국·회합 구조는 관찰했으나 화국·변화 효력은 확정하지 않음');
  }
  const scopedBreaks=breaks.filter(b=>b.participants.some(p=>p.pillar===position));
  if(scopedBreaks.length){
    ids.push(...scopedBreaks.map(b=>b.relationId));
    notes.push('삼명통회 파살 직접 목록의 출처 한정 관계만 기록하며 뿌리 손상으로 단정하지 않음');
  }
  return {position,state:combinations.length?'conditional':'effective',relationIds:distinct(ids),notes};
}
function evaluateStem(stem:HeavenlyStem,pillars:Pillars,relations:readonly StructuralRelationCandidate[],settlements:readonly StemInteractionSettlementFact[],clashes:ClashEffects|undefined,breaks:readonly BranchBreakObservation[]){
  const visiblePositions=SLOTS.filter(slot=>pillars[slot]?.stem.value===stem);
  const rootPositions=SLOTS.filter(slot=>pillars[slot]&&getHiddenStemMembership(pillars[slot]!.branch.value).includes(stem));
  const roots=rootPositions.map(position=>rootObservation(position,stem,relations,clashes,breaks));
  const paths:TiaohouRoute['paths'][number][]=[];
  for(const slot of visiblePositions){
    const stemState=stemCombinationState(slot,stem,relations,settlements);
    const viableRoots=roots.filter(r=>r.state==='effective');
    const damagedRoots=roots.filter(r=>r.state==='damaged');
    const state:PathState=stemState.state==='damaged'||(roots.length>0&&damagedRoots.length===roots.length&&!viableRoots.length)
      ?'damaged'
      :stemState.state==='effective'&&viableRoots.length>0?'effective':'conditional';
    paths.push({position:slot,component:'stem',state,relationIds:distinct([...stemState.relationIds,...roots.flatMap(r=>r.relationIds)]),
      notes:[...stemState.notes,...(roots.length?roots.flatMap(r=>r.notes):['천간은 드러났으나 네 지지에서 동일 글자의 통근을 확인하지 못함'])]});
  }
  if(!visiblePositions.length){
    for(const root of roots) paths.push({position:root.position,component:'branch',state:root.state==='damaged'?'damaged':'hidden_only',relationIds:root.relationIds,notes:[...root.notes,'지장간에만 존재하며 투출 경로는 확인되지 않음']});
  }
  const status:PathState=!visiblePositions.length
    ?rootPositions.length?'hidden_only':'absent'
    :paths.some(p=>p.state==='effective')?'effective'
      :paths.some(p=>p.state==='damaged')?'damaged':'conditional';
  return {stem,element:STEM_ELEMENT[stem],visiblePositions,rootPositions,roots,paths,status,
    notes:distinct(paths.flatMap(p=>p.notes))};
}
function candidateRoute(stem:HeavenlyStem,need:TiaohouNeed,role:'direct_climate'|'supporting'|'day_master_contribution',priority:number,pillars:Pillars,
  relations:readonly StructuralRelationCandidate[],settlements:readonly StemInteractionSettlementFact[],clashes:ClashEffects|undefined,breaks:readonly BranchBreakObservation[]):TiaohouRoute{
  const evaluated=evaluateStem(stem,pillars,relations,settlements,clashes,breaks);
  return {...evaluated,seasonalPhase:pillars.month?seasonalElementPhase(pillars.month.branch.element,evaluated.element):undefined,need,role,sourcePriority:priority,sourcePriorityLabel:priority===0?'원문 우선 후보':priority===1?'원문 차순 후보':priority===99?'보조 후보':`원문 순서 ${priority+1}번째`};
}
function linked(left:TiaohouRoute,right:TiaohouRoute){
  const leftSlots=[...left.visiblePositions,...left.rootPositions],rightSlots=[...right.visiblePositions,...right.rootPositions];
  return leftSlots.some(a=>rightSlots.some(b=>adjacent(a,b)))||
    left.roots.some(a=>right.roots.some(b=>a.position===b.position));
}
function monthPhase(rule:TiaohouMonthRule,term:SolarTermContext['previous']){
  if(!rule.split) return '월령 내 단일 규칙';
  return term?.name===rule.split.markerTerm?'중기 절입 이후':term?.name===rule.split.startTerm?'중기 절입 이전':'절기 분기 미확정';
}
function climateSignals(pillars:Pillars,relations:readonly StructuralRelationCandidate[],settlements:readonly StemInteractionSettlementFact[],clashes:ClashEffects|undefined,breaks:readonly BranchBreakObservation[],month:EarthlyBranch){
  const routes=(['병','정','임','계','무','기','갑','을','경','신'] as const).map(stem=>evaluateStem(stem,pillars,relations,settlements,clashes,breaks));
  const warm=routes.filter(r=>(r.stem==='병'||r.stem==='정')&&r.status==='effective');
  const water=routes.filter(r=>(r.stem==='임'||r.stem==='계')&&r.status==='effective');
  const earth=routes.filter(r=>(r.stem==='무'||r.stem==='기')&&r.status==='effective');
  const wood=routes.filter(r=>(r.stem==='갑'||r.stem==='을')&&r.status==='effective');
  const metal=routes.filter(r=>(r.stem==='경'||r.stem==='신')&&r.status==='effective');
  const uncertain=routes.filter(r=>r.status==='conditional'||r.status==='hidden_only'||r.status==='damaged');
  const profile=MONTH_CLIMATE[month];
  const temperatureSignals=[
    ...(warm.length?['작동하는 화기·온난 경로']:[]),
    ...(water.length?['작동하는 수기·냉각 경로']:[]),
    ...(warm.length&&wood.length?['목생화 보조 경로']:[]),
  ];
  const moistureSignals=[
    ...(water.length?['작동하는 수분 경로']:[]),
    ...(warm.length?['작동하는 화기·건조 경로']:[]),
    ...(earth.length?['작동하는 토의 수기 제방·조절 경로']:[]),
    ...(water.length&&metal.length?['금생수 수원 보조 경로']:[]),
  ];
  const temperatureObservation=warm.length&&water.length?'온난·냉각 경로가 함께 존재하여 상호 작용을 추가 검토':warm.length?'온난 경로 확인':water.length?'냉각 경로 확인':'실제 온도 조절 경로 미확인';
  const moistureObservation=water.length&&warm.length?'수분·건조 경로가 함께 존재하여 상호 작용을 추가 검토'
    :water.length?'수분 경로 확인':warm.length?'건조 경로 확인':earth.length?'토의 수기 제방·조절 경로 확인':'실제 습도 조절 경로 미확인';
  const excessSignals:string[]=[];
  if(profile.temperature==='hot'&&warm.length) excessSignals.push('계절 열기가 강한데 화기 경로도 작동합니다. 온난 후보의 과잉 여부를 검토해야 합니다.');
  if(profile.temperature==='cold'&&water.length) excessSignals.push('계절 한기가 강한데 수기 경로도 작동합니다. 한습 중첩 여부를 검토해야 합니다.');
  if(profile.moisture==='damp'&&water.length) excessSignals.push('계절 습기가 강한데 수분 경로도 작동합니다. 습윤 중첩 여부를 검토해야 합니다.');
  if(profile.moisture==='dry'&&warm.length) excessSignals.push('계절 건조가 강한데 화기 경로도 작동합니다. 조열 중첩 여부를 검토해야 합니다.');
  return {baseline:profile,temperatureSignals,moistureSignals,temperatureObservation,moistureObservation,excessSignals,
    activeWarmth:warm,activeWater:water,activeEarth:earth,activeWood:wood,activeMetal:metal,uncertain};
}
function needResult(need:TiaohouNeed,sourceOrder:readonly HeavenlyStem[],sourceSupporting:readonly HeavenlyStem[],pillars:Pillars,
  relations:readonly StructuralRelationCandidate[],settlements:readonly StemInteractionSettlementFact[],clashes:ClashEffects|undefined,breaks:readonly BranchBreakObservation[]):TiaohouNeedResult{
  const dayMasterStem=pillars.day?.stem.value;
  const direct=distinct([...sourceOrder.filter(stem=>needsStem(stem,need)),...sourceSupporting.filter(stem=>needsStem(stem,need))]).filter(stem=>stem!==dayMasterStem);
  const supporting=distinct([...sourceOrder.filter(stem=>supportsStem(stem,need)),...sourceSupporting.filter(stem=>supportsStem(stem,need))]).filter(stem=>stem!==dayMasterStem);
  const routes=direct.map(stem=>candidateRoute(stem,need,'direct_climate',sourceOrder.includes(stem)?sourceOrder.indexOf(stem):99,pillars,relations,settlements,clashes,breaks));
  const dayMasterContribution=dayMasterStem&&needsStem(dayMasterStem,need)
    ?candidateRoute(dayMasterStem,need,'day_master_contribution',-1,pillars,relations,settlements,clashes,breaks)
    :undefined;
  const supportingRoutes=supporting.map(stem=>candidateRoute(stem,need,'supporting',99,pillars,relations,settlements,clashes,breaks));
  const opposing=distinct(OPPOSING_STEMS[need]);
  const blockers=opposing.map(stem=>candidateRoute(stem,need,'direct_climate',99,pillars,relations,settlements,clashes,breaks))
    .filter(r=>r.status!=='absent'&&routes.some(candidate=>linked(candidate,r)));
  const effective=routes.some(r=>r.status==='effective');
  const conditional=routes.some(r=>r.status==='conditional'||r.status==='hidden_only')||dayMasterContribution?.status==='conditional'||dayMasterContribution?.status==='hidden_only';
  const damaged=routes.some(r=>r.status==='damaged');
  const activeBlocker=blockers.some(r=>r.status==='effective');
  const rescue=supportingRoutes.filter(r=>r.status==='effective'&&routes.some(candidate=>candidate.status!=='effective')&&
    blockers.some(b=>CONTROLS[r.element]===b.element||r.element===routes[0]?.element||GENERATES[r.element]===routes[0]?.element));
  const dayMasterActive=dayMasterContribution?.status==='effective';
  const state:NeedState=effective&&!activeBlocker?'effective'
    :rescue.length?'rescued'
    :activeBlocker?'blocked'
    :damaged?'blocked'
    :conditional||dayMasterActive?'conditional'
    :direct.length===0||routes.every(r=>r.status==='absent')?'missing'
    :'withheld';
  const notes=[
    ...(direct.length?[]:['원문 우선순위에서 이 기후 요구에 직접 대응하는 천간 후보를 확인하지 못했습니다.']),
    ...(routes.some(r=>r.status==='effective')?[]:['투출과 통근이 모두 확인된 직접 조후 경로가 있습니다.']),
    ...(routes.some(r=>r.status==='hidden_only')?['조후 후보가 지장간에만 있어 투출과 동일한 효력으로 보지 않습니다.']:[]),
    ...(routes.some(r=>r.status==='conditional')?['후보는 있으나 통근·합충 또는 위치의 실제 작용이 미확정입니다.']:[]),
    ...(blockers.some(r=>r.status==='effective')?['인접한 실제 작용 경로에서 조후 후보를 제어하는 반대 기운을 확인했습니다.']:[]),
    ...(rescue.length?['보조 경로가 방해 작용을 완화할 가능성을 확인했으나 전체 구응은 조건부입니다.']:[]),
    ...(dayMasterContribution?['일간 자체의 기후 작용은 별도 기록하며, 조후용신 후보로 중복 배정하지 않습니다.']:[]),
  ];
  return {need,description:NEED_DESCRIPTION[need],candidates:direct,supportingCandidates:supporting,routes,blockers,supporting:supportingRoutes,dayMasterContribution,state,notes};
}

interface TiaohouUseResult {
  status:ClimateStatus;
  monthBranch?:EarthlyBranch|undefined;
  dayStem?:HeavenlyStem|undefined;
  monthClimate?:ReturnType<typeof climateSignals>['baseline']|undefined;
  rule?:TiaohouMonthRule|undefined;
  termPhase?:string;
  requirement?:{
    needs:readonly TiaohouNeed[];
    sourceOrder:readonly HeavenlyStem[];
    supporting:readonly HeavenlyStem[];
    structuralCandidates:readonly HeavenlyStem[];
    sourceCoverage:TiaohouMonthRule['coverage'];
    sourceSection:string;
    sourceLines:readonly [number,number];
    sourceSummary:string;
    exceptions:readonly string[];
    termPhase:string;
    split:TiaohouMonthRule['split'];
  }|undefined;
  needs:readonly TiaohouNeedResult[];
  routes:readonly TiaohouRoute[];
  supporting:readonly TiaohouRoute[];
  dayMasterContributions:readonly TiaohouRoute[];
  blockers:readonly TiaohouRoute[];
  favorable:readonly TiaohouRoute[];
  conditionalFavorable:readonly TiaohouRoute[];
  unfavorable:readonly TiaohouRoute[];
  conditionalUnfavorable:readonly TiaohouRoute[];
  climateSignals?:ReturnType<typeof climateSignals>|undefined;
  specialRelations?:readonly StructuralRelationCandidate[];
  relationCoverage?:{
    stemCombination:'settlement_checked_or_withheld';
    branchClash:'clash_root_effect_checked_or_withheld';
    branchCombination:'observed_no_automatic_transformation';
    branchBreak:'source_scoped_po_sha_only';
    branchPunishment:'not_authorized';
    branchHarm:'not_authorized';
    universalBranchBreak:'not_authorized';
  };
  branchBreakObservations?:readonly {relationId:string;participants:readonly {pillar:PillarSlot;branch:EarthlyBranch}[];relationEffectAuthorized:false}[];
  holds:readonly string[];
  globalAssignmentAuthorized:false;
  researchOnly:true;
}

export function judgeExpertNatalTiaohouUse(input:{
  snapshotId:string;
  scenarioRef?:string|undefined;
  pillars:Pillars;
  solarTermContext?:SolarTermContext|undefined;
  relations?:readonly StructuralRelationCandidate[]|undefined;
  stemSettlements?:readonly StemInteractionSettlementFact[]|undefined;
  clashRootEffects?:ClashEffects|undefined;
  branchBreaks?:readonly BranchBreakObservation[]|undefined;
  legacyWinterJia?:LegacyWinterJia|undefined;
}){
  const {pillars}=input;
  const month=pillars.month?.branch.value;
  const day=pillars.day?.stem.value;
  const complete=SLOTS.every(slot=>pillars[slot]!==undefined);
  const relations=input.relations??[];
  const settlements=input.stemSettlements??[];
  const breaks=input.branchBreaks??[];
  const holds:string[]=[];
  if(!month||!day){
    const result={status:'withheld' as ClimateStatus,monthBranch:month,dayStem:day,monthClimate:undefined,rule:undefined,termPhase:'미확정',
      relationCoverage:{stemCombination:'settlement_checked_or_withheld' as const,branchClash:'clash_root_effect_checked_or_withheld' as const,branchCombination:'observed_no_automatic_transformation' as const,branchBreak:'source_scoped_po_sha_only' as const,branchPunishment:'not_authorized' as const,branchHarm:'not_authorized' as const,universalBranchBreak:'not_authorized' as const},
      requirement:undefined,needs:[],routes:[],supporting:[],dayMasterContributions:[],blockers:[],favorable:[],conditionalFavorable:[],unfavorable:[],conditionalUnfavorable:[],
      climateSignals:undefined,branchBreakObservations:[],holds:['월령 또는 일간이 확정되지 않아 조후 요구를 판정할 수 없습니다.','형·해 및 보편 파살의 효력 판정은 기존 권위가 없어 유보합니다.'],
      globalAssignmentAuthorized:false as const,researchOnly:true as const};
    return buildClaims(input.snapshotId,input.scenarioRef,result);
  }
  const rule=TIAOHOU_MONTHLY_RULE_INDEX[day][month];
  const resolved=resolveMonthRule(rule,input.solarTermContext?.previous,input.legacyWinterJia);
  const splitBlocked=resolved.phase==='term_unresolved'||resolved.phase==='term_mismatch'||resolved.phase==='legacy_missing';
  const sourceOrder=resolved.sourceOrder;
  const sourceSupporting=resolved.supporting;
  const needs=rule.needs.map(need=>needResult(need,sourceOrder,sourceSupporting,pillars,relations,settlements,input.clashRootEffects,breaks));
  const routes=needs.flatMap(n=>n.routes);
  const supporting=needs.flatMap(n=>n.supporting);
  const dayMasterContributions=needs.flatMap(n=>n.dayMasterContribution?[n.dayMasterContribution]:[]);
  const blockers=needs.flatMap(n=>n.blockers);
  const favorable=[...routes,...supporting].filter(r=>r.status==='effective');
  const conditionalFavorable=[...routes,...supporting].filter(r=>r.status==='conditional'||r.status==='hidden_only');
  const unfavorable=blockers.filter(r=>r.status==='effective');
  const conditionalUnfavorable=blockers.filter(r=>r.status==='conditional'||r.status==='hidden_only');
  const climate=climateSignals(pillars,relations,settlements,input.clashRootEffects,breaks,month);
  const missing=needs.length>0&&needs.every(n=>n.state==='missing');
  const damaged=needs.some(n=>n.state==='blocked');
  const rescued=needs.some(n=>n.state==='rescued');
  const allResolved=needs.length>0&&needs.every(n=>n.state==='effective'||n.state==='rescued');
  const allEffective=needs.length>0&&needs.every(n=>n.state==='effective');
  const someEffective=needs.some(n=>n.state==='effective'||n.state==='rescued');
  let status:ClimateStatus='withheld';
  if(!splitBlocked) {
    if(needs.length===0) status='low_or_not_required';
    else if(allResolved&&rescued&&!climate.excessSignals.length) status='rescued';
    else if(allEffective&&!climate.excessSignals.length) status='satisfied';
    else if(someEffective) status='partially_satisfied';
    else if(damaged) status='damaged';
    else if(missing) status='insufficient';
    else status='requirement_confirmed';
  }
  if(!complete&&(status==='satisfied'||status==='rescued')) status='partially_satisfied';
  if(!complete) holds.push('출생 시각 또는 일부 기둥이 미확정입니다. 확인된 경로만 제시하며 전체 조후 충족은 조건부로 제한합니다.');
  if(splitBlocked) holds.push(...resolved.notes);
  if(rule.coverage==='seasonal_general') holds.push('해당 일간·월령의 독립 월별 문구를 확인하지 못해 계절 일반론만 적용했습니다.');
  if(rule.reuseWinterJia) holds.push('기존 겨울 갑목 규칙을 재사용했습니다. 예외 효과의 독립 판정은 기존 연구 범위 밖입니다.');
  holds.push('형·해 및 보편 파·해의 효력 판정은 기존 권위가 없어 조후 경로를 제거하거나 확정하는 데 사용하지 않습니다.');
  if(climate.excessSignals.length) holds.push(...climate.excessSignals);
  if(status==='requirement_confirmed') holds.push('조후 요구와 후보는 확인했으나 실제 작용이 확정되지 않았습니다.');
  if(status==='insufficient') holds.push('조후 요구는 확인했으나 필요한 직접 후보의 투출·통근 경로를 확인하지 못했습니다.');
  if(status==='damaged') holds.push('조후 후보가 합충·제어 경로로 손상되었거나 실제 작용을 유지하지 못합니다.');
  if(status==='rescued') holds.push('보조 경로의 구응 가능성을 확인했으나 조후 전체가 해결됐다고 단정하지 않습니다.');
  if(status==='partially_satisfied') holds.push('일부 조후 작용만 확인되었습니다. 나머지 요구는 미해결입니다.');
  if(status==='withheld') holds.push('절기 분기 또는 필수 입력이 확정되지 않아 조후 판정을 유보합니다.');
  const structuralCandidates=distinct([...sourceOrder,...sourceSupporting]).filter(stem=>!rule.needs.some(need=>needsStem(stem,need)||supportsStem(stem,need)));
  const requirement={needs:rule.needs,sourceOrder,supporting:sourceSupporting,structuralCandidates,sourceCoverage:rule.coverage,
    sourceSection:rule.section,sourceLines:rule.sourceLines,sourceSummary:rule.summary,exceptions:rule.exceptions,
    termPhase:monthPhase(rule,input.solarTermContext?.previous),split:rule.split};
  const relationCoverage={stemCombination:'settlement_checked_or_withheld' as const,branchClash:'clash_root_effect_checked_or_withheld' as const,
    branchCombination:'observed_no_automatic_transformation' as const,branchBreak:'source_scoped_po_sha_only' as const,
    branchPunishment:'not_authorized' as const,branchHarm:'not_authorized' as const,universalBranchBreak:'not_authorized' as const};
  const result={status,monthBranch:month,dayStem:day,monthClimate:climate.baseline,requirement,needs,routes,supporting,dayMasterContributions,blockers,relationCoverage,
    favorable,conditionalFavorable,unfavorable,conditionalUnfavorable,climateSignals:climate,
    specialRelations:relations.filter(r=>r.kind==='stem_five_combination'||r.kind==='branch_clash'||r.kind==='branch_six_combination'||r.kind==='branch_three_combination'),
    branchBreakObservations:breaks.map(b=>({relationId:b.relationId,participants:b.participants,relationEffectAuthorized:false as const})),
    holds,globalAssignmentAuthorized:false as const,researchOnly:true as const};
  return buildClaims(input.snapshotId,input.scenarioRef,result);
}
function buildClaims(snapshotId:string,scenarioRef:string|undefined,result:TiaohouUseResult){
  const methodologyRef={id:'M-CLIMATE-TIAOHOU',version:'0.1.0-research'};
  const factRefs=FACT_REFS;
  const sourceRefs=distinct([...SOURCE_IDS,TIAOHOU_MONTHLY_RULE_SOURCE.url]);
  const hash=deterministicContentHash({snapshotId,scenarioRef,result}).slice(0,24);
  const needValue={monthBranch:result.monthBranch,dayStem:result.dayStem,monthClimate:result.monthClimate,requirement:result.requirement,
    status:result.status,globalAssignmentAuthorized:false};
  const needClaim:InterpretationClaim={claimId:'expert_tiaohou_need_'+hash,schemaVersion:'1.0.0',snapshotId,
    ...(scenarioRef?{scenarioRef}:{}),taxonomy:{tier:'T4',category:'yongshin'},claimType:'CLIMATE_BALANCE_NEED',
    subject:'seasonal_climate_requirement',predicate:'bounded_method_specific_judgment',value:needValue,
    methodologyRef,sourceRefs,factRefs,upstreamClaimRefs:[],ruleRefs:[{ruleId:'expert-natal-tiaohou-need.'+String(result.status),version:'1.0.0-research',evaluationId:'expert_tiaohou_need_eval_'+hash}],state:'active'};
  const useClaim:InterpretationClaim={claimId:'expert_tiaohou_use_'+hash,schemaVersion:'1.0.0',snapshotId,
    ...(scenarioRef?{scenarioRef}:{}),taxonomy:{tier:'T4',category:'yongshin'},claimType:'TIAOHOU_CLIMATE_USE',
    subject:'climate_balancing_function',predicate:'bounded_actual_effect_judgment',value:result,
    methodologyRef,sourceRefs,factRefs,upstreamClaimRefs:[needClaim.claimId],
    ruleRefs:[{ruleId:'expert-natal-tiaohou-use.'+String(result.status),version:'1.0.0-research',evaluationId:'expert_tiaohou_use_eval_'+hash}],state:'active'};
  const needIndex:EvidenceIndexEntry={claimId:needClaim.claimId,factRefs,upstreamClaimRefs:[],sourceRefs,methodologyRef,ruleRefs:needClaim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))};
  const useIndex:EvidenceIndexEntry={claimId:useClaim.claimId,factRefs,upstreamClaimRefs:[needClaim.claimId],sourceRefs,methodologyRef,ruleRefs:useClaim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))};
  return {...result,needClaim,needIndex,claim:useClaim,index:useIndex};
}

function samePath(a:{position?:PillarSlot;slot?:PillarSlot;component?:'stem'|'branch';channel?:'stem'|'branch';stem:string},
  b:{position?:PillarSlot;slot?:PillarSlot;component?:'stem'|'branch';channel?:'stem'|'branch';stem:string}){
  return (a.position??a.slot)===(b.position??b.slot)&&(a.component??a.channel)===(b.component??b.channel)&&a.stem===b.stem;
}
export function compareExpertNatalTiaohouMethods(tiaohou:ReturnType<typeof judgeExpertNatalTiaohouUse>,geju:GejuUse,fuyi:FuyiUse){
  const climatePaths=[...tiaohou.routes,...tiaohou.supporting].flatMap(r=>r.paths.map(p=>({position:p.position,component:p.component,stem:r.stem,element:r.element,state:p.state})));
  const gejuNeeded=[...geju.functionalUse,...geju.conditionalUse].map(r=>r.path);
  const fuyiNeeded=[...fuyi.functionalUse,...fuyi.conditionalUse].map(r=>r.path);
  const gejuConflicts=geju.unfavorable.flatMap(g=>climatePaths.filter(c=>samePath(c,g)).map(c=>({method:'geju',climate:c,other:g,reason:'격국에서 손상으로 보는 동일 위치·글자가 조후 후보로도 필요합니다.'})));
  const fuyiConflicts=[...fuyi.unfavorable,...fuyi.conditionalUnfavorable].flatMap(f=>climatePaths.filter(c=>samePath(c,{slot:f.slot,channel:f.channel,stem:f.stem})).map(c=>({method:'fuyi',climate:c,other:f,reason:'억부에서 부담 또는 조건부 기신으로 보는 동일 위치·글자가 조후 후보로도 필요합니다.'})));
  const conflicts=[...gejuConflicts,...fuyiConflicts];
  const climateElements=distinct(tiaohou.routes.filter(r=>r.role==='direct_climate').map(r=>r.element));
  const climateSupportingElements=distinct(tiaohou.supporting.map(r=>r.element));
  const asStem=(value:string):HeavenlyStem|undefined=>(Object.keys(STEM_ELEMENT) as HeavenlyStem[]).find(stem=>stem===value);
  const gejuElements=distinct(gejuNeeded.flatMap(p=>{const stem=asStem(p.stem);return stem?[STEM_ELEMENT[stem]]:[]}));
  const fuyiElements=distinct(fuyiNeeded.flatMap(p=>{const stem=asStem(p.stem);return stem?[STEM_ELEMENT[stem]]:[]}));
  const allElements=[...climateElements,...gejuElements,...fuyiElements];
  const status=conflicts.length?'local_conflict_unresolved'
    :!climateElements.length||(!gejuElements.length&&!fuyiElements.length)?'insufficient_evidence'
      :allElements.every(e=>e===allElements[0])?'same_element_different_questions'
        :'different_method_outputs_preserved';
  return {status,climateElements,climateSupportingElements,gejuElements,fuyiElements,conflicts,
    gejuClaimId:geju.claim.claimId,fuyiClaimId:fuyi.claim.claimId,tiaohouClaimId:tiaohou.claim.claimId,
    forceSingleWinner:false as const,globalPriorityAuthorized:false as const};
}
