import {getSolarTermsOfYear,getHeavenlyStemElement} from 'manseryeok';
import type {CanonicalSajuSnapshot,EarthlyBranch,HeavenlyStem,FiveElement} from '../contracts/calculation.js';
import {getHiddenStemMembership} from './hidden-stems.js';
export const MONTH_COMMAND_SOURCES=[
 {id:'SRC-V11-COMMAND-SANMING',url:'https://www.shidianguji.com/book/SK1610/chapter/1kf5v6o9by5o3',section:'三命通會 卷二 論人元司事 首表',scope:'first thirty-day schedule; 艮坤土 remain element-only; later variant and 醉醒子 criticism not merged'},
 {id:'SRC-V11-COMMAND-XU',url:'https://book.taiyi.me/命/子平推命/子平真诠(上)',section:'子平真詮評注 陰陽生死 十二月令人元司令分野表',scope:'Xu table, 戊己 simultaneous labels preserved; author cautions against rigid durations'}
] as const;
type Phase={labels:readonly HeavenlyStem[];element:FiveElement;days:number;label:string};
const f=(stem:HeavenlyStem,days:number):Phase=>({labels:[stem],element:getHeavenlyStemElement(stem),days,label:stem});
const earth=(label:string,days:number):Phase=>({labels:[],element:'토',days,label});
export const MONTH_COMMAND_TABLES={
 sanming:{
 인:[earth('艮土',5),f('병',5),f('갑',20)],묘:[f('갑',7),f('을',23)],진:[f('을',7),f('임',5),f('무',18)],사:[f('무',7),f('경',5),f('병',18)],오:[f('병',7),f('정',23)],미:[f('정',7),f('갑',5),f('기',18)],신:[earth('坤土',5),f('임',5),f('경',20)],유:[f('경',7),f('신',23)],술:[f('신',7),f('병',5),f('무',18)],해:[f('무',5),f('갑',5),f('임',20)],자:[f('임',7),f('계',23)],축:[f('계',7),f('경',5),f('기',18)]
 },
 xu:{
 인:[f('무',7),f('병',7),f('갑',16)],묘:[f('갑',10),f('을',20)],진:[f('을',9),f('계',3),f('무',18)],사:[f('무',5),f('경',9),f('병',16)],오:[f('병',10),f('기',9),f('정',11)],미:[f('정',9),f('을',3),f('기',18)],신:[{labels:['무','기'],element:'토',days:10,label:'戊己土'},f('임',3),f('경',17)],유:[f('경',10),f('신',20)],술:[f('신',9),f('정',3),f('무',18)],해:[f('무',7),f('갑',5),f('임',18)],자:[f('임',10),f('계',20)],축:[f('계',9),f('신',3),f('기',18)]
 }
} as const satisfies Record<string,Record<EarthlyBranch,readonly Phase[]>>;
type Model=keyof typeof MONTH_COMMAND_TABLES;
const branchByTerm:Record<number,EarthlyBranch>={0:'축',2:'인',4:'묘',6:'진',8:'사',10:'오',12:'미',14:'신',16:'유',18:'술',20:'해',22:'자'};
const DAY=86400000;
export function commandPhaseAt(model:Model,branch:EarthlyBranch,elapsedMs:number,monthMs:number){
 if(!Number.isFinite(elapsedMs)||!Number.isFinite(monthMs)||elapsedMs<0||elapsedMs>=monthMs||monthMs<=0)return undefined;
 const table:readonly Phase[]=MONTH_COMMAND_TABLES[model][branch],members=getHiddenStemMembership(branch);
 let start=0;
 for(const [i,phase] of table.entries()){
  const end=i===table.length-1?monthMs:Math.min(monthMs,start+phase.days*DAY);
  if(elapsedMs>=start&&elapsedMs<end)return {model,branch,phase:i,element:phase.element,sourceLabel:phase.label,sourceStems:phase.labels,exactCanonicalStems:phase.labels.filter(h=>members.includes(h)),nonCanonicalSourceStems:phase.labels.filter(h=>!members.includes(h)),canonicalElementStems:members.filter(h=>getHeavenlyStemElement(h)===phase.element),startOffsetMs:start,endOffsetMs:end,nominalDays:phase.days,tailAdjusted:i===table.length-1&&end-start!==phase.days*DAY,sourceId:MONTH_COMMAND_SOURCES[model==='sanming'?0:1].id};
  start+=phase.days*DAY;
 }
 return undefined;
}
export function resolveMonthCommand(snapshot:CanonicalSajuSnapshot){
 const held=(reason:string)=>({status:'withheld' as const,reason});
 const day=snapshot.normalized.solarDate,clock=snapshot.normalized.clockTime,month=snapshot.pillars.month;
 if(!snapshot.input.time.known||day.status!=='resolved'||clock.status!=='resolved'||month.status!=='resolved')return held('birth_or_month_unresolved');
 if(snapshot.policy.trueSolarTime.enabled||snapshot.policy.timeZonePolicy.timeZone!=='Asia/Seoul'||snapshot.normalized.timeZone!=='Asia/Seoul')return held('civil_reference_policy_required');
 const {year,month:m,day:d}=day.value;
 const {hour,minute}=clock.value;
 if(year<1800||year>2300)return held('solar_term_range');
 const birth=Date.UTC(year,m-1,d,hour-9,minute);
 const terms=[year-1,year,year+1].filter(y=>y>=1800&&y<=2300).flatMap(getSolarTermsOfYear).sort((a,b)=>a.date.getTime()-b.date.getTime());
 const before=[...terms].reverse().find(t=>t.date.getTime()<=birth),after=terms.find(t=>t.date.getTime()>birth);
 if(!before||!after||snapshot.solarTermContext?.previous?.instantUtc!==before.date.toISOString()||snapshot.solarTermContext?.next?.instantUtc!==after.date.toISOString())return held('solar_term_context_mismatch');
 const jie=[...terms].reverse().find(t=>t.index%2===0&&t.date.getTime()<=birth),next=terms.find(t=>t.index%2===0&&t.date.getTime()>birth);
 if(!jie||!next||branchByTerm[jie.index]!==month.value.branch.value)return held('month_boundary_mismatch');
 const branch=month.value.branch.value,elapsed=birth-jie.date.getTime(),length=next.date.getTime()-jie.date.getTime();
 const sanming=commandPhaseAt('sanming',branch,elapsed,length),xu=commandPhaseAt('xu',branch,elapsed,length);
 if(!sanming||!xu)return held('phase_unresolved');
 const agreedElement=sanming.element===xu.element?sanming.element:null;
 const agreedExact=sanming.exactCanonicalStems.filter(h=>xu.exactCanonicalStems.includes(h));
 return {status:'resolved' as const,branch,birthUtc:new Date(birth).toISOString(),jie:{name:jie.name,instantUtc:jie.date.toISOString()},nextJie:{name:next.name,instantUtc:next.date.toISOString()},elapsedMs:elapsed,monthLengthMs:length,convention:'elapsed_24h_from_jie_final_phase_to_next_jie' as const,sanming,xu,agreedElement,agreedExact,agreement:agreedElement===null?'different_element':agreedExact.length?'exact_canonical':'element_only',sourceIds:MONTH_COMMAND_SOURCES.map(s=>s.id)};
}
