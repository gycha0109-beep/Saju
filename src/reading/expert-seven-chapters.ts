
import type { CanonicalSajuSnapshot, TenGod, HeavenlyStem } from '../contracts/calculation.js';
import type { InterpretationClaim, EvidenceIndexEntry } from '../contracts/interpretation.js';
import type { ExpertTemporalChronology } from './expert-temporal-chronology.js';
import type { FlowRecord } from './expert-temporal-flow-series.js';
import { selectExactDomainRecords, type ExpertDomainContext } from './expert-domain-context.js';
import { contentId, sortedUnique } from './expert-temporal-final-relations.js';
import { CHAPTER_FAMILIES, EXPERT_SEVEN_CHAPTERS, type ChapterSpec, type ChapterFamily, type ExpertSevenChapterId } from '../research/expert-seven-chapter-rules.js';
import { getTenGod } from 'manseryeok';

export { EXPERT_SEVEN_CHAPTERS };
const METHOD={id:'M-EXPERT-SEVEN-CHAPTER-RESEARCH',version:'1.0.0-research'} as const;
type FunctionRecord=ExpertDomainContext['domains'][number]['synthesis']['functions'][number];
type Synthesis=ExpertDomainContext['domains'][number]['synthesis'];
type Section=ExpertDomainContext['domains'][number]['sections'][number];
type Kin=ExpertDomainContext['kin'][number];
const slots:Readonly<Record<string,string>>={year:'연주',month:'월주',day:'일주',hour:'시주'};
const labels:Readonly<Record<string,string>>={working:'작용 확인',limited:'제한',mixed:'작용·제한 공존',observed:'관찰만',confirmed:'국소 확인',conditional:'조건부',withheld:'유보',effective:'유효',damaged:'손상',restricted:'제약',unconfirmed:'미확정',favorable:'해당 방법 지원',unfavorable:'해당 방법 제약',counterevidence:'반대 근거',dayun:'대운',annual:'세운',monthly:'월운',geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',actual:'실제 근',strengthened:'강화',weakened:'약화',maintained:'유지',formed:'형성',ended:'종료',source_ended:'출처 종료',recovered:'회복',rescued:'구응',actual_opposition:'실제 상반',complementary:'보완',conditional_coexistence:'조건부 양립',common_direction:'공통 방향',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'새 관찰'};
const ko=(s:string)=>labels[s]??s;
const family=(god:TenGod):ChapterFamily|undefined=>(Object.keys(CHAPTER_FAMILIES) as ChapterFamily[]).find(f=>(CHAPTER_FAMILIES[f] as readonly TenGod[]).includes(god));
const occurrenceKeys=(f:FunctionRecord)=>sortedUnique([...f.occurrence.keys,...f.supportingRootKeys,...f.methodPaths.map(p=>p.pathId),...f.localPaths.map(p=>p.id)]);
const position=(f:FunctionRecord)=>slots[f.occurrence.slot]+' '+(f.occurrence.channel==='stem'?'천간':'지장간')+' '+(f.occurrence.stem??'')+' '+f.occurrence.tenGod;
const working=(f:FunctionRecord)=>f.strength.some(p=>p.state==='effective')||f.functional.some(p=>p.state==='working')||f.localPaths.some(p=>p.state==='effective');
const limited=(f:FunctionRecord)=>f.strength.some(p=>p.state==='restricted')||f.functional.some(p=>p.state==='limited')||f.stemSettlements.some(p=>p.state==='impaired'||p.state==='constrained')||f.localPaths.some(p=>p.state==='damaged');
const functionState=(f:FunctionRecord)=>working(f)?limited(f)?'mixed':'working':limited(f)?'limited':'observed';
const specificState=(f:FunctionRecord)=>({position:position(f),factPath:f.occurrence.factPath,tenGod:f.occurrence.tenGod,keys:occurrenceKeys(f),state:functionState(f),roots:sortedUnique([...f.functional.flatMap(p=>p.activeRoots),...f.localPaths.filter(p=>p.state==='effective').flatMap(p=>p.rootPositions)]),localPaths:f.localPaths.map(p=>({id:p.id,method:p.method,state:p.state,phase:p.phase,claimId:p.claimId})),methods:f.methodPaths.map(p=>({method:p.method,pathId:p.pathId,pathKey:p.pathKey,action:p.action,direction:p.direction,certainty:p.certainty,conditions:p.conditions,risks:p.risks,claimId:p.claimId})),relations:f.relations,contacts:f.contacts,settlements:f.stemSettlements,claimIds:f.claimIds});
const uniqueFunctions=(fs:readonly FunctionRecord[])=>[...new Map(fs.filter(f=>f.occurrence.channel!=='branch').map(f=>[f.occurrence.factPath,f])).values()].sort((a,b)=>a.occurrence.factPath.localeCompare(b.occurrence.factPath));
const matchesRole=(f:FunctionRecord,roles:readonly ChapterFamily[])=>roles.some(r=>r===family(f.occurrence.tenGod));
const pathKey=(p:{position:string;component:string;stem:string})=>p.position+':'+p.component+':'+p.stem;
const semanticSources=(s:Section)=>({pattern:s.pattern,sourceClaimId:s.sourceClaimId,factPaths:s.occurrences.map(o=>o.factPath)});
export interface ExpertSevenChapterInput{snapshot:CanonicalSajuSnapshot;context:ExpertDomainContext;chronology?:ExpertTemporalChronology}
function resolveInput(input:ExpertSevenChapterInput){
 const {snapshot,context,chronology}=input;
 if(snapshot.snapshotId!==context.snapshotId||snapshot.calculationHash!==context.calculationHash||chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash))throw new Error('Chapter chart mismatch');
 const c=chronology?.scenarios.length===1?chronology.scenarios[0]:undefined;
 const catalog=new Map(context.evidenceCatalog.map(x=>[x.claimId,x]));
 const indexes=new Map(context.evidenceIndex.map(x=>[x.claimId,x]));
 if(c&&(!catalog.has(c.claim.claimId)||!indexes.has(c.claim.claimId)))throw new Error('Chapter chronology evidence mismatch');
 return {catalog,indexes,c};
}
function selectKin(spec:ChapterSpec,context:ExpertDomainContext):Kin[]{
 return spec.kin==='parents'?context.kin.filter(k=>k.rule.role==='father'||k.rule.role==='mother'):spec.kin==='family'?context.kin.filter(k=>k.rule.role!=='spouse'):context.kin.filter(k=>k.rule.role===spec.kin);
}
function selectRules(spec:ChapterSpec,g:Synthesis,fs:readonly FunctionRecord[]){
 const selectedKeys=new Set(fs.flatMap(f=>f.occurrence.keys));
 const pairResults=spec.edges.flatMap(([from,to,kind,meaning])=>{
   const pairs=g.interactionPairs.filter(p=>family(p.fromOccurrence.tenGod)===from&&family(p.toOccurrence.tenGod)===to&&p.kind===kind&&p.fromOccurrence.keys.some(k=>selectedKeys.has(k))&&p.toOccurrence.keys.some(k=>selectedKeys.has(k)));
   const routes=g.routes.filter(r=>{
     const helperFamily=family(r.helper.role as TenGod);
     if(helperFamily!==from&&!(kind==='generation'&&from==='officer'&&to==='resource'&&helperFamily==='resource')&&!(kind==='generation'&&from==='output'&&to==='wealth'&&r.basis==='food_wealth_seat'&&helperFamily==='wealth'))return false;
     if(!selectedKeys.has(pathKey(r.helper)))return false;
     // Known action text identifies the exact existing route, not a generic occurrence pair.
     const action=r.action;
     if(from==='output'&&to==='wealth'&&kind==='generation')return /재성을 생함|재성으로 이어짐/u.test(action);
     if(from==='wealth'&&to==='officer'&&kind==='generation')return /재성이 정관을 생함/u.test(action);
     if(from==='officer'&&to==='resource'&&kind==='generation')return /정관이 인성|칠살이 인성/u.test(action);
     if(from==='output'&&to==='officer'&&kind==='control')return /식신이 칠살|상관이 정관/u.test(action);
     if(from==='resource'&&to==='output'&&kind==='control')return /인성이 상관|편인이 식신/u.test(action);
     return false;
   });
   const localIds=(role:ChapterFamily)=>new Set(fs.filter(f=>family(f.occurrence.tenGod)===role).flatMap(f=>f.localPaths.filter(p=>p.method==='bingyak').map(p=>p.id)));
   const fromIds=localIds(from),toIds=localIds(to);
   const pressures=kind==='control'?g.diseases.filter(d=>!d.blockerElement&&d.sourcePathIds.some(id=>fromIds.has(id))&&d.targetPathIds.some(id=>toIds.has(id))):[];
   const pressureMedicines=g.medicines.filter(m=>m.diseaseIds.some(id=>pressures.some(d=>d.id===id)));
   return [{from,to,kind,meaning,pairs,routes,pressures,pressureMedicines,state:pairs.length||routes.some(r=>r.state==='confirmed')||pressures.some(p=>p.state==='confirmed')?'local_connection':routes.length||pressures.length?'conditional':'unconfirmed'}];
 });
 return pairResults;
}
function selectedTime(input:ExpertSevenChapterInput,spec:ChapterSpec,fs:readonly FunctionRecord[],roles:readonly TenGod[],c:ReturnType<typeof resolveInput>['c']){
 const keys=sortedUnique(fs.flatMap(occurrenceKeys));
 const {snapshot}=input;
 const dm=snapshot.derivedFacts.dayMaster;
 const frames=c?[...c.frames,...c.parentFrames].filter(f=>f.eligible).map(f=>{
   const incoming=dm.status==='resolved'?f.layers.flatMap(l=>{
      const stem=l.pillar.slice(0,1) as HeavenlyStem;
      return roles.includes(getTenGod(dm.value.value,stem))?[l.occurrenceKey+':stem:'+stem]:[];
   }):[];
   // Do not turn incoming partner stars into palace evidence; palace-only chapters are exact natal paths.
   const exactKeys=sortedUnique([...keys,...(spec.scope==='palace'?[]:incoming)]);
   const records=selectExactDomainRecords(f,exactKeys).filter(r=>r.kind!=='relation'||r.role!=='direct_method_relation'||r.target.split(' / ').every(s=>{
      try{const p:unknown=JSON.parse(s);return Array.isArray(p)&&typeof p[1]==='string'&&exactKeys.includes(p[1]);}catch{return false;}
   }));
   return {id:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,keys:exactKeys,records};
 }).filter(f=>f.records.length):[];
 const frameKeys=new Map(frames.map(f=>[f.id,new Set(f.records.map(r=>r.key))]));
 const matches=(frameId:string,key:string)=>frameKeys.get(frameId)?.has(key)??false;
 const changes=c?.transitions.flatMap(t=>t.changes.filter(x=>x.state!=='maintained'&&(matches(t.beforeId,x.key)||matches(t.afterId,x.key))).map(change=>({at:t.at,boundaries:t.boundaries,change})))??[];
 const episodes=c?.episodes.filter(e=>e.frameIds.length>0&&e.frameIds.every(id=>matches(id,e.key)))??[];
 const overlays=c?.overlays.flatMap(o=>o.comparison.changes.filter(x=>x.state!=='maintained'&&(matches(o.frameId,x.key)||matches(o.parentId,x.key))).map(change=>({kind:o.kind,frameId:o.frameId,parentId:o.parentId,change})))??[];
 const independent=frames.filter(f=>f.layers.length===1);
 return {frames,independent,changes,episodes,overlays,claimIds:sortedUnique([...frames.flatMap(f=>f.records.flatMap(r=>r.claimIds)),...changes.flatMap(x=>x.change.claimIds),...overlays.flatMap(x=>x.change.claimIds),...(frames.length&&c?[c.claim.claimId]:[])])};
}
function timeParagraph(spec:ChapterSpec,t:ReturnType<typeof selectedTime>){
 const changeStates=spec.mode==='formation'?['formed','newly_observed','recovered','strengthened']:spec.mode==='development'?['strengthened','limited','damaged','recovered','ended','source_ended']:spec.mode==='change'?['formed','ended','source_ended','route_changed','limited','recovered']:spec.mode==='expansion'?['strengthened','limited','weakened','damaged','recovered']:undefined;
 const selected=t.changes.filter(x=>!changeStates||changeStates.includes(x.change.state)||['limited','damaged','weakened','ended','source_ended'].includes(x.change.state));
 const describe=(r:FlowRecord)=>ko(r.method)+' '+r.target+' '+ko(r.state)+'('+ko(r.certainty)+')';
 const blocks=t.independent.map(f=>ko(f.layers[0]!.kind)+' '+f.layers[0]!.pillar+' '+f.start+'~'+f.endExclusive+' '+sortedUnique(f.records.map(describe)).slice(0,4).join('·'));
 const transitions=selected.slice(0,8).map(x=>x.at+' '+x.change.target+' '+x.change.beforeStates.map(ko).join('/')+'→'+x.change.afterStates.map(ko).join('/')+' '+ko(x.change.state)+'('+ko(x.change.certainty)+')');
 return [blocks.length?'독립 운: '+blocks.slice(0,6).join('; '):'선택 경로의 독립 운 작용은 미확인입니다.',transitions.length?'관찰 전환: '+transitions.join('; '):'해당 질문의 실제 전환은 관찰 범위에서 확인되지 않았습니다.',t.episodes.length?'동일 기록 지속 구간: '+t.episodes.slice(0,4).map(e=>e.target+' '+e.start+'~'+e.endExclusive+' '+ko(e.certainty)).join('; '):'', '월운 한정 기능이나 시간 출처의 종료를 전체 세운·현실 사건으로 확대하지 않습니다.'].filter(Boolean).join(' ');
}
function runOne(input:ExpertSevenChapterInput,spec:ChapterSpec,resolved:ReturnType<typeof resolveInput>){
 const {snapshot,context}=input,{catalog,indexes,c}=resolved;
 const general=context.domains.find(d=>d.domain==='general')!.synthesis;
 const base=context.domains.find(d=>d.domain===(spec.domain==='interpersonal'?'relationship':spec.domain));
 const ks=selectKin(spec,context);
 const sections=base?.sections.filter(s=>spec.patterns.includes(s.pattern))??[];
 const roleFs=uniqueFunctions(general.functions.filter(f=>matchesRole(f,spec.roles)));
 const kinFs=uniqueFunctions(ks.flatMap(k=>spec.scope==='star'?k.functions:spec.scope==='palace'?k.palaceFunctions:[...k.functions,...k.palaceFunctions]));
 const fs=spec.support==='unsupported'?[]:spec.kin?kinFs:roleFs;
 const functions=fs.map(specificState);
 const rules=spec.kin||spec.support==='unsupported'?[]:selectRules(spec,general,fs);
 const roleGods=spec.kin?sortedUnique(ks.flatMap(k=>k.rule.stars)) as TenGod[]:spec.roles.flatMap(r=>CHAPTER_FAMILIES[r]);
 const time=spec.support==='unsupported'?selectedTime(input,spec,[],[],undefined):selectedTime(input,spec,fs,roleGods,c);
 const localConfirmed=functions.filter(f=>f.state==='working'||f.state==='mixed');
 const localLimited=functions.filter(f=>f.state==='limited'||f.state==='mixed');
  const sources=sections.map(semanticSources);
 const primary=spec.kin?functions.filter(f=>ks.some(k=>k.stars.some(o=>o.factPath===f.factPath))):functions.filter(f=>family(f.tenGod)===spec.roles[0]);
 const localCore=primary.filter(f=>f.state==='working'||f.state==='mixed');
 const edgeConfirmed=rules.filter(r=>r.state==='local_connection');
 const edgeUnsettled=rules.filter(r=>r.state!=='local_connection');
 const kinCore=spec.kin?ks.map(k=>({role:k.rule.role,starWorking:(spec.scope==='palace'?[]:k.functions).filter(working).map(f=>f.occurrence.factPath),starLimited:(spec.scope==='palace'?[]:k.functions).filter(limited).map(f=>f.occurrence.factPath),palaceWorking:(spec.scope==='star'?[]:k.palaceFunctions).filter(working).map(f=>f.occurrence.factPath),palaceLimited:(spec.scope==='star'?[]:k.palaceFunctions).filter(limited).map(f=>f.occurrence.factPath)})):[];
 const assessmentState=spec.support==='unsupported'?'unsupported':spec.kin?functions.some(f=>f.state==='working'||f.state==='mixed')?'local_structure':'unconfirmed':localCore.length&&edgeConfirmed.length?'linked_function':localCore.length?'primary_only':edgeConfirmed.length?'connection_only':'unconfirmed';
 const assessment={state:assessmentState,primaryFactPaths:primary.map(f=>f.factPath),workingPrimaryPaths:localCore.map(f=>f.factPath),confirmedEdges:edgeConfirmed.map(r=>r.meaning),unsettledEdges:edgeUnsettled.map(r=>r.meaning),kinCore};
 const ruleClaimIds=[...catalog.values()].filter(cl=>cl.scenarioRef===undefined&&(cl.claimType==='GEJU_FUNCTIONAL_USE'&&rules.some(r=>r.routes.length)||cl.claimType==='DAY_MASTER_STRENGTH_CLASSIFICATION'&&rules.some(r=>r.pairs.length))).map(cl=>cl.claimId);
 const kinObservations=ks.map(k=>({role:k.rule.role,stars:k.rule.stars,palaces:k.rule.palaces,scope:k.rule.scope,observedStars:spec.scope==='palace'?[]:k.stars,observedPalace:spec.scope==='star'?[]:k.palaceOccurrences,claimId:k.claim.claimId}));
 const contactEffects=spec.scope!=='star'&&spec.kin==='spouse'?context.romanceExtension.effects:[]; 
 const witness=spec.id==='romance.new'?context.xianchiWitness:undefined;
 const requested=spec.support==='unsupported'?[]:sortedUnique([...functions.flatMap(f=>f.claimIds),...sources.map(s=>s.sourceClaimId),...ruleClaimIds,...kinObservations.map(k=>k.claimId),...(contactEffects.length?[context.romanceExtension.claim.claimId]:[]),...(witness?.branchMatches.length?[witness.claim.claimId]:[]),...time.claimIds]);
 const ids=requested.filter(id=>catalog.has(id)&&indexes.has(id)),missing=requested.filter(id=>!ids.includes(id));
 const actual=localConfirmed.length>0||localLimited.length>0||rules.some(r=>r.state==='local_connection')||time.frames.some(f=>f.records.some(r=>r.certainty==='confirmed'));
 const coverage=spec.support==='unsupported'?'unsupported':missing.length?'withheld':!actual?'withheld':spec.support==='partial'||!sections.length&&!ks.length||ks.some(k=>k.rule.stars.length===0)?'partial':'bounded';
 const paragraphs=[
   spec.purpose,
   ...(spec.support==='unsupported'?[]:[
     ...(spec.kin?kinCore.map(k=>k.role+'의 육친성과 궁위에서 확인된 유효 경로와 제한 경로를 구분합니다.'): [assessmentState==='linked_function'?'중심 역할과 '+edgeConfirmed.map(r=>r.meaning).join('·')+'의 국소 연결을 함께 확인했습니다.':assessmentState==='primary_only'?'중심 역할의 국소 기능은 확인되지만 지정 연결은 미확정입니다.':assessmentState==='connection_only'?'지정 연결은 확인되나 중심 역할의 독립 실효는 미확정입니다.':'이 질문에 필요한 중심 역할과 연결의 실효 근거가 부족합니다.']),
     localConfirmed.length?'확인된 국소 기능: '+localConfirmed.map(f=>f.position+' '+ko(f.state)+'(유효 근 '+(f.roots.map(x=>slots[x]).join('·')||'별도 근 확인 필요')+')').join('; ')+'. 이는 해당 역할의 구조적 실효에 한정합니다.':'관련 십신의 존재와 국소 작용은 별개이며 확인된 유효 기능이 부족합니다.',
     ...rules.map(r=>r.meaning+': '+(r.pairs.length?'기존 실제 '+(r.kind==='generation'?'생조':'극제')+' '+r.pairs.map(p=>slots[p.from]+' '+p.fromOccurrence.tenGod+'→'+slots[p.to]+' '+p.toOccurrence.tenGod).join('·'):'확정 천간 연결 미확인')+(r.routes.length?' / '+r.routes.map(x=>x.action+'('+ko(x.state)+(x.balancePending?', 감당 미결':'')+(x.opposing.length?', 반대 경로 있음':'')+')').join('·'):'')+'. 전체 성립은 기존 판정대로 유지합니다.'),
     ...rules.flatMap(r=>r.pressures.map(p=>r.meaning+'의 기존 병약 제어: '+p.cause+' ('+ko(p.state)+'). 자원의 손실·사람의 갈등·분야 전체 불리로 확정하지 않습니다.')),
     ...rules.flatMap(r=>r.pressureMedicines.map(m=>'같은 제어의 보완 후보: '+m.explanation+' ('+ko(m.state)+'). 구응과 원래 제한을 각각 보존합니다.')),
     ...kinObservations.map(k=>k.role+'의 문헌 배정 '+(k.stars.join('·')||'미확정')+' / 궁위 '+k.palaces.map(p=>slots[p]).join('·')+' — '+(k.observedStars.map(o=>slots[o.slot]+' '+o.tenGod).join('·')||'해당 성 관찰 유보')+' / 궁위 내 관찰 '+(k.observedPalace.map(o=>slots[o.slot]+' '+o.tenGod).join('·')||'직접 선택되지 않음')+'. 성과 궁위는 동일하지 않습니다.'),
     ...(contactEffects.length?contactEffects.map(e=>'일지 연결 근 작용 '+slots[e.root]+'·'+slots[e.opponent]+' '+ko(e.verdict.status)+'. 실제 관계 결과와 별개입니다.'):[]),
     ...(witness?.branchMatches.length?['함지의 지지 일치만 관찰합니다. 판본별 납음 추가 조건 및 현대 연애 의미는 미확정입니다.']:[]),
     localLimited.length?'제약: '+localLimited.map(f=>f.position+' '+ko(f.state)+' '+f.localPaths.filter(p=>p.state==='damaged'||p.state==='conditional').map(p=>ko(p.method)+' '+ko(p.state)).join('·')).join('; ')+'. 확인된 지원으로 제약을 상쇄하지 않습니다.':'현재 선택된 기록에서 명시적 국소 제한이 확인되지 않았습니다. 제한 부재를 보장하지 않습니다.',
     ...functions.flatMap(f=>f.methods.filter(m=>m.certainty==='confirmed'||m.direction!=='favorable').map(m=>f.position+' '+ko(m.method)+' '+m.action+' ('+ko(m.direction)+'·'+ko(m.certainty)+') '+[...m.conditions,...m.risks].join('·'))),
     ...functions.flatMap(f=>f.relations.filter(r=>r.relation==='actual_opposition'||r.relation==='complementary').map(r=>f.position+' '+ko(r.left)+'/'+ko(r.right)+' '+ko(r.relation)+' — '+r.rationale)),
     timeParagraph(spec,time),
   ]),
   ...(coverage==='withheld'?['필수 실제 작용 또는 추적 근거가 부족하여 해당 결론을 유보합니다.']:[]),
   spec.limit
 ];
 const safeParagraphs=missing.length?[spec.purpose,'상위 Claim 또는 Evidence 누락으로 관련 판독을 유보합니다.',spec.limit]:paragraphs;
 const payload={chapterId:spec.id,domain:spec.domain,coverage,support:spec.support,purpose:spec.purpose,assessment,functions,rules,meaningSources:sources,kinObservations,contactEffects,time,paragraphs:safeParagraphs,missingUpstreamIds:missing,requiresCompatibility:['romance.reunion','romance.develop','business.partner','marriage.conjugal'].includes(spec.id),researchOnly:true as const,productReleaseAuthorized:false as const,eventPredictionAuthorized:false as const};
 const sourceRefs=sortedUnique(ids.flatMap(id=>catalog.get(id)!.sourceRefs));
 const factRefs=sortedUnique([...functions.map(f=>f.factPath),...ids.flatMap(id=>catalog.get(id)!.factRefs)]);
 const claimId=contentId('expert_seven_chapter',{snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,payload,ids,sourceRefs,factRefs});
 const ruleId='expert-seven-chapter.'+spec.id+'.v1';
 const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier:'T8',category:spec.domain,subcategory:'selectable_research_chapter'},claimType:'EXPERT_SEVEN_CHAPTER_RESEARCH',subject:spec.id,predicate:'bounded_chapter_structure',value:payload,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:ids,state:'active'};
 const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs:ids,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
 return {...payload,title:spec.title,claim,index};
}
export function runExpertSevenChapter(input:ExpertSevenChapterInput,id:ExpertSevenChapterId){
 const spec:ChapterSpec|undefined=EXPERT_SEVEN_CHAPTERS.find(s=>s.id===id);
 if(!spec)throw new Error('Unknown expert seven chapter: '+id);
 return runOne(input,spec,resolveInput(input));
}
export function runExpertSevenChapters(input:ExpertSevenChapterInput,ids:readonly ExpertSevenChapterId[]){
 const resolved=resolveInput(input),selected=[...new Set(ids)];
 const specs=selected.map(id=>{const spec:ChapterSpec|undefined=EXPERT_SEVEN_CHAPTERS.find(s=>s.id===id);if(!spec)throw new Error('Unknown expert seven chapter: '+id);return spec;});
 return specs.map(s=>runOne(input,s,resolved));
}
export type ExpertSevenChapterResult=ReturnType<typeof runExpertSevenChapter>;
const escapeHtml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function renderExpertSevenChaptersHtml(results:readonly ExpertSevenChapterResult[]){
 return '<!doctype html><html lang="ko"><meta charset="utf-8"><title>명하 선택형 심화 챕터 연구 판독</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:960px;margin:32px auto;padding:0 20px;color:#222}article{border-top:1px solid #bbb;padding:20px 0}small{overflow-wrap:anywhere}h2{margin-bottom:0}</style><h1>선택형 심화 챕터 · 연구용</h1><p>상품 발급 HOLD · 현실 사건 예측 아님</p>'+results.map(r=>'<article data-chapter="'+escapeHtml(r.chapterId)+'"><h2>'+escapeHtml(r.title)+'</h2><p>지원 범위: '+escapeHtml(r.support)+' / 판독: '+escapeHtml(r.coverage)+'</p>'+r.paragraphs.map(p=>'<p>'+escapeHtml(p)+'</p>').join('')+'<details><summary>Claim 및 Evidence</summary><small>'+escapeHtml([r.claim.claimId,...r.claim.upstreamClaimRefs,...r.claim.sourceRefs,...r.claim.factRefs].join('\n')).replaceAll('\n','<br>')+'</small></details></article>').join('')+'</html>';
}
