import { getHeavenlyStemElement } from 'manseryeok';
import type { FiveElement, PillarSlot } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import {
  deriveExpertNatalBingyakMedicineCandidates,
  type BingyakDisease,
  type BingyakMedicineRoute,
  type BingyakPath,
} from '../interpretation/expert-natal-bingyak-use.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { deterministicContentHash } from '../interpretation/rule-registry.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';
import type { ExpertTemporalPillarLayerV1 } from './expert-temporal-integrated-yongshin.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type NatalRoot = TemporalActualEffects['roots'][number];
type PathState = 'maintained' | 'strengthened' | 'partially_strengthened' | 'weakened' | 'limited' | 'damaged' | 'lost' | 'rescued' | 'opposed' | 'withheld';
type DiseaseChangeState = 'maintained' | 'strengthened' | 'weakened' | 'limited' | 'removed_candidate' | 'mixed' | 'withheld';
type DiseaseTrend = 'none' | 'reintensification_candidate' | 'temporary_relief_candidate' | 'mixed_temporal_candidates' | 'withheld';
type MedicineChangeState = 'maintained' | 'strengthened' | 'weakened' | 'limited' | 'damaged' | 'lost' | 'new_route_candidate' | 'overcorrection_candidate' | 'withheld';
type RescueChangeState = 'maintained' | 'strengthened' | 'limited' | 'damaged' | 'formed_candidate' | 'extinguished_candidate' | 'withheld';
type TemporalPathState = 'rooted_season_supported' | 'rooted_unconfirmed' | 'unrooted' | 'hidden_only';
type ElementInfluence =
  | 'source_supported'
  | 'source_drained'
  | 'source_controlled'
  | 'target_supported'
  | 'target_drained'
  | 'target_controlled';

const METHOD = { id: 'M-BINGYAK-TEMPORAL-STRUCTURAL', version: '1.0.0-research' } as const;
const VERSION = '1.0.0-research';
const SOURCES = [
  INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
  'SRC-METHOD-DITIANSUI-CHANWEI-MODERN-READING',
] as const;
const FACT_REFS = [
  'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
  'derivedFacts.hiddenStems', 'derivedFacts.structuralRelations',
  'derivedFacts.stemInteractionSettlements', 'luckCycle',
];
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};

export interface TemporalBingyakPathV1 {
  id: string;
  layerId: string;
  layer: ExpertTemporalPillarLayerV1['layer'];
  periodKey: string;
  channel: 'visible_stem' | 'hidden_stem';
  stem: string;
  element: FiveElement;
  state: TemporalPathState;
  seasonalPhase: ReturnType<typeof seasonalElementPhase> | null;
  relationIds: readonly string[];
  sourceRefs: readonly string[];
  evidence: readonly string[];
}

export interface TemporalBingyakNatalPathEffectV1 {
  pathId: string;
  slot: PillarSlot;
  channel: BingyakPath['channel'];
  stem: string;
  element: FiveElement;
  baselineState: BingyakPath['state'];
  state: PathState;
  rootIds: readonly string[];
  supportingLayerIds: readonly string[];
  relationIds: readonly string[];
  sourceRefs: readonly string[];
  evidence: readonly string[];
}

export interface TemporalBingyakDiseaseEffectV1 {
  diseaseId: string;
  kind: BingyakDisease['kind'];
  priority: BingyakDisease['priority'];
  baselineState: BingyakDisease['state'];
  sourceElement: FiveElement;
  targetElement: FiveElement;
  sourcePathEffects: readonly TemporalBingyakNatalPathEffectV1[];
  targetPathEffects: readonly TemporalBingyakNatalPathEffectV1[];
  blockerPathEffects: readonly TemporalBingyakNatalPathEffectV1[];
  temporalInfluences: readonly {
    pathId: string;
    layerId: string;
    element: FiveElement;
    influences: readonly ElementInfluence[];
    direction: 'strengthening_candidate' | 'weakening_candidate' | 'mixed_candidate';
    certainty: 'conditional';
    evidence: readonly string[];
  }[];
  state: DiseaseChangeState;
  trend: DiseaseTrend;
  removalCandidate: boolean;
  evidence: readonly string[];
  holds: readonly string[];
}

export interface TemporalBingyakMedicineEffectV1 {
  medicineId: string;
  action: BingyakMedicineRoute['action'];
  element: FiveElement;
  baselineState: BingyakMedicineRoute['state'];
  diseaseIds: readonly string[];
  pathEffects: readonly TemporalBingyakNatalPathEffectV1[];
  temporalSupportPathIds: readonly string[];
  temporalConstraintPathIds: readonly string[];
  temporalRouteState: 'none' | 'support_candidate' | 'constraint_candidate' | 'mixed_candidate' | 'withheld';
  state: MedicineChangeState;
  overcorrectionCandidate: boolean;
  sideEffectDiseaseIds: readonly string[];
  evidence: readonly string[];
  holds: readonly string[];
}

export interface TemporalBingyakRescueEffectV1 {
  diseaseId: string;
  baselineMedicineIds: readonly string[];
  state: RescueChangeState;
  supportingMedicineIds: readonly string[];
  newRouteCandidateIds: readonly string[];
  sideEffectDiseaseIds: readonly string[];
  evidence: readonly string[];
}

export interface TemporalBingyakNewDiseaseCandidateV1 {
  id: string;
  sourceLayerId: string;
  sourcePathId: string;
  sourceElement: FiveElement;
  targetPathId: string;
  targetSlot: PillarSlot;
  targetElement: FiveElement;
  kind: 'control_pressure';
  certainty: 'conditional';
  medicineCandidates: readonly {
    action: string;
    element: FiveElement;
    temporalPathIds: readonly string[];
    state: 'formed_candidate' | 'conditional_candidate';
  }[];
  evidence: readonly string[];
}

export interface TemporalBingyakNewMedicineCandidateV1 {
  id: string;
  diseaseIds: readonly string[];
  action: string;
  element: FiveElement;
  temporalPathIds: readonly string[];
  connectedNatalSlots: readonly PillarSlot[];
  state: 'formed_candidate' | 'conditional_candidate';
  evidence: readonly string[];
}

export interface TemporalBingyakMethodRelationshipV1 {
  otherMethod: 'geju' | 'fuyi' | 'tiaohou' | 'tongguan' | 'jonggyeok';
  baselineRelation: string;
  temporalRelation:
    | 'actual_opposition'
    | 'common_direction'
    | 'complementary_observation'
    | 'conditional_coexistence'
    | 'no_direct_temporal_relation'
    | 'withheld';
  matchedPathKeys: readonly string[];
  evidence: readonly string[];
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function pathRoots(path: BingyakPath, actual: TemporalActualEffects): NatalRoot[] {
  if (path.channel === 'visible_stem') {
    return actual.roots.filter((root) => root.stem === path.stem && root.exposedSlots.includes(path.slot));
  }
  return actual.roots.filter((root) => root.slot === path.slot && root.stem === path.stem);
}

function summarizePathStates(states: readonly NatalRoot['state'][]): PathState {
  if (!states.length || states.includes('withheld')) return 'withheld';
  const positive = states.some((state) =>
    state === 'strengthened' || state === 'partially_strengthened' || state === 'rescued');
  const negative = states.some((state) =>
    state === 'weakened' || state === 'limited');
  if (positive && negative) return 'opposed';
  if (states.includes('limited')) return 'limited';
  if (states.includes('weakened')) return 'weakened';
  if (states.includes('rescued')) return 'rescued';
  if (states.includes('strengthened')) return 'strengthened';
  if (states.includes('partially_strengthened')) return 'partially_strengthened';
  if (states.includes('maintained')) return 'maintained';
  return 'withheld';
}

function buildNatalPathEffects(
  scenario: Scenario,
  actual: TemporalActualEffects,
): TemporalBingyakNatalPathEffectV1[] {
  return scenario.bingyakUse.paths.map((path) => {
    const roots = pathRoots(path, actual);
    const state = roots.length > 0 ? summarizePathStates(roots.map((root) => root.state)) : path.state === 'damaged' ? 'damaged' : 'withheld';
    const relationIds = unique([
      ...path.relationIds,
      ...roots.flatMap((root) => root.relationIds),
    ]);
    const sourceRefs = unique(roots.flatMap((root) => root.sourceRefs));
    const supportingLayerIds = unique(roots.flatMap((root) => root.supportLayerIds));
    return {
      pathId: path.id,
      slot: path.slot,
      channel: path.channel,
      stem: path.stem,
      element: path.element,
      baselineState: path.state,
      state,
      rootIds: roots.map((root) => root.id),
      supportingLayerIds,
      relationIds,
      sourceRefs,
      evidence: unique([
        path.slot + ' ' + path.stem + ' 원국 경로 상태: ' + path.state,
        ...roots.map((root) => root.reason),
        ...relationIds,
      ]),
    };
  });
}

function buildTemporalPaths(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  actual: TemporalActualEffects,
): TemporalBingyakPathV1[] {
  const monthCommand = scenario.pillars.month?.branch.element;
  return layers.flatMap((layer) => {
    const contacts = actual.contacts.filter((contact) => contact.nodes.includes(layer.layerId));
    const route = actual.newRootRoutes.find((item) =>
      item.layerId === layer.layerId && item.stem === layer.pillar.stem.value);
    const seasonalPhase = monthCommand === undefined ? null : seasonalElementPhase(monthCommand, layer.pillar.stem.element);
    const visibleState: TemporalPathState = route !== undefined
      ? 'rooted_season_supported'
      : layer.temporalStemRootedInOwnBranch ? 'rooted_unconfirmed' : 'unrooted';
    const visible: TemporalBingyakPathV1 = {
      id: layer.layerId + ':visible_stem:' + layer.pillar.stem.value,
      layerId: layer.layerId,
      layer: layer.layer,
      periodKey: layer.periodKey,
      channel: 'visible_stem',
      stem: layer.pillar.stem.value,
      element: layer.pillar.stem.element,
      state: visibleState,
      seasonalPhase,
      relationIds: contacts.map((contact) => contact.id),
      sourceRefs: unique([
        ...layer.sourceFactRefs,
        ...contacts.flatMap((contact) => contact.sources),
      ]),
      evidence: unique([
        layer.layer + ' 천간 ' + layer.pillar.stem.value + '의 시간 경로',
        layer.temporalStemRootedInOwnBranch ? '해당 운의 지지에 같은 글자가 있어 통근을 확인' : '해당 운의 지지에서 같은 글자의 통근을 확인하지 못함',
        route !== undefined ? '기존 실제 작용 분석에서 독립 통근과 계절 지원이 확인된 시간 경로' : '독립 통근·계절 지원·합충 이후 기능이 모두 확인된 경로로 승격되지 않음',
        ...contacts.map((contact) => '시간 경로에 구조 관계 접촉이 존재: ' + contact.kind),
      ]),
    };
    const hidden = layer.hiddenStems
      .filter((stem) => stem !== layer.pillar.stem.value)
      .map((stem): TemporalBingyakPathV1 => ({
        id: layer.layerId + ':hidden_stem:' + stem,
        layerId: layer.layerId,
        layer: layer.layer,
        periodKey: layer.periodKey,
        channel: 'hidden_stem',
        stem,
        element: getHeavenlyStemElement(stem),
        state: 'hidden_only',
        seasonalPhase: monthCommand === undefined ? null : seasonalElementPhase(monthCommand, getHeavenlyStemElement(stem)),
        relationIds: contacts.map((contact) => contact.id),
        sourceRefs: unique([
          ...layer.sourceFactRefs,
          ...contacts.flatMap((contact) => contact.sources),
        ]),
        evidence: unique([
          layer.layer + ' 지지의 지장간 ' + stem + ' 후보',
          '지장간 존재만으로 독립 투출 또는 실제 병약 작용을 확정하지 않음',
          ...contacts.map((contact) => '시간 경로에 구조 관계 접촉이 존재: ' + contact.kind),
        ]),
      }));
    return [visible, ...hidden];
  });
}

function influencesForDisease(element: FiveElement, disease: BingyakDisease): ElementInfluence[] {
  const influences: ElementInfluence[] = [];
  if (element === disease.sourceElement || GENERATES[element] === disease.sourceElement) {
    influences.push('source_supported');
  }
  if (GENERATES[disease.sourceElement] === element) influences.push('source_drained');
  if (CONTROLS[element] === disease.sourceElement) influences.push('source_controlled');
  if (element === disease.targetElement || GENERATES[element] === disease.targetElement) {
    influences.push('target_supported');
  }
  if (GENERATES[disease.targetElement] === element) influences.push('target_drained');
  if (CONTROLS[element] === disease.targetElement) influences.push('target_controlled');
  return unique(influences);
}

function candidateDirection(influences: readonly ElementInfluence[]): 'strengthening_candidate' | 'weakening_candidate' | 'mixed_candidate' {
  const strengthens = influences.some((item) =>
    item === 'source_supported' || item === 'target_drained' || item === 'target_controlled');
  const weakens = influences.some((item) =>
    item === 'source_drained' || item === 'source_controlled' || item === 'target_supported');
  return strengthens && weakens ? 'mixed_candidate' : strengthens ? 'strengthening_candidate' : 'weakening_candidate';
}

function pathDirection(state: PathState, role: 'source' | 'target' | 'blocker'): 'strengthened' | 'weakened' | 'limited' | 'withheld' | 'none' {
  if (state === 'withheld' || state === 'opposed') return state === 'withheld' ? 'withheld' : 'none';
  const stronger = state === 'strengthened' || state === 'partially_strengthened' || state === 'rescued';
  const weaker = state === 'weakened' || state === 'limited' || state === 'damaged' || state === 'lost';
  if (!stronger && !weaker) return 'none';
  if (role === 'target') return stronger ? 'weakened' : 'strengthened';
  return stronger ? 'strengthened' : 'weakened';
}

function diseaseState(
  source: readonly TemporalBingyakNatalPathEffectV1[],
  target: readonly TemporalBingyakNatalPathEffectV1[],
  blocker: readonly TemporalBingyakNatalPathEffectV1[],
  baseline: BingyakDisease,
): DiseaseChangeState {
  const directions = [
    ...source.map((path) => pathDirection(path.state, 'source')),
    ...target.map((path) => pathDirection(path.state, 'target')),
    ...blocker.map((path) => pathDirection(path.state, 'blocker')),
  ].filter((item) => item !== 'none' && item !== 'withheld');
  const strengthened = directions.includes('strengthened');
  const weakened = directions.includes('weakened') || directions.includes('limited');
  if (strengthened && weakened) return 'mixed';
  if (strengthened) return 'strengthened';
  if (weakened && directions.includes('limited')) return 'limited';
  if (weakened) return 'weakened';
  if ([...source, ...target, ...blocker].some((path) => path.state === 'withheld')) return 'withheld';
  if (baseline.state === 'withheld') return 'withheld';
  return 'maintained';
}

function trendForDisease(
  layers: readonly ExpertTemporalPillarLayerV1[],
  influences: TemporalBingyakDiseaseEffectV1['temporalInfluences'],
): DiseaseTrend {
  const byLayer = new Map<string, Set<'strengthening_candidate' | 'weakening_candidate'>>();
  for (const influence of influences) {
    if (influence.direction === 'mixed_candidate') continue;
    const directions = byLayer.get(influence.layerId) ?? new Set();
    directions.add(influence.direction);
    byLayer.set(influence.layerId, directions);
  }
  const dayun = layers.filter((layer) => layer.layer === 'dayun').flatMap((layer) => [...(byLayer.get(layer.layerId) ?? [])]);
  const annual = layers.filter((layer) => layer.layer === 'annual').flatMap((layer) => [...(byLayer.get(layer.layerId) ?? [])]);
  const monthly = layers.filter((layer) => layer.layer === 'monthly').flatMap((layer) => [...(byLayer.get(layer.layerId) ?? [])]);
  const dayunWeakens = dayun.includes('weakening_candidate');
  const dayunStrengthens = dayun.includes('strengthening_candidate');
  const annualStrengthens = annual.includes('strengthening_candidate');
  const annualWeakens = annual.includes('weakening_candidate');
  const monthlyStrengthens = monthly.includes('strengthening_candidate');
  const monthlyWeakens = monthly.includes('weakening_candidate');
  if (dayunWeakens && (annualStrengthens || monthlyStrengthens)) return 'reintensification_candidate';
  if ((dayunStrengthens || annualStrengthens) && monthlyWeakens) return 'temporary_relief_candidate';
  if ((dayunWeakens || annualWeakens) && monthlyStrengthens) return 'reintensification_candidate';
  if ((dayunStrengthens || dayunWeakens) && (annualStrengthens || annualWeakens) &&
      (dayunStrengthens !== annualStrengthens || dayunWeakens !== annualWeakens)) return 'mixed_temporal_candidates';
  if (influences.some((item) => item.direction === 'mixed_candidate')) return 'mixed_temporal_candidates';
  if (influences.length && layers.some((layer) => layer.layer === 'monthly') && monthly.length === 0) return 'withheld';
  return 'none';
}

function buildClaim(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  result: Omit<TemporalBingyakEffects, 'claim' | 'index' | 'methodologyRef'>,
) {
  const baseline = scenario.bingyakUse;
  const sourceRefs = unique([...SOURCES, ...baseline.index.sourceRefs, ...result.sourceRefs]).sort();
  const factRefs = unique([...FACT_REFS, ...result.factRefs]).sort();
  const upstreamClaimRefs = unique([
    baseline.claim.claimId,
    scenario.integratedYongshin.claim.claimId,
    ...scenario.integratedYongshin.methods.map((method) => method.claimId),
  ]);
  const hash = deterministicContentHash({
    snapshotId: baseline.claim.snapshotId,
    scenarioRef: baseline.claim.scenarioRef,
    layerIds: layers.map((layer) => layer.layerId),
    result,
  }).slice(0, 24);
  const methodologyRef = METHOD;
  const claim: InterpretationClaim = {
    claimId: 'expert_temporal_bingyak_' + hash,
    schemaVersion: '1.0.0',
    snapshotId: baseline.claim.snapshotId,
    ...(baseline.claim.scenarioRef === undefined ? {} : { scenarioRef: baseline.claim.scenarioRef }),
    taxonomy: { tier: 'T4', category: 'yongshin', subcategory: 'bingyak_temporal_effects' },
    claimType: 'TEMPORAL_BINGYAK_EFFECTS',
    subject: 'temporal_disease_medicine_rescue_effects',
    predicate: 'bounded_time_specific_method_judgment',
    value: result,
    methodologyRef,
    ruleRefs: [{
      ruleId: 'expert-temporal-bingyak-effects.v1',
      version: VERSION,
      evaluationId: 'expert_temporal_bingyak_eval_' + hash,
    }],
    factRefs,
    upstreamClaimRefs,
    sourceRefs,
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId,
    factRefs,
    sourceRefs,
    upstreamClaimRefs,
    methodologyRef,
    ruleRefs: claim.ruleRefs.map((rule) => ({ id: rule.ruleId, version: rule.version })),
  };
  return { claim, index, methodologyRef, sourceRefs, factRefs };
}

export interface TemporalBingyakEffects {
  policy: 'temporal-bingyak-effects-v1-research';
  layerIds: readonly string[];
  baseline: {
    status: Scenario['bingyakUse']['status'];
    claimId: string;
    diseaseIds: readonly string[];
    medicineIds: readonly string[];
    resolvedDiseaseIds: readonly string[];
    unresolvedDiseaseIds: readonly string[];
  };
  temporalPaths: readonly TemporalBingyakPathV1[];
  natalPathEffects: readonly TemporalBingyakNatalPathEffectV1[];
  diseaseEffects: readonly TemporalBingyakDiseaseEffectV1[];
  medicineEffects: readonly TemporalBingyakMedicineEffectV1[];
  rescueEffects: readonly TemporalBingyakRescueEffectV1[];
  newDiseaseCandidates: readonly TemporalBingyakNewDiseaseCandidateV1[];
  newMedicineCandidates: readonly TemporalBingyakNewMedicineCandidateV1[];
  methodRelationships: readonly TemporalBingyakMethodRelationshipV1[];
  postResolutionRisks: readonly {
    diseaseId?: string;
    medicineId?: string;
    state: 'baseline_risk' | 'temporal_overcorrection_candidate' | 'side_effect_candidate';
    explanation: string;
    evidence: readonly string[];
  }[];
  summary: {
    diseaseStateChange: 'strengthened' | 'weakened' | 'mixed' | 'candidate_only' | 'unchanged' | 'withheld';
    rescueStateChange: 'strengthened' | 'limited' | 'damaged' | 'formed_candidate' | 'extinguished_candidate' | 'unchanged' | 'withheld';
    existingDiseaseCount: number;
    existingMedicineCount: number;
    newDiseaseCandidateCount: number;
    newMedicineCandidateCount: number;
    rescuePathCount: number;
    actualMethodOppositionCount: number;
  };
  baselineClaimIds: readonly string[];
  sourceRefs: readonly string[];
  factRefs: readonly string[];
  holds: readonly string[];
  natalClaimMutationAuthorized: false;
  natalDiseaseRewritten: false;
  natalMedicineRewritten: false;
  natalRescueRewritten: false;
  yongshinReselected: false;
  productReleaseAuthorized: false;
  methodologyRef: typeof METHOD;
  claim: InterpretationClaim;
  index: EvidenceIndexEntry;
}

export function assessTemporalBingyakEffects(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  actual: TemporalActualEffects,
): TemporalBingyakEffects {
  const baseline = scenario.bingyakUse;
  const natalPathEffects = buildNatalPathEffects(scenario, actual);
  const pathById = new Map(natalPathEffects.map((item) => [item.pathId, item]));
  const temporalPaths = buildTemporalPaths(scenario, layers, actual);
  const supportedTemporalPaths = temporalPaths.filter((path) => path.state === 'rooted_season_supported');

  const diseaseEffects: TemporalBingyakDiseaseEffectV1[] = baseline.diseases.map((disease) => {
    const sourcePathEffects = disease.sourcePathIds.map((id) => pathById.get(id)).filter((item): item is TemporalBingyakNatalPathEffectV1 => item !== undefined);
    const targetPathEffects = disease.targetPathIds.map((id) => pathById.get(id)).filter((item): item is TemporalBingyakNatalPathEffectV1 => item !== undefined);
    const blockerPathEffects = disease.blockerPathIds.map((id) => pathById.get(id)).filter((item): item is TemporalBingyakNatalPathEffectV1 => item !== undefined);
    const temporalInfluences = temporalPaths.flatMap((path) => {
      const influences = influencesForDisease(path.element, disease);
      if (!influences.length) return [];
      return [{
        pathId: path.id,
        layerId: path.layerId,
        element: path.element,
        influences,
        direction: candidateDirection(influences),
        certainty: 'conditional' as const,
        evidence: [
          ...path.evidence,
          '시간 오행의 생극 관계는 후보로 기록하며 단독으로 병의 실제 제거 또는 확정을 뜻하지 않음',
        ],
      }];
    });
    const state = diseaseState(sourcePathEffects, targetPathEffects, blockerPathEffects, disease);
    const trend = trendForDisease(layers, temporalInfluences);
    const sourceLost = sourcePathEffects.length > 0 && sourcePathEffects.every((path) => path.state === 'lost' || path.state === 'damaged');
    const targetRecovered = targetPathEffects.length > 0 && targetPathEffects.every((path) =>
      path.state === 'strengthened' || path.state === 'partially_strengthened' || path.state === 'rescued');
    const linkedMedicine = baseline.medicines.some((medicine) =>
      medicine.state === 'effective' && medicine.diseaseIds.includes(disease.id) &&
      medicine.pathIds.some((id) => {
        const effect = pathById.get(id);
        return effect !== undefined && ['strengthened', 'partially_strengthened', 'rescued'].includes(effect.state);
      }));
    const removalCandidate = sourceLost && targetRecovered && linkedMedicine;
    const holds = unique([
      ...(disease.state === 'conditional' ? ['원국 병이 조건부이므로 시간별 변화도 조건부 관찰로 유지'] : []),
      ...(temporalInfluences.length ? ['시간 오행의 생극 관계는 후보이며 병 제거·약 효력 확정 근거로 승격하지 않음'] : []),
      ...(sourcePathEffects.some((path) => path.state === 'withheld') || targetPathEffects.some((path) => path.state === 'withheld')
        ? ['병의 원인 또는 대상 경로의 시간별 근 상태가 유보되어 최종 변화는 확정하지 않음'] : []),
      ...(removalCandidate ? ['원인 경로 손상·대상 회복·기존 약 경로가 함께 관찰되어도 일시적 제거 후보이며 원국 병 Claim은 유지'] : []),
    ]);
    return {
      diseaseId: disease.id,
      kind: disease.kind,
      priority: disease.priority,
      baselineState: disease.state,
      sourceElement: disease.sourceElement,
      targetElement: disease.targetElement,
      sourcePathEffects,
      targetPathEffects,
      blockerPathEffects,
      temporalInfluences,
      state: removalCandidate ? 'removed_candidate' : state,
      trend,
      removalCandidate,
      evidence: unique([
        disease.cause,
        ...sourcePathEffects.flatMap((path) => path.evidence),
        ...targetPathEffects.flatMap((path) => path.evidence),
        ...blockerPathEffects.flatMap((path) => path.evidence),
        ...temporalInfluences.flatMap((item) => item.evidence),
      ]),
      holds,
    };
  });

  const medicineEffects: TemporalBingyakMedicineEffectV1[] = baseline.medicines.map((medicine) => {
    const pathEffects = medicine.pathIds.map((id) => pathById.get(id)).filter((item): item is TemporalBingyakNatalPathEffectV1 => item !== undefined);
    const temporalSupportPaths = temporalPaths.filter((path) =>
      path.element === medicine.element || GENERATES[path.element] === medicine.element);
    const temporalConstraintPaths = temporalPaths.filter((path) => CONTROLS[path.element] === medicine.element);
    const diseaseSlots = baseline.diseases.filter((disease) => medicine.diseaseIds.includes(disease.id))
      .flatMap((disease) => [...disease.sourcePathIds, ...disease.targetPathIds, ...disease.blockerPathIds])
      .map((id) => scenario.bingyakUse.paths.find((path) => path.id === id)?.slot)
      .filter((slot): slot is PillarSlot => slot !== undefined);
    const connectedSupport = temporalSupportPaths.filter((path) => {
      const route = actual.newRootRoutes.find((item) => item.layerId === path.layerId);
      return path.state === 'rooted_season_supported' &&
        route?.natalStemSlots.some((slot) => diseaseSlots.includes(slot)) === true;
    });
    const connectedConstraints = temporalConstraintPaths.filter((path) => {
      const route = actual.newRootRoutes.find((item) => item.layerId === path.layerId);
      return path.state === 'rooted_season_supported' &&
        route?.natalStemSlots.some((slot) => diseaseSlots.includes(slot)) === true;
    });
    const pathStates = pathEffects.map((path) => path.state);
    const hasLost = pathStates.includes('lost');
    const hasDamaged = pathStates.includes('damaged');
    const hasLimited = pathStates.some((state) => state === 'limited' || state === 'weakened');
    const hasStrengthened = pathStates.some((state) =>
      state === 'strengthened' || state === 'partially_strengthened' || state === 'rescued');
    const hasWithheld = pathStates.includes('withheld');
    const state: MedicineChangeState = medicine.state === 'withheld' || hasWithheld ? 'withheld'
      : hasLost ? 'lost'
        : hasDamaged ? 'damaged'
          : hasLimited && hasStrengthened ? 'withheld'
            : hasLimited ? 'limited'
              : hasStrengthened ? 'strengthened'
                : connectedSupport.length && connectedConstraints.length ? 'withheld'
                  : connectedConstraints.length ? 'limited'
                    : connectedSupport.length ? 'new_route_candidate'
                      : medicine.state === 'missing' ? 'withheld' : 'maintained';
    const temporalRouteState = connectedSupport.length && connectedConstraints.length ? 'mixed_candidate'
      : connectedConstraints.length ? 'constraint_candidate'
        : connectedSupport.length ? 'support_candidate'
          : temporalSupportPaths.length || temporalConstraintPaths.length ? 'withheld' : 'none';
    const overcorrectionCandidate = medicine.action === 'control_source' &&
      (state === 'strengthened' || state === 'new_route_candidate') &&
      medicine.diseaseIds.some((id) => diseaseEffects.some((disease) =>
        disease.diseaseId === id && disease.state === 'weakened'));
    const holds = unique([
      ...(medicine.state === 'withheld' ? ['원국 약의 효력이 유보되어 시간별 유지·강화를 확정하지 않음'] : []),
      ...(connectedSupport.length ? ['시간 운에서 독립 통근·계절 지원을 갖춘 약 후보 경로가 있으나 실제 병 대상 연결은 별도 검토'] : []),
      ...(connectedConstraints.length ? ['시간 운의 제어 경로가 약 후보를 제한할 가능성을 확인'] : []),
      ...(temporalSupportPaths.length && !connectedSupport.length ? ['시간 오행은 약 후보와 관계되지만 병의 실제 작용 위치까지 연결되는 근거가 부족'] : []),
      ...(overcorrectionCandidate ? ['기존 병이 약화되는 동안 제어 약 경로도 강화되어 과잉 제거 가능성을 재검토'] : []),
      ...(medicine.sideEffects.length ? ['원국에서 확인한 다른 병에 대한 부작용 경로를 계속 추적'] : []),
    ]);
    return {
      medicineId: medicine.id,
      action: medicine.action,
      element: medicine.element,
      baselineState: medicine.state,
      diseaseIds: medicine.diseaseIds,
      pathEffects,
      temporalSupportPathIds: temporalSupportPaths.map((path) => path.id),
      temporalConstraintPathIds: temporalConstraintPaths.map((path) => path.id),
      temporalRouteState,
      state,
      overcorrectionCandidate,
      sideEffectDiseaseIds: medicine.sideEffects,
      evidence: unique([
        medicine.explanation,
        ...pathEffects.flatMap((path) => path.evidence),
        ...connectedSupport.flatMap((path) => path.evidence),
        ...connectedConstraints.flatMap((path) => path.evidence),
      ]),
      holds,
    };
  });

  const rescueEffects: TemporalBingyakRescueEffectV1[] = baseline.diseases.map((disease) => {
    const routes = medicineEffects.filter((medicine) => medicine.diseaseIds.includes(disease.id));
    const strengthened = routes.some((medicine) => medicine.state === 'strengthened');
    const damaged = routes.some((medicine) => medicine.state === 'damaged' || medicine.state === 'lost');
    const limited = routes.some((medicine) => medicine.state === 'limited');
    const formed = routes.some((medicine) => medicine.state === 'new_route_candidate');
    const withheld = routes.some((medicine) => medicine.state === 'withheld');
    const extinguished = routes.length > 0 && routes.every((medicine) =>
      medicine.state === 'damaged' || medicine.state === 'lost') &&
      !routes.some((medicine) => medicine.temporalRouteState === 'support_candidate');
    const state: RescueChangeState = routes.length === 0 || routes.every((medicine) => medicine.baselineState === 'missing')
      ? 'withheld'
      : extinguished ? 'extinguished_candidate'
        : damaged ? 'damaged'
          : limited ? 'limited'
            : strengthened ? 'strengthened'
              : formed ? 'formed_candidate'
                : withheld ? 'withheld' : 'maintained';
    return {
      diseaseId: disease.id,
      baselineMedicineIds: routes.map((medicine) => medicine.medicineId),
      state,
      supportingMedicineIds: routes.filter((medicine) =>
        medicine.state === 'strengthened' || medicine.state === 'maintained').map((medicine) => medicine.medicineId),
      newRouteCandidateIds: routes.filter((medicine) => medicine.state === 'new_route_candidate').map((medicine) => medicine.medicineId),
      sideEffectDiseaseIds: unique(routes.flatMap((medicine) => medicine.sideEffectDiseaseIds)),
      evidence: unique([
        '원국 병과 연결된 기존 약 경로를 유지한 채 시간별 효력 변화를 별도로 평가',
        ...routes.flatMap((medicine) => medicine.evidence),
      ]),
    };
  });

  const newDiseaseCandidates: TemporalBingyakNewDiseaseCandidateV1[] = supportedTemporalPaths.flatMap((source) =>
    baseline.paths.filter((target) =>
      (target.state === 'conditional' || target.state === 'damaged' || target.state === 'hidden_only') &&
      source.element !== target.element && CONTROLS[source.element] === target.element &&
      !baseline.diseases.some((disease) =>
        disease.sourceElement === source.element && disease.targetPathIds.includes(target.id)))
      .map((target) => {
        const candidateDisease = {
          sourceElement: source.element,
          targetElement: target.element,
        };
        const medicineCandidates = deriveExpertNatalBingyakMedicineCandidates(candidateDisease).map((candidate) => {
          const temporalMatches = temporalPaths.filter((path) =>
            path.element === candidate.element || GENERATES[path.element] === candidate.element);
          return {
            action: candidate.action,
            element: candidate.element,
            temporalPathIds: temporalMatches.map((path) => path.id),
            state: temporalMatches.some((path) => path.state === 'rooted_season_supported')
              ? 'formed_candidate' as const : 'conditional_candidate' as const,
          };
        });
        return {
          id: 'temporal_bingyak_disease_' + deterministicContentHash({ source, target: target.id }).slice(0, 20),
          sourceLayerId: source.layerId,
          sourcePathId: source.id,
          sourceElement: source.element,
          targetPathId: target.id,
          targetSlot: target.slot,
          targetElement: target.element,
          kind: 'control_pressure' as const,
          certainty: 'conditional' as const,
          medicineCandidates,
          evidence: unique([
            ...source.evidence,
            target.slot + '의 ' + target.element + ' 원국 대상 경로가 ' + target.state + ' 상태',
            '시간 운의 제어 관계에서 새로운 병 후보를 관찰했으나 원국 병 Claim에는 추가하지 않음',
          ]),
        };
      }));

  const newMedicineCandidates: TemporalBingyakNewMedicineCandidateV1[] = baseline.diseases.flatMap((disease) =>
    deriveExpertNatalBingyakMedicineCandidates(disease).flatMap((candidate) => {
      const matches = temporalPaths.filter((path) =>
        path.element === candidate.element || GENERATES[path.element] === candidate.element);
      if (!matches.length) return [];
      const supported = matches.filter((path) => path.state === 'rooted_season_supported');
      const connectedSlots = unique(supported.flatMap((path) =>
        actual.newRootRoutes.find((route) => route.layerId === path.layerId)?.natalStemSlots ?? []));
      const diseaseSlots = unique([
        ...disease.sourcePathIds,
        ...disease.targetPathIds,
        ...disease.blockerPathIds,
      ].map((id) => baseline.paths.find((path) => path.id === id)?.slot)
        .filter((slot): slot is PillarSlot => slot !== undefined));
      const connected = connectedSlots.some((slot) => diseaseSlots.includes(slot));
      return [{
        id: 'temporal_bingyak_medicine_' + deterministicContentHash({ diseaseId: disease.id, candidate, matches: matches.map((path) => path.id) }).slice(0, 20),
        diseaseIds: [disease.id],
        action: candidate.action,
        element: candidate.element,
        temporalPathIds: matches.map((path) => path.id),
        connectedNatalSlots: connectedSlots,
        state: supported.length > 0 && connected ? 'formed_candidate' as const : 'conditional_candidate' as const,
        evidence: unique([
          candidate.explanation,
          ...matches.flatMap((path) => path.evidence),
          connected ? '시간 경로의 독립 통근·계절 지원이 기존 병의 원인·대상 위치와 연결될 후보 근거가 있음'
            : '시간 약 후보가 확인되더라도 기존 병의 실제 작용 위치까지 연결되는 근거가 부족',
          '새 약 후보는 원국 약 목록에 추가하거나 효력 확정으로 승격하지 않음',
        ]),
      }];
    }));

  const methodRelationships: TemporalBingyakMethodRelationshipV1[] = scenario.integratedYongshin.relationships
    .filter((relationship) => relationship.left === 'bingyak' || relationship.right === 'bingyak')
    .map((relationship) => {
      const otherMethod = (relationship.left === 'bingyak' ? relationship.right : relationship.left) as TemporalBingyakMethodRelationshipV1['otherMethod'];
      const opposition = actual.opposition.filter((item) =>
        (item.left === 'bingyak' && item.right === otherMethod) ||
        (item.right === 'bingyak' && item.left === otherMethod));
      const bingyakPaths = actual.methods.find((method) => method.method === 'bingyak')?.paths ?? [];
      const otherPaths = actual.methods.find((method) => method.method === otherMethod)?.paths ?? [];
      const commonKeys = bingyakPaths.filter((left) =>
        otherPaths.some((right) => right.key === left.key && right.certainty === 'confirmed' &&
          left.certainty === 'confirmed' && right.direction === left.direction &&
          right.state === left.state && (left.state === 'strengthened' || left.state === 'limited')))
        .map((path) => path.key);
      const temporalRelation: TemporalBingyakMethodRelationshipV1['temporalRelation'] =
        opposition.length > 0 ? 'actual_opposition'
          : commonKeys.length > 0 ? 'common_direction'
            : relationship.relation === 'complementary' ? 'complementary_observation'
              : relationship.relation === 'conditional_coexistence' ? 'conditional_coexistence'
                : relationship.relation === 'withheld' ? 'withheld'
                  : 'no_direct_temporal_relation';
      return {
        otherMethod,
        baselineRelation: relationship.relation,
        temporalRelation,
        matchedPathKeys: unique([
          ...opposition.map((item) => item.pathKey),
          ...commonKeys,
        ]),
        evidence: opposition.length > 0
          ? opposition.map((item) => item.pathKey + '에서 병약과 ' + otherMethod + '의 시간 변화 방향이 반대')
          : commonKeys.map((key) => key + ' 경로에서 병약과 ' + otherMethod + '의 시간 변화 방향이 일치'),
      };
    });

  const postResolutionRisks = [
    ...baseline.postResolutionRisks.map((explanation) => ({
      state: 'baseline_risk' as const,
      explanation,
      evidence: ['원국 병약 엔진에서 이미 기록된 병 제거 후 위험'],
    })),
    ...medicineEffects.filter((medicine) => medicine.overcorrectionCandidate).map((medicine) => ({
      medicineId: medicine.medicineId,
      state: 'temporal_overcorrection_candidate' as const,
      explanation: '시간 운에서 기존 제어 약 경로가 강화되는 동시에 연결된 병의 약화가 관찰되어 과잉 제거 가능성을 재검토해야 합니다.',
      evidence: medicine.evidence,
    })),
    ...medicineEffects.filter((medicine) => medicine.sideEffectDiseaseIds.some((id) =>
      diseaseEffects.some((disease) => disease.diseaseId === id &&
        (disease.state === 'strengthened' || disease.trend === 'reintensification_candidate'))))
      .map((medicine) => ({
        medicineId: medicine.medicineId,
        state: 'side_effect_candidate' as const,
        explanation: '기존 약의 부작용으로 연결된 다른 병이 시간 운에서 강화될 후보가 관찰됩니다.',
        evidence: medicine.sideEffectDiseaseIds.flatMap((id) =>
          diseaseEffects.find((disease) => disease.diseaseId === id)?.evidence ?? []),
      })),
  ];

  const diseaseStates = diseaseEffects.map((disease) => disease.state);
  const diseaseStateChange: TemporalBingyakEffects['summary']['diseaseStateChange'] =
    diseaseStates.includes('mixed') ? 'mixed'
      : diseaseStates.includes('strengthened') ? 'strengthened'
        : diseaseStates.includes('weakened') || diseaseStates.includes('limited') || diseaseStates.includes('removed_candidate') ? 'weakened'
          : diseaseStates.includes('withheld') ? 'withheld'
            : temporalPaths.length > 0 && temporalPaths.some((path) => path.state === 'rooted_season_supported') ? 'candidate_only'
              : 'unchanged';
  const rescueStates = rescueEffects.map((rescue) => rescue.state);
  const rescueStateChange: TemporalBingyakEffects['summary']['rescueStateChange'] =
    rescueStates.includes('damaged') || rescueStates.includes('extinguished_candidate') ? 'damaged'
      : rescueStates.includes('limited') ? 'limited'
        : rescueStates.includes('strengthened') ? 'strengthened'
          : rescueStates.includes('formed_candidate') ? 'formed_candidate'
            : rescueStates.includes('withheld') ? 'withheld'
              : 'unchanged';

  const holds = unique([
    ...baseline.holds,
    ...(baseline.diseases.length === 0 ? ['원국에서 확인된 병이 없어 시간별 신규 병 후보만 별도로 관찰합니다.'] : []),
    ...(baseline.status === 'withheld' || baseline.status === 'disease_uncertain'
      ? ['원국 병약 관계가 유보 또는 불확실하므로 시간 운이 병을 확정하거나 제거했다고 판정하지 않습니다.'] : []),
    ...(temporalPaths.some((path) => path.state !== 'rooted_season_supported')
      ? ['지장간·무근·합충 접촉 또는 계절 지원 미확인 시간 경로는 조건부 후보로 유지합니다.'] : []),
    ...(newDiseaseCandidates.length ? ['신규 병 후보는 원국 병과 별도 목록에 기록하며 원국 병약 Claim을 변경하지 않습니다.'] : []),
    ...(newMedicineCandidates.length ? ['신규 약 후보는 실제 병 대상 연결과 부작용 검증 전까지 효력 확정으로 승격하지 않습니다.'] : []),
    ...(methodRelationships.some((item) => item.temporalRelation === 'actual_opposition')
      ? ['동일한 실제 경로에서 다른 방법론과 반대 방향이 확인되어 방법론별 시간 결과를 별도로 보존합니다.'] : []),
    ...(postResolutionRisks.length ? ['병 제거 이후의 부작용 및 과잉 제거 위험을 별도 추적합니다.'] : []),
    '시간 운은 원국 병·약·구응 Claim을 변경하거나 대체하지 않습니다.',
  ]);

  const result = {
    policy: 'temporal-bingyak-effects-v1-research' as const,
    layerIds: layers.map((layer) => layer.layerId),
    baseline: {
      status: baseline.status,
      claimId: baseline.claim.claimId,
      diseaseIds: baseline.diseases.map((disease) => disease.id),
      medicineIds: baseline.medicines.map((medicine) => medicine.id),
      resolvedDiseaseIds: baseline.resolvedDiseaseIds,
      unresolvedDiseaseIds: baseline.unresolvedDiseaseIds,
    },
    temporalPaths,
    natalPathEffects,
    diseaseEffects,
    medicineEffects,
    rescueEffects,
    newDiseaseCandidates,
    newMedicineCandidates,
    methodRelationships,
    postResolutionRisks,
    summary: {
      diseaseStateChange,
      rescueStateChange,
      existingDiseaseCount: diseaseEffects.length,
      existingMedicineCount: medicineEffects.length,
      newDiseaseCandidateCount: newDiseaseCandidates.length,
      newMedicineCandidateCount: newMedicineCandidates.length,
      rescuePathCount: rescueEffects.filter((rescue) =>
        rescue.state === 'strengthened' || rescue.state === 'formed_candidate').length,
      actualMethodOppositionCount: methodRelationships.filter((item) => item.temporalRelation === 'actual_opposition').length,
    },
    baselineClaimIds: unique([
      baseline.claim.claimId,
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.methods.map((method) => method.claimId),
    ]),
    sourceRefs: unique([
      ...baseline.index.sourceRefs,
      ...temporalPaths.flatMap((path) => path.sourceRefs),
      ...actual.contacts.flatMap((contact) => contact.sources),
      ...actual.roots.flatMap((root) => root.sourceRefs),
    ]).sort(),
    factRefs: unique([
      ...FACT_REFS,
      ...layers.flatMap((layer) => layer.sourceFactRefs),
      ...layers.map((layer) => 'temporalLayer:' + layer.layerId),
    ]).sort(),
    holds,
    natalClaimMutationAuthorized: false as const,
    natalDiseaseRewritten: false as const,
    natalMedicineRewritten: false as const,
    natalRescueRewritten: false as const,
    yongshinReselected: false as const,
    productReleaseAuthorized: false as const,
  };
  const built = buildClaim(scenario, layers, result);
  return { ...result, ...built };
}

