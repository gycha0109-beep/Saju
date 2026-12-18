import {getEarthlyBranchElement,getEarthlyBranchYinYang,getHeavenlyStemElement,getHeavenlyStemYinYang,getTenGod} from 'manseryeok';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {matchStructuralPillarPair} from '../calculation/structural-relations.js';
import type {EarthlyBranch,FiveElement,HeavenlyStem,PillarFact,TenGod} from '../contracts/calculation.js';
import {GENERAL_NATAL_SOURCE_SCOPED_BRANCH_BREAK_PAIRS,GENERAL_NATAL_SOURCE_SCOPED_BRANCH_BREAK_SOURCE} from '../research/general-natal-source-scoped-branch-break.js';
import {classicalDirectedPunishmentDirection,isClassicalStemClashPair,isClassicalSixHarmBranchPair,T10_CLASSICAL_STEM_CLASH_SOURCE,T10_CLASSICAL_SIX_HARM_SOURCE} from '../research/compatibility-t10-direct-day-comparison.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import type {ChapterMeaningReview} from './expert-chapter-meaning.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {FlowLayer} from './expert-temporal-flow-series.js';

type Code='foundation'|'cashflow'|'renegotiate'|'settlement'|'contact';
type Domain='wealth'|'business'|'career'|'romance'|'marriage'|'interpersonal'|'academic'|'health'|'family';
type Contact='combine'|'clash'|'punishment'|'generation'|'break'|'harm';
export type ObservedContact=Readonly<{kind:Contact;component:'stem'|'branch';incoming:string;other:string;incomingRoles:readonly TenGod[];otherRoles:readonly TenGod[];effect:'not_inferred'}>;
export interface RealityTiming {
 code:Code; month:string; pillar:string; occurrence:string; cycle:'dayun'|'annual'|'monthly'; sourcePillar:string;
 from:string; untilExclusive:string; reason:string; conclusion:string; action:string;
 factRefs:readonly string[]; rank:number; contact?:ObservedContact;
}
const elements=['목','화','토','금','수'] as const;
const family={wealth:new Set<TenGod>(['정재','편재']),output:new Set<TenGod>(['식신','상관']),
 peer:new Set<TenGod>(['비견','겁재']),resource:new Set<TenGod>(['정인','편인']),officer:new Set<TenGod>(['정관','편관'])};
const peerDomains=['wealth','business','career','romance','marriage','interpersonal','family'] as const;
const settleDomains=['career','business','academic','wealth','romance','marriage'] as const;
const domains=new Set<string>(['wealth','business','career','romance','marriage','interpersonal','academic','health','family']);
const calendar=(iso:string)=>new Date(Date.parse(iso)+9*3600000).toISOString().slice(0,10);
const korean=(date:string)=>date.slice(0,4)+'년 '+Number(date.slice(5,7))+'월 '+Number(date.slice(8,10))+'일';
const cycleLabel={dayun:'대운',annual:'세운',monthly:'월운'} as const;
const symbolLabel={combine:'합',clash:'충',punishment:'형',generation:'식상생재',break:'파',harm:'해'} as const;
const slotLabels={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시각'} as const;
const pillarOf=(l:FlowLayer):PillarFact=>{
 const [stem,branch]=Array.from(l.pillar) as [HeavenlyStem,EarthlyBranch];
 return {stem:{value:stem,hanja:'',element:getHeavenlyStemElement(stem),yinYang:getHeavenlyStemYinYang(stem)},
 branch:{value:branch,hanja:'',element:getEarthlyBranchElement(branch),yinYang:getEarthlyBranchYinYang(branch)}};
};
const stemOf=(v:PillarFact)=>v.stem.value+v.branch.value;
const joinWith=(v:string)=>v+((v.charCodeAt(v.length-1)-0xAC00)%28===0?'와':'과');
const supports=(gs:readonly TenGod[],s:Set<TenGod>)=>gs.some(g=>s.has(g));
export function classifyRealityContact(contact:Contact,left:readonly TenGod[],right:readonly TenGod[]):Code|undefined{
 const either=(s:Set<TenGod>)=>supports(left,s)||supports(right,s);
 if(contact==='generation')return supports(left,family.output)&&supports(right,family.wealth)?'cashflow':undefined;
 if(contact==='combine'){
  if(supports(left,family.resource)&&supports(right,family.officer)||supports(right,family.resource)&&supports(left,family.officer))return 'settlement';
  if(either(family.wealth))return 'cashflow';
 }
 if((contact==='clash'||contact==='punishment')&&either(family.peer))return 'renegotiate';
 return undefined;
}
const wording=(code:Code,domain:Domain):[string,string]=>{
 if(code==='cashflow')return domain==='business'?['판매·정산처럼 현금이 들어오는 통로를 열어가는 시기입니다.','이미 납품한 것부터 입금일과 다음 판매 조건을 확인하세요.']:['현금 흐름과 수익 통로에 힘이 붙는 시기로 읽습니다.','새 돈을 넣기보다 받을 돈과 실제 입금일 먼저 확인하세요.'];
 if(code==='renegotiate'){
  if(domain==='romance'||domain==='marriage'||domain==='family')return ['서로 원하는 연락·만남 또는 생활 방식이 부딪히기 쉬워 약속을 다시 맞추는 시기입니다.','상대가 알아주길 기다리기보다 원하는 횟수와 가능 시간을 하나씩 말하세요.'];
  if(domain==='interpersonal')return ['역할이나 전달 방식이 엇갈리기 쉬워 말이 커지기 전에 합의를 다시 잡는 시기입니다.','기억에 맡기지 말고 결정 내용과 담당자를 한 문장으로 남기세요.'];
  return ['계약 조건이나 수익 배분에서 이견이 생기기 쉬워 조건을 다시 짜는 시기입니다.','돈을 넣거나 서명하기 전에 비용 부담과 배분 기준을 다시 확인하세요.'];
 }
 if(code==='settlement'){
  if(domain==='romance'||domain==='marriage')return ['막연했던 관계 약속을 일정과 역할로 정리해 자리를 잡는 시기로 읽습니다.','연락·만남 또는 생활에서 지킬 약속 한 가지부터 명확히 정하세요.'];
  return ['문서·계약·자리의 조건을 정리해 안착시키기 좋은 시기로 읽습니다.','이미 논의 중인 서류의 날짜·조건·담당자를 대조하세요.'];
 }
 return ['부족하던 기반을 채워 넣는 시기로 읽습니다.','규모를 키우기 전에 버틸 자원과 반복할 기준을 먼저 갖추세요.'];
};
function applies(code:Code,domain:Domain){
 return code==='cashflow'?domain==='wealth'||domain==='business':code==='renegotiate'?peerDomains.some(d=>d===domain):code==='settlement'?settleDomains.some(d=>d===domain):true;
}
function yes<T>(x:T|undefined):x is T{return x!==undefined}
export function keepEditorialContact(kind:Contact,left:readonly TenGod[],right:readonly TenGod[]){
 const roles=[...left,...right];
 return kind==='break'||kind==='harm'||kind==='clash'&&roles.some(r=>r==='정관'||r==='편관'||r==='정재')
  ||kind==='combine'&&roles.some(r=>r==='식신'||r==='상관');
}
export function projectRealityEventTiming(p:PreparedExpertReading,domainKey:string,review?:ChapterMeaningReview){
 if(!domains.has(domainKey)||!p.person.birth.time.known||p.person.assessment.scenarios.length!==1)return [];
 const domain=domainKey as Domain, snapshot=p.person.snapshot, chart=snapshot.pillars, d=snapshot.derivedFacts.dayMaster;
 const s=p.person.chronology?.scenarios[0];
 if(d.status!=='resolved'||!s)return [];
 const dm=d.value.value;
 const natal=(Object.keys(slotLabels) as (keyof typeof slotLabels)[]).map(slot=>{
  const f=chart[slot];
  return f.status==='resolved'?{slot,pillar:f.value,ref:'pillars.'+slot,label:slotLabels[slot]}:undefined;
 }).filter(yes);
 if(natal.length!==4||chart.month.status!=='resolved')return [];
 const counts=snapshot.derivedFacts.fiveElementCounts;
 const roots=(el:FiveElement)=>natal.filter(n=>getHiddenStemMembership(n.pillar.branch.value).some(stem=>getHeavenlyStemElement(stem)===el)).length;
 const gaps=counts?.status==='resolved'?elements.flatMap(el=>{
  const visible=counts.value[el],hidden=roots(el),season=seasonalElementPhase(chart.month.status==='resolved'?chart.month.value.branch.element:el,el);
  return visible===0&&!hidden?[{el,kind:'겉과 지지 속 모두 없음'}]:visible<=1&&hidden<=1&&!['旺','相'].includes(season)?[{el,kind:'겉과 지지 속 받침이 적음'}]:[];
 }):[];
 const genAllowed=review?.edges.some(e=>e.from==='output'&&e.to==='wealth'&&e.kind==='generation'&&e.confirmedRoutes.length>0)??false;
 const out:RealityTiming[]=[];
 const seen=new Map<string,RealityTiming>();
 for(const f of s.frames.filter(x=>x.eligible)){
  const monthly=f.layers.find(l=>l.kind==='monthly');
  if(!monthly)continue;
  const start=f.start,end=f.endExclusive;
  const month=calendar(monthly.start).slice(0,7);
  const emit=(code:Code,l:FlowLayer,reason:string,refs:readonly string[],rank:number,override?:[string,string],contact?:ObservedContact)=>{
   if(!applies(code,domain))return;
   const k=[code,l.kind==='monthly'?monthly.occurrenceKey:l.occurrenceKey,reason].join('|');
   const old=seen.get(k);
   if(old&&old.untilExclusive===start){
    old.untilExclusive=end;
    old.factRefs=[...new Set([...old.factRefs,...refs,f.finalClaimId])];
    return;
   }
   const [conclusion,action]=code==='contact'?['','']:override??wording(code,domain);
   const row={code,month,pillar:monthly.pillar,occurrence:monthly.occurrenceKey,cycle:l.kind,sourcePillar:l.pillar,from:start,untilExclusive:end,reason,conclusion,action,factRefs:[...refs,f.finalClaimId],rank,...(contact?{contact}:{})};
   seen.set(k,row);out.push(row);
  };
  const lp=pillarOf(monthly);
  const applicableLayers=f.layers.map(l=>({layer:l,pillar:pillarOf(l)}));
  // The same entering pillar can repeat across split civil frames. Preserve the exact pillar and deduplicate later.
  for(const l of f.layers){
   const v=pillarOf(l);
   for(const gap of gaps){
    if(v.stem.element!==gap.el&&v.branch.element!==gap.el)continue;
    const directWealth=family.wealth.has(getTenGod(dm,v.stem.value));
    // 土 is not automatically a wealth store; a thin general element is not automatically favorable.
    if((domain==='wealth'||domain==='business')&&!directWealth)continue;
    const material=domain==='wealth'||domain==='business'?'자금을 감당할 기반':'실제 생활의 기반';
    emit('foundation',l,`원국의 ${gap.el}(${gap.kind})에 ${l.pillar} ${cycleLabel[l.kind]}의 ${gap.el}이 들어옵니다.`,['derivedFacts.fiveElementCounts','derivedFacts.hiddenStems',l.layerId],l.kind==='monthly'?3:1,
     [`부족하던 ${material}을 채울 시기로 읽습니다.`,wording('foundation',domain)[1]]);
   }
  }
  const natalTargets=natal.map(n=>({pillar:n.pillar,ref:n.ref,label:n.label,slot:n.slot}));
  for(const {layer,pillar:incoming} of applicableLayers.filter(x=>x.layer.kind!=='dayun')){
   const against=layer.kind==='monthly'?[...natalTargets,...applicableLayers.filter(x=>x.layer.kind!=='monthly').map(x=>({pillar:x.pillar,ref:x.layer.layerId,label:cycleLabel[x.layer.kind],slot:undefined}))]:natalTargets;
   for(const n of against){
    const matched=matchStructuralPillarPair(incoming,n.pillar).map(m=>({contact:(m.kind==='branch_clash'?'clash':'combine') as Contact,component:m.component,sourceIds:m.sourceIds}));
    const a=incoming.branch.value,b=n.pillar.branch.value;
    if(isClassicalStemClashPair(incoming.stem.value,n.pillar.stem.value))matched.push({contact:'clash',component:'stem',sourceIds:[T10_CLASSICAL_STEM_CLASH_SOURCE.sourceId]});
    if(isClassicalSixHarmBranchPair(a,b))matched.push({contact:'harm',component:'branch',sourceIds:[T10_CLASSICAL_SIX_HARM_SOURCE.sourceId]});
    if(GENERAL_NATAL_SOURCE_SCOPED_BRANCH_BREAK_PAIRS.some(([x,y])=>a===x&&b===y||a===y&&b===x))matched.push({contact:'break',component:'branch',sourceIds:[GENERAL_NATAL_SOURCE_SCOPED_BRANCH_BREAK_SOURCE.sourceId]});
    if(classicalDirectedPunishmentDirection(a,b)!==null||a===b&&['진','오','유','해'].includes(a))matched.push({contact:'punishment',component:'branch',sourceIds:[]});
    for(const m of matched){
     const stem=m.component==='stem',left=stem?[incoming.stem.value]:getHiddenStemMembership(a),right=stem?[n.pillar.stem.value]:getHiddenStemMembership(b);
     const lg=left.map(g=>getTenGod(dm,g)),rg=right.map(g=>getTenGod(dm,g));
     const leftMark=stem?incoming.stem.value:a,rightMark=stem?n.pillar.stem.value:b;
     const observation={kind:m.contact,component:m.component,incoming:leftMark,other:rightMark,incomingRoles:lg,otherRoles:rg,effect:'not_inferred' as const};
     const reason=`${n.label} ${joinWith(stemOf(n.pillar))} ${layer.pillar} ${cycleLabel[layer.kind]} 사이 ${leftMark}·${rightMark} ${symbolLabel[m.contact]}(${[...new Set([...lg,...rg])].join('·')})`;
     if(keepEditorialContact(m.contact,lg,rg))emit('contact',layer,reason,[n.ref,layer.layerId,...m.sourceIds],0,undefined,observation);
     // Source matches outside the original rule set never generate a legacy event conclusion.
     if(m.contact==='clash'&&stem)continue;
     const code=classifyRealityContact(m.contact,lg,rg);
     if(!code)continue;
     if((domain==='romance'||domain==='marriage')&&n.slot!=='day'&&!supports(rg,family.officer))continue;
     emit(code,layer,`${n.label} ${joinWith(stemOf(n.pillar))} ${layer.pillar} ${cycleLabel[layer.kind]} 사이 ${leftMark}·${rightMark} ${symbolLabel[m.contact]}(${[...new Set([...lg,...rg])].join('·')})`,[n.ref,layer.layerId,...m.sourceIds],
      (m.contact==='clash'?6:m.contact==='punishment'?5:4)+(n.slot==='day'?2:0)+(stem?1:0)-(layer.kind==='annual'?2:0));
    }
   }
  }
  if(genAllowed){
   const output=getTenGod(dm,lp.stem.value);
   // A working native route may gain a month-specific source. Do not manufacture the route from co-occurring labels.
   for(const n of natal.filter(n=>family.wealth.has(getTenGod(dm,n.pillar.stem.value))&&getHiddenStemMembership(n.pillar.branch.value).includes(n.pillar.stem.value))){
    if(classifyRealityContact('generation',[output],[getTenGod(dm,n.pillar.stem.value)])==='cashflow'
      && getHiddenStemMembership(lp.branch.value).includes(lp.stem.value)){
     emit('cashflow',monthly,`${monthly.pillar}의 ${output}에서 ${n.label} ${stemOf(n.pillar)}의 자원으로 이어지는 식상생재`,[n.ref,monthly.layerId,review!.claim.claimId],8);
    }
   }
  }
 }
 return out.sort((a,b)=>b.rank-a.rank||a.from.localeCompare(b.from)||a.code.localeCompare(b.code)||a.reason.localeCompare(b.reason,'ko'));
}
export function selectRealityHighlights(events:readonly RealityTiming[]):RealityTiming[]{
 const chosen:RealityTiming[]=[];
 for(const e of [...events.filter(e=>e.cycle==='monthly'&&e.code!=='contact'),...events.filter(e=>e.cycle!=='monthly'&&e.code!=='contact')]){
  if(chosen.some(x=>x.occurrence===e.occurrence||x.month===e.month||x.code===e.code&&x.sourcePillar===e.sourcePillar))continue;
  chosen.push(e);
  if(chosen.length===3)break;
 }
 return chosen.sort((a,b)=>a.from.localeCompare(b.from));
}
export function describeRealityTiming(r:RealityTiming){
 const first=calendar(r.from),last=calendar(new Date(Date.parse(r.untilExclusive)-1).toISOString());
 const interval=first===last?korean(first):korean(first)+'부터 '+korean(last)+'까지';
 return `${interval}(${r.cycle==='monthly'?r.pillar+' 월운':r.sourcePillar+' '+cycleLabel[r.cycle]}): ${r.reason}. ${r.conclusion} ${r.action}`;
}
