import { createHash } from 'node:crypto';
import type {
  EarthlyBranch,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StructuralRelationCandidate,
} from '../contracts/calculation.js';
import {
  STEM_FIVE_COMBINATION_SOURCE_CONTENT_HASH,
  STEM_FIVE_COMBINATION_SOURCES,
} from '../research/stem-five-combination-sources.js';

export const STEM_FIVE_COMBINATION_JUDGMENT_POLICY = Object.freeze({
  policyId: 'myeongha/stem-five-combination-judgment-v1',
  policyVersion: '1.0.0',
  authority: 'RESEARCH_ENGINE_FACT',
  pairIdentityRule: 'PRESERVE_ALL_CANONICAL_PAIR_CANDIDATES',
  positionalRule: 'CATEGORICAL_SOURCE_SCOPED_NO_DISTANCE_SCORE',
  competitionRule: 'PRESERVE_ALL_CANDIDATES_NO_WINNER',
  transformationRule: 'DAY_MASTER_HUAQI_ONLY_STRICT_MULTI_SOURCE_INTERSECTION',
  nonDayMasterTransformationRule: 'DO_NOT_TRANSFER_DAY_MASTER_HUAQI_RESULT',
  bindingRule: 'DAY_MASTER_COUNTERPART_INTERCEPTION_ONLY_WHERE_SOURCE_EXAMPLE_APPLIES',
  functionLossRule: 'NO_AUTOMATIC_FUNCTION_LOSS_OR_ROLE_REASSIGNMENT',
  temporalRule: 'OBSERVE_NEW_CANDIDATES_AND_CONDITION_CHANGES_WITHOUT_NATAL_MUTATION',
  productAuthorityChanged: false,
} as const);

export type StemFiveCombinationLayer = 'natal' | 'dayun' | 'annual' | 'monthly';
export type StemFiveCombinationPairId = 'JIA_JI' | 'YI_GENG' | 'BING_XIN' | 'DING_REN' | 'WU_GUI';

export interface StemFiveCombinationPosition {
  positionId: string;
  layer: StemFiveCombinationLayer;
  pillar: PillarSlot;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  hiddenStems: readonly HeavenlyStem[];
  sourceFactRefs: readonly string[];
}

export interface StemFiveCombinationParticipant extends StemFiveCombinationPosition {
  element: '목' | '화' | '토' | '금' | '수';
  isDayMaster: boolean;
}

export interface StemFiveCombinationJudgmentFact {
  judgmentId: string;
  relationId: string;
  pairId: StemFiveCombinationPairId;
  pair: readonly [HeavenlyStem, HeavenlyStem];
  transformationElement: '목' | '화' | '토' | '금' | '수';
  participants: readonly [StemFiveCombinationParticipant, StemFiveCombinationParticipant];
  formation: {
    state:
      | 'direct_unobstructed_candidate'
      | 'blocked_by_intervening_control'
      | 'intervened_unresolved'
      | 'remote_partial'
      | 'contested_candidate'
      | 'unresolved';
    positionalClass: 'adjacent' | 'one_intervening' | 'remote' | 'unresolved';
    interveningPositions: readonly PillarSlot[];
    interveningStems: readonly HeavenlyStem[];
    interveningControlPositions: readonly PillarSlot[];
    binaryEffectiveCombination: 'established_in_bounded_model' | 'blocked_in_source_example' | 'not_adjudicated';
  };
  competition: {
    status: 'none' | 'present';
    participantCandidateDegrees: readonly [number, number];
    competingRelationIds: readonly string[];
    selectedCandidateId: null;
    rivalryVerdict: 'not_adjudicated';
  };
  transformation: {
    scope: 'day_master_huaqi_only' | 'non_day_master_pair';
    status: 'conditions_met_in_bounded_model' | 'not_confirmed' | 'unresolved' | 'not_applicable_scope';
    seasonal: {
      monthBranch: EarthlyBranch;
      diTianSuiSeasonSupported: boolean;
      sanMingTongHuiMainMonthSupported: boolean;
      sanMingTongHuiSecondaryMonthSupported: boolean;
      strictSeasonalIntersection: boolean;
    };
    support: {
      transformationElementRootOccurrences: readonly {
        pillar: PillarSlot;
        branch: EarthlyBranch;
        hiddenStems: readonly HeavenlyStem[];
      }[];
      chenBranchPositions: readonly PillarSlot[];
      renShiFiveChenPositions: readonly PillarSlot[];
      visibleTransformationElementPositions: readonly PillarSlot[];
      visibleTransformationControlPositions: readonly PillarSlot[];
      originalPairElementRootPositions: readonly PillarSlot[];
    };
    sourceScopedVerdict: 'yuanhai_jia_ji_transformation' | 'withheld';
    sourceModelFindings: {
      sanMingTongHui: 'main_month_supported' | 'secondary_month_only' | 'not_supported';
      diTianSuiOriginalNote: 'season_and_chen_supported' | 'not_supported';
      renShiCommentary: 'five_chen_supported' | 'not_supported';
      yuanHaiZiPing: 'supports' | 'contradicts' | 'not_applicable';
      qiongTongBaoJian: 'supports' | 'not_supported' | 'not_applicable';
    };
    blockerCodes: readonly string[];
    wholeChartHuaQi: 'not_adjudicated';
    originalStemIdentityPreserved: true;
    downstreamTenGodReassignmentAuthorized: false;
  };
  binding: {
    dayMasterAccess:
      | 'owner_pair_candidate'
      | 'counterpart_intercepted_candidate'
      | 'not_applicable'
      | 'unresolved';
    participantAvailability:
      | 'constrained_candidate'
      | 'partial_candidate'
      | 'contested_candidate'
      | 'restricted_for_day_master'
      | 'not_adjudicated'
      | 'unresolved';
    functionLoss: 'not_established';
    combinationRemoval: 'restricted_occurrence' | 'own_pair_not_removal' | 'withheld';
    roleDisposition: 'not_adjudicated';
  };
  sourceIds: readonly string[];
  factRefs: readonly string[];
  semantics: {
    originalPillarsPreserved: true;
    allStructuralCandidatesPreserved: true;
    selectedCandidateId: null;
    numericWeightAssigned: false;
    dayMasterHuaQiTransferredToNonDayMaster: false;
    wholeChartHuaQiClassified: false;
    productAuthorityChanged: false;
  };
}
export interface StemFiveCombinationTemporalChangeFact {
  status: 'resolved';
  newPairCandidates: readonly {
    candidateId: string;
    pairId: StemFiveCombinationPairId;
    pair: readonly [HeavenlyStem, HeavenlyStem];
    transformationElement: '목' | '화' | '토' | '금' | '수';
    participants: readonly [StemFiveCombinationPosition, StemFiveCombinationPosition];
    participantCandidateDegrees: readonly [number, number];
    selectedCandidateId: null;
    transformation: 'not_adjudicated_temporal_context';
    sourceIds: readonly string[];
    factRefs: readonly string[];
  }[];
  existingPairChanges: readonly {
    judgmentId: string;
    pairId: StemFiveCombinationPairId;
    changeKinds: readonly (
      | 'counterpart_candidate_added'
      | 'transformation_element_visible'
      | 'transformation_element_root_added'
      | 'transformation_control_pressure_added'
      | 'yuanhai_wood_luck_obstruction'
    )[];
    newCandidateIds: readonly string[];
    transformationBefore: StemFiveCombinationJudgmentFact['transformation']['status'];
    transformationAfter: 'not_recomputed';
    sourceScopedVerdictAfter: 'yuanhai_wood_luck_obstruction' | 'withheld';
  }[];
  sourceIds: readonly string[];
  factRefs: readonly string[];
  semantics: {
    natalSnapshotMutated: false;
    transformationRecomputed: false;
    candidateWinnerSelected: false;
    numericWeightAssigned: false;
  };
}

const SLOT_ORDER = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];

const STEM_ELEMENT: Readonly<Record<HeavenlyStem, '목' | '화' | '토' | '금' | '수'>> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토',
  기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};

const ELEMENT_CONTROLS: Readonly<Record<'목' | '화' | '토' | '금' | '수', '목' | '화' | '토' | '금' | '수'>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};

const PAIRS = Object.freeze([
  { pairId: 'JIA_JI', pair: ['갑', '기'], element: '토', renShiFiveChen: '무진' },
  { pairId: 'YI_GENG', pair: ['을', '경'], element: '금', renShiFiveChen: '경진' },
  { pairId: 'BING_XIN', pair: ['병', '신'], element: '수', renShiFiveChen: '임진' },
  { pairId: 'DING_REN', pair: ['정', '임'], element: '목', renShiFiveChen: '갑진' },
  { pairId: 'WU_GUI', pair: ['무', '계'], element: '화', renShiFiveChen: '병진' },
] as const);

const DI_TIAN_SUI_MONTHS = Object.freeze({
  토: ['진', '술', '축', '미'],
  금: ['신', '유', '술'],
  수: ['해', '자', '축'],
  목: ['인', '묘', '진'],
  화: ['사', '오', '미'],
} as const);

const SANMING_MAIN_MONTHS = Object.freeze({
  토: ['진', '술', '축', '미'],
  금: ['사', '유', '축'],
  수: ['신', '자', '진'],
  목: ['해', '묘', '미'],
  화: ['인', '오', '술'],
} as const);

const SANMING_SECONDARY_MONTHS = Object.freeze({
  토: ['오'],
  금: ['신'],
  수: ['해'],
  목: ['인'],
  화: ['사'],
} as const);

const SOURCE = Object.freeze({
  zipingPair: 'ZIPING_ZHENQUAN_VOL1_CH4_PAIR_AND_FUNCTION',
  zipingPosition: 'ZIPING_ZHENQUAN_VOL1_CH5_COMBINE_OR_NOT',
  sanmingPair: 'SANMING_TONGHUI_VOL2_CH17_STEM_COMBINATION',
  sanmingHuaQi: 'SANMING_TONGHUI_VOL2_CH19_STEM_HUAQI',
  diTianSuiOriginal: 'DITIAN_SUI_CHANWEI_LOWER13_HUAXIANG_ORIGINAL_NOTE',
  renShi: 'DITIAN_SUI_CHANWEI_LOWER13_HUAXIANG_REN_SHI',
  yuanHai: 'YUANHAI_ZIPING_SHENQU_BAFA_HUAXIANG',
  qiongTong: 'QIONGTONG_BAOJIAN_JIAMU_WULIUYUE_HUAHE',
} as const);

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
function pairDefinition(left: HeavenlyStem, right: HeavenlyStem) {
  return PAIRS.find(({ pair }) =>
    (pair[0] === left && pair[1] === right) ||
    (pair[0] === right && pair[1] === left),
  );
}

function positionFor(
  slot: PillarSlot,
  pillar: PillarFact,
  hiddenStems: readonly HeavenlyStem[],
): StemFiveCombinationPosition {
  return {
    positionId: 'natal:' + slot + ':' + pillar.stem.value + pillar.branch.value,
    layer: 'natal',
    pillar: slot,
    stem: pillar.stem.value,
    branch: pillar.branch.value,
    hiddenStems: [...hiddenStems],
    sourceFactRefs: ['pillars.' + slot, 'derivedFacts.hiddenStems.' + slot],
  };
}

function participantFor(
  position: StemFiveCombinationPosition,
  dayMaster: HeavenlyStem,
): StemFiveCombinationParticipant {
  return {
    ...position,
    element: STEM_ELEMENT[position.stem],
    isDayMaster: position.pillar === 'day' && position.stem === dayMaster,
  };
}

function hiddenRootOccurrences(
  positions: readonly StemFiveCombinationPosition[],
  element: '목' | '화' | '토' | '금' | '수',
) {
  return positions.flatMap((position) => {
    const roots = position.hiddenStems.filter((stem) => STEM_ELEMENT[stem] === element);
    return roots.length === 0 ? [] : [{
      pillar: position.pillar,
      branch: position.branch,
      hiddenStems: roots,
    }];
  });
}

function seasonalFindings(
  monthBranch: EarthlyBranch,
  element: '목' | '화' | '토' | '금' | '수',
) {
  const diTianSuiSeasonSupported = (DI_TIAN_SUI_MONTHS[element] as readonly EarthlyBranch[]).includes(monthBranch);
  const sanMingTongHuiMainMonthSupported = (SANMING_MAIN_MONTHS[element] as readonly EarthlyBranch[]).includes(monthBranch);
  const sanMingTongHuiSecondaryMonthSupported = (SANMING_SECONDARY_MONTHS[element] as readonly EarthlyBranch[]).includes(monthBranch);
  return {
    diTianSuiSeasonSupported,
    sanMingTongHuiMainMonthSupported,
    sanMingTongHuiSecondaryMonthSupported,
    strictSeasonalIntersection: diTianSuiSeasonSupported && sanMingTongHuiMainMonthSupported,
  };
}

function relationDegree(
  relations: readonly StructuralRelationCandidate[],
  slot: PillarSlot,
  stem: HeavenlyStem,
): number {
  return relations.filter((relation) => isPairParticipant(relation, slot, stem)).length;
}

function isPairParticipant(
  relation: StructuralRelationCandidate,
  slot: PillarSlot,
  stem: HeavenlyStem,
): boolean {
  return relation.participants.some((item) =>
    item.component === 'stem' && item.pillar === slot && item.value === stem,
  );
}

function dayMasterAccess(
  participants: readonly [StemFiveCombinationParticipant, StemFiveCombinationParticipant],
  dayMaster: HeavenlyStem,
): StemFiveCombinationJudgmentFact['binding']['dayMasterAccess'] {
  if (participants.some((item) => item.isDayMaster)) return 'owner_pair_candidate';
  const definition = pairDefinition(participants[0].stem, participants[1].stem);
  if (definition === undefined || !(definition.pair as readonly HeavenlyStem[]).includes(dayMaster)) return 'not_applicable';
  const counterpart = definition.pair[0] === dayMaster ? definition.pair[1] : definition.pair[0];
  const target = participants.find((item) => item.stem === counterpart);
  const external = participants.find((item) => item.stem === dayMaster);
  if (target === undefined || external === undefined) return 'not_applicable';
  const targetIndex = SLOT_ORDER.indexOf(target.pillar);
  const externalIndex = SLOT_ORDER.indexOf(external.pillar);
  const dayIndex = SLOT_ORDER.indexOf('day');
  return Math.min(targetIndex, dayIndex) < externalIndex &&
    externalIndex < Math.max(targetIndex, dayIndex)
    ? 'counterpart_intercepted_candidate'
    : 'not_applicable';
}
function buildJudgment(
  relation: StructuralRelationCandidate,
  positions: readonly StemFiveCombinationPosition[],
  monthBranch: EarthlyBranch,
  dayMaster: HeavenlyStem,
  relations: readonly StructuralRelationCandidate[],
): StemFiveCombinationJudgmentFact | undefined {
  const stemParticipants = relation.participants.filter((item) => item.component === 'stem');
  if (stemParticipants.length !== 2) return undefined;
  const leftRef = stemParticipants[0];
  const rightRef = stemParticipants[1];
  if (leftRef === undefined || rightRef === undefined) return undefined;
  const leftPosition = positions.find((item) => item.pillar === leftRef.pillar && item.stem === leftRef.value);
  const rightPosition = positions.find((item) => item.pillar === rightRef.pillar && item.stem === rightRef.value);
  if (leftPosition === undefined || rightPosition === undefined) return undefined;
  const definition = pairDefinition(leftPosition.stem, rightPosition.stem);
  if (definition === undefined) return undefined;

  const left = participantFor(leftPosition, dayMaster);
  const right = participantFor(rightPosition, dayMaster);
  const leftIndex = SLOT_ORDER.indexOf(left.pillar);
  const rightIndex = SLOT_ORDER.indexOf(right.pillar);
  const distance = Math.abs(leftIndex - rightIndex);
  const positionalClass = distance === 1 ? 'adjacent' : distance === 2 ? 'one_intervening' : distance === 3 ? 'remote' : 'unresolved';
  const intervening = distance <= 1
    ? []
    : SLOT_ORDER.slice(Math.min(leftIndex, rightIndex) + 1, Math.max(leftIndex, rightIndex));
  const interveningPositions = [...intervening];
  const interveningStems = intervening.flatMap((slot) => {
    const item = positions.find((position) => position.pillar === slot);
    return item === undefined ? [] : [item.stem];
  });
  const interveningControlPositions = intervening.flatMap((slot) => {
    const item = positions.find((position) => position.pillar === slot);
    return item !== undefined &&
      (sourceElementControls(item.stem, left.stem) || sourceElementControls(item.stem, right.stem))
      ? [slot]
      : [];
  });

  const candidateDegrees: readonly [number, number] = [
    relationDegree(relations, left.pillar, left.stem),
    relationDegree(relations, right.pillar, right.stem),
  ];
  const competingRelationIds = relations.filter((candidate) =>
    candidate.relationId !== relation.relationId && (isPairParticipant(candidate, left.pillar, left.stem) ||
    isPairParticipant(candidate, right.pillar, right.stem)),
  ).map((candidate) => candidate.relationId).sort();
  const competitionStatus = candidateDegrees.some((degree) => degree > 1) ? 'present' : 'none';
  const formationState: StemFiveCombinationJudgmentFact['formation']['state'] =
    competitionStatus === 'present'
      ? 'contested_candidate'
      : distance === 1
        ? 'direct_unobstructed_candidate'
        : distance === 2 && definition.pairId === 'JIA_JI' && interveningStems.includes('경')
          ? 'blocked_by_intervening_control'
          : distance === 2
            ? 'intervened_unresolved'
            : distance === 3
              ? 'remote_partial'
              : 'unresolved';

  const pairHasDayMaster = left.isDayMaster || right.isDayMaster;
  const transformElement = definition.element;
  const roots = hiddenRootOccurrences(positions, transformElement);
  const chenBranchPositions = positions.filter((item) => item.branch === '진').map((item) => item.pillar);
  const fiveChenPositions = positions
    .filter((item) => item.stem + item.branch === definition.renShiFiveChen)
    .map((item) => item.pillar);
  const visibleTransformationElementPositions = positions
    .filter((item) => STEM_ELEMENT[item.stem] === transformElement && item.stem !== left.stem && item.stem !== right.stem)
    .map((item) => item.pillar);
  const visibleTransformationControlPositions = positions
    .filter((item) =>
      ELEMENT_CONTROLS[STEM_ELEMENT[item.stem]] === transformElement &&
      item.stem !== left.stem && item.stem !== right.stem,
    )
    .map((item) => item.pillar);
  const originalPairElementRootPositions = positions.flatMap((item) =>
    item.hiddenStems.some((stem) =>
      STEM_ELEMENT[stem] === STEM_ELEMENT[left.stem] || STEM_ELEMENT[stem] === STEM_ELEMENT[right.stem],
    ) ? [item.pillar] : [],
  );
  const seasonal = seasonalFindings(monthBranch, transformElement);
  const yuanHaiApplies = definition.pairId === 'JIA_JI' && dayMaster === '갑';
  const qiongTongApplies = yuanHaiApplies && (monthBranch === '오' || monthBranch === '미');
  const extraJiaOrYi = positions.some((item) =>
    item.pillar !== 'day' && (item.stem === '갑' || item.stem === '을'),
  );
  const partnerCount = positions.filter((item) => item.stem === definition.pair[0] || item.stem === definition.pair[1]).length;
  const yuanHaiFinding: StemFiveCombinationJudgmentFact['transformation']['sourceModelFindings']['yuanHaiZiPing'] =
    !yuanHaiApplies
      ? 'not_applicable'
      : extraJiaOrYi || partnerCount !== 2 || !(['진', '술', '축', '미'] as const).includes(monthBranch as '진' | '술' | '축' | '미')
        ? 'contradicts'
        : 'supports';
  const qiongTongFinding: StemFiveCombinationJudgmentFact['transformation']['sourceModelFindings']['qiongTongBaoJian'] =
    !qiongTongApplies
      ? 'not_applicable'
      : chenBranchPositions.length > 0
        ? 'supports'
        : 'not_supported';
  const sourceModelFindings: StemFiveCombinationJudgmentFact['transformation']['sourceModelFindings'] = {
    sanMingTongHui: seasonal.sanMingTongHuiMainMonthSupported
      ? 'main_month_supported'
      : seasonal.sanMingTongHuiSecondaryMonthSupported
        ? 'secondary_month_only'
        : 'not_supported',
    diTianSuiOriginalNote: seasonal.diTianSuiSeasonSupported && chenBranchPositions.length > 0
      ? 'season_and_chen_supported'
      : 'not_supported',
    renShiCommentary: fiveChenPositions.length > 0 ? 'five_chen_supported' : 'not_supported',
    yuanHaiZiPing: yuanHaiFinding,
    qiongTongBaoJian: qiongTongFinding,
  };
  const blockerCodes: string[] = [];
  if (!pairHasDayMaster) blockerCodes.push('DAY_MASTER_HUAQI_SCOPE_NOT_MET');
  if (formationState !== 'direct_unobstructed_candidate') blockerCodes.push('PAIR_NOT_DIRECT_UNOBSTRUCTED');
  if (competitionStatus === 'present') blockerCodes.push('COMPETING_COUNTERPARTS_PRESENT');
  if (!seasonal.strictSeasonalIntersection) blockerCodes.push('SEASONAL_MODELS_NOT_IN_STRICT_INTERSECTION');
  if (roots.length === 0) blockerCodes.push('TRANSFORMATION_ELEMENT_ROOT_NOT_OBSERVED');
  if (chenBranchPositions.length === 0) blockerCodes.push('CHEN_BRANCH_SUPPORT_NOT_OBSERVED');
  if (fiveChenPositions.length === 0) blockerCodes.push('REN_SHI_FIVE_CHEN_WITNESS_NOT_OBSERVED');
  if (visibleTransformationControlPositions.length > 0) blockerCodes.push('EXTERNAL_TRANSFORMATION_CONTROL_UNRESOLVED');
  const rivalStem = { JIA_JI: '무', YI_GENG: '갑', BING_XIN: '정', DING_REN: '병', WU_GUI: '기' } as const;
  const rival = rivalStem[definition.pairId];
  if ((definition.pairId === 'JIA_JI' || definition.pairId === 'YI_GENG') ? interveningStems.includes(rival) : positions.some(p => p.stem === rival)) blockerCodes.push('SANMING_RIVAL_STEM');
  if (!(SANMING_MAIN_MONTHS[transformElement] as readonly EarthlyBranch[]).includes(positions[3]!.branch)) blockerCodes.push('HOUR_SUPPORT_NOT_ESTABLISHED_IN_STRICT_MODEL');
  if (yuanHaiFinding === 'contradicts') blockerCodes.push('YUANHAI_JIA_YI_COMPETITION_OR_MONTH_CONDITION');
  if (qiongTongFinding === 'not_supported') blockerCodes.push('QIONGTONG_JIA_MU_CHEN_REQUIREMENT_NOT_MET');
  const yuanHaiLocal = pairHasDayMaster && formationState === 'direct_unobstructed_candidate' && yuanHaiFinding === 'supports';
  const transformationStatus: StemFiveCombinationJudgmentFact['transformation']['status'] =
    !pairHasDayMaster
      ? 'not_applicable_scope'
      : blockerCodes.length === 0
        ? 'conditions_met_in_bounded_model'
        : 'not_confirmed';
  const access = dayMasterAccess([left, right], dayMaster);
  const exactInterception = (dayMaster === '을' && positions[0]?.stem === '경' && positions[1]?.stem === '을' && left.pillar === 'year' && right.pillar === 'month') || (dayMaster === '정' && positions[0]?.stem === '정' && positions[1]?.stem === '임' && left.pillar === 'year' && right.pillar === 'month');
  const localRemoval = exactInterception && candidateDegrees.every(d => d <= 2) && positions[3]?.stem !== dayMaster && positions[3]?.stem !== (dayMaster === '을' ? '경' : '임');
  const participantAvailability: StemFiveCombinationJudgmentFact['binding']['participantAvailability'] =
    localRemoval
      ? 'restricted_for_day_master'
      : competitionStatus === 'present'
        ? 'contested_candidate'
        : formationState === 'direct_unobstructed_candidate'
          ? 'constrained_candidate'
          : formationState === 'remote_partial'
            ? 'partial_candidate'
            : 'not_adjudicated';
  const sourceIds = [
    SOURCE.zipingPair,
    SOURCE.zipingPosition,
    SOURCE.sanmingPair,
    SOURCE.sanmingHuaQi,
    SOURCE.diTianSuiOriginal,
    SOURCE.renShi,
    ...(yuanHaiApplies ? [SOURCE.yuanHai] : []),
    ...(qiongTongApplies ? [SOURCE.qiongTong] : []),
  ];
  const factRefs = [
    ...positions.flatMap((item) => item.sourceFactRefs),
    'derivedFacts.dayMaster',
    'derivedFacts.structuralRelations',
    'derivedFacts.hiddenStems',
  ];
  const participants = [left, right] as const;
  const judgmentId = stableId('stem_five_combination', {
    relationId: relation.relationId,
    pairId: definition.pairId,
    participants: participants.map((item) => item.positionId),
  });

  return {
    judgmentId,
    relationId: relation.relationId,
    pairId: definition.pairId,
    pair: definition.pair,
    transformationElement: transformElement,
    participants,
    formation: {
      state: formationState,
      positionalClass,
      interveningPositions,
      interveningStems,
      interveningControlPositions,
      binaryEffectiveCombination: formationState === 'direct_unobstructed_candidate' ? 'established_in_bounded_model' : formationState === 'blocked_by_intervening_control' ? 'blocked_in_source_example' : 'not_adjudicated',
    },
    competition: {
      status: competitionStatus,
      participantCandidateDegrees: candidateDegrees,
      competingRelationIds,
      selectedCandidateId: null,
      rivalryVerdict: 'not_adjudicated',
    },
    transformation: {
      scope: pairHasDayMaster ? 'day_master_huaqi_only' : 'non_day_master_pair',
      status: transformationStatus,
      seasonal: { monthBranch, ...seasonal },
      support: {
        transformationElementRootOccurrences: roots,
        chenBranchPositions,
        renShiFiveChenPositions: fiveChenPositions,
        visibleTransformationElementPositions,
        visibleTransformationControlPositions,
        originalPairElementRootPositions,
      },
      sourceScopedVerdict: yuanHaiLocal ? 'yuanhai_jia_ji_transformation' : 'withheld',
      sourceModelFindings,
      blockerCodes,
      wholeChartHuaQi: 'not_adjudicated',
      originalStemIdentityPreserved: true,
      downstreamTenGodReassignmentAuthorized: false,
    },
    binding: {
      dayMasterAccess: access,
      participantAvailability,
      functionLoss: 'not_established',
      combinationRemoval: localRemoval ? 'restricted_occurrence' : pairHasDayMaster && competitionStatus === 'none' ? 'own_pair_not_removal' : 'withheld',
      roleDisposition: 'not_adjudicated',
    },
    sourceIds: [...new Set(sourceIds)].sort(),
    factRefs: [...new Set(factRefs)].sort(),
    semantics: {
      originalPillarsPreserved: true,
      allStructuralCandidatesPreserved: true,
      selectedCandidateId: null,
      numericWeightAssigned: false,
      dayMasterHuaQiTransferredToNonDayMaster: false,
      wholeChartHuaQiClassified: false,
      productAuthorityChanged: false,
    },
  };
}
function sourceElementControls(source: HeavenlyStem, target: HeavenlyStem): boolean {
  return ELEMENT_CONTROLS[STEM_ELEMENT[source]] === STEM_ELEMENT[target];
}

export function deriveStemFiveCombinationJudgments(input: {
  pillars: Readonly<Record<PillarSlot, PillarFact>>;
  hiddenStems: Readonly<Record<PillarSlot, readonly HeavenlyStem[]>>;
  structuralRelations: readonly StructuralRelationCandidate[];
  dayMaster: HeavenlyStem;
}): readonly StemFiveCombinationJudgmentFact[] {
  const positions = SLOT_ORDER.map((slot) =>
    positionFor(slot, input.pillars[slot], input.hiddenStems[slot]),
  );
  const monthBranch = input.pillars.month.branch.value;
  return input.structuralRelations
    .filter((relation) => relation.kind === 'stem_five_combination')
    .map((relation) => buildJudgment(
      relation,
      positions,
      monthBranch,
      input.dayMaster,
      input.structuralRelations.filter((item) => item.kind === 'stem_five_combination'),
    ))
    .filter((item): item is StemFiveCombinationJudgmentFact => item !== undefined)
    .sort((left, right) => left.judgmentId.localeCompare(right.judgmentId));
}

export function deriveTemporalStemFiveCombinationChanges(input: {
  natalPositions: readonly StemFiveCombinationPosition[];
  temporalPositions: readonly StemFiveCombinationPosition[];
  baseJudgments: readonly StemFiveCombinationJudgmentFact[];
}): StemFiveCombinationTemporalChangeFact {
  const allPositions = [...input.natalPositions, ...input.temporalPositions].sort((a,b) => a.positionId.localeCompare(b.positionId));
  if (new Set(allPositions.map(p => p.positionId)).size !== allPositions.length) throw new Error('Duplicate stem occurrence');
  const allCandidates = allPositions.flatMap((left, leftIndex) =>
    allPositions.slice(leftIndex + 1).flatMap((right) => {
      if (left.layer === 'natal' && right.layer === 'natal') return [];
      const definition = pairDefinition(left.stem, right.stem);
      return definition === undefined ? [] : [{
        candidateId: stableId('temporal_stem_five_candidate', {
          pairId: definition.pairId,
          participants: [left.positionId, right.positionId],
        }),
        pairId: definition.pairId,
        pair: definition.pair,
        transformationElement: definition.element,
        participants: [left, right] as const,
      }];
    }),
  );
  const newPairCandidates = allCandidates.map((candidate) => {
    const participantCandidateDegrees = candidate.participants.map((participant) =>
      allCandidates.filter((item) =>
        item.participants.some((entry) => entry.positionId === participant.positionId),
      ).length + input.baseJudgments.filter(j => j.participants.some(p => p.positionId === participant.positionId)).length,
    ) as [number, number];
    return {
      ...candidate,
      participantCandidateDegrees,
      selectedCandidateId: null,
      transformation: 'not_adjudicated_temporal_context' as const,
      sourceIds: [SOURCE.zipingPair, SOURCE.zipingPosition, SOURCE.sanmingHuaQi],
      factRefs: [...new Set(candidate.participants.flatMap((item) => item.sourceFactRefs))].sort(),
    };
  });
  const existingPairChanges = input.baseJudgments.flatMap((judgment) => {
    const newCandidateIds = newPairCandidates.filter((candidate) =>
      candidate.pairId === judgment.pairId &&
      candidate.participants.some((participant) =>
        judgment.participants.some((base) => base.positionId === participant.positionId),
      ),
    ).map((candidate) => candidate.candidateId).sort();
    const changeKinds = new Set<StemFiveCombinationTemporalChangeFact['existingPairChanges'][number]['changeKinds'][number]>();
    if (newCandidateIds.length > 0) changeKinds.add('counterpart_candidate_added');
    for (const position of input.temporalPositions) {
      if (STEM_ELEMENT[position.stem] === judgment.transformationElement) {
        changeKinds.add('transformation_element_visible');
      }
      if (position.hiddenStems.some((stem) => STEM_ELEMENT[stem] === judgment.transformationElement)) {
        changeKinds.add('transformation_element_root_added');
      }
      if (ELEMENT_CONTROLS[STEM_ELEMENT[position.stem]] === judgment.transformationElement) {
        changeKinds.add('transformation_control_pressure_added');
      }
    }
    const yuanHaiWoodLuck = judgment.transformation.sourceScopedVerdict === 'yuanhai_jia_ji_transformation' && input.temporalPositions.some(p => p.layer === 'dayun' && ((p.stem === '갑' && p.branch === '인') || (p.stem === '을' && p.branch === '묘')));
    if (yuanHaiWoodLuck) changeKinds.add('yuanhai_wood_luck_obstruction');
    const kinds = [...changeKinds].sort();
    return kinds.length === 0 ? [] : [{
      judgmentId: judgment.judgmentId,
      pairId: judgment.pairId,
      changeKinds: kinds,
      newCandidateIds,
      transformationBefore: judgment.transformation.status,
      transformationAfter: 'not_recomputed' as const,
      sourceScopedVerdictAfter: yuanHaiWoodLuck ? 'yuanhai_wood_luck_obstruction' as const : 'withheld' as const,
    }];
  });
  return {
    status: 'resolved',
    newPairCandidates,
    existingPairChanges,
    sourceIds: [...new Set([
      SOURCE.zipingPair,
      SOURCE.zipingPosition,
      SOURCE.sanmingHuaQi,
      ...newPairCandidates.flatMap((item) => item.sourceIds),
      ...(existingPairChanges.some(c=>c.sourceScopedVerdictAfter==='yuanhai_wood_luck_obstruction') ? [SOURCE.yuanHai] : []),
    ])].sort(),
    factRefs: [...new Set([
      ...input.natalPositions.flatMap((item) => item.sourceFactRefs),
      ...input.temporalPositions.flatMap((item) => item.sourceFactRefs),
      'derivedFacts.structuralRelations',
    ])].sort(),
    semantics: {
      natalSnapshotMutated: false,
      transformationRecomputed: false,
      candidateWinnerSelected: false,
      numericWeightAssigned: false,
    },
  };
}

export const stemFiveCombinationJudgmentMetadata = Object.freeze({
  policy: STEM_FIVE_COMBINATION_JUDGMENT_POLICY,
  sourceVersion: 'myeongha-stem-five-combination-sources-v1',
  sourceContentHash: STEM_FIVE_COMBINATION_SOURCE_CONTENT_HASH,
  sourceCount: STEM_FIVE_COMBINATION_SOURCES.length,
  pairFamilyCount: PAIRS.length,
  sourceIds: STEM_FIVE_COMBINATION_SOURCES.map((item) => item.sourceId),
});
