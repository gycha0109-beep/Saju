import { getBranchTenGod, getHeavenlyStemElement, getTenGod } from 'manseryeok';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import type {
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StemInteractionSettlementFact,
  TenGod,
} from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import { GENERAL_NATAL_GEJU_CANDIDATE_SOURCE_REFERENCES } from '../research/general-natal-geju-candidate-source-frontier.js';
import { isGeneralNatalGejuMixedQiMonthBranch } from '../research/general-natal-geju-mixed-qi-transparency-source-boundary.js';
import type { GeneralNatalGejuSelectionSignalObservationReport } from '../research/general-natal-geju-selection-signal-observation.js';
import type { IntrinsicRootClass } from '../research/i18c-root-class-evidence.js';
import { GENERAL_NATAL_GEJU_MONTH_ORDER_HIDDEN_STEM_SELECTION_ADMISSION_SOURCE_REFERENCES } from '../research/general-natal-geju-month-order-hidden-stem-selection-admission-review.js';
import type { RootRelationEffectReviewReport } from '../research/i18d-root-relation-review.js';
import type { SpecialPatternReviewRouterReport } from '../research/i18e-special-pattern-review-router.js';
import { I36_TRADITIONAL_STEM_TRANSFORMATION_REFERENCES } from '../research/i36-challenge-target-combination-transformation-policy-methodology-review.js';
import type { GeneralNatalSourceScopedBranchBreakCandidate } from '../research/general-natal-source-scoped-branch-break.js';
import {
  evaluateYangrenMonthCommand,
  GENERAL_NATAL_YANGREN_MONTH_COMMAND_SOURCE,
} from '../research/general-natal-yangren-month-command-authority.js';
import { GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_SOURCE } from '../research/general-natal-bounded-sizhu-four-yang-lu-root-presence-authority.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import { deterministicContentHash } from './rule-registry.js';
import {
  listNatalUnresolvedBranchContacts,
  type assessNatalClashRootEffects,
} from './natal-clash-root-effect.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const;
const EXPOSED = ['year', 'month', 'hour'] as const;
const METHOD = { id: 'M-GEJU-MONTH-ORDER', version: '0.1.0-research' } as const;
const VERSION = '1.0.0-research';
const ZIPING = INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId;
const MONTH_ORDER = GENERAL_NATAL_GEJU_CANDIDATE_SOURCE_REFERENCES;
const YIN = GENERAL_NATAL_GEJU_MONTH_ORDER_HIDDEN_STEM_SELECTION_ADMISSION_SOURCE_REFERENCES;

const LABEL = {
  정관: '정관격',
  편관: '칠살격',
  정재: '정재격',
  편재: '편재격',
  정인: '정인격',
  편인: '편인격',
  식신: '식신격',
  상관: '상관격',
} as const;
type OrdinaryRole = keyof typeof LABEL;
type Family = OrdinaryRole | '건록' | '양인' | '월겁';
type Basis =
  | 'principal'
  | 'other_exposure'
  | 'mixed_exposure'
  | 'mixed_bureau'
  | 'month_lu'
  | 'month_blade'
  | 'month_peer';
type Status =
  | 'candidate'
  | 'conditions_met'
  | 'established'
  | 'conditional'
  | 'damaged'
  | 'broken'
  | 'rescued'
  | 'changed'
  | 'withheld';
type Pillars = Readonly<Record<PillarSlot, PillarFact>>;
type Link = { id: string; positions: readonly PillarSlot[] };
type Formation = ReturnType<typeof assessNatalClashRootEffects>['structures'][number];

interface Inputs {
  snapshotId: string;
  scenarioRef: string | undefined;
  pillars: Readonly<Record<PillarSlot, PillarFact | undefined>>;
  selection: GeneralNatalGejuSelectionSignalObservationReport;
  rootRelation: RootRelationEffectReviewReport;
  branchBreaks: readonly GeneralNatalSourceScopedBranchBreakCandidate[];
  clashRootEffects: ReturnType<typeof assessNatalClashRootEffects> | undefined;
  settlements: readonly StemInteractionSettlementFact[] | undefined;
  specialPattern: SpecialPatternReviewRouterReport;
  monthLu: boolean;
  rootObservations: readonly {
    position: PillarSlot;
    rootClass?: IntrinsicRootClass;
    claimIds: readonly string[];
  }[];
}

export interface ExpertGejuCandidate {
  family: Family;
  label: string;
  stem: HeavenlyStem;
  basis: Basis;
  depth: 'principal' | 'other' | 'bureau_use';
  exposedAt: readonly PillarSlot[];
  evidence: readonly string[];
}

export interface Path {
  position: PillarSlot;
  component: 'stem' | 'branch';
  stem: HeavenlyStem;
  role: TenGod;
  roots: readonly PillarSlot[];
  activeRoots: readonly PillarSlot[];
  rootLimitations: readonly { position: PillarSlot; relationIds: readonly string[] }[];
  limitations: readonly string[];
}

type Phase =
  | 'conditions_observed'
  | 'partial_conditions'
  | 'ordinary_conflict'
  | 'insufficient'
  | 'needs_information';
interface SpecialReview {
  form: string;
  state: Phase;
  reason: string;
}

export interface WorkingRoute {
  basis: 'rooted_exposure' | 'resource_through_day' | 'lu_outlet' | 'food_wealth_seat';
  action: string;
  helper: Path;
  active: boolean;
  completed: boolean;
  balancePending: boolean;
  opposing: readonly Path[];
  supporting: readonly Path[];
}

interface PatternDecision {
  status: Status;
  candidates: readonly ExpertGejuCandidate[];
  special: readonly SpecialReview[];
  holds: readonly string[];
  selected?: ExpertGejuCandidate;
  transformed?: boolean;
  formation?: 'formed' | 'provisional' | 'unresolved';
  routes?: readonly WorkingRoute[];
  functionalPaths?: readonly Path[];
  counter?: readonly string[];
  monthLimits?: readonly string[];
  rescue?: {
    mechanism: 'month_clash' | 'officer_protection';
    targetId: string;
    enablingId: string;
    source: string;
    completesPattern: boolean;
  };
  settlementId?: string;
  injury?: Path;
  supportingClaimIds?: readonly string[];
}

export interface ExpertNatalPatternJudgment extends PatternDecision {
  monthBranch: PillarFact['branch']['value'] | undefined;
  hiddenStems: readonly HeavenlyStem[];
  principalStem: HeavenlyStem | undefined;
  actualCommand: 'unresolved';
  methodologyRef: typeof METHOD;
  sourceRefs: readonly string[];
  researchOnly: true;
  claim: InterpretationClaim;
  index: EvidenceIndexEntry;
}

const WEALTH = ['정재', '편재'] as const;
const OUTPUT = ['식신', '상관'] as const;
const OFFICER = ['정관', '편관'] as const;
const RESOURCE = ['정인', '편인'] as const;
const PEER = ['비견', '겁재'] as const;

function contains(roles: readonly TenGod[], role: TenGod) {
  return roles.includes(role);
}

interface Route {
  name: string;
  helper: readonly TenGod[];
  opposing: readonly TenGod[];
  needsBalanceReview?: boolean;
}

// Each route describes one mechanism in the selected text. Alternatives remain separate.
const ROUTES: Readonly<Record<Family, readonly Route[]>> = {
  정관: [
    { name: '재성이 정관을 생함', helper: WEALTH, opposing: ['상관', '편관'] },
    { name: '정관이 인성으로 이어짐', helper: RESOURCE, opposing: ['상관', '편관', ...WEALTH] },
  ],
  편관: [
    {
      name: '식신이 칠살을 제어함',
      helper: ['식신'],
      opposing: ['편인', ...WEALTH],
      needsBalanceReview: true,
    },
  ],
  정재: [
    { name: '재성이 정관을 생함', helper: ['정관'], opposing: ['상관', '편관', ...PEER] },
    {
      name: '식신이 재성을 생함',
      helper: ['식신'],
      opposing: ['편관', '편인'],
      needsBalanceReview: true,
    },
  ],
  편재: [
    { name: '재성이 정관을 생함', helper: ['정관'], opposing: ['상관', '편관', ...PEER] },
    {
      name: '식신이 재성을 생함',
      helper: ['식신'],
      opposing: ['편관', '편인'],
      needsBalanceReview: true,
    },
  ],
  정인: [
    { name: '정관이 인성을 생함', helper: ['정관'], opposing: [...WEALTH, '상관'] },
    { name: '칠살이 인성을 생함', helper: ['편관'], opposing: WEALTH, needsBalanceReview: true },
  ],
  편인: [
    { name: '정관이 인성을 생함', helper: ['정관'], opposing: [...WEALTH, '상관'] },
    { name: '칠살이 인성을 생함', helper: ['편관'], opposing: WEALTH, needsBalanceReview: true },
  ],
  식신: [{ name: '식신이 재성을 생함', helper: WEALTH, opposing: ['편인', '편관'] }],
  상관: [
    {
      name: '상관이 재성을 생함',
      helper: WEALTH,
      opposing: ['정관', '편관'],
      needsBalanceReview: true,
    },
    { name: '인성이 상관을 제어함', helper: RESOURCE, opposing: WEALTH, needsBalanceReview: true },
  ],
  건록: [
    {
      name: '재성이 정관을 생하여 건록의 기세를 조절함',
      helper: ['정관'],
      opposing: ['상관', '편관'],
    },
    { name: '식상이 재성을 생하여 건록의 기세를 이끎', helper: WEALTH, opposing: ['편관', '편인'] },
    {
      name: '식신이 칠살을 제어함',
      helper: ['편관'],
      opposing: ['편인', ...WEALTH],
      needsBalanceReview: true,
    },
  ],
  양인: [
    {
      name: '관살이 월령의 양인을 제어함',
      helper: OFFICER,
      opposing: OUTPUT,
      needsBalanceReview: true,
    },
  ],
  월겁: [
    {
      name: '재성이 정관을 생하여 월겁의 기세를 조절함',
      helper: ['정관'],
      opposing: ['상관', '편관'],
    },
    { name: '식상이 재성을 생하여 월겁의 기세를 이끎', helper: WEALTH, opposing: ['편관', '편인'] },
    {
      name: '식신이 칠살을 제어함',
      helper: ['편관'],
      opposing: ['편인', ...WEALTH],
      needsBalanceReview: true,
    },
  ],
};

function principal(day: HeavenlyStem, pillar: PillarFact) {
  const role = getBranchTenGod(day, pillar.branch.value);
  return getHiddenStemMembership(pillar.branch.value).find((stem) => getTenGod(day, stem) === role);
}

function adjacent(a: PillarSlot, b: PillarSlot) {
  return Math.abs(SLOTS.indexOf(a) - SLOTS.indexOf(b)) === 1;
}

function label(family: Family) {
  return family in LABEL ? LABEL[family as OrdinaryRole] : family;
}

function adjudicate(input: Inputs, pillars: Pillars): PatternDecision {
  const day = pillars.day.stem.value;
  const month = pillars.month.branch.value;
  const main = principal(day, pillars.month);
  const formations = input.clashRootEffects?.structures ?? [];
  const monthFormations = formations.filter((group) => group.positions.includes('month'));
  const related = input.rootRelation.relationCandidates;
  const branchLinks: Link[] = [
    ...related
      .filter((relation) => relation.participants.every((part) => part.component === 'branch'))
      .map((relation) => ({
        id: relation.relationId,
        positions: relation.participants.map((part) => part.pillar),
      })),
    ...input.branchBreaks.map((relation) => ({
      id: relation.relationId,
      positions: relation.participants.map((part) => part.pillar),
    })),
    ...listNatalUnresolvedBranchContacts(pillars),
    ...formations.map((group) => ({ id: group.id, positions: group.positions })),
  ];
  const stems = getHiddenStemMembership(month);
  const exposedAt = (stem: HeavenlyStem) =>
    EXPOSED.filter((slot) => pillars[slot].stem.value === stem);
  const signals = input.selection.signals;
  const mixed = isGeneralNatalGejuMixedQiMonthBranch(month);
  const blade =
    evaluateYangrenMonthCommand(pillars.day.stem, month).state ===
    'yangren_month_command_established';
  function ordinary(
    stem: HeavenlyStem,
    basis: Basis,
    group?: Formation,
  ): ExpertGejuCandidate | undefined {
    const role = getTenGod(day, stem);
    if (role === '비견' || role === '겁재') return undefined;
    const evidence = [
      'pillars.month.branch',
      ...exposedAt(stem).map((slot) => `pillars.${slot}.stem`),
      ...signals.flatMap((signal) =>
        signal.signalKind === 'transparency' && signal.stem === stem ? [signal.signalId] : [],
      ),
      ...(group ? [group.id] : []),
    ];
    return {
      family: role,
      label: label(role),
      stem,
      basis,
      depth: group ? 'bureau_use' : stem === main ? 'principal' : 'other',
      exposedAt: exposedAt(stem),
      evidence,
    };
  }

  const candidates = stems.flatMap((stem) => {
    const basis = mixed ? 'mixed_exposure' : stem === main ? 'principal' : 'other_exposure';
    if ((mixed || stem !== main) && exposedAt(stem).length === 0) return [];
    const option = ordinary(stem, basis);
    return option ? [option] : [];
  });
  const mainRole = main ? getTenGod(day, main) : undefined;
  const exceptional = blade
    ? '양인'
    : input.monthLu
      ? '건록'
      : !mixed && mainRole === '겁재'
        ? '월겁'
        : undefined;
  if (exceptional && main) {
    candidates.unshift({
      family: exceptional,
      label: exceptional,
      stem: main,
      basis: blade ? 'month_blade' : input.monthLu ? 'month_lu' : 'month_peer',
      depth: 'principal',
      exposedAt: exposedAt(main),
      evidence: ['pillars.day.stem', 'pillars.month.branch'],
    });
  }

  // A proven bureau may contribute the same use as a transparency. It does not give it a second vote.
  const retained = monthFormations.filter(
    (group) => group.effectiveness === 'retained' && !group.intervention,
  );
  const unresolvedFormation = monthFormations.some(
    (group) => group.effectiveness !== 'retained' && group.status !== 'broken',
  );
  for (const group of retained) {
    const lead = group.freeLeadStems.filter((slot) => slot !== 'day');
    const options = lead.flatMap((slot) => {
      const option = ordinary(pillars[slot].stem.value, 'mixed_bureau', group);
      return option ? [option] : [];
    });
    // The bureau's element cannot settle its Ten-God polarity by itself.
    for (const option of options) {
      const existing = candidates.find((candidate) => candidate.stem === option.stem);
      if (existing) {
        existing.evidence = [...new Set([...existing.evidence, ...option.evidence])];
      } else {
        candidates.push(option);
      }
    }
  }

  const special = reviewSpecial(input, pillars, candidates);
  const selectionHolds: string[] = [];
  const candidatesOutsidePrincipal = candidates.filter(
    (candidate) => candidate.basis !== 'principal',
  );
  const rootedDay = input.rootObservations.find(
    (root) => root.position === 'day' && root.rootClass === 'strong_birth_lu_wang_candidate',
  );
  // A visible month resource and the hour outlet can connect through the
  // rooted day itself. Admit this specific 身印兩旺而用食傷 arrangement
  // before treating a concurrent month-hidden outlet as a rival selection.
  const outletStem = pillars.hour.stem.value;
  const outletRole = getTenGod(day, outletStem);
  const monthResourceOutlet =
    !mixed &&
    rootedDay &&
    main === pillars.month.stem.value &&
    mainRole &&
    contains(RESOURCE, mainRole) &&
    contains(OUTPUT, outletRole) &&
    principal(day, pillars.hour) === outletStem &&
    (pillars.year.stem.value === main || pillars.year.stem.value === outletStem) &&
    branchLinks.length === 0 &&
    !related.some((relation) => relation.participants.some((part) => part.component === 'stem'));
  let selected: ExpertGejuCandidate | undefined;
  let transformed = false;
  if (exceptional && !unresolvedFormation && retained.length === 0) {
    selected = candidates.find((candidate) => candidate.family === exceptional);
  } else if (mixed && !unresolvedFormation && candidates.length === 1) {
    selected = candidates[0];
    transformed = selected?.basis === 'mixed_bureau';
  } else if (!mixed && !exceptional && !unresolvedFormation) {
    const principalCandidate = candidates.find((candidate) => candidate.basis === 'principal');
    const alternate = candidatesOutsidePrincipal[0];
    // The 寅 case is explicit in 論用神變化. No extrapolation to other months.
    if (
      retained.length === 0 &&
      month === '인' &&
      !exposedAt('갑').length &&
      candidatesOutsidePrincipal.length === 1 &&
      alternate?.stem === '병'
    ) {
      selected = alternate;
      transformed = true;
    } else if (
      retained.length === 0 &&
      (candidatesOutsidePrincipal.length === 0 ||
        (monthResourceOutlet &&
          candidatesOutsidePrincipal.every((option) => option.stem === outletStem)))
    ) {
      selected = principalCandidate;
    } else if (principalCandidate?.exposedAt.length && retained.length === 0) {
      // Retain alternatives but report the unresolved selection rather than invent a priority.
      selectionHolds.push(
        '월지 본기와 다른 지장간이 함께 투출하여 어느 작용이 월령을 이끄는지 유보합니다.',
      );
    }
  }
  if (!selected) {
    if (unresolvedFormation)
      selectionHolds.push('월지가 참여한 합국에서 실제로 남는 작용을 확인할 수 없습니다.');
    if (mixed && candidates.length === 0)
      selectionHolds.push('잡기월에서 격의 근거가 될 투출이나 유효한 회국을 확인하지 못했습니다.');
    if (mixed && candidates.length > 1)
      selectionHolds.push(
        '잡기월의 복수 투출 또는 회국이 서로 다른 작용을 보여 우선권을 유보합니다.',
      );
    if (selectionHolds.length === 0)
      selectionHolds.push('월령의 주된 작용과 다른 후보 사이의 취사를 확인할 근거가 부족합니다.');
    return {
      status: (candidates.length > 0 ? 'candidate' : 'withheld') as Status,
      candidates,
      special,
      holds: selectionHolds,
    };
  }

  const intervention = monthFormations.find(
    (group) => group.intervention && group.effectiveness === 'retained',
  );
  const cleared = new Set(
    intervention?.intervention
      ? [intervention.intervention.targetClashId, intervention.intervention.enablingRelationId]
      : [],
  );
  const branchLimits = (slot: PillarSlot) =>
    branchLinks
      .filter((link) => link.positions.includes(slot) && !cleared.has(link.id))
      .map((link) => link.id);
  const paths: Path[] = EXPOSED.map((position) => {
    const stem = pillars[position].stem.value;
    const role = getTenGod(day, stem);
    const roots = SLOTS.filter(
      (slot) =>
        principal(day, pillars[slot]) === stem ||
        (slot === 'month' && selected.stem === stem && selected.basis !== 'mixed_bureau') ||
        (slot === position && getHiddenStemMembership(pillars[slot].branch.value).includes(stem)),
    );
    const activeRoots = roots.filter((slot) => branchLimits(slot).length === 0);
    const limitations = related
      .filter((relation) =>
        relation.participants.some((part) => part.component === 'stem' && part.pillar === position),
      )
      .map((relation) => relation.relationId);
    const rootLimitations = roots.flatMap((root) => {
      const relationIds = branchLimits(root);
      return relationIds.length > 0 ? [{ position: root, relationIds }] : [];
    });
    return {
      position,
      component: 'stem',
      stem,
      role,
      roots,
      activeRoots,
      rootLimitations,
      limitations,
    };
  });
  const active = (path: Path) => path.activeRoots.length > 0 && path.limitations.length === 0;
  const present = (path: Path) => path.roots.length > 0;
  const monthLimits = branchLimits('month').filter(
    (id) => !(selected.basis === 'mixed_bureau' && selected.evidence.includes(id)),
  );
  const exactCore = paths.filter((path) => path.stem === selected.stem);
  const coreStemLimits = exactCore.flatMap((path) => path.limitations);
  const activeCore = exactCore.some(active);
  const selectedFamily = selected.family;
  const counter: string[] = [];
  const holds: string[] = [];

  const connectable = (path: Path) =>
    adjacent(path.position, 'month') ||
    path.position === 'month' ||
    path.activeRoots.some((root) => root === 'month' || adjacent(root, 'month')) ||
    exactCore.some((core) => active(core) && adjacent(core.position, path.position));
  const availablePaths = paths.filter((path) => path.stem !== selected.stem && connectable(path));
  const routes: WorkingRoute[] = ROUTES[selectedFamily].flatMap((route) => {
    const helperPaths = availablePaths.filter((path) => contains(route.helper, path.role));
    const opposing = availablePaths.filter((path) => contains(route.opposing, path.role));
    return helperPaths.map((helper) => {
      const needed =
        selectedFamily === '양인'
          ? [...WEALTH, ...RESOURCE]
          : selectedFamily === '건록' || selectedFamily === '월겁'
            ? contains(WEALTH, helper.role)
              ? OUTPUT
              : helper.role === '편관'
                ? (['식신'] as const)
                : [...WEALTH, ...RESOURCE]
            : [];
      const supporting = availablePaths.filter(
        (path) =>
          path !== helper &&
          active(path) &&
          contains(needed, path.role) &&
          (adjacent(path.position, helper.position) ||
            path.activeRoots.includes(helper.position) ||
            helper.activeRoots.includes(path.position)),
      );
      return {
        basis: 'rooted_exposure',
        action: route.name,
        helper,
        active: active(helper),
        completed: active(helper) && (needed.length === 0 || supporting.length > 0),
        balancePending: Boolean(route.needsBalanceReview),
        opposing,
        supporting,
      };
    });
  });
  const resourceOutlet =
    monthResourceOutlet && (selectedFamily === '정인' || selectedFamily === '편인')
      ? paths.find((path) => path.position === 'hour' && active(path))
      : undefined;
  if (resourceOutlet) {
    routes.push({
      basis: 'resource_through_day',
      action: '월령의 인성이 통근한 일간을 생하고 일간의 기운이 시주의 식상으로 이어짐',
      helper: resourceOutlet,
      active: true,
      completed: true,
      balancePending: false,
      opposing: [],
      supporting: [],
    });
  }
  // 論建祿月劫 also admits a rooted outlet when wealth and officer
  // do not supply the working use. Keep it separate from the wealth route.
  const luOutlet =
    selectedFamily === '건록' &&
    rootedDay &&
    branchLimits('day').length === 0 &&
    branchLimits('month').length === 0 &&
    contains(OUTPUT, outletRole) &&
    principal(day, pillars.hour) === outletStem &&
    paths.every((path) => contains([...RESOURCE, ...PEER, ...OUTPUT], path.role)) &&
    SLOTS.every((slot) =>
      contains([...RESOURCE, ...PEER, ...OUTPUT], getBranchTenGod(day, pillars[slot].branch.value)),
    )
      ? paths.find(
          (path) => path.position === 'hour' && active(path) && path.activeRoots.includes('hour'),
        )
      : undefined;
  if (luOutlet) {
    routes.push({
      basis: 'lu_outlet',
      action: '건록과 일지의 근을 바탕으로 시주의 식상이 기운을 밖으로 이끎',
      helper: luOutlet,
      active: true,
      completed: true,
      balancePending: false,
      opposing: [],
      supporting: [],
    });
  }
  // The food-generates-wealth passage also admits a wealth seat (四柱見財).
  // A quiet, single-qi wealth branch under the rooted food stem proves that
  // exact vertical link without treating every hidden wealth stem as active.
  if (selectedFamily === '식신') {
    for (const core of exactCore.filter(active)) {
      const seat = core.position;
      const stem = principal(day, pillars[seat]);
      if (
        !stem ||
        getHiddenStemMembership(pillars[seat].branch.value).length !== 1 ||
        branchLimits(seat).length > 0 ||
        !contains(WEALTH, getTenGod(day, stem))
      )
        continue;
      const remoteUnrooted = (path: Path) =>
        !adjacent(path.position, seat) &&
        SLOTS.every((slot) =>
          getHiddenStemMembership(pillars[slot].branch.value).every(
            (hidden) => getHeavenlyStemElement(hidden) !== getHeavenlyStemElement(path.stem),
          ),
        );
      const challenges = availablePaths.filter(
        (path) => path.role === '편인' || path.role === '편관',
      );
      const opposing = challenges.filter((path) => !remoteUnrooted(path));
      if (opposing.length < challenges.length) {
        counter.push(
          '멀리 투출한 반대 작용은 해당 오행의 지지 근거가 없어 식신과 바로 아래 재성의 연결에 남는 영향은 확인되지 않습니다.',
        );
      }
      routes.push({
        basis: 'food_wealth_seat',
        action: '뿌리를 둔 식신이 바로 아래 지지의 재성을 생함',
        helper: {
          position: seat,
          component: 'branch',
          stem,
          role: getTenGod(day, stem),
          roots: [seat],
          activeRoots: [seat],
          rootLimitations: [],
          limitations: [],
        },
        active: true,
        completed: true,
        balancePending: false,
        supporting: [],
        opposing,
      });
    }
  }
  const possible = routes.filter((route) => route.completed);
  const clean = possible.find((route) => !route.balancePending && route.opposing.length === 0);
  const obstructedHelpers = routes.filter(({ helper }) => present(helper) && !active(helper));
  const activeOpposition = possible.flatMap((route) => route.opposing).filter(active);
  const settledBinding = input.settlements?.find(
    (settlement) =>
      settlement.participants.controlled.stem === selected.stem &&
      settlement.participants.controlled.functionState === 'impaired' &&
      settlement.pairControlEffective &&
      exactCore.length === 1 &&
      exactCore[0]?.position === settlement.participants.controlled.pillar &&
      coreStemLimits.includes(settlement.relationId) &&
      pillars[settlement.participants.controller.pillar].stem.value ===
        settlement.participants.controller.stem,
  );
  const directOfficerInjury =
    selectedFamily === '정관' &&
    exactCore.length === 1 &&
    activeCore &&
    availablePaths.find(
      (path) =>
        path.role === '상관' && active(path) && adjacent(path.position, exactCore[0]!.position),
    );
  const directFoodInjury =
    selectedFamily === '식신' &&
    exactCore.length === 1 &&
    activeCore &&
    availablePaths.find(
      (path) =>
        path.role === '편인' && active(path) && adjacent(path.position, exactCore[0]!.position),
    );
  const injury = directOfficerInjury || directFoodInjury;
  // The text's Jia/You + Ding injured officer and Ren binding Ding. Use the
  // computed impairment of that exact attacker. A five-combination alone is insufficient.
  const protectedOfficer =
    day === '갑' && month === '유' && selectedFamily === '정관'
      ? input.settlements?.find((settlement) => {
          const { controller, controlled } = settlement.participants;
          return (
            controller.stem === '임' &&
            controlled.stem === '정' &&
            settlement.pairControlEffective &&
            controlled.functionState === 'impaired' &&
            paths.some(
              (path) =>
                path.position === controlled.pillar &&
                path.stem === '정' &&
                path.activeRoots.length > 0 &&
                path.limitations.length === 1 &&
                path.limitations.includes(settlement.relationId),
            )
          );
        })
      : undefined;
  const remedyRoles =
    selectedFamily === '정관' ? [...WEALTH, ...RESOURCE] : [...WEALTH, '편관' as const];
  const possibleRemedies = availablePaths.filter((path) => contains(remedyRoles, path.role));
  if (monthLimits.length > 0)
    holds.push('월령 자리의 관계가 격의 핵심 작용에 미치는 영향은 유보합니다.');
  if (coreStemLimits.length > 0 && !activeCore) {
    holds.push(
      '격을 이끄는 투출이 합·충의 제약을 받아 월령의 작용을 온전히 이어 가는지 확인이 필요합니다.',
    );
  }
  if (obstructedHelpers.length > 0)
    counter.push('상신 후보에 통근 제약이나 천간 관계가 걸려 작용이 제한됩니다.');
  if (activeOpposition.length > 0)
    counter.push('성립을 돕는 경로와 해당 경로를 거스르는 작용이 함께 확인됩니다.');
  if (possible.some((route) => route.balancePending))
    holds.push(
      '이 경로의 성패를 가르려면 두 작용의 감당과 제어가 실제로 맞물리는지 추가 확인이 필요합니다.',
    );
  if (routes.length === 0 && !settledBinding && !injury)
    holds.push('이 격의 성패를 판별할 수 있는 상신 경로가 확인되지 않았습니다.');
  if (!clean && possible.length > 0 && possible.some((route) => route.opposing.length > 0)) {
    holds.push('조건이 겹치는 경로의 실제 작용 순서를 확인할 수 없습니다.');
  }
  if (clean && clean.helper.limitations.length === 0 && obstructedHelpers.length > 0) {
    counter.push('제약을 받은 후보와 별개로 작동하는 상신 경로가 있습니다.');
  }

  let status: Status = 'conditional';
  if (monthLimits.length > 0) {
    status = 'withheld';
  } else if (injury && possibleRemedies.length === 0) {
    status = 'broken';
    counter.push(
      `${injury.role}이 뿌리를 두고 바로 이웃한 ${selected.label}의 투출을 제어합니다. 같은 손상을 막는 경로는 이 범위에서 확인되지 않았습니다.`,
    );
  } else if (settledBinding || injury || (!clean && obstructedHelpers.length > 0)) {
    status = 'damaged';
    if (settledBinding)
      counter.push(
        '기존 천간합 결산에서 격의 투출이 극제되어 작용이 저하됩니다. 월령에 남는 작용은 별도로 봅니다.',
      );
    if (injury) {
      counter.push(`${injury.role}이 뿌리를 두고 바로 이웃한 투출을 제어합니다.`);
      holds.push('구응 후보가 있으나 이 손상을 막는 위치와 작용 순서는 확인되지 않았습니다.');
    }
  } else if (coreStemLimits.length > 0 && !activeCore) {
    status = 'withheld';
  } else if (activeCore && protectedOfficer) {
    status = 'rescued';
    counter.push(
      '상관이 정관을 제어할 수 있는 자리에 있으나 기존 천간합 결산에서 그 상관의 작용이 저하되었습니다.',
    );
  } else if (clean && intervention) {
    status = 'rescued';
  } else if (clean) {
    status = 'established';
  } else if (possible.length > 0) {
    status = 'conditions_met';
  }

  const groundedTransformation = related.some((relation) => {
    if (
      relation.kind !== 'stem_five_combination' ||
      !relation.participants.some((part) => part.pillar === 'day')
    )
      return false;
    const partner = relation.participants.find((part) => part.pillar !== 'day')?.pillar;
    const target = I36_TRADITIONAL_STEM_TRANSFORMATION_REFERENCES.find((reference) =>
      reference.pair.every((stem) => relation.participants.some((part) => part.value === stem)),
    )?.traditionalElement;
    return (
      partner !== undefined &&
      adjacent(partner, 'day') &&
      target === pillars.month.branch.element &&
      SLOTS.some(
        (slot) =>
          slot !== 'month' &&
          pillars[slot].branch.element === target &&
          branchLimits(slot).length === 0,
      )
    );
  });
  if (groundedTransformation) {
    const transformation = special.find((item) => item.form === '일간 합화');
    if (transformation) {
      transformation.state = activeCore || clean ? 'ordinary_conflict' : 'conditions_observed';
      transformation.reason =
        activeCore || clean
          ? '일간의 합화에 월령과 별도 지지의 근거가 있고, 일반 격의 작용도 남아 두 경로의 취사를 유보합니다.'
          : '일간 합의 오행에 월령과 별도 지지의 근거가 있으나 합화의 최종 성립에는 추가 확인이 필요합니다.';
    }
  }
  if (
    special.some((item) => item.state === 'ordinary_conflict') &&
    ['established', 'rescued', 'changed'].includes(status)
  ) {
    holds.push('일반 격국의 경로는 확인했으나 특수 구조와의 최종 취사는 유보합니다.');
    status = 'conditional';
  }
  const formation =
    status === 'withheld'
      ? 'unresolved'
      : status === 'established' ||
          (status === 'rescued' && !protectedOfficer) ||
          status === 'broken'
        ? 'formed'
        : 'provisional';
  // Selection of a changed use and the eventual success of that use are distinct.
  if (
    transformed &&
    ['established', 'conditional', 'conditions_met'].includes(status) &&
    (selected.basis === 'mixed_bureau' || activeCore)
  ) {
    status = 'changed';
  }
  const rescue = protectedOfficer
    ? {
        mechanism: 'officer_protection' as const,
        targetId: `pillars.${protectedOfficer.participants.controlled.pillar}.stem`,
        enablingId: protectedOfficer.relationId,
        source: ZIPING,
        completesPattern: false,
      }
    : intervention?.intervention
      ? {
          mechanism: 'month_clash' as const,
          targetId: intervention.intervention.targetClashId,
          enablingId: intervention.intervention.enablingRelationId,
          source: intervention.effectivenessSource,
          completesPattern: status === 'rescued',
        }
      : undefined;
  return {
    status,
    candidates,
    selected,
    transformed,
    formation,
    special,
    routes,
    functionalPaths: availablePaths,
    counter,
    holds,
    monthLimits,
    ...(rescue ? { rescue } : {}),
    ...(protectedOfficer || settledBinding
      ? { settlementId: (protectedOfficer ?? settledBinding)!.settlementId }
      : {}),
    ...(injury ? { injury } : {}),
    ...((resourceOutlet || luOutlet) && rootedDay
      ? { supportingClaimIds: rootedDay.claimIds }
      : {}),
  };
}

function reviewSpecial(
  input: Inputs,
  pillars: Pillars,
  candidates: readonly ExpertGejuCandidate[],
): SpecialReview[] {
  const signals = input.specialPattern.signals;
  const day = pillars.day.stem.value;
  const monthRole = getBranchTenGod(day, pillars.month.branch.value);
  const forms = [
    { form: '종재격', roles: WEALTH },
    { form: '종관살격', roles: OFFICER },
    { form: '종아격', roles: OUTPUT },
  ];
  const supports = SLOTS.some((slot) =>
    getHiddenStemMembership(pillars[slot].branch.value).some((stem) =>
      contains([...PEER, ...RESOURCE], getTenGod(day, stem)),
    ),
  );
  const rootedCounterforce = (roles: readonly TenGod[]) =>
    SLOTS.some((slot) => {
      const role = getBranchTenGod(day, pillars[slot].branch.value);
      return !contains(roles, role);
    });
  const noSupport = signals.includes('FOLLOW_STYLE_NO_SUPPORT_CANDIDATE');
  const follow: SpecialReview[] = forms.flatMap(({ form, roles }) => {
    if (!contains(roles, monthRole)) return [];
    const lead = EXPOSED.some((slot) => contains(roles, getTenGod(day, pillars[slot].stem.value)));
    return [
      {
        form,
        state:
          noSupport && lead
            ? 'conditions_observed'
            : supports
              ? 'insufficient'
              : 'partial_conditions',
        reason:
          noSupport && lead
            ? '월령과 투출이 같은 계열에 있고 기존 검토에서 인성·비겁이 확인되지 않습니다. 절지·반대 기세와 종격 성립은 별도로 확인해야 합니다.'
            : '월령 계열은 맞지만 종할 대상을 확정할 근거가 부족하거나 지지에 생조 가능성이 남습니다.',
      },
    ];
  });
  if (noSupport && follow.every((item) => item.state !== 'conditions_observed')) {
    follow.push({
      form: '종약',
      state: 'partial_conditions',
      reason: '기존 검토에서 생조가 확인되지 않으나 종할 기세와 투출이 특정되지 않습니다.',
    });
  }
  if (contains([...PEER, ...RESOURCE], monthRole)) {
    const lead = EXPOSED.some((slot) => contains(PEER, getTenGod(day, pillars[slot].stem.value)));
    if (lead)
      follow.push({
        form: '종강격',
        state: rootedCounterforce([...PEER, ...RESOURCE]) ? 'insufficient' : 'partial_conditions',
        reason:
          '월령과 비겁 투출을 확인했습니다. 반대 기세와 조절 작용의 유무를 더 확인해야 합니다.',
      });
  }
  const retained = input.clashRootEffects?.structures.some(
    (group) =>
      group.effectiveness === 'retained' &&
      group.element === pillars.day.stem.element &&
      group.positions.includes('month'),
  );
  if (retained)
    follow.push({
      form: '전왕격',
      state:
        candidates.length && rootedCounterforce(PEER) ? 'ordinary_conflict' : 'conditions_observed',
      reason:
        '일간과 같은 오행의 월령 회국이 작동합니다. 다른 지지의 독립 작용과 전왕 성립은 비교해야 합니다.',
    });
  if (signals.includes('DAY_STEM_COMBINATION_CANDIDATE'))
    follow.push({
      form: '일간 합화',
      state: 'partial_conditions',
      reason: '일간의 천간합 신호가 있습니다. 합화 성립과 격의 전환에는 별도의 확인이 필요합니다.',
    });
  return follow;
}

export function judgeExpertNatalGeju(input: Inputs): ExpertNatalPatternJudgment {
  const { year, month, day, hour } = input.pillars;
  const complete = year && month && day && hour;
  const judgment: PatternDecision = complete
    ? adjudicate(input, { year, month, day, hour })
    : {
        status: 'withheld' as Status,
        candidates: [],
        special: [
          {
            form: '특수격',
            state: 'needs_information' as const,
            reason: '네 기둥이 확정되어야 특수격과 일반격을 비교할 수 있습니다.',
          },
        ],
        holds: ['네 기둥이 확정된 출생 시나리오가 필요합니다.'],
      };
  const sourceRefs = [
    ...new Set([
      ZIPING,
      MONTH_ORDER.monthOrderSuccessFailure.sourceId,
      MONTH_ORDER.monthOrderVariation.sourceId,
      MONTH_ORDER.mixedQiSelection.sourceId,
      ...input.selection.sourceIds,
      ...input.specialPattern.sourceIds,
      ...(judgment.selected?.basis === 'month_blade'
        ? [GENERAL_NATAL_YANGREN_MONTH_COMMAND_SOURCE.url]
        : []),
      ...(judgment.selected?.basis === 'month_lu'
        ? [GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_SOURCE.url]
        : []),
      ...(judgment.transformed && month?.branch.value === '인'
        ? Object.values(YIN).map((source) => source.sourceId)
        : []),
      ...(judgment.rescue ? [judgment.rescue.source] : []),
    ]),
  ];
  const result = {
    ...judgment,
    monthBranch: month?.branch.value,
    hiddenStems: month ? getHiddenStemMembership(month.branch.value) : [],
    principalStem: day && month ? principal(day.stem.value, month) : undefined,
    actualCommand: 'unresolved' as const,
    methodologyRef: METHOD,
    sourceRefs,
    researchOnly: true as const,
  };
  const key = deterministicContentHash({
    chart: input.snapshotId,
    scenario: input.scenarioRef,
    result,
  }).slice(0, 24);
  const ruleRefs = [
    ...new Set([
      'month_selection',
      judgment.selected?.basis,
      judgment.status,
      judgment.rescue?.mechanism,
      ...(judgment.routes ?? []).map((route) => route.basis),
    ]),
  ]
    .filter((rule): rule is NonNullable<typeof rule> => Boolean(rule))
    .map((rule) => ({
      ruleId: 'expert-natal-geju.' + rule,
      version: VERSION,
      evaluationId: 'expert_geju_eval_' + key,
    }));
  const factRefs = [
    ...SLOTS.map((slot) => 'pillars.' + slot),
    'derivedFacts.hiddenStems',
    'derivedFacts.tenGods',
    'derivedFacts.structuralRelations',
    ...(judgment.settlementId ? ['derivedFacts.stemInteractionSettlements'] : []),
  ];
  const claim: InterpretationClaim = {
    claimId: 'expert_geju_' + key,
    schemaVersion: '1.0.0',
    snapshotId: input.snapshotId,
    ...(input.scenarioRef ? { scenarioRef: input.scenarioRef } : {}),
    taxonomy: { tier: 'T3', category: 'gyeokguk' },
    subject: 'month_order',
    claimType:
      judgment.status === 'changed'
        ? 'GEJU_TRANSFORMATION_STATE'
        : judgment.status === 'candidate'
          ? 'GEJU_CANDIDATE'
          : 'GEJU_ESTABLISHMENT_STATE',
    predicate: 'bounded_research_judgment',
    value: result,
    methodologyRef: METHOD,
    ruleRefs,
    sourceRefs,
    factRefs,
    upstreamClaimRefs: judgment.supportingClaimIds ?? [],
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId,
    factRefs,
    methodologyRef: METHOD,
    sourceRefs,
    upstreamClaimRefs: claim.upstreamClaimRefs,
    ruleRefs: ruleRefs.map(({ ruleId, version }) => ({ id: ruleId, version })),
  };
  return { ...result, claim, index };
}
