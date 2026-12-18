import { describe, expect, test } from 'vitest';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';

const now = new Date('2026-11-28T03:00:00Z');

function analyze(stamp: string) {
  const [year, month, day, hour, minute] = stamp.split(/[- :]/u).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  const assessment = buildExpertNatalResearchAssessment(
    calculateAuthorizedMyeonghwaProductionSnapshot(
      {
        calendarType: 'solar',
        date: { year, month, day },
        time: stamp.endsWith('unknown') ? { known: false } : { known: true, hour, minute },
        sexForTraditionalCalculation: 'female',
      },
      { now },
    ).snapshot,
    { now },
  );
  const scenario = assessment.scenarios[0]!;
  return { assessment, scenario, judgment: scenario.strengthJudgment };
}

const fixtures = {
  luOutlet: [
    '1947-05-27 20:30',
    '1958-05-29 20:30',
    '1970-05-26 20:30',
    '1982-05-23 20:30',
    '2007-05-12 20:30',
    '2018-05-14 20:30',
    '2030-05-11 20:30',
    '2042-05-08 20:30',
  ],
  weak: ['1926-04-24 14:30', '1950-04-18 14:30'],
  balance: ['1934-02-24 20:30', '2006-02-06 20:30', '2181-06-25 22:30'],
  ordinaryReview: [
    ['1969-10-06 18:52', 'withheld', 'challenge_path_unsettled'],
    ['1972-10-13 09:01', 'withheld', 'challenge_path_unsettled'],
    ['1993-02-14 05:13', 'strong', undefined],
    ['1991-09-09 15:08', 'withheld', 'no_applicable_whole_chart_condition'],
    ['1970-05-26 18:30', 'strong', undefined],
  ],
  partialStem: [
    '1976-01-22 11:35',
    '1965-04-06 14:28',
    '1970-12-31 06:32',
    '1981-02-16 04:52',
    '1984-09-11 01:24',
    '1967-03-19 20:55',
    '1964-08-05 09:02',
  ],
  partialBureau: [
    '1966-10-10 21:31',
    '1950-07-01 19:23',
    '1993-09-29 10:02',
    '1998-11-02 11:32',
    '1996-12-09 16:29',
    '1976-08-15 23:35',
    '1963-06-25 14:16',
  ],
  activeBoth: [
    '1983-06-27 22:24',
    '1996-01-13 22:57',
    '1954-01-21 05:41',
    '1954-04-20 10:05',
    '1958-08-17 12:26',
    '1966-08-26 17:13',
  ],
  complexChallenger: [
    '1955-11-08 02:36',
    '2005-07-24 06:10',
    '1969-03-06 14:18',
    '1993-11-01 08:08',
    '1986-10-02 22:07',
    '1961-10-26 20:43',
  ],
  monthRootUnresolved: [
    '1969-09-22 01:14',
    '1994-06-20 09:19',
    '1996-06-19 10:00',
    '2001-03-23 05:42',
    '1993-08-27 19:56',
    '2001-03-02 18:13',
  ],
} as const;

const pressure = new Set(['officer', 'wealth', 'output']);

describe('coverage recheck of independent roots and material blockers', () => {
  const independentAfterClash = [
    '1924-06-07 10:30',
    '2005-03-31 04:30',
    '2017-03-28 04:30',
    '2029-03-25 04:30',
    '2053-03-19 04:30',
    '2061-11-30 00:30',
    '2065-03-16 04:30',
    '2073-11-27 00:30',
    '2077-03-13 04:30',
    '2080-06-28 10:30',
    '2089-03-10 04:30',
  ] as const;
  test.each(independentAfterClash)('%s uses only the unaffected day and hour roots', (stamp) => {
    const { judgment } = analyze(stamp);
    expect(judgment.rule).toBe('season_and_independent_day_hour_roots');
    expect(judgment.verdict).toBe('strong');
    expect(judgment.roots).toContainEqual(
      expect.objectContaining({ position: 'month', state: 'withheld' }),
    );
    for (const position of ['day', 'hour']) {
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({
          position,
          state: 'working',
          blockingRelationIds: [],
        }),
      );
    }
    expect(judgment.decisivePaths.map((path) => path.slot)).toEqual(['day', 'hour']);
    expect(judgment.independentRelationIds).toContainEqual(
      expect.stringMatching(/^branch_clash:year:branch:.*\|month:branch:/u),
    );
    expect(judgment.counterevidence).toEqual([]);
  });

  const monthSupportAndOuterLu = [
    '1932-10-16 12:30',
    '1992-10-21 11:08',
    '1992-10-21 16:30',
  ] as const;
  test.each(monthSupportAndOuterLu)('%s grounds peer support beyond the day pillar', (stamp) => {
    const { judgment, scenario, assessment } = analyze(stamp);
    expect(judgment.verdict).toBe('strong');
    expect(judgment.rule).toBe('working_month_resource_and_outer_lu');
    expect(judgment.roots.some((root) => root.position === 'day' && root.state === 'working')).toBe(
      false,
    );
    expect(scenario.sourceRoots?.observations).toContainEqual(
      expect.objectContaining({
        pillarSlot: 'year',
        sourceRootKind: '祿',
      }),
    );
    expect(judgment.decisivePaths).toContainEqual(
      expect.objectContaining({
        slot: 'month',
        channel: 'branch',
        role: 'resource',
        state: 'effective',
      }),
    );
    expect(judgment.decisivePaths).toContainEqual(
      expect.objectContaining({
        slot: 'month',
        channel: 'stem',
        role: 'peer',
        state: 'effective',
        origin: expect.arrayContaining(['year']),
      }),
    );
    expect(assessment.evidenceIndex[judgment.claim!.claimId]?.ruleRefs[0]?.id).toContain(
      judgment.rule,
    );
  });

  const monthRootStillMatters = [
    '1924-06-07 08:30',
    '1924-06-07 12:30',
    '1992-02-09 03:30',
    '2005-03-31 06:30',
    '2017-03-28 02:30',
    '2017-03-28 06:30',
    '2041-03-22 04:30',
    '2053-03-19 02:30',
    '2061-11-30 02:30',
    '2061-11-30 04:30',
  ] as const;
  test.each(monthRootStillMatters)(
    '%s preserves the monthly root blocker if the new proof does not apply',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(judgment.primaryReason).toBe('month_root_relation_unsettled');
      expect(judgment.independentRelationIds).toEqual([]);
      const month = judgment.roots.find((root) => root.position === 'month');
      expect(month?.state).toBe('withheld');
      expect(month?.blockingRelationIds.length).toBeGreaterThan(0);
      if (stamp === '2041-03-22 04:30') {
        expect(judgment.counterevidence).toContainEqual(
          expect.objectContaining({
            slot: 'hour',
            channel: 'stem',
            role: 'output',
            state: 'withheld',
            blockingRelationIds: [
              'stem_five_combination:month:stem:신|hour:stem:병',
              'stem_five_combination:year:stem:신|hour:stem:병',
            ],
          }),
        );
      }
    },
  );

  const outerLuStillUncertain = [
    '1929-02-10 14:30',
    '1929-02-20 14:30',
    '1932-10-16 10:30',
    '1932-10-16 14:30',
    '1959-08-18 06:30',
    '1959-08-28 06:30',
    '1989-02-25 14:30',
    '1992-10-21 08:30',
    '1992-10-21 10:30',
    '1992-10-21 14:30',
    '1992-10-31 12:30',
    '2019-08-13 06:30',
    '2019-08-23 06:30',
    '2049-02-10 14:30',
    '2049-02-20 14:30',
    '2052-10-16 12:30',
    '2079-08-08 06:30',
    '2079-08-18 06:30',
  ] as const;
  test.each(outerLuStillUncertain)(
    '%s distinguishes the observed Lu from its actual support path',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(judgment.primaryReason).toBe('root_function_unsettled');
      expect(judgment.roots.some((root) => root.state === 'withheld')).toBe(true);
      expect(scenario.sourceRoots?.observations).toContainEqual(
        expect.objectContaining({
          pillarSlot: 'year',
          sourceRootKind: '祿',
        }),
      );
    },
  );

  test.each(['1992-02-09 07:30', '2005-03-31 02:30', '2052-10-26 12:30', '2085-11-24 00:30'])(
    '%s preserves a competing special investigation',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(judgment.verdict).toBe('special_structure_review_required');
      expect(
        judgment.specialReview.some((signal) => signal.state !== 'ordinary_path_plausible'),
      ).toBe(true);
      expect(scenario.specialPattern.finalSpecialPatternClassificationAuthorized).toBe(false);
    },
  );

  test('keeps interruptions to an alternative root out of the blocking causal chain', () => {
    const { judgment } = analyze('1975-06-05 12:32');
    expect(judgment.paths).toContainEqual(
      expect.objectContaining({
        slot: 'hour',
        channel: 'stem',
        role: 'wealth',
        state: 'withheld',
        origin: ['month'],
        relationIds: expect.arrayContaining([
          expect.stringContaining('branch_break'),
          expect.stringContaining('punishment_contact'),
        ]),
        blockingRelationIds: [expect.stringMatching(/^stem_five_combination:/u)],
      }),
    );
    expect(judgment.verdict).toBe('withheld');
  });

  test('a changed hour alters the evidence without reconstructing the missing birth hour', () => {
    const working = analyze('1992-10-21 11:08');
    const held = analyze('1992-10-21 10:30');
    expect(working.scenario.pillars.month).toEqual(held.scenario.pillars.month);
    expect(working.scenario.pillars.day).toEqual(held.scenario.pillars.day);
    expect(working.judgment.verdict).toBe('strong');
    expect(held.judgment.verdict).toBe('withheld');
    expect(analyze('1992-10-21 11:08')).toEqual(working);
    const boundary = analyze('2024-02-04 unknown').assessment;
    expect(boundary.scenarios).toHaveLength(2);
    expect(
      boundary.scenarios.every(
        ({ strengthJudgment }) =>
          strengthJudgment.verdict === 'withheld' &&
          strengthJudgment.independentRelationIds.length === 0,
      ),
    ).toBe(true);
  });
});

describe('coverage of ordinary strength and special-pattern qualifications', () => {
  test.each(fixtures.luOutlet)(
    '%s follows working Lu and day roots into a grounded outlet',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(judgment.verdict).toBe('strong');
      expect(judgment.rule).toBe('month_lu_and_independent_root_with_grounded_outlet');
      expect(scenario.sourceRoots?.observations).toContainEqual(
        expect.objectContaining({ pillarSlot: 'month', sourceRootKind: '祿' }),
      );
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'day', state: 'working' }),
      );
      expect(judgment.decisivePaths).toContainEqual(
        expect.objectContaining({
          slot: 'hour',
          channel: 'stem',
          role: 'output',
          state: 'effective',
        }),
      );
      expect(judgment.counterevidence.every((path) => path.role === 'output')).toBe(true);
      expect(scenario.readiness.ordinaryStrengthClassificationAuthorized).toBe(false);
    },
  );

  test.each(fixtures.weak)('%s maintains a positive basis for ordinary weakness', (stamp) => {
    const { judgment } = analyze(stamp);
    expect(judgment.verdict).toBe('weak');
    expect(judgment.rule).toBe('commanded_pressure_and_no_working_deep_support');
    expect(judgment.roots.every((root) => root.state === 'light' || root.state === 'lost')).toBe(
      true,
    );
    expect(judgment.decisivePaths).toContainEqual(
      expect.objectContaining({ role: 'officer', state: 'effective', slot: 'month' }),
    );
  });

  test.each(fixtures.balance)('%s admits balance only with a supported cause', (stamp) => {
    const { judgment } = analyze(stamp);
    expect(judgment.verdict).toBe('balanced');
    expect(judgment.roots.some((root) => root.state === 'working')).toBe(true);
    expect(judgment.decisivePaths.some((path) => path.role === 'output')).toBe(true);
    expect(judgment.rule).toBe(
      stamp.startsWith('2181')
        ? 'chanwei_zhonghe_explicit_natal_example'
        : 'rooted_day_between_resource_and_outlet',
    );
  });

  test.each(fixtures.ordinaryReview)(
    '%s reviews a natal combination without refusing ordinary evaluation',
    (stamp, verdict, primary) => {
      const { judgment, scenario, assessment } = analyze(stamp);
      expect(judgment.verdict).toBe(verdict);
      expect(judgment.primaryReason).toBe(primary);
      expect(judgment.ordinaryTrial?.verdict).toBe(verdict);
      expect(scenario.specialPattern.signals).toContain('DAY_STEM_COMBINATION_CANDIDATE');
      const review = judgment.specialReview.find(
        (item) => item.state === 'ordinary_path_plausible',
      );
      expect(review).toMatchObject({
        signal: 'DAY_STEM_COMBINATION_CANDIDATE',
        basis: 'working_native_root_without_transformation_anchor',
      });
      expect(review?.relationIds[0]).toContain('stem_five_combination');
      expect(assessment.evidenceIndex[judgment.claim!.claimId]?.sourceRefs).toContain(
        review?.sourceId,
      );
      expect(scenario.specialPattern.finalSpecialPatternClassificationAuthorized).toBe(false);
    },
  );

  test.each(fixtures.partialStem)(
    '%s retains partial transformation prerequisites without claiming qualification',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('special_structure_review_required');
      expect(judgment.specialReview).toContainEqual(
        expect.objectContaining({
          signal: 'DAY_STEM_COMBINATION_CANDIDATE',
          state: 'partial_conditions',
        }),
      );
      expect(judgment.rule).toBeUndefined();
    },
  );

  test.each(fixtures.partialBureau)(
    '%s keeps a structural bureau separate from settled efficacy',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('special_structure_review_required');
      expect(judgment.specialReview).toContainEqual(
        expect.objectContaining({
          signal: 'THREE_COMBINATION_CANDIDATE',
          state: 'partial_conditions',
        }),
      );
      expect(judgment.rule).toBeUndefined();
    },
  );

  test.each(fixtures.activeBoth)(
    '%s retains separately operating support and pressure',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(
        judgment.paths.some((path) => pressure.has(path.role) && path.state === 'effective'),
      ).toBe(true);
      expect(
        judgment.roots.some((root) => root.state === 'working') ||
          judgment.paths.some((path) => !pressure.has(path.role) && path.state === 'effective'),
      ).toBe(true);
    },
  );

  test.each(fixtures.complexChallenger)(
    '%s preserves the unsettled challenger and its relation evidence',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(judgment.primaryReason).toBe('challenge_path_unsettled');
      expect(
        judgment.paths.some(
          (path) =>
            pressure.has(path.role) &&
            path.state === 'withheld' &&
            path.blockingRelationIds.length > 0,
        ),
      ).toBe(true);
      expect(
        [...judgment.paths, ...judgment.roots].some((item) =>
          item.blockingRelationIds.some((id) => id.startsWith('branch_clash')),
        ),
      ).toBe(true);
    },
  );

  test.each(fixtures.monthRootUnresolved)(
    '%s treats a material monthly root issue as the primary cause',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(judgment.primaryReason).toBe('month_root_relation_unsettled');
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'month', state: 'withheld' }),
      );
    },
  );

  test('preserves an unaffected day root when the accepted resource condition protects the clashed Lu', () => {
    const protectedChart = analyze('1947-05-27 20:30');
    const openChart = analyze('1959-05-24 20:30');
    expect(protectedChart.scenario.pillars.day).toEqual(openChart.scenario.pillars.day);
    expect(protectedChart.scenario.pillars.hour).toEqual(openChart.scenario.pillars.hour);
    expect(protectedChart.scenario.clashRootEffects?.effects[0]).toMatchObject({
      root: 'month',
      supportFunction: 'preserved',
    });
    expect(protectedChart.judgment.verdict).toBe('strong');
    expect(openChart.judgment.primaryReason).toBe('month_root_relation_unsettled');
    expect(openChart.judgment.verdict).toBe('withheld');
  });

  test('retains independent working roots across a separate clash and stem combination', () => {
    const { judgment, scenario } = analyze('1993-02-14 05:13');
    expect(judgment.verdict).toBe('strong');
    expect(scenario.rootRelation.relationCandidates.map((item) => item.kind)).toEqual(
      expect.arrayContaining(['branch_clash', 'stem_five_combination']),
    );
    expect(judgment.paths).toContainEqual(
      expect.objectContaining({
        slot: 'hour',
        channel: 'branch',
        role: 'resource',
        state: 'withheld',
        blockingRelationIds: [expect.stringContaining('branch_clash')],
      }),
    );
    expect(
      judgment.roots.filter((root) => root.state === 'working').map((root) => root.position),
    ).toEqual(['month', 'day']);
  });

  test('an hour change restores the month-root prerequisite for ordinary strength', () => {
    const held = analyze('1970-05-26 16:30');
    const working = analyze('1970-05-26 20:30');
    expect(held.scenario.pillars.month).toEqual(working.scenario.pillars.month);
    expect(held.scenario.pillars.day).toEqual(working.scenario.pillars.day);
    expect(held.judgment.verdict).toBe('withheld');
    expect(held.judgment.primaryReason).toBe('month_root_relation_unsettled');
    expect(working.judgment.verdict).toBe('strong');
  });

  test('an unrooted combined stem does not replace a genuinely unresolved branch as a blocker', () => {
    const { judgment } = analyze('1984-03-30 00:26');
    expect(judgment.paths).toContainEqual(
      expect.objectContaining({
        slot: 'month',
        channel: 'stem',
        role: 'wealth',
        state: 'observed',
        relationIds: [expect.stringContaining('stem_five_combination')],
        blockingRelationIds: [],
      }),
    );
    expect(judgment.paths).toContainEqual(
      expect.objectContaining({
        slot: 'month',
        channel: 'branch',
        role: 'output',
        state: 'withheld',
        blockingRelationIds: expect.arrayContaining([
          expect.stringContaining('punishment_contact'),
        ]),
      }),
    );
    expect(judgment.primaryReason).toBe('challenge_path_unsettled');
  });

  test('retains a credible following candidate and an ordinary-versus-transformation conflict', () => {
    const following = analyze('1938-02-19 12:30');
    const conflict = analyze('2068-09-03 16:30');
    expect(following.judgment.verdict).toBe('special_structure_review_required');
    expect(following.judgment.specialReview).toContainEqual(
      expect.objectContaining({
        signal: 'FOLLOW_STYLE_NO_SUPPORT_CANDIDATE',
        state: 'credible_candidate',
        basis: 'unsupported_day_and_commanded_pressure',
      }),
    );
    expect(conflict.judgment.verdict).toBe('special_structure_review_required');
    expect(conflict.judgment.ordinaryTrial?.verdict).toBe('strong');
    expect(conflict.judgment.specialReview).toContainEqual(
      expect.objectContaining({ state: 'conflicts_with_ordinary' }),
    );
  });

  test('preserves evidence under repeat execution and distinguishes missing input across scenarios', () => {
    const before = analyze('1993-02-14 05:13');
    expect(analyze('1993-02-14 05:13')).toEqual(before);
    expect(
      describeExpertNatalResearchAssessment(before.assessment).find((section) => section.title === '신강·신약·중화')?.paragraphs.join(' '),
    ).toContain('일반 강약 조건을 검토합니다');
    const incomplete = analyze('2024-02-04 unknown').assessment;
    expect(incomplete.scenarios).toHaveLength(2);
    expect(
      incomplete.scenarios.every(
        (scenario) =>
          scenario.strengthJudgment.primaryReason === 'birth_input_incomplete' &&
          scenario.strengthJudgment.specialReview[0]?.state === 'insufficient_information',
      ),
    ).toBe(true);
  });
});
