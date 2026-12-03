
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import type {TenGod,HeavenlyStem} from '../contracts/calculation.js';
import type {PreparedExpertReading,ExpertCompatibilityResult} from './expert-reading-registry.js';
import type {ExpertSevenChapterResult} from './expert-seven-chapters.js';
import type {AcademicChapter} from './expert-academic-final.js';
import {CHAPTER_FAMILIES} from '../research/expert-seven-chapter-rules.js';
import {CHAPTER_MEANING_PROFILES,CHAPTER_MEANING_SOURCES,REUNION_REVIEW,type Axis} from '../research/expert-chapter-meaning-sources.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import {selectExactDomainRecords} from './expert-domain-context.js';
import type {FlowRecord,FlowFrame,FlowChange} from './expert-temporal-flow-series.js';
import {getTenGod} from 'manseryeok';
import {reviewCareerRoutes} from './expert-domain-closure.js';

type Native=ExpertSevenChapterResult|AcademicChapter;
type Fn=PreparedExpertReading['context']['domains'][number]['synthesis']['functions'][number];
const METHOD={id:'M-EXPERT-CHAPTER-MEANING-REVIEW',version:'1.0.0-research'} as const;
const labels:Readonly<Record<string,string>>={year:'연주',month:'월주',day:'일주',hour:'시주',geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',actual:'실제 근',formed:'형성',strengthened:'강화',weakened:'약화',limited:'제한',damaged:'손상',ended:'종료',source_ended:'시간 출처 종료',recovered:'회복',route_changed:'경로 변경',newly_observed:'신규 관찰',condition_changed:'조건 변경',maintained:'유지',confirmed:'확인',conditional:'조건부',withheld:'유보'};
const ko=(s:string)=>labels[s]??'별도 근거 참조';
const pos=(f:Fn)=>ko(f.occurrence.slot)+' '+(f.occurrence.channel==='stem'?'천간':'지장간')+' '+(f.occurrence.stem??'')+' '+f.occurrence.tenGod;
const active=(f:Fn)=>f.strength.some(p=>p.state==='effective')||f.functional.some(p=>p.state==='working')||f.localPaths.some(p=>p.state==='effective');
const restricted=(f:Fn)=>f.strength.some(p=>p.state==='restricted')||f.functional.some(p=>p.state==='limited')||f.localPaths.some(p=>p.state==='damaged')||f.stemSettlements.some(p=>p.state==='impaired'||p.state==='constrained');
const keys=(f:Fn)=>sortedUnique([...f.occurrence.keys,...f.supportingRootKeys,...f.localPaths.map(p=>p.id),...f.methodPaths.map(p=>p.pathId)]);
const validRecord=(r:FlowRecord)=>r.certainty==='confirmed'&&r.claimIds.length>0&&r.recordRefs.length>0&&r.evidence.length>0;
const validChange=(c:FlowChange)=>c.certainty==='confirmed'&&c.claimIds.length>0&&c.evidence.length>0&&(c.beforeRefs.length>0||c.afterRefs.length>0);
const same=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
const stateFilter=(mode:Axis['temporal'],state:string)=>mode==='formation'?['formed','recovered','newly_observed','limited','damaged','source_ended'].includes(state):mode==='continuity'?['strengthened','weakened','limited','damaged','ended','source_ended','recovered','route_changed'].includes(state):mode==='constraint'?['limited','damaged','weakened','ended','source_ended','recovered'].includes(state):mode==='recovery'?['recovered','limited','damaged','source_ended'].includes(state):state!=='maintained';
function axisReview(p:PreparedExpertReading,a:Axis,period?:{start:string;endExclusive:string}){
 const {context,person:{snapshot,chronology}}=p;
 const g=context.domains.find(d=>d.domain==='general')!.synthesis;
 const spouse=context.kin.find(k=>k.rule.role==='spouse')!;
 const gods:readonly TenGod[]=a.scope==='spouse_star'?spouse.rule.stars:a.families.flatMap(f=>CHAPTER_FAMILIES[f]);
 const fs=[...new Map((a.scope==='palace'?spouse.palaceFunctions:a.scope==='spouse_star'?spouse.functions:g.functions).filter(f=>f.occurrence.channel!=='branch'&&gods.includes(f.occurrence.tenGod)).map(f=>[f.occurrence.factPath,f])).values()].sort((x,y)=>x.occurrence.factPath.localeCompare(y.occurrence.factPath));
 const paths=fs.map(f=>({factPath:f.occurrence.factPath,label:pos(f),tenGod:f.occurrence.tenGod,active:active(f),restricted:restricted(f),keys:keys(f),claimIds:f.claimIds,
  strength:f.strength,functional:f.functional,methods:f.methodPaths.filter(m=>m.certainty==='confirmed'||m.direction!=='favorable'),relations:f.relations.filter(r=>r.relation==='actual_opposition'||r.relation==='complementary'),localPaths:f.localPaths}));
 const c=chronology?.scenarios.length===1?chronology.scenarios[0]:undefined;
 const natalKeys=sortedUnique(fs.flatMap(keys));
 const dm=snapshot.derivedFacts.dayMaster;
 const eligible=(f:FlowFrame)=>f.eligible&&(!period||f.start<period.endExclusive&&f.endExclusive>period.start)&&(a.temporal!=='long'||f.layers.length===1&&f.layers[0]?.kind!=='monthly');
 const selected=c?[...c.frames,...c.parentFrames].filter(eligible).map(f=>{
  const incoming=a.scope==='palace'||dm.status!=='resolved'?[]:f.layers.flatMap(l=>{
   const stem=l.pillar.slice(0,1) as HeavenlyStem;return gods.includes(getTenGod(dm.value.value,stem))?[l.occurrenceKey+':stem:'+stem]:[];
  });
  const exact=sortedUnique([...natalKeys,...incoming]);
  const records=selectExactDomainRecords(f,exact).filter(r=>r.role!=='direct_method_relation'||r.target.split(' / ').every(s=>{try{const v:unknown=JSON.parse(s);return Array.isArray(v)&&typeof v[1]==='string'&&exact.includes(v[1]);}catch{return false;}}));
  return {frame:f,records};
 }).filter(x=>x.records.length):[];
 const frameMap=new Map(selected.map(x=>{
  const byKey=new Map<string,Set<string>>();
  for(const record of x.records)if(validRecord(record)){
   let refs=byKey.get(record.key);if(!refs){refs=new Set<string>();byKey.set(record.key,refs);}
   for(const ref of record.recordRefs)refs.add(ref);
  }
  return [x.frame.id,byKey] as const;
 }));
 const hit=(id:string,key:string,refs?:readonly string[])=>{
  const found=frameMap.get(id)?.get(key);
  return !!found&&(!refs||refs.some(ref=>found.has(ref)));
 };
 const changes=c&&a.temporal!=='long'?c.transitions.filter(t=>!period||t.at>=period.start&&t.at<period.endExclusive).flatMap(t=>t.changes.filter(x=>validChange(x)&&stateFilter(a.temporal,x.state)&&(hit(t.beforeId,x.key,x.beforeRefs)||hit(t.afterId,x.key,x.afterRefs))).map(change=>({at:t.at,beforeId:t.beforeId,afterId:t.afterId,change}))):[];
 // An episode requires exact record membership in every original observation frame.
 const episodes=c?.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1&&e.frameIds.every(id=>hit(id,e.key))&&(!period||e.start<period.endExclusive&&e.endExclusive>period.start))??[];
 const observed=(start:string,endExclusive:string)=>({start:period&&period.start>start?period.start:start,endExclusive:period&&period.endExclusive<endExclusive?period.endExclusive:endExclusive});
 const records=selected.flatMap(({frame,records})=>records.filter(validRecord).map(record=>({frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,observed:observed(frame.start,frame.endExclusive),layers:frame.layers,record})));
 const overlays=c&&a.temporal!=='long'?c.overlays.flatMap(o=>o.comparison.changes.filter(x=>validChange(x)&&stateFilter(a.temporal,x.state)&&(hit(o.frameId,x.key,x.afterRefs)||hit(o.parentId,x.key,x.beforeRefs))).map(change=>({kind:o.kind,frameId:o.frameId,parentId:o.parentId,change}))):[];
 const pendingRecords=selected.flatMap(({frame,records})=>records.filter(r=>r.certainty!=='confirmed'&&r.claimIds.length&&r.recordRefs.length).map(record=>({frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,record})));
 const pending=pendingRecords.length>0;
 const pendingByFrameKey=new Map<string,Map<string,Set<string>>>();
 for(const item of pendingRecords){
  let byKey=pendingByFrameKey.get(item.frameId);if(!byKey){byKey=new Map<string,Set<string>>();pendingByFrameKey.set(item.frameId,byKey);}
  let refs=byKey.get(item.record.key);if(!refs){refs=new Set<string>();byKey.set(item.record.key,refs);}
  for(const ref of item.record.recordRefs)refs.add(ref);
 }
 const pendingHit=(id:string,key:string,refs:readonly string[])=>{
  const found=pendingByFrameKey.get(id)?.get(key);
  return !!found&&refs.some(ref=>found.has(ref));
 };
 const pendingChanges=c&&a.temporal!=='long'?c.transitions.filter(t=>!period||t.at>=period.start&&t.at<period.endExclusive).flatMap(t=>t.changes.filter(x=>x.certainty!=='confirmed'&&stateFilter(a.temporal,x.state)&&(pendingHit(t.beforeId,x.key,x.beforeRefs)||pendingHit(t.afterId,x.key,x.afterRefs))).map(change=>({at:t.at,beforeId:t.beforeId,afterId:t.afterId,change}))):[];
 const state=paths.some(x=>x.active)&&paths.some(x=>x.restricted)?'mixed':paths.some(x=>x.active)?'working':paths.some(x=>x.restricted)?'limited':'unconfirmed';
 const claimIds=sortedUnique([...paths.flatMap(x=>x.claimIds),...records.flatMap(x=>x.record.claimIds),...changes.flatMap(x=>x.change.claimIds),...episodes.flatMap(x=>x.claimIds),...overlays.flatMap(x=>x.change.claimIds),...pendingRecords.flatMap(x=>x.record.claimIds),...pendingChanges.flatMap(x=>x.change.claimIds),...(selected.length&&c?[c.claim.claimId]:[])]);
 return {axis:a,state,paths,records,changes,episodes,overlays,pending,pendingRecords,pendingChanges,claimIds,observedPeriod:period,temporalAvailable:!!c};
}
type Review=ReturnType<typeof axisReview>;
const stateKo=(s:string)=>s==='working'?'국소 작용 확인':s==='mixed'?'지원과 제약 공존':s==='limited'?'국소 제약 확인':'실효 미확정';
const targetLabel=(r:Review,c:FlowChange)=>r.paths.find(p=>p.keys.includes(c.target))?.label??'해당 운의 관련 경로';
function describeAxis(r:Review){
 const active=r.paths.filter(p=>p.active),limited=r.paths.filter(p=>p.restricted);
 const intro=r.axis.title+': '+stateKo(r.state)+'. '+(active.length?'실제 기능 '+active.map(p=>p.label).join('·')+' 확인. ':'확인된 유효 경로 없음. ')+(limited.length?'제약 '+limited.map(p=>p.label).join('·')+'. ':'제약 부재를 보장하지 않습니다. ');
 const confirmed=r.changes.filter(x=>x.change.state!=='newly_observed');
 const time=r.axis.temporal==='long'?r.records.filter(x=>x.layers.length===1).slice(0,6).map(x=>(x.layers[0]!.kind==='dayun'?'대운':'세운')+' '+x.layers[0]!.pillar+' '+x.observed.start+'~'+x.observed.endExclusive+' '+ko(x.record.state)).join('; '):confirmed.slice(0,6).map(x=>x.at+' '+targetLabel(r,x.change)+' '+ko(x.change.method)+' '+ko(x.change.state)).join('; ');
 const duration=r.episodes.slice(0,3).map(e=>(r.observedPeriod&&r.observedPeriod.start>e.start?r.observedPeriod.start:e.start)+'~'+(r.observedPeriod&&r.observedPeriod.endExclusive<e.endExclusive?r.observedPeriod.endExclusive:e.endExclusive)).join('·');
 const methods=sortedUnique(r.paths.flatMap(p=>p.methods.filter(m=>m.certainty==='confirmed').map(m=>p.label+' '+ko(m.method)+' '+(m.direction==='favorable'?'보완 방향':m.direction==='unfavorable'?'제약 방향':'별도 판단')+' — '+m.action+(m.conditions.length?' (조건: '+m.conditions.join('·')+')':'')+(m.risks.length?' (제약: '+m.risks.join('·')+')':''))));
 const relations=sortedUnique(r.paths.flatMap(p=>p.relations.map(x=>p.label+' '+ko(x.left)+'·'+ko(x.right)+' '+(x.relation==='actual_opposition'?'상반':'보완'))));
 return [intro,...(methods.length?['해당 주제의 방법별 작용: '+methods.slice(0,6).join('; ')+'. 전체 길흉으로 합산하지 않습니다.']:[]),...(relations.length?['방법론 관계: '+relations.join('; ')+'. 각 작용을 상쇄하지 않습니다.']:[]),r.temporalAvailable?(time?'확인된 기간 근거: '+time+'.':'선택한 주제의 확정 시간 변화는 관찰되지 않았습니다.'):'시간 운 입력이 없어 변화 해석을 유보합니다.',...(duration?['동일 기록의 확인된 연속 구간: '+duration+'. 관찰 범위 밖으로 확대하지 않습니다.']:[]),...(r.changes.some(x=>x.change.state==='newly_observed')?['신규 관찰은 이전 부재나 실제 형성의 증거가 아닙니다.']:[]),...(r.overlays.length?['같은 대상의 독립 운과 중첩 운 비교: '+r.overlays.slice(0,4).map(x=>ko(x.change.method)+' '+ko(x.change.state)).join('·')+'. 시간 한정이며 전체 운으로 연장하지 않습니다.']:[]),...(r.pending?['조건부·유보 기록도 원본에 남겨 두며 확정 변화로 취급하지 않습니다.']:[])];
}
function connectedEdges(native:Native){
 if(!('rules'in native))return [];
 return native.rules.map(r=>({from:r.from,to:r.to,kind:r.kind,meaning:r.meaning,
  // A directional stem pair by itself is not a full formed structure.
  confirmedRoutes:r.routes.filter(x=>x.state==='confirmed'),conditionalRoutes:r.routes.filter(x=>x.state!=='confirmed'),
  observedPairs:r.pairs,confirmedPressure:r.pressures.filter(x=>x.state==='confirmed'),otherPressure:r.pressures.filter(x=>x.state!=='confirmed'),medicines:r.pressureMedicines}));
}
type CareerChains=ReturnType<typeof reviewCareerRoutes>;
function synthesis(id:string,axes:readonly Review[],native:Native,chains:CareerChains){
 const s=(i:number)=>stateKo(axes[i]?.state??'unconfirmed');
 const a=(i:number)=>axes[i]?.paths.some(x=>x.active)??false;
 const b=(i:number)=>axes[i]?.paths.some(x=>x.restricted)??false;
 const formed=(i:number)=>axes[i]?.changes.some(x=>x.change.state==='formed')??false;
 const sustained=(i:number)=>!!axes[i]?.episodes.length;
 const ended=(i:number)=>axes[i]?.changes.some(x=>x.change.state==='ended'||x.change.state==='source_ended')??false;
 const edges=connectedEdges(native);
 const direct=(from:string,to:string)=>edges.some(e=>e.from===from&&e.to===to&&e.confirmedRoutes.length>0);
 const pressure=(from:string,to:string)=>edges.some(e=>e.from===from&&e.to===to&&e.confirmedPressure.length>0);
 const relation=(text:string)=>text+' 같은 명식 안의 독립 경로 관찰이며, 전체 성립은 기존 판정을 따릅니다.';
 switch(id){
  case 'wealth.invest':return relation((a(0)?'운용할 자원의 기능은 확인됩니다.':'운용 자원부터 유보합니다.')+(pressure('wealth','resource')?' 재성의 인성에 대한 실제 제어가 있어 준비와 자원 투입을 함께 살펴야 합니다.':' 준비에 대한 재성 제어는 확정되지 않았습니다.')+(pressure('peer','wealth')?' 비겁의 재성 제어가 확인되므로 보존 조건도 별도로 검토합니다.':' 비겁 제어의 실효는 별도 확인합니다.')+' 자원·준비·경쟁 기록의 동기간 관찰은 투자 수익이나 위험 선호를 뜻하지 않습니다.');
  case 'career.aptitude':return relation('역할 준비는 '+s(0)+', 산출 활용은 '+s(1)+'입니다. '+(direct('officer','resource')?'관인 관련 국소 경로의 조건을 준비 활동으로 탐색할 수 있습니다.':'관인 관련 국소 연결은 미확정입니다.')+(direct('output','wealth')?' 산출의 자원 연결은 따로 확인됩니다.':' 산출→자원 전체 연결은 미확정입니다.'));
  case 'career.employment':return relation('외부 요구는 '+s(0)+', 준비는 '+s(1)+'입니다. '+(chains.some(x=>x.kind==='officer_resource'&&x.state==='confirmed')?'기존 관인 또는 살인 전체 성립 조건을 충족한 경로가 있습니다.':direct('officer','resource')?'관인 관련 국소 경로는 확인되지만 전체 성립은 유보합니다.':a(0)&&a(1)?'두 기능은 관찰되지만 요구가 준비로 실제 이어지는 전체 경로는 유보합니다.':'요구 또는 준비의 실효 근거를 우선 확인해야 합니다.'));
  case 'career.change':return relation((ended(0)?'기존 역할 또는 시간 출처의 종료가 관찰됩니다. ':'기존 역할의 실제 종료는 미확정입니다. ')+(formed(1)?'다른 활동의 실제 국소 형성 기록도 있습니다.':'대안 경로의 실제 형성은 확인되지 않았습니다.')+' 역마는 이동 보조 문헌으로만 참고하며 공망·왕쇠·식재 조건의 학파별 세부 적용은 미확정입니다. 두 기록을 직장 이동의 인과 관계로 연결하지 않습니다.');
  case 'career.promotion':return relation('재성 '+s(0)+' / 역할 '+s(1)+' / 준비 '+s(2)+'. '+(direct('wealth','officer')?'재성의 관성 지원 경로가 확인됩니다.':'재생관 성립은 미확정입니다.')+(direct('officer','resource')?' 관인 국소 경로도 개별 관찰됩니다.':' 관인 성립은 미확정입니다.')+' 서로 다른 관성 경로를 하나의 책임 확대 연쇄로 합치지 않습니다.');
  case 'career.honor':return relation('관성의 외부 규범은 '+s(0)+'이고 책임의 자원·자기 기준은 '+s(1)+'입니다. '+(direct('wealth','officer')?'재생관 지원을 확인하되':'외부 지위의 전통적 지원 경로도 미확정이며')+' 삼명통회 정관의 관위·공적 책임 조건 범위에서 해석하고 현대 평판·수상·대중 인정을 예측하지 않습니다.');
  case 'business.aptitude':return relation('주도 '+s(0)+' / 산출 '+s(1)+' / 자원화 '+s(2)+'. '+(direct('output','wealth')?'산출의 자원 전환 경로가 확인됩니다.':'산출과 자원이 함께 있어도 생재의 전체 성립은 유보합니다.')+' 주도·산출·자원화의 동기간 관찰은 사업가 적성이나 사업 유형의 확정이 아닙니다.');
  case 'business.start':return relation('준비는 '+s(0)+', 실행은 '+s(1)+', 자원 연결은 '+s(2)+'. '+(formed(1)||formed(2)?'선택 구간에서 실행 또는 자원 국소 기능의 실제 형성이 확인됩니다.':'새 기능의 형성은 확인되지 않았습니다.')+(direct('output','wealth')?' 기존 생재의 국소 경로도 별도로 확인합니다.':' 실제 생재 성립은 미확정입니다.')+(b(0)||pressure('resource','output')?' 준비·실행의 제약을 함께 보존합니다.':' 준비와 실행의 충돌이 없다고 단정하지 않습니다.'));
  case 'business.partner':return relation('자기 기준 '+s(0)+' / 공동 자원에 응용할 개인 재성 '+s(1)+' / 책임 '+s(2)+'. '+(pressure('peer','wealth')?'실제 비겁→재성 제어가 확인됩니다.':'비겁의 자원 제어 실효는 유보합니다.')+' 개인의 자원·책임 구조만 관찰하며 동업 상대의 기능이나 계약 이행 여부는 이 명식의 판정 대상이 아닙니다.');
  case 'business.expand':return relation((sustained(0)?'관찰 기간 안에 산출 관련 기록의 연속 확인이 있습니다. 지원의 지속과 제약의 지속은 다릅니다.':'산출의 연속 확인은 부족합니다.')+' 자원 '+s(1)+', 추가 책임 '+s(2)+'. '+(direct('output','wealth')?'생재':'생재 미확정')+' 및 '+(direct('wealth','officer')?'재생관':'재생관 미확정')+'을 각각 보존하며 전체 연쇄는 확정하지 않습니다.');
  case 'romance.new':return relation('전통 배우자성 '+s(0)+' / 일지 궁위 '+s(1)+'. '+(formed(0)||formed(1)?'관련 국소 기능 형성이 관찰됩니다.':'관련 국소 기능 형성은 미확정입니다.')+' 두 구조의 동기간 형성은 새로운 사람의 출현이나 만남을 뜻하지 않습니다.');
  case 'romance.develop':return relation('일지 궁위 '+s(0)+' / 관계성 '+s(1)+'. '+(sustained(0)?'같은 일지 관련 기록이 연속 관찰됩니다. 관계 유지가 아닌 국소 기능 또는 제한의 지속입니다.':'일지의 확정 지속은 부족합니다.')+' 두 구조의 동기간 기록은 상대의 실제 감정이나 관계 발전을 확정하지 않습니다.');
  case 'interpersonal.benefactor':return relation('일간을 지원하는 인성 '+s(0)+' / 관성 조건 '+s(1)+'. '+(a(0)?'지원 기능이 확인된 위치는 실제 판정 근거가 있습니다.':'지원 기능 자체가 미확정입니다.')+' 천을귀인은 삼명통회 권3에서 양귀·음귀 및 절기·주야 계산설이 병존하므로 공통 등록하지 않습니다. 인성 기능을 특정 사람의 출현으로 배정하지 않습니다.');
  case 'interpersonal.support':return relation('지원 '+s(0)+' / 자기 기준 '+s(1)+'. '+(a(0)&&b(1)?'지원 기능과 자기 기준의 제약을 함께 살핍니다.':'지원과 자기 기준은 각각 확인해야 합니다.')+' 주변 사람의 호의를 계량하지 않습니다.');
  case 'marriage.timing':return relation('배우자성 형성 '+(formed(0)?'확인':'유보')+' / 일지 기능 형성 '+(formed(1)?'확인':'유보')+'. 두 경로의 관찰 기간이 겹쳐도 혼인 성립 시점이 아닙니다.');
  case 'marriage.conjugal':return relation('일지의 지속 '+(sustained(0)?'확인':'유보')+' / 배우자성의 지원·제약 '+s(1)+'. '+(b(0)||b(1)?'국소 제한을 지원으로 상쇄하지 않습니다.':'관계의 제한 부재를 보장하지 않습니다.'));
  case 'academic.learning':return relation('자료 수용 '+s(0)+' / 설명·산출 '+s(1)+'. '+(a(0)&&a(1)?'두 학습 활동의 구조적 조건이 함께 관찰됩니다.':a(0)?'수용 활동의 실제 기능을 우선 관찰합니다.':a(1)?'표현 활동의 실제 기능을 우선 관찰합니다.':'두 학습 기능의 실효를 유보합니다.')+(b(0)||b(1)?' 제한된 기능도 같이 고려합니다.':''));
  case 'academic.exam':return relation('평가 요구 '+s(0)+' / 준비 '+s(1)+' / 표현 '+s(2)+'. '+('researchEvidence'in native&&native.researchEvidence.chains?.some(x=>x.status==='complete')?'기존 학업 판정의 관인·살인 전체 성립이 확인된 경로가 있습니다.':'기존 학업 판정에서 전체 관인·살인 성립을 확정할 근거는 부족합니다.')+' 준비와 답안 구성의 실제 기능은 시험 결과와 구별합니다.');
  case 'academic.admission':return relation('장기 수용 '+s(0)+' / 표현 '+s(1)+' / 평가 요구 '+s(2)+'. '+(axes.some(x=>x.records.length)?'독립 대운·세운의 학습·평가 기록을 각각 구별합니다.':'장기 운의 실제 학업 관련 기록은 유보합니다.')+' 학당·관성의 역사적 학업 문맥만 응용하며 실제 입학 여부나 특정 교육 단계로 확대하지 않습니다.');
  case 'academic.major':return relation('탐구 '+s(0)+' / 제작·표현 '+s(1)+' / 규범 '+s(2)+'. '+(a(0)||a(1)||a(2)?'실제 유효 경로가 확인된 활동을 현실 과제로 탐색할 수 있습니다.':'명식에서 탐색 활동의 실효 근거가 부족합니다.')+' 특정 학과의 적성을 확정하지 않습니다.');
  default:return '';
 }
}

type Finding={id:string;state:'local_confirmed'|'conditional'|'withheld';meaning:string;claimIds:readonly string[];recordRefs:readonly string[]};
function topicFindings(id:string,axes:readonly Review[],native:Native,chains:CareerChains):Finding[]{
 const f=(key:string,meaning:string,confirmed:boolean,conditional:boolean,ids:readonly string[],recordRefs:readonly string[]=[]):Finding=>({id:key,meaning,state:confirmed?'local_confirmed':conditional?'conditional':'withheld',claimIds:sortedUnique(ids),recordRefs:sortedUnique(recordRefs)});
 const axis=(i:number,key:string,meaning:string,kind:'active'|'limit'='active')=>{
  const r=axes[i]!,matched=r.paths.filter(x=>kind==='active'?x.active:x.restricted);
  return f(key,meaning,matched.length>0,r.paths.length>0,matched.length?matched.flatMap(x=>x.claimIds):r.claimIds,matched.flatMap(x=>x.localPaths.map(p=>p.id)));
 };
 const temporal=(i:number,key:string,meaning:string,states:readonly string[])=>{
  const r=axes[i]!,matched=r.changes.filter(x=>states.includes(x.change.state));
  const uncertain=r.pendingChanges.filter(x=>x.change.certainty==='conditional'&&states.includes(x.change.state));
  return f(key,meaning,matched.length>0,uncertain.length>0,[...matched.flatMap(x=>x.change.claimIds),...uncertain.flatMap(x=>x.change.claimIds)],matched.flatMap(x=>[...x.change.beforeRefs,...x.change.afterRefs]));
 };
 const observedTime=(i:number,key:string,meaning:string)=>{
  const r=axes[i]!;
  // Existing confirmed record is a baseline observation, not a formed relationship.
  const selected=r.records.filter(x=>x.record.kind!=='relation');
  const pending=r.pendingRecords.filter(x=>x.record.certainty==='conditional'&&x.record.kind!=='relation');
  return f(key,meaning,selected.length>0,pending.length>0,[...selected.flatMap(x=>x.record.claimIds),...pending.flatMap(x=>x.record.claimIds)],selected.flatMap(x=>x.record.recordRefs));
 };
 const duration=(i:number,key:string,meaning:string)=>{
  const r=axes[i]!;
  return f(key,meaning,r.episodes.length>0,false,r.episodes.flatMap(x=>x.claimIds),r.episodes.map(x=>x.id));
 };
 const edge=(from:string,to:string,key:string,meaning:string,kind:'generation'|'control'='generation')=>{
  const r=connectedEdges(native).find(x=>x.from===from&&x.to===to&&x.kind===kind);
  const proof=r?[...r.confirmedRoutes,...r.confirmedPressure]:[];
  return f(key,meaning,proof.length>0,!!r&&(r.observedPairs.length>0||r.conditionalRoutes.length>0||r.otherPressure.length>0),r?[native.claim.claimId]:[],r?r.confirmedPressure.map(x=>x.id):[]);
 };
 const chain=(key:string,meaning:string)=>f(key,meaning,chains.some(x=>x.state==='confirmed'),chains.some(x=>x.state==='conditional'),chains.length?[native.claim.claimId]:[]);
 const sameWindow=(indices:readonly number[],key:string,meaning:string)=>{
  const groups=indices.map(i=>axes[i]!.records.filter(r=>r.record.kind!=='relation'));
  const frames=sortedUnique(groups[0]!.map(r=>r.frameId));
  const rows=frames.flatMap(id=>{
   const candidates=groups.map(g=>g.filter(r=>r.frameId===id));
   // Distinct original record keys, not one record selected through multiple axes.
   const choose=(i:number,used:Set<string>):boolean=>{
    if(i===candidates.length)return true;
    for(const r of candidates[i]!){
     if(used.has(r.record.key))continue;
     used.add(r.record.key);
     if(choose(i+1,used))return true;
     used.delete(r.record.key);
    }
    return false;
   };
   return choose(0,new Set())?candidates.flat():[];
  });
  return f(key,meaning,rows.length>0,false,rows.flatMap(r=>r.record.claimIds),rows.flatMap(r=>r.record.recordRefs));
 };
 const sameTransition=(key:string,meaning:string)=>{
  const ended=axes[0]!.changes.filter(x=>['ended','route_changed'].includes(x.change.state));
  const formed=axes[1]!.changes.filter(x=>x.change.state==='formed');
  const pairs=ended.flatMap(x=>formed.filter(y=>x.at===y.at&&x.beforeId===y.beforeId&&x.afterId===y.afterId&&x.change.key!==y.change.key).map(y=>[x,y] as const));
  return f(key,meaning,pairs.length>0,false,pairs.flatMap(x=>x.flatMap(y=>y.change.claimIds)),pairs.flatMap(x=>x.flatMap(y=>[...y.change.beforeRefs,...y.change.afterRefs])));
 };
 switch(id){
  case 'wealth.invest':return [axis(0,'capital_function','투입·보존 대상인 재성의 국소 기능'),edge('wealth','resource','capital_preparation_pressure','재성의 준비 기능 제어','control'),edge('peer','wealth','capital_competition','비겁의 자원 보존 제약','control'),duration(0,'capital_continuity','자원 관련 동일 기록의 지속'),sameWindow([0,1,2],'capital_preparation_competition_same_window','재성 투입·인성 준비·비겁 자원 제약의 독립 기록이 같은 관찰 구간에 공존; 투자 수익·위험 선호 아님')];
  case 'career.aptitude':return [axis(0,'readiness','준비 중심 활동의 실제 기능'),axis(1,'production','산출 중심 활동의 실제 기능'),edge('officer','resource','role_readiness','역할에서 준비로 이어지는 국소 연결'),edge('output','wealth','production_use','산출 활용의 국소 연결'),sameWindow([0,1],'role_and_production_same_window','역할 준비와 산출 활동의 독립 기록이 같은 관찰 구간에 공존; 직업 적성 확정 아님')];
  case 'career.employment':return [axis(0,'external_requirements','역할 요구의 실제 작용'),axis(1,'role_preparation','역할 준비의 실제 작용'),chain('requirement_readiness_structure','관인 또는 살인 전체 성립의 원본 조건'),temporal(0,'role_formation','관성 국소 기능의 실제 형성',['formed']),duration(1,'preparation_continuity','준비 관련 동일 기록 지속')];
  case 'career.change':return [temporal(0,'existing_role_end','기존 역할 경로의 실제 종료·변경',['ended','route_changed']),temporal(0,'role_source_end','시간 출처만의 종료',['source_ended']),temporal(1,'alternative_formation','대안 활동 국소 형성',['formed']),sameTransition('role_transition_same_window','기존 역할의 종료와 대안 활동의 형성이 같은 시간 전환에서 함께 관찰; 실제 이직 사건이나 인과관계 아님'),edge('output','officer','role_constraint','식상의 기존 역할 제어','control')];
  case 'career.promotion':return [edge('wealth','officer','resource_responsibility','자원에서 책임으로 이어지는 국소 연결'),chain('responsibility_capacity','역할 준비의 전체 성립 조건'),temporal(1,'existing_role_strengthening','기존 역할의 실제 강화',['strengthened','recovered']),axis(2,'capacity_limit','감당 관련 준비의 국소 제약','limit'),sameWindow([0,1,2],'resource_role_capacity_same_window','재성·관성·인성의 독립 기록이 같은 기간에 공존; 재생관→관인상생 동일 경로로 간주하지 않음')];
  case 'career.honor':return [axis(0,'public_role','전통 관성의 역할·규범 기능'),edge('wealth','officer','public_role_basis','외부 역할의 재성 지원'),edge('officer','peer','role_boundary','자기 기준에 대한 역할 제약','control'),sameWindow([0,1],'public_role_basis_same_window','전통 관위와 자원·자기 기준의 독립 기록이 같은 기간에 공존; 현대 평판·수상 아님')];
  case 'business.aptitude':return [axis(0,'autonomy','자기 기준의 실제 기능'),axis(1,'production','독립 활동의 산출'),edge('output','wealth','resource_conversion','산출에서 재성으로 이어지는 국소 연결'),sameWindow([0,1,2],'autonomy_production_resource_same_window','주도·산출·자원화의 독립 기록이 같은 기간에 공존; 사업가 적성 확정 아님')];
  case 'business.start':return [edge('resource','output','preparation_execution_pressure','준비와 실행 사이 실제 제어','control'),edge('output','wealth','initial_resource_path','초기 산출에 응용할 생재 경로'),temporal(1,'initial_output','산출의 국소 형성',['formed']),temporal(2,'initial_resource','재성의 국소 형성',['formed'])];
  case 'business.partner':return [edge('peer','wealth','shared_resource_boundary','개인 재성에 대한 비겁 제어','control'),edge('officer','peer','shared_responsibility_boundary','자기 기준의 관성 제약','control'),axis(1,'resource_function','개인 자원 기능'),axis(2,'responsibility_function','개인 책임 기능'),sameWindow([0,1,2],'individual_partnership_readiness_same_window','자기 기준·개인 자원·책임의 독립 기록이 같은 기간에 공존; 상대 명식·계약·기여는 미포함')];
  case 'business.expand':return [duration(0,'production_continuity','산출 관련 동일 기록의 지속'),temporal(1,'resource_strengthening','기존 재성 경로의 실제 강화',['strengthened','recovered']),edge('wealth','officer','additional_responsibility','자원에서 책임으로 이어지는 국소 경로'),axis(2,'capacity_constraint','관성의 국소 제약','limit'),sameWindow([0,1,2],'production_resource_obligation_same_window','산출·자원·책임의 독립 기록이 같은 기간에 공존; 동일 경로의 확장 또는 규모 증가로 간주하지 않음')];
  case 'romance.new':return [observedTime(0,'star_baseline','기존 배우자성의 시간별 국소 기록 관찰; 새 형성 아님'),observedTime(1,'palace_baseline','기존 일지 관련 시간별 국소 기록 관찰; 새 형성 아님'),temporal(0,'star_formation','배우자성 국소 기능의 실제 형성',['formed']),temporal(1,'palace_formation','일지 궁위 국소 기능의 실제 형성',['formed']),axis(1,'palace_limit','일지 경로의 국소 제한','limit'),sameWindow([0,1],'spouse_star_palace_formation_same_window','배우자성과 일지의 서로 다른 국소 기록이 같은 기간에 공존; 형성 자체나 만남·인물 출현을 뜻하지 않음')];
  case 'romance.develop':return [observedTime(0,'existing_palace_baseline','기존 일지 기능·제약의 시간별 관찰'),duration(0,'palace_continuity','일지 관련 동일 기록 지속'),temporal(0,'palace_change','일지 기존 경로의 실제 제약 또는 회복',['limited','damaged','recovered']),temporal(1,'star_change','관계성의 독립 실제 변화',['strengthened','weakened','recovered']),sameWindow([0,1],'relationship_star_palace_same_window','일지 궁위와 관계성의 독립 기록이 같은 기간에 공존; 실제 관계 발전 아님')];
  case 'interpersonal.benefactor':return [axis(0,'resource_support','인성의 국소 지원 기능'),edge('officer','resource','support_conditions','관성에서 인성으로 이어지는 국소 경로'),axis(0,'resource_limit','인성 지원 경로의 국소 제약','limit'),sameWindow([0,1],'support_requirement_same_window','지원 기능과 역할 요구의 독립 기록이 같은 기간에 공존; 외부 귀인 출현 아님'),f('tianyi_method_conflict','천을귀인의 양귀·음귀 및 동지·하지·주야 계산설이 병존해 단일 계산법 등록을 유보',false,false,[])];
  case 'interpersonal.support':return [duration(0,'received_support_continuity','인성 지원 관련 기록의 지속'),edge('resource','peer','resource_peer_link','인성에서 자기 기준으로 이어지는 국소 경로'),axis(1,'self_boundary','비겁의 국소 제약','limit'),sameWindow([0,1],'support_boundary_same_window','인성 지원과 비겁의 자기 기준 기록이 같은 기간에 공존; 타인의 호의나 인복 측정 아님')];
  case 'marriage.timing':{
   const a=axes[0]!.changes.filter(x=>x.change.state==='formed'),b=axes[1]!.changes.filter(x=>x.change.state==='formed');
   const coincident=a.flatMap(x=>b.filter(y=>y.afterId===x.afterId&&y.change.key!==x.change.key).map(y=>[x,y] as const));
   return [observedTime(0,'marital_star_period','배우자성의 기존 국소 시간 작용; 혼인 시점 아님'),observedTime(1,'marital_palace_period','일지의 기존 국소 시간 작용; 혼인 시점 아님'),temporal(0,'marital_star_formation','전통 배우자성 국소 기능 형성',['formed']),temporal(1,'marital_palace_formation','일지 국소 기능 형성',['formed']),f('independent_same_window','서로 다른 두 국소 기록의 동기간 형성 관찰; 혼인 성립 아님',coincident.length>0,false,coincident.flatMap(x=>x.flatMap(y=>y.change.claimIds)),coincident.flatMap(x=>x.flatMap(y=>y.change.afterRefs)))];
  }
  case 'marriage.conjugal':return [observedTime(0,'conjugal_palace_baseline','부부관계에 응용할 일지의 기존 국소 시간 작용'),axis(0,'conjugal_palace_limit','일지 궁위의 국소 제약','limit'),axis(1,'conjugal_star_limit','배우자성의 독립 국소 제약','limit'),duration(0,'conjugal_palace_continuity','궁위 관련 기록의 지속'),temporal(1,'conjugal_star_recovery','배우자성 국소 회복',['recovered']),sameWindow([0,1],'conjugal_star_palace_same_window','배우자성과 일지 궁위의 독립 기록이 같은 기간에 공존; 두 명식 간 효력이나 부부 사건 아님')];
  case 'academic.learning':{
   const pressure='researchEvidence'in native?[...(native.researchEvidence.resourcePressure??[]),...(native.researchEvidence.wealthResource??[])]:[];
   const excess='researchEvidence'in native?(native.researchEvidence.fuyi??[]).filter(x=>x.cause==='resource_excess'):[];
   return [axis(0,'learning_reception','자료 수용의 인성 기능'),axis(1,'learning_expression','표현의 식상 기능'),f('learning_resource_pressure','인성 편중·재성 제어의 기존 구조',pressure.some(x=>x.state==='confirmed'),pressure.length>0,pressure.length?[native.claim.claimId]:[],pressure.map(x=>x.id)),f('learning_excess_regulation','인성 과다에 대한 기존 억부 조절 조건',excess.some(x=>x.status==='confirmed'),excess.some(x=>x.status==='conditional'),excess.length?[native.claim.claimId]:[]),duration(0,'learning_continuity','수용 관련 동일 기록의 지속')];
  }
  case 'academic.exam':{
   const c='researchEvidence'in native?native.researchEvidence.chains??[]:[];
   return [axis(0,'exam_criteria','역사적 평가 요구의 관성 기능'),axis(1,'exam_preparation','인성 준비 기능'),axis(2,'exam_expression','답안 표현에 응용할 식상 기능'),f('exam_chain','관인 또는 살인 전체 성립 조건',c.some(x=>x.status==='complete'),c.some(x=>x.status==='partial'),c.length?[native.claim.claimId]:[]),temporal(2,'exam_expression_change','표현 경로의 실제 형성·제약',['formed','limited','damaged'])];
  }
  case 'academic.admission':return [...axes.map((x,i)=>f('long_'+i,'독립 대운·세운의 '+x.axis.title+' 기록',x.records.length>0,x.pendingRecords.some(r=>r.record.certainty==='conditional'),[...x.records.flatMap(r=>r.record.claimIds),...x.pendingRecords.flatMap(r=>r.record.claimIds)],x.records.flatMap(r=>r.record.recordRefs))),sameWindow([0,1,2],'education_path_same_window','학습 수용·표현·평가 요구의 독립 기록이 같은 대운·세운 구간에 공존; 실제 입학 성사 아님')];
  case 'academic.major':return [axis(0,'major_investigation','탐구 활동의 수용 기능'),axis(1,'major_production','제작·표현 활동의 산출 기능'),axis(2,'major_discipline','규범·요구 관련 활동 기능'),sameWindow([0,1,2],'major_activity_same_window','탐구·제작·규범 활동의 독립 기록이 같은 기간에 공존; 특정 학과 배정 아님')];
  default:return [];
 }
}
export function reviewChapterMeaning(p:PreparedExpertReading,native:Native,claims:readonly InterpretationClaim[],indexes:readonly EvidenceIndexEntry[]){
 const profile=CHAPTER_MEANING_PROFILES[native.chapterId];if(!profile)return undefined;
 const period='period'in native?native.period:undefined;
 const axes=profile.axes.map(a=>axisReview(p,a,period));
 const catalog=new Map(claims.map(c=>[c.claimId,c])),index=new Set(indexes.map(x=>x.claimId));
 const n=p.person.assessment.scenarios.length===1&&p.person.assessment.scenarios[0]?.scenarioRef===undefined?p.person.assessment.scenarios[0]:undefined;
 const chains=n&&['career.employment','career.aptitude','career.promotion'].includes(native.chapterId)?reviewCareerRoutes(n.gejuUse.routes,n.patternJudgment).filter(x=>x.kind==='officer_resource'):[];
 const chainRefs=chains.length&&n?[n.gejuUse.claim.claimId,n.patternJudgment.claim.claimId]:[];
 const findings=topicFindings(native.chapterId,axes,native,chains);
 const requested=sortedUnique([native.claim.claimId,...axes.flatMap(a=>a.claimIds),...chainRefs,...findings.flatMap(f=>f.claimIds)]);
 const unresolved=requested.filter(id=>!catalog.has(id)||!index.has(id)||catalog.get(id)!.snapshotId!==p.person.snapshot.snapshotId);
 const refs=requested.filter(id=>!unresolved.includes(id));
 const sourceRefs=sortedUnique([...profile.sourceIndices.map(i=>CHAPTER_MEANING_SOURCES[i]!.sourceId),...refs.flatMap(id=>catalog.get(id)!.sourceRefs)]);
 const factRefs=sortedUnique([...axes.flatMap(a=>a.paths.map(x=>x.factPath)),...refs.flatMap(id=>catalog.get(id)!.factRefs)]);
 const hasActual=axes.some(a=>a.state!=='unconfirmed'||a.records.length>0);
 const held=unresolved.length>0||!hasActual||('missingUpstreamIds'in native?native.missingUpstreamIds.length>0:native.unresolved.length>0);
 const essentialAxes=axes.every(a=>a.state!=='unconfirmed'||a.records.length>0);
 const needsTime=['career.employment','business.start','academic.exam'].includes(native.chapterId);
 const coverage=held?'withheld':profile.reviewSupport==='implemented'&&essentialAxes&&!!n&&(!needsTime||axes.every(a=>a.temporalAvailable))&&(!('coverage'in native)||native.coverage!=='withheld')?'bounded':'partial';
 const chainText=chains.map(c=>(c.action.includes('칠살')?'살인상생':'관인상생')+'의 기존 성립: '+(c.state==='confirmed'?'전체 조건 확인':c.state==='withheld'?'유보':'조건부')+(c.holds.length?' — 미해결: '+c.holds.map(k=>({rooted:'유효 통근',connected:'실제 연결',balanceResolved:'감당 조건',noOpposing:'반대 경로',monthClear:'월령 제한',patternFormed:'격 전체 성립'}[k]??k)).join('·'):'')+'.');
 const value={chapterId:native.chapterId,coverage,scope:'traditional_structure_modern_application_only',purpose:profile.purpose,reviewSupport:profile.reviewSupport,axes,edges:connectedEdges(native),careerChains:chains,findings,sourceReferences:profile.sourceIndices.map(i=>CHAPTER_MEANING_SOURCES[i]!),remaining:profile.remaining,unresolved,held,
  paragraphs:held?[profile.purpose,'선택 구조의 실제 작용 또는 근거 추적이 부족하여 종합 판단을 유보합니다.',profile.remaining]:[profile.purpose,...axes.flatMap(describeAxis),...chainText,synthesis(native.chapterId,axes,native,chains),'주제별 성립 조건: '+findings.map(f=>f.meaning+' — '+(f.state==='local_confirmed'?'기존 근거에서 확인':f.state==='conditional'?'조건부':'유보')).join('; ')+'.',profile.remaining],eventPredictionAuthorized:false as const,productReleaseAuthorized:false as const,researchOnly:true as const};
 const claimId=contentId('expert_chapter_meaning_review',{snapshotId:p.person.snapshot.snapshotId,value,refs,sourceRefs,factRefs});
 const ruleId='expert-chapter-meaning.'+native.chapterId+'.v1';
 const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:p.person.snapshot.snapshotId,taxonomy:{tier:'T8',category:'chapter_meaning',subcategory:native.chapterId},claimType:'EXPERT_CHAPTER_MEANING_REVIEW',subject:native.chapterId,predicate:'source_bounded_topic_synthesis',value,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:refs,state:'active'};
 const evidence:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs:refs,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
 return {...value,claim,index:evidence};
}
export type ChapterMeaningReview=NonNullable<ReturnType<typeof reviewChapterMeaning>>;

// Research-only feasibility: no new reunion judgment or unsupported chapter Claim.
export function reviewReunionBoundary(p:PreparedExpertReading,pair?:ExpertCompatibilityResult){
 const axes=[axisReview(p,{id:'palace',title:'일지 국소 회복',families:['wealth','officer','resource','output','peer'],scope:'palace',temporal:'recovery'}),axisReview(p,{id:'star',title:'배우자성 국소 회복',families:['wealth','officer'],scope:'spouse_star',temporal:'recovery'})];
 const recovery=axes.flatMap(x=>x.changes.filter(c=>c.change.state==='recovered'));
 const sourceEnds=axes.flatMap(x=>x.changes.filter(c=>c.change.state==='source_ended'));
 const episodes=axes.flatMap(x=>x.episodes);
 // A same key must have confirmed restriction followed by recovery; do not equate time-source ending and recovery.
 const sequences=axes.flatMap(x=>x.changes.filter(c=>c.change.state==='recovered').flatMap(c=>x.changes.filter(b=>b.at<c.at&&b.change.key===c.change.key&&['limited','damaged'].includes(b.change.state)&&same(b.change.sourceOccurrences,c.change.sourceOccurrences)).map(b=>({before:b,after:c}))));
 const applicable=pair&&(pair.relationshipContext==='romantic_partner'||pair.relationshipContext==='married_couple')?pair:undefined;
 return {support:REUNION_REVIEW.reviewSupport,reason:REUNION_REVIEW.remaining,recovery,sequences,sourceEnds,episodes,pair:applicable?{subjectPersonRef:applicable.subject.personRef,targetPersonRef:applicable.target.personRef,context:applicable.relationshipContext,intervals:applicable.relatedTimeComparisons.map(t=>({start:t.start,endExclusive:t.endExclusive,subject:t.subject,target:t.target})),direct:applicable.direct,relationshipEffect:'withheld' as const}:undefined,
 claimIds:sortedUnique(axes.flatMap(a=>a.claimIds)),factRefs:sortedUnique(axes.flatMap(a=>a.paths.map(x=>x.factPath))),historyRequired:true,actualReunionAuthorized:false as const,productReleaseAuthorized:false as const,researchOnly:true as const,paragraphs:['재회에 특화된 독립 의미 규칙이 확보되지 않았습니다. '+(recovery.length?'본인의 관련 국소 회복 기록은 관찰되지만':'본인의 관련 국소 회복도 확정 근거가 제한되며')+' 동일 인물과의 재회를 뜻하지 않습니다.',applicable?'두 명식의 관계 구조와 동일 시간 구간은 기존 궁합에서 참고할 수 있지만 과거 관계 이력·양측 의사는 별도 현실 정보입니다.':'상대 명식이 없는 경우 상대의 상태와 관계 효력은 판단할 수 없습니다.',(sourceEnds.length?'관련 시간 출처 종료는 '+sourceEnds.length+'건 관찰되나 관계의 종료가 아닙니다.':'시간 출처 종료도 실제 이별로 치환하지 않습니다.')+' '+(episodes.length?'확인된 동일 기록의 지속은 명리 구조의 관찰 범위에 한정합니다.':'관련 기록의 확정 지속 근거는 제한됩니다.'),REUNION_REVIEW.remaining]};
}
