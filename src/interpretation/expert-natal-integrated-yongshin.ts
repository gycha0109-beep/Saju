import type { FiveElement, PillarFact, PillarSlot } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { getResearchInterpretationMethodology } from '../research/interpretation-methodology-catalog.js';
import type { judgeExpertNatalGejuUse } from './expert-natal-geju-use.js';
import type { judgeExpertNatalFuyiUse } from './expert-natal-fuyi-use.js';
import type { judgeExpertNatalTiaohouUse } from './expert-natal-tiaohou-use.js';
import type { judgeExpertNatalBingyakUse } from './expert-natal-bingyak-use.js';
import type { judgeExpertNatalTongguanUse } from './expert-natal-tongguan-use.js';
import type { judgeExpertNatalJonggyeok } from './expert-natal-jonggyeok-use.js';
import { deterministicContentHash } from './rule-registry.js';
import type { LegacyMethodComparisonContext } from '../research/expert-natal-method-comparison-baseline.js';

type GejuUse = ReturnType<typeof judgeExpertNatalGejuUse>;
type FuyiUse = ReturnType<typeof judgeExpertNatalFuyiUse>;
type TiaohouUse = ReturnType<typeof judgeExpertNatalTiaohouUse>;
type BingyakUse = ReturnType<typeof judgeExpertNatalBingyakUse>;
type TongguanUse = ReturnType<typeof judgeExpertNatalTongguanUse>;
type JonggyeokUse = ReturnType<typeof judgeExpertNatalJonggyeok>;
type Pillars = Readonly<Partial<Record<PillarSlot, PillarFact | undefined>>>;

export type IntegratedYongshinMethod =
  | 'geju'
  | 'fuyi'
  | 'tiaohou'
  | 'bingyak'
  | 'tongguan'
  | 'jonggyeok';

export type IntegratedYongshinDirection = 'favorable' | 'unfavorable' | 'counterevidence';
export type IntegratedYongshinCertainty = 'confirmed' | 'conditional';
export type IntegratedYongshinRelationship =
  | 'common_direction'
  | 'complementary'
  | 'conditional_coexistence'
  | 'actual_opposition'
  | 'withheld';

export interface IntegratedYongshinPathEvidence {
  id: string;
  key: string;
  slot: PillarSlot;
  component: 'stem' | 'branch';
  stem: string;
  element: FiveElement;
  state: string;
  role?: string;
  relationIds: readonly string[];
  notes: readonly string[];
}

export interface IntegratedYongshinCandidate {
  method: IntegratedYongshinMethod;
  direction: IntegratedYongshinDirection;
  certainty: IntegratedYongshinCertainty;
  element: FiveElement;
  role: string;
  action: string;
  paths: readonly IntegratedYongshinPathEvidence[];
  conditions: readonly string[];
  risks: readonly string[];
}

export interface IntegratedYongshinMethodEvidence {
  method: IntegratedYongshinMethod;
  label: string;
  scope: string;
  status: string;
  claimId: string;
  methodologyRef: { id: string; version: string };
  sourceRefs: readonly string[];
  factRefs: readonly string[];
  candidates: readonly IntegratedYongshinCandidate[];
  holds: readonly string[];
}

export interface IntegratedYongshinMethodRelationship {
  left: IntegratedYongshinMethod;
  right: IntegratedYongshinMethod;
  relation: IntegratedYongshinRelationship;
  sharedFavorableElements: readonly FiveElement[];
  matchedPaths: readonly {
    key: string;
    element: FiveElement;
    leftDirection: IntegratedYongshinDirection;
    rightDirection: IntegratedYongshinDirection;
    leftCertainty: IntegratedYongshinCertainty;
    rightCertainty: IntegratedYongshinCertainty;
    leftPathState: string;
    rightPathState: string;
    leftMethod: IntegratedYongshinMethod;
    rightMethod: IntegratedYongshinMethod;
    leftRole: string;
    rightRole: string;
  }[];
  rationale: string;
}

export interface IntegratedYongshinElementSummary {
  element: FiveElement;
  favorableMethods: readonly IntegratedYongshinMethod[];
  conditionalFavorableMethods: readonly IntegratedYongshinMethod[];
  unfavorableMethods: readonly IntegratedYongshinMethod[];
  conditionalUnfavorableMethods: readonly IntegratedYongshinMethod[];
  roles: readonly string[];
  pathKeys: readonly string[];
  state:
    | 'shared_favorable'
    | 'method_scoped_favorable'
    | 'shared_unfavorable'
    | 'method_scoped_unfavorable'
    | 'mixed'
    | 'conditional'
    | 'counterevidence_only';
}

export interface IntegratedYongshinSynthesis {
  status:
    | 'common_direction'
    | 'multi_role_complementary'
    | 'actual_opposition_unresolved'
    | 'method_scoped'
    | 'conditional'
    | 'withheld';
  methods: readonly IntegratedYongshinMethodEvidence[];
  historicalComparison?: LegacyMethodComparisonContext;
  roleActions: readonly {
    method: IntegratedYongshinMethod;
    role: string;
    element: FiveElement;
    confirmedFavorable: readonly IntegratedYongshinCandidate[];
    conditionalFavorable: readonly IntegratedYongshinCandidate[];
    confirmedUnfavorable: readonly IntegratedYongshinCandidate[];
    conditionalUnfavorable: readonly IntegratedYongshinCandidate[];
    counterevidence: readonly IntegratedYongshinCandidate[];
  }[];
  relationships: readonly IntegratedYongshinMethodRelationship[];
  elements: readonly IntegratedYongshinElementSummary[];
  coreActions: readonly IntegratedYongshinCandidate[];
  conditionalActions: readonly IntegratedYongshinCandidate[];
  unfavorableActions: readonly IntegratedYongshinCandidate[];
  conditionalUnfavorableActions: readonly IntegratedYongshinCandidate[];
  counterevidence: readonly IntegratedYongshinCandidate[];
  unresolved: readonly string[];
  limitations: readonly string[];
  sameElementIsNotConflict: true;
  elementFrequencyIsNotPriority: true;
  forceSingleWinner: false;
  globalAssignmentAuthorized: false;
  researchOnly: true;
  claim: InterpretationClaim;
  index: EvidenceIndexEntry;
}

const METHOD_META: Readonly<Record<IntegratedYongshinMethod, { label: string; scope: string }>> = {
  geju: { label: '격국용신', scope: '월령 격국의 성립·유지·상신·구응' },
  fuyi: { label: '억부용신', scope: '일간 강약과 생극제화의 조절' },
  tiaohou: { label: '조후용신', scope: '한난조습과 계절 기후의 조절' },
  bingyak: { label: '병약용신', scope: '구조적 병의 원인·대상과 약의 실제 작용' },
  tongguan: { label: '통관용신', scope: '대립하는 두 기운 사이의 실제 생화 연결' },
  jonggyeok: { label: '종격용신', scope: '성립한 종격의 기세 유지와 보호' },
};

const STEM_ELEMENT: Readonly<Record<string, FiveElement>> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토',
  기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};

const SLOTS: readonly PillarSlot[] = ['year', 'month', 'day', 'hour'];

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function uniqueBy<T>(values: readonly T[], key: (value: T) => string): T[] {
  return [...new Map(values.map((value) => [key(value), value])).values()];
}

function pathEvidence(input: {
  id: string;
  slot: PillarSlot;
  component: 'stem' | 'branch';
  stem: string;
  element: FiveElement;
  state: string;
  role?: string;
  relationIds?: readonly string[];
  notes?: readonly string[];
}): IntegratedYongshinPathEvidence {
  return {
    ...input,
    key: [input.slot, input.component, input.stem].join(':'),
    relationIds: input.relationIds ?? [],
    notes: input.notes ?? [],
  };
}

function gejuPath(
  path: GejuUse['functionalUse'][number]['path'],
  pillars: Pillars,
): IntegratedYongshinPathEvidence {
  const pillar = pillars[path.position];
  const character = path.component === 'stem' ? pillar?.stem : pillar?.branch;
  return pathEvidence({
    id: [path.position, path.component, path.stem].join(':'),
    slot: path.position,
    component: path.component,
    stem: path.stem,
    element: character?.element ?? STEM_ELEMENT[path.stem] ?? '토',
    state: path.activeRoots.length > 0 && path.limitations.length === 0 ? 'effective' : 'conditional',
    role: path.role,
    relationIds: [],
    notes: path.limitations,
  });
}

function fuyiPath(path: FuyiUse['favorable'][number]): IntegratedYongshinPathEvidence {
  return pathEvidence({
    id: [path.slot, path.channel, path.stem].join(':'),
    slot: path.slot,
    component: path.channel,
    stem: path.stem,
    element: path.element,
    state: path.evidence.state,
    role: path.role,
    relationIds: path.evidence.relationIds,
    notes: [],
  });
}

function tiaohouPaths(
  route: TiaohouUse['routes'][number],
  pillars: Pillars,
): IntegratedYongshinPathEvidence[] {
  return route.paths.map((path) => {
    const pillar = pillars[path.position];
    const character = path.component === 'stem' ? pillar?.stem : pillar?.branch;
    return pathEvidence({
      id: [path.position, path.component, character?.value ?? route.stem].join(':'),
      slot: path.position,
      component: path.component,
      stem: character?.value ?? route.stem,
      element: route.element,
      state: path.state,
      role: route.role,
      relationIds: path.relationIds,
      notes: path.notes,
    });
  });
}

function bingyakPath(use: BingyakUse, id: string): IntegratedYongshinPathEvidence | undefined {
  const path = use.paths.find((item) => item.id === id);
  if (!path) return undefined;
  return pathEvidence({
    id: path.id,
    slot: path.slot,
    component: path.channel === 'visible_stem' ? 'stem' : 'branch',
    stem: path.stem,
    element: path.element,
    state: path.state,
    role: path.role,
    relationIds: path.relationIds,
    notes: path.notes,
  });
}

function tongguanPath(use: TongguanUse, id: string): IntegratedYongshinPathEvidence | undefined {
  const path = use.paths.find((item) => item.id === id);
  if (!path) return undefined;
  return pathEvidence({
    id: path.id,
    slot: path.slot,
    component: path.channel === 'visible_stem' ? 'stem' : 'branch',
    stem: path.stem ?? path.branch ?? '',
    element: path.element,
    state: path.state,
    role: path.channel,
    relationIds: path.relationIds,
    notes: path.notes,
  });
}

function makeCandidate(
  method: IntegratedYongshinMethod,
  direction: IntegratedYongshinDirection,
  certainty: IntegratedYongshinCertainty,
  element: FiveElement,
  role: string,
  action: string,
  paths: readonly IntegratedYongshinPathEvidence[],
  conditions: readonly string[] = [],
  risks: readonly string[] = [],
): IntegratedYongshinCandidate {
  return {
    method,
    direction,
    certainty,
    element,
    role,
    action,
    paths: uniqueBy(paths, (path) => path.key),
    conditions: unique(conditions),
    risks: unique(risks),
  };
}

function buildMethodEvidence(
  method: IntegratedYongshinMethod,
  status: string,
  claim: InterpretationClaim,
  index: EvidenceIndexEntry,
  candidates: readonly IntegratedYongshinCandidate[],
  holds: readonly string[],
): IntegratedYongshinMethodEvidence {
  return {
    method,
    ...METHOD_META[method],
    status,
    claimId: claim.claimId,
    methodologyRef: claim.methodologyRef,
    sourceRefs: unique(index.sourceRefs),
    factRefs: unique(index.factRefs),
    candidates: candidates.filter((candidate) => candidate.paths.length > 0),
    holds: unique(holds),
  };
}

function methodEvidence(input: {
  geju: GejuUse;
  fuyi: FuyiUse;
  tiaohou: TiaohouUse;
  bingyak: BingyakUse;
  tongguan: TongguanUse;
  jonggyeok: JonggyeokUse;
  pillars: Pillars;
}): IntegratedYongshinMethodEvidence[] {
  const { geju, fuyi, tiaohou, bingyak, tongguan, jonggyeok } = input;
  const result: IntegratedYongshinMethodEvidence[] = [];

  const gejuCandidates: IntegratedYongshinCandidate[] = [
    ...geju.functionalUse.map((item) => {
      const path = gejuPath(item.path, input.pillars);
      return makeCandidate(
        'geju', 'favorable', 'confirmed', path.element,
        item.path.role, item.action, [path], [], [],
      );
    }),
    ...geju.conditionalUse.map((item) => {
      const path = gejuPath(item.path, input.pillars);
      return makeCandidate(
        'geju', 'favorable', 'conditional', path.element,
        item.path.role, item.action, [path], [], [],
      );
    }),
    ...geju.unfavorable.map((sourcePath) => {
      const path = gejuPath(sourcePath, input.pillars);
      return makeCandidate(
        'geju', 'unfavorable', 'confirmed', path.element,
        sourcePath.role, '격국 작용의 손상 또는 불리 경로', [path],
        [], ['격국의 기능 경로를 손상하는 것으로 기록된 위치'],
      );
    }),
  ];
  result.push(buildMethodEvidence('geju', geju.status, geju.claim, geju.index, gejuCandidates, geju.holds));

  const fuyiCandidates: IntegratedYongshinCandidate[] = [
    ...fuyi.functionalUse.map((item) => makeCandidate(
      'fuyi', 'favorable', 'confirmed', item.path.element,
      item.role, item.action, [fuyiPath(item.path)], item.conditions, item.risks,
    )),
    ...fuyi.conditionalUse.map((item) => makeCandidate(
      'fuyi', 'favorable', 'conditional', item.path.element,
      item.role, item.action, [fuyiPath(item.path)], item.conditions, item.risks,
    )),
    ...fuyi.unfavorable.map((path) => makeCandidate(
      'fuyi', 'unfavorable', 'confirmed', path.element,
      path.role, '억부에서 확인된 극설·소모 부담', [fuyiPath(path)],
    )),
    ...fuyi.conditionalUnfavorable.map((path) => makeCandidate(
      'fuyi', 'unfavorable', 'conditional', path.element,
      path.role, '억부에서 조건부로 관찰된 불리 작용', [fuyiPath(path)],
    )),
  ];
  result.push(buildMethodEvidence('fuyi', fuyi.status, fuyi.claim, fuyi.index, fuyiCandidates, fuyi.holds));

  const tiaohouCandidates: IntegratedYongshinCandidate[] = [
    ...tiaohou.favorable.flatMap((route) => [makeCandidate(
      'tiaohou', 'favorable', 'confirmed', route.element,
      route.role, route.need + ' 조후 작용', tiaohouPaths(route, input.pillars), route.notes, [],
    )]),
    ...tiaohou.conditionalFavorable.map((route) => makeCandidate(
      'tiaohou', 'favorable', 'conditional', route.element,
      route.role, route.need + ' 조후 후보', tiaohouPaths(route, input.pillars), route.notes, [],
    )),
    ...tiaohou.unfavorable.map((route) => makeCandidate(
      'tiaohou', 'unfavorable', 'confirmed', route.element,
      route.role, route.need + ' 조후의 방해 경로', tiaohouPaths(route, input.pillars), route.notes, [],
    )),
    ...tiaohou.conditionalUnfavorable.map((route) => makeCandidate(
      'tiaohou', 'unfavorable', 'conditional', route.element,
      route.role, route.need + ' 조후의 조건부 방해 경로', tiaohouPaths(route, input.pillars), route.notes, [],
    )),
  ];
  result.push(buildMethodEvidence('tiaohou', tiaohou.status, tiaohou.claim, tiaohou.index, tiaohouCandidates, tiaohou.holds));

  const resolvedDiseaseIds = new Set(bingyak.resolvedDiseaseIds);
  const bingyakCandidates: IntegratedYongshinCandidate[] = [
    ...bingyak.medicines.flatMap((medicine) => {
      const resolved = medicine.state === 'effective' &&
        medicine.diseaseIds.some((id) => resolvedDiseaseIds.has(id));
      const conditional = medicine.state === 'partial' || medicine.state === 'constrained' ||
        (medicine.state === 'effective' && !resolved);
      if (!resolved && !conditional) return [];
      const paths = medicine.pathIds.map((id) => bingyakPath(bingyak, id))
        .filter((path): path is IntegratedYongshinPathEvidence => path !== undefined);
      if (!paths.length) return [];
      return [makeCandidate(
        'bingyak', 'favorable', resolved ? 'confirmed' : 'conditional', medicine.element,
        medicine.action, medicine.explanation, paths, medicine.conditions, medicine.sideEffects,
      )];
    }),
    ...bingyak.diseases.flatMap((disease) => {
      const certainty = disease.state === 'confirmed' ? 'confirmed' as const : 'conditional' as const;
      const paths = disease.sourcePathIds.map((id) => bingyakPath(bingyak, id))
        .filter((path): path is IntegratedYongshinPathEvidence => path !== undefined);
      if (paths.length === 0) return [];
      return [makeCandidate(
        'bingyak', 'counterevidence', certainty, disease.sourceElement,
        'disease_source:' + disease.kind, disease.cause, paths, disease.evidence,
        disease.blockerElement ? ['병의 작용을 막는 후보 오행: ' + disease.blockerElement] : [],
      )];
    }),
    ...bingyak.diseases.flatMap((disease) => {
      if (disease.blockerPathIds.length === 0) return [];
      const paths = disease.blockerPathIds.map((id) => bingyakPath(bingyak, id))
        .filter((path): path is IntegratedYongshinPathEvidence => path !== undefined);
      if (paths.length === 0) return [];
      return [makeCandidate(
        'bingyak', 'counterevidence', disease.state === 'confirmed' ? 'confirmed' : 'conditional',
        disease.blockerElement ?? paths[0]!.element, 'disease_blocker',
        '병의 약 작용을 제한하는 경로', paths, [], [],
      )];
    }),
  ];
  result.push(buildMethodEvidence('bingyak', bingyak.status, bingyak.claim, bingyak.index, bingyakCandidates, bingyak.holds));

  const tongguanFavorable = new Set(tongguan.favorable);
  const tongguanConditional = new Set(tongguan.conditionalFavorable);
  const tongguanCandidates: IntegratedYongshinCandidate[] = [
    ...tongguan.candidates.flatMap((candidate) => {
      const certainty = tongguanFavorable.has(candidate.pathId) ? 'confirmed' as const
        : tongguanConditional.has(candidate.pathId) ? 'conditional' as const : undefined;
      if (!certainty) return [];
      const path = tongguanPath(tongguan, candidate.pathId);
      if (!path) return [];
      return [makeCandidate(
        'tongguan', 'favorable', certainty, candidate.element, 'mediator',
        candidate.explanation, [path], candidate.conditions,
        tongguan.sideEffects.filter((item) => item.mediatorPathId === candidate.pathId).map((item) => item.explanation),
      )];
    }),
    ...tongguan.unfavorable.flatMap((id) => {
      const path = tongguanPath(tongguan, id);
      return path ? [makeCandidate(
        'tongguan', 'counterevidence', 'confirmed', path.element, 'mediator_blocker',
        '통관 후보를 제어하거나 방해하는 실제 경로', [path], [], [],
      )] : [];
    }),
    ...tongguan.conditionalUnfavorable.flatMap((id) => {
      const path = tongguanPath(tongguan, id);
      return path ? [makeCandidate(
        'tongguan', 'counterevidence', 'conditional', path.element, 'mediator_blocker',
        '통관 후보를 조건부로 제어하거나 방해하는 경로', [path], [], [],
      )] : [];
    }),
  ];
  result.push(buildMethodEvidence('tongguan', tongguan.status, tongguan.claim, tongguan.index, tongguanCandidates, tongguan.holds));

  const jonggyeokCandidates: IntegratedYongshinCandidate[] = [];
  const resolveJonggyeokPaths = (ids: readonly string[]) => ids.flatMap((id) => {
    const path = jonggyeok.targetForce.paths.find((item) => item.id === id);
    if (!path) return [];
    const pillar = input.pillars[path.slot];
    if (!pillar) return [];
    const character = path.channel === 'stem' ? pillar.stem : pillar.branch;
    return [pathEvidence({
      id: path.id,
      slot: path.slot,
      component: path.channel,
      stem: character.value,
      element: path.element,
      state: path.state,
      role: path.role,
      relationIds: path.relationIds,
      notes: [
        ...(path.origin.length ? ['통근 위치: ' + path.origin.join('·')] : []),
        ...(path.blockingRelationIds.length ? ['제약 관계: ' + path.blockingRelationIds.join('·')] : []),
      ],
    })];
  });
  if (jonggyeok.status === 'established' && jonggyeok.use.primaryElement !== undefined) {
    jonggyeokCandidates.push(makeCandidate(
      'jonggyeok', 'favorable', 'confirmed', jonggyeok.use.primaryElement,
      jonggyeok.targetRole ?? 'follow_target', '성립한 ' + (jonggyeok.selectedLabel ?? '종격') + '의 기세 유지',
      resolveJonggyeokPaths(jonggyeok.use.favorablePathIds), jonggyeok.holds, [],
    ));
  } else if (
    ['candidate', 'partial_conditions', 'conditional', 'transformed'].includes(jonggyeok.status) &&
    jonggyeok.targetElement !== undefined
  ) {
    jonggyeokCandidates.push(makeCandidate(
      'jonggyeok', 'favorable', 'conditional', jonggyeok.targetElement,
      jonggyeok.targetRole ?? 'follow_target', '종격 후보의 기세 유지 조건 검토',
      resolveJonggyeokPaths(jonggyeok.use.conditionalFavorablePathIds), jonggyeok.holds, [],
    ));
  }
  if (jonggyeok.use.unfavorablePathIds.length > 0) {
    jonggyeokCandidates.push(makeCandidate(
      'jonggyeok', 'counterevidence',
      jonggyeok.status === 'broken' ? 'confirmed' : 'conditional',
      jonggyeok.targetElement ?? jonggyeok.dayMasterElement ?? '토',
      'follow_pattern_counterevidence',
      '종격 후보의 성립을 제한하는 생조·제어 경로',
      resolveJonggyeokPaths(jonggyeok.use.unfavorablePathIds), jonggyeok.holds, [],
    ));
  }
  result.push(buildMethodEvidence('jonggyeok', jonggyeok.status, jonggyeok.claim, jonggyeok.index, jonggyeokCandidates, jonggyeok.holds));

  return result;
}

function pathsMatch(
  left: IntegratedYongshinPathEvidence,
  right: IntegratedYongshinPathEvidence,
): boolean {
  return left.key === right.key && left.element === right.element;
}

export function classifyExpertNatalYongshinRelationship(
  left: IntegratedYongshinMethodEvidence,
  right: IntegratedYongshinMethodEvidence,
): IntegratedYongshinMethodRelationship {
  const leftFavorable = left.candidates.filter((item) => item.direction === 'favorable');
  const rightFavorable = right.candidates.filter((item) => item.direction === 'favorable');
  const leftUnfavorable = left.candidates.filter((item) => item.direction === 'unfavorable');
  const rightUnfavorable = right.candidates.filter((item) => item.direction === 'unfavorable');
  const matchedPaths: IntegratedYongshinMethodRelationship['matchedPaths'][number][] = [];
  const addMatches = (
    a: readonly IntegratedYongshinCandidate[],
    b: readonly IntegratedYongshinCandidate[],
  ) => {
    for (const first of a) for (const second of b) {
      for (const firstPath of first.paths) for (const secondPath of second.paths) {
        if (!pathsMatch(firstPath, secondPath)) continue;
        matchedPaths.push({
          key: firstPath.key,
          element: firstPath.element,
          leftDirection: first.direction,
          rightDirection: second.direction,
          leftCertainty: first.certainty,
          rightCertainty: second.certainty,
          leftPathState: firstPath.state,
          rightPathState: secondPath.state,
          leftMethod: first.method,
          rightMethod: second.method,
          leftRole: first.role,
          rightRole: second.role,
        });
      }
    }
  };
  addMatches(leftFavorable, rightFavorable);
  addMatches(leftFavorable, rightUnfavorable);
  addMatches(leftUnfavorable, rightFavorable);
  addMatches(leftUnfavorable, rightUnfavorable);
  const dedupedMatches = uniqueBy(matchedPaths, (item) =>
    [item.key, item.leftDirection, item.rightDirection, item.leftCertainty, item.rightCertainty, item.leftRole, item.rightRole].join(':'));
  const actualOpposition = dedupedMatches.filter((item) =>
    item.leftDirection !== item.rightDirection &&
    item.leftCertainty === 'confirmed' && item.rightCertainty === 'confirmed' &&
    item.leftPathState === 'effective' && item.rightPathState === 'effective' &&
    item.leftDirection !== 'counterevidence' &&
    item.rightDirection !== 'counterevidence' &&
    item.leftRole === item.rightRole);
  const conditionalOpposition = dedupedMatches.filter((item) =>
    item.leftDirection !== item.rightDirection &&
    (item.leftCertainty === 'conditional' || item.rightCertainty === 'conditional' ||
      item.leftPathState !== 'effective' || item.rightPathState !== 'effective'));
  const sharedFavorableElements = unique(dedupedMatches
    .filter((item) =>
      item.leftDirection === 'favorable' && item.rightDirection === 'favorable' &&
      item.leftCertainty === 'confirmed' && item.rightCertainty === 'confirmed' &&
      item.leftPathState === 'effective' && item.rightPathState === 'effective' &&
      item.leftRole === item.rightRole)
    .map((item) => item.element));
  const leftConfirmed = leftFavorable.some((candidate) => candidate.certainty === 'confirmed');
  const rightConfirmed = rightFavorable.some((candidate) => candidate.certainty === 'confirmed');
  const leftConditional = left.candidates.some((candidate) => candidate.certainty === 'conditional');
  const rightConditional = right.candidates.some((candidate) => candidate.certainty === 'conditional');
  const pathOverlap = dedupedMatches.length > 0;
  const roleScopedOpposition = dedupedMatches.some((item) =>
    item.leftDirection !== item.rightDirection &&
    item.leftDirection !== 'counterevidence' && item.rightDirection !== 'counterevidence');
  let relation: IntegratedYongshinRelationship;
  let rationale: string;
  if (actualOpposition.length > 0) {
    relation = 'actual_opposition';
    rationale = '동일한 위치·구성 경로와 동일 역할에 대해 한 방법론은 확정 유리, 다른 방법론은 확정 불리로 판정했고, 양쪽 경로의 실제 작용 상태도 유효합니다. 충돌은 해당 역할·경로에 한정합니다.';
  } else if (sharedFavorableElements.length > 0) {
    relation = 'common_direction';
    rationale = '두 방법론이 동일 오행·동일 역할의 확정 유리 작용을 요구합니다. 공통 방향으로 기록하되 이를 단일 용신 우선순위로 환산하지 않습니다.';
  } else if (leftConfirmed && rightConfirmed && !pathOverlap) {
    relation = 'complementary';
    rationale = '두 방법론의 확정 유리 작용이 서로 다른 경로·역할에서 확인되고, 동일 역할·경로의 확정 상반 작용은 확인되지 않아 역할별 보완으로 기록합니다.';
  } else if (conditionalOpposition.length > 0 || roleScopedOpposition ||
    (leftConditional && rightConditional) || (pathOverlap && sharedFavorableElements.length === 0)) {
    relation = 'conditional_coexistence';
    rationale = '같은 경로를 서로 다른 문제의 관점에서 다르게 읽거나 작용 조건의 일부가 조건부입니다. 약의 실제 제거 작용과 다른 방법론의 확정 불리 작용이 같은 유효 경로에서 입증되지 않아 실제 상반으로 확정하지 않습니다.';
  } else {
    relation = 'withheld';
    rationale = '비교할 수 있는 확정 작용 경로가 부족하여 방법론 간 관계를 유보합니다.';
  }
  return {
    left: left.method,
    right: right.method,
    relation,
    sharedFavorableElements,
    matchedPaths: dedupedMatches,
    rationale,
  };
}

function elementSummaries(
  methods: readonly IntegratedYongshinMethodEvidence[],
): IntegratedYongshinElementSummary[] {
  const elements = unique(methods.flatMap((method) =>
    method.candidates.map((candidate) => candidate.element)));
  return elements.map((element) => {
    const candidates = methods.flatMap((method) =>
      method.candidates.filter((candidate) => candidate.element === element));
    const favorableMethods = unique(candidates
      .filter((candidate) => candidate.direction === 'favorable' && candidate.certainty === 'confirmed')
      .map((candidate) => candidate.method));
    const conditionalFavorableMethods = unique(candidates
      .filter((candidate) => candidate.direction === 'favorable' && candidate.certainty === 'conditional')
      .map((candidate) => candidate.method));
    const unfavorableMethods = unique(candidates
      .filter((candidate) => candidate.direction === 'unfavorable' && candidate.certainty === 'confirmed')
      .map((candidate) => candidate.method));
    const conditionalUnfavorableMethods = unique(candidates
      .filter((candidate) => candidate.direction === 'unfavorable' && candidate.certainty === 'conditional')
      .map((candidate) => candidate.method));
    const counterevidenceOnly = candidates.some((candidate) => candidate.direction === 'counterevidence') &&
      favorableMethods.length === 0 && conditionalFavorableMethods.length === 0 &&
      unfavorableMethods.length === 0 && conditionalUnfavorableMethods.length === 0;
    const mixed = favorableMethods.length > 0 && unfavorableMethods.length > 0;
    const state: IntegratedYongshinElementSummary['state'] = mixed ? 'mixed'
      : favorableMethods.length > 1 ? 'shared_favorable'
        : favorableMethods.length === 1 ? 'method_scoped_favorable'
          : unfavorableMethods.length > 1 ? 'shared_unfavorable'
            : unfavorableMethods.length === 1 ? 'method_scoped_unfavorable'
              : counterevidenceOnly ? 'counterevidence_only' : 'conditional';
    return {
      element,
      favorableMethods,
      conditionalFavorableMethods,
      unfavorableMethods,
      conditionalUnfavorableMethods,
      roles: unique(candidates.map((candidate) => candidate.role)),
      pathKeys: unique(candidates.flatMap((candidate) => candidate.paths.map((path) => path.key))),
      state,
    };
  });
}

export function buildExpertNatalIntegratedYongshin(input: {
  snapshotId: string;
  scenarioRef?: string;
  geju: GejuUse;
  fuyi: FuyiUse;
  tiaohou: TiaohouUse;
  bingyak: BingyakUse;
  tongguan: TongguanUse;
  jonggyeok: JonggyeokUse;
  pillars: Pillars;
  comparisonClaimIds?: readonly string[];
  historicalComparison?: LegacyMethodComparisonContext;
}): IntegratedYongshinSynthesis {
  const methods = methodEvidence(input);
  const relationships: IntegratedYongshinMethodRelationship[] = [];
  for (let left = 0; left < methods.length; left += 1) {
    for (let right = left + 1; right < methods.length; right += 1) {
      relationships.push(classifyExpertNatalYongshinRelationship(methods[left]!, methods[right]!));
    }
  }
  const elements = elementSummaries(methods);
  const coreActions = methods.flatMap((method) => method.candidates.filter((candidate) =>
    candidate.direction === 'favorable' && candidate.certainty === 'confirmed'));
  const conditionalActions = methods.flatMap((method) => method.candidates.filter((candidate) =>
    candidate.direction === 'favorable' && candidate.certainty === 'conditional'));
  const unfavorableActions = methods.flatMap((method) => method.candidates.filter((candidate) =>
    candidate.direction === 'unfavorable' && candidate.certainty === 'confirmed'));
  const conditionalUnfavorableActions = methods.flatMap((method) => method.candidates.filter((candidate) =>
    candidate.direction === 'unfavorable' && candidate.certainty === 'conditional'));
  const counterevidence = methods.flatMap((method) => method.candidates.filter((candidate) =>
    candidate.direction === 'counterevidence'));
  const actualOpposition = relationships.some((item) => item.relation === 'actual_opposition');
  const commonDirection = relationships.some((item) => item.relation === 'common_direction');
  const complementary = relationships.some((item) => item.relation === 'complementary');
  const roleActions = uniqueBy(methods.flatMap((method) =>
    unique(method.candidates.map((candidate) => candidate.role)).flatMap((role) =>
      unique(method.candidates.filter((candidate) => candidate.role === role)
        .map((candidate) => candidate.element)).map((element) => {
        const candidates = method.candidates.filter((candidate) =>
          candidate.role === role && candidate.element === element);
        return {
          method: method.method,
          role,
          element,
          confirmedFavorable: candidates.filter((candidate) =>
            candidate.direction === 'favorable' && candidate.certainty === 'confirmed'),
          conditionalFavorable: candidates.filter((candidate) =>
            candidate.direction === 'favorable' && candidate.certainty === 'conditional'),
          confirmedUnfavorable: candidates.filter((candidate) =>
            candidate.direction === 'unfavorable' && candidate.certainty === 'confirmed'),
          conditionalUnfavorable: candidates.filter((candidate) =>
            candidate.direction === 'unfavorable' && candidate.certainty === 'conditional'),
          counterevidence: candidates.filter((candidate) => candidate.direction === 'counterevidence'),
        };
      }))), (item) => [item.method, item.role, item.element].join(':'));
  const status: IntegratedYongshinSynthesis['status'] = actualOpposition ? 'actual_opposition_unresolved'
    : commonDirection ? 'common_direction'
      : complementary ? 'multi_role_complementary'
        : coreActions.length ? 'method_scoped'
          : conditionalActions.length || conditionalUnfavorableActions.length ? 'conditional'
            : 'withheld';
  const unresolved = unique([
    ...methods.flatMap((method) => method.holds),
    ...(actualOpposition ? ['동일 위치·경로의 확정 상반 작용이 확인되어 최종 우선순위를 유보합니다.'] : []),
    ...(coreActions.length > 0
      ? ['최종 용신은 단일 오행으로 환원하지 않고 방법론별 역할과 작용 경로를 병기합니다.']
      : []),
    ...(coreActions.length === 0 && conditionalActions.length > 0
      ? ['확정된 핵심 작용이 없어 조건부 후보만 표시합니다.']
      : []),
  ]);
  const limitations = [
    '방법론별 독립 판정과 근거는 변경하지 않고 읽기 전용으로 종합했습니다.',
    '동일 오행의 반복 횟수나 방법론 수를 점수·가중치·투표로 사용하지 않습니다.',
    '동일 위치·천간·지지 경로에서 확정 유리와 확정 불리가 함께 확인된 경우에만 실제 작용 상반으로 분류합니다.',
    '병약의 병 원인·대상 경로와 약 경로는 구분했으며, 병의 대상이 된 경로를 자동으로 기신으로 취급하지 않습니다.',
    '종격의 생조 차단 경로는 일반 명식에서 불리한 오행이라는 뜻이 아니라 종격 성립을 제한하는 반증으로 보존합니다.',
    '원국 통합 결과는 대운·세운·월운의 실제 작용 변화나 분야별 사건을 자동 확정하지 않습니다.',
  ];
  const methodology = getResearchInterpretationMethodology('M-YONGSHIN-INTEGRATION');
  const upstreamClaimRefs = unique([
    ...methods.map((method) => method.claimId),
    ...(input.comparisonClaimIds ?? []),
  ]);
  const sourceRefs = unique([
    ...methodology.sourceIds,
    ...methods.flatMap((method) => method.sourceRefs),
    ...(input.historicalComparison ? [input.historicalComparison.datasetRef] : []),
  ]);
  const factRefs = unique([
    ...methods.flatMap((method) => method.factRefs),
    ...SLOTS.map((slot) => 'pillars.' + slot),
    'derivedFacts.hiddenStems',
    'derivedFacts.structuralRelations',
    'derivedFacts.stemInteractionSettlements',
    ...(input.historicalComparison ? ['researchData.' + input.historicalComparison.datasetRef] : []),
  ]);
  const value = {
    status,
    methods,
    ...(input.historicalComparison ? { historicalComparison: input.historicalComparison } : {}),
    roleActions,
    relationships,
    elements,
    coreActions,
    conditionalActions,
    unfavorableActions,
    conditionalUnfavorableActions,
    counterevidence,
    unresolved,
    limitations,
    sameElementIsNotConflict: true as const,
    elementFrequencyIsNotPriority: true as const,
    forceSingleWinner: false as const,
    globalAssignmentAuthorized: false as const,
    researchOnly: true as const,
  };
  const hash = deterministicContentHash({
    snapshotId: input.snapshotId,
    scenarioRef: input.scenarioRef,
    value,
    upstreamClaimRefs,
  }).slice(0, 24);
  const methodologyRef = { id: methodology.methodologyId, version: methodology.version };
  const ruleRefs = [{
    ruleId: 'expert-natal-yongshin-integration.' + status,
    version: '1.0.0-research',
    evaluationId: 'expert_yongshin_integration_eval_' + hash,
  }];
  const claim: InterpretationClaim = {
    claimId: 'expert_yongshin_integration_' + hash,
    schemaVersion: '1.0.0',
    snapshotId: input.snapshotId,
    ...(input.scenarioRef ? { scenarioRef: input.scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin', subcategory: 'integrated' },
    claimType: 'YONGSHIN_INTEGRATED_SYNTHESIS',
    subject: 'six_method_yongshin_synthesis',
    predicate: 'bounded_role_preserving_integration',
    value,
    methodologyRef,
    ruleRefs,
    factRefs,
    upstreamClaimRefs,
    sourceRefs,
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId,
    methodologyRef,
    factRefs,
    upstreamClaimRefs,
    sourceRefs,
    ruleRefs: ruleRefs.map(({ ruleId, version }) => ({ id: ruleId, version })),
  };
  return { ...value, claim, index };
}
