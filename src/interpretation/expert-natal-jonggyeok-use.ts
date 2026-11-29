import type { FiveElement, HeavenlyStem, EarthlyBranch, PillarFact, PillarSlot } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { deterministicContentHash } from './rule-registry.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import { R134_SOURCE_REFERENCES } from '../research/general-natal-special-pattern-exit-adversarial-corpus.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];
const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const;
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};
const GENERATOR: Readonly<Record<FiveElement, FiveElement>> = {
  목: '수', 화: '목', 토: '화', 금: '토', 수: '금',
};
const CONTROLLED_BY: Readonly<Record<FiveElement, FiveElement>> = {
  목: '금', 화: '수', 토: '목', 금: '화', 수: '토',
};
const LIFE_STAGE_START: Readonly<Record<HeavenlyStem, EarthlyBranch>> = {
  갑: '해', 을: '오', 병: '인', 정: '유', 무: '인',
  기: '유', 경: '사', 신: '자', 임: '신', 계: '묘',
};
const METHOD = { id: 'M-SPECIAL-FOLLOW', version: '0.1.0-research' } as const;
const SOURCES = [
  INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
  R134_SOURCE_REFERENCES.selectedCommentary.sourceId,
] as const;

export type JonggyeokType =
  | 'jongjae'
  | 'jonggwan'
  | 'jongah'
  | 'jonggang'
  | 'jongwang'
  | 'jeonwang';
export type JonggyeokStatus =
  | 'general'
  | 'candidate'
  | 'partial_conditions'
  | 'established'
  | 'conditional'
  | 'not_established'
  | 'broken'
  | 'transformed'
  | 'withheld';
export type JonggyeokRole = 'peer' | 'resource' | 'officer' | 'output' | 'wealth';
type PathState = 'effective' | 'observed' | 'restricted' | 'withheld';
type RootState = 'working' | 'light' | 'partially_weakened' | 'limited' | 'lost' | 'withheld';

export interface JonggyeokPathEvidence {
  id: string;
  slot: PillarSlot;
  channel: 'stem' | 'branch';
  role: JonggyeokRole;
  element: FiveElement;
  state: PathState;
  phase: ReturnType<typeof seasonalElementPhase>;
  origin: readonly PillarSlot[];
  counterPositions: readonly PillarSlot[];
  blockingRelationIds: readonly string[];
  relationIds: readonly string[];
}

export interface JonggyeokRootEvidence {
  position: PillarSlot;
  state: RootState;
  relationIds: readonly string[];
  blockingRelationIds: readonly string[];
}

export interface JonggyeokSpecialEvidence {
  form: string;
  state: string;
  reason: string;
  relationIds: readonly string[];
}

export interface JonggyeokMethodEvidence {
  method: 'geju' | 'fuyi' | 'tiaohou' | 'bingyak' | 'tongguan';
  status: string;
  favorableElements: readonly FiveElement[];
  conditionalFavorableElements: readonly FiveElement[];
  unfavorableElements: readonly FiveElement[];
  conditionalUnfavorableElements: readonly FiveElement[];
  claimId?: string;
  sourceRefs?: readonly string[];
}

export interface JonggyeokInput {
  snapshotId: string;
  scenarioRef?: string;
  pillars: Readonly<Partial<Record<PillarSlot, PillarFact | undefined>>>;
  strength: {
    verdict: string;
    followCandidate?: JonggyeokRole | 'unsettled';
    roots: readonly JonggyeokRootEvidence[];
    paths: readonly JonggyeokPathEvidence[];
    specialReview: readonly {
      signal: string;
      state: string;
      basis: string;
      relationIds: readonly string[];
    }[];
    claimId?: string;
    factRefs?: readonly string[];
    sourceRefs?: readonly string[];
  };
  pattern: {
    status: string;
    special: readonly JonggyeokSpecialEvidence[];
    ordinaryCandidatePresent?: boolean;
    selected?: { family: string };
    rescue?: { completesPattern?: boolean };
    claimId?: string;
    factRefs?: readonly string[];
    sourceRefs?: readonly string[];
  };
  ordinaryUse: {
    status: string;
    monthUseState: string;
    claimId?: string;
  };
  methods: readonly JonggyeokMethodEvidence[];
  retainedBureaus?: readonly {
    kind: string;
    element: FiveElement;
    positions: readonly PillarSlot[];
    effectiveness: string;
  }[];
}

export interface JonggyeokCandidate {
  type: JonggyeokType;
  label: string;
  targetRole: JonggyeokRole;
  targetElement: FiveElement;
  sourceSignals: readonly string[];
  rationale: readonly string[];
}

export const JONGGYEOK_V1_TAXONOMY = Object.freeze({
  jongjae: {
    label: '종재격',
    definition: '일월 관계가 일반 종강·종왕 분류가 아니며, 일간 임절과 재성 월령·투출·통근 기세가 함께 확인되는 종재 유형',
    entry: '재성 월령 + 일간 임절 + 독립 비겁·인성 생조 부재',
  },
  jonggwan: {
    label: '종관살격',
    definition: '일간 임절 상태에서 관성 또는 칠살 월령의 투출·통근 기세를 따르는 유형',
    entry: '관살 월령 + 일간 임절 + 독립 비겁·인성 생조 부재',
  },
  jongah: {
    label: '종아격',
    definition: '일간 임절 상태에서 식상 월령의 투출·통근 기세를 따르는 유형',
    entry: '식상 월령 + 일간 임절 + 독립 비겁·인성 생조 부재',
  },
  jonggang: {
    label: '종강격',
    definition: '인성과 비겁의 실제 생조 경로가 함께 주도하는 종강 유형',
    entry: '인비 양쪽의 작동 경로 + 독립 근 + 반대 기세 부재',
  },
  jongwang: {
    label: '종왕격',
    definition: '인성 주도보다 비겁 중심의 일원화된 기세가 주도하는 종왕 유형',
    entry: '비겁 중심 월령·실제 경로 + 독립 근 + 인성의 별도 주도 부재',
  },
  jeonwang: {
    label: '전왕격',
    definition: '일간과 같은 오행의 월령 포함 삼합·방합이 실제로 유지되는 전일한 유형',
    entry: '일간 오행과 일치하는 월령 포함 유효 회국 + 다른 오행의 실제 개입 부재',
  },
} as const);

const TYPE_LABEL: Readonly<Record<JonggyeokType, string>> = {
  jongjae: JONGGYEOK_V1_TAXONOMY.jongjae.label,
  jonggwan: JONGGYEOK_V1_TAXONOMY.jonggwan.label,
  jongah: JONGGYEOK_V1_TAXONOMY.jongah.label,
  jonggang: JONGGYEOK_V1_TAXONOMY.jonggang.label,
  jongwang: JONGGYEOK_V1_TAXONOMY.jongwang.label,
  jeonwang: JONGGYEOK_V1_TAXONOMY.jeonwang.label,
};

const FOLLOW_FORMS: Readonly<Record<string, JonggyeokType>> = {
  종재격: 'jongjae',
  종관살격: 'jonggwan',
  종아격: 'jongah',
  종강격: 'jonggang',
  전왕격: 'jeonwang',
};

const METHOD_LABEL: Readonly<Record<JonggyeokMethodEvidence['method'], string>> = {
  geju: '격국용신',
  fuyi: '억부용신',
  tiaohou: '조후용신',
  bingyak: '병약용신',
  tongguan: '통관용신',
};

function roleOf(day: FiveElement, other: FiveElement): JonggyeokRole {
  if (day === other) return 'peer';
  if (GENERATES[other] === day) return 'resource';
  if (GENERATES[day] === other) return 'output';
  if (CONTROLS[day] === other) return 'wealth';
  return 'officer';
}

function roleElement(day: FiveElement, role: JonggyeokRole): FiveElement {
  if (role === 'peer') return day;
  if (role === 'resource') return GENERATOR[day];
  if (role === 'output') return GENERATES[day];
  if (role === 'wealth') return CONTROLS[day];
  return CONTROLLED_BY[day];
}

function dayMasterLifeStage(stem: HeavenlyStem, branch: EarthlyBranch, yinYang: string) {
  const start = BRANCHES.indexOf(LIFE_STAGE_START[stem] as (typeof BRANCHES)[number]);
  const current = BRANCHES.indexOf(branch as (typeof BRANCHES)[number]);
  if (start < 0 || current < 0) return undefined;
  const forward = yinYang === '양';
  const offset = forward
    ? (current - start + 12) % 12
    : (start - current + 12) % 12;
  const stages = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  return stages[offset];
}

function active(path: JonggyeokPathEvidence) {
  return path.state === 'effective' &&
    path.origin.length > 0 &&
    path.counterPositions.length === 0 &&
    path.blockingRelationIds.length === 0;
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function typeForRole(role: JonggyeokRole): JonggyeokType {
  return role === 'wealth' ? 'jongjae'
    : role === 'officer' ? 'jonggwan'
      : role === 'output' ? 'jongah'
        : role === 'resource' ? 'jonggang' : 'jongwang';
}

function makeCandidate(
  type: JonggyeokType,
  dayElement: FiveElement,
  sourceSignals: readonly string[],
  rationale: readonly string[],
): JonggyeokCandidate {
  const targetRole: JonggyeokRole =
    type === 'jongjae' ? 'wealth'
      : type === 'jonggwan' ? 'officer'
        : type === 'jongah' ? 'output'
          : 'peer';
  return {
    type,
    label: TYPE_LABEL[type],
    targetRole,
    targetElement: roleElement(dayElement, targetRole),
    sourceSignals: unique(sourceSignals),
    rationale: unique(rationale),
  };
}

function compareMethods(
  primaryElement: FiveElement | undefined,
  methods: readonly JonggyeokMethodEvidence[],
) {
  const comparisons = methods.map((method) => {
    const confirmed = unique(method.favorableElements);
    const conditional = unique(method.conditionalFavorableElements);
    const elements = unique([...confirmed, ...conditional]);
    const same = primaryElement !== undefined && elements.includes(primaryElement);
    const different = primaryElement !== undefined && elements.length > 0 && !same;
    return {
      method: method.method,
      label: METHOD_LABEL[method.method],
      status: method.status,
      elements,
      relation: primaryElement === undefined || elements.length === 0
        ? 'not_comparable' as const
        : same ? 'coexisting' as const : different ? 'different_conclusion' as const : 'not_comparable' as const,
      conflicts: different
        ? elements.map((element) => ({
            element,
            state: confirmed.includes(element) ? 'confirmed' as const : 'conditional' as const,
            reason: '종격용신과 다른 오행을 제시하지만 각 방법론의 적용 조건과 실제 경로를 별도로 보존합니다.',
          }))
        : [],
      ...(method.claimId ? { claimId: method.claimId } : {}),
    };
  });
  const conflicts = comparisons.flatMap((item) =>
    item.conflicts.map((conflict) => ({
      method: item.method,
      label: item.label,
      ...conflict,
    })),
  );
  return {
    status: primaryElement === undefined || comparisons.every((item) => item.elements.length === 0)
      ? 'insufficient_evidence' as const
      : conflicts.some((item) => item.state === 'confirmed')
        ? 'method_specific_difference' as const
        : conflicts.length ? 'conditional_difference' as const : 'coexisting' as const,
    comparisons,
    conflicts,
    sameElementIsNotConflict: true as const,
    forceSingleWinner: false as const,
    globalPriorityAuthorized: false as const,
  };
}

export function judgeExpertNatalJonggyeok(input: JonggyeokInput) {
  const { pillars } = input;
  const complete = SLOTS.every((slot) => pillars[slot] !== undefined);
  const day = pillars.day;
  const month = pillars.month;
  const dayElement = day?.stem.element;
  const monthElement = month?.branch.element;
  const linJue = day === undefined
    ? undefined
    : dayMasterLifeStage(day.stem.value, day.branch.value, day.stem.yinYang) === '절';
  const lifeStage = day === undefined
    ? undefined
    : dayMasterLifeStage(day.stem.value, day.branch.value, day.stem.yinYang);
  const monthRole = dayElement && monthElement ? roleOf(dayElement, monthElement) : undefined;
  const activePaths = input.strength.paths.filter(active);
  const uncertainPaths = input.strength.paths.filter((path) =>
    (path.role === 'peer' || path.role === 'resource') &&
    (path.state === 'withheld' || path.state === 'restricted' ||
      path.blockingRelationIds.length > 0 || path.counterPositions.length > 0),
  );
  const peerPaths = activePaths.filter((path) => path.role === 'peer');
  const resourcePaths = activePaths.filter((path) => path.role === 'resource');
  const challengePaths = activePaths.filter((path) =>
    path.role === 'wealth' || path.role === 'officer' || path.role === 'output',
  );
  const specialForms = input.pattern.special.filter((item) => FOLLOW_FORMS[item.form] !== undefined);
  const retainedSameElementBureau = dayElement !== undefined &&
    (input.retainedBureaus ?? []).some((bureau) =>
      bureau.effectiveness === 'retained' &&
      bureau.element === dayElement &&
      bureau.positions.includes('month') &&
      (bureau.kind === 'three_combination' || bureau.kind === 'directional'),
    );
  const candidates: JonggyeokCandidate[] = [];

  if (complete && dayElement && monthRole && monthElement) {
    const addFollow = (role: JonggyeokRole, type: JonggyeokType, form: string) => {
      if (monthRole !== role) return;
      const signal = specialForms.find((item) => item.form === form);
      const strengthSignal = input.strength.followCandidate === role;
      if (!signal && !strengthSignal) return;
      candidates.push(makeCandidate(
        type,
        dayElement,
        [
          ...(signal ? [signal.form, signal.state, ...signal.relationIds] : []),
          ...(strengthSignal ? ['strength_follow_candidate'] : []),
        ],
        [
          '월령의 십성 계열과 종하는 대상이 일치합니다.',
          '후보 신호와 종격 성립은 별도로 판정합니다.',
        ],
      ));
    };
    addFollow('wealth', 'jongjae', '종재격');
    addFollow('officer', 'jonggwan', '종관살격');
    addFollow('output', 'jongah', '종아격');

    const exclusiveSignal = input.strength.specialReview.some((item) =>
      item.signal === 'EXCLUSIVE_FORCE_CANDIDATE' && item.state === 'credible_candidate',
    );
    const jonggangSignal = specialForms.find((item) => item.form === '종강격');
    if (
      (monthRole === 'peer' || monthRole === 'resource') &&
      (jonggangSignal || (exclusiveSignal && peerPaths.length > 0 && resourcePaths.length > 0))
    ) {
      candidates.push(makeCandidate(
        'jonggang', dayElement,
        [...(jonggangSignal ? [jonggangSignal.form, jonggangSignal.state, ...jonggangSignal.relationIds] : []),
          ...(peerPaths.length && resourcePaths.length ? ['peer_resource_joint_support'] : [])],
        ['인성과 비겁의 실제 생조 경로가 함께 주도하는 종강 분류입니다.'],
      ));
    }
    if (
      monthRole === 'peer' &&
      resourcePaths.length === 0 &&
      peerPaths.length > 0 &&
      exclusiveSignal
    ) {
      candidates.push(makeCandidate(
        'jongwang', dayElement, ['peer_led_follow_prosperous'],
        ['월령과 실제 작용 경로가 비겁 중심으로 연결되는 종왕 분류입니다.'],
      ));
    }
    const jeonwangSignal = specialForms.find((item) => item.form === '전왕격');
    if (retainedSameElementBureau || jeonwangSignal) {
      candidates.push(makeCandidate(
        'jeonwang', dayElement,
        [...(retainedSameElementBureau ? ['retained_same_element_bureau'] : []),
          ...(jeonwangSignal ? [jeonwangSignal.form, jeonwangSignal.state, ...jeonwangSignal.relationIds] : [])],
        ['일간과 같은 오행의 월령 포함 회국 또는 기존 전왕 후보 신호를 확인했습니다.'],
      ));
    }
  }

  const dedupedCandidates = [...new Map(candidates.map((candidate) => [candidate.type, candidate])).values()];
  const priority: readonly JonggyeokType[] = ['jeonwang', 'jongwang', 'jonggang', 'jongjae', 'jonggwan', 'jongah'];
  const eligibleCandidates = dedupedCandidates.filter((candidate) =>
    candidate.type === 'jeonwang'
      ? retainedSameElementBureau && activePaths.every((path) => path.element === dayElement)
      : candidate.type === 'jongwang'
        ? peerPaths.length > 0 && resourcePaths.length === 0
        : candidate.type === 'jonggang'
          ? peerPaths.length > 0 && resourcePaths.length > 0
          : true,
  );
  const selectionPool = eligibleCandidates.length ? eligibleCandidates : dedupedCandidates;
  const selected = selectionPool.length === 1
    ? selectionPool[0]
    : selectionPool.length > 1
      ? [...selectionPool].sort((a, b) => priority.indexOf(a.type) - priority.indexOf(b.type))[0]
      : undefined;

  const baseHolds: string[] = [];
  if (!complete) baseHolds.push('네 기둥이 모두 확정되지 않아 종격 후보와 성립을 판정하지 않습니다.');
  if (complete && !dedupedCandidates.length) baseHolds.push('종격 후보를 확인하지 못했습니다. 일반 격국·억부 판정 경로를 유지합니다.');
  if (dedupedCandidates.length > 1) baseHolds.push('복수의 종격 유형 신호가 겹쳐 우선 유형을 단정하지 않고 유형별 근거를 보존합니다.');
  if (input.pattern.status === 'broken' || input.pattern.status === 'damaged') {
    baseHolds.push('일반 격국의 파격·손상은 종격 진입의 증거가 아닙니다. 일반 격국 경로를 별도로 보존합니다.');
  }

  let status: JonggyeokStatus = !complete ? 'withheld' : !selected ? 'general' : 'candidate';
  let targetPaths: JonggyeokPathEvidence[] = [];
  let targetBranchPath: JonggyeokPathEvidence | undefined;
  let targetStemPath: JonggyeokPathEvidence | undefined;
  let supportBlockers: JonggyeokPathEvidence[] = [];
  let supportBlockerRootPositions: PillarSlot[] = [];
  let targetCounterPaths: JonggyeokPathEvidence[] = [];
  let uncertainBlockers: JonggyeokPathEvidence[] = [];
  let continuity: 'confirmed' | 'partial' | 'unresolved' = 'unresolved';
  let targetPhase: ReturnType<typeof seasonalElementPhase> | undefined;
  let rescuePathIds: string[] = [];
  let transformedFrom: JonggyeokType | undefined;
  let transformedToType: JonggyeokType | undefined;
  let transformedToElement: FiveElement | undefined;

  if (selected && complete && dayElement && monthElement && day && month) {
    const followTarget = selected.type === 'jongjae' || selected.type === 'jonggwan' || selected.type === 'jongah';
    const strongTarget = selected.type === 'jonggang' || selected.type === 'jongwang' || selected.type === 'jeonwang';
    targetPhase = seasonalElementPhase(monthElement, selected.targetElement);
    targetPaths = activePaths.filter((path) =>
      selected.type === 'jonggang' ? path.role === 'peer' || path.role === 'resource'
        : selected.type === 'jongwang' ? path.role === 'peer'
          : selected.type === 'jeonwang' ? path.element === dayElement
            : path.role === selected.targetRole,
    );
    targetBranchPath = targetPaths.find((path) =>
      path.channel === 'branch' && path.slot === 'month' && path.state === 'effective',
    );
    targetStemPath = targetPaths.find((path) =>
      path.channel === 'stem' && path.state === 'effective' && path.origin.length > 0,
    );
    const distinctTargetPositions = new Set(targetPaths.map((path) => path.slot));
    continuity = targetBranchPath && targetStemPath && distinctTargetPositions.size >= 2
      ? 'confirmed'
      : targetPaths.length > 0 ? 'partial' : 'unresolved';

    supportBlockers = followTarget
      ? activePaths.filter((path) => path.role === 'peer' || path.role === 'resource')
      : [];
    supportBlockerRootPositions = followTarget
      ? input.strength.roots.filter((root) => root.state === 'working').map((root) => root.position)
      : [];
    targetCounterPaths = followTarget
      ? activePaths.filter((path) => CONTROLS[selected.targetElement] === path.element)
      : [];
    uncertainBlockers = followTarget
      ? uncertainPaths
      : input.strength.paths.filter((path) =>
          (path.role === 'wealth' || path.role === 'officer' || path.role === 'output') &&
          (path.state === 'withheld' || path.state === 'restricted'),
        );

    const ordinaryPatternEstablished =
      ['established', 'changed', 'rescued'].includes(input.pattern.status) &&
      input.ordinaryUse.monthUseState === 'confirmed';
    const ordinaryPatternUnresolved =
      input.pattern.status === 'candidate' ||
      ((input.pattern.status === 'withheld' || input.pattern.status === 'damaged' ||
        input.pattern.status === 'broken') && input.pattern.ordinaryCandidatePresent === true) ||
      input.ordinaryUse.status === 'conditional' ||
      input.ordinaryUse.monthUseState === 'conditional';

    const followPrerequisites = !followTarget ||
      (linJue === true && roleOf(dayElement, monthElement) !== 'peer' &&
        roleOf(dayElement, monthElement) !== 'resource');
    const strongTypePrerequisites = selected.type === 'jonggang'
      ? peerPaths.length > 0 && resourcePaths.length > 0
      : selected.type === 'jongwang'
        ? peerPaths.length > 0 && resourcePaths.length === 0
        : selected.type === 'jeonwang'
          ? retainedSameElementBureau && activePaths.every((path) => path.element === dayElement)
          : false;
    const strongPrerequisites = !strongTarget ||
      (strongTypePrerequisites &&
        input.strength.roots.some((root) => root.state === 'working' && root.position !== 'month') &&
        challengePaths.length === 0 &&
        input.strength.paths.every((path) =>
          path.role === 'peer' || path.role === 'resource' ||
          path.state !== 'effective',
        ));
    const targetReady = followTarget
      ? continuity === 'confirmed' && targetPhase === '旺'
      : selected.type === 'jeonwang'
        ? strongPrerequisites && continuity === 'confirmed' && targetBranchPath !== undefined && targetPaths.length >= 2
        : strongPrerequisites && continuity === 'confirmed' && targetPaths.length >= 2;
    const explicitTargetBreak = targetCounterPaths.length > 0 ||
      targetPaths.some((path) => path.state === 'restricted' || path.state === 'withheld');
    const ordinaryBlock = ordinaryPatternEstablished;
    const unresolvedRoot = uncertainBlockers.length > 0 ||
      input.strength.roots.some((root) =>
        root.state === 'light' || root.state === 'partially_weakened' ||
        root.state === 'limited' || root.state === 'withheld',
      );

    for (const blocker of uncertainBlockers) {
      const rescuers = activePaths.filter((path) =>
        path.id !== blocker.id &&
        CONTROLS[path.element] === blocker.element &&
        (path.slot === blocker.slot ||
          Math.abs(SLOTS.indexOf(path.slot) - SLOTS.indexOf(blocker.slot)) <= 1),
      );
      if (rescuers.length) rescuePathIds.push(...rescuers.map((path) => path.id));
    }
    rescuePathIds = unique(rescuePathIds);

    if (ordinaryBlock) {
      status = 'not_established';
      baseHolds.push('월령의 일반 격국용 작용이 확정되어 종격으로 대체하지 않습니다.');
    } else if (ordinaryPatternUnresolved) {
      status = targetReady ? 'conditional' : 'partial_conditions';
      baseHolds.push('일반 격국의 성립·파격·구응 상태가 확정되지 않아 종격과 일반 경로의 취사를 유보합니다.');
    } else if (!followPrerequisites) {
      status = 'not_established';
      baseHolds.push('종재·종관살·종아 후보의 일간 임절 및 일월 관계 조건이 충족되지 않습니다.');
    } else if (supportBlockers.length > 0 || supportBlockerRootPositions.length > 0 || targetCounterPaths.length > 0) {
      status = explicitTargetBreak ? 'broken' : 'not_established';
      baseHolds.push(supportBlockers.length || supportBlockerRootPositions.length
        ? '독립적으로 작용하는 비겁·인성의 생조 경로 또는 근이 남아 종하는 구조를 확정하지 않습니다.'
        : '종하는 오행을 직접 제어하는 실제 경로가 남아 종격이 성립하지 않습니다.');
    } else if (unresolvedRoot || uncertainBlockers.length > 0) {
      status = targetReady ? 'conditional' : 'partial_conditions';
      baseHolds.push('근의 유지·약화·제한 또는 생조 경로가 완전히 확정되지 않아 종격 성립을 조건부로 둡니다.');
    } else if (!targetReady) {
      status = targetPaths.length ? 'partial_conditions' : 'candidate';
      baseHolds.push('월령·투출·통근·계절 기세가 하나의 실제 작용 경로로 이어지는 조건이 부족합니다.');
    } else if (selected.type === 'jeonwang' && targetPaths.some((path) => path.element !== dayElement)) {
      status = 'broken';
      baseHolds.push('전왕 후보의 회국과 다른 오행의 실제 작용이 함께 남아 전일한 구조가 아닙니다.');
    } else {
      status = 'established';
    }

    const retainedChangedBureau = (input.retainedBureaus ?? []).find((bureau) =>
      bureau.effectiveness === 'retained' &&
      bureau.positions.includes('month') &&
      bureau.element !== monthElement &&
      roleOf(dayElement, bureau.element) !== selected.targetRole,
    );
    if (retainedChangedBureau && status === 'established') {
      status = 'transformed';
      transformedFrom = selected.type;
      transformedToElement = retainedChangedBureau.element;
      transformedToType = typeForRole(roleOf(dayElement, retainedChangedBureau.element));
      baseHolds.push('월령을 포함한 유효 회국이 기존 후보와 다른 기세를 형성했습니다. 새 유형은 후보로 기록하고 별도 성립 조건을 다시 확인합니다.');
    }
  }

  const confirmed = status === 'established';
  const primaryElement = confirmed && selected ? selected.targetElement : undefined;
  const favorablePathIds = confirmed
    ? unique(targetPaths.filter(active).map((path) => path.id))
    : [];
  const unfavorablePathIds = unique([
    ...supportBlockers.map((path) => path.id),
    ...targetCounterPaths.map((path) => path.id),
  ]);
  const conditionalFavorablePathIds = status === 'conditional' ||
    status === 'partial_conditions' || status === 'transformed'
    ? unique(targetPaths.map((path) => path.id))
    : [];
  const conditionalUnfavorablePathIds = unique(uncertainBlockers.map((path) => path.id));
  const methodComparison = compareMethods(primaryElement, input.methods);
  if (status === 'general') baseHolds.push('특수격 후보 신호가 없어 일반 억부·격국 판정을 그대로 유지합니다.');
  if (status === 'not_established') baseHolds.push('종격용신은 확정하지 않고 일반 격국·억부 결과를 유지합니다.');
  if (status === 'broken') baseHolds.push('종격 후보의 기세를 깨는 실제 생조·제어 경로가 확인되어 파격으로 판정합니다.');
  if (status === 'conditional') baseHolds.push('종격 성립은 조건부이며 종격용신을 확정하지 않습니다.');
  if (status === 'transformed') baseHolds.push('변격은 기존 후보와 구분해 표시하며, 전체 용신 우선순위를 확정하지 않습니다.');

  const result = {
    status,
    candidates: dedupedCandidates,
    selectedType: selected?.type,
    selectedLabel: selected?.label,
    transformedFrom,
    transformedToType,
    transformedToElement,
    monthCommandRole: monthRole,
    dayMasterElement: dayElement,
    dayMasterLifeStage: lifeStage,
    dayMasterLinJue: linJue,
    targetElement: selected?.targetElement,
    targetRole: selected?.targetRole,
    targetPhase,
    targetForce: {
      continuity,
      pathIds: unique(targetPaths.map((path) => path.id)),
      paths: targetPaths,
      branchAnchorPathId: targetBranchPath?.id,
      exposedRootedPathId: targetStemPath?.id,
      independentRootPositions: input.strength.roots
        .filter((root) => root.state === 'working' && root.position !== 'month')
        .map((root) => root.position),
      supportBlockerPathIds: unique(supportBlockers.map((path) => path.id)),
      supportBlockerRootPositions: unique(supportBlockerRootPositions),
      counterPathIds: unique(targetCounterPaths.map((path) => path.id)),
      rescuePathIds,
    },
    use: {
      primaryElement,
      favorablePathIds,
      conditionalFavorablePathIds,
      unfavorablePathIds,
      unfavorableRootPositions: unique(supportBlockerRootPositions),
      conditionalUnfavorablePathIds,
      rescuePathIds,
      globalAssignmentAuthorized: false as const,
    },
    ordinaryFallback:
      status === 'general' || status === 'not_established' || status === 'broken'
        ? 'retain_general_geju_and_fuyi' as const
        : status === 'withheld' ? 'withhold' as const : 'special_path_candidate' as const,
    methodologyComparison: methodComparison,
    holds: unique(baseHolds),
    researchOnly: true as const,
    globalAssignmentAuthorized: false as const,
  };

  const upstreamClaimRefs = unique([
    ...(input.strength.claimId ? [input.strength.claimId] : []),
    ...(input.pattern.claimId ? [input.pattern.claimId] : []),
    ...(input.ordinaryUse.claimId ? [input.ordinaryUse.claimId] : []),
    ...input.methods.flatMap((method) => method.claimId ? [method.claimId] : []),
  ]);
  const factRefs = unique([
    ...SLOTS.map((slot) => 'pillars.' + slot),
    ...SLOTS.map((slot) => 'derivedFacts.hiddenStems.' + slot),
    'derivedFacts.structuralRelations',
    'derivedFacts.stemInteractionSettlements',
  ]);
  const sourceRefs = unique([
    ...SOURCES,
    ...(input.strength.sourceRefs ?? []),
    ...(input.pattern.sourceRefs ?? []),
    ...input.methods.flatMap((method) => method.sourceRefs ?? []),
    'R029:day-month-same-follow-strong',
    'R029:day-month-different-daymaster-extinct-follow-officer-kill',
    'R029:day-month-different-daymaster-extinct-follow-wealth',
    'R029:day-month-different-daymaster-extinct-follow-output',
    'R029:month-order-has-usable-yongshen',
    'R029:visible-ordinary-path',
    'R029:broken-ordinary-pattern-is-not-month-order-useless',
    'R134:ordinary-failure-counterexample',
  ]);
  const hash = deterministicContentHash({
    snapshotId: input.snapshotId,
    scenarioRef: input.scenarioRef,
    result,
  }).slice(0, 24);
  const ruleId = 'expert-natal-jonggyeok.' + status;
  const ruleRefs = [{
    ruleId,
    version: '1.0.0-research',
    evaluationId: 'expert_jonggyeok_eval_' + hash,
  }];
  const claim: InterpretationClaim = {
    claimId: 'expert_jonggyeok_' + hash,
    schemaVersion: '1.0.0',
    snapshotId: input.snapshotId,
    ...(input.scenarioRef ? { scenarioRef: input.scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin', subcategory: 'jonggyeok' },
    claimType: 'SPECIAL_PATTERN_USE',
    subject: 'special_follow_pattern',
    predicate: 'bounded_special_pattern_judgment',
    value: result,
    methodologyRef: METHOD,
    ruleRefs,
    factRefs,
    upstreamClaimRefs,
    sourceRefs,
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId,
    factRefs,
    upstreamClaimRefs,
    sourceRefs,
    methodologyRef: METHOD,
    ruleRefs: ruleRefs.map(({ ruleId: id, version }) => ({ id, version })),
  };
  return { ...result, methodologyRef: METHOD, claim, index };
}
