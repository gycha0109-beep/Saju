import type {PreparedExpertReading,ExpertIntegratedReading} from './expert-reading-registry.js';
import {reuseExpertResearchReading} from './expert-reading-registry.js';
import {resolveDomainOccurrence,selectExactDomainRecords} from './expert-domain-context.js';
import {reviewCareerRoutes} from './expert-domain-closure.js';
import {sortedUnique,contentId} from './expert-temporal-final-relations.js';
import {TRACK4_SOURCES} from '../research/expert-v11-product-track4-sources.js';
import {evaluateTrack4Tianyi} from './expert-v11-product-track4-tianyi.js';
import {evaluateTrack4Guanglu} from './expert-v11-product-track4-guanglu.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import type {FlowRecord,FlowFrame} from './expert-temporal-flow-series.js';
import {getTenGod} from 'manseryeok';
import type {HeavenlyStem} from '../contracts/calculation.js';

export type Track4ChapterId='interpersonal.benefactor'|'interpersonal.support';
type State='established'|'limited'|'mixed'|'not_established'|'withheld';
const RESOURCE=['정인','편인'],PEER=['비견','겁재'],OFFICER=['정관','편관','칠살'];
const METHOD={id:'M-EXPERT-V11-PRODUCT-TRACK4',version:'1.1.1-research'} as const;
const state=(positive:boolean,negative:boolean,observed:boolean):State=>positive&&negative?'mixed':positive?'established':negative?'limited':observed?'not_established':'withheld';
const ko:Record<State,string>={established:'국소 성립',limited:'제약',mixed:'지원과 제약 공존',not_established:'관찰되나 성립 미확인',withheld:'유보'};
const valid=(r:FlowRecord)=>r.certainty==='confirmed'&&r.evidence.length>0&&r.claimIds.length>0&&r.recordRefs.length>0;
const equal=(a:readonly string[],b:readonly string[])=>sortedUnique(a).join('|')===sortedUnique(b).join('|');
function verifyRefs(p:PreparedExpertReading,ids:readonly string[],claims:readonly InterpretationClaim[],indexes:readonly EvidenceIndexEntry[]){
 return sortedUnique(ids).filter(id=>{
  const c=claims.filter(x=>x.claimId===id),e=indexes.filter(x=>x.claimId===id);
  return c.length!==1||e.length!==1||c[0]!.snapshotId!==p.person.snapshot.snapshotId||c[0]!.scenarioRef!==undefined||c[0]!.state!=='active'||!equal(c[0]!.factRefs,e[0]!.factRefs)||!equal(c[0]!.sourceRefs,e[0]!.sourceRefs)||!equal(c[0]!.upstreamClaimRefs,e[0]!.upstreamClaimRefs);
 });
}
function supportPaths(p:PreparedExpertReading,roles:readonly string[]){
 const g=p.context.domains.find(d=>d.domain==='general')!.synthesis;
 return g.functions.filter(f=>f.occurrence.channel!=='branch'&&roles.includes(f.occurrence.tenGod)).flatMap(f=>{
  const o=resolveDomainOccurrence(p.person.snapshot,f.occurrence.factPath);
  if(!o||o.stem!==f.occurrence.stem||o.tenGod!==f.occurrence.tenGod||!equal(o.keys,f.occurrence.keys))return [];
  const positive=f.methodPaths.filter(m=>m.certainty==='confirmed'&&m.direction==='favorable');
  const negative=f.methodPaths.filter(m=>m.certainty==='confirmed'&&m.direction!=='favorable');
  const local=f.localPaths.filter(l=>l.state==='effective'||l.state==='damaged'||l.state==='conditional');
  const rooted=f.strength.some(x=>x.state==='effective')||f.functional.some(x=>x.state==='working')||local.some(x=>x.state==='effective');
  const limited=f.strength.some(x=>x.state==='restricted')||f.functional.some(x=>x.state==='limited')||local.some(x=>x.state==='damaged'||x.state==='conditional')||f.relations.some(x=>x.relation==='actual_opposition')||negative.length>0;
  return [{occurrence:o,state:state(rooted&&positive.length>0,limited,true),rooted,positive,negative,local,roots:f.supportingRootKeys,strength:f.strength,functional:f.functional,relations:f.relations,claimIds:f.claimIds,keys:sortedUnique([...o.keys,...f.supportingRootKeys,...local.map(x=>x.id),...f.methodPaths.map(x=>x.pathId)])}];
 });
}
function supportTime(p:PreparedExpertReading,roles:readonly string[],paths:ReturnType<typeof supportPaths>){
 const {snapshot,assessment,chronology}=p.person;
 const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const c=n&&chronology?.scenarios.length===1&&chronology.scenarios[0]?.natalClaimId===n.integratedYongshin.claim.claimId?chronology.scenarios[0]:undefined;
 const dm=snapshot.derivedFacts.dayMaster;
 const frames=[...(c?.frames??[]),...(c?.parentFrames??[])].filter(f=>f.eligible);
 const byFrame=new Map<string,{frame:FlowFrame;records:FlowRecord[]}>();
 for(const frame of frames){
  const incoming=dm.status==='resolved'?frame.layers.flatMap(l=>{const stem=l.pillar.slice(0,1) as HeavenlyStem;return roles.includes(getTenGod(dm.value.value,stem))?[l.occurrenceKey+':stem:'+stem]:[]}):[];
  const keys=sortedUnique([...paths.flatMap(x=>x.keys),...incoming]);
  const records=selectExactDomainRecords(frame,keys).filter(r=>r.kind!=='relation'&&r.kind!=='climate'&&valid(r));
  if(records.length)byFrame.set(frame.id,{frame,records});
 }
 const hit=(id:string,key:string,refs:readonly string[])=>byFrame.get(id)?.records.some(r=>r.key===key&&r.recordRefs.some(x=>refs.includes(x)))??false;
 const records=[...byFrame.values()].flatMap(({frame,records})=>records.map(record=>({frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,scope:frame.layers.length===1?'independent':'combined',layers:frame.layers,record})));
 const changes=c?.transitions.flatMap(t=>t.changes.filter(x=>x.certainty==='confirmed'&&x.state!=='maintained'&&x.evidence.length>0&&x.claimIds.length>0&&(hit(t.beforeId,x.key,x.beforeRefs)||hit(t.afterId,x.key,x.afterRefs))).map(change=>({at:t.at,beforeId:t.beforeId,afterId:t.afterId,change})))??[];
 const episodes=c?.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1&&e.frameIds.every(id=>byFrame.get(id)?.records.some(r=>r.key===e.key)))??[];
 const overlays=c?.overlays.flatMap(o=>o.comparison.changes.filter(x=>x.certainty==='confirmed'&&x.state!=='maintained'&&x.evidence.length>0&&x.claimIds.length>0&&(hit(o.frameId,x.key,x.afterRefs)||hit(o.parentId,x.key,x.beforeRefs))).map(change=>({frameId:o.frameId,parentId:o.parentId,kind:o.kind,change})))??[];
 return {available:!!c,records,changes,episodes,overlays,claimIds:sortedUnique([...(records.length&&c?[c.claim.claimId]:[]),...records.flatMap(x=>x.record.claimIds),...changes.flatMap(x=>x.change.claimIds),...episodes.flatMap(x=>x.claimIds),...overlays.flatMap(x=>x.change.claimIds)])};
}
export function reviewTrack4Chapter(p:PreparedExpertReading,chapterId:Track4ChapterId,originalReading?:ExpertIntegratedReading){
 if(chapterId!=='interpersonal.benefactor'&&chapterId!=='interpersonal.support')throw new Error('Unsupported track 4 chapter');
 const {person,context}=p,{snapshot,assessment,chronology}=person;
 const original=reuseExpertResearchReading(p,[chapterId],originalReading);
 const native=original.originals.seven.find(r=>r.chapterId===chapterId)!,prior=original.meaningReviews.find(r=>r.chapterId===chapterId)!;
 const g=context.domains.find(d=>d.domain==='general')!.synthesis;
 const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const resource=supportPaths(p,RESOURCE),peer=chapterId==='interpersonal.support'?supportPaths(p,PEER):[],officer=supportPaths(p,OFFICER);
 const paths=[...resource,...peer,...officer];
 const resourceIds=new Set(resource.flatMap(x=>x.local.filter(l=>l.method==='bingyak').map(l=>l.id)));
 const peerIds=new Set(peer.flatMap(x=>x.local.filter(l=>l.method==='bingyak').map(l=>l.id)));
 const diseases=g.diseases.filter(d=>[...d.sourcePathIds,...d.targetPathIds,...d.blockerPathIds].some(id=>resourceIds.has(id)||peerIds.has(id)));
 const medicines=g.medicines.filter(m=>m.diseaseIds.some(id=>diseases.some(d=>d.id===id)));
 const officerRoutes=n?n.gejuUse.routes.flatMap(route=>reviewCareerRoutes([route],n.patternJudgment).filter(r=>r.kind==='officer_resource').map(r=>({...r,originalRoute:route,claimId:n.gejuUse.claim.claimId}))):[];
 const pairs=g.interactionPairs.filter(r=>RESOURCE.includes(r.toOccurrence.tenGod)&&OFFICER.includes(r.fromOccurrence.tenGod)||chapterId==='interpersonal.support'&&(RESOURCE.includes(r.fromOccurrence.tenGod)&&PEER.includes(r.toOccurrence.tenGod)||PEER.includes(r.fromOccurrence.tenGod)&&['정재','편재'].includes(r.toOccurrence.tenGod)));
 const times={resource:supportTime(p,RESOURCE,resource),officer:supportTime(p,OFFICER,officer),...(chapterId==='interpersonal.support'?{peer:supportTime(p,PEER,peer)}:{})};
 const star=chapterId==='interpersonal.benefactor'?evaluateTrack4Tianyi(p):undefined;
 const guanglu=star?evaluateTrack4Guanglu(p):undefined;
 const starRefs=[...(star?.anchors.flatMap(a=>a.temporal.flatMap(t=>[t.chronologyClaimId,...t.claimIds]))??[]),...(guanglu?.flatMap(a=>a.temporal.flatMap(t=>[t.chronologyClaimId,...t.claimIds]))??[])];
 const allResourcePaths=n?.bingyakUse.paths.filter(x=>x.role==='resource')??[];
 const allResourceIds=new Set(allResourcePaths.map(x=>x.id));
 const targetDiseases=(n?.bingyakUse.diseases??[]).filter(d=>d.targetPathIds.some(id=>allResourceIds.has(id)));
 const rescues=(n?.bingyakUse.medicines??[]).flatMap(m=>{
  const targets=targetDiseases.filter(d=>d.state==='confirmed'&&m.diseaseIds.includes(d.id));
  const helpers=(n?.bingyakUse.paths??[]).filter(x=>m.pathIds.includes(x.id));
  if(!targets.length||!helpers.length)return [];
  const complete=helpers.length===m.pathIds.length&&helpers.every(h=>h.state==='effective')&&m.state==='effective'&&m.blockerPathIds.length===0;
  return [{medicine:m,targets,helpers,state:complete?'established' as const:'withheld' as const,claimId:n!.bingyakUse.claim.claimId}];
 });
 const regulation=(n?.fuyiUse.routes??[]).filter(r=>r.role==='resource'||chapterId==='interpersonal.support'&&r.role==='peer').flatMap(r=>{
  const matching=paths.find(x=>x.occurrence.keys.includes(r.path.slot+':'+r.path.channel+':'+r.path.stem));
  if(!matching)return [];
  return [{route:r,occurrence:matching.occurrence,state:r.status==='confirmed'&&matching.rooted?'established' as const:'withheld' as const,claimId:n!.fuyiUse.claim.claimId}];
 });
 const requested=sortedUnique([native.claim.claimId,prior.claim.claimId,...paths.flatMap(x=>x.claimIds),...Object.values(times).flatMap(t=>t.claimIds),...starRefs,...rescues.map(r=>r.claimId),...regulation.map(r=>r.claimId),...(n?[n.integratedYongshin.claim.claimId,n.patternJudgment.claim.claimId,n.gejuUse.claim.claimId,n.bingyakUse.claim.claimId,...(n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[])]:[])]);
 const invalid=sortedUnique([...verifyRefs(p,requested,original.evidenceCatalog,original.evidenceIndex),...requested.filter(id=>context.evidenceCatalog.filter(c=>c.claimId===id).length>1||context.evidenceIndex.filter(e=>e.claimId===id).length>1)]);
 const holds=sortedUnique([...invalid.map(id=>'원본 근거 불일치: '+id),...native.missingUpstreamIds,...prior.unresolved,...(!n?['원국 시나리오 미확정']:[]),...(!chronology?['운 기간 미입력']:[]),...(!resource.length?['인성 개별 작용 경로 미확정']:[])]);
 const supportive=resource.some(x=>x.state==='established'||x.state==='mixed')||officerRoutes.some(r=>r.state==='confirmed');
 const limited=resource.some(x=>x.state==='limited'||x.state==='mixed')||diseases.some(d=>d.state==='confirmed');
 const blocked=!!(invalid.length||!n||native.missingUpstreamIds.length||prior.unresolved.length);
 const legacyOverall:State=blocked?'withheld':state(supportive,limited,resource.length>0);
 const resourceState:State=blocked?'withheld':state(resource.some(x=>x.state==='established'||x.state==='mixed')||regulation.some(r=>r.route.role==='resource'&&r.state==='established'),resource.some(x=>x.state==='limited'||x.state==='mixed')||targetDiseases.some(d=>d.state==='confirmed'),resource.length>0);
 const peerState=blocked?'withheld':state(peer.some(x=>x.state==='established'||x.state==='mixed')||regulation.some(r=>r.route.role==='peer'&&r.state==='established'),peer.some(x=>x.state==='limited'||x.state==='mixed'),peer.length>0);
 const rescuePositive=rescues.some(r=>r.state==='established');
 const overall:State=blocked?'withheld':state(supportive||resourceState==='established'||resourceState==='mixed'||rescuePositive||chapterId==='interpersonal.support'&&(peerState==='established'||peerState==='mixed'),limited||targetDiseases.some(d=>d.state==='confirmed')||chapterId==='interpersonal.support'&&(peerState==='limited'||peerState==='mixed'),resource.length>0||chapterId==='interpersonal.support'&&peer.length>0||officerRoutes.length>0);
 const missingOriginalPaths=allResourcePaths.filter(x=>!resource.some(r=>r.occurrence.slot===x.slot&&r.occurrence.stem===x.stem&&r.occurrence.channel===(x.channel==='visible_stem'?'stem':'hidden')));
 const audit={legacyOverall,missingOriginalPaths,rooted:resource.filter(r=>r.rooted).map(r=>r.occurrence.factPath),favorable:resource.filter(r=>r.positive.length).map(r=>r.occurrence.factPath),limited:resource.filter(r=>r.state==='limited'||r.state==='mixed').map(r=>r.occurrence.factPath),conditional:resource.filter(r=>r.local.some(l=>l.state==='conditional')).map(r=>r.occurrence.factPath),category:blocked?'normal_hold':missingOriginalPaths.length?'source_link_gap':regulation.some(r=>r.route.role==='resource'&&r.state==='established')||rescuePositive?'independent_rule_gap':targetDiseases.some(d=>d.state==='confirmed')||resource.some(r=>r.state==='limited'||r.state==='mixed')?'other_constraint':resource.some(r=>r.rooted&&r.positive.length===0)?'normal_hold':'condition_unmet'};
 const slotKo:Record<string,string>={year:'연주',month:'월주',day:'일주',hour:'시주'};
 const roleKo:Record<string,string>={resource:'인성',officer:'관성',peer:'비겁'};
 const methodKo:Record<string,string>={tongxuan_seasonal:'통현경 절기설',yin_shen_day_night:'인신 주야설',san_che_yi_lan:'삼차일람',wuxing_zi_wu:'자오 주야 구분 적용'};
 const stateKo:Record<string,string>={confirmed:'확인',conditional:'조건부',withheld:'유보',effective:'유효',partial:'부분 보완',constrained:'제약',missing:'부재',excessive:'과다',limited:'제한',working:'작용',maintained:'유지',weakened:'약화',damaged:'손상',lost:'상실',strengthened:'강화',rescued:'구응',preserved:'보전',reinforced:'보강',available:'사용 가능',newly_observed:'신규 관찰',source_ended:'출처 종료',changed:'변화',formed:'형성',recovered:'회복',ended:'작용 종료',route_changed:'경로 변경',condition_changed:'조건 변경',partially_strengthened:'부분 강화',unchanged:'변화 없음',no_confirmed_change:'확정 변화 없음',countered:'제어됨'};
 const timeKo:Record<string,string>={dayun:'대운',annual:'세운',monthly:'월운'};
 const translated=(v:string)=>stateKo[v]??'상세 상태 확인 필요';
 const label=(x:typeof paths[number])=>(slotKo[x.occurrence.slot]??x.occurrence.slot)+' '+x.occurrence.tenGod+' '+ko[x.state];
 const paragraphs=invalid.length?['원본 근거가 일치하지 않아 해설을 유보합니다.']:[
  chapterId==='interpersonal.benefactor'?'귀인: 전통 천을귀인 표지와 실제 지원 조건을 별도로 살핍니다.':'인복: 지원의 수용·지속과 자기 기준, 협력 자원의 제약을 살핍니다.',
  '인성 지원: '+ko[resourceState]+'. '+(resource.map(label).join('·')||'개별 경로 미확정')+'.',
  ...(star?star.anchors.map(a=>(slotKo[a.anchor]??a.anchor)+' '+a.stem+' / '+(methodKo[a.method]??a.method)+': '+(a.hold??(a.targets.join('·')+' 대상, '+(a.matches.map(m=>(slotKo[m.slot]??m.slot)+' '+m.branch).join('·')||'확인된 원국 일치 없음')))+(a.temporal.length?' / 운 표지 '+a.temporal.map(t=>(timeKo[t.kind]??t.kind)+' '+t.pillar+' '+t.intervals.map(i=>i.start+'~'+i.endExclusive).join(',')).join('; '):'')+'. 표지의 일치는 지원 실효를 증명하지 않습니다.'):['자기 기준·협력 자원: '+ko[peerState]+'. '+(peer.map(label).join('·')||'개별 경로 미확정')+'. 천을귀인 여부에 종속되지 않습니다.']),
  '종합: '+ko[overall]+'. '+(chapterId==='interpersonal.support'?'지원의 수용과 비겁의 부조·경계를 구분하며 어느 한 경로가 전체 관계의 질을 보장하지 않습니다.':'지원의 실제 작용과 전통 표지는 각각 판단합니다.'),
  ...(guanglu?.flatMap(a=>a.matches.map(m=>(slotKo[a.anchor]??a.anchor)+' 광록 기준 '+(slotKo[m.slot]??m.slot)+' '+(m.preferred?'우선 표지':'일반 표지')+', 납음 '+(m.sourceQualification==='fire_death_exception'?'화의 사지 예외로 유리한 표지 해석을 제한':m.sourceQualification==='same_element_supported'?'동일 오행 조건 충족':m.sourceQualification==='different_element_not_supported'?'상이한 오행으로 동일 조건 미충족':'비교 유보')+'. 실제 호의의 근거는 아닙니다.'))??[]),
  ...(guanglu?.flatMap(a=>a.temporal.map(t=>'광록 운 표지: '+(slotKo[a.anchor]??a.anchor)+' 기준 '+(timeKo[t.kind]??t.kind)+' '+t.pillar+' '+t.intervals.map(i=>i.start+'~'+i.endExclusive).join('·')+'. 납음 '+(t.sourceQualification==='fire_death_exception'?'사지 예외':t.sourceQualification==='same_element_supported'?'동일 오행 조건 충족':'동일 조건 미확인')+'.'))??[]),
  ...regulation.map(r=>'억부의 '+(r.route.role==='peer'?'비겁 부조':'인성 생조')+': '+r.route.action+' ('+ko[r.state]+').'),
  ...rescues.map(r=>'지원 손상에 대한 구응: '+r.medicine.explanation+' ('+ko[r.state]+'). 손상이 완전히 해소되었다는 뜻은 아닙니다.'),
  ...officerRoutes.map(r=>'관인·살인 연결: '+r.action+' ('+translated(r.state)+'). '+(r.holds.length?'통근·연결·감당·반대 작용·월령·격국 성립 중 미확정 조건 있음':'기존 전체 조건 확인')+'.'),
  ...diseases.map(d=>'지원 경로 관련 제약·편중: '+d.cause+' ('+translated(d.state)+').'),
  ...medicines.map(m=>'동일 제약에 대한 구응: '+m.explanation+' ('+translated(m.state)+'). 제약과 보완을 각각 유지합니다.'),
  ...Object.entries(times).map(([role,t])=>(roleKo[role]??role)+' 관련 시간 근거: '+(t.available?t.records.length+'개 국소 기록, '+t.episodes.length+'개 연속 구간, '+t.changes.length+'개 전환, '+t.overlays.length+'개 중첩 비교.':'운 해석 유보.')),
  ...Object.entries(times).flatMap(([role,t])=>t.changes.map(x=>(roleKo[role]??role)+' 관련 '+x.at+'의 동일 작용 기록: '+translated(x.change.state)+' ('+(x.change.beforeStates.map(translated).join('·')||'이전 기록 미확인')+' → '+(x.change.afterStates.map(translated).join('·')||'후속 기록 미확인')+'). '+(x.change.causeStatus==='local_basis_identified'?'국소 변화 근거가 확인되나 현실 사건의 원인은 아닙니다.':'변화 원인은 유보합니다.'))),
  ...Object.entries(times).flatMap(([role,t])=>t.episodes.map(e=>(roleKo[role]??role)+' 관련 동일 작용 지속 관찰: '+translated(e.state)+' / '+e.start+'~'+e.endExclusive+' / '+(e.temporary==='monthly_source'?'월운 출처 의존':e.temporary==='annual_source'?'세운 출처 의존':e.temporary==='dayun_source'?'대운 출처 의존':'특정 운 출처의 한시성 미확정')+'. 이 범위를 넘어 지속한다고 단정하지 않습니다.')),
  ...Object.entries(times).flatMap(([role,t])=>t.overlays.map(o=>(roleKo[role]??role)+' 관련 독립·복합 운 비교: '+translated(o.change.state)+'. 중첩 구간의 비교이며 시간 순서의 새 사건으로 해석하지 않습니다.')),
  '시간 출처 종료는 전체 기능 종료가 아니며 신규 관찰은 새 형성의 증거가 아닙니다. 동기간 관찰은 인과가 아닙니다.',
  '특정 귀인의 출현, 타인의 호의·행동, 사회관계망의 규모나 실제 미래 사건을 확정하지 않습니다.'
 ];
 const refs=requested.filter(id=>!invalid.includes(id));
 const factRefs=sortedUnique([...paths.map(x=>x.occurrence.factPath),...(star?star.anchors.flatMap(a=>[a.anchorPath,...a.matches.map(m=>m.factPath)]):[]),...(guanglu?.flatMap(a=>[...a.anchorPaths,...a.matches.flatMap(m=>m.factPaths)])??[])]);
 const sourceReferences=TRACK4_SOURCES.filter(s=>star||!s.id.includes('TIANYI')&&!s.id.includes('YUANHAI')&&!s.id.includes('COUNTER')&&!s.id.includes('WUXING'));
 const sourceRefs=sortedUnique([...sourceReferences.map(s=>s.id),...original.evidenceCatalog.filter(c=>refs.includes(c.claimId)).flatMap(c=>c.sourceRefs)]);
 const result={chapterId,personRef:person.personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,scenarioRef:n?.scenarioRef,originalClaimIds:[native.claim.claimId,prior.claim.claimId],overall,resourceState,audit,regulation,rescues,guanglu,peerState:chapterId==='interpersonal.support'?peerState:undefined,resource,peer,officer,officerRoutes,pairs,diseases,medicines,times,star,holds,invalid,paragraphs,sourceRefs,factRefs,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const,eventPredictionAuthorized:false as const};
 const claimId=contentId('expert_v11_track4',{...result,refs});
 const ruleId='expert-v11-product-track4.'+chapterId;
 const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier:'T8',category:'chapter_meaning',subcategory:chapterId},claimType:'EXPERT_V11_TRACK4_RESEARCH',subject:chapterId,predicate:'bounded_support_structure',value:result,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:refs,state:'active'};
 const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs:refs,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
 return {...result,claim,index,sourceReferences};
}
