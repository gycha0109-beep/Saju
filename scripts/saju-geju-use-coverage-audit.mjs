import console from 'node:console';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const [samplePath, outputPath] = process.argv.slice(2);
if (!samplePath || !outputPath) throw new Error('Usage: node scripts/saju-geju-use-coverage-audit.mjs <500-menu report> <output.json>');
const sample = JSON.parse(readFileSync(samplePath, 'utf8'));
assert.equal(sample.count, 500);
assert.equal(sample.failedCases, 0);
const inputs = sample.wealthChartDiagnostics;
assert.equal(inputs.length, 500);
assert.equal(new Set(inputs.map((row) => row.birth)).size, 500);
const now = new Date('2026-11-28T03:00:00Z');
const rows = inputs.map(({ birth, birthInput }) => {
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot(birthInput, { now });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  assert.equal(assessment.scenarios.length, 1);
  const { gejuUse: use, patternJudgment: pattern, strengthJudgment: strength } = assessment.scenarios[0];
  assert.deepEqual(assessment.evidenceIndex[use.claim.claimId], use.index);
  assert.equal(use.globalAssignmentAuthorized, false);
  if (use.status === 'confirmed') {
    assert.ok(use.functionalUse.length > 0);
    assert.equal(pattern.formation, 'formed');
  } else assert.equal(use.functionalUse.length, 0);
  return { birth, calculationHash: snapshot.calculationHash, pattern: pattern.status,
    family: pattern.selected?.family ?? null, strength: strength.verdict,
    status: use.status, monthUse: use.monthUseState, functionalUse: use.functionalUse,
    conditionalUse: use.conditionalUse, favorable: use.favorable,
    conditionalFavorable: use.conditionalFavorable, unfavorable: use.unfavorable,
    rescue: use.rescue ?? null, holds: use.holds,
    alternatives: use.routes.filter((r) => r.basis === 'conditional_source_route').map((r) => ({ action: r.action, state: r.state, helper: r.helper })),
  };
});
const tally = (key) => rows.reduce((counts, row) => {
  const value = row[key] ?? 'none';
  counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}, {});
const summary = { births: rows.length, statuses: { confirmed: 0, conditional: 0, withheld: 0, ...tally('status') },
  pattern: tally('pattern'), strength: tally('strength'), monthUse: tally('monthUse'),
  confirmedFavorable: rows.filter((r) => r.favorable.length).length,
  conditionalFavorable: rows.filter((r) => r.conditionalFavorable.length).length,
  localUnfavorable: rows.filter((r) => r.unfavorable.length).length,
  rescue: rows.filter((r) => r.rescue).length,
  alternativeCases: rows.filter((r) => r.alternatives.length).length,
  globalAssignmentAuthorized: false };
writeFileSync(outputPath, JSON.stringify({ summary, rows }, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(summary));
