import type { CanonicalSajuSnapshot, HeavenlyStem, PillarSlot, TenGod, StemInteractionFunctionState } from '../contracts/calculation.js';
import { deriveAnnualStemTenGod } from '../reading/annual-interpretation-facts.js';
import { resolveDayunTemporalContext } from '../reading/dayun-temporal-context.js';
import { STEM_FIVE_COMBINATION_CONTROL_DEFINITIONS } from '../calculation/stem-interaction-settlement.js';
import { R133_GRAPH_SCENARIOS, R133_SOURCE_REFERENCES } from '../research/general-natal-pattern-rescue-failure-precedence-graph.js';
import type { TemporalCompositionContext } from './temporal-composition-conditional-context.js';
import type { ZipingRescueCase, ZipingRescueDirectionReview } from './ziping-pattern-rescue-direction.js';
import { buildZipingSealFormationClauseReview, type ZipingSealFormationClauseReview, type ZipingSealFormationClauseReplay } from './ziping-seal-formation-clause-replay.js';

export const ZIPING_RESCUE_SOURCE_QUALIFICATION_VERSION = 'ziping-r133-local-rescue-counterexample-qualification-v1' as const;
const SLOTS = ['year','month','hour'] as const satisfies readonly PillarSlot[];
const ALL_SLOTS = ['year','month','day','hour'] as const satisfies readonly PillarSlot[];

const RESCUE_CASE_SOURCE_ID: Readonly<Record<ZipingRescueCase,string>> = {
  OFFICER_HURT_SEAL:'R133-C01-OFFICER-HURTING-SEAL-RESCUE',
  WEALTH_ROB_FOOD:'R133-C05-WEALTH-ROBBERY-FOOD-RESCUE',
  SEAL_WEALTH_ROB:'R133-C10-SEAL-WEALTH-ROBBERY-RESCUE',
};

export interface ZipingSourceScopedScenarioObservation {
  sourceCaseId:string;
  caseFunction:'alternative_rescue'|'coexisting_contamination';
  sourceClause:string;
  sourceRefs:readonly string[];
  /** Presence of relevant actors is not the occurrence of the source's asserted effects. */
  actorFactPaths:readonly string[];
  observedActors:readonly PillarSlot[];
  sourceEffectEstablished:false;
  globalPrecedenceAuthorized:false;
  koreanExplanation:string;
}
export interface ZipingCanonicalOperandFunctionObservation {
  operand:'interference'|'protection';
  pillar:PillarSlot;
  stem:HeavenlyStem;
  tenGod:TenGod;
  status:'canonically_constrained'|'canonically_impaired'|'no_scoped_settlement_record'|'settlement_unavailable';
  matchedSettlements:readonly {
    settlementId:string;
    participant:'controller'|'controlled';
    functionState:StemInteractionFunctionState;
    sourcePaths:readonly string[];
  }[];
  actualClassicalRescueEffectAuthorized:false;
}
export interface ZipingRescueSourceCaseQualification {
  caseId:ZipingRescueCase;
  sourceCaseId:string;
  sourceClause:string;
  sourceRefs:readonly string[];
  canonicalOperandPaths:readonly string[];
  canonicalOperandFunctionObservations:readonly ZipingCanonicalOperandFunctionObservation[];
  observedAlternativeAndContaminationScenarios:readonly ZipingSourceScopedScenarioObservation[];
  openPredicates:readonly string[];
  sourceOnlyRescuePathObserved:true;
  monthPatternEstablished:false;
  localRescueEffectEstablished:false;
  fullChartOutcomeEstablished:false;
}
export interface ZipingPeriodMethodGate {
  segmentId:string;
  startsAt:string;
  endsAtExclusive:string;
  caseId:ZipingRescueCase;
  canonicalDayunStem:string|null;
  canonicalDayunStartLocalDateTime:string|null;
  sourceDayunDirection:
    'source_describes_protective_dayun_if_premises_hold'|
    'source_protective_stem_not_observed'|
    'source_requires_natal_protector';
  dayunNatalStemCombinationCandidates:readonly {
    natalPillar:PillarSlot;
    natalStem:HeavenlyStem;
    dayunStem:HeavenlyStem;
    sourcePaths:readonly string[];
    effectivenessEstablished:false;
  }[];
  dayunBranchClashOrCombinationCount:number;
  sameBranchClashCombinationOverlapCount:number;
  missingMethodPredicates:readonly string[];
  qualifiedSourceDirectionEstablished:false;
  classicalConditionCorrespondenceOnly:true;
  personalLuckOrEventAuthorized:false;
}
export interface ZipingGroupedDayunCorrespondence {
  caseId:ZipingRescueCase;
  dayunStartLocalDateTime:string;
  dayunStem:string;
  observedMonthSlices:readonly {segmentId:string;startsAt:string;endsAtExclusive:string}[];
  competingNatalSourceIds:readonly string[];
  canonicalOperandFunctionObservations:readonly ZipingCanonicalOperandFunctionObservation[];
  dayunStemCombinationCandidates:readonly {natalPillar:PillarSlot;natalStem:HeavenlyStem;dayunStem:HeavenlyStem}[];
  anyDayunBranchClashOrSixCombinationObserved:boolean;
  sameBranchClashAndSixCombinationOverlapObserved:boolean;
  methodDisposition:'competing_natal_source_path_observed'|'dayun_interaction_requires_effect_resolution'|'source_premises_match_effect_unresolved';
  exactSourceClause:string;
  /** R024 clauses retain success/failure/contamination as separate source roles. */
  sealFormationFailureAntecedents:readonly ZipingSealFormationClauseReplay[];
  classicalConditionalExplanation:string;
  missingMethodPredicates:readonly string[];
  sourceAntecedentCorrespondenceEstablished:true;
  settlementAndFortuneEstablished:false;
  annualMonthlyMeaningAuthorized:false;
}
export interface ZipingRescueSourceQualificationReview {
  version:typeof ZIPING_RESCUE_SOURCE_QUALIFICATION_VERSION;
  sourceId:typeof R133_SOURCE_REFERENCES.selectedBaseText.sourceId;
  snapshotId:string;
  calculationHash:string;
  researchOnly:true;
  sealFormationClauseReview:ZipingSealFormationClauseReview;
  natalCases:readonly ZipingRescueSourceCaseQualification[];
  periodGates:readonly ZipingPeriodMethodGate[];
  /** Collapses the two monthly jeol phases sharing the same canonical ten-year Dayun. */
  groupedDayunCorrespondences:readonly ZipingGroupedDayunCorrespondence[];
  sourceConditionCorrespondenceIntervals:number;
  distinctMatchingPeriodKeys:readonly string[];
  nominalMonthlyTenGodDoesNotEstablishPattern:true;
  settledRescueEffectAuthorized:false;
  settledCrossLayerDirectionAuthorized:false;
  t8T9ClaimAuthority:false;
  mayPublish:false;
  maySell:false;
}

function canonicalRoles(chart:CanonicalSajuSnapshot):Map<TenGod,PillarSlot[]> | null {
  if(chart.derivedFacts.tenGods.status!=='resolved' ||
    chart.derivedFacts.dayMaster.status!=='resolved') return null;
  const roles = new Map<TenGod,PillarSlot[]>();
  for(const slot of SLOTS){
    const pillar=chart.pillars[slot];
    const god=chart.derivedFacts.tenGods.value[slot].stem;
    if(pillar.status!=='resolved'||god?.status!=='resolved'||god.value==='일간') return null;
    const calculated=deriveAnnualStemTenGod(chart.derivedFacts.dayMaster.value,pillar.value.stem.value);
    if(calculated!==god.value){
      throw new TypeError('ZiPing source qualification rejects a ten-god label inconsistent with canonical stems');
    }
    roles.set(god.value,[...(roles.get(god.value)??[]),slot]);
  }
  return roles;
}
const locations=(roles:Map<TenGod,PillarSlot[]>,gods:readonly TenGod[]) =>
  gods.flatMap(g=>(roles.get(g)??[]));

function caseSource(id:string){
  const found=R133_GRAPH_SCENARIOS.find(x=>x.caseId===id);
  if(!found || found.sourceNature!=='BASE_TEXT_DIRECT' ||
    found.sourceOutcome!=='RESCUE_OBSERVED' ||
    found.globalPrecedenceAuthorized || found.rescueResolverAuthorized){
    throw new TypeError('R133 direct-source rescue case authority is missing or promoted');
  }
  return found;
}
function localScenario(
  id:string, observedActors:readonly PillarSlot[],copy:string,
  type:ZipingSourceScopedScenarioObservation['caseFunction'],
): ZipingSourceScopedScenarioObservation {
  const source=R133_GRAPH_SCENARIOS.find(x=>x.caseId===id);
  if(!source || source.globalPrecedenceAuthorized || source.rescueResolverAuthorized ||
    (type==='alternative_rescue' && source.sourceOutcome!=='RESCUE_OBSERVED') ||
    (type==='coexisting_contamination' && source.sourceOutcome!=='CONTAMINATION_OBSERVED')){
    throw new TypeError('R133 local counterexample cannot be promoted to general precedence');
  }
  return {
    sourceCaseId:id,caseFunction:type,sourceClause:source.sourceStatement,
    sourceRefs:source.sourceRefs,
    observedActors,
    actorFactPaths:[...new Set(observedActors)].flatMap(slot=>[
      'pillars.'+slot+'.value.stem.value','derivedFacts.tenGods.'+slot+'.stem',
    ]),
    sourceEffectEstablished:false,globalPrecedenceAuthorized:false,
    koreanExplanation:copy,
  };
}
function canonicalOperandFunctions(
  snapshot:CanonicalSajuSnapshot,
  candidate:ZipingRescueDirectionReview['candidates'][number],
):readonly ZipingCanonicalOperandFunctionObservation[] {
  const settlementState=snapshot.derivedFacts.stemInteractionSettlements;
  const roles=([
    ...candidate.interferingPillars.map(pillar=>({pillar,operand:'interference' as const})),
    ...candidate.protectingPillars.map(pillar=>({pillar,operand:'protection' as const})),
  ]);
  return roles.map(({pillar,operand})=>{
    const pillarState=snapshot.pillars[pillar];
    const tenGodState=snapshot.derivedFacts.tenGods.status==='resolved' ?
      snapshot.derivedFacts.tenGods.value[pillar].stem : undefined;
    if(pillarState.status!=='resolved'||tenGodState?.status!=='resolved'||
      tenGodState.value==='일간') {
      throw new TypeError('ZiPing local actor must be backed by a resolved canonical stem and Ten-God');
    }
    const stem=pillarState.value.stem.value;
    const matched=settlementState?.status==='resolved' ?
      settlementState.value.flatMap(settlement=>(['controller','controlled'] as const)
        .filter(participant=>settlement.participants[participant].pillar===pillar)
        .map(participant=>{
          const original=settlement.participants[participant];
          if(original.stem!==stem || original.tenGod!==tenGodState.value){
            throw new TypeError('ZiPing R133 operand disagrees with canonical settled stem identity');
          }
          return {
            settlementId:settlement.settlementId,participant,
            functionState:original.functionState,
            sourcePaths:['derivedFacts.stemInteractionSettlements',
              'pillars.'+pillar+'.value.stem.value',
              'derivedFacts.tenGods.'+pillar+'.stem'],
          };
        })) : [];
    const status:ZipingCanonicalOperandFunctionObservation['status']=
      settlementState?.status!=='resolved'?'settlement_unavailable':
      !matched.length?'no_scoped_settlement_record':
      matched.some(s=>s.functionState==='impaired')?'canonically_impaired':'canonically_constrained';
    return {
      operand,pillar,stem,tenGod:tenGodState.value,status,
      matchedSettlements:matched,actualClassicalRescueEffectAuthorized:false,
    };
  });
}

function isStemPair(a:HeavenlyStem,b:HeavenlyStem):boolean {
  return STEM_FIVE_COMBINATION_CONTROL_DEFINITIONS.some(def=>
    (def.pair[0]===a&&def.pair[1]===b) ||
    (def.pair[1]===a&&def.pair[0]===b));
}

export function qualifyZipingRescueAgainstR133(
  snapshot:CanonicalSajuSnapshot,
  rescue:ZipingRescueDirectionReview,
  composition:TemporalCompositionContext,
): ZipingRescueSourceQualificationReview {
  if(!rescue.researchOnly || rescue.snapshotId!==snapshot.snapshotId ||
    rescue.calculationHash!==snapshot.calculationHash ||
    composition.snapshotId!==snapshot.snapshotId ||
    composition.calculationHash!==snapshot.calculationHash ||
    composition.interpretationAuthorityGranted ||
    rescue.monthCommandPatternConfirmed || rescue.effectiveProtectionConfirmed ||
    rescue.allChartSuccessFailureResolved || rescue.dayunOutcomePredictionAuthorized ||
    rescue.annualMonthlyExtensionAuthorized || rescue.mayIssueT8T9Claim ||
    rescue.mayPublish || rescue.maySell ||
    rescue.periods.length!==composition.slices.length){
    throw new TypeError('ZiPing source qualification requires exact research-only chart lineage');
  }
  const roles=canonicalRoles(snapshot);
  const sealFormationClauseReview=buildZipingSealFormationClauseReview(snapshot);
  if(sealFormationClauseReview.snapshotId!==snapshot.snapshotId ||
    sealFormationClauseReview.calculationHash!==snapshot.calculationHash ||
    sealFormationClauseReview.patternEstablished ||
    sealFormationClauseReview.formationOrFailureEstablished ||
    sealFormationClauseReview.sourceClauseAsDirectFateClaimAuthorized ||
    sealFormationClauseReview.mayIssueT8T9Claim ||
    sealFormationClauseReview.mayPublish || sealFormationClauseReview.maySell) {
    throw new TypeError('R024 literal formation/failure cannot become an established Gyeokguk');
  }
  const natalCases=rescue.candidates.map(candidate=>{
    const source=caseSource(RESCUE_CASE_SOURCE_ID[candidate.caseId]);
    const simplified=(s:string)=>s.replace(/[，。、；；\s]/gu,'');
    if(simplified(source.sourceStatement)!==simplified(candidate.classicalClause)) {
      throw new TypeError('Ziping rescue candidate clause differs from the registered R133 base text');
    }
    const alternative:ZipingSourceScopedScenarioObservation[]=[];
    if(roles && candidate.caseId==='WEALTH_ROB_FOOD'){
      const officers=locations(roles,['정관']);
      if(officers.length) {
        alternative.push(localScenario(
          'R133-C06-WEALTH-ROBBERY-OFFICER-RESCUE',officers,
          '같은 재성·겁재 간섭에 정관을 통한 또 다른 고전 구응 경로가 원문에 병렬로 있습니다. 어느 구응이 실제 작용하는지는 결정하지 않습니다.',
          'alternative_rescue',
        ));
      }
    }
    if(roles && candidate.caseId==='SEAL_WEALTH_ROB'){
      const killers=locations(roles,['편관']);
      if(killers.length) {
        alternative.push(localScenario(
          'R133-C12-SEAL-KILL-GENERATION-WEALTH-CONTAMINATION',killers,
          '같은 명식에 칠살도 투출되어, 고전에는 재성이 인성을 약화시켜 칠살이 남는 반대 방향도 있습니다. 실제 생인·파인 효력은 미확정입니다.',
          'coexisting_contamination',
        ));
      }
      const wealth=locations(roles,['편재','정재']);
      const partner=wealth.flatMap(slot=>{
        const stem=snapshot.pillars[slot];
        if(stem.status!=='resolved') return [];
        return SLOTS.filter(other=>other!==slot && snapshot.pillars[other].status==='resolved' &&
          isStemPair(stem.value.stem.value,
            (snapshot.pillars[other] as typeof stem).value.stem.value));
      });
      if(partner.length){
        alternative.push(localScenario(
          'R133-C11-SEAL-WEALTH-COMBINATION-RESCUE',partner,
          '재성 천간과 다른 원국 천간의 오합 후보가 있습니다. 고전의 합재존인과 문자상 연결되지만 실제 합화와 인성 보존은 검증되지 않았습니다.',
          'alternative_rescue',
        ));
      }
    }
    if(roles && candidate.caseId==='OFFICER_HURT_SEAL'){
      const wealth=locations(roles,['편재','정재']);
      if(wealth.length) {
        alternative.push(localScenario(
          'R133-C04-OFFICER-WEALTH-THEN-HURTING-CONTAMINATION',wealth,
          '정관·재성·상관이 함께 투출된 고전의 대기(帶忌) 경로도 해당합니다. 인성 구응과 대기의 우선순위는 확정하지 않습니다.',
          'coexisting_contamination',
        ));
      }
    }
    return {
      caseId:candidate.caseId,
      sourceCaseId:source.caseId,
      sourceClause:source.sourceStatement,
      sourceRefs:source.sourceRefs,
      canonicalOperandPaths:candidate.evidencePaths,
      canonicalOperandFunctionObservations:canonicalOperandFunctions(snapshot,candidate),
      observedAlternativeAndContaminationScenarios:alternative,
      openPredicates:[
        '月令格局 후보 선택 및 해당 用神의 확정',
        '원국 간섭 천간의 실제 생극 효력',
        '원국 구응 천간의 보호·제어 효력',
        ...(alternative.length?['동시 구응·대기 경로의 상쇄와 우선순위']:[]),
      ],
      sourceOnlyRescuePathObserved:true as const,
      monthPatternEstablished:false as const,
      localRescueEffectEstablished:false as const,
      fullChartOutcomeEstablished:false as const,
    };
  });

  const periodGates:ZipingPeriodMethodGate[]=[];
  const canonicalDayun=resolveDayunTemporalContext(snapshot,composition.targetYear);
  const localInstant=(value:string)=>Date.parse(value+':00+09:00');
  rescue.periods.forEach((period,index)=>{
    const slice=composition.slices[index];
    if(!slice || slice.segmentId!==period.segmentId ||
      slice.startsAt!==period.startsAt || slice.endsAtExclusive!==period.endsAtExclusive ||
      slice.dayunStatus!==period.dayunStatus) {
      throw new TypeError('ZiPing source qualifier rejects mismatched temporal slices');
    }
    const dayunPeriod=canonicalDayun.status==='resolved'?
      canonicalDayun.segments.find(p=>
        localInstant(p.startLocalDateTime)<=Date.parse(period.startsAt)&&
        localInstant(p.endExclusiveLocalDateTime)>=Date.parse(period.endsAtExclusive)) : undefined;
    if ((dayunPeriod!==undefined)!==(period.dayunStatus==='resolved') ||
      (dayunPeriod?.pillar.stem.value??null)!==period.dayunStem) {
      throw new TypeError('Ziping R133 period qualification disagrees with canonical ten-year Dayun');
    }
    for(const condition of period.dayunConditionalCases){
      const stem=period.dayunStem;
      const joins=(stem===null?[]:ALL_SLOTS.flatMap(slot=>{
        const state=snapshot.pillars[slot];
        if(state.status!=='resolved' || !isStemPair(stem as HeavenlyStem,state.value.stem.value)) return [];
        return [{
          natalPillar:slot,natalStem:state.value.stem.value,
          dayunStem:stem as HeavenlyStem,
          sourcePaths:['pillars.'+slot+'.value.stem.value','luckCycle.value.pillars'],
          effectivenessEstablished:false as const,
        }];
      }));
      const dayunRelations=slice.relations.filter(rel=>
        rel.left.layer==='dayun'||rel.right.layer==='dayun').length;
      const overlap=slice.unresolvedClashCombinationOverlaps.length;
      periodGates.push({
        segmentId:period.segmentId,startsAt:period.startsAt,endsAtExclusive:period.endsAtExclusive,
        caseId:condition.caseId,canonicalDayunStem:stem,
        canonicalDayunStartLocalDateTime:dayunPeriod?.startLocalDateTime??null,
        sourceDayunDirection:condition.direction,
        dayunNatalStemCombinationCandidates:joins,
        dayunBranchClashOrCombinationCount:dayunRelations,
        sameBranchClashCombinationOverlapCount:overlap,
        missingMethodPredicates:[
          '원국 월령격국 성립 판정',
          '원국 간섭·구응의 실제 상호작용 효력',
          '대운 천간·지지 동시 작용과 명식 전층 조합',
          ...(joins.length?['대운간과 원국간의 합화 효력 및 경쟁합 우선순위']:[]),
          ...(dayunRelations?['대운 지지 충합이 구응에 미치는 범위']:[]),
          ...(overlap?['동일 지지 충·육합 동시 참여의 우선순위']:[]),
        ],
        qualifiedSourceDirectionEstablished:false,
        classicalConditionCorrespondenceOnly:true,
        personalLuckOrEventAuthorized:false,
      });
    }
  });
  const correspondences=periodGates.filter(p=>
    p.sourceDayunDirection==='source_describes_protective_dayun_if_premises_hold');
  const distinctKeys=[...new Set(correspondences.map(p=>
    [p.caseId,p.canonicalDayunStartLocalDateTime??'unknown'].join('|')
  ))];
  const groupedDayunCorrespondences:ZipingGroupedDayunCorrespondence[]=distinctKeys.map(key=>{
    const intervals=correspondences.filter(p=>
      [p.caseId,p.canonicalDayunStartLocalDateTime??'unknown'].join('|')===key);
    const first=intervals[0]!;
    if(first.canonicalDayunStem===null ||first.canonicalDayunStartLocalDateTime===null){
      throw new TypeError('ZiPing source-corresponding Dayun must have canonical stem and start');
    }
    const natal=natalCases.find(c=>c.caseId===first.caseId);
    if(!natal)throw new TypeError('Source-corresponding Dayun requires an R133 natal case');
    const combinations=[...new Map(intervals.flatMap(p=>
      p.dayunNatalStemCombinationCandidates.map(x=>[
        [x.natalPillar,x.natalStem,x.dayunStem].join(':'),
        {natalPillar:x.natalPillar,natalStem:x.natalStem,dayunStem:x.dayunStem},
      ]))).values()];
    const competing=natal.observedAlternativeAndContaminationScenarios.map(c=>c.sourceCaseId);
    const branchRelated=intervals.some(p=>p.dayunBranchClashOrCombinationCount>0);
    const overlap=intervals.some(p=>p.sameBranchClashCombinationOverlapCount>0);
    const effectPredicates=[...new Set(intervals.flatMap(p=>p.missingMethodPredicates))];
    return {
      caseId:first.caseId,dayunStartLocalDateTime:first.canonicalDayunStartLocalDateTime,
      dayunStem:first.canonicalDayunStem,
      observedMonthSlices:intervals.map(p=>({segmentId:p.segmentId,
        startsAt:p.startsAt,endsAtExclusive:p.endsAtExclusive})),
      competingNatalSourceIds:competing,
      canonicalOperandFunctionObservations:natal.canonicalOperandFunctionObservations,
      dayunStemCombinationCandidates:combinations,
      anyDayunBranchClashOrSixCombinationObserved:branchRelated,
      sameBranchClashAndSixCombinationOverlapObserved:overlap,
      methodDisposition:competing.length?'competing_natal_source_path_observed' as const :
        combinations.length||branchRelated||overlap?
          'dayun_interaction_requires_effect_resolution' as const :
          'source_premises_match_effect_unresolved' as const,
      exactSourceClause:natal.sourceClause,
      sealFormationFailureAntecedents:first.caseId==='SEAL_WEALTH_ROB' ?
        sealFormationClauseReview.clauses : [],
      classicalConditionalExplanation: first.caseId==='SEAL_WEALTH_ROB' ?
        '원국에서 인성 월령 맥락과 재성 간섭이 드러나며 해당 10년 대운간이 겁재이므로, 『자평진전』은 겁재가 재성의 인성 손상을 보완할 수 있는 조건부 경로를 제시합니다.' :
        '원국의 구응 구조와 고전이 제시한 대운 천간의 보호 조건이 같은 구간에서 관측됩니다.',
      missingMethodPredicates:[...new Set([
        ...natal.openPredicates,...effectPredicates,
      ])],
      sourceAntecedentCorrespondenceEstablished:true as const,
      settlementAndFortuneEstablished:false as const,
      annualMonthlyMeaningAuthorized:false as const,
    };
  });
  return {
    version:ZIPING_RESCUE_SOURCE_QUALIFICATION_VERSION,
    sourceId:R133_SOURCE_REFERENCES.selectedBaseText.sourceId,
    snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,
    researchOnly:true,sealFormationClauseReview,
    natalCases,periodGates,groupedDayunCorrespondences,
    sourceConditionCorrespondenceIntervals:correspondences.length,
    distinctMatchingPeriodKeys:distinctKeys,
    nominalMonthlyTenGodDoesNotEstablishPattern:true,
    settledRescueEffectAuthorized:false,settledCrossLayerDirectionAuthorized:false,
    t8T9ClaimAuthority:false,mayPublish:false,maySell:false,
  };
}
