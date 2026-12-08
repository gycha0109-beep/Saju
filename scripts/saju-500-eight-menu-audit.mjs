import { createHash } from 'node:crypto';
import process from 'node:process';
import { writeFileSync } from 'node:fs';
import { calculateCanonicalSajuSnapshot } from '../dist/calculation/calculation-engine.js';
import { runInterpretation } from '../dist/interpretation/interpretation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../dist/production/production-calculation-policy.js';
import { createGeneralNatalMultifactorRegistry } from '../dist/research/general-natal-multifactor-candidate.js';
import { createCareerMultifactorResearchRegistry } from '../dist/research/career-natal-multifactor-candidate.js';
import { createWealthNatalMultifactorRegistry } from '../dist/research/wealth-natal-multifactor-candidate.js';
import { createBusinessNatalMultifactorRegistry } from '../dist/research/business-natal-multifactor-candidate.js';
import { createRelationshipNatalMultifactorRegistry } from '../dist/research/relationship-natal-multifactor-candidate.js';
import { buildGeneralNatalMultifactorReport } from '../dist/preview/general-natal-multifactor-report.js';
import { buildCareerMultifactorResearchReport } from '../dist/preview/career-natal-multifactor-report.js';
import { buildWealthNatalMultifactorReport } from '../dist/preview/wealth-natal-multifactor-report.js';
import { buildBusinessNatalMultifactorReport } from '../dist/preview/business-natal-multifactor-report.js';
import { buildRelationshipNatalMultifactorReport } from '../dist/preview/relationship-natal-multifactor-report.js';
import { buildThreeTemporalMenusBirthReading } from '../dist/preview/three-temporal-menus-birth-reading.js';
import {
  diagnoseMissingWealthReading,
  analyzeTemporalRepetition,
  summarizeMissingWealthCauses,
  ROOT_CAUSE_AUDIT_VERSION,
} from './saju-500-root-cause.mjs';

const REFERENCE = '2026-10-25T00:00:00.000Z';
const COUNT = 500;
const DOMAIN_NAMES = ['전체 사주', '직업·커리어', '재물', '연애·관계', '사업', '올해', '이번 달', '삶의 단계'];
const NATAL = ['general', 'career', 'wealth', 'relationship', 'business'];
const now = new Date(REFERENCE);
let seed = 0x5a1a2026;
function rand() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}
function number(min, max) { return min + Math.floor(rand() * (max - min + 1)); }
function pad(n) { return String(n).padStart(2, '0'); }
function sampleBirth(used) {
  for (;;) {
    const y = number(1950, 2005);
    const m = number(1, 12);
    const d = number(1, new Date(Date.UTC(y, m, 0)).getUTCDate());
    const hour = number(0, 23), minute = number(0, 59);
    const stamp = y + '-' + pad(m) + '-' + pad(d) + ' ' + pad(hour) + ':' + pad(minute);
    if (used.has(stamp)) continue;
    used.add(stamp);
    return {
      stamp,
      birth: {
        calendarType: 'solar',
        date: { year: y, month: m, day: d },
        time: { known: true, hour, minute },
        sexForTraditionalCalculation: rand() < 0.5 ? 'male' : 'female',
      },
    };
  }
}
function digest(v) { return createHash('sha256').update(String(v)).digest('hex'); }
function entry(text, meaning, state, sectionCount, kind) {
  const str = text.trim();
  return {
    text: str,
    exactKey: digest(str),
    meaningKey: digest(JSON.stringify(meaning)),
    meaningComponents: meaning,
    state,
    sectionCount,
    kind,
  };
}
function natalEntry(report) {
  const sections = report.sections ?? [];
  const prose = sections.map(s => s.headline + '\n' + s.paragraph);
  if (report.readingGuide?.paragraph) prose.push(report.readingGuide.paragraph);
  // Narrative and selected source-backed claim types are counted separately:
  // different stems/dates inside the text do not automatically prove different meaning.
  const row = entry(
    prose.join('\n\n'),
    sections.map(s => [s.claimType, s.pattern, s.axis, s.channel]),
    report.state,
    sections.length,
    'sourced_natal_research',
  );
  // A second, evidence-bound signature is deliberately kept distinct from
  // the legacy coarse profile. Exact birth identity/hash is NOT a meaning.
  row.evidenceComponents = sections.map(s => ({
    claimType: s.claimType,
    pattern: s.pattern,
    meaningValue: s.claimMeaningValue,
    axis: s.axis,
    channel: s.channel,
    ruleId: s.ruleId,
    ruleVersion: s.ruleVersion,
    methodologyId: s.methodologyId ?? null,
    methodologyVersion: s.methodologyVersion,
    sourceIds: [...(s.sourceIds ?? [])].sort(),
    factPaths: [...(s.observedFactPaths ?? s.calculatedFactPaths ?? [])].sort(),
    // Qualified chart observations are part of the explanation. They are not
    // counted as new methodology, rank, luck score, or guaranteed life event.
    observedPositions: [...(s.observedPositions ?? s.calculatedPositions ?? [])].sort(),
  }));
  row.evidenceSignature = digest(JSON.stringify(row.evidenceComponents));
  // Exact emitted Claim identities are provenance, never semantic uniqueness.
  row.selectedClaimLineage = sections.map(section => ({
    claimId: section.claimId,
    claimType: section.claimType,
    ruleId: section.ruleId,
    ruleVersion: section.ruleVersion,
    methodologyId: section.methodologyId,
    methodologyVersion: section.methodologyVersion,
    sourceIds: [...section.sourceIds].sort(),
    factPaths: [...(section.observedFactPaths ?? section.calculatedFactPaths ?? [])].sort(),
  }));
  row.coverageExplanation = Array.isArray(report.missing)
    ? report.missing.filter(x => typeof x === 'string').join(' ')
    : '';
  if (report.insufficientEvidence !== undefined) {
    const t5 = report.insufficientEvidence;
    if (report.state !== 'insufficient' || report.sections.length !== 0 ||
        t5.sourceQualifiedT8ClaimCount !== 0 ||
        t5.recoverableByRegisteredT8Rules !== false ||
        t5.observedT5.some(item => item.sourceIds.length === 0 ||
          item.positions.length === 0 || item.factPaths.length !== item.positions.length)) {
      throw new Error('Insufficient Wealth evidence cannot be promoted to T8');
    }
    row.wealthInsufficientEvidence = {
      cause: t5.cause,
      koreanExplanation: t5.koreanExplanation,
      t8ClaimCount: t5.sourceQualifiedT8ClaimCount,
      recoverable: t5.recoverableByRegisteredT8Rules,
      t5: t5.observedT5.map(item => ({
        claimId: item.claimId,
        claimType: item.claimType,
        sourceIds: item.sourceIds,
        ruleId: item.ruleId,
        channel: item.channel,
        family: item.family,
        positions: item.positions,
        factPaths: item.factPaths,
      })),
    };
  }
  const shownIds = new Set(report.sections.map(section => section.claimId));
  const alternateIds = new Set();
  row.eligibleAlternatives = (report.eligibleAlternatives ?? []).map(alt => {
    if (report.state === 'insufficient' || shownIds.has(alt.claimId) ||
        alternateIds.has(alt.claimId) || !alt.claimId ||
        !alt.claimType.startsWith('WEALTH_NATAL_MULTIFACTOR_') ||
        !alt.ruleVersion || !alt.methodologyVersion ||
        !alt.sourceIds.length || alt.upstreamClaimIds.length < 2 ||
        alt.observedPositions.length !== alt.observedFactPaths.length ||
        !alt.headline || !alt.paragraph || !alt.unselectedExplanation) {
      throw new Error('An eligible T8 alternative cannot replace selected MUR meaning');
    }
    alternateIds.add(alt.claimId);
    return {
      claimId: alt.claimId, claimType: alt.claimType,
      claimMeaningValue: alt.claimMeaningValue,
      axis: alt.axis, channel: alt.channel,
      headline: alt.headline, paragraph: alt.paragraph,
      ruleId: alt.ruleId, ruleVersion: alt.ruleVersion,
      methodologyId: alt.methodologyId,
      methodologyVersion: alt.methodologyVersion,
      upstreamClaimIds: [...alt.upstreamClaimIds],
      sourceIds: [...alt.sourceIds],
      factPaths: [...alt.observedFactPaths],
      observedPositions: [...alt.observedPositions],
      selectedAsMUR: false,
      researchOnly: true,
      unselectedReason: alt.unselectedReason,
      unselectedExplanation: alt.unselectedExplanation,
    };
  });
  return row;
}
function temporalEntries(result) {
  const report = result.annualMonthly.report;
  const annual = report.annual.sections;
  const monthly = report.monthly.sections;
  const focus = report.monthly.referenceReading;
  const life = result.lifeStage.report;
  const t9Links = report.t9EvidenceLinks;
  if (t9Links.scope !== 'existing_monthly_t9_claim_evidence_link_only' ||
      t9Links.interpretationClaimEmissionAuthorized || t9Links.mayPublish ||
      t9Links.maySell || t9Links.sourceQualifiedCrossLayerMeaningEstablished ||
      t9Links.existingT9ClaimLinks.length !== report.conditionalComposition.slices.length ||
      t9Links.existingT9ClaimLinks.some(link =>
        link.newlyEmittedT9Claims !== 0 || link.compositionMeaningState !== 'not_admitted')) {
    throw new Error('Existing monthly T9 Claim evidence link violated research authority');
  }
  const a = entry(
    annual.map(s => s.title + '\n' + s.text).join('\n\n'),
    annual.map(s => [s.researchProfileId, s.title]),
    report.annualReference.state, annual.length, 'annual_research',
  );
  const current = focus.state === 'in_period' && focus.theme
    ? focus.theme.title + '\n' + focus.theme.text : '';
  const m = entry(
    [current, ...monthly.map(s => s.title + '\n' + s.text)].filter(Boolean).join('\n\n'),
    [focus.state, focus.theme?.title ?? '', ...monthly.map(s => [s.segmentId, s.title])],
    focus.state, monthly.length + (current ? 1 : 0), 'monthly_research',
  );
  // IMPORTANT: Dayun periods describe calendar/pillar facts, not supported
  // forecasts; report life-stage's structural uniqueness but DO NOT count it
  // as distinct life-stage interpretations.
  if (report.observedStructuralContext.scope !== 'calculated_relation_identity_only' ||
      report.observedStructuralContext.interpretationAuthorityGranted !== false ||
      report.observedStructuralContext.monthlyPhases.length !== 2 ||
      report.observedStructuralContext.monthlyPhases[0].segmentId !== 'before_jeol' ||
      report.observedStructuralContext.monthlyPhases[1].segmentId !== 'after_jeol') {
    throw new Error('Cross-period factual preview cannot be interpreted as an admitted semantic claim');
  }
  const composition = report.conditionalComposition;
  if (composition.scope !== 'research_structural_conditions_only' ||
      composition.interpretationAuthorityGranted || composition.mayPublish ||
      composition.maySell || composition.slices.length < 2) {
    throw new Error('Five hundred case research cannot promote conditional relation facts to T9 semantics');
  }
  const compositionEvidence = composition.slices.map(slice => ({
    segmentId: slice.segmentId,
    startsAt: slice.startsAt,
    endsAtExclusive: slice.endsAtExclusive,
    dayunStatus: slice.dayunStatus,
    dayunBranch: slice.dayunBranch,
    natalUnavailableSlots: slice.natalUnavailableSlots,
    relations: slice.relations.map(relation => ({
      kind: relation.kind,
      left: relation.left,
      right: relation.right,
      sourceIds: relation.sourceIds,
    })),
  }));
  a.compositionEvidence = compositionEvidence;
  m.compositionEvidence = compositionEvidence;
  const zipingDirection=report.zipingAnnualDirection;
  if(!zipingDirection?.researchOnly || zipingDirection.generalizedDirectionAuthorized ||
      zipingDirection.eventsOrOutcomesAuthorized || zipingDirection.mayIssueT8T9Claim ||
      zipingDirection.mayPublish || zipingDirection.maySell ||
      zipingDirection.witnesses.some(w=>!w.classicalInterpretationOnly ||
        w.scientificallyValidatedEventPrediction || w.mayIssueT8T9Claim ||
        w.mayPublish || w.maySell)) {
    throw new Error('Source-owned annual stem match cannot promote classical luck direction');
  }
  const classicalDirectionEvidence={
    source:zipingDirection.source,
    observationStatus:zipingDirection.observationStatus,
    witnesses:zipingDirection.witnesses,
    generalizedDirectionAuthorized:zipingDirection.generalizedDirectionAuthorized,
    eventsOrOutcomesAuthorized:zipingDirection.eventsOrOutcomesAuthorized,
    mayIssueT8T9Claim:zipingDirection.mayIssueT8T9Claim,
    mayPublish:zipingDirection.mayPublish,
    maySell:zipingDirection.maySell,
  };
  a.zipingClassicalDirectionEvidence=classicalDirectionEvidence;
  m.zipingClassicalDirectionEvidence=classicalDirectionEvidence;
  const monthCommand = report.zipingMonthCommand;
  if (!monthCommand?.researchOnly || monthCommand.monthCommandUsefulDeityEstablished ||
      monthCommand.patternEstablished || monthCommand.successFailureRescueEstablished ||
      monthCommand.strengthOrRootEffectEstablished || monthCommand.temporalDirectionAuthorized ||
      monthCommand.mayIssueT8T9Claim || monthCommand.mayPublish || monthCommand.maySell) {
    throw new Error('ZiPing month-command observation cannot issue T8/T9 interpretation');
  }
  const monthCommandEvidence = {
    version:monthCommand.version,
    status:monthCommand.status,
    monthBranch:monthCommand.monthBranch,
    dayStem:monthCommand.dayStem,
    monthBranchTenGod:monthCommand.monthBranchTenGod,
    hiddenStemCandidates:monthCommand.hiddenStemCandidates,
    exactYinMonthWitness:monthCommand.exactYinMonthWitness,
    monthPeerExceptionRequiresOtherPillars:monthCommand.monthPeerExceptionRequiresOtherPillars,
    unresolved:monthCommand.unresolved,
    sourceFactPaths:monthCommand.sourceFactPaths,
    patternEstablished:monthCommand.patternEstablished,
    mayIssueT8T9Claim:monthCommand.mayIssueT8T9Claim,
  };
  a.zipingMonthCommandEvidence=monthCommandEvidence;
  m.zipingMonthCommandEvidence=monthCommandEvidence;
  const rescue=report.zipingRescueDirection;
  if(!rescue?.researchOnly || rescue.snapshotId!==report.snapshotId ||
      rescue.calculationHash!==report.calculationHash ||
      rescue.monthCommandPatternConfirmed || rescue.effectiveProtectionConfirmed ||
      rescue.allChartSuccessFailureResolved || rescue.dayunOutcomePredictionAuthorized ||
      rescue.annualMonthlyExtensionAuthorized || rescue.mayIssueT8T9Claim ||
      rescue.mayPublish || rescue.maySell ||
      rescue.candidates.some(c=>c.monthCommandPatternConfirmed ||
        c.effectiveProtectionConfirmed || c.successFailureSettled) ||
      rescue.periods.some(p=>p.annualMonthlyExtensionAuthorized ||
        p.dayunConditionalCases.some(c=>c.effectiveFortuneAuthorized))) {
    throw new Error('ZiPing classical rescue cannot become T8/T9 outcome');
  }
  const rescueEvidence={
    version:rescue.version,candidates:rescue.candidates,
    periods:rescue.periods,unresolved:rescue.unresolved,
    classicalConditionalReadingAvailable:rescue.classicalConditionalReadingAvailable,
    mayIssueT8T9Claim:rescue.mayIssueT8T9Claim,
  };
  a.zipingRescueDirectionEvidence=rescueEvidence;
  m.zipingRescueDirectionEvidence=rescueEvidence;
  const qualified=report.zipingRescueQualification;
  if(!qualified?.researchOnly || qualified.snapshotId!==report.snapshotId ||
      qualified.calculationHash!==report.calculationHash ||
      qualified.settledRescueEffectAuthorized || qualified.settledCrossLayerDirectionAuthorized ||
      qualified.t8T9ClaimAuthority || qualified.mayPublish || qualified.maySell ||
      qualified.sealFormationClauseReview?.patternEstablished ||
      qualified.sealFormationClauseReview?.formationOrFailureEstablished ||
      qualified.sealFormationClauseReview?.sourceClauseAsDirectFateClaimAuthorized ||
      qualified.sealFormationClauseReview?.mayIssueT8T9Claim ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.actualGenerationOrDestructionEffectEstablished ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.actualSealPatternOrSuccessFailureEstablished ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.canonicalRootStrengthEstablished ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.annualMonthlyFortuneAuthorized ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.mayIssueT8T9Claim ||
      qualified.sealFormationClauseReview?.structuralKillSealWealthChain
        ?.relations.some(r=>r.effectiveActionEstablished) ||
      qualified.sealFormationClauseReview?.clauses.some(c=>
        c.canAssertThisSourceClauseAsActualFormationOrFailure) ||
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
      qualified.groupedDayunCorrespondences.reduce((sum,g)=>
        sum+g.observedMonthSlices.length,0)!==qualified.sourceConditionCorrespondenceIntervals ||
      qualified.groupedDayunCorrespondences.length!==qualified.distinctMatchingPeriodKeys.length ||
      qualified.periodGates.some(g=>g.qualifiedSourceDirectionEstablished ||
        g.personalLuckOrEventAuthorized ||
        g.dayunNatalStemCombinationCandidates.some(x=>x.effectivenessEstablished))) {
    throw new Error('R133 classical scenario and counterexamples cannot be promoted to fate outcomes');
  }
  const r133QualificationEvidence={
    version:qualified.version,sourceId:qualified.sourceId,
    natalCases:qualified.natalCases,periodGates:qualified.periodGates,
    sealFormationClauseReview:qualified.sealFormationClauseReview,
    groupedDayunCorrespondences:qualified.groupedDayunCorrespondences,
    sourceConditionCorrespondenceIntervals:qualified.sourceConditionCorrespondenceIntervals,
    distinctMatchingPeriodKeys:qualified.distinctMatchingPeriodKeys,
    t8T9ClaimAuthority:qualified.t8T9ClaimAuthority,
  };
  a.zipingRescueQualificationEvidence=r133QualificationEvidence;
  m.zipingRescueQualificationEvidence=r133QualificationEvidence;
  const lee = composition.lee2026NatalStructure;
  if (!lee.researchOnly || lee.combinationEstablishmentMethodQualified ||
      lee.rootEffectMethodQualified || lee.annualMonthlySemanticAuthority ||
      lee.natalStemCandidates.some(c => c.transformationEstablished ||
        c.effectiveRootEstablished || c.competitionEffectEstablished ||
        c.distanceEffectEstablished)) {
    throw new Error('Lee2026 cannot issue temporal meaning or natal 合化/通根');
  }
  const leeEvidence = {
    source:lee.source,
    natalStemCandidates:lee.natalStemCandidates.map(candidate=>({
      participants:candidate.participants,
      interveningPillars:candidate.interveningPillars,
      sameStemCompetingPillars:candidate.sameStemCompetingPillars,
      hiddenStemMembership:candidate.hiddenStemMembership,
      sourceFactPaths:candidate.sourceFactPaths,
      status:candidate.status,
      transformationEstablished:candidate.transformationEstablished,
      effectiveRootEstablished:candidate.effectiveRootEstablished,
    })),
    natalUnavailablePillars:lee.natalUnavailablePillars,
    hiddenStemUnavailablePillars:lee.hiddenStemUnavailablePillars,
    slices:composition.slices.map(slice=>({
      segmentId:slice.segmentId,
      startsAt:slice.startsAt,
      endsAtExclusive:slice.endsAtExclusive,
      overlaps:slice.unresolvedClashCombinationOverlaps.map(overlap=>({
        participant:overlap.participant,
        clashWith:overlap.clashWith,
        sixCombinationWith:overlap.sixCombinationWith,
        sourceIds:overlap.sourceIds,
        status:overlap.status,
        resultOrEventEstablished:overlap.resultOrEventEstablished,
      })),
    })),
    interpretationClaimEmissionAuthorized:false,
    mayPublish:false,
    maySell:false,
  };
  a.lee2026StructuralEvidence=leeEvidence;
  m.lee2026StructuralEvidence=leeEvidence;
  const ziping = composition.zipingNatalQualification;
  if (!ziping.researchOnly || ziping.T8T9InterpretationClaimAuthorized ||
      ziping.generalizedPositiveCombinationResolverAuthorized ||
      ziping.effectiveRootResolverAuthorized || ziping.crossLayerPriorityAuthorized ||
      ziping.mayPublish || ziping.maySell ||
      ziping.qualifications.length !== lee.natalStemCandidates.length ||
      ziping.qualifications.some(q=>q.rootEffectQualified ||
        q.transformationQualified || q.fortuneOrLifeOutcomeAuthorized)) {
    throw new Error('Ziping witness cannot grant canonical 合化/通根 or new T9 authority');
  }
  const zipingEvidence = {
    source:ziping.source,
    scope:ziping.scope,
    qualifications:ziping.qualifications,
    T8T9InterpretationClaimAuthorized:ziping.T8T9InterpretationClaimAuthorized,
    mayPublish:ziping.mayPublish,
    maySell:ziping.maySell,
  };
  a.zipingSchoolWitnessEvidence=zipingEvidence;
  m.zipingSchoolWitnessEvidence=zipingEvidence;
  const evidenceFocus = t9Links.referenceEvidenceFocus;
  const focusedLink = evidenceFocus.activeLink;
  const instant = Date.parse(evidenceFocus.referenceDateTime);
  if (evidenceFocus.referenceDateTime !== focus.referenceDateTime ||
      evidenceFocus.state !== focus.state ||
      evidenceFocus.segmentId !== (focus.segmentId ?? null) ||
      (focus.state === 'outside_target_month' && focusedLink !== null) ||
      (focus.state !== 'outside_target_month' &&
        (!focusedLink ||
         !(Date.parse(focusedLink.startsAt) <= instant &&
           instant < Date.parse(focusedLink.endsAtExclusive)) ||
         focusedLink.existingT9ClaimId !== (focus.theme?.claimId ?? null)))) {
    throw new Error('500-case T9 focus must be selected by the original Jeol and Dayun interval');
  }
  m.currentT9Evidence = {
    state: evidenceFocus.state,
    referenceDateTime: evidenceFocus.referenceDateTime,
    segmentId: evidenceFocus.segmentId,
    activeT9ClaimId: focusedLink?.existingT9ClaimId ?? null,
    startsAt: focusedLink?.startsAt ?? null,
    endsAtExclusive: focusedLink?.endsAtExclusive ?? null,
    annualDayunRelation: focusedLink?.annualDayunRelation ?? null,
    isResearchOnly: true,
  };
  m.existingT9EvidenceLinks = t9Links.existingT9ClaimLinks.map(link => ({
    segmentId: link.segmentId,
    startsAt: link.startsAt,
    endsAtExclusive: link.endsAtExclusive,
    existingT9ClaimId: link.existingT9ClaimId,
    existingT9MethodologyId: link.existingT9MethodologyId,
    existingT9MethodologyVersion: link.existingT9MethodologyVersion,
    existingT9RuleIds: [...link.existingT9RuleIds],
    existingT9RuleVersions: [...link.existingT9RuleVersions],
    existingT9SourceIds: [...link.existingT9SourceIds],
    originalT9EvidencePaths: [...link.originalT9EvidencePaths],
    premiseAssessment: link.premiseAssessment,
    existingT9Link: link.existingT9Link,
    annualDayunRelation: link.annualDayunRelation,
    observationStatus: link.observationStatus,
    natalDayStemAvailable: link.natalDayStemAvailable,
    natalAnnualRelationCount: link.natalAnnualRelationCount,
    sources: link.annualDayunStructuralSources,
    newT9Claims: link.newlyEmittedT9Claims,
  }));
  a.compositionAuthority = {
    interpretationAuthorityGranted:composition.interpretationAuthorityGranted,
    mayPublish:composition.mayPublish,
    maySell:composition.maySell,
    mayGrantOfficialAuthority:composition.mayGrantOfficialAuthority,
  };
  m.compositionAuthority = a.compositionAuthority;
  a.calculatedStructure = {
    natalDayStem: report.observedStructuralContext.natalDayStem,
    annualPillarLabel: report.observedStructuralContext.annualPillarLabel,
    annualStemTenGod: report.observedStructuralContext.annualStemTenGod,
    sourceFactPaths: report.observedStructuralContext.sourceFactPaths,
    interpretationAuthorityGranted: report.observedStructuralContext.interpretationAuthorityGranted,
  };
  m.calculatedStructure = {
    natalDayStem: report.observedStructuralContext.natalDayStem,
    monthlyPhases: report.observedStructuralContext.monthlyPhases,
    sourceFactPaths: report.observedStructuralContext.sourceFactPaths,
    interpretationAuthorityGranted: report.observedStructuralContext.interpretationAuthorityGranted,
  };
  a.sourceEvidence = {
    annualStemTenGod: report.annual.annualStemTenGod,
    annualCalendarPolicy: report.annual.calendarPolicy,
    sections: annual.map(s => ({
      kind: s.kind,
      sourceProfileId: s.researchProfileId,
      candidateClaimType: s.candidateClaimType,
      calculatedFactPaths: [...s.calculationFactPaths],
      relatedPillar: s.relatedPillar ?? null,
      observedClash: s.observedClash ?? null,
    })),
  };
  m.sourceEvidence = {
    referenceState: focus.state,
    referenceSegment: focus.segmentId ?? null,
    sections: monthly.map(s => ({
      kind: s.kind,
      segmentId: s.segmentId,
      tenGod: s.tenGod,
      claimId: s.claimId,
      methodologyId: s.methodologyId,
      methodologyVersion: s.methodologyVersion,
      ruleVersions: [...s.ruleVersions],
      sourceIds: [...s.sourceIds],
      ruleIds: [...s.ruleIds],
      factPaths: [...s.factPaths],
      relatedPillar: s.relatedPillar ?? null,
      observedClash: s.observedClash ?? null,
    })),
  };
  // These signatures track bound, selected evidence rather than rendered
  // Korean strings. Monthly claimId is intentionally excluded: it is a
  // run identity, not an additional source-backed interpretation.
  a.evidenceComponents = a.sourceEvidence;
  a.evidenceSignature = digest(JSON.stringify(a.evidenceComponents));
  m.evidenceComponents = {
    referenceState: m.sourceEvidence.referenceState,
    referenceSegment: m.sourceEvidence.referenceSegment,
    sections: m.sourceEvidence.sections.map(section => ({
      kind: section.kind,
      segmentId: section.segmentId,
      tenGod: section.tenGod,
      methodologyId: section.methodologyId,
      methodologyVersion: section.methodologyVersion,
      ruleVersions: section.ruleVersions,
      sourceIds: section.sourceIds,
      ruleIds: section.ruleIds,
      factPaths: section.factPaths,
      relatedPillar: section.relatedPillar,
      observedClash: section.observedClash,
    })),
  };
  m.evidenceSignature = digest(JSON.stringify(m.evidenceComponents));
  const l = entry(
    life.periods.map(p => p.text).join('\n\n'),
    [life.interpretationStatus, ...life.periods.map(p => p.kind)],
    life.interpretationStatus, life.periods.length, 'calculated_dayun_only',
  );
  return [a, m, l];
}
function tally(rows, key) {
  const groups = new Map();
  for (const r of rows) {
    const k = r[key];
    const g = groups.get(k) ?? { count: 0, examples: [], profile: r.meaningComponents };
    g.count++;
    if (g.examples.length < 3) g.examples.push(r.birth);
    groups.set(k, g);
  }
  const repeats = [...groups.values()].filter(g => g.count > 1)
    .sort((a,b) => b.count - a.count);
  return {
    unique: groups.size,
    repeatedGroups: repeats.length,
    casesInRepeatedGroups: repeats.reduce((n,g) => n+g.count, 0),
    largestRepeatedGroup: repeats[0]?.count ?? 0,
    examples: repeats.slice(0, 3).map(g => ({
      count: g.count, sampleBirths: g.examples,
      ...(key === 'meaningKey' ? { meaningComponents: g.profile } : {}),
    })),
  };
}
function summarize(rows) {
  const nonEmpty = rows.filter(r => r.text.length > 0);
  return {
    generated: rows.length,
    withReadableText: nonEmpty.length,
    withoutReadableText: rows.length - nonEmpty.length,
    ...(rows.some(row => row.existingT9EvidenceLinks) ? {
      existingT9LinkCoverage: rows.filter(row => row.existingT9EvidenceLinks).length,
      existingT9LinkTotal: rows.reduce((n,row) => n+(row.existingT9EvidenceLinks?.length??0),0),
      existingT9LinkedClaims: rows.reduce((n,row) => n+
        (row.existingT9EvidenceLinks?.filter(item=>item.existingT9Link===
          'matched_source_owned_theme').length??0),0),
      annualDayunObservedMatches: rows.reduce((n,row) => n+
        (row.existingT9EvidenceLinks?.filter(item=>[
          'branch_clash_observed','branch_six_combination_observed',
        ].includes(item.annualDayunRelation)).length??0),0),
    } : {}),
    ...(rows.some(row => row.compositionEvidence) ? {
      compositionCoverage: rows.filter(row => row.compositionEvidence).length,
      compositionPatterns: tally(rows.filter(row => row.compositionEvidence)
        .map(row => ({ ...row, compositionSignature: digest(JSON.stringify(row.compositionEvidence)) })),
        'compositionSignature'),
    } : {}),
    ...(rows.some(row => row.calculatedStructure) ? {
      calculatedStructureCoverage: rows.filter(row => row.calculatedStructure).length,
      calculatedStructureProfiles: tally(rows.filter(row => row.calculatedStructure)
        .map(row => ({...row, calculatedStructureSignature: digest(JSON.stringify(row.calculatedStructure))})),
      'calculatedStructureSignature'),
    } : {}),
    // A missing interpretation section is not automatically an empty
    // user-facing response: insufficiency can be explained explicitly.
    withoutSectionsOrExplanation: rows.filter(row =>
      row.text.length === 0 && !(row.coverageExplanation?.trim())).length,
    avgProseCharacters: nonEmpty.length ? Math.round(nonEmpty.reduce((n,r)=>n+r.text.length,0)/nonEmpty.length) : 0,
    exactText: tally(nonEmpty, 'exactKey'),
    meaningProfile: tally(nonEmpty, 'meaningKey'),
    ...(nonEmpty.every(row => row.evidenceSignature) ? {
      selectedEvidenceProfile: tally(nonEmpty, 'evidenceSignature'),
    } : {}),
    reportStates: Object.fromEntries([...new Set(rows.map(r => r.state))].sort()
      .map(state=>[state,rows.filter(r=>r.state===state).length])),
    researchKind: rows[0]?.kind ?? null,
    examples: rows.slice(0, 2).map(r => ({birth: r.birth, text: r.text.slice(0, 550)})),
  };
}
export function runFiveHundredSajuAudit() {
  const registries = {
    general: createGeneralNatalMultifactorRegistry(),
    career: createCareerMultifactorResearchRegistry(),
    wealth: createWealthNatalMultifactorRegistry(),
    relationship: createRelationshipNatalMultifactorRegistry(),
    business: createBusinessNatalMultifactorRegistry(),
  };
  const renderers = {
    general: buildGeneralNatalMultifactorReport,
    career: buildCareerMultifactorResearchReport,
    wealth: buildWealthNatalMultifactorReport,
    relationship: buildRelationshipNatalMultifactorReport,
    business: buildBusinessNatalMultifactorReport,
  };
  const rows = Object.fromEntries(DOMAIN_NAMES.map(name=>[name,[]]));
  const inputs = new Set();
  const chartHashGroups = new Map();
  const failures = [];
  const wealthMissingCases = [];
  const startedAt = Date.now();
  for (let i=0; i<COUNT; i++) {
    const {stamp, birth} = sampleBirth(inputs);
    try {
      const snapshot = calculateCanonicalSajuSnapshot(birth, PRODUCTION_DEFAULT_CALCULATION_POLICY, {now});
      const chartKey = snapshot.calculationHash;
      const existing = chartHashGroups.get(chartKey) ?? [];
      existing.push(stamp);
      chartHashGroups.set(chartKey,existing);
      for (const domain of NATAL) {
        const registry = registries[domain];
        const interpretation = runInterpretation(snapshot,registry,{now});
        const report = renderers[domain](snapshot, interpretation, registry);
        if (report.snapshotId !== snapshot.snapshotId || report.calculationHash !== chartKey) {
          throw new Error(domain + ' did not use the same exact natal snapshot');
        }
        rows[({
          general:'전체 사주', career:'직업·커리어', wealth:'재물',
          relationship:'연애·관계', business:'사업',
        })[domain]].push({...natalEntry(report),birth:stamp,calculationHash:chartKey});
        if (domain === 'wealth' && report.sections.length === 0) {
          wealthMissingCases.push(
            diagnoseMissingWealthReading(snapshot, interpretation, registry, report, stamp),
          );
        }
      }
      const temporal = buildThreeTemporalMenusBirthReading(birth,{
        requestId:'500-sample-audit-' + i,
        targetYear:2026,
        targetMonth:10,
        referenceDateTime:REFERENCE,
      });
      if (temporal.calculationHash !== chartKey) {
        throw new Error('Time menus did not preserve canonical calculation hash');
      }
      const three = temporalEntries(temporal);
      for (let t=0;t<3;t++) rows[DOMAIN_NAMES[5+t]].push({...three[t],birth:stamp,calculationHash:chartKey});
    } catch(error) {
      failures.push({birth:stamp,error:String(error?.stack ?? error).slice(0,1200)});
    }
    if ((i+1)%100===0) process.stdout.write('SAJU500_PROGRESS ' + (i+1) + '/500\n');
  }
  const sameChart = [...chartHashGroups.values()].filter(x=>x.length>1);
  const result = {
    spec:'500 deterministic pseudorandom real solar birth dates, times and minutes; 8 menu engines; fixed 2026-10 year/month; no partner/family/question',
    seed:'0x5a1a2026',
    count:COUNT,
    uniqueBirthDateTimes:inputs.size,
    attempted:COUNT,
    failedCases:failures.length,
    failureExamples:failures.slice(0,10),
    uniqueCalculationHashes:chartHashGroups.size,
    sameCalculationHashGroups:sameChart.slice(0,10),
    elapsedMs:Date.now()-startedAt,
    menuResults:Object.fromEntries(DOMAIN_NAMES.map(name=>[name,summarize(rows[name])])),
    // Opt-in exact case evidence for cross-commit comparisons. Names, dates, and
    // calculation hashes remain outside the meaning signature: they are identities,
    // not proof that a governed interpretation changed.
    ...(process.env.SAJU_500_CASE_RESULTS === '1' ? {
      caseResults: Object.fromEntries(DOMAIN_NAMES.map(name => [name,
        rows[name].map(row => ({
          birth: row.birth,
          calculationHash: row.calculationHash,
          state: row.state,
          sectionCount: row.sectionCount,
          exactTextHash: row.exactKey,
          meaningSignature: row.meaningKey,
          consumedMeaning: row.meaningComponents,
          selectedEvidenceSignature: row.evidenceSignature ?? null,
          selectedEvidence: row.evidenceComponents ?? null,
          selectedClaimLineage: row.selectedClaimLineage ?? null,
          calculatedStructure: row.calculatedStructure ?? null,
          compositionEvidence: row.compositionEvidence ?? null,
          lee2026StructuralEvidence: row.lee2026StructuralEvidence ?? null,
          zipingSchoolWitnessEvidence: row.zipingSchoolWitnessEvidence ?? null,
          zipingClassicalDirectionEvidence: row.zipingClassicalDirectionEvidence ?? null,
          zipingMonthCommandEvidence: row.zipingMonthCommandEvidence ?? null,
          zipingRescueDirectionEvidence: row.zipingRescueDirectionEvidence ?? null,
          zipingRescueQualificationEvidence: row.zipingRescueQualificationEvidence ?? null,
          compositionAuthority: row.compositionAuthority ?? null,
          existingT9EvidenceLinks: row.existingT9EvidenceLinks ?? null,
          currentT9Evidence: row.currentT9Evidence ?? null,
          text: row.text,
          coverageExplanation: row.coverageExplanation ?? null,
          eligibleAlternatives: row.eligibleAlternatives ?? null,
          wealthInsufficientEvidence: row.wealthInsufficientEvidence ?? null,
          ...(row.sourceEvidence ? { sourceEvidence: row.sourceEvidence } : {}),
        })),
      ])),
    } : {}),
    rootCauseDiagnostics: {
      version: ROOT_CAUSE_AUDIT_VERSION,
      wealth: summarizeMissingWealthCauses(wealthMissingCases),
      annualRepetition: analyzeTemporalRepetition(rows['올해']),
      monthlyRepetition: analyzeTemporalRepetition(rows['이번 달']),
    },
    interpretationCaveat:'Exact Korean text uniqueness is not semantic uniqueness. Meaning profile counts are a conservative proxy based on actual emitted claim patterns. Structural Dayun intervals are not independently authorized life-stage forecasts. These results are internal research only.',
    permissions:{mayPublish:false,maySell:false,mayCallOfficial:false},
  };
  const outfile=process.argv[2];
  if(outfile) writeFileSync(outfile,JSON.stringify(result,null,2)+'\n','utf8');
  process.stdout.write('SAJU500_ROOT_CAUSE_SUMMARY '+JSON.stringify({
    wealthMissing: result.rootCauseDiagnostics.wealth.missingCaseCount,
    missingCauses: result.rootCauseDiagnostics.wealth.byCause,
    annualRepeated: result.rootCauseDiagnostics.annualRepetition.casesInRepeatedGroups,
    monthlyRepeated: result.rootCauseDiagnostics.monthlyRepetition.casesInRepeatedGroups,
  })+'\n');
  process.stdout.write('SAJU500_RESULT_JSON '+JSON.stringify(result)+'\n');
  if(inputs.size!==COUNT || failures.length || DOMAIN_NAMES.some(name=>rows[name].length!==COUNT) ||
      !result.rootCauseDiagnostics.wealth.allCasesHaveExplicitCause ||
      result.rootCauseDiagnostics.wealth.missingCaseCount !==
        result.menuResults['재물'].withoutReadableText ||
      result.rootCauseDiagnostics.annualRepetition.casesInRepeatedGroups !==
        result.menuResults['올해'].exactText.casesInRepeatedGroups ||
      result.rootCauseDiagnostics.monthlyRepetition.casesInRepeatedGroups !==
        result.menuResults['이번 달'].exactText.casesInRepeatedGroups) {
    process.exitCode=1;
  }
  return result;
}
if (process.argv[1] && /saju-500-eight-menu-audit\.mjs$/u.test(process.argv[1])) runFiveHundredSajuAudit();
