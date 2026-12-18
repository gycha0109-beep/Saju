import type {
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StemInteractionSettlementFact,
  StructuralRelationCandidate,
} from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import { deterministicContentHash } from './rule-registry.js';
import type { assessNatalClashRootEffects } from './natal-clash-root-effect.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];
const ELEMENTS = ['목', '화', '토', '금', '수'] as const satisfies readonly FiveElement[];
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};
const METHOD = { id: 'M-BINGYAK-STRUCTURAL', version: '0.1.0-research' } as const;
const VERSION = '1.0.0-research';
const SOURCES = [
  INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
  'SRC-METHOD-DITIANSUI-CHANWEI-MODERN-READING',
] as const;
const FACT_REFS = [
  'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
  'pillars.month.branch', 'pillars.day.stem', 'derivedFacts.hiddenStems',
  'derivedFacts.structuralRelations', 'derivedFacts.stemInteractionSettlements',
];

type Pillars = Readonly<Record<PillarSlot, PillarFact | undefined>>;
type ClashEffects = ReturnType<typeof assessNatalClashRootEffects>;
type PathState = 'effective' | 'conditional' | 'damaged' | 'hidden_only';
type PathChannel = 'visible_stem' | 'hidden_stem';
type Role = 'peer' | 'resource' | 'output' | 'wealth' | 'officer';
type DiseaseKind = 'control_pressure' | 'concentration_pressure' | 'flow_blockage' | 'compound_pressure';
type DiseaseState = 'confirmed' | 'conditional' | 'withheld';
type DiseasePriority = 'primary' | 'secondary' | 'conditional';
type MedicineAction = 'control_source' | 'drain_source' | 'mediate_flow' | 'support_target' | 'control_blocker';
type MedicineState = 'effective' | 'partial' | 'constrained' | 'missing' | 'excessive' | 'withheld';
type RelationshipState =
  | 'no_disease_observed'
  | 'disease_uncertain'
  | 'medicine_missing'
  | 'medicine_constrained'
  | 'partially_resolved'
  | 'resolved'
  | 'overcorrected'
  | 'complex'
  | 'withheld';

export interface BingyakPath {
  id: string;
  slot: PillarSlot;
  channel: PathChannel;
  stem: HeavenlyStem;
  element: FiveElement;
  role: Role;
  state: PathState;
  visiblePositions: readonly PillarSlot[];
  rootPositions: readonly PillarSlot[];
  seasonalPhase: ReturnType<typeof seasonalElementPhase>;
  relationIds: readonly string[];
  notes: readonly string[];
}

export interface BingyakDisease {
  id: string;
  kind: DiseaseKind;
  priority: DiseasePriority;
  state: DiseaseState;
  sourceElement: FiveElement;
  targetElement: FiveElement;
  sourcePathIds: readonly string[];
  targetPathIds: readonly string[];
  blockerElement?: FiveElement;
  blockerPathIds: readonly string[];
  relationIds: readonly string[];
  cause: string;
  affectedScope: string;
  evidence: readonly string[];
}

export interface BingyakMedicineRoute {
  id: string;
  action: MedicineAction;
  element: FiveElement;
  state: MedicineState;
  diseaseIds: readonly string[];
  pathIds: readonly string[];
  blockerPathIds: readonly string[];
  sideEffects: readonly string[];
  explanation: string;
  conditions: readonly string[];
}

export interface BingyakUseResult {
  status: RelationshipState;
  monthCommandElement?: FiveElement;
  paths: readonly BingyakPath[];
  diseases: readonly BingyakDisease[];
  medicines: readonly BingyakMedicineRoute[];
  resolvedDiseaseIds: readonly string[];
  unresolvedDiseaseIds: readonly string[];
  favorable: readonly FiveElement[];
  conditionalFavorable: readonly FiveElement[];
  unfavorable: readonly FiveElement[];
  conditionalUnfavorable: readonly FiveElement[];
  postResolutionRisks: readonly string[];
  holds: readonly string[];
  globalAssignmentAuthorized: false;
  researchOnly: true;
  methodologyRef: typeof METHOD;
  claim: InterpretationClaim;
  index: EvidenceIndexEntry;
}

interface BranchBreakObservation {
  relationId: string;
  participants: readonly { pillar: PillarSlot; branch: EarthlyBranch }[];
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}
function pathId(slot: PillarSlot, channel: PathChannel, stem: HeavenlyStem): string {
  return slot + ':' + channel + ':' + stem;
}
function elementOfStem(stem: HeavenlyStem): FiveElement {
  if (stem === '갑' || stem === '을') return '목';
  if (stem === '병' || stem === '정') return '화';
  if (stem === '무' || stem === '기') return '토';
  if (stem === '경' || stem === '신') return '금';
  return '수';
}
function roleOf(day: FiveElement, element: FiveElement): Role {
  if (day === element) return 'peer';
  if (GENERATES[element] === day) return 'resource';
  if (GENERATES[day] === element) return 'output';
  if (CONTROLS[day] === element) return 'wealth';
  return 'officer';
}
function adjacent(left: PillarSlot, right: PillarSlot): boolean {
  return Math.abs(SLOTS.indexOf(left) - SLOTS.indexOf(right)) <= 1;
}
function relationParticipants(relation: StructuralRelationCandidate, slot: PillarSlot, component: 'stem' | 'branch') {
  return relation.participants.some((participant) => participant.pillar === slot && participant.component === component);
}

function rootState(
  slot: PillarSlot,
  stem: HeavenlyStem,
  pillars: Pillars,
  relations: readonly StructuralRelationCandidate[],
  clashRootEffects: ClashEffects | undefined,
) {
  const branch = pillars[slot]?.branch.value;
  if (!branch) return { state: 'conditional' as const, relationIds: [] as string[], notes: ['해당 위치의 지지 정보가 없습니다.'] };
  const clashes = relations.filter((relation) => relation.kind === 'branch_clash' && relationParticipants(relation, slot, 'branch'));
  if (!clashes.length) return { state: 'effective' as const, relationIds: [] as string[], notes: [] as string[] };
  const effects = clashes.map((relation) => {
    const effect = clashRootEffects?.effects.find((item) => item.root === slot && item.rootStems.includes(stem));
    return { relationId: relation.relationId, status: effect?.verdict.status ?? 'withheld' };
  });
  if (effects.some((item) => item.status === 'damaged')) {
    return { state: 'damaged' as const, relationIds: effects.map((item) => item.relationId), notes: ['충의 국소 근 결산에서 이 글자의 뿌리 손상이 확인되었습니다.'] };
  }
  if (effects.every((item) => item.status === 'preserved')) {
    return { state: 'effective' as const, relationIds: effects.map((item) => item.relationId), notes: ['충의 국소 근 결산에서 이 글자의 뿌리 보존이 확인되었습니다.'] };
  }
  return { state: 'conditional' as const, relationIds: effects.map((item) => item.relationId), notes: ['충은 확인되지만 이 글자의 뿌리가 유지되는지는 유보합니다.'] };
}

function stemState(
  slot: PillarSlot,
  stem: HeavenlyStem,
  relations: readonly StructuralRelationCandidate[],
  settlements: readonly StemInteractionSettlementFact[],
) {
  const combinations = relations.filter((relation) =>
    relation.kind === 'stem_five_combination' && relation.participants.some((participant) =>
      participant.pillar === slot && participant.component === 'stem' && participant.value === stem));
  if (!combinations.length) return { state: 'effective' as const, relationIds: [] as string[], notes: [] as string[] };
  const results = combinations.map((relation) => {
    const settlement = settlements.find((item) => item.relationId === relation.relationId);
    if (!settlement) return { relationId: relation.relationId, state: 'conditional' as const };
    const participant = [settlement.participants.controller, settlement.participants.controlled]
      .find((item) => item.pillar === slot && item.stem === stem);
    const state = participant?.functionState;
    return {
      relationId: relation.relationId,
      state: state === 'impaired' ? 'damaged' as const : state === 'constrained' ? 'conditional' as const : 'effective' as const,
    };
  });
  const state = results.some((item) => item.state === 'damaged') ? 'damaged'
    : results.some((item) => item.state === 'conditional') ? 'conditional' : 'effective';
  return {
    state,
    relationIds: results.map((item) => item.relationId),
    notes: [state === 'damaged' ? '천간 오합 결산에서 이 글자의 기능 손상이 확인되었습니다.'
      : state === 'conditional' ? '천간 오합 후보가 있으나 기능 결산이 불완전합니다.'
        : '천간 오합 후 기능 보존이 확인되었습니다.'],
  };
}

function buildPaths(input: {
  pillars: Pillars;
  relations: readonly StructuralRelationCandidate[];
  settlements: readonly StemInteractionSettlementFact[];
  clashRootEffects?: ClashEffects;
  branchBreaks: readonly BranchBreakObservation[];
}): BingyakPath[] {
  const { pillars, relations, settlements, clashRootEffects, branchBreaks } = input;
  const day = pillars.day?.stem.element;
  const month = pillars.month?.branch.element;
  if (!day || !month) return [];
  const paths: BingyakPath[] = [];
  for (const slot of SLOTS) {
    const pillar = pillars[slot];
    if (!pillar) continue;
    const stem = pillar.stem.value;
    const visibleRoots = SLOTS.filter((rootSlot) =>
      pillars[rootSlot] && getHiddenStemMembership(pillars[rootSlot]!.branch.value).includes(stem));
    const visibleRootStates = visibleRoots.map((rootSlot) =>
      rootState(rootSlot, stem, pillars, relations, clashRootEffects));
    const stemEffect = stemState(slot, stem, relations, settlements);
    const visibleState: PathState = stemEffect.state === 'damaged' ||
      (visibleRoots.length > 0 && visibleRootStates.length > 0 && visibleRootStates.every((root) => root.state === 'damaged'))
      ? 'damaged'
      : stemEffect.state === 'effective' && visibleRootStates.some((root) => root.state === 'effective')
        ? 'effective' : 'conditional';
    const visibleRelations = unique([
      ...stemEffect.relationIds,
      ...visibleRootStates.flatMap((root) => root.relationIds),
      ...relations.filter((relation) => relationParticipants(relation, slot, 'stem')).map((relation) => relation.relationId),
    ]);
    const visibleNotes = unique([
      ...stemEffect.notes,
      ...visibleRootStates.flatMap((root) => root.notes),
      ...(visibleRoots.length ? [] : ['천간은 드러났지만 네 지지에서 같은 글자의 통근을 확인하지 못했습니다.']),
      ...branchBreaks.filter((item) => item.participants.some((participant) => participant.pillar === slot))
        .map(() => '출처가 확인된 파살 관계는 기록하되 보편적인 뿌리 손상으로 확대하지 않습니다.'),
    ]);
    paths.push({
      id: pathId(slot, 'visible_stem', stem),
      slot, channel: 'visible_stem', stem, element: pillar.stem.element,
      role: roleOf(day, pillar.stem.element), state: visibleState,
      visiblePositions: [slot], rootPositions: visibleRoots,
      seasonalPhase: seasonalElementPhase(month, pillar.stem.element),
      relationIds: visibleRelations, notes: visibleNotes,
    });

    for (const hiddenStem of getHiddenStemMembership(pillar.branch.value)) {
      const hiddenRoot = rootState(slot, hiddenStem, pillars, relations, clashRootEffects);
      const state: PathState = hiddenRoot.state === 'damaged' ? 'damaged' : 'hidden_only';
      paths.push({
        id: pathId(slot, 'hidden_stem', hiddenStem),
        slot, channel: 'hidden_stem', stem: hiddenStem,
        element: elementOfStem(hiddenStem),
        role: roleOf(day, elementOfStem(hiddenStem)),
        state, visiblePositions: [], rootPositions: [slot],
        seasonalPhase: seasonalElementPhase(month, elementOfStem(hiddenStem)),
        relationIds: hiddenRoot.relationIds,
        notes: unique([...hiddenRoot.notes, '지장간 존재만으로 본기·중기·여기의 작용 우선순위를 추정하지 않습니다.']),
      });
    }
  }
  return paths;
}

function controlElement(target: FiveElement): FiveElement {
  return ELEMENTS.find((element) => CONTROLS[element] === target)!;
}
function sourceMedicineCandidates(disease: Pick<BingyakDisease, 'sourceElement' | 'targetElement' | 'blockerElement'>) {
  const candidates: { action: MedicineAction; element: FiveElement; explanation: string }[] = [
    { action: 'control_source', element: controlElement(disease.sourceElement), explanation: '병의 근원이 되는 기운을 직접 제어하는 작용' },
    { action: 'drain_source', element: GENERATES[disease.sourceElement], explanation: '병의 근원에서 생겨나는 방향으로 기운을 설기하는 작용' },
    { action: 'support_target', element: ELEMENTS.find((element) => GENERATES[element] === disease.targetElement)!,
      explanation: '손상되거나 억제된 대상 기운을 생조하는 작용' },
  ];
  if (GENERATES[GENERATES[disease.sourceElement]] === disease.targetElement) {
    candidates.push({
      action: 'mediate_flow',
      element: GENERATES[disease.sourceElement],
      explanation: '상극하는 두 기운 사이에서 상생 경로를 연결하는 작용',
    });
  }
  if (disease.blockerElement) {
    candidates.push({
      action: 'control_blocker',
      element: controlElement(disease.blockerElement),
      explanation: '막힌 흐름을 가로막는 제어 기운을 다시 제어하는 작용',
    });
  }
  return candidates;
}

export function deriveExpertNatalBingyakMedicineCandidates(disease: Pick<BingyakDisease, 'sourceElement' | 'targetElement' | 'blockerElement'>) {
  return sourceMedicineCandidates(disease);
}

function buildDiseases(paths: readonly BingyakPath[], monthCommandElement: FiveElement): BingyakDisease[] {
  const candidates: BingyakDisease[] = [];
  const active = paths.filter((path) => path.state === 'effective');
  const vulnerable = paths.filter((path) => path.state === 'conditional' || path.state === 'damaged' || path.state === 'hidden_only');
  for (const source of active) {
    for (const target of vulnerable) {
      if (source.element === target.element || CONTROLS[source.element] !== target.element) continue;
      const sourceAnchored = source.slot === 'month' || source.element === monthCommandElement;
      const targetDamaged = target.state === 'damaged';
      if (!targetDamaged && !sourceAnchored && source.seasonalPhase !== '旺' && source.seasonalPhase !== '相') continue;
      const sameElementRoutes = active.filter((path) => path.element === source.element && path.id !== source.id);
      const kind: DiseaseKind = sourceAnchored && sameElementRoutes.length > 0
        ? 'concentration_pressure' : 'control_pressure';
      const relationIds = unique([...source.relationIds, ...target.relationIds]);
      const id = [kind, source.id, target.id].join(':');
      candidates.push({
        id, kind,
        priority: sourceAnchored || targetDamaged || relationIds.length ? 'primary' : 'secondary',
        state: targetDamaged ? 'confirmed' : 'conditional',
        sourceElement: source.element, targetElement: target.element,
        sourcePathIds: [source.id], targetPathIds: [target.id],
        blockerPathIds: [], relationIds,
        cause: source.element + '이 ' + target.element + '을 제어하며, 대상 경로의 유지·통근 또는 노출이 제한됩니다.',
        affectedScope: target.slot + ' ' + target.channel + ' 경로',
        evidence: unique([
          source.slot + '의 ' + source.element + ' 경로가 실제 작용 중',
          target.slot + '의 ' + target.element + ' 경로 상태: ' + target.state,
          sourceAnchored ? '월령 또는 월령 오행과 연결된 근거가 있음' : '월령 직접 근거 없이 계절 기세로만 관찰',
          ...relationIds,
        ]),
      });
    }
  }

  for (const source of active) {
    const targetElement = GENERATES[source.element];
    const targets = vulnerable.filter((path) => path.element === targetElement);
    for (const target of targets) {
      const blockers = active.filter((path) => path.element !== source.element && CONTROLS[path.element] === targetElement);
      if (!blockers.length) continue;
      for (const blocker of blockers) {
        const relationIds = unique([...source.relationIds, ...target.relationIds, ...blocker.relationIds]);
        const id = ['flow_blockage', source.id, target.id, blocker.id].join(':');
        if (candidates.some((candidate) => candidate.id === id)) continue;
        candidates.push({
          id, kind: 'flow_blockage',
          priority: blocker.slot === 'month' || target.state === 'damaged' ? 'primary' : 'secondary',
          state: target.state === 'damaged' ? 'confirmed' : 'conditional',
          sourceElement: source.element, targetElement,
          sourcePathIds: [source.id], targetPathIds: [target.id],
          blockerElement: blocker.element, blockerPathIds: [blocker.id],
          relationIds,
          cause: source.element + '에서 생겨나는 ' + targetElement + '의 흐름이 ' + blocker.element + '의 제어를 받아 대상 위치에 도달하지 못할 가능성이 있습니다.',
          affectedScope: target.slot + ' ' + target.channel + ' 경로',
          evidence: unique([
            source.element + '에서 ' + targetElement + '으로 이어지는 상생 관계',
            blocker.element + '이 ' + targetElement + '을 제어하는 관계',
            target.slot + '의 대상 경로 상태: ' + target.state,
            ...relationIds,
          ]),
        });
      }
    }
  }
  const targetGroups = new Map<string, BingyakDisease[]>();
  for (const disease of candidates) {
    const key = disease.targetPathIds.join('|');
    targetGroups.set(key, [...(targetGroups.get(key) ?? []), disease]);
  }
  for (const group of targetGroups.values()) {
    if (group.length < 2) continue;
    for (const disease of group) {
      if (disease.kind === 'control_pressure' || disease.kind === 'concentration_pressure') {
        disease.kind = 'compound_pressure';
        disease.evidence = [...disease.evidence, '동일 대상에 복수의 제어·차단 경로가 겹칩니다.'];
      }
    }
  }
  return candidates.sort((left, right) =>
    (left.priority === 'primary' ? 0 : 1) - (right.priority === 'primary' ? 0 : 1) ||
    (left.state === 'confirmed' ? 0 : 1) - (right.state === 'confirmed' ? 0 : 1));
}

function buildMedicines(
  diseases: readonly BingyakDisease[],
  paths: readonly BingyakPath[],
): BingyakMedicineRoute[] {
  const grouped = new Map<string, {
    action: MedicineAction; element: FiveElement; diseaseIds: string[]; explanation: string;
  }>();
  for (const disease of diseases) {
    for (const candidate of sourceMedicineCandidates(disease)) {
      const key = candidate.action + ':' + candidate.element;
      const group = grouped.get(key) ?? {
        action: candidate.action, element: candidate.element, diseaseIds: [], explanation: candidate.explanation,
      };
      group.diseaseIds.push(disease.id);
      grouped.set(key, group);
    }
  }
  const routes: BingyakMedicineRoute[] = [];
  for (const candidate of grouped.values()) {
    const medicinePaths = paths.filter((path) => path.element === candidate.element);
    const effectivePaths = medicinePaths.filter((path) => path.state === 'effective');
    const blockers = paths.filter((path) =>
      path.state === 'effective' && path.element !== candidate.element && CONTROLS[path.element] === candidate.element);
    const relatedDiseases = diseases.filter((disease) => candidate.diseaseIds.includes(disease.id));
    const sideEffects = diseases.filter((disease) =>
      !candidate.diseaseIds.includes(disease.id) &&
      (disease.sourceElement === GENERATES[candidate.element] ||
        disease.targetElement === candidate.element ||
        CONTROLS[candidate.element] === disease.targetElement));
    const connected = effectivePaths.some((path) =>
      relatedDiseases.some((disease) =>
        [...disease.sourcePathIds, ...disease.targetPathIds, ...disease.blockerPathIds]
          .some((id) => {
            const target = paths.find((item) => item.id === id);
            return target !== undefined && (target.slot === path.slot || adjacent(target.slot, path.slot));
          })));
    const medicineDominant = effectivePaths.some((path) =>
      path.slot === 'month' || path.seasonalPhase === '旺' || path.seasonalPhase === '相');
    let state: MedicineState;
    if (!medicinePaths.length) state = 'missing';
    else if (!effectivePaths.length) state = 'constrained';
    else if (medicineDominant && sideEffects.some((disease) => disease.state === 'confirmed') &&
      relatedDiseases.some((disease) => disease.state === 'confirmed') && candidate.action === 'control_source') state = 'excessive';
    else if (blockers.length || !connected) state = 'constrained';
    else if (sideEffects.length) state = 'partial';
    else state = 'effective';
    const conditions = [
      '해당 오행의 존재와 별개로 실제 투출·통근 및 합충 후 기능을 확인',
      '약의 작용이 병의 발생 위치까지 연결되는지 확인',
      '약이 다른 병을 새로 만들거나 기존 문제를 악화시키는지 확인',
    ];
    if (!medicinePaths.length) conditions.push('명식에서 이 약의 작용 경로를 찾지 못했습니다.');
    if (medicinePaths.some((path) => path.state === 'hidden_only')) conditions.push('약 후보가 지장간에만 있어 실제 발현은 조건부입니다.');
    if (blockers.length) conditions.push('약의 작용을 제어하는 다른 실제 경로가 있습니다.');
    if (!connected) conditions.push('약의 실제 작용 위치와 병의 대상 위치가 연결되는지 추가 확인이 필요합니다.');
    if (sideEffects.length) conditions.push('약의 작용이 다른 병의 근원 또는 대상과 충돌할 수 있습니다.');
    if (state === 'excessive') conditions.push('병의 확인 수준보다 약의 계절·위치상 작용이 강해 과잉 제거 위험이 있습니다.');
    routes.push({
      id: 'bingyak_medicine_' + deterministicContentHash({ candidate, state, medicinePaths, blockers, sideEffects }).slice(0, 20),
      action: candidate.action, element: candidate.element, state,
      diseaseIds: unique(candidate.diseaseIds),
      pathIds: effectivePaths.length ? effectivePaths.map((path) => path.id) : medicinePaths.map((path) => path.id),
      blockerPathIds: blockers.map((path) => path.id),
      sideEffects: sideEffects.map((disease) => disease.id),
      explanation: candidate.explanation,
      conditions,
    });
  }
  return routes;
}

function buildClaim(snapshotId: string, scenarioRef: string | undefined, result: Omit<BingyakUseResult, 'claim' | 'index' | 'methodologyRef'>) {
  const methodologyRef = METHOD;
  const sourceRefs = [...SOURCES];
  const hash = deterministicContentHash({ snapshotId, scenarioRef, result }).slice(0, 24);
  const claim: InterpretationClaim = {
    claimId: 'expert_bingyak_' + hash,
    schemaVersion: '1.0.0',
    snapshotId,
    ...(scenarioRef ? { scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' },
    claimType: 'BINGYAK_STRUCTURAL_JUDGMENT',
    subject: 'structural_disease_and_medicine',
    predicate: 'bounded_method_specific_judgment',
    value: result,
    methodologyRef,
    ruleRefs: [{
      ruleId: 'expert-natal-bingyak-use.' + result.status,
      version: VERSION,
      evaluationId: 'expert_bingyak_eval_' + hash,
    }],
    factRefs: FACT_REFS,
    upstreamClaimRefs: [],
    sourceRefs,
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId, factRefs: FACT_REFS, sourceRefs,
    upstreamClaimRefs: [], methodologyRef,
    ruleRefs: claim.ruleRefs.map((rule) => ({ id: rule.ruleId, version: rule.version })),
  };
  return { claim, index, methodologyRef };
}

export function judgeExpertNatalBingyakUse(input: {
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
  const monthCommandElement = input.pillars.month?.branch.element;
  const holds: string[] = [];
  const paths = complete && monthCommandElement
    ? buildPaths({
        pillars: input.pillars,
        relations,
        settlements,
        ...(input.clashRootEffects ? { clashRootEffects: input.clashRootEffects } : {}),
        branchBreaks,
      })
    : [];
  const diseases = monthCommandElement ? buildDiseases(paths, monthCommandElement) : [];
  const medicines = buildMedicines(diseases, paths);
  const confirmedDiseases = diseases.filter((disease) => disease.state === 'confirmed');
  const conditionalDiseases = diseases.filter((disease) => disease.state === 'conditional');
  const resolvedDiseaseIds = confirmedDiseases.filter((disease) =>
    medicines.some((medicine) => medicine.state === 'effective' && medicine.diseaseIds.includes(disease.id)))
    .map((disease) => disease.id);
  const unresolvedDiseaseIds = confirmedDiseases.filter((disease) => !resolvedDiseaseIds.includes(disease.id))
    .map((disease) => disease.id);
  const hasExcessiveMedicine = medicines.some((medicine) =>
    medicine.state === 'excessive' && diseases.some((disease) =>
      disease.state === 'confirmed' && medicine.diseaseIds.includes(disease.id)));
  const hasSideEffects = medicines.some((medicine) => medicine.sideEffects.length > 0);
  let status: RelationshipState;
  if (!complete || !monthCommandElement) status = 'withheld';
  else if (!diseases.length) status = 'no_disease_observed';
  else if (!confirmedDiseases.length) status = 'disease_uncertain';
  else if (hasExcessiveMedicine) status = 'overcorrected';
  else if (medicines.length > 0 && medicines.every((medicine) => medicine.state === 'missing')) status = 'medicine_missing';
  else if (confirmedDiseases.length > 1 && (hasSideEffects || unresolvedDiseaseIds.length > 0)) status = 'complex';
  else if (unresolvedDiseaseIds.length === 0) status = 'resolved';
  else if (resolvedDiseaseIds.length > 0) status = 'partially_resolved';
  else status = 'medicine_constrained';
  if (!complete) holds.push('네 기둥이 모두 확정되지 않아 병약 판단을 유보합니다.');
  if (complete && !diseases.length) holds.push('실제 작용 경로에서 병으로 확정할 구조적 문제를 찾지 못했습니다. 이는 명식 전체가 길하다는 뜻이 아닙니다.');
  if (conditionalDiseases.length) holds.push('병 후보는 관찰되지만 대상 경로의 손상 또는 월령·계절 근거가 충분하지 않아 조건부로 남겼습니다.');
  if (unresolvedDiseaseIds.length) holds.push('확인된 병 가운데 유효한 약의 실제 경로가 확인되지 않은 항목이 있습니다.');
  if (hasSideEffects) holds.push('약 후보가 다른 병의 근원·대상에 영향을 줄 가능성이 있어 단일 약으로 종합하지 않습니다.');
  if (hasExcessiveMedicine) holds.push('약의 작용이 병의 확인 수준을 넘어설 가능성이 있어 과잉 제거 위험을 별도로 표시합니다.');
  holds.push('병약 판정은 명식의 전체 길흉이나 최종 용신을 확정하지 않습니다.');
  const favorable = unique(medicines.filter((medicine) =>
    medicine.state === 'effective' && resolvedDiseaseIds.some((id) => medicine.diseaseIds.includes(id)))
    .map((medicine) => medicine.element));
  const conditionalFavorable = unique(medicines.filter((medicine) =>
    medicine.state === 'partial' || medicine.state === 'constrained' ||
    (medicine.state === 'effective' && !resolvedDiseaseIds.some((id) => medicine.diseaseIds.includes(id))))
    .map((medicine) => medicine.element));
  const unfavorable = unique(confirmedDiseases.map((disease) => disease.sourceElement));
  const conditionalUnfavorable = unique([
    ...conditionalDiseases.map((disease) => disease.sourceElement),
    ...confirmedDiseases.map((disease) => disease.blockerElement).filter((element): element is FiveElement => element !== undefined),
  ]);
  const postResolutionRisks = medicines.filter((medicine) =>
    medicine.state === 'effective' && resolvedDiseaseIds.some((id) => medicine.diseaseIds.includes(id)))
    .flatMap((medicine) => {
      const element = GENERATES[medicine.element];
      return paths.filter((path) => path.element === element && path.state === 'effective')
        .map((path) => medicine.element + ' 약이 작용한 뒤 ' + element + ' 경로(' + path.id + ')가 과해질 가능성을 재검토해야 합니다.');
    });
  const result = {
    status, ...(monthCommandElement ? { monthCommandElement } : {}), paths, diseases, medicines,
    resolvedDiseaseIds, unresolvedDiseaseIds,
    favorable, conditionalFavorable, unfavorable, conditionalUnfavorable,
    postResolutionRisks: unique(postResolutionRisks),
    holds: unique(holds),
    globalAssignmentAuthorized: false as const,
    researchOnly: true as const,
  };
  const built = buildClaim(input.snapshotId, input.scenarioRef, result);
  return { ...result, ...built };
}

function samePath(a: { slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string },
  b: { slot?: PillarSlot; position?: PillarSlot; channel?: string; component?: string; stem: string }) {
  const normalize = (value: string | undefined) => value === 'visible_stem' ? 'stem'
    : value === 'hidden_stem' ? 'branch' : value;
  return (a.slot ?? a.position) === (b.slot ?? b.position) &&
    normalize(a.channel ?? a.component) === normalize(b.channel ?? b.component) && a.stem === b.stem;
}

export function compareExpertNatalBingyakMethods(
  bingyak: ReturnType<typeof judgeExpertNatalBingyakUse>,
  geju: {
    functionalUse: readonly { path: { position: PillarSlot; component: 'stem' | 'branch'; stem: string } }[];
    conditionalUse: readonly { path: { position: PillarSlot; component: 'stem' | 'branch'; stem: string } }[];
    unfavorable: readonly { position: PillarSlot; component: 'stem' | 'branch'; stem: string }[];
    claim: InterpretationClaim;
  },
  fuyi: {
    functionalUse: readonly { path: { slot: PillarSlot; channel: 'stem' | 'branch'; stem: string } }[];
    conditionalUse: readonly { path: { slot: PillarSlot; channel: 'stem' | 'branch'; stem: string } }[];
    unfavorable: readonly { slot: PillarSlot; channel: 'stem' | 'branch'; stem: string }[];
    conditionalUnfavorable: readonly { slot: PillarSlot; channel: 'stem' | 'branch'; stem: string }[];
    claim: InterpretationClaim;
  },
  tiaohou: {
    routes: readonly { stem: string; paths: readonly { position: PillarSlot; component: 'stem' | 'branch'; state: string }[] }[];
    supporting: readonly { stem: string; paths: readonly { position: PillarSlot; component: 'stem' | 'branch'; state: string }[] }[];
    unfavorable: readonly { stem: string; paths?: readonly { position: PillarSlot; component: 'stem' | 'branch' }[] }[];
    conditionalUnfavorable: readonly { stem: string; paths?: readonly { position: PillarSlot; component: 'stem' | 'branch' }[] }[];
    claim: InterpretationClaim;
  },
) {
  const diseases = bingyak.diseases;
  const gejuNeeded = [...geju.functionalUse, ...geju.conditionalUse].map((item) => item.path);
  const fuyiNeeded = [...fuyi.functionalUse, ...fuyi.conditionalUse].map((item) => item.path);
  const climatePaths = [...tiaohou.routes, ...tiaohou.supporting].flatMap((route) =>
    route.paths.map((path) => ({ position: path.position, component: path.component, stem: route.stem })));
  const climateOpposingPaths = [...tiaohou.unfavorable, ...tiaohou.conditionalUnfavorable].flatMap((route) =>
    (route.paths ?? []).map((path) => ({ position: path.position, component: path.component, stem: route.stem })));
  const bingyakDiseasePaths = diseases.flatMap((disease) =>
    [...disease.sourcePathIds, ...disease.targetPathIds].map((id) => bingyak.paths.find((path) => path.id === id))
      .filter((path): path is BingyakPath => path !== undefined));
  const medicinePaths = bingyak.medicines.flatMap((medicine) =>
    medicine.pathIds.map((id) => bingyak.paths.find((path) => path.id === id))
      .filter((path): path is BingyakPath => path !== undefined));
  const conflicts: { method: string; path: string; reason: string }[] = [];
  for (const diseasePath of bingyakDiseasePaths) {
    if (gejuNeeded.some((path) => samePath(diseasePath, path))) conflicts.push({
      method: 'geju', path: diseasePath.id, reason: '격국이 필요로 하는 동일 경로를 병약은 구조적 병의 원인 또는 대상으로 관찰합니다.',
    });
    if (fuyiNeeded.some((path) => samePath(diseasePath, path))) conflicts.push({
      method: 'fuyi', path: diseasePath.id, reason: '억부가 필요로 하는 동일 경로를 병약은 구조적 병의 원인 또는 대상으로 관찰합니다.',
    });
    if (climatePaths.some((path) => samePath(diseasePath, path))) conflicts.push({
      method: 'tiaohou', path: diseasePath.id, reason: '조후가 필요로 하는 동일 경로를 병약은 구조적 병의 원인 또는 대상으로 관찰합니다.',
    });
  }
  for (const medicinePath of medicinePaths) {
    if (geju.unfavorable.some((path) => samePath(medicinePath, path))) conflicts.push({
      method: 'geju', path: medicinePath.id, reason: '병약의 약 후보가 격국에서는 국소 손상 경로로 관찰됩니다.',
    });
    if ([...fuyi.unfavorable, ...fuyi.conditionalUnfavorable].some((path) => samePath(medicinePath, path))) conflicts.push({
      method: 'fuyi', path: medicinePath.id, reason: '병약의 약 후보가 억부에서는 부담 또는 조건부 기신 경로로 관찰됩니다.',
    });
    if (climateOpposingPaths.some((path) => samePath(medicinePath, path))) conflicts.push({
      method: 'tiaohou', path: medicinePath.id, reason: '병약의 약 후보가 조후에서는 방해 또는 조건부 기신 경로로 관찰됩니다.',
    });
  }
  const uniqueConflicts = [...new Map(conflicts.map((item) => [item.method + ':' + item.path + ':' + item.reason, item])).values()];
  const result = {
    status: uniqueConflicts.length ? 'local_conflict_unresolved' as const
      : diseases.length && bingyak.medicines.length ? 'parallel_methods' as const : 'insufficient_evidence' as const,
    conflicts: uniqueConflicts,
    diseaseCount: diseases.length,
    medicineCount: bingyak.medicines.length,
    gejuClaimId: geju.claim.claimId,
    fuyiClaimId: fuyi.claim.claimId,
    tiaohouClaimId: tiaohou.claim.claimId,
    bingyakClaimId: bingyak.claim.claimId,
    independentPrimaryJudgment: true as const,
    forceSingleWinner: false as const,
  };
  const hash = deterministicContentHash(result).slice(0, 24);
  const methodologyRef = METHOD;
  const sourceRefs = [...SOURCES];
  const upstreamClaimRefs = [bingyak.claim.claimId, geju.claim.claimId, fuyi.claim.claimId, tiaohou.claim.claimId];
  const claim: InterpretationClaim = {
    claimId: 'expert_bingyak_method_comparison_' + hash,
    schemaVersion: '1.0.0',
    snapshotId: bingyak.claim.snapshotId,
    ...(bingyak.claim.scenarioRef ? { scenarioRef: bingyak.claim.scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' },
    claimType: 'BINGYAK_METHOD_COMPARISON',
    subject: 'methodology_conflict',
    predicate: 'bounded_cross_method_comparison',
    value: result,
    methodologyRef, sourceRefs,
    factRefs: FACT_REFS,
    upstreamClaimRefs,
    ruleRefs: [{
      ruleId: 'expert-natal-bingyak-method-comparison.' + result.status,
      version: VERSION,
      evaluationId: 'expert_bingyak_comparison_eval_' + hash,
    }],
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId, factRefs: FACT_REFS, sourceRefs, upstreamClaimRefs, methodologyRef,
    ruleRefs: claim.ruleRefs.map((rule) => ({ id: rule.ruleId, version: rule.version })),
  };
  return { ...result, claim, index };
}
