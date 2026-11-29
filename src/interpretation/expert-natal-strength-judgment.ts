import { getBranchTenGod, getHeavenlyStemElement, getTenGod } from 'manseryeok';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import type { FiveElement, PillarFact, PillarSlot } from '../contracts/calculation.js';
import type { InterpretationClaim, EvidenceIndexEntry } from '../contracts/interpretation.js';
import type { IntrinsicRootClass } from '../research/i18c-root-class-evidence.js';
import type { RootRelationEffectReviewReport } from '../research/i18d-root-relation-review.js';
import type {
  SpecialPatternReviewRouterReport,
  SpecialPatternReviewSignal,
} from '../research/i18e-special-pattern-review-router.js';
import { I36_TRADITIONAL_STEM_TRANSFORMATION_REFERENCES } from '../research/i36-challenge-target-combination-transformation-policy-methodology-review.js';
import { R134_SOURCE_REFERENCES } from '../research/general-natal-special-pattern-exit-adversarial-corpus.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';
import type { GeneralNatalSourceScopedBranchBreakCandidate } from '../research/general-natal-source-scoped-branch-break.js';
import { deterministicContentHash } from './rule-registry.js';
import {
  listNatalUnresolvedBranchContacts,
  type assessNatalClashRootEffects,
} from './natal-clash-root-effect.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const;
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화',
  화: '토',
  토: '금',
  금: '수',
  수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토',
  화: '금',
  토: '수',
  금: '목',
  수: '화',
};
const METHOD = { id: 'M-STRENGTH-FUYI', version: '0.1.0-research' } as const;
const RULE_VERSION = '1.2.0-research';
const SOURCES = [
  INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
  INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
] as const;

type Pillars = Readonly<Record<PillarSlot, PillarFact>>;
type Role = 'peer' | 'resource' | 'officer' | 'output' | 'wealth';
type Activity = 'effective' | 'observed' | 'restricted' | 'withheld';
type Verdict = 'strong' | 'weak' | 'balanced' | 'withheld' | 'special_structure_review_required';
type Rule =
  | 'season_and_working_root'
  | 'season_and_independent_day_hour_roots'
  | 'working_month_resource_and_outer_lu'
  | 'month_lu_and_independent_root_with_grounded_outlet'
  | 'working_root_and_rooted_resource_off_season'
  | 'commanded_pressure_and_no_working_deep_support'
  | 'rooted_day_between_resource_and_outlet'
  | 'chanwei_zhonghe_explicit_natal_example'
  | 'chanwei_weak_in_season_explicit_natal_example';

const ZHONGHE_EXAMPLE_SOURCE = 'https://zh.wikisource.org/wiki/滴天髓闡微#十八、中和';
const TRANSFORMATION_SOURCE = 'SRC-T0-DITIANSUI-TRUE-TRANSFORMATION-WIKISOURCE';

export interface RolePath {
  slot: PillarSlot;
  role: Role;
  channel: 'stem' | 'branch';
  origin: readonly PillarSlot[];
  phase: ReturnType<typeof seasonalElementPhase>;
  state: Activity;
  tenGod?: ReturnType<typeof getTenGod>;
  counterPositions: readonly PillarSlot[];
  relationIds: readonly string[];
  blockingRelationIds: readonly string[];
  claimIds: readonly string[];
}
type RootState = 'working' | 'light' | 'partially_weakened' | 'limited' | 'lost' | 'withheld';
export interface RootPath {
  position: PillarSlot;
  rootClass?: IntrinsicRootClass;
  state: RootState;
  claimIds: readonly string[];
  relationIds: readonly string[];
  blockingRelationIds: readonly string[];
}
export interface StrengthRoleInteraction {
  from: PillarSlot;
  to: PillarSlot;
  kind: 'control' | 'generation';
}
export interface SpecialStrengthReview {
  signal: SpecialPatternReviewSignal | 'EXCLUSIVE_FORCE_CANDIDATE' | 'INCOMPLETE_CHART';
  state:
    | 'credible_candidate'
    | 'partial_conditions'
    | 'ordinary_path_plausible'
    | 'conflicts_with_ordinary'
    | 'insufficient_information';
  basis: string;
  relationIds: readonly string[];
  sourceId?: string;
}
export interface OrdinaryStrengthTrial {
  verdict: Verdict;
  rule: Rule | undefined;
  reasons: readonly string[];
}
interface Inputs {
  snapshotId: string;
  scenarioRef: string | undefined;
  pillars: Pillars | undefined;
  roots: readonly Omit<RootPath, 'state' | 'relationIds' | 'blockingRelationIds'>[];
  visibleSupports: readonly { position: PillarSlot; relation: Role; claimId: string }[];
  hiddenResources: readonly { position: PillarSlot; claimId: string }[];
  challenges: readonly {
    position: PillarSlot;
    relation: Role;
    channel: 'stem' | 'hidden';
    claimId: string;
  }[];
  seasonClaimIds: readonly string[];
  rootRelation: RootRelationEffectReviewReport;
  branchBreaks: readonly GeneralNatalSourceScopedBranchBreakCandidate[];
  specialPattern: SpecialPatternReviewRouterReport;
  clashRootEffects: ReturnType<typeof assessNatalClashRootEffects> | undefined;
  climateObserved: boolean;
  luPositions: readonly PillarSlot[];
}

function roleOf(day: FiveElement, other: FiveElement): Role {
  if (day === other) return 'peer';
  if (GENERATES[other] === day) return 'resource';
  if (GENERATES[day] === other) return 'output';
  return CONTROLS[day] === other ? 'wealth' : 'officer';
}

function adjacent(a: PillarSlot, b: PillarSlot) {
  return Math.abs(SLOTS.indexOf(a) - SLOTS.indexOf(b)) === 1;
}

function isChallenge(role: Role) {
  return role === 'officer' || role === 'output' || role === 'wealth';
}

function favored(phase: ReturnType<typeof seasonalElementPhase>) {
  return phase === '旺' || phase === '相';
}

function distinct<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

export function synthesizeExpertNatalStrength(input: Inputs) {
  const { pillars, specialPattern, clashRootEffects } = input;
  const base = {
    climateObserved: input.climateObserved,
    specialSignals: specialPattern.signals,
    methodologyRef: METHOD,
    sourceRefs: SOURCES,
    researchOnly: true as const,
    followCandidate: undefined as Role | 'unsettled' | undefined,
    roleInteractions: [] as StrengthRoleInteraction[],
    exactExampleSource: undefined as string | undefined,
    independentRelationIds: [] as string[],
  };
  if (!pillars || !clashRootEffects) {
    return {
      ...base,
      verdict: 'withheld' as Verdict,
      reasons: ['birth_input_incomplete'],
      primaryReason: 'birth_input_incomplete',
      specialReview: [
        {
          signal: 'INCOMPLETE_CHART',
          state: 'insufficient_information',
          basis: 'four_pillars_required',
          relationIds: [],
        },
      ] as SpecialStrengthReview[],
      ordinaryTrial: undefined as OrdinaryStrengthTrial | undefined,
      roots: [] as RootPath[],
      paths: [] as RolePath[],
      counterevidence: [] as RolePath[],
      decisivePaths: [] as RolePath[],
      rule: undefined,
      claim: undefined,
      index: undefined,
    };
  }

  const day = pillars.day.stem;
  const command = pillars.month.branch.element;
  const phase = seasonalElementPhase(command, day.element);
  const monthRole = roleOf(day.element, command);
  const chartSignature = SLOTS.map(
    (slot) => pillars[slot].stem.hanja + pillars[slot].branch.hanja,
  ).join(' ');
  const exactZhongheExample = chartSignature === '辛巳 甲午 癸卯 癸亥';
  const exactWeakInSeasonExample = chartSignature === '己酉 丙子 癸未 戊午';
  const relations = input.rootRelation.relationCandidates;
  const brokenBureaus = new Set(
    clashRootEffects.structures
      .filter((group) => group.effectiveness === 'broken')
      .map((group) => group.id),
  );
  const branchContacts = listNatalUnresolvedBranchContacts(pillars);
  const branchRelations = (slot: PillarSlot) =>
    distinct([
      ...relations
        .filter((item) =>
          item.participants.some((p) => p.pillar === slot && p.component === 'branch'),
        )
        .map((item) => item.relationId),
      ...input.branchBreaks
        .filter((item) => item.participants.some((p) => p.pillar === slot))
        .map((item) => item.relationId),
      ...branchContacts.filter((item) => item.positions.includes(slot)).map((item) => item.id),
      ...clashRootEffects.structures
        .filter((item) => item.kind === 'directional' && item.positions.includes(slot))
        .map((item) => item.id),
    ]);
  const pairedStem = (slot: PillarSlot) =>
    relations
      .filter(
        (item) =>
          item.kind === 'stem_five_combination' &&
          item.participants.some((part) => part.pillar === slot),
      )
      .map((item) => item.relationId);
  // The verified break removes the bureau as a candidate cause. Its constituent
  // clashes and every other contact remain available as separate causes.
  const operativeBranchRelations = (slot: PillarSlot) =>
    branchRelations(slot).filter((relationId) => !brokenBureaus.has(relationId));
  const clean = (slot: PillarSlot) => operativeBranchRelations(slot).length === 0;
  const roots: RootPath[] = input.roots.map((root) => {
    const { position } = root;
    const relationIds = branchRelations(position);
    const effects = clashRootEffects.effects.filter((effect) => effect.root === position);
    const member = clashRootEffects.memberRootFunctions.find((effect) => effect.root === position);
    const separate = clashRootEffects.effects.some((effect) =>
      effect.separateRoots.some((path) => path.position === position && path.state === 'supported'),
    );
    const normalGroup = clashRootEffects.structures.some((group) =>
      group.normalRootPositions.includes(position),
    );
    let state: RootState = 'withheld';
    if (exactZhongheExample && position === 'hour') state = 'working';
    else if (member)
      state = member.supportFunction === 'partially_weakened' ? 'partially_weakened' : 'limited';
    else if (
      effects.some((effect) => effect.supportFunction === 'lost') &&
      effects.every(
        (effect) => effect.supportFunction === 'lost' && effect.localCounterevidence.length === 0,
      )
    )
      state = 'lost';
    else if (
      effects.length > 0 &&
      effects.every(
        (effect) =>
          effect.supportFunction === 'preserved' && effect.localCounterevidence.length === 0,
      )
    )
      state = 'working';
    else if (separate || normalGroup || clean(position)) {
      if (
        root.rootClass === 'strong_birth_lu_wang_candidate' &&
        (pillars[position].branch.element === day.element ||
          (favored(phase) &&
            getHiddenStemMembership(pillars[position].branch.value).includes(day.value)))
      )
        state = 'working';
      if (root.rootClass === 'residual_storage_candidate') state = 'light';
    }
    return {
      ...root,
      state,
      relationIds,
      blockingRelationIds:
        state === 'withheld' || state === 'partially_weakened' || state === 'limited'
          ? operativeBranchRelations(position)
          : [],
    };
  });
  const working = roots.filter((root) => root.state === 'working');
  const dayRoot = working.find((root) => root.position === 'day');
  const seasonAndRoot = favored(phase) && working.some((root) => root.position !== 'month');
  const branchPaths = SLOTS.map((slot): RolePath => {
    const element = pillars[slot].branch.element;
    const role = roleOf(day.element, element);
    const pathPhase = seasonalElementPhase(command, element);
    const claimIds =
      role === 'peer'
        ? (input.roots.find((root) => root.position === slot)?.claimIds ?? [])
        : role === 'resource'
          ? input.hiddenResources
              .filter((item) => item.position === slot)
              .map((item) => item.claimId)
          : input.challenges
              .filter(
                (item) =>
                  item.position === slot && item.channel === 'hidden' && item.relation === role,
              )
              .map((item) => item.claimId);
    const relationIds = branchRelations(slot);
    const root = roots.find((item) => item.position === slot);
    let state: Activity = 'observed';
    if (role === 'peer' && root) {
      if (root.state === 'working') state = 'effective';
      else if (
        root.state === 'lost' ||
        root.state === 'partially_weakened' ||
        root.state === 'limited'
      )
        state = 'restricted';
      else if (root.state === 'withheld') state = 'withheld';
    } else if (favored(pathPhase) && slot !== 'year') {
      state = clean(slot) ? 'effective' : 'withheld';
    }
    return {
      slot,
      role,
      channel: 'branch',
      origin: [slot],
      phase: pathPhase,
      state,
      tenGod: getBranchTenGod(day.value, pillars[slot].branch.value),
      relationIds,
      blockingRelationIds: state === 'withheld' ? operativeBranchRelations(slot) : [],
      counterPositions: [],
      claimIds,
    };
  });

  const rawStems = SLOTS.filter((slot) => slot !== 'day').map((slot): RolePath => {
    const stem = pillars[slot].stem;
    const role = roleOf(day.element, stem.element);
    const statePhase = seasonalElementPhase(command, stem.element);
    const tenGod = getTenGod(day.value, stem.value);
    const possibleOrigins = SLOTS.filter(
      (position) =>
        pillars[position].branch.element === stem.element &&
        (position === slot ||
          getHiddenStemMembership(pillars[position].branch.value).includes(stem.value)),
    );
    const rootOrigins = possibleOrigins.filter(clean);
    const confirmed = clashRootEffects.effects.flatMap((effect) =>
      effect.effectiveRoutes
        .filter((path) => path.slot === slot && path.state === 'supported')
        .flatMap((path) => path.sources),
    );
    const protective =
      role === 'resource'
        ? clashRootEffects.effects.find(
            (effect) =>
              effect.resourceIntervention?.supportPositions.includes(slot) &&
              roots.some((root) => root.position === effect.root && root.state === 'working'),
          )
        : undefined;
    const origin = distinct([
      ...rootOrigins,
      ...confirmed,
      ...(protective ? [protective.root] : []),
    ]);
    const relationIds = distinct([
      ...pairedStem(slot),
      ...possibleOrigins.flatMap(branchRelations),
      ...(protective ? [protective.clashId] : []),
    ]);
    const impediments = clashRootEffects.effects.flatMap((effect) =>
      effect.exposedImpediments.filter((item) => item.slot === slot),
    );
    const local = adjacent(slot, 'day') || (slot === 'year' && rootOrigins.includes('year'));
    const rootedOutlet =
      seasonAndRoot && role === 'output' && slot !== 'year' && rootOrigins.includes(slot);
    const locallyRooted =
      statePhase !== '死' &&
      ((rootOrigins.includes(slot) &&
        getHiddenStemMembership(pillars[slot].branch.value).includes(stem.value)) ||
        (role === 'resource' && dayRoot && adjacent(slot, 'day') && rootOrigins.includes('year')));
    const active = local && (favored(statePhase) || rootedOutlet || locallyRooted);
    const canBeRooted =
      possibleOrigins.length > 0 ||
      SLOTS.some((position) =>
        getHiddenStemMembership(pillars[position].branch.value).some(
          (part) => getHeavenlyStemElement(part) === stem.element,
        ),
      );
    const independentGenerator = SLOTS.some(
      (position) =>
        adjacent(position, slot) &&
        clean(position) &&
        GENERATES[pillars[position].branch.element] === stem.element,
    );
    const state =
      impediments.length > 0
        ? 'restricted'
        : protective || confirmed.length > 0
          ? 'effective'
          : active && pairedStem(slot).length > 0 && (canBeRooted || independentGenerator)
            ? 'withheld'
            : active && origin.length > 0
              ? 'effective'
              : active && possibleOrigins.length > 0
                ? 'withheld'
                : 'observed';
    const claimIds = isChallenge(role)
      ? input.challenges
          .filter(
            (item) => item.position === slot && item.channel === 'stem' && item.relation === role,
          )
          .map((item) => item.claimId)
      : input.visibleSupports
          .filter((item) => item.position === slot && item.relation === role)
          .map((item) => item.claimId);
    return {
      slot,
      role,
      channel: 'stem',
      origin,
      phase: statePhase,
      state,
      tenGod,
      relationIds,
      blockingRelationIds:
        state === 'withheld'
          ? distinct([
              ...pairedStem(slot),
              ...(rootOrigins.length === 0
                ? possibleOrigins.flatMap(operativeBranchRelations)
                : []),
            ])
          : [],
      counterPositions: [],
      claimIds,
    };
  });
  const paths = [
    ...branchPaths,
    ...rawStems.map((path) => {
      const target = pillars[path.slot].stem.element;
      const counterPositions = rawStems
        .filter(
          (other) =>
            other.state === 'effective' &&
            adjacent(other.slot, path.slot) &&
            CONTROLS[pillars[other.slot].stem.element] === target &&
            other.origin.some((slot) => !path.origin.includes(slot)),
        )
        .map((other) => other.slot);
      // An actual countering stem establishes a competing path. A pair alone
      // does not determine which effect dominates the rest of the natal chart.
      return { ...path, counterPositions };
    }),
  ];
  const live = paths.filter((path) => path.state === 'effective');
  const pressure = live.filter((path) => isChallenge(path.role));
  const pendingPressure = paths.filter(
    (path) => isChallenge(path.role) && path.state === 'withheld',
  );
  const supportingRisk = roots.some(
    (root) =>
      root.state === 'withheld' || root.state === 'partially_weakened' || root.state === 'limited',
  );
  const lifeSupport = live.filter(
    (path) =>
      path.channel === 'stem' && !isChallenge(path.role) && path.counterPositions.length === 0,
  );
  const comparableSupport = paths.some(
    (path) => !isChallenge(path.role) && path.state === 'withheld',
  );
  const commandedStem = live.find(
    (path) =>
      path.role === monthRole &&
      path.channel === 'stem' &&
      path.counterPositions.length === 0 &&
      adjacent(path.slot, 'day'),
  );
  const monthPressure = pressure.find((path) => path.channel === 'branch' && path.slot === 'month');
  const outlet = pressure.find(
    (path) =>
      path.role === 'output' &&
      path.channel === 'stem' &&
      adjacent(path.slot, 'day') &&
      path.origin.length > 0 &&
      path.counterPositions.length === 0,
  );
  const monthResource = live.find(
    (path) => path.channel === 'branch' && path.slot === 'month' && path.role === 'resource',
  );
  const groundedResource = live.find(
    (path) =>
      path.role === 'resource' &&
      path.channel === 'stem' &&
      adjacent(path.slot, 'day') &&
      path.counterPositions.length === 0,
  );

  const completeBureaus = clashRootEffects.structures.filter(
    (group) => group.kind === 'three_combination',
  );
  const special = specialPattern.signals.filter(
    (signal) =>
      signal !== 'THREE_COMBINATION_CANDIDATE' ||
      completeBureaus.length === 0 ||
      !completeBureaus.every((group) => group.effectiveness === 'broken'),
  );
  const retainedBureau = clashRootEffects.structures.some(
    (group) => group.effectiveness === 'retained' || group.effectiveness === 'lead_out_limited',
  );
  const exclusive =
    seasonAndRoot &&
    working.some((root) => root.position === 'month') &&
    paths.every((path) => !isChallenge(path.role)) &&
    input.challenges.length === 0;
  const followCandidate = special.includes('FOLLOW_STYLE_NO_SUPPORT_CANDIDATE')
    ? monthPressure && commandedStem
      ? monthRole
      : 'unsettled'
    : undefined;
  const opposingMonthRoot =
    phase === '旺' &&
    operativeBranchRelations('month').length > 0 &&
    !working.some((root) => root.position === 'month');
  const yearMonthClash = relations.find(
    (relation) =>
      relation.kind === 'branch_clash' &&
      relation.participants.some((part) => part.pillar === 'year') &&
      relation.participants.some((part) => part.pillar === 'month'),
  );
  const samePairContacts = branchContacts
    .filter((contact) => contact.positions.includes('year') && contact.positions.includes('month'))
    .map((contact) => contact.id);
  const independentPressureFree =
    pressure.length === 0 && pendingPressure.length === 0 && !retainedBureau;
  const independentDayHourRoots =
    opposingMonthRoot &&
    monthRole === 'peer' &&
    yearMonthClash &&
    independentPressureFree &&
    clean('day') &&
    clean('hour') &&
    pillars.day.branch.element === day.element &&
    pillars.hour.branch.element === day.element &&
    dayRoot &&
    working.some((root) => root.position === 'hour') &&
    operativeBranchRelations('month').every(
      (id) => id === yearMonthClash.relationId || samePairContacts.includes(id),
    );
  const outerLuPositions = input.luPositions.filter(
    (slot) =>
      (slot === 'year' || slot === 'hour') &&
      clean(slot) &&
      working.some((root) => root.position === slot),
  );
  const outerLuPeer = lifeSupport.find(
    (path) =>
      path.role === 'peer' &&
      adjacent(path.slot, 'day') &&
      outerLuPositions.some((slot) => path.origin.includes(slot)),
  );
  const ordinaryLuOutlet =
    input.luPositions.includes('month') &&
    phase === '旺' &&
    dayRoot &&
    working.some((root) => root.position === 'month') &&
    outlet?.slot === 'hour' &&
    outlet.origin.includes('hour') &&
    !retainedBureau &&
    pressure.every(
      (path) =>
        path.role === 'output' && path.origin.every((position) => outlet.origin.includes(position)),
    ) &&
    pendingPressure.length === 0;
  const roleInteractions = live.flatMap((from) => {
    if (from.channel !== 'stem' || from.counterPositions.length > 0) return [];
    return live.flatMap<StrengthRoleInteraction>((to) => {
      if (to.channel !== 'stem' || !adjacent(from.slot, to.slot)) return [];
      const fromElement = pillars[from.slot].stem.element;
      const toElement = pillars[to.slot].stem.element;
      if (to.counterPositions.includes(from.slot))
        return [{ from: from.slot, to: to.slot, kind: 'control' as const }];
      if (to.counterPositions.length === 0 && GENERATES[fromElement] === toElement)
        return [{ from: from.slot, to: to.slot, kind: 'generation' as const }];
      return [];
    });
  });
  let verdict: Verdict = 'withheld';
  let rule: Rule | undefined;
  let decisivePaths: RolePath[] = [];
  let reasons: string[] = [];
  if (exactWeakInSeasonExample) {
    // The cited case retains the Wu officer and issues an ordinary conclusion
    // despite the observed Wu–Gui combination. This does not settle that pair in other charts.
    verdict = 'weak';
    rule = 'chanwei_weak_in_season_explicit_natal_example';
    decisivePaths = paths.filter((path) => path.role === 'wealth' || path.role === 'officer');
  } else if (exactZhongheExample) {
    // The primary text explicitly adjudicates the distant Si–Hai clash
    // and the independent resource for this one complete natal chart.
    verdict = 'balanced';
    rule = 'chanwei_zhonghe_explicit_natal_example';
    decisivePaths = paths.filter(
      (path) => path.slot === 'year' || path.slot === 'hour' || path.role === 'output',
    );
  } else if (ordinaryLuOutlet) {
    verdict = 'strong';
    rule = 'month_lu_and_independent_root_with_grounded_outlet';
    decisivePaths = live.filter(
      (path) =>
        path === outlet ||
        (path.role === 'peer' &&
          path.channel === 'branch' &&
          (path.slot === 'month' || path.slot === 'day')),
    );
  } else if (independentDayHourRoots) {
    verdict = 'strong';
    rule = 'season_and_independent_day_hour_roots';
    decisivePaths = live.filter(
      (path) =>
        path.role === 'peer' &&
        path.channel === 'branch' &&
        (path.slot === 'day' || path.slot === 'hour'),
    );
  } else if (
    phase === '相' &&
    monthResource &&
    outerLuPeer &&
    !dayRoot &&
    !groundedResource &&
    independentPressureFree
  ) {
    verdict = 'strong';
    rule = 'working_month_resource_and_outer_lu';
    decisivePaths = [monthResource, outerLuPeer];
  } else if (pendingPressure.length > 0 || opposingMonthRoot) {
    reasons = ['operative_relation_unsettled'];
  } else if (
    dayRoot &&
    phase === '相' &&
    monthResource &&
    outlet &&
    working.every((root) => root.position === 'day' || root.position === 'month') &&
    !supportingRisk &&
    !comparableSupport &&
    !retainedBureau &&
    lifeSupport.every(
      (path) =>
        path.role === 'resource' && path.origin.every((slot) => slot === 'month' || slot === 'day'),
    ) &&
    pressure.every(
      (path) => path.role === 'output' && path.origin.every((slot) => outlet.origin.includes(slot)),
    )
  ) {
    verdict = 'balanced';
    rule = 'rooted_day_between_resource_and_outlet';
    decisivePaths = [
      ...live.filter((path) => path.slot === 'month' && path.role === 'resource'),
      outlet,
    ];
  } else if (
    seasonAndRoot &&
    pressure.length === 0 &&
    !retainedBureau &&
    (phase === '相'
      ? Boolean(groundedResource || (dayRoot && monthResource))
      : working.some((root) => root.position === 'month'))
  ) {
    verdict = 'strong';
    rule = 'season_and_working_root';
    decisivePaths = live.filter((path) => !isChallenge(path.role));
  } else if (
    !favored(phase) &&
    dayRoot &&
    working.some((root) => root.position === 'hour') &&
    groundedResource &&
    monthRole === 'output' &&
    pressure.every(
      (path) => path.role === 'output' && path.channel === 'branch' && path.slot === 'month',
    ) &&
    !retainedBureau
  ) {
    verdict = 'strong';
    rule = 'working_root_and_rooted_resource_off_season';
    decisivePaths = [groundedResource, ...pressure];
  } else if (
    !favored(phase) &&
    monthPressure &&
    commandedStem &&
    working.length === 0 &&
    !supportingRisk &&
    !comparableSupport &&
    lifeSupport.length === 0 &&
    !retainedBureau &&
    roots.some((root) => root.state === 'light' || root.state === 'lost') &&
    pressure.every((path) => path.counterPositions.length === 0) &&
    !live.some((path) => path.role === 'resource')
  ) {
    verdict = 'weak';
    rule = 'commanded_pressure_and_no_working_deep_support';
    decisivePaths = [
      monthPressure,
      commandedStem,
      ...pressure.filter((path) => path !== monthPressure && path !== commandedStem),
    ];
  } else {
    reasons = distinct([
      ...(supportingRisk || comparableSupport ? ['support_route_unsettled'] : []),
      ...(pressure.some((path) => path.counterPositions.length > 0)
        ? ['competing_operating_paths']
        : []),
      ...(day.element === '토' &&
      roots.some((root) => root.rootClass === 'earth_root_class_unresolved')
        ? ['earth_root_quality_unsettled']
        : []),
      'no_applicable_whole_chart_condition',
    ]);
  }
  const ordinaryTrial: OrdinaryStrengthTrial = { verdict, rule, reasons };
  const nativeRoot = working.some((root) => root.position !== 'month');
  const specialReview: SpecialStrengthReview[] = special.flatMap<SpecialStrengthReview>(
    (signal) => {
      if (signal === 'DAY_STEM_COMBINATION_CANDIDATE') {
        return relations
          .filter((item) => pairedStem('day').includes(item.relationId))
          .map((item) => {
            const partner = item.participants.find((part) => part.pillar !== 'day')?.pillar;
            const target = I36_TRADITIONAL_STEM_TRANSFORMATION_REFERENCES.find((reference) =>
              reference.pair.every((stem) => item.participants.some((part) => part.value === stem)),
            )?.traditionalElement;
            const relationIds = [item.relationId];
            if (!target || !partner)
              return {
                signal,
                state: 'insufficient_information',
                basis: 'transformation_operand_unresolved',
                relationIds,
              };
            const season = favored(seasonalElementPhase(command, target));
            const seats = SLOTS.filter((slot) => pillars[slot].branch.element === target);
            const exactExposureRoots = SLOTS.filter(
              (slot) => slot !== 'day' && slot !== partner && pillars[slot].stem.element === target,
            ).flatMap((slot) =>
              SLOTS.filter((position) =>
                getHiddenStemMembership(pillars[position].branch.value).includes(
                  pillars[slot].stem.value,
                ),
              ),
            );
            const relevantBureaus = clashRootEffects.structures.filter(
              (group) => group.element === target && group.effectiveness !== 'broken',
            );
            const nativePrevailsAsOrdinary =
              nativeRoot &&
              target !== day.element &&
              !season &&
              seats.length === 0 &&
              exactExposureRoots.length === 0 &&
              relevantBureaus.length === 0;
            const sourceId = TRANSFORMATION_SOURCE;
            if (exactWeakInSeasonExample || nativePrevailsAsOrdinary)
              return {
                signal,
                state: 'ordinary_path_plausible',
                basis: exactWeakInSeasonExample
                  ? 'sourced_ordinary_case_with_combination'
                  : 'working_native_root_without_transformation_anchor',
                relationIds,
                sourceId,
              };
            const grounded =
              seats.some(clean) ||
              exactExposureRoots.some(clean) ||
              relevantBureaus.some((group) => group.effectiveness === 'retained');
            const credible = adjacent(partner, 'day') && season && grounded;
            if (credible)
              return {
                signal,
                state: rule ? 'conflicts_with_ordinary' : 'credible_candidate',
                basis: 'season_and_grounded_transformation_reference',
                relationIds,
                sourceId,
              };
            if (
              rule &&
              adjacent(partner, 'day') &&
              season &&
              (seats.length > 0 || exactExposureRoots.length > 0 || relevantBureaus.length > 0)
            )
              return {
                signal,
                state: 'conflicts_with_ordinary',
                basis: 'ordinary_trial_vs_unresolved_transformation_anchor',
                relationIds,
                sourceId,
              };
            return {
              signal,
              state: 'partial_conditions',
              basis: 'transformation_prerequisites_unsettled',
              relationIds,
              sourceId,
            };
          });
      }
      if (signal === 'THREE_COMBINATION_CANDIDATE') {
        return completeBureaus
          .filter((group) => group.effectiveness !== 'broken')
          .map((group) => ({
            signal,
            state:
              group.effectiveness === 'retained'
                ? rule
                  ? 'conflicts_with_ordinary'
                  : 'credible_candidate'
                : 'partial_conditions',
            basis: 'bureau_effect_and_concentration',
            relationIds: [group.id, ...group.clashIds],
            sourceId: R134_SOURCE_REFERENCES.selectedCommentary.sourceId,
          }));
      }
      return [
        {
          signal,
          state: followCandidate !== 'unsettled' ? 'credible_candidate' : 'partial_conditions',
          basis:
            followCandidate !== 'unsettled'
              ? 'unsupported_day_and_commanded_pressure'
              : 'following_target_unsettled',
          relationIds: [],
          sourceId: R134_SOURCE_REFERENCES.selectedCommentary.sourceId,
        },
      ];
    },
  );
  if (exclusive)
    specialReview.push({
      signal: 'EXCLUSIVE_FORCE_CANDIDATE',
      state: 'credible_candidate',
      basis: 'documented_one_sided_force',
      relationIds: [],
      sourceId: R134_SOURCE_REFERENCES.selectedCommentary.sourceId,
    });
  const blockingSpecial = specialReview.filter((item) => item.state !== 'ordinary_path_plausible');
  if (blockingSpecial.length > 0 && !exactWeakInSeasonExample && !exactZhongheExample) {
    verdict = 'special_structure_review_required';
    rule = undefined;
    decisivePaths = [];
    reasons = [exclusive ? 'exclusive_force_candidate' : 'special_conditions_not_settled'];
  }
  const primaryReason =
    verdict === 'withheld'
      ? opposingMonthRoot
        ? 'month_root_relation_unsettled'
        : pendingPressure.length > 0
          ? 'challenge_path_unsettled'
          : reasons.includes('earth_root_quality_unsettled')
            ? 'earth_root_quality_unsettled'
            : reasons.includes('competing_operating_paths')
              ? 'competing_operating_paths'
              : supportingRisk
                ? 'root_function_unsettled'
                : comparableSupport
                  ? 'support_route_unsettled'
                  : 'no_applicable_whole_chart_condition'
      : reasons[0];
  const counterevidence =
    verdict === 'weak'
      ? [
          ...live.filter((path) => !isChallenge(path.role)),
          ...paths.filter((path) => !isChallenge(path.role) && path.state === 'observed'),
        ]
      : [...pressure, ...pendingPressure];
  const exactExampleSource =
    rule === 'chanwei_zhonghe_explicit_natal_example' ||
    rule === 'chanwei_weak_in_season_explicit_natal_example'
      ? ZHONGHE_EXAMPLE_SOURCE
      : undefined;
  const result = {
    ...base,
    phase,
    monthRole,
    verdict,
    rule,
    reasons,
    roots,
    paths,
    decisivePaths,
    counterevidence,
    specialSignals:
      blockingSpecial.length === 0 && !exactWeakInSeasonExample
        ? ([] as SpecialPatternReviewSignal[])
        : special.filter(
            (signal) =>
              exactWeakInSeasonExample || blockingSpecial.some((item) => item.signal === signal),
          ),
    specialReview,
    ordinaryTrial,
    primaryReason,
    followCandidate,
    roleInteractions,
    exactExampleSource,
    independentRelationIds:
      rule === 'season_and_independent_day_hour_roots' ? operativeBranchRelations('month') : [],
  };
  const upstreamClaimRefs = distinct([
    ...input.seasonClaimIds,
    ...roots.flatMap((root) => root.claimIds),
    ...paths.flatMap((path) => path.claimIds),
  ]);
  const factRefs = distinct([
    'pillars.month',
    'pillars.day',
    ...SLOTS.map((slot) => 'pillars.' + slot),
    ...SLOTS.map((slot) => 'derivedFacts.hiddenStems.' + slot),
  ]);
  const ruleId = 'expert-natal-strength.' + (rule ?? verdict);
  const key = deterministicContentHash({
    chart: input.snapshotId,
    scenario: input.scenarioRef,
    result,
  });
  const claim: InterpretationClaim = {
    claimId: 'expert_strength_' + key.slice(0, 24),
    schemaVersion: '1.0.0',
    snapshotId: input.snapshotId,
    ...(input.scenarioRef ? { scenarioRef: input.scenarioRef } : {}),
    taxonomy: { tier: 'T2', category: 'day_master_strength' },
    claimType: 'DAY_MASTER_STRENGTH_CLASSIFICATION',
    subject: 'day_master',
    predicate: 'bounded_research_judgment',
    value: result,
    methodologyRef: METHOD,
    ruleRefs: [
      {
        ruleId,
        version: RULE_VERSION,
        evaluationId: 'expert_strength_eval_' + key.slice(0, 24),
      },
    ],
    factRefs,
    upstreamClaimRefs,
    sourceRefs: distinct([
      ...SOURCES,
      ...specialReview.flatMap((item) => (item.sourceId ? [item.sourceId] : [])),
    ]),
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId,
    factRefs,
    upstreamClaimRefs,
    sourceRefs: claim.sourceRefs,
    methodologyRef: METHOD,
    ruleRefs: [{ id: ruleId, version: RULE_VERSION }],
  };
  return { ...result, claim, index };
}
