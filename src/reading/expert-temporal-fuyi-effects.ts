import { getTenGod } from 'manseryeok';
import type { FiveElement } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type FuyiPath = Scenario['fuyiUse']['causes'][number]['path'];
type Role = FuyiPath['role'];
type Cause = Scenario['fuyiUse']['causes'][number]['cause'];
type Root = TemporalActualEffects['roots'][number];
type PathState = 'unchanged'|'maintained'|'strengthened'|'partially_strengthened'|'weakened'|'limited'|'damaged'|'lost'|'rescued'|'opposed'|'withheld';
type BalanceEffect = 'toward_balance'|'away_from_balance'|'mixed'|'conditional'|'no_confirmed_change'|'withheld'|'not_assessable';
type PathFunction = 'cause'|'regulation'|'unclassified';

const RESOURCE: Readonly<Record<FiveElement,FiveElement>> = { 목:'수',화:'목',토:'화',금:'토',수:'금' };
const GENERATES: Readonly<Record<FiveElement,FiveElement>> = { 목:'화',화:'토',토:'금',금:'수',수:'목' };
const CONTROLS: Readonly<Record<FiveElement,FiveElement>> = { 목:'토',화:'금',토:'수',금:'목',수:'화' };
const POSITIVE = new Set<PathState>(['strengthened','partially_strengthened','rescued']);
const NEGATIVE = new Set<PathState>(['weakened','limited','damaged','lost']);
const CHANGE_ORDER: readonly PathState[] = ['lost','damaged','limited','weakened','rescued','strengthened','partially_strengthened'];

function pathKey(path:FuyiPath):string {
  return [path.slot,path.channel,path.stem].join(':');
}

function pathRoots(path:FuyiPath,scenario:Scenario,actual:TemporalActualEffects):Root[] {
  const day=scenario.pillars.day;
  if(!day)return [];
  if(path.channel==='stem') {
    return actual.roots.filter(root=>root.stem===path.stem&&root.exposedSlots.includes(path.slot));
  }
  return actual.roots.filter(root=>root.slot===path.slot&&root.branch===path.stem&&
    (path.evidence.tenGod===undefined||getTenGod(day.stem.value,root.stem)===path.evidence.tenGod));
}

function summarize(states:readonly PathState[]):PathState {
  if(!states.length)return 'unchanged';
  const positive=states.some(state=>POSITIVE.has(state));
  const negative=states.some(state=>NEGATIVE.has(state));
  if(positive&&negative)return 'opposed';
  if(states.includes('withheld'))return 'withheld';
  for(const state of CHANGE_ORDER)if(states.includes(state))return state;
  return 'unchanged';
}

function pathFunction(role:Role,direction:'strong'|'weak'|undefined):PathFunction {
  if(direction==='strong')return role==='resource'||role==='peer'?'cause':'regulation';
  if(direction==='weak')return role==='officer'||role==='output'||role==='wealth'?'cause':'regulation';
  return 'unclassified';
}

function balanceEffect(fn:PathFunction,state:PathState):BalanceEffect {
  if(fn==='unclassified')return 'not_assessable';
  if(state==='withheld')return 'withheld';
  if(state==='opposed')return 'mixed';
  if(state==='unchanged')return 'no_confirmed_change';
  if(POSITIVE.has(state))return fn==='cause'?'away_from_balance':'toward_balance';
  if(NEGATIVE.has(state))return fn==='cause'?'toward_balance':'away_from_balance';
  return 'not_assessable';
}

function certainty(path:FuyiPath,state:PathState,baselineStatus:string,tentative:boolean):'confirmed'|'conditional'|'withheld' {
  if(state==='withheld')return 'withheld';
  return baselineStatus==='confirmed'&&!tentative&&path.evidence.state==='effective'&&path.evidence.blockingRelationIds.length===0?'confirmed':'conditional';
}

function elementRole(day:FiveElement,element:FiveElement):Role {
  if(element===day)return 'peer';
  if(element===RESOURCE[day])return 'resource';
  if(element===GENERATES[day])return 'output';
  if(element===CONTROLS[day])return 'wealth';
  return 'officer';
}

function directionForNewRole(role:Role,direction:'strong'|'weak'|undefined):BalanceEffect {
  if(direction===undefined)return 'not_assessable';
  return pathFunction(role,direction)==='cause'?'away_from_balance':'toward_balance';
}

function fuyiMethodDifferences(actual:TemporalActualEffects) {
  const output: {left:string;right:string;rootId:string;leftKey:string;rightKey:string;leftDirection:string;rightDirection:string;state:string}[]=[];
  const fuyi=actual.methods.find(method=>method.method==='fuyi');
  if(!fuyi)return output;
  for(const other of actual.methods.filter(method=>method.method!=='fuyi')) {
    for(const left of fuyi.paths)for(const right of other.paths) {
      if(left.key!==right.key||left.certainty!=='confirmed'||right.certainty!=='confirmed')continue;
      if(left.state!==right.state||(left.state!=='strengthened'&&left.state!=='limited'))continue;
      if(left.direction===right.direction||left.direction==='counterevidence'||right.direction==='counterevidence')continue;
      for(const rootId of left.rootIds.filter(id=>right.rootIds.includes(id))) {
        output.push({left:'fuyi',right:other.method,rootId,leftKey:left.key,rightKey:right.key,
          leftDirection:left.direction,rightDirection:right.direction,state:left.state});
      }
    }
  }
  return output;
}

export function assessTemporalFuyiEffects(
  scenario:Scenario,
  layers:readonly {layerId:string}[],
  actual:TemporalActualEffects,
) {
  const fuyi=scenario.fuyiUse;
  const direction=fuyi.direction;
  const method=actual.methods.find(item=>item.method==='fuyi');
  const pathDescriptors=new Map<string,{path:FuyiPath;kinds:Set<string>}>();
  const addPath=(path:FuyiPath,kind:string)=>{
    const key=pathKey(path);
    const current=pathDescriptors.get(key);
    if(current)current.kinds.add(kind);
    else pathDescriptors.set(key,{path,kinds:new Set([kind])});
  };
  for(const item of fuyi.causes)addPath(item.path,'cause');
  for(const route of fuyi.routes) {
    addPath(route.path,'regulation');
    for(const target of route.targets)addPath(target,'cause_target');
  }
  for(const path of fuyi.favorable)addPath(path,'favorable');
  for(const path of fuyi.conditionalFavorable)addPath(path,'conditional_favorable');
  for(const path of fuyi.unfavorable)addPath(path,'unfavorable');
  for(const path of fuyi.conditionalUnfavorable)addPath(path,'conditional_unfavorable');

  const pathChanges=[...pathDescriptors.values()].map(({path,kinds})=>{
    const key=pathKey(path);
    const roots=pathRoots(path,scenario,actual);
    const methodPaths=method?.paths.filter(item=>item.key===key)??[];
    const rootIds=[...new Set([...roots.map(root=>root.id),...methodPaths.flatMap(item=>item.rootIds)])];
    const resolvedRoots=actual.roots.filter(root=>rootIds.includes(root.id));
    const rootState=resolvedRoots.length>0?summarize(resolvedRoots.map(root=>root.state)):
      methodPaths.length>0?summarize(methodPaths.map(item=>item.state==='opposed'?'opposed':item.state as PathState)):
      path.evidence.state==='withheld'?'withheld':'withheld';
    const relationIds=[...new Set([...resolvedRoots.flatMap(root=>root.relationIds),...methodPaths.flatMap(item=>item.settlementIds)])];
    const sourceRefs=[...new Set(resolvedRoots.flatMap(root=>root.sourceRefs))];
    const fn=pathFunction(path.role,direction);
    return {
      key,slot:path.slot,channel:path.channel,stem:path.stem,element:path.element,role:path.role,
      baselineState:path.evidence.state,state:rootState,kinds:[...kinds],
      rootIds,relationIds,sourceRefs,settlementIds:[...new Set(methodPaths.flatMap(item=>item.settlementIds))],
      function:fn,certainty:certainty(path,rootState,fuyi.status,fuyi.tentative),balanceEffect:balanceEffect(fn,rootState),
    };
  });
  const changeByKey=new Map(pathChanges.map(item=>[item.key,item]));
  const getChange=(path:FuyiPath)=>changeByKey.get(pathKey(path))!;

  const causePaths=new Map<string,{cause:Cause;path:FuyiPath}>();
  for(const item of fuyi.causes)causePaths.set(pathKey(item.path),item);
  for(const route of fuyi.routes)for(const target of route.targets) {
    if(!causePaths.has(pathKey(target)))causePaths.set(pathKey(target),{cause:route.cause,path:target});
  }
  const causeChanges=[...causePaths.values()].map(item=>{
    const change=getChange(item.path);
    return {cause:item.cause,path:change,state:change.state,certainty:change.certainty,balanceEffect:change.balanceEffect};
  });

  const regulationRoutes=fuyi.routes.map(route=>{
    const path=getChange(route.path);
    const targets=route.targets.map(target=>getChange(target));
    const causeState=summarize(targets.map(target=>target.state));
    const causeEffect=balanceEffect('cause',causeState);
    return {
      cause:route.cause,action:route.action,role:route.role,baselineStatus:route.status,
      state:route.status==='withheld'?'withheld':path.state,certainty:route.status==='withheld'||path.state==='withheld'?'withheld':
        route.status==='confirmed'?'confirmed':'conditional',
      path,targets,causeState,causeEffect,
      conditions:route.conditions,risks:route.risks,source:route.source,
      balanceEffect:path.balanceEffect,
    };
  });

  const supportPathChanges=pathChanges.filter(path=>path.kinds.some(kind=>kind==='favorable'||kind==='conditional_favorable'));
  const counterevidencePathChanges=pathChanges.filter(path=>path.kinds.some(kind=>kind==='unfavorable'||kind==='conditional_unfavorable'));
  const day=scenario.pillars.day;
  const newActions=day===undefined?[]:actual.newRootRoutes.map(route=>{
    const role=elementRole(day.stem.element,route.element);
    const fn=pathFunction(role,direction);
    return {
      ...route,role,function:fn,
      kind:fn==='cause'?'new_pressure_path':fn==='regulation'?'new_adjustment_path':'unclassified_path',
      balanceEffect:directionForNewRole(role,direction),
      certainty:'conditional' as const,
      yongshinReselected:false as const,
      note:'독립 통근과 계절 지원이 확인된 시간 경로이며 원국 억부용신을 대체하지 않는 후보',
    };
  });

  const methodDifferences=fuyiMethodDifferences(actual);
  const baselineCertain=fuyi.status==='confirmed'&&!fuyi.tentative&&direction!==undefined;
  const contributions=[
    ...causeChanges.filter(item=>baselineCertain&&item.certainty==='confirmed').map(item=>item.balanceEffect),
    ...regulationRoutes.filter(item=>baselineCertain&&item.certainty==='confirmed').map(item=>item.balanceEffect),
  ].filter(effect=>effect==='toward_balance'||effect==='away_from_balance'||effect==='mixed'||effect==='withheld');
  const conditionalContributions=[
    ...causeChanges.filter(item=>item.certainty==='conditional').map(item=>item.balanceEffect),
    ...regulationRoutes.filter(item=>item.certainty==='conditional').map(item=>item.balanceEffect),
    ...newActions.map(item=>item.balanceEffect),
  ].filter(effect=>effect==='toward_balance'||effect==='away_from_balance'||effect==='mixed'||effect==='withheld');
  const hasToward=contributions.includes('toward_balance');
  const hasAway=contributions.includes('away_from_balance');
  const hasMixed=contributions.includes('mixed');
  const hasConditionalDirection=conditionalContributions.some(effect=>effect==='toward_balance'||effect==='away_from_balance'||effect==='mixed');
  const hasWithheld=contributions.includes('withheld')||conditionalContributions.includes('withheld');
  const overallBalanceEffect:BalanceEffect = direction===undefined?'not_assessable':
    hasToward&&hasAway||hasMixed?'mixed':
    hasConditionalDirection?'conditional':
    hasToward&&hasWithheld||hasAway&&hasWithheld?'conditional':
    hasToward?'toward_balance':
    hasAway?'away_from_balance':
    hasWithheld?'withheld':'no_confirmed_change';
  const state = overallBalanceEffect==='mixed'?'mixed':
    overallBalanceEffect==='toward_balance'||overallBalanceEffect==='away_from_balance'?'path_changed':
    overallBalanceEffect==='withheld'?'withheld':
    overallBalanceEffect==='conditional'?'conditional':
    pathChanges.some(path=>path.state!=='unchanged')?'conditional':'no_confirmed_change';
  const holds=[...new Set([
    ...fuyi.holds,
    ...(direction===undefined?['원국 억부 방향이 확정되지 않아 전체 균형 방향은 판정하지 않습니다.']:[]),
    ...(fuyi.tentative?['원국 억부 방향이 조건부이므로 시간별 변화는 국소 작용으로만 보존합니다.']:[]),
    ...(pathChanges.some(path=>path.state==='withheld')?['일부 경로의 합충·근 작용이 유보되어 해당 경로의 방향을 확정하지 않습니다.']:[]),
    ...(newActions.length>0?['새 시간 경로는 독립 통근·계절 지원만 확인했으며 억부용신의 신규 확정 근거로 승격하지 않습니다.']:[]),
    ...(methodDifferences.length>0?['동일한 실제 근 경로에서 다른 방법론과 방향이 상반되어 방법론별 결과를 별도로 보존합니다.']:[]),
  ])];
  return {
    policy:'temporal-fuyi-adjustment-v1-research',
    layerIds:layers.map(layer=>layer.layerId),
    baseline:{
      status:fuyi.status,direction:fuyi.direction,tentative:fuyi.tentative,
      strengthVerdict:fuyi.strengthVerdict,claimId:fuyi.claim.claimId,
    },
    state,overallBalanceEffect,
    causeChanges,regulationRoutes,pathChanges,supportPathChanges,counterevidencePathChanges,newActions,
    methodDifferences,
    sameElementAloneIsNotConflict:true as const,
    yongshinReselected:false as const,
    natalMutationAuthorized:false as const,
    productReleaseAuthorized:false as const,
    baselineClaimIds:[...new Set([
      fuyi.claim.claimId,
      ...methodDifferences.flatMap(item=>actual.methods.find(method=>method.method===item.right)?.baselineClaimId??[]),
    ])],
    sourceRefs:[...new Set([
      ...fuyi.index.sourceRefs,
      ...pathChanges.flatMap(path=>path.sourceRefs),
      ...actual.contacts.filter(contact=>contact.nodes.some(node=>pathChanges.some(path=>path.rootIds.some(id=>node==='natal:'+id.split(':')[1])))).flatMap(contact=>contact.sources),
    ])],
    factRefs:[...new Set([
      ...fuyi.index.factRefs,
      ...pathChanges.flatMap(path=>path.rootIds.map(id=>'derivedFacts.hiddenStems.'+id.split(':')[1])),
      ...layers.map(layer=>'temporalLayer:'+layer.layerId),
      'derivedFacts.structuralRelations','derivedFacts.stemInteractionSettlements','luckCycle',
    ])],
    holds,
  };
}

export type TemporalFuyiEffects = ReturnType<typeof assessTemporalFuyiEffects>;
