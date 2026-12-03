import { getTenGod } from 'manseryeok';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import type { FiveElement, PillarSlot, TenGod } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type GejuPath = NonNullable<Scenario['patternJudgment']['functionalPaths']>[number];
type JonggyeokPath = Scenario['jonggyeokUse']['targetForce']['paths'][number];
type EffectState = TemporalActualEffects['roots'][number]['state'];
type Change = 'unchanged'|'strengthened'|'partially_strengthened'|'weakened'|'limited'|'damaged'|'lost'|'rescued'|'opposed'|'withheld';
type JonggyeokType = NonNullable<Scenario['jonggyeokUse']['selectedType']>;

const TEN_GOD_ROLES: Readonly<Record<string,readonly TenGod[]>>={
  peer:['비견','겁재'],resource:['정인','편인'],officer:['정관','편관'],
  output:['식신','상관'],wealth:['정재','편재'],
};
const GENERATES:Readonly<Record<FiveElement,FiveElement>>={목:'화',화:'토',토:'금',금:'수',수:'목'};
const CONTROLS:Readonly<Record<FiveElement,FiveElement>>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const FOLLOW_TYPES:readonly JonggyeokType[]=['jongjae','jonggwan','jongah'];
const TYPE_ROLES:Readonly<Record<JonggyeokType,readonly string[]>>={
  jongjae:['wealth'],jonggwan:['officer'],jongah:['output'],
  jonggang:['peer','resource'],jongwang:['peer'],jeonwang:['peer'],
};
const TYPE_LABEL:Readonly<Record<JonggyeokType,string>>={
  jongjae:'종재격',jonggwan:'종관살격',jongah:'종아격',
  jonggang:'종강격',jongwang:'종왕격',jeonwang:'전왕격',
};

function roleOf(day:FiveElement,other:FiveElement) {
  if(day===other)return 'peer';
  if(GENERATES[other]===day)return 'resource';
  if(GENERATES[day]===other)return 'output';
  if(CONTROLS[day]===other)return 'wealth';
  return 'officer';
}
function pathRoots(path:GejuPath,actual:TemporalActualEffects) {
  const positions=new Set<PillarSlot>([...path.roots,...path.activeRoots]);
  if(path.component==='branch')positions.add(path.position);
  return actual.roots.filter(root=>root.stem===path.stem&&
    (positions.has(root.slot)||root.exposedSlots.includes(path.position)));
}
function summarize(states:readonly EffectState[]):Change {
  if(!states.length)return 'unchanged';
  const negative=states.some(s=>['weakened','limited','damaged','lost'].includes(s));
  const positive=states.some(s=>['strengthened','partially_strengthened','rescued'].includes(s));
  if(negative&&positive)return 'opposed';
  if(states.some(s=>s==='withheld'))return 'withheld';
  if(states.every(s=>s==='maintained'))return 'unchanged';
  if(states.some(s=>s==='limited'))return 'limited';
  if(states.some(s=>s==='weakened'))return 'weakened';
  if(states.every(s=>s==='rescued'))return 'rescued';
  if(states.some(s=>s==='strengthened'))return 'strengthened';
  if(states.some(s=>s==='partially_strengthened'))return 'partially_strengthened';
  return 'unchanged';
}
function gejuPathChange(path:GejuPath,actual:TemporalActualEffects) {
  const roots=pathRoots(path,actual);
  return {
    key:[path.position,path.component,path.stem].join(':'),
    position:path.position,component:path.component,stem:path.stem,role:path.role,
    baselineActive:path.activeRoots.length>0&&path.limitations.length===0,
    state:summarize(roots.map(root=>root.state)),
    rootIds:roots.map(root=>root.id),
    relationIds:[...new Set([...path.rootLimitations.flatMap(item=>item.relationIds),...roots.flatMap(root=>root.relationIds)])],
    sourceRefs:[...new Set(roots.flatMap(root=>root.sourceRefs))],
  };
}
function isPositive(state:Change) {
  return state==='strengthened'||state==='partially_strengthened'||state==='rescued';
}
function isNegative(state:Change) {
  return state==='weakened'||state==='limited'||state==='damaged'||state==='lost';
}
function relevantContacts(
  paths:readonly GejuPath[],
  actual:TemporalActualEffects,
) {
  const positions=new Set(paths.flatMap(path=>[path.position,...path.roots,...path.activeRoots]));
  return actual.contacts.filter(contact=>contact.nodes.some(node=>
    node.startsWith('natal:')&&positions.has(node.slice(6) as PillarSlot)));
}
function assessGeju(scenario:Scenario,actual:TemporalActualEffects) {
  const pattern=scenario.patternJudgment;
  const functionalPaths=pattern.functionalPaths??[];
  const pathChanges=functionalPaths.map(path=>gejuPathChange(path,actual));
  const selected=pattern.selected;
  const corePaths=selected?functionalPaths.filter(path=>
    path.role===selected.family&&path.stem===selected.stem):[];
  const coreChanges=corePaths.map(path=>gejuPathChange(path,actual));
  const useRoutes=scenario.gejuUse.routes??[];
  const routes=useRoutes.map(route=>{
    const helper=gejuPathChange(route.helper,actual);
    const supporting=route.supporting.map(path=>gejuPathChange(path,actual));
    const opposing=route.opposing.map(path=>gejuPathChange(path,actual));
    const state: 'working'|'reinforced'|'limited'|'countered'|'withheld'|'baseline_conditional' =
      helper.state==='withheld'?'withheld':
      isNegative(helper.state)&&!supporting.some(path=>isPositive(path.state))?'limited':
      opposing.some(path=>isPositive(path.state))?'countered':
      isPositive(helper.state)?'reinforced':
      route.completed&&!route.balancePending&&route.opposing.length===0?'working':'baseline_conditional';
    return {basis:route.basis,action:route.action,baselineState:route.state,completed:route.completed,balancePending:route.balancePending,
      state,helper,supporting,opposing};
  });
  const injury=pattern.injury?gejuPathChange(pattern.injury,actual):undefined;
  const selectedCoreLimited=coreChanges.length>0&&coreChanges.every(path=>isNegative(path.state));
  const allRoutesLimited=routes.length>0&&routes.every(route=>route.state==='limited'||route.state==='countered');
  const confirmedBreakCandidate=selectedCoreLimited||allRoutesLimited&&routes.some(route=>route.state==='limited');
  const rescueCandidate=(pattern.status==='damaged'||pattern.status==='broken')&&injury!==undefined&&isNegative(injury.state);
  const relatedPaths=[...functionalPaths,...(pattern.injury?[pattern.injury]:[]),...useRoutes.map(route=>route.helper)];
  const newBreakFactors=relevantContacts(relatedPaths,actual)
    .map(contact=>({contactId:contact.id,kind:contact.kind,nodes:contact.nodes,sourceRefs:contact.sources,effect:'contact_only_not_established' as const}));
  const removedBreakFactors=rescueCandidate&&injury?[
    {pathKey:injury.key,state:injury.state,reason:'기존 손상 경로의 시간별 근 기능이 제한되어 파격 요인이 약화될 가능성'},
  ]:[];
  const unresolved=pathChanges.some(path=>path.state==='withheld');
  const positive=routes.some(route=>route.state==='reinforced')||coreChanges.some(path=>isPositive(path.state));
  const negative=routes.some(route=>route.state==='limited'||route.state==='countered')||coreChanges.some(path=>isNegative(path.state));
  const baselineResolved=['established','rescued','changed','damaged','broken'].includes(pattern.status);
  const state: 'not_applicable'|'conditional_baseline'|'maintained'|'strengthened'|'limited'|'break_candidate'|'rescue_candidate'|'mixed'|'withheld' =
    !selected?(pattern.status==='withheld'?'withheld':'not_applicable'):
    pattern.status==='withheld'?'withheld':
    !baselineResolved?'conditional_baseline':
    rescueCandidate&&!confirmedBreakCandidate?'rescue_candidate':
    confirmedBreakCandidate?'break_candidate':
    positive&&negative?'mixed':
    negative?'limited':
    positive?'strengthened':
    unresolved?'withheld':'maintained';
  const baselineClaimId=pattern.claim.claimId;
  return {
    baseline:{status:pattern.status,family:selected?.family,label:selected?.label,formation:pattern.formation??'unresolved',useStatus:scenario.gejuUse.status,monthUseState:scenario.gejuUse.monthUseState},
    state,coreChanges,pathChanges,routes,
    newBreakFactors,removedBreakFactors,
    rescue:pattern.rescue?{
      baselineMechanism:pattern.rescue.mechanism,baselineCompletesPattern:pattern.rescue.completesPattern,
      enablingId:pattern.rescue.enablingId,temporalState:rescueCandidate?'baseline_and_temporal_rescue_candidate' as const:'baseline_rescue_not_reassessed' as const,
    }:rescueCandidate?{temporalState:'rescue_candidate' as const}: {temporalState:'no_new_rescue_confirmed' as const},
    holds:pattern.holds,
    breakConfirmed:false as const,
    formationRecomputed:false as const,
    claimId:baselineClaimId,
    sourceRefs:[...new Set([...pattern.index.sourceRefs,...pathChanges.flatMap(path=>path.sourceRefs),...newBreakFactors.flatMap(item=>item.sourceRefs)])],
    factRefs:[...new Set([...pattern.index.factRefs,...pathChanges.flatMap(path=>path.rootIds.map(id=>'derivedFacts.hiddenStems.'+id.split(':')[1]))])],
  };
}

function jonggyeokPathRoots(path:JonggyeokPath,scenario:Scenario,actual:TemporalActualEffects) {
  const pillar=scenario.pillars[path.slot];
  const day=scenario.pillars.day;
  if(!pillar||!day)return [];
  const stems=path.channel==='stem'?[pillar.stem.value]:
    getHiddenStemMembership(pillar.branch.value).filter(stem=>(TEN_GOD_ROLES[path.role]??[]).includes(getTenGod(day.stem.value,stem)));
  return path.channel==='stem'
    ?actual.roots.filter(root=>root.stem===pillar.stem.value&&root.exposedSlots.includes(path.slot))
    :actual.roots.filter(root=>root.slot===path.slot&&stems.includes(root.stem));
}
function assessJonggyeok(scenario:Scenario,actual:TemporalActualEffects) {
  const use=scenario.jonggyeokUse;
  const type=use.selectedType;
  const day=scenario.pillars.day;
  const dayElement=day?.stem.element;
  const targetRoles=type?TYPE_ROLES[type]:[];
  const follow=type!==undefined&&FOLLOW_TYPES.includes(type);
  const pathChanges=use.targetForce.paths.map(path=>{
    const roots=jonggyeokPathRoots(path,scenario,actual);
    return {id:path.id,slot:path.slot,channel:path.channel,role:path.role,element:path.element,
      baselineState:path.state,state:summarize(roots.map(root=>root.state)),rootIds:roots.map(root=>root.id),
      relationIds:[...new Set([...path.relationIds,...path.blockingRelationIds,...roots.flatMap(root=>root.relationIds)])],
      sourceRefs:[...new Set(roots.flatMap(root=>root.sourceRefs))]};
  });
  const newRoutes=dayElement===undefined?[]:actual.newRootRoutes.map(route=>({...route,role:roleOf(dayElement,route.element)}));
  const targetSupportRoutes=newRoutes.filter(route=>targetRoles.includes(route.role));
  const counterRoles=follow?['peer','resource']:
    type==='jongwang'?['resource','officer','output','wealth']:
    type==='jeonwang'?['resource','officer','output','wealth']:
    ['officer','output','wealth'];
  const counterRoutes=newRoutes.filter(route=>counterRoles.includes(route.role));
  const targetDamaged=pathChanges.some(path=>isNegative(path.state));
  const targetStrengthened=pathChanges.some(path=>isPositive(path.state))||targetSupportRoutes.length>0;
  const unresolved=pathChanges.some(path=>path.state==='withheld');
  const state: 'not_applicable'|'conditional_baseline'|'maintained'|'strengthened'|'target_weakened'|'purity_compromised'|'mixed'|'withheld' =
    !type?'not_applicable':
    use.status==='withheld'?'withheld':
    (targetDamaged||targetStrengthened)&&counterRoutes.length>0?'mixed':
    targetDamaged?'target_weakened':
    counterRoutes.length>0?'purity_compromised':
    targetStrengthened?'strengthened':
    unresolved?'withheld':'maintained';
  const generalBalanceReview=state==='target_weakened'||state==='purity_compromised'||state==='mixed'
    ?'candidate' as const:'not_indicated' as const;
  return {
    baseline:{status:use.status,type,typeLabel:type?TYPE_LABEL[type]:undefined,targetElement:use.targetElement,targetRole:use.targetRole,continuity:use.targetForce.continuity},
    state,
    targetRoles,pathChanges,targetSupportRoutes,counterRoutes,
    targetForceState:targetDamaged&&targetStrengthened?'mixed':targetDamaged?'weakened':targetStrengthened?'strengthened':unresolved?'withheld':use.status==='established'?'maintained':'baseline_conditional',
    purityState:counterRoutes.length?'compromised_candidate':'no_new_counter_route_observed',
    generalBalanceReview,
    typeReclassificationAuthorized:false as const,
    permanentNatalMutationAuthorized:false as const,
    claimId:use.claim.claimId,
    sourceRefs:[...new Set([...use.index.sourceRefs,...pathChanges.flatMap(path=>path.sourceRefs)])],
    factRefs:[...new Set([...use.index.factRefs,...pathChanges.flatMap(path=>path.rootIds.map(id=>'derivedFacts.hiddenStems.'+id.split(':')[1]))])],
  };
}

function crossMethodDifferences(actual:TemporalActualEffects) {
  const output: {left:string;right:string;rootId:string;leftKey:string;rightKey:string;leftDirection:string;rightDirection:string}[]=[];
  const methods=actual.methods;
  for(let i=0;i<methods.length;i++)for(let j=i+1;j<methods.length;j++){
    const left=methods[i]!,right=methods[j]!;
    if(left.method==='jonggyeok'&&right.method==='jonggyeok')continue;
    for(const a of left.paths)for(const b of right.paths){
      if(a.certainty!=='confirmed'||b.certainty!=='confirmed'||a.state==='unchanged'||b.state==='unchanged')continue;
      if(a.direction===b.direction||a.direction==='counterevidence'||b.direction==='counterevidence')continue;
      for(const rootId of a.rootIds.filter(id=>b.rootIds.includes(id))){
        output.push({left:left.method,right:right.method,rootId,leftKey:a.key,rightKey:b.key,leftDirection:a.direction,rightDirection:b.direction});
      }
    }
  }
  return output;
}

export function assessTemporalPatternEffects(
  scenario:Scenario,
  layers:readonly {layerId:string}[],
  actual:TemporalActualEffects,
) {
  const geju=assessGeju(scenario,actual);
  const jonggyeok=assessJonggyeok(scenario,actual);
  return {
    policy:'temporal-pattern-condition-effects-v1-research',
    layerIds:layers.map(layer=>layer.layerId),
    geju,jonggyeok,
    crossMethodDifferences:crossMethodDifferences(actual),
    sameElementAloneIsNotConflict:true as const,
    breakOrTransformationConfirmed:false as const,
    natalReclassificationAuthorized:false as const,
    productReleaseAuthorized:false as const,
    baselineClaimIds:[geju.claimId,jonggyeok.claimId],
    sourceRefs:[...new Set([...geju.sourceRefs,...jonggyeok.sourceRefs,...actual.contacts.flatMap(contact=>contact.sources)])],
    factRefs:[...new Set([...geju.factRefs,...jonggyeok.factRefs,...layers.map(layer=>'temporalLayer:'+layer.layerId)])],
  };
}

export type TemporalPatternEffects = ReturnType<typeof assessTemporalPatternEffects>;
