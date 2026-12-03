import { createHash, type Hash } from 'node:crypto';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { CanonicalSajuSnapshot } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { annualSexagenaryPillar } from './temporal-reading-context.js';
import { buildMonthlyInterpretationFacts, type MonthlyInterpretationFacts } from './monthly-interpretation-facts.js';
import { buildExpertTemporalSolarYearIntegration, type ExpertTemporalIntegratedInput, type ExpertTemporalLayerAssessmentV1, type ExpertTemporalCrossLayerInteractionV1, type ExpertTemporalTimepointSynthesisV1, type ExpertTemporalPillarLayerV1 } from './expert-temporal-integrated-yongshin.js';
import { contentId, sortedUnique } from './expert-temporal-final-relations.js';
import { buildFlowSeries, compareFlowFrames, type FlowFrame, type FlowLayer, type FlowRecord, type FlowKind, type FlowCertainty } from './expert-temporal-flow-series.js';

type Scope=ExpertTemporalLayerAssessmentV1|ExpertTemporalCrossLayerInteractionV1|ExpertTemporalTimepointSynthesisV1;
type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Month={year:number;month:number};
export interface ChronologyInput {
  snapshot:CanonicalSajuSnapshot;
  assessment:ExpertNatalResearchAssessment;
  startMonth:Month;
  monthCount:number;
  referenceDateTime:string;
}
const METHOD={id:'M-TEMPORAL-CHRONOLOGY',version:'1.0.0-research'} as const;
const toUtc=(value:string)=>new Date(Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/u.test(value)?value:value+'+09:00')).toISOString();
const iso=(year:number,month:number)=>new Date(Date.UTC(year,month-1,1)-9*3600000).toISOString();
const monthAt=(start:Month,offset:number):Month=>{const n=start.year*12+start.month-1+offset;return {year:Math.floor(n/12),month:n%12+1};};
const window=(a:string,b:string,c:string,d:string)=>{const start=a>c?a:c,endExclusive=b<d?b:d;return start<endExclusive?{start,endExclusive}:null;};
const unique=<T>(rows:readonly T[],key:(r:T)=>string)=>[...new Map(rows.map(r=>[key(r),r])).values()];
const knownRoot=(state:string,baseline:string):FlowCertainty=>state==='withheld'||(state==='maintained'&&baseline!=='membership')?'withheld':'confirmed';
function monthlyFacts(snapshot:CanonicalSajuSnapshot,m:Month,referenceDateTime:string){
  return buildMonthlyInterpretationFacts(snapshot,{scope:'monthly',targetYear:m.year,targetMonth:m.month,timeZone:'Asia/Seoul',referenceDateTime,annualPillar:annualSexagenaryPillar(m.year)});
}
function layerView(layer:ExpertTemporalPillarLayerV1,facts:MonthlyInterpretationFacts,previousJeol:string,nextJeol:string):FlowLayer{
  if(!layer.startLocalDateTime||!layer.endExclusiveLocalDateTime)throw new Error('Missing existing temporal layer interval');
  const pillar=layer.pillar.stem.value+layer.pillar.branch.value;
  const before=layer.layer==='monthly'&&layer.periodKey.endsWith(':before_jeol');
  const start=layer.layer==='monthly'?(before?previousJeol:facts.jeolBoundary.at):toUtc(layer.startLocalDateTime);
  const endExclusive=layer.layer==='monthly'?(before?facts.jeolBoundary.at:nextJeol):toUtc(layer.endExclusiveLocalDateTime);
  return {kind:layer.layer,layerId:layer.layerId,occurrenceKey:'occurrence/'+layer.layer+'/'+start+'/'+pillar,periodKey:layer.periodKey,pillar,start,endExclusive};
}
export function projectChronologyFrame(scope:Scope,layers:readonly FlowLayer[],bounds:{start:string;endExclusive:string},dayunKnown:boolean,actualClaimId?:string):FlowFrame{
  const f=scope.finalIntegration;
  if(f.scope.interval.status!=='overlap'||bounds.start<f.scope.interval.start||bounds.endExclusive>f.scope.interval.endExclusive||bounds.start>=bounds.endExclusive)
    throw new RangeError('Chronology projection must be contained in the evaluated scope');
  if(sortedUnique(layers.map(l=>l.layerId)).join('|')!==sortedUnique(f.scope.layerIds).join('|'))
    throw new Error('Chronology projection layer membership mismatch');
  const orderedLayers=[...layers].sort((a,b)=>a.kind.localeCompare(b.kind));
  const normal=(s:string)=>orderedLayers.reduce((v,l)=>{const normalized=v.split(l.layerId).join(l.occurrenceKey);return l.periodKey?normalized.split(l.periodKey).join(l.occurrenceKey):normalized;},s);
  const keys=(v:readonly string[])=>sortedUnique(v.map(normal));
  const sources=(ids:readonly string[])=>sortedUnique(orderedLayers.filter(l=>ids.includes(l.layerId)).map(l=>l.occurrenceKey));
  const methodId=(method:string)=>f.methodJudgments.find(m=>m.method===method)?.temporalClaimId;
  const records:FlowRecord[]=[];
  const add=(kind:FlowKind,method:string,target:string,role:string,state:string,certainty:FlowCertainty,refs:readonly string[],
    opts:{routeKeys?:readonly string[];eventKeys?:readonly string[];sourceLayerIds?:readonly string[];exclusiveLayerId?:string;requiredLayerIds?:readonly string[];conditions?:readonly string[];evidence?:readonly string[];claimIds?:readonly string[]}={})=>{
    const t=normal(target),r=normal(role);
    const source=orderedLayers.find(l=>l.layerId===opts.exclusiveLayerId);
    records.push({key:JSON.stringify([kind,method,t,r]),kind,method,target:t,role:r,state,certainty:!f.scope.comparisonEligible?'withheld':certainty==='confirmed'&&(state.includes('candidate')||['conditional','unknown','mixed','opposed'].includes(state))?'conditional':certainty,
      routeKeys:keys(opts.routeKeys??[]),eventKeys:keys(opts.eventKeys??[]),sourceOccurrences:sources(opts.sourceLayerIds??[]),
      ...(source?{exclusiveOccurrence:source.occurrenceKey}:{}),...(opts.requiredLayerIds?{requiredOccurrences:sources(opts.requiredLayerIds)}:{}),conditions:keys(opts.conditions??[]),
      evidence:sortedUnique(opts.evidence??[]),recordRefs:sortedUnique(refs),claimIds:sortedUnique([f.claim.claimId,...(methodId(method)?[methodId(method)!]:[]),...(opts.claimIds??[])])});
  };
  const exactTargetSource=(target:string)=>orderedLayers.find(l=>target.startsWith(l.layerId+':'))?.layerId;
  const actionKey=(a:typeof f.actions[number])=>JSON.stringify([a.method,normal(a.targetKey),normal(a.role)]);
  for(const a of f.actions){
    const rootProof=a.rootIds.some(id=>scope.actualEffects?.roots.some(r=>r.id===id&&r.state!=='withheld'));
    const certainty=a.certainty==='confirmed'&&(a.eventKeys.length>0||a.direction==='maintain'&&rootProof)?'confirmed':a.certainty==='withheld'?'withheld':'conditional';
    const source=exactTargetSource(a.targetKey);
    add('action',a.method,a.targetKey,a.role,a.state,certainty,[a.id],{routeKeys:[...a.rootIds,...a.settlementIds,...a.dependencyKeys],
      eventKeys:a.eventKeys,sourceLayerIds:a.sourceLayerIds,...(source?{exclusiveLayerId:source}:{}),conditions:[...a.conditions,...a.limits,'목적:'+a.purpose,'기능 방향:'+a.direction],
      evidence:a.evidence,claimIds:[a.claimId]});
  }
  if(scope.actualEffects){
    for(const r of scope.actualEffects.roots){
      const sourceIds=sortedUnique([...r.supportLayerIds,...scope.actualEffects.contacts.filter(c=>r.relationIds.includes(c.id)).flatMap(c=>c.nodes)]);
      add('root','actual',r.id,'natal_root',r.state,knownRoot(r.state,r.baseline),[r.id],
        {routeKeys:[r.id],eventKeys:[...r.settlementIds.map(id=>'settlement:'+id),...r.exposedFunctionChanges.map(p=>p.pillar+':'+p.stem+':'+p.before+'>'+p.after)],
          sourceLayerIds:sourceIds,conditions:['원국 근 상태:'+r.baseline,'월령:'+String(r.seasonalPhase),'보완:'+r.compensation],
          claimIds:actualClaimId?[actualClaimId]:[],evidence:[r.reason,...r.relationIds.map(id=>'구조 접촉(효력 미확정): '+id),...r.exposedFunctionChanges.map(p=>'천간 기능 결산 '+p.pillar+':'+p.stem+' '+p.before+'→'+p.after)]});
    }
    for(const r of scope.actualEffects.newRootRoutes){
      const role=scope.actualEffects.dayMasterRoutes.find(p=>p.layerId===r.layerId&&p.stem===r.stem)?.role;
      add('root','actual',r.layerId+':stem:'+r.stem,'new_temporal_root','formed','confirmed',['newRootRoutes:'+r.layerId+':'+r.stem],
        {routeKeys:[r.layerId+':hidden:'+r.stem],eventKeys:['temporal:'+r.layerId+':stem:'+r.stem+':increase'],sourceLayerIds:[r.layerId],exclusiveLayerId:r.layerId,
          conditions:['월령:'+r.seasonalPhase,'국소 독립 통근이며 전체 명식 효력 아님',...(role?['일간 대비 역할:'+role]:[])],
          evidence:['기존 실제 근 엔진의 독립 통근·계절 지원 신규 경로'],claimIds:actualClaimId?[actualClaimId]:[]});
    }
  }
  const tong=scope.tongguanEffects;
  if(tong){
    for(const l of tong.rootLinks.links)for(const r of l.roots){
      add('root','tongguan',l.pathId,'temporal_root:'+r.rootId,r.state,r.state==='withheld'?'withheld':'confirmed',[l.pathId,r.rootId],
        {routeKeys:[r.rootId],sourceLayerIds:[l.stemLayerId,...(r.rootLayerId?[r.rootLayerId]:[])],exclusiveLayerId:l.stemLayerId,requiredLayerIds:[l.stemLayerId,...(r.rootLayerId?[r.rootLayerId]:[])],
          conditions:['월령:'+String(r.phase),r.rootScope],evidence:r.evidence});
    }
    for(const o of tong.oppositionEffects){
      for(const c of o.candidates){
        add('action','tongguan',c.pathId,'chain:'+o.oppositionId,c.chainEffect,c.chainCertainty==='local_path_evidence'?'confirmed':c.chainCertainty==='withheld'?'withheld':'conditional',[o.oppositionId,c.candidateId,c.pathId],
          {routeKeys:[...(c.pathEffect?.rootIds??[]),...(c.pathEffect?.settlementIds??[])],sourceLayerIds:c.pathEffect?.supportingLayerIds??[],conditions:[...c.conditions,'양단 연결:'+c.sourceConnection+'/'+c.targetConnection],evidence:c.evidence});
      }
      for(const c of o.newCandidates.filter(c=>c.state==='formed_candidate')){
        add('action','tongguan',c.pathId,'new_chain:'+o.oppositionId,c.state,'conditional',[o.oppositionId,c.pathId],
          {routeKeys:c.rootEvidenceIds,sourceLayerIds:[c.layerId],exclusiveLayerId:c.layerId,conditions:[c.connectionAssessment,'대립 완화 확정 아님'],evidence:c.evidence});
      }
    }
  }
  const b=scope.bingyakEffects;
  if(b){
    const medicineCertainty=(m:typeof b.medicineEffects[number]):FlowCertainty=>{
      if(m.state==='withheld')return 'withheld';
      if(m.baselineState!=='effective'||m.pathEffects.length===0||m.pathEffects.some(p=>p.state==='withheld'))return 'conditional';
      const states=m.pathEffects.map(p=>p.state);
      const actual=m.state==='strengthened'?states.some(s=>['strengthened','partially_strengthened','rescued'].includes(s)):
        m.state==='limited'?states.some(s=>['limited','weakened'].includes(s)):
        m.state==='damaged'||m.state==='lost'?states.includes(m.state):m.state==='maintained'&&states.every(s=>s==='maintained');
      return actual?'confirmed':'conditional';
    };
    for(const d of b.diseaseEffects){
      const paths=[...d.sourcePathEffects,...d.targetPathEffects,...d.blockerPathEffects];
      const certainty:FlowCertainty=d.state==='withheld'?'withheld':d.baselineState==='confirmed'&&paths.length>0&&paths.every(p=>p.state!=='withheld')&&['strengthened','weakened','limited','maintained'].includes(d.state)?'confirmed':'conditional';
      add('action','bingyak',d.diseaseId,'disease_state',d.state,certainty,[d.diseaseId],
        {routeKeys:paths.map(p=>p.pathId),sourceLayerIds:paths.flatMap(p=>p.supportingLayerIds),conditions:d.holds,evidence:d.evidence});
    }
    for(const m of b.medicineEffects)add('action','bingyak',m.medicineId,'medicine_state',m.state,medicineCertainty(m),[m.medicineId],
      {routeKeys:m.pathEffects.map(p=>p.pathId),sourceLayerIds:m.pathEffects.flatMap(p=>p.supportingLayerIds),conditions:m.holds,evidence:m.evidence});
    for(const r of b.rescueEffects){
      const routes=b.medicineEffects.filter(m=>r.baselineMedicineIds.includes(m.medicineId));
      const disease=b.diseaseEffects.find(d=>d.diseaseId===r.diseaseId);
      const certainty:FlowCertainty=r.state==='withheld'?'withheld':disease?.baselineState==='confirmed'&&routes.length>0&&routes.every(m=>medicineCertainty(m)==='confirmed')&&['maintained','strengthened','limited','damaged'].includes(r.state)?'confirmed':'conditional';
      add('action','bingyak',r.diseaseId,'rescue_state',r.state,certainty,[r.diseaseId,...r.supportingMedicineIds],
        {routeKeys:r.baselineMedicineIds,sourceLayerIds:routes.flatMap(m=>m.pathEffects.flatMap(p=>p.supportingLayerIds)),conditions:['구응 경로의 국소 효력이며 병의 완전 제거 확정 아님'],evidence:r.evidence});
    }
  }
  const p=scope.patternEffects;
  if(p){
    const g=p.geju,j=p.jonggyeok;
    if(g.coreChanges.length>0)add('action','geju','pattern_core','pattern_core_review',g.state,g.state==='withheld'?'withheld':'conditional',g.coreChanges.map(p=>p.key),
      {routeKeys:g.coreChanges.map(p=>p.key),conditions:g.holds,evidence:[g.baseline.status,g.state]});
    for(const r of g.routes){
      const paths=[r.helper,...r.supporting,...r.opposing];
      const local=r.completed&&!r.balancePending&&r.helper.baselineActive&&paths.every(p=>p.state!=='withheld')&&
        ['working','reinforced','limited','countered'].includes(r.state);
      add('action','geju',r.helper.key,'geju_rescue_route:'+r.action,r.state,r.state==='withheld'?'withheld':local?'confirmed':'conditional',paths.map(p=>p.key),
        {routeKeys:paths.flatMap(p=>[p.key,...p.rootIds]),conditions:['기존 구응 성립:'+r.completed,'균형 검토 필요:'+r.balancePending],evidence:[r.basis,r.action,...paths.map(p=>p.key+':'+p.state)]});
    }
    const target=j.pathChanges.filter(p=>j.targetRoles.includes(p.role)&&p.baselineState==='effective');
    const targetProof=j.baseline.status==='established'&&target.length>0&&target.every(p=>p.state!=='withheld'&&p.state!=='opposed')&&
      (j.targetForceState==='maintained'&&target.every(p=>p.state==='unchanged')||
        j.targetForceState==='strengthened'&&target.some(p=>['strengthened','partially_strengthened','rescued'].includes(p.state))||
        j.targetForceState==='weakened'&&target.some(p=>['limited','weakened','damaged','lost'].includes(p.state)));
    add('action','jonggyeok','target_force','target_force',j.targetForceState,j.targetForceState==='withheld'?'withheld':targetProof?'confirmed':'conditional',j.pathChanges.map(p=>p.id),
      {routeKeys:j.pathChanges.map(p=>p.id),sourceLayerIds:j.targetSupportRoutes.map(r=>r.layerId),conditions:[j.purityState],evidence:[j.baseline.status,j.state]});
  }
  if(scope.fuyiEffects){
    for(const r of scope.fuyiEffects.regulationRoutes){
      const paths=[r.path,...r.targets];
      const local=r.certainty==='confirmed'&&r.path.certainty==='confirmed'&&paths.every(p=>p.state!=='withheld')&&r.path.rootIds.length+r.path.settlementIds.length>0;
      add('action','fuyi',r.path.key,'regulation_route:'+r.action+':'+r.cause,r.state,r.state==='withheld'?'withheld':local?'confirmed':'conditional',paths.map(p=>p.key),
        {routeKeys:paths.flatMap(p=>[p.key,...p.rootIds,...p.settlementIds]),conditions:[...r.conditions,...r.risks,'조절 방향:'+r.balanceEffect,'원인 변화:'+r.causeEffect],evidence:[r.action,r.cause,...paths.map(p=>p.key+':'+p.state)]});
    }
  }
  for(const r of f.relations){
    const members=r.actionIds.map(id=>f.actions.find(a=>a.id===id)).filter((a):a is typeof f.actions[number]=>a!==undefined);
    if(members.length!==r.actionIds.length)continue;
    const semantic=sortedUnique(members.map(actionKey));
    const exclusives=sortedUnique(members.flatMap(a=>{const x=exactTargetSource(a.targetKey);return x?[x]:[];}));
    const exclusive=exclusives.length===1&&exclusives[0]?exclusives[0]:undefined;
    add('relation',r.left+'/'+r.right,semantic.join(' / '),'direct_method_relation',r.relation,r.certainty,[r.id,...r.actionIds],
      {routeKeys:[...r.rootIds,...r.settlementIds],eventKeys:r.eventKeys,sourceLayerIds:r.sourceLayerIds,requiredLayerIds:exclusives,...(exclusive?{exclusiveLayerId:exclusive}:{}),
        conditions:r.conditions,evidence:r.evidence,claimIds:r.claimIds});
  }
  for(const g of f.commonGroups){
    const member=f.actions.filter(a=>g.actionIds.includes(a.id));
    const owner=exactTargetSource(g.targetKey);
    add('relation','common',g.targetKey,'shared_event_group:'+g.eventKey+':'+g.direction+':'+g.purpose,'common_direction','confirmed',[g.id,...g.actionIds],
      {routeKeys:[g.eventKey],eventKeys:[g.eventKey],sourceLayerIds:member.flatMap(a=>a.sourceLayerIds),...(owner?{exclusiveLayerId:owner}:{}),
        conditions:['동일 기능은 한 번만 관측',...g.methods.map(m=>'독립 방법론:'+m)],evidence:['기존 최종 통합의 동일 기능 사건 그룹을 참조합니다.'],claimIds:g.claimIds});
  }
  for(const r of f.constraints){
    const target=keys(r.targetKeys).join(' / ');
    const owner=r.targetKeys.length===1?exactTargetSource(r.targetKeys[0]!):undefined;
    add('constraint',r.method,target,r.kind,r.state,r.certainty,[r.id],{routeKeys:r.targetKeys,...(owner?{exclusiveLayerId:owner,sourceLayerIds:[owner]}:{}),conditions:r.conditions,evidence:r.evidence,claimIds:[r.claimId]});
  }
  const climate=scope.tiaohouEffects?.seasonalBackground;
  if(climate){
    for(const axis of ['coldness','warmth','dryness','dampness'] as const){
      const level=climate.axisLevels.temporal[axis];
      add('climate','tiaohou',axis,'seasonal_background',level,climate.status==='compared'&&level!=='withheld'?'confirmed':'withheld',['seasonalBackground.axisLevels.temporal.'+axis],
        {routeKeys:['seasonal_axis:'+axis],sourceLayerIds:orderedLayers.filter(l=>l.kind==='monthly').map(l=>l.layerId),
          conditions:['원국 대비 축 변화:'+climate.axisChanges[axis],'계절 배경이며 명식 전체 조후 실효 확정 아님'],evidence:[climate.note]});
    }
  }
  const v={...bounds,layers:orderedLayers,eligible:f.scope.comparisonEligible,dayunKnown,finalClaimId:f.claim.claimId,
    methodClaimIds:sortedUnique(f.methodJudgments.flatMap(m=>m.temporalClaimId?[m.temporalClaimId]:[])),
    records:records.sort((a,b)=>a.key.localeCompare(b.key)||a.state.localeCompare(b.state)||a.recordRefs.join('|').localeCompare(b.recordRefs.join('|'))),
    holdReasons:sortedUnique([...f.holds.map(h=>h.code+': '+h.evidence.join(' / ')),...(dayunKnown?[]:['대운 계산 범위 미확인: 세운·월운만 독립 관찰'])])};
  return {...v,id:contentId('temporal_flow_frame',{start:v.start,endExclusive:v.endExclusive,finalClaimId:v.finalClaimId,layers:v.layers.map(l=>l.occurrenceKey)})};
}
interface ScopeBundle {scope:Scope;layers:FlowLayer[];dayunKnown:boolean}
interface Working {
  natal:Scenario;
  frames:FlowFrame[];
  parents:FlowFrame[];
  overlays:{frameId:string;parentId:string;kind:'dayun_to_annual'|'annual_to_joint'|'dayun_annual_to_joint'|'dayun_to_joint'|'monthly_to_joint'|'annual_monthly_to_joint';comparison:ReturnType<typeof compareFlowFrames>}[];
  claims:Map<string,InterpretationClaim>;
  evidence:Map<string,EvidenceIndexEntry>;
  calendarEvidence:Map<string,MonthlyInterpretationFacts['jeolBoundary']>;
}
function project(w:Working,bundle:ScopeBundle,bounds:{start:string;endExclusive:string}){
  const f=bundle.scope.finalIntegration,a=bundle.scope.actualEffects;
  let actualClaimId:string|undefined;
  if(a){
    const value={scopeId:f.scope.id,layerIds:a.layerIds,roots:a.roots,contacts:a.contacts,newRootRoutes:a.newRootRoutes,dayMasterRoutes:a.dayMasterRoutes};
    actualClaimId=contentId('expert_temporal_actual_reference',{snapshotId:f.claim.snapshotId,scenarioRef:f.claim.scenarioRef,finalClaimId:f.claim.claimId,value});
    if(!w.claims.has(actualClaimId)){
      const sourceRefs=sortedUnique([...f.sourceRefs,...a.roots.flatMap(r=>r.sourceRefs),...a.contacts.flatMap(c=>c.sources)]);
      const factRefs=sortedUnique(f.factRefs);
      const methodologyRef={id:'M-TEMPORAL-ACTUAL-RESULT-REFERENCE',version:'1.0.0-research'};
      const claim:InterpretationClaim={claimId:actualClaimId,schemaVersion:'1.0.0',snapshotId:f.claim.snapshotId,
        ...(f.claim.scenarioRef===undefined?{}:{scenarioRef:f.claim.scenarioRef}),taxonomy:{tier:'T9',category:'time_dynamics',subcategory:'actual_result_reference'},
        claimType:'TEMPORAL_ACTUAL_RESULT_REFERENCE',subject:'preserved_actual_root_and_contact_verdicts',predicate:'existing_scope_result_reference',value,methodologyRef,
        ruleRefs:[{ruleId:'expert-temporal-actual-result-reference.v1',version:methodologyRef.version,evaluationId:actualClaimId}],sourceRefs,factRefs,upstreamClaimRefs:[f.claim.claimId],state:'active'};
      w.claims.set(actualClaimId,claim);
      w.evidence.set(actualClaimId,{claimId:actualClaimId,sourceRefs,factRefs,upstreamClaimRefs:[f.claim.claimId],methodologyRef,ruleRefs:claim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))});
    }
  }
  return projectChronologyFrame(bundle.scope,bundle.layers,bounds,bundle.dayunKnown,actualClaimId);
}
function registerFrame(w:Working,frame:FlowFrame,parents:readonly ScopeBundle[]){
  w.frames.push(frame);
  for(const parent of parents){
    const interval=parent.scope.finalIntegration.scope.interval;
    if(interval.status!=='overlap'||interval.start>frame.start||interval.endExclusive<frame.endExclusive)continue;
    const p=project(w,parent,{start:interval.start,endExclusive:interval.endExclusive});
    w.parents.push(p);
    const kinds=p.layers.map(l=>l.kind);
    const kind=kinds.includes('dayun')&&kinds.includes('annual')?'dayun_annual_to_joint':kinds.includes('annual')&&kinds.includes('monthly')?'annual_monthly_to_joint':kinds.includes('dayun')?'dayun_to_joint':kinds.includes('monthly')?'monthly_to_joint':'annual_to_joint';
    w.overlays.push({frameId:frame.id,parentId:p.id,kind,comparison:compareFlowFrames(p,frame,'overlay')});
  }
}
function canonicalJsonObjectKeys(record:Record<string,unknown>):string[]{
  const arrayIndex=(key:string):number|undefined=>{
    const index=Number(key);
    return Number.isInteger(index)&&index>=0&&index<4294967295&&String(index)===key?index:undefined;
  };
  return Object.keys(record).filter(key=>typeof record[key]!=='function'&&typeof record[key]!=='symbol').sort((left,right)=>{
    const a=arrayIndex(left),b=arrayIndex(right);
    if(a!==undefined&&b!==undefined)return a-b;
    if(a!==undefined)return -1;
    if(b!==undefined)return 1;
    return left<right?-1:left>right?1:0;
  });
}
function updateCanonicalJsonHash(hash:Hash,value:unknown):void{
  if(value===undefined){hash.update('{"$undefined":true}');return;}
  if(typeof value==='number'&&!Number.isFinite(value)){hash.update('{"$number":');hash.update(JSON.stringify(String(value)));hash.update('}');return;}
  if(Array.isArray(value)){
    hash.update('[');
    for(let i=0;i<value.length;i++){
      if(i)hash.update(',');
      if(!Object.prototype.hasOwnProperty.call(value,i)){hash.update('null');continue;}
      const item=value[i];
      if(typeof item==='function'||typeof item==='symbol'){hash.update('null');continue;}
      updateCanonicalJsonHash(hash,item);
    }
    hash.update(']');
    return;
  }
  if(value===null||typeof value!=='object'){
    const serialized=JSON.stringify(value);
    if(serialized===undefined)throw new TypeError('Unsupported value in deterministic chronology hash.');
    hash.update(serialized);
    return;
  }
  const record=value as Record<string,unknown>;
  const keys=canonicalJsonObjectKeys(record);
  hash.update('{');
  for(let i=0;i<keys.length;i++){
    const key=keys[i]!;
    if(i)hash.update(',');
    hash.update(JSON.stringify(key));
    hash.update(':');
    updateCanonicalJsonHash(hash,record[key]);
  }
  hash.update('}');
}
function chronologyContentId(value:unknown):string{
  const hash=createHash('sha256');
  updateCanonicalJsonHash(hash,value);
  return 'expert_temporal_chronology_'+hash.digest('hex').slice(0,24);
}function makeClaim(natal:Scenario,value:unknown,sourceRefs:readonly string[],factRefs:readonly string[],upstreamClaimRefs:readonly string[]){
  const baseline=natal.integratedYongshin.claim;
  const claimId=chronologyContentId({snapshotId:baseline.snapshotId,scenarioRef:baseline.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:baseline.snapshotId,
    ...(baseline.scenarioRef===undefined?{}:{scenarioRef:baseline.scenarioRef}),taxonomy:{tier:'T9',category:'time_dynamics',subcategory:'observed_temporal_chronology'},
    claimType:'TEMPORAL_CHRONOLOGY',subject:'time_ordered_function_changes',predicate:'bounded_adjacent_period_comparison',value,methodologyRef:METHOD,
    ruleRefs:[{ruleId:'expert-temporal-chronology.v1',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:claim.ruleRefs.map(r=>({id:r.ruleId,version:r.version}))};
  return {claim,index};
}
function parentTrajectories(frames:readonly FlowFrame[],parents:readonly FlowFrame[],overlays:Working['overlays']){
  const byId=new Map(parents.map(p=>[p.id,p]));
  const kinds=['dayun','annual','monthly','dayun_annual','annual_monthly'] as const;
  return kinds.map(kind=>{
    const slices:{id:string;parentFrameId:string;start:string;endExclusive:string;finalClaimId:string;occurrenceKeys:readonly string[]}[]=[];
    const projected:FlowFrame[]=[];
    for(const f of frames){
      const exact=overlays.filter(o=>o.frameId===f.id).map(o=>byId.get(o.parentId)).filter((p):p is FlowFrame=>p!==undefined)
        .filter(p=>p.layers.map(l=>l.kind).sort().join('_')===kind.split('_').sort().join('_'));
      const own=f.layers.map(l=>l.kind).sort().join('_')===kind.split('_').sort().join('_')?f:undefined;
      const parent=own??exact.sort((a,b)=>a.id.localeCompare(b.id))[0];
      if(!parent)continue;
      const id=contentId('temporal_scope_slice',{kind,parentId:parent.id,start:f.start,endExclusive:f.endExclusive});
      slices.push({id,parentFrameId:parent.id,start:f.start,endExclusive:f.endExclusive,finalClaimId:parent.finalClaimId,occurrenceKeys:parent.layers.map(l=>l.occurrenceKey)});
      // A single or paired scope is independent of omitted layers. Missing
      // dayun is not an error for a deliberately annual/monthly-only comparison.
      projected.push({...parent,id,start:f.start,endExclusive:f.endExclusive,dayunKnown:true});
    }
    const flow=buildFlowSeries(projected);
    return {kind,slices,transitions:flow.transitions.map(t=>({...t,changes:t.changes.filter(c=>c.state!=='maintained')})),episodes:flow.episodes,
      independentScopeOnly:true as const,wholeChartPersistenceAuthorized:false as const};
  });
}
function finalize(w:Working,request:{start:string;endExclusive:string;referenceDateTime:string}){
  const series=buildFlowSeries(w.frames);
  const parents=unique(w.parents,f=>f.id).sort((a,b)=>a.id.localeCompare(b.id));
  const trajectories=parentTrajectories(series.frames,parents,w.overlays);
  const layers=unique([...series.frames,...parents].flatMap(f=>f.layers),l=>l.occurrenceKey);
  const periodSummaries=layers.map(l=>{
    const frames=series.frames.filter(f=>f.layers.some(p=>p.occurrenceKey===l.occurrenceKey));
    const frameIds=frames.map(f=>f.id);
    const independent=parents.filter(p=>p.layers.length===1&&p.layers[0]?.occurrenceKey===l.occurrenceKey);
    const combined=parents.filter(p=>p.layers.length>1&&p.layers.some(x=>x.occurrenceKey===l.occurrenceKey));
    return {kind:l.kind,occurrenceKey:l.occurrenceKey,pillar:l.pillar,effectiveStart:l.start,effectiveEndExclusive:l.endExclusive,
      observedIntervals:frames.map(f=>({start:f.start,endExclusive:f.endExclusive,frameId:f.id})),independentClaimIds:sortedUnique(independent.map(p=>p.finalClaimId)),
      combinedClaimIds:sortedUnique(combined.map(p=>p.finalClaimId)),jointClaimIds:sortedUnique(frames.map(f=>f.finalClaimId)),
      episodeIds:series.episodes.filter(e=>e.frameIds.some(id=>frameIds.includes(id))).map(e=>e.id),
      sustainedEpisodeIds:series.episodes.filter(e=>e.frameIds.filter(id=>frameIds.includes(id)).length>1&&e.certainty==='confirmed').map(e=>e.id),
      transitionIds:series.transitions.filter(t=>frameIds.includes(t.beforeId)||frameIds.includes(t.afterId)).map(t=>t.id),
      restrictionRecordRefs:sortedUnique(frames.flatMap(f=>f.records.filter(r=>r.kind==='constraint').flatMap(r=>r.recordRefs))),
      holds:sortedUnique(frames.flatMap(f=>f.holdReasons)),fullPeriodObserved:frames.length>0&&frames[0]!.start===l.start&&frames.at(-1)!.endExclusive===l.endExclusive&&frames.every((f,i)=>i===0||frames[i-1]!.endExclusive===f.start),
      semantics:'observed_intervals_only' as const};
  }).sort((a,b)=>a.effectiveStart.localeCompare(b.effectiveStart)||a.kind.localeCompare(b.kind));
  const coverageHolds:string[]=[];
  if(!series.frames.length||series.frames[0]!.start!==request.start||series.frames.at(-1)!.endExclusive!==request.endExclusive)coverageHolds.push('요청 범위 일부에 기존 계산 결과가 없습니다.');
  if(series.transitions.some(t=>t.status!=='compared'))coverageHolds.push('불연속 또는 중복 구간은 지속 판정에서 제외합니다.');
  if(series.frames.some(f=>!f.dayunKnown))coverageHolds.push('대운 미확인 구간은 세운·월운 부분 관찰입니다.');
  if(series.frames.some(f=>!f.eligible))coverageHolds.push('일부 구간의 실제 작용 근거가 부족합니다.');
  const upstreamClaimIds=sortedUnique([w.natal.integratedYongshin.claim.claimId,...[...series.frames,...parents].flatMap(f=>[f.finalClaimId,...f.methodClaimIds,...f.records.flatMap(r=>r.claimIds)])]);
  const catalog=new Map<string,InterpretationClaim>(),indexes=new Map<string,EvidenceIndexEntry>();
  const pending=[...upstreamClaimIds];
  const unresolved=new Set<string>();
  while(pending.length){
    const id=pending.pop()!;
    if(catalog.has(id)||unresolved.has(id))continue;
    const c=w.claims.get(id),e=w.evidence.get(id);
    if(!c||!e){unresolved.add(id);continue;}
    catalog.set(id,c);indexes.set(id,e);pending.push(...c.upstreamClaimRefs,...e.upstreamClaimRefs);
  }
  const usedUpstream=upstreamClaimIds.filter(id=>catalog.has(id));
  if(unresolved.size)coverageHolds.push('일부 기존 상위 Claim의 원본 인덱스가 이 연구 판독 범위에 포함되지 않았습니다.');
  const sourceRefs=sortedUnique([...indexes.values()].flatMap(e=>e.sourceRefs)),factRefs=sortedUnique([...indexes.values()].flatMap(e=>e.factRefs));
  const result={policy:'temporal-chronology-v1-research' as const,request,...series,parentFrames:parents,calendarEvidence:[...w.calendarEvidence.values()].sort((a,b)=>a.at.localeCompare(b.at)),
    overlays:unique(w.overlays,o=>o.frameId+'|'+o.parentId).sort((a,b)=>a.frameId.localeCompare(b.frameId)||a.parentId.localeCompare(b.parentId)),
    periodSummaries,trajectories,coverageHolds,unresolvedUpstreamClaimIds:[...unresolved].sort(),currentFrameId:series.frames.find(f=>f.start<=request.referenceDateTime&&request.referenceDateTime<f.endExclusive)?.id??null,
    natalClaimId:w.natal.integratedYongshin.claim.claimId,upstreamClaimIds:usedUpstream,
    natalMutationAuthorized:false as const,priorIntegrationMutationAuthorized:false as const,causalAttributionAuthorized:false as const,
    netFortunePolarity:'not_assigned' as const,numericScoreAuthorized:false as const,eventPredictionAuthorized:false as const,productReleaseAuthorized:false as const};
  return {...result,...makeClaim(w.natal,result,sourceRefs,factRefs,usedUpstream),
    upstreamClaims:[...catalog.values()].sort((a,b)=>a.claimId.localeCompare(b.claimId)),upstreamEvidence:[...indexes.values()].sort((a,b)=>a.claimId.localeCompare(b.claimId))};
}
export function buildExpertTemporalChronology(input:ChronologyInput){
  const {startMonth,monthCount}=input;
  if(!Number.isInteger(startMonth.year)||startMonth.year<1801||startMonth.year>2299||!Number.isInteger(startMonth.month)||startMonth.month<1||startMonth.month>12||
    !Number.isInteger(monthCount)||monthCount<1||monthCount>120||monthAt(startMonth,monthCount-1).year>2299||!Number.isFinite(Date.parse(input.referenceDateTime))||!/(?:Z|[+-]\d{2}:\d{2})$/u.test(input.referenceDateTime))
    throw new RangeError('Chronology requires 1–120 civil months within 1801–2299 and a valid reference instant.');
  if(input.snapshot.snapshotId!==input.assessment.snapshotId||input.snapshot.calculationHash!==input.assessment.calculationHash)throw new Error('Snapshot mismatch');
  const referenceDateTime=toUtc(input.referenceDateTime);
  const request={start:iso(startMonth.year,startMonth.month),endExclusive:iso(monthAt(startMonth,monthCount).year,monthAt(startMonth,monthCount).month),referenceDateTime};
  const work:Working[]=input.assessment.scenarios.map(natal=>({natal,frames:[],parents:[],overlays:[],claims:new Map([...input.assessment.sourceEvidenceClaims,natal.tongguanUse.needClaim,natal.tiaohouUse.needClaim,natal.bingyakMethodComparison.claim,natal.tongguanMethodComparison.claim].map(c=>[c.claimId,c])),evidence:new Map(Object.entries(input.assessment.evidenceIndex)),calendarEvidence:new Map()}));
  const factsCache=new Map<string,MonthlyInterpretationFacts>();
  const getFacts=(m:Month)=>{const key=m.year+':'+m.month;let facts=factsCache.get(key);if(!facts){facts=monthlyFacts(input.snapshot,m,referenceDateTime);factsCache.set(key,facts);}return facts;};
  for(let i=0;i<monthCount;i++){
    const m=monthAt(startMonth,i),facts=getFacts(m),prev=getFacts(monthAt(m,-1)).jeolBoundary.at,next=getFacts(monthAt(m,1)).jeolBoundary.at;
    const effectiveYears=m.month===1?[m.year-1]:m.month===2?[m.year-1,m.year]:[m.year];
    for(const year of effectiveYears){
      const args:ExpertTemporalIntegratedInput={snapshot:input.snapshot,assessment:input.assessment,targetYear:m.year,targetMonth:m.month,referenceDateTime};
      const reading=buildExpertTemporalSolarYearIntegration(args,year);
      for(let k=0;k<reading.scenarios.length;k++){
        const s=reading.scenarios[k]!,w=work[k]!;
        const solarWindow=reading.temporalFacts.solarYearWindow!;
        for(const b of [solarWindow.startBoundary,solarWindow.endBoundary,getFacts(monthAt(m,-1)).jeolBoundary,facts.jeolBoundary,getFacts(monthAt(m,1)).jeolBoundary])w.calendarEvidence.set(b.at,b);
        for(const c of [...s.natalClaims,...s.temporalClaims])w.claims.set(c.claimId,c);
        for(const e of [...s.natalEvidence,...s.temporalEvidence])w.evidence.set(e.claimId,e);
        const all=[...s.dayun.layers,s.annual,...s.monthly];
        const view=new Map(all.map(l=>[l.layer.layerId,layerView(l.layer,facts,prev,next)]));
        const bundle=(scope:Scope,known:boolean):ScopeBundle=>({scope,layers:scope.finalIntegration.scope.layerIds.map(id=>view.get(id)!),dayunKnown:known});
        const annual=bundle(s.annual,true);
        for(const ml of s.monthly){
          const ms=ml.finalIntegration.scope.interval;
          const as=s.annual.finalIntegration.scope.interval;
          if(ms.status!=='overlap'||as.status!=='overlap')continue;
          const desired=window(ms.start,ms.endExclusive,as.start,as.endExclusive);
          if(!desired)continue;
          const am=s.annualMonthlyInteractions.find(x=>x.rightLayerId===ml.layer.layerId&&x.activeInterval.status==='overlap');
          if(!am)continue;
          const joint=s.timepoints.filter(t=>t.monthlyLayerId===ml.layer.layerId&&t.dayunLayerId!==undefined&&t.activeInterval.status==='overlap').sort((a,b)=>{
            const x=a.activeInterval,y=b.activeInterval;return x.status==='overlap'&&y.status==='overlap'?x.start.localeCompare(y.start):0;
          });
          let cursor=desired.start;
          const partial=(start:string,endExclusive:string)=>{
            if(start>=endExclusive)return;
            const frame=project(w,bundle(am,false),{start,endExclusive});
            registerFrame(w,frame,[bundle(s.annual,false),bundle(ml,false)]);
          };
          for(const t of joint){
            if(t.activeInterval.status!=='overlap')continue;
            const bounds=window(desired.start,desired.endExclusive,t.activeInterval.start,t.activeInterval.endExclusive);
            if(!bounds)continue;
            if(bounds.start<cursor)throw new Error('Overlapping dayun segments in chronology');
            partial(cursor,bounds.start);
            const dayun=s.dayun.layers.find(l=>l.layer.layerId===t.dayunLayerId)!;
            const da=s.dayunAnnualInteractions.find(x=>x.leftLayerId===t.dayunLayerId&&x.activeInterval.status==='overlap');
            const frame=project(w,bundle(t,true),bounds);
            registerFrame(w,frame,[bundle(dayun,true),annual,bundle(ml,true),...(da?[bundle(da,true)]:[]),bundle(am,true)]);
            if(da){
              const d=project(w,bundle(dayun,true),{start:dayun.finalIntegration.scope.interval.status==='overlap'?dayun.finalIntegration.scope.interval.start:bounds.start,endExclusive:dayun.finalIntegration.scope.interval.status==='overlap'?dayun.finalIntegration.scope.interval.endExclusive:bounds.endExclusive});
              if(da.activeInterval.status==='overlap'){
                const a=project(w,bundle(da,true),{start:da.activeInterval.start,endExclusive:da.activeInterval.endExclusive});
                w.overlays.push({frameId:a.id,parentId:d.id,kind:'dayun_to_annual',comparison:compareFlowFrames(d,a,'overlay')});
              }
            }
            cursor=bounds.endExclusive;
          }
          partial(cursor,desired.endExclusive);
        }
      }
    }
  }
  return {schemaVersion:'myeongha-expert-temporal-chronology-v1' as const,snapshotId:input.snapshot.snapshotId,calculationHash:input.snapshot.calculationHash,
    request,scenarios:work.map(w=>finalize(w,request)),productReleaseAuthorized:false as const};
}
export type ExpertTemporalChronology=ReturnType<typeof buildExpertTemporalChronology>;
