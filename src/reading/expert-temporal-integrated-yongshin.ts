import { createHash } from 'node:crypto';
import { assessFinalTemporalIntegration, compareSeparatedFinalScopes, type FinalTemporalIntegration } from './expert-temporal-final-integration.js';
import { assessTemporalActualEffects, intersectTemporalLayers, type TemporalActualEffects } from './expert-temporal-actual-effects.js';
import { assessTemporalPatternEffects, type TemporalPatternEffects } from './expert-temporal-pattern-effects.js';
import { assessTemporalFuyiEffects, type TemporalFuyiEffects } from './expert-temporal-fuyi-effects.js';
import { assessTemporalTiaohouEffects, type TemporalTiaohouEffects } from './expert-temporal-tiaohou-effects.js';
import { assessTemporalBingyakEffects, type TemporalBingyakEffects } from './expert-temporal-bingyak-effects.js';
import { assessTemporalTongguanEffects, type TemporalTongguanEffects } from './expert-temporal-tongguan-effects.js';
import {
  getEarthlyBranchElement,
  getEarthlyBranchYinYang,
  getHeavenlyStemElement,
  getHeavenlyStemYinYang,
} from 'manseryeok';
import type {
  CanonicalSajuSnapshot,
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StemInteractionFunctionState,
  TenGod,
} from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ReadingRequest } from '../contracts/reading.js';
import { matchStructuralPillarPair, deriveStructuralRelationCandidates } from '../calculation/structural-relations.js';
import type { StructuralRelationKind } from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { deriveGeneralNatalSourceScopedBranchBreakCandidates } from '../research/general-natal-source-scoped-branch-break.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { deriveAnnualStemTenGod, buildAnnualInterpretationFacts } from './annual-interpretation-facts.js';
import { buildMonthlyInterpretationFacts, type MonthlyInterpretationFacts, type MonthlyPillarSegment } from './monthly-interpretation-facts.js';
import { resolveDayunTemporalContext, type DayunTemporalSegment, type DayunTemporalContextResolution } from './dayun-temporal-context.js';
import { buildTemporalReadingContext } from './temporal-reading-context.js';
import {
  deriveAnnualTemporalRootSupportObservationV1,
  deriveAnnualTemporalSettlementOverlayV1,
  deriveTemporalBranchRelationQualifiersV1,
  type AnnualTemporalBranchSourceV1,
  type AnnualTemporalStemSourceV1,
  type TemporalBranchQualifierResultV1,
} from './annual-structural-impact-producer.js';

export const EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_POLICY = Object.freeze({
  policyId: 'myeongha/expert-temporal-integrated-yongshin-v1',
  policyVersion: '1.0.0',
  natalBaselineRule: 'PRESERVE_SIX_INDEPENDENT_METHODS_AND_FINAL_INTEGRATION',
  dayunSourceRule: 'CONSUME_CANONICAL_LUCK_CYCLE_AND_DAYUN_TEMPORAL_CONTEXT',
  annualSourceRule: 'CONSUME_EXISTING_ANNUAL_INTERPRETATION_FACTS',
  monthlySourceRule: 'CONSUME_EXISTING_SOLAR_TERM_SEGMENTS',
  structuralRule: 'EXACT_STRUCTURAL_MATCH_ONLY_NO_AUTOMATIC_TRANSFORMATION',
  elementRule: 'RELATION_OBSERVATION_WITHOUT_AUTOMATIC_FORTUNE_POLARITY',
  methodRule: 'PROJECT_NATAL_METHOD_CANDIDATES_WITHOUT_RESELECTING_NATAL_YONGSHIN',
  temporalRule: 'KEEP_DAYUN_ANNUAL_MONTHLY_AND_CROSS_LAYER_RESULTS_SEPARATE',
  monthlyRule: 'PRESERVE_BOTH_PRE_JEOL_AND_POST_JEOL_SEGMENTS',
  mutationRule: 'NEVER_MUTATE_NATAL_SNAPSHOT_OR_NATAL_ASSESSMENT',
  eventRule: 'NO_DETERMINISTIC_EVENT_OR_NUMERIC_LUCK_SCORE',
  claimRule: 'REUSE_UPSTREAM_NATAL_CLAIMS_AND_EVIDENCE_WITHOUT_EMITTING_UNGOVERNED_TEMPORAL_CLAIMS',
  productRule: 'RESEARCH_ONLY',
} as const);

export const EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_REF = Object.freeze({
  id: EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_POLICY.policyId,
  version: EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_POLICY.policyVersion,
});

const METHODS = ['geju', 'fuyi', 'tiaohou', 'bingyak', 'tongguan', 'jonggyeok'] as const;
const SLOTS = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};
const STEM_HANJA: Readonly<Record<HeavenlyStem, string>> = {
  갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊',
  기: '己', 경: '庚', 신: '辛', 임: '壬', 계: '癸',
};
const BRANCH_HANJA: Readonly<Record<EarthlyBranch, string>> = {
  자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳',
  오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥',
};
const METHOD_LABEL: Readonly<Record<(typeof METHODS)[number], string>> = {
  geju: '격국용신',
  fuyi: '억부용신',
  tiaohou: '조후용신',
  bingyak: '병약용신',
  tongguan: '통관용신',
  jonggyeok: '종격용신',
};

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type IntegratedMethod = Scenario['integratedYongshin']['methods'][number];
type IntegratedCandidate = IntegratedMethod['candidates'][number];
type LayerKind = 'dayun' | 'annual' | 'monthly';
type TemporalRelationKind = StructuralRelationKind | 'branch_break';
type ElementRelation =
  | 'same_element'
  | 'source_generates_target'
  | 'target_generates_source'
  | 'source_controls_target'
  | 'target_controls_source';
type CandidateImpact =
  | 'same_element_presence'
  | 'supports_candidate_element'
  | 'constrains_candidate_element'
  | 'drains_candidate_element'
  | 'candidate_element_controls_temporal_source'
  | 'no_direct_element_relation';

export interface ExpertTemporalPillarLayerV1 {
  layerId: string;
  layer: LayerKind;
  periodKey: string;
  startLocalDateTime?: string;
  endExclusiveLocalDateTime?: string;
  activeAtReference?: boolean;
  ageMarker?: number;
  pillar: PillarFact;
  tenGod: TenGod;
  hiddenStems: readonly HeavenlyStem[];
  temporalStemRootedInOwnBranch: boolean;
  sourceFactRefs: readonly string[];
}

export interface ExpertTemporalStructuralObservationV1 {
  relationId: string;
  kind: TemporalRelationKind;
  participants: readonly {
    layer: LayerKind | 'natal';
    layerId?: string;
    slot: PillarSlot;
    component: 'stem' | 'branch';
    value: string;
  }[];
  sourceIds: readonly string[];
  semantics: {
    exactStructuralMatch: true;
    transformationEstablished: false;
    functionStateOverrideAuthorized: false;
    fortunePolarityAssigned: false;
  };
}

export interface ExpertTemporalStemSettlementEffectV1 {
  overlayId: string;
  baseSettlementId: string;
  sourcePeriodKeys: readonly string[];
  temporalInfluences: readonly {
    influenceId: string;
    sourceLayer: LayerKind;
    sourcePeriodKey?: string;
    sourceStem: HeavenlyStem;
    sourceElement: FiveElement;
    targetRole: 'controller' | 'controlled';
    targetStem: HeavenlyStem;
    targetElement: FiveElement;
    kind: 'control' | 'support';
  }[];
  controller: {
    pillar: PillarSlot;
    stem: HeavenlyStem;
    before: StemInteractionFunctionState;
    after: StemInteractionFunctionState;
    changed: boolean;
  };
  controlled: {
    pillar: PillarSlot;
    stem: HeavenlyStem;
    before: StemInteractionFunctionState;
    after: StemInteractionFunctionState;
    changed: boolean;
  };
  pairControlEffectiveBefore: boolean;
  pairControlEffectiveAfter: boolean;
  stateChanged: boolean;
}

export interface ExpertTemporalStemSettlementOverlayResultV1 {
  status: 'resolved' | 'unavailable';
  reasonCode?: string;
  observations: readonly ExpertTemporalStemSettlementEffectV1[];
}

export interface ExpertTemporalCandidateEffectV1 {
  candidateKey: string;
  direction: IntegratedCandidate['direction'];
  certainty: IntegratedCandidate['certainty'];
  element: FiveElement;
  role: string;
  action: string;
  sourceStem: HeavenlyStem;
  sourceElement: FiveElement;
  elementRelation: ElementRelation | 'none';
  impact: CandidateImpact;
  matchedNatalPaths: readonly {
    key: string;
    slot: PillarSlot;
    component: 'stem' | 'branch';
    state: string;
    relationIds: readonly string[];
  }[];
  latentBranchStemRelations: readonly {
    hiddenStem: HeavenlyStem;
    hiddenElement: FiveElement;
    elementRelation: ElementRelation | 'none';
    effectAssigned: false;
  }[];
  matchedStemSettlementChanges: readonly {
    baseSettlementId: string;
    role: 'controller' | 'controlled';
    pillar: PillarSlot;
    stem: HeavenlyStem;
    before: StemInteractionFunctionState;
    after: StemInteractionFunctionState;
  }[];
  conditions: readonly string[];
  risks: readonly string[];
}

export interface ExpertTemporalMethodEffectV1 {
  method: (typeof METHODS)[number];
  label: string;
  baselineStatus: string;
  baselineClaimId: string;
  baselineCandidateCount: number;
  candidateEffects: readonly ExpertTemporalCandidateEffectV1[];
  summary: {
    supportsObserved: number;
    constraintsObserved: number;
    drainsObserved: number;
    sameElementObserved: number;
    noDirectRelation: number;
    stemFunctionStateChanges: number;
  };
  holds: readonly string[];
}

export interface ExpertTemporalMethodRelationshipV1 {
  left: (typeof METHODS)[number];
  right: (typeof METHODS)[number];
  baselineRelation: string;
  temporalRelation:
    | 'both_support_observed'
    | 'left_support_right_constraint'
    | 'right_support_left_constraint'
    | 'both_constraint_observed'
    | 'same_element_overlap'
    | 'method_scoped_observation'
    | 'no_direct_temporal_relation';
  leftImpacts: readonly CandidateImpact[];
  rightImpacts: readonly CandidateImpact[];
  leftStemFunctionStateChanges: number;
  rightStemFunctionStateChanges: number;
  natalRelationshipChanged: false;
}

export interface ExpertTemporalRootObservationV1 {
  temporalStem: HeavenlyStem;
  temporalBranch: EarthlyBranch;
  temporalHiddenStems: readonly HeavenlyStem[];
  temporalStemRootedInTemporalBranch: boolean;
  sameElementHiddenStems: readonly HeavenlyStem[];
  sameElementRootSupportObserved: boolean;
  rootSupportSemantics: {
    qualifierOnly: true;
    numericWeightAssigned: false;
    functionStateOverrideAuthorized: false;
    temporalPrecedenceAuthorized: false;
  };
  natalPositions: readonly {
    slot: PillarSlot;
    natalBranch: EarthlyBranch;
    natalHiddenStems: readonly HeavenlyStem[];
    temporalStemFoundInNatalHiddenStems: boolean;
    natalVisibleStemFoundInTemporalHiddenStems: boolean;
    structuralRelationIds: readonly string[];
  }[];
  rootStrengtheningOrDamage: 'not_adjudicated';
  numericRootWeightAssigned: false;
}

export interface ExpertTemporalPatternObservationV1 {
  natalPatternStatus: string;
  natalPatternFamily?: string;
  natalJonggyeokStatus: string;
  natalJonggyeokType?: string;
  targetForcePathIds: readonly string[];
  structurallyTouchedTargetForcePathIds: readonly string[];
  structuralChangeCandidateIds: readonly string[];
  temporalPatternTransition:
    | 'structural_review_candidate'
    | 'no_structural_change_candidate'
    | 'withheld';
  resultingPatternStatus: 'not_recomputed';
  permanentNatalMutation: false;
}

export interface ExpertTemporalLayerAssessmentV1 {
  status: 'resolved';
  layer: ExpertTemporalPillarLayerV1;
  rootObservation: ExpertTemporalRootObservationV1;
  actualEffects: TemporalActualEffects;
  patternEffects: TemporalPatternEffects;
  fuyiEffects: TemporalFuyiEffects;
  tiaohouEffects: TemporalTiaohouEffects;
  bingyakEffects: TemporalBingyakEffects;
  tongguanEffects: TemporalTongguanEffects;
  finalIntegration: FinalTemporalIntegration;
  stemSettlementEffects: ExpertTemporalStemSettlementOverlayResultV1;
  branchQualifiers: TemporalBranchQualifierResultV1;
  natalStructuralRelations: readonly ExpertTemporalStructuralObservationV1[];
  methodEffects: readonly ExpertTemporalMethodEffectV1[];
  methodRelationships: readonly ExpertTemporalMethodRelationshipV1[];
  patternObservation: ExpertTemporalPatternObservationV1;
  domainObservations: {
    climate: {
      baselineStatus: string;
      requiredNeeds: readonly string[];
      temporalCandidateImpacts: readonly CandidateImpact[];
      requirementRecomputed: false;
      timeEffects: TemporalTiaohouEffects;
    };
    diseaseAndRescue: {
      baselineStatus: string;
      temporalCandidateImpacts: readonly CandidateImpact[];
      diseaseStateChange: TemporalBingyakEffects['summary']['diseaseStateChange'];
      rescueStateChange: TemporalBingyakEffects['summary']['rescueStateChange'];
      timeEffects: TemporalBingyakEffects;
    };
    mediation: {
      baselineStatus: string;
      temporalCandidateImpacts: readonly CandidateImpact[];
      formationOrCollapse: 'not_adjudicated';
      timeEffects: TemporalTongguanEffects;
    };
  };
  evidence: {
    baselineClaimIds: readonly string[];
    baselineEvidenceClaimIds: readonly string[];
    factRefs: readonly string[];
    sourceRefs: readonly string[];
    ruleRef: typeof EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_REF;
  };
}

export interface ExpertTemporalCrossLayerInteractionV1 {
  interactionId: string;
  leftLayerId: string;
  actualEffects: TemporalActualEffects | null;
  patternEffects: TemporalPatternEffects | null;
  fuyiEffects: TemporalFuyiEffects | null;
  tiaohouEffects: TemporalTiaohouEffects | null;
  bingyakEffects: TemporalBingyakEffects | null;
  tongguanEffects: TemporalTongguanEffects | null;
  finalIntegration: FinalTemporalIntegration;
  activeInterval: ReturnType<typeof intersectTemporalLayers>;
  rightLayerId: string;
  leftLayer: LayerKind;
  rightLayer: LayerKind;
  stemElementRelation: ElementRelation | 'none';
  stemSettlementEffects: ExpertTemporalStemSettlementOverlayResultV1;
  branchQualifiers: TemporalBranchQualifierResultV1;
  structuralRelations: readonly ExpertTemporalStructuralObservationV1[];
  combinedNatalThreeCombinations: readonly ExpertTemporalStructuralObservationV1[];
  semantics: {
    layersRemainIndependent: true;
    transformationEstablished: false;
    precedenceInferred: false;
    fortunePolarityAssigned: false;
  };
}

export interface ExpertTemporalTimepointSynthesisV1 {
  timepointId: string;
  actualEffects: TemporalActualEffects | null;
  patternEffects: TemporalPatternEffects | null;
  fuyiEffects: TemporalFuyiEffects | null;
  tiaohouEffects: TemporalTiaohouEffects | null;
  bingyakEffects: TemporalBingyakEffects | null;
  tongguanEffects: TemporalTongguanEffects | null;
  finalIntegration: FinalTemporalIntegration;
  activeInterval: ReturnType<typeof intersectTemporalLayers>;
  dayunLayerId?: string;
  annualLayerId: string;
  monthlyLayerId: string;
  crossLayerInteractionIds: readonly string[];
  baselineNatalClaimIds: readonly string[];
  status: 'contextualized' | 'partial';
  netFortunePolarity: 'not_assigned';
  natalYongshinReselected: false;
  natalStructurePermanentlyChanged: false;
}

export interface ExpertTemporalIntegratedYongshinScenarioV1 {
  scenarioRef?: string;
  status: 'resolved' | 'partial';
  natalBaseline: Scenario['integratedYongshin'];
  natalStructure: {
    strengthJudgment: Scenario['strengthJudgment'];
    patternJudgment: Scenario['patternJudgment'];
    specialPattern: Scenario['specialPattern'];
    jonggyeokUse: Scenario['jonggyeokUse'];
    rootRelation: Scenario['rootRelation'];
    clashRootEffects: Scenario['clashRootEffects'];
    branchBreaks: Scenario['branchBreaks'];
  };
  natalClaims: readonly InterpretationClaim[];
  natalEvidence: readonly EvidenceIndexEntry[];
  temporalClaims: readonly InterpretationClaim[];
  temporalEvidence: readonly EvidenceIndexEntry[];
  dayun: {
    status: DayunTemporalContextResolution['status'];
    contextId?: string;
    reasonCode?: string;
    layers: readonly ExpertTemporalLayerAssessmentV1[];
  };
  annual: ExpertTemporalLayerAssessmentV1;
  monthly: readonly ExpertTemporalLayerAssessmentV1[];
  dayunAnnualInteractions: readonly ExpertTemporalCrossLayerInteractionV1[];
  annualMonthlyInteractions: readonly ExpertTemporalCrossLayerInteractionV1[];
  timepoints: readonly ExpertTemporalTimepointSynthesisV1[];
  separatedRelations: ReturnType<typeof compareSeparatedFinalScopes>;
  finalJudgment: {
    status: 'research_observation_only';
    netFortunePolarity: 'not_assigned';
    globalYongshinAssignmentAuthorized: false;
    permanentNatalMutationAuthorized: false;
    deterministicEventAuthorized: false;
    numericLuckScoreAuthorized: false;
  };
}

export interface ExpertTemporalIntegratedYongshinV1 {
  schemaVersion: 'myeongha-expert-temporal-integrated-yongshin-v1';
  policy: typeof EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_POLICY;
  snapshotId: string;
  calculationHash: string;
  targetYear: number;
  targetMonth: number;
  timeZone: 'Asia/Seoul';
  referenceDateTime: string;
  status: 'resolved' | 'partial';
  relationCoverage: {
    observed: readonly [
      'stem_five_combination',
      'branch_six_combination',
      'branch_clash',
      'branch_three_combination',
      'source_scoped_branch_break',
      'isolated_branch_punishment_qualifiers',
    ];
    withheld: readonly [
      'non_isolated_branch_punishment',
      'branch_harm',
      'general_branch_break',
      'stem_transformation',
      'root_strength_or_damage_settlement',
      'pattern_transition_settlement',
    ];
  };
  temporalFacts: {
    dayun: DayunTemporalContextResolution;
    annual: ReturnType<typeof buildAnnualInterpretationFacts>;
    monthly: MonthlyInterpretationFacts;
    solarYearWindow?: {year:number;start:string;endExclusive:string;startBoundary:MonthlyInterpretationFacts['jeolBoundary'];endBoundary:MonthlyInterpretationFacts['jeolBoundary']};
  };
  scenarios: readonly ExpertTemporalIntegratedYongshinScenarioV1[];
  evidence: {
    sourceRefs: readonly string[];
    factRefs: readonly string[];
    temporalClaimIds: readonly string[];
    ruleRef: typeof EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_REF;
  };
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value === null || typeof value !== 'object') return value;
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(record).sort().filter((key) => record[key] !== undefined)
      .map((key) => [key, canonicalize(record[key])]),
  );
}

function stableId(prefix: string, value: unknown): string {
  return prefix + '_' + createHash('sha256')
    .update(JSON.stringify(canonicalize(value)))
    .digest('hex')
    .slice(0, 24);
}

function pillarFact(stem: HeavenlyStem, branch: EarthlyBranch): PillarFact {
  return {
    stem: {
      value: stem,
      hanja: STEM_HANJA[stem],
      element: getHeavenlyStemElement(stem),
      yinYang: getHeavenlyStemYinYang(stem),
    },
    branch: {
      value: branch,
      hanja: BRANCH_HANJA[branch],
      element: getEarthlyBranchElement(branch),
      yinYang: getEarthlyBranchYinYang(branch),
    },
  };
}

function elementRelation(source: FiveElement, target: FiveElement): ElementRelation | 'none' {
  if (source === target) return 'same_element';
  if (GENERATES[source] === target) return 'source_generates_target';
  if (GENERATES[target] === source) return 'target_generates_source';
  if (CONTROLS[source] === target) return 'source_controls_target';
  if (CONTROLS[target] === source) return 'target_controls_source';
  return 'none';
}

function candidateImpact(relation: ElementRelation | 'none'): CandidateImpact {
  switch (relation) {
    case 'same_element': return 'same_element_presence';
    case 'source_generates_target': return 'supports_candidate_element';
    case 'source_controls_target': return 'constrains_candidate_element';
    case 'target_generates_source': return 'drains_candidate_element';
    case 'target_controls_source': return 'candidate_element_controls_temporal_source';
    default: return 'no_direct_element_relation';
  }
}

function methodClaims(scenario: Scenario): readonly InterpretationClaim[] {
  return [
    ...(scenario.strengthJudgment.claim === undefined ? [] : [scenario.strengthJudgment.claim]),
    scenario.patternJudgment.claim,
    scenario.gejuUse.claim,
    scenario.fuyiUse.claim,
    scenario.tiaohouUse.claim,
    scenario.bingyakUse.claim,
    scenario.tongguanUse.claim,
    scenario.jonggyeokUse.claim,
    scenario.integratedYongshin.claim,
  ];
}

function methodEvidence(scenario: Scenario): readonly EvidenceIndexEntry[] {
  return [
    ...(scenario.strengthJudgment.index === undefined ? [] : [scenario.strengthJudgment.index]),
    scenario.patternJudgment.index,
    scenario.gejuUse.index,
    scenario.fuyiUse.index,
    scenario.tiaohouUse.index,
    scenario.bingyakUse.index,
    scenario.tongguanUse.index,
    scenario.jonggyeokUse.index,
    scenario.integratedYongshin.index,
  ];
}

function natalPillars(scenario: Scenario): Partial<Record<PillarSlot, PillarFact>> {
  return Object.fromEntries(SLOTS.flatMap((slot) => {
    const pillar = scenario.pillars[slot];
    return pillar === undefined ? [] : [[slot, pillar]];
  })) as Partial<Record<PillarSlot, PillarFact>>;
}

function relationObservation(
  kind: TemporalRelationKind,
  temporal: { layer: LayerKind; layerId: string; slot: PillarSlot; component: 'stem' | 'branch'; value: string },
  natal: readonly { slot: PillarSlot; component: 'stem' | 'branch'; value: string }[],
  sourceIds: readonly string[],
): ExpertTemporalStructuralObservationV1 {
  const participants = [
    {
      layer: temporal.layer,
      layerId: temporal.layerId,
      slot: temporal.slot,
      component: temporal.component,
      value: temporal.value,
    },
    ...natal.map((item) => ({
      layer: 'natal' as const,
      slot: item.slot,
      component: item.component,
      value: item.value,
    })),
  ];
  return {
    relationId: stableId('temporal_relation', { kind, participants }),
    kind,
    participants,
    sourceIds: [...sourceIds],
    semantics: {
      exactStructuralMatch: true,
      transformationEstablished: false,
      functionStateOverrideAuthorized: false,
      fortunePolarityAssigned: false,
    },
  };
}

function structuralRelationsAgainstNatal(
  layer: ExpertTemporalPillarLayerV1,
  pillars: Partial<Record<PillarSlot, PillarFact>>,
): readonly ExpertTemporalStructuralObservationV1[] {
  const result: ExpertTemporalStructuralObservationV1[] = [];
  for (const slot of SLOTS) {
    const natal = pillars[slot];
    if (natal === undefined) continue;
    for (const match of matchStructuralPillarPair(layer.pillar, natal)) {
      result.push(relationObservation(
        match.kind,
        { layer: layer.layer, layerId: layer.layerId, slot: 'year', component: match.component,
          value: layer.pillar[match.component].value },
        [{ slot, component: match.component, value: natal[match.component].value }],
        match.sourceIds,
      ));
    }
    const sourceScopedBreaks = deriveGeneralNatalSourceScopedBranchBreakCandidates({
      year: { branch: { value: layer.pillar.branch.value } },
      month: { branch: { value: natal.branch.value } },
    });
    for (const candidate of sourceScopedBreaks) {
      result.push(relationObservation(
        'branch_break',
        { layer: layer.layer, layerId: layer.layerId, slot: 'year', component: 'branch',
          value: layer.pillar.branch.value },
        [{ slot, component: 'branch', value: natal.branch.value }],
        candidate.sourceIds,
      ));
    }
  }
  const natalSlots = SLOTS.filter((slot) => pillars[slot] !== undefined);
  for (let left = 0; left < natalSlots.length; left += 1) {
    for (let right = left + 1; right < natalSlots.length; right += 1) {
      const leftSlot = natalSlots[left]!;
      const rightSlot = natalSlots[right]!;
      const leftPillar = pillars[leftSlot]!;
      const rightPillar = pillars[rightSlot]!;
      const candidates = deriveStructuralRelationCandidates({
        year: layer.pillar,
        month: leftPillar,
        day: rightPillar,
      }).filter((candidate) => candidate.kind === 'branch_three_combination');
      for (const candidate of candidates) {
        result.push(relationObservation(
          candidate.kind,
          { layer: layer.layer, layerId: layer.layerId, slot: 'year', component: 'branch',
            value: layer.pillar.branch.value },
          [
            { slot: leftSlot, component: 'branch', value: leftPillar.branch.value },
            { slot: rightSlot, component: 'branch', value: rightPillar.branch.value },
          ],
          candidate.sourceIds,
        ));
      }
    }
  }
  return [...new Map(result.map((item) => [item.relationId, item])).values()]
    .sort((left, right) => left.relationId.localeCompare(right.relationId));
}

function pathTouchesRelation(
  path: IntegratedCandidate['paths'][number],
  relation: ExpertTemporalStructuralObservationV1,
): boolean {
  return relation.participants.some((participant) =>
    participant.layer === 'natal' &&
    participant.slot === path.slot &&
    participant.component === path.component &&
    participant.value === path.stem,
  );
}

function candidateKey(method: string, candidate: IntegratedCandidate): string {
  return stableId('temporal_candidate', {
    method,
    direction: candidate.direction,
    certainty: candidate.certainty,
    element: candidate.element,
    role: candidate.role,
    action: candidate.action,
    pathKeys: candidate.paths.map((path) => path.key),
  });
}

function branchQualifiersForSources(
  scenario: Scenario,
  sources: readonly AnnualTemporalBranchSourceV1[],
): TemporalBranchQualifierResultV1 {
  const pillars = natalPillars(scenario);
  return deriveTemporalBranchRelationQualifiersV1({
    natalBranches: SLOTS.flatMap((slot) => {
      const pillar = pillars[slot];
      return pillar === undefined ? [] : [{ slot, branch: pillar.branch.value }];
    }),
    temporalSources: sources,
  });
}

function stemSettlementEffectsForSources(
  snapshot: CanonicalSajuSnapshot,
  targetYear: number,
  sources: readonly AnnualTemporalStemSourceV1[],
): ExpertTemporalStemSettlementOverlayResultV1 {
  const state = snapshot.derivedFacts.stemInteractionSettlements;
  if (state?.status !== 'resolved') {
    return {
      status: 'unavailable',
      reasonCode: state === undefined
        ? 'STEM_INTERACTION_SETTLEMENTS_NOT_PROVIDED'
        : state.status === 'unavailable'
          ? state.reasonCode
          : 'STEM_INTERACTION_SETTLEMENTS_AMBIGUOUS',
      observations: [],
    };
  }
  const observations = state.value.flatMap((settlement) => {
    const overlay = deriveAnnualTemporalSettlementOverlayV1(settlement, targetYear, sources);
    if (overlay.temporalInfluences.length === 0) return [];
    const controllerBefore = settlement.participants.controller.functionState;
    const controllerAfter = overlay.settlement.participants.controller.functionState;
    const controlledBefore = settlement.participants.controlled.functionState;
    const controlledAfter = overlay.settlement.participants.controlled.functionState;
    const pairControlEffectiveBefore = settlement.pairControlEffective;
    const pairControlEffectiveAfter = overlay.settlement.pairControlEffective;
    return [{
      overlayId: overlay.overlayId,
      baseSettlementId: settlement.settlementId,
      sourcePeriodKeys: sources.map((source) => source.periodKey ?? source.layer),
      temporalInfluences: overlay.temporalInfluences,
      controller: {
        pillar: settlement.participants.controller.pillar,
        stem: settlement.participants.controller.stem,
        before: controllerBefore,
        after: controllerAfter,
        changed: controllerBefore !== controllerAfter,
      },
      controlled: {
        pillar: settlement.participants.controlled.pillar,
        stem: settlement.participants.controlled.stem,
        before: controlledBefore,
        after: controlledAfter,
        changed: controlledBefore !== controlledAfter,
      },
      pairControlEffectiveBefore,
      pairControlEffectiveAfter,
      stateChanged: controllerBefore !== controllerAfter ||
        controlledBefore !== controlledAfter ||
        pairControlEffectiveBefore !== pairControlEffectiveAfter,
    }];
  });
  return { status: 'resolved', observations };
}

function methodEffectsForLayer(
  layer: ExpertTemporalPillarLayerV1,
  baseline: Scenario['integratedYongshin'],
  structuralRelations: readonly ExpertTemporalStructuralObservationV1[],
  settlementEffects: ExpertTemporalStemSettlementOverlayResultV1,
): readonly ExpertTemporalMethodEffectV1[] {
  return baseline.methods.map((method) => {
    const candidateEffects = method.candidates.map((candidate) => {
      const relation = elementRelation(layer.pillar.stem.element, candidate.element);
      const matchedNatalPaths = candidate.paths.flatMap((path) => {
        const relationIds = structuralRelations.filter((item) => pathTouchesRelation(path, item))
          .map((item) => item.relationId);
        return relationIds.length > 0
          ? [{ key: path.key, slot: path.slot, component: path.component, state: path.state, relationIds }]
          : [];
      });
      const latentBranchStemRelations = layer.hiddenStems.map((hiddenStem) => {
        const hiddenElement = getHeavenlyStemElement(hiddenStem);
        return {
          hiddenStem,
          hiddenElement,
          elementRelation: elementRelation(hiddenElement, candidate.element),
          effectAssigned: false as const,
        };
      });
      const matchedStemSettlementChanges = settlementEffects.observations.flatMap((observation) => {
        const participants = [
          {
            role: 'controller' as const,
            ...observation.controller,
          },
          {
            role: 'controlled' as const,
            ...observation.controlled,
          },
        ];
        return candidate.paths.flatMap((path) => participants
          .filter((participant) =>
            path.component === 'stem' &&
            path.slot === participant.pillar &&
            path.stem === participant.stem &&
            participant.changed,
          )
          .map((participant) => ({
            baseSettlementId: observation.baseSettlementId,
            role: participant.role,
            pillar: participant.pillar,
            stem: participant.stem,
            before: participant.before,
            after: participant.after,
          })));
      });
      return {
        candidateKey: candidateKey(method.method, candidate),
        direction: candidate.direction,
        certainty: candidate.certainty,
        element: candidate.element,
        role: candidate.role,
        action: candidate.action,
        sourceStem: layer.pillar.stem.value,
        sourceElement: layer.pillar.stem.element,
        elementRelation: relation,
        impact: candidateImpact(relation),
        matchedNatalPaths,
        latentBranchStemRelations,
        matchedStemSettlementChanges,
        conditions: candidate.conditions,
        risks: candidate.risks,
      };
    });
    const impacts = candidateEffects.map((item) => item.impact);
    return {
      method: method.method,
      label: METHOD_LABEL[method.method],
      baselineStatus: method.status,
      baselineClaimId: method.claimId,
      baselineCandidateCount: method.candidates.length,
      candidateEffects,
      summary: {
        supportsObserved: impacts.filter((item) => item === 'supports_candidate_element').length,
        constraintsObserved: impacts.filter((item) => item === 'constrains_candidate_element').length,
        drainsObserved: impacts.filter((item) => item === 'drains_candidate_element').length,
        sameElementObserved: impacts.filter((item) => item === 'same_element_presence').length,
        noDirectRelation: impacts.filter((item) => item === 'no_direct_element_relation' ||
          item === 'candidate_element_controls_temporal_source').length,
        stemFunctionStateChanges: candidateEffects.reduce(
          (count, item) => count + item.matchedStemSettlementChanges.length,
          0,
        ),
      },
      holds: method.holds,
    };
  });
}

function methodRelationshipsForLayer(
  baseline: Scenario['integratedYongshin'],
  effects: readonly ExpertTemporalMethodEffectV1[],
): readonly ExpertTemporalMethodRelationshipV1[] {
  const result: ExpertTemporalMethodRelationshipV1[] = [];
  for (let left = 0; left < effects.length; left += 1) {
    for (let right = left + 1; right < effects.length; right += 1) {
      const leftEffect = effects[left]!;
      const rightEffect = effects[right]!;
      const leftImpacts = leftEffect.candidateEffects.map((item) => item.impact);
      const rightImpacts = rightEffect.candidateEffects.map((item) => item.impact);
      const leftSupport = leftImpacts.includes('supports_candidate_element');
      const leftConstraint = leftImpacts.includes('constrains_candidate_element');
      const rightSupport = rightImpacts.includes('supports_candidate_element');
      const rightConstraint = rightImpacts.includes('constrains_candidate_element');
      const sharedElement = leftEffect.candidateEffects.some((leftCandidate) =>
        rightEffect.candidateEffects.some((rightCandidate) =>
          leftCandidate.element === rightCandidate.element &&
          leftCandidate.impact === 'same_element_presence' &&
          rightCandidate.impact === 'same_element_presence',
        ),
      );
      let temporalRelation: ExpertTemporalMethodRelationshipV1['temporalRelation'];
      if (leftSupport && rightSupport) temporalRelation = 'both_support_observed';
      else if (leftSupport && rightConstraint) temporalRelation = 'left_support_right_constraint';
      else if (rightSupport && leftConstraint) temporalRelation = 'right_support_left_constraint';
      else if (leftConstraint && rightConstraint) temporalRelation = 'both_constraint_observed';
      else if (sharedElement) temporalRelation = 'same_element_overlap';
      else if (
        leftEffect.summary.stemFunctionStateChanges > 0 ||
        rightEffect.summary.stemFunctionStateChanges > 0 ||
        leftImpacts.some((item) => item !== 'no_direct_element_relation') ||
        rightImpacts.some((item) => item !== 'no_direct_element_relation')
      ) {
        temporalRelation = 'method_scoped_observation';
      } else temporalRelation = 'no_direct_temporal_relation';
      const baselineRelation = baseline.relationships.find((item) =>
        (item.left === leftEffect.method && item.right === rightEffect.method) ||
        (item.left === rightEffect.method && item.right === leftEffect.method),
      )?.relation ?? 'withheld';
      result.push({
        left: leftEffect.method,
        right: rightEffect.method,
        baselineRelation,
        temporalRelation,
        leftImpacts,
        rightImpacts,
        leftStemFunctionStateChanges: leftEffect.summary.stemFunctionStateChanges,
        rightStemFunctionStateChanges: rightEffect.summary.stemFunctionStateChanges,
        natalRelationshipChanged: false,
      });
    }
  }
  return result;
}

function rootObservation(
  layer: ExpertTemporalPillarLayerV1,
  pillars: Partial<Record<PillarSlot, PillarFact>>,
  relations: readonly ExpertTemporalStructuralObservationV1[],
  rootSupportObservation: ReturnType<typeof deriveAnnualTemporalRootSupportObservationV1>,
): ExpertTemporalRootObservationV1 {
  const temporalHiddenStems = layer.hiddenStems;
  return {
    temporalStem: layer.pillar.stem.value,
    temporalBranch: layer.pillar.branch.value,
    temporalHiddenStems,
    temporalStemRootedInTemporalBranch: temporalHiddenStems.includes(layer.pillar.stem.value),
    sameElementHiddenStems: rootSupportObservation.sameElementHiddenStems,
    sameElementRootSupportObserved: rootSupportObservation.rootSupportObserved,
    rootSupportSemantics: rootSupportObservation.semantics,
    natalPositions: SLOTS.flatMap((slot) => {
      const natal = pillars[slot];
      if (natal === undefined) return [];
      const hidden = getHiddenStemMembership(natal.branch.value);
      const structuralRelationIds = relations.filter((item) =>
        item.participants.some((participant) => participant.layer === 'natal' && participant.slot === slot),
      ).map((item) => item.relationId);
      return [{
        slot,
        natalBranch: natal.branch.value,
        natalHiddenStems: hidden,
        temporalStemFoundInNatalHiddenStems: hidden.includes(layer.pillar.stem.value),
        natalVisibleStemFoundInTemporalHiddenStems: temporalHiddenStems.includes(natal.stem.value),
        structuralRelationIds,
      }];
    }),
    rootStrengtheningOrDamage: 'not_adjudicated',
    numericRootWeightAssigned: false,
  };
}

function patternObservation(scenario: Scenario, relations: readonly ExpertTemporalStructuralObservationV1[]): ExpertTemporalPatternObservationV1 {
  const targetForcePaths = scenario.jonggyeokUse.targetForce.paths;
  const targetForcePathIds = targetForcePaths.map((path) => path.id);
  const touched = targetForcePaths.filter((path) => relations.some((relation) =>
    relation.participants.some((participant) =>
      participant.layer === 'natal' &&
      participant.slot === path.slot &&
      participant.component === path.channel &&
      participant.value === path.id.split(':').at(-1),
    ),
  )).map((path) => path.id);
  const structuralChangeCandidateIds = relations.filter((item) =>
    item.kind === 'branch_three_combination' || item.kind === 'branch_clash' ||
    item.kind === 'branch_six_combination' || item.kind === 'stem_five_combination' ||
    item.kind === 'branch_break',
  ).map((item) => item.relationId);
  return {
    natalPatternStatus: scenario.patternJudgment.status,
    ...(scenario.patternJudgment.selected?.family === undefined
      ? {} : { natalPatternFamily: scenario.patternJudgment.selected.family }),
    natalJonggyeokStatus: scenario.jonggyeokUse.status,
    ...(scenario.jonggyeokUse.selectedType === undefined
      ? {} : { natalJonggyeokType: scenario.jonggyeokUse.selectedType }),
    targetForcePathIds,
    structurallyTouchedTargetForcePathIds: touched,
    structuralChangeCandidateIds,
    temporalPatternTransition: structuralChangeCandidateIds.length > 0
      ? 'structural_review_candidate' : 'no_structural_change_candidate',
    resultingPatternStatus: 'not_recomputed',
    permanentNatalMutation: false,
  };
}

function analyzeLayer(
  snapshot: CanonicalSajuSnapshot,
  targetYear: number,
  layer: ExpertTemporalPillarLayerV1,
  scenario: Scenario,
  seasonalLayer?: ExpertTemporalPillarLayerV1,
): ExpertTemporalLayerAssessmentV1 {
  const pillars = natalPillars(scenario);
  const relations = structuralRelationsAgainstNatal(layer, pillars);
  const stemSource: AnnualTemporalStemSourceV1 = {
    layer: layer.layer,
    periodKey: layer.periodKey,
    stem: layer.pillar.stem.value,
    element: layer.pillar.stem.element,
  };
  const settlementEffects = stemSettlementEffectsForSources(snapshot, targetYear, [stemSource]);
  const branchQualifiers = branchQualifiersForSources(scenario, [{
    layer: layer.layer,
    periodKey: layer.periodKey,
    branch: layer.pillar.branch.value,
  }]);
  const rootSupport = deriveAnnualTemporalRootSupportObservationV1(
    layer.layer,
    layer.pillar.stem.value,
    layer.pillar.branch.value,
  );
  const methodEffects = methodEffectsForLayer(
    layer,
    scenario.integratedYongshin,
    relations,
    settlementEffects,
  );
  const claims = methodClaims(scenario);
  const evidence = methodEvidence(scenario);
  const actualEffects = assessTemporalActualEffects(scenario, [layer], settlementEffects);
  const patternEffects = assessTemporalPatternEffects(scenario, [layer], actualEffects);
  const fuyiEffects = assessTemporalFuyiEffects(scenario, [layer], actualEffects);
  const tiaohouEffects = assessTemporalTiaohouEffects(scenario, [layer], actualEffects, seasonalLayer);
  const bingyakEffects = assessTemporalBingyakEffects(scenario, [layer], actualEffects);
  const tongguanEffects = assessTemporalTongguanEffects(scenario, [layer], actualEffects, settlementEffects, {pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects});
  const sourceRefs = [...new Set([
    ...evidence.flatMap((item) => item.sourceRefs),
    ...relations.flatMap((item) => item.sourceIds),
    ...patternEffects.sourceRefs,
    ...fuyiEffects.sourceRefs,
    ...tiaohouEffects.sourceRefs,
    ...bingyakEffects.sourceRefs,
    ...tongguanEffects.sourceRefs,
  ])].sort();
  const factRefs = [...new Set([
    ...layer.sourceFactRefs,
    'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
    'derivedFacts.hiddenStems', 'derivedFacts.structuralRelations',
    'derivedFacts.stemInteractionSettlements',
    'luckCycle',
    ...patternEffects.factRefs,
    ...fuyiEffects.factRefs,
    ...tiaohouEffects.factRefs,
    ...bingyakEffects.factRefs,
    ...tongguanEffects.factRefs,
  ])].sort();
  return {
    status: 'resolved',
    layer,
    rootObservation: rootObservation(layer, pillars, relations, rootSupport),
    actualEffects,
    patternEffects,
    fuyiEffects,
    tiaohouEffects,
    bingyakEffects,
    tongguanEffects,
    finalIntegration: assessFinalTemporalIntegration(scenario,[layer],{actual:actualEffects,pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects,tongguan:tongguanEffects,settlement:settlementEffects}),
    stemSettlementEffects: settlementEffects,
    branchQualifiers,
    natalStructuralRelations: relations,
    methodEffects,
    methodRelationships: methodRelationshipsForLayer(scenario.integratedYongshin, methodEffects),
    patternObservation: patternObservation(scenario, relations),
    domainObservations: {
      climate: {
        baselineStatus: scenario.tiaohouUse.status,
        requiredNeeds: scenario.tiaohouUse.requirement?.needs ?? [],
        temporalCandidateImpacts: methodEffects.find((item) => item.method === 'tiaohou')
          ?.candidateEffects.map((item) => item.impact) ?? [],
        requirementRecomputed: false,
        timeEffects: tiaohouEffects,
      },
      diseaseAndRescue: {
        baselineStatus: scenario.bingyakUse.status,
        temporalCandidateImpacts: methodEffects.find((item) => item.method === 'bingyak')
          ?.candidateEffects.map((item) => item.impact) ?? [],
        diseaseStateChange: bingyakEffects.summary.diseaseStateChange,
        rescueStateChange: bingyakEffects.summary.rescueStateChange,
        timeEffects: bingyakEffects,
      },
      mediation: {
        baselineStatus: scenario.tongguanUse.status,
        temporalCandidateImpacts: methodEffects.find((item) => item.method === 'tongguan')
          ?.candidateEffects.map((item) => item.impact) ?? [],
        formationOrCollapse: 'not_adjudicated',
        timeEffects: tongguanEffects,
      },
    },
    evidence: {
      baselineClaimIds: claims.map((item) => item.claimId),
      baselineEvidenceClaimIds: evidence.map((item) => item.claimId),
      factRefs,
      sourceRefs,
      ruleRef: EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_REF,
    },
  };
}

function crossLayerStructuralRelations(
  left: ExpertTemporalPillarLayerV1,
  right: ExpertTemporalPillarLayerV1,
  pillars: Partial<Record<PillarSlot, PillarFact>>,
): {
  pair: readonly ExpertTemporalStructuralObservationV1[];
  combined: readonly ExpertTemporalStructuralObservationV1[];
} {
  const pair: ExpertTemporalStructuralObservationV1[] = matchStructuralPillarPair(left.pillar, right.pillar).map((match) => {
    const participants = [
      {
        layer: left.layer,
        layerId: left.layerId,
        slot: 'year' as const,
        component: match.component,
        value: left.pillar[match.component].value,
      },
      {
        layer: right.layer,
        layerId: right.layerId,
        slot: 'month' as const,
        component: match.component,
        value: right.pillar[match.component].value,
      },
    ];
    return {
      relationId: stableId('temporal_cross_relation', { kind: match.kind, participants }),
      kind: match.kind,
      participants,
      sourceIds: [...match.sourceIds],
      semantics: {
        exactStructuralMatch: true as const,
        transformationEstablished: false as const,
        functionStateOverrideAuthorized: false as const,
        fortunePolarityAssigned: false as const,
      },
    };
  });
  const sourceScopedBreaks = deriveGeneralNatalSourceScopedBranchBreakCandidates({
    year: { branch: { value: left.pillar.branch.value } },
    month: { branch: { value: right.pillar.branch.value } },
  });
  for (const candidate of sourceScopedBreaks) {
    const participants = [
      {
        layer: left.layer,
        layerId: left.layerId,
        slot: 'year' as const,
        component: 'branch' as const,
        value: left.pillar.branch.value,
      },
      {
        layer: right.layer,
        layerId: right.layerId,
        slot: 'month' as const,
        component: 'branch' as const,
        value: right.pillar.branch.value,
      },
    ];
    pair.push({
      relationId: stableId('temporal_cross_relation', { kind: 'branch_break', participants }),
      kind: 'branch_break',
      participants,
      sourceIds: [...candidate.sourceIds],
      semantics: {
        exactStructuralMatch: true,
        transformationEstablished: false,
        functionStateOverrideAuthorized: false,
        fortunePolarityAssigned: false,
      },
    });
  }
  const combined: ExpertTemporalStructuralObservationV1[] = [];
  for (const slot of SLOTS) {
    const natal = pillars[slot];
    if (natal === undefined) continue;
    const candidates = deriveStructuralRelationCandidates({
      year: left.pillar,
      month: right.pillar,
      day: natal,
    }).filter((candidate) => candidate.kind === 'branch_three_combination');
    for (const candidate of candidates) {
      const participants = [
        {
          layer: left.layer,
          layerId: left.layerId,
          slot: 'year' as const,
          component: 'branch' as const,
          value: left.pillar.branch.value,
        },
        {
          layer: right.layer,
          layerId: right.layerId,
          slot: 'month' as const,
          component: 'branch' as const,
          value: right.pillar.branch.value,
        },
        {
          layer: 'natal' as const,
          slot,
          component: 'branch' as const,
          value: natal.branch.value,
        },
      ];
      combined.push({
        relationId: stableId('temporal_cross_relation', { kind: candidate.kind, participants }),
        kind: candidate.kind,
        participants,
        sourceIds: [...candidate.sourceIds],
        semantics: {
          exactStructuralMatch: true,
          transformationEstablished: false,
          functionStateOverrideAuthorized: false,
          fortunePolarityAssigned: false,
        },
      });
    }
  }
  return {
    pair: [...new Map(pair.map((item) => [item.relationId, item])).values()]
      .sort((a, b) => a.relationId.localeCompare(b.relationId)),
    combined: [...new Map(combined.map((item) => [item.relationId, item])).values()]
      .sort((a, b) => a.relationId.localeCompare(b.relationId)),
  };
}

function crossLayerInteraction(
  snapshot: CanonicalSajuSnapshot,
  targetYear: number,
  left: ExpertTemporalPillarLayerV1,
  right: ExpertTemporalPillarLayerV1,
  scenario: Scenario,
  seasonalLayer?: ExpertTemporalPillarLayerV1,
): ExpertTemporalCrossLayerInteractionV1 {
  const relations = crossLayerStructuralRelations(left, right, natalPillars(scenario));
  const stemSettlementEffects = stemSettlementEffectsForSources(snapshot, targetYear, [
    {
      layer: left.layer,
      periodKey: left.periodKey,
      stem: left.pillar.stem.value,
      element: left.pillar.stem.element,
    },
    {
      layer: right.layer,
      periodKey: right.periodKey,
      stem: right.pillar.stem.value,
      element: right.pillar.stem.element,
    },
  ]);
  const branchQualifiers = branchQualifiersForSources(scenario, [
    {
      layer: left.layer,
      periodKey: left.periodKey,
      branch: left.pillar.branch.value,
    },
    {
      layer: right.layer,
      periodKey: right.periodKey,
      branch: right.pillar.branch.value,
    },
  ]);
  const activeInterval = intersectTemporalLayers([left, right]);
  const actualEffects = activeInterval.status === 'overlap'
    ? assessTemporalActualEffects(scenario, [left, right], stemSettlementEffects) : null;
  const patternEffects = actualEffects === null ? null : assessTemporalPatternEffects(scenario, [left, right], actualEffects);
  const fuyiEffects = actualEffects === null ? null : assessTemporalFuyiEffects(scenario, [left, right], actualEffects);
  const tiaohouEffects = actualEffects === null ? null : assessTemporalTiaohouEffects(scenario, [left, right], actualEffects, seasonalLayer);
  const bingyakEffects = actualEffects === null ? null : assessTemporalBingyakEffects(scenario, [left, right], actualEffects);
  const tongguanEffects = actualEffects === null ? null : assessTemporalTongguanEffects(scenario, [left, right], actualEffects, stemSettlementEffects, {pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects});
  return {
    interactionId: stableId('temporal_cross_layer', {
      leftLayerId: left.layerId,
      rightLayerId: right.layerId,
      relations: relations.pair,
      combined: relations.combined,
      branchQualifiers: branchQualifiers.relationIds,
    }),
    leftLayerId: left.layerId,
    rightLayerId: right.layerId,
    leftLayer: left.layer,
    rightLayer: right.layer,
    activeInterval,
    actualEffects,
    patternEffects,
    fuyiEffects,
    tiaohouEffects,
    bingyakEffects,
    tongguanEffects,
    finalIntegration: assessFinalTemporalIntegration(scenario,[left,right],{actual:actualEffects,pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects,tongguan:tongguanEffects,settlement:stemSettlementEffects}),
    stemElementRelation: elementRelation(left.pillar.stem.element, right.pillar.stem.element),
    stemSettlementEffects,
    branchQualifiers,
    structuralRelations: relations.pair,
    combinedNatalThreeCombinations: relations.combined,
    semantics: {
      layersRemainIndependent: true,
      transformationEstablished: false,
      precedenceInferred: false,
      fortunePolarityAssigned: false,
    },
  };
}

function requestFor(
  scope: 'annual' | 'monthly',
  targetYear: number,
  targetMonth: number,
  referenceDateTime: string,
): ReadingRequest {
  return {
    requestId: 'expert-temporal-v1-' + scope + '-' + targetYear + '-' + targetMonth,
    intent: { domain: 'general', temporalScope: scope },
    targetPeriod: scope === 'annual'
      ? {
          scope: 'annual',
          year: targetYear,
          timeZone: 'Asia/Seoul',
          referenceDateTime,
          resolution: 'relative_current',
        }
      : {
          scope: 'monthly',
          year: targetYear,
          month: targetMonth,
          timeZone: 'Asia/Seoul',
          referenceDateTime,
          resolution: 'relative_current',
        },
  };
}

function dayunLayer(
  snapshot: CanonicalSajuSnapshot,
  segment: DayunTemporalSegment,
): ExpertTemporalPillarLayerV1 {
  if (snapshot.derivedFacts.dayMaster.status !== 'resolved') {
    throw new RangeError('Temporal integrated analysis requires a resolved natal day master.');
  }
  return {
    layerId: stableId('dayun_layer', {
      snapshotId: snapshot.snapshotId,
      segmentIndex: segment.index,
      pillar: segment.pillar,
      start: segment.startLocalDateTime,
    }),
    layer: 'dayun',
    periodKey: 'dayun:' + segment.index + ':' + segment.startLocalDateTime,
    startLocalDateTime: segment.startLocalDateTime,
    endExclusiveLocalDateTime: segment.endExclusiveLocalDateTime,
    ageMarker: segment.ageMarker,
    pillar: segment.pillar,
    tenGod: deriveAnnualStemTenGod(snapshot.derivedFacts.dayMaster.value, segment.pillar.stem.value),
    hiddenStems: getHiddenStemMembership(segment.pillar.branch.value),
    temporalStemRootedInOwnBranch: getHiddenStemMembership(segment.pillar.branch.value)
      .includes(segment.pillar.stem.value),
    sourceFactRefs: ['luckCycle', 'normalized.solarDate', 'normalized.clockTime'],
  };
}

function annualLayer(
  snapshot: CanonicalSajuSnapshot,
  facts: ReturnType<typeof buildAnnualInterpretationFacts>,
  effective?: {start:string;endExclusive:string},
): ExpertTemporalPillarLayerV1 {
  const pillar = pillarFact(facts.annualPillar.stem, facts.annualPillar.branch);
  return {
    layerId: stableId('annual_layer', { snapshotId: snapshot.snapshotId, year: facts.targetYear, pillar, ...(effective===undefined?{}:{effective}) }),
    layer: 'annual',
    periodKey: 'annual:' + facts.targetYear,
    startLocalDateTime: effective?.start??String(facts.targetYear).padStart(4, '0') + '-01-01T00:00',
    endExclusiveLocalDateTime: effective?.endExclusive??String(facts.targetYear + 1).padStart(4, '0') + '-01-01T00:00',
    pillar,
    tenGod: facts.annualStemTenGod,
    hiddenStems: getHiddenStemMembership(pillar.branch.value),
    temporalStemRootedInOwnBranch: getHiddenStemMembership(pillar.branch.value).includes(pillar.stem.value),
    sourceFactRefs: ['annualFacts.annualPillar', 'annualFacts.annualStemTenGod', 'annualFacts.annualBranchRelations', ...(effective===undefined?[]:['temporalFacts.solarYearWindow'])],
  };
}

function monthlyLayer(
  snapshot: CanonicalSajuSnapshot,
  facts: MonthlyInterpretationFacts,
  segment: MonthlyPillarSegment,
  referenceDateTime: string,
): ExpertTemporalPillarLayerV1 {
  const pillar = pillarFact(segment.monthlyPillar.stem, segment.monthlyPillar.branch);
  const reference = Date.parse(referenceDateTime);
  const startsAt = Date.parse(segment.startsAt);
  const endsAt = Date.parse(segment.endsAt);
  return {
    layerId: stableId('monthly_layer', {
      snapshotId: snapshot.snapshotId,
      targetYear: facts.targetYear,
      targetMonth: facts.targetMonth,
      segmentId: segment.segmentId,
      pillar,
    }),
    layer: 'monthly',
    periodKey: 'monthly:' + facts.targetYear + '-' + String(facts.targetMonth).padStart(2, '0') + ':' + segment.segmentId,
    startLocalDateTime: segment.startsAt,
    endExclusiveLocalDateTime: segment.endsAt,
    activeAtReference: Number.isFinite(reference) && reference >= startsAt && reference < endsAt,
    pillar,
    tenGod: segment.monthlyStemTenGod,
    hiddenStems: getHiddenStemMembership(pillar.branch.value),
    temporalStemRootedInOwnBranch: getHiddenStemMembership(pillar.branch.value).includes(pillar.stem.value),
    sourceFactRefs: [
      'monthlyFacts.segments.' + segment.segmentId + '.monthlyPillar',
      'monthlyFacts.segments.' + segment.segmentId + '.monthlyStemTenGod',
      'monthlyFacts.segments.' + segment.segmentId + '.monthlyBranchRelations',
    ],
  };
}

function validateInput(input: {
  snapshot: CanonicalSajuSnapshot;
  assessment: ExpertNatalResearchAssessment;
  targetYear: number;
  targetMonth: number;
  referenceDateTime: string;
}): void {
  if (input.assessment.snapshotId !== input.snapshot.snapshotId ||
      input.assessment.calculationHash !== input.snapshot.calculationHash) {
    throw new TypeError('Natal assessment must belong to the exact canonical snapshot.');
  }
  if (!Number.isInteger(input.targetYear) || input.targetYear < 1800 || input.targetYear > 2300) {
    throw new RangeError('targetYear must be an integer from 1800 through 2300.');
  }
  if (!Number.isInteger(input.targetMonth) || input.targetMonth < 1 || input.targetMonth > 12) {
    throw new RangeError('targetMonth must be an integer from 1 through 12.');
  }
  if (!Number.isFinite(Date.parse(input.referenceDateTime))) {
    throw new RangeError('referenceDateTime must be a valid ISO 8601 timestamp.');
  }
  if (input.snapshot.derivedFacts.dayMaster.status !== 'resolved') {
    throw new RangeError('Temporal integrated analysis requires a resolved natal day master.');
  }
  if (input.assessment.scenarios.length === 0) {
    throw new RangeError('Natal assessment must contain at least one scenario.');
  }
  for (const scenario of input.assessment.scenarios) {
    if (scenario.integratedYongshin.methods.length !== METHODS.length ||
        METHODS.some((method, index) => scenario.integratedYongshin.methods[index]?.method !== method)) {
      throw new TypeError('Natal baseline must preserve all six methods in canonical order.');
    }
  }
}

export interface ExpertTemporalIntegratedInput {
  snapshot: CanonicalSajuSnapshot;
  assessment: ExpertNatalResearchAssessment;
  targetYear: number;
  targetMonth: number;
  referenceDateTime: string;
}
/** The original calendar-year contract is preserved. The chronology adapter
 * opts into the same engines with an exact, existing solar-term year interval. */
export function buildExpertTemporalIntegratedYongshin(input:ExpertTemporalIntegratedInput):ExpertTemporalIntegratedYongshinV1 {
  return buildTemporalIntegrationForAnnualWindow(input);
}
export function buildExpertTemporalSolarYearIntegration(input:ExpertTemporalIntegratedInput,effectiveAnnualYear:number):ExpertTemporalIntegratedYongshinV1 {
  validateInput(input);
  if(effectiveAnnualYear!==input.targetYear&&effectiveAnnualYear!==input.targetYear-1)throw new RangeError('Solar year must be the current or previous civil year.');
  if(effectiveAnnualYear<1800||effectiveAnnualYear>=2300)throw new RangeError('Both Ipchun boundaries must be within existing calculation coverage.');
  const ipchun=(year:number)=>{
    const context=buildTemporalReadingContext(requestFor('monthly',year,2,input.referenceDateTime));
    if(context===undefined||context.scope!=='monthly')throw new Error('February context unavailable.');
    const boundary=buildMonthlyInterpretationFacts(input.snapshot,context).jeolBoundary;
    if(boundary.index!==2)throw new Error('Expected existing Ipchun boundary.');
    return boundary;
  };
  const startBoundary=ipchun(effectiveAnnualYear),endBoundary=ipchun(effectiveAnnualYear+1);
  return buildTemporalIntegrationForAnnualWindow(input,{year:effectiveAnnualYear,start:startBoundary.at,endExclusive:endBoundary.at,startBoundary,endBoundary});
}
function buildTemporalIntegrationForAnnualWindow(input:ExpertTemporalIntegratedInput,effective?:NonNullable<ExpertTemporalIntegratedYongshinV1['temporalFacts']['solarYearWindow']>):ExpertTemporalIntegratedYongshinV1 {
  validateInput(input);
  const evaluationYear=effective?.year??input.targetYear;
  const annualRequest = requestFor('annual', evaluationYear, input.targetMonth, input.referenceDateTime);
  const monthlyRequest = requestFor('monthly', input.targetYear, input.targetMonth, input.referenceDateTime);
  const annualContext = buildTemporalReadingContext(annualRequest);
  if (annualContext === undefined || annualContext.scope !== 'annual') {
    throw new Error('Existing annual temporal context could not be resolved.');
  }
  const annualFacts = buildAnnualInterpretationFacts(input.snapshot, annualContext);
  const monthlyContext = buildTemporalReadingContext(monthlyRequest);
  if (monthlyContext === undefined || monthlyContext.scope !== 'monthly') {
    throw new Error('Existing monthly temporal context could not be resolved.');
  }
  const monthlyFacts = buildMonthlyInterpretationFacts(input.snapshot, monthlyContext);
  const dayunContext = resolveDayunTemporalContext(input.snapshot, input.targetYear);
  const annualPillar = annualLayer(input.snapshot, annualFacts,effective);
  const dayunLayers = dayunContext.status === 'resolved'
    ? dayunContext.segments.map((segment) => dayunLayer(input.snapshot, segment))
    : [];
  const monthlyLayers = monthlyFacts.segments.map((segment) =>
    monthlyLayer(input.snapshot, monthlyFacts, segment, input.referenceDateTime),
  );
  const scenarios: ExpertTemporalIntegratedYongshinScenarioV1[] = input.assessment.scenarios.map((scenario) => {
    const dayunAnalyses = dayunLayers.map((layer) =>
      analyzeLayer(input.snapshot, evaluationYear, layer, scenario),
    );
    const annualAnalysis = analyzeLayer(input.snapshot, evaluationYear, annualPillar, scenario);
    const monthlyAnalyses = monthlyLayers.map((layer) =>
      analyzeLayer(input.snapshot, evaluationYear, layer, scenario, layer),
    );
    const dayunAnnualInteractions = dayunAnalyses.map((analysis) =>
      crossLayerInteraction(input.snapshot, evaluationYear, analysis.layer, annualPillar, scenario),
    );
    const annualMonthlyInteractions = monthlyAnalyses.map((analysis) =>
      crossLayerInteraction(input.snapshot, evaluationYear, annualPillar, analysis.layer, scenario, analysis.layer),
    );
    const claims = methodClaims(scenario);
    const timepoints: ExpertTemporalTimepointSynthesisV1[] = [];
    const dayunCombinations = dayunAnalyses.length > 0 ? dayunAnalyses : [undefined];
    for (const dayunAnalysis of dayunCombinations) {
      for (const monthlyAnalysis of monthlyAnalyses) {
        const crossLayerInteractionIds = [
          ...(dayunAnalysis === undefined ? [] : dayunAnnualInteractions
            .filter((item) => item.leftLayerId === dayunAnalysis.layer.layerId)
            .map((item) => item.interactionId)),
          ...annualMonthlyInteractions
            .filter((item) => item.rightLayerId === monthlyAnalysis.layer.layerId)
            .map((item) => item.interactionId),
        ];
        const activeLayers = [...(dayunAnalysis === undefined ? [] : [dayunAnalysis.layer]), annualPillar, monthlyAnalysis.layer];
        const activeInterval = intersectTemporalLayers(activeLayers);
        const jointSettlement = stemSettlementEffectsForSources(input.snapshot, evaluationYear, activeLayers.map(layer => ({
          layer: layer.layer, periodKey: layer.periodKey, stem: layer.pillar.stem.value, element: layer.pillar.stem.element,
        })));
        const actualEffects = activeInterval.status === 'overlap'
          ? assessTemporalActualEffects(scenario, activeLayers, jointSettlement) : null;
        const patternEffects = actualEffects === null ? null : assessTemporalPatternEffects(scenario, activeLayers, actualEffects);
        const fuyiEffects = actualEffects === null ? null : assessTemporalFuyiEffects(scenario, activeLayers, actualEffects);
        const tiaohouEffects = actualEffects === null ? null : assessTemporalTiaohouEffects(scenario, activeLayers, actualEffects, monthlyAnalysis.layer);
        const bingyakEffects = actualEffects === null ? null : assessTemporalBingyakEffects(scenario, activeLayers, actualEffects);
        const tongguanEffects = actualEffects === null ? null : assessTemporalTongguanEffects(scenario, activeLayers, actualEffects, jointSettlement, {pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects});
        timepoints.push({
          activeInterval,
          actualEffects,
          patternEffects,
          fuyiEffects,
          tiaohouEffects,
          bingyakEffects,
          tongguanEffects,
          finalIntegration: assessFinalTemporalIntegration(scenario,activeLayers,{actual:actualEffects,pattern:patternEffects,fuyi:fuyiEffects,tiaohou:tiaohouEffects,bingyak:bingyakEffects,tongguan:tongguanEffects,settlement:jointSettlement}),
          timepointId: stableId('temporal_timepoint', {
            snapshotId: input.snapshot.snapshotId,
            scenarioRef: scenario.scenarioRef,
            dayunLayerId: dayunAnalysis?.layer.layerId,
            annualLayerId: annualPillar.layerId,
            monthlyLayerId: monthlyAnalysis.layer.layerId,
          }),
          ...(dayunAnalysis === undefined ? {} : { dayunLayerId: dayunAnalysis.layer.layerId }),
          annualLayerId: annualPillar.layerId,
          monthlyLayerId: monthlyAnalysis.layer.layerId,
          crossLayerInteractionIds,
          baselineNatalClaimIds: claims.map((item) => item.claimId),
          status: dayunAnalysis === undefined ? 'partial' : 'contextualized',
          netFortunePolarity: 'not_assigned',
          natalYongshinReselected: false,
          natalStructurePermanentlyChanged: false,
        });
      }
    }
    const finalIntegrations=[...dayunAnalyses,annualAnalysis,...monthlyAnalyses,...dayunAnnualInteractions,...annualMonthlyInteractions,...timepoints].map(item=>item.finalIntegration);
    const finalPublications=finalIntegrations.flatMap(item=>[...item.methodPublications,{claim:item.claim,index:item.index}]);
    const separatedRelations=compareSeparatedFinalScopes(timepoints.map(item=>item.finalIntegration));
    return {
      ...(scenario.scenarioRef === undefined ? {} : { scenarioRef: scenario.scenarioRef }),
      status: dayunContext.status === 'resolved' ? 'resolved' : 'partial',
      natalBaseline: scenario.integratedYongshin,
      natalStructure: {
        strengthJudgment: scenario.strengthJudgment,
        patternJudgment: scenario.patternJudgment,
        specialPattern: scenario.specialPattern,
        jonggyeokUse: scenario.jonggyeokUse,
        rootRelation: scenario.rootRelation,
        clashRootEffects: scenario.clashRootEffects,
        branchBreaks: scenario.branchBreaks,
      },
      natalClaims: claims,
      natalEvidence: methodEvidence(scenario),
      temporalClaims: [...new Map([
        ...finalPublications,
        ...dayunAnalyses.map((item) => item.bingyakEffects),
        ...dayunAnalyses.map((item) => item.tongguanEffects),
        annualAnalysis.bingyakEffects,
        annualAnalysis.tongguanEffects,
        ...monthlyAnalyses.map((item) => item.bingyakEffects),
        ...monthlyAnalyses.map((item) => item.tongguanEffects),
        ...dayunAnnualInteractions.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...dayunAnnualInteractions.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
        ...annualMonthlyInteractions.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...annualMonthlyInteractions.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
        ...timepoints.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...timepoints.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
      ].map((item) => [item.claim.claimId, item.claim])).values()],
      temporalEvidence: [...new Map([
        ...finalPublications,
        ...dayunAnalyses.map((item) => item.bingyakEffects),
        ...dayunAnalyses.map((item) => item.tongguanEffects),
        annualAnalysis.bingyakEffects,
        annualAnalysis.tongguanEffects,
        ...monthlyAnalyses.map((item) => item.bingyakEffects),
        ...monthlyAnalyses.map((item) => item.tongguanEffects),
        ...dayunAnnualInteractions.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...dayunAnnualInteractions.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
        ...annualMonthlyInteractions.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...annualMonthlyInteractions.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
        ...timepoints.flatMap((item) => item.bingyakEffects === null ? [] : [item.bingyakEffects]),
        ...timepoints.flatMap((item) => item.tongguanEffects === null ? [] : [item.tongguanEffects]),
      ].map((item) => [item.index.claimId, item.index])).values()],
      dayun: {
        status: dayunContext.status,
        ...(dayunContext.status === 'resolved'
          ? { contextId: dayunContext.contextId }
          : { reasonCode: dayunContext.reasonCode }),
        layers: dayunAnalyses,
      },
      annual: annualAnalysis,
      monthly: monthlyAnalyses,
      dayunAnnualInteractions,
      annualMonthlyInteractions,
      timepoints,
      separatedRelations,
      finalJudgment: {
        status: 'research_observation_only',
        netFortunePolarity: 'not_assigned',
        globalYongshinAssignmentAuthorized: false,
        permanentNatalMutationAuthorized: false,
        deterministicEventAuthorized: false,
        numericLuckScoreAuthorized: false,
      },
    };
  });
  const allEvidence = scenarios.flatMap((scenario) => scenario.natalEvidence);
  const sourceRefs = [...new Set([
    ...allEvidence.flatMap((item) => item.sourceRefs),
    ...scenarios.flatMap((scenario) => [
      ...scenario.annual.patternEffects.sourceRefs,
      ...scenario.annual.fuyiEffects.sourceRefs,
      ...scenario.annual.tiaohouEffects.sourceRefs,
      ...scenario.annual.bingyakEffects.sourceRefs,
      ...scenario.annual.tongguanEffects.sourceRefs,
      ...scenario.monthly.flatMap((layer) => layer.patternEffects.sourceRefs),
      ...scenario.monthly.flatMap((layer) => layer.fuyiEffects.sourceRefs),
      ...scenario.monthly.flatMap((layer) => layer.tiaohouEffects.sourceRefs),
      ...scenario.monthly.flatMap((layer) => layer.bingyakEffects.sourceRefs),
      ...scenario.monthly.flatMap((layer) => layer.tongguanEffects.sourceRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.patternEffects.sourceRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.fuyiEffects.sourceRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.tiaohouEffects.sourceRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.bingyakEffects.sourceRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.tongguanEffects.sourceRefs),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.patternEffects?.sourceRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.fuyiEffects?.sourceRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.tiaohouEffects?.sourceRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.bingyakEffects?.sourceRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.tongguanEffects?.sourceRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.patternEffects?.sourceRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.fuyiEffects?.sourceRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.tiaohouEffects?.sourceRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.bingyakEffects?.sourceRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.tongguanEffects?.sourceRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.patternEffects?.sourceRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.fuyiEffects?.sourceRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.tiaohouEffects?.sourceRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.bingyakEffects?.sourceRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.tongguanEffects?.sourceRefs ?? []),
      ...scenario.annual.natalStructuralRelations.flatMap((item) => item.sourceIds),
      ...scenario.monthly.flatMap((layer) => layer.natalStructuralRelations.flatMap((item) => item.sourceIds)),
      ...scenario.dayun.layers.flatMap((layer) => layer.natalStructuralRelations.flatMap((item) => item.sourceIds)),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => [
        ...interaction.structuralRelations.flatMap((item) => item.sourceIds),
        ...interaction.combinedNatalThreeCombinations.flatMap((item) => item.sourceIds),
      ]),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => [
        ...interaction.structuralRelations.flatMap((item) => item.sourceIds),
        ...interaction.combinedNatalThreeCombinations.flatMap((item) => item.sourceIds),
      ]),
    ]),
  ])].sort();
  const factRefs = [...new Set([
    'luckCycle',
    'normalized.solarDate',
    'normalized.clockTime',
    'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
    'derivedFacts.hiddenStems',
    'derivedFacts.structuralRelations',
    'derivedFacts.stemInteractionSettlements',
    'annualFacts.annualPillar',
    'annualFacts.annualBranchRelations',
    'monthlyFacts.segments.before_jeol',
    'monthlyFacts.segments.after_jeol',
    ...allEvidence.flatMap((item) => item.factRefs),
    ...scenarios.flatMap((scenario) => [
      ...scenario.annual.patternEffects.factRefs,
      ...scenario.annual.fuyiEffects.factRefs,
      ...scenario.annual.tiaohouEffects.factRefs,
      ...scenario.annual.bingyakEffects.factRefs,
      ...scenario.annual.tongguanEffects.factRefs,
      ...scenario.monthly.flatMap((layer) => layer.patternEffects.factRefs),
      ...scenario.monthly.flatMap((layer) => layer.fuyiEffects.factRefs),
      ...scenario.monthly.flatMap((layer) => layer.tiaohouEffects.factRefs),
      ...scenario.monthly.flatMap((layer) => layer.bingyakEffects.factRefs),
      ...scenario.monthly.flatMap((layer) => layer.tongguanEffects.factRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.patternEffects.factRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.fuyiEffects.factRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.tiaohouEffects.factRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.bingyakEffects.factRefs),
      ...scenario.dayun.layers.flatMap((layer) => layer.tongguanEffects.factRefs),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.patternEffects?.factRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.fuyiEffects?.factRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.tiaohouEffects?.factRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.bingyakEffects?.factRefs ?? []),
      ...scenario.timepoints.flatMap((timepoint) => timepoint.tongguanEffects?.factRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.fuyiEffects?.factRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.tiaohouEffects?.factRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.bingyakEffects?.factRefs ?? []),
      ...scenario.dayunAnnualInteractions.flatMap((interaction) => interaction.tongguanEffects?.factRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.fuyiEffects?.factRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.tiaohouEffects?.factRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.bingyakEffects?.factRefs ?? []),
      ...scenario.annualMonthlyInteractions.flatMap((interaction) => interaction.tongguanEffects?.factRefs ?? []),
    ]),
  ])].sort();
  return {
    schemaVersion: 'myeongha-expert-temporal-integrated-yongshin-v1',
    policy: EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_POLICY,
    snapshotId: input.snapshot.snapshotId,
    calculationHash: input.snapshot.calculationHash,
    targetYear: input.targetYear,
    targetMonth: input.targetMonth,
    timeZone: 'Asia/Seoul',
    referenceDateTime: input.referenceDateTime,
    status: scenarios.every((scenario) => scenario.status === 'resolved') ? 'resolved' : 'partial',
    relationCoverage: {
      observed: [
        'stem_five_combination',
        'branch_six_combination',
        'branch_clash',
        'branch_three_combination',
        'source_scoped_branch_break',
        'isolated_branch_punishment_qualifiers',
      ],
      withheld: [
        'non_isolated_branch_punishment',
        'branch_harm',
        'general_branch_break',
        'stem_transformation',
        'root_strength_or_damage_settlement',
        'pattern_transition_settlement',
      ],
    },
    temporalFacts: {
      dayun: dayunContext,
      annual: annualFacts,
      monthly: monthlyFacts,
      ...(effective===undefined?{}:{solarYearWindow:effective}),
    },
    scenarios,
    evidence: {
      sourceRefs,
      factRefs,
      temporalClaimIds: scenarios.flatMap((scenario) => scenario.temporalClaims.map((claim) => claim.claimId)),
      ruleRef: EXPERT_TEMPORAL_INTEGRATED_YONGSHIN_V1_REF,
    },
  };
}
