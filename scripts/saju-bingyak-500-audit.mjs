import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import assert from 'node:assert/strict';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const [samplePath, outputPath] = process.argv.slice(2);
if (!samplePath || !outputPath) {
  throw new Error('Usage: node scripts/saju-bingyak-500-audit.mjs <500-menu-report.json> <output.json>');
}
const sample = JSON.parse(readFileSync(samplePath, 'utf8'));
assert.equal(sample.count, 500);
assert.equal(sample.failedCases, 0);
assert.equal(sample.wealthChartDiagnostics.length, 500);
assert.equal(new Set(sample.wealthChartDiagnostics.map((row) => row.birth)).size, 500);

const now = new Date('2026-11-28T12:00:00.000Z');
const rows = sample.wealthChartDiagnostics.map(({ birth, birthInput }) => {
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot(birthInput, { now });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  assert.equal(assessment.scenarios.length, 1);
  const scenario = assessment.scenarios[0];
  const use = scenario.bingyakUse;
  const comparison = scenario.bingyakMethodComparison;
  assert.deepEqual(assessment.evidenceIndex[use.claim.claimId], use.index);
  assert.deepEqual(assessment.evidenceIndex[comparison.claim.claimId], comparison.index);
  assert.equal(use.globalAssignmentAuthorized, false);
  assert.equal(use.researchOnly, true);
  assert.equal(comparison.forceSingleWinner, false);
  if (use.status === 'resolved') {
    assert.ok(use.diseases.some((disease) => disease.state === 'confirmed'));
    assert.ok(use.resolvedDiseaseIds.length > 0);
    assert.equal(use.unresolvedDiseaseIds.length, 0);
    assert.ok(use.medicines.some((medicine) => medicine.state === 'effective'));
  }
  const band = use.status === 'resolved' ? 'confirmed'
    : ['partially_resolved', 'medicine_constrained'].includes(use.status) ? 'conditional'
      : use.status === 'no_disease_observed' ? 'no_disease_observed' : 'withheld';
  const pillars = Object.fromEntries(['year', 'month', 'day', 'hour'].map((slot) => {
    const pillar = scenario.pillars[slot];
    return [slot, pillar ? pillar.stem.hanja + pillar.branch.hanja : null];
  }));
  return {
    birth,
    calculationHash: snapshot.calculationHash,
    pillars,
    status: use.status,
    band,
    diseaseCount: use.diseases.length,
    confirmedDiseaseCount: use.diseases.filter((disease) => disease.state === 'confirmed').length,
    conditionalDiseaseCount: use.diseases.filter((disease) => disease.state === 'conditional').length,
    resolvedDiseaseCount: use.resolvedDiseaseIds.length,
    unresolvedDiseaseCount: use.unresolvedDiseaseIds.length,
    medicineCount: use.medicines.length,
    effectiveMedicineCount: use.medicines.filter((medicine) => medicine.state === 'effective').length,
    partialMedicineCount: use.medicines.filter((medicine) => medicine.state === 'partial').length,
    constrainedMedicineCount: use.medicines.filter((medicine) => medicine.state === 'constrained').length,
    missingMedicineCount: use.medicines.filter((medicine) => medicine.state === 'missing').length,
    excessiveMedicineCount: use.medicines.filter((medicine) => medicine.state === 'excessive').length,
    hasEffectiveMedicinePath: use.favorable.length > 0,
    favorable: use.favorable,
    conditionalFavorable: use.conditionalFavorable,
    unfavorable: use.unfavorable,
    conditionalUnfavorable: use.conditionalUnfavorable,
    confirmedSideEffectTargetCount: use.medicines.reduce((total, medicine) => total +
      medicine.sideEffects.filter((id) => use.diseases.some((disease) => disease.id === id && disease.state === 'confirmed')).length, 0),
    conditionalSideEffectTargetCount: use.medicines.reduce((total, medicine) => total +
      medicine.sideEffects.filter((id) => use.diseases.some((disease) => disease.id === id && disease.state === 'conditional')).length, 0),
    medicineRelievesConfirmedDisease: use.medicines.some((medicine) =>
      medicine.state === 'effective' && medicine.diseaseIds.some((id) => use.resolvedDiseaseIds.includes(id))),
    medicineOnlyConditionalOrPartial: use.medicines.some((medicine) =>
      medicine.state === 'partial' || medicine.state === 'constrained' ||
      (medicine.state === 'effective' && medicine.diseaseIds.every((id) => !use.resolvedDiseaseIds.includes(id)))),
    hasPostResolutionRisk: use.postResolutionRisks.length > 0,
    diseases: use.diseases.map((disease) => ({
      id: disease.id, kind: disease.kind, priority: disease.priority, state: disease.state,
      sourceElement: disease.sourceElement, targetElement: disease.targetElement,
      sourcePathIds: disease.sourcePathIds, targetPathIds: disease.targetPathIds,
      blockerElement: disease.blockerElement, blockerPathIds: disease.blockerPathIds,
      cause: disease.cause, affectedScope: disease.affectedScope, evidence: disease.evidence,
    })),
    medicines: use.medicines.map((medicine) => ({
      id: medicine.id, action: medicine.action, element: medicine.element, state: medicine.state,
      diseaseIds: medicine.diseaseIds, pathIds: medicine.pathIds,
      blockerPathIds: medicine.blockerPathIds, sideEffects: medicine.sideEffects,
      explanation: medicine.explanation, conditions: medicine.conditions,
    })),
    paths: use.paths.map((path) => ({
      id: path.id, slot: path.slot, channel: path.channel, stem: path.stem,
      element: path.element, role: path.role, state: path.state,
      visiblePositions: path.visiblePositions, rootPositions: path.rootPositions,
      seasonalPhase: path.seasonalPhase, notes: path.notes,
    })),
    comparison: comparison.status,
    conflictMethods: [...new Set(comparison.conflicts.map((conflict) => conflict.method))],
    holds: use.holds,
  };
});

const tally = (values) => values.reduce((counts, value) => {
  counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}, {});
const count = (predicate) => rows.filter(predicate).length;
const summary = {
  sampleSize: rows.length,
  uniqueBirths: new Set(rows.map((row) => row.birth)).size,
  bands: tally(rows.map((row) => row.band)),
  statuses: tally(rows.map((row) => row.status)),
  noDiseaseObserved: count((row) => row.status === 'no_disease_observed'),
  diseaseUncertain: count((row) => row.status === 'disease_uncertain'),
  confirmedUse: count((row) => row.band === 'confirmed'),
  conditionalUse: count((row) => row.band === 'conditional'),
  withheldUse: count((row) => row.band === 'withheld'),
  confirmedDiseaseWithoutEffectiveMedicine: count((row) =>
    row.confirmedDiseaseCount > 0 && row.effectiveMedicineCount === 0),
  medicineMissing: count((row) => row.status === 'medicine_missing'),
  multipleDiseaseCases: count((row) => row.diseaseCount > 1),
  multipleMedicineCases: count((row) => row.medicineCount > 1),
  multipleDiseaseAndMedicineUnresolved: count((row) =>
    row.diseaseCount > 1 && row.medicineCount > 1 && row.unresolvedDiseaseCount > 0),
  complexMultipleDiseaseUnresolved: count((row) =>
    row.status === 'complex' || (row.diseaseCount > 1 && row.unresolvedDiseaseCount > 0)),
  overcorrected: count((row) => row.status === 'overcorrected'),
  effectiveMedicinePathCases: count((row) => row.hasEffectiveMedicinePath),
  conditionalMedicinePathCases: count((row) => row.conditionalFavorable.length > 0),
  confirmedDiseaseSourceCases: count((row) => row.unfavorable.length > 0),
  conditionalDiseaseSourceCases: count((row) => row.conditionalUnfavorable.length > 0),
  casesWithConfirmedSideEffectTargets: count((row) => row.confirmedSideEffectTargetCount > 0),
  casesWithConditionalSideEffectTargets: count((row) => row.conditionalSideEffectTargetCount > 0),
  casesWithMedicineRelievingConfirmedDisease: count((row) => row.medicineRelievesConfirmedDisease),
  casesWithOnlyConditionalOrPartialMedicine: count((row) => row.medicineOnlyConditionalOrPartial),
  casesWithNoDiseaseAndNoFavorability: count((row) =>
    row.status === 'no_disease_observed' && row.favorable.length === 0 &&
    row.conditionalFavorable.length === 0 && row.unfavorable.length === 0 &&
    row.conditionalUnfavorable.length === 0),
  postResolutionRiskCases: count((row) => row.hasPostResolutionRisk),
  methodComparisons: tally(rows.map((row) => row.comparison)),
  conflictMethods: tally(rows.flatMap((row) => row.conflictMethods)),
  globalAssignmentAuthorized: false,
};
writeFileSync(outputPath, JSON.stringify({ summary, rows }, null, 2) + '\n', 'utf8');
process.stdout.write(JSON.stringify(summary) + '\n');
