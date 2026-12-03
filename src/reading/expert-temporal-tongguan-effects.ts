import { getHeavenlyStemElement } from 'manseryeok';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { FiveElement } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { connectedExpertTongguanPaths, type TongguanPath } from '../interpretation/expert-natal-tongguan-use.js';
import { deterministicContentHash } from '../interpretation/rule-registry.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';
import { assessTongguanRootLinks } from './expert-temporal-tongguan-root-links.js';
import { assessTongguanInteractions, type TongguanComparisonRoute, type TongguanMethodInputs } from './expert-temporal-tongguan-interactions.js';
import type { ExpertTemporalPillarLayerV1, ExpertTemporalStemSettlementOverlayResultV1 } from './expert-temporal-integrated-yongshin.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
const unique = <T>(items: readonly T[]) => [...new Set(items)];
const negative = ['limited', 'weakened', 'damaged', 'lost'];
const positive = ['strengthened', 'partially_strengthened', 'rescued'];
const generates: Record<FiveElement, FiveElement> = { 목:'화', 화:'토', 토:'금', 금:'수', 수:'목' };
const controls: Record<FiveElement, FiveElement> = { 목:'토', 화:'금', 토:'수', 금:'목', 수:'화' };
const method = { id:'M-FLOW-TONGGUAN-TEMPORAL', version:'1.0.0-research' } as const;
type Change = 'maintained' | 'strengthened' | 'weakened' | 'limited' | 'damaged' | 'collapse_candidate' | 'recovery_candidate' | 'withheld';

export function assessTemporalTongguanEffects(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  actual: TemporalActualEffects,
  settlement: ExpertTemporalStemSettlementOverlayResultV1,
  methodInputs?: TongguanMethodInputs,
) {
  const baseline = scenario.tongguanUse;
  const rootLinks=assessTongguanRootLinks(scenario,layers,actual);
  const command = scenario.pillars.month?.branch.element;
  const monthlyCommand=layers.find(l=>l.layer==='monthly')?.pillar.branch.element;
  const changes = settlement.observations.flatMap(o=>[o.controller,o.controlled].filter(p=>p.changed).map(p=>({...p, settlementId:o.baseSettlementId, sourcePeriodKeys:o.sourcePeriodKeys})));
  const order = { lost:0, impaired:1, constrained:2, preserved:3 } as const;
  const assessPath = (p: TongguanPath) => {
    const roots = actual.roots.filter(r=>p.stem!==undefined && r.stem===p.stem &&
      (p.channel==='visible_stem' ? r.exposedSlots.includes(p.slot) : p.channel==='hidden_stem' && r.slot===p.slot));
    const exact = p.channel==='visible_stem' ? changes.filter(c=>c.pillar===p.slot&&c.stem===p.stem) : [];
    const contacts = actual.contacts.filter(c=>c.nodes.includes('natal:'+p.slot) && c.component===(p.channel==='visible_stem'?'stem':'branch'));
    const crossSupport=rootLinks.links.filter(l=>p.channel==='visible_stem'&&p.stem===l.stem&&l.crossSupported&&
      l.roots.some(r=>r.rootScope==='natal'&&r.rootSlot!==undefined&&p.rootPositions.includes(r.rootSlot)&&['available','strengthened'].includes(r.state)));
    const harmed = exact.some(c=>order[c.after]<order[c.before]);
    const restored = exact.some(c=>order[c.after]>order[c.before]);
    const weak = roots.filter(r=>negative.includes(r.state));
    const strong = roots.filter(r=>positive.includes(r.state));
    const intact = roots.filter(r=>r.state==='maintained'||positive.includes(r.state));
    const unresolved = roots.some(r=>r.state==='withheld') || contacts.some(c=>!roots.some(r=>r.relationIds.includes(c.id))) || (p.channel==='visible_stem'&&p.state==='effective'&&roots.length===0);
    let state: Change = 'withheld';
    if (actual.complete) {
      if ((harmed||weak.length>0)&&(restored||strong.length>0)) state='withheld';
      else if (harmed) state=exact.some(c=>c.after==='lost'||c.after==='impaired')?'damaged':'limited';
      else if (weak.length>0) state=intact.length>0?'limited':unresolved?'withheld':'weakened';
      else if (unresolved) state='withheld';
      else if (restored||strong.some(r=>r.state==='rescued')) state='recovery_candidate';
      else if ((strong.length>0||crossSupport.length>0)&&p.state==='effective') state='strengthened';
      else if (p.channel==='visible_stem'&&p.state==='conditional'&&actual.newRootRoutes.some(r=>r.stem===p.stem)) state='recovery_candidate';
      else if (p.state==='effective'||p.state==='hidden_only'||p.state==='presence_only') state='maintained';
    }
    return { pathId:p.id, slot:p.slot, channel:p.channel, element:p.element, stem:p.stem,
      baselineState:p.state, seasonalPhase:p.seasonalPhase, state, unresolved,
      rootIds:roots.map(r=>r.id), supportingLayerIds:unique([...roots.flatMap(r=>r.supportLayerIds),...crossSupport.map(r=>r.stemLayerId)]),
      crossSupportRootIds:unique(crossSupport.flatMap(r=>r.crossRootIds)),
      parallelSupport:weak.length>0&&(intact.length>0||crossSupport.length>0||roots.some(r=>r.compensation==='parallel_support_not_local_repair')),
      relationIds:unique([...p.relationIds,...contacts.map(c=>c.id),...roots.flatMap(r=>r.relationIds)]),
      settlementIds:exact.map(c=>c.settlementId), affectedPeriodKeys:unique(exact.flatMap(c=>c.sourcePeriodKeys)),
      evidence:unique([...p.notes,...roots.map(r=>r.reason),...exact.map(c=>c.before+' → '+c.after),...crossSupport.map(r=>'공통 기간 독립 통근 보완: '+r.crossRootIds.join(' / ')), '원국 경로: '+p.id]) };
  };
  const natalPathEffects = baseline.paths.map(assessPath);
  const byId = new Map(natalPathEffects.map(p=>[p.pathId,p]));
  const temporalPaths = layers.flatMap(l=>{
    const contacts=actual.contacts.filter(c=>c.nodes.includes(l.layerId));
    const route=actual.newRootRoutes.find(r=>r.layerId===l.layerId);
    const rootLink=rootLinks.links.find(r=>r.stemLayerId===l.layerId);
    const common={layerId:l.layerId,layer:l.layer,periodKey:l.periodKey,relationIds:contacts.map(c=>c.id),sourceRefs:unique([...l.sourceFactRefs,...contacts.flatMap(c=>c.sources)])};
    const visible={...common,id:l.layerId+':stem:'+l.pillar.stem.value,stem:l.pillar.stem.value,element:l.pillar.stem.element,
      channel:'visible_stem' as const, state:route||rootLink?.crossSupported?'rooted_season_supported' as const:l.temporalStemRootedInOwnBranch?'rooted_unconfirmed' as const:'unrooted' as const,
      seasonalPhase:command===undefined?null:seasonalElementPhase(command,l.pillar.stem.element),
      periodSeasonalPhase:monthlyCommand===undefined?null:seasonalElementPhase(monthlyCommand,l.pillar.stem.element),
      rootFunction:rootLink?.state??'withheld',rootEvidenceIds:rootLink?.availableRootIds??[],
      rootLayerIds:layers.filter(x=>x.hiddenStems.includes(l.pillar.stem.value)).map(x=>x.layerId)};
    return [visible,...l.hiddenStems.map(stem=>({...common,id:l.layerId+':hidden:'+stem,stem,element:getHeavenlyStemElement(stem),channel:'hidden_stem' as const,state:'hidden_only' as const,rootFunction:'withheld' as const,rootEvidenceIds:[],
      seasonalPhase:command===undefined?null:seasonalElementPhase(command,getHeavenlyStemElement(stem)),periodSeasonalPhase:monthlyCommand===undefined?null:seasonalElementPhase(monthlyCommand,getHeavenlyStemElement(stem)),rootLayerIds:[l.layerId]}))];
  });
  const oppositionEffects = baseline.oppositions.map(o=>{
    const sourceEffects=o.sourcePathIds.flatMap(id=>byId.get(id)??[]);
    const targetEffects=o.targetPathIds.flatMap(id=>byId.get(id)??[]);
    const endpoints=[...sourceEffects,...targetEffects];
    const sourceWeaker=sourceEffects.some(p=>negative.includes(p.state));
    const sourceStronger=sourceEffects.some(p=>p.state==='strengthened'||p.state==='recovery_candidate');
    const targetChanged=targetEffects.some(p=>negative.includes(p.state)||p.state==='strengthened'||p.state==='recovery_candidate');
    const endpointUnresolved=!actual.complete||sourceEffects.length===0||targetEffects.length===0||endpoints.some(p=>p.state==='withheld'||p.unresolved);
    const endpointFunctional=!endpointUnresolved&&o.state==='confirmed'&&endpoints.every(p=>p.state==='maintained'||p.state==='strengthened');
    const needChange=endpointUnresolved||sourceWeaker&&(sourceStronger||targetChanged)?'withheld':sourceWeaker?'relief_candidate':sourceStronger||targetChanged?'pressure_change_candidate':'maintained';
    const candidates=baseline.candidates.filter(c=>c.oppositionId===o.id).map(c=>{
      const path=byId.get(c.pathId);
      let state: Change='withheld';
      if (path&&actual.complete) {
        if (path.state==='damaged') state='damaged';
        else if (path.state==='limited'||path.state==='weakened') state=path.state;
        else if (c.state==='established'&&path.state==='strengthened') state='strengthened';
        else if (c.state==='established'&&path.state==='maintained') state='maintained';
        else if (path.state==='recovery_candidate') state='recovery_candidate';
      }
      const chainCertainty=state==='withheld'?'withheld':c.state==='established'&&endpointFunctional&&!path?.unresolved?'local_path_evidence':'conditional';
      const layerInfluences=temporalPaths.filter(p=>p.channel==='visible_stem').flatMap(p=>{
        const direction=p.element===o.mediatorElement?'same_element':generates[p.element]===o.mediatorElement?'resource_support':
          controls[p.element]===o.mediatorElement?'control_pressure':generates[o.mediatorElement]===p.element?'drain_candidate':null;
        return direction===null?[]:[{layerId:p.layerId,pathId:p.id,direction,certainty:'conditional' as const,
          rootedEvidence:p.state==='rooted_season_supported',rootEvidenceIds:p.rootEvidenceIds,relationIds:p.relationIds}];
      });
      return {candidateId:c.id,pathId:c.pathId,baselineState:c.state,sourceConnection:c.sourceConnection,targetConnection:c.targetConnection,state,chainCertainty,layerInfluences,
        chainEffect:state==='strengthened'&&chainCertainty!=='local_path_evidence'?'conditional':state,
        pathEffect:path,conditions:c.conditions,evidence:[c.explanation,...(path?.evidence??[])]};
    });
    const newCandidates=temporalPaths.filter(p=>p.element===o.mediatorElement).map(p=>{
      const rootLink=rootLinks.links.find(r=>r.pathId===p.id);
      const anchorSlots=baseline.paths.filter(x=>x.channel==='hidden_stem'&&x.stem===p.stem&&x.state==='hidden_only'&&x.relationIds.length===0&&
        actual.roots.some(r=>r.slot===x.slot&&r.stem===p.stem&&r.baseline==='membership'&&(r.state==='maintained'||positive.includes(r.state)))).map(x=>x.slot);
      const anchor=anchorSlots[0];
      const projection: TongguanPath | undefined=anchor===undefined||p.seasonalPhase===null?undefined:{
        id:p.id,slot:anchor,channel:'visible_stem',stem:p.stem,element:p.element,state:p.state==='rooted_season_supported'?'effective':'conditional',
        visiblePositions:[],rootPositions:anchorSlots,seasonalPhase:p.seasonalPhase,relationIds:p.relationIds,notes:[]};
      const sourceConnection=projection!==undefined&&o.sourcePathIds.some(id=>baseline.paths.some(x=>x.id===id&&x.channel==='visible_stem'&&generates[x.element]===p.element&&connectedExpertTongguanPaths(x,projection,[])));
      const targetConnection=projection!==undefined&&o.targetPathIds.some(id=>baseline.paths.some(x=>x.id===id&&x.channel==='visible_stem'&&generates[p.element]===x.element&&connectedExpertTongguanPaths(projection,x,[])));
      const supported=p.channel==='visible_stem'&&p.state==='rooted_season_supported'&&sourceConnection&&targetConnection&&endpointFunctional&&rootLinks.jointEligible;
      const connectionAssessment=supported?'rooted_chain_candidate':
        p.channel==='visible_stem'&&rootLink?.availableRootIds.length&&sourceConnection&&targetConnection?'root_available_chain_conditional':'connection_withheld';
      return {pathId:p.id,layerId:p.layerId,anchorSlots,sourceConnection,targetConnection,connectionAssessment,rootEvidenceIds:rootLink?.availableRootIds??[],state:supported?'formed_candidate' as const:'conditional_candidate' as const,
        certainty:'conditional' as const,evidence:[o.explanation,'중간 오행 '+p.element+' / '+p.state,'원국의 보존된 동일 글자 통근 위치를 기준으로 기존 인접 연결 규칙을 재사용합니다. 대립 완화는 별도 검증이 필요합니다.',...p.relationIds]};
    });
    const established=candidates.filter(c=>c.baselineState==='established');
    const surviving=established.filter(c=>c.state==='maintained'||c.state==='strengthened');
    const damaged=established.filter(c=>c.state==='damaged');
    const weakened=established.filter(c=>c.state==='weakened'||c.state==='limited');
    const compensation=surviving.length>0&&(damaged.length>0||weakened.length>0)?'parallel_route_preserved':newCandidates.some(c=>c.state==='formed_candidate')?'conditional_new_route':'not_confirmed';
    const state: Change=established.length>0&&damaged.length===established.length?'collapse_candidate':
      damaged.length>0?'damaged':weakened.some(c=>c.state==='limited')?'limited':weakened.length>0?'weakened':established.some(c=>c.state==='withheld')?'withheld':
      surviving.some(c=>c.state==='strengthened')?'strengthened':surviving.length>0?'maintained':
      candidates.some(c=>c.state==='recovery_candidate')?'recovery_candidate':'withheld';
    return {oppositionId:o.id,sourceElement:o.sourceElement,targetElement:o.targetElement,mediatorElement:o.mediatorElement,
      baselineState:o.state,needChange,sourceEffects,targetEffects,endpointEffects:endpoints,candidates,newCandidates,state,compensation,
      chainCertainty:endpointFunctional?'local_path_evidence':'conditional',
      stateScope:'existing_mediator_paths' as const,
      chainEffect:state==='strengthened'&&!endpointFunctional||state==='collapse_candidate'&&compensation==='conditional_new_route'?'conditional':state,
      reliefAssessment:needChange==='relief_candidate'?'source_pressure_relief_candidate':'mediation_relief_not_established',
      evidence:[...o.evidence,'통관 필요성 변화와 중간 경로 손상은 별도로 판정합니다.']};
  });
  const newOppositionCandidates=temporalPaths.filter(p=>p.channel==='visible_stem').flatMap(p=>
    baseline.paths.filter(n=>n.channel==='visible_stem'&&n.state!=='damaged'&&(controls[p.element]===n.element||controls[n.element]===p.element)).map(n=>{
      const source=controls[p.element]===n.element?p.element:n.element;
      const target=controls[p.element]===n.element?n.element:p.element;
      const mediator=generates[source];
      return {temporalPathId:p.id,natalPathId:n.id,sourceElement:source,targetElement:target,mediatorElement:mediator,
        candidatePathIds:[...baseline.paths.filter(x=>x.element===mediator).map(x=>x.id),...temporalPaths.filter(x=>x.element===mediator).map(x=>x.id)],
        state:'conditional_candidate' as const,evidence:['새 운과 원국 경로의 제어 방향 후보. 실제 대립의 성립은 유보합니다.']};
    }));
  const crossTemporalOppositionCandidates=temporalPaths.filter(p=>p.channel==='visible_stem').flatMap((p,i,visible)=>visible.slice(i+1)
    .filter(q=>p.layerId!==q.layerId&&(controls[p.element]===q.element||controls[q.element]===p.element))
    .map(q=>{
      const source=controls[p.element]===q.element?p:q;
      const target=source===p?q:p;
      const mediatorElement=generates[source.element];
      return {sourcePathId:source.id,targetPathId:target.id,sourceLayerId:source.layerId,targetLayerId:target.layerId,
        sourceElement:source.element,targetElement:target.element,mediatorElement,
        candidatePathIds:[...baseline.paths.filter(x=>x.element===mediatorElement).map(x=>x.id),...temporalPaths.filter(x=>x.element===mediatorElement).map(x=>x.id)],
        state:'conditional_candidate' as const,evidence:['서로 다른 운의 제어 방향과 중간 오행 후보를 기록하되 새로운 대립의 실제 성립은 확정하지 않습니다.']};
    }));
  const comparisonRoutes: TongguanComparisonRoute[]=oppositionEffects.flatMap(o=>{
    const original=baseline.oppositions.find(x=>x.id===o.oppositionId)!;
    const endpointPathIds=[...original.sourcePathIds,...original.targetPathIds];
    const endpointKeys=baseline.paths.filter(p=>endpointPathIds.includes(p.id)&&p.stem!==undefined)
      .map(p=>p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+p.stem);
    const existing=o.candidates.flatMap(c=>{
      const p=baseline.paths.find(p=>p.id===c.pathId);
      const effect=c.pathEffect;
      if(!p||!p.stem||!effect||c.baselineState!=='established'||!c.sourceConnection||!c.targetConnection||
        !['strengthened','weakened','limited','damaged','recovery_candidate'].includes(c.state))return [];
      return [{oppositionId:o.oppositionId,pathId:p.id,key:p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+p.stem,
        element:p.element,projectedPath:p,endpointKeys,endpointPathIds,rootIds:effect.rootIds,settlementIds:effect.settlementIds,
        supportLayerIds:effect.supportingLayerIds,state:c.state,
        certainty:c.chainCertainty==='local_path_evidence'&&c.state!=='recovery_candidate'?'local_path_evidence' as const:'conditional' as const,
        sign:c.state==='strengthened'||c.state==='recovery_candidate'?'increase' as const:'decrease' as const,evidence:c.evidence}];
    });
    const incoming=o.newCandidates.flatMap(c=>{
      const p=temporalPaths.find(p=>p.id===c.pathId),anchor=c.anchorSlots[0];
      if(!p||p.channel!=='visible_stem'||anchor===undefined||p.seasonalPhase===null||c.state!=='formed_candidate')return [];
      const exactSupportRoots=actual.roots.filter(r=>c.rootEvidenceIds.includes(r.id)&&r.supportLayerIds.includes(p.layerId)&&positive.includes(r.state));
      const projection: TongguanPath={id:p.id,slot:anchor,channel:'visible_stem',stem:p.stem,element:p.element,state:'conditional',
        visiblePositions:[],rootPositions:c.anchorSlots,seasonalPhase:p.seasonalPhase,relationIds:p.relationIds,notes:[]};
      return [{oppositionId:o.oppositionId,pathId:p.id,key:p.id,element:p.element,projectedPath:projection,endpointKeys,endpointPathIds,
        rootIds:c.rootEvidenceIds,settlementIds:[],supportLayerIds:[p.layerId],state:c.state,certainty:exactSupportRoots.length>0?'local_path_evidence' as const:'conditional' as const,sign:'increase' as const,evidence:[...c.evidence,...exactSupportRoots.map(r=>r.reason)]}];
    });
    return [...existing,...incoming];
  });
  const interactions=assessTongguanInteractions(scenario,layers,actual,settlement,comparisonRoutes,methodInputs,rootLinks.jointEligible);
  const methodRelationships=interactions.methodRelationships;
  const result={
    policy:'temporal-tongguan-effects-v1-research' as const,layerIds:layers.map(l=>l.layerId),
    baseline:{claimId:baseline.claim.claimId,needClaimId:baseline.needClaim.claimId,status:baseline.status,needStatus:baseline.needStatus},
    natalPathEffects,temporalPaths,rootLinks,oppositionEffects,newOppositionCandidates,crossTemporalOppositionCandidates,methodRelationships,
    newSideEffects:interactions.newSideEffects,overconcentrationCandidates:interactions.concentration,comparisonScopeValid:interactions.scopeValid,
    baselineSideEffects:baseline.sideEffects,
    sideEffectObservations:baseline.sideEffects.map(e=>({id:e.id,mediator:byId.get(e.mediatorPathId),affected:e.affectedPathId===undefined?undefined:byId.get(e.affectedPathId),state:'conditional' as const,evidence:[e.explanation,'시간별 부수 작용의 실효 및 유불리는 별도 판정 유보']})),
    holds:unique([...baseline.holds,'새로운 생조 방향과 실제 대립 완화는 구분합니다. 시간 운의 위치 연결, 복합 관계 및 다른 구조에 대한 부작용은 근거가 부족하면 유보합니다.']),
    natalClaimMutationAuthorized:false as const,yongshinReselected:false as const,productReleaseAuthorized:false as const,
    sourceRefs:unique([...baseline.index.sourceRefs,...actual.contacts.flatMap(c=>c.sources),...actual.roots.flatMap(r=>r.sourceRefs),...rootLinks.sourceRefs,...interactions.sourceRefs]).sort(),
    factRefs:unique([...baseline.index.factRefs,...layers.flatMap(l=>l.sourceFactRefs),...layers.map(l=>'temporalLayer:'+l.layerId),...interactions.factRefs]).sort(),
    baselineClaimIds:unique([baseline.claim.claimId,baseline.needClaim.claimId,scenario.integratedYongshin.claim.claimId,...scenario.integratedYongshin.methods.map(m=>m.claimId)]),
    temporalUpstreamClaimIds:interactions.temporalClaimRefs,
  };
  const hash=deterministicContentHash({snapshotId:baseline.claim.snapshotId,scenarioRef:baseline.claim.scenarioRef,result}).slice(0,24);
  const claim: InterpretationClaim={claimId:'expert_temporal_tongguan_'+hash,schemaVersion:'1.0.0',snapshotId:baseline.claim.snapshotId,
    ...(baseline.claim.scenarioRef===undefined?{}:{scenarioRef:baseline.claim.scenarioRef}),
    taxonomy:{tier:'T4',category:'yongshin',subcategory:'tongguan_temporal_effects'},
    claimType:'TEMPORAL_TONGGUAN_EFFECTS',subject:'temporal_mediation_paths',predicate:'bounded_time_specific_method_judgment',
    value:result,methodologyRef:method,sourceRefs:result.sourceRefs,factRefs:result.factRefs,upstreamClaimRefs:unique([...result.baselineClaimIds,...result.temporalUpstreamClaimIds]),
    ruleRefs:[{ruleId:'expert-temporal-tongguan-effects.v1',version:method.version,evaluationId:'expert_temporal_tongguan_eval_'+hash}],state:'active'};
  const index:EvidenceIndexEntry={claimId:claim.claimId,sourceRefs:result.sourceRefs,factRefs:result.factRefs,upstreamClaimRefs:unique([...result.baselineClaimIds,...result.temporalUpstreamClaimIds]),methodologyRef:method,ruleRefs:claim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))};
  return {...result,claim,index,methodologyRef:method};
}
export type TemporalTongguanEffects = ReturnType<typeof assessTemporalTongguanEffects>;
