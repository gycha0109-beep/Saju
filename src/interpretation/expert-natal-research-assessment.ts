import type {
  CalculationScenario,
  CanonicalSajuSnapshot,
  FiveElement,
  PillarSlot,
} from '../contracts/calculation.js';
import type { InterpretationClaim } from '../contracts/interpretation.js';
import { runInterpretation, type InterpretationRunOptions } from './interpretation-engine.js';
import { createI14StrengthEvidenceRegistry } from '../research/i14-strength-evidence-registry.js';
import { buildI14StrengthEvidenceMatrix } from '../research/i14-strength-evidence-matrix.js';
import { createI18BHiddenChallengeRegistry } from '../research/i18b-hidden-challenge-strength-evidence.js';
import {
  createI18CRootClassRegistry,
  type IntrinsicRootClass,
} from '../research/i18c-root-class-evidence.js';
import {
  buildI18DRootRelationReview,
  reviewResolvedRootRelationEffects,
} from '../research/i18d-root-relation-review.js';
import {
  buildI18ESpecialPatternReviewRouter,
  reviewResolvedSpecialPatternSignals,
} from '../research/i18e-special-pattern-review-router.js';
import { buildI19PostRelationRootEffectReview } from '../research/i19-post-relation-root-effect-review.js';
import {
  I20_RELATIVE_FORCE_SOURCE_BASIS,
  seasonalElementPhase,
} from '../research/i20-relative-force-evidence.js';
import { buildI20DClashRescueRouter } from '../research/i20d-clash-rescue-router.js';
import {
  buildI22SupportCompositionFrontier,
  type SupportEvidenceObservation,
} from '../research/i22-support-composition-frontier.js';
import { buildI23StrengthDecisionReadinessV2 } from '../research/i23-strength-decision-readiness-v2.js';
import {
  buildI24ChallengeMechanismComposition,
  type ChallengeEvidenceObservation,
} from '../research/i24-challenge-mechanism-composition.js';
import { buildI25ChallengeEffectMethodologyReview } from '../research/i25-challenge-effect-methodology-review.js';
import {
  buildI27ChallengeMechanismForceEvidence,
  buildResolvedI27ChallengeMechanismForceEvidence,
} from '../research/i27-challenge-mechanism-force-evidence.js';
import type { StrengthEvidenceRelation } from '../research/i13-strength-evidence-pack.js';
import { buildGeneralNatalGejuSelectionSignalObservation } from '../research/general-natal-geju-selection-signal-observation.js';
import { buildGeneralNatalGejuSourceSemanticUseIdentity } from '../research/general-natal-geju-source-semantic-use-identity.js';
import { buildGeneralNatalGejuMonthOrderTransparencyObservation } from '../research/general-natal-geju-month-order-transparency-observation.js';
import {
  evaluateBoundedSizhuFourYangLuRootPresenceEvidence,
  GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_SOURCE,
  GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_VERSION,
} from '../research/general-natal-bounded-sizhu-four-yang-lu-root-presence-authority.js';
import { evaluateI47BureauClash } from '../research/i47-challenge-root-three-combination-clash-placement-settlement-evidence.js';
import { deriveGeneralNatalSourceScopedBranchBreakCandidates } from '../research/general-natal-source-scoped-branch-break.js';
import { R040_AUTHORITY } from '../research/general-natal-noncollapsing-yongxi-evidence.js';
import { inspectGeneralNatalYongxiSources } from '../research/general-natal-yongxi-source-reading.js';
import { assessNatalClashRootEffects } from './natal-clash-root-effect.js';
import { synthesizeExpertNatalStrength } from './expert-natal-strength-judgment.js';
import { judgeExpertNatalGeju, type ExpertNatalPatternJudgment } from './expert-natal-geju-judgment.js';

import { judgeExpertNatalGejuUse } from './expert-natal-geju-use.js';
import { judgeExpertNatalFuyiUse, compareExpertNatalFuyiGeju } from './expert-natal-fuyi-use.js';
import { judgeExpertNatalTiaohouUse, compareExpertNatalTiaohouMethods } from './expert-natal-tiaohou-use.js';
import { judgeExpertNatalBingyakUse, compareExpertNatalBingyakMethods } from './expert-natal-bingyak-use.js';
import { judgeExpertNatalTongguanUse, compareExpertNatalTongguanMethods } from './expert-natal-tongguan-use.js';
import { judgeExpertNatalJonggyeok } from './expert-natal-jonggyeok-use.js';
import { buildExpertNatalIntegratedYongshin } from './expert-natal-integrated-yongshin.js';
import {
  createLegacyMethodComparisonContext,
  type LegacyMethodComparisonDataset,
} from '../research/expert-natal-method-comparison-baseline.js';

const SLOTS = ['year', 'month', 'day', 'hour'] as const;
const STEM_ELEMENT: Readonly<Record<string, FiveElement>> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토',
  기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};

function scenarioPillar(
  snapshot: CanonicalSajuSnapshot,
  slot: PillarSlot,
  scenario?: CalculationScenario,
) {
  const fact = snapshot.pillars[slot];
  if (fact.status === 'resolved') return fact.value;
  if (fact.status !== 'ambiguous' || scenario === undefined) return undefined;
  const override = scenario.factOverrides.find((item) => item.path === 'pillars.' + slot);
  return fact.candidates.find((candidate) => candidate.candidateId === override?.candidateId)
    ?.value;
}

interface StrengthClaimValue {
  evidenceKind:
    | 'visible_stem_relation'
    | 'hidden_peer_root'
    | 'hidden_resource_support'
    | 'hidden_challenge_membership'
    | 'intrinsic_root_class_candidate';
  position: PillarSlot;
  relation?: StrengthEvidenceRelation;
  rootClass?: IntrinsicRootClass;
}

function strengthObservations(claims: readonly InterpretationClaim[]) {
  const support: SupportEvidenceObservation[] = [];
  const challenge: ChallengeEvidenceObservation[] = [];
  const roots = new Map<
    PillarSlot,
    { position: PillarSlot; claimIds: string[]; rootClass?: IntrinsicRootClass }
  >();
  const visibleSupports: {
    position: PillarSlot;
    relation: 'peer' | 'resource';
    claimId: string;
  }[] = [];
  const hiddenResources: { position: PillarSlot; claimId: string }[] = [];
  const challenges: {
    position: PillarSlot;
    relation: ChallengeEvidenceObservation['relation'];
    claimId: string;
    channel: 'stem' | 'hidden';
  }[] = [];

  for (const claim of claims) {
    const value = claim.value as StrengthClaimValue;
    const evidenceId = claim.claimId;
    if (
      (value.evidenceKind === 'visible_stem_relation' ||
        value.evidenceKind === 'hidden_challenge_membership') &&
      (value.relation === 'output' || value.relation === 'wealth' || value.relation === 'officer')
    ) {
      challenge.push({ evidenceId, relation: value.relation });
      challenges.push({
        position: value.position,
        relation: value.relation,
        claimId: evidenceId,
        channel: value.evidenceKind === 'visible_stem_relation' ? 'stem' : 'hidden',
      });
      continue;
    }
    switch (value.evidenceKind) {
      case 'hidden_peer_root':
      case 'intrinsic_root_class_candidate': {
        const root = roots.get(value.position) ?? { position: value.position, claimIds: [] };
        root.claimIds.push(evidenceId);
        if (value.rootClass !== undefined) {
          root.rootClass = value.rootClass;
          support.push({ evidenceId, evidenceClass: value.rootClass });
        }
        roots.set(value.position, root);
        break;
      }
      case 'hidden_resource_support':
        hiddenResources.push({ position: value.position, claimId: evidenceId });
        support.push({ evidenceId, evidenceClass: 'resource_branch_support' });
        break;
      case 'visible_stem_relation':
        if (value.relation === 'peer' || value.relation === 'resource') {
          visibleSupports.push({
            position: value.position,
            relation: value.relation,
            claimId: evidenceId,
          });
          support.push({
            evidenceId,
            evidenceClass:
              value.relation === 'peer' ? 'visible_peer_support' : 'visible_resource_support',
          });
          break;
        }
        break;
    }
  }
  const slotOrder = (left: { position: PillarSlot }, right: { position: PillarSlot }) =>
    SLOTS.indexOf(left.position) - SLOTS.indexOf(right.position);
  return {
    roots: [...roots.values()].sort(slotOrder),
    visibleSupports: visibleSupports.sort(slotOrder),
    hiddenResources: hiddenResources.sort(slotOrder),
    challenges: challenges.sort(slotOrder),
    supportFrontier: buildI22SupportCompositionFrontier(support),
    challengeComposition: buildI24ChallengeMechanismComposition(challenge),
  };
}

/** Internal only. Runs the existing evidence packs with their original scope guards. */
export function buildExpertNatalResearchAssessment(
  snapshot: CanonicalSajuSnapshot,
  options: Pick<InterpretationRunOptions, 'now' | 'requestId'> & {
    legacyComparisonBaseline?: LegacyMethodComparisonDataset;
  } = {},
) {
  const createdAt = options.now?.toISOString() ?? snapshot.createdAt;
  const runOptions = { now: new Date(createdAt), ...options };
  const strength = runInterpretation(
    snapshot,
    createI14StrengthEvidenceRegistry(createdAt),
    runOptions,
  );
  const hiddenChallenge = runInterpretation(
    snapshot,
    createI18BHiddenChallengeRegistry(createdAt),
    runOptions,
  );
  const rootQuality = runInterpretation(
    snapshot,
    createI18CRootClassRegistry(createdAt),
    runOptions,
  );
  const executions = [strength, hiddenChallenge, rootQuality];
  if (
    executions.some(
      (result) =>
        !result.integrity.valid ||
        result.run.status === 'failed' ||
        result.run.snapshotId !== snapshot.snapshotId ||
        result.run.snapshotHash !== snapshot.calculationHash,
    )
  ) {
    throw new Error('Expert natal assessment requires valid, same-chart evidence runs.');
  }

  const matrix = buildI14StrengthEvidenceMatrix(snapshot, strength);
  const evidence = executions.flatMap((run) =>
    run.claims.filter((claim) => claim.state === 'active'),
  );
  const selection = buildGeneralNatalGejuSelectionSignalObservation(snapshot);
  const scenarios = matrix.scenarios.map((entry) => {
    const scenario = snapshot.scenarios.find((item) => item.scenarioId === entry.scenarioRef);
    const year = scenarioPillar(snapshot, 'year', scenario);
    const month = scenarioPillar(snapshot, 'month', scenario);
    const day = scenarioPillar(snapshot, 'day', scenario);
    const hour = scenarioPillar(snapshot, 'hour', scenario);
    const pillars = { year, month, day, hour };
    const complete =
      year !== undefined && month !== undefined && day !== undefined && hour !== undefined;
    const fullPillars = complete ? { year, month, day, hour } : undefined;
    const branches = Object.fromEntries(
      SLOTS.flatMap((slot) => {
        const pillar = pillars[slot];
        return pillar === undefined ? [] : [[slot, pillar.branch.value] as const];
      }),
    );
    const sourceRoots =
      day === undefined
        ? undefined
        : {
            ...evaluateBoundedSizhuFourYangLuRootPresenceEvidence(day.stem, branches),
            source: GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_SOURCE,
            ruleVersion: GENERAL_NATAL_BOUNDED_SIZHU_FOUR_YANG_LU_ROOT_PRESENCE_VERSION,
          };
    const scenarioClaims = evidence.filter((claim) => claim.scenarioRef === entry.scenarioRef);
    const observations = strengthObservations(scenarioClaims);
    const rootRelation =
      fullPillars === undefined
        ? buildI18DRootRelationReview(snapshot)
        : reviewResolvedRootRelationEffects(
            fullPillars.day.stem.element,
            fullPillars,
            snapshot.snapshotId,
          );
    const specialPattern =
      fullPillars === undefined
        ? buildI18ESpecialPatternReviewRouter(snapshot)
        : reviewResolvedSpecialPatternSignals(
            fullPillars.day.stem.element,
            fullPillars,
            snapshot.snapshotId,
          );
    const postRelationRoot = buildI19PostRelationRootEffectReview(rootRelation);
    const clashRescue = buildI20DClashRescueRouter(rootRelation);
    const bureauClash =
      fullPillars !== undefined &&
      rootRelation.relationCandidates.some((item) => item.kind === 'branch_three_combination')
        ? evaluateI47BureauClash(fullPillars, snapshot.snapshotId)
        : undefined;
    const branchBreaks = deriveGeneralNatalSourceScopedBranchBreakCandidates(
      Object.fromEntries(
        SLOTS.flatMap((slot) => {
          const pillar = pillars[slot];
          return pillar === undefined ? [] : [[slot, pillar] as const];
        }),
      ),
    );
    const stemSettlements = snapshot.derivedFacts.stemInteractionSettlements;
    const clashRootEffects =
      fullPillars === undefined
        ? undefined
        : assessNatalClashRootEffects(
            fullPillars, rootRelation, branchBreaks, bureauClash?.report,
            stemSettlements?.status === 'resolved' ? stemSettlements.value : undefined,
          );
    const readiness = buildI23StrengthDecisionReadinessV2({
      specialPattern,
      postRelationRoot,
      supportFrontier: observations.supportFrontier,
      clashRescue,
      challengeComposition: observations.challengeComposition,
    });
    const usefulRoleSources = inspectGeneralNatalYongxiSources(pillars);
    const strengthJudgment = synthesizeExpertNatalStrength({
      snapshotId: snapshot.snapshotId,
      scenarioRef: entry.scenarioRef,
      pillars: fullPillars,
      ...observations,
      seasonClaimIds: scenarioClaims
        .filter((claim) => claim.claimType === 'CLAIM-DAY-MASTER-SEASONAL-SUPPORT-SIGNAL')
        .map((claim) => claim.claimId),
      rootRelation,
      branchBreaks,
      specialPattern,
      clashRootEffects,
      climateObserved: usefulRoleSources.climate !== undefined,
      luPositions: sourceRoots?.observations
        .filter((item) => item.sourceRootKind === '祿')
        .map((item) => item.pillarSlot) ?? [],
    });
    const patternJudgment: ExpertNatalPatternJudgment = judgeExpertNatalGeju({
      snapshotId: snapshot.snapshotId,
      scenarioRef: entry.scenarioRef,
      pillars,
      rootObservations: observations.roots,
      selection,
      rootRelation,
      branchBreaks,
      specialPattern,
      clashRootEffects,
      settlements: stemSettlements?.status === 'resolved' ? stemSettlements.value : undefined,
      monthLu: sourceRoots?.observations.some((item) => item.sourceRootKind === '祿' && item.pillarSlot === 'month') ?? false,
    });
    const gejuUse = judgeExpertNatalGejuUse(patternJudgment);
    const fuyiUse = judgeExpertNatalFuyiUse({ snapshotId: snapshot.snapshotId, scenarioRef: entry.scenarioRef, pillars, strength: strengthJudgment });
    const tiaohouUse = judgeExpertNatalTiaohouUse({
      snapshotId: snapshot.snapshotId,
      scenarioRef: entry.scenarioRef,
      pillars,
      solarTermContext: snapshot.solarTermContext,
      relations: rootRelation.relationCandidates,
      stemSettlements: stemSettlements?.status === 'resolved' ? stemSettlements.value : undefined,
      clashRootEffects,
      branchBreaks,
      legacyWinterJia: usefulRoleSources.climate,
    });
    const tiaohouMethodComparison = compareExpertNatalTiaohouMethods(tiaohouUse, gejuUse, fuyiUse);
    const bingyakUse = judgeExpertNatalBingyakUse({
      snapshotId: snapshot.snapshotId,
      ...(entry.scenarioRef !== undefined ? { scenarioRef: entry.scenarioRef } : {}),
      pillars,
      relations: rootRelation.relationCandidates,
      ...(stemSettlements?.status === 'resolved' ? { stemSettlements: stemSettlements.value } : {}),
      ...(clashRootEffects ? { clashRootEffects } : {}),
      branchBreaks,
    });
    const bingyakMethodComparison = compareExpertNatalBingyakMethods(bingyakUse, gejuUse, fuyiUse, tiaohouUse);
    const tongguanUse = judgeExpertNatalTongguanUse({
      snapshotId: snapshot.snapshotId,
      ...(entry.scenarioRef !== undefined ? { scenarioRef: entry.scenarioRef } : {}),
      pillars,
      relations: rootRelation.relationCandidates,
      ...(stemSettlements?.status === 'resolved' ? { stemSettlements: stemSettlements.value } : {}),
      ...(clashRootEffects ? { clashRootEffects } : {}),
      branchBreaks,
    });
    const tongguanMethodComparison = compareExpertNatalTongguanMethods(
      tongguanUse, gejuUse, fuyiUse, tiaohouUse, bingyakUse,
    );
    const gejuElements = (items: readonly { path: { stem: string } }[]) =>
      items.map((item) => STEM_ELEMENT[item.path.stem]).filter((element): element is FiveElement => element !== undefined);
    const tiaohouElements = (items: readonly { stem: string }[]) =>
      items.map((item) => STEM_ELEMENT[item.stem]).filter((element): element is FiveElement => element !== undefined);
    const tongguanElements = (ids: readonly string[]) =>
      ids.map((id) => tongguanUse.paths.find((path) => path.id === id)?.element)
        .filter((element): element is FiveElement => element !== undefined);
    const jonggyeokUse = judgeExpertNatalJonggyeok({
      snapshotId: snapshot.snapshotId,
      ...(entry.scenarioRef !== undefined ? { scenarioRef: entry.scenarioRef } : {}),
      pillars,
      strength: {
        verdict: strengthJudgment.verdict,
        ...(strengthJudgment.followCandidate === 'unsettled'
          ? { followCandidate: 'unsettled' as const }
          : strengthJudgment.followCandidate === 'peer' ||
              strengthJudgment.followCandidate === 'resource' ||
              strengthJudgment.followCandidate === 'officer' ||
              strengthJudgment.followCandidate === 'output' ||
              strengthJudgment.followCandidate === 'wealth'
            ? { followCandidate: strengthJudgment.followCandidate }
            : {}),
        roots: strengthJudgment.roots,
        paths: strengthJudgment.paths.flatMap((path) => {
          const pillar = pillars[path.slot];
          if (!pillar) return [];
          return [{
            id: [path.slot, path.channel, path.role].join(':'),
            slot: path.slot,
            channel: path.channel,
            role: path.role,
            element: path.channel === 'stem' ? pillar.stem.element : pillar.branch.element,
            state: path.state,
            phase: path.phase,
            origin: path.origin,
            counterPositions: path.counterPositions,
            blockingRelationIds: path.blockingRelationIds,
            relationIds: path.relationIds,
          }];
        }),
        specialReview: strengthJudgment.specialReview,
        ...(strengthJudgment.claim ? { claimId: strengthJudgment.claim.claimId } : {}),
        ...(strengthJudgment.index ? { factRefs: strengthJudgment.index.factRefs, sourceRefs: strengthJudgment.index.sourceRefs } : {}),
      },
      pattern: {
        status: patternJudgment.status,
        special: patternJudgment.special.map((item) => ({
          form: item.form, state: item.state, reason: item.reason, relationIds: [],
        })),
        ordinaryCandidatePresent: patternJudgment.candidates.length > 0,
        ...(patternJudgment.selected ? { selected: { family: patternJudgment.selected.family } } : {}),
        ...(patternJudgment.rescue ? { rescue: { completesPattern: patternJudgment.rescue.completesPattern } } : {}),
        claimId: patternJudgment.claim.claimId,
        factRefs: patternJudgment.index.factRefs,
        sourceRefs: patternJudgment.index.sourceRefs,
      },
      ordinaryUse: {
        status: gejuUse.status,
        monthUseState: gejuUse.monthUseState,
        claimId: gejuUse.claim.claimId,
      },
      methods: [
        {
          method: 'geju', status: gejuUse.status,
          favorableElements: gejuElements(gejuUse.functionalUse),
          conditionalFavorableElements: gejuElements(gejuUse.conditionalUse),
          unfavorableElements: gejuElements(gejuUse.unfavorable.map((path) => ({ path }))),
          conditionalUnfavorableElements: [],
          claimId: gejuUse.claim.claimId, sourceRefs: gejuUse.index.sourceRefs,
        },
        {
          method: 'fuyi', status: fuyiUse.status,
          favorableElements: fuyiUse.favorable.map((path) => path.element),
          conditionalFavorableElements: fuyiUse.conditionalFavorable.map((path) => path.element),
          unfavorableElements: fuyiUse.unfavorable.map((path) => path.element),
          conditionalUnfavorableElements: fuyiUse.conditionalUnfavorable.map((path) => path.element),
          claimId: fuyiUse.claim.claimId, sourceRefs: fuyiUse.index.sourceRefs,
        },
        {
          method: 'tiaohou', status: tiaohouUse.status,
          favorableElements: tiaohouElements(tiaohouUse.favorable),
          conditionalFavorableElements: tiaohouElements(tiaohouUse.conditionalFavorable),
          unfavorableElements: tiaohouElements(tiaohouUse.unfavorable),
          conditionalUnfavorableElements: tiaohouElements(tiaohouUse.conditionalUnfavorable),
          claimId: tiaohouUse.claim.claimId, sourceRefs: tiaohouUse.index.sourceRefs,
        },
        {
          method: 'bingyak', status: bingyakUse.status,
          favorableElements: bingyakUse.favorable,
          conditionalFavorableElements: bingyakUse.conditionalFavorable,
          unfavorableElements: bingyakUse.unfavorable,
          conditionalUnfavorableElements: bingyakUse.conditionalUnfavorable,
          claimId: bingyakUse.claim.claimId, sourceRefs: bingyakUse.index.sourceRefs,
        },
        {
          method: 'tongguan', status: tongguanUse.status,
          favorableElements: tongguanElements(tongguanUse.favorable),
          conditionalFavorableElements: tongguanElements(tongguanUse.conditionalFavorable),
          unfavorableElements: tongguanElements(tongguanUse.unfavorable),
          conditionalUnfavorableElements: tongguanElements(tongguanUse.conditionalUnfavorable),
          claimId: tongguanUse.claim.claimId, sourceRefs: tongguanUse.index.sourceRefs,
        },
      ],
      retainedBureaus: (clashRootEffects?.structures ?? [])
        .filter((group): group is typeof group & { element: FiveElement } => group.element !== undefined)
        .map((group) => ({
          kind: group.kind,
          element: group.element,
          positions: group.positions,
          effectiveness: group.effectiveness,
        })),
    });
    const historicalComparison = createLegacyMethodComparisonContext(
      snapshot.input,
      pillars,
      options.legacyComparisonBaseline,
    );
    const integratedYongshin = buildExpertNatalIntegratedYongshin({
      snapshotId: snapshot.snapshotId,
      ...(entry.scenarioRef !== undefined ? { scenarioRef: entry.scenarioRef } : {}),
      geju: gejuUse,
      fuyi: fuyiUse,
      tiaohou: tiaohouUse,
      bingyak: bingyakUse,
      tongguan: tongguanUse,
      jonggyeok: jonggyeokUse,
      pillars,
      comparisonClaimIds: [
        bingyakMethodComparison.claim.claimId,
        tongguanMethodComparison.claim.claimId,
      ],
      ...(historicalComparison ? { historicalComparison } : {}),
    });
    return {
      scenarioRef: entry.scenarioRef,
      pillars,
      seasonal:
        month === undefined || day === undefined
          ? undefined
          : {
              phase: seasonalElementPhase(month.branch.element, day.stem.element),
              factRefs: ['pillars.month', 'pillars.day'],
              sourceBasis: I20_RELATIVE_FORCE_SOURCE_BASIS,
            },
      ...observations,
      sourceRoots,
      challengeReview: buildI25ChallengeEffectMethodologyReview(observations.challengeComposition),
      challengeForce:
        fullPillars === undefined
          ? buildI27ChallengeMechanismForceEvidence(snapshot)
          : buildResolvedI27ChallengeMechanismForceEvidence(fullPillars, snapshot.snapshotId),
      rootRelation,
      postRelationRoot,
      clashRescue,
      bureauClash,
      clashRootEffects,
      branchBreaks,
      usefulRoleSources,
      specialPattern,
      readiness,
      strengthJudgment,
      patternJudgment,
      gejuUse,
      fuyiUse,
      fuyiGejuComparison: compareExpertNatalFuyiGeju(fuyiUse, gejuUse),
      tiaohouUse,
      tiaohouMethodComparison,
      bingyakUse,
      bingyakMethodComparison,
      tongguanUse,
      tongguanMethodComparison,
      jonggyeokUse,
      integratedYongshin,
      decision:
        readiness.status === 'SPECIAL_PATTERN_REVIEW_REQUIRED'
          ? ('special_structure_review_required' as const)
          : ('withheld' as const),
    };
  });
  return {
    snapshotId: snapshot.snapshotId,
    calculationHash: snapshot.calculationHash,
    strengthMatrix: matrix,
    scenarios,
    structure: {
      transparency: buildGeneralNatalGejuMonthOrderTransparencyObservation(snapshot),
      selection,
      semanticUses: buildGeneralNatalGejuSourceSemanticUseIdentity(snapshot),
      settlements: snapshot.derivedFacts.stemInteractionSettlements,
      establishment: 'withheld' as const,
    },
    usefulRoles: R040_AUTHORITY,
    sourceEvidenceClaims: evidence,
    evidenceIndex: Object.fromEntries(
      [
        ...executions.flatMap((execution) => Object.entries(execution.evidenceIndex)),
        ...scenarios.flatMap(({ strengthJudgment }) =>
          strengthJudgment.index ? [[strengthJudgment.index.claimId, strengthJudgment.index] as const] : [],
        ),
        ...scenarios.map(({ patternJudgment }) => [patternJudgment.index.claimId, patternJudgment.index] as const),
        ...scenarios.map(({ gejuUse }) => [gejuUse.index.claimId, gejuUse.index] as const),
        ...scenarios.map(({ fuyiUse }) => [fuyiUse.index.claimId, fuyiUse.index] as const),
        ...scenarios.map(({ tiaohouUse }) => [tiaohouUse.needIndex.claimId, tiaohouUse.needIndex] as const),
        ...scenarios.map(({ tiaohouUse }) => [tiaohouUse.index.claimId, tiaohouUse.index] as const),
        ...scenarios.map(({ bingyakUse }) => [bingyakUse.index.claimId, bingyakUse.index] as const),
        ...scenarios.map(({ bingyakMethodComparison }) => [bingyakMethodComparison.index.claimId, bingyakMethodComparison.index] as const),
        ...scenarios.map(({ tongguanUse }) => [tongguanUse.needIndex.claimId, tongguanUse.needIndex] as const),
        ...scenarios.map(({ tongguanUse }) => [tongguanUse.index.claimId, tongguanUse.index] as const),
        ...scenarios.map(({ tongguanMethodComparison }) => [tongguanMethodComparison.index.claimId, tongguanMethodComparison.index] as const),
        ...scenarios.map(({ jonggyeokUse }) => [jonggyeokUse.claim.claimId, jonggyeokUse.index] as const),
        ...scenarios.map(({ integratedYongshin }) => [integratedYongshin.index.claimId, integratedYongshin.index] as const),
      ],
    ),
    researchOnly: true as const,
  };
}

export type ExpertNatalResearchAssessment = ReturnType<typeof buildExpertNatalResearchAssessment>;
