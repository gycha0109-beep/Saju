import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { CanonicalSajuSnapshot, FiveElement, PillarSlot } from '../contracts/calculation.js';
import type { StrengthDecisionBlockerV2 } from '../research/i23-strength-decision-readiness-v2.js';
import { buildFamilyCanonicalObservationPreview } from './family-parents-children-observation-preview.js';
import { buildSpousePositionBirthResearchReading } from './spouse-position-birth-research-runtime.js';
import {
  describeTemporalNatalEvidence,
  formatTemporalKst,
} from './general-annual-monthly-exploration-report.js';
import { buildAnnualMonthlyBirthResearchReading } from './annual-monthly-birth-research-runtime.js';
import { buildLifeStageDayunResearchReport } from './life-stage-dayun-research-report.js';

const POSITION: Record<PillarSlot, string> = {
  year: '연주',
  month: '월주',
  day: '일주',
  hour: '시주',
};
const PHASE = { 旺: '왕(旺)', 相: '상(相)', 休: '휴(休)', 囚: '수(囚)', 死: '사(死)' };
const ROOT_CLASS = {
  strong_birth_lu_wang_candidate: '장생·록·왕 계열의 근 후보',
  residual_storage_candidate: '묘고·여기 계열의 근 후보',
  earth_root_class_unresolved: '토의 통근 관측, 근의 분류 유보',
};
const SOURCE_ROOT = { 長生: '장생', 祿: '록', 旺: '왕', 墓庫: '묘고', 餘氣: '여기' };
const SOURCE_USE = { 印: '인성', 官: '관성', 傷官: '상관' };
const SOURCE_ROLE_MEANING: Readonly<Record<string, string>> = {
  酉金扶身: '유금으로 일간을 돕는 억부',
  火不可缺: '찬 계절을 덥히는 화의 조후 작용',
  傷官洩秀: '상관으로 왕한 기운을 내보내는 작용',
  丙火: '병화로 계절의 찬 기운을 덜어 주는 조후',
  比劫爭財: '비겁과 재성이 부딪히는 병목',
  甲木官星制劫: '갑목 관성으로 비겁을 제어하는 병약 작용',
  巳中丙火: '사지 지장간의 병화로 찬 기운을 덜어 주는 조후',
  '金木相戰，取水通關': '금과 목이 맞설 때 수가 두 기운을 잇는 통관',
  '火金相戰，取土通關': '화와 금이 맞설 때 토가 두 기운을 잇는 통관',
};
const CHALLENGE = { output: '식상의 설기', wealth: '재성의 소모', officer: '관살의 극제' };
const MECHANISM = {
  output: 'OUTPUT_LEAKAGE',
  wealth: 'WEALTH_EXPENDITURE_CONTROL',
  officer: 'OFFICER_CONTROL_PRESSURE',
} as const;
const RELATION = {
  stem_five_combination: '천간합',
  branch_six_combination: '육합',
  branch_clash: '충',
  branch_three_combination: '삼합',
};
const SPECIAL_SIGNAL = {
  FOLLOW_STYLE_NO_SUPPORT_CANDIDATE: '생조 근거가 관측되지 않아 종격 조건을 검토할 수 있습니다.',
  DAY_STEM_COMBINATION_CANDIDATE: '일간이 천간합에 참여해 합화 조건을 검토할 수 있습니다.',
  THREE_COMBINATION_CANDIDATE: '지지 삼합이 관측되어 성국 조건을 검토할 수 있습니다.',
};
const REASON: Record<StrengthDecisionBlockerV2, string> = {
  INPUT_OR_SCENARIO_INDETERMINATE: '네 기둥의 가능한 구성이 모두 확정되지 않았습니다.',
  SPECIAL_PATTERN_REVIEW_UNRESOLVED: '특수 구조의 성립 조건이 남아 있습니다.',
  POST_RELATION_ROOT_EFFECT_UNRESOLVED: '합·충 이후에도 근이 작용하는지 확인이 필요합니다.',
  SUPPORT_FRONTIER_INCOMPARABLE: '관측된 생조 근거 사이의 우선순위가 정해지지 않았습니다.',
  RESOURCE_SUPPORT_EFFECT_UNRESOLVED: '관측된 인성이 실제로 일간에 생조하는지 확인이 필요합니다.',
  EARTH_ROOT_CLASS_UNRESOLVED: '토의 근을 분류하는 기준이 확정되지 않았습니다.',
  POST_RELATION_ROOT_PRECEDENCE_UNRESOLVED: '관계 변화 이후 근의 우선순위가 정해지지 않았습니다.',
  RESCUE_EFFECT_UNRESOLVED: '합이 충에 관여하는 자리는 확인되지만 구응의 성립은 미확정입니다.',
  SUPPORT_EFFECT_VERDICT_UNRESOLVED: '생조 근거의 실제 작용이 확정되지 않았습니다.',
  CHALLENGE_EFFECT_VERDICT_UNRESOLVED: '설기·소모·극제의 실질 효과를 더 확인해야 합니다.',
  CHALLENGE_MECHANISM_PRECEDENCE_UNRESOLVED:
    '함께 나타난 설기·소모·극제의 선후 관계가 정해지지 않았습니다.',
  CLASSIFIER_POLICY_NOT_AUTHORIZED:
    '명식 전체를 신강·신약·중화로 확정할 판정 기준이 아직 마련되지 않았습니다.',
};

type StrengthScenario = ExpertNatalResearchAssessment['scenarios'][number];
type ClashRootEffect = NonNullable<StrengthScenario['clashRootEffects']>['effects'][number];

function positions(slots: readonly PillarSlot[]): string {
  return slots.map((slot) => POSITION[slot]).join('·');
}

function describeClashedRoot(effect: ClashRootEffect, scenario: StrengthScenario): string[] {
  const root = POSITION[effect.root] + ' ' + scenario.pillars[effect.root]?.branch.hanja;
  const opponent =
    POSITION[effect.opponent] + ' ' + scenario.pillars[effect.opponent]?.branch.hanja;
  const lines = [
    `${root}와 ${opponent}가 충합니다. 근에 해당하는 지장간은 ${effect.rootStems.join('·')}이며 맞은편 지장간은 ${effect.opponentHiddenStems.join('·')}입니다. 월지 기준으로 두 지지의 계절 상태는 각각 ${PHASE[effect.rootPhase]}, ${PHASE[effect.opponentPhase]}입니다.`,
  ];
  if (effect.rootElementPhase !== effect.rootPhase) {
    lines.push(
      `지지에 든 근의 오행을 따로 보면 계절 상태는 ${PHASE[effect.rootElementPhase]}입니다.`,
    );
  }
  if (effect.intervention && effect.supportFunction === 'preserved') {
    lines.push(
      '자평진전의 묘유충 해소 조건이 갖춰져, 삼합에 참여한 이 자리의 근은 계속 지원합니다.',
    );
  } else
    switch (effect.verdict.status) {
      case 'preserved':
        lines.push(
          effect.verdict.rule === 'month_tiger_with_fire'
            ? `인월에 목이 계절을 얻고 ${positions(effect.verdict.protection)} 천간의 화가 신금의 작용을 제약하는 조건이 갖춰져, 이 충 뒤에도 인목의 근은 지원을 이어갑니다.`
            : `사월에 화가 계절을 얻고 ${positions(effect.verdict.protection)} 천간의 목이 화를 생조해, 이 충 뒤에도 사화의 근은 지원을 이어갑니다.` +
                (effect.resourceIntervention
                  ? ' 이 경우 목 인성의 생조가 근을 지키는 구응으로 작용합니다.'
                  : ''),
        );
        break;
      case 'damaged':
        lines.push(
          '다른 통근이나 인성 생조가 확인되지 않는 배치에서 일간의 묘고가 바로 옆 지지와 충합니다. 이 위치에서 일간으로 이어지는 지원이 끊기는 것으로 판정합니다.',
        );
        break;
      case 'withheld':
        if (effect.opposingAxes && effect.seasonalAdvantagePosition !== undefined) {
          const seasonSide = effect.seasonalAdvantagePosition === effect.root ? root : opponent;
          const supportSide = effect.seasonalAdvantagePosition === effect.root ? opponent : root;
          lines.push(
            `계절 상태는 ${seasonSide}에 유리하고, 맞은편 ${supportSide}에는 더 다양한 지원 근거가 관측됩니다. 두 방향이 엇갈려 어느 쪽이 근의 작용을 바꾸는지 유보합니다.`,
          );
        }
        if (effect.extraRelationIds.length > 0)
          lines.push(
            '충에 참여한 지지에 다른 관계가 겹쳐, 앞서 작용하는 관계를 확정할 근거가 부족합니다.',
          );
        if (!effect.opposingAxes && effect.extraRelationIds.length === 0)
          lines.push('이 충의 배치에서는 해당 근이 유지되는지, 제한되거나 손상되는지 유보합니다.');
        break;
    }
  for (const entry of effect.exposedImpediments) {
    lines.push(
      `${POSITION[entry.slot]}에 드러난 ${entry.stem}의 작용이 천간합에 걸립니다. 이 글자를 통한 지원은 ${entry.state === 'impaired' ? '상당히 제한됩니다' : '일부 약해집니다'}.`,
    );
  }
  if (effect.localCounterevidence.length > 0) {
    lines.push(
      '같은 지지에 형·해의 후보가 겹칩니다. 이 관계가 충 뒤 근의 작용을 더 바꾸는지는 유보합니다.',
    );
  }
  const confirmedRoots = effect.separateRoots.filter((path) => path.state === 'supported');
  const confirmedStems = effect.effectiveRoutes.filter((path) => path.state === 'supported');
  if (confirmedRoots.length > 0) {
    lines.push(
      `${positions(confirmedRoots.map((path) => path.position))}의 독립된 근은 본래 오행이 계절의 도움을 받아 일간에 별도로 힘을 보탭니다.`,
    );
  }
  for (const path of confirmedStems) {
    lines.push(
      `${POSITION[path.slot]} 천간의 ${path.kind === 'resource_stem' ? '인성' : '비겁'}은 ${positions(path.sources)} 지지에서 뿌리를 얻어 일간 옆에서 생조를 이어갑니다.`,
    );
  }
  if (effect.compensation === 'supplies_support_despite_local_loss') {
    lines.push(
      effect.supportFunction === 'withheld'
        ? '이 별도 경로가 천간합으로 막힌 투간 지원을 일부 보완합니다. 충을 받은 근의 작용과 기존 지원을 어느 정도 대신하는지는 유보합니다.'
        : '이 별도 경로가 약해지거나 끊긴 지원을 일부 보완합니다. 기존 지원을 어느 정도 대신하는지는 유보합니다.',
    );
  } else if (effect.compensation === 'parallel_support' && effect.supportFunction === 'withheld') {
    lines.push('별도 경로의 지원은 확인되며, 충을 받은 근의 손실과 보완 여부는 유보합니다.');
  } else if (
    effect.compensation === 'withheld' &&
    (effect.separateRoots.length > 0 || effect.effectiveRoutes.length > 0)
  ) {
    lines.push(
      '별도 지원 후보가 보이지만 계절·뿌리·배치 조건을 모두 확인할 수 없어 보완 여부를 유보합니다.',
    );
  }
  if (effect.otherIndependentRoots.length > 0) {
    lines.push(
      `${positions(effect.otherIndependentRoots)}에 이 충과 별개인 통근 근거가 남아 있습니다. 충을 받은 자리의 작용과 보완의 크기는 별도로 판단합니다.`,
    );
  }
  if (effect.independentResourceBranches.length > 0 || effect.independentSupportStems.length > 0) {
    const sources = [
      ...(effect.independentSupportStems.length === 0
        ? []
        : [positions(effect.independentSupportStems) + ' 천간']),
      ...(effect.independentResourceBranches.length === 0
        ? []
        : [positions(effect.independentResourceBranches) + ' 지장간']),
    ];
    lines.push(`${sources.join(' 및 ')}에도 이 충과 별개로 확인되는 생조 근거가 있습니다.`);
  }
  for (const entry of effect.exposed) {
    const link =
      entry.rootLink === 'lost_at_this_branch'
        ? '이 지지에서 연결이 끊깁니다'
        : entry.rootLink === 'preserved_at_this_branch'
          ? '이 지지에서 연결이 이어집니다'
          : '이 지지에서 지원을 받는지는 유보합니다';
    const basis = entry.match === 'exact_hidden_stem' ? '같은 글자의' : '같은 오행으로 이어지는';
    lines.push(
      `${POSITION[entry.slot]}에 드러난 ${entry.stem}은 ${basis} 근에 대해 ${link}.` +
        (entry.otherIndependentLocations.length > 0
          ? ` 해당 근거가 ${positions(entry.otherIndependentLocations)}에도 남아 있습니다.`
          : ''),
    );
  }
  return lines;
}

function strengthLines(scenario: StrengthScenario): string[] {
  const { day, month } = scenario.pillars;
  const judgment = scenario.strengthJudgment;
  const conclusion = {
    strong: '종합 판정은 신강입니다.',
    weak: '종합 판정은 신약입니다.',
    balanced: '종합 판정은 중화입니다.',
    withheld: '신강·신약은 판정을 유보합니다.',
    special_structure_review_required: '신강·신약은 특수 구조 검토가 필요합니다.',
  }[judgment.verdict];
  const lines = [conclusion];
  if (judgment.rule) {
    const workingRoots = positions(
      judgment.roots.filter((root) => root.state === 'working').map((root) => root.position),
    );
    const effects = judgment.decisivePaths.filter(
      (path) => path.role === 'officer' || path.role === 'output' || path.role === 'wealth',
    );
    const names = { officer: '관살의 극제', output: '식상의 설기', wealth: '재성의 소모' };
    const pressures = [
      ...new Set(
        effects
          .map((path) =>
            path.role === 'peer' || path.role === 'resource' ? undefined : names[path.role],
          )
          .filter(Boolean),
      ),
    ].join('·');
    const rationale = {
      season_and_working_root: `계절의 생조나 동기를 얻고 ${workingRoots}에서 확인된 근이 지원을 이어갑니다. 이 지원을 바꿀 만한 극제·설기·소모 경로가 확인되지 않습니다.`,
      season_and_independent_day_hour_roots:
        '연지와 월지의 충이 월지 근에 미치는 작용은 유보합니다. 일지와 시지의 본기 근은 이 관계에 걸리지 않고, 확인된 극제·설기·소모 경로가 없어 계절과 두 근을 근거로 신강을 판정합니다.',
      working_month_resource_and_outer_lu:
        '월지 인성이 실제로 작용합니다. 일간 옆의 비겁도 연지나 시지의 녹에 뿌리를 두어, 일지 밖에서 생조가 이어집니다.',
      month_lu_and_independent_root_with_grounded_outlet:
        '월지의 녹과 독립적인 일지 근이 일간을 받칩니다. 시주의 통근한 식상으로 설기가 이어지며, 별도의 관살 극제나 재성 소모가 이 기반을 바꿀 조건은 확인되지 않습니다.',
      working_root_and_rooted_resource_off_season: `계절을 얻지는 못했지만 ${workingRoots}의 근과 뿌리를 둔 인성이 지원합니다. 월지의 설기 외에는 이 지원을 바꿀 경로가 확인되지 않습니다.`,
      commanded_pressure_and_no_working_deep_support: `월지에서 시작되는 ${pressures}가 투간과 통근으로 이어집니다. 남아 있는 근은 가볍거나 지원이 끊겼으며, 이를 보완할 독립 지원이 확인되지 않습니다.`,
      rooted_day_between_resource_and_outlet: `월령의 인성이 일간을 생하고 일지의 근이 그 생조를 받습니다. 일간은 이 기운을 뿌리가 있는 식상으로 흘려보내며, 별도의 극제나 재성 소모가 이 흐름을 바꿀 조건은 확인되지 않습니다.`,
      chanwei_zhonghe_explicit_natal_example:
        '네 기둥이 적천수의 중화 사례와 모두 일치합니다. 시지 해수가 계수를 받치고, 멀리 놓인 사해충은 화의 부담을 덜어 인성의 작용을 남깁니다. 목과 화가 제어되고 일간의 기반도 유지되어 중화로 판정합니다.',
      chanwei_weak_in_season_explicit_natal_example:
        '네 기둥이 적천수의 신약 사례와 모두 일치합니다. 계수는 자월의 계절을 얻었지만 병화 재성과 무토 관성이 이어져 재성과 관살의 부담이 더 크게 작용합니다.',
    }[judgment.rule];
    lines.push(rationale);
  }
  if (judgment.reasons.includes('operative_relation_unsettled'))
    lines.push(
      '왕상한 근이나 극설에 관계가 겹쳐, 그 작용이 바뀌면 강약 결론도 달라질 수 있습니다.',
    );
  if (judgment.reasons.includes('competing_operating_paths'))
    lines.push(
      '뿌리를 둔 천간들이 서로 제어합니다. 현재 확인된 작용으로는 어느 경로가 계속 작동하는지 확정하기 어렵습니다.',
    );
  if (judgment.reasons.includes('no_applicable_whole_chart_condition'))
    lines.push(
      '이번 명식에는 확인된 생조와 극설을 종합해 한 결론을 내릴 조건이 갖춰지지 않았습니다.',
    );
  for (const path of judgment.decisivePaths.filter((path) => path.channel === 'stem')) {
    if (path.origin.length > 0 && path.tenGod) {
      lines.push(
        `${POSITION[path.slot]} 천간의 ${path.tenGod}은 ${positions(path.origin)} 지지에 작용 근거를 두고 있습니다.`,
      );
    }
  }
  for (const path of judgment.paths.filter(
    (path) =>
      path.channel === 'stem' &&
      path.state === 'effective' &&
      !judgment.decisivePaths.includes(path),
  )) {
    if (path.counterPositions.length > 0) {
      lines.push(
        `${POSITION[path.slot]}의 ${path.tenGod}에 통근이 확인되고 ${positions(path.counterPositions)} 천간의 제어가 걸립니다. 제어의 최종 효과는 유보합니다.`,
      );
    } else if (path.origin.length > 0) {
      lines.push(
        `${POSITION[path.slot]}의 ${path.tenGod}이 ${positions(path.origin)}에 뿌리를 두어 실제 작용 근거가 있습니다.`,
      );
    }
  }
  if (scenario.seasonal && day && month) {
    lines.push(
      `일간은 ${day.stem.hanja}(${day.stem.element}), 월지는 ${month.branch.hanja}(${month.branch.element})입니다. 월지 오행을 기준으로 일간의 계절 상태는 ${PHASE[scenario.seasonal.phase]}입니다.`,
    );
  }
  for (const root of scenario.roots) {
    const review = scenario.rootRelation.rootPositions.find(
      (entry) => entry.position === root.position,
    );
    const relations = scenario.rootRelation.relationCandidates.filter((entry) =>
      review?.touchingRelationIds.includes(entry.relationId),
    );
    const branch = scenario.pillars[root.position]?.branch.hanja ?? '';
    const quality =
      root.rootClass === undefined
        ? '근의 분류 근거가 부족합니다.'
        : ROOT_CLASS[root.rootClass] + '입니다.';
    const interactions = [...new Set(relations.map((relation) => RELATION[relation.kind]))];
    const sourceKinds =
      scenario.sourceRoots?.observations
        .filter((observation) => observation.pillarSlot === root.position)
        .map((observation) => SOURCE_ROOT[observation.sourceRootKind]) ?? [];
    lines.push(
      `${POSITION[root.position]} 지지 ${branch}의 지장간에 일간과 같은 오행이 있습니다. ${quality}` +
        (sourceKinds.length === 0
          ? ''
          : ` 자평진전 평주의 해당 근 조건은 ${sourceKinds.join('·')}입니다.`) +
        (interactions.length > 0 &&
        !scenario.clashRootEffects?.effects.some((item) => item.root === root.position) &&
        !scenario.clashRootEffects?.memberRootFunctions.some((item) => item.root === root.position)
          ? ` 이 자리에 ${interactions.join('·')}이 걸려 통근의 실제 작용을 유보합니다.`
          : ''),
    );
  }
  const bureauItems =
    scenario.bureauClash?.report.items.filter((item) => item.clashes.length > 0) ?? [];
  for (const item of new Map(
    bureauItems.map((entry) => [entry.formationRelationId, entry]),
  ).values()) {
    const group = scenario.clashRootEffects?.structures.find(
      (entry) => entry.id === item.formationRelationId,
    );
    if (group?.effectiveness === 'retained') continue;
    const memberSlots = positions(item.bureauParticipantPositions);
    if (item.postInteractionBureauState === 'BROKEN_BY_TIGHT_EMBEDDED_CLASH') {
      const clash = item.clashes.find(
        (entry) => entry.deterministicBureauState === item.postInteractionBureauState,
      );
      if (clash !== undefined)
        lines.push(
          `${memberSlots}의 삼합은 ${POSITION[clash.clashCounterpartPosition]}가 그 사이에 끼어 ${POSITION[clash.clashedBureauParticipantPosition]}를 바로 옆에서 충하므로 깨집니다.`,
        );
    } else {
      lines.push(
        `${memberSlots}의 삼합에 충이 걸립니다. 이 배치에서 삼합이 유지되는지는 추가 조건이 필요합니다.`,
      );
    }
  }
  for (const group of scenario.clashRootEffects?.structures ?? []) {
    if (group.equivalentTo) continue;
    if (group.effectiveness === 'retained') {
      lines.push(
        group.intervention
          ? `${positions(group.positions)}의 삼합이 성립해 효력을 유지합니다. 묘유충은 이 삼합이 완성되고 같은 기운이 천간에 드러난 배치에서 해소됩니다.`
          : `${positions(group.positions)}의 삼합은 계절의 도움을 받고 ${positions(group.freeLeadStems)} 천간에 같은 기운이 드러나 삼합의 효력을 유지합니다.`,
      );
      if (group.normalRootPositions.length > 0) {
        lines.push(
          `${positions(group.normalRootPositions)} 지지는 충의 개입 없이 일간의 근으로서 정상적으로 지원합니다.`,
        );
      }
    }
    if (group.effectiveness === 'lead_out_limited') {
      lines.push(
        `${positions(group.positions)}에 삼합을 이루는 세 지지가 있습니다. 계절은 삼합을 돕고, 같은 기운이 드러난 천간에 합 후보가 겹쳐 투간을 통한 효력은 유보합니다.`,
      );
    }
    if (group.methodConflict) {
      lines.push(
        '자평진전은 이 삼합의 묘유충 해소 가능성을 보지만, 적천수는 내부에 끼어 바로 옆을 충하는 배치를 다르게 봅니다. 삼합 효력은 유보합니다.',
      );
    }
    if (
      group.effectiveness !== 'withheld' ||
      group.status !== 'withheld' ||
      bureauItems.some((item) => item.formationRelationId === group.id)
    )
      continue;
    lines.push(
      `${positions(group.positions)}의 ${group.kind === 'directional' ? '방합' : '삼합'}에 충이 걸립니다. 이 구조가 유지되는지는 유보합니다.`,
    );
  }
  for (const effect of scenario.clashRootEffects?.effects ?? []) {
    if (judgment.rule === 'chanwei_zhonghe_explicit_natal_example' && effect.root === 'hour')
      continue;
    lines.push(...describeClashedRoot(effect, scenario));
  }
  for (const member of scenario.clashRootEffects?.memberRootFunctions ?? []) {
    lines.push(
      member.supportFunction === 'partially_weakened'
        ? `${POSITION[member.root]}의 해수는 해월의 도움으로 계수 일간을 계속 지원합니다. 해묘미가 목국을 이루고 ${positions(member.exposedWood)}에 목이 드러나, 같은 지지의 수기 일부는 목을 생하는 데 쓰입니다. 일간을 향한 지원은 일부 약해집니다.`
        : `${POSITION[member.root]}의 해수는 계수 일간의 유일한 수 근거입니다. 묘월의 해묘미 목국과 ${positions(member.exposedWood)}에 드러난 목으로 수기의 작용이 목 쪽으로 기울어, 일간을 향한 지원은 상당히 제한됩니다. 남아 있는 지원의 범위는 유보합니다.`,
    );
  }
  for (const relation of scenario.branchBreaks) {
    const pair = relation.participants
      .map((item) => `${POSITION[item.pillar]} ${item.branch}`)
      .join('와 ');
    lines.push(
      `${pair}는 삼명통회가 열거한 파의 짝입니다. 이 파가 근이나 격에 미치는 작용은 유보합니다.`,
    );
  }
  for (const relation of ['peer', 'resource'] as const) {
    const visible = scenario.visibleSupports.filter((entry) => entry.relation === relation);
    if (visible.length > 0) {
      lines.push(
        `${positions(visible.map((entry) => entry.position))} 천간에 ${relation === 'peer' ? '비겁' : '인성'}이 드러나 있습니다.`,
      );
    }
  }
  if (scenario.hiddenResources.length > 0) {
    lines.push(
      `${positions(scenario.hiddenResources.map((entry) => entry.position))} 지장간에 인성에 해당하는 오행이 있습니다.`,
    );
  }
  for (const relation of ['output', 'wealth', 'officer'] as const) {
    const visible = scenario.challenges.filter(
      (item) => item.relation === relation && item.channel === 'stem',
    );
    const hidden = scenario.challenges.filter(
      (item) => item.relation === relation && item.channel === 'hidden',
    );
    const locations = [
      ...(visible.length > 0 ? [positions(visible.map((item) => item.position)) + ' 천간'] : []),
      ...(hidden.length > 0 ? [positions(hidden.map((item) => item.position)) + ' 지장간'] : []),
    ];
    if (locations.length > 0) {
      const force = scenario.challengeForce.mechanisms.find(
        (item) => item.mechanism === MECHANISM[relation],
      );
      lines.push(
        `${locations.join(' 및 ')}에서 ${CHALLENGE[relation]}를 검토할 수 있습니다.` +
          (force === undefined
            ? ''
            : ` 이 작용에 해당하는 ${force.targetElement}의 계절 상태는 ${PHASE[force.seasonalPhase]}입니다.`),
      );
    }
  }
  if (judgment.rule === 'chanwei_weak_in_season_explicit_natal_example') {
    lines.push('무계합 후보가 있지만, 원문은 이 명식에서 무토의 관성 작용을 근거로 풀이합니다.');
  } else {
    lines.push(...judgment.specialSignals.map((signal) => SPECIAL_SIGNAL[signal]));
    if (
      judgment.specialReview.some(
        (item) => item.basis === 'working_native_root_without_transformation_anchor',
      )
    )
      lines.push(
        '일간합의 짝은 관측됩니다. 일간의 근은 작용하고 합화가 향하는 기운은 계절이나 지지에서 뒷받침되지 않아 일반 강약 조건을 검토합니다.',
      );
    if (judgment.specialReview.some((item) => item.state === 'conflicts_with_ordinary'))
      lines.push(
        '일반 판정의 근거가 있고 특수 구조의 조건도 일부 충족됩니다. 특수 구조가 결론을 바꿀 수 있어 일반 판정을 유보합니다.',
      );
  }
  if (judgment.followCandidate === 'officer')
    lines.push('월령의 관살이 투간과 통근으로 이어져 종관살 가능성을 검토합니다.');
  if (judgment.followCandidate === 'wealth')
    lines.push('월령의 재성이 투간과 통근으로 이어져 종재 가능성을 검토합니다.');
  if (judgment.followCandidate === 'output')
    lines.push('월령의 식상이 투간과 통근으로 이어져 종아 가능성을 검토합니다.');
  if (judgment.reasons.includes('exclusive_force_candidate'))
    lines.push('월령과 다른 위치의 작용이 일간 쪽으로 모여 전왕·종강 가능성을 별도로 검토합니다.');
  if (judgment.verdict === 'withheld' || judgment.verdict === 'special_structure_review_required')
    lines.push(
      ...scenario.readiness.blockers
        .filter(
          (blocker) =>
            blocker !== 'CLASSIFIER_POLICY_NOT_AUTHORIZED' &&
            (blocker !== 'SPECIAL_PATTERN_REVIEW_UNRESOLVED' ||
              judgment.verdict === 'special_structure_review_required'),
        )
        .map((blocker) => REASON[blocker]),
    );
  return lines;
}

export interface ExpertNatalResearchReadingSection {
  title: string;
  paragraphs: readonly string[];
  evidence?: readonly string[];
}

function usefulRoleLines(scenario: StrengthScenario): ExpertNatalResearchReadingSection {
  const { climate, precedent, mediation, follow } = scenario.usefulRoleSources;
  const paragraphs: string[] = [];
  const evidence: string[] = [];
  if (climate !== undefined) {
    paragraphs.push(
      `갑목이 ${scenario.pillars.month?.branch.value}월에 태어나 궁통보감의 이 달 조후 기준을 적용합니다. 우선 살필 천간은 ${climate.primary.join(climate.monthBranch === '해' ? '·' : ' → ')}` +
        (climate.supporting.length > 0
          ? `이고, ${climate.supporting.join('·')}은 보조로 봅니다.`
          : '입니다.'),
    );
    for (const item of climate.appearances) {
      const locations = [
        ...(item.visible.length > 0 ? [positions(item.visible) + ' 천간'] : []),
        ...(item.hidden.length > 0 ? [positions(item.hidden) + ' 지장간'] : []),
      ];
      paragraphs.push(
        locations.length > 0
          ? `${item.stem}의 확인 위치는 ${locations.join(' 및 ')}입니다.`
          : `확인된 기둥에서 ${item.stem}이 관측되지 않습니다.`,
      );
    }
    paragraphs.push(
      '합충이나 과다한 수기가 이 기준에 끼치는 예외 효과와 실제 조후 작용은 유보합니다.',
    );
    evidence.push(
      [climate.source.sourceId, climate.sourceSection, ...climate.factRefs].join(' · '),
    );
  }
  if (precedent !== undefined) {
    const needs = precedent.precedent.needs.map(
      (need) => SOURCE_ROLE_MEANING[need.value] ?? need.value,
    );
    paragraphs.push(
      `네 기둥이 모두 일치하는 자평진전 평주 사례는 ${needs.join(', ')}을 각각 설명합니다. 이 작용들은 서로 다른 문제를 다뤄 함께 검토됩니다.`,
    );
    if (precedent.companionSourceUrl !== undefined) {
      paragraphs.push(
        '같은 명식의 상신을 다룬 장에서는 사지의 병화를 용신으로, 갑목을 그 작용을 돕는 상신으로 부릅니다. 두 장의 역할 배정은 읽는 관점에 따라 구분합니다.',
      );
    }
    evidence.push(
      [
        precedent.comparison.id,
        precedent.version,
        precedent.sourceUrl,
        ...(precedent.companionSourceUrl === undefined ? [] : [precedent.companionSourceUrl]),
        ...precedent.factRefs,
      ].join(' · '),
    );
  }
  if (mediation?.need != null) {
    paragraphs.push(
      `네 기둥이 같은 자평진전 평주의 통관 사례는 ${SOURCE_ROLE_MEANING[mediation.need] ?? mediation.need}을 설명합니다.`,
    );
    evidence.push(
      [mediation.sourceUrl, mediation.version, ...mediation.sourceRefs, ...mediation.factRefs].join(
        ' · ',
      ),
    );
  }
  if (follow !== undefined) {
    paragraphs.push(
      '네 기둥이 같은 자평진전 평주의 종격 사례는 해·묘·미 삼합과 정·임 합을 목으로 읽고, 강한 관살의 기세를 따르는 종살격으로 설명합니다.',
    );
    evidence.push(
      [follow.sourceUrl, follow.version, follow.sourceConclusion, ...follow.factRefs].join(' · '),
    );
  }
  return { title: '방법별 용신·희신·기신', paragraphs, evidence };
}

/** Existing T8 fact paths are the only join key for a local stem qualifier. */
export function describeExpertNatalDomainContext(
  assessment: ExpertNatalResearchAssessment,
  factPaths: readonly string[],
): readonly string[] {
  const settlements = assessment.structure.settlements;
  if (settlements?.status !== 'resolved') return [];
  const notes = settlements.value.flatMap(({ participants }) =>
    [participants.controller, participants.controlled].flatMap((item) =>
      factPaths.includes(`derivedFacts.tenGods.value.${item.pillar}.stem.value`)
        ? [
            `이 풀이의 근거인 ${POSITION[item.pillar]} 천간 ${item.stem}은 원국의 합에 참여합니다. 이 관계에서 그 천간의 작용은 ${item.functionState === 'constrained' ? '제약' : '저하'}되므로 함께 살펴야 합니다.`,
          ]
        : [],
    ),
  );
  return [...new Set(notes)];
}

function patternLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const judgment = scenario.patternJudgment;
  const selected = judgment.selected;
  const bases = {
    principal: '월지 본기',
    other_exposure: '본기 외 지장간의 투출',
    mixed_exposure: '잡기월 지장간의 투출',
    mixed_bureau: '월지가 참여한 회국과 해당 기운의 투출',
    month_lu: '월지에 놓인 일간의 건록',
    month_blade: '양간의 양인에 해당하는 월지',
    month_peer: '본기가 겁재인 월지',
  };
  const results = {
    candidate: '복수 작용 또는 성립 조건이 남아 격국 후보를 보존합니다.',
    conditions_met: '월령과 상신의 연결 조건을 확인했습니다. 격의 최종 성패에는 추가 조건이 남아 있습니다.',
    established: '월령의 중심 작용과 상신이 이어지는 조건에서 성격으로 봅니다.',
    conditional: '월령에서 격의 바탕을 잡을 수 있습니다. 최종 성패는 조건부입니다.',
    damaged: '격의 중심 작용이나 상신이 손상되었습니다. 파격을 확정할 만큼 작용의 귀결이 분명하지 않습니다.',
    broken: '확인된 손상이 격의 중심 작용을 막아 파격으로 봅니다.',
    rescued: judgment.rescue?.mechanism === 'officer_protection'
      ? '상관의 작용이 제약되어 정관을 보호하는 구응을 확인했습니다. 격 전체의 성패는 별도로 봅니다.'
      : '월령에 걸린 충이 회국으로 구응되고 성격의 연결이 남습니다.',
    changed: judgment.formation === 'formed'
      ? '월지 본기와 다른 작용이 중심이 되는 변격이며, 선택된 작용의 성격 조건을 확인했습니다.'
      : '월지 본기와 다른 작용으로 격의 중심이 바뀝니다. 변한 격의 최종 성패는 조건부입니다.',
    withheld: '격의 성립이나 성패에 직접 영향을 주는 조건이 남아 판정을 유보합니다.',
  };
  const strength = {
    strong: '신강',
    weak: '신약',
    balanced: '중화',
    withheld: '판정 유보',
    special_structure_review_required: '특수 구조 검토',
  }[scenario.strengthJudgment.verdict];
  const lines = [selected ? `월령의 중심 후보는 ${selected.label}입니다. ${results[judgment.status]}` : results[judgment.status]];
  for (const candidate of judgment.candidates) {
    const exposure = candidate.exposedAt.length > 0
      ? `${positions(candidate.exposedAt)} 천간에 ${candidate.stem} 글자가 드러납니다.`
      : `${candidate.stem} 글자의 투출은 확인되지 않습니다.`;
    lines.push(`${candidate.label}의 근거는 ${bases[candidate.basis]}입니다. ${exposure}`);
  }
  if (judgment.transformed && judgment.status !== 'changed') {
    lines.push('본기와 다른 작용을 취할 근거가 있습니다. 변격의 최종 성패에는 추가 조건이 남아 있습니다.');
  }
  for (const { helper, action, completed, active, supporting } of judgment.routes ?? []) {
    const condition = completed
      ? `${positions(helper.activeRoots)}에 작용이 남는 근이 있어 이 연결을 확인했습니다.`
      : active
        ? '근은 확인했으며 함께 작용할 조건을 더 살펴야 합니다.'
        : helper.roots.length > 0
          ? '근은 있으나 관계에 따른 제약으로 작용을 확인하기 어렵습니다.'
          : '이 작용을 뒷받침할 근을 확인하지 못했습니다.';
    const component = helper.component === 'stem' ? '천간' : '지지';
    lines.push(`${positions([helper.position])} ${component}의 ${helper.stem} ${helper.role}은 ‘${action}’의 상신 후보입니다. ${condition}`);
    for (const path of supporting) {
      lines.push(`${positions([path.position])}의 ${path.stem} ${path.role}이 이 상신의 작용에 이어집니다.`);
    }
  }
  if (judgment.rescue && judgment.status !== 'rescued' && !judgment.rescue.completesPattern) {
    lines.push(judgment.rescue.mechanism === 'month_clash'
      ? '회국에 의해 월령의 충이 풀리는 구응은 확인했습니다. 격 전체의 성패는 별도로 판단합니다.'
      : '상관의 작용을 제약하는 합은 확인했습니다. 정관을 보존하는 격 전체의 조건은 더 살펴야 합니다.');
  }
  lines.push(...(judgment.counter ?? []), ...judgment.holds);
  for (const item of judgment.special) {
    lines.push(`${item.form} 검토. ${item.reason}`);
  }
  if (judgment.principalStem) {
    lines.push(`월지의 본기는 ${judgment.principalStem}입니다. 절입 후 어느 지장간이 사령하는지는 유보합니다.`);
  }
  lines.push(`이 명식의 신강약 결과는 ${strength}입니다. 강약은 일간의 생조와 극설을, 격국은 월령의 작용과 그 성패를 근거로 판단합니다.`);
  return lines;
}

function gejuUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const use = scenario.gejuUse;
  const describe = (path: (typeof use.routes)[number]['helper']) =>
    POSITION[path.position] + (path.component === 'stem' ? ' 천간 ' : ' 지지 ') +
    path.stem + ' ' + path.role;
  const state = { confirmed: '확정(연구 범위)', conditional: '조건부', withheld: '유보' };
  const lines = ['격국용신: ' + state[use.status]];
  if (use.monthUse) {
    lines.push('자평진전의 월령용신 ' + state[use.monthUseState] + ': 격의 중심으로 취한 후보는 ' + use.monthUse.stem + ' ' +
      use.monthUse.family + '입니다. 월령용신의 성패와 상신은 별도로 판단합니다.');
  } else if (use.externalUseRequired) {
    lines.push('건록·양인·월겁 계열은 월령의 비겁 자체를 기능적 용신으로 삼지 않고 월령 밖의 작용을 찾습니다.');
  } else {
    lines.push('월령용신을 하나로 취할 근거가 부족합니다.');
  }
  if (use.requirement) lines.push('격국의 요구: ' + use.requirement + '.');
  for (const route of use.routes) {
    const roots = route.helper.activeRoots.length > 0
      ? positions(route.helper.activeRoots) + '에 남은 근을 확인했습니다.'
      : '작용이 남는 근을 확인하지 못했습니다.';
    lines.push('현대적 격국용신의 ' + state[route.state] + ' 경로: ' +
      describe(route.helper) + ' — ' + route.action + '. ' + roots);
    if (route.balancePending) lines.push('제어와 감당의 균형은 미확정입니다.');
    for (const path of route.opposing) lines.push('이 경로에 대한 반대 후보: ' + describe(path) + '. 실제 손상 여부는 별도입니다.');
  }
  if (use.functionalUse.length === 0) lines.push('확정된 기능적 격국용신은 없습니다.');
  for (const assistant of use.assistants) lines.push('상신 ' + state[assistant.state] + ': ' + describe(assistant.path) + ' — ' + assistant.action + '.');
  if (use.conditionalFavorable.length) lines.push('조건부 희신: ' + use.conditionalFavorable.map(describe).join('·') + '. 연결의 성패는 별도입니다.');
  if (use.repairRequirements) lines.push('파격·손상에 필요한 구응: ' + use.repairRequirements + '. 현존하는 해결 작용이 확인되었다는 뜻은 아닙니다.');
  if (use.favorable.length) lines.push('해당 경로의 희신: ' + use.favorable.map(describe).join('·') + '.');
  else lines.push('별도의 희신은 유보합니다.');
  if (use.unfavorable.length) lines.push('확인된 국소 기신: ' + use.unfavorable.map(describe).join('·') + '. 해당 격의 손상에 한정합니다.');
  else lines.push('별도의 기신은 유보합니다.');
  if (use.rescue) lines.push(use.rescue.mechanism === 'officer_protection'
    ? '구응: 상관의 실제 합 제약으로 정관을 보호합니다. 격 전체의 성패는 별도입니다.'
    : '구응: 해당 월령 충을 해소한 회국을 확인했습니다. 다른 손상까지 해소된 것은 아닙니다.');
  lines.push(...use.holds);
  lines.push('월령용신은 격의 중심, 상신은 격을 성립시키는 보조 작용, 현대적 격국용신은 이 판독에서 실제로 필요한 기능적 작용입니다. 억부·조후의 요구와 동일하다고 간주하지 않습니다.');
  return lines;
}

function fuyiUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const u = scenario.fuyiUse;
  const labels = {confirmed:'확정(연구 범위)', conditional:'조건부', withheld:'유보'};
  const causes = {resource_excess:'인성 과다 방향',peer_excess:'비겁 과다 방향',officer_pressure:'관살 극제 부담',output_leakage:'식상 설기 부담',wealth_expenditure:'재성 소모 부담'};
  const describe = (p: (typeof u.routes)[number]['path']) =>
    POSITION[p.slot] + (p.channel === 'stem' ? ' 천간 ' : ' 지지 ') + p.stem + ' (' + (p.evidence.tenGod ?? p.role) + ')';
  const lines = ['억부용신: ' + labels[u.status]];
  for(const c of u.causes) lines.push(causes[c.cause] + ': ' + describe(c.path) + '의 작용 근거를 확인했습니다.');
  for(const r of u.routes) {
    lines.push('억부용신 ' + labels[r.status] + ': ' + describe(r.path) + ' — ' + r.action + '.');
    lines.push('작용 대상: ' + r.targets.map(describe).join('·') + '. 통근·지지 근거: ' + positions(r.path.evidence.origin) + '.');
    lines.push('성립 조건: ' + r.conditions.join(' / ') + '. 주의: ' + r.risks.join(' / ') + '.');
  }
  if(!u.functionalUse.length) lines.push('확정된 억부용신은 없습니다.');
  if(!u.routes.length) for(const need of u.requirements) lines.push('원인별 검토 요구(용신 배정 아님): ' + need.action + '. ' + need.risk + '.');
  lines.push(u.favorable.length ? '억부 희신: ' + u.favorable.map(describe).join('·') : '별도 억부 희신은 유보합니다.');
  if(u.conditionalFavorable.length) lines.push('조건부 억부 희신: ' + u.conditionalFavorable.map(describe).join('·'));
  lines.push(u.unfavorable.length ? '국소 억부 기신(실제 부담): ' + u.unfavorable.map(describe).join('·') : '별도 억부 기신은 유보합니다.');
  if(u.conditionalUnfavorable.length) lines.push('조건부 억부 기신: ' + u.conditionalUnfavorable.map(describe).join('·'));
  lines.push(...u.holds);
  const comparison = scenario.fuyiGejuComparison;
  for(const c of [...comparison.conflicts,...comparison.risks]) lines.push('격국·억부 충돌 검토: ' + describe(c.fuyi) + ' — ' + c.reason + '.');
  if(comparison.status==='parallel_methods') lines.push('격국과 억부는 서로 다른 목적의 판정을 보존합니다. 하나의 용신으로 합치지 않습니다.');
  else if(comparison.status==='insufficient_evidence') lines.push('격국과 억부 사이의 종합 조정은 근거 부족으로 유보합니다.');
  return lines;
}

function tiaohouUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const u = scenario.tiaohouUse;
  const statusLabels = {
    low_or_not_required:'조후 요구 없음 또는 낮음',
    requirement_confirmed:'조후 요구 확인 — 실제 작용 미확정',
    satisfied:'조후 작용 충족',
    partially_satisfied:'조후 작용 부분 충족',
    insufficient:'조후 작용 부족',
    damaged:'조후 작용 손상',
    rescued:'다른 작용에 의한 구응 후보',
    withheld:'판정 유보',
  };
  const needLabels = {warmth:'온난',cooling:'냉각·청열',moisture:'자윤·수분',drying:'조습·건조',water_regulation:'수기 제방'};
  const pathLabels = {effective:'실제 작용 확인',conditional:'조건부',damaged:'손상',hidden_only:'지장간에만 존재',absent:'부재'};
  const describe = (r: (typeof u.routes)[number]) =>
    r.stem + ' (' + r.element + ') ' + r.role + ' / ' + r.sourcePriorityLabel;
  const lines = ['조후용신: ' + statusLabels[u.status]];
  if(u.monthClimate) lines.push('월령 기후: ' + u.monthClimate.season + ' / 온도 ' + u.monthClimate.temperature + ' / 습도 ' + u.monthClimate.moisture + ' — ' + u.monthClimate.description + '.');
  if(u.requirement) {
    lines.push('궁통보감 월령 기준: ' + u.requirement.sourceSection + ' / ' + u.requirement.sourceSummary);
    lines.push('원문 후보 순서: ' + (u.requirement.sourceOrder.join(' → ') || '별도 후보 없음') + '. 보조 후보: ' + (u.requirement.supporting.join('·') || '없음') + '.');
    lines.push('구조 보조 글자(직접 조후 작용과 별도): ' + (u.requirement.structuralCandidates.join('·') || '없음') + '.');
    lines.push('절기 구간: ' + u.requirement.termPhase + '. 근거 범위: ' + u.requirement.sourceCoverage + '.');
    if(u.requirement.exceptions.length) lines.push('원문 조건·예외: ' + u.requirement.exceptions.join(' / ') + '.');
  }
  for(const n of u.needs) {
    lines.push('조후 요구 ' + needLabels[n.need] + ': ' + n.description + '. 판정: ' + n.state + '.');
    lines.push('직접 후보: ' + (n.candidates.join('·') || '없음') + '. 보조 후보: ' + (n.supportingCandidates.join('·') || '없음') + '.');
    for(const r of n.routes) {
      lines.push('후보 경로 ' + describe(r) + ': ' + pathLabels[r.status] + '. 투출 위치: ' + (r.visiblePositions.map(p=>POSITION[p]).join('·')||'없음') + '. 통근 위치: ' + (r.rootPositions.map(p=>POSITION[p]).join('·')||'없음') + '. 계절상 기세: ' + (r.seasonalPhase??'미확정') + '.');
      if(r.notes.length) lines.push('작용 근거·제약: ' + r.notes.join(' / ') + '.');
    }
    if(n.dayMasterContribution) lines.push('일간 자체의 기후 기여: ' + n.dayMasterContribution.stem + ' — ' + pathLabels[n.dayMasterContribution.status] + ' (조후용신 후보와 별도).');
    for(const r of n.supporting) lines.push('보조 작용 ' + describe(r) + ': ' + pathLabels[r.status] + '.');
    for(const r of n.blockers) lines.push('방해 작용 ' + r.stem + ' (' + r.element + '): ' + pathLabels[r.status] + '.');
    lines.push(...n.notes);
  }
  if(u.climateSignals) {
    lines.push('명식 내 온난·냉각 신호: ' + u.climateSignals.temperatureObservation + '.');
    lines.push('명식 내 수분·건조 신호: ' + u.climateSignals.moistureObservation + '.');
    lines.push(...u.climateSignals.excessSignals);
  }
  lines.push(u.favorable.length ? '조후 희신 후보: ' + u.favorable.map(describe).join('·') : '확정된 조후 희신은 없습니다.');
  if(u.conditionalFavorable.length) lines.push('조건부 조후 희신: ' + u.conditionalFavorable.map(describe).join('·'));
  lines.push(u.unfavorable.length ? '실제 조후 방해·기신 후보: ' + u.unfavorable.map(describe).join('·') : '확정된 조후 기신은 없습니다.');
  if(u.conditionalUnfavorable.length) lines.push('조건부 조후 방해·기신: ' + u.conditionalUnfavorable.map(describe).join('·'));
  const comparison = scenario.tiaohouMethodComparison;
  lines.push('조후·억부·격국 비교: ' + comparison.status + '. 조후 오행: ' + (comparison.climateElements.join('·')||'유보') +
    ' / 억부 오행: ' + (comparison.fuyiElements.join('·')||'유보') + ' / 조후 보조 오행: ' + (comparison.climateSupportingElements.join('·')||'없음') + ' / 격국 오행: ' + (comparison.gejuElements.join('·')||'유보') + '.');
  for(const c of comparison.conflicts) lines.push('방법론 간 국소 충돌: ' + c.climate.stem + ' — ' + c.reason);
  lines.push('방법론 간 최종 우선순위는 통합 엔진 전까지 결정하지 않습니다.');
  if(u.relationCoverage) lines.push('관계 판정 범위: 천간 오합 결산·지지 충근 결산을 확인하고, 육합·삼합은 자동 변화를 인정하지 않습니다. 파살은 삼명통회 출처 한정 직접 목록만 기록하며 형·해 및 보편 파·해의 효력은 유보합니다.');
  lines.push(...u.holds);
  return lines;
}


function tongguanUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const use = scenario.tongguanUse;
  const comparison = scenario.tongguanMethodComparison;
  const status = {
    not_required: '통관 필요성 없음',
    candidate_found: '통관 후보 발견 — 실제 작용 미확정',
    established: '통관 성립',
    conditional: '조건부 통관',
    partial: '부분 통관',
    restricted: '통관 작용 제한',
    failed: '통관 실패',
    side_effect: '통관 성립 후보와 별도 부작용 확인',
    withheld: '판정 유보',
  };
  const need = {
    not_required: '실제 대립 구조를 확인하지 못함',
    confirmed: '실제 대립 구조 확인',
    conditional: '대립 후보 확인 — 양쪽 작용은 조건부',
    withheld: '필수 명식 정보 부족',
  };
  const path = (id: string) => {
    const item = use.paths.find((candidate) => candidate.id === id);
    if (!item) return id;
    return POSITION[item.slot] + ' ' +
      (item.channel === 'visible_stem' ? '천간 ' + item.stem
        : item.channel === 'hidden_stem' ? '지장간 ' + item.stem
          : '지지 ' + item.branch) + '(' + item.element + ')';
  };
  const candidateState = {
    established: '통관 성립',
    conditional: '조건부',
    partial: '부분 연결',
    restricted: '작용 제한',
    candidate_found: '후보만 확인',
  };
  const strength = (item: typeof use.oppositions[number]['sourceStrength']) =>
    '투출 ' + item.visibleStemCount + ' / 유효 통근 ' + item.rootedVisibleCount +
    ' / 조건부 통근 ' + item.conditionalVisibleCount + ' / 지장간 ' + item.hiddenStemCount +
    ' / 지지 오행 ' + item.branchPresenceCount + ' / 월령 ' + item.seasonalPhase;
  const oppositionLabels: Record<string, string> = {
    목: '목', 화: '화', 토: '토', 금: '금', 수: '수',
  };
  const subjectParticle: Record<string, string> = {
    목: '이', 화: '가', 토: '가', 금: '이', 수: '가',
  };
  const objectParticle: Record<string, string> = {
    목: '을', 화: '를', 토: '를', 금: '을', 수: '를',
  };
  const lines = [
    '통관용신: ' + status[use.status],
    '통관 필요성: ' + need[use.needStatus] + '.',
  ];
  for (const opposition of use.oppositions) {
    lines.push('대립 구조: ' + oppositionLabels[opposition.sourceElement] +
      subjectParticle[opposition.sourceElement] + ' ' +
      oppositionLabels[opposition.targetElement] + objectParticle[opposition.targetElement] +
      ' 제어하며, 중간 오행 후보는 ' +
      opposition.mediatorElement + '입니다. 판정: ' + opposition.state + '.');
    lines.push('대립 경로: ' + [...opposition.sourcePathIds, ...opposition.targetPathIds].map(path).join(' ↔ ') + '.');
    lines.push('대립 양쪽의 세력 근거: ' + opposition.sourceElement + ' [' + strength(opposition.sourceStrength) +
      '] / ' + opposition.targetElement + ' [' + strength(opposition.targetStrength) + '].');
    lines.push('대립 원인·근거: ' + opposition.explanation + ' / ' + opposition.evidence.join(' / ') + '.');
  }
  for (const candidate of use.candidates) {
    lines.push('통관 후보 ' + candidate.element + ': ' + candidateState[candidate.state] +
      '. 경로: ' + path(candidate.pathId) + ' / 계절 기세: ' + candidate.seasonalPhase + '.');
    lines.push(candidate.explanation);
    lines.push('중간 오행의 세력 근거: ' + strength(candidate.mediatorStrength) + '.');
    lines.push('양쪽 연결: 근원→중간 ' + (candidate.sourceConnection ? '확인' : '미확인') +
      ', 중간→대상 ' + (candidate.targetConnection ? '확인' : '미확인') + '.');
    if (candidate.conditions.length) lines.push('성립 조건: ' + candidate.conditions.join(' / ') + '.');
  }
  for (const risk of use.sideEffects) {
    lines.push('통관 부작용·복합 관계: ' + risk.explanation +
      (risk.affectedPathId ? ' 영향 경로: ' + path(risk.affectedPathId) : '') + '.');
  }
  lines.push(use.supportingPathIds.length ? '통관 보조 작용: ' + use.supportingPathIds.map(path).join('·') : '확인된 별도 통관 보조 경로는 없습니다.');
  lines.push(use.protectingPathIds.length ? '통관 후보 보호 작용: ' + use.protectingPathIds.map(path).join('·') : '확인된 통관 후보 보호 경로는 없습니다.');
  lines.push(use.blockingPathIds.length ? '통관 방해 작용: ' + use.blockingPathIds.map(path).join('·') : '확인된 통관 방해 경로는 없습니다.');
  if (use.excessivePathIds.length) lines.push('통관 과잉 가능성: ' + use.excessivePathIds.map(path).join('·') + '.');
  lines.push(use.favorable.length ? '통관 희신(직접 작용): ' + use.favorable.map(path).join('·') : '확정된 통관 희신은 없습니다.');
  if (use.conditionalFavorable.length) lines.push('조건부 통관 희신 후보: ' + use.conditionalFavorable.map(path).join('·') + '.');
  lines.push(use.unfavorable.length ? '통관 기신·방해 경로: ' + use.unfavorable.map(path).join('·') : '확정된 통관 기신은 없습니다.');
  if (use.conditionalUnfavorable.length) lines.push('조건부 통관 방해 경로: ' + use.conditionalUnfavorable.map(path).join('·') + '.');
  lines.push('격국·억부·조후·병약 비교: ' + comparison.status + '. 방법론 결과는 독립적으로 보존하며 자동 우선순위를 부여하지 않습니다.');
  for (const conflict of comparison.conflicts) {
    lines.push('방법론 간 국소 충돌: ' + conflict.method + ' / ' + conflict.element + ' / ' + path(conflict.path) + ' — ' + conflict.reason);
  }
  lines.push('통관 성립은 명식 전체의 균형이나 최종 용신 확정을 뜻하지 않습니다.');
  lines.push(...use.holds);
  return lines;
}

function bingyakUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const use = scenario.bingyakUse;
  const comparison = scenario.bingyakMethodComparison;
  const status = {
    no_disease_observed: '확정할 병을 관찰하지 못함',
    disease_uncertain: '병 후보만 관찰 — 판정 유보',
    medicine_missing: '병은 확인되지만 유효한 약의 경로가 없음',
    medicine_constrained: '약 후보는 있으나 작용이 제한됨',
    partially_resolved: '일부 병만 완화 또는 제거',
    resolved: '확인된 병의 제거 경로 확인',
    overcorrected: '약의 과잉 제거 위험',
    complex: '복수 병과 약의 상호 부작용',
    withheld: '필수 명식 정보 부족으로 유보',
  }[use.status];
  const priority = { primary: '주된 병', secondary: '부차적인 병', conditional: '조건부 병' };
  const diseaseState = { confirmed: '확인', conditional: '조건부', withheld: '유보' };
  const diseaseKind = {
    control_pressure: '과도한 극제',
    concentration_pressure: '기운 집중에 따른 압박',
    flow_blockage: '생화 흐름 차단',
    compound_pressure: '복합 제어·차단',
  };
  const medicineState = {
    effective: '실제 작용 확인',
    partial: '부분 작용·부작용 동반',
    constrained: '작용 제한',
    missing: '명식 내 경로 부재',
    excessive: '과잉 작용 위험',
    withheld: '판정 유보',
  };
  const action = {
    control_source: '병의 근원을 직접 제어',
    drain_source: '병의 근원을 설기',
    mediate_flow: '상생 경로로 통관',
    support_target: '손상된 대상을 생조',
    control_blocker: '흐름을 막는 기운을 제어',
  };
  const path = (id: string) => {
    const item = use.paths.find((candidate) => candidate.id === id);
    return item ? POSITION[item.slot] + ' ' + item.channel + ' ' + item.stem + '(' + item.element + ')' : id;
  };
  const lines = ['병약용신: ' + status];
  if (use.monthCommandElement) lines.push('월령 기준 오행: ' + use.monthCommandElement + '. 월령은 병의 원인과 작용 범위를 살피는 기준이며, 단독으로 병을 확정하지 않습니다.');
  for (const disease of use.diseases) {
    lines.push(priority[disease.priority] + ' / ' + diseaseKind[disease.kind] + ' / ' + diseaseState[disease.state] + ': ' +
      disease.cause + ' 작용 대상: ' + disease.affectedScope + '.');
    lines.push('병의 근원 경로: ' + disease.sourcePathIds.map(path).join('·') +
      '. 영향을 받는 경로: ' + disease.targetPathIds.map(path).join('·') + '.');
    if (disease.blockerPathIds.length) lines.push('흐름을 막는 경로: ' + disease.blockerPathIds.map(path).join('·') + '.');
    if (disease.evidence.length) lines.push('판정 근거: ' + disease.evidence.join(' / ') + '.');
  }
  for (const medicine of use.medicines) {
    lines.push('약 후보 ' + medicine.element + ' — ' + action[medicine.action] + ': ' + medicineState[medicine.state] + '.');
    lines.push('대상 병: ' + medicine.diseaseIds.join('·') + '. 실제 경로: ' +
      (medicine.pathIds.map(path).join('·') || '없음') + '.');
    if (medicine.blockerPathIds.length) lines.push('약을 제한하는 경로: ' + medicine.blockerPathIds.map(path).join('·') + '.');
    if (medicine.sideEffects.length) lines.push('다른 병에 미칠 수 있는 영향: ' + medicine.sideEffects.join('·') + '.');
    lines.push('조건 및 주의: ' + medicine.conditions.join(' / ') + '.');
  }
  lines.push(use.favorable.length ? '병약 희신(실제 약 경로): ' + use.favorable.join('·') : '확인된 병약 희신은 없습니다.');
  if (use.conditionalFavorable.length) lines.push('조건부 병약 희신: ' + use.conditionalFavorable.join('·') + '.');
  lines.push(use.unfavorable.length ? '병의 근원으로 확인된 병약 기신: ' + use.unfavorable.join('·') : '확인된 병약 기신은 없습니다.');
  if (use.conditionalUnfavorable.length) lines.push('조건부 병약 기신·방해 기운: ' + use.conditionalUnfavorable.join('·') + '.');
  for (const risk of use.postResolutionRisks) lines.push('병 제거 후 재검토: ' + risk);
  lines.push(...use.holds);
  lines.push('격국·억부·조후와의 비교: ' + comparison.status + '. 병약은 별도 판정으로 유지하며, 어느 한 방법론을 자동 우선하지 않습니다.');
  for (const conflict of comparison.conflicts) lines.push('방법론 간 충돌 — ' + conflict.method + ': ' + conflict.path + ' / ' + conflict.reason);
  lines.push('병을 제거했다는 사실만으로 명식 전체의 길격·길흉 또는 최종 용신을 확정하지 않습니다.');
  return lines;
}

function jonggyeokUseLines(scenario: ExpertNatalResearchAssessment['scenarios'][number]): string[] {
  const use = scenario.jonggyeokUse;
  const status = {
    general: '종격 후보 없음 — 일반 명식',
    candidate: '종격 후보 관찰',
    partial_conditions: '종격 성립 조건 일부 충족',
    established: '종격 성립',
    conditional: '종격 조건부 성립',
    not_established: '종격 성립 불가',
    broken: '종격 파격',
    transformed: '종격 변격 후보',
    withheld: '판정 유보',
  }[use.status];
  const continuity = {
    confirmed: '월령·투출·통근 경로 연결 확인',
    partial: '일부 경로만 확인',
    unresolved: '연속성 미확정',
  }[use.targetForce.continuity];
  const path = (id: string) => {
    const item = scenario.strengthJudgment.paths.find((candidate) =>
      [candidate.slot, candidate.channel, candidate.role].join(':') === id,
    );
    const pillar = item ? scenario.pillars[item.slot] : undefined;
    const component = item && pillar
      ? item.channel === 'stem' ? pillar.stem : pillar.branch
      : undefined;
    return item && component
      ? POSITION[item.slot] + ' ' + (item.channel === 'stem' ? '천간' : '지지') +
        ' ' + component.hanja + '(' + component.element + ', ' + item.role + ')'
      : id;
  };
  const lines = ['종격 판정: ' + status];
  lines.push('종격 후보: ' + (use.candidates.length
    ? use.candidates.map((candidate) => candidate.label + ' — ' + candidate.rationale.join(' / ')).join(' · ')
    : '확인되지 않음'));
  if (use.selectedLabel) lines.push('판정 대상 유형: ' + use.selectedLabel);
  if (use.transformedToType && use.transformedToElement) {
    lines.push('변격 후보: ' + use.transformedToType + ' / ' + use.transformedToElement +
      ' — 새 유형의 독립 성립 조건은 아직 확정하지 않았습니다.');
  }
  if (use.dayMasterElement) {
    lines.push('일간 근·생조 상태: ' + use.dayMasterElement + ' / 일간 십이운성 ' +
      (use.dayMasterLifeStage ?? '미확정') + ' / 임절 ' +
      (use.dayMasterLinJue === undefined ? '판정 유보' : use.dayMasterLinJue ? '확인' : '해당 없음') + '.');
  }
  if (use.targetRole && use.targetElement) {
    lines.push('종하는 기세: ' + use.targetRole + ' / ' + use.targetElement +
      ' / 계절 상태 ' + (use.targetPhase ? PHASE[use.targetPhase] : '미확정') +
      ' / ' + continuity + '.');
  }
  if (use.targetForce.independentRootPositions.length) {
    lines.push('독립적으로 작용하는 근: ' + positions(use.targetForce.independentRootPositions) + '.');
  }
  if (use.targetForce.supportBlockerRootPositions.length) {
    lines.push('종격을 방해하는 일간의 독립 근: ' +
      positions(use.targetForce.supportBlockerRootPositions) + '.');
  }
  if (use.targetForce.pathIds.length) {
    lines.push('종하는 기세의 실제 경로: ' + use.targetForce.pathIds.map(path).join(' · ') + '.');
  }
  if (use.targetForce.supportBlockerPathIds.length) {
    lines.push('일간을 돕는 생조·근의 방해 경로: ' + use.targetForce.supportBlockerPathIds.map(path).join(' · ') + '.');
  }
  if (use.targetForce.counterPathIds.length) {
    lines.push('종하는 오행을 제어하는 경로: ' + use.targetForce.counterPathIds.map(path).join(' · ') + '.');
  }
  if (use.targetForce.rescuePathIds.length) {
    lines.push('구응 후보 경로: ' + use.targetForce.rescuePathIds.map(path).join(' · ') + '. 실제 구응 효력은 별도 확인이 필요합니다.');
  }
  lines.push('종격용신: ' + (use.use.primaryElement ?? '확정하지 않음') + '.');
  lines.push(use.use.favorablePathIds.length
    ? '종격 희신(실제 작용 경로): ' + use.use.favorablePathIds.map(path).join(' · ')
    : '확정된 종격 희신 경로는 없습니다.');
  if (use.use.conditionalFavorablePathIds.length) {
    lines.push('조건부 종격 희신: ' + use.use.conditionalFavorablePathIds.map(path).join(' · ') + '.');
  }
  lines.push(use.use.unfavorablePathIds.length
    ? '종격 기신·방해 경로: ' + use.use.unfavorablePathIds.map(path).join(' · ')
    : '확정된 종격 기신 경로는 없습니다.');
  if (use.use.conditionalUnfavorablePathIds.length) {
    lines.push('조건부 종격 방해 경로: ' + use.use.conditionalUnfavorablePathIds.map(path).join(' · ') + '.');
  }
  lines.push('일반 억부와의 분기: ' + use.ordinaryFallback +
    '. 종격이 확정되지 않으면 일반 격국·억부 판정을 유지합니다.');
  lines.push('다른 방법론과의 비교: ' + use.methodologyComparison.status +
    '. 같은 오행의 중복 선택은 충돌로 처리하지 않으며 방법론별 결론을 각각 보존합니다.');
  for (const comparison of use.methodologyComparison.comparisons) {
    if (comparison.elements.length) {
      lines.push(comparison.label + ': ' + comparison.status + ' / ' +
        comparison.elements.join('·') + ' / ' + comparison.relation);
    }
  }
  for (const conflict of use.methodologyComparison.conflicts) {
    lines.push('방법론별 결론 차이: ' + conflict.label + ' / ' + conflict.element +
      ' / ' + conflict.state + ' — ' + conflict.reason);
  }
  lines.push(...use.holds);
  return lines;
}

const INTEGRATED_METHOD_LABEL: Record<string, string> = {
  geju: '격국용신',
  fuyi: '억부용신',
  tiaohou: '조후용신',
  bingyak: '병약용신',
  tongguan: '통관용신',
  jonggyeok: '종격용신',
};

const INTEGRATED_RELATION_LABEL: Record<string, string> = {
  common_direction: '공통 방향',
  complementary: '상호 보완',
  conditional_coexistence: '조건부 양립',
  actual_opposition: '실제 작용 상반',
  withheld: '판단 유보',
};

const INTEGRATED_STATUS_LABEL: Record<string, string> = {
  common_direction: '공통 방향 확인',
  multi_role_complementary: '서로 다른 역할의 상호 보완',
  actual_opposition_unresolved: '실제 작용 상반 확인 — 최종 배정 유보',
  method_scoped: '방법론별 역할을 구분해 종합',
  conditional: '조건부 작용 중심 — 확정 유보',
  withheld: '비교 근거 부족 — 판단 유보',
};

const PATTERN_STATUS_LABEL: Record<string, string> = {
  candidate: '격국 후보',
  conditions_met: '성립 조건 확인, 최종 성패 유보',
  established: '성격',
  conditional: '조건부 성립',
  damaged: '손상 관측, 파격 여부 유보',
  broken: '파격',
  rescued: '구응 확인',
  changed: '변격',
  withheld: '판정 유보',
};

const JONGGYEOK_STATUS_LABEL: Record<string, string> = {
  general: '종격 후보 없음 — 일반 명식',
  candidate: '종격 후보 관찰',
  partial_conditions: '종격 성립 조건 일부 충족',
  established: '종격 성립',
  conditional: '종격 조건부 성립',
  not_established: '종격 성립 불가',
  broken: '종격 파격',
  transformed: '종격 변격 후보',
  withheld: '판정 유보',
};

const METHOD_STATUS_LABEL: Record<string, string> = {
  available: '판정 가능',
  withheld: '판정 유보',
  low_or_not_required: '적용 대상 아님',
  insufficient: '근거 부족',
};

const LEGACY_CLASS_LABEL: Record<string, string> = {
  coexisting_methods: '서로 다른 역할로 공존',
  opposite_direction: '실제 방향 상반',
  same_evidence_different_reading: '같은 근거를 서로 다르게 해석',
  method_withheld: '방법론 판정 유보',
  evidence_insufficient: '근거 부족',
};

const INTEGRATED_ROLE_LABEL: Record<string, string> = {
  sangsin: '상신',
  resource: '인성',
  peer: '비겁',
  officer: '관살',
  output: '식상',
  wealth: '재성',
  disease_source: '병의 근원',
  disease_target: '병의 대상',
  medicine: '약의 작용',
  mediator: '통관 매개',
  supporting: '보조',
  primary: '핵심',
};

type ExpertNatalScenario = ExpertNatalResearchAssessment['scenarios'][number];

function scenarioPrefix(index: number, count: number): string {
  return count > 1 ? '가능한 명식 ' + (index + 1) + ' — ' : '';
}

function integratedPathLabel(path: {
  slot: PillarSlot;
  component: 'stem' | 'branch';
  stem: string;
  element: FiveElement;
  state: string;
  role?: string;
}): string {
  const component = path.component === 'stem' ? '천간' : '지지';
  const state = path.state === 'effective' ? '' : ' · ' + (path.state === 'conditional' ? '조건부 작용' : path.state);
  const role = path.role ? ' · ' + (INTEGRATED_ROLE_LABEL[path.role] ?? path.role) : '';
  return POSITION[path.slot] + ' ' + component + ' ' + path.stem + '(' + path.element + ')' + role + state;
}

function integratedCandidateLine(candidate: {
  method: keyof typeof INTEGRATED_METHOD_LABEL;
  element: FiveElement;
  role: string;
  action: string;
  paths: readonly {
    slot: PillarSlot;
    component: 'stem' | 'branch';
    stem: string;
    element: FiveElement;
    state: string;
    role?: string;
  }[];
  conditions: readonly string[];
  risks: readonly string[];
}): string {
  const paths = candidate.paths.map(integratedPathLabel);
  return INTEGRATED_METHOD_LABEL[candidate.method] + ' · ' +
    (INTEGRATED_ROLE_LABEL[candidate.role] ?? candidate.role) + ': ' +
    candidate.element + ' — ' + candidate.action +
    (paths.length ? ' / 실제 경로: ' + paths.join(' · ') : ' / 실제 경로 미확인') +
    (candidate.conditions.length ? ' / 조건: ' + candidate.conditions.join(' · ') : '') +
    (candidate.risks.length ? ' / 주의: ' + candidate.risks.join(' · ') : '');
}

function integratedMethodEvidence(
  scenario: ExpertNatalScenario,
  method: string,
): string[] {
  const evidence = scenario.integratedYongshin.methods.find((item) => item.method === method);
  return evidence ? [
    evidence.claimId,
    evidence.methodologyRef.id + '@' + evidence.methodologyRef.version,
    ...evidence.factRefs,
    ...evidence.sourceRefs,
  ] : [];
}

function integratedSummaryLines(scenario: ExpertNatalScenario): string[] {
  const synthesis = scenario.integratedYongshin;
  const lines = [
    '최종 종합 상태: ' + INTEGRATED_STATUS_LABEL[synthesis.status],
    '여섯 방법론의 독립 판정은 그대로 유지하며, 오행 투표나 점수 합산으로 단일 용신을 선정하지 않습니다.',
    '핵심적으로 필요한 작용:',
    ...(synthesis.coreActions.length
      ? synthesis.coreActions.map(integratedCandidateLine)
      : ['확정된 핵심 작용은 없습니다.']),
  ];
  const methodRoles = [
    ['geju', '격국 유지 작용'],
    ['fuyi', '억부 조절 작용'],
    ['tiaohou', '조후 조절 작용'],
    ['bingyak', '병 제거 작용'],
    ['tongguan', '통관 작용'],
    ['jonggyeok', '종격 유지 작용'],
  ] as const;
  for (const [method, label] of methodRoles) {
    const candidates = synthesis.methods.find((item) => item.method === method)?.candidates
      .filter((candidate) => candidate.direction === 'favorable' && candidate.certainty === 'confirmed') ?? [];
    lines.push(label + ': ' + (candidates.length
      ? candidates.map(integratedCandidateLine).join(' / ')
      : '확정 작용 없음 또는 해당 방법론에서 유보'));
  }
  const auxiliary = synthesis.coreActions.filter((candidate) =>
    candidate.role === 'supporting' || candidate.role === '보조' ||
    candidate.action.includes('보조') || candidate.action.includes('지원'),
  );
  lines.push('보조 작용: ' + (auxiliary.length
    ? auxiliary.map(integratedCandidateLine).join(' / ')
    : '별도로 확정된 보조 작용 없음'));
  const conditional = [...synthesis.conditionalActions, ...synthesis.conditionalUnfavorableActions];
  lines.push('조건부 작용: ' + (conditional.length
    ? conditional.map(integratedCandidateLine).join(' / ')
    : '조건부 작용 후보 없음'));
  lines.push('판단 유보: ' + (synthesis.unresolved.length
    ? synthesis.unresolved.join(' / ')
    : '추가 유보 사유 없음'));
  return lines;
}

function integratedFavorableUnfavorableLines(scenario: ExpertNatalScenario): string[] {
  const synthesis = scenario.integratedYongshin;
  const lines: string[] = [];
  for (const item of synthesis.elements) {
    const methods = (values: readonly string[]) =>
      values.map((method) => INTEGRATED_METHOD_LABEL[method] ?? method).join('·');
    if (item.state === 'shared_favorable') {
      lines.push('공통 희신 ' + item.element + ': ' + methods(item.favorableMethods) +
        '에서 각각 확정한 유리 작용입니다. 역할: ' + item.roles.join('·') + '.');
    } else if (item.state === 'method_scoped_favorable') {
      lines.push('방법론별 희신 ' + item.element + ': ' + methods(item.favorableMethods) +
        '. 다른 방법론의 희신으로 확대하지 않습니다.');
    }
    if (item.state === 'shared_unfavorable') {
      lines.push('공통 기신 ' + item.element + ': ' + methods(item.unfavorableMethods) +
        '에서 각각 확정한 불리 작용입니다. 역할: ' + item.roles.join('·') + '.');
    } else if (item.state === 'method_scoped_unfavorable') {
      lines.push('방법론별 기신 ' + item.element + ': ' + methods(item.unfavorableMethods) +
        '. 명식 전체의 공통 기신으로 확대하지 않습니다.');
    }
    if (item.state === 'mixed') {
      lines.push('동일 오행의 역할 혼재 ' + item.element + ': 유리 작용은 ' +
        methods(item.favorableMethods) + ', 불리 작용은 ' + methods(item.unfavorableMethods) +
        '에서 관측됩니다. 같은 오행이라는 이유만으로 충돌 또는 상쇄로 단정하지 않습니다.');
    }
    if (item.conditionalFavorableMethods.length) {
      lines.push('조건부 희신 ' + item.element + ': ' + methods(item.conditionalFavorableMethods) + '.');
    }
    if (item.conditionalUnfavorableMethods.length) {
      lines.push('조건부 기신 ' + item.element + ': ' + methods(item.conditionalUnfavorableMethods) + '.');
    }
    if (item.state === 'counterevidence_only') {
      lines.push('실제 작용 미확인 ' + item.element + ': 반증·제약 경로만 확인되어 희신·기신을 확정하지 않습니다.');
    }
  }
  if (synthesis.counterevidence.length) {
    lines.push('실제 작용 미확인 및 반증 경로: ' +
      synthesis.counterevidence.map(integratedCandidateLine).join(' / '));
  }
  if (lines.length === 0) lines.push('현재 확인된 희신·기신 작용이 없어 방법론별 판정을 유보합니다.');
  lines.push('희신·기신은 방법론별 역할과 실제 경로를 기준으로 구분하며 오행 빈도나 다수결로 결정하지 않습니다.');
  return lines;
}

function integratedRelationshipLines(scenario: ExpertNatalScenario): string[] {
  const relationships = scenario.integratedYongshin.relationships;
  const lines = relationships.map((item) => {
    const label = INTEGRATED_RELATION_LABEL[item.relation];
    const paths = item.matchedPaths.map((path) =>
      path.key + ' (' + path.element + ', ' + path.leftRole + ' ↔ ' + path.rightRole + ')',
    );
    return INTEGRATED_METHOD_LABEL[item.left] + ' ↔ ' + INTEGRATED_METHOD_LABEL[item.right] +
      ': ' + label + '. ' + item.rationale +
      (paths.length ? ' 대조 경로: ' + paths.join(' · ') + '.' : '');
  });
  const oppositionCount = relationships.filter((item) => item.relation === 'actual_opposition').length;
  lines.unshift(oppositionCount
    ? '실제 작용 상반: ' + oppositionCount + '개 방법론 쌍에서 동일 역할·위치·경로의 확정 상반을 확인했습니다.'
    : '실제 작용 상반: 동일 역할·위치·경로에서 확정된 반대 작용은 확인되지 않았습니다.');
  if (!relationships.length) lines.push('비교 가능한 방법론 관계가 없어 판단을 유보합니다.');
  lines.push('다른 오행을 용신으로 선택했다는 사실만으로 충돌 처리하지 않습니다.');
  return lines;
}

function legacyComparisonLines(scenario: ExpertNatalScenario): string[] {
  const history = scenario.integratedYongshin.historicalComparison;
  if (!history) return ['기존 194건 비교 자료는 이 실행에 연결되지 않았습니다.'];
  const lines = [
    '기존 비교 자료: ' + history.datasetRef + ' / ' + history.totalCases + '건 / 버전 ' + history.datasetVersion,
    '기존 사례 분류(원본 유지): ' + Object.entries(history.caseClassificationCounts)
      .map(([key, count]) => (LEGACY_CLASS_LABEL[key] ?? key) + ' ' + count + '건').join(' · '),
    '기존 세부 비교 행 분류(원본 유지): ' + Object.entries(history.conflictRowClassificationCounts)
      .map(([key, count]) => (LEGACY_CLASS_LABEL[key] ?? key) + ' ' + count + '건').join(' · '),
    '현재 명식 대조: ' + (history.matchState === 'matched'
      ? '출생 입력과 네 기둥이 모두 일치하는 기존 사례 확인'
      : '일치하는 기존 사례 없음 — 기존 분류를 현재 명식에 적용하지 않음'),
  ];
  for (const row of history.matchedCases) {
    lines.push('기존 사례 ' + row.birth + ' / 원국 ' +
      (['year', 'month', 'day', 'hour'] as const).map((slot) => row.pillars[slot] ?? '미상').join(' · '));
    lines.push('기존 원본 분류: ' + (LEGACY_CLASS_LABEL[row.classification] ?? row.classification) +
      ' (' + row.classification + ')');
    lines.push('기존 방법론 상태: ' + Object.entries(row.methodStatuses)
      .map(([method, status]) => (INTEGRATED_METHOD_LABEL[method] ?? method) + ' ' + (METHOD_STATUS_LABEL[status] ?? status)).join(' · '));
    for (const conflict of row.conflicts) {
      lines.push('기존 대조 근거 — ' + (INTEGRATED_METHOD_LABEL[conflict.method] ?? conflict.method) +
        ' / ' + conflict.path + ' / ' + (conflict.element ?? '오행 미확정') +
        ' / ' + (LEGACY_CLASS_LABEL[conflict.classification] ?? conflict.classification) +
        ': ' + conflict.rationale + ' 원본 사유: ' + conflict.originalReason);
    }
  }
  lines.push(...history.limitations);
  return lines;
}

function clashRootEvidence(scenario: ExpertNatalScenario): string[] {
  const review = scenario.clashRootEffects;
  if (!review) return [];
  return [
    review.source,
    ...review.structures.flatMap((item) =>
      [item.source, item.effectivenessSource].filter((value): value is string => typeof value === 'string'),
    ),
    ...review.memberRootFunctions.flatMap((item) => item.sources),
  ];
}

export function describeExpertNatalResearchAssessment(
  assessment: ExpertNatalResearchAssessment,
): readonly ExpertNatalResearchReadingSection[] {
  const scenarios = assessment.scenarios;
  const scenarioCount = scenarios.length;
  const scenarioTag = (index: number) => scenarioPrefix(index, scenarioCount);
  const scenarioEvidence = (select: (scenario: ExpertNatalScenario) => readonly string[]) =>
    [...new Set(scenarios.flatMap(select))];
  const sections: ExpertNatalResearchReadingSection[] = [];

  sections.push({
    title: '원국 종합 요약',
    paragraphs: scenarios.flatMap((scenario, index) => {
      const chart = (['year', 'month', 'day', 'hour'] as const)
        .flatMap((slot) => {
          const pillar = scenario.pillars[slot];
          return pillar ? [POSITION[slot] + ' ' + pillar.stem.hanja + pillar.branch.hanja] : [];
        }).join(' · ');
      return [
        scenarioTag(index) + '원국: ' + (chart || '확인 가능한 기둥 정보가 부족합니다.'),
        scenarioTag(index) + '종합 판정: ' + INTEGRATED_STATUS_LABEL[scenario.integratedYongshin.status] +
          '. 여섯 방법론의 독립 결과를 보존한 역할별 종합입니다.',
        scenarioTag(index) + '격국 상태: ' + (PATTERN_STATUS_LABEL[scenario.patternJudgment.status] ?? '판정 유보') +
          ' / 종격 상태: ' + (JONGGYEOK_STATUS_LABEL[scenario.jonggyeokUse.status] ?? '판정 유보') + '.',
      ];
    }),
    evidence: scenarioEvidence((scenario) => [
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.index.upstreamClaimRefs,
      ...scenario.integratedYongshin.index.factRefs,
      ...scenario.integratedYongshin.index.sourceRefs,
    ]),
  });

  sections.push({
    title: '신강·신약·중화',
    paragraphs: scenarios.flatMap((scenario, index) => [
      ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
      ...strengthLines(scenario),
    ]),
    evidence: scenarioEvidence((scenario) => [
      ...(scenario.strengthJudgment.claim ? [scenario.strengthJudgment.claim.claimId] : []),
      ...(scenario.strengthJudgment.index ? [
        ...scenario.strengthJudgment.index.factRefs,
        ...scenario.strengthJudgment.index.sourceRefs,
        ...clashRootEvidence(scenario),
        ...scenario.strengthJudgment.index.ruleRefs.map((item) => item.id + '@' + item.version),
      ] : []),
    ]),
  });

  const { transparency, selection, semanticUses, settlements } = assessment.structure;
  const patternContext: string[] = [];
  if (transparency.status === 'resolved_observation_only') {
    const stems = transparency.monthHiddenStemObservations;
    if (stems.length) patternContext.push('월지 지장간: ' + stems.map((entry) => entry.stem).join('·') + '.');
    const visible = stems.filter((entry) => entry.exactVisibilityObserved);
    if (visible.length) {
      patternContext.push(visible.map((entry) =>
        positions(entry.visibleExactStemPositions) + ' 천간에서 지장간 ' + entry.stem + '이 드러납니다.',
      ).join(' '));
    }
    for (const signal of selection.signals) {
      if (signal.signalKind === 'branch_meeting') {
        patternContext.push('월지와 연결된 삼합의 관측 위치는 ' +
          positions(signal.observedParticipantPositions) + '입니다. 격의 변화에는 별도 성립 조건이 필요합니다.');
      }
    }
  } else {
    patternContext.push('월지 지장간과 네 기둥 천간을 대조할 정보가 부족합니다.');
  }
  for (const use of semanticUses.sourceSemanticUses) {
    const signals = use.supportingSignalKinds.map((kind) =>
      kind === 'transparency' ? '월지 지장간의 투간' : '월지가 참여한 삼합',
    );
    patternContext.push('자평진전의 해당 잡기 사례에서는 ' + signals.join('과 ') +
      '을 ' + SOURCE_USE[use.sourceLabel] + '의 작용 근거로 읽습니다.');
  }
  if (settlements?.status === 'resolved') {
    for (const { participants } of settlements.value) {
      patternContext.push([participants.controller, participants.controlled].map((item) =>
        POSITION[item.pillar] + ' 천간 ' + item.stem + '의 작용은 이 합에서 ' +
        (item.functionState === 'constrained' ? '제약' : '저하') + '된 상태로 계산됩니다.',
      ).join(' '));
    }
  }
  sections.push({
    title: '격국 및 성립 상태',
    paragraphs: [
      ...patternContext,
      ...scenarios.flatMap((scenario, index) => [
        ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
        ...patternLines(scenario),
      ]),
    ],
    evidence: [
      ...transparency.sourceFactRefs,
      ...transparency.sourceIds,
      ...selection.sourceIds,
      ...(semanticUses.sourceSemanticUses.length ? [semanticUses.reportId, ...semanticUses.sourceIds] : []),
      ...scenarioEvidence((scenario) => [
        scenario.patternJudgment.claim.claimId,
        ...scenario.patternJudgment.index.ruleRefs.map(({ id, version }) => id + '@' + version),
        ...scenario.patternJudgment.index.factRefs,
        ...scenario.patternJudgment.index.upstreamClaimRefs,
        ...scenario.patternJudgment.index.sourceRefs,
      ]),
    ],
  });

  const methodSections = [
    { method: 'geju', title: '격국용신', read: gejuUseLines },
    { method: 'fuyi', title: '억부용신', read: fuyiUseLines },
    { method: 'tiaohou', title: '조후용신', read: tiaohouUseLines },
    { method: 'bingyak', title: '병약용신', read: bingyakUseLines },
    { method: 'tongguan', title: '통관용신', read: tongguanUseLines },
    { method: 'jonggyeok', title: '종격용신', read: jonggyeokUseLines },
  ] as const;
  for (const item of methodSections) {
    sections.push({
      title: item.title,
      paragraphs: scenarios.flatMap((scenario, index) => [
        ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
        ...item.read(scenario),
      ]),
      evidence: scenarioEvidence((scenario) => integratedMethodEvidence(scenario, item.method)),
    });
  }

  sections.push({
    title: '최종 용신 종합',
    paragraphs: scenarios.flatMap((scenario, index) => [
      ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
      ...integratedSummaryLines(scenario),
    ]),
    evidence: scenarioEvidence((scenario) => [
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.index.upstreamClaimRefs,
      ...scenario.integratedYongshin.index.factRefs,
      ...scenario.integratedYongshin.index.sourceRefs,
      ...scenario.integratedYongshin.index.ruleRefs.map((item) => item.id + '@' + item.version),
    ]),
  });

  sections.push({
    title: '희신·기신 종합',
    paragraphs: scenarios.flatMap((scenario, index) => [
      ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
      ...integratedFavorableUnfavorableLines(scenario),
    ]),
    evidence: scenarioEvidence((scenario) => [
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.index.upstreamClaimRefs,
      ...scenario.integratedYongshin.index.factRefs,
      ...scenario.integratedYongshin.index.sourceRefs,
    ]),
  });

  sections.push({
    title: '방법론 간 공존·보완·상반 관계',
    paragraphs: scenarios.flatMap((scenario, index) => [
      ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
      ...integratedRelationshipLines(scenario),
    ]),
    evidence: scenarioEvidence((scenario) => [
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.index.upstreamClaimRefs,
      ...scenario.integratedYongshin.index.factRefs,
      ...scenario.integratedYongshin.index.sourceRefs,
    ]),
  });

  const usefulRoleReadings = scenarios.map(usefulRoleLines);
  sections.push({
    title: '주요 근거 및 유보 사유',
    paragraphs: [
      ...usefulRoleReadings.flatMap((reading, index) => [
        ...(scenarioCount > 1 && reading.paragraphs.length ? [scenarioTag(index).trimEnd()] : []),
        ...reading.paragraphs,
      ]),
      ...scenarios.flatMap((scenario, index) => [
        ...(scenarioCount > 1 ? [scenarioTag(index).trimEnd()] : []),
        '통합 판정 Claim: ' + scenario.integratedYongshin.claim.claimId,
        '독립 방법론 근거: ' + scenario.integratedYongshin.methods.map((method) =>
          INTEGRATED_METHOD_LABEL[method.method] + ' ' + method.claimId + ' / ' +
          method.methodologyRef.id + '@' + method.methodologyRef.version,
        ).join(' · '),
        '근거 위치: ' + scenario.integratedYongshin.index.factRefs.join(' · '),
        '출처: ' + scenario.integratedYongshin.index.sourceRefs.join(' · '),
        ...legacyComparisonLines(scenario),
        '유보 사유: ' + [
          ...scenario.integratedYongshin.unresolved,
          ...scenario.integratedYongshin.methods.flatMap((method) => method.holds),
        ].filter((item, position, values) => values.indexOf(item) === position).join(' / '),
        '적용 범위: ' + scenario.integratedYongshin.limitations.join(' / '),
      ]),
    ],
    evidence: scenarioEvidence((scenario) => [
      ...usefulRoleLines(scenario).evidence ?? [],
      scenario.integratedYongshin.claim.claimId,
      ...scenario.integratedYongshin.index.upstreamClaimRefs,
      ...scenario.integratedYongshin.index.factRefs,
      ...scenario.integratedYongshin.index.sourceRefs,
      ...scenario.integratedYongshin.index.ruleRefs.map((item) => item.id + '@' + item.version),
      ...(scenario.integratedYongshin.historicalComparison
        ? [scenario.integratedYongshin.historicalComparison.datasetRef]
        : []),
    ]),
  });
  return sections;
}


export function buildExpertNatalAdditionalResearchReading(
  snapshot: CanonicalSajuSnapshot,
  now: Date,
): readonly ExpertNatalResearchReadingSection[] {
  const referenceDateTime = now.toISOString();
  const seoul = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const { report: periods } = buildAnnualMonthlyBirthResearchReading(snapshot.input, {
    requestId: 'expert-natal-research-reading',
    targetYear: seoul.getUTCFullYear(),
    targetMonth: seoul.getUTCMonth() + 1,
    referenceDateTime,
  });
  const { report: spouse } = buildSpousePositionBirthResearchReading(
    snapshot.input,
    referenceDateTime,
  );
  if (
    [periods, spouse].some(
      (report) =>
        report.snapshotId !== snapshot.snapshotId ||
        report.calculationHash !== snapshot.calculationHash,
    )
  ) {
    throw new Error('Expert reading requires same-chart spouse and period context.');
  }
  const family = (['parents', 'children'] as const).map((scope) =>
    buildFamilyCanonicalObservationPreview(snapshot, scope),
  );
  const life = buildLifeStageDayunResearchReport(snapshot, referenceDateTime);
  const annual = periods.annual.sections;
  const month = periods.referenceReading;
  const monthTheme = month.state === 'in_period' ? month.theme : undefined;
  const annualInteractions = periods.annual.stemInteractions.filter(
    (item) => item.period === 'annual',
  );
  const monthlyInteractions = periods.monthly.stemInteractions.filter(
    (item) => item.period === monthTheme?.segmentId,
  );
  const monthlyTensions = periods.monthly.sections.filter(
    (item) => item.kind === 'tension' && item.segmentId === monthTheme?.segmentId,
  );
  return [
    {
      title: '배우자궁',
      paragraphs: [spouse.observation],
      evidence: [
        spouse.dayPillarFactPath,
        spouse.provenance.methodologyId,
        ...spouse.provenance.sourceRefs,
      ],
    },
    {
      title: '가족과 육친',
      paragraphs: [
        ...family.flatMap((report) => report.observations.map((observation) => observation.text)),
        '가족과의 관계를 종합할 근거가 아직 충분하지 않습니다.',
      ],
    },
    {
      title: '대운의 흐름',
      paragraphs:
        life.periods.length === 0
          ? life.missing
          : [...life.periods.map((period) => period.text), life.headline],
    },
    {
      title: periods.targetYear + '년 세운',
      paragraphs:
        annual.length === 0
          ? periods.annual.caveats
          : [
              '이 연간 풀이는 서울 달력연도를 기준으로 합니다.',
              ...annual.flatMap((section) => [section.title, section.text]),
              describeTemporalNatalEvidence(periods, 'annual'),
              ...annualInteractions.flatMap((item) => [item.title, item.text]),
            ],
      evidence: [
        ...annual.map((section) =>
          [
            section.candidateRuleId,
            section.methodologyId,
            section.policySourceId,
            ...section.calculationFactPaths,
          ].join(' · '),
        ),
        ...annualInteractions.map((item) =>
          [
            item.claimId,
            item.methodologyId,
            ...item.ruleIds,
            ...item.sourceIds,
            ...item.factPaths,
          ].join(' · '),
        ),
      ],
    },
    {
      title: periods.targetMonth + '월 월운',
      paragraphs: [
        '이번 달 절입은 ' + formatTemporalKst(periods.monthly.jeolBoundary.at) + '입니다.',
        ...(monthTheme === undefined
          ? ['조회 시각에 해당하는 월운 풀이 근거가 충분하지 않습니다.']
          : [
              monthTheme.title,
              monthTheme.text,
              describeTemporalNatalEvidence(periods, `monthly_${monthTheme.segmentId}`),
              ...monthlyTensions.flatMap((item) => [item.title, item.text]),
              ...monthlyInteractions.flatMap((item) => [item.title, item.text]),
            ]),
      ],
      ...(monthTheme === undefined
        ? {}
        : {
            evidence: [
              ...[monthTheme, ...monthlyTensions].map((item) =>
                [item.claimId, ...item.ruleIds, ...item.sourceIds, ...item.factPaths].join(' · '),
              ),
              ...monthlyInteractions.map((item) =>
                [
                  item.claimId,
                  item.methodologyId,
                  ...item.ruleIds,
                  ...item.sourceIds,
                  ...item.factPaths,
                ].join(' · '),
              ),
            ],
          }),
    },
  ];
}
