import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { buildGeneralAnnualAuthorityBridgeReview } from '../dist/research/general-annual-authority-bridge-review.js';
import { createGeneralMonthlyReadingCandidateRegistry } from '../dist/research/general-monthly-reading-candidate.js';

const [baselinePath, currentPath, evidencePath, jsonPath, markdownPath] = process.argv.slice(2);
if (!baselinePath || !currentPath || !evidencePath || !jsonPath || !markdownPath) {
  throw new Error('Usage: node scripts/saju-500-quality-report.mjs baseline.json current.json evidence.json output.json output.md');
}
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const before = read(baselinePath);
const after = read(currentPath);
const patterns = read(evidencePath);
const MENU_NAMES = ['전체 사주', '직업·커리어', '재물', '연애·관계', '사업', '올해', '이번 달', '삶의 단계'];
if (before.seed !== '0x5a1a2026' || after.seed !== before.seed ||
    before.count !== 500 || after.count !== 500 ||
    before.failedCases !== 0 || after.failedCases !== 0 ||
    MENU_NAMES.some(menu => before.caseResults?.[menu]?.length !== 500 ||
      after.caseResults?.[menu]?.length !== 500)) {
  throw new Error('Both audits must be complete, fixed-seed 500×8 case results without execution failures');
}
const stateCounts = rows => Object.fromEntries([...new Set(rows.map(r => r.state))].sort()
  .map(state => [state, rows.filter(r => r.state === state).length]));
const menus = MENU_NAMES.map(name => {
  const original = before.caseResults[name];
  const current = after.caseResults[name];
  const transitions = {};
  let meaningChanged = 0;
  let textChanged = 0;
  let evidenceChanged = 0;
  let calculationChanged = 0;
  for (let i=0;i<current.length;i++) {
    const a=original[i], b=current[i];
    if(a.birth !== b.birth) throw new Error('Population alignment differs for '+name+' index '+i);
    if(a.calculationHash !== b.calculationHash) calculationChanged++;
    if(a.meaningSignature !== b.meaningSignature) meaningChanged++;
    if(a.exactTextHash !== b.exactTextHash) textChanged++;
    if(a.selectedEvidenceSignature && b.selectedEvidenceSignature &&
       a.selectedEvidenceSignature !== b.selectedEvidenceSignature) evidenceChanged++;
    const key=a.state+' → '+b.state;
    transitions[key]=(transitions[key]??0)+1;
  }
  const summary=after.menuResults[name];
  if ((name === '올해' || name === '이번 달') &&
      (current.some(row=>!row.compositionEvidence || !row.calculatedStructure ||
         row.calculatedStructure.interpretationAuthorityGranted !== false))) {
    throw new Error('Temporal reading must expose exact, non-authorized chart facts for every case');
  }
  if(name==='이번 달' && current.some(row=>
      !Array.isArray(row.existingT9EvidenceLinks) ||
      row.existingT9EvidenceLinks.length !== row.compositionEvidence.length ||
      row.existingT9EvidenceLinks.some(link=> {
        const theme = row.sourceEvidence.sections.find(section =>
          section.kind === 'theme' && section.segmentId === link.segmentId &&
          section.claimId === link.existingT9ClaimId);
        const slice = row.compositionEvidence.find(item =>
          item.segmentId === link.segmentId && item.startsAt === link.startsAt &&
          item.endsAtExclusive === link.endsAtExclusive);
        return link.newT9Claims!==0 || !slice ||
          link.premiseAssessment?.natalDayMasterFact !==
            (row.calculatedStructure.natalDayStem === null ? 'unavailable' : 'resolved') ||
          link.premiseAssessment?.dayunIntervalFact !==
            (slice.dayunStatus === 'resolved' ? 'resolved' : 'unavailable') ||
          link.premiseAssessment?.originalMonthlyT9 !==
            (theme === undefined ? 'missing' : 'matched') ||
          link.premiseAssessment?.methodQualifiedNatalInterpretation !== 'not_established' ||
          link.premiseAssessment?.annualDayunMonthlySemanticAuthority !== 'not_established' ||
          (link.existingT9Link==='matched_source_owned_theme' &&
            (!theme || link.existingT9MethodologyId !== theme.methodologyId ||
             link.existingT9MethodologyVersion !== theme.methodologyVersion ||
             JSON.stringify(link.existingT9RuleIds) !== JSON.stringify(theme.ruleIds) ||
             JSON.stringify(link.existingT9RuleVersions) !== JSON.stringify(theme.ruleVersions) ||
             JSON.stringify(link.existingT9SourceIds) !== JSON.stringify(theme.sourceIds) ||
             JSON.stringify(link.originalT9EvidencePaths) !== JSON.stringify(theme.factPaths)));
      }))) {
    throw new Error('Monthly research must keep exact original T9 Claim links without new issuance');
  }
  if (name === '이번 달' && current.some(row => {
    const original = row.sourceEvidence?.sections;
    const selected = row.selectedEvidence?.sections;
    return !Array.isArray(original) || !Array.isArray(selected) ||
      original.length !== selected.length ||
      original.some((item,index) => !item.claimId || !item.methodologyId ||
        !item.ruleIds?.length || item.ruleVersions?.length !== item.ruleIds.length ||
        !item.methodologyVersion || !item.sourceIds?.length || !item.factPaths?.length ||
        item.kind !== selected[index]?.kind ||
        item.segmentId !== selected[index]?.segmentId ||
        item.tenGod !== selected[index]?.tenGod ||
        item.methodologyId !== selected[index]?.methodologyId ||
        item.methodologyVersion !== selected[index]?.methodologyVersion ||
        JSON.stringify(item.ruleVersions) !== JSON.stringify(selected[index]?.ruleVersions) ||
        JSON.stringify(item.ruleIds) !== JSON.stringify(selected[index]?.ruleIds) ||
        JSON.stringify(item.sourceIds) !== JSON.stringify(selected[index]?.sourceIds) ||
        JSON.stringify(item.factPaths) !== JSON.stringify(selected[index]?.factPaths));
  })) {
    throw new Error('Monthly T9 original Claim, source, method and exact selected period evidence differ');
  }
  const unexplained=current.filter(r=>r.sectionCount === 0 &&
    !r.text.trim() && !(r.coverageExplanation?.trim()) &&
    !(r.sourceEvidence && name === '삶의 단계')).length;
  return {
    name,
    beforeStates:stateCounts(original),
    afterStates:stateCounts(current),
    calculationChanged, meaningChanged, textChanged, evidenceChanged,
    transitions,
    withoutText:summary.withoutReadableText,
    withoutSectionsOrExplanation:summary.withoutSectionsOrExplanation,
    unexplainedCases:unexplained,
    beforeMeaningProfiles:before.menuResults[name].meaningProfile.unique,
    afterMeaningProfiles:summary.meaningProfile.unique,
    afterExactTexts:summary.exactText.unique,
    calculatedStructureCoverage:summary.calculatedStructureCoverage??0,
    calculatedStructureVariants:summary.calculatedStructureProfiles?.unique??0,
    compositionCoverage:summary.compositionCoverage??0,
    compositionVariants:summary.compositionPatterns?.unique??0,
    existingT9LinkCoverage:summary.existingT9LinkCoverage??0,
    existingT9LinkTotal:summary.existingT9LinkTotal??0,
    existingT9LinkedClaims:summary.existingT9LinkedClaims??0,
    annualDayunObservedMatches:summary.annualDayunObservedMatches??0,
    example: current.find(r=>r.text.trim()) ? (() => {
      const found=current.find(r=>r.text.trim());
      return {
        birth:found.birth,
        meaningSignature:found.meaningSignature,
        selectedEvidenceSignature:found.selectedEvidenceSignature??null,
        koreanExcerpt:found.text.slice(0,500),
      };
    })() : null,
  };
});
const NATAL_NAMES = ['전체 사주', '직업·커리어', '재물', '연애·관계', '사업'];
let sourcedInterpretationSections = 0;
for (const name of NATAL_NAMES) {
  for (const row of after.caseResults[name]) {
    const sources = row.selectedEvidence;
    if (!Array.isArray(sources) || sources.length !== row.sectionCount ||
        !Array.isArray(row.selectedClaimLineage) ||
        row.selectedClaimLineage.length !== sources.length ||
        new Set(row.selectedClaimLineage.map(claim=>claim.claimId)).size !== sources.length ||
        row.selectedClaimLineage.some((claim,i)=>
          !claim.claimId || !claim.claimType ||
          claim.claimType !== sources[i]?.claimType ||
          claim.ruleId !== sources[i]?.ruleId ||
          claim.ruleVersion !== sources[i]?.ruleVersion ||
          claim.methodologyId !== sources[i]?.methodologyId ||
          claim.methodologyVersion !== sources[i]?.methodologyVersion ||
          JSON.stringify(claim.sourceIds) !== JSON.stringify(sources[i]?.sourceIds) ||
          JSON.stringify(claim.factPaths) !== JSON.stringify(sources[i]?.factPaths)) ||
        sources.some(section => !section.claimType || !section.ruleId ||
          !section.methodologyId || !section.ruleVersion ||
          !section.methodologyVersion || !section.meaningValue ||
          Object.keys(section.meaningValue).length===0 || !section.sourceIds?.length ||
          !section.factPaths?.length || !section.observedPositions?.length ||
          section.factPaths.length !== section.observedPositions.length)) {
      throw new Error('Natal T8 Claim→Rule→Methodology→Source→canonical facts incomplete: '+
        name+' / '+row.birth);
    }
    sourcedInterpretationSections += sources.length;
  }
}
let wealthAlternativeCount = 0;
let wealthCasesWithAlternatives = 0;
for (const row of after.caseResults['재물']) {
  const alternatives = row.eligibleAlternatives;
  const chosen = new Set(row.selectedClaimLineage.map(item => item.claimId));
  const seen = new Set();
  if (!Array.isArray(alternatives) || (row.state === 'insufficient' && alternatives.length)) {
    throw new Error('Unselected Wealth alternatives cannot create T8 coverage');
  }
  if (alternatives.length) wealthCasesWithAlternatives++;
  const representedAxes = new Set(row.selectedEvidence.map(item=>item.axis));
  const representedPaths = new Set(row.selectedEvidence.flatMap(item=>item.factPaths));
  for (const item of alternatives) {
    const expectedReason = representedAxes.has(item.axis)
      ? 'already_represented_axis'
      : item.factPaths.every(path=>representedPaths.has(path))
        ? 'no_additional_fact_path'
        : row.sectionCount >= 3
          ? 'three_axes_already_selected'
          : 'independent_evidence_priority';
    if (item.unselectedReason !== expectedReason) {
      throw new Error('Wealth alternative reason differs from actual MUR selection: '+row.birth);
    }
    if (!item.claimId || !item.claimType?.startsWith('WEALTH_NATAL_MULTIFACTOR_') ||
        !item.claimMeaningValue || !item.headline || !item.paragraph ||
        !item.ruleId || !item.ruleVersion || !item.methodologyId ||
        !item.methodologyVersion || !item.sourceIds?.length ||
        item.upstreamClaimIds?.length < 2 || !item.factPaths?.length ||
        item.factPaths.length !== item.observedPositions?.length ||
        !item.factPaths.every(path=>
          /^derivedFacts[.]tenGods[.]value[.](year|month|day|hour)[.](stem|branch)[.]value$/u.test(path)) ||
        item.selectedAsMUR !== false || item.researchOnly !== true ||
        !item.unselectedExplanation ||
        !['already_represented_axis','no_additional_fact_path',
          'three_axes_already_selected','independent_evidence_priority']
          .includes(item.unselectedReason) ||
        chosen.has(item.claimId) || seen.has(item.claimId)) {
      throw new Error('Unselected Wealth T8 must preserve distinct original Claim evidence: '+row.birth);
    }
    seen.add(item.claimId);
    wealthAlternativeCount++;
  }
}
if (wealthAlternativeCount !== 766 || wealthCasesWithAlternatives !== 367) {
  throw new Error('Fixed 500 cohort lost independently unselected existing Wealth T8 alternatives');
}
// A partial MUR cannot remain partial when three genuinely distinct,
 // source-qualified T8 axes and new canonical paths are already emitted.
const CORE_AXES = new Set(['core','creation','management','planning']);
const canComposeThreeSourceOwnedWealthAxes = row => {
  const all = [...row.selectedEvidence,...row.eligibleAlternatives];
  for (const core of all.filter(item => CORE_AXES.has(item.axis))) {
    for (const first of all) {
      if (first === core || first.axis === 'context' || first.axis === core.axis ||
          !first.factPaths.some(path => !core.factPaths.includes(path))) continue;
      const used = new Set([...core.factPaths,...first.factPaths]);
      for (const second of all) {
        if (second === core || second === first || second.axis === 'context' ||
            second.axis === core.axis || second.axis === first.axis) continue;
        if (second.factPaths.some(path => !used.has(path))) return true;
      }
    }
  }
  return false;
};
const wealthPartialAlreadyCompletable = after.caseResults['재물'].filter(row =>
  row.state === 'partial' && canComposeThreeSourceOwnedWealthAxes(row));
if (wealthPartialAlreadyCompletable.length !== 0) {
  throw new Error('Actual emitted independent Wealth T8 axes are being hidden from MUR: '+
    wealthPartialAlreadyCompletable.map(row => row.birth).join(' / '));
}
const missingWealth = after.caseResults['재물'].filter(row => row.state === 'insufficient');
if (missingWealth.length !== 17 || missingWealth.some(row =>
    row.sectionCount !== 0 || row.eligibleAlternatives?.length !== 0 ||
    !row.wealthInsufficientEvidence ||
    row.wealthInsufficientEvidence.recoverable !== false ||
    row.wealthInsufficientEvidence.t8ClaimCount !== 0 ||
    !row.wealthInsufficientEvidence.t5?.length)) {
  throw new Error('The 17 insufficient Wealth reports must explain their source-owned T5 facts.');
}
const wealthBlockedByCause = Object.fromEntries([
  'no_wealth_t5_in_registered_channels',
  'wealth_t5_without_same_channel_partner',
].map(cause=>[cause,missingWealth.filter(row=>
  row.wealthInsufficientEvidence.cause===cause).length]));
if(wealthBlockedByCause.no_wealth_t5_in_registered_channels!==16 ||
   wealthBlockedByCause.wealth_t5_without_same_channel_partner!==1) {
  throw new Error('The 17 source-bound Wealth insufficiency reasons changed.');
}
if (patterns.verifiedMeaningPairs?.length < 100 ||
    patterns.controlledPairs?.length < 100 ||
    patterns.normalizedClaimMeaningProfiles < 100 ||
    patterns.verifiedMeaningPairs.some(pair =>
      !pair.distinctSelectedClaimMeaning ||
      pair.futureOutcomeValidationEstablished !== false ||
      JSON.stringify(pair.first?.meaningBasis) === JSON.stringify(pair.second?.meaningBasis) ||
      !pair.first?.koreanText || !pair.second?.koreanText) ||
    patterns.controlledPairs.some(pair =>
      pair.meaningDifferenceEstablished !== false ||
      pair.exactRegisteredClaimMeaningPreserved !== true ||
      JSON.stringify(pair.sharedNormalizedClaimMeaning) !==
        JSON.stringify(pair.secondNormalizedClaimMeaning) ||
      pair.evidenceDifferenceEstablished !== true ||
      pair.sharedCoarseMeaningSignature.length === 0)) {
  throw new Error('S6 meaning-vs-evidence contrasts must contain 100 positive and 100 negative witnesses');
}
const monthlyLinks = after.caseResults['이번 달']
  .flatMap(row => row.existingT9EvidenceLinks);
const temporalPremiseCoverage = {
  linkedIntervals: monthlyLinks.length,
  natalDayMasterResolved: monthlyLinks.filter(link =>
    link.premiseAssessment.natalDayMasterFact === 'resolved').length,
  dayunIntervalResolved: monthlyLinks.filter(link =>
    link.premiseAssessment.dayunIntervalFact === 'resolved').length,
  originalMonthlyT9Matched: monthlyLinks.filter(link =>
    link.premiseAssessment.originalMonthlyT9 === 'matched').length,
  methodQualifiedNatalInterpretations: monthlyLinks.filter(link =>
    link.premiseAssessment.methodQualifiedNatalInterpretation !== 'not_established').length,
  crossLayerSemanticAuthorities: monthlyLinks.filter(link =>
    link.premiseAssessment.annualDayunMonthlySemanticAuthority !== 'not_established').length,
};
if (monthlyLinks.length < 1000 ||
    temporalPremiseCoverage.methodQualifiedNatalInterpretations !== 0 ||
    temporalPremiseCoverage.crossLayerSemanticAuthorities !== 0) {
  throw new Error('Temporal premise facts cannot silently authorize T9 composition');
}
let lee2026StemCandidates = 0;
let lee2026UnsettledBranchOverlaps = 0;
let lee2026ChartsWithStemCandidates = 0;
let lee2026IntervalsWithBranchOverlap = 0;
for (const row of after.caseResults['이번 달']) {
  const evidence = row.lee2026StructuralEvidence;
  if (!evidence || !evidence.source?.paper ||
      !Array.isArray(evidence.natalStemCandidates) ||
      !Array.isArray(evidence.natalUnavailablePillars) ||
      !Array.isArray(evidence.hiddenStemUnavailablePillars) ||
      evidence.interpretationClaimEmissionAuthorized !== false ||
      evidence.mayPublish !== false || evidence.maySell !== false ||
      evidence.slices?.length !== row.compositionEvidence?.length) {
    throw new Error('Lee2026 original structural evidence absent or improperly authorized: '+row.birth);
  }
  if (evidence.natalStemCandidates.length) lee2026ChartsWithStemCandidates++;
  lee2026StemCandidates += evidence.natalStemCandidates.length;
  for (const candidate of evidence.natalStemCandidates) {
    const [a,b] = candidate.participants;
    if (!a || !b || a.stem === b.stem ||
        candidate.status !== 'pair_observed_transformation_unresolved' ||
        candidate.transformationEstablished !== false ||
        candidate.effectiveRootEstablished !== false ||
        candidate.sourceFactPaths.length < 2 ||
        !candidate.sourceFactPaths.includes('pillars.'+a.pillar+'.value.stem.value') ||
        !candidate.sourceFactPaths.includes('pillars.'+b.pillar+'.value.stem.value')) {
      throw new Error('Lee2026 stem pairing incorrectly inferred 合化 or effective rooting');
    }
  }
  for (const [i,slice] of evidence.slices.entries()) {
    const original=row.compositionEvidence[i];
    if (!original || slice.segmentId !== original.segmentId ||
        slice.startsAt !== original.startsAt ||
        slice.endsAtExclusive !== original.endsAtExclusive) {
      throw new Error('Lee2026 overlap must belong to the same Dayun/Jeol subinterval');
    }
    if (slice.overlaps.length) lee2026IntervalsWithBranchOverlap++;
    for (const overlap of slice.overlaps) {
      const identity=x=>[x.layer,x.pillar??'',x.branch].join(':');
      const shares=(rel)=>[rel.left,rel.right].some(x=>identity(x)===identity(overlap.participant));
      const others=(kind)=>original.relations.filter(rel=>rel.kind===kind && shares(rel))
        .map(rel=>identity(rel.left)===identity(overlap.participant) ? rel.right : rel.left);
      if (overlap.status !== 'both_structurally_observed_no_precedence' ||
          overlap.resultOrEventEstablished !== false || !overlap.sourceIds.length ||
          !overlap.clashWith.length || !overlap.sixCombinationWith.length ||
          JSON.stringify(others('branch_clash')) !== JSON.stringify(overlap.clashWith) ||
          JSON.stringify(others('branch_six_combination')) !==
            JSON.stringify(overlap.sixCombinationWith)) {
        throw new Error('Lee2026 collision cannot invent a winner or relation: '+row.birth);
      }
      lee2026UnsettledBranchOverlaps++;
    }
  }
}
if (lee2026StemCandidates === 0 || lee2026UnsettledBranchOverlaps === 0) {
  throw new Error('Fixed cohort did not exercise both Lee2026 positive observation branches');
}
let zipingAttestedBlocked = 0;
let zipingRemoteYearHourExamples = 0;
let zipingIncompleteIntermediate = 0;
let zipingWitnessCandidates = 0;
for (const row of after.caseResults['이번 달']) {
  const school=row.zipingSchoolWitnessEvidence;
  const lee=row.lee2026StructuralEvidence;
  if (!school || school.scope!=='school_specific_witness_conditions_only' ||
      !school.source?.original?.includes('donglishuzhai.net') ||
      school.T8T9InterpretationClaimAuthorized!==false ||
      school.mayPublish!==false || school.maySell!==false ||
      school.qualifications?.length!==lee.natalStemCandidates.length) {
    throw new Error('ZiPing school evidence missing or incorrect boundary: '+row.birth);
  }
  for(const [i,q] of school.qualifications.entries()) {
    const c=lee.natalStemCandidates[i];
    const stems=c.participants.map(p=>p.stem);
    const participants=c.participants.map(p=>p.pillar);
    const exactByEvidence=stems.includes('갑')&&stems.includes('기') &&
      q.observedInterveningGengPillars.length>0 &&
      q.disposition!=='incomplete_intervening_pillar_evidence';
    if (q.rootEffectQualified!==false || q.transformationQualified!==false ||
        q.fortuneOrLifeOutcomeAuthorized!==false ||
        JSON.stringify(q.participantPillars)!==JSON.stringify(participants) ||
        JSON.stringify(q.participantStems)!==JSON.stringify(stems) ||
        q.exactSourceNegativeConditionMatched!==exactByEvidence ||
        q.exactSourceNegativeConditionMatched !==
          (q.disposition==='explicit_ajiaji_intervening_geng_obstruction') ||
        !q.evidencePaths?.length) {
      throw new Error('ZiPing witness was promoted or forged: '+row.birth);
    }
    zipingWitnessCandidates++;
    if(q.exactSourceNegativeConditionMatched)zipingAttestedBlocked++;
    if(q.sourceDescribedJiaYearJiHourDistance)zipingRemoteYearHourExamples++;
    if(q.disposition==='incomplete_intervening_pillar_evidence')zipingIncompleteIntermediate++;
  }
}
let classicalDirectionMatches = 0;
let classicalDirectionExamplesCovered = 0;
for(const row of after.caseResults['이번 달']){
  const evidence=row.zipingClassicalDirectionEvidence;
  if(!evidence?.source?.original || evidence.generalizedDirectionAuthorized!==false ||
      evidence.eventsOrOutcomesAuthorized!==false || evidence.mayIssueT8T9Claim!==false ||
      evidence.mayPublish!==false || evidence.maySell!==false ||
      !Array.isArray(evidence.witnesses) ||
      (evidence.witnesses.length > 0) !==
        (evidence.observationStatus==='matched_classical_example')) {
    throw new Error('Classical direction evidence cannot be automatically promoted: '+row.birth);
  }
  if(evidence.witnesses.length) classicalDirectionExamplesCovered++;
  for(const witness of evidence.witnesses){
    if(!witness.sourceCaseId || !witness.conditionalExplanation ||
       !witness.natalFactPaths?.length || witness.annualFactPath!=='annualPillar.stem' ||
       witness.scientificallyValidatedEventPrediction!==false ||
       witness.classicalInterpretationOnly!==true ||
       witness.mayIssueT8T9Claim!==false || witness.mayPublish!==false ||
       witness.maySell!==false) {
      throw new Error('ZiPing textual example lacks exact school/authority boundary');
    }
    classicalDirectionMatches++;
  }
}
const annual = buildGeneralAnnualAuthorityBridgeReview();
const monthlyRegistry = createGeneralMonthlyReadingCandidateRegistry('2026-10-25T00:00:00.000Z');
const annualAuthorized = annual.authorityState.annualSpecificSourceAuthorityEstablished &&
  annual.authorityState.productionAdmissionAuthority;
const monthlyAuthorized = monthlyRegistry.pack.status === 'production';
const studyOnly = ['mayPublish', 'maySell', 'mayCallOfficial'].every(name =>
  Object.hasOwn(after.permissions ?? {}, name) && after.permissions[name] === false);
const qualityGate = {
  fixed500Execution:after.failedCases === 0,
  fixed500InputsUnchanged:menus.every(m=>m.calculationChanged===0),
  noMissingExplanation:menus.every(m=>m.unexplainedCases===0),
  officialPermissionsNotGranted:studyOnly,
  sourceBoundObservedPatterns:patterns.distinctSourceBoundEvidencePatterns,
  natalT8SourceBoundSections: sourcedInterpretationSections,
  natalT8ProvenanceComplete: true,
  inspectedPatterns:patterns.inspectedPatterns.length,
  controlledPairs:patterns.controlledPairs?.length??0,
  sourceMeaningContrastPairs:patterns.verifiedMeaningPairs?.length??0,
  normalizedSourceMeaningProfiles:patterns.normalizedClaimMeaningProfiles,
  contrastIsFuturePredictionValidation:false,
  originalMonthlyT9EvidenceLinksPreserved:menus.find(m=>m.name==='이번 달')?.existingT9LinkCoverage===500,
  temporalPremiseCoverage,
  lee2026StemCandidates,
  lee2026ChartsWithStemCandidates,
  lee2026UnsettledBranchOverlaps,
  lee2026IntervalsWithBranchOverlap,
  lee2026VerifiedNoTransformationOrPrecedence:true,
  zipingWitnessCandidates,
  zipingAttestedBlocked,
  zipingRemoteYearHourExamples,
  zipingIncompleteIntermediate,
  zipingNoT8T9MeaningPromoted:true,
  classicalDirectionMatches,
  classicalDirectionExamplesCovered,
  classicalDirectionNoModernFortuneAuthorized:true,
  newTemporalInterpretationClaimsIssued:0,
  annualSemanticAuthority:annualAuthorized,
  monthlySemanticAuthority:monthlyAuthorized,
  wealthInsufficientSourceTraces:missingWealth.length,
  wealthBlockedByCause,
  wealthNewlyRecoverableWithCurrentT8Rules:0,
  wealthUnselectedSourceBoundT8Claims:wealthAlternativeCount,
  wealthCasesWithUnselectedT8Claims:wealthCasesWithAlternatives,
  wealthAlternativesNeverPromotedToMUR:true,
  wealthPartialAlreadyCompletableWithEmittedT8:wealthPartialAlreadyCompletable.length,
  finalRoadmapAccepted:false,
};
const report = {
  scope:'saju fixed-seed 500×8 quality comparison',
  seed:after.seed, cases:after.count, reference:'2026-10-25T00:00:00.000Z',
  gate:'HOLD',
  reason:'연운과 월운의 원국 결합 의미 방법론·출처 권한이 확립되지 않아 전 로드맵 완료·통합 승격은 보류합니다.',
  qualityGate, menus,
  limitations:[
    '해석 유형 개수와 원문 개수는 실제 명리 해석의 진실성이나 다양성을 입증하지 않습니다.',
    '원국 구조 관측 패턴이 달라도 독립적인 미래 운세 결론이 추가된 것은 아닙니다.',
    '현재 연구 결과는 Official/Production/공개/저장/판매로 승격하지 않습니다.',
  ],
};
writeFileSync(jsonPath,JSON.stringify(report,null,2)+'\n','utf8');
const table = menus.map(m => '| '+m.name+' | '+m.beforeMeaningProfiles+' → '+m.afterMeaningProfiles+
  ' | '+m.meaningChanged+' | '+m.textChanged+' | '+m.unexplainedCases+' |').join('\n');
const examples=menus.filter(m=>m.example).map(m=>
  '### '+m.name+'\n\n- 명식 입력: '+m.example.birth+
  '\n- 의미 서명: '+m.example.meaningSignature+
  '\n- 실제 한국어 풀이 발췌: '+m.example.koreanExcerpt.replace(/\n/g,' ')+'\n').join('\n');
const markdown = '# 사주 고정 500건 × 8메뉴 개선 비교\n\n'+
  '판정: **HOLD — 로드맵 최종 완료/통합 불가**\n\n'+report.reason+'\n\n'+
  '고정 입력: 시드 '+report.seed+', 500명, 조회시각 '+report.reference+'\n\n'+
  '| 메뉴 | 해석 프로필 전후 | 의미 변경 사례 | 원문 변경 사례 | 무설명 공백 |\n'+
  '| --- | ---: | ---: | ---: | ---: |\n'+table+'\n\n'+
  '5개 원국 메뉴 T8 문단의 Claim·Rule·Methodology·Source·Fact 경로 확인: '+
  qualityGate.natalT8SourceBoundSections+'건 (누락 0).\n\n'+
  '검증된 출처 연결 관측 근거: '+qualityGate.sourceBoundObservedPatterns+'종; 표본 '+qualityGate.inspectedPatterns+
  '종; 계산 근거가 다른 대조 입력쌍 '+qualityGate.controlledPairs+'쌍. 이 숫자는 독립 운세 수가 아닙니다.\n\n'+
  '계산 입력 유지: '+qualityGate.fixed500InputsUnchanged+
  ', 오류 0: '+qualityGate.fixed500Execution+
  ', 무설명 공백 0: '+qualityGate.noMissingExplanation+
  ', 연구 권한 보존: '+qualityGate.officialPermissionsNotGranted+'\n\n'+
  '연운 계산 사실 연결: '+menus.find(m=>m.name==='올해').calculatedStructureCoverage+
  '/500, 월운 계산 사실 연결: '+menus.find(m=>m.name==='이번 달').calculatedStructureCoverage+
  '/500. 관계 조건 결합: '+menus.find(m=>m.name==='올해').compositionCoverage+
  '/500, 계산 관계 패턴 '+menus.find(m=>m.name==='올해').compositionVariants+
  '종. 이 숫자는 새로운 예측·의미 해석을 뜻하지 않습니다.\n\n'+
  '기존 월운 T9 연구 Claim에 연결한 실제 계산 구간: '+
  menus.find(m=>m.name==='이번 달').existingT9LinkedClaims+
  '개 / 총 계산 구간 '+menus.find(m=>m.name==='이번 달').existingT9LinkTotal+
  '개. 대운–연운 충·육합 관측 구간 '+
  menus.find(m=>m.name==='이번 달').annualDayunObservedMatches+
  '개. 새로운 해석 Claim 발행 0개 (R153/R154 source authority HOLD).\n\n'+
  '원본 월운 T9 연결 구간 '+qualityGate.temporalPremiseCoverage.linkedIntervals+
  '개 중 원국 일간 확인 '+qualityGate.temporalPremiseCoverage.natalDayMasterResolved+
  ', 대운 구간 확인 '+qualityGate.temporalPremiseCoverage.dayunIntervalResolved+
  ', 원본 T9 확인 '+qualityGate.temporalPremiseCoverage.originalMonthlyT9Matched+
  '. 그러나 학파별 원국 해석 전제 확립 '+qualityGate.temporalPremiseCoverage.methodQualifiedNatalInterpretations+
  ', 대운·연운·월운 합성 의미 권한 '+qualityGate.temporalPremiseCoverage.crossLayerSemanticAuthorities+
  '. 계산 사실이 있어도 해석 권한이 자동으로 생기지 않습니다.\n\n'+
  '정규화된 기존 Claim 의미 프로필: '+qualityGate.normalizedSourceMeaningProfiles+
  '종, 실제 등록 Claim 의미가 다른 명식 대조 100쌍, 같은 해석 프로필에서 선택 근거만 다른 대조 100쌍.'+
  ' 동일 의미가 다른 계산 위치에서 반복되는 것은 새로운 운세로 세지 않습니다.'+
  ' 어떤 것도 실제 미래 결과 예측 정확도를 검증하지 않습니다.\n\n'+
  '재물 partial 359명 가운데 이미 발행된 적격 T8만 다시 선택해 독립 3축을 완성할 수 있는 명식 '+qualityGate.wealthPartialAlreadyCompletableWithEmittedT8+'명.'+
  ' 재물 부족 17명 중 기존 T8 근거로 복구 가능 0명; 재성 T5 관측 없음 16명, 재성은 있으나 같은 채널 조합 상대 없음 1명.'+
  ' T5 실제 위치 및 Claim·Rule·Source는 각 사례별 별도 기록합니다.\n\n'+
  '## 실제 한국어 결과 예시\n\n'+examples+'\n## 미확립 범위\n\n'+
  report.limitations.map(x=>'- '+x).join('\n')+'\n';
writeFileSync(markdownPath,markdown,'utf8');
process.stdout.write('SAJU_500_QUALITY_GATE '+JSON.stringify(qualityGate)+'\n');
