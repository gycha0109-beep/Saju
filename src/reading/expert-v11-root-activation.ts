import {getHeavenlyStemElement} from 'manseryeok';
import type {EarthlyBranch,HeavenlyStem,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {reviewV11BranchRootDepth} from './expert-v11-branch-root-depth.js';
import {contentId,sortedUnique,sameScope} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';

export const ROOT_ACTIVATION_SOURCES=Object.freeze([
 {id:'SRC-V11-ROOT-ACTIVATION-ZIPING-28',url:'https://donglishuzhai.net/chapter/3741.html',section:'子平真詮 卷二 論支中喜忌逢運透清',scope:'hidden qi awaiting use; major-luck exposure; branch-to-stem and stem-to-branch cross-reference; shared branch separate uses'},
 {id:'SRC-V11-ROOT-ACTIVATION-XU-6',url:'https://www.ncc.com.tw/fate/paleo/bg/bg_03.htm',section:'子平真詮評註 六 徐注',scope:'unexposed hidden qi and actual exposure separated; same element root in storage; all natal stems'},
 {id:'SRC-V11-ROOT-ACTIVATION-REN-8',url:'https://zh.wikisource.org/wiki/滴天髓闡微',section:'地支 任氏注',scope:'storage clash of hidden qi not exposed or commanding or relevant is not necessarily damaging; no general preservation inferred'}
] as const);
const METHOD={id:'M-EXPERT-V11-ROOT-ACTIVATION',version:'1.0.0-research'} as const;
const slots=['year','month','day','hour'] as const;
const principal:Record<EarthlyBranch,HeavenlyStem>={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
const storage:readonly EarthlyBranch[]=['진','술','축','미'];
const rootGrade=(r:{quality:{sourceClass:string}})=>['main','middle_birth_element'].includes(r.quality.sourceClass)?'substantial': ['middle_storage_element','residual_element'].includes(r.quality.sourceClass)?'light':'unclassified';
const avail=(s:string)=>s==='working'||s==='light';
const neg=(s:string)=>['limited','damaged','lost'].includes(s);
type Depth=ReturnType<typeof reviewV11BranchRootDepth>;
type Root=Depth['scenarios'][number]['roots'][number];
export function reviewV11RootActivation(p:PreparedExpertReading){
 const previous=reviewV11BranchRootDepth(p),snap=p.person.snapshot;
 const scenarios=previous.scenarios.map((s,i)=>{
  const base=previous.previous.scenarios[i]!,original=p.person.assessment.scenarios[i]!;
  const valid=s.status==='resolved'&&base.status==='resolved'&&slots.every(k=>snap.pillars[k].status==='resolved');
  const natal=slots.flatMap(slot=>{const v=snap.pillars[slot];return v.status==='resolved'?[{id:'natal:'+slot,slot,stem:v.value.stem.value,branch:v.value.branch.value}]:[];});
  const rel=snap.derivedFacts.structuralRelations;
  const stemBusy=(slot:PillarSlot)=>rel?.status!=='resolved'||rel.value.some(r=>r.participants.some(q=>q.component==='stem'&&q.pillar===slot));
  const touching=(r:Root)=>base.contacts.filter(c=>c.positions.includes(r.slot));
  const roots=s.roots.map(r=>{
   const grade=rootGrade(r),exposure=natal.filter(n=>n.stem===r.stem),sameElement=natal.filter(n=>getHeavenlyStemElement(n.stem)===r.element&&n.stem!==r.stem);
   const isolated=touching(r).length===0;
   const unexposed=exposure.length===0&&sameElement.length===0;
   const retained=valid&&!neg(r.state)&&grade!=='unclassified'&&isolated;
   const potential=!valid?'withheld':avail(r.state)?'available':neg(r.state)?'restricted':retained?'retained_uncontested':'withheld';
   const activation=!valid?'withheld':unexposed?'latent_no_exposure':exposure.length?'exact_exposure_present':'element_exposure_present';
   const storageContact=touching(r);
   const storageNeutral=valid&&unexposed&&r.slot!=='month'&&storage.includes(r.branch)&&r.stem!==principal[r.branch]&&storageContact.length===1&&storageContact[0]!.kind==='branch_clash'&&storageContact[0]!.positions.every(q=>natal.some(n=>n.slot===q&&storage.includes(n.branch)))&&r.element!==original.pillars.month?.branch.element;
   const localState=valid&&r.state==='withheld'&&retained&&!unexposed&&exposure.concat(sameElement).some(n=>!stemBusy(n.slot))?grade==='light'?'light':'working':r.state;
   return {...r,localState,potential,activation,grade,storageContactEffect:storageNeutral?'unexposed_storage_clash_not_sufficient_to_damage':'not_established',sourceIds:sortedUnique([...r.sourceIds,...ROOT_ACTIVATION_SOURCES.map(q=>q.id)]),originalRootState:r.state,wholeStemFunction:'withheld' as const};
  });
  const frame=(f:typeof base.combined[number])=>{
   const held={frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,links:[],claimIds:[] as string[]};
   if(!valid||f.status!=='resolved')return held;
   const depthFrame=[...s.independent,...s.combined].find(q=>q.frameId===f.frameId);
   if(depthFrame?.status!=='resolved'||!sameScope(depthFrame.claimIds,f.claimIds))return held;
   const actualClaim=p.context.evidenceCatalog.filter(c=>f.claimIds.includes(c.claimId)&&c.claimType==='TEMPORAL_ACTUAL_RESULT_REFERENCE'&&c.snapshotId===snap.snapshotId&&c.scenarioRef===original.scenarioRef);
   if(actualClaim.length!==1)return held;
   const actual=actualClaim[0]!.value as TemporalActualEffects;
   if(!Array.isArray(actual.contacts)||!sameScope(actual.layerIds,f.layers.map(l=>l.layerId)))return held;
   const contact=(id:string,component:string)=>actual.contacts.filter(c=>c.component===component&&c.nodes.includes(id));
   const links=f.layers.flatMap(l=>{
    const stem=l.pillar[0] as HeavenlyStem,branch=l.pillar[1] as EarthlyBranch;
    if(contact(l.layerId,'stem').length)return [];
    const a=roots.filter(r=>r.stem===stem&&r.potential!=='restricted'&&r.grade!=='unclassified'&&touching(r).length===0&&contact('natal:'+r.slot,'branch').length===0&&contact('natal:'+r.slot,'stem').length===0).map(r=>({id:l.occurrenceKey+':stem:'+stem+'|'+r.id,stem,rootId:r.id,exposedOccurrence:l.occurrenceKey,rootOccurrence:'natal:'+r.slot,grade:r.grade,kind:r.activation==='latent_no_exposure'&&l.kind==='dayun'?'major_luck_latent_root_exposure':r.activation==='latent_no_exposure'?'short_layer_latent_root_exposure':'exact_incoming_stem_natal_root',scope:l.kind==='dayun'?'ziping_major_luck_exposure':'local_exact_link_only',originalLink:depthFrame.newRoots.some(q=>q.rootOccurrenceId===r.id&&q.exposedKey.startsWith(l.occurrenceKey+':')&&q.depthState!=='withheld'),claimIds:f.claimIds}));
    const b=getHiddenStemMembership(branch).filter(h=>h===principal[branch]&&contact(l.layerId,'branch').length===0).flatMap(h=>natal.filter(n=>n.stem===h&&!stemBusy(n.slot)&&contact(n.id,'stem').length===0).map(n=>({id:n.id+':stem:'+h+'|'+l.occurrenceKey+':hidden:'+h,stem:h,rootId:l.occurrenceKey+':hidden:'+h,exposedOccurrence:n.id,rootOccurrence:l.occurrenceKey,grade:'substantial',kind:'incoming_principal_root_for_natal_stem',scope:'local_exact_link_only',originalLink:depthFrame.newRoots.some(q=>q.rootOccurrenceId===l.occurrenceKey+':hidden:'+h&&q.exposedKey===n.slot+':stem:'+h&&q.depthState!=='withheld'),claimIds:f.claimIds})));
    return [...a,...b];
   });
   return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'resolved' as const,links,claimIds:f.claimIds};
  };
  const independent=base.independent.map(frame),combined=base.combined.map(frame);
  const transitions=combined.slice(1).flatMap((b,j)=>{const a=combined[j]!;if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];return a.links.filter(x=>!b.links.some(y=>y.id===x.id)).map(x=>({linkId:x.id,before:a.frameId,after:b.frameId,sourceEnded:!base.combined[j+1]!.layers.some(l=>l.occurrenceKey===(x.exposedOccurrence.startsWith('natal:')?x.rootOccurrence:x.exposedOccurrence)),actualFunctionEnding:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}));});
  const paths=s.paths.map(q=>({...q,additionalExactRootIds:roots.filter(r=>r.stem===q.stem&&avail(r.localState)&&!q.rootDepthAvailableIds.includes(r.id)).map(r=>r.id),additionalElementRootIds:roots.filter(r=>r.stem!==q.stem&&r.element===q.element&&avail(r.localState)&&!q.otherPolarityAvailableIds.includes(r.id)).map(r=>r.id)}));
  const stemDependencies=s.stemDependencies.map(d=>({...d,additionalRootPaths:d.rootDepthIndependent.flatMap(q=>paths.filter(x=>x.id===q.key).map(x=>({id:x.id,exact:x.additionalExactRootIds,otherPolarity:x.additionalElementRootIds}))),wholeTransformation:'withheld' as const}));
  const value={status:valid?'resolved':'withheld',roots,paths,independent,combined,transitions,stemDependencies,previousClaimId:s.claim.claimId,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=sortedUnique([...s.claim.upstreamClaimRefs,...independent.flatMap(f=>f.claimIds),...combined.flatMap(f=>f.claimIds)]),sourceRefs=sortedUnique([...s.claim.sourceRefs,...ROOT_ACTIVATION_SOURCES.map(q=>q.id)]),factRefs=s.claim.factRefs;
  const claimId=contentId('v11_root_activation',{snapshotId:snap.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snap.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'root_activation'},claimType:'V11_ROOT_ACTIVATION',subject:'exact_hidden_root_occurrence',predicate:'latent_availability_and_luck_exposure',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-root-activation',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-root-activation',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
