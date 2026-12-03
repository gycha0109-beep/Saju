import {getHeavenlyStemElement,getTenGod,getBranchTenGod} from 'manseryeok';
import type {FiveElement,HeavenlyStem,EarthlyBranch,PillarSlot,PillarFact} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {assessV11NatalStemCombinations} from './expert-v11-stem-combinations.js';
import {reviewV11StemDepth} from './expert-v11-stem-depth.js';
import {assessNatalClashRootEffects,listNatalUnresolvedBranchContacts} from '../interpretation/natal-clash-root-effect.js';
import {deriveGeneralNatalSourceScopedBranchBreakCandidates} from '../research/general-natal-source-scoped-branch-break.js';
import {isForeignBreakBranchPair} from '../research/compatibility-t10-direct-day-comparison.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import {BRANCH_ROOT_SOURCES} from '../research/expert-v11-branch-root-sources.js';
import {readCompoundScope} from './expert-v11-compound-depth.js';
import {contentId,sameScope,sortedUnique} from './expert-temporal-final-relations.js';
import {deterministicContentHash} from '../interpretation/rule-registry.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {FlowFrame} from './expert-temporal-flow-series.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';
import type {TemporalTongguanEffects} from './expert-temporal-tongguan-effects.js';

const slots=['year','month','day','hour'] as const;
const METHOD={id:'M-EXPERT-V11-BRANCH-ROOT',version:'1.1.0-research'} as const;
const sourceIds=BRANCH_ROOT_SOURCES.map(s=>s.id);
const controllers:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const resources:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const favored=(phase:string)=>phase==='旺'||phase==='相';
type Scenario=PreparedExpertReading['person']['assessment']['scenarios'][number];
type Getter=(id:string)=>InterpretationClaim|undefined;
type RootState='working'|'light'|'limited'|'damaged'|'lost'|'withheld';
type ChangeState='maintained'|'strengthened'|'new_root'|'limited'|'damaged'|'lost'|'recovery_candidate'|'parallel_support'|'withheld';
const stemKey=(slot:PillarSlot,stem:string)=>slot+':stem:'+stem;
const rootKey=(slot:PillarSlot,stem:string)=>'natal:'+slot+':'+stem;
const eq=(a:unknown,b:unknown)=>deterministicContentHash(a)===deterministicContentHash(b);
const storage:Partial<Record<EarthlyBranch,FiveElement>>={진:'수',술:'화',축:'금',미:'목'};
const birth:Partial<Record<EarthlyBranch,FiveElement>>={인:'화',사:'금',신:'수',해:'목'};
const previous:Partial<Record<EarthlyBranch,FiveElement>>={인:'토',사:'토',신:'토',진:'목',미:'화',술:'금',축:'수'};
const strong:Record<Exclude<FiveElement,'토'>,readonly EarthlyBranch[]>={목:['해','인','묘'],화:['인','사','오'],금:['사','신','유'],수:['신','해','자']};
export function classifyRootQuality(day:HeavenlyStem,p:PillarFact,stem:HeavenlyStem){
 const element=getHeavenlyStemElement(stem),b=p.branch.value;
 const present=getHiddenStemMembership(b).includes(stem);
 const principal=present&&getTenGod(day,stem)===getBranchTenGod(day,b);
 const sourceClass=!present?'not_member':principal?'main':storage[b]===element?'middle_storage_element':birth[b]===element?'middle_birth_element':previous[b]===element?'residual_element':'unresolved';
 const intrinsic=!present?'not_member':element==='토'?'earth_stage_disputed':strong[element].includes(b)?'birth_lu_wang_candidate':storage[b]!==undefined?'storage_residual_candidate':'unresolved';
 return {membership:present,sourceClass,intrinsic,actualMonthCommand:'withheld' as const,rankModel:'canonical_principal_and_sanming_elemental_phase_only'};
}
function proofGetter(p:PreparedExpertReading,s:Scenario):Getter{
 const c=p.context.evidenceCatalog,e=p.context.evidenceIndex;
 const cm=new Map(c.map(x=>[x.claimId,x])),em=new Map(e.map(x=>[x.claimId,x]));
 const duplicates=new Set<string>();for(const list of [c,e]){const seen=new Set<string>();for(const x of list){if(seen.has(x.claimId))duplicates.add(x.claimId);seen.add(x.claimId);}}
 return id=>{const a=cm.get(id),b=em.get(id);return !duplicates.has(id)&&a&&b&&a.state==='active'&&a.snapshotId===p.person.snapshot.snapshotId&&a.scenarioRef===s.scenarioRef&&a.factRefs.length&&a.sourceRefs.length&&sameScope(a.factRefs,b.factRefs)&&sameScope(a.sourceRefs,b.sourceRefs)&&sameScope(a.upstreamClaimRefs,b.upstreamClaimRefs)&&eq(a.methodologyRef,b.methodologyRef)&&sameScope(a.ruleRefs.map(r=>r.ruleId+'@'+r.version),b.ruleRefs.map(r=>r.id+'@'+r.version))?a:undefined;};
}
function proof(get:Getter,c:InterpretationClaim|undefined){return c&&eq(get(c.claimId),c)?get(c.claimId):undefined;}
type Contact={id:string;kind:string;positions:readonly PillarSlot[];state:string;sources:readonly string[]};
function natalContacts(p:PreparedExpertReading,pillars:Record<PillarSlot,PillarFact>,effects:ReturnType<typeof assessNatalClashRootEffects>){
 const d=p.person.snapshot.derivedFacts.structuralRelations;
 const rows:Contact[]=d?.status==='resolved'?d.value.filter(r=>r.participants.every(x=>x.component==='branch')).map(r=>({id:r.relationId,kind:r.kind,positions:r.participants.map(x=>x.pillar),state:effects.structures.find(g=>g.id===r.relationId)?.effectiveness??'contact_only',sources:r.sourceIds})):[];
 for(const g of effects.structures)if(!rows.some(r=>r.id===g.id))rows.push({id:g.id,kind:g.kind,positions:g.positions,state:g.effectiveness,sources:[g.effectivenessSource]});
 for(const r of listNatalUnresolvedBranchContacts(pillars))rows.push({id:r.id,kind:r.id.split(':')[0]!,positions:r.positions as PillarSlot[],state:'contact_only',sources:['SRC-V11-ROOT-SANMING-CONTACT']});
 for(const r of deriveGeneralNatalSourceScopedBranchBreakCandidates(pillars))rows.push({id:r.relationId,kind:'scoped_break',positions:r.participants.map(x=>x.pillar),state:'contact_only',sources:r.sourceIds});
 for(const [i,a] of slots.entries())for(const b of slots.slice(i+1))if(isForeignBreakBranchPair(pillars[a].branch.value,pillars[b].branch.value)&&!rows.some(r=>r.kind==='scoped_break'&&r.positions.includes(a)&&r.positions.includes(b)))rows.push({id:'disputed_break:'+a+'|'+b,kind:'disputed_break',positions:[a,b],state:'contact_only',sources:['SRC-V11-ROOT-SANMING-CONTACT']});
 return rows;
}
function natalRoots(p:PreparedExpertReading,s:Scenario,get:Getter){
 const n=assessV11NatalStemCombinations(p.person.snapshot),tc=proof(get,s.tongguanUse.claim),sc=proof(get,s.strengthJudgment.claim),pc=proof(get,s.patternJudgment.claim);
 if(n.status!=='resolved'||!p.person.birth.time.known||p.person.assessment.scenarios.length!==1||!n.positions.every(x=>s.pillars[x.pillar]?.stem.value===x.stem&&s.pillars[x.pillar]?.branch.value===x.branch))return {status:'withheld' as const,roots:[],contacts:[],paths:[],compensations:[]};
 const pillars=s.pillars as Record<PillarSlot,PillarFact>,day=pillars.day.stem,command=pillars.month.branch.element;
 const d=p.person.snapshot.derivedFacts,settlements=d.stemInteractionSettlements;
 const effects=assessNatalClashRootEffects(pillars,s.rootRelation,deriveGeneralNatalSourceScopedBranchBreakCandidates(pillars),s.bureauClash?.report,settlements?.status==='resolved'?settlements.value:[]);
 const effectValid=eq(effects,s.clashRootEffects)&&d.structuralRelations?.status==='resolved'&&eq(s.rootRelation.relationCandidates,d.structuralRelations.value);
 const pathsVerified=!!tc&&eq((tc.value as {paths:unknown}).paths,s.tongguanUse.paths);
 const contacts=natalContacts(p,pillars,effects).map(c=>effectValid&&pathsVerified?c:{...c,state:'contact_only'});
 const strengthVerified=!!sc&&eq((sc.value as {roots:unknown}).roots,s.strengthJudgment.roots);
 const patternVerified=!!pc&&eq((pc.value as {functionalPaths?:unknown}).functionalPaths,s.patternJudgment.functionalPaths);
 const roots=slots.flatMap(slot=>getHiddenStemMembership(pillars[slot].branch.value).map(stem=>{
  const element=getHeavenlyStemElement(stem),quality=classifyRootQuality(day.value,pillars[slot],stem),phase=seasonalElementPhase(command,element);
  const hits=contacts.filter(c=>c.positions.includes(slot)),clash=effects.effects.filter(e=>e.root===slot&&e.rootStems.includes(stem));
  const member=effects.memberRootFunctions.filter(e=>e.root===slot&&element===day.element);
  const actualStrength=strengthVerified&&element===day.element?s.strengthJudgment.roots.find(r=>r.position===slot):undefined;
  const hidden=pathsVerified?s.tongguanUse.paths.filter(q=>q.channel==='hidden_stem'&&q.slot===slot&&q.stem===stem):[];
  const exact=pathsVerified?s.tongguanUse.paths.filter(q=>q.channel==='visible_stem'&&q.stem===stem&&q.rootPositions.includes(slot)):[];
  const active=patternVerified?s.patternJudgment.functionalPaths?.filter(q=>q.component==='stem'&&q.stem===stem&&q.activeRoots.includes(slot))??[]:[];
  const operative=hits.filter(r=>r.state!=='broken');
  const allClashes=operative.length>0&&operative.every(r=>r.kind==='branch_clash'&&clash.some(e=>e.clashId===r.id&&e.localCounterevidence.length===0&&e.extraRelationIds.length===0));
  const groupRoot=effects.structures.find(g=>g.normalRootPositions.includes(slot)&&g.effectiveness==='retained'&&g.clashIds.length===0&&operative.every(c=>c.id===g.id||g.equivalentFormations.includes(c.id)));
  const direct=hits.length===1&&hits[0]!.kind==='branch_clash'?hits[0]:undefined;
  const other=direct?.positions.find(q=>q!==slot);
  const opponent=other===undefined?undefined:pillars[other];
  const exposed=exact.filter(q=>q.slot===slot||Math.abs(slots.indexOf(q.slot)-slots.indexOf(slot))===1);
  const strongOpponent=other!==undefined&&opponent!==undefined&&classifyRootQuality(day.value,opponent,opponent.stem.value).sourceClass==='main'&&opponent.stem.element===controllers[element]&&opponent.branch.element===controllers[element]&&favored(seasonalElementPhase(command,opponent.stem.element))&&contacts.filter(c=>c.positions.includes(other)).length===1&&Math.abs(slots.indexOf(other)-slots.indexOf(slot))===1;
  const counter=other===undefined?[]:slots.filter(q=>q!==other&&((pillars[q].stem.element===controllers[controllers[element]])||pillars[q].stem.element===resources[element]||getHiddenStemMembership(pillars[q].branch.value).some(h=>getHeavenlyStemElement(h)===resources[element])));
  const opponentFree=other!==undefined&&opponent!==undefined&&d.structuralRelations?.status==='resolved'&&!d.structuralRelations.value.some(r=>r.participants.some(q=>q.component==='stem'&&q.pillar===other));
  const stemContacts=d.structuralRelations?.status==='resolved'?d.structuralRelations.value:undefined;
  const exposureFree=!!stemContacts&&exposed.every(q=>!stemContacts.some(r=>r.participants.some(v=>v.component==='stem'&&v.pillar===q.slot)));
  const localPressure=element!==day.element&&quality.sourceClass==='main'&&!!direct&&strongOpponent&&opponentFree&&exposureFree&&exposed.length>0&&!favored(phase)&&counter.length===0;
  let state:RootState='withheld',reason='membership_not_effectiveness';
  if(pathsVerified&&effectValid&&hidden.length===1){
   if(allClashes&&clash.length>0&&strengthVerified&&actualStrength?.state==='lost'&&clash.every(e=>e.supportFunction==='lost')){state='lost';reason='exact_day_element_source_clash_loss';}
   else if(allClashes&&clash.length>0&&clash.every(e=>e.verdict.status==='preserved')&&actualStrength?.state==='working'){state='working';reason='exact_source_clash_preservation';}
   else if(member.length===1&&strengthVerified&&['limited','partially_weakened'].includes(actualStrength?.state??'')&&hits.every(c=>c.id===member[0]!.relationId||effects.structures.some(g=>g.id===member[0]!.relationId&&g.equivalentFormations.includes(c.id)))){state='limited';reason='source_wood_bureau_water_diversion';}
   else if(hidden[0]!.state==='damaged'&&allClashes&&clash.some(e=>e.verdict.status==='damaged')&&clash.every(e=>e.verdict.status==='damaged')){state='damaged';reason='exact_hidden_clash_damage';}
   else if(groupRoot&&actualStrength?.state==='working'&&quality.sourceClass==='main'){state='working';reason='retained_bureau_exact_principal_root';}
   else if(localPressure){reason='isolated_non_day_clash_pressure_candidate_unverified';}
   else if(hits.length===0&&hidden[0]!.state==='hidden_only'){
    if(quality.sourceClass==='main'&&(exact.some(q=>q.state==='effective')||active.length>0||actualStrength?.state==='working')){state='working';reason='uncontested_principal_root_local';}
    else if(quality.sourceClass==='middle_birth_element'&&['旺','相'].includes(phase)&&exact.some(q=>q.slot===slot&&q.state==='effective')){state='working';reason='season_supported_birth_root_own_exposure';}
    else if(quality.sourceClass==='middle_storage_element'||quality.sourceClass==='residual_element'){state='light';reason='uncontested_storage_residual_root';}
    else if(actualStrength?.state==='working'&&quality.intrinsic==='birth_lu_wang_candidate'&&exact.some(q=>q.state==='effective')){state='working';reason='corroborated_source_strength_root';}
   }
  }
  const claimIds=sortedUnique([...(pathsVerified&&tc?[tc.claimId]:[]),...(actualStrength&&sc?[sc.claimId]:[]),...(active.length&&pc?[pc.claimId]:[])]);
  return {id:rootKey(slot,stem),slot,branch:pillars[slot].branch.value,stem,element,quality,phase,state,reason,contactIds:hits.map(c=>c.id),contactStates:hits.map(c=>({id:c.id,kind:c.kind,state:c.state})),counterEvidence:sortedUnique([...hits.filter(c=>c.state==='contact_only'||c.state==='withheld').map(c=>c.id),...counter.map(q=>'counter_support:'+q)]),localPressureEvidence:{opponentSlot:other??null,opponentStem:opponent?.stem.value??null,seasonSupported:!!strongOpponent,exactExposureIds:exposed.map(q=>q.id),opponentFree:!!opponentFree,counterPositions:counter,localPressureCandidate:localPressure,isolatedPressureConfirmed:false as const},claimIds,factRefs:['pillars.'+slot,'derivedFacts.hiddenStems.'+slot,'pillars.month','derivedFacts.structuralRelations'],sourceIds:sortedUnique([...sourceIds,...hits.flatMap(c=>c.sources)]),exactExposures:slots.filter(x=>pillars[x].stem.value===stem).map(x=>stemKey(x,stem)),transformation:'withheld' as const};
 }));
 const paths=slots.map(slot=>{
  const stem=pillars[slot].stem.value,element=pillars[slot].stem.element;
  const exact=roots.filter(r=>r.stem===stem),sameElement=roots.filter(r=>r.element===element&&r.stem!==stem);
  const original=pathsVerified?s.tongguanUse.paths.find(q=>q.slot===slot&&q.channel==='visible_stem'&&q.stem===stem):undefined;
  const working=exact.filter(r=>r.state==='working'),negative=exact.filter(r=>['limited','damaged','lost'].includes(r.state));
  const light=exact.filter(r=>r.state==='light');
  const state=working.length&&original?.state==='effective'?'working':working.length?'root_working_stem_function_unsettled':negative.length?'limited_or_damaged_root':light.length&&original?.state==='effective'?'light_root_with_effective_stem_path':'withheld';
  return {id:stemKey(slot,stem),slot,stem,element,exactRootIds:exact.map(r=>r.id),sameElementRootIds:sameElement.map(r=>r.id),sameElementWorkingRootIds:sameElement.filter(r=>r.state==='working').map(r=>r.id),workingRootIds:working.map(r=>r.id),lightRootIds:light.map(r=>r.id),limitedRootIds:negative.map(r=>r.id),parallelSupport:working.length>0&&negative.length>0,parallelUnsettled:working.length>0&&exact.some(r=>r.state==='withheld'),parallelElementSupport:sameElement.filter(r=>r.state==='working').map(r=>r.id),originalPathId:original?.id??null,originalPathState:original?.state??null,state,claimIds:sortedUnique([...exact.flatMap(r=>r.claimIds),...(original&&tc?[tc.claimId]:[])]),wholeFunctionLoss:'withheld' as const};
 });
 const compensations=effectValid&&pathsVerified&&strengthVerified?effects.effects.flatMap(e=>{const affected=roots.filter(r=>r.slot===e.root&&e.rootStems.includes(r.stem)),independent=roots.filter(r=>r.slot!==e.root&&r.element===day.element&&r.state==='working'&&e.separateRoots.some(x=>x.position===r.slot&&x.state==='supported'));return independent.length&&affected.length?[{relationId:e.clashId,affectedRootIds:affected.map(r=>r.id),independentRootIds:independent.map(r=>r.id),exactSameStem:independent.filter(r=>affected.some(q=>q.stem===r.stem)).map(r=>r.id),originalRootFunction:e.supportFunction,exposedImpediments:e.exposedImpediments,claimIds:sortedUnique([tc!.claimId,sc!.claimId,...independent.flatMap(r=>r.claimIds)]),sufficiency:'withheld' as const,repair:'withheld' as const}]:[];}):[];
 return {status:'resolved' as const,roots,contacts,paths,compensations};
}
type Natal=ReturnType<typeof natalRoots>;
function temporalFrame(s:Scenario,n:Natal,f:FlowFrame,get:Getter){
 const held=()=>({status:'withheld' as const,frameId:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,roots:[],newRoots:[],pathChanges:[],contacts:[],claimIds:[] as string[],reason:'scope_or_root_evidence_missing'});
 const scope=readCompoundScope(f,get,s.tongguanUse.claim.claimId);
 if(n.status!=='resolved'||!scope?.actual||!f.dayunKnown||!f.layers.every(l=>l.occurrenceKey==='occurrence/'+l.kind+'/'+l.start+'/'+l.pillar))return held();
 const a=scope.actual.claim,actual=scope.actual.value as typeof scope.actual.value&Pick<TemporalActualEffects,'contacts'|'newRootRoutes'>,t=scope.tongguan,tv=t.value as TemporalTongguanEffects;
 if(a.claimId!==contentId('expert_temporal_actual_reference',{snapshotId:a.snapshotId,scenarioRef:a.scenarioRef,finalClaimId:scope.final.claimId,value:a.value})||t.claimId!=='expert_temporal_tongguan_'+deterministicContentHash({snapshotId:t.snapshotId,scenarioRef:t.scenarioRef,result:t.value}).slice(0,24)||!tv.rootLinks?.sameScope||!tv.rootLinks.jointEligible||!Array.isArray(actual.contacts)||!Array.isArray(actual.newRootRoutes))return held();
 if(tv.rootLinks.activeInterval.status!=='overlap'||tv.rootLinks.activeInterval.start>f.start||tv.rootLinks.activeInterval.endExclusive<f.endExclusive||f.layers.some(l=>{const v=tv.temporalPaths.filter(p=>p.layerId===l.layerId&&p.channel==='visible_stem'&&p.layer===l.kind&&p.periodKey===l.periodKey);const h=tv.temporalPaths.filter(p=>p.layerId===l.layerId&&p.channel==='hidden_stem').map(p=>p.stem);return v.length!==1||v[0]!.stem!==l.pillar[0]||!sameScope(h,getHiddenStemMembership(l.pillar[1] as EarthlyBranch));}))return held();
 if(!sameScope(actual.roots.map(r=>r.id),n.roots.map(r=>r.id))||!actual.roots.every(r=>{const q=n.roots.find(x=>x.id===r.id);return q&&q.slot===r.slot&&q.stem===r.stem&&q.branch===r.branch&&q.element===r.element&&sameScope(r.exposedSlots.map(x=>stemKey(x,r.stem)),q.exactExposures);}))return held();
 const claims=[a.claimId,t.claimId,scope.final.claimId];
 const roots=n.roots.map(r=>{
  const x=actual.roots.find(q=>q.id===r.id)!;
  const branchContacts=actual.contacts.filter(c=>c.component==='branch'&&c.nodes.includes('natal:'+r.slot));
  let state:ChangeState='withheld';
  if(x.state==='weakened'&&['isolated_clash_with_rooted_seasonal_controller','water_command_and_wood_diversion','wood_command_and_sole_water_root_diversion'].includes(x.reason))state='limited';
  else if(x.state==='limited'&&x.reason==='wood_command_and_sole_water_root_diversion')state='limited';
  else if(r.state==='working'&&x.state==='maintained'&&branchContacts.length===0)state='maintained';
  else if(r.state==='working'&&['strengthened','partially_strengthened'].includes(x.state)&&branchContacts.length===0)state='parallel_support';
  else if(r.state==='lost'&&x.baseline==='lost'&&x.state==='withheld'&&x.reason==='baseline_root_function_unsettled_or_limited'&&branchContacts.length===0)state='lost';
  const linkedPaths=tv.natalPathEffects.filter(p=>p.channel==='visible_stem'&&p.stem===r.stem&&p.rootIds.includes(r.id)&&r.exactExposures.includes(stemKey(p.slot,r.stem)));
  return {id:r.id,slot:r.slot,stem:r.stem,baseline:r.state,state,upstreamState:x.state,reason:x.reason,relationIds:branchContacts.map(c=>c.id),parallelSupportLayerIds:x.supportLayerIds,exposedPathChanges:linkedPaths.map(p=>({pathId:p.pathId,state:p.state,settlementIds:p.settlementIds,parallelSupport:p.parallelSupport})),claimIds:claims,wholeRecovery:'withheld' as const};
 });
 const temporalRoots=tv.rootLinks.links.flatMap(l=>{
  const layer=f.layers.find(x=>x.layerId===l.stemLayerId);
  if(!layer||l.pathId!==layer.layerId+':stem:'+layer.pillar[0]||l.stem!==layer.pillar[0])return [];
  return l.roots.flatMap(r=>{
   const natal=r.rootScope==='natal'?n.roots.find(q=>q.id===r.rootId&&q.slot===r.rootSlot&&q.stem===l.stem):undefined;
   if(natal){const current=roots.find(q=>q.id===natal.id);const state:ChangeState=['available','strengthened'].includes(r.state)&&l.availableRootIds.includes(r.rootId)&&current?.state==='maintained'&&r.relationIds.length===0?'new_root':'withheld';const exposedKey=layer.occurrenceKey+':stem:'+l.stem;return [{id:exposedKey+'|'+natal.id,rootOccurrenceId:natal.id,exposedKey,stem:l.stem,state,rootLayerId:'natal:'+natal.slot,stemLayerId:layer.layerId,relationIds:r.relationIds,claimIds:claims}];}
   const rootLayer=f.layers.find(x=>x.layerId===r.rootLayerId);
   if(!rootLayer||r.rootId!==rootLayer.layerId+':hidden:'+l.stem||!getHiddenStemMembership(rootLayer.pillar[1] as EarthlyBranch).includes(l.stem)||r.rootPeriodKey!==rootLayer.periodKey||r.stemPeriodKey!==layer.periodKey)return [];
   const state:ChangeState=['available','strengthened'].includes(r.state)&&l.availableRootIds.includes(r.rootId)&&r.relationIds.length===0?'new_root':'withheld';
   const exposedKey=layer.occurrenceKey+':stem:'+l.stem,rootOccurrenceId=rootLayer.occurrenceKey+':hidden:'+l.stem;
   return [{id:exposedKey+'|'+rootOccurrenceId,rootOccurrenceId,exposedKey,stem:l.stem,state,rootLayerId:rootLayer.layerId,stemLayerId:layer.layerId,relationIds:r.relationIds,claimIds:claims}];
  });
 });
 const incoming=temporalRoots.filter(r=>r.state==='new_root'&&r.rootLayerId===r.stemLayerId);
 const natalIncoming=incoming.flatMap(r=>n.paths.filter(q=>q.stem===r.stem&&actual.newRootRoutes.some(x=>x.layerId===r.stemLayerId&&x.stem===q.stem&&x.natalStemSlots.includes(q.slot))&&!actual.contacts.some(c=>c.component==='stem'&&c.nodes.includes('natal:'+q.slot))).map(q=>({...r,id:q.id+'|'+r.rootOccurrenceId,exposedKey:q.id,stemLayerId:'natal:'+q.slot})));
 const newRoots=[...temporalRoots,...natalIncoming];
 const pathChanges=n.paths.flatMap(p=>{
  const e=tv.natalPathEffects.filter(x=>x.pathId===p.originalPathId&&x.slot===p.slot&&x.stem===p.stem&&x.channel==='visible_stem');
  if(e.length!==1||!sameScope(e[0]!.rootIds,p.exactRootIds))return [];
  const row=e[0]!,related=roots.filter(r=>p.exactRootIds.includes(r.id)),incoming=newRoots.filter(r=>r.exposedKey===p.id&&r.state==='new_root');
  const intact=related.filter(r=>r.state==='maintained'||r.state==='parallel_support'),negative=related.filter(r=>['limited','damaged','lost'].includes(r.state));
  const state:ChangeState=row.state==='strengthened'&&!row.unresolved&&intact.length>0&&negative.length===0?'strengthened':negative.length&&intact.length?'parallel_support':negative.length?'limited':row.state==='maintained'&&!row.unresolved&&intact.length>0?'maintained':row.state==='recovery_candidate'?'recovery_candidate':incoming.length?'new_root':'withheld';
  return [{id:p.id,state,upstreamState:row.state,rootIds:related.map(r=>r.id),incomingRootIds:incoming.map(r=>r.rootOccurrenceId),settlementIds:row.settlementIds,parallelSupport:intact.length>0&&negative.length>0,wholeRecovery:'withheld' as const,claimIds:claims}];
 });
 return {status:'resolved' as const,frameId:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,roots,newRoots,pathChanges,contacts:actual.contacts.filter(c=>c.component==='branch'),claimIds:claims};
}
export function reviewV11BranchRoots(p:PreparedExpertReading){
 const previous=reviewV11StemDepth(p);
 const scenarios=p.person.assessment.scenarios.map(s=>{
  const get=proofGetter(p,s),n=natalRoots(p,s,get);
  const old=previous.scenarios.find(x=>x.scenarioRef===s.scenarioRef),time=p.person.chronology?.scenarios.find(x=>x.natalClaimId===s.integratedYongshin.claim.claimId);
  const run=(f:FlowFrame)=>temporalFrame(s,n,f,get);
  const independent=(time?.parentFrames??[]).filter(f=>f.layers.length===1).map(run),combined=(time?.frames??[]).map(run);
  const transitions=combined.slice(1).flatMap((b,i)=>{
   const a=combined[i]!;if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];
   const absent=a.newRoots.filter(r=>!b.newRoots.some(q=>q.id===r.id));
   const expired=absent.filter(r=>a.layers.some(l=>(r.exposedKey.startsWith(l.occurrenceKey+':')||r.rootOccurrenceId.startsWith(l.occurrenceKey+':'))&&!b.layers.some(k=>k.occurrenceKey===l.occurrenceKey)));
   return [{beforeId:a.frameId,afterId:b.frameId,sourceEnded:expired.map(r=>r.id),linkNoLongerObserved:absent.filter(r=>!expired.includes(r)).map(r=>r.id),newSources:b.newRoots.filter(r=>!a.newRoots.some(q=>q.id===r.id)).map(r=>r.id),rootChanges:b.roots.flatMap(r=>{const q=a.roots.find(x=>x.id===r.id);return q&&q.state!==r.state?[{id:r.id,before:q.state,after:r.state,recovery:'withheld' as const}]:[];}),pathChanges:b.pathChanges.flatMap(r=>{const q=a.pathChanges.find(x=>x.id===r.id);return q&&q.state!==r.state?[{id:r.id,before:q.state,after:r.state,recovery:'withheld' as const}]:[];}),wholeRecovery:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}];
  });
  const stemDependencies=(old?.pairs??[]).flatMap(j=>{
   if(n.status!=='resolved')return [];
   const members=j.participants.map(x=>n.paths.find(q=>q.id===x.key)).filter(q=>q!==undefined);
   const independent=n.paths.filter(q=>q.element===j.transformationElement&&q.state==='working'&&!j.participants.some(x=>x.key===q.id));
   const lightSupport=n.paths.filter(q=>q.element===j.transformationElement&&q.state==='light_root_with_effective_stem_path'&&!j.participants.some(x=>x.key===q.id));
   const pressure=n.paths.filter(q=>q.element===controllers[j.transformationElement]&&!j.participants.some(x=>x.key===q.id));
   const strength=proof(get,s.strengthJudgment.claim);
   const repeated=n.paths.filter(q=>j.participants.some(x=>x.stem===q.stem)&&!j.participants.some(x=>x.key===q.id));
   const repeatControl=repeated.flatMap(q=>n.paths.filter(z=>z.element===controllers[q.element]&&z.id!==q.id).map(z=>({targetKey:q.id,controllerKey:z.id,controllerRootIds:z.workingRootIds,exactControlRelation:!!strength&&s.strengthJudgment.roleInteractions.some(r=>r.from===z.slot&&r.to===q.slot&&r.kind==='control'),controllerState:z.state,actualRepeatNeutralization:'withheld' as const,claimIds:strength?[strength.claimId,...z.claimIds]:z.claimIds})));
   return [{judgmentId:j.judgmentId,sourceVerdict:j.sourceVerdict,independentEffectiveRootIds:sortedUnique(independent.flatMap(q=>q.workingRootIds)),independentStemIds:independent.map(q=>q.id),lightSupportRootIds:sortedUnique(lightSupport.flatMap(q=>q.lightRootIds)),originalRootPaths:members,externalControlPaths:pressure.map(q=>({id:q.id,state:q.state,rootIds:q.workingRootIds})),temporalDependencies:combined.flatMap(f=>f.status==='resolved'?[{frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,originalRoots:f.roots.filter(r=>members.some(m=>m.exactRootIds.includes(r.id))),independentIncomingRoots:f.newRoots.filter(r=>r.state==='new_root'&&getHeavenlyStemElement(r.stem)===j.transformationElement&&!members.some(m=>m.id===r.exposedKey||m.exactRootIds.includes(r.rootOccurrenceId))),wholeTransformation:'withheld' as const}]:[]),repeatControl,rootDiversion:'withheld' as const,competition:j.nonDayConditions.competition,wholeTransformation:'withheld' as const,wholeLoss:'withheld' as const}];
  });
  const integrated=proof(get,s.integratedYongshin.claim);
  const methodLinks=integrated?s.integratedYongshin.methods.flatMap(m=>get(m.claimId)?m.candidates.flatMap(c=>c.paths.flatMap(q=>{
   const path=q.component==='stem'?n.paths.find(x=>x.id===stemKey(q.slot,q.stem)):undefined;
   const roots=q.component==='branch'?n.roots.filter(r=>r.slot===q.slot&&r.stem===q.stem):n.roots.filter(r=>path?.exactRootIds.includes(r.id));
   return roots.length?[{method:m.method,pathId:q.id,rootIds:roots.map(r=>r.id),states:roots.map(r=>r.state),claimId:m.claimId,previousDirection:c.direction,previousCertainty:c.certainty,wholeReassessment:false as const}]:[];
  })):[]):[];
  const chainLinks=(previous.base.previous.sharedCompoundReview.scenarios.find(x=>x.scenarioRef===s.scenarioRef)?.candidates??[]).flatMap(c=>{
   if(!c.claimIds.length||!c.claimIds.every(id=>!!get(id)))return [];
   const nodes=c.nodes.flatMap(q=>{const path=n.paths.find(x=>x.id===q.key);const hidden=n.roots.find(x=>q.key===x.slot+':branch:'+x.stem);return path?[{nodeId:q.id,rootIds:path.exactRootIds,state:path.state}]:hidden?[{nodeId:q.id,rootIds:[hidden.id],state:hidden.state}]:[];});
   return nodes.length?[{chainId:c.id,kind:c.kind,nodes,previousCapacity:c.capacity,claimIds:c.claimIds,wholeReassessment:false as const}]:[];
  });
  const specialistLinks=[{chapterId:'career.promotion',ids:previous.base.previous.promotion.responsibilityChain.candidates.map(c=>c.candidateId)},{chapterId:'business.expand',ids:previous.base.previous.businessExpansion.expansionChain.candidates.map(c=>c.candidateId)}].map(c=>({chapterId:c.chapterId,chains:chainLinks.filter(x=>c.ids.includes(x.chainId)),supportChanged:false as const}));
  const upstreamClaimRefs=sortedUnique([...n.roots.flatMap(r=>r.claimIds),...independent.flatMap(f=>f.claimIds),...combined.flatMap(f=>f.claimIds),...methodLinks.map(m=>m.claimId),...(integrated?[integrated.claimId]:[]),...stemDependencies.flatMap(d=>d.repeatControl.flatMap(r=>r.claimIds)),...chainLinks.flatMap(c=>c.claimIds)]);
  const strengthProof=proof(get,s.strengthJudgment.claim);
  const strengthLinks=strengthProof?s.strengthJudgment.roots.map(q=>({position:q.position,previousState:q.state,roots:n.roots.filter(r=>r.slot===q.position&&r.element===s.pillars.day?.stem.element).map(r=>({id:r.id,state:r.state})),claimId:strengthProof.claimId})):[];
  const patternLinks=proof(get,s.patternJudgment.claim)?(s.patternJudgment.functionalPaths??[]).map(q=>({component:q.component,stem:q.stem,position:q.position,roots:n.roots.filter(r=>q.activeRoots.includes(r.slot)&&r.stem===q.stem).map(r=>({id:r.id,state:r.state})),claimId:s.patternJudgment.claim.claimId})):[];
  const value={...n,independent,combined,transitions,stemDependencies,methodLinks,chainLinks,specialistLinks,strengthLinks,patternLinks,previousStrength:s.strengthJudgment.verdict,previousPattern:s.patternJudgment.status,previousIntegratedClaimId:s.integratedYongshin.claim.claimId,wholeReassessmentAuthorized:false as const};
  const claimId=contentId('v11_branch_roots',{snapshotId:p.person.snapshot.snapshotId,scenarioRef:s.scenarioRef,value,upstreamClaimRefs});
  const factRefs=sortedUnique([...n.roots.flatMap(r=>r.factRefs),...upstreamClaimRefs.flatMap(id=>get(id)?.factRefs??[])]),sourceRefs=sortedUnique([...sourceIds,...n.roots.flatMap(r=>r.sourceIds),...upstreamClaimRefs.flatMap(id=>get(id)?.sourceRefs??[])]);
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:p.person.snapshot.snapshotId,...(s.scenarioRef===undefined?{}:{scenarioRef:s.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'branch_root_effectiveness'},claimType:'V11_BRANCH_ROOT_EFFECTIVENESS',subject:'exact_hidden_root_occurrence',predicate:'bounded_local_root_function',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-branch-root-effectiveness',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-branch-root-effectiveness',version:METHOD.version}]};
  return {...value,scenarioRef:s.scenarioRef,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
