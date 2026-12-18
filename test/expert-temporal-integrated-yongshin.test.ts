import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { resolveDayunTemporalContext } from '../src/reading/dayun-temporal-context.js';
import { deriveTemporalBranchRelationQualifiersV1 } from '../src/reading/annual-structural-impact-producer.js';

const NOW = new Date('2026-11-30T00:00:00.000Z');
const TARGET_YEAR = 2026;
const TARGET_MONTH = 9;
const REFERENCE = '2026-09-03T13:00:00.000Z';

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || typeof value !== 'object') return value;
  const object = value as object;
  if (seen.has(object)) return value;
  seen.add(object);
  for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child, seen);
  return Object.freeze(value);
}

function birthInputs(count: number): BirthInput[] {
  let seed = 0x5a1a2030;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const pad = (value: number) => String(value).padStart(2, '0');
  const used = new Set<string>();
  const result = [];
  while (result.length < count) {
    const year = 1970 + Math.floor(random() * 30);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
    const hour = Math.floor(random() * 24);
    const minute = Math.floor(random() * 60);
    const sex = random() < 0.5 ? 'male' as const : 'female' as const;
    const key = [year, pad(month), pad(day), pad(hour), pad(minute), sex].join('-');
    if (used.has(key)) continue;
    used.add(key);
    result.push({
      calendarType: 'solar' as const,
      date: { year, month, day },
      time: { known: true as const, hour, minute },
      sexForTraditionalCalculation: sex,
    });
  }
  return result;
}

function calculate(input: BirthInput) {
  return calculateCanonicalSajuSnapshot(input, PRODUCTION_DEFAULT_CALCULATION_POLICY, { now: NOW });
}

describe('Expert temporal integrated Yongshin V1', () => {
  it('integrates 100 comparison charts while preserving every natal method result and claim', () => {
    const inputs = birthInputs(100);
    expect(inputs).toHaveLength(100);
    const seen = new Set<string>();
    let dayunLayerCount = 0;
    let methodEffectCount = 0;
    let sourceScopedBreakCount = 0;
    let settlementObservationCount = 0;
    let settlementStateChangeCount = 0;

    for (const input of inputs) {
      const snapshot = calculate(input);
      const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
      const baselineScenario = assessment.scenarios[0];
      if (baselineScenario === undefined) throw new Error('Expected a natal assessment scenario.');
      const baseline = baselineScenario.integratedYongshin;
      deepFreeze(snapshot);
      deepFreeze(assessment);

      const temporal = buildExpertTemporalIntegratedYongshin({
        snapshot,
        assessment,
        targetYear: TARGET_YEAR,
        targetMonth: TARGET_MONTH,
        referenceDateTime: REFERENCE,
      });
      const scenario = temporal.scenarios[0];
      if (scenario === undefined) throw new Error('Expected a temporal assessment scenario.');

      seen.add(snapshot.snapshotId);
      expect(temporal.snapshotId).toBe(snapshot.snapshotId);
      expect(temporal.calculationHash).toBe(snapshot.calculationHash);
      expect(temporal.relationCoverage.observed).toContain('source_scoped_branch_break');
      expect(temporal.relationCoverage.withheld).toContain('non_isolated_branch_punishment');
      expect(scenario.natalBaseline).toBe(baseline);
      expect(scenario.natalBaseline.methods.map((method) => method.method)).toEqual([
        'geju', 'fuyi', 'tiaohou', 'bingyak', 'tongguan', 'jonggyeok',
      ]);
      expect(scenario.natalStructure.strengthJudgment).toBe(baselineScenario.strengthJudgment);
      expect(scenario.natalStructure.patternJudgment).toBe(baselineScenario.patternJudgment);
      expect(scenario.natalStructure.specialPattern).toBe(baselineScenario.specialPattern);
      expect(scenario.natalStructure.jonggyeokUse).toBe(baselineScenario.jonggyeokUse);
      expect(scenario.natalStructure.rootRelation).toBe(baselineScenario.rootRelation);
      expect(scenario.natalStructure.clashRootEffects).toBe(baselineScenario.clashRootEffects);
      expect(scenario.natalStructure.branchBreaks).toBe(baselineScenario.branchBreaks);
      expect(scenario.natalClaims).toContain(baselineScenario.patternJudgment.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.gejuUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.fuyiUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.tiaohouUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.bingyakUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.tongguanUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.jonggyeokUse.claim);
      expect(scenario.natalClaims).toContain(baselineScenario.integratedYongshin.claim);
      if (baselineScenario.strengthJudgment.claim !== undefined) {
        expect(scenario.natalClaims).toContain(baselineScenario.strengthJudgment.claim);
      }
      expect(scenario.natalEvidence).toContain(baselineScenario.patternJudgment.index);
      expect(scenario.natalEvidence).toContain(baselineScenario.integratedYongshin.index);
      expect(scenario.natalEvidence).toHaveLength(
        8 + (baselineScenario.strengthJudgment.index === undefined ? 0 : 1),
      );
      expect(scenario.dayun.status).toBe('resolved');
      expect(scenario.dayun.layers.length).toBeGreaterThanOrEqual(1);
      expect(scenario.annual.layer.layer).toBe('annual');
      expect(scenario.monthly.map((layer) => layer.layer.periodKey)).toEqual([
        'monthly:2026-09:before_jeol',
        'monthly:2026-09:after_jeol',
      ]);
      expect(scenario.monthly.filter((layer) => layer.layer.activeAtReference)).toHaveLength(1);
      expect(scenario.dayunAnnualInteractions).toHaveLength(scenario.dayun.layers.length);
      expect(scenario.annualMonthlyInteractions).toHaveLength(2);
      expect(scenario.timepoints).toHaveLength(scenario.dayun.layers.length * 2);
      expect(scenario.finalJudgment.netFortunePolarity).toBe('not_assigned');
      expect(scenario.finalJudgment.globalYongshinAssignmentAuthorized).toBe(false);
      expect(scenario.finalJudgment.permanentNatalMutationAuthorized).toBe(false);

      for (const layer of [
        ...scenario.dayun.layers,
        scenario.annual,
        ...scenario.monthly,
      ]) {
        dayunLayerCount += layer.layer.layer === 'dayun' ? 1 : 0;
        expect(layer.methodEffects).toHaveLength(6);
        expect(layer.methodRelationships).toHaveLength(15);
        settlementObservationCount += layer.stemSettlementEffects.observations.length;
        settlementStateChangeCount += layer.stemSettlementEffects.observations
          .filter((observation) => observation.stateChanged).length;
        sourceScopedBreakCount += layer.natalStructuralRelations
          .filter((relation) => relation.kind === 'branch_break').length;
        expect(layer.methodEffects.map((item) => item.baselineClaimId)).toEqual(
          baseline.methods.map((item) => item.claimId),
        );
        expect(layer.patternObservation.resultingPatternStatus).toBe('not_recomputed');
        expect(layer.rootObservation.rootStrengtheningOrDamage).toBe('not_adjudicated');
        expect(layer.domainObservations.diseaseAndRescue.diseaseStateChange).toBe(layer.bingyakEffects.summary.diseaseStateChange);
        expect(layer.domainObservations.diseaseAndRescue.rescueStateChange).toBe(layer.bingyakEffects.summary.rescueStateChange);
        expect(layer.domainObservations.diseaseAndRescue.timeEffects).toBe(layer.bingyakEffects);
        expect(layer.bingyakEffects.baseline.claimId).toBe(baselineScenario.bingyakUse.claim.claimId);
        expect(layer.bingyakEffects.baselineClaimIds).toContain(baselineScenario.bingyakUse.claim.claimId);
        expect(layer.bingyakEffects.natalClaimMutationAuthorized).toBe(false);
        expect(layer.bingyakEffects.natalDiseaseRewritten).toBe(false);
        expect(layer.bingyakEffects.natalMedicineRewritten).toBe(false);
        expect(layer.bingyakEffects.natalRescueRewritten).toBe(false);
        expect(layer.bingyakEffects.yongshinReselected).toBe(false);
        expect(scenario.temporalClaims).toContain(layer.bingyakEffects.claim);
        expect(scenario.temporalEvidence).toContain(layer.bingyakEffects.index);
        expect(layer.domainObservations.mediation.formationOrCollapse).toBe('not_adjudicated');
        methodEffectCount += layer.methodEffects.reduce(
          (total, method) => total + method.candidateEffects.length,
          0,
        );
        for (const relation of layer.natalStructuralRelations) {
          expect(relation.semantics.transformationEstablished).toBe(false);
          expect(relation.semantics.fortunePolarityAssigned).toBe(false);
        }
      }

      for (const interaction of [
        ...scenario.dayunAnnualInteractions,
        ...scenario.annualMonthlyInteractions,
      ]) {
        expect(interaction.semantics.layersRemainIndependent).toBe(true);
        for (const relation of interaction.structuralRelations) {
          expect(relation.participants.some((item) => item.layer === interaction.leftLayer)).toBe(true);
          expect(relation.participants.some((item) => item.layer === interaction.rightLayer)).toBe(true);
        }
        for (const relation of interaction.combinedNatalThreeCombinations) {
          expect(relation.participants.map((item) => item.layer)).toEqual([
            interaction.leftLayer,
            interaction.rightLayer,
            'natal',
          ]);
        }
      }
    }

    expect(seen.size).toBe(100);
    expect(dayunLayerCount).toBeGreaterThanOrEqual(100);
    expect(methodEffectCount).toBeGreaterThan(0);
    expect(sourceScopedBreakCount).toBeGreaterThan(0);
    expect(settlementObservationCount).toBeGreaterThanOrEqual(settlementStateChangeCount);
  }, 120_000);

  it('reuses the isolated branch-punishment qualifier for a monthly source without assigning an effect', () => {
    const result = deriveTemporalBranchRelationQualifiersV1({
      natalBranches: [{ slot: 'year', branch: '자' }],
      temporalSources: [{
        layer: 'monthly',
        periodKey: 'monthly:2026-09:after_jeol',
        branch: '묘',
      }],
    });
    expect(result.status).toBe('resolved');
    expect(result.punishmentPairObservations).toHaveLength(1);
    expect(result.punishmentPairObservations[0]?.relationId).toContain('monthly:monthly:2026-09:after_jeol');
    expect(result.punishmentPairObservations[0]?.semantics.punishmentEffectAuthorized).toBe(false);
  });

  it('preserves both Dayun segments when the target year crosses a ten-year boundary', () => {
    const snapshot = calculate({
      calendarType: 'solar',
      date: { year: 1990, month: 5, day: 15 },
      time: { known: true, hour: 14, minute: 30 },
      sexForTraditionalCalculation: 'male',
    });
    let boundaryYear: number | undefined;
    for (let year = 1990; year <= 2110; year += 1) {
      const context = resolveDayunTemporalContext(snapshot, year);
      if (context.status === 'resolved' && context.segments.length === 2) {
        boundaryYear = year;
        break;
      }
    }
    expect(boundaryYear).toBeDefined();
    if (boundaryYear === undefined) throw new Error('Expected a Dayun boundary year.');
    const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
    const temporal = buildExpertTemporalIntegratedYongshin({
      snapshot,
      assessment,
      targetYear: boundaryYear,
      targetMonth: 9,
      referenceDateTime: boundaryYear + '-09-03T13:00:00.000Z',
    });
    expect(temporal.temporalFacts.dayun.status).toBe('resolved');
    if (temporal.temporalFacts.dayun.status !== 'resolved') throw new Error('Expected resolved Dayun context.');
    expect(temporal.temporalFacts.dayun.segments).toHaveLength(2);
    expect(temporal.scenarios[0]?.dayun.layers).toHaveLength(2);
    expect(temporal.scenarios[0]?.timepoints).toHaveLength(4);
  });

  it('keeps annual and monthly layers available when Dayun calculation is unavailable', () => {
    const snapshot = calculate({
      calendarType: 'solar',
      date: { year: 1990, month: 5, day: 15 },
      time: { known: true, hour: 14, minute: 30 },
      sexForTraditionalCalculation: 'unspecified',
    });
    const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
    const temporal = buildExpertTemporalIntegratedYongshin({
      snapshot,
      assessment,
      targetYear: TARGET_YEAR,
      targetMonth: TARGET_MONTH,
      referenceDateTime: REFERENCE,
    });
    const scenario = temporal.scenarios[0];
    expect(temporal.status).toBe('partial');
    expect(scenario?.dayun.status).toBe('unavailable');
    expect(scenario?.dayun.layers).toHaveLength(0);
    expect(scenario?.annual.layer.layer).toBe('annual');
    expect(scenario?.monthly).toHaveLength(2);
    expect(scenario?.timepoints).toHaveLength(2);
    expect(scenario?.timepoints.every((item) => item.status === 'partial')).toBe(true);
  });

  it('rejects an assessment produced from another snapshot', () => {
    const left = calculate({
      calendarType: 'solar',
      date: { year: 1990, month: 5, day: 15 },
      time: { known: true, hour: 14, minute: 30 },
      sexForTraditionalCalculation: 'male',
    });
    const right = calculate({
      calendarType: 'solar',
      date: { year: 1991, month: 5, day: 15 },
      time: { known: true, hour: 14, minute: 30 },
      sexForTraditionalCalculation: 'male',
    });
    const assessment = buildExpertNatalResearchAssessment(left, { now: NOW });
    expect(() => buildExpertTemporalIntegratedYongshin({
      snapshot: right,
      assessment,
      targetYear: TARGET_YEAR,
      targetMonth: TARGET_MONTH,
      referenceDateTime: REFERENCE,
    })).toThrow('exact canonical snapshot');
  });

  it('retains the complete existing annual and solar-term monthly fact objects', () => {
    const snapshot = calculate({
      calendarType: 'solar',
      date: { year: 1996, month: 1, day: 9 },
      time: { known: true, hour: 9, minute: 30 },
      sexForTraditionalCalculation: 'male',
    });
    const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
    const temporal = buildExpertTemporalIntegratedYongshin({
      snapshot,
      assessment,
      targetYear: TARGET_YEAR,
      targetMonth: TARGET_MONTH,
      referenceDateTime: REFERENCE,
    });
    expect(temporal.temporalFacts.annual.scope).toBe('annual');
    expect(temporal.temporalFacts.monthly.scope).toBe('monthly');
    expect(temporal.temporalFacts.monthly.segmentSemantics).toBe('half_open_start_inclusive_end_exclusive');
    expect(temporal.temporalFacts.monthly.segments).toHaveLength(2);
    expect(temporal.temporalFacts.monthly.segmentsById.before_jeol).toBe(
      temporal.temporalFacts.monthly.segments[0],
    );
    expect(temporal.temporalFacts.monthly.segmentsById.after_jeol).toBe(
      temporal.temporalFacts.monthly.segments[1],
    );
  });
});
