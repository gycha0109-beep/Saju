import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { BirthInput } from '../src/contracts/calculation.js';
import type { LegacyMethodComparisonDataset } from '../src/research/expert-natal-method-comparison-baseline.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import {
  buildExpertNatalAdditionalResearchReading,
  describeExpertNatalDomainContext,
  describeExpertNatalResearchAssessment,
} from '../src/preview/expert-natal-research-reading.js';
import { buildAnnualMonthlyBirthResearchReading } from '../src/preview/annual-monthly-birth-research-runtime.js';

const now = new Date('2026-09-03T13:00:00.000Z');

// Internal evidence expectations. No expert-labelled strong/weak or Pattern verdict is implied.
const cases = [
  ['1996-01-09 09:30', '乙丑', '囚', 'year birth/lu/wang', 'year', false],
  ['1996-01-09 07:30', '乙丑', '囚', 'year birth/lu/wang, hour storage', 'year', true],
  ['1996-01-09 13:30', '乙丑', '囚', 'year birth/lu/wang, hour storage', 'year, hour', false],
  ['1996-01-09 23:30', '乙丑', '囚', 'year birth/lu/wang', 'year', false],
  ['1992-10-24 02:00', '癸戌', '死', 'year birth/lu/wang, hour storage', '', false],
  ['1992-10-24 18:00', '癸戌', '死', 'year birth/lu/wang', '', false],
  [
    '1986-02-04 03:00',
    '己丑',
    '旺',
    'year earth unresolved, month earth unresolved, hour earth unresolved',
    '',
    false,
  ],
  ['1986-02-05 03:00', '庚寅', '囚', '', '', false],
  ['1988-03-10 09:30', '甲卯', '旺', 'year storage, month birth/lu/wang', '', true],
  ['1988-04-10 09:30', '乙辰', '囚', 'year storage, month storage, day storage', '', false],
  ['1988-05-10 09:30', '乙巳', '休', 'year storage', '', false],
  ['1988-06-10 09:30', '丙午', '旺', 'month birth/lu/wang, hour birth/lu/wang', 'hour', false],
  [
    '1988-07-10 09:30',
    '丙未',
    '休',
    'month storage, day birth/lu/wang, hour birth/lu/wang',
    '',
    false,
  ],
  ['1988-08-10 09:30', '丁申', '囚', 'hour birth/lu/wang', 'hour', false],
  [
    '1988-09-10 09:30',
    '戊酉',
    '休',
    'year earth unresolved, day earth unresolved, hour earth unresolved',
    'year, day',
    false,
  ],
  [
    '1988-10-10 09:30',
    '戊戌',
    '旺',
    'year earth unresolved, month earth unresolved, day earth unresolved, hour earth unresolved',
    'year, month, day',
    false,
  ],
  [
    '1988-11-10 09:30',
    '己亥',
    '囚',
    'year earth unresolved, day earth unresolved, hour earth unresolved',
    'day, hour',
    false,
  ],
  ['1988-12-10 09:30', '己子', '囚', 'year earth unresolved, hour earth unresolved', 'hour', true],
  ['1999-02-03 08:27', '丙丑', '休', 'year birth/lu/wang, day storage', 'day', false],
  ['1999-02-05 08:27', '戊寅', '死', 'month earth unresolved, hour earth unresolved', '', false],
  ['1954-03-20 12:00', '乙卯', '旺', 'month birth/lu/wang, day birth/lu/wang', '', false],
  ['1961-08-10 12:00', '乙申', '死', 'day birth/lu/wang', '', false],
  ['1973-12-29 15:15', '己子', '囚', 'year earth unresolved, hour earth unresolved', 'year', true],
  [
    '1985-02-19 19:45',
    '己寅',
    '死',
    'year earth unresolved, month earth unresolved, day earth unresolved, hour earth unresolved',
    '',
    true,
  ],
  ['2000-02-29 17:20', '丁寅', '相', 'month birth/lu/wang, day birth/lu/wang', '', false],
  ['2001-09-11 05:10', '丁酉', '囚', 'year birth/lu/wang', 'year', true],
  ['2002-06-15 18:10', '甲午', '休', 'day birth/lu/wang', '', false],
  ['2004-02-04 14:00', '癸丑', '死', 'month storage, day storage', 'month, day', false],
  [
    '2004-02-05 14:00',
    '甲寅',
    '旺',
    'month birth/lu/wang, day birth/lu/wang, hour storage',
    'month, day',
    false,
  ],
  ['2005-11-30 22:59', '戊亥', '囚', 'day earth unresolved', '', true],
  ['2024-03-10 12:00', '癸卯', '休', 'year storage', 'year', true],
  ['2024-06-21 16:50', '丙午', '旺', 'month birth/lu/wang', '', false],
] as const;

function chart(stamp: string) {
  const [year, month, day] = stamp.slice(0, 10).split('-').map(Number) as [number, number, number];
  const [hour, minute] = stamp.slice(11).split(':').map(Number) as [number, number];
  return calculateAuthorizedMyeonghwaProductionSnapshot(
    {
      calendarType: 'solar',
      date: { year, month, day },
      time: stamp.endsWith('unknown') ? { known: false } : { known: true, hour, minute },
      sexForTraditionalCalculation: 'female',
    } satisfies BirthInput,
    { now },
  ).snapshot;
}

const qualities = {
  strong_birth_lu_wang_candidate: 'birth/lu/wang',
  residual_storage_candidate: 'storage',
  earth_root_class_unresolved: 'earth unresolved',
};

describe('Expert V1 source-bounded natal assessment', () => {
  test('settles a tightly embedded clash on the bureau while preserving unresolved root force', () => {
    const broken = buildExpertNatalResearchAssessment(chart('1952-12-26 16:00'), { now });
    const contextual = buildExpertNatalResearchAssessment(chart('1950-06-18 20:00'), { now });
    const withoutBureau = buildExpertNatalResearchAssessment(chart('1952-12-26 18:00'), { now });
    const scenario = broken.scenarios[0]!;
    const items = scenario.bureauClash?.report.items ?? [];
    expect(items.length).toBeGreaterThan(0);
    expect(
      items.every(
        (entry) =>
          entry.postInteractionBureauState === 'BROKEN_BY_TIGHT_EMBEDDED_CLASH' &&
          entry.targetPostRelationRootState === 'not_determined' &&
          entry.effectiveMechanismForceVerdict === 'not_determined',
      ),
    ).toBe(true);
    expect(scenario.readiness.strongWeakVerdict).toBe('not_emitted');
    expect(contextual.scenarios[0]?.bureauClash?.report.items[0]?.clashes[0]?.placementClass).toBe(
      'EMBEDDED_WITHIN_BUREAU_SPAN_NOT_TIGHT',
    );
    expect(contextual.scenarios[0]?.bureauClash?.report.items[0]?.postInteractionBureauState).toBe(
      'not_determined',
    );
    expect(withoutBureau.scenarios[0]?.bureauClash).toBeUndefined();
    const brokenReading = describeExpertNatalResearchAssessment(broken);
    const contextualReading = describeExpertNatalResearchAssessment(contextual);
    const lines = brokenReading.find((section) => section.title === '신강·신약·중화')?.paragraphs ?? [];
    expect(lines.filter((line) => line.includes('충하므로 깨집니다'))).toHaveLength(1);
    expect(contextualReading.find((section) => section.title === '신강·신약·중화')
      ?.paragraphs.join(' ')).toContain('삼합이 유지되는지는 추가 조건');
  });

  test('distinguishes one shared source use from two distinct uses without establishing a pattern', () => {
    const shared = buildExpertNatalResearchAssessment(chart('1956-04-27 18:00'), { now });
    const distinct = buildExpertNatalResearchAssessment(chart('1959-07-09 06:00'), { now });
    const sharedUse = shared.structure.semanticUses.sourceSemanticUses;
    expect(sharedUse.map((item) => item.sourceLabel)).toEqual(['印']);
    expect(sharedUse[0]?.supportingSignalIds).toHaveLength(2);
    expect(
      distinct.structure.semanticUses.sourceSemanticUses.map((item) => item.sourceLabel).sort(),
    ).toEqual(['傷官', '官']);
    expect(distinct.structure.semanticUses.establishmentFactsEmitted).toBe(false);
    expect(distinct.structure.establishment).toBe('withheld');
    expect(
      shared.scenarios[0]?.sourceRoots?.observations.map((item) => item.sourceRootKind),
    ).toEqual(['餘氣']);
    expect(shared.scenarios[0]?.branchBreaks.map((item) => item.pairKey)).toEqual(['자|유']);
    expect(shared.scenarios[0]?.branchBreaks[0]?.semantics.relationEffectAuthorized).toBe(false);
    expect(describeExpertNatalResearchAssessment(shared)
      .find((section) => section.title === '격국 및 성립 상태')?.paragraphs.join(' '))
      .toContain('인성의 작용 근거');
  });

  test.each([
    ['1996-11-13 10:00', ['경', '정'], ['병'], [], ['hour']],
    ['1996-12-13 10:00', ['정', '경'], ['병'], ['month'], ['day', 'hour']],
    ['1997-01-12 10:00', ['경', '정'], [], [], ['hour']],
  ] as const)(
    '%s applies the relevant winter Jia section to the actual chart',
    (stamp, primary, supporting, visible, hidden) => {
      const assessment = buildExpertNatalResearchAssessment(chart(stamp), { now });
      const climate = assessment.scenarios[0]?.usefulRoleSources.climate;
      expect(climate?.primary).toEqual(primary);
      expect(climate?.supporting).toEqual(supporting);
      expect(climate?.appearances.find((item) => item.stem === '경')).toMatchObject({
        visible,
        hidden,
      });
      expect(climate?.exceptionEffectsResolved).toBe(false);
      expect(assessment.usefulRoles.chartRoleAssignmentAuthorized).toBe(false);
      expect(describeExpertNatalResearchAssessment(assessment).at(-1)?.paragraphs[0]).toContain(
        '궁통보감의 이 달 조후 기준',
      );
    },
  );

  test.each([
    ['2038-01-04 18:00', 'STRENGTH_FUIYI', '유금으로 일간을 돕는 억부'],
    ['2004-12-27 16:00', 'GEJU', '상관으로 왕한 기운을 내보내는 작용'],
    ['1958-12-18 08:00', 'BINGYAO', '갑목을 그 작용을 돕는 상신'],
  ] as const)(
    '%s preserves exact classical coexistence without choosing a method',
    (stamp, method, text) => {
      const assessment = buildExpertNatalResearchAssessment(chart(stamp), { now });
      const precedent = assessment.scenarios[0]?.usefulRoleSources.precedent;
      expect(precedent?.comparison.structuralMethod).toBe(method);
      expect(precedent?.comparison.relation).toBe('COEXISTING_DIFFERENT_ROLES');
      expect(precedent?.precedent.forceSingleWinner).toBe(false);
      const changedHour = buildExpertNatalResearchAssessment(chart(stamp.slice(0, 10) + ' 02:00'), {
        now,
      });
      expect(changedHour.scenarios[0]?.usefulRoleSources.precedent).toBeUndefined();
      expect(
        describeExpertNatalResearchAssessment(assessment).at(-1)?.paragraphs.join(' '),
      ).toContain(text);
    },
  );

  test.each([
    ['1923-08-09 22:00', 'mediation', '수가 두 기운을 잇는 통관'],
    ['2077-06-24 18:00', 'mediation', '토가 두 기운을 잇는 통관'],
    ['2022-07-25 22:00', 'follow', '관살의 기세를 따르는 종살격'],
  ] as const)(
    '%s keeps the exact source role and the judgement boundary visible',
    (stamp, method, text) => {
      const assessment = buildExpertNatalResearchAssessment(chart(stamp), { now });
      expect(assessment.scenarios[0]?.usefulRoleSources[method]).toBeDefined();
      expect(assessment.scenarios[0]?.readiness.strongWeakVerdict).toBe('not_emitted');
      expect(assessment.usefulRoles.chartRoleAssignmentAuthorized).toBe(false);
      expect(
        describeExpertNatalResearchAssessment(assessment).at(-1)?.paragraphs.join(' '),
      ).toContain(text);
      const unresolved = buildExpertNatalResearchAssessment(
        chart(stamp.slice(0, 10) + ' unknown'),
        { now },
      );
      expect(
        unresolved.scenarios.every((scenario) => scenario.usefulRoleSources[method] === undefined),
      ).toBe(true);
    },
  );

  test.each(cases)(
    '%s preserves season, root location and unresolved interactions',
    (
      stamp,
      dayMasterAndMonthBranch,
      seasonalPhase,
      rootPositions,
      relationPositions,
      specialReview,
    ) => {
      const snapshot = chart(stamp);
      const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
      const scenario = assessment.scenarios[0]!;
      expect(assessment.scenarios).toHaveLength(1);
      expect(`${scenario.pillars.day?.stem.hanja}${scenario.pillars.month?.branch.hanja}`).toBe(
        dayMasterAndMonthBranch,
      );
      expect(scenario.seasonal?.phase).toBe(seasonalPhase);
      expect(
        scenario.roots
          .map(
            ({ position, rootClass }) =>
              position + ' ' + (rootClass === undefined ? 'unclassified' : qualities[rootClass]),
          )
          .join(', '),
      ).toBe(rootPositions);
      expect(
        scenario.rootRelation.rootPositions
          .filter((item) => item.touchingRelationIds.length > 0)
          .map((item) => item.position)
          .join(', '),
      ).toBe(relationPositions);
      expect(scenario.readiness.blockers.includes('POST_RELATION_ROOT_EFFECT_UNRESOLVED')).toBe(
        relationPositions !== '',
      );
      expect(scenario.decision).toBe(
        specialReview ? 'special_structure_review_required' : 'withheld',
      );
      expect(scenario.readiness.strongWeakVerdict).toBe('not_emitted');
      expect(scenario.readiness.numericScoringAuthorized).toBe(false);
      expect(assessment.structure.establishment).toBe('withheld');
      expect(assessment.usefulRoles.chartRoleAssignmentAuthorized).toBe(false);
      for (const root of scenario.roots) {
        for (const id of root.claimIds) {
          const evidence = assessment.evidenceIndex[id];
          expect(evidence?.factRefs.some((ref) => ref.includes(root.position))).toBe(true);
          expect(evidence?.sourceRefs.length).toBeGreaterThan(0);
          expect(evidence?.ruleRefs.length).toBeGreaterThan(0);
        }
      }
    },
  );

  test('retains both actual solar-term possibilities with birth time unknown', () => {
    const snapshot = chart('2024-02-04 unknown');
    const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
    expect(assessment.scenarios.map((entry) => entry.scenarioRef)).toEqual(
      snapshot.scenarios.map((scenario) => scenario.scenarioId).sort(),
    );
    expect(
      assessment.scenarios.map((entry) => [
        entry.pillars.month?.branch.hanja,
        entry.seasonal?.phase,
        entry.pillars.hour,
        entry.readiness.status,
      ]),
    ).toEqual([
      ['丑', '旺', undefined, 'INPUT_INDETERMINATE'],
      ['寅', '死', undefined, 'INPUT_INDETERMINATE'],
    ]);
    expect(
      assessment.scenarios.every((entry) => entry.roots.every((root) => root.position !== 'hour')),
    ).toBe(true);
  });

  test('exposes a possible rescue without treating it as a resolved root recovery', () => {
    const assessment = buildExpertNatalResearchAssessment(chart('2024-03-10 12:00'), { now });
    const scenario = assessment.scenarios[0]!;
    expect(scenario.clashRescue.candidates).toHaveLength(1);
    expect(scenario.clashRescue.candidates[0]?.rescueEffect).toBe('not_resolved');
    expect(scenario.readiness.blockers).toContain('RESCUE_EFFECT_UNRESOLVED');
    expect(describeExpertNatalResearchAssessment(assessment)
      .find((section) => section.title === '신강·신약·중화')?.paragraphs.join(' '))
      .toContain('구응의 성립은 미확정');
  });

  test('keeps observed transparency and stem settlement traceable without promoting them to a pattern', () => {
    const first = buildExpertNatalResearchAssessment(chart('1988-04-10 09:30'), { now });
    const replay = buildExpertNatalResearchAssessment(chart('1988-04-10 09:30'), { now });
    expect(replay).toEqual(first);
    expect(first.structure.selection.candidateFactsEmitted).toBe(false);
    expect(
      first.structure.transparency.monthHiddenStemObservations.some(
        (entry) => entry.exactVisibilityObserved,
      ),
    ).toBe(true);
    const output = describeExpertNatalResearchAssessment(first);
    expect(output).toEqual(describeExpertNatalResearchAssessment(replay));
    expect(output.find((section) => section.title === '격국 및 성립 상태')?.paragraphs.join(' '))
      .toContain('작용은 이 합에서');
    expect(output[0]?.evidence?.some((entry) => entry.includes('SRC-'))).toBe(true);
  });

  test('qualifies only a T8 premise at the exact participating natal stem', () => {
    const assessment = buildExpertNatalResearchAssessment(chart('1988-04-10 09:30'), { now });
    const settlements = assessment.structure.settlements;
    expect(settlements?.status).toBe('resolved');
    if (settlements?.status !== 'resolved') throw new Error('Expected one actual stem settlement.');
    const participant = settlements.value[0]?.participants.controller;
    expect(participant).toBeDefined();
    const path = `derivedFacts.tenGods.value.${participant?.pillar}`;
    const qualifiers = describeExpertNatalDomainContext(assessment, [path + '.stem.value']);
    expect(qualifiers).toHaveLength(1);
    expect(qualifiers[0]).toContain(`천간 ${participant?.stem}은 원국의 합에 참여`);
    expect(describeExpertNatalDomainContext(assessment, [path + '.branch.value'])).toEqual([]);
    expect(
      describeExpertNatalDomainContext(assessment, ['derivedFacts.tenGods.value.day.stem.value']),
    ).toEqual([]);
  });

  test('reads the correct T9 month segment on either side of the actual Jeol instant', () => {
    const snapshot = chart('1996-01-09 09:30');
    const period = buildAnnualMonthlyBirthResearchReading(snapshot.input, {
      requestId: 'expert-reading-jeol-test',
      targetYear: 2026,
      targetMonth: 9,
      referenceDateTime: now.toISOString(),
    }).report.monthly;
    const boundary = new Date(period.jeolBoundary.at);
    const before = new Date(boundary.getTime() - 1);
    const at = buildExpertNatalAdditionalResearchReading(snapshot, boundary);
    const prior = buildExpertNatalAdditionalResearchReading(snapshot, before);
    expect(prior[4]?.paragraphs).toContain(
      period.sections.find((item) => item.kind === 'theme' && item.segmentId === 'before_jeol')
        ?.text,
    );
    expect(at[4]?.paragraphs).toContain(
      period.sections.find((item) => item.kind === 'theme' && item.segmentId === 'after_jeol')
        ?.text,
    );
    expect(at[3]).toEqual(prior[3]);
    expect(at[4]?.evidence).not.toEqual(prior[4]?.evidence);
  });

  test('prints the independent method readings before the ordered integrated result', () => {
    const reading = describeExpertNatalResearchAssessment(
      buildExpertNatalResearchAssessment(chart('1950-12-11 04:56'), { now }),
    );
    expect(reading.map((section) => section.title)).toEqual([
      '원국 종합 요약',
      '신강·신약·중화',
      '격국 및 성립 상태',
      '격국용신',
      '억부용신',
      '조후용신',
      '병약용신',
      '통관용신',
      '종격용신',
      '최종 용신 종합',
      '희신·기신 종합',
      '방법론 간 공존·보완·상반 관계',
      '주요 근거 및 유보 사유',
    ]);
    expect(reading[9]?.paragraphs.join(' ')).toContain('단일 용신을 선정하지 않습니다');
    expect(reading[10]?.paragraphs.join(' ')).toContain('다수결로 결정하지 않습니다');
    expect(reading[11]?.paragraphs.join(' ')).toContain('실제 작용 상반');
  });

  test('connects the unchanged 194-case historical comparison data only to an exact matching natal chart', () => {
    const baseline = JSON.parse(readFileSync(
      'src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json',
      'utf8',
    )) as LegacyMethodComparisonDataset;
    const assessment = buildExpertNatalResearchAssessment(chart('1950-12-11 04:56'), {
      now,
      legacyComparisonBaseline: baseline,
    });
    const history = assessment.scenarios[0]!.integratedYongshin.historicalComparison;
    expect(history?.totalCases).toBe(194);
    expect(history?.methodScope).toEqual(['geju', 'fuyi', 'tiaohou', 'bingyak']);
    expect(history?.caseClassificationCounts).toEqual({
      coexisting_methods: 0,
      opposite_direction: 0,
      same_evidence_different_reading: 15,
      method_withheld: 9,
      evidence_insufficient: 170,
    });
    expect(history?.conflictRowClassificationCounts).toEqual({
      coexisting_methods: 0,
      opposite_direction: 0,
      same_evidence_different_reading: 17,
      method_withheld: 10,
      evidence_insufficient: 394,
    });
    expect(history?.matchState).toBe('matched');
    expect(history?.matchedCases).toHaveLength(1);
    expect(history?.matchedCases[0]?.classification).toBe('evidence_insufficient');
    expect(history?.matchedCases[0]?.conflicts[0]?.classification).toBe('evidence_insufficient');
    expect(history?.matchedCases[0]?.conflicts[0]?.rationale).toContain('병약 측 병이 조건부');
    expect(assessment.scenarios[0]!.integratedYongshin.index.sourceRefs)
      .toContain(history?.datasetRef);
  });

  test('integrates six independent methods for a 100-chart comparison corpus without selecting a vote winner', () => {
    const start = Date.UTC(1970, 0, 1, 12, 0);
    const dayMs = 86_400_000;
    const samples = Array.from({ length: 100 }, (_, index) => {
      const date = new Date(start + index * 97 * dayMs);
      const stamp = [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, '0'),
        String(date.getUTCDate()).padStart(2, '0'),
      ].join('-') + ' 12:00';
      return buildExpertNatalResearchAssessment(chart(stamp), { now });
    });

    expect(samples).toHaveLength(100);
    for (const assessment of samples) {
      const scenario = assessment.scenarios[0]!;
      const integrated = scenario.integratedYongshin;
      const methods = integrated.methods;
      expect(methods.map((method) => method.method).sort()).toEqual([
        'bingyak', 'fuyi', 'geju', 'jonggyeok', 'tiaohou', 'tongguan',
      ]);
      expect(integrated.relationships).toHaveLength(15);
      expect(integrated.sameElementIsNotConflict).toBe(true);
      expect(integrated.elementFrequencyIsNotPriority).toBe(true);
      expect(integrated.forceSingleWinner).toBe(false);
      expect(integrated.globalAssignmentAuthorized).toBe(false);
      expect(integrated).not.toHaveProperty('primaryElement');
      expect(integrated.roleActions.every((item) =>
        item.confirmedFavorable.every((candidate) => candidate.method === item.method) &&
        item.conditionalFavorable.every((candidate) => candidate.method === item.method) &&
        item.confirmedUnfavorable.every((candidate) => candidate.method === item.method) &&
        item.conditionalUnfavorable.every((candidate) => candidate.method === item.method) &&
        item.counterevidence.every((candidate) => candidate.method === item.method),
      )).toBe(true);
      expect(methods.map((method) => method.claimId)).toEqual([
        scenario.gejuUse.claim.claimId,
        scenario.fuyiUse.claim.claimId,
        scenario.tiaohouUse.claim.claimId,
        scenario.bingyakUse.claim.claimId,
        scenario.tongguanUse.claim.claimId,
        scenario.jonggyeokUse.claim.claimId,
      ]);
      expect(integrated.claim.upstreamClaimRefs).toEqual(expect.arrayContaining(
        methods.map((method) => method.claimId),
      ));
      expect(integrated.index.claimId).toBe(integrated.claim.claimId);
    }
  }, 30_000);
});
