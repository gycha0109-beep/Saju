import {getTenGod} from 'manseryeok';
import type {FiveElement,PillarSlot,HeavenlyStem} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {deriveAdoptedStemInteractionSettlements} from '../calculation/stem-interaction-settlement.js';
import type {StemFiveCombinationJudgmentFact} from '../calculation/stem-five-combination-judgment.js';
import {reviewV11StemAndCompound} from './expert-v11-stem-combinations.js';
import {readCompoundScope,classifyCompoundMember} from './expert-v11-compound-depth.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {FlowFrame} from './expert-temporal-flow-series.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import type {EarthlyBranch} from '../contracts/calculation.js';
import type {CompoundNode} from './expert-v11-compound-judgment.js';

export const STEM_DEPTH_SOURCES=Object.freeze({
 ziping:'ZIPING_ZHENQUAN_VOL1_CH5_COMBINE_OR_NOT',
 zipingPair:'ZIPING_ZHENQUAN_VOL1_CH4_PAIR_AND_FUNCTION',
 yuanhai:'YUANHAI_ZIPING_SHENQU_BAFA_HUAXIANG',
 sanming:'SANMING_TONGHUI_VOL2_CH19_STEM_HUAQI',
 ren:'DITIAN_SUI_CHANWEI_LOWER13_HUAXIANG_REN_SHI',
 xu:'SRC-V11-STEM-XU-COMMENTARY-HE-ER-BU-HE',
 renNonDay:'SRC-V11-STEM-REN-NON-DAY-EXAMPLE',
 zipingEdition:'SRC-V11-STEM-ZIPING-WORLD-LIBRARY-HE',
});
export const STEM_DEPTH_SOURCE_WITNESSES=Object.freeze([
 {id:STEM_DEPTH_SOURCES.xu,work:'子平真詮評注',section:'論十干合而不合 徐注',url:'https://huaman.pub/zpzqshiganheerbuhe/',scope:'branch assistance necessary; independent non-day pair association despite separation; original roots and external interference; not universal sufficient conditions'},
 {id:STEM_DEPTH_SOURCES.renNonDay,work:'滴天髓闡微',section:'女命章 任氏例 丁丑 壬子 辛巳 丙申',url:'https://www.chinese-classics.org/read/shushu/mingli/di-tian-sui/002',scope:'exact example 丁壬 暗化財星; no personality or event inference; no day-master transformation transfer'},
 {id:STEM_DEPTH_SOURCES.zipingEdition,work:'子平真詮',section:'世界圖書館發行本 錄文 論日干合而不合 第19–21頁',url:'https://changxianyi.com/guji/ziping/nlc-peihe-review-20261005/rigan-he-er-buhe/',scope:'合一留一 and separated rivalry example; printed witness transcription, not independent image collation'},
]);
const slots=['year','month','day','hour'] as const;
const control:Record<FiveElement,FiveElement>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const same=(a:readonly string[],b:readonly string[])=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
type Scenario=PreparedExpertReading['person']['assessment']['scenarios'][number];
type Path=Scenario['tongguanUse']['paths'][number];
type Base=ReturnType<typeof reviewV11StemAndCompound>;
type ResolvedFrame=Extract<Base['stemReview']['scenarios'][number]['combined'][number],{status:'resolved'}>;
const METHOD={id:'M-EXPERT-V11-STEM-DEPTH',version:'1.1.0-research'} as const;
const family=(god:string):CompoundNode['family']=>['정재','편재'].includes(god)?'wealth':['정관','편관'].includes(god)?'officer':['정인','편인'].includes(god)?'resource':['식신','상관'].includes(god)?'output':['비견','겁재'].includes(god)?'peer':'other';
const key=(slot:PillarSlot,stem:HeavenlyStem)=>slot+':stem:'+stem;
const visible=(s:Scenario)=>s.tongguanUse.paths.filter(p=>p.channel==='visible_stem'&&p.stem!==undefined);
function validProof(p:PreparedExpertReading,s:Scenario){
 const catalog=p.context.evidenceCatalog,index=p.context.evidenceIndex;
 const claims=new Map(catalog.map(c=>[c.claimId,c])), evidence=new Map(index.map(e=>[e.claimId,e]));
 const duplicate=new Set<string>(), seen=new Set<string>();
 for(const list of [catalog,index]){seen.clear();for(const c of list){if(seen.has(c.claimId))duplicate.add(c.claimId);seen.add(c.claimId);}}
 return (id:string)=>{
  const c=claims.get(id),e=evidence.get(id);
  return !duplicate.has(id)&&c&&e&&c.snapshotId===p.person.snapshot.snapshotId&&c.scenarioRef===s.scenarioRef&&c.state==='active'&&c.factRefs.length&&c.sourceRefs.length&&same(c.factRefs,e.factRefs)&&same(c.sourceRefs,e.sourceRefs)&&same(c.upstreamClaimRefs,e.upstreamClaimRefs)&&c.methodologyRef.id===e.methodologyRef.id&&c.methodologyRef.version===e.methodologyRef.version&&same(c.ruleRefs.map(r=>r.ruleId+'@'+r.version),e.ruleRefs.map(r=>r.id+'@'+r.version))?c:undefined;
 };
}
const proofMatches=(c:InterpretationClaim|undefined,original:InterpretationClaim)=>c!==undefined&&JSON.stringify(c.value)===JSON.stringify(original.value);
function exactSettlements(p:PreparedExpertReading){
 const snap=p.person.snapshot,d=snap.derivedFacts;
 if(d.structuralRelations?.status!=='resolved'||d.stemInteractionSettlements?.status!=='resolved'||d.tenGods.status!=='resolved'||d.dayMaster.status!=='resolved')return [];
 const stems=slots.flatMap(slot=>{const f=snap.pillars[slot];return f.status==='resolved'?[{pillar:slot,stem:f.value.stem.value,element:f.value.stem.element}]:[];});
 if(stems.length!==4)return [];
 const expected=deriveAdoptedStemInteractionSettlements(d.structuralRelations.value,d.tenGods.value,d.dayMaster.value.value,stems);
 if(!same(expected.map(x=>JSON.stringify(x)),d.stemInteractionSettlements.value.map(x=>JSON.stringify(x))))return [];
 return d.stemInteractionSettlements.value;
}
function natalPair(p:PreparedExpertReading,s:Scenario,j:StemFiveCombinationJudgmentFact,get:ReturnType<typeof validProof>,settlements:ReturnType<typeof exactSettlements>){
 const dm=s.pillars.day?.stem.value;
 const paths=visible(s),tc=s.tongguanUse.claim,pc=s.patternJudgment.claim,sc=s.strengthJudgment.claim;
 const tongValid=proofMatches(get(tc.claimId),tc)&&JSON.stringify((tc.value as {paths?:unknown}).paths)===JSON.stringify(s.tongguanUse.paths),patternValid=proofMatches(get(pc.claimId),pc)&&JSON.stringify((pc.value as {functionalPaths?:unknown}).functionalPaths)===JSON.stringify(s.patternJudgment.functionalPaths);
 const match=(slot:PillarSlot,stem:HeavenlyStem)=>paths.filter(x=>x.slot===slot&&x.stem===stem);
 const participants=j.participants.map(x=>{
  const exact=match(x.pillar,x.stem);
  const path=tongValid&&exact.length===1?exact[0]:undefined;
  const settlement=settlements.find(z=>z.relationId===j.relationId);
  const local=settlement&&[settlement.participants.controller,settlement.participants.controlled].find(z=>z.pillar===x.pillar&&z.stem===x.stem);
  const corroborated=!!path&&!!local&&path.relationIds.includes(j.relationId)&&j.formation.positionalClass==='adjacent'&&j.competition.status==='none';
  const state=corroborated&&local.functionState==='impaired'&&path.state==='damaged'?'damaged':corroborated&&local.functionState==='constrained'?'limited':j.binding.combinationRemoval==='restricted_occurrence'&&x.stem!==dm?'source_scoped_access_restricted':'withheld';
  const alternatives=tongValid&&dm!==undefined?paths.filter(a=>a.stem!==undefined&&a.slot!==x.pillar&&a.slot!=='day'&&!j.participants.some(q=>q.pillar===a.slot)&&getTenGod(dm,a.stem)===getTenGod(dm,x.stem)&&a.state==='effective'&&a.rootPositions.length>0):[];
  const geju=patternValid?s.patternJudgment.functionalPaths?.filter(a=>a.position===x.pillar&&a.component==='stem'&&a.stem===x.stem)??[]:[];
  const roots=path?.rootPositions.map(slot=>{const h=s.tongguanUse.paths.filter(a=>a.channel==='hidden_stem'&&a.slot===slot&&a.stem===x.stem);return {slot,hiddenPathId:h.length===1?h[0]!.id:null,rootFunction:h.length===1&&h[0]!.state==='damaged'?'damaged_in_tongguan':geju.some(a=>a.activeRoots.includes(slot))?'active_in_pattern':'membership_only',claimIds:sortedUnique([...(h.length===1?[tc.claimId]:[]),...(geju.some(a=>a.activeRoots.includes(slot))?[pc.claimId]:[])])};})??[];
  return {roots,key:key(x.pillar,x.stem),slot:x.pillar,stem:x.stem,tenGod:dm===undefined?null:getTenGod(dm,x.stem),state,settlementId:local?settlement?.settlementId:null,upstreamFunction:local?.functionState??null,pathId:path?.id??null,pathState:path?.state??null,rootMembership:path?.rootPositions??[],activePatternRoots:geju.flatMap(a=>a.activeRoots),patternLimitations:geju.flatMap(a=>a.limitations),alternativePathIds:alternatives.map(a=>a.id),sameRoleOtherPath:alternatives.length>0?'independent_effective_path_observed':'not_established',wholeFunctionLoss:'withheld' as const,claimIds:sortedUnique([...(path?[tc.claimId]:[]),...(geju.length?[pc.claimId]:[])])};
 });
 const independent=tongValid?paths.filter(a=>a.element===j.transformationElement&&a.state==='effective'&&a.rootPositions.length>0&&!j.participants.some(x=>x.pillar===a.slot)): [];
 const pressure=tongValid?paths.filter(a=>control[a.element]===j.transformationElement&&!j.participants.some(x=>x.pillar===a.slot)):[];
 const signature=slots.map(slot=>{const f=s.pillars[slot];return f?f.stem.value+f.branch.value:'?';}).join('/');
 const exactRen=signature==='을축/갑신/갑진/기사'&&j.pairId==='JIA_JI'&&j.participants.some(x=>x.isDayMaster)&&j.participants.some(x=>x.pillar==='hour');
 const exactNonDay=signature==='정축/임자/신사/병신'&&j.pairId==='DING_REN'&&j.participants.every(x=>!x.isDayMaster)&&p.person.birth.sexForTraditionalCalculation==='female';
 const exactXu=signature==='을유/갑신/정사/경술'&&j.pairId==='YI_GENG';
 const exactGao=signature==='경오/을유/갑자/을해'&&j.pairId==='YI_GENG'&&j.participants.some(x=>x.pillar==='month');
 const retainOfficer=dm==='갑'&&['인','묘'].includes(s.pillars.month?.branch.value??'')&&s.pillars.year?.stem.value==='병'&&s.pillars.month?.stem.value==='신'&&s.pillars.hour?.stem.value==='신'&&j.pairId==='BING_XIN'&&j.participants.some(x=>x.pillar==='month');
 const nonDay=j.transformation.scope==='non_day_master_pair';
 const sourceVerdict=exactNonDay?'ren_exact_non_day_wood_transformation':exactRen?'ren_exact_day_master_transformation':exactXu?'xu_exact_remote_association':exactGao?'ziping_exact_separated_rivalry':retainOfficer?'ziping_one_officer_retained':'withheld';
 const support=nonDay&&j.formation.binaryEffectiveCombination==='established_in_bounded_model'&&j.transformation.seasonal.diTianSuiSeasonSupported&&independent.length>0&&pressure.length===0?'independent_support_observed':'withheld';
 const sourceRoleRestriction=dm==='갑'&&j.formation.binaryEffectiveCombination==='established_in_bounded_model'&&nonDay?participants.filter(q=>(j.pairId==='BING_XIN'&&['정관','식신'].includes(q.tenGod??''))||(j.pairId==='WU_GUI'&&['편재','정인'].includes(q.tenGod??''))).map(q=>q.key):[];
 const retainedRole=retainOfficer?{key:'hour:stem:신',tenGod:'정관',sourceState:'one_officer_retained_in_source_model',actualState:tongValid?match('hour','신')[0]?.state??'withheld':'withheld',claimIds:tongValid?[tc.claimId]:[]}:null;
 const nonDayConditions={seasonalSupport:j.transformation.seasonal.diTianSuiSeasonSupported,rootMembership:j.transformation.support.transformationElementRootOccurrences,independentSupportPathIds:independent.map(x=>x.id),unresolvedControlPathIds:pressure.map(x=>x.id),originalRoots:participants.flatMap(x=>x.roots.map(r=>({...r,participantKey:x.key}))),competition:j.competition.status,actualBranchAssistance:independent.length?'independent_visible_path_effective':'not_established',transformationSufficiency:'withheld' as const};
 const claimIds=sortedUnique([...participants.flatMap(x=>x.claimIds),...(tongValid?[tc.claimId]:[]),...(patternValid?[pc.claimId]:[]),...(sc&&proofMatches(get(sc.claimId),sc)?[sc.claimId]:[])]);
 return {judgmentId:j.judgmentId,relationId:j.relationId,pairId:j.pairId,scope:j.transformation.scope,formation:j.formation.state,sourceVerdict,sourceRoleRestriction,retainedRole,nonDayConditions,nonDaySupport:support,transformationElement:j.transformationElement,independentSupportPathIds:independent.map(x=>x.id),pressurePathIds:pressure.map(x=>x.id),participants,wholeTransformation:'withheld' as const,wholeFunctionLoss:'withheld' as const,sourceIds:sortedUnique([...j.sourceIds,STEM_DEPTH_SOURCES.xu,STEM_DEPTH_SOURCES.zipingEdition,...(exactNonDay?[STEM_DEPTH_SOURCES.renNonDay]:[])]),factRefs:sortedUnique([...j.factRefs,...(participants.some(x=>x.settlementId)?['derivedFacts.stemInteractionSettlements']:[])]),claimIds,holds:['transformation_root_effectiveness_and_original_root_diversion_required','no_global_role_reassignment','no_general_huaqi_inference_from_example']};
}
function memberNode(path:Path,dm:HeavenlyStem):CompoundNode|undefined{
 if(path.channel!=='visible_stem'||path.stem===undefined)return undefined;
 const tenGod=getTenGod(dm,path.stem);
 return {id:path.id,key:key(path.slot,path.stem),tenGod,family:family(tenGod),state:path.state,factPath:'pillars.'+path.slot+'.value.stem',roots:path.rootPositions};
}
function reviewFrame(s:Scenario,f:FlowFrame,base:ResolvedFrame|undefined,get:ReturnType<typeof validProof>,pairs:ReturnType<typeof natalPair>[]){
 const scope=readCompoundScope(f,get,s.tongguanUse.claim.claimId);
 const withheld=()=>({frameId:f.id,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,reason:'exact_scope_or_evidence_missing',observations:[],newCandidates:[],candidateReviews:[],claimIds:[] as string[]});
 if(!scope||!base||!scope.actual||!s.pillars.day||f.layers.some(l=>l.occurrenceKey!=='occurrence/'+l.kind+'/'+l.start+'/'+l.pillar))return withheld();
 const temporal=scope.value.temporalPaths;
 if(f.layers.some(l=>{const vis=temporal.filter(x=>x.layerId===l.layerId&&x.channel==='visible_stem'&&x.layer===l.kind);const hid=temporal.filter(x=>x.layerId===l.layerId&&x.channel==='hidden_stem').map(x=>x.stem);const branch=l.pillar[1] as EarthlyBranch;return vis.length!==1||vis[0]!.stem!==l.pillar[0]||!same(hid,getHiddenStemMembership(branch));}))return withheld();
 const actual=scope.actual.value as typeof scope.actual.value&Pick<TemporalActualEffects,'contacts'>;
 if(!Array.isArray(actual.contacts))return withheld();
 const claims=[scope.final.claimId,scope.tongguan.claimId,scope.actual.claim.claimId];
 const candidateReviews=base.newPairCandidates.map(c=>{const ids=c.participants.map(q=>q.layer==='natal'?'natal:'+q.pillar:f.layers.find(l=>l.occurrenceKey===q.positionId)?.layerId??'missing');const contacts=actual.contacts.filter(x=>x.kind==='stem_five_combination'&&x.component==='stem'&&same(x.nodes,ids));return {candidateId:c.candidateId,contactState:contacts.length===1?'exact_contact_observed':'withheld',contactIds:contacts.map(x=>x.id),candidateDegrees:c.participantCandidateDegrees,wholeBinding:'withheld' as const,claimIds:claims};});
 const observations=pairs.map(pair=>{
  const delta=base.existingPairChanges.find(x=>x.judgmentId===pair.judgmentId);
  const members=pair.participants.flatMap(p=>{
   const path=visible(s).find(a=>a.slot===p.slot&&a.stem===p.stem),node=path&&memberNode(path,s.pillars.day!.stem.value);
   if(!node)return [];
   const effects=scope.value.natalPathEffects.filter(e=>e.pathId===node.id&&e.slot===p.slot&&e.stem===p.stem&&e.channel==='visible_stem');
   if(effects.length!==1)return [];
   const state=classifyCompoundMember(node,effects[0]!,scope.actual!.value.roots,claims);
   return [{key:p.key,...state,pairSettlementLinked:p.settlementId!==null&&p.settlementId!==undefined&&state.settlementIds.includes(p.settlementId),causalAttribution:'not_assigned' as const}];
  });
  const condition=delta?.sourceScopedVerdictAfter==='yuanhai_wood_luck_obstruction'?'source_scoped_wood_obstruction':delta?.changeKinds.includes('counterpart_candidate_added')?'competition_added':delta?.changeKinds.includes('transformation_control_pressure_added')?'control_pressure_observed':delta?.changeKinds.includes('transformation_element_root_added')||delta?.changeKinds.includes('transformation_element_visible')?'support_observed':'no_new_condition_observed';
  const supportPaths=temporal.filter(x=>x.channel==='visible_stem'&&x.element===pair.transformationElement&&x.state==='rooted_season_supported'&&['available','strengthened'].includes(x.rootFunction));
  const pressurePaths=temporal.filter(x=>x.channel==='visible_stem'&&control[x.element]===pair.transformationElement&&x.state==='rooted_season_supported'&&['available','strengthened'].includes(x.rootFunction));
  return {judgmentId:pair.judgmentId,condition,rootedSupportPathIds:supportPaths.map(x=>x.id),rootedPressurePathIds:pressurePaths.map(x=>x.id),conditionStrength:supportPaths.length&&pressurePaths.length?'mixed':supportPaths.length?'rooted_support_observed':pressurePaths.length?'rooted_pressure_observed':'withheld',changeKinds:delta?.changeKinds??[],newCandidateIds:delta?.newCandidateIds??[],members,claimIds:claims,wholeTransformation:'withheld' as const,wholeRecovery:'withheld' as const};
 });
 return {frameId:f.id,start:f.start,endExclusive:f.endExclusive,status:'resolved' as const,observations,newCandidates:base.newPairCandidates,candidateReviews,claimIds:claims};
}
export function reviewV11StemDepth(p:PreparedExpertReading){
 const base=reviewV11StemAndCompound(p);
 const settlements=exactSettlements(p);
 const scenarios=p.person.assessment.scenarios.map(s=>{
  const get=validProof(p,s),scope=base.stemReview.scenarios.find(x=>x.natalClaimId===s.integratedYongshin.claim.claimId),time=p.person.chronology?.scenarios.find(x=>x.natalClaimId===s.integratedYongshin.claim.claimId);
  const canonical=base.stemReview.natal.positions.length===4&&base.stemReview.natal.positions.every(n=>s.pillars[n.pillar]?.stem.value===n.stem&&s.pillars[n.pillar]?.branch.value===n.branch);
  const pairs=canonical&&base.stemReview.natal.status==='resolved'&&p.person.birth.time.known&&p.person.assessment.scenarios.length===1?base.stemReview.natal.judgments.map(j=>natalPair(p,s,j,get,settlements)):[];
  const originals=[...(scope?.independent??[]),...(scope?.combined??[])].filter((x):x is ResolvedFrame=>x.status==='resolved');
  const run=(f:FlowFrame)=>reviewFrame(s,f,originals.find(x=>x.frameId===f.id),get,pairs);
  const independent=(time?.parentFrames??[]).filter(f=>f.layers.length===1).map(run);
  const combined=(time?.frames??[]).map(run);
  const transitions=combined.slice(1).flatMap((b,i)=>{
   const a=combined[i]!;
   if(a.endExclusive!==b.start||a.status!=='resolved'||b.status!=='resolved')return [];
   const expired=a.newCandidates.filter(c=>!b.newCandidates.some(n=>n.candidateId===c.candidateId)).map(c=>c.candidateId);
   const formed=b.newCandidates.filter(c=>!a.newCandidates.some(n=>n.candidateId===c.candidateId)).map(c=>c.candidateId);
   return [{beforeId:a.frameId,afterId:b.frameId,sourceEndedCandidateIds:expired,newlyObservedCandidateIds:formed,conditionChanges:b.observations.flatMap(o=>{const prior=a.observations.find(x=>x.judgmentId===o.judgmentId);return prior&&prior.condition!==o.condition?[{judgmentId:o.judgmentId,before:prior.condition,after:o.condition,sourceScopedObstructionNoLongerObserved:prior.condition==='source_scoped_wood_obstruction'&&o.condition!=='source_scoped_wood_obstruction'}]:[];}),memberChanges:b.observations.flatMap(o=>{const prior=a.observations.find(x=>x.judgmentId===o.judgmentId);return o.members.flatMap(m=>{const old=prior?.members.find(q=>q.key===m.key&&q.nodeId===m.nodeId);return old&&old.state!==m.state?[{judgmentId:o.judgmentId,key:m.key,before:old.state,after:m.state,sourceScopedChangeOnly:true as const}]:[];});}),wholeFunctionRecovery:'withheld' as const,wholeFunctionEnding:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}];
  });
  const methodClaims=[s.integratedYongshin.claim,s.fuyiUse.claim,s.gejuUse.claim,s.tiaohouUse.claim,s.bingyakUse.claim,s.tongguanUse.claim,s.jonggyeokUse.claim].filter(c=>c!==undefined&&proofMatches(get(c.claimId),c));
  const localEffects=pairs.flatMap(j=>j.participants.map(n=>({judgmentId:j.judgmentId,nodeKey:n.key,state:n.state,sourceVerdict:j.sourceVerdict,sourceRoleRestricted:j.sourceRoleRestriction.includes(n.key),claimIds:n.claimIds,settlementId:n.settlementId})));
  const methodImpact=methodClaims.some(c=>c?.claimId===s.integratedYongshin.claim.claimId)?s.integratedYongshin.methods.flatMap(m=>get(m.claimId)?m.candidates.flatMap(c=>c.paths.filter(q=>q.component==='stem').flatMap(q=>localEffects.filter(e=>e.nodeKey===q.slot+':stem:'+q.stem).map(e=>({...e,method:m.method,originalDirection:c.direction,originalCertainty:c.certainty,originalPathId:q.id,methodClaimId:m.claimId,reviewRequired:e.state!=='withheld'||e.sourceRoleRestricted||e.sourceVerdict!=='withheld',originalResultReplaced:false as const})))):[]):[];
  const originalChains=base.previous.sharedCompoundReview.scenarios.find(q=>q.scenarioRef===s.scenarioRef)?.candidates??[];
  const chainReview=originalChains.flatMap(c=>{
   const effects=c.nodes.flatMap(n=>localEffects.filter(e=>e.nodeKey===n.key));
   if(!effects.length)return [];
   const valid=c.claimIds.length>0&&c.claimIds.every(id=>!!get(id));
   const bounded=valid?effects.filter(e=>e.claimIds.length>0&&['limited','damaged'].includes(e.state)):[];
   return [{chainId:c.id,kind:c.kind,previousConnection:c.connection,previousCapacity:c.capacity,researchCapacityGate:bounded.length?'local_limitation_observed':valid&&effects.some(e=>e.sourceRoleRestricted||e.sourceVerdict!=='withheld')?'source_scope_review_required':'withheld',effects,claimIds:valid?sortedUnique([...c.claimIds,...bounded.flatMap(e=>e.claimIds)]):[],wholeCapacityReassigned:false as const}];
  });
  const specialistReview=[{chapterId:'career.promotion',previousCoverage:base.previous.promotion.coverage,chainIds:base.previous.promotion.responsibilityChain.candidates.map(c=>c.candidateId)},{chapterId:'business.expand',previousCoverage:base.previous.businessExpansion.coverage,chainIds:base.previous.businessExpansion.expansionChain.candidates.map(c=>c.candidateId)}].map(x=>({...x,chainReview:chainReview.filter(c=>x.chainIds.includes(c.chainId)),supportChanged:false as const}));
  const upstreamClaimRefs=sortedUnique([...methodImpact.map(m=>m.methodClaimId),...chainReview.flatMap(c=>c.claimIds),...methodClaims.map(c=>c!.claimId),...pairs.flatMap(x=>x.claimIds),...independent.flatMap(x=>x.claimIds),...combined.flatMap(x=>x.claimIds)]);
  const sourceRefs=sortedUnique([...pairs.flatMap(x=>x.sourceIds),...upstreamClaimRefs.flatMap(id=>get(id)?.sourceRefs??[])]);
  const factRefs=sortedUnique([...pairs.flatMap(x=>x.factRefs),...upstreamClaimRefs.flatMap(id=>get(id)?.factRefs??[])]);
  const value={status:canonical&&p.person.birth.time.known&&p.person.assessment.scenarios.length===1?'resolved':'withheld',pairs,independent,combined,transitions,methodImpact,chainReview,specialistReview,previousStrength:s.strengthJudgment.verdict,previousPattern:s.patternJudgment.status,previousIntegratedClaimId:s.integratedYongshin.claim.claimId,previousMethodClaims:methodClaims.map(c=>({claimId:c!.claimId,claimType:c!.claimType})),wholeReassessmentAuthorized:false as const};
  const claimId=contentId('v11_stem_depth',{snapshotId:p.person.snapshot.snapshotId,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:p.person.snapshot.snapshotId,...(s.scenarioRef===undefined?{}:{scenarioRef:s.scenarioRef}),taxonomy:{tier:'T8',category:'general',subcategory:'stem_depth_research'},claimType:'V11_STEM_DEPTH_RESEARCH',subject:'exact_stem_occurrence',predicate:'bounded_source_and_function_review',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-stem-depth',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-stem-depth',version:METHOD.version}]};
  return {...value,scenarioRef:s.scenarioRef,claim,index};
 });
 const links=base.links.map(l=>({...l,depth:scenarios.find(s=>s.scenarioRef===l.scenarioRef)?.pairs.find(j=>j.judgmentId===l.judgmentId)?.participants.find(p=>p.key===l.nodeKey)??null,previousResultReplaced:false as const}));
 return {base,scenarios,links,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
