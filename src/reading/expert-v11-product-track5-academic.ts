import {isDeepStrictEqual} from 'node:util';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import {buildExpertAcademicDomain} from './expert-academic-domain.js';
import {runExpertAcademicChapter,reviewAcademicChains,evaluateAcademicStars} from './expert-academic-final.js';
import {resolveDomainOccurrence,selectExactDomainRecords} from './expert-domain-context.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import type {FlowFrame,FlowRecord} from './expert-temporal-flow-series.js';
import type {TenGod,HeavenlyStem} from '../contracts/calculation.js';
import {getTenGod} from 'manseryeok';
import {TRACK5_SOURCES,TRACK5_APPLICATION_LIMIT} from '../research/expert-v11-product-track5-sources.js';

export type Track5ChapterId='academic.admission'|'academic.major';
export type Track5State='established'|'limited'|'not_established'|'withheld';
export type Track5Context={currentEducationStage?:string;targetEducationStage?:string;targetRequirements?:readonly string[];interests?:readonly string[];actualWork?:readonly string[];curriculum?:readonly string[];period?:{start:string;endExclusive:string};personRef?:string};
const ROLES=[
 {id:'reception',gods:['정인','편인'],tasks:['자료 검토','개념 정리','문헌 탐구'],source:'SRC-V11-T5-YIN'},
 {id:'production',gods:['식신','상관'],tasks:['분석·설명','실험·제작','비판적 표현'],source:'SRC-V11-T5-FOOD'},
 {id:'discipline',gods:['정관','편관'],tasks:['절차 준수','평가 기준 적용','제약 아래 과제 수행'],source:'SRC-V11-T5-OFFICER'}
] as const;
const negative=['limited','damaged','weakened','lost','countered','restricted'];
const positive=['working','effective','maintained','unchanged','preserved','available','strengthened','formed','recovered','reinforced','rescued'];
const same=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
const axisLabel:Record<string,string>={reception:'수용·탐구',production:'분석·표현·제작',discipline:'규범·제약 대응'};
const scopeLabel:Record<string,string>={dayun:'대운',annual:'세운',dayun_annual:'대운·세운 합성'};
const changeLabel:Record<string,string>={formation:'형성',recovery:'회복',restriction:'제약',strengthening:'강화'};
const kst=(instant:string)=>new Date(Date.parse(instant)+9*60*60*1000).toISOString().slice(0,16).replace('T',' ')+' (한국시간)';
const label:Record<Track5State,string>={established:'국소 작용 확인',limited:'국소 제약 확인',not_established:'해당 조건 불충족',withheld:'근거 부족으로 유보'};
function intersect(a:{start:string;endExclusive:string},b:{start:string;endExclusive:string}){
 const start=a.start>b.start?a.start:b.start,endExclusive=a.endExclusive<b.endExclusive?a.endExclusive:b.endExclusive;
 return start<endExclusive?{start,endExclusive}:undefined;
}
export function runExpertV11ProductTrack5(prepared:PreparedExpertReading,chapterId:Track5ChapterId,input:Track5Context={}){
 if(chapterId!=='academic.admission'&&chapterId!=='academic.major')throw new Error('Unknown track 5 chapter');
 const {person,context}=prepared,{snapshot,assessment,chronology}=person;
 if(!person.personRef||input.personRef!==undefined&&input.personRef!==person.personRef||snapshot.snapshotId!==context.snapshotId||snapshot.calculationHash!==context.calculationHash||snapshot.snapshotId!==assessment.snapshotId||snapshot.calculationHash!==assessment.calculationHash||chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash))throw new Error('Track 5 prepared subject mismatch');
 const original=runExpertAcademicChapter({snapshot,context,assessment,...(chronology?{chronology}:{}),...(input.period?{period:input.period}:{})},chapterId==='academic.admission'?'admission':'major');
 const domain=buildExpertAcademicDomain(snapshot,context,chronology);
 const natal=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const scenario=chronology?.scenarios.length===1&&natal?chronology.scenarios[0]:undefined;
 const missing=new Set<string>();
 const claims=new Map<string,typeof context.evidenceCatalog[number][]>();
 const indexes=new Map<string,typeof context.evidenceIndex[number][]>();
 for(const c of context.evidenceCatalog)claims.set(c.claimId,[...(claims.get(c.claimId)??[]),c]);
 for(const e of context.evidenceIndex)indexes.set(e.claimId,[...(indexes.get(e.claimId)??[]),e]);
 function evidence(ids:readonly string[]){
   if(!ids.length)return false;
   let valid=true;
   for(const id of sortedUnique(ids)){
     const cs=claims.get(id),es=indexes.get(id),c=cs?.[0],e=es?.[0];
     if(cs?.length!==1||es?.length!==1||!c||!e||c.snapshotId!==snapshot.snapshotId||c.scenarioRef!==undefined||!same(c.sourceRefs,e.sourceRefs)||!same(c.factRefs,e.factRefs)||!same(c.upstreamClaimRefs,e.upstreamClaimRefs)){missing.add(id);valid=false;}
   }
   return valid;
 }
 const general=context.domains.find(d=>d.domain==='general')!.synthesis;
 const axes=ROLES.map(role=>{
   const functions=general.functions.filter(f=>f.occurrence.channel!=='branch'&&(role.gods as readonly TenGod[]).includes(f.occurrence.tenGod));
   const paths=functions.map(f=>{
     const o=resolveDomainOccurrence(snapshot,f.occurrence.factPath);
     const exact=!!o&&o.slot===f.occurrence.slot&&o.channel===f.occurrence.channel&&o.stem===f.occurrence.stem&&o.tenGod===f.occurrence.tenGod&&same(o.keys,f.occurrence.keys)&&functions.filter(x=>x.occurrence.factPath===f.occurrence.factPath).length===1;
     const valid=!!natal&&exact&&evidence(f.claimIds);
     const support=valid&&(f.strength.some(p=>p.state==='effective')||f.functional.some(p=>p.state==='working')||f.localPaths.some(p=>p.state==='effective'));
     const restriction=valid&&(f.strength.some(p=>p.state==='restricted')||f.functional.some(p=>p.state==='limited')||f.localPaths.some(p=>p.state==='damaged')||f.stemSettlements.some(p=>['impaired','constrained'].includes(p.state))||f.relations.some(p=>p.relation==='actual_opposition'));
     const state:Track5State=!valid?'withheld':restriction?'limited':support?'established':'withheld';
     const holdReason=state!=='withheld'?null:!natal?'unresolved_natal_scenario':!exact?'occurrence_mismatch':!valid?'unverified_evidence':'presence_without_confirmed_function';
     return {occurrence:f.occurrence,state,support,restriction,valid,holdReason,keys:sortedUnique([...f.occurrence.keys,...f.supportingRootKeys,...f.localPaths.map(p=>p.id),...f.methodPaths.map(p=>p.pathId)]),original:f,claimIds:f.claimIds};
   });
   const state:Track5State=paths.some(p=>p.restriction)?'limited':paths.some(p=>p.support)?'established':!paths.length&&natal&&snapshot.pillars.hour.status==='resolved'?'not_established':'withheld';
   return {id:role.id,tasks:role.tasks,sourceRefs:[role.source],state,paths,holdReasons:state==='withheld'?sortedUnique(paths.length?paths.flatMap(p=>p.holdReason?[p.holdReason]:[]):['unresolved_or_absent_occurrence']):[]};
 });
  const activities=[
   {id:'reception',task:'자료 수용·개념 정리',gods:['정인'],axis:'reception'},
   {id:'inquiry',task:'문헌 탐구·특화 주제 탐색',gods:['편인'],axis:'reception'},
   {id:'analysis',task:'분석·비판적 검토',gods:['상관'],axis:'production'},
   {id:'expression',task:'설명·표현',gods:['식신','상관'],axis:'production'},
   {id:'making',task:'실험·제작',gods:['식신'],axis:'production'},
   {id:'standards',task:'규범·평가 기준 적용',gods:['정관'],axis:'discipline'},
   {id:'constraints',task:'제약 아래 과제 수행',gods:['편관'],axis:'discipline'},
 ].map(activity=>{
   const axis=axes.find(a=>a.id===activity.axis)!;
   const paths=axis.paths.filter(p=>activity.gods.includes(p.occurrence.tenGod));
   const state:Track5State=paths.some(p=>p.restriction)?'limited':paths.some(p=>p.support)?'established':!paths.length&&natal&&snapshot.pillars.hour.status==='resolved'?'not_established':'withheld';
   return {...activity,state,paths,sourceRefs:axis.sourceRefs,application:'현대 학문 활동의 탐색 유비; 과제 수행 능력의 객관적 판정 아님',claimIds:sortedUnique(paths.filter(p=>p.valid).flatMap(p=>p.claimIds))};
 });
 const validPaths=axes.flatMap(a=>a.paths.filter(p=>p.valid));
 const chainReviews=natal?reviewAcademicChains(natal.gejuUse.routes,natal.patternJudgment):[];
 const bridges=domain.routes.flatMap(r=>{
   const members=[r.helper,...r.supporting,...r.opposing];
   const matched=validPaths.filter(p=>members.some(m=>p.occurrence.keys.includes(m.position+':'+m.component+':'+m.stem)));
   const groups=axes.filter(a=>a.paths.some(p=>matched.includes(p))).map(a=>a.id);
   if(groups.length<2)return [];
   const claimIds=sortedUnique(matched.flatMap(p=>p.claimIds).concat(natal?[natal.gejuUse.claim.claimId]:[]));
   const state:Track5State=!evidence(claimIds)?'withheld':r.state==='confirmed'&&!r.opposing.length?'established':r.opposing.length?'limited':'withheld';
   return [{groups,state,original:r,paths:matched.map(p=>p.occurrence.factPath),claimIds,sourceRefs:['SRC-V11-T5-RESCUE']}];
 });
 const oppositions=domain.resourceOutputOppositions.filter(o=>o.sourcePathIds.some(id=>validPaths.some(p=>p.keys.includes(id)))&&o.targetPathIds.some(id=>validPaths.some(p=>p.keys.includes(id))));
 const stars=evaluateAcademicStars(snapshot,assessment);
 const period=original.period;
 const scopeEvidence=scenario&&natal&&scenario.natalClaimId===natal.integratedYongshin.claim.claimId&&evidence([scenario.claim.claimId])&&isDeepStrictEqual(claims.get(scenario.claim.claimId)?.[0]?.value,scenario.claim.value)?scenario:undefined;
 const allFrames=scopeEvidence?[...scopeEvidence.frames,...scopeEvidence.parentFrames]:[];
 const temporal=chapterId==='academic.admission'&&scopeEvidence&&period?allFrames.flatMap(frame=>{
   const interval=intersect(frame,period);
   if(!frame.eligible||!interval||!evidence([frame.finalClaimId])||allFrames.filter(f=>f.id===frame.id).length!==1)return [];
   const scope=frame.layers.map(l=>l.kind).sort().join('+');
   const long=frame.layers.length>0&&frame.layers.every(l=>l.kind!=='monthly');
   return axes.flatMap((axis,i)=>{
     const dm=snapshot.derivedFacts.dayMaster;
     const incoming=dm.status==='resolved'?frame.layers.flatMap(l=>{const stem=l.pillar.slice(0,1) as HeavenlyStem;return (ROLES[i]!.gods as readonly TenGod[]).includes(getTenGod(dm.value.value,stem))?[l.occurrenceKey+':stem:'+stem]:[];}):[];
     const paths=axis.paths.filter(p=>p.valid);
     const keys=sortedUnique([...paths.flatMap(p=>p.keys),...incoming]);
     return selectExactDomainRecords(frame,keys).filter(r=>r.kind!=='relation'&&r.kind!=='climate').map(record=>{
       const members=frame.layers.map(l=>l.occurrenceKey);
       const linked=paths.filter(p=>p.keys.includes(record.target)||record.routeKeys.some(k=>p.keys.includes(k))).map(p=>p.occurrence.factPath);
       const valid=record.recordRefs.length>0&&record.evidence.length>0&&frame.records.filter(r=>r.key===record.key).length===1&&[...record.sourceOccurrences,...(record.requiredOccurrences??[]),...(record.exclusiveOccurrence?[record.exclusiveOccurrence]:[])].every(x=>members.includes(x))&&evidence(record.claimIds)&&(linked.length>0||incoming.includes(record.target));
       const state:Track5State=!valid||record.certainty!=='confirmed'?'withheld':negative.includes(record.state)?'limited':positive.includes(record.state)?'established':'withheld';
       const directPaths=paths.filter(p=>[...p.occurrence.keys,...p.original.methodPaths.map(m=>m.pathId),...p.original.localPaths.map(m=>m.id)].includes(record.target));
       const exactWorking=directPaths.filter(p=>p.support&&!p.restriction);
       const directAction=record.kind==='action'&&exactWorking.length>0&&state==='established'&&(record.sourceOccurrences.length>0||record.role.startsWith('geju_rescue_route:')||record.role.startsWith('regulation_route:')||record.role.startsWith('chain:'));
       const activeRootPaths=paths.filter(p=>p.support&&!p.restriction&&p.occurrence.stem&&p.original.functional.some(f=>f.state==='working'&&f.activeRoots.some(slot=>record.target==='natal:'+slot+':'+p.occurrence.stem)));
       const activeRoot=activeRootPaths.length>0;
       const rootMaintenance=record.kind==='root'&&record.method==='actual'&&record.role==='natal_root'&&activeRoot&&state==='established'&&['maintained','preserved','unchanged'].includes(record.state);
       const functional=directAction||rootMaintenance;
       const functionalPathRefs=sortedUnique([...(directAction?exactWorking.map(p=>p.occurrence.factPath):[]),...(rootMaintenance?activeRootPaths.map(p=>p.occurrence.factPath):[])]);
       const restrictionPathRefs=state==='limited'?sortedUnique([...directPaths.map(p=>p.occurrence.factPath),...(record.kind==='root'&&record.role==='natal_root'?paths.filter(p=>p.original.supportingRootKeys.includes(record.target)).map(p=>p.occurrence.factPath):[])]):[];
       return {axis:axis.id,scope,long,frameId:frame.id,interval,originalInterval:{start:frame.start,endExclusive:frame.endExclusive},layers:frame.layers,linked,record,state,valid,functional,functionalPathRefs,restrictionPathRefs,functionalKind:directAction?'confirmed_action_observation':rootMaintenance?'confirmed_active_root_maintenance':null};
     });
   });
 }):[];
 const byFrame=(f:FlowFrame,axis:string,r:FlowRecord)=>temporal.find(x=>x.frameId===f.id&&x.axis===axis&&x.record===r&&x.valid);
 const longChanges=chapterId==='academic.admission'&&scopeEvidence&&period?scopeEvidence.trajectories.filter(t=>['dayun','annual','dayun_annual'].includes(t.kind)).flatMap(t=>t.transitions.flatMap(boundary=>{
   if(boundary.status!=='compared'||boundary.at<period.start||boundary.at>=period.endExclusive)return [];
   const before=t.slices.find(s=>s.id===boundary.beforeId),after=t.slices.find(s=>s.id===boundary.afterId);
   const a=allFrames.find(f=>f.id===before?.parentFrameId),b=allFrames.find(f=>f.id===after?.parentFrameId);
   if(!a||!b||!before||!after||before.endExclusive!==after.start||after.start!==boundary.at)return [];
   return axes.flatMap(axis=>boundary.changes.flatMap(change=>{
     const left=a.records.find(r=>r.key===change.key&&r.recordRefs.some(ref=>change.beforeRefs.includes(ref))&&byFrame(a,axis.id,r));
     const right=b.records.find(r=>r.key===change.key&&r.recordRefs.some(ref=>change.afterRefs.includes(ref))&&byFrame(b,axis.id,r));
     if(!left&&!right)return [];
     const supported=change.certainty==='confirmed'&&evidence(change.claimIds)&&change.evidence.length>0;
     const kind=change.state==='source_ended'?'source_ended':change.state==='newly_observed'?'observation':change.state==='formed'?'formation':change.state==='recovered'?'recovery':(negative.includes(change.state)||change.state==='ended'&&change.afterStates.includes('lost'))?'restriction':change.state==='strengthened'?'strengthening':'other';
     const state:Track5State=!supported||kind==='source_ended'||kind==='observation'||kind==='other'?'withheld':kind==='restriction'?'limited':'established';
     return [{axis:axis.id,scope:t.kind,kind,state,boundaryId:boundary.id,at:boundary.at,before,after,change}];
   }));
 })): [];
 const continuity=chapterId==='academic.admission'&&scopeEvidence&&period?scopeEvidence.trajectories.filter(t=>['dayun','annual','dayun_annual'].includes(t.kind)).flatMap(t=>t.episodes.flatMap(e=>{
   const interval=intersect(e,period);
   if(e.certainty!=='confirmed'||e.frameIds.length<2||e.temporary==='monthly_source'||!evidence(e.claimIds)||!interval)return [];
   return axes.flatMap(axis=>{
     const covered=e.frameIds.every(id=>{const slice=t.slices.find(s=>s.id===id);return !!slice&&temporal.some(x=>x.axis===axis.id&&x.frameId===slice.parentFrameId&&x.record.key===e.key&&x.state==='established'&&x.record.recordRefs.some(ref=>e.recordRefs.includes(ref)));});
     return covered?[{axis:axis.id,scope:t.kind,interval,original:e}]:[];
   });
 })): [];
 const neededInputs=chapterId==='academic.admission'?['currentEducationStage','targetEducationStage','targetRequirements'].filter(k=>k==='currentEducationStage'?!input.currentEducationStage?.trim():k==='targetEducationStage'?!input.targetEducationStage?.trim():!input.targetRequirements?.some(x=>x.trim())):['interests','actualWork','curriculum'].filter(k=>k==='interests'?!input.interests?.some(x=>x.trim()):k==='actualWork'?!input.actualWork?.some(x=>x.trim()):!input.curriculum?.some(x=>x.trim()));
 const longRows=temporal.filter(r=>r.long);
 const admissionBasis=axes.map(axis=>{
   const rows=longRows.filter(r=>r.axis===axis.id);
   const functional=rows.filter(r=>r.functional);
   const restrictions=rows.filter(r=>r.state==='limited'&&r.restrictionPathRefs.length>0);
   const changes=longChanges.filter(c=>c.axis===axis.id&&c.state!=='withheld');
   const state:Track5State=!rows.length?'withheld':restrictions.length?'limited':axis.state==='established'&&functional.length?'established':'withheld';
   return {axis:axis.id,state,natalState:axis.state,functionalRecordRefs:sortedUnique(functional.flatMap(r=>r.record.recordRefs)),restrictionRecordRefs:sortedUnique(restrictions.flatMap(r=>r.record.recordRefs)),changeIds:changes.map(c=>c.change.id),holdReason:state==='withheld'?'기존 실제 학습 기능과 동일 대상의 장기 작용 결속 부족':null};
 });
 const state:Track5State=chapterId==='academic.major'?(axes.some(a=>a.state==='limited')?'limited':axes.some(a=>a.state==='established')?'established':axes.every(a=>a.state==='not_established')?'not_established':'withheld'):(admissionBasis.some(a=>a.state==='limited')?'limited':admissionBasis.some(a=>a.state==='established')?'established':'withheld');
 const mixed=axes.filter(a=>a.paths.some(p=>p.support)).map(a=>a.id);
 const taskContext=(chapterId==='academic.admission'?input.targetRequirements??[]:input.curriculum??[]).filter(x=>x.trim()).map(task=>{
   const normalized=task.trim();
   const matchedAxis=axes.find(a=>(a.tasks as readonly string[]).includes(normalized)||(a.id==='production'&&normalized==='자료 분석'));
      const aliases:Record<string,string>={'자료 검토':'reception','개념 정리':'reception','문헌 탐구':'inquiry','자료 분석':'analysis','비판적 표현':'analysis','분석·설명':'expression','실험·제작':'making','절차 준수':'standards','평가 기준 적용':'standards','제약 아래 과제 수행':'constraints'};
   const activity=activities.find(a=>a.task===normalized||a.id===aliases[normalized]);
   const axis=activity?axes.find(a=>a.id===activity.axis):matchedAxis;
   const observations=axis?longRows.filter(r=>r.axis===axis.id):[];
   const basis=axis?admissionBasis.find(a=>a.axis===axis.id):undefined;
   const activityPaths=new Set(activity?.paths.map(p=>p.occurrence.factPath)??[]);
   const activitySupport=observations.filter(r=>r.functionalPathRefs.some(path=>activityPaths.has(path)));
   const activityRestrictions=observations.filter(r=>r.restrictionPathRefs.some(path=>activityPaths.has(path)));
   const activityLongState:Track5State=activityRestrictions.length?'limited':activity?.state==='established'&&activitySupport.length?'established':'withheld';
   return {task,axis:axis?.id??null,activity:activity?.id??null,activityState:activity?.state??'withheld',activityClaimIds:activity?.claimIds??[],activityLongState,activityLongRecordRefs:sortedUnique([...activitySupport,...activityRestrictions].flatMap(r=>r.record.recordRefs)),natalState:axis?.state??'withheld',longState:basis?.state??'withheld',claimIds:sortedUnique([...(axis?.paths.filter(p=>p.valid).flatMap(p=>p.claimIds)??[]),...observations.filter(r=>r.valid).flatMap(r=>r.record.claimIds)])};
 });
 const stageComparison=chapterId==='academic.admission'?{currentStage:input.currentEducationStage?.trim()||null,targetStage:input.targetEducationStage?.trim()||null,currentBasis:axes.map(a=>({axis:a.id,state:a.state,claimIds:sortedUnique(a.paths.filter(p=>p.valid).flatMap(p=>p.claimIds))})),targetPreparation:taskContext,stageOutcomeAuthorized:false as const}:null;
 const paragraphs=chapterId==='academic.major'?[...axes.map(a=>a.tasks.join('·')+': '+label[a.state]+'. 유효 경로 '+a.paths.filter(p=>p.support).length+'개, 제약 경로 '+a.paths.filter(p=>p.restriction).length+'개.'),mixed.length>1?'여러 학문 과제의 독립 기능이 병존합니다. 단일 전공 순위로 환산하지 않습니다.':'혼합 활동의 결속은 유보합니다.',...activities.map(a=>a.task+': '+label[a.state]+' (활동 탐색 근거, 능력 등급 아님).'),...bridges.map(b=>b.groups.map(g=>axisLabel[g]??g).join(' / ')+' 연결: '+label[b.state]),'관심·실제 과제 수행과 교육과정에서 이 탐색 가설을 비교하십시오.']:['기존 수용·표현·규범 기반과 새 교육 단계에서 요구되는 과제를 구분합니다.',...axes.map(a=>a.tasks.join('·')+'의 원국 기반: '+label[a.state]),'독립 대운·세운 및 월운 없는 합성 운의 국소 기록: '+longRows.filter(r=>r.state==='established').length+'건 확인, '+longRows.filter(r=>r.state==='limited').length+'건 제약. 이는 개별 시간 기록이며 진학 성립 건수는 아닙니다.',...longChanges.filter(c=>c.state!=='withheld').slice(0,6).map(c=>kst(c.at)+' '+(scopeLabel[c.scope]??c.scope)+' '+(axisLabel[c.axis]??c.axis)+' '+(changeLabel[c.kind]??'변화')+': '+label[c.state]),...admissionBasis.map(a=>(axes.find(x=>x.id===a.axis)?.tasks.join('·')??a.axis)+'의 기존 기능과 장기 작용 결속: '+label[a.state]+(a.holdReason?' ('+a.holdReason+')':'')),'정확한 관찰 기간 안의 동일 경로 연속 '+continuity.length+'건. 월운은 장기 지속 근거로 사용하지 않습니다.',neededInputs.length?'현재 교육 단계·목표 단계·요구 과제를 입력해야 단계별 해석이 가능합니다.':'입력한 교육 단계('+stageComparison?.currentStage+' → '+stageComparison?.targetStage+') 및 요구 과제는 현실 맥락이며 운에서 입학 사건을 예측하지 않습니다.'];
 const claimIds=sortedUnique([...validPaths.flatMap(p=>p.claimIds),...bridges.filter(b=>b.state!=='withheld').flatMap(b=>b.claimIds),...temporal.filter(r=>r.valid).flatMap(r=>r.record.claimIds),...longChanges.filter(c=>c.state!=='withheld').flatMap(c=>c.change.claimIds),...continuity.flatMap(c=>c.original.claimIds)].filter(id=>evidence([id])));
 const sourceRefs=sortedUnique([...TRACK5_SOURCES.map(s=>s.id),...claimIds.flatMap(id=>claims.get(id)![0]!.sourceRefs)]);
 const payload={chapterId,personRef:person.personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,scenarioRef:natal?.scenarioRef??null,state,axes,activities,admissionBasis,stageComparison,bridges,oppositions,chainReviews,stars,temporal,longChanges,continuity,neededInputs,taskContext,contextState:neededInputs.length?'withheld':'provided',input:structuredClone(input),original,claimIds,sourceRefs,missingClaimIds:[...missing].sort(),paragraphs:[...paragraphs,...taskContext.map(t=>t.task+': '+(t.axis?'원국 '+label[(t.activity?t.activityState:t.natalState) as Track5State]+(chapterId==='academic.admission'?', 장기 관찰 '+label[(t.activity?t.activityLongState:t.longState) as Track5State]:''):'활동 유형 확인이 필요하여 비교 유보')),TRACK5_APPLICATION_LIMIT],researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const,eventPredictionAuthorized:false as const};
 return {...payload,reviewId:contentId('expert_v11_product_track5',{chapterId,personRef:person.personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,state,claimIds,input,sourceRefs})};
}
