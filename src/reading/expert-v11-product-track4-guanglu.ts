import type {EarthlyBranch,HeavenlyStem} from '../contracts/calculation.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';

const stems=['갑','을','병','정','무','기','경','신','임','계'] as const;
const branches=['자','축','인','묘','진','사','오','미','신','유','술','해'] as const;
const elements=['금','화','목','토','금','화','수','토','금','목','수','토','화','목','수','금','화','목','토','금','화','수','토','금','목','수','토','화','목','수'] as const;
type NayinElement=typeof elements[number];
export function track4Nayin(stem:HeavenlyStem,branch:EarthlyBranch):NayinElement|undefined{
 for(let i=0;i<60;i++)if(stems[i%10]===stem&&branches[i%12]===branch)return elements[Math.floor(i/2)];
 return undefined;
}
const broad={갑:['축','미'],을:['자','신'],병:['유','해'],정:['유','해'],무:['축','미'],기:['자','신'],경:['축','미'],신:['인','오'],임:['묘','사'],계:['묘','사']} as const satisfies Record<HeavenlyStem,readonly EarthlyBranch[]>;
export function guangluTargets(stem:HeavenlyStem,branch:EarthlyBranch){
 const preferred:readonly EarthlyBranch[]=stem==='무'?(['자','인','오'] as EarthlyBranch[]).includes(branch)?['축']:['미']:stem==='갑'?['미']:stem==='경'?['축']:stem==='을'?['자']:stem==='기'?['신']:[...broad[stem]];
 return {targets:[...broad[stem]],preferred,sourceId:'SRC-V11-T4-SANMING-TIANYI' as const};
}
export function guangluComparison(stem:HeavenlyStem,branch:EarthlyBranch,targetStem:HeavenlyStem,targetBranch:EarthlyBranch){
 const rule=guangluTargets(stem,branch);
 const anchorElement=track4Nayin(stem,branch),targetElement=track4Nayin(targetStem,targetBranch);
 const marker=anchorElement!==undefined&&targetElement!==undefined&&(rule.targets as readonly EarthlyBranch[]).includes(targetBranch);
 const preferred=marker&&rule.preferred.includes(targetBranch);
 const nayin=anchorElement===undefined||targetElement===undefined?'withheld':anchorElement===targetElement?'same_element':'different_element';
 const exception=stem==='병'&&targetBranch==='유'&&targetElement==='화';
 const sourceQualification=!marker||nayin==='withheld'?'withheld':exception?'fire_death_exception':nayin==='same_element'?'same_element_supported':'different_element_not_supported';
 return {marker,preferred,anchorElement,targetElement,nayin,sourceQualification,sourceId:rule.sourceId,scope:'nayin_source_qualified_marker_only' as const};
}
export function evaluateTrack4Guanglu(p:PreparedExpertReading){
 const {snapshot,assessment,chronology}=p.person;
 const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
 const c=n&&chronology?.scenarios.length===1&&chronology.scenarios[0]?.natalClaimId===n.integratedYongshin.claim.claimId?chronology.scenarios[0]:undefined;
 const slots=['year','month','day','hour'] as const;
 return (['year','day'] as const).flatMap(anchor=>{
  const base=snapshot.pillars[anchor];if(base.status!=='resolved')return [];
  const stem=base.value.stem.value,branch=base.value.branch.value;
  const rule=guangluTargets(stem,branch);
  const matches=slots.flatMap(slot=>{
   const q=snapshot.pillars[slot];if(q.status!=='resolved')return [];
   const comparison=guangluComparison(stem,branch,q.value.stem.value,q.value.branch.value);
   return comparison.marker?[{slot,factPaths:['pillars.'+slot+'.value.stem','pillars.'+slot+'.value.branch'],...comparison}]:[];
  });
  const temporal=c?.periodSummaries.flatMap(t=>{
   const comparison=guangluComparison(stem,branch,t.pillar.slice(0,1) as HeavenlyStem,t.pillar.slice(1) as EarthlyBranch);
   return comparison.marker?[{kind:t.kind,pillar:t.pillar,occurrenceKey:t.occurrenceKey,intervals:t.observedIntervals,claimIds:t.independentClaimIds,chronologyClaimId:c.claim.claimId,...comparison}]:[];
  })??[];
  return [{anchor,stem,branch,anchorPaths:['pillars.'+anchor+'.value.stem','pillars.'+anchor+'.value.branch'],...rule,matches,temporal,missingSlots:slots.filter(slot=>snapshot.pillars[slot].status!=='resolved')}];
 });
}
