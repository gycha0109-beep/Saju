import { contentId, sortedUnique } from './expert-temporal-final-relations.js';
export type FlowCertainty='confirmed'|'conditional'|'withheld';
export type FlowKind='action'|'root'|'relation'|'constraint'|'climate';
export type FlowLayerKind='dayun'|'annual'|'monthly';
export interface FlowLayer {
  kind:FlowLayerKind;
  layerId:string;
  occurrenceKey:string;
  periodKey?:string;
  pillar:string;
  start:string;
  endExclusive:string;
}
export interface FlowRecord {
  key:string;
  kind:FlowKind;
  method:string;
  target:string;
  role:string;
  state:string;
  certainty:FlowCertainty;
  routeKeys:readonly string[];
  eventKeys:readonly string[];
  sourceOccurrences:readonly string[];
  exclusiveOccurrence?:string;
  requiredOccurrences?:readonly string[];
  conditions:readonly string[];
  evidence:readonly string[];
  recordRefs:readonly string[];
  claimIds:readonly string[];
}
export interface FlowFrame {
  id:string;
  start:string;
  endExclusive:string;
  layers:readonly FlowLayer[];
  eligible:boolean;
  dayunKnown:boolean;
  finalClaimId:string;
  methodClaimIds:readonly string[];
  records:readonly FlowRecord[];
  holdReasons:readonly string[];
}
export type FlowChangeState='maintained'|'strengthened'|'weakened'|'limited'|'damaged'|'ended'|'formed'|'recovered'|'source_ended'|'condition_changed'|'route_changed'|'newly_observed'|'withheld';
export interface FlowChange {
  id:string;
  key:string;
  kind:FlowKind;
  method:string;
  target:string;
  role:string;
  state:FlowChangeState;
  certainty:FlowCertainty;
  beforeStates:readonly string[];
  afterStates:readonly string[];
  beforeRefs:readonly string[];
  afterRefs:readonly string[];
  claimIds:readonly string[];
  causeCodes:readonly string[];
  sourceOccurrences:readonly string[];
  conditions:readonly string[];
  evidence:readonly string[];
  causeStatus:'local_basis_identified'|'unresolved';
  causalAttributionAuthorized:false;
}
const distinct=(v:readonly FlowRecord[],pick:(r:FlowRecord)=>string)=>sortedUnique(v.map(pick));
const ordered=(a:readonly string[],b:readonly string[])=>sortedUnique(a).join('\u001f')===sortedUnique(b).join('\u001f');
const required=(r:FlowRecord)=>sortedUnique([...(r.requiredOccurrences??[]),...(r.exclusiveOccurrence?[r.exclusiveOccurrence]:[])]);
const signature=(r:FlowRecord)=>JSON.stringify([r.state,r.certainty,sortedUnique(r.routeKeys),sortedUnique(r.eventKeys),r.kind==='climate'?[]:sortedUnique(r.sourceOccurrences),required(r),sortedUnique(r.conditions)]);
const negative=(s:string)=>['weakened','limited','damaged','lost','countered','collapse_candidate'].includes(s);
const maintained=(s:string)=>['maintained','unchanged','working','preserved','available','no_confirmed_change'].includes(s);
const positive=(s:string)=>['strengthened','partially_strengthened','rescued','reinforced','formed'].includes(s);
const known=(r:FlowRecord)=>r.certainty==='confirmed'&&!['withheld','unknown','conditional','mixed','opposed','not_applicable'].includes(r.state)&&!r.state.includes('candidate');
const uniqRecords=(records:readonly FlowRecord[])=>{
  const out=new Map<string,FlowRecord>();
  for(const r of records){
    const id=JSON.stringify([r.key,signature(r)]);
    const old=out.get(id);
    out.set(id,{...r,recordRefs:sortedUnique([...(old?.recordRefs??[]),...r.recordRefs]),claimIds:sortedUnique([...(old?.claimIds??[]),...r.claimIds]),evidence:sortedUnique([...(old?.evidence??[]),...r.evidence])});
  }
  return [...out.values()].sort((a,b)=>a.key.localeCompare(b.key)||signature(a).localeCompare(signature(b)));
};
function byKey(records:readonly FlowRecord[]){
  const map=new Map<string,FlowRecord[]>();
  for(const r of uniqRecords(records))map.set(r.key,[...(map.get(r.key)??[]),r]);
  return map;
}
export function boundaryKinds(before:FlowFrame,after:FlowFrame){
  const kinds:string[]=[];
  for(const kind of ['dayun','annual','monthly'] as const){
    const a=before.layers.find(l=>l.kind===kind),b=after.layers.find(l=>l.kind===kind);
    if(a?.occurrenceKey===b?.occurrenceKey)continue;
    if(kind==='dayun')kinds.push(a&&b&&a.endExclusive===after.start&&b.start===after.start?'dayun_replacement':!a&&b?.start===after.start?'dayun_start':!b&&a?.endExclusive===after.start?'dayun_end':'dayun_coverage_changed');
    else if(kind==='annual')kinds.push(a?.endExclusive===after.start&&b?.start===after.start?'annual_ipchun':'annual_context_changed');
    else kinds.push(a?.endExclusive===after.start&&b?.start===after.start?'monthly_jeol':'monthly_context_changed');
  }
  return kinds;
}
function classify(a:FlowRecord[],b:FlowRecord[],before:FlowFrame,after:FlowFrame,overlay:boolean):{state:FlowChangeState;certainty:FlowCertainty;note:string}{
  const p=a[0],q=b[0];
  const all=[...a,...b];
  const expired=(r:FlowRecord)=>required(r).some(id=>!after.layers.some(l=>l.occurrenceKey===id)&&before.layers.some(l=>l.occurrenceKey===id&&l.endExclusive===after.start));
  if(!overlay&&a.length===1&&p&&!q&&p.certainty!=='withheld'&&expired(p))return {state:'source_ended',certainty:p.certainty,note:'정확한 시간 출처의 기간 종료입니다. 후속 전체 기능·복귀는 별도 판단합니다.'};
  if(!before.eligible||!after.eligible||before.dayunKnown!==after.dayunKnown)
    return {state:'withheld',certainty:'withheld',note:'원국·공통 구간 또는 대운의 확인 범위가 부족하여 전체 작용 전환을 확정하지 않습니다.'};
  if(a.length>1||b.length>1)return {state:'withheld',certainty:'withheld',note:'동일 경로에 복수 기능 상태가 남아 단일 변화 방향을 확정하지 않습니다.'};
  if(!p&&q){
    const incoming=required(q).filter(id=>!before.layers.some(l=>l.occurrenceKey===id));
    if(known(q)&&incoming.length>0&&q.state==='formed'&&(overlay||after.layers.some(l=>incoming.includes(l.occurrenceKey)&&l.start===after.start)))return {state:'formed',certainty:'confirmed',note:'새 시간 경로의 실제 형성 판정이 존재합니다.'};
    return {state:'newly_observed',certainty:known(q)?'confirmed':q.certainty,note:'후속 구간에서 처음 관찰된 기록입니다. 이전 구간에서 실제 부재했다는 뜻은 아닙니다.'};
  }
  if(p&&!q){
    return {state:'withheld',certainty:'withheld',note:'후속 독립 판정에 같은 경로가 없습니다. 실제 소멸·복귀를 추정하지 않습니다.'};
  }
  if(!p||!q)return {state:'withheld',certainty:'withheld',note:'비교 기록 부족'};
  const exactRoute=ordered(p.routeKeys,q.routeKeys);
  const exactConditions=ordered(p.conditions,q.conditions)&&(p.kind==='climate'||ordered(p.sourceOccurrences,q.sourceOccurrences))&&ordered(p.eventKeys,q.eventKeys)&&ordered(required(p),required(q));
  if(all.some(r=>!known(r))){
    if(signature(p)===signature(q))return {state:'maintained',certainty:all.some(r=>r.certainty==='withheld')?'withheld':'conditional',note:'동일 조건부 또는 유보 기록이 반복됩니다. 실제 효력의 지속은 미확정입니다.'};
    return {state:exactRoute?'condition_changed':'route_changed',certainty:all.some(r=>r.certainty==='withheld')?'withheld':'conditional',note:'조건부 또는 유보 근거 변화만 관찰합니다.'};
  }
  if(!exactRoute)return {state:'route_changed',certainty:'confirmed',note:'동일 대상의 실제 근·결산 경로가 달라졌습니다. 동일 작용의 지속으로 합치지 않습니다.'};
  if(p.kind==='climate'){
    const levels=['low','moderate','high'];
    const x=levels.indexOf(p.state),y=levels.indexOf(q.state);
    if(x>=0&&y>=0&&x!==y)return {state:y>x?'strengthened':'weakened',certainty:'confirmed',note:'기존 조후 엔진의 계절 배경 축 수준 비교이며 명식 전체 조후 효력은 아닙니다.'};
  }
  if(p.state===q.state)return {state:exactConditions?'maintained':'condition_changed',certainty:'confirmed',note:exactConditions?'같은 실제 경로와 효력·조건이 인접 범위에서 재확인됐습니다.':'같은 효력 상태에서 지원 경로 또는 성립 조건이 달라졌습니다.'};
  if(p.kind==='relation'&&p.state!==q.state){
    if(q.state==='actual_opposition')return {state:'formed',certainty:'confirmed',note:'동일 관계 경로가 후속 구간에서 실제 상반으로 독립 확인됐습니다.'};
    if(p.state==='actual_opposition')return {state:'ended',certainty:'confirmed',note:'동일 관계 경로가 후속 구간에서 다른 확정 관계로 판정됐습니다. 다른 상반의 종료까지 추정하지 않습니다.'};
  }
  if(q.state==='lost')return {state:'ended',certainty:'confirmed',note:'후속 개별 판정의 소멸 상태를 참조합니다.'};
  if(q.state==='damaged')return {state:'damaged',certainty:'confirmed',note:'후속 개별 판정의 손상 상태를 참조합니다.'};
  if(q.state==='limited'||q.state==='countered')return {state:'limited',certainty:'confirmed',note:'후속 개별 판정의 국소 제한을 참조합니다.'};
  if(q.state==='weakened')return {state:'weakened',certainty:'confirmed',note:'후속 개별 판정의 국소 약화를 참조합니다.'};
  if(q.state==='rescued'||negative(p.state)&&(maintained(q.state)||positive(q.state)))return {state:'recovered',certainty:'confirmed',note:'동일 경로의 후속 구응·유지·강화 상태가 독립 확인되었습니다. 전체 구조 복귀는 아닙니다.'};
  if(q.state==='formed')return {state:'formed',certainty:'confirmed',note:'후속 개별 판정에서 신규 경로 형성을 확인합니다.'};
  if(positive(q.state)&&!positive(p.state))return {state:'strengthened',certainty:'confirmed',note:'기존 기준에 대한 후속 강화 상태를 참조합니다. 수치 세력 차이는 계산하지 않습니다.'};
  if(positive(p.state)&&maintained(q.state))return {state:'condition_changed',certainty:'confirmed',note:'기존 강화 관찰은 유지 상태로 바뀌었습니다. 실제 감소량은 확정하지 않습니다.'};
  return {state:'condition_changed',certainty:'confirmed',note:'독립 판정의 상태가 변경됐습니다. 세력 크기·우선순위는 추론하지 않습니다.'};
}
export function compareFlowFrames(before:FlowFrame,after:FlowFrame,mode:'adjacent'|'overlay'='adjacent'){
  return compareGroupedFlowFrames(before,after,mode);
}
// The groups are exact results of the existing byKey function, local to this
// series. Reuse them across adjacent comparisons and episode construction.
function compareGroupedFlowFrames(before:FlowFrame,after:FlowFrame,mode:'adjacent'|'overlay',beforeGrouped?:ReturnType<typeof byKey>,afterGrouped?:ReturnType<typeof byKey>){
  const adjacent=before.endExclusive===after.start;
  if(mode==='adjacent'&&!adjacent)return {status:'gap_or_overlap' as const,boundaries:[] as string[],changes:[] as FlowChange[],holds:['인접하지 않는 범위는 지속·종료·상반 비교를 하지 않습니다.']};
  if(mode==='overlay'&&!(before.start<=after.start&&before.endExclusive>=after.endExclusive))return {status:'gap_or_overlap' as const,boundaries:[] as string[],changes:[] as FlowChange[],holds:['상위 운의 실제 적용 범위가 하위 구간을 포함하지 않습니다.']};
  const a=beforeGrouped??byKey(before.records),b=afterGrouped??byKey(after.records);
  const boundaries=mode==='adjacent'?boundaryKinds(before,after):[];
  const changes=sortedUnique([...a.keys(),...b.keys()]).map(key=>{
    const left=a.get(key)??[],right=b.get(key)??[],r=(right[0]??left[0])!;
    const result=classify(left,right,before,after,mode==='overlay');
    const causeCodes:string[]=[];
    const sources=sortedUnique([...left,...right].flatMap(p=>p.sourceOccurrences));
    if(!ordered(left.flatMap(p=>p.sourceOccurrences),right.flatMap(p=>p.sourceOccurrences)))causeCodes.push('support_source_changed');
    if(!ordered(left.flatMap(p=>p.routeKeys),right.flatMap(p=>p.routeKeys)))causeCodes.push('path_basis_changed');
    if(!ordered(left.flatMap(p=>p.eventKeys),right.flatMap(p=>p.eventKeys)))causeCodes.push('function_evidence_changed');
    if(!ordered(left.flatMap(p=>p.conditions),right.flatMap(p=>p.conditions)))causeCodes.push('condition_changed');
    if(result.state!=='maintained'){
      if(r.kind==='root')causeCodes.push('root_function_review');
      if(r.kind==='climate')causeCodes.push('seasonal_axis_review');
      if(r.kind==='relation')causeCodes.push('method_relation_changed');
      if(r.kind==='constraint')causeCodes.push('restriction_or_candidate_changed');
      if(r.method==='tongguan')causeCodes.push('mediation_path_review');
      if(r.method==='bingyak'||r.role.includes('rescue'))causeCodes.push('rescue_or_medicine_review');
            const reasons=[...left,...right].flatMap(r=>r.evidence);
      if(reasons.some(x=>x==='independent_rooted_resource_route'))causeCodes.push('rooted_resource_support_observed');
      if(reasons.some(x=>x==='independent_rooted_peer_route'||x==='independent_same_element_peer_route'))causeCodes.push('rooted_peer_support_observed');
      if(reasons.some(x=>x==='isolated_clash_with_rooted_seasonal_controller'))causeCodes.push('bounded_control_clash_observed');
      if(reasons.some(x=>x.startsWith('천간 기능 결산')))causeCodes.push('exact_stem_settlement_observed');
      if(reasons.some(x=>x==='branch_contact_effect_unsettled'))causeCodes.push('contact_effect_unsettled');
      if(!causeCodes.length)causeCodes.push('specific_cause_unresolved');
    }
    const localBasis=result.certainty==='confirmed'&&(result.state==='source_ended'||result.state==='formed'&&r.kind!=='relation'||causeCodes.some(x=>['rooted_resource_support_observed','rooted_peer_support_observed','bounded_control_clash_observed','exact_stem_settlement_observed'].includes(x))||r.kind==='climate'&&['strengthened','weakened'].includes(result.state));
    const v={key,kind:r.kind,method:r.method,target:r.target,role:r.role,state:result.state,certainty:result.certainty,
      beforeStates:distinct(left,p=>p.state),afterStates:distinct(right,p=>p.state),beforeRefs:sortedUnique(left.flatMap(p=>p.recordRefs)),afterRefs:sortedUnique(right.flatMap(p=>p.recordRefs)),
      claimIds:sortedUnique([before.finalClaimId,after.finalClaimId,...left.flatMap(p=>p.claimIds),...right.flatMap(p=>p.claimIds)]),
      causeCodes:sortedUnique(causeCodes),sourceOccurrences:sources,conditions:sortedUnique([...left,...right].flatMap(p=>p.conditions)),
      causeStatus:localBasis?'local_basis_identified' as const:'unresolved' as const,evidence:sortedUnique([result.note,...left.flatMap(p=>p.evidence),...right.flatMap(p=>p.evidence)]),causalAttributionAuthorized:false as const};
    return {...v,id:contentId('temporal_flow_change',{before:before.id,after:after.id,mode,...v})};
  });
  return {status:'compared' as const,boundaries,changes,holds:before.eligible&&after.eligible&&before.dayunKnown===after.dayunKnown?[]:['한쪽 범위의 전체 실제 작용 근거가 부족합니다.']};
}
export function buildFlowSeries(frames:readonly FlowFrame[]){
  const orderedFrames=[...new Map(frames.map(f=>[f.id,f])).values()].sort((a,b)=>a.start.localeCompare(b.start)||a.endExclusive.localeCompare(b.endExclusive)||a.id.localeCompare(b.id));
  const transitions:({id:string;beforeId:string;afterId:string;at:string;majorChangeIds:string[]}&ReturnType<typeof compareFlowFrames>)[]=[];
  let previousGrouped:ReturnType<typeof byKey>|undefined;
  const episodes:{id:string;key:string;kind:FlowKind;method:string;target:string;role:string;state:string;certainty:FlowCertainty;start:string;endExclusive:string;frameIds:string[];claimIds:string[];sourceOccurrences:readonly string[];conditions:readonly string[];recordRefs:string[];durationMs:number;scope:'observed_only';dayunKnown:boolean;supportKinds:FlowLayerKind[];temporary:'monthly_source'|'annual_source'|'dayun_source'|'not_established'}[]=[];
  const active=new Map<string,typeof episodes[number]>();
  for(const [i,f] of orderedFrames.entries()){
    const current=new Map<string,typeof episodes[number]>();
    const grouped=byKey(f.records);
    if(i>0){
      const before=orderedFrames[i-1]!,after=f;
      const c=compareGroupedFlowFrames(before,after,'adjacent',previousGrouped,grouped);
      const majorChangeIds=c.changes.filter(x=>x.certainty==='confirmed'&&x.state!=='maintained'&&x.state!=='withheld'&&x.state!=='newly_observed').map(x=>x.id);
      transitions.push({id:contentId('temporal_flow_boundary',{before:before.id,after:after.id}),beforeId:before.id,afterId:after.id,at:after.start,...c,majorChangeIds});
    }
    previousGrouped=grouped;
    for(const records of grouped.values()){
      if(records.length!==1)continue;
      const r=records[0]!;
      if(!f.eligible||r.certainty==='withheld')continue;
      const k=JSON.stringify([r.key,signature(r)]);
      const previous=active.get(k);
      if(previous&&previous.endExclusive===f.start&&previous.dayunKnown===f.dayunKnown){
        previous.endExclusive=f.endExclusive;previous.frameIds.push(f.id);
        previous.claimIds=sortedUnique([...previous.claimIds,f.finalClaimId,...r.claimIds]);
        previous.recordRefs=sortedUnique([...previous.recordRefs,...r.recordRefs]);
        previous.sourceOccurrences=sortedUnique([...previous.sourceOccurrences,...r.sourceOccurrences]);
        previous.supportKinds=[...new Set([...previous.supportKinds,...f.layers.filter(l=>r.sourceOccurrences.includes(l.occurrenceKey)).map(l=>l.kind)])].sort();
        previous.durationMs=Date.parse(previous.endExclusive)-Date.parse(previous.start);
        current.set(k,previous);
      }else{
        const source=[...f.layers.filter(l=>required(r).includes(l.occurrenceKey))].sort((a,b)=>['monthly','annual','dayun'].indexOf(a.kind)-['monthly','annual','dayun'].indexOf(b.kind))[0];
        const supportKinds=[...new Set(f.layers.filter(l=>r.sourceOccurrences.includes(l.occurrenceKey)).map(l=>l.kind))].sort();
        const e={id:contentId('temporal_flow_episode',{key:k,start:f.start}),key:r.key,kind:r.kind,method:r.method,target:r.target,role:r.role,state:r.state,certainty:r.certainty,
          start:f.start,endExclusive:f.endExclusive,frameIds:[f.id],claimIds:sortedUnique([f.finalClaimId,...r.claimIds]),sourceOccurrences:r.sourceOccurrences,conditions:r.conditions,
          recordRefs:[...r.recordRefs],durationMs:Date.parse(f.endExclusive)-Date.parse(f.start),scope:'observed_only' as const,dayunKnown:f.dayunKnown,supportKinds,
          temporary:source?.kind==='monthly'?'monthly_source' as const:source?.kind==='annual'?'annual_source' as const:source?.kind==='dayun'?'dayun_source' as const:'not_established' as const};
        episodes.push(e);current.set(k,e);
      }
    }
    active.clear();for(const [k,v] of current)active.set(k,v);
  }
  return {frames:orderedFrames,transitions,episodes:episodes.sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id))};
}
