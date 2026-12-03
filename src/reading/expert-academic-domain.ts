import type { CanonicalSajuSnapshot, TenGod } from '../contracts/calculation.js';
import type { InterpretationClaim, EvidenceIndexEntry } from '../contracts/interpretation.js';
import {selectExactDomainRecords,type ExpertDomainContext} from './expert-domain-context.js';
import type {ExpertTemporalChronology} from './expert-temporal-chronology.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import {ACADEMIC_SOURCES,ACADEMIC_LIMIT,ACADEMIC_CHAPTERS,ACADEMIC_RULES} from '../research/expert-academic-domain-sources.js';

const METHOD={id:'M-EXPERT-ACADEMIC-RESEARCH',version:'1.0.0-research'} as const;
const RESOURCE:readonly TenGod[]=['정인','편인'];
const OUTPUT:readonly TenGod[]=['식신','상관'];
const OFFICER:readonly TenGod[]=['정관','편관'];
const ROUTES=['정관이 인성으로 이어짐','정관이 인성을 생함','칠살이 인성을 생함','인성이 상관을 제어함','월령의 인성이 통근한 일간을 생하고 일간의 기운이 시주의 식상으로 이어짐'];
const slot={year:'연주',month:'월주',day:'일주',hour:'시주'};
const labels:Readonly<Record<string,string>>={effective:'유효',restricted:'제약',presence_only:'존재 관찰',hidden_only:'지장간 관찰',unconfirmed:'미확정',maintained:'유지',unchanged:'변화 없음',bingyak:'병약',tongguan:'통관',geju:'격국',fuyi:'억부',tiaohou:'조후',jonggyeok:'종격',working:'작용 확인',limited:'제한',mixed:'작용과 제한 병존',observed:'존재만 관찰',confirmed:'확정된 국소 작용',conditional:'조건부',withheld:'유보',strengthened:'강화',weakened:'약화',damaged:'손상',formed:'형성',ended:'종료',source_ended:'해당 시간 출처 종료',recovered:'회복',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'새 관찰',dayun:'대운',annual:'세운',monthly:'월운'};
const ko=(s:string)=>labels[s]??s;
const pos=(o:{slot:keyof typeof slot;stem?:string;tenGod:TenGod;channel:string})=>slot[o.slot]+' '+(o.channel==='stem'?'천간':'지장간')+' '+(o.stem??'')+' '+o.tenGod;
export function buildExpertAcademicDomain(snapshot:CanonicalSajuSnapshot,context:ExpertDomainContext,chronology?:ExpertTemporalChronology){
  if(context.snapshotId!==snapshot.snapshotId||context.calculationHash!==snapshot.calculationHash||chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash))throw new Error('Academic chart mismatch');
  const general=context.domains.find(d=>d.domain==='general')!; const g=general.synthesis;
  const routes=g.routes.filter(r=>ROUTES.includes(r.action)||r.action.startsWith('칠살이 인성으로 이어지는 살인상생 후보'));
  const officerPaths=new Set(routes.flatMap(r=>[r.helper,...r.supporting,...r.opposing].filter(p=>OFFICER.includes(p.role as TenGod)).map(p=>p.position+':'+p.component+':'+p.stem)));
  const functions=g.functions.filter(f=>f.occurrence.channel!=='branch'&&(RESOURCE.includes(f.occurrence.tenGod)||OUTPUT.includes(f.occurrence.tenGod)||OFFICER.includes(f.occurrence.tenGod)&&f.occurrence.keys.some(k=>officerPaths.has(k)))).map(f=>{
    const working=f.strength.some(p=>p.state==='effective')||f.functional.some(p=>p.state==='working')||f.localPaths.some(p=>p.state==='effective');
    const limited=f.strength.some(p=>p.state==='restricted')||f.functional.some(p=>p.state==='limited')||f.stemSettlements.some(p=>['impaired','constrained'].includes(p.state))||f.localPaths.some(p=>p.state==='damaged');
    const state=working&&limited?'mixed':limited?'limited':working?'working':'observed';
    return {...f,state};
  });
  const role=(t:TenGod)=>RESOURCE.includes(t)?'학습 자료·생조':OUTPUT.includes(t)?'학습 내용의 표현·산출':'평가 요구와 준비의 연결';
  const pairs=g.interactionPairs.filter(r=>[r.fromOccurrence.tenGod,r.toOccurrence.tenGod].some(t=>RESOURCE.includes(t))&&[r.fromOccurrence.tenGod,r.toOccurrence.tenGod].some(t=>OUTPUT.includes(t)));
  const actualOppositions=functions.flatMap(f=>f.relations.filter(r=>r.relation==='actual_opposition').map(r=>({occurrence:f.occurrence,...r})));
  const excludedFoodKill=g.routes.filter(r=>r.action==='식신이 칠살을 제어함');
  const keys=sortedUnique(functions.flatMap(f=>[...f.occurrence.keys,...f.supportingRootKeys,...f.methodPaths.map(p=>p.pathId),...f.localPaths.map(p=>p.id)]));
  const c=chronology?.scenarios.length===1?chronology.scenarios[0]:undefined;
  if(c&&!context.evidenceCatalog.some(x=>x.claimId===c.claim.claimId))throw new Error('Academic chronology evidence mismatch');
  const incoming=general.periodThemes.filter(t=>(RESOURCE.includes(t.tenGod as TenGod)||OUTPUT.includes(t.tenGod as TenGod))&&t.actualRecordKeys.length>0);
  const frames=c&&g.functions.length?[...c.frames,...c.parentFrames].map(f=>({id:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,records:selectExactDomainRecords(f,sortedUnique([...keys,...incoming.filter(t=>f.layers.some(l=>l.occurrenceKey===t.occurrenceKey)).map(t=>t.stemKey)]))})).filter(f=>f.records.length):[];
  const matched=(id:string,key:string)=>frames.some(f=>f.id===id&&f.records.some(r=>r.key===key));
  const changes=c?.transitions.flatMap(t=>t.changes.filter(x=>x.state!=='maintained'&&(matched(t.beforeId,x.key)||matched(t.afterId,x.key))).map(change=>({at:t.at,boundaries:t.boundaries,change})))??[];
  const episodes=c?.episodes.filter(e=>e.frameIds.length>0&&e.frameIds.every(id=>matched(id,e.key)))??[];
  const overlays=c?.overlays.flatMap(o=>o.comparison.changes.filter(x=>x.state!=='maintained'&&(matched(o.frameId,x.key)||matched(o.parentId,x.key))).map(change=>({kind:o.kind,frameId:o.frameId,parentId:o.parentId,change})))??[];
  const independent=frames.filter(f=>f.layers.length===1);
  const localRoleIds=(roles:readonly TenGod[])=>new Set(functions.filter(f=>roles.includes(f.occurrence.tenGod)).flatMap(f=>f.localPaths.filter(p=>p.method==='tongguan').map(p=>p.id)));
  const resIds=localRoleIds(RESOURCE),outIds=localRoleIds(OUTPUT);
  const resourceOutputOppositions=g.localOppositions.filter(o=>o.sourcePathIds.some(id=>resIds.has(id))&&o.targetPathIds.some(id=>outIds.has(id))||o.sourcePathIds.some(id=>outIds.has(id))&&o.targetPathIds.some(id=>resIds.has(id)));
  const holds=['문창·학당의 등록 실행 규칙 미연결: 계산하지 않습니다.','식신제살의 현대 학업 직접 근거가 부족하여 제살 자체를 시험 결과나 학습 능력으로 적용하지 않습니다.',...(!g.functions.length||snapshot.pillars.hour.status!=='resolved'?['출생시각 또는 단일 원국 판정 미확정: 확인되지 않은 시주와 전체 기능을 유보합니다.']:[]),...(!frames.length?['정확히 연결된 시간별 작용 근거가 부족합니다.']:[])];
  const learning=functions.filter(f=>RESOURCE.includes(f.occurrence.tenGod));
  const expression=functions.filter(f=>OUTPUT.includes(f.occurrence.tenGod));
  const describe=(f:typeof functions[number])=>pos(f.occurrence)+'은 '+role(f.occurrence.tenGod)+'의 '+ko(f.state)+' 경로입니다. '+[...f.strength.map(p=>'월령 '+p.phase+'·근 '+(p.roots.map(x=>slot[x]).join('/')||'미확인')+'·'+ko(p.state)),...f.functional.map(p=>'유효근 '+(p.activeRoots.map(x=>slot[x]).join('/')||'미확인')+'·'+ko(p.state)),...f.localPaths.map(p=>ko(p.method)+' 월령 '+p.phase+'·통근 '+(p.rootPositions.map(x=>slot[x]).join('/')||'미확인')+'·투출 '+(p.visiblePositions.map(x=>slot[x]).join('/')||'없음')+'·'+ko(p.state))].join('; ');
  const routeText=routes.map(r=>r.action+' : '+ko(r.state)+' ('+(r.balancePending?'감당 조건 유보':r.opposing.length?'반대 경로 있음':r.completed?'기존 연결 조건 충족':'전체 성립 미확정')+').');
  const chapterDrafts=[
    {title:ACADEMIC_CHAPTERS[0],paragraphs:[learning.length?'인성은 교육·자료·이해를 받아들이는 전통적 관점에서 살핍니다.':'인성의 직접 작용 근거가 부족합니다.',...learning.map(describe),...expression.map(describe),...pairs.map(p=>pos(p.fromOccurrence)+' → '+pos(p.toOccurrence)+'의 기존 '+(p.kind==='generation'?'생조':'제어')+' 연결을 구분합니다.')]},
    {title:ACADEMIC_CHAPTERS[1],paragraphs:['과거와 문장에 관한 역사적 의미를 현대 시험의 준비·표현·평가 요구라는 탐색 관점으로만 옮깁니다.',...(routeText.length?routeText:['평가 요구와 학습 준비의 연결 성립은 미확정입니다.']),...functions.filter(f=>OFFICER.includes(f.occurrence.tenGod)).map(describe)]},
    {title:ACADEMIC_CHAPTERS[2],paragraphs:['진학은 교육 환경과 학습 준비의 관찰 범위로 제한합니다. 특정 학교 입학이나 진학 시점의 판정은 지원하지 않습니다.']},
    {title:ACADEMIC_CHAPTERS[3],paragraphs:['자료의 이해·정리와 표현·산출이라는 주제별 탐색만 지원합니다. 특정 전공에 대한 적합도 점수나 성공 예측은 지원하지 않습니다.']},
  ];
  const chapters=chapterDrafts.map((chapter,i)=>({...chapter,scope:i<2?'bounded_structure':'exploration_only',ruleIds:i===0?['learning-support','learning-expression']:i===1?['assessment-context','learning-expression']:['learning-support','learning-expression'],factRefs:sortedUnique((i===1?functions:learning.concat(expression)).map(f=>f.occurrence.factPath)),sourceRefs:sortedUnique((i===1?ACADEMIC_RULES.slice(1):ACADEMIC_RULES.slice(0,2)).flatMap(r=>r.sourceIds))}));
  const paragraphs=['학업의 중심은 인성의 생조와 식상의 표현 경로이며, 평가 요구와의 관계는 실제 관인 연결을 확인한 경우에만 살핍니다.',...chapters.flatMap(x=>x.paragraphs),...resourceOutputOppositions.map(o=>'인성과 식상 사이의 실제 통관 대립: '+ko(o.state)+' · '+o.explanation+'; 직접 학습 성취 판단과 구별합니다.'),...actualOppositions.map(x=>pos(x.occurrence)+'의 '+x.left+'/'+x.right+' 실제 상반이 확인됩니다. 선호의 차이와 구별하며 한쪽을 임의 우선하지 않습니다.'),...independent.map(f=>f.layers.map(l=>ko(l.kind)+' '+l.pillar).join(' ')+' '+f.start+'~'+f.endExclusive+' : '+sortedUnique(f.records.map(r=>ko(r.state)+'('+ko(r.certainty)+')')).join('·')),...changes.map(t=>t.at+' '+ko(t.change.state)+' ('+ko(t.change.certainty)+') : '+t.change.target+'; 해당 경로의 국소 변화입니다.'),...overlays.map(o=>'상위 운과 중첩된 '+o.kind+'에서 '+ko(o.change.state)+' ('+ko(o.change.certainty)+') : '+o.change.target+'; 독립 운과 구별합니다.'),...episodes.filter(e=>e.frameIds.length>1).map(e=>'지속 관찰 '+e.start+'~'+e.endExclusive+' '+e.target),...holds,ACADEMIC_LIMIT];
  const ids=sortedUnique([...functions.flatMap(f=>f.claimIds),...context.evidenceCatalog.filter(cl=>g.upstreamIds.includes(cl.claimId)&&(routes.length&&cl.claimType==='GEJU_FUNCTIONAL_USE'||pairs.length&&cl.claimType==='DAY_MASTER_STRENGTH_CLASSIFICATION')).map(cl=>cl.claimId),...incoming.filter(t=>frames.some(f=>f.id===t.frameId&&f.records.some(r=>t.actualRecordKeys.includes(r.key)))).map(t=>t.claimId),...frames.flatMap(f=>f.records.flatMap(r=>r.claimIds)),...changes.flatMap(t=>t.change.claimIds),...overlays.flatMap(t=>t.change.claimIds)]);
  const upstream=ids.flatMap(id=>{const cl=context.evidenceCatalog.find(x=>x.claimId===id);return cl&&context.evidenceIndex.some(e=>e.claimId===id)?[cl]:[];});
  const unresolvedUpstreamIds=ids.filter(id=>!upstream.some(c=>c.claimId===id));
  const upstreamClaimRefs=upstream.map(c=>c.claimId);
  const factRefs=sortedUnique([...functions.map(f=>f.occurrence.factPath),...upstream.flatMap(c=>c.factRefs)]);
  const sourceRefs=sortedUnique([...ACADEMIC_SOURCES.map(s=>s.sourceId),...upstream.flatMap(c=>c.sourceRefs)]);
  const value={functions,routes,pairs,resourceOutputOppositions,actualOppositions,sourceRules:ACADEMIC_RULES,excludedFoodKill,frames,independent,changes,episodes,overlays,chapters,paragraphs,holds,unresolvedUpstreamIds,productReleaseAuthorized:false as const,researchOnly:true as const};
  const claimId=contentId('expert_academic',{snapshotId:snapshot.snapshotId,value,upstreamClaimRefs,sourceRefs,factRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier:'T8',category:'academic',subcategory:'research_structure'},claimType:'EXPERT_ACADEMIC_RESEARCH',subject:'academic',predicate:'source_bounded_learning_and_assessment_context',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'expert-academic-domain.v1',version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'expert-academic-domain.v1',version:METHOD.version}]};
  return {...value,claim,index,sources:ACADEMIC_SOURCES};
}
export type ExpertAcademicDomain=ReturnType<typeof buildExpertAcademicDomain>;
const escape=(value:string)=>value.replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function renderExpertAcademicHtml(r:ExpertAcademicDomain){
  return '<!doctype html><html lang="ko"><meta charset="utf-8"><title>학업·시험 연구 통변</title><body><h1>학업·시험 연구 통변</h1>'+r.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'<h2>근거</h2><pre>'+escape(JSON.stringify({claim:r.claim.claimId,index:r.index,sources:r.sources,unresolved:r.unresolvedUpstreamIds},null,2))+'</pre></body></html>';
}
