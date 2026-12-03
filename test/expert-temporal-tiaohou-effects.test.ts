import { describe, it, expect } from 'vitest';
import {
  getEarthlyBranchElement,
  getEarthlyBranchYinYang,
  getHeavenlyStemElement,
  getHeavenlyStemYinYang,
} from 'manseryeok';
import type { EarthlyBranch, HeavenlyStem, PillarFact } from '../src/contracts/calculation.js';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';

import { seasonalElementPhase } from '../src/research/i20-relative-force-evidence.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { assessTemporalTiaohouEffects } from '../src/reading/expert-temporal-tiaohou-effects.js';
import type { TemporalActualEffects } from '../src/reading/expert-temporal-actual-effects.js';

const now = new Date('2026-11-30T00:00:00Z');

const DATES = [
  '1958-05-29','1958-02-18','2003-08-02','2038-01-04','1927-07-22','1951-07-16','1964-01-09',
  '1994-02-09','2029-12-19','1993-02-14','1981-08-20','1992-10-21','1986-04-09','1992-02-09',
] as const;
const HOURS = ['00','04','08','12','16','20'] as const;

const BRANCHES: readonly EarthlyBranch[] = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
const STEM_HANJA: Readonly<Record<HeavenlyStem,string>> = {
  갑:'甲',을:'乙',병:'丙',정:'丁',무:'戊',기:'己',경:'庚',신:'辛',임:'壬',계:'癸',
};
const BRANCH_HANJA: Readonly<Record<EarthlyBranch,string>> = {
  자:'子',축:'丑',인:'寅',묘:'卯',진:'辰',사:'巳',오:'午',미:'未',신:'申',유:'酉',술:'戌',해:'亥',
};

function pillarFact(stem: HeavenlyStem, branch: EarthlyBranch): PillarFact {
  return {
    stem: {
      value: stem,
      hanja: STEM_HANJA[stem],
      element: getHeavenlyStemElement(stem),
      yinYang: getHeavenlyStemYinYang(stem),
    },
    branch: {
      value: branch,
      hanja: BRANCH_HANJA[branch],
      element: getEarthlyBranchElement(branch),
      yinYang: getEarthlyBranchYinYang(branch),
    },
  };
}

function assessChart(date: string, hour: number, minute: number, targetYear: number, targetMonth: number) {
  const [year, month, day] = date.split('-').map(Number) as [number,number,number];
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot({
    calendarType: 'solar',
    date: { year, month, day },
    time: { known: true, hour, minute },
    sexForTraditionalCalculation: 'female',
  }, { now });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  const temporal = buildExpertTemporalIntegratedYongshin({
    snapshot,
    assessment,
    targetYear,
    targetMonth,
    referenceDateTime: targetYear+'-'+String(targetMonth).padStart(2,'0')+'-15T12:00:00+09:00',
  });
  return { snapshot, assessment, temporal };
}

function chart(index: number) {
  const date = DATES[Math.floor(index / 6)]!;
  const hour = Number(HOURS[index % 6]);
  const targetYear = 2024 + index % 7;
  const targetMonth = 1 + (index * 5) % 12;
  return assessChart(date, hour, 37, targetYear, targetMonth);
}

function knownChart(stamp: string) {
  const [date, time] = stamp.split(' ');
  const [hour, minute] = time!.split(':').map(Number) as [number,number];
  const result = assessChart(date!, hour, minute, 2026, 9);
  return { ...result, scenario: result.assessment.scenarios[0]!, layer: result.temporal.scenarios[0]!.annual };
}

function withMethodPathState(
  actual: TemporalActualEffects,
  methodName: string,
  key: string,
  state: 'strengthened'|'limited'|'opposed'|'withheld',
): TemporalActualEffects {
  return {
    ...actual,
    methods: actual.methods.map((method) => method.method !== methodName ? method : {
      ...method,
      paths: method.paths.map((path) => path.key === key ? { ...path, state } : path),
    }),
  } as TemporalActualEffects;
}

function withMethodPathPair(
  actual: TemporalActualEffects,
  key: string,
  rootIds: readonly string[],
): TemporalActualEffects {
  const climatePath = {
    key, role: 'climate', direction: 'favorable', certainty: 'confirmed',
    element: '화', baselineState: 'effective', state: 'strengthened',
    rootIds, settlementIds: [], conditions: [], risks: [], unresolved: false,
    parallelSupport: false, action: 'controlled climate fixture',
  };
  const fuyiPath = {
    ...climatePath, role: 'resource', direction: 'unfavorable',
    action: 'controlled balance conflict fixture',
  };
  return {
    ...actual,
    methods: actual.methods.map((method) => {
      if (method.method === 'tiaohou') return { ...method, paths: [climatePath] };
      if (method.method === 'fuyi') return { ...method, paths: [fuyiPath] };
      return { ...method, paths: [] };
    }),
  } as unknown as TemporalActualEffects;
}

describe('Temporal Tiaohou climate effects', () => {
  it('preserves natal Tiaohou Claims and keeps all temporal scopes separate across 84 distinct charts', () => {
    const ids = new Set<string>();
    const temperatureShifts: Record<string,number> = {};
    const moistureShifts: Record<string,number> = {};
    const states: Record<string,number> = {};
    const alignments: Record<string,number> = {};
    const axisChangeCounts: Record<string,Record<string,number>> = {};
    let singleAxisChangePeriods = 0;
    let warmerWithoutWarmthIncrease = 0;
    let drierWithoutDampnessDecrease = 0;
    let compoundSeasonalShifts = 0;
    let overlap = 0;
    let disjoint = 0;
    let preJeol = 0;
    let postJeol = 0;

    for (let index = 0; index < 84; index++) {
      const { snapshot, assessment, temporal } = chart(index);
      const before = JSON.stringify(assessment);
      ids.add(snapshot.snapshotId);
      for (const [scenarioIndex, scenario] of temporal.scenarios.entries()) {
        const natal = assessment.scenarios[scenarioIndex]!;
        expect(scenario.natalBaseline).toBe(natal.integratedYongshin);
        expect(scenario.annual.tiaohouEffects.baseline.claimId).toBe(natal.tiaohouUse.claim.claimId);
        expect(scenario.annual.tiaohouEffects.baseline.needClaimId).toBe(natal.tiaohouUse.needClaim.claimId);

        const layers = [...scenario.dayun.layers, scenario.annual, ...scenario.monthly];
        for (const layer of layers) {
          const effects = layer.tiaohouEffects;
          expect(effects.baseline.claimId).toBe(natal.tiaohouUse.claim.claimId);
          expect(effects.baseline.needClaimId).toBe(natal.tiaohouUse.needClaim.claimId);
          expect(effects.baselineClaimIds).toEqual([natal.tiaohouUse.needClaim.claimId, natal.tiaohouUse.claim.claimId]);
          expect(effects.requirementRecomputed).toBe(false);
          expect(effects.yongshinReselected).toBe(false);
          expect(effects.natalMutationAuthorized).toBe(false);
          expect(effects.productReleaseAuthorized).toBe(false);
          expect(effects.sameElementAloneIsNotConflict).toBe(true);
          states[effects.state] = (states[effects.state] ?? 0) + 1;
          if (layer.layer.layer === 'dayun' || layer.layer.layer === 'annual') {
            expect(effects.seasonalBackground.status).toBe('unavailable');
          } else {
            expect(effects.seasonalBackground.status).toBe('compared');
            expect(effects.seasonalBackground.temporal?.monthBranch).toBe(layer.layer.pillar.branch.value);
            expect(effects.seasonalBackground.temporal?.startLocalDateTime).toBe(layer.layer.startLocalDateTime);
            expect(effects.seasonalBackground.temporal?.endExclusiveLocalDateTime).toBe(layer.layer.endExclusiveLocalDateTime);
            if (effects.seasonalBackground.status !== 'compared') {
              throw new Error('A monthly seasonal segment must have a comparable climate profile.');
            }
            const t = effects.seasonalBackground.temperatureShift;
            const m = effects.seasonalBackground.moistureShift;
            const axes = effects.seasonalBackground.axisChanges;
            const levels = effects.seasonalBackground.axisLevels;
            const axisNames = ['coldness', 'warmth', 'dryness', 'dampness'] as const;
            let changedAxes = 0;
            const levelOrder = ['low', 'moderate', 'high'] as const;
            for (const axis of axisNames) {
              const before = levelOrder.indexOf(levels.baseline[axis]);
              const after = levelOrder.indexOf(levels.temporal[axis]);
              const expected = after > before ? 'strengthened' : after < before ? 'weakened' : 'unchanged';
              expect(axes[axis]).toBe(expected);
              if (expected !== 'unchanged') changedAxes++;
              axisChangeCounts[axis] ??= {};
              axisChangeCounts[axis][expected] = (axisChangeCounts[axis][expected] ?? 0) + 1;
            }
            if (changedAxes === 1) singleAxisChangePeriods++;
            if (t === 'warmer' && axes.warmth === 'unchanged') warmerWithoutWarmthIncrease++;
            if (m === 'drier' && axes.dampness === 'unchanged') drierWithoutDampnessDecrease++;
            alignments[effects.seasonalNeedAlignment] = (alignments[effects.seasonalNeedAlignment] ?? 0) + 1;
            if (t !== 'unchanged' && m !== 'unchanged') compoundSeasonalShifts++;
            temperatureShifts[t] = (temperatureShifts[t] ?? 0) + 1;
            moistureShifts[m] = (moistureShifts[m] ?? 0) + 1;
            if (layer.layer.periodKey.includes('before_jeol')) preJeol++;
            if (layer.layer.periodKey.includes('after_jeol')) postJeol++;
          }
        }

        for (const interaction of scenario.dayunAnnualInteractions) {
          if (interaction.activeInterval.status === 'overlap') {
            expect(interaction.tiaohouEffects?.layerIds).toEqual([interaction.leftLayerId, interaction.rightLayerId]);
          } else {
            expect(interaction.tiaohouEffects).toBeNull();
          }
        }
        for (const interaction of scenario.annualMonthlyInteractions) {
          if (interaction.activeInterval.status === 'overlap') {
            expect(interaction.tiaohouEffects?.layerIds).toEqual([interaction.leftLayerId, interaction.rightLayerId]);
            expect(interaction.tiaohouEffects?.seasonalBackground.temporal?.monthBranch).toBe(
              scenario.monthly.find((item) => item.layer.layerId === interaction.rightLayerId)!.layer.pillar.branch.value,
            );
          } else {
            expect(interaction.tiaohouEffects).toBeNull();
          }
        }
        for (const timepoint of scenario.timepoints) {
          if (timepoint.activeInterval.status === 'overlap') {
            overlap++;
            expect(timepoint.tiaohouEffects?.layerIds).toEqual([
              ...(timepoint.dayunLayerId ? [timepoint.dayunLayerId] : []),
              timepoint.annualLayerId,
              timepoint.monthlyLayerId,
            ]);
            expect(timepoint.tiaohouEffects?.seasonalBackground.temporal?.monthBranch).toBe(
              scenario.monthly.find((item) => item.layer.layerId === timepoint.monthlyLayerId)!.layer.pillar.branch.value,
            );
          } else {
            disjoint++;
            expect(timepoint.tiaohouEffects).toBeNull();
          }
        }
      }
      expect(JSON.stringify(assessment)).toBe(before);
    }

    expect(ids.size).toBe(84);
    expect(overlap).toBeGreaterThan(0);
    expect(disjoint).toBeGreaterThan(0);
    expect(preJeol).toBeGreaterThan(0);
    expect(postJeol).toBeGreaterThan(0);
    expect(temperatureShifts.warmer ?? 0).toBeGreaterThan(0);
    expect(temperatureShifts.colder ?? 0).toBeGreaterThan(0);
    expect(moistureShifts.drier ?? 0).toBeGreaterThan(0);
    expect(moistureShifts.damper ?? 0).toBeGreaterThan(0);
    expect(compoundSeasonalShifts).toBeGreaterThan(0);
    expect(alignments.toward_need ?? 0).toBeGreaterThan(0);
    expect(alignments.away_from_need ?? 0).toBeGreaterThan(0);
    expect(singleAxisChangePeriods).toBeGreaterThan(0);
    expect(warmerWithoutWarmthIncrease).toBeGreaterThan(0);
    expect(drierWithoutDampnessDecrease).toBeGreaterThan(0);
    for (const axis of ['coldness', 'warmth', 'dryness', 'dampness']) {
      expect(axisChangeCounts[axis]?.strengthened ?? 0).toBeGreaterThan(0);
      expect(axisChangeCounts[axis]?.weakened ?? 0).toBeGreaterThan(0);
    }
    console.log('TEMPORAL_TIAOHOU_CORPUS', JSON.stringify({
      charts: ids.size, states, temperatureShifts, moistureShifts, alignments, axisChangeCounts, singleAxisChangePeriods, warmerWithoutWarmthIncrease, drierWithoutDampnessDecrease, compoundSeasonalShifts, overlap, disjoint, preJeol, postJeol,
    }));
  }, 180000);

  it('keeps seasonal background changes distinct from actual climate-route changes', () => {
    const { scenario, layer } = knownChart('1950-12-11 04:56');
    const effects = assessTemporalTiaohouEffects(scenario, [layer.layer], layer.actualEffects, layer.layer);
    expect(effects.seasonalBackground.status).toBe('compared');
    expect(effects.seasonalBackground.temporal?.monthBranch).toBe(layer.layer.pillar.branch.value);
    expect(effects.seasonalBackground.note).toContain('실제 조후 보완');
    expect(effects.requirementRecomputed).toBe(false);
    expect(effects.routeEffect).toBeDefined();
    expect(effects.seasonalNeedAlignment).toBeDefined();
  });

it('records strengthening and limitation of the same existing direct climate path', () => {
    const { scenario, layer } = knownChart('1950-12-11 04:56');
    const direct = scenario.tiaohouUse.routes.find((route) => route.paths.length > 0);
    if (!direct) throw new Error('Expected an existing direct Tiaohou path in the selected chart.');
    const path = direct.paths[0]!;
    const key = [path.position, path.component, direct.stem].join(':');
    const rootIds = ['natal:'+path.position+':'+direct.stem];
    const syntheticPath = {
      key, role: 'climate', direction: 'favorable', certainty: 'confirmed',
      element: direct.element, baselineState: path.state, state: 'unchanged',
      rootIds, settlementIds: [], conditions: [], risks: [], unresolved: false,
      parallelSupport: false, action: 'controlled direct climate route fixture',
    };
    const actual = {
      ...layer.actualEffects,
      methods: layer.actualEffects.methods.map((method) => method.method !== 'tiaohou' ? method : {
        ...method, paths: [...method.paths.filter((item) => item.key !== key), syntheticPath],
      }),
    } as unknown as TemporalActualEffects;
    const strengthened = assessTemporalTiaohouEffects(
      scenario, [layer.layer], withMethodPathState(actual, 'tiaohou', key, 'strengthened'),
    );
    const limited = assessTemporalTiaohouEffects(
      scenario, [layer.layer], withMethodPathState(actual, 'tiaohou', key, 'limited'),
    );
    expect(strengthened.pathChanges.find((item) => item.key === key)?.state).toBe('strengthened');
    expect(strengthened.pathChanges.find((item) => item.key === key)?.effect).toBe('toward_need');
    expect(limited.pathChanges.find((item) => item.key === key)?.state).toBe('limited');
    expect(limited.pathChanges.find((item) => item.key === key)?.effect).toBe('away_from_need');
    expect(limited.supportPathDamage.some((item) => item.key === key)).toBe(true);
    const opposed = assessTemporalTiaohouEffects(
      scenario, [layer.layer], withMethodPathState(actual, 'tiaohou', key, 'opposed'),
    );
    expect(opposed.pathChanges.find((item) => item.key === key)?.effect).toBe('mixed');
    expect(opposed.existingYongshinEffect).toBe('mixed');
    const dayunLayer = { ...layer.layer, layer: 'dayun' as const, layerId: 'synthetic-dayun-climate' };
    const dayunEffects = assessTemporalTiaohouEffects(scenario, [dayunLayer], withMethodPathState(actual, 'tiaohou', key, 'strengthened'));
    const annualEffects = assessTemporalTiaohouEffects(scenario, [layer.layer], withMethodPathState(actual, 'tiaohou', key, 'limited'));
    expect(dayunEffects.pathChanges.find((item) => item.key === key)?.effect).toBe('toward_need');
    expect(annualEffects.pathChanges.find((item) => item.key === key)?.effect).toBe('away_from_need');
    expect(strengthened.baseline.claimId).toBe(scenario.tiaohouUse.claim.claimId);
  });
  it('preserves a Tiaohou-favorable and Fuyi-unfavorable effect on the same actual root without selecting a winner', () => {
    const { scenario, layer } = knownChart('1950-12-11 04:56');
    const climate = layer.actualEffects.methods.find((item) => item.method === 'tiaohou');
    const path = climate?.paths.find((item) => item.rootIds.length > 0);
    if (!path) throw new Error('Expected a rooted climate path for the method-conflict fixture.');
    const actual = withMethodPathPair(layer.actualEffects, path.key, path.rootIds);
    const effects = assessTemporalTiaohouEffects(scenario, [layer.layer], actual);
    expect(effects.methodDifferences.some((item) =>
      item.right === 'fuyi' && item.rootId === path.rootIds[0] &&
      item.leftDirection === 'favorable' && item.rightDirection === 'unfavorable',
    )).toBe(true);
    expect(effects.sameElementAloneIsNotConflict).toBe(true);
    const noConflict = assessTemporalTiaohouEffects(scenario, [layer.layer], {
      ...actual,
      methods: actual.methods.map((method) => method.method === 'fuyi' ? { ...method, paths: [] } : method),
    } as TemporalActualEffects);
    expect(noConflict.methodDifferences).toHaveLength(0);
  });

  it('recognizes a newly rooted, isolated and seasonally supported climate candidate without changing natal requirements', () => {
    let fixture: ReturnType<typeof knownChart> | undefined;
    for (const date of DATES) {
      for (const hour of HOURS) {
        const candidate = knownChart(date + ' ' + hour + ':37');
        if (candidate.scenario.tiaohouUse.needs.some((need) =>
          need.candidates.length > 0 || need.supportingCandidates.length > 0,
        )) {
          fixture = candidate;
          break;
        }
      }
      if (fixture !== undefined) break;
    }
    if (!fixture) throw new Error('No chart with a sourced Tiaohou route candidate was found.');
    const { scenario, layer } = fixture;
    const match = scenario.tiaohouUse.needs.flatMap((need) => [
      ...need.candidates.map((stem) => ({ need: need.need, stem, kind: 'direct' as const })),
      ...need.supportingCandidates.map((stem) => ({ need: need.need, stem, kind: 'supporting' as const })),
    ]).find((candidate) => BRANCHES.some((branch) =>
      getHiddenStemMembership(branch).includes(candidate.stem) &&
      ['旺','相'].includes(seasonalElementPhase(getEarthlyBranchElement(branch), getHeavenlyStemElement(candidate.stem))),
    ));
    if (!match) throw new Error('No rooted, seasonally supported branch candidate exists for the selected chart.');
    const branch = BRANCHES.find((value) =>
      getHiddenStemMembership(value).includes(match.stem) &&
      ['旺','相'].includes(seasonalElementPhase(getEarthlyBranchElement(value), getHeavenlyStemElement(match.stem))),
    )!;
    const syntheticLayer = {
      ...layer.layer,
      layerId: 'synthetic-tiaohou-route',
      layer: 'monthly' as const,
      periodKey: 'monthly:synthetic',
      pillar: pillarFact(match.stem, branch),
      hiddenStems: getHiddenStemMembership(branch),
      temporalStemRootedInOwnBranch: true,
      sourceFactRefs: ['monthlyFacts.segments.synthetic'],
    };
    const isolatedActual = { ...layer.actualEffects, contacts: [] } as TemporalActualEffects;
    const effects = assessTemporalTiaohouEffects(
      scenario, [syntheticLayer], isolatedActual, syntheticLayer,
    );
    expect(effects.newRoutes.some((route) =>
      route.layerId === syntheticLayer.layerId && route.stem === match.stem &&
      route.need === match.need && route.state === 'formed',
    )).toBe(true);
    expect(effects.yongshinReselected).toBe(false);
    expect(effects.baseline.needs).toEqual(scenario.tiaohouUse.requirement?.needs ?? []);
  });
});
