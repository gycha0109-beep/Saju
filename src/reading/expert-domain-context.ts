import { reviewCareerRoutes, reviewMonthlySupport, reviewDomainRelations, reviewNatalDomainDirections } from './expert-domain-closure.js';
import { evaluateResearchShinsal, SHINSAL_SOURCES, compareXianchiWitnesses, XIANCHI_BASE_WITNESS } from './expert-shinsal-research.js';
import { historicalKinRules, DOMAIN_RESIDUAL_SOURCES, KIN_SOURCE, KIN_CORROBORATION, KIN_COUNTER_SOURCE, DAYUN_SOURCE, type KinRule } from '../research/expert-domain-residual-sources.js';
import { bindExistingDomainPeriodThemes } from './expert-domain-period-themes.js';
import type { CanonicalSajuSnapshot, PillarSlot, HeavenlyStem, TenGod } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { ExpertTemporalChronology } from './expert-temporal-chronology.js';
import type { FlowFrame, FlowRecord } from './expert-temporal-flow-series.js';
import type { InterpretationExecutionResult } from '../interpretation/interpretation-engine.js';
import type { NatalFiveDomainMultifactorReports } from '../preview/natal-five-domain-multifactor-reader.js';
import { buildFamilyCanonicalObservationPreview } from '../preview/family-parents-children-observation-preview.js';
import { buildSpousePositionSnapshotResearchReading } from '../preview/spouse-position-birth-research-runtime.js';
import { contentId, sortedUnique } from './expert-temporal-final-relations.js';
import { getTenGod } from 'manseryeok';

export const EXPERT_DOMAIN_KEYS=['general','wealth','career','business','relationship'] as const;
type Domain=typeof EXPERT_DOMAIN_KEYS[number];
type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type ChronologyScenario=ExpertTemporalChronology['scenarios'][number];
type Section=NatalFiveDomainMultifactorReports[Domain]['sections'][number];
export type ExpertDomainExecutions=Readonly<Record<Domain,InterpretationExecutionResult>>;
const METHOD={id:'M-EXPERT-DOMAIN-EVIDENCE-LINK',version:'1.0.0-research'} as const;
const SLOT_KO={year:'연주',month:'월주',day:'일주',hour:'시주'};
export interface DomainOccurrence {
  factPath:string;slot:PillarSlot;channel:'stem'|'branch'|'hidden';tenGod:TenGod;
  stem?:HeavenlyStem;keys:readonly string[];
}
const exact=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
export function resolveDomainOccurrence(snapshot:CanonicalSajuSnapshot,path:string):DomainOccurrence|undefined {
  const visible=/^derivedFacts\.tenGods\.value\.(year|month|day|hour)\.(stem|branch)\.value$/u.exec(path);
  if(visible){
    const slot=visible[1] as PillarSlot,channel=visible[2] as 'stem'|'branch';
    const tenGods=snapshot.derivedFacts.tenGods,p=snapshot.pillars[slot];
    if(tenGods.status!=='resolved'||p.status!=='resolved')return;
    const t=tenGods.value[slot][channel];
    if(t?.status!=='resolved'||t.value==='일간'||slot==='day'&&channel==='stem')return;
    if(channel==='stem')return {factPath:path,slot,channel,tenGod:t.value,stem:p.value.stem.value,keys:[slot+':stem:'+p.value.stem.value]};
    // A representative branch label is not proof of a particular hidden stem.
    return {factPath:path,slot,channel,tenGod:t.value,keys:[]};
  }
  const hidden=/^derivedFacts\.hiddenStems\.(year|month|day|hour)\.value\.([0-2])$/u.exec(path);
  if(!hidden)return;
  const slot=hidden[1] as PillarSlot,h=snapshot.derivedFacts.hiddenStems?.[slot],dm=snapshot.derivedFacts.dayMaster;
  if(h?.status!=='resolved'||dm.status!=='resolved')return;
  const stem=h.value[Number(hidden[2])];if(!stem)return;
  return {factPath:path,slot,channel:'hidden',tenGod:getTenGod(dm.value.value,stem),stem,keys:[slot+':branch:'+stem,'natal:'+slot+':'+stem]};
}
function exactSectionClaim(s:Section,domain:Domain,execution:InterpretationExecutionResult){
  const claims=execution.claims.filter(c=>c.state==='active'&&c.scenarioRef===undefined&&c.taxonomy.tier==='T8'&&c.taxonomy.category===domain&&
    c.claimType===s.claimType&&c.ruleRefs.some(r=>r.ruleId===s.ruleId)&&exact(c.upstreamClaimRefs,s.upstreamClaimIds)&&exact(c.sourceRefs,s.sourceIds));
  return claims.length===1?claims[0]:undefined;
}
const linkedKeyCache=new WeakMap<FlowRecord,readonly string[]>();
const frameRecordIndexCache=new WeakMap<FlowFrame,ReadonlyMap<string,readonly number[]>>();
function linkedKeys(record:FlowRecord){
  const cached=linkedKeyCache.get(record);if(cached)return cached;
  // Relation targets contain JSON-encoded member action keys. Only decode the
  // explicit member targets; do not match words inside evidence or conditions.
  const target=record.target;
  const members=record.role==='direct_method_relation'?target.split(' / ').flatMap(x=>{
    try{const parsed:unknown=JSON.parse(x);return Array.isArray(parsed)&&typeof parsed[1]==='string'?[parsed[1]]:[];}catch{return [];}
  }):target.split(' / ');
  const keys=sortedUnique([...members,...record.routeKeys]);
  linkedKeyCache.set(record,keys);
  return keys;
}
function frameRecordIndex(frame:FlowFrame){
  const cached=frameRecordIndexCache.get(frame);if(cached)return cached;
  const building=new Map<string,number[]>();
  for(let i=0;i<frame.records.length;i++){
    const record=frame.records[i]!;if(record.kind==='climate')continue;
    for(const key of linkedKeys(record)){
      let positions=building.get(key);
      if(!positions){positions=[];building.set(key,positions);}
      positions.push(i);
    }
  }
  frameRecordIndexCache.set(frame,building);
  return building;
}
export function selectExactDomainRecords(frame:FlowFrame,keys:readonly string[]){
  if(!keys.length)return [];
  const index=frameRecordIndex(frame),positions=new Set<number>();
  for(const key of keys)for(const position of index.get(key)??[])positions.add(position);
  return [...positions].sort((a,b)=>a-b).map(position=>frame.records[position]!);
}
function natalContext(snapshot:CanonicalSajuSnapshot,n:Scenario,o:DomainOccurrence,extended=true){
  const strength=n.strengthJudgment.paths.filter(p=>p.slot===o.slot&&p.channel===o.channel&&p.tenGod===o.tenGod);
  const functional=n.patternJudgment.functionalPaths?.filter(p=>p.position===o.slot&&p.stem===o.stem&&p.component===(o.channel==='stem'?'stem':'branch')&&p.role===o.tenGod)??[];
  // Do not attach a representative branch judgment to a specific hidden stem.
  const methodPaths=n.integratedYongshin.methods.flatMap(m=>m.candidates.flatMap(c=>c.paths.filter(p=>o.keys.includes(p.key)).map(p=>({
    method:m.method,claimId:m.claimId,pathId:p.id,pathKey:p.key,state:p.state,direction:c.direction,certainty:c.certainty,action:c.action,conditions:c.conditions,risks:c.risks,
  }))));
  const relation=n.integratedYongshin.relationships.flatMap(r=>r.matchedPaths.filter(p=>o.keys.includes(p.key)).map(p=>({left:r.left,right:r.right,relation:r.relation,pathKey:p.key,rationale:r.rationale})));
  const geo=functional.map(p=>({state:p.activeRoots.length>0&&p.limitations.length===0?'working':p.limitations.length||extended&&p.rootLimitations.length>0?'limited':'unconfirmed',roots:p.roots,activeRoots:p.activeRoots,limitations:p.limitations,...(extended?{rootLimitations:p.rootLimitations}:{})}));
  const supportingRootKeys=sortedUnique(o.stem?functional.flatMap(p=>p.roots.flatMap(slot=>{const h=snapshot.derivedFacts.hiddenStems?.[slot];return h?.status==='resolved'&&h.value.includes(o.stem!)?['natal:'+slot+':'+o.stem]:[];})):[]);
  const relations=snapshot.derivedFacts.structuralRelations;
  const contacts=relations?.status==='resolved'?relations.value.filter(r=>r.participants.some(p=>p.pillar===o.slot&&p.component===(o.channel==='stem'?'stem':'branch'))).map(r=>({relationId:r.relationId,kind:r.kind,sourceIds:r.sourceIds,structuralOnly:true as const})):[];
  const settlements=snapshot.derivedFacts.stemInteractionSettlements;
  const stemSettlements=o.channel==='stem'&&settlements?.status==='resolved'?settlements.value.flatMap(r=>[r.participants.controller,r.participants.controlled].filter(p=>p.pillar===o.slot&&p.stem===o.stem).map(p=>({settlementId:r.settlementId,relationId:r.relationId,state:p.functionState,pairControlEffective:r.pairControlEffective}))):[];
  const channel=o.channel==='stem'?'visible_stem':o.channel==='hidden'?'hidden_stem':undefined;
  const localPaths=!extended||channel===undefined?[]:[...n.bingyakUse.paths.filter(p=>p.slot===o.slot&&p.channel===channel&&p.stem===o.stem).map(p=>({id:p.id,method:'bingyak',state:p.state,phase:p.seasonalPhase,rootPositions:p.rootPositions,visiblePositions:p.visiblePositions,relationIds:p.relationIds,claimId:n.bingyakUse.claim.claimId})),...n.tongguanUse.paths.filter(p=>p.slot===o.slot&&p.channel===channel&&p.stem===o.stem).map(p=>({id:p.id,method:'tongguan',state:p.state,phase:p.seasonalPhase,rootPositions:p.rootPositions,visiblePositions:p.visiblePositions,relationIds:p.relationIds,claimId:n.tongguanUse.claim.claimId}))];
  return {occurrence:o,supportingRootKeys,contacts,stemSettlements,localPaths,strength:strength.map(p=>({state:p.state,phase:p.phase,roots:p.origin,relations:p.relationIds,blocking:p.blockingRelationIds})),functional:geo,methodPaths,relations:relation,
    claimIds:sortedUnique([...(strength.length&&n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[]),...(geo.length?[n.patternJudgment.claim.claimId]:[]),...methodPaths.map(p=>p.claimId),...localPaths.map(p=>p.claimId),...(relation.length?[n.integratedYongshin.claim.claimId]:[])])};
}
function temporalLinks(c:ChronologyScenario,keys:readonly string[]){
  const frames=[...c.frames,...c.parentFrames];
  const matches=new Map(frames.map(f=>[f.id,selectExactDomainRecords(f,keys)]));
  const frameKeys=new Map(frames.map(f=>[f.id,new Set((matches.get(f.id)??[]).map(r=>r.key))]));
  const matchedKeys=new Set([...frameKeys.values()].flatMap(set=>[...set]));
  const evidence=(frameId:string)=>matches.get(frameId)??[];
  const has=(frameId:string,key:string)=>frameKeys.get(frameId)?.has(key)??false;
  const periods=c.periodSummaries.flatMap(p=>{
    const independent=c.parentFrames.filter(f=>f.layers.length===1&&f.layers[0]?.occurrenceKey===p.occurrenceKey).flatMap(f=>evidence(f.id).map(r=>({frameId:f.id,recordKey:r.key,recordRefs:r.recordRefs,claimIds:r.claimIds,state:r.state,certainty:r.certainty})));
    const observed=p.observedIntervals.flatMap(i=>evidence(i.frameId).map(r=>({frameId:i.frameId,start:i.start,endExclusive:i.endExclusive,recordKey:r.key,recordRefs:r.recordRefs,claimIds:r.claimIds,state:r.state,certainty:r.certainty})));
    return independent.length||observed.length?[{kind:p.kind,pillar:p.pillar,occurrenceKey:p.occurrenceKey,effectiveStart:p.effectiveStart,effectiveEndExclusive:p.effectiveEndExclusive,independent,observed}]:[];
  });
  const changes=c.transitions.flatMap(t=>t.changes.filter(x=>x.state!=='maintained'&&(has(t.beforeId,x.key)||has(t.afterId,x.key))).map(x=>({transitionId:t.id,at:t.at,boundaries:t.boundaries,change:x,major:t.majorChangeIds.includes(x.id)})));
  const episodes=c.episodes.filter(e=>matchedKeys.has(e.key)&&e.frameIds.every(id=>has(id,e.key)));
  const overlays=c.overlays.flatMap(o=>o.comparison.changes.filter(x=>x.state!=='maintained'&&(has(o.frameId,x.key)||has(o.parentId,x.key))).map(x=>({kind:o.kind,frameId:o.frameId,parentId:o.parentId,change:x})));
  const current=c.currentFrameId?evidence(c.currentFrameId):[];
  return {periods,changes,episodes,overlays,current,claimIds:sortedUnique([c.claim.claimId,...[...matches.values()].flatMap(rs=>rs.flatMap(r=>r.claimIds))])};
}
function buildLinkClaim(snapshot:CanonicalSajuSnapshot,domain:Domain|'family'|'spouse'|'life_stage'|'shinsal',value:unknown,upstream:readonly InterpretationClaim[],extraFactPaths:readonly string[],extraSources:readonly string[]=[],subcategory='expert_evidence_link_research',tier:'T7'|'T8'|'T9'='T8'){
  const sourceRefs=sortedUnique([...extraSources,...upstream.flatMap(c=>c.sourceRefs)]),factRefs=sortedUnique([...extraFactPaths,...upstream.flatMap(c=>c.factRefs)]),upstreamClaimRefs=sortedUnique(upstream.map(c=>c.claimId));
  const claimId=contentId('expert_domain_link',{snapshotId:snapshot.snapshotId,domain,value,upstreamClaimRefs,...(subcategory==='expert_evidence_link_research'?{}:{subcategory,tier,sourceRefs,factRefs})});
  const ruleId=subcategory==='expert_evidence_link_research'?'expert-domain-evidence-link.v1':'expert-domain-'+subcategory+'.v1';
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier,category:domain==='spouse'?'relationship':domain,subcategory},
    claimType:'EXPERT_DOMAIN_EVIDENCE_LINK',subject:domain,predicate:'existing_domain_meaning_with_exact_function_context',value,methodologyRef:METHOD,
    ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
  return {claim,index};
}
/** Extends the existing source-bound reader, never a new product or T8 meaning rule. */
export function attachExpertDomainContext(snapshot:CanonicalSajuSnapshot,reports:NatalFiveDomainMultifactorReports,executions:ExpertDomainExecutions,assessment:ExpertNatalResearchAssessment,chronology?:ExpertTemporalChronology){
  if(snapshot.snapshotId!==assessment.snapshotId||snapshot.calculationHash!==assessment.calculationHash||
    chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash))throw new Error('Domain chart mismatch');
  const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
  const c=n&&chronology?.scenarios.length===1&&chronology.scenarios[0]?.natalClaimId===n.integratedYongshin.claim.claimId?chronology.scenarios[0]:undefined;
  const catalog=new Map<string,InterpretationClaim>();
  const indexes=new Map<string,EvidenceIndexEntry>(Object.entries(assessment.evidenceIndex));
  for(const item of [...assessment.sourceEvidenceClaims,...(n?[n.integratedYongshin.claim,n.patternJudgment.claim,...(n.strengthJudgment.claim?[n.strengthJudgment.claim]:[]),n.gejuUse.claim,n.fuyiUse.claim,n.tiaohouUse.claim,n.bingyakUse.claim,n.tongguanUse.claim,n.jonggyeokUse.claim]:[]),...(c?[c.claim,...c.upstreamClaims]:[])])catalog.set(item.claimId,item);
  if(c){indexes.set(c.index.claimId,c.index);for(const e of c.upstreamEvidence)indexes.set(e.claimId,e);}
  const publish=(domain:Domain|'family'|'spouse'|'life_stage'|'shinsal',value:unknown,ids:readonly string[],facts:readonly string[],sources:readonly string[]=[],subcategory='expert_synthesis_research',tier:'T7'|'T8'|'T9'='T8')=>{
    const upstream=sortedUnique(ids).flatMap(id=>{const cl=catalog.get(id);return cl&&indexes.has(id)?[cl]:[];});
    const unresolvedUpstreamIds=sortedUnique(ids.filter(id=>!upstream.some(cl=>cl.claimId===id)));
    const result=buildLinkClaim(snapshot,domain,{value,unresolvedUpstreamIds,productionAuthority:false},upstream,facts,sources,subcategory,tier);
    catalog.set(result.claim.claimId,result.claim);indexes.set(result.index.claimId,result.index);
    return {...result,unresolvedUpstreamIds};
  };
  const domains=EXPERT_DOMAIN_KEYS.map(domain=>{
    const report=reports[domain],execution=executions[domain];
    if(report.snapshotId!==snapshot.snapshotId||report.calculationHash!==snapshot.calculationHash||execution.run.snapshotId!==snapshot.snapshotId||execution.run.snapshotHash!==snapshot.calculationHash||!execution.integrity.valid)throw new Error('Domain report/execution mismatch');
    for(const cl of execution.claims)catalog.set(cl.claimId,cl);
    for(const [id,e] of Object.entries(execution.evidenceIndex))indexes.set(id,e);
    const all:readonly Section[]=domain==='career'?[...reports.career.sections,...reports.career.additionalVerifiedSections]:report.sections;
    const sections=all.map(section=>{
      const paths='calculatedFactPaths' in section?section.calculatedFactPaths:section.observedFactPaths;
      const origin=exactSectionClaim(section,domain,execution);
      if(!origin||!indexes.has(origin.claimId))throw new Error('Selected section has no exact existing T8 authority');
      const occurrences=paths.map(p=>resolveDomainOccurrence(snapshot,p));
      if(occurrences.some(p=>p===undefined))throw new Error('Unresolved selected fact path');
      const resolved=occurrences.filter((o):o is DomainOccurrence=>o!==undefined);
      const functions=n?resolved.map(o=>{const {localPaths,...legacy}=natalContext(snapshot,n,o,false);void localPaths;return legacy;}):[];
      const keys=sortedUnique([...resolved.flatMap(o=>o.keys),...functions.flatMap(f=>[...f.supportingRootKeys,...f.methodPaths.map(p=>p.pathId)])]);
      const temporal=c&&keys.length?temporalLinks(c,keys):undefined;
      const upstreamIds=sortedUnique([origin.claimId,...functions.flatMap(f=>f.claimIds),...(temporal?.claimIds??[])]);
      const upstream=upstreamIds.map(id=>catalog.get(id)).filter((x):x is InterpretationClaim=>x!==undefined&&indexes.has(x.claimId));
      const holds=sortedUnique([...(n?[]:['복수 또는 미확정 원국 시나리오를 합쳐 실제 기능을 판정하지 않습니다.']),...(resolved.some(o=>o.channel==='branch')?['지지 대표 십신은 개별 지장간의 실효로 승격하지 않습니다.']:[]),
        ...(temporal?.changes.length?[]:['해당 해석 문단의 정확한 작용 경로에 연결된 시간 변화가 확인되지 않았습니다.']), '용신의 국소 작용 방향은 분야의 현실적 유불리나 사건을 확정하지 않습니다.',
        ...upstreamIds.filter(id=>!upstream.some(cl=>cl.claimId===id)).map(id=>'상위 원문 미확인: '+id)]);
      const value={domain,sourceClaimId:origin.claimId,ruleId:section.ruleId,headline:section.headline,paragraph:section.paragraph,axis:section.axis,pattern:section.pattern,
        occurrences:resolved,functions,temporal,holds,domainOutcomeAuthorized:false as const};
      const published=buildLinkClaim(snapshot,domain,value,upstream,[...paths,...(functions.some(f=>f.contacts.length)?['derivedFacts.structuralRelations']:[]),...(functions.some(f=>f.stemSettlements.length)?['derivedFacts.stemInteractionSettlements']:[])]);
      catalog.set(published.claim.claimId,published.claim);indexes.set(published.index.claimId,published.index);
      return {...value,...published};
    });
    const period=c?bindExistingDomainPeriodThemes(snapshot,domain,c):undefined;
    for(const cl of period?.claims??[])catalog.set(cl.claimId,cl);
    for(const e of period?.evidence??[])indexes.set(e.claimId,e);
    const synthesis=synthesizeDomain(snapshot,n,c,domain,sections);
    const synthesisClaim=publish(domain,synthesis,synthesis.upstreamIds,[...synthesis.occurrences.map(o=>o.factPath),...(synthesis.functions.some(f=>f.contacts.length)?['derivedFacts.structuralRelations']:[]),...(synthesis.functions.some(f=>f.stemSettlements.length)?['derivedFacts.stemInteractionSettlements']:[])]);
    return {domain,title:report.title,state:report.state,sections,synthesis:{...synthesis,...synthesisClaim},periodThemes:period?.themes??[],missing:report.missing,limitations:report.limitations,meaningScope:'existing_source_bound_sections_only' as const};
  });
  const family=['parents','children'] as const;
  const kin=historicalKinRules(snapshot.input.sexForTraditionalCalculation).map(rule=>{
    const value=kinContext(snapshot,n,c,rule);
    return {...value,...publish(rule.role==='spouse'?'spouse':'family',value,value.upstreamIds,
      [...value.stars.map(o=>o.factPath),...value.palaceOccurrences.map(o=>o.factPath),...rule.palaces.map(s=>'pillars.'+s),'input.sexForTraditionalCalculation'],
      [KIN_SOURCE.sourceId,KIN_CORROBORATION.sourceId,KIN_COUNTER_SOURCE.sourceId],'historical_kin_structure_research')};
  });
  const spouseKin=kin.find(k=>k.rule.role==='spouse')!;
  const relationDomain=domains.find(d=>d.domain==='relationship')!;
  const humanSections=relationDomain.sections.filter(s=>s.occurrences.some(o=>FOCUS.relationship.includes(o.tenGod)));
  const human=synthesizeDomain(snapshot,n,c,'relationship',humanSections);
  const humanReading={...human,...publish('relationship',human,human.upstreamIds,human.occurrences.map(o=>o.factPath),[],'general_interpersonal_research')};
  const romanceParagraphs=['연애의 구조적 관찰은 배우자 관련 성과 일지의 현재 작용에 한정하며 실제 연애 성립과 결혼 사건을 구별합니다.',spouseKin.stars.length?'친밀한 관계를 살피는 전통 관찰 대상은 '+spouseKin.stars.map(pos).join(', ')+'이며 일반 교류의 비겁·식상 구조와 별개입니다.':'친밀한 관계의 전통 성 배정 또는 관찰 근거가 부족합니다.',...spouseKin.functions.filter(f=>isWorking(f)||isLimited(f)).map(summarizeFunction),'관계에 관련된 국소 시간 작용: '+periodParagraph(spouseKin.starTemporal),'상대방의 애정·행동·연애 횟수는 판단하지 않습니다.'];
  const romance={paragraphs:romanceParagraphs,
    ...publish('relationship',{scope:'romance_context',spouseStructureClaimId:spouseKin.claim.claimId,paragraphs:romanceParagraphs},[spouseKin.claim.claimId],['pillars.day'],[KIN_SOURCE.sourceId],'romance_structure_research')};
  const auxiliary=evaluateResearchShinsal(snapshot,n,c);
  const researchShinsal={...auxiliary,rules:auxiliary.rules.map(value=>({...value,...publish('shinsal',value,value.upstreamIds,value.factRefs,[value.rule.source],'shinsal_'+value.rule.id+'_research','T7')}))};
  const witness=compareXianchiWitnesses(auxiliary);
  const xianchiWitness={...witness,...publish('shinsal',witness,[researchShinsal.rules.find(r=>r.rule.id==='peach')!.claim.claimId],['pillars.year'],[XIANCHI_BASE_WITNESS.sourceId,SHINSAL_SOURCES[2].sourceId],'xianchi_witness_scope_research','T7')};
  const supplements=domains.map(d=>{
    const v=domainMeaningExtension(snapshot,n,c,d.domain,d.synthesis,d.periodThemes);
    const relatedStars=researchShinsal.rules.filter(r=>r.hits.length>0&&r.rule.id!=='peach'&&(d.domain==='general'||d.domain==='career'));
    const paragraphs=[...v.paragraphs,...relatedStars.flatMap(r=>r.hits.map(h=>r.rule.label+'의 보조 관찰: '+h.meaning))];
    return {domain:d.domain,...v,paragraphs,...publish(d.domain,{...v,paragraphs},[d.synthesis.claim.claimId,...v.upstreamIds,...relatedStars.map(r=>r.claim.claimId)],v.factRefs,[],'domain_meaning_extension_research')};
  });
  const romanceMeaning=relationshipMeaningExtension(snapshot,n,c,spouseKin.palaceFunctions,researchShinsal.rules.find(r=>r.rule.id==='peach'));
  const romanceExtension={...romanceMeaning,...publish('relationship',romanceMeaning,[romance.claim.claimId,...romanceMeaning.upstreamIds,...researchShinsal.rules.filter(r=>r.rule.id==='peach'&&r.hits.length).map(r=>r.claim.claimId)],romanceMeaning.factRefs,[SHINSAL_SOURCES[3].sourceId],'romance_conditional_application_research')};
  const targets=domains.filter(d=>d.domain!=='general').map(d=>{
    const focus=d.synthesis.functions.filter(f=>FOCUS[d.domain].includes(f.occurrence.tenGod));
    return {domain:d.domain,keys:sortedUnique([...functionKeys(focus),...d.periodThemes.filter(t=>(FOCUS[d.domain] as readonly string[]).includes(t.tenGod)).map(t=>t.stemKey)])};
  });
  const routes=n?reviewCareerRoutes(n.gejuUse.routes,n.patternJudgment):[];
  const monthly=c?reviewMonthlySupport(c.frames,c.parentFrames,targets):[];
  const domainRelations=c?reviewDomainRelations(c.frames,targets):[];
  const natalDirections=n?reviewNatalDomainDirections(n,targets):[];
  const closureParagraphs=[
    ...natalDirections.map(d=>'원국 재물 '+d.wealth.key+' '+ko(d.wealth.direction)+' / 직업 '+d.career.key+' '+ko(d.career.direction)+'. 독립된 방법과 작용 대상의 방향 차이이며 분야 전체 길흉이나 실제 상반의 확정은 아닙니다.'),
    ...routes.map(r=>(r.kind==='food_kill'?'식신제살':'관인·살인 연결')+'의 전체 성립 '+ko(r.state)+' — '+r.action+'; '+(r.holds.length?'미충족 조건: '+r.holds.map(k=>({rooted:'유효 통근',connected:'실제 연결',balanceResolved:'감당·균형',noOpposing:'반대 경로 해소',monthClear:'월령 제한 해소',patternFormed:'격 전체 성립'}[k]??k)).join('·'):'기존 성립 경로와 유효 근 확인')+'. 역할·책임과 조절 기능의 의미이며 직업 사건은 확정하지 않습니다.'),
    ...(monthly.length?monthly.map(m=>m.domains.map(ko).join('·')+'의 월운 한정 보완: '+m.target+' '+m.start+'~'+m.endExclusive+'에서 국소 회복·강화, 종료 후 '+ko(m.end.state)+' 확인. 세운 전체에 확대하지 않습니다.'):['대운·세운의 제한, 월운 보완, 이후 제한·종료를 동일 경로로 모두 확인한 구간은 없습니다. 확인된 개별 변화는 별도 보존합니다.']),
    ...domainRelations.flatMap(f=>[...f.differences.map(d=>f.start+'~'+f.endExclusive+' 재물 '+d.wealth.target+' '+(d.wealth.purpose==='supports'?'지원':'제약')+' / 직업 '+d.career.target+' '+(d.career.purpose==='supports'?'지원':'제약')+'. 독립 대상의 기능 방향 차이이며 상반 판정은 아닙니다.'),...f.relations.map(r=>f.start+'~'+f.endExclusive+' '+ko(r.state)+' : '+r.members.map(m=>m.domains.map(ko).join('·')+' '+ko(m.method)+' '+m.target).join(' / ')+'. 관계의 기존 근거만 적용합니다.'),...(f.coexistence?['동일 구간의 실제 상반과 보완을 각각 유지합니다. 긍정 작용으로 제약을 상쇄하지 않습니다.']:[])]),
    '분야별 종합 길흉, 관인·제살의 미확정 전체 성립, 미관찰 기간 및 독립 대상 사이의 충돌은 추정하지 않습니다.'
  ];
  const closureValue={routes,monthly,domainRelations,natalDirections,paragraphs:closureParagraphs,domainOutcomeAuthorized:false as const};
  const closure={...closureValue,...publish('general',closureValue,sortedUnique([...(n&&routes.length?[n.gejuUse.claim.claimId,n.patternJudgment.claim.claimId]:[]),...(c?[c.claim.claimId]:[]),...monthly.flatMap(m=>m.claimIds),...domainRelations.flatMap(f=>f.claimIds),...natalDirections.flatMap(d=>d.claimIds),...supplements.map(s=>s.claim.claimId)]),[],[],'domain_final_contrast_research')};
  const relationSupport=spouseKin.palaceFunctions.filter(f=>isWorking(f)&&!isLimited(f));
  const relationLimits=spouseKin.palaceFunctions.filter(isLimited);
  const relationshipScope={
    scope:'conditional_modern_application' as const,
    supportiveLocalPaths:relationSupport.map(f=>({position:pos(f.occurrence),keys:f.occurrence.keys,claimIds:f.claimIds})),
    limitedLocalPaths:relationLimits.map(f=>({position:pos(f.occurrence),keys:f.occurrence.keys,claimIds:f.claimIds})),
    confirmedContactEffects:romanceMeaning.effects.filter(e=>e.verdict.status!=='withheld'),
    directRomanceAuthority:false as const,
    paragraphs:[
      '전통 결합론의 생조와 제어 구별을 친밀한 교류를 살피는 조건부 질문에 한정해 응용합니다. 혼인·배우자성 배정이나 일반 교류의 성격 풀이를 복제하지 않습니다.',
      relationSupport.length?'일지의 독립 유효 근 경로 '+relationSupport.map(f=>pos(f.occurrence)).join('·')+'는 본인 명식의 관계 관련 기반을 살피는 근거입니다. 상대방의 애정이나 실제 관계 발전을 의미하지 않습니다.':'친밀한 교류에 연결할 일지의 독립 유효 경로 근거가 부족합니다.',
      relationLimits.length?'일지의 국소 제한 '+relationLimits.map(f=>pos(f.occurrence)).join('·')+'는 제약 조건을 함께 살필 근거입니다. 유효 경로가 있어도 이 제한을 상쇄하지 않으며 상대 행동·이별을 단정하지 않습니다.':'일지에 확인된 국소 제한은 기존 판정 범위 안에서만 읽습니다.',
      '함지의 지지 관찰과 판본별 추가 조건은 별도 근거이며 연애 성사·재회·외도 판단에는 사용하지 않습니다.'
    ]
  };
  const romanceScope={...relationshipScope,...publish('relationship',relationshipScope,[romanceExtension.claim.claimId,xianchiWitness.claim.claimId,...relationSupport.flatMap(f=>f.claimIds),...relationLimits.flatMap(f=>f.claimIds)],['pillars.day','derivedFacts.hiddenStems.day'],[SHINSAL_SOURCES[3].sourceId],'romance_bounded_application_research')};
  const dayun=independentDayun(snapshot,n,c).map(value=>({...value,...publish('life_stage',value,value.upstreamIds,[],[DAYUN_SOURCE.sourceId],'independent_dayun_research','T9')}));
  const kinMeaning=kin.map(k=>{
    const v=kinMeaningExtension(n,k.rule,k.functions);
    return {role:k.rule.role,...v,...publish(k.rule.role==='spouse'?'spouse':'family',v,[k.claim.claimId,...v.upstreamIds],k.stars.map(o=>o.factPath),[],'kin_function_meaning_research')};
  });
  const dayunMeaning=dayun.map(d=>{
    const v=dayunMeaningExtension(d,supplements);
    return {...v,...publish('life_stage',v,[d.claim.claimId,...v.upstreamIds],[],[DAYUN_SOURCE.sourceId],'dayun_domain_meaning_research','T9')};
  });
  return {snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,domains,
    family:family.map(scope=>buildFamilyCanonicalObservationPreview(snapshot,scope)),kin,romance,humanReading,dayun,researchShinsal,xianchiWitness,supplements,romanceExtension,romanceScope,kinMeaning,dayunMeaning,closure,residualSources:[...DOMAIN_RESIDUAL_SOURCES,...SHINSAL_SOURCES,XIANCHI_BASE_WITNESS],
    spouse:buildSpousePositionSnapshotResearchReading(snapshot).report,
    shinsal:{state:'not_connected' as const,registeredRules:[] as readonly string[],reason:'공식 승인 신살 규칙은 미연결 상태입니다. 별도 문헌 한정 연구용 후보는 신살 연구 판독에서 확인합니다.'},
    evidenceCatalog:[...catalog.values()].sort((a,b)=>a.claimId.localeCompare(b.claimId)),evidenceIndex:[...indexes.values()].sort((a,b)=>a.claimId.localeCompare(b.claimId)),
    productReleaseAuthorized:false as const,researchOnly:true as const};
}
export type ExpertDomainContext=ReturnType<typeof attachExpertDomainContext>;
const labels:Readonly<Record<string,string>>={hidden_only:'지장간 관찰',presence_only:'존재 관찰',not_established:'미성립',strong:'신강',weak:'신약',balanced:'중화',established:'성립',changed:'변화',rescued:'구응',provisional:'잠정',method_scoped:'방법별 한정',multi_role_complementary:'복수 작용 보완',actual_opposition_unresolved:'실제 상반 미해결',constrained:'제한',impaired:'손상',general:'전체 원국',wealth:'재물',career:'직업',business:'사업',relationship:'연애·인간관계',geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',actual:'근 기능',common:'공통 작용',confirmed:'국소 확인',conditional:'조건부',withheld:'유보',effective:'유효',observed:'관찰',restricted:'제약',working:'작용 확인',limited:'제한',unconfirmed:'미확정',maintained:'유지',strengthened:'강화',weakened:'약화',damaged:'손상',formed:'형성',ended:'종료',source_ended:'시간 출처 종료',recovered:'회복',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'신규 관찰',dayun:'대운',annual:'세운',monthly:'월운',actual_opposition:'실제 상반',complementary:'상호 보완',common_direction:'공통 작용',conditional_coexistence:'조건부 양립',favorable:'해당 방법론 지원',unfavorable:'해당 방법론 제약',counterevidence:'반대 근거'};
const ko=(s:string)=>labels[s]??s;
export function describeExpertDomainContext(context:ExpertDomainContext){
  return [...context.domains.map(d=>({title:ko(d.domain)+' · '+d.synthesis.title,paragraphs:d.synthesis.paragraphs,evidence:[d.synthesis.claim.claimId,...d.synthesis.claim.upstreamClaimRefs]})),
    ...context.supplements.map(s=>({title:ko(s.domain)+' · 작용의 의미와 적용 조건',paragraphs:s.paragraphs,evidence:[s.claim.claimId,...s.claim.sourceRefs,...s.claim.upstreamClaimRefs]})),
    {title:'분야별 최종 대조 · 실제 작용과 기간',paragraphs:context.closure.paragraphs,evidence:[context.closure.claim.claimId,...context.closure.claim.upstreamClaimRefs]},
    {title:'연애 · 조건부 관계 응용',paragraphs:context.romanceExtension.paragraphs,evidence:[context.romanceExtension.claim.claimId,...context.romanceExtension.claim.sourceRefs,...context.romanceExtension.claim.upstreamClaimRefs]},
    {title:'연애 · 친밀한 교류의 적용 한계',paragraphs:context.romanceScope.paragraphs,evidence:[context.romanceScope.claim.claimId,...context.romanceScope.claim.sourceRefs,...context.romanceScope.claim.upstreamClaimRefs]},
    {title:'연애 · 전통 관계 구조',paragraphs:context.romance.paragraphs,evidence:[context.romance.claim.claimId,...context.romance.claim.upstreamClaimRefs]},
    {title:'일반 인간관계 · 교류와 조정',paragraphs:context.humanReading.paragraphs,evidence:[context.humanReading.claim.claimId,...context.humanReading.claim.upstreamClaimRefs]},
    ...context.kinMeaning.map(k=>({title:k.title,paragraphs:k.paragraphs,evidence:[k.claim.claimId,...k.claim.sourceRefs,...k.claim.upstreamClaimRefs]})),
    ...context.dayunMeaning.map(d=>({title:'독립 대운 · 분야별 국소 작용 '+d.pillar,paragraphs:d.paragraphs,evidence:[d.claim.claimId,...d.claim.upstreamClaimRefs]})),
    ...context.kin.map(k=>({title:k.rule.label+' · 문헌 한정 구조 통변',paragraphs:k.paragraphs,evidence:[k.claim.claimId,...k.claim.upstreamClaimRefs,...k.claim.sourceRefs]})),
    ...context.dayun.map(d=>({title:'독립 대운 통변 · '+d.period.pillar,paragraphs:d.paragraphs,evidence:[d.claim.claimId,...d.claim.upstreamClaimRefs,...d.claim.sourceRefs]})),
    ...context.domains.map(d=>({title:ko(d.domain)+' · 원국과 시간별 작용 연결',paragraphs:d.sections.length?d.sections.flatMap(s=>[
    s.headline,
    ...s.functions.flatMap(f=>{
      const o=f.occurrence,position=SLOT_KO[o.slot]+' '+(o.channel==='stem'?'천간':o.channel==='hidden'?'지장간':'지지 대표')+' '+(o.stem??'')+' '+o.tenGod;
      return [position+': '+(f.strength.length?f.strength.map(p=>ko(p.state)+' · 월령 '+p.phase+' · 근 '+(p.roots.map(x=>SLOT_KO[x]).join(', ')||'미확인')).join(' / '):'존재와 실효를 구분하며 독립 기능 근거 미확인'),
        ...f.contacts.map(r=>'구조 접촉 '+r.kind+' · 존재만 확인, 실효 별도'),
        ...f.stemSettlements.map(r=>'천간 기능 결산 '+ko(r.state)+' · '+(r.pairControlEffective?'쌍의 극제 작용 확인':'쌍의 극제 실효 미확인')),
        ...f.functional.map(p=>'격국 경로 '+ko(p.state)+' · 작용 근 '+(p.activeRoots.map(x=>SLOT_KO[x]).join(', ')||'미확인')+' '+p.limitations.join(' / ')),
        ...f.methodPaths.map(p=>ko(p.method)+' '+p.action+' · '+ko(p.direction)+' · '+ko(p.certainty)+' · '+[...p.conditions,...p.risks].join(' / ')),
        ...f.relations.map(r=>ko(r.left)+' / '+ko(r.right)+' '+ko(r.relation)+' · '+r.rationale)];
    }),
    ...(s.temporal?.periods??[]).map(p=>ko(p.kind)+' '+p.pillar+' ('+p.effectiveStart+' ~ '+p.effectiveEndExclusive+'): 독립 작용 '+p.independent.map(x=>ko(x.state)+'('+ko(x.certainty)+')').filter((x,i,a)=>a.indexOf(x)===i).join(', ')+' / 복합 관찰 '+p.observed.length+'개'),
    ...(s.temporal?.changes??[]).filter(t=>t.major||t.change.certainty==='conditional').map(t=>t.at+' '+ko(t.change.method)+' '+t.change.target+' '+t.change.beforeStates.map(ko).join('/')+' → '+t.change.afterStates.map(ko).join('/')+' · '+ko(t.change.state)+'('+ko(t.change.certainty)+') · '+t.change.conditions.join(' / ')),
    ...(s.temporal?.episodes??[]).filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1).map(e=>'지속 확인: '+ko(e.method)+' '+e.target+' '+e.start+' ~ '+e.endExclusive),
    ...s.holds,
  ]):d.missing,evidence:d.sections.flatMap(s=>[s.claim.claimId,...s.claim.upstreamClaimRefs])})),
  ...context.domains.map(d=>({title:ko(d.domain)+' · 기존 세운·월운 해석 주제(실효와 구분)',paragraphs:d.periodThemes.flatMap(t=>[ko(t.scope)+' '+t.start+' ~ '+t.endExclusive+' · '+t.tenGod+' · '+t.headline,t.summary,t.qualifier,t.actualRecordKeys.length?'같은 시간 천간의 국소 작용 기록 '+t.actualRecordKeys.length+'건: 해당 분야의 유불리 확정 아님':'같은 시간 천간의 국소 효력 미확정']),evidence:sortedUnique(d.periodThemes.map(t=>t.claimId))})),
  {title:'결혼·배우자 · 기존 위치 한정',paragraphs:[context.spouse.observation,context.spouse.summary,context.spouse.boundary,...context.spouse.missing],evidence:context.spouse.provenance.sourceRefs},
  {title:'가족·육친 · 계산 관찰과 해석 유보',paragraphs:context.family.flatMap(f=>[f.headline,...f.observations.map(o=>o.text),...f.missing])},
  {title:'신살 · 문헌 한정 연구 판독',paragraphs:context.researchShinsal.paragraphs,evidence:context.researchShinsal.rules.flatMap(r=>[r.claim.claimId,...r.claim.sourceRefs,...r.claim.upstreamClaimRefs])},
  {title:'함지 · 문헌별 적용 범위',paragraphs:context.xianchiWitness.paragraphs,evidence:[context.xianchiWitness.claim.claimId,...context.xianchiWitness.claim.sourceRefs,...context.xianchiWitness.claim.upstreamClaimRefs]},
  {title:'신살 · 해석 권한 유보',paragraphs:[context.shinsal.reason]}];
}

// Source-scoped synthesis is deliberately separate from the legacy product meaning
// authority. It consumes the same immutable judgments and existing T8 sections.
function allOccurrences(snapshot:CanonicalSajuSnapshot){
  return (['year','month','day','hour'] as const).flatMap(slot=>{
    const hidden=snapshot.derivedFacts.hiddenStems?.[slot];
    const paths=[...(slot==='day'?[]:['derivedFacts.tenGods.value.'+slot+'.stem.value']),
      'derivedFacts.tenGods.value.'+slot+'.branch.value',
      ...(hidden?.status==='resolved'?hidden.value.map((_,i)=>'derivedFacts.hiddenStems.'+slot+'.value.'+i):[])];
    return paths.flatMap(p=>{const o=resolveDomainOccurrence(snapshot,p);return o?[o]:[];});
  });
}
const DOMAIN_STARS:Readonly<Record<Domain,readonly TenGod[]>>={
  general:['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'],
  wealth:['정재','편재','식신','상관','비견','겁재','정관','편관','정인','편인'],
  career:['정관','편관','정인','편인','식신','상관','정재','편재'],
  business:['식신','상관','정재','편재','비견','겁재','정관','편관'],
  relationship:['비견','겁재','식신','상관','정인','편인','정관','편관','정재','편재']
};
const FOCUS:Readonly<Record<Domain,readonly TenGod[]>>={
  general:DOMAIN_STARS.general,wealth:['정재','편재'],career:['정관','편관','식신','상관'],
  business:['식신','상관','정재','편재'],relationship:['비견','겁재','식신','상관']
};
type NatalFunction=ReturnType<typeof natalContext>;
type TemporalLink=ReturnType<typeof temporalLinks>;
const functionKeys=(functions:readonly NatalFunction[])=>sortedUnique(functions.flatMap(f=>[...f.occurrence.keys,...f.supportingRootKeys,...f.methodPaths.map(p=>p.pathId),...f.localPaths.map(p=>p.id)]));
const pos=(o:DomainOccurrence)=>SLOT_KO[o.slot]+' '+(o.channel==='stem'?'천간':o.channel==='hidden'?'지장간':'지지 대표')+' '+(o.stem??'')+' '+o.tenGod;
const isWorking=(f:NatalFunction)=>f.strength.some(p=>p.state==='effective')||f.functional.some(p=>p.state==='working')||f.localPaths.some(p=>p.state==='effective');
const isLimited=(f:NatalFunction)=>f.strength.some(p=>p.state==='restricted')||f.functional.some(p=>p.state==='limited')||f.stemSettlements.some(p=>p.state==='impaired'||p.state==='constrained')||f.localPaths.some(p=>p.state==='damaged');
function summarizeFunction(f:NatalFunction){
  const direct=[...f.localPaths.map(p=>ko(p.method)+' 국소 '+ko(p.state)+'(월령 '+p.phase+', 근 '+(p.rootPositions.map(x=>SLOT_KO[x]).join('·')||'미확인')+', 투출 '+(p.visiblePositions.map(x=>SLOT_KO[x]).join('·')||'없음')+')'),...f.strength.map(p=>ko(p.state)+'(월령 '+p.phase+', 근 '+(p.roots.map(x=>SLOT_KO[x]).join('·')||'미확인')+')')];
  const functional=f.functional.map(p=>ko(p.state)+'(유효 근 '+(p.activeRoots.map(x=>SLOT_KO[x]).join('·')||'미확인')+')');
  return pos(f.occurrence)+'은 '+([...direct,...functional].join(', ')||'위치만 관찰되며 독립 실효는 미확정')+(f.stemSettlements.length?'이며 천간 기능 결산은 '+f.stemSettlements.map(s=>ko(s.state)).join('·'):'');
}
function periodParagraph(t:TemporalLink|undefined){
  if(!t)return '동일 작용 경로에 결속된 시간 판정이 없습니다.';
  const change=t.changes.filter(x=>x.change.certainty==='confirmed'&&x.change.state!=='maintained');
  const conditional=t.changes.filter(x=>x.change.certainty==='conditional');
  const periods=t.periods.filter(p=>p.independent.some(r=>r.certainty==='confirmed'));
  const durable=t.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1);
  return [
    periods.length?'독립 운에서 확인한 국소 작용: '+periods.map(p=>ko(p.kind)+' '+p.pillar+' '+sortedUnique(p.independent.filter(r=>r.certainty==='confirmed').map(r=>ko(r.state))).join('·')).join('; '):'독립 운의 확정 작용이 부족합니다.',
    change.length?'관찰 구간의 실제 변화: '+change.slice(0,8).map(x=>x.at+' '+ko(x.change.method)+' '+x.change.target+' '+x.change.beforeStates.map(ko).join('/')+'에서 '+x.change.afterStates.map(ko).join('/')+'으로 '+ko(x.change.state)+' ('+x.change.evidence.slice(0,2).join(' / ')+')').join('; '):'관찰 범위에서 국소 확정 전환은 확인되지 않았습니다.',
    durable.length?'지속 확인 구간: '+durable.slice(0,4).map(e=>e.target+' '+e.start+'~'+e.endExclusive).join('; '):'확인되지 않은 기간까지 작용을 연장하지 않습니다.',
    conditional.length?'그 밖의 '+conditional.length+'개 조건부 변화는 실효를 확정하지 않습니다.':'',
  ].filter(Boolean).join(' ');
}
function synthesizeDomain(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,c:ChronologyScenario|undefined,domain:Domain,sections:readonly {headline:string;paragraph:string;claim:InterpretationClaim;occurrences:readonly DomainOccurrence[]}[]){
  const sourcePaths=new Set(sections.flatMap(s=>s.occurrences.map(o=>o.factPath)));
  const occurrences=allOccurrences(snapshot).filter(o=>DOMAIN_STARS[domain].includes(o.tenGod)&&(domain==='general'||FOCUS[domain].includes(o.tenGod)||sourcePaths.has(o.factPath)));
  const functions=n?occurrences.map(o=>natalContext(snapshot,n,o)):[];
  const focus=functions.filter(f=>FOCUS[domain].includes(f.occurrence.tenGod));
  const working=focus.filter(isWorking),limited=focus.filter(isLimited);
  const routes=n?.gejuUse.routes.filter(r=>{
    const roles=[r.helper.role,...r.supporting.map(p=>p.role),...(n.patternJudgment.selected&&FOCUS[domain].includes(n.patternJudgment.selected.family as TenGod)?[n.patternJudgment.selected.family]:[])];
    return roles.some(role=>FOCUS[domain].includes(role as TenGod))&&
      (domain==='general'||domain==='wealth'&&/재성/.test(r.action)||domain==='career'&&/관|칠살|식상/.test(r.action)||domain==='business'&&/재성|건록|월겁/.test(r.action)||domain==='relationship'&&roles.some(role=>FOCUS.relationship.includes(role as TenGod)));
  })??[];
  const supported=routes.filter(r=>r.state==='confirmed'),conditional=routes.filter(r=>r.state==='conditional');
  const exactStems=functions.filter(f=>f.occurrence.channel==='stem');
  const interactionPairs=(n?.strengthJudgment.roleInteractions??[]).flatMap(r=>{
    const from=exactStems.find(f=>f.occurrence.slot===r.from),to=exactStems.find(f=>f.occurrence.slot===r.to);
    if(!from||!to||!FOCUS[domain].includes(from.occurrence.tenGod)&&!FOCUS[domain].includes(to.occurrence.tenGod))return [];
    return [{...r,fromOccurrence:from.occurrence,toOccurrence:to.occurrence}];
  });
  const regulating=n?.fuyiUse.routes.filter(r=>[r.path,...r.targets].some(p=>focus.some(f=>f.occurrence.keys.includes(p.slot+':'+p.channel+':'+p.stem))))??[];
  const focusIds=new Set(focus.flatMap(f=>f.localPaths.map(p=>p.id)));
  const localOppositions=n?.tongguanUse.oppositions.filter(o=>[...o.sourcePathIds,...o.targetPathIds].some(id=>focusIds.has(id)))??[];
  const diseases=n?.bingyakUse.diseases.filter(d=>[...d.sourcePathIds,...d.targetPathIds,...d.blockerPathIds].some(id=>focusIds.has(id)))??[];
  const medicines=n?.bingyakUse.medicines.filter(m=>m.diseaseIds.some(id=>diseases.some(d=>d.id===id)))??[];
  const keySet=functionKeys(functions);
  const temporal=c&&keySet.length?temporalLinks(c,keySet):undefined;
  const actions=functions.flatMap(f=>f.methodPaths.map(p=>({...p,position:pos(f.occurrence)})));
  const positive=actions.filter(p=>p.certainty==='confirmed'&&p.direction==='favorable');
  const negative=actions.filter(p=>p.direction!=='favorable');
  const oppositions=functions.flatMap(f=>f.relations.filter(r=>r.relation==='actual_opposition').map(r=>r.left+'/'+r.right+' '+pos(f.occurrence)));
  const title={general:'명식의 중심과 조절 구조',wealth:'재성의 확보·생재·감당 조건',career:'역할·책임과 관인·제살 구조',business:'산출과 자원의 연결 및 협력 제약',relationship:'교류·자기 기준과 관계 조정'}[domain];
  const lens={general:'명식 전체의 조절',wealth:'재성의 확보와 감당',career:'관성·식상의 역할과 책임',business:'산출과 자원의 연결·운용',relationship:'교류와 자기 기준의 조정'}[domain];
  const central=supported.length?lens+'에서 중심이 되는 것은 '+sortedUnique(supported.map(r=>r.action)).join('·')+'의 기존 성립 경로입니다.':working.length?lens+'에서 '+sortedUnique(working.map(f=>f.occurrence.tenGod)).join('·')+'의 국소 기능은 확인되지만 전체 성립 조건은 별도입니다.':lens+'에 관련된 십신의 국소 실효부터 추가 확인해야 합니다.';
  const conclusion=central+' '+(sections[0]?.paragraph??'기존 분야 의미 규칙의 중심 해석 근거가 부족합니다.');
  const structure=working.length?'중심 십신 가운데 실제 작용 경로가 확인된 것은 '+working.map(f=>pos(f.occurrence)).join(', ')+'입니다.': '중심 십신의 존재만으로 분야 작용의 성립을 확정하지 않습니다.';
  const overall=domain==='general'&&n?'월령 '+(n.patternJudgment.monthBranch??'미확정')+'에서 일간의 계절 상태는 '+('phase' in n.strengthJudgment?n.strengthJudgment.phase:'미확정')+'이며 강약 판정은 '+ko(n.strengthJudgment.verdict)+'입니다. '+(n.patternJudgment.selected?'중심 격국 후보는 '+n.patternJudgment.selected.label+'이고 성립 상태는 '+ko(n.patternJudgment.status)+'입니다.':'격국 중심은 미확정입니다.')+' 기존 통합 판단은 '+ko(n.integratedYongshin.status)+'이며, 종격 판정은 '+ko(n.jonggyeokUse.status)+' '+(n.jonggyeokUse.selectedLabel??'')+'입니다. 방법별 기능의 공통·제약을 구분합니다. ':n&&['wealth','career','business'].includes(domain)?'일간의 감당 조건은 기존 '+ko(n.strengthJudgment.verdict)+' 판정과 해당 작용 경로에 한정해 검토합니다. ':' ';
  const support=supported.length?'기존 격국 판정에서 성립한 경로는 '+supported.map(r=>r.action+'('+SLOT_KO[r.helper.position]+' '+r.helper.stem+')').join(', ')+'입니다.':'해당 분야에서 성립이 확정된 격국 보완 경로는 없습니다.';
  const constraints=[limited.length?'제한된 경로는 '+limited.map(f=>pos(f.occurrence)).join(', ')+'입니다.':'중심 십신의 명시적 제한은 현재 확인 범위에서 확인되지 않았습니다.',
    conditional.length?'조건부 경로 '+conditional.map(r=>r.action).join(', ')+'는 '+conditional.map(r=>r.balancePending?'감당 조건 미확정':r.opposing.length?'반대 경로 존재':'전체 성립 미확정').join('·')+' 때문에 확정하지 않습니다.':'',
    oppositions.length?'방법론 실제 상반: '+sortedUnique(oppositions).join(', ')+'. 어느 쪽도 임의로 우선시키지 않습니다.':'',
    localOppositions.length?'중심 경로와 연결된 통관 대립: '+localOppositions.map(o=>o.sourceElement+'→'+o.targetElement+' '+ko(o.state)+' · '+o.explanation).join('; ')+'입니다.':'',
    diseases.length?'병약에서 해당 경로의 편중·제어 조건은 '+diseases.map(d=>d.cause+'('+ko(d.state)+')').join('; ')+'입니다. '+(medicines.length?'연결된 약의 판정: '+medicines.map(m=>m.explanation+'('+ko(m.state)+')').join('; '):'약 경로 미확정'):'',
    negative.length?'반대·제약 근거: '+sortedUnique(negative.map(p=>p.position+' '+p.action+'('+ko(p.certainty)+')')).join('; '):''].filter(Boolean).join(' ');
  const paragraphs=[conclusion,overall+structure+' '+focus.filter(f=>isWorking(f)||isLimited(f)).map(summarizeFunction).join('; '),support+(interactionPairs.length?' 실제 연결은 '+interactionPairs.map(r=>pos(r.fromOccurrence)+'에서 '+pos(r.toOccurrence)+'로 '+(r.kind==='generation'?'생조':'극제')).join('; ')+'입니다.':'')+(regulating.length?' 억부에서 같은 중심 경로의 조절은 '+regulating.map(r=>r.action+'('+ko(r.status)+')').join('; ')+'입니다.':'')+(positive.length?' 또한 '+sortedUnique(positive.map(p=>p.position+' '+p.action)).join('; ')+'의 기존 기능 근거가 있습니다.':''),
    constraints,periodParagraph(temporal),'이 결론은 기존 연구용 분야 의미와 국소 기능의 결속입니다. '+(domain==='business'?'현대 사업 성패나 수익으로 확대하지 않습니다.':'현실 사건의 발생 또는 분야 전체 길흉을 확정하지 않습니다.')];
  return {title,paragraphs,occurrences,functions,routes,interactionPairs,regulating,localOppositions,diseases,medicines,temporal,coverage:sections.length?(working.length||supported.length?'bounded_structure':'conditional_structure'):'insufficient_meaning',
    upstreamIds:sortedUnique([...sections.map(s=>s.claim.claimId),...functions.flatMap(f=>f.claimIds),...(routes.length&&n?[n.gejuUse.claim.claimId]:[]),...(regulating.length&&n?[n.fuyiUse.claim.claimId]:[]),...(localOppositions.length&&n?[n.tongguanUse.claim.claimId]:[]),...(diseases.length&&n?[n.bingyakUse.claim.claimId]:[]),...(n&&interactionPairs.length&&n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[]),...(n&&['wealth','career','business'].includes(domain)&&n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[]),...(domain==='general'&&n?[n.integratedYongshin.claim.claimId,n.patternJudgment.claim.claimId,n.jonggyeokUse.claim.claimId,...(n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[])]:[]),...(temporal?.claimIds??[])])};
}
function kinContext(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,c:ChronologyScenario|undefined,rule:KinRule){
  const occurrences=allOccurrences(snapshot);
  const stars=occurrences.filter(o=>rule.stars.includes(o.tenGod)&&o.channel!=='branch');
  const palaceOccurrences=occurrences.filter(o=>rule.palaces.includes(o.slot)&&o.channel==='hidden');
  const functions=n?stars.map(o=>natalContext(snapshot,n,o)):[];
  const palaceFunctions=n?palaceOccurrences.map(o=>natalContext(snapshot,n,o)):[];
  const working=functions.filter(isWorking),limited=functions.filter(isLimited);
  const starTemporal=c&&functionKeys(functions).length?temporalLinks(c,functionKeys(functions)):undefined;
  const palaceTemporal=c&&functionKeys(palaceFunctions).length?temporalLinks(c,functionKeys(palaceFunctions)):undefined;
  const overlap=stars.filter(o=>rule.palaces.includes(o.slot));
  const palace=rule.palaces.map(slot=>{const p=snapshot.pillars[slot];return SLOT_KO[slot]+' '+(p.status==='resolved'?p.value.stem.value+p.value.branch.value:'미확정');});
  const paragraphs=[rule.meaning+' '+(stars.length?'이 명식의 해당 성은 '+stars.map(pos).join(', ')+'입니다.':'해당 문헌의 육친성이 확인되지 않거나 배정 조건이 부족합니다. 이는 가족의 부재가 아닙니다.'),
    '궁위 관찰은 '+palace.join('·')+'이며 육친성의 배정과 별개입니다. '+(overlap.length?'궁위에 해당 성이 관찰된 위치는 '+overlap.map(pos).join(', ')+'입니다.':'궁위에서 해당 성의 직접 관측은 확인되지 않았습니다.'),
    working.length?'해당 성의 국소 작용은 '+working.map(summarizeFunction).join('; ')+'입니다.':'해당 성의 독립 기능을 확정할 근거가 부족합니다.',
    limited.length?'제한 근거: '+limited.map(summarizeFunction).join('; '):'해당 성의 제한은 확인된 기존 기능 판정 범위 안에서만 설명합니다.',
    ...functions.flatMap(f=>f.methodPaths.filter(p=>p.certainty==='confirmed').map(p=>pos(f.occurrence)+'의 기존 '+ko(p.method)+' 작용: '+p.action+' ('+ko(p.direction)+').')),
    ...palaceFunctions.filter(f=>isWorking(f)||isLimited(f)).map(f=>'궁위의 국소 기능: '+summarizeFunction(f)+'. 이는 본인 원국의 기능이며 가족의 상태가 아닙니다.'),
    ...palaceFunctions.flatMap(f=>f.contacts.map(r=>SLOT_KO[f.occurrence.slot]+' 궁위의 '+r.kind+' 접촉은 구조 관측이며 가족 관계의 실효가 아닙니다.')).filter((x,i,a)=>a.indexOf(x)===i),
    '육친성 경로: '+periodParagraph(starTemporal),'궁위 지장간 경로: '+periodParagraph(palaceTemporal),rule.boundary,
    '적천수 주석 등에는 다른 육친 배정이 있어 이 선택을 모든 학파에 적용하지 않습니다.'];
  return {rule,stars,palaceOccurrences,functions,palaceFunctions,starTemporal,palaceTemporal,paragraphs,
    coverage:rule.stars.length&&stars.length?(working.length||limited.length?'bounded_structure':'conditional_structure'):'insufficient_structure',
    upstreamIds:sortedUnique([...functions,...palaceFunctions].flatMap(f=>f.claimIds).concat(starTemporal?.claimIds??[],palaceTemporal?.claimIds??[]))};
}
function independentDayun(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,c:ChronologyScenario|undefined){
  if(!c)return [];
  return c.periodSummaries.filter(p=>p.kind==='dayun').map(p=>{
    const frames=c.parentFrames.filter(f=>f.layers.length===1&&f.layers[0]?.occurrenceKey===p.occurrenceKey);
    const known=frames.flatMap(f=>f.records.filter(r=>r.certainty==='confirmed'));
    const conditional=frames.flatMap(f=>f.records.filter(r=>r.certainty==='conditional'));
    const trajectory=c.trajectories.find(t=>t.kind==='dayun');
    const changes=trajectory?.transitions.filter(t=>t.boundaries.includes('dayun_replacement')&&trajectory.slices.some(s=>s.occurrenceKeys.includes(p.occurrenceKey)&&(s.id===t.beforeId||s.id===t.afterId)))??[];
    const overlay=c.overlays.filter(o=>frames.some(f=>f.id===o.parentId)).flatMap(o=>o.comparison.changes.filter(x=>x.state!=='maintained'&&x.certainty!=='withheld'));
    const stable=trajectory?.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1&&e.frameIds.every(id=>trajectory.slices.some(s=>s.id===id&&s.occurrenceKeys.includes(p.occurrenceKey))))??[];
    const dm=snapshot.derivedFacts.dayMaster;
    const stem=p.pillar.slice(0,1) as HeavenlyStem;
    const tenGod=dm.status==='resolved'?getTenGod(dm.value.value,stem):undefined;
    const core=known.filter(r=>r.kind==='action'||r.kind==='relation');
    const limitations=known.filter(r=>['limited','damaged','weakened','actual_opposition','countered'].includes(r.state));
    const paragraphs=['대운 '+p.pillar+'의 본래 적용 기간은 '+p.effectiveStart+'부터 '+p.effectiveEndExclusive+'까지입니다. 실제 관찰은 '+p.observedIntervals.map(i=>i.start+'~'+i.endExclusive).join(', ')+'에 한정합니다.',
      '이 대운의 천간 십신은 '+(tenGod??'미확정')+'이며, '+(n?'원국 '+ko(n.strengthJudgment.verdict)+'·'+(n.patternJudgment.selected?.label??'격국 미확정')+'의 기존 조건에 결속하여 봅니다.':'원국 조건은 미확정입니다.')+' 천간 십신만으로 대운의 길흉을 정하지 않습니다.',
      core.length?'중심 기능은 '+sortedUnique(core.map(r=>ko(r.method)+' '+r.target+' '+ko(r.state))).slice(0,8).join('; ')+'이며 '+(limitations.length?'동시에 '+sortedUnique(limitations.map(r=>r.target+' '+ko(r.state))).slice(0,8).join('; ')+'의 제약을 보존합니다.':'별도의 확정 제한 기록은 없습니다.'):'확정된 기능 관계가 부족하여 독립 대운의 중심 방향을 확정하지 않습니다.',
      known.length?'세운·월운을 제외한 독립 대운에서 '+sortedUnique(known.map(r=>ko(r.method)+' '+r.target+' '+ko(r.state)+' ('+r.evidence.slice(0,1).join('')+')')).slice(0,18).join('; ')+'의 국소 작용을 확인했습니다.':'독립 대운의 확정 국소 작용 근거가 부족합니다.',
      conditional.length?'조건부 작용은 '+sortedUnique(conditional.map(r=>ko(r.method)+' '+r.target+' '+ko(r.state))).slice(0,12).join('; ')+'이며, 이를 확정 작용과 합치지 않습니다.':'추가 조건부 작용은 확인되지 않았습니다.',
      stable.length?'독립 범위 지속 확인: '+stable.slice(0,6).map(e=>e.target+' '+e.start+'~'+e.endExclusive).join('; '):'관찰하지 않은 대운 구간까지 지속한다고 판정하지 않습니다.',
      overlay.length?'하위 운 중첩에 따른 별도 변화: '+overlay.slice(0,8).map(x=>ko(x.method)+' '+x.target+' '+ko(x.state)+'('+ko(x.certainty)+')').join('; '):'세운·월운 중첩에서 확정·조건부 변화 근거가 없습니다.',
      changes.length?'대운 교체 비교: '+changes.map(t=>t.at+' '+t.changes.filter(x=>x.certainty==='confirmed').map(x=>x.target+' '+ko(x.state)).join('; ')).join(' / '):'이전·다음 대운 교체는 관찰 범위에 포함되지 않았습니다.',
      '독립 대운의 원국 대비 작용과 하위 운의 변화를 구분합니다. 사건이나 10년 전체 길흉을 단정하지 않습니다.'];
    return {period:p,tenGod,frames:frames.map(f=>({id:f.id,start:f.start,endExclusive:f.endExclusive,records:f.records})),changes,overlay,stable,paragraphs,
      upstreamIds:sortedUnique([c.claim.claimId,...(n?[n.integratedYongshin.claim.claimId,n.patternJudgment.claim.claimId,n.jonggyeokUse.claim.claimId,...(n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[])]:[]),...frames.flatMap(f=>[f.finalClaimId,...f.records.flatMap(r=>r.claimIds)]),...changes.flatMap(t=>t.changes.flatMap(x=>x.claimIds)),...overlay.flatMap(x=>x.claimIds)])};
  });
}

type DomainSynthesis=ReturnType<typeof synthesizeDomain>;
const WEALTH_ROLES=['정재','편재'];
const OFFICER_ROLES=['정관','편관'];
const PEER_ROLES=['비견','겁재'];
const OUTPUT_ROLES=['식신','상관'];
function domainMeaningExtension(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,c:ChronologyScenario|undefined,domain:Domain,s:DomainSynthesis,themes:ReturnType<typeof bindExistingDomainPeriodThemes>['themes']){
  const roles:readonly string[]=domain==='wealth'?WEALTH_ROLES:domain==='career'?OFFICER_ROLES:domain==='business'?[...OUTPUT_ROLES,...WEALTH_ROLES]:domain==='relationship'?[...PEER_ROLES,...OUTPUT_ROLES]:DOMAIN_STARS.general;
  const focal=s.functions.filter(f=>roles.includes(f.occurrence.tenGod));
  const same=(slot:PillarSlot,stem:HeavenlyStem)=>focal.some(f=>f.occurrence.slot===slot&&f.occurrence.channel==='stem'&&f.occurrence.stem===stem);
  const raw=snapshot.derivedFacts.stemInteractionSettlements;
  const settlements=raw?.status==='resolved'?raw.value.filter(r=>[r.participants.controller,r.participants.controlled].some(p=>same(p.pillar,p.stem))):[];
  const relevantMethods=focal.flatMap(f=>f.methodPaths.map(p=>({...p,tenGod:f.occurrence.tenGod,location:pos(f.occurrence)})));
  const pattern=n?.patternJudgment.selected?.family;
  const patternState=n?.patternJudgment.status;
  const confirmed=s.routes.filter(r=>r.state==='confirmed');
  const pending=s.routes.filter(r=>r.state!=='confirmed');
  const paragraphs=[
    (pattern?'월령 중심 '+pattern+'격의 '+ko(patternState??'withheld')+' 상태에서 ':'월령 중심 구조가 미확정된 상태에서 ')+
    (domain==='wealth'?'재성의 기능은 산출의 생재, 재성의 유지와 소모, 일간의 감당을 구별합니다.':domain==='career'?'관성과 식상의 기능은 규범·책임과 표현·산출의 조절을 구별합니다.':domain==='business'?'사업 관련 응용은 식상의 산출이 재성으로 이어지는 경로와 자원 운용의 제약에 한정합니다.':domain==='relationship'?'비겁과 식상은 자기 기준과 교류의 구조를 읽는 기존 관점이며 상대방의 태도를 뜻하지 않습니다.':'월령의 중심과 실제 조절 기능이 서로 다른 층위임을 전제로 읽습니다.'),
    ...confirmed.map(r=>r.action+'의 성립은 '+(domain==='career'?'해당 역할을 지탱하거나 제어하는 국소 기제':domain==='wealth'||domain==='business'?'재성의 형성·연결을 검토할 근거':'기존 구조의 지원 근거')+'로 읽되 전체 결과는 별도입니다.'),
    ...pending.map(r=>r.action+'은 '+(r.balancePending?'세력 감당 조건이 미결':r.helper.rootLimitations.length?'근 제한 존재':r.opposing.length?'반대 경로 존재':'독립 성립 조건 미결')+'로 해당 기능의 완성을 확정하지 않습니다.'),
    ...settlements.map(r=>r.pair.join('')+'합의 동일 국소 결산: '+r.participants.controller.tenGod+'→'+r.participants.controlled.tenGod+' 제어 '+(r.pairControlEffective?'실효 확인':'실효 미확정')+', 대상 '+ko(r.participants.controlled.functionState)+'. 합 자체를 조화나 관계 성립으로 읽지 않습니다.'),
    ...relevantMethods.filter(m=>m.certainty==='confirmed').map(m=>m.location+'은 '+ko(m.method)+'의 '+ko(m.direction)+'로 해석됩니다. 같은 십신의 일반 의미가 아니라 '+m.action+'에 한정된 판단입니다.'),
  ];
  // Read only exact source and target roles; the opposition is not itself a settled control effect.
  const dm=snapshot.derivedFacts.dayMaster;
  const role=(id:string)=>{const p=n?.tongguanUse.paths.find(x=>x.id===id);return p?.stem&&p.channel==='visible_stem'&&p.slot!=='day'&&dm.status==='resolved'?getTenGod(dm.value.value,p.stem):undefined;};
  const peerWealth=(n?.tongguanUse.oppositions??[]).filter(o=>o.sourcePathIds.some(id=>PEER_ROLES.includes(role(id)??''))&&o.targetPathIds.some(id=>WEALTH_ROLES.includes(role(id)??'')));
  if(domain==='wealth'||domain==='business')paragraphs.push(...peerWealth.map(o=>'비겁과 재성의 제어 대립 '+ko(o.state)+' : '+o.explanation+' 자원 운용상의 제약을 검토하는 근거이며 재물 손실의 확정은 아닙니다.'));
  const pressures=domain==='wealth'||domain==='business'?exactRolePressures(snapshot,n,PEER_ROLES,WEALTH_ROLES):domain==='career'?exactRolePressures(snapshot,n,['식신'],['편관']):[];
  paragraphs.push(...pressures.map(p=>(domain==='career'?'식신의 칠살 제어':'비겁의 재성 제어')+'에 관한 병약의 '+ko(p.state)+' 국소 압력: '+p.cause+' 이는 해당 경로의 제한 조건이며 격 전체의 성립이나 분야의 길흉을 확정하지 않습니다.'));
  const officerResource=(n?.gejuUse.routes??[]).filter(r=>r.action==='정관이 인성으로 이어짐'||r.action==='정관이 인성을 생함'||r.action==='칠살이 인성을 생함'||r.action.startsWith('칠살이 인성으로 이어지는 살인상생 후보'));
  const foodKill=(n?.gejuUse.routes??[]).filter(r=>r.action==='식신이 칠살을 제어함');
  if(domain==='career')paragraphs.push(...officerResource.map(r=>'관인 연결의 '+ko(r.state)+' 근거('+ (r.active&&r.completed?'국소 근 및 연결 조건 충족':'국소 근 또는 연결 조건 미충족')+'): 관성의 요구가 인성의 생조 경로와 이어지는지 확인하며 직업 자체는 지정하지 않습니다.'),...foodKill.map(r=>'식신제살의 '+ko(r.state)+' 근거: 식신의 제어와 칠살의 세력 및 편인·재성의 반대 경로를 함께 검토합니다.'));
  const incomingKeys=sortedUnique(themes.filter(t=>roles.includes(t.tenGod)).map(t=>t.stemKey));
  const temporal=c?temporalLinks(c,sortedUnique([...functionKeys(focal),...incomingKeys])):s.temporal;
  const timeChanges=temporal?.changes.filter(x=>x.change.certainty==='confirmed'&&['strengthened','recovered','limited','damaged','ended','source_ended','formed'].includes(x.change.state))??[];
  const changesForReading=[...new Map([...timeChanges.filter(t=>['source_ended','ended','limited','damaged','recovered'].includes(t.change.state)),...timeChanges].map(t=>[t.change.id,t])).values()];
  paragraphs.push(...changesForReading.slice(0,12).map(t=>t.at+' : '+ko(t.change.state)+'은 '+(t.change.state==='source_ended'?'해당 시간 출처의 종료이며 구조 전체의 소멸은 아님':'같은 분야 경로의 독립 국소 작용 변화')+'입니다. 대상 '+t.change.target+' · '+t.change.beforeStates.map(ko).join('/')+' → '+t.change.afterStates.map(ko).join('/')+' · '+t.change.evidence.slice(0,1).join('')));
  if(changesForReading.length>12)paragraphs.push('그 외 '+(changesForReading.length-12)+'개 확인된 전환은 근거 기록에 보존합니다.');
  const independentDayunRecords=temporal?.periods.filter(p=>p.kind==='dayun').flatMap(p=>p.independent.filter(r=>r.certainty==='confirmed').map(r=>({occurrenceKey:p.occurrenceKey,...r})))??[];
  const independentDayunRefs=independentDayunRecords.map(r=>r.recordKey);
  if(independentDayunRefs.length)paragraphs.push('독립 대운의 확인된 같은 분야 작용 '+sortedUnique(independentDayunRefs).length+'종과 하위 운의 변화는 구별하여 해석합니다.');
  return {paragraphs,pattern,patternState,settlements,relevantMethods,pressures,peerWealth:domain==='wealth'||domain==='business'?peerWealth:[],officerResource:domain==='career'?officerResource:[],foodKill:domain==='career'?foodKill:[],timeChanges,independentDayunRefs,independentDayunRecords,incomingKeys,
    factRefs:sortedUnique([...focal.map(f=>f.occurrence.factPath),'pillars.month',...(settlements.length?['derivedFacts.stemInteractionSettlements']:[])]),
    upstreamIds:sortedUnique([...focal.flatMap(f=>f.claimIds),...(n?[n.patternJudgment.claim.claimId]:[]),...(n&&pressures.length?[n.bingyakUse.claim.claimId]:[]),...(n&&peerWealth.length&&(domain==='wealth'||domain==='business')?[n.tongguanUse.claim.claimId]:[]),...(n&&domain==='career'&&(officerResource.length||foodKill.length)?[n.gejuUse.claim.claimId]:[]),...(c&&(timeChanges.length||independentDayunRecords.length)?[c.claim.claimId,...timeChanges.flatMap(t=>t.change.claimIds),...independentDayunRecords.flatMap(r=>r.claimIds),...themes.filter(t=>incomingKeys.includes(t.stemKey)).map(t=>t.claimId)]:[])])};
}
function relationshipMeaningExtension(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,c:ChronologyScenario|undefined,palace:readonly NatalFunction[],peach:ReturnType<typeof evaluateResearchShinsal>['rules'][number]|undefined){
  const rel=snapshot.derivedFacts.structuralRelations;
  const contacts=rel?.status==='resolved'?rel.value.filter(r=>r.participants.some(p=>p.pillar==='day'&&p.component==='branch')):[];
  const effects=n?.clashRootEffects?.effects.filter(e=>e.root==='day'||e.opponent==='day')??[];
  const structures=n?.clashRootEffects?.structures.filter(s=>s.positions.includes('day'))??[];
  const temporal=c&&palace.length?temporalLinks(c,functionKeys(palace)):undefined;
  const paragraphs=['삼명통회 권2의 지지 결합 논의는 결속과 실제 생극 조건을 구별합니다. 전통 부부 문맥을 현대 연애에 직접 대응시키지 않고, 친밀한 교류의 구조를 살피는 조건부 응용으로만 사용합니다.',
    ...contacts.map(r=>'일지와 연결된 '+r.kind+'의 존재는 관계 구조의 관찰 대상일 뿐, 실제 관계 성립·이별의 증거가 아닙니다.'),
    ...effects.map(e=>SLOT_KO[e.root]+'의 근 작용이 '+SLOT_KO[e.opponent]+'과의 충에서 '+ko(e.verdict.status)+'로 판정되었습니다. 이는 관계 당사자의 행동이 아니라 본인 명식의 국소 제약·보완 조건입니다.'),
    ...structures.map(s=>'일지 포함 결합 구조의 기존 판정: '+ko(s.effectiveness)+'입니다. 결합 존재와 실제 기능의 성립을 구분합니다.'),
    ...palace.filter(f=>isWorking(f)||isLimited(f)).map(f=>summarizeFunction(f)+'입니다.'),
    '일지와 연결된 작용의 시간 변화: '+periodParagraph(temporal),
    ...(peach?.hits.length?['함지 지지 일치 후보도 관찰됩니다. 납음 조건 미확정으로 연애 의미를 확정하지 않습니다.']:[]),
    '현대 연애 관계의 독립 직접 예측 규칙은 확보되지 않았습니다. 배우자성·혼인 및 상대방의 애정·행동 추정과 구별합니다.'];
  return {scope:'conditional_modern_application' as const,directModernRomanceAuthority:false as const,contacts,effects,structures,temporal,paragraphs,factRefs:['pillars.day','derivedFacts.structuralRelations','derivedFacts.hiddenStems.day'],upstreamIds:sortedUnique([...palace.flatMap(f=>f.claimIds),...(n&&effects.length&&n.strengthJudgment.claim?[n.strengthJudgment.claim.claimId]:[]),...(n&&structures.length?[n.patternJudgment.claim.claimId]:[]),...(temporal?.claimIds??[])])};
}
function exactRolePressures(snapshot:CanonicalSajuSnapshot,n:Scenario|undefined,fromRoles:readonly string[],toRoles:readonly string[]){
  const dm=snapshot.derivedFacts.dayMaster;
  if(!n||dm.status!=='resolved')return [];
  const role=(id:string)=>{const p=n.bingyakUse.paths.find(p=>p.id===id);return p&&p.channel==='visible_stem'&&p.slot!=='day'?getTenGod(dm.value.value,p.stem):undefined;};
  return n.bingyakUse.diseases.filter(d=>!d.blockerElement&&d.sourcePathIds.some(id=>fromRoles.includes(role(id)??''))&&d.targetPathIds.some(id=>toRoles.includes(role(id)??'')));
}
function kinMeaningExtension(n:Scenario|undefined,rule:KinRule,functions:readonly NatalFunction[]){
  const ids=new Set(functions.flatMap(f=>f.localPaths.filter(p=>p.method==='bingyak').map(p=>p.id)));
  const pressure=n?.bingyakUse.diseases.filter(d=>d.targetPathIds.some(id=>ids.has(id))&&!d.blockerElement)??[];
  const medicines=n?.bingyakUse.medicines.filter(m=>m.diseaseIds.some(id=>pressure.some(d=>d.id===id)))??[];
  const working=functions.filter(isWorking);
  const paragraphs=[rule.label+'의 전통 육친성은 해당 성의 국소 기능과 그 지원·제한을 기준으로 읽습니다. '+(working.length?'유효 작용이 확인된 '+sortedUnique(working.map(f=>f.occurrence.tenGod)).join('·')+'의 근·투출은 그 역할이 실제 원국 기능으로 나타나는 조건입니다.':'해당 성의 유효 기능 근거가 부족합니다.'),
    ...pressure.map(p=>p.cause+' ('+ko(p.state)+')에 따라 해당 육친성의 기능 제한을 구별합니다. 가족 구성원의 실제 관계를 뜻하지 않습니다.'),
    ...medicines.map(m=>m.explanation+' — '+ko(m.state)+'인 보완 후보입니다. 육친성 자체의 역할과 그 보완을 구별합니다.'),
    '전통 육친의 구조 의미에 한정하며 가족의 실제 행동, 관계 만족도, 생사를 판단하지 않습니다.'];
  return {title:rule.label+' · 기능 의미와 보완 조건',paragraphs,pressure,medicines,upstreamIds:pressure.length&&n?[n.bingyakUse.claim.claimId]:[]};
}
function dayunMeaningExtension(d:ReturnType<typeof independentDayun>[number],supplements:readonly {domain:Domain;independentDayunRecords:readonly {occurrenceKey:string;frameId:string;recordKey:string;recordRefs:readonly string[]}[];claim:InterpretationClaim}[]){
  const links=supplements.flatMap(s=>{
    const records=d.frames.flatMap(f=>f.records.filter(r=>r.certainty==='confirmed'&&s.independentDayunRecords.some(x=>x.occurrenceKey===d.period.occurrenceKey&&x.frameId===f.id&&x.recordKey===r.key&&exact(x.recordRefs,r.recordRefs))));
    return records.length?[{domain:s.domain,records,claimIds:sortedUnique([s.claim.claimId,...records.flatMap(r=>r.claimIds)])}]:[];
  });
  const paragraphs=links.map(l=>ko(l.domain)+'의 독립 대운 작용: '+sortedUnique(l.records.map(r=>ko(r.method)+' '+r.target+' '+ko(r.state)+' '+r.conditions.filter(c=>c.startsWith('목적:')||c.startsWith('기능 방향:')).join('·'))).slice(0,6).join('; ')+'. 기존 방법론의 기능 방향이며 분야의 현실 결과가 아닙니다.');
  return {pillar:d.period.pillar,occurrenceKey:d.period.occurrenceKey,links,paragraphs:paragraphs.length?paragraphs:['해당 독립 대운의 분야 관련 확정 경로가 부족합니다. 세운·월운 기록을 대신 사용하지 않습니다.'],upstreamIds:sortedUnique(links.flatMap(l=>l.claimIds))};
}