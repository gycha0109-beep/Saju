import type {CanonicalSajuSnapshot,TenGod,HeavenlyStem,EarthlyBranch,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import type {ExpertNatalResearchAssessment} from '../interpretation/expert-natal-research-assessment.js';
import {selectExactDomainRecords,type ExpertDomainContext} from './expert-domain-context.js';
import {getTenGod} from 'manseryeok';
import type {ExpertTemporalChronology} from './expert-temporal-chronology.js';
import {buildExpertAcademicDomain} from './expert-academic-domain.js';
import type {FlowFrame} from './expert-temporal-flow-series.js';
import {reviewCareerRoutes,reviewMonthlySupport,reviewDomainRelations,type DomainTarget} from './expert-domain-closure.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import {ACADEMIC_SOURCES,ACADEMIC_LIMIT} from '../research/expert-academic-domain-sources.js';
import {ACADEMIC_FINAL_SOURCES,WENCHANG_WITNESSES,SCHOOL_EXAMPLES,ACADEMIC_CHAPTER_CONTRACTS} from '../research/expert-academic-final-sources.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Route=Scenario['gejuUse']['routes'][number];
type Pattern=Scenario['patternJudgment'];
export type AcademicChapterId=keyof typeof ACADEMIC_CHAPTER_CONTRACTS;
export type AcademicPeriod={start:string;endExclusive:string};
export interface AcademicFinalInput{snapshot:CanonicalSajuSnapshot;context:ExpertDomainContext;assessment:ExpertNatalResearchAssessment;chronology?:ExpertTemporalChronology;period?:AcademicPeriod}
const METHOD={id:'M-EXPERT-ACADEMIC-FINAL',version:'1.0.0-research'} as const;
const SLOTS=['year','month','day','hour'] as const;
const SLOT:Record<PillarSlot,string>={year:'연주',month:'월주',day:'일주',hour:'시주'};
const RESOURCE:readonly TenGod[]=['정인','편인'], OUTPUT:readonly TenGod[]=['식신','상관'], WEALTH:readonly TenGod[]=['정재','편재'];
const OFFICER:readonly TenGod[]=['정관','편관'];
const isResource=(t:TenGod)=>RESOURCE.includes(t);
const isOutput=(t:TenGod)=>OUTPUT.includes(t);
const stateKo:Readonly<Record<string,string>>={confirmed:'기존 성립 확인',conditional:'조건부',withheld:'유보',working:'실효 확인',limited:'제약',mixed:'작용·제약 병존',observed:'존재 관찰',strong:'신강',weak:'신약',balanced:'중화',effective:'유효',restricted:'제한',hidden_only:'지장간 관찰',presence_only:'존재 관찰',unconfirmed:'미확정',strengthened:'강화',weakened:'약화',damaged:'손상',formed:'형성',ended:'종료',source_ended:'해당 운 출처 종료',recovered:'회복',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'신규 관찰',maintained:'유지',unchanged:'변화 없음',complementary:'보완',actual_opposition:'실제 상반',conditional_coexistence:'조건부 병존',favorable:'방법별 지원',unfavorable:'방법별 제약',established:'성립',rescued:'구응',changed:'변격',candidate:'후보',broken:'파격',damaged_pattern:'손상',conditions_met:'조건 충족',dayun:'대운',annual:'세운',monthly:'월운'};
const ko=(s:string)=>stateKo[s]??'별도 근거 참조';
const names:Readonly<Record<string,string>>={geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',actual:'실제 근',final:'통합'};
const describeRole=(t:TenGod)=>({정인:'정인 — 자료를 체계적으로 받아들이는 관점',편인:'편인 — 탐구와 다른 관점의 이해',식신:'식신 — 배운 내용을 차분히 표현·산출하는 관점',상관:'상관 — 분석·비판·재구성하는 표현 관점',정관:'정관 — 정해진 평가 요구와 규범',편관:'편관 — 압박과 제약을 다루는 관점'} as Partial<Record<TenGod,string>>)[t]??t;
const pos=(o:{slot:PillarSlot;channel:string;stem?:string;tenGod:TenGod})=>SLOT[o.slot]+' '+(o.channel==='stem'?'천간':'지장간')+' '+(o.stem??'')+' '+o.tenGod;
const pathKeys=(f:{occurrence:{keys:readonly string[]};supportingRootKeys:readonly string[];methodPaths:readonly {pathId:string}[];localPaths:readonly {id:string}[]})=>sortedUnique([...f.occurrence.keys,...f.supportingRootKeys,...f.methodPaths.map(p=>p.pathId),...f.localPaths.map(p=>p.id)]);
const samePath=(a:{position:PillarSlot;component:string;stem:HeavenlyStem},b:{position:PillarSlot;component:string;stem:HeavenlyStem})=>a.position===b.position&&a.component===b.component&&a.stem===b.stem;

export function reviewAcademicChains(routes:readonly Route[],pattern:Pick<Pattern,'status'|'formation'|'monthLimits'>){
 const checked=reviewCareerRoutes(routes,pattern);
 return checked.filter(r=>r.kind==='officer_resource').map(r=>({...r,kind:r.action.startsWith('칠살')?'kill_resource' as const:'officer_resource' as const,fullStructure:r.state==='confirmed',meaning:r.action.startsWith('칠살')?'칠살의 제어 압력을 인성의 생조로 연결할 조건':'정관의 규범·요구를 인성의 생조와 연결할 조건',academicOutcomeAuthorized:false as const}));
}
export function academicStarTarget(witness:typeof WENCHANG_WITNESSES[number]['id'],stem:HeavenlyStem):EarthlyBranch{
 return WENCHANG_WITNESSES.find(w=>w.id===witness)!.table[stem];
}
export function evaluateAcademicStars(snapshot:CanonicalSajuSnapshot,assessment:ExpertNatalResearchAssessment){
 const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const hit=(slot:PillarSlot,target:EarthlyBranch)=>{
  const p=snapshot.pillars[slot];if(p.status!=='resolved'||p.value.branch.value!==target)return [];
  const paths=n?.bingyakUse.paths.filter(x=>x.channel==='visible_stem'&&x.rootPositions.includes(slot))??[];
  const rel=snapshot.derivedFacts.structuralRelations;
  const contacts=rel?.status==='resolved'?rel.value.filter(x=>x.participants.some(y=>y.pillar===slot&&y.component==='branch')):[];
  return [{slot,target,hostState:paths.some(p=>p.state==='damaged'||p.state==='conditional')?'restricted_host':paths.some(p=>p.state==='effective')?'working_host':'unsettled',rootPaths:paths.map(p=>({id:p.id,state:p.state,role:p.role})),contacts:contacts.map(x=>x.relationId),claimIds:paths.length&&n?[n.bingyakUse.claim.claimId]:[]}];
 };
 const wenchang=WENCHANG_WITNESSES.flatMap(w=>(['year','day'] as const).map(basis=>{
  const p=snapshot.pillars[basis];const target=p.status==='resolved'?w.table[p.value.stem.value]:undefined;
  const hits=target?SLOTS.filter(s=>s!==basis).flatMap(s=>hit(s,target)):[];
  return {witness:w.id,sourceId:w.sourceId,basis,target,hits,state:!target?'withheld':hits.length?'candidate_match':SLOTS.some(s=>s!==basis&&snapshot.pillars[s].status!=='resolved')?'incomplete':'no_observed_match',basisAuthority:'explicit_research_hypothesis' as const};
 }));
 const dm=snapshot.derivedFacts.dayMaster;const target=dm.status==='resolved'?SCHOOL_EXAMPLES[dm.value.value]:undefined;
 const schoolHits=target?(['month','hour'] as const).flatMap(s=>hit(s,target)):[];
 const school={sourceId:ACADEMIC_FINAL_SOURCES[3].sourceId,basis:'day_stem_explicit_two_examples',target,hits:schoolHits,state:!target?'withheld':schoolHits.length?'candidate_match':snapshot.pillars.hour.status!=='resolved'?'incomplete':'no_observed_match',holds:['갑·을의 명시 예문만 위치 후보로 적용. 나머지 천간, 납음 기반 정학당, 관귀·회록·회식 학당, 형충극파 및 천을·덕수 전체 결산 유보.','일간 기준은 문헌의 여러 견해 중 명시 예문에 한정한 연구 가설.']};
 return {wenchang,school,meaningState:'calculation_candidate_only' as const,academicOutcomeAuthorized:false as const,paragraphs:['문창은 삼명통회 문창귀와 고금도서집성 문창의 서로 다른 대응을 각각 표시합니다. 연간·일간 기준은 연구 가설로 구분하고 하나의 보편 규칙으로 합치지 않습니다.',...wenchang.map(w=>(w.witness==='sanming_wenchang_gui'?'삼명통회 문창귀':'고금도서집성 문창')+' · '+SLOT[w.basis]+' 기준: '+(w.target??'미확정')+' / '+(w.hits.length?w.hits.map(h=>SLOT[h.slot]+' 위치 일치'+(h.hostState==='working_host'?'(자리의 유효 근 관찰)':h.hostState==='restricted_host'?'(자리의 제약 관찰)':'(자리의 기능 유보)')).join(', '):'일치 미관찰 또는 미확정')+'.'), '학당: '+(schoolHits.length?schoolHits.map(h=>SLOT[h.slot]+' '+h.target+' 위치 후보').join(', '):'명시 예문 범위에서 확인되지 않거나 유보')+'. 납음·추가 조건 미완결.', '문곡은 자미두수의 별도 성이며 사주 문창으로 계산하지 않습니다. 신살 일치는 학업의 우수함·지능·시험 결과의 근거가 아닙니다.'],factRefs:SLOTS.map(s=>'pillars.'+s),upstreamIds:sortedUnique([...wenchang.flatMap(w=>w.hits.flatMap(h=>h.claimIds)),...schoolHits.flatMap(h=>h.claimIds)])};
}
export function reviewAcademicPeriods(frames:readonly FlowFrame[],parents:readonly FlowFrame[],targets:readonly DomainTarget[]){
 const aggregate={domain:'academic_all',keys:sortedUnique(targets.flatMap(t=>t.keys))};
 return {monthly:reviewMonthlySupport(frames,parents,targets),relations:reviewDomainRelations(frames,[...targets,aggregate]).filter(f=>f.relations.length)};
}
function normalizePeriod(p:AcademicPeriod|undefined,c:ExpertTemporalChronology|undefined){
 if(!p)return c?.request?{start:c.request.start,endExclusive:c.request.endExclusive}:undefined;
 const a=Date.parse(p.start),b=Date.parse(p.endExclusive);
 if(!/(Z|[+-]\d{2}:\d{2})$/u.test(p.start)||!/(Z|[+-]\d{2}:\d{2})$/u.test(p.endExclusive)||!Number.isFinite(a)||!Number.isFinite(b)||a>=b)throw new Error('Academic period must be an ordered offset-aware interval');
 const r={start:new Date(a).toISOString(),endExclusive:new Date(b).toISOString()};
 if(c&&(r.start<c.request.start||r.endExclusive>c.request.endExclusive))throw new Error('Academic period outside chronology coverage');
 return r;
}
function collect(input:AcademicFinalInput){
 const {snapshot,context,assessment,chronology}=input;
 if(assessment.snapshotId!==snapshot.snapshotId||assessment.calculationHash!==snapshot.calculationHash)throw new Error('Academic assessment mismatch');
 const base=buildExpertAcademicDomain(snapshot,context,chronology);
 const period=normalizePeriod(input.period,chronology);
 const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const g=context.domains.find(d=>d.domain==='general')!.synthesis;
 if(n&&!context.evidenceCatalog.some(c=>c.claimId===n.integratedYongshin.claim.claimId))throw new Error('Academic assessment evidence mismatch');
 const star=evaluateAcademicStars(snapshot,assessment);
 const resource=base.functions.filter(f=>isResource(f.occurrence.tenGod)),output=base.functions.filter(f=>isOutput(f.occurrence.tenGod));
 const resourceIds=new Set(resource.flatMap(f=>f.localPaths.filter(p=>p.method==='bingyak').map(p=>p.id)));
 const wealth=g.functions.filter(f=>f.occurrence.channel!=='branch'&&WEALTH.includes(f.occurrence.tenGod));
 const wealthIds=new Set(wealth.flatMap(f=>f.localPaths.filter(p=>p.method==='bingyak').map(p=>p.id)));
 const resourcePressure=(n?.bingyakUse.diseases??[]).filter(d=>d.kind==='concentration_pressure'&&d.sourcePathIds.some(id=>resourceIds.has(id)));
 const wealthResource=(n?.bingyakUse.diseases??[]).filter(d=>d.kind==='control_pressure'&&d.sourcePathIds.some(id=>wealthIds.has(id))&&d.targetPathIds.some(id=>resourceIds.has(id)));
 const fuyi=(n?.fuyiUse.routes??[]).filter(r=>r.cause==='resource_excess'||r.role==='resource'||r.role==='output'&&r.targets.some(t=>t.role==='resource'));
 const chains=n?reviewAcademicChains(n.gejuUse.routes,n.patternJudgment).map(r=>{
  const actual=n.gejuUse.routes.find(x=>x.action===r.action&&samePath(x.helper,r.helper));
  const resources=actual?[actual.helper,...actual.supporting].filter(p=>isResource(p.role as TenGod)):[];
  // A separate resource-to-day path is not inferred from co-presence. The formed common route remains authoritative.
  const selected=n.patternJudgment.selected;
  const linkedResource=resource.filter(f=>resources.some(p=>f.occurrence.keys.includes(p.position+':'+p.component+':'+p.stem))||selected?.family===f.occurrence.tenGod&&selected?.stem===f.occurrence.stem&&f.occurrence.slot==='month');
  const localSupport=linkedResource.filter(f=>f.strength.some(p=>p.state==='effective')&&f.occurrence.channel==='stem');
  const blocked=linkedResource.some(f=>f.state==='limited'||f.state==='mixed');
  return {...r,resourcePathRefs:linkedResource.map(f=>f.occurrence.factPath),resourceLocalStates:linkedResource.map(f=>f.state),resourceToDayState:localSupport.length?blocked?'mixed':'confirmed_local':blocked?'limited':'withheld',status:r.fullStructure?'complete':r.conditions.connected&&r.conditions.rooted?'partial':r.upstreamState==='withheld'?'withheld':'unestablished'};
 }):[];
 const methodEvidence=base.functions.flatMap(f=>f.methodPaths.map(p=>({...p,occurrence:f.occurrence})));
 const officerPresence=g.occurrences.filter(o=>o.channel!=='branch'&&OFFICER.includes(o.tenGod));
 const actualResourceOutputRoutes=base.routes.filter(r=>r.action.includes('시주의 식상으로 이어짐')||r.action==='인성이 상관을 제어함');
 const strength=n?{verdict:n.strengthJudgment.verdict,pattern:n.patternJudgment.selected?.label??'미확정',patternStatus:n.patternJudgment.status,month:n.patternJudgment.monthBranch??'미확정',integrated:n.integratedYongshin.status}:undefined;
 const targets=[{domain:'academic_resource',keys:sortedUnique(resource.flatMap(pathKeys))},{domain:'academic_output',keys:sortedUnique(output.flatMap(pathKeys))},{domain:'academic_officer',keys:sortedUnique(base.functions.filter(f=>OFFICER.includes(f.occurrence.tenGod)).flatMap(pathKeys))},{domain:'academic_wealth',keys:sortedUnique(wealth.filter(f=>f.localPaths.some(p=>wealthResource.some(d=>d.sourcePathIds.includes(p.id)))).flatMap(pathKeys))}];
 const c=chronology?.scenarios.length===1?chronology.scenarios[0]:undefined;
 const intersects=(a:{start:string;endExclusive:string})=>!period||a.start<period.endExclusive&&a.endExclusive>period.start;
 const at=(s:string)=>!period||s>=period.start&&s<period.endExclusive;
 const dm=snapshot.derivedFacts.dayMaster;
 const incoming=(f:FlowFrame)=>dm.status==='resolved'?f.layers.flatMap(l=>{
  const stem=l.pillar.slice(0,1) as HeavenlyStem;
  const role=getTenGod(dm.value.value,stem);
  return RESOURCE.includes(role)||OUTPUT.includes(role)?[l.occurrenceKey+':stem:'+stem]:[];
 }):[];
 const natalKeys=sortedUnique(targets.flatMap(t=>t.keys));
 const allFrames=c&&n?[...c.frames,...c.parentFrames].map(f=>({...f,records:selectExactDomainRecords(f,sortedUnique([...natalKeys,...incoming(f)]))})).filter(f=>f.records.length):[];
 const reviewed=c?reviewAcademicPeriods(c.frames,c.parentFrames,targets):{monthly:[],relations:[]};
 const monthly=reviewed.monthly.filter(intersects);
 const relations=reviewed.relations.filter(intersects);
 const frames=allFrames.filter(intersects);
 const frameKeys=new Map(allFrames.map(f=>[f.id,new Set(f.records.map(r=>r.key))]));
 const matched=(id:string,key:string)=>frameKeys.get(id)?.has(key)??false;
 const changes=c?.transitions.filter(t=>at(t.at)).flatMap(t=>t.changes.filter(x=>x.state!=='maintained'&&(matched(t.beforeId,x.key)||matched(t.afterId,x.key))).map(change=>({at:t.at,boundaries:t.boundaries,change})))??[];
 const episodes=c?.episodes.filter(e=>intersects(e)&&e.frameIds.length>0&&e.frameIds.every(id=>matched(id,e.key)))??[];
 const independent=frames.filter(f=>f.layers.length===1);
 const dateKo=(d:string)=>new Date(Date.parse(d)+9*3600000).toISOString().replace('T',' ').replace(/\.000Z$/u,' (한국시간)');
 const fmt=(a:{start:string;endExclusive:string})=>dateKo(a.start)+' ~ '+dateKo(a.endExclusive)+' (종료 시점 제외)';
 const observedFmt=(a:{start:string;endExclusive:string})=>fmt(period?{start:a.start>period.start?a.start:period.start,endExclusive:a.endExclusive<period.endExclusive?a.endExclusive:period.endExclusive}:a);
 const method=(x:string)=>names[x]??'기존 방법';
 const displayOccurrence=(f:typeof base.functions[number])=>pos(f.occurrence)+' — '+describeRole(f.occurrence.tenGod)+', '+ko(f.state)+'. '+sortedUnique(f.localPaths.map(p=>method(p.method)+' 월령 '+p.phase+' / 통근 '+(p.rootPositions.map(x=>SLOT[x]).join('·')||'미확인')+' / 투출 '+(p.visiblePositions.map(x=>SLOT[x]).join('·')||'없음')+' / '+ko(p.state))).join('; ');
 const structure=[strength?'월령 '+strength.month+', 일간 '+ko(strength.verdict)+', 중심 격국 '+strength.pattern+' ('+ko(strength.patternStatus)+'). 월령은 계절의 기세, 통근은 지지에 뿌리가 있는지, 투출은 천간에 드러나는지를 뜻합니다.':'단일 확정 원국이 없어 강약·격국 통합을 유보합니다.'];
 const learning=[...resource.map(displayOccurrence),...output.map(displayOccurrence)];
 const constraints=[...actualResourceOutputRoutes.map(r=>r.action+' — '+ko(r.state)+'. 생조와 설기 또는 제어가 같은 구조에서도 각각 작용할 수 있습니다.'),...base.actualOppositions.map(r=>pos(r.occurrence)+'에서 '+(names[r.left]??'기존 방법')+'과 '+(names[r.right]??'다른 방법')+'의 실제 상반을 보존합니다.'),...resourcePressure.map(d=>'인성 편중: '+ko(d.state)+' — '+d.cause),...wealthResource.map(d=>'재성이 인성을 제어하는 실제 경로: '+ko(d.state)+' — '+d.cause+'; 필요한 인성의 손상과 과한 인성의 조절을 구별합니다.'),...fuyi.map(r=>method('fuyi')+' '+ko(r.status)+' — '+r.action+'; '+r.risks.join(' / ')),...base.resourceOutputOppositions.map(r=>'인성·식상 사이의 제어 관계: '+ko(r.state)+' — '+r.explanation),...methodEvidence.filter(p=>p.certainty==='confirmed').map(p=>pos(p.occurrence)+' '+method(p.method)+' '+ko(p.direction)+' — '+p.action)];
 const assessmentText=[officerPresence.length&&resource.length?'관성과 인성이 관찰되지만 존재만으로 상생을 인정하지 않습니다.':'관성과 인성의 동시 존재 또는 위치 근거가 부족합니다.',...chains.map(r=>(r.kind==='kill_resource'?'살인상생':'관인상생')+' '+(r.status==='complete'?'전체 성립 확인':r.status==='partial'?'국소 연결 확인, 전체 미확정':r.status==='withheld'?'판정 유보':'미성립 또는 조건부')+' — '+r.meaning+'. '+(r.holds.length?'미충족: '+r.holds.map(k=>({rooted:'유효 통근',connected:'실제 연결',balanceResolved:'감당 균형',noOpposing:'반대 경로 해소',monthClear:'월령 제한 해소',patternFormed:'격 전체 성립'}[k]??k)).join('·'):'공통 판정의 성립 조건 충족')+'. 인성의 일간 생조에 대한 별도 국소 확인: '+(r.resourceToDayState==='confirmed_local'?'유효 경로 확인':r.resourceToDayState==='mixed'?'작용과 제약 병존':r.resourceToDayState==='limited'?'제한':'유보')+'.')];
 const groupedChanges=[...new Map(changes.map(t=>[JSON.stringify([t.at,t.change.method,t.change.state,t.change.certainty]),t])).values()];
 const confirmedChanges=groupedChanges.filter(t=>t.change.certainty==='confirmed');
 const pendingCount=changes.filter(t=>t.change.certainty!=='confirmed').length;
 const continuous=[...new Map(episodes.filter(e=>e.frameIds.length>1&&e.certainty==='confirmed').map(e=>[e.start+'/'+e.endExclusive,e])).values()];
 const longPeriod=independent.filter(f=>f.layers.some(l=>l.kind!=='monthly'));
 const continuity=continuous.map(e=>'관련 국소 작용의 연속 확인: '+observedFmt(e)+'. 관찰 밖 지속은 유보합니다.');
 const temporal=[...(period?['요청 관찰 범위: '+fmt(period)+'. 실제 운의 원래 경계는 보존합니다.']:['지정 기간 및 시간 판정 미확정.']),...independent.map(f=>f.layers.map(l=>ko(l.kind)+' '+l.pillar).join(' ')+' '+fmt(f)+' (독립 운 구조, 요청 기간 교집합 '+observedFmt(f)+') — '+sortedUnique(f.records.map(r=>ko(r.state)+'('+ko(r.certainty)+')')).join('·')),...confirmedChanges.map(t=>dateKo(t.at)+' '+method(t.change.method)+'의 '+ko(t.change.state)+'('+ko(t.change.certainty)+'). '+(t.change.state==='source_ended'?'해당 운 출처의 종료이며 원국 전체 소멸은 아닙니다.':'같은 작용의 국소 변화입니다.')),...continuity,...(pendingCount?['조건부·유보 변화 '+pendingCount+'건은 실제 강화나 손상으로 확정하지 않았습니다. 세부 근거에 보존합니다.']:[]),...monthly.map(m=>'월운 한정 보완: '+fmt(m)+'에서 기존 제한 경로의 '+ko(m.enter.state)+', 종료 후 '+ko(m.end.state)+'. 세운 전체로 확대하지 않습니다.'),...sortedUnique(relations.flatMap(f=>f.relations.map(r=>observedFmt(f)+' '+ko(r.state)+' — '+r.members.map(m=>method(m.method)).join(' / ')+'. 서로 상쇄하지 않습니다.')))];
 const holds=[...base.holds.filter(h=>!h.startsWith('문창·학당')), ...(!n?['단일 원국 미확정']:[]),...(!chronology?['요청 기간의 시간 판정 미제공']:[]),...(!monthly.length?['동일 월운의 보완 시작·지속·종료 전체를 확인한 사례가 없어 일시 보완을 확정하지 않습니다.']:[]),...star.school.holds,'전통 구조와 현대 학습 성향은 별개이며 학업 예측으로 검증되지 않았습니다.'];
 const claimIds=sortedUnique([...base.claim.upstreamClaimRefs,...star.upstreamIds,...(n?[n.integratedYongshin.claim.claimId,n.patternJudgment.claim.claimId,n.gejuUse.claim.claimId,n.fuyiUse.claim.claimId,n.bingyakUse.claim.claimId,...(n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[])]:[]),...monthly.flatMap(m=>m.claimIds),...relations.flatMap(f=>f.claimIds),...frames.flatMap(f=>f.records.flatMap(r=>r.claimIds)),...changes.flatMap(t=>t.change.claimIds)]);
 const factRefs=sortedUnique([...base.claim.factRefs,...star.factRefs,...wealthResource.flatMap(d=>wealth.filter(f=>f.localPaths.some(p=>d.sourcePathIds.includes(p.id))).map(f=>f.occurrence.factPath))]);
 return {base,period,star,resource,output,wealthResource,resourcePressure,fuyi,chains,methodEvidence,actualResourceOutputRoutes,officerPresence,strength,monthly,relations,frames,changes,episodes,independent,longPeriod,continuity,structure,learning,constraints,assessmentText,temporal,holds,claimIds,factRefs};
}
type Collected=ReturnType<typeof collect>;
function chapter(input:AcademicFinalInput,d:Collected,id:AcademicChapterId){
 const contract=ACADEMIC_CHAPTER_CONTRACTS[id];const supports=d.resource.filter(f=>f.state==='working'||f.state==='mixed'),expresses=d.output.filter(f=>f.state==='working'||f.state==='mixed');
 const supportText=supports.length?supports.map(f=>pos(f.occurrence)).join('·'):'직접 수용 경로 미확정';
 const expressText=expresses.length?expresses.map(f=>pos(f.occurrence)).join('·'):'직접 표현 경로 미확정';
 const specific={
 basic:[...d.structure,...d.learning,...(d.constraints.length?d.constraints:['학업 관련 추가 제약 근거 미확정.']),...d.assessmentText,...d.temporal,'진학·전공은 자료 수용, 탐구와 표현의 탐색 주제로만 참고합니다.',...d.star.paragraphs],
 learning:['전통적으로 인성은 생조, 식상은 설기·표현입니다. 정인·편인과 식신·상관의 현대 응용은 학습 방식의 가설이지 객관적 성향 측정이 아닙니다.',...d.learning,...d.constraints,'학습 환경 탐색: '+supportText+'의 자료 수용과 '+expressText+'의 설명·산출을 실제 과제에서 각각 시험해 볼 수 있습니다. 두 조건의 병존은 학습 우수성으로 환산하지 않습니다.'],
 exam:['역사적 과거·문장·공적 평가의 의미와 현대 시험은 다릅니다. 규범·압박·준비·표현의 연결만 살핍니다.',...(d.assessmentText.length?d.assessmentText:['관인·살인 전체 연결의 확정 근거가 없습니다.']), '준비 관련 수용 경로: '+supportText+'; 답안 구성 관련 표현 경로: '+expressText+'.',...d.temporal,...d.star.paragraphs,'시험 일정·준비도·모의평가가 실제 결과 판단의 근거입니다.'],
 admission:['학업 지속과 환경 변화는 실제 입학 여부가 아니라 기존 구조가 시간에 따라 유지·제약되는 관점입니다.',...d.longPeriod.map(f=>f.layers.map(l=>ko(l.kind)+' '+l.pillar).join(' ')+'에서 '+sortedUnique(f.records.map(r=>ko(r.state)+'('+ko(r.certainty)+')')).join('·')+'.'),...d.continuity,'교육 환경 변경 검토 시 자료 수용과 표현 과제의 실제 조건을 비교하십시오. '+(d.resource.some(f=>f.state==='limited'||f.state==='mixed')?'기존 수용 경로에는 제약도 관찰됩니다.':'지원 조건만으로 환경 변화나 진학 성립을 단정하지 않습니다.')],
 major:[...d.structure,'전공 탐색은 학문 분야를 배정하는 것이 아니라 활동 유형을 비교하는 것입니다. '+supportText+'에서는 자료 읽기·개념 정리·탐구라는 주제를, '+expressText+'에서는 설명·제작·비판적 표현이라는 주제를 탐색할 수 있습니다.',...d.assessmentText,...d.constraints,'관심, 실제 수행 성과, 교육과정과 여건으로 전공을 선택해야 합니다. 추천 점수·전공 순위·성공 판정은 지원하지 않습니다.']
 }[id];
 const upstream=d.claimIds.flatMap(cid=>{const c=input.context.evidenceCatalog.find(x=>x.claimId===cid);return c&&input.context.evidenceIndex.some(e=>e.claimId===cid)?[c]:[];});
 const unresolved=d.claimIds.filter(cid=>!upstream.some(c=>c.claimId===cid));
 const sourceRefs=sortedUnique([...ACADEMIC_SOURCES,...ACADEMIC_FINAL_SOURCES].map(s=>s.sourceId).concat(upstream.flatMap(c=>c.sourceRefs)));
 const upstreamClaimRefs=sortedUnique(upstream.map(c=>c.claimId));
 const factRefs=d.factRefs;
 const paragraphs=[...sortedUnique(specific).sort((a,b)=>specific.indexOf(a)-specific.indexOf(b)),...d.holds,...(unresolved.length?['일부 원본 근거 참조 미해결로 해당 결론의 확인을 유보합니다.']:[]),ACADEMIC_LIMIT];
 const researchEvidence={natalFacts:d.resource.concat(d.output).map(f=>({factPath:f.occurrence.factPath,state:f.state,claimIds:f.claimIds})),...(id==='basic'||id==='exam'?{chains:d.chains,stars:d.star}:{}),...(id==='basic'||id==='exam'||id==='admission'?{temporal:{frames:d.frames.map(f=>({id:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers.map(l=>l.occurrenceKey),records:f.records.map(r=>({key:r.key,state:r.state,certainty:r.certainty,claimIds:r.claimIds,recordRefs:r.recordRefs}))})),changes:d.changes.map(t=>({at:t.at,boundaries:t.boundaries,key:t.change.key,state:t.change.state,certainty:t.change.certainty,claimIds:t.change.claimIds})),episodes:d.episodes,monthly:d.monthly,relations:d.relations}}:{}),...(id==='basic'||id==='learning'||id==='major'?{resourcePressure:d.resourcePressure,wealthResource:d.wealthResource,fuyi:d.fuyi,methodEvidence:d.methodEvidence}: {})};
 const value={chapterId:'academic.'+id,researchEvidence,contract:{...contract,requiredInputs:['snapshot','assessment','context'],optionalInputs:['chronology','period'],application:'기존 명식 및 실제 기능의 문헌 한정 응용',partialInterpretation:'단일 원국·근거·기간 미확정 시 해당 판정 유보'},paragraphs,period:d.period,unresolved,productReleaseAuthorized:false as const,researchOnly:true as const};
 const claimId=contentId('expert_academic_chapter',{snapshotId:input.snapshot.snapshotId,value,sourceRefs,factRefs,upstreamClaimRefs});
 const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:input.snapshot.snapshotId,taxonomy:{tier:'T8',category:'academic',subcategory:id},claimType:'EXPERT_ACADEMIC_CHAPTER',subject:'academic.'+id,predicate:'source_bounded_chapter',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'expert-academic.'+id+'.v1',version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs,state:'active'};
 const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'expert-academic.'+id+'.v1',version:METHOD.version}]};
 return {...value,claim,index};
}
export function runExpertAcademicChapter(input:AcademicFinalInput,id:AcademicChapterId){
 if(!Object.hasOwn(ACADEMIC_CHAPTER_CONTRACTS,id))throw new Error('Unknown academic chapter');
 return chapter(input,collect(input),id);
}
/** Selection-only research adapter; shared interpretation collection is performed once. */
export function runExpertAcademicChapters(input:AcademicFinalInput,ids:readonly AcademicChapterId[]){
 const selected=[...new Set(ids)];
 if(selected.some(id=>!Object.hasOwn(ACADEMIC_CHAPTER_CONTRACTS,id)))throw new Error('Unknown academic chapter');
 if(!selected.length)return [];
 const data=collect(input);
 return selected.map(id=>chapter(input,data,id));
}
export function buildExpertAcademicFinal(input:AcademicFinalInput){
 const data=collect(input);
 const chapters=(Object.keys(ACADEMIC_CHAPTER_CONTRACTS) as AcademicChapterId[]).map(id=>chapter(input,data,id));
 return {...data,chapters,sources:[...ACADEMIC_SOURCES,...ACADEMIC_FINAL_SOURCES],productReleaseAuthorized:false as const};
}
export type AcademicChapter=ReturnType<typeof runExpertAcademicChapter>;
const escape=(s:string)=>s.replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function renderAcademicFinalHtml(r:AcademicChapter){
 return '<!doctype html><html lang="ko"><meta charset="utf-8"><title>'+escape(r.contract.title)+'</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:920px;margin:40px auto;padding:0 24px}p{margin:14px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}</style><body><h1>'+escape(r.contract.title)+'</h1>'+r.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'<details><summary>연구 근거와 적용 조건</summary><pre>'+escape(JSON.stringify({contract:r.contract,claim:r.claim.claimId,evidence:r.index,researchEvidence:r.researchEvidence,unresolved:r.unresolved},null,2))+'</pre></details></body></html>';
}
