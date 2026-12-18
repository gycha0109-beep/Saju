import type {EarthlyBranch,FiveElement,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {resolveMonthCommand,MONTH_COMMAND_SOURCES} from '../calculation/expert-v11-month-command.js';
import {reviewV11RootContactResolution} from './expert-v11-root-contact-resolution.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
const METHOD={id:'M-EXPERT-V11-MONTH-ROOT',version:'1.0.0-research'} as const;
const STORAGE_SOURCE={id:'SRC-V11-REN-SOLE-STORAGE-ROOT',url:'https://yayamingli.com/books/ditiansui/ch09',section:'滴天髓闡微 地支 任氏注',scope:'non-earth visible stem wholly dependent on storage root; root loss under clash without independent root'} as const;
const slots=['year','month','day','hour'] as const;
const storage:Partial<Record<EarthlyBranch,FiveElement>>={진:'수',술:'화',축:'금',미:'목'};
const controller:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const labels=new Set(['punishment','punishment_contact','self_punishment_contact','harm','six_harm','scoped_break','branch_break','general_break_disputed','disputed_break']);
export function reviewV11MonthRootEffects(p:PreparedExpertReading){
 const previous=reviewV11RootContactResolution(p),snapshot=p.person.snapshot,command=resolveMonthCommand(snapshot);
 const scenarios=previous.scenarios.map((s,i)=>{
  const original=p.person.assessment.scenarios[i]!,base=previous.previous.previous.previous.scenarios[i]!,depth=previous.previous.previous.scenarios[i]!,relations=snapshot.derivedFacts.structuralRelations;
  const nodes=slots.flatMap(slot=>{const q=snapshot.pillars[slot];return q.status==='resolved'?[{slot,stem:q.value.stem.value,branch:q.value.branch.value,element:q.value.stem.element}]:[];});
  const valid=s.status==='resolved'&&command.status==='resolved'&&relations?.status==='resolved'&&nodes.length===4;
  const free=(slot:PillarSlot)=>relations?.status==='resolved'&&!relations.value.some(r=>r.participants.some(q=>q.pillar===slot&&q.component==='stem'));
  const roots=s.roots.map(r=>{
   const prior=r.renLocalState,contacts=base.contacts.filter(q=>q.positions.includes(r.slot)),exposed=nodes.filter(q=>q.stem===r.stem&&free(q.slot)),same=nodes.filter(q=>q.stem!==r.stem&&q.element===r.element&&free(q.slot));
   const relevant=nodes.filter(q=>contacts.some(c=>c.positions.includes(q.slot))&&q.slot!==r.slot);
   const counter=s.roots.filter(q=>relevant.some(n=>n.slot===q.slot)&&q.element===controller[r.element]);
   const exposedController=nodes.filter(n=>n.element===controller[r.element]&&free(n.slot)&&s.roots.some(q=>q.stem===n.stem&&['working','light'].includes(q.renLocalState)));
   const adverse=depth.findings.filter(f=>f.state==='supported'&&f.targetStem===r.stem&&f.nodeIds.includes('natal:'+r.slot)&&['ren_exact_hidden_clash_damage','sanming_harm_local_pressure','sanming_punishment_local_pressure','ziping_chen_water_root_limitation'].includes(f.rule));
   const selected=valid&&command.status==='resolved'&&r.slot==='month'&&command.agreedElement===r.element;
   const exactCommand=selected&&command.status==='resolved'&&command.agreedExact.includes(r.stem);
   const monthQi=selected?exactCommand?'agreed_exact_command':'agreed_element_command':valid?'not_selected':'withheld';
   const blocking=contacts.filter(c=>!labels.has(c.kind));
   let localState=prior,rule='previous_local_state';
   let commandFunction='not_selected';
   const conditions:string[]=[],appliedContactIds:string[]=[];
   if(selected){
    commandFunction=blocking.length||counter.length||exposedController.length||adverse.length?'command_under_counterpressure':exposed.length||same.length?'command_exposed_without_local_control':'command_qi_without_exposure';
    if(prior==='withheld'&&commandFunction==='command_exposed_without_local_control'){
     localState='working';rule='agreed_command_visible_root_without_local_control';conditions.push('two_source_element_agreement','exact_canonical_member','free_exact_or_same_element_exposure','no_clash_combination_or_hidden_controller','no_confirmed_adverse_effect');appliedContactIds.push(...contacts.map(q=>q.id));
    }
   }
   const sole=s.roots.filter(q=>q.element===r.element);
   const clashes=contacts.filter(q=>q.kind==='branch_clash'&&q.positions.length===2);
   if(valid&&prior==='withheld'&&localState==='withheld'&&r.element!=='토'&&storage[r.branch]===r.element&&sole.length===1&&exposed.length+same.length>0&&clashes.length===1&&!selected){
    const clash=clashes[0]!,other=nodes.find(n=>n.slot!==r.slot&&clash.positions.includes(n.slot));
    const competing=base.contacts.filter(c=>c.id!==clash.id&&c.positions.some(q=>clash.positions.includes(q))&&!(labels.has(c.kind)&&c.positions.every(q=>clash.positions.includes(q))));
    if(other&&storage[other.branch]!==undefined&&!competing.length){
     localState='lost';rule='ren_sole_storage_root_clash_loss';conditions.push('sole_element_root_in_storage','visible_exact_or_same_element_stem','actual_storage_clash','no_other_competing_relation','not_agreed_month_command');appliedContactIds.push(clash.id);
    }
   }
   return {...r,monthLocalState:localState,monthRule:rule,monthQi,commandFunction,commandExposureSlots:exposed.map(q=>q.slot),commandOtherPolaritySlots:same.map(q=>q.slot),commandCounterRootIds:counter.map(q=>q.id),commandControllerSlots:exposedController.map(q=>q.slot),monthConditions:conditions,monthAppliedContactIds:appliedContactIds,monthSourceIds:rule==='ren_sole_storage_root_clash_loss'?[STORAGE_SOURCE.id]:selected?MONTH_COMMAND_SOURCES.map(q=>q.id):[],wholeStemFunction:'withheld' as const};
  });
  const paths=s.paths.map(q=>({...q,monthExactAvailableIds:roots.filter(r=>r.stem===q.stem&&['working','light'].includes(r.monthLocalState)).map(r=>r.id),monthOtherPolarityAvailableIds:roots.filter(r=>r.stem!==q.stem&&r.element===q.element&&['working','light'].includes(r.monthLocalState)).map(r=>r.id),monthRestrictedIds:roots.filter(r=>r.stem===q.stem&&['limited','damaged','lost'].includes(r.monthLocalState)).map(r=>r.id),seasonalCommandSupport:command.status==='resolved'&&q.element===command.agreedElement,wholeStemFunction:'withheld' as const}));
  const stemDependencies=s.stemDependencies.map(d=>({...d,monthIndependentRoots:d.renIndependentRoots.flatMap(q=>paths.filter(x=>x.id===q.id).map(x=>({id:x.id,exact:x.monthExactAvailableIds,otherPolarity:x.monthOtherPolarityAvailableIds,restricted:x.monthRestrictedIds}))),monthOriginalRoots:d.renOriginalRoots.flatMap(q=>paths.filter(x=>x.id===q.id).map(x=>({id:x.id,exact:x.monthExactAvailableIds,restricted:x.monthRestrictedIds}))),wholeTransformation:'withheld' as const}));
  const rootStates=(ids:readonly string[])=>roots.filter(r=>ids.includes(r.id)).map(r=>({id:r.id,state:r.monthLocalState,rule:r.monthRule,command:r.monthQi}));
  const methodLinks=depth.methodLinks.map(m=>({...m,monthRoots:rootStates(m.rootIds)}));
  const strengthLinks=depth.strengthLinks.map(m=>({...m,monthRoots:rootStates(m.roots.map(r=>r.id))}));
  const patternLinks=depth.patternLinks.map(m=>({...m,monthRoots:rootStates(m.roots.map(r=>r.id))}));
  const value={status:valid?'resolved':'withheld',command,roots,paths,stemDependencies,methodLinks,strengthLinks,patternLinks,priorClaimId:s.claim.claimId,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=s.claim.upstreamClaimRefs,sourceRefs=sortedUnique([...s.claim.sourceRefs,...MONTH_COMMAND_SOURCES.map(q=>q.id),STORAGE_SOURCE.id]),factRefs=sortedUnique([...s.claim.factRefs,'normalized.solarDate','normalized.clockTime','solarTermContext.previous','solarTermContext.next','pillars.month']);
  const claimId=contentId('v11_month_root',{snapshotId:snapshot.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'month_command_root'},claimType:'V11_MONTH_ROOT_EFFECTS',subject:'exact_hidden_root_occurrence',predicate:'source_scoped_month_command_and_storage_root',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-month-root-effects',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-month-root-effects',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
