import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';

const NOW = new Date('2026-11-30T00:00:00.000Z');

function signature(input: BirthInput): string {
  return [
    input.date.year,
    input.date.month,
    input.date.day,
    input.time.known ? input.time.hour : '?',
    input.time.known ? input.time.minute : '?',
    input.sexForTraditionalCalculation,
  ].join(':');
}

function old84Corpus(): BirthInput[] {
  let seed = 0xb17e2026;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 0x100000000; };
  const used = new Set<string>();
  const result: BirthInput[] = [];
  while (result.length < 84) {
    const year = 1960 + Math.floor(random() * 40);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
    const hour = Math.floor(random() * 24);
    const minute = Math.floor(random() * 60);
    const sex = random() < 0.5 ? 'male' as const : 'female' as const;
    const input: BirthInput = { calendarType: 'solar', date: { year, month, day }, time: { known: true, hour, minute }, sexForTraditionalCalculation: sex };
    if (used.has(signature(input))) continue;
    used.add(signature(input));
    result.push(input);
  }
  return result;
}

function old100Corpus(): BirthInput[] {
  let seed = 0x5a1a2030;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 0x100000000; };
  const used = new Set<string>();
  const result: BirthInput[] = [];
  while (result.length < 100) {
    const year = 1970 + Math.floor(random() * 30);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
    const hour = Math.floor(random() * 24);
    const minute = Math.floor(random() * 60);
    const sex = random() < 0.5 ? 'male' as const : 'female' as const;
    const input: BirthInput = { calendarType: 'solar', date: { year, month, day }, time: { known: true, hour, minute }, sexForTraditionalCalculation: sex };
    if (used.has(signature(input))) continue;
    used.add(signature(input));
    result.push(input);
  }
  return result;
}

function birth(year: number, month: number, day: number, hour: number, minute: number, sex: 'male' | 'female'): BirthInput {
  return { calendarType: 'solar', date: { year, month, day }, time: { known: true, hour, minute }, sexForTraditionalCalculation: sex };
}

function evaluate(input: BirthInput, targetYear: number, targetMonth: number) {
  const snapshot = calculateCanonicalSajuSnapshot(input, PRODUCTION_DEFAULT_CALCULATION_POLICY, { now: NOW });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now: NOW });
  const natal = assessment.scenarios[0];
  if (natal === undefined) throw new Error('Missing natal assessment scenario');
  const natalClaim = natal.bingyakUse.claim;
  const before = JSON.stringify(assessment);
  const temporal = buildExpertTemporalIntegratedYongshin({
    snapshot,
    assessment,
    targetYear,
    targetMonth,
    referenceDateTime: new Date(Date.UTC(targetYear, targetMonth - 1, 15, 3)).toISOString(),
  });
  const scenario = temporal.scenarios[0];
  if (scenario === undefined) throw new Error('Missing temporal assessment scenario');
  expect(JSON.stringify(assessment)).toBe(before);
  expect(scenario.natalClaims).toContain(natalClaim);
  expect(scenario.natalBaseline.methods.find((method) => method.method === 'bingyak')?.claimId).toBe(natalClaim.claimId);
  for (const layer of [...scenario.dayun.layers, scenario.annual, ...scenario.monthly]) {
    expect(layer.bingyakEffects.baseline.claimId).toBe(natalClaim.claimId);
    expect(layer.bingyakEffects.natalClaimMutationAuthorized).toBe(false);
    expect(layer.bingyakEffects.natalDiseaseRewritten).toBe(false);
    expect(layer.bingyakEffects.natalMedicineRewritten).toBe(false);
    expect(layer.bingyakEffects.natalRescueRewritten).toBe(false);
  }
  return { snapshot, assessment, natal, natalClaim, temporal, scenario };
}

describe('Temporal Bingyak V1 sparse cases', () => {
  it('uses only charts outside the preserved 84-chart and 100-chart corpora', () => {
    const prior = new Set([...old84Corpus(), ...old100Corpus()].map(signature));
    const fixtures = [
      birth(1952, 1, 7, 1, 12, 'female'),
      birth(1947, 5, 20, 7, 41, 'male'),
      birth(1975, 12, 4, 15, 36, 'female'),
      birth(1986, 7, 2, 0, 31, 'female'),
      birth(1988, 6, 11, 16, 11, 'female'),
      birth(1946, 1, 22, 3, 49, 'female'),
      birth(1978, 11, 28, 4, 37, 'female'),
      birth(1990, 9, 1, 6, 6, 'female'),
      birth(1946, 9, 19, 22, 22, 'female'),
      birth(1977, 5, 14, 6, 5, 'female'),
    ];
    expect(new Set(fixtures.map(signature)).size).toBe(fixtures.length);
    expect(fixtures.filter((item) => prior.has(signature(item)))).toEqual([]);
  });

  it.each([
    {
      label: 'dayun',
      input: birth(1952, 1, 7, 1, 12, 'female'),
      year: 2024, month: 4, layer: 'dayun',
      sourceElement: '토', targetElement: '수', targetPathId: 'month:hidden_stem:계', targetState: 'hidden_only',
    },
    {
      label: 'annual',
      input: birth(1947, 5, 20, 7, 41, 'male'),
      year: 2027, month: 2, layer: 'annual',
      sourceElement: '화', targetElement: '금', targetPathId: 'month:hidden_stem:경', targetState: 'hidden_only',
    },
    {
      label: 'monthly',
      input: birth(1975, 12, 4, 15, 36, 'female'),
      year: 2028, month: 1, layer: 'monthly',
      sourceElement: '수', targetElement: '화', targetPathId: 'month:visible_stem:정', targetState: 'conditional',
    },
  ])('records a conditional new-disease candidate in $label without changing existing diseases', ({ input, year, month, layer: layerType, sourceElement, targetElement, targetPathId, targetState }) => {
    const result = evaluate(input, year, month);
    expect(result.natal.bingyakUse.diseases.length).toBeGreaterThan(0);
    const layers = [
      ...result.scenario.dayun.layers,
      result.scenario.annual,
      ...result.scenario.monthly,
    ].filter((item) => item.layer.layer === layerType);
    expect(layers.length).toBeGreaterThan(0);
    const sourceLayer = layers.find((item) => item.bingyakEffects.newDiseaseCandidates.some((candidate) => candidate.targetPathId === targetPathId));
    const candidate = sourceLayer?.bingyakEffects.newDiseaseCandidates.find((item) => item.targetPathId === targetPathId);
    expect(candidate).toBeDefined();
    expect(candidate!.sourceElement).toBe(sourceElement);
    expect(candidate!.targetElement).toBe(targetElement);
    expect(candidate!.certainty).toBe('conditional');
    const sourcePath = sourceLayer!.bingyakEffects.temporalPaths.find((item) => item.id === candidate!.sourcePathId);
    expect(sourcePath?.state).toBe('rooted_season_supported');
    const targetPath = result.natal.bingyakUse.paths.find((item) => item.id === candidate!.targetPathId);
    expect(targetPath?.state).toBe(targetState);
    expect(candidate!.evidence.length).toBeGreaterThan(0);
    expect(result.scenario.natalClaims).toContain(result.natalClaim);
  });

  it.each([
    { label: 'monthly', input: birth(1986, 7, 2, 0, 31, 'female'), year: 2024, month: 3, layer: 'monthly' },
    { label: 'annual', input: birth(1988, 6, 11, 16, 11, 'female'), year: 2028, month: 8, layer: 'annual' },
  ])('finds multiple new rescue routes in the $label layer', ({ input, year, month, layer: layerType }) => {
    const { scenario } = evaluate(input, year, month);
    const layer = [
      ...scenario.dayun.layers,
      scenario.annual,
      ...scenario.monthly,
    ].find((item) => item.layer.layer === layerType);
    expect(layer).toBeDefined();
    const formed = layer!.bingyakEffects.rescueEffects.find((item) => item.state === 'formed_candidate');
    expect(formed).toBeDefined();
    expect(formed!.supportingMedicineIds.length).toBeGreaterThan(0);
    expect(formed!.newRouteCandidateIds.length).toBeGreaterThanOrEqual(3);
    for (const id of formed!.newRouteCandidateIds) {
      const medicine = layer!.bingyakEffects.medicineEffects.find((item) => item.medicineId === id);
      expect(medicine?.state).toBe('new_route_candidate');
      expect(medicine!.temporalSupportPathIds.length).toBeGreaterThan(0);
    }
  });

  it('finds a new dayun rescue candidate through three independent candidate routes', () => {
    const { scenario } = evaluate(birth(1977, 5, 14, 6, 5, 'female'), 2005, 11);
    const dayun = scenario.dayun.layers.find((layer) =>
      layer.bingyakEffects.rescueEffects.some((item) => item.state === 'formed_candidate'));
    expect(dayun).toBeDefined();
    const rescue = dayun!.bingyakEffects.rescueEffects.find((item) => item.state === 'formed_candidate');
    expect(rescue).toBeDefined();
    expect(rescue!.newRouteCandidateIds.length).toBeGreaterThanOrEqual(3);
    for (const id of rescue!.newRouteCandidateIds) {
      const medicine = dayun!.bingyakEffects.medicineEffects.find((item) => item.medicineId === id);
      expect(medicine?.state).toBe('new_route_candidate');
      expect(medicine!.temporalSupportPathIds.length).toBeGreaterThan(0);
      expect(medicine!.temporalSupportPathIds.some((pathId) =>
        dayun!.bingyakEffects.temporalPaths.some((path) => path.id === pathId && path.state === 'rooted_season_supported'))).toBe(true);
    }
  });
  it('distinguishes dayun rescue damage, annual rescue limitation, and a damaged route with a parallel support', () => {
    const dayun = evaluate(birth(1946, 1, 22, 3, 49, 'female'), 2030, 6).scenario;
    const dayunDamage = dayun.dayun.layers.flatMap((layer) => layer.bingyakEffects.rescueEffects)
      .find((item) => item.state === 'damaged');
    expect(dayunDamage).toBeDefined();
    expect(dayunDamage!.baselineMedicineIds.length).toBe(4);

    const annual = evaluate(birth(1947, 5, 20, 7, 41, 'male'), 2027, 2).scenario;
    const annualLimit = annual.annual.bingyakEffects.rescueEffects.find((item) => item.state === 'limited');
    expect(annualLimit).toBeDefined();

    const combined = evaluate(birth(1978, 11, 28, 4, 37, 'female'), 2024, 10).scenario;
    const combinedRescue = combined.timepoints.flatMap((point) => point.bingyakEffects?.rescueEffects ?? [])
      .find((item) => item.state === 'damaged' && item.supportingMedicineIds.length > 0);
    expect(combinedRescue).toBeDefined();
    expect(combinedRescue!.supportingMedicineIds.length).toBeGreaterThan(0);
  });

  it('records side-effect candidates separately from removal and overcorrection claims', () => {
    const { scenario } = evaluate(birth(1986, 7, 2, 0, 31, 'female'), 2024, 3);
    const monthly = scenario.monthly.find((layer) =>
      layer.bingyakEffects.postResolutionRisks.some((risk) => risk.state === 'side_effect_candidate'));
    expect(monthly).toBeDefined();
    const risk = monthly!.bingyakEffects.postResolutionRisks.find((item) => item.state === 'side_effect_candidate');
    expect(risk).toBeDefined();
    const medicine = monthly!.bingyakEffects.medicineEffects.find((item) => item.medicineId === risk!.medicineId);
    expect(medicine).toBeDefined();
    expect(medicine!.sideEffectDiseaseIds.length).toBeGreaterThan(0);
    expect(monthly!.bingyakEffects.diseaseEffects.some((disease) =>
      medicine!.sideEffectDiseaseIds.includes(disease.diseaseId) &&
      (disease.state === 'strengthened' || disease.trend === 'reintensification_candidate'))).toBe(true);
    expect(monthly!.bingyakEffects.medicineEffects.some((item) => item.overcorrectionCandidate)).toBe(false);
    expect(monthly!.bingyakEffects.diseaseEffects.some((item) => item.removalCandidate)).toBe(false);
  });

  it('does not promote a same-path opposite direction when Bingyak and climate evidence remain conditional', () => {
    const { scenario } = evaluate(birth(1986, 7, 2, 0, 31, 'female'), 2024, 3);
    const monthly = scenario.monthly.find((layer) => layer.layer.layer === 'monthly');
    expect(monthly).toBeDefined();
    const bingyak = monthly!.actualEffects.methods.find((item) => item.method === 'bingyak')!;
    const climate = monthly!.actualEffects.methods.find((item) => item.method === 'tiaohou')!;
    const left = bingyak.paths.find((item) => item.key === 'day:stem:정' && item.state === 'strengthened');
    const right = climate.paths.find((item) => item.key === 'day:stem:정' && item.state === 'strengthened');
    expect(left).toBeDefined();
    expect(right).toBeDefined();
    expect(left!.direction).not.toBe(right!.direction);
    expect(left!.certainty).toBe('conditional');
    expect(right!.certainty).toBe('conditional');
    expect(monthly!.actualEffects.opposition.some((item) =>
      (item.left === 'bingyak' && item.right === 'tiaohou') ||
      (item.left === 'tiaohou' && item.right === 'bingyak'))).toBe(false);
    expect(monthly!.bingyakEffects.methodRelationships.find((item) => item.otherMethod === 'tiaohou')?.temporalRelation)
      .not.toBe('actual_opposition');
  });

  it('records monthly relief and reintensification only as conditional timepoint trends', () => {
    const relief = evaluate(birth(1990, 9, 1, 6, 6, 'female'), 2026, 3).scenario;
    const reliefDisease = relief.timepoints.flatMap((point) => point.bingyakEffects?.diseaseEffects ?? [])
      .find((item) => item.trend === 'temporary_relief_candidate');
    expect(reliefDisease).toBeDefined();
    expect(reliefDisease!.state).toBe('withheld');
    expect(reliefDisease!.temporalInfluences.every((item) => item.certainty === 'conditional')).toBe(true);
    expect(reliefDisease!.temporalInfluences.some((item) =>
      item.layerId.startsWith('monthly_layer_') && item.direction === 'weakening_candidate')).toBe(true);
    expect(reliefDisease!.temporalInfluences.some((item) =>
      item.layerId.startsWith('dayun_layer_') && item.direction === 'strengthening_candidate')).toBe(true);

    const reintensification = evaluate(birth(1946, 9, 19, 22, 22, 'female'), 2027, 4).scenario;
    const reintensificationDisease = reintensification.timepoints.flatMap((point) => point.bingyakEffects?.diseaseEffects ?? [])
      .find((item) => item.trend === 'reintensification_candidate');
    expect(reintensificationDisease).toBeDefined();
    expect(reintensificationDisease!.state).toBe('withheld');
    expect(reintensificationDisease!.temporalInfluences.every((item) => item.certainty === 'conditional')).toBe(true);
    expect(reintensificationDisease!.temporalInfluences.some((item) =>
      item.layerId.startsWith('monthly_layer_'))).toBe(true);
  });

  it('keeps a completed month out of the next month query and preserves the same natal claim', () => {
    const input = birth(1990, 9, 1, 6, 6, 'female');
    const march = evaluate(input, 2026, 3);
    const april = evaluate(input, 2026, 4);
    expect(april.natalClaim.claimId).toBe(march.natalClaim.claimId);
    const marchLayerIds = march.scenario.monthly.map((layer) => layer.layer.layerId);
    const aprilLayerIds = april.scenario.monthly.map((layer) => layer.layer.layerId);
    expect(marchLayerIds.length).toBeGreaterThan(0);
    expect(aprilLayerIds.length).toBeGreaterThan(0);
    expect(aprilLayerIds.some((id) => marchLayerIds.includes(id))).toBe(false);
    for (const point of april.scenario.timepoints) {
      for (const path of point.bingyakEffects?.temporalPaths ?? []) {
        expect(marchLayerIds.includes(path.layerId)).toBe(false);
      }
    }
  });
});
