import {getSolarTermsOfYear} from 'manseryeok';
import type {CanonicalSajuSnapshot,EarthlyBranch,HeavenlyStem,PillarSlot} from '../contracts/calculation.js';
import {TIAN_YI_SEASONAL,TIAN_YI_DAY,TIAN_YI_SAN_CHE,TIAN_YI_ZI_WU} from '../research/expert-v11-product-track4-sources.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';

const slots=['year','month','day','hour'] as const;
type Season='yang'|'yin';
export function tianyiSeason(s:CanonicalSajuSnapshot):{season:Season|undefined;boundaryRefs:readonly string[];hold?:string}{
 const prev=s.solarTermContext?.previous;
 const date=s.normalized.solarDate;
 if(date.status!=='resolved')return {season:undefined,boundaryRefs:[],hold:'양력 날짜 미확정'};
 if(s.input.time.known&&prev)return {season:prev.index>=11&&prev.index<23?'yin':'yang',boundaryRefs:['solarTermContext.previous']};
 const {year,month,day}=date.value;
 if(month<6||month===6&&day<19||month===12&&day>23)return {season:'yang',boundaryRefs:['normalized.solarDate']};
 if(month>6&&month<12||month===6&&day>23||month===12&&day<19)return {season:'yin',boundaryRefs:['normalized.solarDate']};
 if(s.solarTermContext?.boundariesOnBirthDate?.some(t=>t.index===11||t.index===23))return {season:undefined,boundaryRefs:['solarTermContext.boundariesOnBirthDate'],hold:'동지·하지 당일 시각 미확정'};
 if(year<1800||year>2300)return {season:undefined,boundaryRefs:[],hold:'절기 자료 범위 외'};
 const term=getSolarTermsOfYear(year).find(t=>t.index===(month===6?11:23));
 if(!term)return {season:undefined,boundaryRefs:[],hold:'절기 근거 누락'};
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:s.normalized.timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(term.date);
 const localDay=Number(parts.find(p=>p.type==='day')?.value);
 if(!Number.isFinite(localDay)||localDay===day)return {season:undefined,boundaryRefs:['normalized.solarDate'],hold:'절기 경계 시각 미확정'};
 return {season:month===6?(day<localDay?'yang':'yin'):(day<localDay?'yin':'yang'),boundaryRefs:['normalized.solarDate','normalized.timeZone']};
}
export function tianyiDaylight(s:CanonicalSajuSnapshot){
 const h=s.pillars.hour;
 if(h.status!=='resolved')return undefined;
 return (['인','묘','진','사','오','미'] as EarthlyBranch[]).includes(h.value.branch.value)?'day' as const:'night' as const;
}
export function tianyiTargets(stem:HeavenlyStem,season:Season|undefined,daylight:'day'|'night'|undefined){
 return [
  {method:'tongxuan_seasonal',targets:season?[TIAN_YI_SEASONAL[season][stem]]:[],hold:season?undefined:'양귀·음귀 절기 선정 유보'},
  {method:'yin_shen_day_night',targets:daylight==='day'?[TIAN_YI_DAY[stem]]:[],hold:daylight==='day'?undefined:daylight==='night'?'야귀 전수표의 판본·유도 검증 미완료':'주야 미상'},
  {method:'san_che_yi_lan',targets:[...TIAN_YI_SAN_CHE[stem]],hold:stem==='무'?'삼차일람 본문에서 무간의 개별 지지표 미명시':undefined}
 ] as const;
}
export function evaluateTrack4Tianyi(p:PreparedExpertReading){
 const {snapshot,chronology,assessment}=p.person;
 const season=tianyiSeason(snapshot),daylight=tianyiDaylight(snapshot);
 const hour=snapshot.pillars.hour;
 const ziWu=hour.status==='resolved'?(['자','축','인','묘','진','사'] as EarthlyBranch[]).includes(hour.value.branch.value)?'day':'night':undefined;
 const sourceFor=(method:string)=>method==='wuxing_zi_wu'?'SRC-V11-T4-WUXING-DAYNIGHT':'SRC-V11-T4-SANMING-TIANYI';
 const scenario=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const c=scenario&&chronology?.scenarios.length===1&&chronology.scenarios[0]?.natalClaimId===scenario.integratedYongshin.claim.claimId?chronology.scenarios[0]:undefined;
 const missingSlots=slots.filter(slot=>snapshot.pillars[slot].status!=='resolved');
 const anchors=(['year','day'] as const).flatMap(anchor=>{
  const base=snapshot.pillars[anchor];
  if(base.status!=='resolved')return [];
  const stem=base.value.stem.value;
  return [...tianyiTargets(stem,season.season,daylight),{method:'wuxing_zi_wu',targets:ziWu?[TIAN_YI_ZI_WU[ziWu][stem]]:[],hold:ziWu?undefined:'자오 기준 주야 미상'}].map(rule=>{
   const matches=slots.flatMap((slot:PillarSlot)=>{
    const pillar=snapshot.pillars[slot];
    return pillar.status==='resolved'&&(rule.targets as readonly EarthlyBranch[]).includes(pillar.value.branch.value)?[{slot,branch:pillar.value.branch.value,factPath:'pillars.'+slot+'.value.branch',sourceId:sourceFor(rule.method)}]:[];
   });
   const temporal=c?.periodSummaries.filter(t=>(rule.targets as readonly string[]).includes(t.pillar.slice(1))).map(t=>({kind:t.kind,pillar:t.pillar,occurrenceKey:t.occurrenceKey,intervals:t.observedIntervals,claimIds:t.independentClaimIds,chronologyClaimId:c.claim.claimId}))??[];
   return {anchor,anchorPath:'pillars.'+anchor+'.value.stem',stem,method:rule.method,sourceId:sourceFor(rule.method),targets:rule.targets,matches,temporal,missingSlots,hold:rule.hold,state:rule.hold?'withheld':matches.length?'observed':missingSlots.length?'incomplete':'not_observed'};
  });
 });
 return {season,daylight,ziWu,anchors,missingSlots,scope:'natal_anchor_fixed_target_observed_in_luck_layers',anchorPolicy:'year_and_day_separate_modern_application',nayinEffect:'withheld_unverified',eventPredictionAuthorized:false as const};
}
