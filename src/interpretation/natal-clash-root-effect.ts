import { getHeavenlyStemElement } from 'manseryeok';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import type {
  FiveElement,
  PillarFact,
  PillarSlot,
  StemInteractionSettlementFact,
  StructuralRelationCandidate,
} from '../contracts/calculation.js';
import type { RootRelationEffectReviewReport } from '../research/i18d-root-relation-review.js';
import {
  buildResolvedRelativeForceEvidence,
  seasonalElementPhase,
} from '../research/i20-relative-force-evidence.js';
import { buildI20BClashSeasonalAdvantage } from '../research/i20b-clash-seasonal-advantage.js';
import { buildI20CClashSupportContext } from '../research/i20c-clash-support-context.js';
import { compareTrackedClashSupportSignals } from '../research/i68-challenge-combination-support-channel-pair-local-clash-relative-force-comparative-evidence.js';
import { evaluateMukuYuqiLightRoot } from '../research/general-natal-muku-yuqi-light-root-authority.js';
import { R054_DIRECTIONAL_FAMILIES } from '../research/general-natal-directional-fang-completeness.js';
import type { GeneralNatalSourceScopedBranchBreakCandidate } from '../research/general-natal-source-scoped-branch-break.js';
import type { ChallengeRootThreeCombinationClashPlacementSettlementEvidenceReport } from '../research/i47-challenge-root-three-combination-clash-placement-settlement-evidence.js';
import {
  classicalDirectedPunishmentDirection,
  isClassicalSixHarmBranchPair,
} from '../research/compatibility-t10-direct-day-comparison.js';

export const NATAL_CLASH_ROOT_METHOD = 'natal-clash-root-chanwei-v1-research';
export const NATAL_CLASH_ROOT_SOURCE = 'https://zh.wikisource.org/wiki/滴天髓闡微#八、地支';
const BUREAU_SOURCE = 'https://zh.wikisource.org/wiki/滴天髓闡微#十一、方局';
const STEM_BRANCH_SOURCE = 'https://zh.wikisource.org/wiki/滴天髓闡微#九、干支總論';
const ZIPING_SOURCE = 'https://libokang.com/zh-hant/classics/bazi/zi-ping-zhen-quan';
const SLOTS = ['year', 'month', 'day', 'hour'] as const;
const RESOURCE: Record<FiveElement, FiveElement> = {
  목: '수',
  화: '목',
  토: '화',
  금: '토',
  수: '금',
};
const CONTROLLER: Record<FiveElement, FiveElement> = {
  목: '금',
  화: '수',
  토: '목',
  금: '화',
  수: '토',
};

type FullPillars = Readonly<Record<PillarSlot, PillarFact>>;
type BranchRelation = Pick<StructuralRelationCandidate, 'relationId' | 'kind' | 'participants'>;

function adjacent(first: PillarSlot, second: PillarSlot) {
  return Math.abs(SLOTS.indexOf(first) - SLOTS.indexOf(second)) === 1;
}

function favorable(monthElement: FiveElement, element: FiveElement) {
  const phase = seasonalElementPhase(monthElement, element);
  return phase === '旺' || phase === '相';
}

export function listNatalUnresolvedBranchContacts(pillars: FullPillars) {
  return SLOTS.flatMap((first, index) =>
    SLOTS.slice(index + 1).flatMap((second) => {
      const a = pillars[first].branch.value;
      const b = pillars[second].branch.value;
      return [
        ...(isClassicalSixHarmBranchPair(a, b) ? ['six_harm'] : []),
        ...(classicalDirectedPunishmentDirection(a, b) !== null ||
        (a === b && ['진', '오', '유', '해'].includes(a))
          ? ['punishment_contact']
          : []),
      ].map((kind) => ({ id: kind + ':' + first + '|' + second, positions: [first, second] }));
    }),
  );
}

function directionalGroups(pillars: FullPillars) {
  const positionsFor = (hanja: string) =>
    SLOTS.filter((slot) => pillars[slot].branch.hanja === hanja);
  return R054_DIRECTIONAL_FAMILIES.flatMap((family) => {
    const [a, b, c] = family.members;
    return positionsFor(a).flatMap((first) =>
      positionsFor(b).flatMap((second) =>
        positionsFor(c).map((third) => ({
          id: family.id + ':' + [first, second, third].join('|'),
          positions: SLOTS.filter((slot) => [first, second, third].includes(slot)),
        })),
      ),
    );
  });
}

function structureEffects(
  pillars: FullPillars,
  combinations: readonly BranchRelation[],
  directions: ReturnType<typeof directionalGroups>,
  clashes: readonly BranchRelation[],
  relations: readonly StructuralRelationCandidate[],
  branchBreaks: readonly GeneralNatalSourceScopedBranchBreakCandidate[],
  unresolvedContacts: ReturnType<typeof listNatalUnresolvedBranchContacts>,
  bureau: ChallengeRootThreeCombinationClashPlacementSettlementEvidenceReport | undefined,
) {
  const groups = [
    ...combinations.map((relation) => ({
      id: relation.relationId,
      kind: 'three_combination' as const,
      positions: relation.participants.map((participant) => participant.pillar),
    })),
    ...directions.map((group) => ({ ...group, kind: 'directional' as const })),
  ];
  return groups.map((group) => {
    const memberValues = group.positions
      .map((slot) => pillars[slot].branch.value)
      .sort()
      .join('|');
    const equivalentFormations =
      group.kind === 'three_combination'
        ? combinations
            .filter(
              (candidate) =>
                candidate.participants
                  .map((part) => part.value)
                  .sort()
                  .join('|') === memberValues,
            )
            .map((candidate) => candidate.relationId)
        : [];
    const touchingClashes = clashes.filter((clash) =>
      clash.participants.some((participant) => group.positions.includes(participant.pillar)),
    );
    const clashIds = touchingClashes.map((clash) => clash.relationId);
    const verifiedBreak =
      bureau?.status === 'RESOLVED_CLASH_PLACEMENT_SETTLEMENT_EVIDENCE' &&
      bureau.items.some(
        (item) =>
          item.formationRelationId === group.id &&
          item.postInteractionBureauState === 'BROKEN_BY_TIGHT_EMBEDDED_CLASH' &&
          item.clashes.some(
            (clash) =>
              clashIds.includes(clash.clashRelationId) &&
              clash.deterministicBureauState === 'BROKEN_BY_TIGHT_EMBEDDED_CLASH',
          ),
      );
    // The centre denotes the bureau element, independently of a stem's transformation.
    const center =
      group.kind === 'three_combination'
        ? group.positions.find((slot) =>
            ['자', '오', '묘', '유'].includes(pillars[slot].branch.value),
          )
        : undefined;
    const element = center === undefined ? undefined : pillars[center].branch.element;
    const alignedCombination = (relation: StructuralRelationCandidate) =>
      element === '목' &&
      clashIds.length === 0 &&
      relation.kind === 'branch_six_combination' &&
      relation.participants.some(
        (part) => part.value === '해' && group.positions.includes(part.pillar),
      ) &&
      relation.participants.some((part) => part.value === '인');
    const leadStems =
      element === undefined
        ? []
        : SLOTS.filter(
            (slot) =>
              pillars[slot].stem.element === element &&
              group.positions.some((member) =>
                getHiddenStemMembership(pillars[member].branch.value).includes(
                  pillars[slot].stem.value,
                ),
              ),
          );
    const scope = new Set([
      ...group.positions,
      ...touchingClashes.flatMap((clash) => clash.participants.map((part) => part.pillar)),
    ]);
    const interference = [
      ...relations
        .filter(
          (relation) =>
            relation.relationId !== group.id &&
            !clashIds.includes(relation.relationId) &&
            !(clashIds.length === 0 && equivalentFormations.includes(relation.relationId)) &&
            !alignedCombination(relation) &&
            relation.participants.some(
              (part) => part.component === 'branch' && scope.has(part.pillar),
            ),
        )
        .map((relation) => relation.relationId),
      ...branchBreaks
        .filter((relation) => relation.participants.some((part) => scope.has(part.pillar)))
        .map((relation) => relation.relationId),
      ...directions
        .filter(
          (direction) =>
            direction.id !== group.id && direction.positions.some((slot) => scope.has(slot)),
        )
        .map((direction) => direction.id),
      ...unresolvedContacts
        .filter((contact) => contact.positions.some((slot) => scope.has(slot)))
        .map((contact) => contact.id),
    ];
    const freeLeadStems = leadStems.filter(
      (slot) => !relations.some((relation) => touches(relation, slot, 'stem')),
    );
    const seasonSupports =
      element !== undefined && favorable(pillars.month.branch.element, element);
    const contraryStems =
      element === undefined
        ? []
        : SLOTS.filter((slot) => pillars[slot].stem.element === CONTROLLER[element]);
    const clash = touchingClashes.length === 1 ? touchingClashes[0] : undefined;
    const outsider = clash?.participants.find(
      (part) => !group.positions.includes(part.pillar),
    )?.pillar;
    const bounds = group.positions.map((slot) => SLOTS.indexOf(slot));
    const embeddedTight =
      center !== undefined &&
      outsider !== undefined &&
      SLOTS.indexOf(outsider) > Math.min(...bounds) &&
      SLOTS.indexOf(outsider) < Math.max(...bounds) &&
      adjacent(center, outsider);
    // Ziping illustrates a branch-local mechanism with a hypothetical Jia chart.
    // All four branches are Yin, so a literal Jia day cannot occur. The shared
    // natal mechanism is admitted for a Wood day in You month only.
    const zipingArrangement =
      interference.length === 0 &&
      clash !== undefined &&
      (element === '목' || element === '금') &&
      center !== undefined &&
      pillars.day.stem.element === '목' &&
      pillars.month.branch.value === '유' &&
      leadStems.length > 0 &&
      clash.participants.some((part) => part.pillar === center) &&
      clash.participants.some((part) => part.pillar === 'month');
    const zipingRescue = zipingArrangement && !verifiedBreak && !embeddedTight;
    const effectiveness = verifiedBreak
      ? 'broken'
      : zipingRescue
        ? 'retained'
        : group.kind === 'three_combination' &&
            clashIds.length === 0 &&
            interference.length === 0 &&
            seasonSupports &&
            contraryStems.length === 0 &&
            leadStems.length > 0
          ? freeLeadStems.length > 0
            ? 'retained'
            : 'lead_out_limited'
          : 'withheld';
    return {
      ...group,
      clashIds,
      source: BUREAU_SOURCE,
      effectiveness,
      effectivenessBasis: verifiedBreak
        ? 'tight_embedded_clash'
        : zipingRescue
          ? 'ziping_you_month_bureau_resolves_clash'
          : effectiveness === 'retained'
            ? 'season_supported_and_free_lead_stem'
            : effectiveness === 'lead_out_limited'
              ? 'no_free_lead_stem'
              : 'unsettled',
      effectivenessSource: zipingRescue ? ZIPING_SOURCE : BUREAU_SOURCE,
      intervention:
        zipingRescue && clash !== undefined
          ? {
              targetClashId: clash.relationId,
              enablingRelationId: group.id,
              state: 'clash_resolved' as const,
            }
          : undefined,
      memberCenter: center,
      element,
      seasonSupports,
      leadStems,
      freeLeadStems,
      contraryStems,
      interference,
      equivalentFormations,
      equivalentTo:
        clashIds.length === 0 && equivalentFormations[0] !== group.id
          ? equivalentFormations[0]
          : undefined,
      normalRootPositions:
        effectiveness === 'retained' &&
        clashIds.length === 0 &&
        element === pillars.day.stem.element
          ? group.positions.filter(
              (slot) =>
                pillars[slot].branch.element === pillars.day.stem.element &&
                hasElement(
                  getHiddenStemMembership(pillars[slot].branch.value),
                  pillars.day.stem.element,
                ),
            )
          : [],
      methodConflict: zipingArrangement && embeddedTight && !verifiedBreak,
      status: verifiedBreak
        ? ('broken' as const)
        : clashIds.length === 0
          ? ('no_tracked_clash_contact' as const)
          : ('withheld' as const),
    };
  });
}

function touches(
  relation: StructuralRelationCandidate,
  position: PillarSlot,
  component: 'branch' | 'stem',
) {
  return relation.participants.some(
    (part) => part.pillar === position && part.component === component,
  );
}

function hasElement(stems: readonly PillarFact['stem']['value'][], element: FiveElement) {
  return stems.some((stem) => getHeavenlyStemElement(stem) === element);
}

/** Resolve only the source-local branches. The structure verdict is deliberately absent here. */
function rootVerdict(input: {
  pillars: FullPillars;
  root: PillarSlot;
  opponent: PillarSlot;
  rootCount: number;
  extraRelationIds: readonly string[];
  opposingAxes: boolean;
  availableStemSlots: readonly PillarSlot[];
  hasIndependentResource: boolean;
}) {
  const { pillars, root, opponent } = input;
  const branch = pillars[root].branch.value;
  const otherBranch = pillars[opponent].branch.value;
  const isAdjacent = adjacent(root, opponent);
  const dayMaster = pillars.day.stem;

  if (input.extraRelationIds.length > 0 || input.opposingAxes)
    return { status: 'withheld' } as const;

  // 地支: 寅旺提綱，四柱有火. Require an adjacent pair and an uncombined, visible
  // Fire stem. Resolve only the local Wood root with no external Metal/Earth stem
  // supporting the opponent; no inference about the rest of the bureau.
  if (isAdjacent && root === 'month') {
    // The adjacent source example separately specifies 巳旺提綱，四柱有木.
    const protectiveElement =
      branch === '인' && otherBranch === '신' && dayMaster.element === '목'
        ? '화'
        : branch === '사' && otherBranch === '해' && dayMaster.element === '화'
          ? '목'
          : undefined;
    if (protectiveElement !== undefined) {
      const protection = input.availableStemSlots.filter(
        (slot) => pillars[slot].stem.element === protectiveElement,
      );
      const opponentElement = pillars[opponent].branch.element;
      if (
        protection.length > 0 &&
        SLOTS.every(
          (slot) =>
            slot === opponent ||
            (pillars[slot].stem.element !== opponentElement &&
              pillars[slot].stem.element !== RESOURCE[opponentElement]),
        )
      ) {
        return {
          status: 'preserved',
          rule: branch === '인' ? 'month_tiger_with_fire' : 'month_snake_with_wood',
          protection,
        } as const;
      }
    }
  }

  // 地支: where a non-Earth day master relies on a lone own storehouse, a
  // direct clash can uproot that root. Limit to uncontested positive Yang
  // membership and a single adjacent clash, with no independent resource.
  if (
    isAdjacent &&
    dayMaster.yinYang === '양' &&
    input.rootCount === 1 &&
    !input.hasIndependentResource &&
    evaluateMukuYuqiLightRoot(dayMaster, branch).lightRootState === 'muku_light_root_established'
  ) {
    return { status: 'damaged', rule: 'sole_yang_storehouse_direct_clash' } as const;
  }

  return { status: 'withheld' } as const;
}

function oppositeProjections(
  season: ReturnType<
    typeof buildI20BClashSeasonalAdvantage
  >['candidates'][number]['seasonalAdvantageCandidate'],
  support: ReturnType<typeof compareTrackedClashSupportSignals>,
) {
  return (
    (season === 'FIRST_PARTICIPANT' &&
      support === 'SECOND_STRICT_TRACKED_SUPPORT_SIGNAL_SUPERSET') ||
    (season === 'SECOND_PARTICIPANT' && support === 'FIRST_STRICT_TRACKED_SUPPORT_SIGNAL_SUPERSET')
  );
}

export function resolveWoodBureauWaterRootFunction(input: {
  monthBranch: PillarFact['branch']['value'];
  onlyWaterRoot: boolean;
  competingWaterStems: boolean;
}) {
  if (input.monthBranch !== '해' && input.monthBranch !== '묘') return undefined;
  const supportedByMonth = input.monthBranch === '해';
  if (!supportedByMonth && (!input.onlyWaterRoot || input.competingWaterStems)) return undefined;
  return {
    supportFunction: supportedByMonth ? 'partially_weakened' as const : 'significantly_limited' as const,
    residualSupport: supportedByMonth ? 'seasonal_water_support' as const : 'withheld' as const,
    basis: supportedByMonth ? 'water_command_and_wood_diversion' as const : 'wood_command_and_sole_water_root_diversion' as const,
    sources: [NATAL_CLASH_ROOT_SOURCE, STEM_BRANCH_SOURCE],
  };
}

export function assessNatalClashRootEffects(
  pillars: FullPillars,
  roots: RootRelationEffectReviewReport,
  branchBreaks: readonly GeneralNatalSourceScopedBranchBreakCandidate[],
  bureau?: ChallengeRootThreeCombinationClashPlacementSettlementEvidenceReport,
  settlements: readonly StemInteractionSettlementFact[] = [],
) {
  const relations = roots.relationCandidates;
  const clashes = relations.filter((relation) => relation.kind === 'branch_clash');
  const threeCombinations = relations.filter(
    (relation) => relation.kind === 'branch_three_combination',
  );
  const directions = directionalGroups(pillars);
  const unresolvedContacts = listNatalUnresolvedBranchContacts(pillars);
  const structures = structureEffects(
    pillars,
    threeCombinations,
    directions,
    clashes,
    relations,
    branchBreaks,
    unresolvedContacts,
    bureau,
  );
  // Chanwei distinguishes Hai continuing to aid Gui in a wood gathering from
  // Hai being drawn into the completed wood route. Keep this separate from clashes.
  const memberRootFunctions = structures.flatMap((group) => {
    if (
      group.equivalentTo ||
      group.effectiveness !== 'retained' ||
      group.element !== '목' ||
      group.clashIds.length !== 0 ||
      pillars.day.stem.value !== '계'
    )
      return [];
    const root = group.positions.find((position) => pillars[position].branch.value === '해');
    if (root === undefined) return [];
    const monthBranch = pillars.month.branch.value;
    if (monthBranch !== '해' && monthBranch !== '묘') return [];
    const competingWaterStems = SLOTS.filter(
      (slot) => slot !== 'day' && pillars[slot].stem.element === '수',
    );

    const onlyWaterRoot = SLOTS.every(
      (slot) =>
        slot === root || !hasElement(getHiddenStemMembership(pillars[slot].branch.value), '수'),
    );
    const memberFunction = resolveWoodBureauWaterRootFunction({
      monthBranch, onlyWaterRoot, competingWaterStems: competingWaterStems.length > 0,
    });
    if (!memberFunction) return [];
    return [
      {
        root,
        relationId: group.id,
        monthBranch,
        exposedWood: group.freeLeadStems,
        ...memberFunction,
      },
    ];
  });
  const summary = {
    structures,
    memberRootFunctions,
    method: NATAL_CLASH_ROOT_METHOD,
    source: NATAL_CLASH_ROOT_SOURCE,
  };
  if (clashes.length === 0) return { ...summary, effects: [] };
  const seasonal = buildI20BClashSeasonalAdvantage(
    buildResolvedRelativeForceEvidence(pillars, roots.snapshotId),
    roots,
  );
  const support = buildI20CClashSupportContext(seasonal);
  const resource = RESOURCE[pillars.day.stem.element];
  const stemRelationIds = new Set(
    relations
      .filter((relation) => relation.kind === 'stem_five_combination')
      .map((relation) => relation.relationId),
  );
  const localStemSettlements = settlements.filter((settlement) =>
    stemRelationIds.has(settlement.relationId),
  );
  // A branch is usable as evidence elsewhere only if no tracked branch relation
  // or directional formation can couple it to this review.
  const independentBranch = (slot: PillarSlot) =>
    !relations.some((r) => touches(r, slot, 'branch')) &&
    !branchBreaks.some((r) => r.participants.some((p) => p.pillar === slot)) &&
    !directions.some((r) => r.positions.includes(slot));
  const independentStem = (slot: PillarSlot) => !relations.some((r) => touches(r, slot, 'stem'));
  const rootSlots = roots.rootPositions.map((root) => root.position);
  const independentRoots = rootSlots.filter(independentBranch);
  const hiddenAt = (slot: PillarSlot) => getHiddenStemMembership(pillars[slot].branch.value);
  const hasUnresolvedContact = (slot: PillarSlot) =>
    unresolvedContacts.some((contact) => contact.positions.includes(slot));
  const independentResourceBranches = SLOTS.filter(
    (slot) => independentBranch(slot) && hasElement(hiddenAt(slot), resource),
  );
  const independentSupportStems = SLOTS.filter((slot) => {
    const { stem } = pillars[slot];
    return (
      slot !== 'day' &&
      independentStem(slot) &&
      independentBranch(slot) &&
      (stem.element === resource || stem.element === pillars.day.stem.element)
    );
  });

  const effects = seasonal.candidates.flatMap((pair) => {
    const signals = support.candidates.find(
      (candidate) => candidate.relationId === pair.relationId,
    );
    if (signals === undefined) return [];
    const comparison = compareTrackedClashSupportSignals(
      signals.participants[0].signals,
      signals.participants[1].signals,
    );
    const opposingAxes = oppositeProjections(pair.seasonalAdvantageCandidate, comparison);

    return pair.participants.flatMap((participant, index) => {
      const root = participant.position;
      if (!rootSlots.includes(root)) return [];
      const counterpart = pair.participants[index === 0 ? 1 : 0]!;
      const opponent = counterpart.position;
      const atPair = (slot: PillarSlot) => slot === root || slot === opponent;
      const extraRelationIds = [
        ...relations
          .filter(
            (r) =>
              r.relationId !== pair.relationId &&
              r.kind !== 'branch_three_combination' &&
              (touches(r, root, 'branch') || touches(r, opponent, 'branch')),
          )
          .map((r) => r.relationId),
        ...branchBreaks
          .filter((r) => r.participants.some((p) => atPair(p.pillar)))
          .map((r) => r.relationId),
        ...directions.filter((r) => r.positions.some(atPair)).map((r) => r.id),
      ];
      const availableStemSlots = SLOTS.filter((slot) => slot !== opponent && independentStem(slot));
      const hasIndependentResource =
        independentResourceBranches.length > 0 ||
        SLOTS.some(
          (slot) =>
            pillars[slot].stem.element === resource ||
            (slot !== opponent && hasElement(hiddenAt(slot), resource)),
        );
      const verdict = rootVerdict({
        pillars,
        root,
        opponent,
        rootCount: rootSlots.length,
        extraRelationIds,
        opposingAxes,
        availableStemSlots,
        hasIndependentResource,
      });
      const hiddenStems = hiddenAt(root);
      const rootStems = hiddenStems.filter(
        (stem) => getHeavenlyStemElement(stem) === pillars.day.stem.element,
      );
      const intervention = structures.find(
        (group) => group.intervention?.targetClashId === pair.relationId,
      );
      const localCounterevidence = unresolvedContacts
        .filter((contact) => contact.positions.some(atPair))
        .map((contact) => contact.id);
      const resourceIntervention =
        verdict.status === 'preserved' &&
        verdict.rule === 'month_snake_with_wood' &&
        localCounterevidence.length === 0
          ? {
              targetClashId: pair.relationId,
              supportPositions: verdict.protection,
              state: 'resource_preserves_affected_root' as const,
              source: NATAL_CLASH_ROOT_SOURCE,
            }
          : undefined;
      const effectiveRoutes = SLOTS.flatMap((slot) => {
        if (slot === 'day' || !independentStem(slot)) return [];
        const { stem } = pillars[slot];
        if (stem.element !== resource && stem.element !== pillars.day.stem.element) return [];
        const counterevidence = SLOTS.filter(
          (position) =>
            position !== 'day' && pillars[position].stem.element === CONTROLLER[stem.element],
        );
        const sources = SLOTS.filter(
          (position) =>
            !atPair(position) &&
            independentBranch(position) &&
            !hasUnresolvedContact(position) &&
            pillars[position].branch.element === stem.element &&
            (hiddenAt(position).includes(stem.value) || position === slot),
        );
        const phase = seasonalElementPhase(pillars.month.branch.element, stem.element);
        const confirmed =
          adjacent(slot, 'day') &&
          sources.length > 0 &&
          (favorable(pillars.month.branch.element, stem.element) ||
            (phase === '休' && sources.includes(slot) && hiddenAt(slot).includes(stem.value))) &&
          counterevidence.length === 0 &&
          independentStem('day');
        return [
          {
            slot,
            sources,
            counterevidence,
            phase,
            kind: stem.element === resource ? ('resource_stem' as const) : ('peer_stem' as const),
            state: confirmed ? ('supported' as const) : ('withheld' as const),
          },
        ];
      });
      const separateRoots = independentRoots.map((position) => ({
        position,
        phase: seasonalElementPhase(pillars.month.branch.element, pillars.day.stem.element),
        state:
          !hasUnresolvedContact(position) &&
          pillars[position].branch.element === pillars.day.stem.element &&
          favorable(pillars.month.branch.element, pillars.day.stem.element)
            ? ('supported' as const)
            : ('withheld' as const),
      }));
      const supportFunction =
        verdict.status === 'damaged'
          ? ('lost' as const)
          : verdict.status === 'preserved' ||
              (intervention?.positions.includes(root) && intervention.memberCenter === root)
            ? ('preserved' as const)
            : ('withheld' as const);
      // Bind settled stems to a single exact source branch. A mere candidate,
      // elemental match, or exact match at another branch cannot settle this path.
      const exposedImpediments = localStemSettlements.flatMap((settlement) =>
        [settlement.participants.controller, settlement.participants.controlled].flatMap((part) =>
          rootStems.includes(part.stem) &&
          pillars[part.pillar].stem.value === part.stem &&
          (part.pillar === root ||
            !SLOTS.some((slot) => slot !== root && hiddenAt(slot).includes(part.stem)))
            ? [
                {
                  slot: part.pillar,
                  stem: part.stem,
                  relationId: settlement.relationId,
                  state: part.functionState,
                },
              ]
            : [],
        ),
      );
      const hasSeparateSupport =
        separateRoots.some((path) => path.state === 'supported') ||
        effectiveRoutes.some((path) => path.state === 'supported');
      const compensation = !hasSeparateSupport
        ? ('withheld' as const)
        : supportFunction === 'lost' ||
            exposedImpediments.some((entry) => entry.state === 'impaired')
          ? ('supplies_support_despite_local_loss' as const)
          : ('parallel_support' as const);
      const exposed = SLOTS.flatMap((slot) => {
        const visible = pillars[slot].stem;
        if (slot === 'day' || visible.element !== pillars.day.stem.element) return [];
        const stem = visible.value;
        const exact = rootStems.includes(stem);
        return [
          {
            slot,
            stem,
            match: exact ? ('exact_hidden_stem' as const) : ('same_element' as const),
            rootLink:
              supportFunction === 'lost'
                ? ('lost_at_this_branch' as const)
                : supportFunction === 'preserved'
                  ? ('preserved_at_this_branch' as const)
                  : ('withheld' as const),
            otherIndependentLocations: exact
              ? independentRoots.filter((position) => hiddenAt(position).includes(stem))
              : independentRoots,
          },
        ];
      });
      return {
        root,
        opponent,
        clashId: pair.relationId,
        hiddenStems,
        rootStems,
        supportFunction,
        exposedImpediments,
        separateRoots,
        effectiveRoutes,
        compensation,
        compensationSufficiency: 'withheld' as const,
        intervention: intervention?.intervention,
        resourceIntervention,
        localCounterevidence,
        opponentHiddenStems: hiddenAt(opponent),
        rootPhase: participant.seasonalPhase,
        opponentPhase: counterpart.seasonalPhase,
        rootElementPhase: seasonalElementPhase(
          pillars.month.branch.element,
          pillars.day.stem.element,
        ),
        seasonalAdvantagePosition:
          pair.seasonalAdvantageCandidate === 'FIRST_PARTICIPANT'
            ? pair.participants[0].position
            : pair.seasonalAdvantageCandidate === 'SECOND_PARTICIPANT'
              ? pair.participants[1].position
              : undefined,
        supportSignals: [
          signals.participants[index]!,
          signals.participants[index === 0 ? 1 : 0]!,
        ] as const,
        supportComparison: comparison,
        opposingAxes,
        extraRelationIds,
        verdict,
        exposed,
        rootSupportRemaining:
          verdict.status === 'preserved'
            ? ('confirmed_for_clash' as const)
            : verdict.status === 'damaged'
              ? ('removed_by_local_rule' as const)
              : ('withheld' as const),
        holdReasons:
          verdict.status !== 'withheld'
            ? []
            : [
                ...(extraRelationIds.length > 0 ? (['competing_relations'] as const) : []),
                ...(opposingAxes ? (['opposing_season_and_support'] as const) : []),
                'no_applicable_source_settlement' as const,
              ],
        hasIndependentResource,
        otherIndependentRoots: independentRoots,
        independentResourceBranches,
        independentSupportStems,
        otherStructuralContexts: structures
          .filter((group) => group.positions.includes(root))
          .map((group) => group.id),
        factRefs: [
          `pillars.${root}.branch`,
          `derivedFacts.hiddenStems.${root}`,
          `pillars.${opponent}.branch`,
          'pillars.month',
          'pillars.day.stem',
          `derivedFacts.hiddenStems.${opponent}`,
          ...independentRoots.map((slot) => `derivedFacts.hiddenStems.${slot}`),
          ...exposed.map((entry) => `pillars.${entry.slot}.stem`),
          ...exposedImpediments.map((entry) => entry.relationId),
          ...(resourceIntervention?.supportPositions ?? []).map((slot) => `pillars.${slot}.stem`),
          ...effectiveRoutes.flatMap((path) => [
            `pillars.${path.slot}.stem`,
            ...path.sources.map((slot) => `derivedFacts.hiddenStems.${slot}`),
          ]),
        ],
      };
    });
  });
  return { ...summary, effects };
}
