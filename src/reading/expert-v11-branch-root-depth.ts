import {getHeavenlyStemElement} from 'manseryeok';
import type {EarthlyBranch,FiveElement,HeavenlyStem,PillarSlot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import {reviewV11BranchRoots} from './expert-v11-branch-roots.js';
import {assessNatalClashRootEffects} from '../interpretation/natal-clash-root-effect.js';
import {deriveGeneralNatalSourceScopedBranchBreakCandidates} from '../research/general-natal-source-scoped-branch-break.js';
import type {PillarFact} from '../contracts/calculation.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import {contentId,sameScope,sortedUnique} from './expert-temporal-final-relations.js';
import {deterministicContentHash} from '../interpretation/rule-registry.js';

export const ROOT_DEPTH_SOURCES=[
 {id:'SRC-V11-ROOT-DEPTH-ZIPING-STORAGE',url:'https://book.taiyi.me/命/子平推命/子平真诠(上)',section:'子平真詮 論墓庫刑沖之說 原文及徐注',scope:'same-earth storage clash movement versus water-root damage in Chen month; no universal opening'},
 {id:'SRC-V11-ROOT-DEPTH-SANMING-BREAK',url:'https://wk.100ke.info/zh-hant/三命通會_(四庫全書本)/卷03',section:'三命通會 卷三 破煞',scope:'source-scoped break-sha membership, not direct root destruction'},
 {id:'SRC-V11-ROOT-DEPTH-SANMING-HARM-PUNISHMENT',url:'https://zh.wikisource.org/zh-hant/三命通會/卷二#論三刑',section:'三命通會 卷二 論六害、論三刑',scope:'source-specific directional hidden controls; local pressure under actual seasonal support, not total destruction'},
 {id:'SRC-V11-ROOT-DEPTH-XU-SIX',url:'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-2',section:'子平真詮評注 會合化氣 徐注',scope:'six-combination requires support from visible stems; independent bounded output root support, no automatic root conversion'},
 {id:'SRC-V11-ROOT-DEPTH-REN-CLASH',url:'https://guoxue3000.com/tw/books/378/chapters/11',section:'滴天髓闡微 地支 任氏曰',scope:'actual hidden stem control in four non-storage clashes; season and contrary support change relative force'},
 {id:'SRC-V11-ROOT-DEPTH-ZIPING-RELIEF',url:'https://www.tianyashuku.com/yijing/9643/814108.html',section:'子平真詮 七 論刑沖會合解法',scope:'local combination relief and competing relation counterexamples; no universal precedence'},
 {id:'SRC-V11-ROOT-DEPTH-REN-GROUP',url:'https://zh.wikisource.org/wiki/滴天髓闡微#十一、方局',section:'滴天髓闡微 方局 任氏曰',scope:'complete directional and triple groups, rooted output element; no automatic diversion'},
 {id:'SRC-V11-ROOT-DEPTH-XU-ROOT',url:'https://www.scribd.com/document/783164565/子平真诠评注-徐乐吾',section:'子平真詮評注 六 徐注',scope:'root and exposure separately; all visible stems, not just day master; same-element and exact stem distinct'},
 {id:'SRC-V11-ROOT-DEPTH-ZIPING-ROOT',url:'https://www.zhaosir.online/Books/BookChapterDetail.aspx?did=263',section:'子平真詮 六 論十干得時不旺失時不弱',scope:'heavy and light roots, no automatic storage opening; actual season alone is insufficient'}
] as const;
const SOURCE=Object.fromEntries(ROOT_DEPTH_SOURCES.map(s=>[s.id,s.id]));
const CLASH='SRC-V11-ROOT-DEPTH-REN-CLASH',RELIEF='SRC-V11-ROOT-DEPTH-ZIPING-RELIEF',GROUP='SRC-V11-ROOT-DEPTH-REN-GROUP',ROOT='SRC-V11-ROOT-DEPTH-ZIPING-ROOT',XU='SRC-V11-ROOT-DEPTH-XU-ROOT';
const METHOD={id:'M-EXPERT-V11-BRANCH-ROOT-DEPTH',version:'2.0.0-research'} as const;
const slots=['year','month','day','hour'] as const;
type Base=ReturnType<typeof reviewV11BranchRoots>;
type Scenario=Base['scenarios'][number];
type PreparedScenario=PreparedExpertReading['person']['assessment']['scenarios'][number];
type Root=Scenario['roots'][number];
type Frame=Extract<Scenario['combined'][number],{status:'resolved'}>;
type Node={id:string;slot?:PillarSlot;stem:HeavenlyStem;branch:EarthlyBranch;roots:readonly HeavenlyStem[];stemFree:boolean};
type Edge={kind:string;nodes:readonly string[];ids:readonly string[];sources:readonly string[]};
type State='working'|'light'|'limited'|'damaged'|'lost'|'withheld';
type Finding={state:'supported'|'opposed'|'withheld';rule:string;edgeIds:readonly string[];nodeIds:readonly string[];sourceIds:readonly string[];conditions:readonly string[];counterIds:readonly string[];targetStem?:HeavenlyStem};
const controllers:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const resources:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const principal:Record<EarthlyBranch,HeavenlyStem>={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
const elem=getHeavenlyStemElement;
const phase=(command:FiveElement,e:FiveElement)=>seasonalElementPhase(command,e);
const favorable=(command:FiveElement,e:FiveElement)=>['旺','相'].includes(phase(command,e));
const eq=(a:unknown,b:unknown)=>deterministicContentHash(a)===deterministicContentHash(b);
const groups:Record<string,FiveElement>=Object.fromEntries([
 ['해묘미','목'],['인오술','화'],['사유축','금'],['신자진','수'],
 ['인묘진','목'],['사오미','화'],['신유술','금'],['해자축','수']
].map(([s,e])=>[[...s!].sort().join(''),e])) as Record<string,FiveElement>;
const pairTargets:Record<string,readonly (readonly [HeavenlyStem,HeavenlyStem])[]> = {
 '오자':[['계','정']], '묘유':[['신','을']], '신인':[['경','갑'],['임','병']], '사해':[['임','병'],['갑','무']]
};
const harmTargets:readonly (readonly [EarthlyBranch,HeavenlyStem,EarthlyBranch,HeavenlyStem])[]=[['미','기','자','계'],['오','정','축','신'],['묘','을','진','무']];
const punishmentTargets:readonly (readonly [EarthlyBranch,HeavenlyStem,EarthlyBranch,HeavenlyStem])[]=[['인','갑','사','무'],['사','병','신','경'],['신','경','인','갑'],['축','계','술','정'],['미','정','축','신'],['술','신','미','을']];
const sixElements:Record<string,FiveElement>={'자축':'토','인해':'목','묘술':'화','유진':'금','사신':'수'};
const normalizeKind=(k:string)=>k==='three_combination'?'branch_three_combination':k==='directional'?'directional_group':k==='punishment_contact'?'punishment':k==='six_harm'?'harm':k==='disputed_break'?'general_break_disputed':k==='branch_break'?'scoped_break':k;
function normalize(edges:Edge[]){
 const m=new Map<string,Edge>();
 for(const e of edges){const nodes=sortedUnique(e.nodes),kind=normalizeKind(e.kind),k=kind+'|'+nodes.join('|'),old=m.get(k);m.set(k,{kind,nodes,ids:sortedUnique([...(old?.ids??[]),...e.ids]),sources:sortedUnique([...(old?.sources??[]),...e.sources])});}
 return [...m.values()];
}
const touching=(edges:readonly Edge[],id:string)=>edges.filter(e=>e.nodes.includes(id));
const isBreak=(e:Edge)=>e.kind==='scoped_break'||e.kind==='general_break_disputed';
const sameEdge=(a:Edge,b:Edge)=>a.kind===b.kind&&sameScope(a.nodes,b.nodes);
const isGroup=(e:Edge)=>e.kind==='branch_three_combination'||e.kind==='directional_group';
const isRelief=(e:Edge)=>e.kind==='branch_six_combination'||e.kind==='branch_three_combination';
const isClash=(e:Edge)=>e.kind==='branch_clash';
const harmful=(e:Edge)=>isClash(e)||e.kind==='punishment'||e.kind==='self_punishment_contact';
function validOriginal(p:PreparedExpertReading,s:PreparedScenario){
 const c=s.tongguanUse.claim;
 const cc=p.context.evidenceCatalog.filter(x=>x.claimId===c.claimId),ii=p.context.evidenceIndex.filter(x=>x.claimId===c.claimId);
 const a=cc[0],b=ii[0];
 return cc.length===1&&ii.length===1&&!!a&&!!b&&a.state==='active'&&a.snapshotId===p.person.snapshot.snapshotId&&a.scenarioRef===s.scenarioRef&&eq(a,c)&&eq((a.value as {paths:unknown}).paths,s.tongguanUse.paths)&&sameScope(a.factRefs,b.factRefs)&&sameScope(a.sourceRefs,b.sourceRefs)&&sameScope(a.upstreamClaimRefs,b.upstreamClaimRefs)&&eq(a.methodologyRef,b.methodologyRef)&&sameScope(a.ruleRefs.map(r=>r.ruleId+'@'+r.version),b.ruleRefs.map(r=>r.id+'@'+r.version));
}
function canonicalEffectsMatch(p:PreparedExpertReading,s:PreparedScenario){
 const d=p.person.snapshot.derivedFacts,settlement=d.stemInteractionSettlements;
 if(d.structuralRelations?.status!=='resolved'||!eq(s.rootRelation.relationCandidates,d.structuralRelations.value)||!slots.every(q=>!!s.pillars[q]))return false;
 const pillars=s.pillars as Record<PillarSlot,PillarFact>;
 return eq(assessNatalClashRootEffects(pillars,s.rootRelation,deriveGeneralNatalSourceScopedBranchBreakCandidates(pillars),s.bureauClash?.report,settlement?.status==='resolved'?settlement.value:[]),s.clashRootEffects);
}
function natalGraph(s:PreparedScenario,b:Scenario,p:PreparedExpertReading){
 const d=p.person.snapshot.derivedFacts.structuralRelations;
 const stemFree=(slot:PillarSlot)=>d?.status==='resolved'&&!d.value.some(r=>r.participants.some(x=>x.component==='stem'&&x.pillar===slot));
 const nodes:Node[]=slots.flatMap(slot=>{const p=s.pillars[slot];return p?[{id:'natal:'+slot,slot,stem:p.stem.value,branch:p.branch.value,roots:getHiddenStemMembership(p.branch.value),stemFree:stemFree(slot)}]:[];});
 const edges=normalize(b.contacts.map(c=>({kind:c.kind,nodes:c.positions.map(q=>'natal:'+q),ids:[c.id],sources:c.sources})));
 return {nodes,edges};
}
function rootedExposures(nodes:Node[],e:FiveElement,edges:Edge[],excluded:readonly string[]=[]){
 return nodes.filter(n=>!excluded.includes(n.id)&&n.stemFree&&elem(n.stem)===e&&nodes.some(q=>!excluded.includes(q.id)&&q.roots.includes(n.stem)&&touching(edges,q.id).length===0));
}
function evaluateContacts(nodes:Node[],allEdges:Edge[],command:FiveElement){
 const edges=allEdges.filter(e=>!isBreak(e));
 const result:Finding[]=allEdges.filter(isBreak).map(e=>({state:'supported',rule:e.kind==='scoped_break'?'sanming_break_membership_no_root_destruction':'modern_break_disputed_in_sanming_model',edgeIds:e.ids,nodeIds:e.nodes,sourceIds:['SRC-V11-ROOT-DEPTH-SANMING-BREAK'],conditions:['source_specific_membership_only','no_root_destruction_inferred'],counterIds:[]}));
 const find=(id:string)=>nodes.find(n=>n.id===id)!;
 for(const e of edges.filter(harmful)){
  if(e.nodes.length!==2)continue;
  const alternatives=edges.filter(x=>isRelief(x)&&x.nodes.some(id=>e.nodes.includes(id))&&!e.nodes.every(id=>x.nodes.includes(id)));
  for(const x of alternatives){
   const union=sortedUnique([...e.nodes,...x.nodes]);
   const other=edges.filter(q=>q.nodes.some(id=>union.includes(id))&&!sameEdge(q,e)&&!sameEdge(q,x));
   const inherent=other.filter(q=>q.kind==='harm'&&q.nodes.every(id=>union.includes(id))&&q.nodes.some(id=>e.nodes.includes(id)&&!x.nodes.includes(id))&&q.nodes.some(id=>x.nodes.includes(id)&&!e.nodes.includes(id)));
   const competing=other.filter(q=>!inherent.includes(q));
   const supported=alternatives.length===1&&competing.length===0;
   result.push({state:supported?'supported':'withheld',rule:'isolated_combination_relief',edgeIds:sortedUnique([...e.ids,...x.ids]),nodeIds:union,sourceIds:[RELIEF],conditions:['exact_clash_or_punishment','complete_combination','one_relief_route','no_competing_other_relation','inherent_harm_not_erased'],counterIds:sortedUnique([...competing.flatMap(q=>q.ids),...inherent.flatMap(q=>q.ids)])});
  }
 }
 for(const e of edges.filter(isGroup)){
  const element=groups[e.nodes.map(id=>find(id).branch).sort().join('')];
  if(e.nodes.length!==3||!element)continue;
  const leads=nodes.filter(n=>n.stemFree&&elem(n.stem)===element&&e.nodes.some(id=>find(id).roots.includes(n.stem)));
  const pressure=nodes.filter(n=>elem(n.stem)===controllers[element]);
  const touchingOther=edges.filter(q=>!sameEdge(e,q)&&q.nodes.some(id=>e.nodes.includes(id)));
  const sameFamily=touchingOther.filter(q=>q.kind===e.kind&&q.nodes.map(id=>find(id).branch).sort().join('')===e.nodes.map(id=>find(id).branch).sort().join(''));
  const intrinsicContacts=touchingOther.filter(q=>q.nodes.every(id=>e.nodes.includes(id))&&!isGroup(q)||sameFamily.includes(q));
  const competing=touchingOther.filter(q=>!intrinsicContacts.includes(q));
  const supported=favorable(command,element)&&leads.length>0&&pressure.length===0&&competing.length===0;
  result.push({state:supported?'supported':'withheld',rule:e.kind==='directional_group'?'complete_directional_root_support':'complete_triple_root_support',edgeIds:e.ids,nodeIds:e.nodes,sourceIds:[GROUP],conditions:['complete_three_distinct_members','seasonal_support','rooted_visible_lead','no_external_competing_contact','internal_contacts_preserved','no_exposed_controller'],counterIds:[...competing.flatMap(q=>q.ids),...intrinsicContacts.flatMap(q=>q.ids),...pressure.map(n=>n.id)]});
 }
 for(const e of edges.filter(q=>q.kind==='branch_six_combination')){
  const element=sixElements[e.nodes.map(id=>find(id).branch).sort().join('')];
  if(e.nodes.length!==2||!element)continue;
  const leads=nodes.filter(n=>n.stemFree&&elem(n.stem)===element&&e.nodes.some(id=>find(id).roots.includes(n.stem)));
  const competing=edges.filter(q=>!sameEdge(q,e)&&q.nodes.some(id=>e.nodes.includes(id)));
  const pressure=nodes.filter(n=>elem(n.stem)===controllers[element]);
  result.push({state:favorable(command,element)&&leads.length>0&&!competing.length&&!pressure.length?'supported':'withheld',rule:'six_combination_output_root_support',edgeIds:e.ids,nodeIds:e.nodes,sourceIds:['SRC-V11-ROOT-DEPTH-XU-SIX'],conditions:['source_pair_output_element','same_element_free_visible_lead_with_exact_root','season_support','no_competing_contact_or_exposed_controller'],counterIds:[...competing.flatMap(q=>q.ids),...pressure.map(n=>n.id)]});
 }
 for(const e of edges.filter(x=>x.kind==='harm'||x.kind==='punishment')){
  if(e.nodes.length!==2)continue;
  const targets=e.kind==='harm'?harmTargets:punishmentTargets;
  for(const [sourceBranch,attacker,targetBranch,victim] of targets){
   const src=e.nodes.map(find).find(n=>n.branch===sourceBranch&&n.roots.includes(attacker)),dst=e.nodes.map(find).find(n=>n.branch===targetBranch&&n.roots.includes(victim));
   if(!src||!dst)continue;
   const se=elem(attacker),ve=elem(victim);
   if(controllers[ve]!==se)continue;
   const opposite=edges.filter(q=>!sameEdge(e,q)&&q.nodes.some(id=>e.nodes.includes(id)));
   const aligned=opposite.filter(q=>sameScope(q.nodes,e.nodes)&&(q.kind==='harm'||q.kind==='punishment')&&(q.kind==='harm'?harmTargets:punishmentTargets).some(t=>t[0]===sourceBranch&&t[1]===attacker&&t[2]===targetBranch&&t[3]===victim));
   const compatible=opposite.filter(q=>sameScope(q.nodes,e.nodes)&&(q.kind==='harm'&&e.kind==='punishment'||q.kind==='punishment'&&e.kind==='harm'||q.kind==='branch_clash'&&sourceBranch==='신'&&targetBranch==='인'));
   const external=opposite.filter(q=>!aligned.includes(q)&&!compatible.includes(q));
   const sourceRooted=principal[src.branch]===attacker||nodes.some(n=>n.stemFree&&n.stem===attacker);
   const counter=nodes.filter(n=>!e.nodes.includes(n.id)&&(elem(principal[n.branch])===ve||elem(principal[n.branch])===resources[ve]));
   const rootedCounter=rootedExposures(nodes,controllers[se],edges,e.nodes);
   const supported=sourceRooted&&command===se&&!favorable(command,ve)&&external.length===0&&counter.length===0&&rootedCounter.length===0;
   result.push({state:supported?'supported':'withheld',rule:e.kind==='harm'?'sanming_harm_local_pressure':'sanming_punishment_local_pressure',edgeIds:sortedUnique([...e.ids,...aligned.flatMap(x=>x.ids),...compatible.flatMap(x=>x.ids)]),nodeIds:[src.id,dst.id],targetStem:victim,sourceIds:['SRC-V11-ROOT-DEPTH-SANMING-HARM-PUNISHMENT'],conditions:['specific_source_hidden_control','controller_commands_month','target_out_of_favorable_phase','principal_or_exposed_source','no_conflicting_contact_or_peer_resource'],counterIds:[...external.flatMap(x=>x.ids),...counter.map(n=>n.id),...rootedCounter.map(n=>n.id)]});
  }
 }
 for(const e of edges.filter(isClash)){
  if(e.nodes.length!==2)continue;
  const [a,b]=e.nodes.map(find) as [Node,Node];
  const storageClash=['진술','미축','술진','축미'].includes(a.branch+b.branch);
  if(storageClash){
   const external=edges.filter(q=>!sameEdge(q,e)&&q.nodes.some(id=>e.nodes.includes(id))&&!(q.kind==='punishment'&&sameScope(q.nodes,e.nodes)));
   const earthExposures=nodes.filter(n=>n.stemFree&&elem(n.stem)==='토'&&[a,b].some(q=>q.roots.includes(n.stem)));
   const earthCounter=rootedExposures(nodes,'목',edges,e.nodes);
   for(const target of [a,b]){
    const supported=external.length===0&&earthExposures.length>0&&earthCounter.length===0;
    result.push({state:supported?'supported':'withheld',rule:'ziping_storage_earth_root_preservation',edgeIds:e.ids,nodeIds:[target.id],targetStem:principal[target.branch],sourceIds:['SRC-V11-ROOT-DEPTH-ZIPING-STORAGE'],conditions:['storage_clash_same_earth','earth_root_exposed','no_external_competing_contact','no_independent_wood_controller','no_automatic_opening'],counterIds:[...external.flatMap(q=>q.ids),...earthCounter.map(n=>n.id)]});
   }
   const chen=[a,b].find(n=>n.branch==='진'&&n.id==='natal:month'),xu=[a,b].find(n=>n.branch==='술');
   if(chen&&xu&&chen.roots.includes('계')){
    const water=nodes.filter(n=>n.stemFree&&(n.stem==='임'||n.stem==='계'));
    const counter=nodes.filter(n=>!e.nodes.includes(n.id)&&(elem(principal[n.branch])==='수'||elem(principal[n.branch])==='금'));
    const pressure=external.length===0&&water.length>0&&command==='토'&&counter.length===0;
    result.push({state:pressure?'supported':'withheld',rule:'ziping_chen_water_root_limitation',edgeIds:e.ids,nodeIds:[xu.id,chen.id],targetStem:'계',sourceIds:['SRC-V11-ROOT-DEPTH-ZIPING-STORAGE'],conditions:['chen_month_and_xu_clash','water_exposure_exact_or_element_model','earth_commands','no_independent_water_or_metal_rescue','not_storage_opening'],counterIds:[...external.flatMap(q=>q.ids),...counter.map(n=>n.id)]});
   }
  }
  const targets=pairTargets[[a.branch,b.branch].sort().join('')]??[];
  for(const [attacker,victim] of targets){
   const src=[a,b].find(n=>n.roots.includes(attacker)),dst=[a,b].find(n=>n!==src&&n.roots.includes(victim));
   if(!src||!dst)continue;
   const se=elem(attacker),ve=elem(victim);
   const sameDirection=edges.filter(q=>q.kind==='punishment'&&sameScope(q.nodes,e.nodes)&&punishmentTargets.some(t=>t[0]===src.branch&&t[1]===attacker&&t[2]===dst.branch&&t[3]===victim));
   const external=edges.filter(q=>!sameEdge(e,q)&&!sameDirection.includes(q)&&q.nodes.some(id=>e.nodes.includes(id)));
   const counter=nodes.filter(n=>!e.nodes.includes(n.id)&&(elem(principal[n.branch])===ve||elem(principal[n.branch])===resources[ve]));
   const visibleCounter=rootedExposures(nodes,controllers[se],edges,e.nodes);
   const sourceDominant=command===se&&!favorable(command,ve)&&principal[src.branch]===attacker;
   const weakSideSupport=nodes.filter(n=>!e.nodes.includes(n.id)&&elem(n.stem)===ve&&n.roots.includes(n.stem));
   const supported=sourceDominant&&external.length===0&&counter.length===0&&visibleCounter.length===0&&weakSideSupport.length===0;
   result.push({state:supported?'supported':'withheld',rule:'ren_exact_hidden_clash_damage',edgeIds:sortedUnique([...e.ids,...sameDirection.flatMap(q=>q.ids)]),nodeIds:[src.id,dst.id],targetStem:victim,sourceIds:[CLASH],conditions:['exact_hidden_control_pair','controller_is_month_element_and_principal','victim_out_of_favorable_phase','no_other_touching_relation','no_peer_resource_or_rooted_counterpath'],counterIds:sortedUnique([...external.flatMap(q=>q.ids),...counter.map(n=>n.id),...visibleCounter.map(n=>n.id),...weakSideSupport.map(n=>n.id),...(!sourceDominant?['relative_force_not_established']:[])])});
   // Reverse direction is a separate Ren example, not inversion of the control table.
   const reverseAllowed=(src.branch==='자'&&dst.branch==='오')||(src.branch==='유'&&dst.branch==='묘');
   if(reverseAllowed&&victim===principal[dst.branch]){
    const assist=nodes.filter(n=>!e.nodes.includes(n.id)&&elem(principal[n.branch])===(dst.branch==='오'?'목':'화'));
    const sourceResource=nodes.filter(n=>n.roots.some(h=>elem(h)===resources[se])||elem(n.stem)===resources[se]);
    const reverse=command===ve&&assist.length>0&&sourceResource.length===0&&external.length===0;
    result.push({state:reverse?'supported':'withheld',rule:'ren_reverse_cardinal_clash_preservation',edgeIds:e.ids,nodeIds:[src.id,dst.id],targetStem:victim,sourceIds:[CLASH],conditions:['target_commands_month','source_controlled_by_auxiliary_element','source_resource_absent','isolated_clash'],counterIds:sortedUnique([...external.flatMap(q=>q.ids),...sourceResource.map(n=>n.id),...(!assist.length?['required_auxiliary_absent']:[]),...(command!==ve?['target_not_month_command']:[])])});
   }
  }
 }
 return result;
}
function localRoot(r:Root,nodes:Node[],edges:Edge[],findings:Finding[],valid:boolean){
 const id='natal:'+r.slot,exposures=nodes.filter(n=>n.stem===r.stem).map(n=>n.id),elementExposures=nodes.filter(n=>elem(n.stem)===r.element&&n.stem!==r.stem).map(n=>n.id);
 const allHits=touching(edges,id),hits=allHits.filter(e=>!isBreak(e)),own=findings.filter(f=>f.nodeIds.includes(id)),positive=own.filter(f=>f.state==='supported');
 const damage=positive.filter(f=>f.rule==='ren_exact_hidden_clash_damage'&&f.nodeIds[1]===id&&f.targetStem===r.stem);
 const pressure=positive.filter(f=>['sanming_harm_local_pressure','sanming_punishment_local_pressure','ziping_chen_water_root_limitation'].includes(f.rule)&&f.nodeIds[1]===id&&f.targetStem===r.stem);
 const preserved=positive.filter(f=>f.rule==='ren_reverse_cardinal_clash_preservation'&&f.nodeIds[1]===id&&f.targetStem===r.stem||f.rule==='ziping_storage_earth_root_preservation'&&f.nodeIds[0]===id&&f.targetStem===r.stem);
 const relief=positive.filter(f=>f.rule==='isolated_combination_relief'&&hits.some(h=>harmful(h)&&h.ids.some(x=>f.edgeIds.includes(x))));
 const group=positive.filter(f=>['complete_directional_root_support','complete_triple_root_support','six_combination_output_root_support'].includes(f.rule)&&(f.rule==='six_combination_output_root_support'?sixElements:groups)[f.nodeIds.map(k=>nodes.find(n=>n.id===k)!.branch).sort().join('')]===r.element);
 const intrinsic=r.quality.sourceClass==='main'||r.quality.sourceClass==='middle_birth_element'?'substantial':r.quality.sourceClass==='middle_storage_element'||r.quality.sourceClass==='residual_element'?'light':'unresolved';
 let state:State=r.state,rule='previous_exact_result',used:Finding[]=[];
 if(!valid){state='withheld';rule='original_proof_missing_or_inconsistent';}
 else if(state==='withheld'){
  if(damage.length===1&&!preserved.length&&!group.length&&!relief.length){state='damaged';rule='ren_exact_hidden_clash_damage';used=damage;}
  else if(preserved.length===1&&!damage.length&&!group.length&&!relief.length){state='working';rule=preserved[0]!.rule;used=preserved;}
  else if(pressure.length>0&&!damage.length&&!preserved.length&&!group.length&&!relief.length){state='limited';rule=pressure[0]!.rule;used=pressure;}
  else if(group.length>0&&!damage.length&&!pressure.length){state='working';rule=group[0]!.rule;used=group;}
  else if(hits.length===0&&intrinsic==='substantial'&&exposures.length>0){state='working';rule=allHits.length?'root_available_without_independent_break_effect':'uncontested_exact_exposed_root';}
  else if(hits.length===0&&intrinsic==='light'&&exposures.length>0){state='light';rule=allHits.length?'light_root_available_without_independent_break_effect':'uncontested_exact_exposed_light_root';}
  else if(hits.length===0&&intrinsic!=='unresolved'&&elementExposures.length>0){state=intrinsic==='light'?'light':'working';rule='xu_uncontested_element_root_support';}
  else if(relief.length===1&&intrinsic==='substantial'&&exposures.length>0&&!damage.length&&hits.every(h=>relief[0]!.edgeIds.some(e=>h.ids.includes(e)))){state='working';rule='isolated_combination_relief_retains_exact_root';used=relief;}
  else rule=hits.length?'contact_effect_unresolved':exposures.length?'root_class_unresolved':'no_exact_visible_stem';
 }
 // A hidden root's availability is not the state of an exposed stem; do not
 // infer whole-stem preservation from the absence of a branch contact.
 const availabilityScope=exposures.length?'exact_stem':elementExposures.length?'same_element_only':'unexposed_hidden_qi';
 const auditCategory=r.state!=='withheld'?'previous_resolved':!valid?'proof_gap':exposures.length===0?elementExposures.length?'element_only_no_exact_exposure':'latent_no_visible_exposure':allHits.length===0?'uncontested_exposed_rule_gap':allHits.length===1?'single_contact_rule_gap':'overlapping_contact_rule_gap';
 return {...r,previousState:r.state,state,rule,intrinsic,availabilityScope,exactExposureNodeIds:exposures,otherPolarityExposureNodeIds:elementExposures,rootAvailability:state==='working'||state==='light'?'available':state==='lost'||state==='damaged'||state==='limited'?'restricted':'unresolved',auditCategory,relationFindings:own,appliedFindingIds:used.flatMap(f=>f.edgeIds),newSourceIds:sortedUnique([ROOT,XU,...used.flatMap(f=>f.sourceIds),...(allHits.some(isBreak)?['SRC-V11-ROOT-DEPTH-SANMING-BREAK']:[])]),wholeStemReassigned:false as const};
}
function temporalGraph(nodes:Node[],edges:Edge[],f:Frame,p:PreparedExpertReading){
 const proof=p.context.evidenceCatalog.find(c=>f.claimIds.includes(c.claimId)&&c.claimType==='TEMPORAL_ACTUAL_RESULT_REFERENCE');
 const actual=proof?.value as {contacts?:readonly {component:string;nodes:readonly string[]}[]}|undefined;
 if(!actual?.contacts)return undefined;
 const free=(id:string)=>!actual.contacts!.some(c=>c.component==='stem'&&c.nodes.includes(id));
 const layers:Node[]=f.layers.map(l=>{const stem=l.pillar[0] as HeavenlyStem,branch=l.pillar[1] as EarthlyBranch;return {id:l.layerId,stem,branch,roots:getHiddenStemMembership(branch),stemFree:free(l.layerId)};});
 const n=[...nodes.map(q=>({...q,stemFree:q.stemFree&&free(q.id)})),...layers];
 if(new Set(n.map(q=>q.id)).size!==n.length||f.contacts.some(c=>c.nodes.some(id=>!n.some(q=>q.id===id))))return undefined;
 return {nodes:n,edges:normalize([...edges,...f.contacts.map(c=>({kind:c.kind,nodes:c.nodes,ids:[c.id],sources:c.sources}))])};
}
export function reviewV11BranchRootDepth(p:PreparedExpertReading){
 const previous=reviewV11BranchRoots(p);
 const scenarios=p.person.assessment.scenarios.map((s,i)=>{
  const old=previous.scenarios[i]!,graph=natalGraph(s,old,p);
  const valid=old.status==='resolved'&&graph.nodes.length===4&&validOriginal(p,s)&&canonicalEffectsMatch(p,s)&&old.roots.every(r=>r.claimIds.includes(s.tongguanUse.claim.claimId));
  const command=s.pillars.month?.branch.element;
  const findings=valid&&command?evaluateContacts(graph.nodes,graph.edges,command):[];
  const roots=old.roots.map(r=>localRoot(r,graph.nodes,graph.edges,findings,valid));
  const paths=old.paths.map(q=>{
   const exact=roots.filter(r=>r.stem===q.stem),working=exact.filter(r=>['working','light'].includes(r.state)),restricted=exact.filter(r=>['limited','damaged','lost'].includes(r.state));
   return {...q,rootDepthAvailableIds:working.map(r=>r.id),rootDepthRestrictedIds:restricted.map(r=>r.id),otherPolarityAvailableIds:roots.filter(r=>r.stem!==q.stem&&r.element===q.element&&['working','light'].includes(r.state)).map(r=>r.id),independentRootRetention:working.length>0&&restricted.length>0,rootDepthState:working.length?graph.nodes.some(n=>n.id==='natal:'+q.slot&&n.stemFree)?'has_local_root_support':'root_support_stem_function_unsettled':restricted.length?'root_restriction_observed':'withheld',wholeStemReassigned:false as const};
  });
  const temporal=(f:Scenario['combined'][number])=>{
   if(!valid||!command||f.status!=='resolved')return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,roots:[],findings:[],newRoots:[],activeOccurrences:[] as string[],claimIds:[] as string[]};
   const g=temporalGraph(graph.nodes,graph.edges,f,p);if(!g)return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,roots:[],findings:[],newRoots:[],activeOccurrences:[] as string[],claimIds:[] as string[]};
   const ff=evaluateContacts(g.nodes,g.edges,command);
   const rr=roots.map(r=>{
    const next=localRoot({...r,state:'withheld'},g.nodes,g.edges,ff,true);
    const prior=f.roots.find(q=>q.id===r.id);
    const hasNewContact=touching(g.edges,'natal:'+r.slot).some(e=>!graph.edges.some(q=>sameEdge(q,e)));
    // Existing original damage is never erased by a new support path alone.
    const state=next.rule==='ren_exact_hidden_clash_damage'&&hasNewContact?'damaged':['sanming_harm_local_pressure','sanming_punishment_local_pressure','ziping_chen_water_root_limitation'].includes(next.rule)&&hasNewContact?'limited':prior?.state==='limited'?'limited':!hasNewContact&&['working','light'].includes(r.state)?prior?.state==='parallel_support'?'parallel_support':'maintained':next.rule==='isolated_combination_relief_retains_exact_root'&&['working','light'].includes(next.state)?'locally_relieved':['complete_directional_root_support','complete_triple_root_support','six_combination_output_root_support'].includes(next.rule)?'group_support':['ren_reverse_cardinal_clash_preservation','ziping_storage_earth_root_preservation'].includes(next.rule)?'local_preservation':'withheld';
    return {id:r.id,previousState:r.state,state,rule:next.rule,appliedFindingIds:next.appliedFindingIds,originalTemporalState:prior?.state??'withheld',claimIds:f.claimIds,wholeRecovery:'withheld' as const};
   });
   const newRoots=f.newRoots.map(r=>{
    const src=g.nodes.find(n=>n.id===r.stemLayerId),root=g.nodes.find(n=>n.id===r.rootLayerId);
    const exact=!!src&&!!root&&src.stem===r.stem&&root.roots.includes(r.stem)&&src.stemFree;
    const touched=root?touching(g.edges,root.id).filter(e=>!isBreak(e)):[];
    const supportedGroup=root&&ff.find(q=>q.state==='supported'&&['complete_directional_root_support','complete_triple_root_support','six_combination_output_root_support'].includes(q.rule)&&q.nodeIds.includes(root.id)&&(q.rule==='six_combination_output_root_support'?sixElements:groups)[q.nodeIds.map(id=>g.nodes.find(n=>n.id===id)!.branch).sort().join('')]===elem(r.stem));
    const existing=root?.slot===undefined?undefined:roots.find(q=>q.id==='natal:'+root.slot+':'+r.stem);
    const priorFunction=existing&&['lost','damaged','limited'].includes(existing.state);
    const local=exact&&!priorFunction&&((touched.length===0&&principal[root!.branch]===r.stem)||!!supportedGroup);
    const depthState=r.state==='new_root'?'original_root_link_confirmed':local?'new_local_root_link_confirmed':'withheld';
    return {...r,depthState,sourceKind:local&&r.state!=='new_root'?'independent_source_rule':'original_exact_temporal_root_link',depthRule:local?supportedGroup?supportedGroup.rule:'uncontested_exact_principal_root_link':'original_or_unresolved',depthContactIds:supportedGroup?.edgeIds??[],wholeStemFunction:'withheld' as const};
   });
   return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'resolved' as const,roots:rr,findings:ff,newRoots,activeOccurrences:f.layers.map(l=>l.occurrenceKey),claimIds:f.claimIds};
  };
  const independent=old.independent.map(temporal),combined=old.combined.map(temporal);
  const transitions=combined.slice(1).flatMap((b,j)=>{
   const a=combined[j]!;if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];
   return b.roots.flatMap(r=>{const prior=a.roots.find(q=>q.id===r.id);return prior&&prior.state!==r.state?[{rootId:r.id,before:prior.state,after:r.state,beforeFrame:a.frameId,afterFrame:b.frameId,localRecovery:['limited','damaged'].includes(prior.state)&&r.state==='locally_relieved'&&prior.appliedFindingIds.some(id=>r.appliedFindingIds.includes(id))?'explicit_same_contact_relief_observed':'withheld',wholeRecovery:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}]:[];});
  });
  const rootLinkTransitions=combined.slice(1).flatMap((b,j)=>{
   const a=combined[j]!;if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];
   const confirmed=a.newRoots.filter(r=>r.depthState!=='withheld');
   return confirmed.flatMap(r=>{
    const next=b.newRoots.find(q=>q.id===r.id);
    if(next&&next.depthState!=='withheld')return [];
    const ended=a.activeOccurrences.some(o=>(r.exposedKey.startsWith(o+':')||r.rootOccurrenceId.startsWith(o+':'))&&!b.activeOccurrences.includes(o));
    return [{linkId:r.id,beforeFrame:a.frameId,afterFrame:b.frameId,state:ended?'source_ended':'support_not_reobserved',wholeFunctionEnding:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}];
   });
  });
  const oldStem=previous.previous.scenarios[i];
  const stemDependencies=old.stemDependencies.map(d=>{
   const pair=oldStem?.pairs.find(x=>x.judgmentId===d.judgmentId),members=d.originalRootPaths.map(q=>paths.find(x=>x.id===q.id)).filter(q=>q!==undefined);
   const independent=paths.filter(q=>pair&&q.element===pair.transformationElement&&!members.some(x=>x.id===q.id)&&graph.nodes.some(n=>n.id==='natal:'+q.slot&&n.stemFree));
   return {...d,rootDepthMembers:members,rootDepthIndependent:independent.map(q=>({key:q.id,availableRootIds:q.rootDepthAvailableIds,otherPolarityRootIds:q.otherPolarityAvailableIds,restrictionIds:q.rootDepthRestrictedIds})),wholeTransformation:'withheld' as const};
  });
  const rootStates=(ids:readonly string[])=>roots.filter(r=>ids.includes(r.id)).map(r=>({id:r.id,state:r.state,rule:r.rule,availabilityScope:r.availabilityScope}));
  const methodLinks=old.methodLinks.map(m=>({...m,depthRoots:rootStates(m.rootIds)}));
  const chainLinks=old.chainLinks.map(c=>({...c,depthNodes:c.nodes.map(n=>({...n,depthRoots:rootStates(n.rootIds)}))}));
  const specialistLinks=old.specialistLinks.map(c=>({...c,depthChains:chainLinks.filter(q=>c.chains.some(x=>x.chainId===q.chainId))}));
  const strengthLinks=old.strengthLinks.map(x=>({...x,depthRoots:rootStates(x.roots.map(r=>r.id))}));
  const patternLinks=old.patternLinks.map(x=>({...x,depthRoots:rootStates(x.roots.map(r=>r.id))}));
  const sourceRefs=sortedUnique([...old.claim.sourceRefs,...Object.keys(SOURCE)]),upstreamClaimRefs=old.claim.upstreamClaimRefs,factRefs=old.claim.factRefs;
  const value={status:valid?'resolved':'withheld',roots,paths,findings,independent,combined,transitions,rootLinkTransitions,stemDependencies,methodLinks,chainLinks,specialistLinks,strengthLinks,patternLinks,priorRootClaimId:old.claim.claimId,wholeReassessmentAuthorized:false as const};
  const claimId=contentId('v11_branch_root_depth',{snapshotId:p.person.snapshot.snapshotId,scenarioRef:s.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:p.person.snapshot.snapshotId,...(s.scenarioRef===undefined?{}:{scenarioRef:s.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'branch_root_depth'},claimType:'V11_BRANCH_ROOT_DEPTH',subject:'exact_hidden_root_occurrence',predicate:'source_scoped_local_contact_effect',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-branch-root-depth',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-branch-root-depth',version:METHOD.version}]};
  return {...value,scenarioRef:s.scenarioRef,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
