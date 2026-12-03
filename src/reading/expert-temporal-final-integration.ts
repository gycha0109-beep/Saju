import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { ExpertTemporalPillarLayerV1, ExpertTemporalStemSettlementOverlayResultV1 } from './expert-temporal-integrated-yongshin.js';
import { intersectTemporalLayers, type TemporalActualEffects } from './expert-temporal-actual-effects.js';
import { collectDomainRecords, type TongguanMethodInputs } from './expert-temporal-tongguan-interactions.js';
import type { TemporalTongguanEffects } from './expert-temporal-tongguan-effects.js';
import { FINAL_METHODS, classifyFinalTemporalRelations, contentId, effectDirection, finalAction, intersect, sameScope, sortedUnique,
  type FinalAction, type FinalActionInput, type FinalCertainty, type FinalDirection, type FinalLinkedRelation, type FinalMethod, type FinalPurpose } from './expert-temporal-final-relations.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type ActualPath=TemporalActualEffects['methods'][number]['paths'][number];
type ScopeInterval=ReturnType<typeof intersectTemporalLayers>;
const METHOD={id:'M-TEMPORAL-FINAL-INTEGRATION',version:'1.0.0-research'} as const;
const PUBLICATION={id:'M-TEMPORAL-METHOD-RESULT-REFERENCE',version:'1.0.0-research'} as const;
const order={lost:0,impaired:1,constrained:2,preserved:3} as const;
const moving=(d:FinalDirection)=>d==='increase'||d==='decrease';
const purpose=(direction:ActualPath['direction'],change:FinalDirection):FinalPurpose=>
  direction==='counterevidence'||!moving(change)?'unknown':(direction==='favorable')===(change==='increase')?'supports':'constrains';
const keyFor=(p:{slot:string;channel:string;stem:string})=>p.slot+':'+(p.channel==='visible_stem'||p.channel==='stem'?'stem':'branch')+':'+p.stem;
export interface FinalTemporalInputs extends TongguanMethodInputs {
  actual:TemporalActualEffects|null;
  tongguan:TemporalTongguanEffects|null;
  settlement:ExpertTemporalStemSettlementOverlayResultV1;
}
export interface FinalTemporalScope {
  id:string;
  layerIds:readonly string[];
  periods:readonly {layerId:string;layer:string;periodKey:string;start?:string;endExclusive?:string}[];
  interval:ScopeInterval;
  comparisonEligible:boolean;
}
interface Publication {claim:InterpretationClaim;index:EvidenceIndexEntry}
export interface FinalMethodView {
  method:FinalMethod;
  baselineClaimId:string;
  baselineStatus:string;
  temporalClaimId:string|null;
  state:string;
  sourceRefs:readonly string[];
  factRefs:readonly string[];
  holds:readonly string[];
  available:boolean;
}
export interface FinalConstraint {
  id:string;
  method:FinalMethod;
  claimId:string;
  kind:string;
  targetKeys:readonly string[];
  state:string;
  certainty:FinalCertainty;
  evidence:readonly string[];
  conditions:readonly string[];
}
export interface FinalHold {
  code:string;
  method:FinalMethod|null;
  targetKeys:readonly string[];
  evidence:readonly string[];
}
function makePublication(scenario:Scenario,scope:FinalTemporalScope,type:string,subject:string,value:unknown,sourceRefs:readonly string[],factRefs:readonly string[],upstream:readonly string[],final=false):Publication{
  const baseline=scenario.integratedYongshin.claim;
  const methodologyRef=final?METHOD:PUBLICATION;
  const refs=sortedUnique(sourceRefs),facts=sortedUnique(factRefs),upstreamClaimRefs=sortedUnique(upstream);
  const claimId=contentId(final?'expert_temporal_final':'expert_temporal_method_reference',{snapshotId:baseline.snapshotId,scenarioRef:baseline.scenarioRef,scopeId:scope.id,type,subject,value,refs,facts,upstreamClaimRefs});
  const ruleId=final?'expert-temporal-final-integration.v1':'expert-temporal-method-result-reference.v1';
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:baseline.snapshotId,
    ...(baseline.scenarioRef===undefined?{}:{scenarioRef:baseline.scenarioRef}),
    taxonomy:{tier:'T4',category:'yongshin',subcategory:final?'temporal_final_integration':'temporal_method_result_reference'},
    claimType:type,subject,predicate:final?'bounded_joint_function_relationships':'preserved_method_result_in_period',
    value,methodologyRef,sourceRefs:refs,factRefs:facts,upstreamClaimRefs,
    ruleRefs:[{ruleId,version:methodologyRef.version,evaluationId:claimId}],state:'active'};
  return {claim,index:{claimId,sourceRefs:refs,factRefs:facts,upstreamClaimRefs,methodologyRef,ruleRefs:claim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))}};
}
function methodViews(scenario:Scenario,scope:FinalTemporalScope,input:FinalTemporalInputs){
  const publications:Publication[]=[];
  const views:FinalMethodView[]=FINAL_METHODS.map(method=>{
    const baseline=scenario.integratedYongshin.methods.find(m=>m.method===method);
    const baselineClaimId=baseline?.claimId??scenario.integratedYongshin.claim.claimId;
    const parent=method==='geju'||method==='jonggyeok'?input.pattern:method==='fuyi'?input.fuyi:method==='tiaohou'?input.tiaohou:method==='bingyak'?input.bingyak:input.tongguan;
    const original=method==='geju'?input.pattern?.geju:method==='jonggyeok'?input.pattern?.jonggyeok:parent;
    if(!parent||!original||!sameScope(parent.layerIds,scope.layerIds))return {method,baselineClaimId,baselineStatus:baseline?.status??'withheld',
      temporalClaimId:null,state:'unavailable',sourceRefs:baseline?.sourceRefs??[],factRefs:baseline?.factRefs??[],holds:['해당 구간의 개별 시간 판정 근거 없음'],available:false};
    const sourceRefs=sortedUnique([...(baseline?.sourceRefs??[]),...original.sourceRefs]);
    const factRefs=sortedUnique([...(baseline?.factRefs??[]),...original.factRefs]);
    const existing=method==='bingyak'?input.bingyak:method==='tongguan'?input.tongguan:null;
    const originalHolds='holds' in original?original.holds:[];
    const state=method==='bingyak'&&input.bingyak?input.bingyak.summary.diseaseStateChange+'/'+input.bingyak.summary.rescueStateChange:
      method==='tongguan'&&input.tongguan?sortedUnique(input.tongguan.oppositionEffects.map(o=>o.chainEffect)).join('/')||'not_applicable':
      'state' in original?String(original.state):'withheld';
    const publication=existing?{claim:existing.claim,index:existing.index}:makePublication(scenario,scope,'TEMPORAL_'+method.toUpperCase()+'_RESULT_REFERENCE',method,
      {scopeId:scope.id,layerIds:scope.layerIds,result:original},sourceRefs,factRefs,
      [baselineClaimId,...(method==='geju'&&input.pattern?[input.pattern.geju.claimId]:[])]);
    if(!existing)publications.push(publication);
    return {method,baselineClaimId,baselineStatus:baseline?.status??'withheld',temporalClaimId:publication.claim.claimId,state,sourceRefs,factRefs,holds:sortedUnique([...(baseline?.holds??[]),...originalHolds]),available:true};
  });
  return {views,publications};
}
export function assessFinalTemporalIntegration(scenario:Scenario,layers:readonly ExpertTemporalPillarLayerV1[],input:FinalTemporalInputs) {
  const layerIds=sortedUnique(layers.map(l=>l.layerId));
  const periods=layers.map(l=>({layerId:l.layerId,layer:l.layer,periodKey:l.periodKey,
    ...(l.startLocalDateTime===undefined?{}:{start:l.startLocalDateTime}),
    ...(l.endExclusiveLocalDateTime===undefined?{}:{endExclusive:l.endExclusiveLocalDateTime})})).sort((a,b)=>a.layerId.localeCompare(b.layerId));
  const interval=intersectTemporalLayers(layers);
  const scope:FinalTemporalScope={id:contentId('temporal_final_scope',{snapshotId:scenario.integratedYongshin.claim.snapshotId,scenarioRef:scenario.scenarioRef,periods,interval}),
    layerIds,periods,interval,comparisonEligible:interval.status==='overlap'&&input.actual!==null&&input.actual.complete&&sameScope(input.actual.layerIds,layerIds)&&layerIds.length===layers.length};
  const {views,publications}=methodViews(scenario,scope,input);
  const actual=input.actual;
  const actions:FinalAction[]=[];
  const links:FinalLinkedRelation[]=[];
  const constraintMap=new Map<string,FinalConstraint>();
  const holds:FinalHold[]=[];
  function add(method:FinalMethod,targetKey:string,role:string,state:string,direction:FinalDirection,aim:FinalPurpose,certainty:FinalCertainty,
    e:{rootIds?:readonly string[];settlementIds?:readonly string[];sourceLayerIds?:readonly string[];relationIds?:readonly string[];dependencyKeys?:readonly string[];eventKeys?:readonly string[];evidence?:readonly string[];conditions?:readonly string[];limits?:readonly string[]}={}){
    const view=views.find(v=>v.method===method)!;
    if(!view.temporalClaimId)return;
    const rootIds=sortedUnique(e.rootIds??[]),settlementIds=sortedUnique(e.settlementIds??[]);
    const roots=actual?.roots.filter(r=>rootIds.includes(r.id))??[];
    const activeRoots=roots.filter(r=>effectDirection(r.state)===direction&&moving(direction));
    const exactSettlements=input.settlement.observations.filter(o=>settlementIds.includes(o.baseSettlementId)&&[o.controller,o.controlled].some(p=>
      p.changed&&targetKey===p.pillar+':stem:'+p.stem&&moving(direction)&&
      (order[p.after]>order[p.before]?'increase':order[p.after]<order[p.before]?'decrease':'unknown')===direction));
    const eventKeys=sortedUnique([...(e.eventKeys??[]),...activeRoots.map(r=>'root:'+r.id+':'+direction),
      ...exactSettlements.map(o=>'settlement:'+o.baseSettlementId+':'+targetKey+':'+direction)]);
    const sourceLayerIds=sortedUnique([...(e.sourceLayerIds??[]),...activeRoots.flatMap(r=>r.supportLayerIds),
      ...exactSettlements.flatMap(o=>layers.filter(l=>o.sourcePeriodKeys.includes(l.periodKey)).map(l=>l.layerId))].filter(id=>layerIds.includes(id)));
    const valid=scope.comparisonEligible&&view.sourceRefs.length>0&&view.factRefs.length>0;
    const finalCertainty=certainty==='withheld'||!valid?'withheld':certainty==='confirmed'&&(!moving(direction)||eventKeys.length>0)?'confirmed':'conditional';
    const a:FinalActionInput={method,scopeId:scope.id,layerIds,targetKey,role,state,direction,purpose:aim,certainty:finalCertainty,eventKeys,
      rootIds,settlementIds,sourceLayerIds,relationIds:sortedUnique([...(e.relationIds??[]),...roots.flatMap(r=>r.relationIds)]),dependencyKeys:e.dependencyKeys??[],
      claimId:view.temporalClaimId,sourceRefs:sortedUnique([...view.sourceRefs,...roots.flatMap(r=>r.sourceRefs)]),factRefs:view.factRefs,
      evidence:sortedUnique([...(e.evidence??[]),...roots.map(r=>r.reason),...exactSettlements.map(o=>'기존 천간 기능 결산: '+o.baseSettlementId)]),
      conditions:e.conditions??[],limits:e.limits??[]};
    const value=finalAction(a);actions.push(value);return value;
  }
  function constraint(method:FinalMethod,kind:string,targetKeys:readonly string[],state:string,certainty:FinalCertainty,evidence:readonly string[],conditions:readonly string[]=[]){
    const claimId=views.find(v=>v.method===method)?.temporalClaimId;
    if(!claimId)return;
    const v={method,claimId,kind,targetKeys:sortedUnique(targetKeys),state,certainty:scope.comparisonEligible?certainty:'withheld' as const,evidence:sortedUnique(evidence),conditions:sortedUnique(conditions)};
    const id=contentId('temporal_constraint',{scopeId:scope.id,...v});constraintMap.set(id,{id,...v});
  }
  function hold(code:string,method:FinalMethod|null,targetKeys:readonly string[],evidence:readonly string[]){
    holds.push({code,method,targetKeys:sortedUnique(targetKeys),evidence:sortedUnique(evidence)});
  }
  if(!scope.comparisonEligible)hold(interval.status!=='overlap'?'period_not_comparable':'actual_evidence_unavailable',null,[],['공통 시간 구간 또는 실제 작용 범위·원국 완전성 미확인']);
  for(const v of views){
    if(!v.available||v.state==='withheld'||v.state.includes('withheld'))hold('method_withheld',v.method,[],v.holds.length?v.holds:['개별 방법론 판단 유보']);
    if(v.holds.length)hold('method_conditions',v.method,[],v.holds);
  }
  if(actual&&sameScope(actual.layerIds,layerIds)){
    const dependencies=new Map<string,string[]>();
    const depend=(method:FinalMethod,a:string,b:string)=>{const key=method+'|'+a;if(a!==b)dependencies.set(key,sortedUnique([...(dependencies.get(key)??[]),b]));};
    if(input.pattern&&sameScope(input.pattern.layerIds,layerIds))for(const r of input.pattern.geju.routes){
      for(const s of [...r.supporting,...r.opposing])depend('geju',r.helper.key,s.key);
    }
    if(input.fuyi&&sameScope(input.fuyi.layerIds,layerIds))for(const r of input.fuyi.regulationRoutes)for(const t of r.targets)depend('fuyi',r.path.key,t.key);
    if(input.bingyak&&sameScope(input.bingyak.layerIds,layerIds))for(const m of input.bingyak.medicineEffects)for(const d of input.bingyak.diseaseEffects.filter(d=>m.diseaseIds.includes(d.diseaseId)))
      for(const p of m.pathEffects)for(const q of [...d.sourcePathEffects,...d.targetPathEffects,...d.blockerPathEffects])depend('bingyak',keyFor(p),keyFor(q));
    // Reuse the existing independent method path extractor used by Tongguan.
    for(const method of FINAL_METHODS.filter(m=>m!=='tongguan')){
      const domain=collectDomainRecords(method,input,layerIds,actual);
      if(!domain.valid)continue;
      const candidates=actual.methods.find(m=>m.method===method)?.paths??[];
      for(const r of domain.records){
        const direction=effectDirection(r.state);
        const directionMatches=(p:ActualPath)=>p.direction===r.direction||
          method==='bingyak'&&r.role.startsWith('bingyak_disease:')&&r.direction==='unfavorable'&&
          p.direction==='counterevidence'&&(p.role.startsWith('disease_source:')||p.role==='disease_blocker');
        const matches=candidates.filter(p=>p.key===r.key&&directionMatches(p)&&effectDirection(p.state)===direction&&
          (intersect(p.rootIds,r.rootIds).length>0||intersect(p.settlementIds,r.settlementIds).length>0));
        const confirmedPath=matches.find(p=>p.certainty==='confirmed'&&!p.unresolved&&p.baselineState==='effective');
        const p=confirmedPath??matches[0];
        const rootIds=p?intersect(p.rootIds,r.rootIds):r.rootIds,settlementIds=p?intersect(p.settlementIds,r.settlementIds):r.settlementIds;
        // A domain-only path may be compared when its independent conclusion
        // and exact local physical root verdict agree. This does not upgrade
        // an explicitly conditional or unresolved integrated candidate.
        const targetRoots=actual.roots.filter(root=>rootIds.includes(root.id)&&
          (r.key===root.slot+':branch:'+root.stem||r.key===root.slot+':branch:'+root.branch||
            root.exposedSlots.some(slot=>r.key===slot+':stem:'+root.stem)));
        const physicalProof=moving(direction)&&targetRoots.some(root=>effectDirection(root.state)===direction)&&
          targetRoots.every(root=>root.state!=='withheld'&&(!moving(effectDirection(root.state))||effectDirection(root.state)===direction));
        const explicitCandidate=candidates.some(p=>p.key===r.key&&directionMatches(p));
        const certainty:FinalCertainty=r.state==='withheld'||p?.unresolved?'withheld':
          r.confirmed&&(confirmedPath||!explicitCandidate&&physicalProof)?'confirmed':'conditional';
        add(method,r.key,r.role,r.state,direction,purpose(r.direction,direction),certainty,{rootIds,settlementIds,
          dependencyKeys:dependencies.get(method+'|'+r.key)??[],evidence:r.evidence,conditions:p?.conditions??[],limits:p?.risks??[]});
      }
      // Preserve actual paths for which the independent domain could not make
      // a matching conclusion, without granting them confirmation.
      for(const p of candidates.filter(p=>!domain.records.some(r=>r.key===p.key&&(r.direction===p.direction||method==='bingyak'&&r.role.startsWith('bingyak_disease:')&&r.direction==='unfavorable'&&p.direction==='counterevidence'&&(p.role.startsWith('disease_source:')||p.role==='disease_blocker'))&&effectDirection(p.state)===effectDirection(r.state)))){
        if(p.state==='unchanged')continue;
        const direction=effectDirection(p.state);
        add(method,p.key,p.role,p.state,direction,purpose(p.direction,direction),p.unresolved||p.state==='withheld'?'withheld':'conditional',
          {rootIds:p.rootIds,settlementIds:p.settlementIds,dependencyKeys:dependencies.get(method+'|'+p.key)??[],evidence:[p.action],conditions:p.conditions,
          limits:[...p.risks,'독립 방법론의 동일 기능 판정 근거 미확정']});
      }
    }
    const incoming=(layerId:string,stem:string)=>actual.newRootRoutes.find(r=>r.layerId===layerId&&r.stem===stem);
    function timeAction(method:FinalMethod,layerId:string,stem:string,role:string,state:string,aim:FinalPurpose,certainty:FinalCertainty,evidence:readonly string[],targetKey?:string){
      const route=incoming(layerId,stem);
      if(!layerIds.includes(layerId))return;
      const direction:FinalDirection='increase';
      return add(method,targetKey??layerId+':stem:'+stem,role,state,direction,aim,certainty,{sourceLayerIds:[layerId],
        eventKeys:route?['temporal:'+layerId+':stem:'+stem+':increase']:[],evidence,
        conditions:['현재 공통 구간의 실제 통근 및 대상 연결'],limits:certainty==='confirmed'?[]:['신규 경로의 전체 효력은 확정하지 않습니다.']});
    }
    if(input.pattern&&sameScope(input.pattern.layerIds,layerIds)){
      const g=input.pattern.geju,j=input.pattern.jonggyeok;
      for(const r of g.routes)if(r.state==='limited'||r.state==='countered'||r.state==='withheld'||r.state==='baseline_conditional')
        constraint('geju','pattern_rescue_condition',[r.helper.key,...r.opposing.map(p=>p.key)],r.state,'conditional',[r.basis,r.action],['구응 경로·격 성립 조건의 별도 확인']);
      if(g.state==='break_candidate'||g.state==='rescue_candidate')constraint('geju','pattern_transition_candidate',g.coreChanges.map(p=>p.key),g.state,'conditional',['기존 격의 기능 경로 변화 후보']);
      if(g.rescue.temporalState==='rescue_candidate'||g.rescue.temporalState==='baseline_and_temporal_rescue_candidate')constraint('geju','rescue_candidate',g.removedBreakFactors.map(p=>p.pathKey),g.rescue.temporalState,'conditional',['기존 손상 경로 약화에 따른 구응 후보']);
      for(const r of g.newBreakFactors)constraint('geju','structural_contact_candidate',r.nodes,r.effect,'conditional',[r.contactId,r.kind],['관계의 실제 기능 손상은 별도 확인']);
      for(const r of j.targetSupportRoutes){
        const supported=j.baseline.status==='established'&&j.pathChanges.some(p=>r.natalStemSlots.includes(p.slot)&&j.targetRoles.includes(p.role)&&p.baselineState==='effective'&&effectDirection(p.state)==='increase'&&
          p.rootIds.some(id=>actual.roots.some(root=>root.id===id&&root.supportLayerIds.includes(r.layerId)&&effectDirection(root.state)==='increase')));
        timeAction('jonggyeok',r.layerId,r.stem,'jonggyeok_target:'+r.role,supported?'strengthened':'formed_candidate','supports',supported?'confirmed':'conditional',[j.targetForceState,r.role]);
      }
      for(const r of j.counterRoutes)if(j.baseline.type!==undefined){
        timeAction('jonggyeok',r.layerId,r.stem,'jonggyeok_counter:'+r.role,'conditional_candidate','constrains','conditional',[j.purityState,r.role]);
        constraint('jonggyeok','target_purity_constraint',[r.layerId+':stem:'+r.stem],j.purityState,'conditional',[r.role,'목표 기세·순수성의 반대 경로 후보']);
      }
      if(j.targetForceState==='weakened'||j.targetForceState==='mixed')constraint('jonggyeok','target_force_condition',j.pathChanges.map(p=>p.id),j.targetForceState,'conditional',[j.purityState]);
    }
    if(input.fuyi&&sameScope(input.fuyi.layerIds,layerIds)){
      for(const r of input.fuyi.newActions)timeAction('fuyi',r.layerId,r.stem,r.kind,'conditional_candidate',r.balanceEffect==='toward_balance'?'supports':r.balanceEffect==='away_from_balance'?'constrains':'unknown','conditional',[r.balanceEffect,r.note]);
      for(const r of input.fuyi.regulationRoutes)if(r.state==='withheld'||effectDirection(r.state)==='decrease')constraint('fuyi','regulation_condition',[r.path.key,...r.targets.map(t=>t.key)],r.state,'conditional',[r.action,r.causeEffect],r.conditions);
    }
    if(input.tiaohou&&sameScope(input.tiaohou.layerIds,layerIds)){
      for(const r of input.tiaohou.newRoutes)timeAction('tiaohou',r.layerId,r.stem,'tiaohou_'+r.kind+':'+r.need,r.state,r.effect==='toward_need'?'supports':'unknown',
        r.state==='formed'&&r.certainty==='confirmed'&&incoming(r.layerId,r.stem)?'confirmed':'conditional',[r.need,r.reason]);
      for(const p of input.tiaohou.supportPathDamage)constraint('tiaohou','climate_support_condition',[p.key],p.state,p.certainty,[p.need,p.effect,...p.notes]);
    }
    if(input.bingyak&&sameScope(input.bingyak.layerIds,layerIds)){
      const b=input.bingyak;
      for(const r of b.newDiseaseCandidates){
        const p=b.temporalPaths.find(p=>p.id===r.sourcePathId);
        const target=scenario.bingyakUse.paths.find(p=>p.id===r.targetPathId);
        if(p)timeAction('bingyak',p.layerId,p.stem,'bingyak_new_disease:'+r.id,'conditional_candidate','constrains','conditional',r.evidence,target?keyFor(target):r.targetPathId);
        constraint('bingyak','new_disease_candidate',[r.targetPathId,r.sourcePathId],r.kind,'conditional',r.evidence);
      }
      for(const r of b.newMedicineCandidates)for(const p of b.temporalPaths.filter(p=>r.temporalPathIds.includes(p.id)&&p.channel==='visible_stem')){
        if(r.connectedNatalSlots.length===0&&r.state!=='formed_candidate')continue;
        timeAction('bingyak',p.layerId,p.stem,'bingyak_medicine:'+r.id,r.state,'supports','conditional',r.evidence);
      }
      for(const r of b.postResolutionRisks)constraint('bingyak','medicine_side_effect',[...('diseaseId' in r&&r.diseaseId?[r.diseaseId]:[]),...('medicineId' in r&&r.medicineId?[r.medicineId]:[])],
        r.state,'conditional',[r.explanation,...r.evidence]);
      for(const r of b.rescueEffects)if(!['maintained','strengthened'].includes(r.state))constraint('bingyak','rescue_condition',[r.diseaseId,...r.baselineMedicineIds],r.state,'conditional',r.evidence);
    }
    if(input.tongguan&&sameScope(input.tongguan.layerIds,layerIds)){
      const t=input.tongguan;
      for(const o of t.oppositionEffects){
        const endpointKeys=o.endpointEffects.filter(p=>p.stem!==undefined).map(p=>keyFor({slot:p.slot,channel:p.channel,stem:p.stem!}));
        for(const c of o.candidates){
          const p=c.pathEffect;
          if(!p?.stem)continue;
          const direction=effectDirection(c.state),key=keyFor({slot:p.slot,channel:p.channel,stem:p.stem});
          add('tongguan',key,'mediation:'+o.oppositionId,c.state,direction,moving(direction)?direction==='increase'?'supports':'constrains':'unknown',
            c.chainCertainty==='local_path_evidence'&&c.baselineState==='established'&&c.sourceConnection&&c.targetConnection&&c.state!=='recovery_candidate'?'confirmed':c.state==='withheld'?'withheld':'conditional',
            {rootIds:p.rootIds,settlementIds:p.settlementIds,sourceLayerIds:p.supportingLayerIds,relationIds:p.relationIds,dependencyKeys:endpointKeys,evidence:c.evidence,conditions:c.conditions,
              limits:c.chainEffect==='conditional'?['중간 경로 국소 효력과 전체 양단 연결을 구분']:[]});
        }
        for(const c of o.newCandidates.filter(c=>c.state==='formed_candidate')){
          const p=t.temporalPaths.find(p=>p.id===c.pathId);
          if(!p||p.channel!=='visible_stem')continue;
          const localRoots=actual.roots.filter(r=>c.rootEvidenceIds.includes(r.id)&&r.supportLayerIds.includes(p.layerId)&&effectDirection(r.state)==='increase');
          add('tongguan',p.id,'mediation_candidate:'+o.oppositionId,c.state,'increase','supports','conditional',
            {rootIds:c.rootEvidenceIds,sourceLayerIds:[p.layerId],dependencyKeys:endpointKeys,evidence:c.evidence,conditions:['양쪽 생조 연결과 대립 완화는 별도 판정']});
          if(localRoots.length)timeAction('tongguan',p.layerId,p.stem,'mediation_local_support:'+o.oppositionId,'strengthened','supports','confirmed',
            [...c.evidence,...localRoots.map(r=>r.reason)],p.id);
        }
        if(o.state!=='maintained'&&o.state!=='strengthened')constraint('tongguan','mediation_chain_condition',[o.oppositionId,...endpointKeys],o.chainEffect,'conditional',o.evidence);
      }
      for(const o of t.oppositionEffects){const withheld=o.newCandidates.filter(c=>c.state==='conditional_candidate');if(withheld.length)constraint('tongguan','unresolved_new_mediation',withheld.map(c=>c.pathId),'conditional_candidate','conditional',['새 중간 오행의 양단 연결·실제 근 또는 관계 조건이 부족합니다.']);}
      for(const r of t.newSideEffects)constraint('tongguan','mediation_side_effect',[r.mediatorPathId,r.targetKey],r.state,'conditional',r.evidence,
        ['부수 작용의 명식 전체 유불리는 확정하지 않습니다.']);
      for(const r of t.overconcentrationCandidates)constraint('tongguan','mediator_concentration',[r.mediatorPathId],r.state,'conditional',r.evidence);
      // Reuse bounded Tongguan relation decisions only with their own matching
      // independent action records and the same scope. Do not use pair summary
      // as evidence for a new relation.
      const tongActions=(id:string,oppositionId:string)=>actions.filter(a=>a.method==='tongguan'&&a.role.endsWith(':'+oppositionId)&&
        (a.targetKey===id||id.replace(':visible_stem:',':stem:').replace(':hidden_stem:',':branch:')===a.targetKey));
      function link(a:FinalAction,b:FinalAction,relation:FinalLinkedRelation['relation'],certainty:FinalCertainty,evidence:readonly string[],
        roots:readonly string[],settlements:readonly string[],sources:readonly string[],basis:FinalLinkedRelation['basis']){
        links.push({scopeId:scope.id,layerIds,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,relation,certainty,evidence,
          conditions:[],rootIds:roots,settlementIds:settlements,sourceLayerIds:sources,basis});
      }
      for(const r of t.methodRelationships){
        for(const m of r.matchedEffects){
          if(!sameScope(m.layerIds,layerIds))continue;
          for(const a of tongActions(m.tongguanPathId,m.oppositionId))for(const b of actions.filter(a=>a.method===r.right&&a.targetKey===m.pathKey&&a.direction===effectDirection(m.otherState)&&
            (intersect(a.rootIds,m.rootIds).length>0||intersect(a.settlementIds,m.settlementIds).length>0||intersect(a.sourceLayerIds,m.supportLayerIds).length>0))){
            link(a,b,m.relation,m.certainty,m.evidence,m.rootIds,m.settlementIds,m.supportLayerIds,'existing_tongguan_relation');
          }
        }
        for(const m of r.linkedTemporalEffects){
          if(!sameScope(m.layerIds,layerIds))continue;
          for(const a of tongActions(m.tongguanPathId,m.oppositionId))for(const b of actions.filter(a=>a.method===r.right&&a.role===m.role&&a.sourceLayerIds.includes(m.layerId)))
            link(a,b,m.relation,m.certainty,m.evidence,[],[],[m.layerId],'existing_tongguan_relation');
        }
      }
      for(const r of t.newSideEffects.filter(r=>r.state==='local_constraint_observed'))for(const m of r.affectedMethods.filter(m=>m.observedLocalChange)){
        for(const a of tongActions(r.mediatorPathId,r.oppositionId).filter(a=>a.purpose==='supports'))for(const b of actions.filter(a=>a.method===m.method&&a.targetKey===r.targetKey&&a.purpose==='constrains'&&intersect(a.settlementIds,r.settlementIds).length>0))
          link(a,b,'actual_opposition','confirmed',r.evidence,[],r.settlementIds,a.sourceLayerIds,'existing_tongguan_side_effect');
      }
    }
    function domainLink(method:FinalMethod,from:string,to:string,rolePrefix:string,evidence:readonly string[]){
      const left=actions.filter(a=>a.method===method&&a.targetKey===from&&a.role.startsWith(rolePrefix)&&a.certainty==='confirmed'&&a.purpose==='supports');
      const right=actions.filter(a=>a.method!==method&&a.targetKey===to&&a.certainty==='confirmed'&&a.purpose==='supports');
      for(const a of left)for(const b of right){
        const roots=intersect(a.rootIds,b.rootIds),settlements=intersect(a.settlementIds,b.settlementIds),sources=intersect(a.sourceLayerIds,b.sourceLayerIds);
        if(!intersect(a.eventKeys,b.eventKeys).length&&!sources.length)continue;
        links.push({scopeId:scope.id,layerIds,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,
          relation:'complementary',certainty:'confirmed',evidence,conditions:['기존 독립 방법론에서 성립한 연결의 국소 근거에 한정'],
          rootIds:roots,settlementIds:settlements,sourceLayerIds:sources,basis:'explicit_domain_dependency'});
      }
    }
    if(input.pattern&&sameScope(input.pattern.layerIds,layerIds)){
      for(const r of input.pattern.geju.routes.filter(r=>r.completed&&!r.balancePending&&r.state==='reinforced')){
        for(const p of r.supporting.filter(p=>p.baselineActive&&effectDirection(p.state)==='increase'))
          domainLink('geju',r.helper.key,p.key,'geju_rescue',[r.basis,r.action,'기존 구응의 실제 지원 경로가 같은 기능 근거에 연결']);
      }
    }
    if(input.fuyi&&sameScope(input.fuyi.layerIds,layerIds)){
      for(const r of input.fuyi.regulationRoutes.filter(r=>r.certainty==='confirmed'&&r.balanceEffect==='toward_balance'&&r.causeEffect==='toward_balance')){
        for(const p of r.targets.filter(p=>p.certainty==='confirmed'&&p.balanceEffect==='toward_balance'))
          domainLink('fuyi',r.path.key,p.key,'fuyi_regulation',[r.action,r.cause,'조절 경로와 실제 원인 약화가 함께 확인']);
      }
    }
    if(input.bingyak&&sameScope(input.bingyak.layerIds,layerIds)){
      const b=input.bingyak;
      for(const m of b.medicineEffects.filter(m=>m.baselineState==='effective'&&m.state==='strengthened'))for(const d of b.diseaseEffects.filter(d=>m.diseaseIds.includes(d.diseaseId)&&d.baselineState==='confirmed'&&d.state==='weakened')){
        for(const p of m.pathEffects.filter(p=>effectDirection(p.state)==='increase'))for(const q of d.sourcePathEffects.filter(p=>effectDirection(p.state)==='decrease'))
          domainLink('bingyak',keyFor(p),keyFor(q),'bingyak_medicine:',[...m.evidence,...d.evidence,'기존 약의 강화와 동일 병의 실제 원인 약화']);
      }
    }
    const uncertainRoots=actual.roots.filter(r=>r.state==='withheld');
    if(uncertainRoots.length)hold('root_effect_unsettled',null,uncertainRoots.map(r=>r.id),uncertainRoots.map(r=>r.reason));
    if(actual.contacts.length)hold('relation_effect_unsettled',null,actual.contacts.map(c=>c.id),['합충형파해의 접촉 자체는 실제 기능 변화의 확정 근거가 아닙니다.']);
    if(input.settlement.status==='unavailable')hold('stem_settlement_unavailable',null,[],[input.settlement.reasonCode??'천간 기능 결산 미확인']);
    if(input.tiaohou?.seasonalBackground.status!=='compared')hold('seasonal_context_partial','tiaohou',[],['해당 월운의 계절 비교 자료가 없거나 원국 계절 조건이 유보됩니다.']);
  }
  const graph=classifyFinalTemporalRelations(scope.id,layerIds,scope.comparisonEligible,actions,links);
  const constraints=[...constraintMap.values()].sort((a,b)=>a.id.localeCompare(b.id));
  const conflicts=graph.relations.filter(r=>r.relation==='actual_opposition');
  const confirmedActions=graph.actions.filter(a=>a.certainty==='confirmed'&&moving(a.direction)&&a.purpose!=='unknown');
  if(constraints.some(c=>c.kind==='rescue_condition'||c.kind==='pattern_rescue_condition'))hold('rescue_conditions_unconfirmed',null,constraints.filter(c=>c.kind==='rescue_condition'||c.kind==='pattern_rescue_condition').flatMap(c=>c.targetKeys),['기존 구응의 실제 효력과 제한 조건을 독립 확인해야 합니다.']);
  if(conflicts.length)hold('actual_opposition_unresolved',null,conflicts.flatMap(r=>r.targetKeys),['독립 방법론의 실제 상반을 보존하며 선후·우선 적용은 근거 없이 확정하지 않습니다.']);
  if(!confirmedActions.length)hold('insufficient_actual_evidence',null,[],['확정된 국소 기능 변화의 비교 근거가 부족합니다.']);
  const distinctHolds=[...new Map(holds.map(h=>[contentId('hold',h),h])).entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,h])=>h);
  const dependencies=graph.actions.filter(a=>a.dependencyKeys.length>0).map(a=>({actionId:a.id,method:a.method,targetKey:a.targetKey,requiresReviewOf:a.dependencyKeys,
    claimId:a.claimId,conditions:a.conditions,status:'existing_domain_dependency_review' as const,precedenceAuthorized:false as const}));
  const sourceRefs=sortedUnique([...scenario.integratedYongshin.index.sourceRefs,...views.flatMap(v=>v.sourceRefs),...graph.actions.flatMap(a=>a.sourceRefs),...(actual?.contacts.flatMap(c=>c.sources)??[])]);
  const factRefs=sortedUnique([...scenario.integratedYongshin.index.factRefs,...views.flatMap(v=>v.factRefs),...graph.actions.flatMap(a=>a.factRefs),...layers.flatMap(l=>l.sourceFactRefs)]);
  const upstream=sortedUnique([scenario.integratedYongshin.claim.claimId,...views.map(v=>v.baselineClaimId),...views.flatMap(v=>v.temporalClaimId?[v.temporalClaimId]:[])]);
  const result={policy:'temporal-final-integration-v1-research' as const,scope,methodJudgments:views,...graph,constraints,holds:distinctHolds,dependencies,
    status:!scope.comparisonEligible?'withheld':conflicts.length?'actual_opposition_unresolved':confirmedActions.length?'partial_actual_effects':'conditional_or_withheld',
    confirmedActionIds:confirmedActions.map(a=>a.id),commonRelationIds:graph.relations.filter(r=>r.relation==='common_direction').map(r=>r.id),
    complementaryRelationIds:graph.relations.filter(r=>r.relation==='complementary').map(r=>r.id),
    conditionalRelationIds:graph.relations.filter(r=>r.relation==='conditional_coexistence').map(r=>r.id),oppositionRelationIds:conflicts.map(r=>r.id),
    natalMutationAuthorized:false as const,individualMethodMutationAuthorized:false as const,
    priorityInferred:false as const,netFortunePolarity:'not_assigned' as const,numericScoreAuthorized:false as const,
    globalYongshinAssignmentAuthorized:false as const,eventPredictionAuthorized:false as const,productReleaseAuthorized:false as const,
    sourceRefs,factRefs,upstreamClaimIds:upstream};
  return {...result,...makePublication(scenario,scope,'TEMPORAL_FINAL_INTEGRATION','six_method_function_relationships',result,sourceRefs,factRefs,upstream,true),methodPublications:publications};
}
export type FinalTemporalIntegration=ReturnType<typeof assessFinalTemporalIntegration>;

export function compareSeparatedFinalScopes(inputs:readonly FinalTemporalIntegration[]){
  const scopes=[...new Map(inputs.map(s=>[s.scope.id,s])).values()].filter(s=>s.scope.comparisonEligible&&s.scope.interval.status==='overlap').sort((a,b)=>a.scope.id.localeCompare(b.scope.id));
  const out=new Map<string,{id:string;earlierScopeId:string;laterScopeId:string;targetKey:string;earlierActionIds:string[];laterActionIds:string[];claimIds:string[];relation:'time_separated' }>();
  for(let i=0;i<scopes.length;i++)for(let j=i+1;j<scopes.length;j++){
    const a=scopes[i]!,b=scopes[j]!;
    if(a.scope.interval.status!=='overlap'||b.scope.interval.status!=='overlap')continue;
    const ordered=a.scope.interval.endExclusive<=b.scope.interval.start?[a,b]:b.scope.interval.endExclusive<=a.scope.interval.start?[b,a]:null;
    if(!ordered)continue;
    const [earlier,later]=ordered;
    const x=earlier!,y=later!;
    for(const p of x.actions.filter(a=>a.certainty==='confirmed'&&moving(a.direction)))for(const q of y.actions.filter(a=>a.certainty==='confirmed'&&moving(a.direction)&&a.targetKey===p.targetKey&&a.direction!==p.direction)){
      const id=contentId('temporal_separation',{earlier:x.scope.id,later:y.scope.id,targetKey:p.targetKey});
      const r=out.get(id)??{id,earlierScopeId:x.scope.id,laterScopeId:y.scope.id,targetKey:p.targetKey,earlierActionIds:[],laterActionIds:[],claimIds:[],relation:'time_separated' as const};
      r.earlierActionIds=sortedUnique([...r.earlierActionIds,p.id]);r.laterActionIds=sortedUnique([...r.laterActionIds,q.id]);
      r.claimIds=sortedUnique([...r.claimIds,p.claimId,q.claimId,x.claim.claimId,y.claim.claimId]);out.set(id,r);
    }
  }
  return [...out.values()].sort((a,b)=>a.id.localeCompare(b.id));
}
