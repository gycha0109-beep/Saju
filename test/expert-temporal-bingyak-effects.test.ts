import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../src/preview/expert-temporal-integrated-yongshin-reading.js';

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

function temporalBingyakCorpus(count: number): BirthInput[] {
  let seed = 0xb17e2026;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const used = new Set<string>();
  const inputs: BirthInput[] = [];
  while (inputs.length < count) {
    const year = 1960 + Math.floor(random() * 40);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
    const hour = Math.floor(random() * 24);
    const minute = Math.floor(random() * 60);
    const sex = random() < 0.5 ? 'male' as const : 'female' as const;
    const key = [year, month, day, hour, minute, sex].join(':');
    if (used.has(key)) continue;
    used.add(key);
    inputs.push({
      calendarType: 'solar',
      date: { year, month, day },
      time: { known: true, hour, minute },
      sexForTraditionalCalculation: sex,
    });
  }
  return inputs;
}

describe('Temporal Bingyak V1 comparison corpus', () => {
  it('checks 84 unique synthetic charts, preserves natal claims, and publishes temporal evidence', () => {
    const inputs = temporalBingyakCorpus(84);
    expect(inputs).toHaveLength(84);
    const snapshotIds = new Set<string>();
    let renderedHtml = '';
    let layerCount = 0;
    let temporalClaimCount = 0;
    const coverage: { layersWithBaselineDiseases: number; baselineDiseaseRecords: number; diseaseStates: Record<string, number>; medicineStates: Record<string, number>; rescueStates: Record<string, number>; newDiseaseCandidates: number; newMedicineCandidates: number; methodOppositions: number } = { layersWithBaselineDiseases: 0, baselineDiseaseRecords: 0, diseaseStates: {}, medicineStates: {}, rescueStates: {}, newDiseaseCandidates: 0, newMedicineCandidates: 0, methodOppositions: 0 };

    for (const input of inputs) {
      const snapshot = calculateCanonicalSajuSnapshot(input, PRODUCTION_DEFAULT_CALCULATION_POLICY, { now: NOW });
      const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
      const natalScenario = assessment.scenarios[0];
      if (natalScenario === undefined) throw new Error('Missing natal scenario');
      const natalBingyakClaim = natalScenario.bingyakUse.claim;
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
      if (scenario === undefined) throw new Error('Missing temporal scenario');
      snapshotIds.add(snapshot.snapshotId);

      expect(scenario.natalBaseline.methods.find((method) => method.method === 'bingyak')?.claimId)
        .toBe(natalBingyakClaim.claimId);
      expect(scenario.natalClaims).toContain(natalBingyakClaim);
      expect(scenario.temporalClaims.length).toBeGreaterThan(0);

      const layers = [...scenario.dayun.layers, scenario.annual, ...scenario.monthly];
      for (const layer of layers) {
        layerCount += 1;
        const effects = layer.bingyakEffects;
        if (effects.baseline.diseaseIds.length > 0) coverage.layersWithBaselineDiseases += 1;
        coverage.baselineDiseaseRecords += effects.diseaseEffects.length;
        for (const item of effects.diseaseEffects) coverage.diseaseStates[item.state] = (coverage.diseaseStates[item.state] ?? 0) + 1;
        for (const item of effects.medicineEffects) coverage.medicineStates[item.state] = (coverage.medicineStates[item.state] ?? 0) + 1;
        for (const item of effects.rescueEffects) coverage.rescueStates[item.state] = (coverage.rescueStates[item.state] ?? 0) + 1;
        coverage.newDiseaseCandidates += effects.newDiseaseCandidates.length;
        coverage.newMedicineCandidates += effects.newMedicineCandidates.length;
        coverage.methodOppositions += effects.summary.actualMethodOppositionCount;
        expect(effects.baseline.claimId).toBe(natalBingyakClaim.claimId);
        expect(effects.baselineClaimIds).toContain(natalBingyakClaim.claimId);
        expect(effects.natalClaimMutationAuthorized).toBe(false);
        expect(effects.natalDiseaseRewritten).toBe(false);
        expect(effects.natalMedicineRewritten).toBe(false);
        expect(effects.natalRescueRewritten).toBe(false);
        expect(effects.yongshinReselected).toBe(false);
        expect(effects.productReleaseAuthorized).toBe(false);
        expect(layer.domainObservations.diseaseAndRescue.timeEffects).toBe(effects);
        expect(layer.domainObservations.diseaseAndRescue.diseaseStateChange).toBe(effects.summary.diseaseStateChange);
        expect(layer.domainObservations.diseaseAndRescue.rescueStateChange).toBe(effects.summary.rescueStateChange);
        expect(scenario.temporalClaims).toContain(effects.claim);
        expect(scenario.temporalEvidence).toContain(effects.index);
        expect(effects.claim.upstreamClaimRefs).toContain(natalBingyakClaim.claimId);
        expect(effects.diseaseEffects.every((disease) => disease.evidence.length > 0)).toBe(true);
        expect(effects.newDiseaseCandidates.every((candidate) => candidate.certainty === 'conditional')).toBe(true);
        expect(effects.newMedicineCandidates.every((candidate) =>
          candidate.state === 'formed_candidate' || candidate.state === 'conditional_candidate')).toBe(true);
        temporalClaimCount += 1;
      }

      for (const timepoint of scenario.timepoints) {
        if (timepoint.bingyakEffects === null) continue;
        expect(timepoint.bingyakEffects.baseline.claimId).toBe(natalBingyakClaim.claimId);
        expect(scenario.temporalClaims).toContain(timepoint.bingyakEffects.claim);
      }

      if (renderedHtml === '') renderedHtml = renderExpertTemporalIntegratedYongshinHtml(temporal);
    }

    console.info('TEMPORAL_BINGYAK_CORPUS', JSON.stringify({ charts: snapshotIds.size, layers: layerCount, temporalClaims: temporalClaimCount, ...coverage }));
    expect(snapshotIds.size).toBe(84);
    expect(layerCount).toBeGreaterThanOrEqual(168);
    expect(temporalClaimCount).toBeGreaterThanOrEqual(168);
    expect(renderedHtml).toContain('병약용신의 시간별 병·약·구응 작용');
    expect(renderedHtml).toContain('원국 Claim');
    expect(renderedHtml).toContain('시간별 Claim');
    expect(renderedHtml).toContain('상품 발급 및 판매 불가');
  }, 240_000);
});
