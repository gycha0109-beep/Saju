import { deterministicContentHash } from '../interpretation/rule-registry.js';
import type { IntegratedYongshinMethod, IntegratedYongshinRelationship } from '../interpretation/expert-natal-integrated-yongshin.js';

export const FINAL_METHODS=['geju','fuyi','tiaohou','bingyak','tongguan','jonggyeok'] as const;
export type FinalMethod=IntegratedYongshinMethod;
export type FinalRelation=IntegratedYongshinRelationship;
export type FinalDirection='increase'|'decrease'|'maintain'|'unknown';
export type FinalPurpose='supports'|'constrains'|'unknown';
export type FinalCertainty='confirmed'|'conditional'|'withheld';
export const sortedUnique=(items:readonly string[])=>[...new Set(items)].sort();
export const contentId=(prefix:string,value:unknown)=>prefix+'_'+deterministicContentHash(value).slice(0,24);
export const sameScope=(a:readonly string[],b:readonly string[])=>a.length===b.length&&sortedUnique(a).join('|')===sortedUnique(b).join('|');
export const intersect=(a:readonly string[],b:readonly string[])=>sortedUnique(a.filter(x=>b.includes(x)));
export const effectDirection=(state:string):FinalDirection=>
  ['strengthened','partially_strengthened','rescued','reinforced','recovery_candidate','formed','formed_candidate'].includes(state)?'increase':
  ['limited','weakened','damaged','lost','countered','collapse_candidate'].includes(state)?'decrease':
  ['maintained','unchanged','working','no_confirmed_change'].includes(state)?'maintain':'unknown';

export interface FinalAction {
  id:string;
  method:FinalMethod;
  scopeId:string;
  layerIds:readonly string[];
  targetKey:string;
  role:string;
  state:string;
  direction:FinalDirection;
  purpose:FinalPurpose;
  certainty:FinalCertainty;
  eventKeys:readonly string[];
  rootIds:readonly string[];
  settlementIds:readonly string[];
  sourceLayerIds:readonly string[];
  relationIds:readonly string[];
  dependencyKeys:readonly string[];
  claimId:string;
  sourceRefs:readonly string[];
  factRefs:readonly string[];
  evidence:readonly string[];
  conditions:readonly string[];
  limits:readonly string[];
}
export type FinalActionInput=Omit<FinalAction,'id'>;
export function finalAction(input:FinalActionInput):FinalAction {
  const v={...input,layerIds:sortedUnique(input.layerIds),eventKeys:sortedUnique(input.eventKeys),rootIds:sortedUnique(input.rootIds),
    settlementIds:sortedUnique(input.settlementIds),sourceLayerIds:sortedUnique(input.sourceLayerIds),relationIds:sortedUnique(input.relationIds),
    dependencyKeys:sortedUnique(input.dependencyKeys),sourceRefs:sortedUnique(input.sourceRefs),factRefs:sortedUnique(input.factRefs),
    evidence:sortedUnique(input.evidence),conditions:sortedUnique(input.conditions),limits:sortedUnique(input.limits)};
  return {...v,id:contentId('temporal_action',v)};
}
export interface FinalLinkedRelation {
  scopeId:string;
  layerIds:readonly string[];
  left:FinalMethod;
  right:FinalMethod;
  leftActionId:string;
  rightActionId:string;
  relation:Exclude<FinalRelation,'withheld'>;
  certainty:FinalCertainty;
  evidence:readonly string[];
  conditions:readonly string[];
  rootIds:readonly string[];
  settlementIds:readonly string[];
  sourceLayerIds:readonly string[];
  basis:'existing_tongguan_relation'|'existing_tongguan_side_effect'|'explicit_domain_dependency';
}
export interface FinalRelationEdge {
  id:string;
  left:FinalMethod;
  right:FinalMethod;
  actionIds:readonly string[];
  targetKeys:readonly string[];
  relation:Exclude<FinalRelation,'withheld'>;
  certainty:FinalCertainty;
  type:'same_target'|'shared_function'|'dependency'|'separate_targets'|'upstream_link';
  eventKeys:readonly string[];
  rootIds:readonly string[];
  settlementIds:readonly string[];
  sourceLayerIds:readonly string[];
  claimIds:readonly string[];
  sourceRefs:readonly string[];
  factRefs:readonly string[];
  conditions:readonly string[];
  evidence:readonly string[];
}
const active=(a:FinalAction)=>a.direction==='increase'||a.direction==='decrease';
const independent=(a:FinalAction)=>a.claimId.length>0&&a.sourceRefs.length>0&&a.factRefs.length>0&&a.evidence.length>0;
const confirmed=(a:FinalAction)=>a.certainty==='confirmed'&&independent(a)&&active(a)&&a.purpose!=='unknown'&&a.eventKeys.length>0;
const distinctClaims=(a:FinalAction,b:FinalAction)=>a.claimId!==b.claimId&&a.method!==b.method;
export function classifyFinalTemporalRelations(scopeId:string,layerIds:readonly string[],eligible:boolean,inputs:readonly FinalAction[],links:readonly FinalLinkedRelation[]=[]){
  const actions=[...new Map(inputs.filter(a=>a.scopeId===scopeId&&sameScope(a.layerIds,layerIds)).map(a=>[a.id,a])).values()].sort((a,b)=>a.id.localeCompare(b.id));
  const lookup=new Map(actions.map(a=>[a.id,a]));
  const edges=new Map<string,FinalRelationEdge>();
  function add(a:FinalAction,b:FinalAction,relation:FinalRelationEdge['relation'],certainty:FinalCertainty,type:FinalRelationEdge['type'],evidence:readonly string[],conditions:readonly string[],eventKeys:readonly string[],rootIds:readonly string[],settlementIds:readonly string[],sourceLayerIds:readonly string[]){
    const [left,right]=[a,b].sort((x,y)=>FINAL_METHODS.indexOf(x.method)-FINAL_METHODS.indexOf(y.method));
    const actionIds=sortedUnique([a.id,b.id]),targetKeys=sortedUnique([a.targetKey,b.targetKey]);
    const id=contentId('temporal_relation',{scopeId,actionIds,relation});
    const old=edges.get(id);
    edges.set(id,{id,left:left!.method,right:right!.method,actionIds,targetKeys,relation,certainty,
      type:old?.type??type,eventKeys:sortedUnique([...(old?.eventKeys??[]),...eventKeys]),
      rootIds:sortedUnique([...(old?.rootIds??[]),...rootIds]),settlementIds:sortedUnique([...(old?.settlementIds??[]),...settlementIds]),
      sourceLayerIds:sortedUnique([...(old?.sourceLayerIds??[]),...sourceLayerIds]),claimIds:sortedUnique([a.claimId,b.claimId]),
      sourceRefs:sortedUnique([...a.sourceRefs,...b.sourceRefs]),factRefs:sortedUnique([...a.factRefs,...b.factRefs]),
      conditions:sortedUnique([...(old?.conditions??[]),...a.conditions,...b.conditions,...a.limits,...b.limits,...conditions]),
      evidence:sortedUnique([...(old?.evidence??[]),...a.evidence,...b.evidence,...evidence])});
  }
  if(eligible){
    const moving=actions.filter(a=>active(a)&&a.certainty!=='withheld'&&independent(a));
    for(let i=0;i<moving.length;i++)for(let j=i+1;j<moving.length;j++){
      const a=moving[i]!,b=moving[j]!;
      if(!distinctClaims(a,b))continue;
      const events=intersect(a.eventKeys,b.eventKeys),roots=intersect(a.rootIds,b.rootIds),settlements=intersect(a.settlementIds,b.settlementIds),sources=intersect(a.sourceLayerIds,b.sourceLayerIds);
      const sameTarget=a.targetKey===b.targetKey;
      const shared=events.length>0&&a.direction===b.direction;
      const dependency=a.dependencyKeys.includes(b.targetKey)||b.dependencyKeys.includes(a.targetKey);
      const both=confirmed(a)&&confirmed(b);
      if(shared&&both){
        if(a.purpose!==b.purpose)add(a,b,'actual_opposition','confirmed',sameTarget?'same_target':'shared_function',['동일 기능 변화의 실제 근거를 두 독립 목적이 반대 방향으로 평가합니다.'],[],events,roots,settlements,sources);
        else if(sameTarget)add(a,b,'common_direction','confirmed','same_target',['같은 대상·기능·방향을 관찰한 하나의 작용입니다.'],[],events,roots,settlements,sources);
        else if(a.purpose==='supports'&&b.purpose==='supports')add(a,b,'complementary','confirmed','shared_function',['동일 실제 기능 근거가 서로 다른 확인된 작용 대상을 지원합니다.'],[],events,roots,settlements,sources);
      }else if(both&&sameTarget&&a.direction!==b.direction&&a.purpose!==b.purpose){
        add(a,b,'actual_opposition','confirmed','same_target',['같은 대상에서 서로 반대인 두 실제 기능 변화가 확인됩니다. 순서 및 우세는 확정하지 않습니다.'],[],sortedUnique([...a.eventKeys,...b.eventKeys]),sortedUnique([...a.rootIds,...b.rootIds]),sortedUnique([...a.settlementIds,...b.settlementIds]),sortedUnique([...a.sourceLayerIds,...b.sourceLayerIds]));
      }else if(sameTarget||shared||dependency){
        add(a,b,'conditional_coexistence','conditional',sameTarget?'same_target':dependency?'dependency':'shared_function',
          ['같은 대상 또는 직접 연결이 있으나 독립 효력·방향의 확정 근거가 부족합니다.'],
          ['양쪽 실제 경로와 효력 및 작용 방향의 확인 필요'],events,roots,settlements,sources);
      }
    }
    for(const link of links){
      if(link.scopeId!==scopeId||!sameScope(link.layerIds,layerIds))continue;
      const a=lookup.get(link.leftActionId),b=lookup.get(link.rightActionId);
      if(!a||!b||a.method!==link.left||b.method!==link.right||!distinctClaims(a,b)||!independent(a)||!independent(b)||!active(a)||!active(b)||a.certainty==='withheld'||b.certainty==='withheld')continue;
            const sharedRoots=intersect(intersect(a.rootIds,b.rootIds),link.rootIds);
      const sharedSources=intersect(intersect(a.sourceLayerIds,b.sourceLayerIds),link.sourceLayerIds);
      const exactTargetSettlement=intersect(b.settlementIds,link.settlementIds);
      const sharedSettlements=intersect(a.settlementIds,exactTargetSettlement);
      const sameEvent=intersect(a.eventKeys,b.eventKeys).length>0;
      const hasProof=sharedRoots.length+sharedSources.length+sharedSettlements.length>0||
        link.basis==='existing_tongguan_side_effect'&&exactTargetSettlement.length>0;
      const directionCompatible=link.relation==='actual_opposition'?a.purpose!==b.purpose:
        link.relation==='complementary'?a.purpose==='supports'&&b.purpose==='supports':
        link.relation==='common_direction'?a.purpose===b.purpose&&a.direction===b.direction&&sameEvent:true;
      const actual=link.certainty==='confirmed'&&confirmed(a)&&confirmed(b)&&hasProof&&directionCompatible&&link.evidence.length>0;
      const relation=actual?link.relation:'conditional_coexistence';
      add(a,b,relation,actual&&relation!=='conditional_coexistence'?'confirmed':'conditional','upstream_link',link.evidence,link.conditions,
        intersect(a.eventKeys,b.eventKeys),link.rootIds,link.settlementIds,link.sourceLayerIds);
    }
    // Only a bounded conditional statement for genuinely distinct, independently
    // effective targets. No cross product of unrelated candidate paths.
    for(let i=0;i<FINAL_METHODS.length;i++)for(let j=i+1;j<FINAL_METHODS.length;j++){
      const left=FINAL_METHODS[i]!,right=FINAL_METHODS[j]!;
      if([...edges.values()].some(e=>e.left===left&&e.right===right))continue;
      const a=moving.find(a=>a.method===left&&confirmed(a)&&a.purpose==='supports');
      const b=moving.find(b=>b.method===right&&confirmed(b)&&b.purpose==='supports'&&a?.targetKey!==b.targetKey);
      if(a&&b&&distinctClaims(a,b))add(a,b,'conditional_coexistence','conditional','separate_targets',['각각의 독립 대상 지원은 확인되었지만 상호 의존·상반 또는 양립의 전체 조건은 미확정입니다.'],['공통 기간의 다른 제약 및 직접 관계 검토 필요'],[],[],[],[]);
    }
  }
    const resolvedPairs=new Set([...edges.values()].filter(e=>e.certainty==='confirmed').map(e=>e.actionIds.join('|')));
  const relations=[...edges.values()].filter(e=>e.certainty==='confirmed'||!resolvedPairs.has(e.actionIds.join('|'))).sort((a,b)=>a.id.localeCompare(b.id));
  const pairSummaries=FINAL_METHODS.flatMap((left,i)=>FINAL_METHODS.slice(i+1).map(right=>{
    const own=relations.filter(e=>e.left===left&&e.right===right);
    const categories=sortedUnique(own.map(e=>e.relation)) as FinalRelation[];
    return {left,right,categories:categories.length?categories:['withheld' as const],relationIds:own.map(e=>e.id),
      reason:own.length?'직접 확인된 관계만 보존하며 다른 쌍으로 전이하지 않습니다.':eligible?'비교 가능한 실제 작용 근거 부족':'시간 구간 비교 불가'};
  }));
  // Group only exactly the same target/event/direction/purpose. Pairwise links
  // are never used as a transitive closure for complementary relationships.
  const groupMap=new Map<string,{targetKey:string;eventKey:string;direction:FinalDirection;purpose:FinalPurpose;actionIds:string[]}>();
  if(eligible)for(const a of actions.filter(confirmed))for(const eventKey of a.eventKeys){
    const k=JSON.stringify([a.targetKey,eventKey,a.direction,a.purpose]);
    const group=groupMap.get(k)??{targetKey:a.targetKey,eventKey,direction:a.direction,purpose:a.purpose,actionIds:[]};
    group.actionIds.push(a.id);groupMap.set(k,group);
  }
  const commonGroups=[...groupMap.values()].flatMap(g=>{
        const candidates=g.actionIds.map(id=>lookup.get(id)!);
    const members=candidates.filter(a=>!candidates.some(b=>b.method!==a.method&&b.claimId===a.claimId));
    const methods=FINAL_METHODS.filter(m=>members.some(a=>a.method===m));
    const claimIds=sortedUnique(members.map(a=>a.claimId));
    if(methods.length<2||claimIds.length<2)return [];
    return [{...g,id:contentId('temporal_common',{scopeId,targetKey:g.targetKey,eventKey:g.eventKey,direction:g.direction,purpose:g.purpose}),
      actionIds:sortedUnique(members.map(a=>a.id)),methods,claimIds,physicalEffectMultiplicity:1 as const}];
  }).sort((a,b)=>a.id.localeCompare(b.id));
  return {actions,relations,pairSummaries,commonGroups};
}
