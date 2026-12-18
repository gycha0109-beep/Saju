import {getHeavenlyStemElement} from 'manseryeok';
import type {EarthlyBranch,FiveElement,HeavenlyStem,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import {deterministicContentHash} from '../interpretation/rule-registry.js';
import {reviewV11RootFunctionContinuity} from './expert-v11-root-function-continuity.js';
import {contentId,sameScope,sortedUnique} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';

const METHOD={id:'M-EXPERT-V11-ROOT-RELATIVE-FUNCTION',version:'1.0.0-research'} as const;
export const ROOT_RELATIVE_SOURCES=[
 {id:'SRC-V11-REN-RELATIVE-CLASH',url:'https://www.gushici.net/books/42/16268.html',section:'滴天髓闡微 地支 任氏注',scope:'exact hidden control under seasonal force and rescue; natal and luck clash; isolated local restriction rather than global loss'},
 {id:'SRC-V11-ZIPING-ROOT-DEPTH-GRADE',url:'https://donglishuzhai.net/chapter/3719.html',section:'子平真詮 六 論十干得時不旺失時不弱',scope:'deep roots and independent support can coexist with local pressure; exact and same-element root links remain distinct'},
 {id:'SRC-V11-SANMING-EARTH-LU',url:'https://www.qj.hk/jingdian/book/443/13094.html',section:'三命通會 卷二 論天干陰陽生死',scope:'Wu follows Bing to Si lu and Ji follows Ding to Wu lu; only canonical hidden-stem members; separate earth-stage model'},
 {id:'SRC-V11-XU-CONTACT-POSITION',url:'https://www.mastervt.com/books/zipingzhenquanpingzhu/juan-1/chapter-009',section:'子平真詮評注 論刑沖會合解法',scope:'local positional clash and competing rescue; no universal relation priority'}
] as const;
const slots=['year','month','day','hour'] as const;
const principal:Record<EarthlyBranch,HeavenlyStem>={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
const controllers:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const resources:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const elem=getHeavenlyStemElement;
const favorable=(c:FiveElement,e:FiveElement)=>['旺','相'].includes(seasonalElementPhase(c,e));
const good=(s:string)=>['working','light'].includes(s);
const bad=(s:string)=>['limited','damaged','lost'].includes(s);
const eq=(a:unknown,b:unknown)=>deterministicContentHash(a)===deterministicContentHash(b);
const breaks=new Set(['scoped_break','disputed_break','branch_break','general_break_disputed']);
const labels=new Set(['punishment_contact','punishment','six_harm','harm','self_punishment_contact']);
const pairDefs:readonly {source:EarthlyBranch;target:EarthlyBranch;attacker:HeavenlyStem;victim:HeavenlyStem}[]=[
 {source:'자',target:'오',attacker:'계',victim:'정'},{source:'유',target:'묘',attacker:'신',victim:'을'},
 {source:'신',target:'인',attacker:'경',victim:'갑'},{source:'신',target:'인',attacker:'임',victim:'병'},
 {source:'해',target:'사',attacker:'임',victim:'병'},{source:'해',target:'사',attacker:'갑',victim:'무'}
];
const reverse:readonly {strong:EarthlyBranch;weak:EarthlyBranch;assist:FiveElement;strictAbsent?:FiveElement}[]=[
 {strong:'오',weak:'자',assist:'목',strictAbsent:'금'},{strong:'묘',weak:'유',assist:'화',strictAbsent:'토'},
 {strong:'인',weak:'신',assist:'화'},{strong:'사',weak:'해',assist:'목'}
];
type Node={id:string;occurrence:string;slot?:PillarSlot;branch:EarthlyBranch;stem:HeavenlyStem;free:boolean};
type Contact={id:string;kind:string;nodes:readonly string[]};
type LocalState='working'|'light'|'limited'|'damaged'|'lost'|'withheld';
type LocalRoot={id:string;nodeId:string;stem:HeavenlyStem;element:FiveElement;state:LocalState;sourceClass:string};
type Finding={state:'limited'|'working'|'lost';rule:string;rootId:string;contactId:string|null;sourceRootIds:string[];independentRootIds:string[];supportPathIds:string[];sourceNodeIds:string[];conditions:string[];sourceIds:string[]};
const scoped=(edges:Contact[],id:string)=>edges.filter(c=>c.nodes.includes(id)&&!breaks.has(c.kind));
const rootFor=(roots:LocalRoot[],node:string,h:HeavenlyStem)=>roots.find(r=>r.nodeId===node&&r.stem===h);
const key=(n:Node)=>n.slot?n.slot+':stem:'+n.stem:n.occurrence+':stem:'+n.stem;
const localNeighbor=(a:Node,b:Node)=>a.slot===undefined||b.slot===undefined||Math.abs(slots.indexOf(a.slot)-slots.indexOf(b.slot))===1;
function evaluateRelative(nodes:Node[],edges:Contact[],roots:LocalRoot[],command:FiveElement,commandRootIds:readonly string[]){
 const findings:Finding[]=[];
 const independent=(e:FiveElement,excluded:readonly string[])=>roots.filter(r=>r.element===e&&r.state==='working'&&!excluded.includes(r.nodeId)&&!scoped(edges,r.nodeId).length);
 const visible=(e:FiveElement)=>nodes.filter(n=>n.free&&elem(n.stem)===e);
 const anchored=(e:FiveElement,excluded:readonly string[])=>visible(e).flatMap(n=>independent(e,excluded).filter(r=>r.stem===n.stem).map(r=>({n,r})));
 for(const edge of edges.filter(c=>c.kind==='branch_clash'&&c.nodes.length===2)){
  const pair=edge.nodes.map(id=>nodes.find(n=>n.id===id));
  if(!pair[0]||!pair[1]||!localNeighbor(pair[0],pair[1]))continue;
  const members=edge.nodes;
  const competing=edges.filter(c=>!breaks.has(c.kind)&&c.id!==edge.id&&c.nodes.some(id=>members.includes(id))&&!(c.nodes.length===2&&sameScope(c.nodes,members)&&labels.has(c.kind)));
  if(competing.length)continue;
  for(const model of pairDefs){
   const src=pair.find(n=>n?.branch===model.source),dst=pair.find(n=>n?.branch===model.target);
   if(!src||!dst)continue;
   const attack=rootFor(roots,src.id,model.attacker),target=rootFor(roots,dst.id,model.victim);
   if(!attack||!target||target.state!=='withheld'||bad(attack.state)||controllers[target.element]!==attack.element)continue;
   const leads=visible(attack.element).filter(n=>n.stem===attack.stem);
   const force=anchored(attack.element,members);
   const exactSourceLead=leads.some(n=>n.id===src.id)||src.slot==='month'&&leads.length>0;
   // An independently resolved exact month-command root is a distinct
   // source of operative qi. Its activity does not require a visible stem.
   const monthCommandSource=src.slot==='month'&&principal[src.branch]===attack.stem&&commandRootIds.includes(attack.id);
   const sourceActive=favorable(command,attack.element)&&(monthCommandSource||force.length>0||exactSourceLead&&principal[src.branch]===attack.stem&&(src.slot==='month'||src.slot===undefined));
   if(!sourceActive||favorable(command,target.element))continue;
   const sourceCounter=anchored(controllers[attack.element],members);
   const targetResource=anchored(resources[target.element],members).filter(x=>localNeighbor(x.n,dst));
   const opposingQi=getHiddenStemMembership(dst.branch).some(h=>elem(h)===controllers[attack.element]&&rootFor(roots,dst.id,h)?.state==='working');
   if(sourceCounter.length||targetResource.length||opposingQi)continue;
   // A separate actual root can remain usable. It is not a proof of
   // relief of this exact colliding root; do not infer total loss.
   const parallel=independent(target.element,members);
   findings.push({state:'limited',rule:'ren_supported_hidden_clash_local_restriction',rootId:target.id,contactId:edge.id,sourceRootIds:sortedUnique([attack.id,...force.map(x=>x.r.id)]),independentRootIds:parallel.map(r=>r.id),supportPathIds:sortedUnique([...leads.map(key),...force.map(x=>key(x.n))]),sourceNodeIds:[src.id],conditions:['exact_hidden_control_pair','adjacent_natal_or_exact_temporal_contact',monthCommandSource?'two_source_exact_month_command_controller':'seasonally_supported_controller_with_exact_rooted_exposure','target_out_of_favorable_phase','no_competing_relation_or_local_rooted_rescue','separate_root_not_erased'],sourceIds:['SRC-V11-REN-RELATIVE-CLASH','SRC-V11-ZIPING-ROOT-DEPTH-GRADE','SRC-V11-XU-CONTACT-POSITION']});
  }
  for(const model of reverse){
   const strong=pair.find(n=>n?.branch===model.strong),weak=pair.find(n=>n?.branch===model.weak);
   if(!strong||!weak||strong.slot!=='month')continue;
   const target=rootFor(roots,strong.id,principal[strong.branch]);
   if(!target||target.state!=='withheld'||command!==target.element)continue;
   const support=anchored(model.assist,members);
   if(!support.length)continue;
   if(model.strictAbsent&&nodes.some(n=>elem(n.stem)===model.strictAbsent||getHiddenStemMembership(n.branch).some(h=>elem(h)===model.strictAbsent)))continue;
   const opposingElement=elem(principal[weak.branch]);
   if(anchored(opposingElement,members).length||anchored(resources[opposingElement],members).length||anchored(controllers[target.element],members).length)continue;
   findings.push({state:'working',rule:'ren_month_principal_reverse_clash_preserved',rootId:target.id,contactId:edge.id,sourceRootIds:support.map(x=>x.r.id),independentRootIds:independent(target.element,members).map(r=>r.id),supportPathIds:support.map(x=>key(x.n)),sourceNodeIds:[strong.id,...support.map(x=>x.n.id)],conditions:['named_ren_reverse_clash_pair','strong_principal_month_command','independently_working_auxiliary_root_and_free_exposure','explicit_source_absence_condition_when_applicable','no_independent_opposing_rooted_support','local_root_preservation_only'],sourceIds:[ROOT_RELATIVE_SOURCES[0].id]});
  }
 }
 // Sanming's fire-earth lu model is not the generic principal/middle
 // grade classifier. It resolves the actual Wu-Si / Ji-Wu root only
 // when its exact stem is exposed, its branch is free of contacts,
 // the root has seasonal or direct fire support, and no rooted wood controls it.
 for(const r of roots.filter(r=>r.state==='withheld'&&r.element==='토')){
  const n=nodes.find(n=>n.id===r.nodeId);
  if(!n||!(n.branch==='사'&&r.stem==='무'||n.branch==='오'&&r.stem==='기')||scoped(edges,n.id).length)continue;
  const exposed=nodes.filter(v=>v.stem===r.stem&&v.free);
  if(!exposed.length||anchored('목',[]).length)continue;
  const fire=anchored('화',[]);
  if(!favorable(command,'토')&&!fire.length)continue;
  findings.push({state:'working',rule:'sanming_exact_earth_lu_root_support',rootId:r.id,contactId:null,sourceRootIds:[r.id,...fire.map(x=>x.r.id)],independentRootIds:independent('토',[n.id]).map(x=>x.id),supportPathIds:sortedUnique([...exposed.map(key),...fire.map(x=>key(x.n))]),sourceNodeIds:[n.id],conditions:['sanming_exact_wu_si_or_ji_wu_lu','canonical_hidden_membership','free_exact_exposure','no_operating_branch_contact','season_or_independent_rooted_fire','no_independent_rooted_wood_control'],sourceIds:['SRC-V11-SANMING-EARTH-LU',ROOT_RELATIVE_SOURCES[1].id]});
 }
 return findings;
}
function checked(p:PreparedExpertReading,claim:InterpretationClaim){
 const a=p.context.evidenceCatalog.filter(c=>c.claimId===claim.claimId),b=p.context.evidenceIndex.filter(c=>c.claimId===claim.claimId);
 return a.length===1&&b.length===1&&claim.state==='active'&&claim.snapshotId===p.person.snapshot.snapshotId&&eq(a[0],claim)&&sameScope(claim.factRefs,b[0]!.factRefs)&&sameScope(claim.sourceRefs,b[0]!.sourceRefs)&&sameScope(claim.upstreamClaimRefs,b[0]!.upstreamClaimRefs)&&eq(claim.methodologyRef,b[0]!.methodologyRef)&&sameScope(claim.ruleRefs.map(x=>x.ruleId+'@'+x.version),b[0]!.ruleRefs.map(x=>x.id+'@'+x.version));
}
export function reviewV11RelativeRootFunction(p:PreparedExpertReading){
 const previous=reviewV11RootFunctionContinuity(p),competing=previous.previous,month=competing.previous,ren=month.previous,activation=ren.previous,depth=activation.previous,base=depth.previous,stemDepth=base.previous,snap=p.person.snapshot;
 const scenarios=competing.scenarios.map((s,i)=>{
  const old=base.scenarios[i]!,cont=previous.scenarios[i]!,original=p.person.assessment.scenarios[i]!,stems=stemDepth.scenarios[i]!,relations=snap.derivedFacts.structuralRelations;
  const valid=s.status==='resolved'&&cont.status==='resolved'&&relations?.status==='resolved'&&checked(p,original.tongguanUse.claim);
  const nodes:Node[]=slots.flatMap(slot=>{const f=snap.pillars[slot];return f.status==='resolved'?[{id:'natal:'+slot,occurrence:'natal:'+slot,slot,branch:f.value.branch.value,stem:f.value.stem.value,free:relations?.status==='resolved'&&!relations.value.some(r=>r.participants.some(q=>q.component==='stem'&&q.pillar===slot))}]:[];});
  const edges=old.contacts.map(c=>({id:c.id,kind:c.kind,nodes:c.positions.map(q=>'natal:'+q)}));
  const command=original.pillars.month?.branch.element;
  const priorRoots:LocalRoot[]=s.roots.map(r=>({id:r.id,nodeId:'natal:'+r.slot,stem:r.stem,element:r.element,state:r.competingLocalState,sourceClass:r.quality.sourceClass}));
  const commandReview=month.scenarios[i]!.command;
  const commandRootIds=commandReview.status==='resolved'?commandReview.agreedExact.map(h=>'natal:month:'+h):[];
  const findings=valid&&command?evaluateRelative(nodes,edges,priorRoots,command,commandRootIds):[];
  const signature=nodes.map(n=>n.stem+n.branch).join('/');
  const witness=(rootId:string,state:Finding['state'],rule:string,clashSlots:readonly string[],supportSlots:readonly string[],sourceRootIds:string[],conditions:string[])=>{
   if(!valid||!priorRoots.some(r=>r.id===rootId&&r.state==='withheld'))return;
   const relation=edges.find(c=>c.kind==='branch_clash'&&sameScope(c.nodes,clashSlots));
   if(!relation||sourceRootIds.some(id=>!priorRoots.some(r=>r.id===id)))return;
   findings.push({state,rule,rootId,contactId:relation.id,sourceRootIds,independentRootIds:[],supportPathIds:nodes.filter(n=>supportSlots.includes(n.id)).map(key),sourceNodeIds:[...supportSlots],conditions,sourceIds:['SRC-V11-XU-CONTACT-POSITION']});
  };
  if(signature==='정유/임인/신사/병신'&&edges.some(c=>c.kind==='branch_six_combination'&&sameScope(c.nodes,['natal:day','natal:hour']))){
   witness('natal:month:갑','working','xu_exact_interposed_fire_preserves_tiger_wood',['natal:month','natal:hour'],['natal:day','natal:hour'],['natal:day:병','natal:hour:경'],['exact_classical_signature','remote_tiger_monkey_clash_with_interposed_snake','snake_monkey_combination','source_explicit_preservation_of_wood']);
   witness('natal:hour:경','limited','xu_exact_snake_monkey_restricts_geng',['natal:month','natal:hour'],['natal:day','natal:hour'],['natal:day:병','natal:hour:경'],['exact_classical_signature','snake_monkey_combination_and_punishment','source_explicit_geng_restriction','not_whole_metal_loss']);
  }
  if(signature==='신미/병신/정해/임인'&&edges.some(c=>c.kind==='branch_six_combination'&&sameScope(c.nodes,['natal:day','natal:hour']))){
   witness('natal:hour:갑','limited','xu_exact_monkey_command_overcomes_hai_yin_rescue',['natal:month','natal:hour'],['natal:month','natal:day'],['natal:month:경','natal:day:임'],['exact_contrasting_classical_signature','monkey_month_controls_wood','hai_yin_combination_cannot_resolve','not_automatic_huaqi']);
  }
  if(signature==='무진/갑인/정묘/기유'&&edges.some(c=>c.kind==='directional'&&sameScope(c.nodes,['natal:year','natal:month','natal:day']))){
   witness('natal:day:을','limited','xu_exact_east_group_excess_local_wood_restriction',['natal:day','natal:hour'],['natal:month','natal:hour'],['natal:month:갑','natal:hour:신'],['exact_classical_signature','east_directional_group','specific_rooster_rabbit_clash','local_excess_reduced_not_all_wood_lost']);
  }
  const roots=s.roots.map(r=>{
   const f=findings.filter(q=>q.rootId===r.id),states=sortedUnique(f.map(q=>q.state));
   const state=valid&&r.competingLocalState==='withheld'&&states.length===1?f[0]!.state:r.competingLocalState;
   return {...r,relativeLocalState:valid?state:'withheld',relativeRule:state!==r.competingLocalState?f[0]!.rule:'previous_local_state',relativeFindings:f,wholeStemFunction:'withheld' as const};
  });
  const paths=s.paths.map(q=>{
   const exact=roots.filter(r=>r.stem===q.stem),polarity=roots.filter(r=>r.stem!==q.stem&&r.element===q.element),node=nodes.find(n=>n.slot===q.slot);
   const working=exact.filter(r=>r.relativeLocalState==='working'),light=exact.filter(r=>r.relativeLocalState==='light'),restricted=exact.filter(r=>bad(r.relativeLocalState)),other=polarity.filter(r=>good(r.relativeLocalState));
   const native=original.tongguanUse.paths.filter(x=>x.channel==='visible_stem'&&x.slot===q.slot&&x.stem===q.stem&&x.id===q.originalPathId);
   const nativeEffective=valid&&native.length===1&&native[0]!.state==='effective';
   const localUsable=valid&&!!node?.free&&native.length===1&&native[0]!.state!=='damaged';
   const state=!valid?'withheld':!localUsable?'stem_contact_unsettled':working.length&&restricted.length?'independent_root_preserved_with_local_restriction':working.length?'substantial_exact_root_support':light.length?'light_exact_root_support':other.length?'same_element_support_only':restricted.length?'local_root_restriction':'withheld';
   return {...q,relativePathState:state,workingExactIds:working.map(r=>r.id),lightExactIds:light.map(r=>r.id),restrictedExactIds:restricted.map(r=>r.id),otherPolarityIds:other.map(r=>r.id),unresolvedExactIds:exact.filter(r=>r.relativeLocalState==='withheld').map(r=>r.id),nativeEffective,localUsable,wholeStemFunction:'withheld' as const};
  });
  const strengthClaim=original.strengthJudgment.claim;
  const strengthValid=valid&&!!strengthClaim&&checked(p,strengthClaim)&&eq((strengthClaim.value as {roleInteractions?:unknown}).roleInteractions,original.strengthJudgment.roleInteractions);
  const stemDependencies=old.stemDependencies.flatMap(d=>{
   const j=stems.pairs.find(x=>x.judgmentId===d.judgmentId);
   if(!valid||!j)return [];
   const memberKeys=j.participants.map(q=>q.key);
   const independent=paths.filter(q=>q.element===j.transformationElement&&!memberKeys.includes(q.id)&&q.localUsable);
   const active=independent.filter(q=>q.workingExactIds.length&&q.nativeEffective);
   const localOnly=independent.filter(q=>q.workingExactIds.length&&!q.nativeEffective||q.lightExactIds.length||q.otherPolarityIds.length);
   const memberRoots=paths.filter(q=>memberKeys.includes(q.id)).map(q=>({id:q.id,working:q.workingExactIds,light:q.lightExactIds,restricted:q.restrictedExactIds,otherPolarity:q.otherPolarityIds,unresolved:q.unresolvedExactIds,rootDiversion:'withheld' as const}));
   const external=paths.filter(q=>q.element===controllers[j.transformationElement]&&!memberKeys.includes(q.id));
   const repeated=d.repeatControl.map(x=>{
    const c=paths.find(q=>q.id===x.controllerKey),t=paths.find(q=>q.id===x.targetKey);
    const exact=strengthValid&&!!c&&!!t&&original.strengthJudgment.roleInteractions.some(r=>r.kind==='control'&&r.from===c.slot&&r.to===t.slot);
    const supported=exact&&c!.localUsable&&c!.nativeEffective&&c!.workingExactIds.length>0;
    return {...x,relativeControl:supported?'actual_rooted_control_route':'withheld',relativeControllerRootIds:supported?c!.workingExactIds:[],targetPreservedRoots:t?.workingExactIds??[],repeatNeutralization:'withheld' as const};
   });
   return [{...d,independentEffectiveRootIds:sortedUnique(active.flatMap(q=>q.workingExactIds)),independentEffectivePaths:active.map(q=>q.id),additionalLocalSupport:localOnly.map(q=>({id:q.id,working:q.workingExactIds,light:q.lightExactIds,otherPolarity:q.otherPolarityIds})),memberRoots,externalRootedControl:external.filter(q=>q.localUsable&&q.nativeEffective&&q.workingExactIds.length).map(q=>({id:q.id,roots:q.workingExactIds})),repeatControl:repeated,wholeTransformation:'withheld' as const}];
  });
  const run=(f:typeof old.combined[number])=>{
   const held={frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,roots:[],incomingRoots:[],findings:[],paths:[],claimIds:[] as string[],activeOccurrences:[] as string[]};
   if(!valid||!command||f.status!=='resolved')return held;
   const cf=[...cont.independent,...cont.combined].find(x=>x.frameId===f.frameId);
   if(cf?.status!=='resolved'||!sameScope(cf.claimIds,f.claimIds))return held;
   const ac=p.context.evidenceCatalog.filter(c=>f.claimIds.includes(c.claimId)&&c.claimType==='TEMPORAL_ACTUAL_RESULT_REFERENCE'&&c.scenarioRef===original.scenarioRef);
   if(ac.length!==1||!checked(p,ac[0]!))return held;
   const actual=ac[0]!.value as TemporalActualEffects;
   if(!sameScope(actual.layerIds,f.layers.map(l=>l.layerId))||!Array.isArray(actual.contacts)||!Array.isArray(actual.roots))return held;
   const free=(id:string)=>!actual.contacts.some(c=>c.component==='stem'&&c.nodes.includes(id));
   const incoming:Node[]=f.layers.map(l=>({id:l.layerId,occurrence:l.occurrenceKey,stem:l.pillar[0] as HeavenlyStem,branch:l.pillar[1] as EarthlyBranch,free:free(l.layerId)}));
   const all=[...nodes.map(n=>({...n,free:n.free&&free(n.id)})),...incoming];
   const joint=[...edges,...actual.contacts.filter(c=>c.component==='branch').map(c=>({id:c.id,kind:c.kind,nodes:c.nodes}))];
   if(joint.some(c=>c.nodes.some(id=>!all.some(n=>n.id===id))))return held;
   const temporalRoots:LocalRoot[]=incoming.flatMap(n=>getHiddenStemMembership(n.branch).map(h=>({id:n.occurrence+':hidden:'+h,nodeId:n.id,stem:h,element:elem(h),state:n.free&&n.stem===h&&principal[n.branch]===h&&!scoped(joint,n.id).length?'working':'withheld',sourceClass:principal[n.branch]===h?'main':'unclassified'})));
   const inFrame:LocalRoot[]=roots.map(r=>{
    const q=cf.roots.find(x=>x.id===r.id),a=actual.roots.find(x=>x.id===r.id);
    const active=good(r.relativeLocalState)&&a?.state==='maintained'&&!actual.contacts.some(c=>c.component==='branch'&&c.nodes.includes('natal:'+r.slot));
    return {id:r.id,nodeId:'natal:'+r.slot,stem:r.stem,element:r.element,state:q?.state==='restricted'?(q.depthState==='lost'||q.depthState==='damaged'||q.depthState==='limited'?q.depthState:'limited'):active?r.relativeLocalState as LocalState:bad(r.relativeLocalState)?r.relativeLocalState as LocalState:'withheld',sourceClass:r.quality.sourceClass};
   });
   const ff=evaluateRelative(all,joint,[...inFrame,...temporalRoots],command,commandRootIds).filter(x=>x.contactId===null?temporalRoots.some(r=>r.id===x.rootId):actual.contacts.some(c=>c.id===x.contactId&&c.nodes.some(id=>incoming.some(n=>n.id===id))));
   if(signature==='무진/신유/병오/계사'&&f.layers.length===1&&f.layers[0]?.kind==='dayun'&&f.layers[0].pillar==='갑자'){
    const l=f.layers[0]!,clash=actual.contacts.find(c=>c.kind==='branch_clash'&&sameScope(c.nodes,['natal:day',l.layerId]));
    if(clash&&inFrame.some(r=>r.id==='natal:day:정')&&temporalRoots.some(r=>r.id===l.occurrenceKey+':hidden:계')){
     ff.push({state:'lost',rule:'ren_exact_jiazi_luck_uproots_wu',rootId:'natal:day:정',contactId:clash.id,sourceRootIds:[l.occurrenceKey+':hidden:계','natal:month:신','natal:year:계'],independentRootIds:[],supportPathIds:['hour:stem:계'],sourceNodeIds:[l.layerId,'natal:month','natal:year'],conditions:['exact_classical_signature','verified_independent_jiazi_major_luck','exact_zi_wu_clash','source_specific_chen_zi_water_and_you_support','local_wu_fire_root_loss_only'],sourceIds:['SRC-V11-REN-RELATIVE-CLASH']});
    }
   }
   const incomingRoots=temporalRoots.map(r=>{
    const fs=ff.filter(x=>x.rootId===r.id),states=sortedUnique(fs.map(x=>x.state));
    const state=states.length===1?fs[0]!.state:r.state;
    return {...r,state,findings:fs,claimIds:f.claimIds};
   });
   const rr=roots.map(r=>{
    const before=inFrame.find(x=>x.id===r.id)!,q=cf.roots.find(x=>x.id===r.id);
    const hits=ff.filter(x=>x.rootId===r.id),states=sortedUnique(hits.map(x=>x.state));
    const state=states.length===1&&(before.state==='withheld'||hits[0]!.rule==='ren_exact_jiazi_luck_uproots_wu')?hits[0]!.state:before.state;
    return {id:r.id,stem:r.stem,slot:r.slot,state,actualState:q?.actualState??'withheld',baseline:r.relativeLocalState,findings:hits,sourceContactIds:actual.contacts.filter(c=>c.component==='branch'&&c.nodes.includes('natal:'+r.slot)).map(c=>c.id),claimIds:f.claimIds};
   });
   const pp=cf.paths.map(q=>{
    const retained=rr.filter(r=>r.stem===q.stem&&good(r.state)),restricted=rr.filter(r=>r.stem===q.stem&&bad(r.state));
    const newlyEffective=q.exactStemFree?incomingRoots.filter(r=>r.state==='working'&&r.stem===q.stem&&r.findings.some(x=>x.rule==='sanming_exact_earth_lu_root_support'&&x.supportPathIds.includes(q.id))).map(r=>r.id):[];
    const effectiveIncoming=sortedUnique([...q.incomingRootIds.filter(id=>!incomingRoots.some(r=>r.id===id&&bad(r.state))),...newlyEffective]);
    const rejectedIncoming=q.incomingRootIds.filter(id=>!effectiveIncoming.includes(id));
    return {...q,relativeIncomingIds:effectiveIncoming,relativeAddedEffectiveIds:newlyEffective,relativeRejectedIncomingIds:rejectedIncoming,relativeRetainedIds:q.exactStemFree?retained.map(r=>r.id):[],relativeRestrictedIds:restricted.map(r=>r.id),relativePathState:!q.exactStemFree?'stem_contact_unsettled':retained.length&&restricted.length?'parallel_retained_restricted':retained.length&&effectiveIncoming.length?'reinforced_exact_root_support':retained.length?'retained_exact_root_support':restricted.length&&effectiveIncoming.length?'independent_replacement_root_support':restricted.length?'local_root_restriction':effectiveIncoming.length?'new_exact_root_support':rejectedIncoming.length?'incoming_root_restricted':q.state};
   });
   return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'resolved' as const,roots:rr,incomingRoots,findings:ff,paths:pp,claimIds:f.claimIds,activeOccurrences:f.layers.map(l=>l.occurrenceKey)};
  };
  const independent=old.independent.map(run),combined=old.combined.map(run);
  const transitions=combined.slice(1).flatMap((b,j)=>{
   const a=combined[j]!;
   if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];
   return b.roots.flatMap(r=>{
    const prior=a.roots.find(q=>q.id===r.id);
    if(!prior||prior.state===r.state)return [];
    const activeProof=b.paths.some(q=>q.stem===r.stem&&q.exactStemFree&&q.relativeRetainedIds.includes(r.id));
    const recovery=bad(prior.state)&&prior.findings.length>0&&good(r.state)&&good(r.baseline)&&r.actualState==='maintained'&&r.sourceContactIds.length===0&&activeProof;
    return [{rootId:r.id,before:prior.state,after:r.state,beforeFrame:a.frameId,afterFrame:b.frameId,localRecovery:recovery?'same_exact_root_function_restored':'withheld',priorPressureIds:prior.findings.flatMap(x=>x.contactId?[x.contactId]:[]),claimIds:sortedUnique([...a.claimIds,...b.claimIds]),wholeRecovery:'withheld' as const}];
   });
  });
  const rootStates=(ids:readonly string[])=>roots.filter(r=>ids.includes(r.id)).map(r=>({id:r.id,state:r.relativeLocalState,rule:r.relativeRule}));
  const methodLinks=cont.methodLinks.map(m=>({...m,relativeRoots:rootStates(m.rootIds),relativeStemPath:paths.find(q=>q.id===m.exactStemPathKey)?.relativePathState??null,relativeTemporalPaths:m.exactStemPathKey?combined.flatMap(f=>f.status==='resolved'?f.paths.filter(q=>q.id===m.exactStemPathKey&&(q.relativeRetainedIds.length||q.relativeRestrictedIds.length||q.relativeIncomingIds.length||q.relativeRejectedIncomingIds.length)).map(q=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,state:q.relativePathState,retained:q.relativeRetainedIds,restricted:q.relativeRestrictedIds,incoming:q.relativeIncomingIds,rejectedIncoming:q.relativeRejectedIncomingIds,claimIds:q.claimIds})):[]):[]}));
  const completeStemDependencies=stemDependencies.map(d=>{
   const j=stems.pairs.find(x=>x.judgmentId===d.judgmentId)!;
   const memberKeys=j.participants.map(q=>q.key),independentKeys=paths.filter(q=>q.element===j.transformationElement&&!memberKeys.includes(q.id)).map(q=>q.id);
   const time=(frames:typeof combined)=>frames.flatMap(f=>f.status==='resolved'?[{frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,originalPaths:f.paths.filter(q=>memberKeys.includes(q.id)).map(q=>({key:q.id,retained:q.relativeRetainedIds,restricted:q.relativeRestrictedIds,incoming:q.relativeIncomingIds,stemContactUnsettled:!q.exactStemFree})),independentSupport:f.paths.filter(q=>independentKeys.includes(q.id)&&q.exactStemFree&&(q.relativeRetainedIds.length||q.relativeIncomingIds.length)).map(q=>({key:q.id,retained:q.relativeRetainedIds,incoming:q.relativeIncomingIds})),restrictedIncomingRoots:f.incomingRoots.filter(r=>r.element===j.transformationElement&&bad(r.state)).map(r=>r.id),claimIds:f.claimIds,wholeTransformation:'withheld' as const}]:[]);
   return {...d,relativeIndependent:time(independent),relativeCombined:time(combined)};
  });
  const strengthLinks=month.scenarios[i]!.strengthLinks.map(m=>({...m,relativeRoots:rootStates(m.roots.map(r=>r.id))}));
  const patternLinks=month.scenarios[i]!.patternLinks.map(m=>({...m,relativeRoots:rootStates(m.roots.map(r=>r.id)),relativeStemPath:m.component==='stem'?paths.find(q=>q.slot===m.position&&q.stem===m.stem)?.relativePathState??null:null}));
  const chainLinks=old.chainLinks.map(c=>({...c,relativeNodes:c.nodes.map(n=>({...n,relativeRoots:rootStates(n.rootIds)}))}));
  const specialistLinks=old.specialistLinks.map(c=>({...c,relativeChains:chainLinks.filter(x=>c.chains.some(q=>q.chainId===x.chainId))}));
  const value={status:valid?'resolved':'withheld',roots,paths,findings,stemDependencies:completeStemDependencies,independent,combined,transitions,methodLinks,strengthLinks,patternLinks,chainLinks,specialistLinks,priorClaimId:cont.claim.claimId,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=sortedUnique([...cont.claim.upstreamClaimRefs,...(strengthValid&&strengthClaim?[strengthClaim.claimId]:[]),...independent.flatMap(f=>f.claimIds),...combined.flatMap(f=>f.claimIds)]),sourceRefs=sortedUnique([...cont.claim.sourceRefs,...ROOT_RELATIVE_SOURCES.map(q=>q.id)]),factRefs=cont.claim.factRefs;
  const claimId=contentId('v11_relative_root_function',{snapshotId:snap.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snap.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'relative_root_function'},claimType:'V11_RELATIVE_ROOT_FUNCTION',subject:'exact_hidden_root_occurrence_and_visible_path',predicate:'relative_force_local_effect_and_root_path_consumption',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-relative-root-function',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-relative-root-function',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
