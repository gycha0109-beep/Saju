import type { CanonicalSajuSnapshot, HeavenlyStem, PillarSlot, TenGod } from '../contracts/calculation.js';
import type { ReadingRequest } from '../contracts/reading.js';
import type { InterpretationExecutionResult } from '../interpretation/interpretation-engine.js';
import type { ResolvedRuleRegistrySnapshot } from '../interpretation/rule-registry.js';
import { buildAnnualInterpretationFacts } from '../reading/annual-interpretation-facts.js';
import {
  buildZipingAnnualDirectionReview,
  type ZipingAnnualDirectionReview,
} from './ziping-annual-direction-witness.js';
import {
  buildTemporalCompositionConditionalContext,
  type TemporalCompositionContext,
} from './temporal-composition-conditional-context.js';
import type { MonthlyInterpretationFacts, MonthlySegmentId } from '../reading/monthly-interpretation-facts.js';
import { buildZipingMonthCommandPrerequisites, type ZipingMonthCommandPrerequisites } from './ziping-month-command-prerequisites.js';
import { buildZipingRescueDirectionReview, type ZipingRescueDirectionReview } from './ziping-pattern-rescue-direction.js';
import { qualifyZipingRescueAgainstR133, type ZipingRescueSourceQualificationReview } from './ziping-rescue-source-qualification.js';
import { buildTemporalReadingContext } from '../reading/temporal-reading-context.js';
import {
  buildAnnualDayunExistingT9ClaimLinks,
  type AnnualDayunT9PreconditionReview,
} from './annual-dayun-existing-t9-claim-links.js';
import {
  buildGeneralAnnualExplorationReport,
  type GeneralAnnualExplorationReport,
} from './general-annual-exploration-report.js';
import {
  buildGeneralMonthlyExplorationReport,
  type GeneralMonthlyExplorationReport,
  type GeneralMonthlyExplorationSection,
} from './general-monthly-exploration-report.js';

export const GENERAL_ANNUAL_MONTHLY_EXPLORATION_VERSION =
  'myeongha-annual-monthly-joined-preview-v1' as const;

export interface GeneralAnnualMonthlyExplorationReport {
  version: typeof GENERAL_ANNUAL_MONTHLY_EXPLORATION_VERSION;
  mode: 'internal_exploration';
  status: 'not_official_reading';
  researchOnly: true;
  usefulComplete: false;
  mayPublish: false;
  maySell: false;
  snapshotId: string;
  calculationHash: string;
  targetYear: number;
  targetMonth: number;
  annual: GeneralAnnualExplorationReport;
  monthly: GeneralMonthlyExplorationReport;
  periodComparison: string;
  /** Read-only relational context: a literature-bound precondition, never a forecast. */
  conditionalComposition: TemporalCompositionContext;
  /** Source-owned traditional direction examples, never a new T9 claim or life forecast. */
  zipingAnnualDirection: ZipingAnnualDirectionReview;
  /** Source-conditioned month-command prerequisites: no automatic 格局 or 用神 settlement. */
  zipingMonthCommand: ZipingMonthCommandPrerequisites;
  /** Source-scoped natal rescue operands joined to the actual ten-year Dayun interval. */
  zipingRescueDirection: ZipingRescueDirectionReview;
  /** Existing R133 rescue and counterexample scenarios applied only at their bounded source scope. */
  zipingRescueQualification: ZipingRescueSourceQualificationReview;
  /** Research-only match to existing T9 monthly Claim IDs; no new Claim issuance. */
  t9EvidenceLinks: AnnualDayunT9PreconditionReview;
  /** Same-chart structural identities only; never T8/T9 prognostic synthesis. */
  observedStructuralContext: {
    scope: 'calculated_relation_identity_only';
    natalDayStem: HeavenlyStem | null;
    annualPillarLabel: string;
    annualStemTenGod: TenGod;
    monthlyPhases: readonly {
      segmentId: MonthlySegmentId;
      pillarLabel: string;
      monthlyStemTenGod: TenGod;
      startsAt: string;
      endsAt: string;
    }[];
    sourceFactPaths: readonly string[];
    interpretationAuthorityGranted: false;
  };
  /** The yearly profile is for a Seoul civil calendar year, not an Ipchun annual pillar. */
  annualReference: {
    referenceDateTime: string;
    civilYearAtReference: number;
    state: 'in_target_civil_year' | 'outside_target_civil_year';
  };
  /** Shared with the exact single-month research result. */
  referenceReading: GeneralMonthlyExplorationReport['referenceReading'];
  caveats: readonly string[];
}

function requireLinkedPeriod(value: unknown, reason: string): asserts value {
  if (!value) throw new TypeError('Annual/Monthly joined exploration: ' + reason);
}

/**
 * One person's year-to-month reading journey, using existing Annual research
 * profiles and the Monthly T9 -> EvidenceSelector -> NarrativeProfile path.
 * Presenting periods together never creates cross-period meaning or authority.
 */
export function buildGeneralAnnualMonthlyExplorationReport(
  snapshot: CanonicalSajuSnapshot,
  facts: MonthlyInterpretationFacts,
  execution: InterpretationExecutionResult,
  registry: ResolvedRuleRegistrySnapshot,
  request: ReadingRequest,
): GeneralAnnualMonthlyExplorationReport {
  const period = request.targetPeriod;
  requireLinkedPeriod(
    request.intent.domain === 'general' &&
    request.intent.temporalScope === 'monthly' &&
    period?.scope === 'monthly' &&
    period.year === facts.targetYear &&
    period.month === facts.targetMonth &&
    period.timeZone === facts.timeZone &&
    period.referenceDateTime === facts.referenceDateTime &&
    facts.scope === 'monthly',
    'the requested month must match the exact calculation period',
  );
  const monthly = buildGeneralMonthlyExplorationReport(
    snapshot, facts, execution, registry, request,
  );
  requireLinkedPeriod(
    monthly.snapshotId === snapshot.snapshotId &&
    monthly.calculationHash === snapshot.calculationHash &&
    monthly.targetYear === facts.targetYear &&
    monthly.targetMonth === facts.targetMonth &&
    monthly.researchOnly && !monthly.mayPublish && !monthly.maySell,
    'monthly research evidence must belong to the same person and period',
  );
  const annualRequest: ReadingRequest = {
    requestId: request.requestId + ':year-context',
    intent: { domain: 'general', temporalScope: 'annual' },
    targetPeriod: {
      scope: 'annual', year: period.year, timeZone: period.timeZone,
      referenceDateTime: period.referenceDateTime,
      resolution: period.resolution,
    },
  };
  const annualContext = buildTemporalReadingContext(annualRequest);
  requireLinkedPeriod(annualContext?.scope === 'annual', 'annual context unavailable');
  const annualFacts = buildAnnualInterpretationFacts(snapshot, annualContext);
  const annual = buildGeneralAnnualExplorationReport(annualFacts);
  const zipingAnnualDirection = buildZipingAnnualDirectionReview(snapshot,annualFacts);
  requireLinkedPeriod(
    annual.targetYear === monthly.targetYear &&
    annual.referenceDateTime === facts.referenceDateTime &&
    annual.calendarPolicy === 'civil_year_only' &&
    annual.mode === 'internal_exploration' &&
    annual.status === 'not_official_reading' &&
    !annual.permissions.mayPublish && !annual.permissions.maySell,
    'annual context must match the same monthly research period',
  );
  const themes = monthly.sections.filter(section => section.kind === 'theme');
  const phase = (id: MonthlySegmentId, label: string) => {
    const found = themes.find(section => section.segmentId === id);
    return found === undefined
      ? label + '의 개인별 해석 근거는 아직 충분하지 않습니다'
      : label + '에는 ' + found.tenGod + ' 십신에 근거한 별도 월별 관점이 있습니다';
  };
  // Reuse the exact single-month selection; joining Annual never reinterprets it.
  const referenceReading = monthly.referenceReading;
  // Use the requested instant in Asia/Seoul, not the machine's timezone
  // or the Ipchun effective year. This is applicability context, not T8/T9 meaning.
  const atReference = Date.parse(referenceReading.referenceDateTime);
  requireLinkedPeriod(Number.isFinite(atReference) &&
    referenceReading.referenceDateTime === annual.referenceDateTime,
  'year and month must use the exact same reference instant');
  const civilYearAtReference = new Date(atReference + 9 * 60 * 60 * 1000).getUTCFullYear();
  const annualReference = {
    referenceDateTime: referenceReading.referenceDateTime,
    civilYearAtReference,
    state: civilYearAtReference === annual.targetYear
      ? 'in_target_civil_year' as const : 'outside_target_civil_year' as const,
  };

  const conditionalComposition = buildTemporalCompositionConditionalContext(
    snapshot, annualFacts, facts,
  );
  requireLinkedPeriod(
    conditionalComposition.snapshotId === snapshot.snapshotId &&
    conditionalComposition.calculationHash === snapshot.calculationHash &&
    !conditionalComposition.interpretationAuthorityGranted &&
    !conditionalComposition.mayPublish && !conditionalComposition.maySell,
    'conditional structural context must retain source and chart boundaries',
  );
  const observedStructuralContext = {
    scope: 'calculated_relation_identity_only' as const,
    natalDayStem: snapshot.pillars.day.status === 'resolved'
      ? snapshot.pillars.day.value.stem.value : null,
    annualPillarLabel: annual.annualPillarLabel,
    annualStemTenGod: annual.annualStemTenGod,
    monthlyPhases: facts.segments.map(segment => ({
      segmentId: segment.segmentId,
      pillarLabel: segment.monthlyPillar.stem + segment.monthlyPillar.branch,
      monthlyStemTenGod: segment.monthlyStemTenGod,
      startsAt: segment.startsAt,
      endsAt: segment.endsAt,
    })),
    sourceFactPaths: [
      'pillars.day.value.stem.value', 'derivedFacts.dayMaster.value',
      'temporal.annualPillar', 'temporal.annualStemTenGod',
      'temporal.segmentsById.before_jeol.monthlyPillar',
      'temporal.segmentsById.before_jeol.monthlyStemTenGod',
      'temporal.segmentsById.after_jeol.monthlyPillar',
      'temporal.segmentsById.after_jeol.monthlyStemTenGod',
      'temporal.jeolBoundary.at',
    ],
    interpretationAuthorityGranted: false as const,
  };

  const periodComparison =
    String(annual.targetYear) + '년 전체 미리보기는 ' + annual.annualStemTenGod +
    '을(를) 기준으로 읽습니다. ' + String(monthly.targetMonth) + '월은 ' +
    phase('before_jeol', '절입 전') + ', ' +
    phase('after_jeol', '절입 이후') + '. ' +
    '이는 서로 다른 기간의 연구 해석 후보를 나란히 읽는 안내이며, 한쪽 결과로 다른 기간의 사건을 예측하지 않습니다.';

  const zipingMonthCommand = buildZipingMonthCommandPrerequisites(snapshot);
  const zipingRescueDirection = buildZipingRescueDirectionReview(
    snapshot,zipingMonthCommand,annualFacts,facts,conditionalComposition,
  );
  const zipingRescueQualification = qualifyZipingRescueAgainstR133(
    snapshot,zipingRescueDirection,conditionalComposition,
  );
  const baseReport: Omit<GeneralAnnualMonthlyExplorationReport, 't9EvidenceLinks'> = {
    version: GENERAL_ANNUAL_MONTHLY_EXPLORATION_VERSION,
    mode: 'internal_exploration', status: 'not_official_reading',
    researchOnly: true, usefulComplete: false, mayPublish: false, maySell: false,
    snapshotId: snapshot.snapshotId, calculationHash: snapshot.calculationHash,
    targetYear: monthly.targetYear, targetMonth: monthly.targetMonth,
    annual, monthly, periodComparison, observedStructuralContext,
    conditionalComposition, zipingAnnualDirection,
    zipingMonthCommand, zipingRescueDirection, zipingRescueQualification,
    annualReference, referenceReading,
    caveats: [
      '올해는 서울 달력 연도(입춘 효력 연주가 아님), 이번 달은 실제 절입 시각으로 구분합니다.',
      '이 연결 화면은 별도 통합 운세 규칙이 아니라 기존 연운 연구 문구와 월운 T9 근거를 순서대로 보여줍니다.',
      '개인별 명식의 계산 사실 외에 특정 사건, 재물 규모, 건강 및 관계 결과를 예측하지 않습니다.',
      '내부 연구 미리보기이며 Official Reading, 공개 또는 판매 권한을 부여하지 않습니다.',
    ],
  };
  return {
    ...baseReport,
    t9EvidenceLinks: buildAnnualDayunExistingT9ClaimLinks(baseReport),
  };
}

const SEGMENTS = ['before_jeol', 'after_jeol'] as const satisfies readonly MonthlySegmentId[];
const SEGMENT_LABEL: Readonly<Record<MonthlySegmentId, string>> = {
  before_jeol: '절입 전', after_jeol: '절입 이후',
};
const PILLAR_LABEL: Readonly<Record<PillarSlot, string>> = {
  year: '연주', month: '월주', day: '일주', hour: '시주',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/gu, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!);
}
function kst(instant: string): string {
  const local = new Date(new Date(instant).getTime() + 9 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 16).replace('T', ' ') + ' KST';
}

function monthlyCard(section: GeneralMonthlyExplorationSection): string {
  const e = escapeHtml;
  return '<article class="reading-card">' +
    '<small>' + (section.kind === 'theme' ? '이 구간의 중심 관점' : '충 구조 관련 연구 해석 후보') + '</small>' +
    '<h4>' + e(section.title) + '</h4><p>' + e(section.text) + '</p>' +
    (section.observedClash && section.relatedPillar
      ? '<p>계산된 관계: 원국 ' + e(PILLAR_LABEL[section.relatedPillar]) +
        '의 ' + e(section.observedClash.natalBranch) + '와 이 월운의 ' +
        e(section.observedClash.monthlyBranch) +
        '가 충 관계입니다. 이 사실만으로 사건이나 길흉을 판정하지 않습니다.</p>'
      : '') +
    '<details><summary>이 풀이의 계산 근거와 출처</summary>' +
    '<p>기간: ' + e(kst(section.calculatedInterval.startsAt)) + '부터 ' +
      e(kst(section.calculatedInterval.endsAt)) + ' 전까지</p>' +
    '<p>십신: ' + e(section.tenGod) + ' / Claim: ' + e(section.claimId) + '</p>' +
    '<p>계산: ' + e(section.factPaths.join(' · ')) + '</p>' +
    '<p>규칙: ' + e(section.ruleIds.map((id,i) => id + '@' + section.ruleVersions[i]).join(' · ')) +
    ' / 방법: ' + e(section.methodologyId + '@' + section.methodologyVersion) + '</p>' +
    '<p>출처: ' + e(section.sourceIds.join(' · ')) + '</p></details></article>';
}

/** Consumer-readable internal HTML; all interpretive copy is pre-existing profile text. */
export function renderGeneralAnnualMonthlyExplorationHtml(
  report: GeneralAnnualMonthlyExplorationReport,
): string {
  const e = escapeHtml;
  const conditional = report.conditionalComposition;
  const classicalDirection = report.zipingAnnualDirection;
  const monthCommand = report.zipingMonthCommand;
  const yin=monthCommand.exactYinMonthWitness;
  if(!yin.researchOnly || yin.generalizedMonthSelectorAuthorized ||
      yin.actualYongshinEstablished || yin.natalPatternEstablished ||
      yin.effectiveMonthlyQiSelectionEstablished || yin.mayIssueT8T9Claim ||
      yin.mayPublish || yin.maySell) {
    throw new TypeError('Exact Yin month source condition cannot become established Gyeokguk');
  }
  const yinSourceCard='<section id="ziping-yin-source-example" class="research-scope">'+
    '<h3>『자평진전』 인월(寅月) 본주·투출 사례 직접 대조</h3>'+
    '<p>'+e(yin.status==='bing_substitution_antecedent_matched'?
      '원문 조건인 인월·갑목 비투출·병화 투출이 정본 명식과 일치합니다. 원문은 이때 병화가 역할을 대신할 수 있다고 설명합니다.':
      yin.status==='jia_primary_transparent'?
        '인월에 원문 본주인 갑목이 투출해 있습니다. 병화 대체 사례의 갑목 비투출 조건은 성립하지 않습니다.':
        yin.status==='not_yin_month'?'인월이 아니므로 이 학교별 원문 사례를 적용하지 않습니다.':
        yin.status==='canonical_input_incomplete'||yin.status==='canonical_hidden_conflict'?
          '필수 천간 또는 지장간 근거가 불완전하거나 충돌하여 이 사례를 판정하지 않습니다.':
          '인월이나 원문의 갑목 비투출·병화 투출 사례와 일치하지 않습니다.')+'</p>'+
    '<p>가시 갑목: '+e(yin.observedVisibleJiaPillars.join(' · ')||'없음 또는 미확정')+
    ' · 가시 병화: '+e(yin.observedVisibleBingPillars.join(' · ')||'없음 또는 미확정')+
    ' · 격국·용신 성립 및 실제 영향력은 미확정입니다.</p>'+
    '<details><summary>원문·계산 근거</summary><p>'+e(yin.sources.primaryId)+
    ' · '+e(yin.sources.substitutionId)+' · '+e(yin.evidencePaths.join(' · '))+
    '</p></details></section>';
  const rescue = report.zipingRescueDirection;
  const qualified = report.zipingRescueQualification;
  if (!qualified.researchOnly || qualified.snapshotId!==report.snapshotId ||
    qualified.calculationHash!==report.calculationHash ||
    qualified.settledRescueEffectAuthorized || qualified.settledCrossLayerDirectionAuthorized ||
    qualified.sealFormationClauseReview.patternEstablished ||
    qualified.sealFormationClauseReview.formationOrFailureEstablished ||
    qualified.sealFormationClauseReview.sourceClauseAsDirectFateClaimAuthorized ||
    qualified.sealFormationClauseReview.mayIssueT8T9Claim ||
    qualified.sealFormationClauseReview.clauses.some(c=>
      c.canAssertThisSourceClauseAsActualFormationOrFailure) ||
    qualified.t8T9ClaimAuthority || qualified.mayPublish || qualified.maySell ||
    qualified.natalCases.some(c=>c.monthPatternEstablished ||
      c.localRescueEffectEstablished || c.fullChartOutcomeEstablished ||
      c.canonicalOperandFunctionObservations.some(o=>
        o.actualClassicalRescueEffectAuthorized) ||
      c.observedAlternativeAndContaminationScenarios.some(s=>
        s.sourceEffectEstablished || s.globalPrecedenceAuthorized)) ||
    qualified.groupedDayunCorrespondences.some(g=>
      !g.sourceAntecedentCorrespondenceEstablished ||
      g.settlementAndFortuneEstablished || g.annualMonthlyMeaningAuthorized ||
      g.sealFormationFailureAntecedents.some(c=>
        c.canAssertThisSourceClauseAsActualFormationOrFailure) ||
      g.canonicalOperandFunctionObservations.some(o=>
        o.actualClassicalRescueEffectAuthorized)) ||
    qualified.periodGates.some(p=>p.qualifiedSourceDirectionEstablished ||
      p.personalLuckOrEventAuthorized ||
      p.dayunNatalStemCombinationCandidates.some(c=>c.effectivenessEstablished))) {
    throw new TypeError('R133 source-qualified rescue cannot be promoted to actual settled fate');
  }
  const directionChain=qualified.sealFormationClauseReview.structuralKillSealWealthChain;
  if(directionChain.snapshotId!==report.snapshotId ||
    directionChain.calculationHash!==report.calculationHash ||
    directionChain.actualGenerationOrDestructionEffectEstablished ||
    directionChain.actualSealPatternOrSuccessFailureEstablished ||
    directionChain.canonicalRootStrengthEstablished ||
    directionChain.annualMonthlyFortuneAuthorized ||
    directionChain.mayIssueT8T9Claim || directionChain.mayPublish ||
    directionChain.maySell ||
    directionChain.relations.some(r=>r.effectiveActionEstablished) ||
    directionChain.monthHiddenSealActors.some(a=>
      a.effectiveMonthCommandOrRootEstablished)){
    throw new TypeError('R049 structural elemental directions cannot become effective fate');
  }
  const chainSummary=directionChain.status==='literal_three_direction_topology_observed'?
    '칠살이 월지 지장간의 인성 원소를 생하고, 재성이 같은 인성 원소를 제어하며, 재성이 칠살 원소를 생하는 세 방향을 모두 정본 계산으로 확인했습니다.' :
    directionChain.status==='required_kill_stem_not_exposed'?
      '칠살 투간이 없어 이 원문의 透煞–透財 결합 경로는 해당 명식에 적용할 수 없습니다.' :
    directionChain.status==='required_wealth_stem_not_exposed'?
      '재성 투간이 없어 이 원문의 透煞–透財 결합 경로는 해당 명식에 적용할 수 없습니다.' :
    directionChain.status==='both_required_stems_not_exposed'?
      '칠살과 재성 모두 투간이 없어 이 원문 결합 경로는 적용할 수 없습니다.' :
      '월령 인성 또는 정본 천간·지장간 조건이 완비되지 않아 이 경로의 적용 여부를 판정하지 않습니다.';
  const r133Cards = '<section id="ziping-r133-source-qualification" class="research-scope">'+
    '<h3>원국 구응·대기 반례와 대운 조건의 성립 검토</h3>'+
    (qualified.natalCases.length ? qualified.natalCases.map(c=>
      '<article class="reading-card"><p>고전 조건: '+e(c.sourceCaseId)+
      ' · 실제 보호 작용은 미확정</p>' +
      (c.observedAlternativeAndContaminationScenarios.length ?
        c.observedAlternativeAndContaminationScenarios.map(s=>
          '<p>'+e(s.koreanExplanation)+' (원문: '+e(s.sourceClause)+')</p>').join('') :
        '<p>이번 관측 천간에서는 해당 사례에 연결된 다른 R133 경로가 발견되지 않았습니다. 다른 반례가 없다는 뜻은 아닙니다.</p>')+
      '<details><summary>미확정 근거와 원문</summary><p>'+e(c.openPredicates.join(' · '))+
      ' · '+e(c.sourceRefs.join(' · '))+'</p></details></article>').join('') :
      '<p>해당 원국에서 선택한 원문 구응의 가시 조건이 나타나지 않았습니다.</p>')+
    qualified.groupedDayunCorrespondences.map(g=>
      '<article class="reading-card"><p>고전 대운 대응 · '+e(g.caseId)+
      ' · 정본 대운 시작 '+e(g.dayunStartLocalDateTime)+' (조회 월 절입 '+
      g.observedMonthSlices.length+'개 구간 중복 제거)</p>'+
      '<p>'+e(g.classicalConditionalExplanation)+'</p>'+
      '<p>칠살·재성·인성의 생극 방향: '+e(chainSummary)+'</p>'+
      (directionChain.sourceAntecedentVisibleCorrespondenceEstablished?
        '<p>원문과 정본 구조 대조: '+
        e(directionChain.relations.map(r=>
          r.from.stem+'('+r.from.pillar+') → '+r.to.stem+
          (r.to.hiddenMembershipOnly?'(월지 지장간 소속)':'('+r.to.pillar+')')+
          ' · '+(r.relation==='wealth_controls_month_hidden_seal'?
            '재극인':r.relation==='kill_generates_month_hidden_seal'?
            '살생인':'재생살(정본 오행 관계)')).join(' / '))+'</p>':
        '')+
      '<p>이는 정본 오행의 구조적 방향이며, 지장간 인성의 투출·통근 효과나 실제 구응의 성패를 판정한 결과가 아닙니다.</p>'+
      (g.sealFormationFailureAntecedents.length?
        '<p>R024 성격·파격 원문 조건 분해 (최종 판정 아님)</p>'+
        g.sealFormationFailureAntecedents.filter(c=>[
          'R024:strong-body-heavy-seal-exposes-kill',
          'R024:light-seal-meets-wealth',
          'R024:kill-generates-seal-then-wealth-breaks-seal',
        ].includes(c.sourceId)).map(c=>
          '<p>'+e(c.sourceRole==='SUCCESS'?'성격 원문':
            c.sourceRole==='FAILURE'?'파격 원문':'성중유패 원문')+
          ' · '+e(c.sourcePhrase)+' : '+e(
            c.state==='literal_required_transparency_absent'?
              '필수 투간 조건 불충족 — 해당 원문 경로는 이 명식에서 재현 불가':
            c.state==='observable_conditions_present_effect_unresolved'?
              '가시 천간 조건 관측 — 효력/강약 조건은 미확정':
            c.state==='other_necessary_conditions_not_proven'?
              '필요한 요소의 가시 관측 부족 — 지장간 등 별도 자료 확인 필요':
              '정본 입력 불완전')+'</p>').join('') : '')+
      '<p>'+e(g.methodDisposition==='competing_natal_source_path_observed'?
        '같은 원국에 다른 고전 대기·구응 경로가 관측되어 실제 보호 효력은 미확정입니다.':
        g.methodDisposition==='dayun_interaction_requires_effect_resolution'?
        '대운의 합충 간섭 후보가 존재하여 실제 보호 효력은 별도 판정이 필요합니다.':
        '등록된 경쟁 경로 또는 대운 간섭 후보는 이번 관측에서 발견되지 않았지만 실제 보호 효력의 성립을 뜻하지는 않습니다.')+'</p>'+
      '<p>고전 경쟁 조문 '+g.competingNatalSourceIds.length+
      '개 · 대운간 천간오합 후보 '+g.dayunStemCombinationCandidates.length+
      '개 · 대운 지지 관계 '+e(g.anyDayunBranchClashOrSixCombinationObserved?'관측':'선택 범위에서는 미관측')+
      ' · 중첩 '+e(g.sameBranchClashAndSixCombinationOverlapObserved?'관측':'미관측')+'</p>'+
      '<p>정본 원국 천간 상호작용: '+e(g.canonicalOperandFunctionObservations.map(o=>
        (o.operand==='protection'?'보호 요소 ':'간섭 요소 ')+o.pillar+' · '+
        (o.status==='canonically_impaired'?'기존 오합 계산상 손상':
        o.status==='canonically_constrained'?'기존 오합 계산상 제약':
        o.status==='no_scoped_settlement_record'?'해당 오합 기능판정 기록 없음':
        '정본 오합 기능판정 미확정')).join(' / ')||'이 사례의 원국 간섭 원소 미관측')+
      '</p><details><summary>미해결 고전 효과 조건과 근거</summary><p>'+
      e(g.missingMethodPredicates.join(' · '))+' · '+e(g.exactSourceClause)+
      '</p></details></article>').join('')+
    '<p>기존 R133 고전 원문·반례를 사용했으며 대운 조건 일치는 효력 확정이 아닙니다. '+
    '출처: '+e(qualified.sourceId)+'</p></section>';
  if (!rescue.researchOnly || rescue.snapshotId!==report.snapshotId ||
      rescue.calculationHash!==report.calculationHash ||
      rescue.monthCommandPatternConfirmed || rescue.effectiveProtectionConfirmed ||
      rescue.allChartSuccessFailureResolved || rescue.dayunOutcomePredictionAuthorized ||
      rescue.annualMonthlyExtensionAuthorized || rescue.mayIssueT8T9Claim ||
      rescue.mayPublish || rescue.maySell ||
      rescue.candidates.some(c=>c.monthCommandPatternConfirmed ||
        c.effectiveProtectionConfirmed || c.successFailureSettled) ||
      rescue.periods.some(p=>p.annualMonthlyExtensionAuthorized ||
        p.dayunConditionalCases.some(c=>c.effectiveFortuneAuthorized))) {
    throw new TypeError('ZiPing source-scoped rescue cannot be promoted to predictive T8/T9 meaning');
  }
  const rescueCards = '<section id="ziping-rescue-direction" class="research-scope">' +
    '<h3>『자평진전』 원국 구응과 실제 대운간 대조 (고전 조건부)</h3>' +
    '<p>원국의 월지 십신 표기만으로 격국 성립을 단정하지 않습니다. 고전에 적힌 성패·구응의 부분 조건과, 같은 명식의 실제 10년 대운 구간을 분리해 대조합니다.</p>' +
    (rescue.candidates.length ? rescue.candidates.map(c=>
      '<article class="reading-card"><p>'+e(c.conditionalMeaning)+'</p>'+
      '<p>관측된 원국 조건: '+e(c.caseId)+' · 간섭 '+e(c.interferingPillars.join('·'))+
      ' · 대응 '+e(c.protectingPillars.join('·')||'투출 확인 안 됨')+
      ' · 상태 '+e(c.protectingPillars.length?'대응 요소 투출 관측':'대응 투출 미관측 (효력 부재 증명 아님)')+'</p>'+
      '<details><summary>원문·정본 근거</summary><p>'+e(c.classicalClause)+' · '+e(c.evidencePaths.join(' · '))+'</p></details></article>'
    ).join(''):'<p>이 원국에 관측된 세 가지 고전 구응 사례의 가시 조건은 없습니다. 해당 격국이 없다는 판정은 아닙니다.</p>') +
    rescue.periods.map(p=>'<article class="reading-card"><p>실제 대운 비교 구간: '+
      e(kst(p.startsAt))+' ~ '+e(kst(p.endsAtExclusive))+' 전'+
      ' · 대운간 '+e(p.dayunStem??'미확정')+
      ' ('+e(p.dayunStemTenGod??'미확정')+')</p>'+
      (p.dayunConditionalCases.length?p.dayunConditionalCases.map(c=>
        '<p>'+e(c.caseId)+' : '+e(c.direction===
          'source_describes_protective_dayun_if_premises_hold'?
          '고전의 보호 운간 조건과 일치(효력·최종 길흉 미확정)':
          c.direction==='source_requires_natal_protector'?
            '대운간은 원문 보호 계열이나 원국 대응 투출은 미확정':
            '고전의 보호 운간과 문자상 일치하지 않음')+
          ' · 원문 '+e(c.classicalClause)+'</p>'
      ).join(''):'<p>해당 월지 조건에서 대운 방향까지 잇는 선택 고전 사례는 없습니다.</p>')+
      '<p>같은 구간 연간 십신 '+e(p.annualStemTenGod)+
      ' · 월간 십신 '+e(p.monthlyStemTenGod)+
      '. 연운·월운에 대운의 길흉을 자동 전이하지 않습니다.</p></article>').join('')+
    '<p>출처: '+e(rescue.source.successFailureRescue)+' · '+e(rescue.source.dayunDirection)+
    '. 현대 사건 예측을 검증한 결과가 아니며 새 T8/T9 Claim을 발행하지 않습니다.</p></section>';
  if (!monthCommand.researchOnly || monthCommand.monthCommandUsefulDeityEstablished ||
      monthCommand.patternEstablished || monthCommand.successFailureRescueEstablished ||
      monthCommand.strengthOrRootEffectEstablished || monthCommand.temporalDirectionAuthorized ||
      monthCommand.mayIssueT8T9Claim || monthCommand.mayPublish || monthCommand.maySell) {
    throw new TypeError('ZiPing monthly command cannot authorize settled pattern or temporal forecast');
  }
  const monthCommandCard = '<section id="ziping-month-command" class="research-scope">' +
    '<h3>『자평진전』 월령 취용 선행 조건 (연구)</h3>' +
    '<p>원국 월지 ' + e(monthCommand.monthBranch ?? '미확정') +
    ' · 일간 ' + e(monthCommand.dayStem ?? '미확정') +
    ' · 기존 월지 십신 표기 ' + e(monthCommand.monthBranchTenGod ?? '미확정') + '</p>' +
    '<p>월지 지장간의 투출 관측: ' + e(monthCommand.hiddenStemCandidates.map(x=>
      x.stem + ' (' + (x.visibleAt.join(' · ') || '가시 천간 없음') + ')').join(' / ') || '미확정') + '</p>' +
    (monthCommand.monthPeerExceptionRequiresOtherPillars ?
      '<p>비겁 월령은 다른 기둥의 취용 조건을 별도 확인해야 합니다.</p>' : '') +
    '<p>상태: ' + e(monthCommand.status === 'prerequisites_observed' ?
      '월령 선행 조건 관측(격국·용신 미확정)' : monthCommand.status === 'canonical_conflict' ?
        '정본 월지·지장간 충돌: 판정 보류' : '선행 입력 불충분: 판정 보류') +
    ' · 부족하거나 충돌한 항목: ' +
      e(monthCommand.unresolved.join(' / ') || '없음') + '</p>' +
    '<p>이는 월령·지장간·투출의 선행 관측이며 격국 성패, 용신, 합화 효력, 길흉 판정은 미확정입니다.</p>' +
    '<details><summary>원문과 정본 근거</summary><p>' +
      e(monthCommand.source.original) + ' · ' + e(monthCommand.source.rescue) +
      ' · ' + e(monthCommand.sourceFactPaths.join(' · ')) + '</p></details></section>';
  if(!classicalDirection.researchOnly || classicalDirection.generalizedDirectionAuthorized ||
      classicalDirection.eventsOrOutcomesAuthorized || classicalDirection.mayIssueT8T9Claim ||
      classicalDirection.mayPublish || classicalDirection.maySell ||
      classicalDirection.witnesses.some(w=>!w.classicalInterpretationOnly ||
        w.scientificallyValidatedEventPrediction || w.mayIssueT8T9Claim ||
        w.mayPublish || w.maySell)) {
    throw new TypeError('Ziping traditional direction example cannot issue a T8/T9 event forecast');
  }
  const classicalDirectionCards =
    '<section id="ziping-classical-annual-direction" class="research-scope">' +
    '<h3>『자평진전』 원문 운의 방향: 성립 조건별 대조 (연구)</h3>' +
    '<p>이 설명은 고전에 명시된 조건과 운간이 일치한 경우의 전통적 비교입니다. '+
    '명식 전체의 격국·용신 및 사건 결과를 검증한 개인 길흉 예측이 아닙니다.</p>'+
    (classicalDirection.witnesses.length?
      classicalDirection.witnesses.map(w=>'<article class="reading-card"><p>'+
        e(w.conditionalExplanation)+'</p><p>원문 사례: '+e(w.sourceCaseId)+
        ' · 원국 근거: '+e(w.natalFactPaths.join(' · '))+
        ' · 운간: '+e(w.targetAnnualStem)+'</p></article>').join(''):
      '<p>이번 명식·연운간에 그대로 대응하는 고전 예시가 없습니다. '+
      '원문 예시에 없다는 이유로 운세가 좋거나 나쁘다고 판정하지 않습니다.</p>')+
    '<p>원문: '+e(classicalDirection.source.original)+
    ' · 주석: '+e(classicalDirection.source.comparison)+'</p></section>';
  if (conditional.snapshotId !== report.snapshotId ||
      conditional.calculationHash !== report.calculationHash ||
      conditional.interpretationAuthorityGranted ||
      conditional.mayPublish || conditional.maySell) {
    throw new TypeError('A calculated composition cannot promote research interpretation authority');
  }
  const linkedT9Cards = report.t9EvidenceLinks.existingT9ClaimLinks.map(link =>
    '<article class="reading-card"><small>기존 T9 Claim과 조건부 계산 근거 연결 · 해석 권한 없음</small>' +
    '<p>' + e(link.koreanExplanation) + '</p>' +
    '<details><summary>원본 T9 Claim 출처·연구 조건</summary><p>기존 Claim: ' +
    e(link.existingT9ClaimId ?? '없음') + ' · 방법론: ' +
    e(link.existingT9MethodologyId === null ? '미확정' :
      link.existingT9MethodologyId + '@' + link.existingT9MethodologyVersion) +
    '</p><p>원본 규칙: ' +
    e(link.existingT9RuleIds.map((id,i)=>id+'@'+link.existingT9RuleVersions[i]).join(' · ')) +
    '</p><p>확인된 전제: 원국 일간 ' +
    e(link.premiseAssessment.natalDayMasterFact === 'resolved' ? '확정' : '미확정') +
    ' · 대운 구간 ' +
    e(link.premiseAssessment.dayunIntervalFact === 'resolved' ? '확정' : '미확정') +
    ' · 기존 T9 ' +
    e(link.premiseAssessment.originalMonthlyT9 === 'matched' ? '일치' : '없음') +
    '</p><p>종합해석 전제: 학파별 원국 기준 미확립 · 결합 의미 출처 미확립</p>' +
    '<p>원본 출처: ' +
    e(link.existingT9SourceIds.join(' · ')) + '</p><p>R153 요구조건: ' +
    e(link.sourceMethodPrerequisites.join(' · ')) +
    '</p></details></article>'
  ).join('');
  const conditionalCards = conditional.slices.map(slice =>
    '<article class="reading-card"><small>조건부 관계 사실 · 미검증 운세 의미</small>' +
    '<h4>' + e(slice.segmentId === 'before_jeol' ? '절입 전' : '절입 후') +
    ' 관계 확인</h4><p>' + e(slice.koreanExplanation) + '</p>' +
    '<details><summary>실제 계산 구간 및 전통 자료</summary><p>' +
    e(kst(slice.startsAt)) + '부터 ' + e(kst(slice.endsAtExclusive)) +
    ' 전까지 · 대운 지지: ' + e(slice.dayunBranch ?? '미확정') +
    '</p><p>연구 자료: ' + e(conditional.source.study) +
    '</p></details></article>'
  ).join('');
  const ziping = conditional.zipingNatalQualification;
  if (!ziping.researchOnly || ziping.generalizedPositiveCombinationResolverAuthorized ||
      ziping.effectiveRootResolverAuthorized || ziping.crossLayerPriorityAuthorized ||
      ziping.T8T9InterpretationClaimAuthorized || ziping.mayPublish || ziping.maySell ||
      ziping.qualifications.length !== conditional.lee2026NatalStructure.natalStemCandidates.length ||
      ziping.qualifications.some(q => q.rootEffectQualified || q.transformationQualified ||
        q.fortuneOrLifeOutcomeAuthorized ||
        q.exactSourceNegativeConditionMatched !==
          (q.disposition === 'explicit_ajiaji_intervening_geng_obstruction'))) {
    throw new TypeError('ZiPing school example cannot authorize general combination or luck Claim');
  }
  const lee = conditional.lee2026NatalStructure;
  if (!lee.researchOnly || lee.combinationEstablishmentMethodQualified ||
      lee.rootEffectMethodQualified || lee.annualMonthlySemanticAuthority ||
      lee.natalStemCandidates.some(item=>item.transformationEstablished ||
        item.effectiveRootEstablished || item.competitionEffectEstablished ||
        item.distanceEffectEstablished) ||
      conditional.slices.some(slice=>slice.unresolvedClashCombinationOverlaps.some(item=>
        item.combinationNeutralizesClashEstablished ||
        item.clashCancelsCombinationEstablished || item.resultOrEventEstablished))) {
    throw new TypeError('Lee2026 observations cannot authorize root, transformation or temporal outcomes');
  }
  const leeCandidateCards = lee.natalStemCandidates.map(item =>
    '<article class="reading-card"><p>원국 ' +
    item.participants.map(x=>e(x.pillar+'간 '+x.stem)).join(' · ') +
    ' 천간오합 후보가 계산됐습니다. 합화 성립 여부는 미확정입니다.</p>' +
    '<p>사이에 놓인 기둥: ' + e(item.interveningPillars.join(' · ')||'없음') +
    ' · 같은 천간의 추가 결합 후보: ' +
    e(item.sameStemCompetingPillars.join(' · ')||'없음') + '</p>' +
    '<p>지장간에 해당 천간이 존재하는 위치: ' +
    e(item.hiddenStemMembership.map(root=>root.stemPillar+'간 '+
      root.hiddenStem+' ↔ '+root.branchPillar+'지').join(' · ')||'확인되지 않음') +
    '. 이는 지장간 소속 관측이며 통근의 효력 판정이 아닙니다.</p>' +
    '<details><summary>원본 위치·방법론</summary><p>' +
    e(item.sourceFactPaths.join(' · ')) + '</p></details></article>'
  ).join('');
  const leeOverlapCards = conditional.slices.flatMap(slice=>
    slice.unresolvedClashCombinationOverlaps.map(item =>
      '<article class="reading-card"><p>' +
      e(slice.segmentId+' / '+item.participant.layer+' '+
        (item.participant.pillar??'')+' '+item.participant.branch) +
      ' 지지는 같은 구간에서 충 ' + item.clashWith.length +
      '건·육합 ' + item.sixCombinationWith.length +
      '건에 동시에 참여합니다.</p><p>관계의 우선순위, 상쇄, 합화, 길흉은 판정하지 않습니다.</p>' +
      '<p>기간: ' + e(kst(slice.startsAt)) + ' ~ '+e(kst(slice.endsAtExclusive)) +
      ' 전 · 근거: '+e(item.sourceIds.join(' · '))+'</p></article>'
    )).join('');
  const zipingCards = ziping.qualifications.map(q=>
    '<article class="reading-card"><p>원국 천간 후보 ' +
    e(q.participantPillars.join('·')+' / '+q.participantStems.join('·'))+
    ': '+e(q.disposition==='explicit_ajiaji_intervening_geng_obstruction'
      ? '『자평진전』의 갑·기 사이 경간 개입 불합 반례와 동일한 배치가 관측됩니다.'
      : q.disposition==='incomplete_intervening_pillar_evidence'
        ? '두 천간 사이 미확정 기둥이 있어 불합 반례 일치 여부를 보류합니다.'
        : '해당 고전의 갑·기 사이 경간 개입 반례에 해당하지 않습니다. 합의 성립은 별도 판단입니다.')+
    '</p><p>지장간 소속: '+
    e(q.rawHiddenStemMembershipStatus==='matched'?'일치 위치 관측':
      q.rawHiddenStemMembershipStatus==='incomplete'?'미확정 기둥 존재':
        '확정된 기둥에서 일치 미관측')+
    ' · 통근의 효력과 합화 결과는 판정하지 않습니다.</p>'+
    '<p>원문 반례 조건 계산 경로: '+e(q.evidencePaths.join(' · '))+
    '</p><p>자료: '+e(ziping.source.original)+'</p></article>'
  ).join('');
  const leeResearchCards = '<section id="lee2026-structure-facts">' +
    '<h3>이재승(2026) 원문 조건: 천간오합·지장간·합충 중첩 (연구 사실)</h3>' +
    '<p>정확한 간지 관계와 소속만 관측합니다. 합화 성립/불성립·통근 효력·강약·운세 결론은 미확정입니다.</p>' +
    '<p>원국 미확정 기둥: ' + e(lee.natalUnavailablePillars.join(' · ')||'없음') +
    ' · 지장간 미확정 기둥: ' +e(lee.hiddenStemUnavailablePillars.join(' · ')||'없음')+
    '</p>' +
    (leeCandidateCards||'<p>해당 원국에서 확인된 천간오합 후보는 없습니다. 미확정 기둥은 부재 증명이 아닙니다.</p>') +
    (leeOverlapCards||'<p>이 조회월의 관측 구간에는 같은 지지의 충·육합 중첩이 확인되지 않았습니다.</p>') +
    '<h4>『자평진전』 학파 전용 합불합 반례</h4>'+
    '<p>경간 개입 반례 일치는 해당 원문의 제한된 사례 판정입니다. 반례가 없어도 합화 성립이 입증된 것은 아닙니다.</p>'+
    zipingCards +
    '<p>근거: '+e(lee.source.paper)+' · '+e(lee.source.hiddenMembership)+'</p></section>';
  const structural = report.observedStructuralContext;
  const dayStem = structural.natalDayStem ?? '미확정';
  const yearFacts = '원국 일간 ' + dayStem + ' · 서울 달력연도 표시용 간지 ' +
    structural.annualPillarLabel + ' · 해당 연간 천간과 일간의 십신 관계 ' +
    structural.annualStemTenGod + '. 이는 계산된 관계 식별이며 운세 결론이 아닙니다.';
  const monthlyFacts = structural.monthlyPhases.map(phase =>
    '<p class="muted">' + (phase.segmentId === 'before_jeol' ? '절입 전' : '절입 후') +
    ' 월주 ' + e(phase.pillarLabel) + ' · 월간과 일간의 십신 관계 ' +
    e(phase.monthlyStemTenGod) + ' (' + e(kst(phase.startsAt)) + ' ~ ' +
    e(kst(phase.endsAt)) + ' 전). 구조 사실이며 추가 운세 해석이 아닙니다.</p>'
  ).join('');
  const annual = report.annual.sections.map(section =>
    '<article class="reading-card"><small>' +
    (section.kind === 'core' ? '올해의 중심 연구 관점' : '충 구조 관련 미검증 연운 가설') +
    '</small><h3>' + e(section.title) + '</h3><p>' + e(section.text) + '</p>' +
    '<p class="muted">위 연운 해석은 내부 정책으로 작성한 검증 전 연구 가설입니다. 고전 원문의 해당 현대적 의미가 확인된 결론은 아닙니다.</p>' +
    (section.observedClash && section.relatedPillar
      ? '<p>계산된 관계: 원국 ' + e(PILLAR_LABEL[section.relatedPillar]) +
        '의 ' + e(section.observedClash.natalBranch) + '와 이 연간의 ' +
        e(section.observedClash.annualBranch) +
        '가 충 관계입니다. 이 사실만으로 사건이나 길흉을 판정하지 않습니다.</p>'
      : '') +
    '<details><summary>올해 문구의 계산 근거와 연구 출처</summary>' +
    '<p>해석 범위: 내부 연구 프로필 후보(Official Claim 실행 또는 승인 아님)</p>' +
    '<p>문구 프로필: ' + e(section.researchProfileId) + '</p>' +
    '<p>후보 Claim 유형: ' + e(section.candidateClaimType) + '</p>' +
    '<p>계산 경로: ' + e(section.calculationFactPaths.join(' · ')) + '</p>' +
    '<p>연구 방법론: ' + e(section.methodologyId) + '</p>' +
    '<p>출처: ' + e(section.policySourceId) + ' (명하 내부 연구 정책, 독립 고전 근거 아님)</p>' +
    '</details></article>',
  ).join('\n');
  const selected = report.referenceReading;
  const currentLink = report.t9EvidenceLinks.referenceEvidenceFocus;
  const active = currentLink.activeLink;
  const at = Date.parse(selected.referenceDateTime);
  if (currentLink.referenceDateTime !== selected.referenceDateTime ||
      currentLink.state !== selected.state ||
      currentLink.segmentId !== (selected.segmentId ?? null) ||
      (selected.state === 'outside_target_month' && active !== null) ||
      (selected.state !== 'outside_target_month' &&
        (!active || !(Date.parse(active.startsAt) <= at &&
          at < Date.parse(active.endsAtExclusive)) ||
         active.segmentId !== selected.segmentId ||
         active.existingT9ClaimId !== (selected.theme?.claimId ?? null)))) {
    throw new TypeError('Current monthly HTML cannot display evidence for another Jeol or Dayun interval.');
  }
  const currentConditionalFact = selected.state === 'in_period' && active
    ? '<div class="current-conditional-evidence"><h3>이 조회 시각의 조건부 계산 근거 (운세 예측 아님)</h3>' +
      '<p>' + e(active.koreanExplanation) + '</p><p class="muted">대운·세운 관측 구간: ' +
      e(kst(active.startsAt)) + '부터 ' + e(kst(active.endsAtExclusive)) +
      ' 전까지. 다른 구간의 근거를 현재 풀이로 적용하지 않습니다.</p></div>'
    : '';
  const annualAt = report.annualReference;
  if (annualAt.referenceDateTime !== selected.referenceDateTime ||
      annualAt.civilYearAtReference !==
        new Date(Date.parse(selected.referenceDateTime) + 9 * 60 * 60 * 1000).getUTCFullYear() ||
      (annualAt.state === 'in_target_civil_year') !==
        (annualAt.civilYearAtReference === report.targetYear)) {
    throw new TypeError('Annual/monthly HTML requires matching civil-year reference context.');
  }
  const annualContext = annualAt.state === 'in_target_civil_year'
    ? '조회 시각 ' + kst(annualAt.referenceDateTime) + '은 서울 달력 ' +
      report.targetYear + '년에 속합니다. 이 연운은 해당 선택 연도의 연구용 풀이입니다.'
    : '조회 시각 ' + kst(annualAt.referenceDateTime) + '은 서울 달력 ' +
      annualAt.civilYearAtReference + '년입니다. 아래 ' + report.targetYear +
      '년 연운은 현재 연도에 적용되는 풀이가 아니라 선택한 연도의 연구 비교 자료입니다.';
  const focus = selected.state === 'in_period' && selected.theme !== undefined
    ? '<p class="muted">해당 절입 구간: ' + e(SEGMENT_LABEL[selected.segmentId!]) +
      ' · ' + e(kst(selected.theme.calculatedInterval.startsAt)) + '부터 ' +
      e(kst(selected.theme.calculatedInterval.endsAt)) + ' 전까지</p>' +
      monthlyCard(selected.theme)
    : selected.state === 'insufficient_evidence'
      ? '<p>이 조회 시각에 적용되는 ' + e(SEGMENT_LABEL[selected.segmentId!]) +
        ' 구간의 개인별 연구 해석 근거는 아직 충분하지 않습니다.</p>'
      : '<p>조회 기준 시각이 선택한 ' + report.targetYear + '년 ' +
        report.targetMonth + '월 밖에 있어 현재 적용 구간을 정하지 않았습니다. ' +
        '아래의 월별 두 구간을 비교할 수 있습니다.</p>';
  const monthly = SEGMENTS.map(id => {
    const sections = report.monthly.sections.filter(section => section.segmentId === id);
    const interval = sections[0]?.calculatedInterval;
    const visiblePeriod = interval === undefined ? '' :
      '<p class="muted">실제 계산 적용 기간: ' +
      escapeHtml(kst(interval.startsAt)) + '부터 ' +
      escapeHtml(kst(interval.endsAt)) + ' 전까지</p>';
    return '<section class="phase" id="phase-' + id + '"><h3>' +
      SEGMENT_LABEL[id] + (selected.segmentId === id ? ' · 조회 시각 구간' : '') +
      '</h3>' +
      visiblePeriod +
      (sections.length === 0
        ? '<p>이 구간의 해석 근거가 충분하지 않습니다.</p>'
        : sections.map(monthlyCard).join('\n')) + '</section>';
  }).join('\n');
  const caveats = [
    ...report.annual.caveats, ...report.monthly.missing,
    ...report.monthly.caveats, ...report.caveats,
  ].map(s => '<li>' + e(s) + '</li>').join('\n');
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + report.targetYear + '년에서 ' + report.targetMonth + '월로 · 명하 내부 미리보기</title>' +
    '<style>' +
    "body{margin:0;background:#f6f2eb;color:#272925;font-family:system-ui,'Malgun Gothic',sans-serif;line-height:1.7}" +
    'main{max-width:850px;margin:auto;padding:28px 20px 72px}' +
    'header{background:#233b3c;color:white;padding:28px;border-radius:20px}' +
    'h1{margin:8px 0}.lead{max-width:760px}nav{display:flex;gap:20px;margin:18px 0 30px}' +
    'nav a{color:#235c65;font-weight:bold}.reading-card{background:#fff;border:1px solid #e4dfd6;border-radius:16px;padding:20px 24px;margin:12px 0}' +
    '.reading-card small{color:#8e6337;font-weight:bold}.reading-card h3,.reading-card h4{margin:8px 0}' +
    '.phase{padding-top:8px}.phase h3{font-size:20px}.muted{font-size:13px;color:#64625f}' +
    '.current-reading{background:#e9f2ed;border-radius:16px;padding:16px 20px;margin-top:22px}' +
    'details{font-size:12px;overflow-wrap:anywhere;color:#625d58}' +
    'aside{background:#eae5dc;border-radius:14px;padding:20px;margin-top:26px;font-size:13px}' +
    '</style></head><body><main><header><small>MYEONGHA · INTERNAL RESEARCH ONLY</small>' +
    '<h1>' + report.targetYear + '년 전체 흐름 → ' + report.targetMonth + '월의 흐름</h1>' +
    '<p class="lead">한 사람의 실제 명식에서 계산된 연간·월간 사실을, 각각 허용된 연구 해석 범위 안에서 함께 읽습니다.</p></header>' +
    '<nav aria-label="풀이 기간 바로가기"><a href="#year-reading">올해의 흐름</a>' +
    '<a href="#monthly-reading">' + report.targetMonth + '월 절입 전·후</a>' +
    '<a href="#reference-month-reading">조회 시각의 풀이</a></nav>' +
    '<section class="current-reading" id="reference-month-reading">' +
    '<h2>조회 시각에 해당하는 이번 달의 풀이</h2>' +
    '<p class="muted">조회 기준: ' + e(kst(selected.referenceDateTime)) +
    ' · 연구용 월별 적용 범위만 안내합니다.</p>' + focus +
    currentConditionalFact + '</section>' +
    '<section id="year-reading"><h2>' + e(report.annual.headline) + '</h2>' +
    '<p class="muted" id="reference-year-context">' + e(annualContext) + '</p>' +
    '<p class="muted">' + e(yearFacts) + '</p>' + annual + '</section>' +
    '<section id="monthly-reading"><h2>' + e(report.monthly.headline) + '</h2>' +
    '<p>' + e(report.periodComparison) + '</p>' +
    '<p class="muted">' + e(report.monthly.jeolBoundary.name) + ' 절입: ' +
    e(kst(report.monthly.jeolBoundary.at)) + '</p>' + monthlyFacts + monthly +
    '<h3>원국·대운·세운·월운의 조건부 구조 관계 (예측 아님)</h3>' +
    conditionalCards + monthCommandCard + yinSourceCard + rescueCards + r133Cards + classicalDirectionCards + leeResearchCards +
    '<h3>기존 월운 T9 Claim과 계산 근거 대조 (새 해석 아님)</h3>' +
    linkedT9Cards + '</section>' +
    '<aside><strong>해석 범위와 아직 모르는 부분</strong><ul>' + caveats + '</ul></aside>' +
    '</main></body></html>';
}
