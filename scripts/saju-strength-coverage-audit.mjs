import console from 'node:console';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const NOW = new Date('2026-11-28T03:00:00Z');
const [samplePath, outputPath, baselinePath] = process.argv.slice(2);
if (!samplePath || !outputPath) {
  throw new Error(
    'Usage: node scripts/saju-strength-coverage-audit.mjs <500-menu report> <output.json> [previous-strength-report.json]',
  );
}
const sample = JSON.parse(readFileSync(samplePath, 'utf8'));
const inputs = sample.wealthChartDiagnostics;
assert.equal(sample.count, 500);
assert.equal(sample.failedCases, 0);
assert.equal(inputs.length, 500);
assert.equal(new Set(inputs.map((row) => row.birth)).size, 500);

const members = new Set(['officer', 'output', 'wealth']);
const tally = (labels) =>
  Object.fromEntries(
    [...labels.reduce((out, label) => out.set(label, (out.get(label) ?? 0) + 1), new Map())].sort(
      ([a], [b]) => a.localeCompare(b),
    ),
  );
const unique = (items) => [...new Set(items)];

function blockers(scenario, judgment) {
  const activePressure = judgment.paths.filter(
    (p) => members.has(p.role) && p.state === 'effective',
  );
  const pendingPressure = judgment.paths.filter(
    (p) => members.has(p.role) && p.state === 'withheld',
  );
  const pendingRoots = judgment.roots.filter((r) =>
    ['withheld', 'partially_weakened', 'limited'].includes(r.state),
  );
  const pendingSupport = judgment.paths.filter(
    (p) => !members.has(p.role) && p.state === 'withheld',
  );
  const monthRoot = judgment.roots.find((r) => r.position === 'month');
  const relevantPaths = [...pendingPressure, ...pendingRoots, ...pendingSupport];
  const pathRelations = (path) => path.blockingRelationIds ?? path.relationIds;
  const relations = unique(relevantPaths.flatMap(pathRelations));
  const reasons = unique([
    ...judgment.reasons,
    ...(scenario.seasonal ? [] : ['month_evidence_unavailable']),
    ...(judgment.verdict === 'withheld' && pendingRoots.length ? ['root_function_unsettled'] : []),
    ...(judgment.verdict === 'withheld' && pendingSupport.length
      ? ['support_route_unsettled']
      : []),
    ...(judgment.verdict === 'withheld' && activePressure.some((p) => p.counterPositions.length)
      ? ['competing_operating_paths']
      : []),
    ...(judgment.verdict === 'withheld' && pendingPressure.length
      ? ['challenge_path_unsettled']
      : []),
    ...(judgment.verdict === 'withheld' &&
    scenario.seasonal?.phase === '旺' &&
    monthRoot?.state === 'withheld' &&
    pathRelations(monthRoot).length
      ? ['month_root_relation_unsettled']
      : []),
    ...(judgment.verdict === 'withheld' &&
    pendingRoots.some((r) => r.rootClass === 'earth_root_class_unresolved')
      ? ['earth_root_quality_unsettled']
      : []),
  ]);
  return {
    reasons,
    relationIds: relations,
    relationKinds: unique(relations.map((id) => id.split(':')[0])),
    multipleRelationCandidates: relations.length > 1,
    complexRelations: relevantPaths.some((path) => unique(pathRelations(path)).length > 1),
    competingSupportAndPressure:
      activePressure.length > 0 &&
      (judgment.roots.some((r) => r.state === 'working') ||
        judgment.paths.some((p) => !members.has(p.role) && p.state === 'effective')),
    middle: {
      resourceSeason: scenario.seasonal?.phase === '相' && judgment.monthRole === 'resource',
      workingDayRoot: judgment.roots.some((r) => r.position === 'day' && r.state === 'working'),
      workingMonthResource: judgment.paths.some(
        (p) =>
          p.slot === 'month' &&
          p.channel === 'branch' &&
          p.role === 'resource' &&
          p.state === 'effective',
      ),
      groundedOutlet: activePressure.some(
        (p) =>
          p.channel === 'stem' &&
          p.slot !== 'year' &&
          p.role === 'output' &&
          p.origin.length > 0 &&
          p.counterPositions.length === 0,
      ),
      rivalPressure: activePressure.some((p) => p.role !== 'output') || pendingPressure.length > 0,
    },
  };
}

const rows = inputs.map(({ birth, birthInput }) => {
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot(birthInput, { now: NOW });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
  return {
    birth,
    calculationHash: snapshot.calculationHash,
    scenarios: assessment.scenarios.map((scenario) => {
      const j = scenario.strengthJudgment;
      const { reasons, ...details } = blockers(scenario, j);
      const primary = j.primaryReason ?? j.reasons[0] ?? null;
      return {
        scenarioRef: scenario.scenarioRef ?? null,
        pillars: Object.fromEntries(
          Object.entries(scenario.pillars).map(([slot, p]) => [
            slot,
            p ? p.stem.hanja + p.branch.hanja : null,
          ]),
        ),
        verdict: j.verdict,
        rule: j.rule ?? null,
        primary,
        secondary: reasons.filter((reason) => reason !== primary),
        specialSignals: scenario.specialPattern.signals,
        specialReview: j.specialReview ?? [],
        ordinaryTrial: j.ordinaryTrial ?? null,
        independentRelationIds: j.independentRelationIds ?? [],
        evidence: {
          phase: scenario.seasonal?.phase ?? null,
          roots: j.roots.map(
            ({ position, state, rootClass, relationIds, blockingRelationIds }) => ({
              position,
              state,
              rootClass,
              relationIds,
              blockingRelationIds,
            }),
          ),
          paths: j.paths.map(
            ({
              slot,
              channel,
              role,
              state,
              origin,
              counterPositions,
              relationIds,
              blockingRelationIds,
            }) => ({
              slot,
              channel,
              role,
              state,
              origin,
              counterPositions,
              relationIds,
              blockingRelationIds,
            }),
          ),
        },
        ...details,
      };
    }),
  };
});
const cases = rows.flatMap((row) => row.scenarios);
const holds = cases.filter((row) => row.verdict === 'withheld');
const special = cases.filter((row) => row.verdict === 'special_structure_review_required');
const ordinary = cases.filter((row) => ['strong', 'weak', 'balanced'].includes(row.verdict));
const middleStages = {
  resourceSeason: (m) => m.resourceSeason,
  withWorkingDayRoot: (m) => m.resourceSeason && m.workingDayRoot,
  withWorkingMonthResource: (m) => m.resourceSeason && m.workingDayRoot && m.workingMonthResource,
  withGroundedOutlet: (m) =>
    m.resourceSeason && m.workingDayRoot && m.workingMonthResource && m.groundedOutlet,
  withoutRivalPressure: (m) =>
    m.resourceSeason &&
    m.workingDayRoot &&
    m.workingMonthResource &&
    m.groundedOutlet &&
    !m.rivalPressure,
};
const summary = {
  births: rows.length,
  scenarios: cases.length,
  verdicts: tally(cases.map((row) => row.verdict)),
  ordinaryRules: tally(ordinary.map((row) => row.rule)),
  holdPrimary: tally(holds.map((row) => row.primary)),
  holdSecondary: tally(holds.flatMap((row) => row.secondary)),
  holdsWithComplexRelations: holds.filter((row) => row.complexRelations).length,
  holdsWithMultipleRelationCandidates: holds.filter((row) => row.multipleRelationCandidates).length,
  holdRelationKinds: tally(holds.flatMap((row) => row.relationKinds)),
  specialSignalCombinations: tally(
    special.map((row) => row.specialSignals.join('+') || 'exclusive'),
  ),
  specialSignalStatuses: tally(
    cases.flatMap((row) =>
      unique(row.specialReview.map((signal) => signal.signal + ':' + signal.state)),
    ),
  ),
  competingSupportAndPressure: cases.filter((row) => row.competingSupportAndPressure).length,
  middleStages: Object.fromEntries(
    Object.entries(middleStages).map(([key, match]) => [
      key,
      cases.filter((row) => match(row.middle)).length,
    ]),
  ),
};
let comparison = null;
if (baselinePath) {
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
  assert.equal(baseline.rows.length, rows.length);
  const transitions = [];
  const exemplars = [];
  const previousSpecialOutcomes = [];
  const pathwaysWithNoAdmittedSupport = [];
  for (const [index, row] of rows.entries()) {
    const before = baseline.rows[index];
    assert.equal(row.birth, before.birth);
    assert.equal(row.calculationHash, before.calculationHash);
    assert.deepEqual(
      row.scenarios.map((s) => s.scenarioRef),
      before.scenarios.map((s) => s.scenarioRef),
    );
    for (const [i, after] of row.scenarios.entries()) {
      const previous = before.scenarios[i];
      transitions.push(previous.verdict + ' -> ' + after.verdict);
      for (const path of after.evidence.paths) {
        const oldPath = previous.evidence.paths.find(
          (item) =>
            item.slot === path.slot && item.channel === path.channel && item.role === path.role,
        );
        if (oldPath?.state === 'withheld' && path.state === 'observed')
          pathwaysWithNoAdmittedSupport.push({
            birth: row.birth,
            slot: path.slot,
            role: path.role,
            channel: path.channel,
          });
      }
      if (previous.verdict === 'special_structure_review_required') {
        const states = after.specialReview.map((item) => item.state);
        previousSpecialOutcomes.push(
          after.verdict !== 'special_structure_review_required'
            ? 'ordinary_path_plausible'
            : ([
                'conflicts_with_ordinary',
                'credible_candidate',
                'partial_conditions',
                'insufficient_information',
              ].find((state) => states.includes(state)) ?? 'unresolved'),
        );
      }
      if (previous.verdict !== after.verdict) {
        exemplars.push({
          birth: row.birth,
          previousVerdict: previous.verdict,
          previousPrimary: previous.primary,
          verdict: after.verdict,
          rule: after.rule,
          primary: after.primary,
          specialReview: after.specialReview,
        });
      }
    }
  }
  comparison = {
    transitions: tally(transitions),
    previousSpecialOutcomes: tally(previousSpecialOutcomes),
    pathwaysWithNoAdmittedSupport,
    changedRows: exemplars,
  };
}
writeFileSync(outputPath, JSON.stringify({ summary, comparison, rows }, null, 2) + '\n');
console.log(
  JSON.stringify(
    {
      summary,
      transitions: comparison?.transitions ?? null,
      previousSpecialOutcomes: comparison?.previousSpecialOutcomes ?? null,
    },
    null,
    2,
  ),
);
