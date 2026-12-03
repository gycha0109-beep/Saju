import {getHeavenlyStemElement} from 'manseryeok';
import type {EarthlyBranch,FiveElement,HeavenlyStem,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import {reviewV11RootActivation} from './expert-v11-root-activation.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
export const REN_LOCAL_SOURCE={id:'SRC-V11-ROOT-REN-ACTUAL-CONTACT',url:'https://www.gushici.net/books/42/16268.html',section:'滴天髓闡微 上篇 地支 任氏曰 刑與穿及旺衰沖',scope:'evaluate actual generation and control rather than punishment, harm and break labels; isolated reversal examples for Zi-Wu, Mao-You, Yin-Shen, Si-Hai; no universal school merger'} as const;
const METHOD={id:'M-EXPERT-V11-ROOT-REN-CONTACT',version:'1.0.0-research'} as const;
const slots=['year','month','day','hour'] as const;
const controller:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const resource:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const principal:Record<EarthlyBranch,HeavenlyStem>={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
const grade=(x:{quality:{sourceClass:string}})=>['main','middle_birth_element'].includes(x.quality.sourceClass)?'substantial':['middle_storage_element','residual_element'].includes(x.quality.sourceClass)?'light':'unclassified';
const labelOnly=new Set(['punishment_contact','punishment','self_punishment_contact','six_harm','harm','scoped_break','disputed_break','general_break_disputed','branch_break']);
const elem=getHeavenlyStemElement;
type Activation=ReturnType<typeof reviewV11RootActivation>;
type ActivationRoot=Activation['scenarios'][number]['roots'][number];
type RootState=ActivationRoot['localState'];
type BranchContact={id:string;kind:string;positions:readonly PillarSlot[]};
type Node={slot:PillarSlot;branch:EarthlyBranch;stem:HeavenlyStem;roots:readonly HeavenlyStem[]};
const reverseCases:readonly {strong:EarthlyBranch;weak:EarthlyBranch;assist:FiveElement;forbiddenResource:FiveElement}[]=[
 {strong:'오',weak:'자',assist:'목',forbiddenResource:'금'},
 {strong:'묘',weak:'유',assist:'화',forbiddenResource:'토'},
 {strong:'인',weak:'신',assist:'화',forbiddenResource:'토'},
 {strong:'사',weak:'해',assist:'목',forbiddenResource:'금'}
];
function evaluate(r:ActivationRoot,nodes:Node[],contacts:BranchContact[],command:FiveElement,free:(slot:PillarSlot)=>boolean,valid:boolean){
 const hits=contacts.filter(c=>c.positions.includes(r.slot));
 const opponents=nodes.filter(n=>n.slot!==r.slot&&hits.some(c=>c.positions.includes(n.slot)));
 const exact=nodes.filter(n=>n.stem===r.stem&&free(n.slot));
 const polarity=nodes.filter(n=>elem(n.stem)===r.element&&n.stem!==r.stem&&free(n.slot));
 const controls=opponents.flatMap(n=>n.roots.filter(h=>elem(h)===controller[r.element]).map(h=>({id:'natal:'+n.slot+':'+h,slot:n.slot,stem:h})));
 const sameOrGeneration=opponents.every(n=>{const other=elem(principal[n.branch]);return other===r.element||other===resource[r.element]||resource[other]===r.element;});
 const independent=nodes.filter(n=>n.slot!==r.slot&&!contacts.some(c=>c.positions.includes(n.slot))&&(elem(principal[n.branch])===r.element||elem(principal[n.branch])===resource[r.element]));
 const externalControl=nodes.filter(n=>elem(n.stem)===controller[r.element]&&n.roots.includes(n.stem)&&free(n.slot));
 const favorable=['旺','相'].includes(seasonalElementPhase(command,r.element));
 let state:RootState=r.localState,rule='previous_local_state';
 let latentPreservation=false;const conditions:string[]=[],sourceIds:string[]=[];
 let reliefIds:string[]=[];
 if(valid&&state==='withheld'){
  if(hits.length&&hits.every(h=>labelOnly.has(h.kind))&&sameOrGeneration&&!controls.length&&!externalControl.length&&grade(r)!=='unclassified'&&(favorable||independent.length)){
   rule='ren_generation_or_peer_contact_without_root_control';
   conditions.push('only_nonclash_noncombination_labels','actual_principal_generation_or_peer','no_opponent_hidden_controller','no_independent_rooted_visible_controller','season_or_independent_principal_support');
   sourceIds.push(REN_LOCAL_SOURCE.id);
   reliefIds=hits.map(h=>h.id);
   if(exact.length||polarity.length)state=grade(r)==='light'?'light':'working';
   else latentPreservation=true;
  }
  const clash=hits.filter(h=>h.kind==='branch_clash'&&h.positions.length===2);
  if(state==='withheld'&&clash.length===1&&r.stem===principal[r.branch]){
   const edge=clash[0]!,other=nodes.find(n=>n.slot!==r.slot&&edge.positions.includes(n.slot));
   const model=other&&reverseCases.find(m=>(m.strong===r.branch&&m.weak===other.branch)||(m.weak===r.branch&&m.strong===other.branch));
   if(model&&other){
    const strong=nodes.find(n=>edge.positions.includes(n.slot)&&n.branch===model.strong)!;
    const weak=nodes.find(n=>edge.positions.includes(n.slot)&&n.branch===model.weak)!;
    const se=elem(principal[strong.branch]),we=elem(principal[weak.branch]);
    const extraneous=contacts.filter(c=>c.positions.some(q=>edge.positions.includes(q))&&c.id!==edge.id&&!(c.positions.every(q=>edge.positions.includes(q))&&labelOnly.has(c.kind)));
    const support=nodes.filter(n=>!edge.positions.includes(n.slot)&&!contacts.some(c=>c.positions.includes(n.slot))&&(elem(principal[n.branch])===model.assist||(elem(n.stem)===model.assist&&n.roots.includes(n.stem)&&free(n.slot))));
    const enemyResource=nodes.some(n=>elem(n.stem)===model.forbiddenResource||n.roots.some(h=>elem(h)===model.forbiddenResource));
    const enemyPeer=nodes.some(n=>!edge.positions.includes(n.slot)&&(elem(n.stem)===we||elem(principal[n.branch])===we));
    const rootedController=nodes.some(n=>!edge.positions.includes(n.slot)&&elem(n.stem)===controller[se]&&n.roots.includes(n.stem)&&free(n.slot));
    if(strong.slot==='month'&&command===se&&support.length>0&&!enemyResource&&!enemyPeer&&!rootedController&&!extraneous.length){
     rule='ren_month_command_reverse_clash';conditions.push('exact_ren_branch_pair','strong_side_is_month_branch','independent_auxiliary_root','weak_side_resource_and_peer_absent','no_other_operating_contact');sourceIds.push(REN_LOCAL_SOURCE.id);reliefIds=[edge.id];
     if(r.slot===strong.slot){if(exact.length||polarity.length)state='working';else latentPreservation=true;}
     else if(exact.length||polarity.length)state='limited';
    }
   }
  }
 }
 return {...r,renLocalState:valid?state:'withheld',renRule:valid?rule:'proof_unavailable',renLatentPreservation:latentPreservation,renConditions:conditions,renContactIds:reliefIds,renCounterRoots:controls,renSupportSlots:independent.map(n=>n.slot),renExposureSlots:exact.map(n=>n.slot),renOtherPolaritySlots:polarity.map(n=>n.slot),renSourceIds:sourceIds,model:'ren_elemental_contact' as const,originalModelState:r.localState,wholeStemFunction:'withheld' as const};
}
export function reviewV11RootContactResolution(p:PreparedExpertReading){
 const previous=reviewV11RootActivation(p),snapshot=p.person.snapshot;
 const scenarios=previous.scenarios.map((s,i)=>{
  const base=previous.previous.previous.scenarios[i]!,original=p.person.assessment.scenarios[i]!,relations=snapshot.derivedFacts.structuralRelations;
  const nodes:Node[]=slots.flatMap(slot=>{const f=snapshot.pillars[slot];return f.status==='resolved'?[{slot,branch:f.value.branch.value,stem:f.value.stem.value,roots:getHiddenStemMembership(f.value.branch.value)}]:[];});
  const valid=s.status==='resolved'&&nodes.length===4&&relations?.status==='resolved';
  const free=(slot:PillarSlot)=>relations?.status==='resolved'&&!relations.value.some(r=>r.participants.some(q=>q.pillar===slot&&q.component==='stem'));
  const command=original.pillars.month?.branch.element;
  const roots=command?s.roots.map(r=>evaluate(r,nodes,base.contacts,command,free,valid)):[];
  const paths=s.paths.map(q=>({...q,renExactAvailableIds:roots.filter(r=>r.stem===q.stem&&['working','light'].includes(r.renLocalState)).map(r=>r.id),renElementAvailableIds:roots.filter(r=>r.stem!==q.stem&&r.element===q.element&&['working','light'].includes(r.renLocalState)).map(r=>r.id),renRestrictedIds:roots.filter(r=>r.stem===q.stem&&['limited','damaged','lost'].includes(r.renLocalState)).map(r=>r.id)}));
  const stemDependencies=s.stemDependencies.map(d=>({...d,renIndependentRoots:d.rootDepthIndependent.flatMap(q=>paths.filter(x=>x.id===q.key&&free(x.slot)).map(x=>({id:x.id,exact:x.renExactAvailableIds,otherPolarity:x.renElementAvailableIds}))),renOriginalRoots:d.rootDepthMembers.flatMap(q=>paths.filter(x=>x.id===q.id).map(x=>({id:x.id,exact:x.renExactAvailableIds,restricted:x.renRestrictedIds}))),wholeTransformation:'withheld' as const}));
  const value={status:valid?'resolved':'withheld',roots,paths,stemDependencies,priorClaimId:s.claim.claimId,model:'ren_elemental_contact' as const,originalResultsReplaced:false as const,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=s.claim.upstreamClaimRefs,sourceRefs=sortedUnique([...s.claim.sourceRefs,REN_LOCAL_SOURCE.id]),factRefs=s.claim.factRefs;
  const claimId=contentId('v11_ren_root_contact',{snapshotId:snapshot.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'ren_local_root_contact'},claimType:'V11_REN_ROOT_CONTACT',subject:'exact_hidden_root_occurrence',predicate:'ren_elemental_contact_root_function',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-ren-root-contact',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-ren-root-contact',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
