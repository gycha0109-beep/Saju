import type {
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StemInteractionSettlementFact,
  StructuralRelationCandidate,
} from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { seasonalElementPhase, type SeasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import { deterministicContentHash } from './rule-registry.js';
import type { assessNatalClashRootEffects } from './natal-clash-root-effect.js';
import type { judgeExpertNatalGejuUse } from './expert-natal-geju-use.js';
import type { judgeExpertNatalFuyiUse } from './expert-natal-fuyi-use.js';
import type { judgeExpertNatalTiaohouUse } from './expert-natal-tiaohou-use.js';
import type { judgeExpertNatalBingyakUse } from './expert-natal-bingyak-use.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];
const STEM_ELEMENT: Readonly<Record<HeavenlyStem, FiveElement>> = Object.freeze({
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토',
  기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
});
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = Object.freeze({
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
});
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = Object.freeze({
  목: '토', 토: '수', 수: '화', 화: '금', 금: '목',
});
const METHOD = { id: 'M-FLOW-TONGGUAN', version: '0.1.0-research' } as const;
const VERSION = '1.0.0-research';
const SOURCES = [
  INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
] as const;
const FACT_REFS = [
  'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
  'pillars.month.branch', 'derivedFacts.hiddenStems',
  'derivedFacts.structuralRelations', 'derivedFacts.stemInteractionSettlements',
  'derivedFacts.branchClashContexts',
];
type Pillars = Readonly<Partial<Record<PillarSlot, PillarFact | undefined>>>;
type ClashEffects = ReturnType<typeof assessNatalClashRootEffects>;
type GejuUse = ReturnType<typeof judgeExpertNatalGejuUse>;
type FuyiUse = ReturnType<typeof judgeExpertNatalFuyiUse>;
type TiaohouUse = ReturnType<typeof judgeExpertNatalTiaohouUse>;
type BingyakUse = ReturnType<typeof judgeExpertNatalBingyakUse>;
type PathState = 'effective' | 'conditional' | 'damaged' | 'hidden_only' | 'presence_only';
type TongguanStatus =
  | 'not_required' | 'candidate_found' | 'established' | 'conditional'
  | 'partial' | 'restricted' | 'failed' | 'side_effect' | 'withheld';
type NeedState = 'not_required' | 'confirmed' | 'conditional' | 'withheld';
type Channel = 'visible_stem' | 'hidden_stem' | 'branch_element';

interface BranchBreakObservation {
  relationId: string;
  participants: readonly { pillar: PillarSlot; branch: string }[];
}

export interface TongguanPath {
  id: string;
  slot: PillarSlot;
  channel: Channel;
  stem?: HeavenlyStem;
  branch?: string;
  element: FiveElement;
  state: PathState;
  visiblePositions: readonly PillarSlot[];
  rootPositions: readonly PillarSlot[];
  seasonalPhase: SeasonalElementPhase;
  relationIds: readonly string[];
  notes: readonly string[];
}

export interface TongguanElementStrengthEvidence {
  element: FiveElement;
  visibleStemCount: number;
  rootedVisibleCount: number;
  conditionalVisibleCount: number;
  damagedVisibleCount: number;
  hiddenStemCount: number;
  branchPresenceCount: number;
  seasonalPhase: SeasonalElementPhase;
}

export interface TongguanOpposition {
  id: string;
  sourceElement: FiveElement;
  targetElement: FiveElement;
  mediatorElement: FiveElement;
  sourcePathIds: readonly string[];
  targetPathIds: readonly string[];
  state: 'confirmed' | 'conditional';
  sourceStrength: TongguanElementStrengthEvidence;
  targetStrength: TongguanElementStrengthEvidence;
  relationIds: readonly string[];
  explanation: string;
  evidence: readonly string[];
}

export interface TongguanCandidate {
  id: string;
  oppositionId: string;
  element: FiveElement;
  pathId: string;
  pathState: PathState;
  sourceConnection: boolean;
  targetConnection: boolean;
  state: 'established' | 'conditional' | 'partial' | 'restricted' | 'candidate_found';
  seasonalPhase: SeasonalElementPhase;
  mediatorStrength: TongguanElementStrengthEvidence;
  explanation: string;
  conditions: readonly string[];
  relationIds: readonly string[];
}

export interface TongguanSideEffect {
  id: string;
  kind: 'secondary_control_pressure' | 'mediator_overconcentration';
  mediatorPathId: string;
  affectedPathId?: string;
  state: 'confirmed' | 'conditional';
  explanation: string;
  factRefs: readonly string[];
}

function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

function elementStrengthEvidence(
  paths: readonly TongguanPath[],
  element: FiveElement,
): TongguanElementStrengthEvidence {
  const elementPaths = paths.filter((path) => path.element === element);
  const monthElement = paths.find((path) =>
    path.slot === 'month' && path.channel === 'branch_element')?.element ?? '토';
  const visible = elementPaths.filter((path) => path.channel === 'visible_stem');
  return {
    element,
    visibleStemCount: visible.length,
    rootedVisibleCount: visible.filter((path) => path.state === 'effective').length,
    conditionalVisibleCount: visible.filter((path) => path.state === 'conditional').length,
    damagedVisibleCount: visible.filter((path) => path.state === 'damaged').length,
    hiddenStemCount: elementPaths.filter((path) => path.channel === 'hidden_stem').length,
    branchPresenceCount: elementPaths.filter((path) => path.channel === 'branch_element').length,
    seasonalPhase: seasonalElementPhase(monthElement, element),
  };
}

function pathId(slot: PillarSlot, channel: Channel, value: string): string {
  return slot + ':' + channel + ':' + value;
}

function relationTouches(
  relation: StructuralRelationCandidate,
  slot: PillarSlot,
  component: 'stem' | 'branch',
): boolean {
  return relation.participants.some((item) => item.pillar === slot && item.component === component);
}

function rootState(
  slot: PillarSlot,
  stem: HeavenlyStem,
  relations: readonly StructuralRelationCandidate[],
  clashRootEffects: ClashEffects | undefined,
  branchBreaks: readonly BranchBreakObservation[],
) {
  const touchingClashes = relations.filter((relation) =>
    relation.kind === 'branch_clash' && relationTouches(relation, slot, 'branch'));
  const touchingCombinations = relations.filter((relation) =>
    (relation.kind === 'branch_six_combination' || relation.kind === 'branch_three_combination') &&
    relationTouches(relation, slot, 'branch'));
  const notes: string[] = [];
  const relationIds = [...touchingClashes, ...touchingCombinations].map((item) => item.relationId);
  let state: 'effective' | 'conditional' | 'damaged' = 'effective';
  for (const relation of touchingClashes) {
    const effect = clashRootEffects?.effects.find((item) =>
      item.root === slot && item.clashId === relation.relationId && item.rootStems.includes(stem));
    if (effect?.verdict.status === 'damaged') {
      state = 'damaged';
      notes.push('충의 국소 근 결산에서 이 글자의 뿌리 손상이 확인되었습니다.');
    } else if (effect?.verdict.status === 'preserved') {
      notes.push('충의 국소 근 결산에서 이 글자의 뿌리 보존이 확인되었습니다.');
    } else {
      state = state === 'damaged' ? state : 'conditional';
      notes.push('충은 확인되지만 이 글자의 뿌리 보존·손상 결산은 미확정입니다.');
    }
  }
  if (touchingCombinations.length) {
    state = state === 'damaged' ? state : 'conditional';
    notes.push('육합·삼합 후보가 해당 지지에 걸리지만 합화 및 뿌리 기능 변화는 확정하지 않습니다.');
  }
  const scopedBreaks = branchBreaks.filter((item) =>
    item.participants.some((participant) => participant.pillar === slot));
  if (scopedBreaks.length) {
    notes.push('출처가 한정된 파살 후보는 기록하되 통근 손상이나 관계 효력으로 확대하지 않습니다.');
  }
  return { state, relationIds, notes };
}

function visibleStemState(
  slot: PillarSlot,
  stem: HeavenlyStem,
  pillars: Pillars,
  relations: readonly StructuralRelationCandidate[],
  settlements: readonly StemInteractionSettlementFact[],
  clashRootEffects: ClashEffects | undefined,
  branchBreaks: readonly BranchBreakObservation[],
) {
  const rootPositions = SLOTS.filter((rootSlot) =>
    pillars[rootSlot] !== undefined &&
    getHiddenStemMembership(pillars[rootSlot]!.branch.value).includes(stem));
  const roots = rootPositions.map((rootSlot) => ({
    slot: rootSlot,
    ...rootState(rootSlot, stem, relations, clashRootEffects, branchBreaks),
  }));
  const combinations = relations.filter((relation) =>
    relation.kind === 'stem_five_combination' && relationTouches(relation, slot, 'stem'));
  const combinationStates = combinations.map((relation) => {
    const settlement = settlements.find((item) => item.relationId === relation.relationId);
    if (!settlement) return { relationId: relation.relationId, state: 'conditional' as const };
    const participant = [settlement.participants.controller, settlement.participants.controlled]
      .find((item) => item.pillar === slot && item.stem === stem);
    const functionState = participant?.functionState;
    return {
      relationId: relation.relationId,
      state: functionState === 'impaired' ? 'damaged' as const
        : functionState === 'constrained' || functionState === undefined ? 'conditional' as const
          : 'effective' as const,
    };
  });
  const combinationState = combinationStates.some((item) => item.state === 'damaged') ? 'damaged'
    : combinationStates.some((item) => item.state === 'conditional') ? 'conditional' : 'effective';
  const rootEffective = roots.some((item) => item.state === 'effective');
  const allRootsDamaged = roots.length > 0 && roots.every((item) => item.state === 'damaged');
  const state: PathState = !rootPositions.length ? 'conditional'
    : combinationState === 'damaged' || allRootsDamaged ? 'damaged'
      : combinationState === 'effective' && rootEffective ? 'effective' : 'conditional';
  return {
    state,
    rootPositions,
    relationIds: unique([
      ...roots.flatMap((item) => item.relationIds),
      ...combinationStates.map((item) => item.relationId),
    ]),
    notes: unique([
      ...roots.flatMap((item) => item.notes),
      ...(!rootPositions.length ? ['천간은 드러났지만 네 지지에서 동일 글자의 통근을 확인하지 못했습니다.'] : []),
      ...(roots.length && !rootEffective && !allRootsDamaged ? ['통근 후보는 있으나 합충 후 뿌리의 실제 작용이 미확정입니다.'] : []),
      ...(combinationState === 'damaged' ? ['천간 오합 결산에서 해당 글자의 기능 손상이 확인되었습니다.'] : []),
      ...(combinationState === 'conditional' ? ['천간 오합 후보의 기능 결산이 불완전합니다.'] : []),
    ]),
  };
}

function buildPaths(input: {
  pillars: Pillars;
  relations: readonly StructuralRelationCandidate[];
  settlements: readonly StemInteractionSettlementFact[];
  clashRootEffects?: ClashEffects;
  branchBreaks: readonly BranchBreakObservation[];
}): TongguanPath[] {
  const { pillars, relations, settlements, clashRootEffects, branchBreaks } = input;
  const monthElement = pillars.month?.branch.element ?? pillars.day?.stem.element ?? '토';
  const paths: TongguanPath[] = [];
  for (const slot of SLOTS) {
    const pillar = pillars[slot];
    if (!pillar) continue;
    const visibleStem = pillar.stem.value;
    const visible = visibleStemState(
      slot, visibleStem, pillars, relations, settlements, clashRootEffects, branchBreaks,
    );
    paths.push({
      id: pathId(slot, 'visible_stem', visibleStem),
      slot, channel: 'visible_stem', stem: visibleStem, element: pillar.stem.element,
      state: visible.state,
      visiblePositions: [slot], rootPositions: visible.rootPositions,
      seasonalPhase: seasonalElementPhase(monthElement, pillar.stem.element),
      relationIds: visible.relationIds, notes: visible.notes,
    });
    for (const hiddenStem of getHiddenStemMembership(pillar.branch.value)) {
      const root = rootState(slot, hiddenStem, relations, clashRootEffects, branchBreaks);
      paths.push({
        id: pathId(slot, 'hidden_stem', hiddenStem) + ':' + slot,
        slot, channel: 'hidden_stem', stem: hiddenStem, element: STEM_ELEMENT[hiddenStem],
        state: root.state === 'damaged' ? 'damaged' : 'hidden_only',
        visiblePositions: [], rootPositions: [slot],
        seasonalPhase: seasonalElementPhase(monthElement, STEM_ELEMENT[hiddenStem]),
        relationIds: root.relationIds,
        notes: unique([...root.notes, '지장간에 존재하지만 투출과 동일한 작용으로 보지 않습니다.']),
      });
    }
    paths.push({
      id: pathId(slot, 'branch_element', pillar.branch.value),
      slot, channel: 'branch_element', branch: pillar.branch.value,
      element: pillar.branch.element, state: 'presence_only',
      visiblePositions: [], rootPositions: [slot],
      seasonalPhase: seasonalElementPhase(monthElement, pillar.branch.element),
      relationIds: relations.filter((relation) => relationTouches(relation, slot, 'branch'))
        .map((relation) => relation.relationId),
      notes: ['지지 오행의 존재를 기록하되, 지지 오행의 존재만으로 독립적인 투출·통근 효력을 확정하지 않습니다.'],
    });
  }
  return paths;
}

function locations(path: TongguanPath): readonly PillarSlot[] {
  return unique([...path.visiblePositions, ...path.rootPositions]);
}

export function connectedExpertTongguanPaths(
  first: TongguanPath,
  second: TongguanPath,
  relations: readonly StructuralRelationCandidate[],
): boolean {
  const firstLocations = locations(first);
  const secondLocations = locations(second);
  if (firstLocations.some((left) => secondLocations.some((right) =>
    Math.abs(SLOTS.indexOf(left) - SLOTS.indexOf(right)) <= 1))) return true;
  return relations.some((relation) => {
    if (relation.kind !== 'branch_clash') return false;
    const participantSlots = relation.participants.filter((item) => item.component === 'branch')
      .map((item) => item.pillar);
    return firstLocations.some((slot) => participantSlots.includes(slot)) &&
      secondLocations.some((slot) => participantSlots.includes(slot));
  });
}

const OPPOSITION_DEFINITIONS = [
  { id: 'wood_earth', source: '목', target: '토', mediator: '화', label: '목극토·목토 대립' },
  { id: 'earth_water', source: '토', target: '수', mediator: '금', label: '토극수·토수 대립' },
  { id: 'water_fire', source: '수', target: '화', mediator: '목', label: '수극화·수화 대립' },
  { id: 'fire_metal', source: '화', target: '금', mediator: '토', label: '화극금·화금 대립' },
  { id: 'metal_wood', source: '금', target: '목', mediator: '수', label: '금극목·금목 대립' },
] as const satisfies readonly {
  id: string; source: FiveElement; target: FiveElement; mediator: FiveElement; label: string;
}[];

function buildOppositions(
  paths: readonly TongguanPath[],
  relations: readonly StructuralRelationCandidate[],
): TongguanOpposition[] {
  const visible = paths.filter((path) => path.channel === 'visible_stem');
  const branchPresence = paths.filter((path) => path.channel === 'branch_element');
  const result: TongguanOpposition[] = [];
  for (const definition of OPPOSITION_DEFINITIONS) {
    const sources = visible.filter((path) => path.element === definition.source && path.state !== 'damaged');
    const targets = visible.filter((path) => path.element === definition.target && path.state !== 'damaged');
    const confirmedPairs = sources.flatMap((source) => targets
      .filter((target) => connectedExpertTongguanPaths(source, target, relations))
      .map((target) => ({ source, target })));
    for (const pair of confirmedPairs) {
      const state = pair.source.state === 'effective' && pair.target.state === 'effective'
        ? 'confirmed' as const : 'conditional' as const;
      result.push({
        id: 'tongguan_opposition_' + definition.id + ':' + pair.source.id + ':' + pair.target.id,
        sourceElement: definition.source, targetElement: definition.target, mediatorElement: definition.mediator,
        sourcePathIds: [pair.source.id], targetPathIds: [pair.target.id], state,
        sourceStrength: elementStrengthEvidence(paths, definition.source),
        targetStrength: elementStrengthEvidence(paths, definition.target),
        relationIds: unique([...pair.source.relationIds, ...pair.target.relationIds]),
        explanation: definition.label + '에 해당하는 제어 관계가 실제 작용 경로 사이에서 관찰됩니다.',
        evidence: [
          pair.source.id + ' (' + pair.source.state + ')',
          pair.target.id + ' (' + pair.target.state + ')',
          '생극제화 관계: ' + definition.source + '이 ' + definition.target + '을 제어',
          '근거력: ' + definition.source + ' 투출 ' + elementStrengthEvidence(paths, definition.source).visibleStemCount +
            ' / 유효 통근 ' + elementStrengthEvidence(paths, definition.source).rootedVisibleCount +
            ', ' + definition.target + ' 투출 ' + elementStrengthEvidence(paths, definition.target).visibleStemCount +
            ' / 유효 통근 ' + elementStrengthEvidence(paths, definition.target).rootedVisibleCount,
        ],
      });
    }
    // A visible stem acting against an adjacent branch element is recorded as a
    // conditional opposition only. Branch-element presence is not promoted to force.
    for (const source of sources) {
      for (const target of branchPresence.filter((path) => path.element === definition.target &&
        locations(source).some((left) => locations(path).some((right) =>
          Math.abs(SLOTS.indexOf(left) - SLOTS.indexOf(right)) <= 1)))) {
        const key = 'tongguan_opposition_' + definition.id + ':' + source.id + ':' + target.id;
        if (result.some((item) => item.id === key)) continue;
        result.push({
          id: key, sourceElement: definition.source, targetElement: definition.target,
          mediatorElement: definition.mediator, sourcePathIds: [source.id], targetPathIds: [target.id],
          state: 'conditional',
          sourceStrength: elementStrengthEvidence(paths, definition.source),
          targetStrength: elementStrengthEvidence(paths, definition.target),
          relationIds: unique([...source.relationIds, ...target.relationIds]),
          explanation: definition.label + '에 해당하는 천간·지지 오행의 근접 관계가 있으나 지지 오행의 실제 세력은 별도 확인이 필요합니다.',
          evidence: [source.id, target.id, '지지 오행 존재만으로 제어 효력을 확정하지 않음'],
        });
      }
    }
  }
  return result;
}

function candidateFor(
  opposition: TongguanOpposition,
  path: TongguanPath,
  sourcePaths: readonly TongguanPath[],
  targetPaths: readonly TongguanPath[],
  relations: readonly StructuralRelationCandidate[],
  allPaths: readonly TongguanPath[],
): TongguanCandidate {
  const sourceConnection = sourcePaths.some((source) => connectedExpertTongguanPaths(source, path, relations));
  const targetConnection = targetPaths.some((target) => connectedExpertTongguanPaths(path, target, relations));
  const conditions: string[] = [
    '중간 오행의 천간 투출, 동일 글자의 통근, 계절 기세를 함께 확인',
    '통관 전후 양쪽 생화 경로와 합충 후 기능 유지 여부를 확인',
  ];
  let state: TongguanCandidate['state'];
  let explanation: string;
  if (path.state === 'damaged') {
    state = 'restricted';
    explanation = '중간 오행 경로가 합충 또는 천간합 결산에서 손상된 것으로 관찰됩니다.';
  } else if (path.state === 'hidden_only' || path.state === 'presence_only') {
    state = 'candidate_found';
    explanation = '중간 오행은 지장간 또는 지지 오행으로만 관찰되어 투출·통근과 동일한 실제 연결 작용을 확정할 수 없습니다.';
    conditions.push('중간 오행의 투출 또는 별도의 실제 작용 근거가 필요합니다.');
  } else if (path.state === 'conditional') {
    state = 'conditional';
    explanation = '중간 오행이 드러났지만 통근·합충 후 기능 또는 계절상 기세가 충분히 확정되지 않았습니다.';
  } else if (!sourceConnection || !targetConnection) {
    state = sourceConnection || targetConnection ? 'partial' : 'restricted';
    explanation = sourceConnection || targetConnection
      ? '중간 오행이 대립하는 두 기운 중 한쪽과만 연결되어 부분 통관에 그칩니다.'
      : '중간 오행은 존재하지만 대립 양쪽의 작용 경로와 연결되지 않습니다.';
  } else if (path.seasonalPhase === '死' || path.seasonalPhase === '囚') {
    state = 'conditional';
    explanation = '투출·통근은 확인되지만 월령상 기세가 약해 실제 생화 연결은 조건부입니다.';
    conditions.push('월령상 약한 기세를 보완할 실제 생조 경로가 확인되어야 합니다.');
  } else if (path.seasonalPhase === '休') {
    state = 'conditional';
    explanation = '투출·통근과 양쪽 연결은 관찰되지만 계절상 휴지 상태이므로 통관 효력을 조건부로 둡니다.';
  } else if (opposition.state !== 'confirmed') {
    state = 'conditional';
    explanation = '중간 오행의 연결은 관찰되지만 대립하는 양쪽 기운 중 적어도 한쪽의 실제 작용이 조건부입니다.';
  } else {
    state = 'established';
    explanation = '중간 오행이 투출·통근하고 월령상 왕상한 기세를 얻으며, 대립하는 두 기운과의 생화 연결이 모두 확인됩니다.';
  }
  if (!sourceConnection) conditions.push('대립의 근원 경로와 중간 오행 사이의 연결 근거가 부족합니다.');
  if (!targetConnection) conditions.push('중간 오행에서 손상 대상 경로로 이어지는 생화 연결 근거가 부족합니다.');
  return {
    id: 'tongguan_candidate_' + deterministicContentHash({ opposition: opposition.id, path: path.id, state }).slice(0, 20),
    oppositionId: opposition.id, element: path.element, pathId: path.id, pathState: path.state,
    sourceConnection, targetConnection, state, seasonalPhase: path.seasonalPhase,
    mediatorStrength: elementStrengthEvidence(allPaths, path.element),
    explanation, conditions: unique(conditions), relationIds: path.relationIds,
  };
}

function methodPathKey(path: {
  slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string;
}) {
  const channel = path.channel ?? path.component;
  const normalized = channel === 'visible_stem' ? 'stem' : channel === 'hidden_stem' ? 'branch' : channel;
  return [(path.slot ?? path.position) ?? '', normalized ?? '', path.stem].join(':');
}

function buildClaim(
  snapshotId: string,
  scenarioRef: string | undefined,
  result: Omit<TongguanUseResult, 'methodologyRef' | 'needClaim' | 'needIndex' | 'claim' | 'index'>,
) {
  const methodologyRef = METHOD;
  const sourceRefs = [...SOURCES];
  const hash = deterministicContentHash({ snapshotId, scenarioRef, result }).slice(0, 24);
  const needValue = {
    status: result.needStatus,
    oppositionCount: result.oppositions.length,
    oppositions: result.oppositions,
    requiredMethodologyQuestion: '실제 제어 관계가 있는 두 기운 사이에서 생화로 연결되는 중간 경로가 작동하는가',
    globalAssignmentAuthorized: false,
  };
  const needClaim: InterpretationClaim = {
    claimId: 'expert_tongguan_need_' + hash, schemaVersion: '1.0.0', snapshotId,
    ...(scenarioRef ? { scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' }, claimType: 'FLOW_BLOCKAGE',
    subject: 'elemental_opposition_and_flow_need', predicate: 'bounded_method_specific_judgment',
    value: needValue, methodologyRef, sourceRefs, factRefs: FACT_REFS, upstreamClaimRefs: [],
    ruleRefs: [{ ruleId: 'expert-natal-tongguan-need.' + result.needStatus, version: VERSION, evaluationId: 'expert_tongguan_need_eval_' + hash }],
    state: 'active',
  };
  const claim: InterpretationClaim = {
    claimId: 'expert_tongguan_' + hash, schemaVersion: '1.0.0', snapshotId,
    ...(scenarioRef ? { scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' }, claimType: 'TONGGUAN_MEDIATOR_USE',
    subject: 'elemental_flow_mediation', predicate: 'bounded_actual_effect_judgment',
    value: result, methodologyRef, sourceRefs, factRefs: FACT_REFS, upstreamClaimRefs: [needClaim.claimId],
    ruleRefs: [{ ruleId: 'expert-natal-tongguan-use.' + result.status, version: VERSION, evaluationId: 'expert_tongguan_eval_' + hash }],
    state: 'active',
  };
  const needIndex: EvidenceIndexEntry = {
    claimId: needClaim.claimId, factRefs: FACT_REFS, upstreamClaimRefs: [], sourceRefs, methodologyRef,
    ruleRefs: needClaim.ruleRefs.map((item) => ({ id: item.ruleId, version: item.version })),
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId, factRefs: FACT_REFS, upstreamClaimRefs: [needClaim.claimId], sourceRefs, methodologyRef,
    ruleRefs: claim.ruleRefs.map((item) => ({ id: item.ruleId, version: item.version })),
  };
  return { needClaim, needIndex, claim, index, methodologyRef };
}

export interface TongguanUseResult {
  status: TongguanStatus;
  needStatus: NeedState;
  paths: readonly TongguanPath[];
  oppositions: readonly TongguanOpposition[];
  candidates: readonly TongguanCandidate[];
  sideEffects: readonly TongguanSideEffect[];
  supportingPathIds: readonly string[];
  protectingPathIds: readonly string[];
  blockingPathIds: readonly string[];
  excessivePathIds: readonly string[];
  favorable: readonly string[];
  conditionalFavorable: readonly string[];
  unfavorable: readonly string[];
  conditionalUnfavorable: readonly string[];
  holds: readonly string[];
  globalAssignmentAuthorized: false;
  researchOnly: true;
  methodologyRef: typeof METHOD;
  needClaim: InterpretationClaim;
  needIndex: EvidenceIndexEntry;
  claim: InterpretationClaim;
  index: EvidenceIndexEntry;
}

export function judgeExpertNatalTongguanUse(input: {
  snapshotId: string;
  scenarioRef?: string;
  pillars: Pillars;
  relations?: readonly StructuralRelationCandidate[];
  stemSettlements?: readonly StemInteractionSettlementFact[];
  clashRootEffects?: ClashEffects;
  branchBreaks?: readonly BranchBreakObservation[];
}) {
  const relations = input.relations ?? [];
  const settlements = input.stemSettlements ?? [];
  const branchBreaks = input.branchBreaks ?? [];
  const complete = SLOTS.every((slot) => input.pillars[slot] !== undefined);
  const holds: string[] = [];
  if (!complete) {
    holds.push('네 기둥이 모두 확정되지 않아 대립 구조와 통관 효력을 유보합니다.');
  }
  const paths = complete ? buildPaths({
    pillars: input.pillars, relations, settlements,
    ...(input.clashRootEffects ? { clashRootEffects: input.clashRootEffects } : {}),
    branchBreaks,
  }) : [];
  const oppositions = complete ? buildOppositions(paths, relations) : [];
  const needStatus: NeedState = !complete ? 'withheld'
    : !oppositions.length ? 'not_required'
      : oppositions.some((item) => item.state === 'confirmed') ? 'confirmed' : 'conditional';
  const candidates: TongguanCandidate[] = [];
  const sideEffects: TongguanSideEffect[] = [];
  const visible = paths.filter((path) => path.channel === 'visible_stem');
  for (const opposition of oppositions) {
    const sourcePaths = visible.filter((path) => opposition.sourcePathIds.includes(path.id));
    const targetPaths = visible.filter((path) => opposition.targetPathIds.includes(path.id));
    const mediatorPaths = paths.filter((path) => path.element === opposition.mediatorElement);
    if (!mediatorPaths.length) {
      holds.push(opposition.mediatorElement + ' 중간 오행의 작용 경로가 없어 통관 후보를 찾지 못했습니다.');
    }
    for (const path of mediatorPaths) {
      candidates.push(candidateFor(opposition, path, sourcePaths, targetPaths, relations, paths));
    }
  }
  const established = candidates.filter((candidate) => candidate.state === 'established');
  for (const candidate of established) {
    const mediator = paths.find((path) => path.id === candidate.pathId);
    if (!mediator) continue;
    const opposition = oppositions.find((item) => item.id === candidate.oppositionId);
    const originalTargets = new Set(opposition?.targetPathIds ?? []);
    const secondary = visible.filter((path) => path.id !== candidate.pathId &&
      !originalTargets.has(path.id) && path.state === 'effective' &&
      CONTROLS[mediator.element] === path.element && connectedExpertTongguanPaths(mediator, path, relations));
    for (const affected of secondary) {
      sideEffects.push({
        id: 'tongguan_side_effect_' + deterministicContentHash({ mediator: mediator.id, affected: affected.id }).slice(0, 18),
        kind: 'secondary_control_pressure', mediatorPathId: mediator.id, affectedPathId: affected.id,
        state: 'confirmed',
        explanation: '통관 중간 오행이 다른 실제 작용 경로를 제어하는 별도 관계가 함께 관찰됩니다. 통관 성립과 이 부수 작용의 유불리는 분리해 판단해야 합니다.',
        factRefs: ['pillars.' + mediator.slot + '.stem', 'pillars.' + affected.slot + '.stem'],
      });
    }
  }
  const mediatorCounts = new Map<FiveElement, number>();
  for (const candidate of established) mediatorCounts.set(candidate.element, (mediatorCounts.get(candidate.element) ?? 0) + 1);
  for (const [element, count] of mediatorCounts) {
    if (count > 1) {
      const path = paths.find((item) => item.element === element && item.channel === 'visible_stem' && item.state === 'effective');
      if (path) sideEffects.push({
        id: 'tongguan_overconcentration_' + element,
        kind: 'mediator_overconcentration', mediatorPathId: path.id, state: 'conditional',
        explanation: '하나의 중간 오행이 복수 대립을 동시에 연결합니다. 연결 범위가 넓어지는 이점과 함께 해당 오행의 과집중·다른 관계 부담을 별도로 검토해야 합니다.',
        factRefs: ['pillars.' + path.slot + '.stem', ...path.rootPositions.map((slot) => 'derivedFacts.hiddenStems.' + slot)],
      });
    }
  }
  const sourcePathIds = new Set(oppositions.flatMap((opposition) => opposition.sourcePathIds));
  const supportingPathIds = unique(established.flatMap((candidate) => {
    const mediator = paths.find((path) => path.id === candidate.pathId);
    if (!mediator) return [];
    return visible.filter((path) => path.id !== candidate.pathId && !sourcePathIds.has(path.id) &&
      path.state === 'effective' && GENERATES[path.element] === mediator.element &&
      connectedExpertTongguanPaths(path, mediator, relations)).map((path) => path.id);
  }));
  const blockingPathIds = unique(candidates.flatMap((candidate) => {
    const mediator = paths.find((path) => path.id === candidate.pathId);
    if (!mediator) return [];
    return paths.filter((path) => path.channel !== 'branch_element' &&
      CONTROLS[path.element] === mediator.element && connectedExpertTongguanPaths(path, mediator, relations)).map((path) => path.id);
  }));
  const protectingPathIds = unique(blockingPathIds.flatMap((id) => {
    const blocker = paths.find((path) => path.id === id);
    if (!blocker) return [];
    return visible.filter((path) => path.state === 'effective' &&
      CONTROLS[path.element] === blocker.element && connectedExpertTongguanPaths(path, blocker, relations)).map((path) => path.id);
  }));
  const excessivePathIds = unique(candidates.filter((candidate) =>
    candidate.state === 'established' && candidate.seasonalPhase === '旺')
    .map((candidate) => candidate.pathId)
    .filter((id) => (paths.find((path) => path.id === id)?.state === 'effective') &&
      visible.filter((path) => path.element === paths.find((entry) => entry.id === id)?.element &&
        path.state === 'effective').length > 1));
  const favorable = unique(established.filter((candidate) =>
    !sideEffects.some((risk) => risk.state === 'confirmed' && risk.mediatorPathId === candidate.pathId))
    .map((candidate) => candidate.pathId));
  const conditionalFavorable = unique(candidates.filter((candidate) =>
    ['candidate_found', 'conditional', 'partial'].includes(candidate.state)).map((candidate) => candidate.pathId));
  const unfavorable = unique(blockingPathIds.filter((id) =>
    paths.find((path) => path.id === id)?.state === 'effective'));
  const conditionalUnfavorable = unique(blockingPathIds.filter((id) =>
    paths.find((path) => path.id === id)?.state !== 'effective'));
  let status: TongguanStatus;
  if (!complete) status = 'withheld';
  else if (!oppositions.length) status = 'not_required';
  else if (sideEffects.some((risk) => risk.state === 'confirmed')) status = 'side_effect';
  else if (established.length) status = 'established';
  else if (candidates.some((candidate) => candidate.state === 'partial')) status = 'partial';
  else if (candidates.some((candidate) => candidate.state === 'conditional')) status = 'conditional';
  else if (candidates.some((candidate) => candidate.state === 'restricted')) status = 'restricted';
  else if (candidates.some((candidate) => candidate.state === 'candidate_found')) status = 'candidate_found';
  else status = 'failed';
  if (needStatus === 'conditional') holds.push('대립 후보는 관찰되지만 양쪽 기운의 실제 작용이 모두 확정되지 않았습니다.');
  if (needStatus === 'not_required') holds.push('실제 제어 관계가 있는 대립 구조를 확인하지 못했습니다. 오행이 함께 있다는 이유만으로 통관을 요구하지 않습니다.');
  if (candidates.some((candidate) => candidate.state === 'candidate_found')) holds.push('중간 오행이 지장간 또는 지지 오행에만 존재하여 실제 통관 효력은 확정하지 않습니다.');
  if (candidates.some((candidate) => candidate.state === 'partial')) holds.push('중간 오행이 대립 양쪽 중 한쪽에만 연결되어 부분 통관으로 제한합니다.');
  if (candidates.some((candidate) => candidate.state === 'restricted')) holds.push('중간 오행의 통근·합충·관계 연결이 제한되어 통관 효력을 확정하지 않습니다.');
  if (candidates.some((candidate) => candidate.state === 'conditional')) holds.push('중간 오행의 계절 기세 또는 양쪽 생화 경로가 조건부입니다.');
  if (status === 'failed') holds.push('통관이 필요한 대립은 확인됐지만 명식 안에서 연결 가능한 중간 오행 경로를 찾지 못했습니다.');
  if (sideEffects.length) holds.push('통관 후보가 다른 작용 경로에 미치는 부수 영향 또는 과집중 가능성을 별도로 검토해야 합니다.');
  if (needStatus === 'confirmed' && status === 'established') holds.push('중간 오행의 투출·통근과 양쪽 생화 연결이 확인됐습니다. 명식 전체의 균형이나 최종 용신은 별도 판정입니다.');
  const result = {
    status, needStatus, paths, oppositions, candidates, sideEffects,
    supportingPathIds, protectingPathIds, blockingPathIds, excessivePathIds,
    favorable, conditionalFavorable, unfavorable, conditionalUnfavorable,
    holds: unique(holds),
    globalAssignmentAuthorized: false as const,
    researchOnly: true as const,
  };
  const built = buildClaim(input.snapshotId, input.scenarioRef, result);
  return { ...result, ...built };
}

export function compareExpertNatalTongguanMethods(
  tongguan: ReturnType<typeof judgeExpertNatalTongguanUse>,
  geju: GejuUse,
  fuyi: FuyiUse,
  tiaohou: TiaohouUse,
  bingyak: BingyakUse,
) {
  const tongguanEstablished = new Set(tongguan.candidates
    .filter((candidate) => candidate.state === 'established')
    .map((candidate) => candidate.pathId));
  const tongguanConditional = new Set(tongguan.candidates
    .filter((candidate) => candidate.state !== 'established')
    .map((candidate) => candidate.pathId));
  const bad = new Map<string, { method: string; path: string; element: FiveElement; state: 'confirmed' | 'conditional'; reason: string }>();
  const coexisting = new Map<string, { method: string; path: string; element: FiveElement; reason: string }>();
  const addBad = (method: string, pathIdValue: string, state: 'confirmed' | 'conditional', reason: string) => {
    const path = tongguan.paths.find((item) => item.id === pathIdValue);
    if (!path?.stem) return;
    const key = [method, pathIdValue, state].join(':');
    bad.set(key, { method, path: pathIdValue, element: path.element, state, reason });
  };
  const compare = (
    method: string,
    required: readonly { slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string }[],
    unfavorable: readonly { slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string }[],
    conditionalUnfavorable: readonly { slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string }[],
    methodStatus: string,
  ) => {
    for (const path of tongguan.paths.filter((item) =>
      tongguanEstablished.has(item.id) || tongguanConditional.has(item.id))) {
      if (!path.stem) continue;
      const key = methodPathKey({ slot: path.slot, channel: path.channel, stem: path.stem });
      const requiredSame = required.some((item) => methodPathKey(item) === key);
      const unfavorableSame = unfavorable.some((item) => methodPathKey(item) === key);
      const conditionalBadSame = conditionalUnfavorable.some((item) => methodPathKey(item) === key);
      if (unfavorableSame) {
        addBad(method, path.id,
          tongguanEstablished.has(path.id) && methodStatus !== 'withheld' ? 'confirmed' : 'conditional',
          '통관에서는 중간 경로로 사용하지만 ' + method + '에서는 동일 위치·글자의 불리한 작용이 기록됩니다.');
      } else if (conditionalBadSame) {
        addBad(method, path.id, 'conditional',
          '통관 후보 경로와 ' + method + '의 조건부 불리 경로가 같은 위치에서 겹칩니다. 실제 상반 여부는 유보합니다.');
      } else if (requiredSame) {
        const coexistingKey = [method, path.id].join(':');
        coexisting.set(coexistingKey, {
          method, path: path.id, element: path.element,
          reason: '동일 경로가 통관과 ' + method + ' 양쪽에서 기능 경로로 사용됩니다. 반대 작용 근거가 없어 공존으로 기록합니다.',
        });
      }
    }
  };
  compare('geju', [...geju.functionalUse, ...geju.conditionalUse].map((item) => item.path),
    geju.unfavorable, [], geju.status);
  compare('fuyi', [...fuyi.functionalUse, ...fuyi.conditionalUse].map((item) => item.path),
    fuyi.unfavorable, fuyi.conditionalUnfavorable, fuyi.status);
  const tiaohouRequired = [...tiaohou.routes, ...tiaohou.supporting].flatMap((route) =>
    route.paths.map((path) => ({ position: path.position, component: path.component, stem: route.stem })));
  const tiaohouBad = tiaohou.unfavorable.flatMap((route) =>
    (route.paths ?? []).map((path) => ({ position: path.position, component: path.component, stem: route.stem })));
  const tiaohouConditionalBad = tiaohou.conditionalUnfavorable.flatMap((route) =>
    (route.paths ?? []).map((path) => ({ position: path.position, component: path.component, stem: route.stem })));
  compare('tiaohou', tiaohouRequired, tiaohouBad, tiaohouConditionalBad, tiaohou.status);
  const bingyakPaths = (diseaseState: 'confirmed' | 'conditional') => bingyak.diseases
    .filter((disease) => disease.state === diseaseState)
    .flatMap((disease) => disease.sourcePathIds.map((id) => bingyak.paths.find((path) => path.id === id))
      .filter((path): path is (typeof bingyak.paths)[number] => path !== undefined)
      .map((path) => ({ slot: path.slot, channel: path.channel === 'visible_stem' ? 'stem' : 'branch', stem: path.stem })));
  const bingyakRequired = bingyak.medicines.flatMap((medicine) =>
    medicine.pathIds.map((id) => bingyak.paths.find((path) => path.id === id))
      .filter((path): path is (typeof bingyak.paths)[number] => path !== undefined)
      .map((path) => ({ slot: path.slot, channel: path.channel === 'visible_stem' ? 'stem' : 'branch', stem: path.stem })),
  );
  compare('bingyak', bingyakRequired, bingyakPaths('confirmed'), bingyakPaths('conditional'), bingyak.status);
  const conflicts = [...bad.values()];
  const result = {
    status: conflicts.some((item) => item.state === 'confirmed') ? 'local_conflict_unresolved' as const
      : conflicts.length ? 'conditional_conflict' as const
        : tongguanEstablished.size || tongguanConditional.size ? 'parallel_methods' as const : 'insufficient_evidence' as const,
    conflicts,
    coexistingPaths: [...coexisting.values()],
    gejuClaimId: geju.claim.claimId, fuyiClaimId: fuyi.claim.claimId,
    tiaohouClaimId: tiaohou.claim.claimId, bingyakClaimId: bingyak.claim.claimId,
    tongguanClaimId: tongguan.claim.claimId,
    forceSingleWinner: false as const, globalPriorityAuthorized: false as const,
  };
  const methodologyRef = METHOD;
  const sourceRefs = unique([...SOURCES, ...geju.index.sourceRefs, ...fuyi.index.sourceRefs,
    ...tiaohou.index.sourceRefs, ...bingyak.index.sourceRefs]);
  const upstreamClaimRefs = [tongguan.claim.claimId, geju.claim.claimId, fuyi.claim.claimId,
    tiaohou.claim.claimId, bingyak.claim.claimId];
  const hash = deterministicContentHash(result).slice(0, 24);
  const claim: InterpretationClaim = {
    claimId: 'expert_tongguan_method_comparison_' + hash, schemaVersion: '1.0.0',
    snapshotId: tongguan.claim.snapshotId,
    ...(tongguan.claim.scenarioRef ? { scenarioRef: tongguan.claim.scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' }, claimType: 'TONGGUAN_METHOD_COMPARISON',
    subject: 'methodology_conflict', predicate: 'bounded_cross_method_comparison',
    value: result, methodologyRef, sourceRefs, factRefs: FACT_REFS, upstreamClaimRefs,
    ruleRefs: [{ ruleId: 'expert-natal-tongguan-method-comparison.' + result.status, version: VERSION,
      evaluationId: 'expert_tongguan_comparison_eval_' + hash }],
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId, factRefs: FACT_REFS, sourceRefs, upstreamClaimRefs, methodologyRef,
    ruleRefs: claim.ruleRefs.map((item) => ({ id: item.ruleId, version: item.version })),
  };
  return { ...result, claim, index };
}
