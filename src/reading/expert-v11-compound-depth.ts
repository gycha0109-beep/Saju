import {getTenGod} from 'manseryeok';
import type {InterpretationClaim} from '../contracts/interpretation.js';
import type {ExpertNatalResearchAssessment} from '../interpretation/expert-natal-research-assessment.js';
import type {TemporalTongguanEffects} from './expert-temporal-tongguan-effects.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';
import type {FinalTemporalIntegration} from './expert-temporal-final-integration.js';
import type {FlowFrame} from './expert-temporal-flow-series.js';
import type {CompoundCandidate,CompoundNode} from './expert-v11-compound-judgment.js';
import {sameScope,sortedUnique} from './expert-temporal-final-relations.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Route=Scenario['gejuUse']['routes'][number];
type Getter=(id:string)=>InterpretationClaim|undefined;
const key=(p:{position:string;component:string;stem:string})=>p.position+':'+p.component+':'+p.stem;
const fuyiKey=(p:{slot:string;channel:string;stem:string})=>p.slot+':'+p.channel+':'+p.stem;
const isExact=(r:Route)=>r.state==='confirmed'&&r.active&&r.completed&&!r.balancePending&&r.opposing.length===0&&r.helper.activeRoots.length>0&&r.helper.limitations.length===0;
const formed=(s:Scenario)=>s.patternJudgment.formation==='formed'&&['established','changed','rescued'].includes(s.patternJudgment.status)&&(!s.patternJudgment.monthLimits?.length)&&(s.patternJudgment.status!=='rescued'||s.patternJudgment.rescue?.completesPattern===true);
const family=(n:CompoundNode)=>n.family;
export function exactPatternCore(s:Scenario,nodes:readonly CompoundNode[]){
 const p=s.patternJudgment.selected;
 if(!p)return undefined;
 // functionalPaths is the helper/available-path list and intentionally omits
 // the selected stem. Resolve the original exposed occurrence instead.
 const paths=s.tongguanUse.paths.filter(q=>q.channel==='visible_stem'&&q.slot!=='day'&&q.stem===p.stem&&p.exposedAt.includes(q.slot)&&s.pillars[q.slot]?.stem.value===p.stem);
 if(paths.length!==1)return undefined;
 return nodes.find(n=>n.id===paths[0]!.id&&n.state==='effective'&&n.roots.length>0);
}
export function inspectCompoundCapacity(s:Scenario,c:Pick<CompoundCandidate,'kind'|'nodes'|'connection'>,valid:(id:string)=>boolean){
 const ns=c.nodes;
 const core=exactPatternCore(s,ns),geo=s.gejuUse,pattern=s.patternJudgment,strength=s.strengthJudgment;
 const hasGeju=valid(geo.claim.claimId)&&valid(pattern.claim.claimId);
 const hasStrength=strength.claim!==undefined&&valid(strength.claim.claimId);
 const hasFuyi=valid(s.fuyiUse.claim.claimId);
 const hasBingyak=valid(s.bingyakUse.claim.claimId);
 const routes=geo.routes.flatMap(r=>{
  const helper=ns.find(n=>n.key===key(r.helper));
  if(!core||!helper||core.id===helper.id)return [];
  const members=[core.id,helper.id];
  const binds=(i:number,j:number)=>members.includes(ns[i]!.id)&&members.includes(ns[j]!.id);
  const leg= c.kind==='output_wealth_officer'?
   r.action==='식신이 재성을 생함'&&binds(0,1)?'first':
   r.action==='재성이 정관을 생함'&&binds(1,2)?'second':undefined:
   r.action==='재성이 정관을 생함'&&binds(0,1)?'first':
   ['정관이 인성으로 이어짐','정관이 인성을 생함'].includes(r.action)&&binds(1,2)?'second':undefined;
  if(!leg)return [];
  return [{leg,action:r.action,coreId:core.id,helperId:helper.id,state:r.state,basis:r.basis,active:r.active,completed:r.completed,balancePending:r.balancePending,opposing:r.opposing.map(key),confirmed:hasGeju&&formed(s)&&isExact(r),claimIds:hasGeju?[geo.claim.claimId,pattern.claim.claimId]:[]}];
 });
 const exactPatternSupport=routes.some(r=>r.confirmed&&r.leg==='second');
 // A confirmed food-pattern first leg is independent support, not automatically
 // proof of the officer extension. Keep the existing second-leg gate.
 const firstLegSupport=routes.some(r=>r.confirmed&&r.leg==='first');
 const resourceRoutes=c.kind==='wealth_officer_resource'?s.fuyiUse.routes.filter(r=>r.cause==='officer_pressure'&&fuyiKey(r.path)===ns[2].key&&r.targets.some(t=>fuyiKey(t)===ns[1].key)).map(r=>({state:r.status,pathKey:fuyiKey(r.path),targetKeys:r.targets.map(fuyiKey),conditions:r.conditions,risks:r.risks,claimIds:hasFuyi?[s.fuyiUse.claim.claimId]:[]})):[];
 const exactResourceSupport=hasFuyi&&resourceRoutes.some(r=>r.state==='confirmed');
 const ids=new Set(ns.map(n=>n.id));
 const medicine=hasBingyak?s.bingyakUse.diseases.filter(d=>d.targetPathIds.some(id=>ids.has(id))||d.blockerPathIds.some(id=>ids.has(id))).flatMap(d=>s.bingyakUse.medicines.filter(m=>m.diseaseIds.includes(d.id)&&m.pathIds.some(id=>ids.has(id))).map(m=>({diseaseId:d.id,diseaseState:d.state,sourcePathIds:d.sourcePathIds,targetPathIds:d.targetPathIds,blockerPathIds:d.blockerPathIds,medicineId:m.id,medicinePathIds:m.pathIds,state:m.state,resolved:s.bingyakUse.resolvedDiseaseIds.includes(d.id)&&m.state==='effective'&&!m.blockerPathIds.length&&!m.sideEffects.length,sideEffects:m.sideEffects,claimIds:[s.bingyakUse.claim.claimId]}))):[];
 const pure=c.kind==='output_wealth_officer'?ns[0].tenGod==='식신'&&ns[2].tenGod==='정관':ns[1].tenGod==='정관'&&ns[2].tenGod==='정인';
 const reasons:{kind:'unmet'|'upstream_missing'|'upstream_withheld'|'connection_gap'|'rule_gap';code:string}[]=[];
 if(c.connection!=='confirmed')reasons.push({kind:'unmet',code:'chain_not_confirmed'});
 if(!pure)reasons.push({kind:'rule_gap',code:'non_pure_chain_requires_separate_balance'});
 if(!hasStrength)reasons.push({kind:'upstream_missing',code:'strength_claim_missing'});
 else if(!['strong','weak','balanced'].includes(strength.verdict))reasons.push({kind:'upstream_withheld',code:strength.primaryReason??strength.verdict});
 if(!hasGeju)reasons.push({kind:'upstream_missing',code:'pattern_claim_missing'});
 else if(!core)reasons.push({kind:'connection_gap',code:'selected_core_not_unique_on_chain'});
 else if(!formed(s))reasons.push({kind:'upstream_withheld',code:'pattern_not_formed'});
 if(!exactPatternSupport)reasons.push({kind:routes.some(r=>r.leg==='second')?'upstream_withheld':'connection_gap',code:'second_leg_pattern_support_unconfirmed'});
 if(c.kind==='wealth_officer_resource'&&strength.verdict!=='strong'&&!exactResourceSupport)reasons.push({kind:!hasFuyi?'upstream_missing':resourceRoutes.length?'upstream_withheld':'rule_gap',code:'exact_officer_resource_balance_unconfirmed'});
 if(medicine.some(m=>!m.resolved))reasons.push({kind:'upstream_withheld',code:'same_path_medicine_resolution_unconfirmed'});
 const claimIds=sortedUnique([...(hasStrength&&strength.claim?[strength.claim.claimId]:[]),...(hasGeju?[geo.claim.claimId,pattern.claim.claimId]:[]),...resourceRoutes.flatMap(r=>r.claimIds),...medicine.flatMap(m=>m.claimIds)]);
 return {pure,selectedCoreId:core?.id??null,strength:strength.verdict,strengthReason:strength.primaryReason??null,patternState:pattern.status,patternFormation:pattern.formation??null,firstLegSupport,exactPatternSupport,exactResourceSupport,patternRoutes:routes,resourceRoutes,medicine,reasons,claimIds,wholeCapacityFromLocalRepairAuthorized:false as const};
}

export function reviewSpecialCompoundMechanisms(s:Scenario,nodes:readonly CompoundNode[],valid:(id:string)=>boolean){
 const selected=s.patternJudgment.selected;
 if(!selected||!valid(s.gejuUse.claim.claimId)||!valid(s.patternJudgment.claim.claimId)||!valid(s.tongguanUse.claim.claimId))return [];
 const exactCore=exactPatternCore(s,nodes);
 const ids=[s.gejuUse.claim.claimId,s.patternJudgment.claim.claimId,s.tongguanUse.claim.claimId];
 const rows=s.gejuUse.routes.flatMap(r=>{
  const helper=nodes.find(n=>n.key===key(r.helper));
  if(!helper)return [];
  // The seat rule itself explicitly identifies the source stem above the
  // helper branch; repeated exposed food stems cannot make that seat ambiguous.
  const seat=r.basis==='food_wealth_seat'&&selected.family==='식신'&&r.helper.component==='branch'&&selected.exposedAt.includes(r.helper.position)
   ?nodes.find(n=>n.key===r.helper.position+':stem:'+selected.stem&&n.state==='effective'&&n.roots.length>0):undefined;
  const principal=selected.exposedAt.length===0&&selected.depth==='principal'&&selected.basis==='principal'
   ?nodes.find(n=>n.key==='month:branch:'+selected.stem&&n.roots.includes('month')&&n.state==='hidden_only'):undefined;
  const core=seat??exactCore??principal;
  if(!core||helper.id===core.id)return [];
  const kind=r.action==='식신이 칠살을 제어함'&&((core.tenGod==='편관'&&helper.tenGod==='식신')||(core.tenGod==='식신'&&helper.tenGod==='편관'))?'food_kill':
    seat&&family(helper)==='wealth'?'food_wealth_seat':
    principal&&r.action==='재성이 정관을 생함'&&((core.family==='wealth'&&helper.tenGod==='정관')||(core.tenGod==='정관'&&helper.family==='wealth'))?'principal_wealth_officer':
    principal&&['정관이 인성으로 이어짐','정관이 인성을 생함'].includes(r.action)&&((core.family==='resource'&&helper.tenGod==='정관')||(core.tenGod==='정관'&&helper.family==='resource'))?'principal_officer_resource':undefined;
  if(!kind)return [];
  const ordered=kind==='food_kill'?(core.tenGod==='식신'?[core,helper]:[helper,core]):kind==='principal_wealth_officer'?(core.family==='wealth'?[core,helper]:[helper,core]):kind==='principal_officer_resource'?(core.family==='officer'?[core,helper]:[helper,core]):[core,helper];
  return [{kind,nodes:ordered,localState:formed(s)&&isExact(r)?'confirmed':r.state==='withheld'?'withheld':'conditional',capacity:'withheld' as const,proof:{action:r.action,basis:r.basis,opposing:r.opposing.map(key),balancePending:r.balancePending},claimIds:ids,mediationIds:[] as string[],scope:'pattern_local_only' as const}];
 });
 if(exactCore&&family(exactCore)==='wealth'){
  for(const n of nodes.filter(n=>family(n)==='resource'&&n.state==='effective'&&n.roots.length>0)){
   const o=s.tongguanUse.oppositions.filter(o=>o.sourcePathIds.length===1&&o.sourcePathIds[0]===exactCore.id&&o.targetPathIds.length===1&&o.targetPathIds[0]===n.id);
   const m=s.tongguanUse.candidates.filter(m=>o.some(o=>o.id===m.oppositionId)&&m.state==='established'&&m.sourceConnection&&m.targetConnection);
   rows.push({kind:'wealth_resource',nodes:[exactCore,n],localState:'conditional',capacity:'withheld',proof:{action:'재격패인: 재인 상극의 위치·구응 및 생신 조건 별도 확인',basis:'rooted_exposure',opposing:o.map(o=>o.id),balancePending:true},claimIds:ids,mediationIds:m.map(m=>m.id),scope:'pattern_local_only'});
  }
 }
 return rows;
}
type Root=TemporalActualEffects['roots'][number];
type Effect=TemporalTongguanEffects['natalPathEffects'][number];
type FinalValue=Pick<FinalTemporalIntegration,'scope'|'methodJudgments'>;
type ActualValue={scopeId:string;layerIds:readonly string[];roots:readonly Root[]};
type TongValue=Pick<TemporalTongguanEffects,'baseline'|'layerIds'|'natalPathEffects'|'oppositionEffects'|'temporalPaths'>;
export interface CompoundMemberEffect {
 nodeId:string;state:'maintained'|'strengthened'|'limited'|'damaged'|'lost'|'withheld';upstreamState:string;unresolved:boolean;parallelSupport:boolean;
 rootIds:readonly string[];settlementIds:readonly string[];relationIds:readonly string[];claimIds:readonly string[];reasons:readonly string[];
}
export function readCompoundScope(frame:FlowFrame,get:Getter,baselineClaimId:string){
 const final=get(frame.finalClaimId),baseline=get(baselineClaimId);
 if(!frame.eligible||!final||final.claimType!=='TEMPORAL_FINAL_INTEGRATION'||!baseline||baseline.claimType!=='TONGGUAN_MEDIATOR_USE')return undefined;
 const f=final.value as FinalValue;
 if(!f.scope?.comparisonEligible||f.scope.interval.status!=='overlap'||frame.start<f.scope.interval.start||frame.endExclusive>f.scope.interval.endExclusive||frame.start>=frame.endExclusive||!sameScope(f.scope.layerIds,frame.layers.map(l=>l.layerId))||!frame.layers.every(l=>l.start<=frame.start&&l.endExclusive>=frame.endExclusive))return undefined;
 const views=f.methodJudgments.filter(m=>m.method==='tongguan'&&m.baselineClaimId===baselineClaimId&&m.temporalClaimId!==null);
 if(views.length!==1)return undefined;
 const id=views[0]!.temporalClaimId!;
 const t=get(id);
 if(!t||t.claimType!=='TEMPORAL_TONGGUAN_EFFECTS'||!frame.methodClaimIds.includes(id)||!final.upstreamClaimRefs.includes(id)||!t.upstreamClaimRefs.includes(baselineClaimId))return undefined;
 const tv=t.value as TongValue;
 if(tv.baseline.claimId!==baselineClaimId||!sameScope(tv.layerIds,f.scope.layerIds))return undefined;
 const actualIds=sortedUnique(frame.records.filter(r=>r.kind==='root'&&r.method==='actual').flatMap(r=>r.claimIds));
 const actual=actualIds.flatMap(id=>{const a=get(id);if(!a||a.claimType!=='TEMPORAL_ACTUAL_RESULT_REFERENCE'||!a.upstreamClaimRefs.includes(final.claimId))return [];const v=a.value as ActualValue;return v.scopeId===f.scope.id&&sameScope(v.layerIds,f.scope.layerIds)?[{claim:a,value:v}]:[];});
 return {final,tongguan:t,value:tv,actual:actual.length===1?actual[0]:undefined};
}
export function classifyCompoundMember(node:CompoundNode,e:Effect,roots:readonly Root[],claimIds:readonly string[]):CompoundMemberEffect{
 const parts=node.key.split(':'),slot=parts[0],channel=parts[1],stem=parts[2];
 const matched=roots.filter(r=>e.rootIds.includes(r.id)&&r.stem===stem&&(channel==='stem'?r.exposedSlots.some(s=>s===slot):r.slot===slot));
 const expectedRoots=sortedUnique(node.roots.map(r=>'natal:'+r+':'+stem));
 const complete=expectedRoots.length>0&&sameScope(expectedRoots,e.rootIds)&&matched.length===e.rootIds.length&&new Set(matched.map(r=>r.id)).size===matched.length;
 const changes=matched.flatMap(r=>r.exposedFunctionChanges.filter(x=>channel==='stem'&&x.pillar===slot&&x.stem===stem&&e.settlementIds.includes(x.settlementId)));
 const order={lost:0,impaired:1,constrained:2,preserved:3} as const;
 const harmful=changes.filter(x=>order[x.after]<order[x.before]);
 const contrary=changes.some(x=>order[x.after]>order[x.before])||matched.some(r=>['strengthened','partially_strengthened','rescued'].includes(r.state));
 const localNegative=matched.filter(r=>['limited','weakened','damaged','lost'].includes(r.state)&&(!r.exposedFunctionChanges.length||r.exposedFunctionChanges.some(x=>x.pillar===slot&&x.stem===stem&&e.settlementIds.includes(x.settlementId)&&order[x.after]<order[x.before])));
 let state:CompoundMemberEffect['state']='withheld';
 // A source-scoped actual stem loss is a loss of this exact occurrence, not
 // the disappearance of the entire element. Ambiguous or parallel paths stay limited.
 if(complete&&!contrary&&harmful.length&&harmful.every(x=>x.after==='lost')&&e.state==='damaged'&&!e.parallelSupport)state='lost';
 else if(complete&&!contrary&&harmful.some(x=>x.after==='impaired'||x.after==='lost')&&e.state==='damaged')state='damaged';
 else if(complete&&!contrary&&(localNegative.length||harmful.length)&&['limited','weakened','damaged'].includes(e.state))state='limited';
 else if(complete&&!e.unresolved&&e.baselineState==='effective'&&matched.every(r=>r.baseline==='membership'&&['maintained','strengthened','partially_strengthened'].includes(r.state))&&['maintained','strengthened'].includes(e.state))state=e.state==='strengthened'?'strengthened':'maintained';
 return {nodeId:node.id,state,upstreamState:e.state,unresolved:e.unresolved,parallelSupport:e.parallelSupport,rootIds:matched.map(r=>r.id),settlementIds:sortedUnique(changes.map(x=>x.settlementId)),relationIds:e.relationIds,claimIds,reasons:sortedUnique([...e.evidence,...matched.map(r=>r.reason),...(!complete?['exact_root_proof_missing']:[]),...(contrary?['opposing_local_changes']:[])])};
}
export function inspectCompoundTemporalMembers(candidate:CompoundCandidate,frame:FlowFrame,get:Getter,baselineClaimId:string){
 const scope=readCompoundScope(frame,get,baselineClaimId);
 if(!scope)return {members:[],claimIds:[],recordRefs:[],holdCodes:['exact_scope_claim_missing'],state:'withheld' as const,localContinuity:false};
 const proofIds=[scope.final.claimId,scope.tongguan.claimId,...(scope.actual?[scope.actual.claim.claimId]:[])];
 const members=candidate.nodes.flatMap(n=>{const effects=scope.value.natalPathEffects.filter(e=>e.pathId===n.id&&e.slot===n.key.split(':')[0]&&e.stem===n.key.split(':')[2]&&e.channel===(n.key.split(':')[1]==='stem'?'visible_stem':'hidden_stem'));return effects.length===1?[classifyCompoundMember(n,effects[0]!,scope.actual?.value.roots??[],proofIds)]:[];});
 const codes=sortedUnique([...(scope.actual?[]:['actual_scope_claim_missing']),...(members.length===3?[]:['member_path_missing']),...members.flatMap(m=>m.state==='withheld'?['member_effect_unsettled',...m.reasons.filter(x=>/unsettled|missing|opposing_local/.test(x))]:[])]);
 const state=members.some(m=>m.state==='lost')?'ended':members.some(m=>m.state==='damaged')?'damaged':members.some(m=>m.state==='limited')?'limited':'withheld';
 // Even when all three member effects survive, the source's whole-chain
 // conclusion is not replaced. For direct legs this is local continuity only.
 const localContinuity=candidate.connection==='confirmed'&&members.length===3&&members.every(m=>m.state==='maintained'||m.state==='strengthened');
 return {members,claimIds:proofIds,recordRefs:sortedUnique(members.flatMap(m=>[m.nodeId,...m.rootIds,...m.settlementIds])),holdCodes:codes,state,localContinuity};
}

export function reviewTemporalFormation(s:Scenario,nodes:readonly CompoundNode[],frame:FlowFrame,get:Getter){
 const scope=readCompoundScope(frame,get,s.tongguanUse.claim.claimId);
 const dm=s.pillars.day?.stem.value;
 if(!scope||!dm)return [];
 const byId=new Map(nodes.map(n=>[n.id,n]));
 return scope.value.oppositionEffects.flatMap(o=>{
  const natal=s.tongguanUse.oppositions.find(p=>p.id===o.oppositionId);
  if(!natal||natal.sourcePathIds.length!==1||natal.targetPathIds.length!==1)return [];
  const a=byId.get(natal.sourcePathIds[0]!),c=byId.get(natal.targetPathIds[0]!);
  if(!a||!c)return [];
  const kind=a.family==='output'&&c.family==='officer'?'output_wealth_officer':a.family==='wealth'&&c.family==='resource'?'wealth_officer_resource':undefined;
  if(!kind)return [];
  return o.newCandidates.flatMap(m=>{
   const p=scope.value.temporalPaths.find(p=>p.id===m.pathId&&p.layerId===m.layerId&&p.channel==='visible_stem');
   const layer=frame.layers.find(l=>l.layerId===m.layerId);
   if(!p||!layer||p.stem!==layer.pillar.slice(0,1)||p.id!==layer.layerId+':stem:'+p.stem)return [];
   const tenGod=getTenGod(dm,p.stem);
   if(kind==='output_wealth_officer'&&!['정재','편재'].includes(tenGod)||kind==='wealth_officer_resource'&&!['정관','편관'].includes(tenGod))return [];
   const formation=m.state==='formed_candidate'&&m.sourceConnection&&m.targetConnection&&m.rootEvidenceIds.length>0?'rooted_candidate':'withheld';
   return [{kind,frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,sourceOccurrence:layer.occurrenceKey,layerKind:layer.kind,nodes:[a.id,layer.occurrenceKey+':stem:'+p.stem,c.id],tenGod,formation,connection:formation==='rooted_candidate'?'conditional':'withheld',capacity:'withheld' as const,upstreamState:m.state,sourceConnection:m.sourceConnection,targetConnection:m.targetConnection,rootEvidenceIds:m.rootEvidenceIds,claimIds:[scope.final.claimId,scope.tongguan.claimId,s.tongguanUse.claim.claimId],recordRefs:[o.oppositionId,m.pathId],evidence:m.evidence,wholeFormationAuthorized:false as const}];
  });
 });
}