import { describe, expect, test } from 'vitest';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';

const now = new Date('2026-11-28T03:00:00Z');

function analyze(stamp: string, sex: BirthInput['sexForTraditionalCalculation'] = 'female') {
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
        sexForTraditionalCalculation: sex,
      },
      { now },
    ).snapshot,
    { now },
  );
  const scenario = assessment.scenarios[0]!;
  return { assessment, scenario, judgment: scenario.strengthJudgment };
}

const verifiedConditions = {
  strong: [
    '2004-08-10 07:55',
    '1981-08-20 13:27',
    '1961-06-03 10:33',
    '1978-04-28 14:18',
    '1978-01-01 00:45',
  ],
  knownWeak: ['1986-04-09 14:48', '2029-12-19 12:30'],
  witnessedBalance: ['1941-06-24 22:30', '2001-06-09 22:30'],
  rootedResourceToOutlet: [
    '1922-02-27 20:30',
    '1946-02-21 20:30',
    '1958-02-18 20:30',
    '1994-02-09 20:30',
  ],
  strongOutsideSeason: ['1927-07-22 10:30', '1951-07-16 10:30', '1964-01-09 10:30'],
  special: [
    '1964-11-14 14:59',
    '1957-05-08 13:47',
    '1982-09-21 17:52',
    '1996-04-05 10:36',
    '1984-01-24 04:41',
    '1953-04-13 10:44',
    '1986-12-03 00:28',
    '1985-09-27 15:37',
  ],
  prosperousWithUnstableRoots: [
    '1998-03-28 22:19',
    '1992-02-09 05:23',
    '1981-07-19 00:46',
    '1982-01-26 21:58',
    '1966-03-27 03:55',
    '2004-02-16 19:00',
  ],
  offSeasonButRooted: [
    '1970-11-22 21:11',
    '1966-09-25 08:36',
    '1974-05-20 21:53',
    '1951-05-15 13:55',
    '1990-01-12 01:55',
    '1952-07-03 16:38',
    '1952-10-17 11:04',
  ],
  resource: [
    '1979-09-20 04:44',
    '1981-09-22 15:46',
    '1985-11-20 18:20',
    '1993-11-09 18:38',
    '1969-09-05 16:07',
    '1984-04-06 00:03',
  ],
  officer: [
    '1959-05-11 01:48',
    '1980-09-17 13:12',
    '1990-12-07 12:45',
    '1960-11-15 12:41',
    '2002-04-14 09:53',
  ],
  output: [
    '1950-12-11 04:56',
    '1972-02-12 23:54',
    '1987-01-18 10:03',
    '1950-10-18 10:54',
    '1988-06-19 05:54',
  ],
  wealth: [
    '1973-07-10 17:42',
    '1975-03-26 01:34',
    '1992-06-25 22:40',
    '1982-06-28 10:53',
    '1950-03-06 11:58',
  ],
  relatedUnsettled: [
    '2001-06-09 20:30',
    '1971-02-24 21:59',
    '1976-03-19 03:42',
    '1955-10-31 19:35',
    '1987-10-11 21:28',
    '1976-04-23 10:17',
    '1987-06-15 05:57',
    '1953-11-22 05:27',
    '1978-09-25 21:13',
  ],
} as const;

describe('source-bounded whole-chart strength in the existing internal Korean reading', () => {
  test.each(verifiedConditions.strong)(
    '%s judges strength from a working root and season together',
    (stamp) => {
      const { assessment, judgment, scenario } = analyze(stamp);
      expect(judgment.verdict).toBe('strong');
      expect(judgment.rule).toBe('season_and_working_root');
      expect(judgment.roots.some((r) => r.position !== 'month' && r.state === 'working')).toBe(
        true,
      );
      expect(judgment.claim?.methodologyRef.id).toBe('M-STRENGTH-FUYI');
      const entry = assessment.evidenceIndex[judgment.claim!.claimId]!;
      expect(entry.ruleRefs[0]?.id).toContain(judgment.rule);
      expect(entry.upstreamClaimRefs.length).toBeGreaterThan(0);
      expect(entry.upstreamClaimRefs.every((id) => assessment.evidenceIndex[id])).toBe(true);
      expect(entry.sourceRefs).toContain('SRC-METHOD-DITIANSUI-CHANWEI-WIKISOURCE');
      expect(scenario.readiness.ordinaryStrengthClassificationAuthorized).toBe(false);
      expect(scenario.readiness.numericScoringAuthorized).toBe(false);
    },
  );

  test.each(verifiedConditions.knownWeak)(
    '%s judges weakness for a positive pressure condition',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('weak');
      expect(judgment.decisivePaths.some((p) => p.role === 'officer' && p.channel === 'stem')).toBe(
        true,
      );
      expect(judgment.counterevidence.length).toBeGreaterThan(0);
      expect(judgment.rule).toBe(
        stamp.startsWith('2029')
          ? 'chanwei_weak_in_season_explicit_natal_example'
          : 'commanded_pressure_and_no_working_deep_support',
      );
      if (stamp.startsWith('2029'))
        expect(judgment.specialSignals).toContain('DAY_STEM_COMBINATION_CANDIDATE');
    },
  );

  test.each(verifiedConditions.witnessedBalance)(
    '%s reproduces the primary-text balance with a working root',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('balanced');
      expect(judgment.rule).toBe('chanwei_zhonghe_explicit_natal_example');
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'hour', state: 'working' }),
      );
      expect(judgment.exactExampleSource).toContain('中和');
      expect(judgment.decisivePaths.some((p) => p.role === 'resource')).toBe(true);
    },
  );

  test.each(verifiedConditions.rootedResourceToOutlet)(
    '%s confirms a functioning resource–root–outlet sequence',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('balanced');
      expect(judgment.exactExampleSource).toBeUndefined();
      expect(judgment.rule).toBe('rooted_day_between_resource_and_outlet');
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'day', state: 'working' }),
      );
      expect(judgment.decisivePaths).toContainEqual(
        expect.objectContaining({
          slot: 'hour',
          role: 'output',
          state: 'effective',
          origin: ['year', 'hour'],
        }),
      );
    },
  );

  test.each(verifiedConditions.strongOutsideSeason)(
    '%s confirms independent rooted resource in an off-season strong chart',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(scenario.seasonal?.phase).toBe('休');
      expect(judgment.verdict).toBe('strong');
      expect(judgment.rule).toBe('working_root_and_rooted_resource_off_season');
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'day', state: 'working' }),
      );
      expect(judgment.roots).toContainEqual(
        expect.objectContaining({ position: 'hour', state: 'working' }),
      );
      expect(judgment.decisivePaths).toContainEqual(
        expect.objectContaining({
          role: 'resource',
          channel: 'stem',
          state: 'effective',
          origin: ['year'],
        }),
      );
    },
  );

  test('a rooted controller–outlet interaction fails closed when the conclusion depends on it', () => {
    const { judgment } = analyze('1916-01-21 10:30');
    expect(judgment.roleInteractions).toContainEqual({
      from: 'year',
      to: 'month',
      kind: 'control',
    });
    expect(judgment.reasons).toContain('competing_operating_paths');
    expect(judgment.verdict).toBe('withheld');
  });

  test.each(verifiedConditions.special)(
    '%s routes a candidate for review without declaring a special pattern',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(judgment.verdict).toBe('special_structure_review_required');
      expect(judgment.specialSignals.length).toBeGreaterThan(0);
      expect(judgment.rule).toBeUndefined();
      expect(scenario.specialPattern.finalSpecialPatternClassificationAuthorized).toBe(false);
    },
  );

  test.each(verifiedConditions.prosperousWithUnstableRoots)(
    '%s separates a prosperous command from root usability',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(scenario.seasonal?.phase).toBe('旺');
      expect(judgment.roots.some((r) => r.state === 'withheld')).toBe(true);
      if (stamp === '1992-02-09 05:23') {
        expect(judgment.verdict).toBe('strong');
        expect(judgment.rule).toBe('season_and_independent_day_hour_roots');
        expect(judgment.roots).toContainEqual(
          expect.objectContaining({
            position: 'month',
            state: 'withheld',
          }),
        );
        expect(judgment.independentRelationIds).toContain('punishment_contact:year|month');
      } else {
        expect(judgment.verdict).toBe('withheld');
      }
    },
  );

  test.each(verifiedConditions.offSeasonButRooted)(
    '%s retains a working root outside the favorable season',
    (stamp) => {
      const { judgment, scenario } = analyze(stamp);
      expect(['旺', '相']).not.toContain(scenario.seasonal?.phase);
      expect(judgment.roots.some((r) => r.state === 'working')).toBe(true);
      expect(judgment.verdict).toBe('withheld');
    },
  );

  const paths = (['resource', 'officer', 'output', 'wealth'] as const).flatMap((role) =>
    verifiedConditions[role].map((stamp) => [stamp, role] as const),
  );
  test.each(paths)(
    '%s distinguishes qualifying %s activity from the presence of its ten-god',
    (stamp, role) => {
      const { judgment } = analyze(stamp);
      const operating = judgment.paths.find(
        (p) =>
          p.role === role &&
          p.state === 'effective' &&
          (role !== 'resource' || p.channel === 'stem'),
      );
      expect(operating?.origin.length).toBeGreaterThan(0);
      expect(operating?.claimIds.length).toBeGreaterThan(0);
      if (operating?.channel === 'stem') expect(operating.tenGod).toBeDefined();
      expect(judgment.verdict).toBe('withheld');
    },
  );

  test.each(verifiedConditions.relatedUnsettled)(
    '%s holds a material unresolved interaction',
    (stamp) => {
      const { judgment } = analyze(stamp);
      expect(judgment.verdict).toBe('withheld');
      expect(judgment.reasons).toContain('operative_relation_unsettled');
    },
  );

  test.each([
    ['1979-09-26 21:16', 'output', 'wealth'],
    ['1980-06-16 19:30', 'officer', 'resource'],
    ['1958-10-22 20:28', 'officer', 'resource'],
  ] as const)('%s preserves two separately functioning sides', (stamp, first, second) => {
    const { judgment } = analyze(stamp);
    expect(judgment.paths.some((p) => p.role === first && p.state === 'effective')).toBe(true);
    expect(judgment.paths.some((p) => p.role === second && p.state === 'effective')).toBe(true);
    expect(judgment.verdict).toBe('withheld');
  });

  test('only the full sourced balance survives the two-hour contrast', () => {
    const before = analyze('2001-06-09 20:30');
    const after = analyze('2001-06-09 22:30');
    expect(before.scenario.pillars.month).toEqual(after.scenario.pillars.month);
    expect(before.scenario.pillars.day).toEqual(after.scenario.pillars.day);
    expect(before.judgment.verdict).toBe('withheld');
    expect(after.judgment.verdict).toBe('balanced');
  });

  test('a newly grounded outlet changes strength to balance with the same month and day', () => {
    const strong = analyze('1994-02-09 18:30');
    const balanced = analyze('1994-02-09 20:30');
    expect(strong.scenario.pillars.day).toEqual(balanced.scenario.pillars.day);
    expect(strong.scenario.pillars.month).toEqual(balanced.scenario.pillars.month);
    expect(strong.judgment.verdict).toBe('strong');
    expect(balanced.judgment.verdict).toBe('balanced');
  });

  test('a peripheral change preserves strength until a special prerequisite competes', () => {
    const clashed = analyze('2004-08-10 06:30');
    const undisturbed = analyze('2004-08-10 12:30');
    const special = analyze('2004-08-10 16:30');
    expect(clashed.judgment.roots).toContainEqual(
      expect.objectContaining({ position: 'day', state: 'withheld' }),
    );
    expect(undisturbed.judgment.roots).toContainEqual(
      expect.objectContaining({ position: 'day', state: 'working' }),
    );
    expect(clashed.judgment.verdict).toBe('strong');
    expect(undisturbed.judgment.verdict).toBe('strong');
    expect(special.judgment.verdict).toBe('special_structure_review_required');
    expect(special.judgment.specialSignals).toContain('DAY_STEM_COMBINATION_CANDIDATE');
  });

  test('grounded primary roots can sustain strength despite restricted visible support', () => {
    const { judgment } = analyze('1978-01-01 00:45');
    expect(judgment.paths.some((p) => p.role === 'peer' && p.state === 'restricted')).toBe(true);
    expect(judgment.roots).toContainEqual(
      expect.objectContaining({ position: 'hour', state: 'working' }),
    );
    expect(judgment.verdict).toBe('strong');
  });

  test('keeps separately confirmed local rescue and unresolved global effects', () => {
    const fire = analyze('1983-05-09 08:30').judgment;
    const peer = analyze('1971-05-12 12:30').judgment;
    expect(
      fire.paths.some(
        (p) => p.role === 'resource' && p.state === 'effective' && p.relationIds.length > 0,
      ),
    ).toBe(true);
    expect(peer.paths.some((p) => p.role === 'peer' && p.state === 'restricted')).toBe(true);
    expect(fire.verdict).toBe('withheld');
    expect(peer.verdict).toBe('withheld');
  });

  test('renders the five classifications in Korean and keeps unknown-hour scenarios independent', () => {
    const cases = [
      ['2004-08-10 07:55', '종합 판정은 신강입니다.'],
      ['1986-04-09 14:48', '종합 판정은 신약입니다.'],
      ['2001-06-09 22:30', '종합 판정은 중화입니다.'],
      ['2001-06-09 20:30', '신강·신약은 판정을 유보합니다.'],
      ['1964-11-14 14:59', '특수 구조 검토가 필요합니다.'],
    ] as const;
    for (const [stamp, text] of cases) {
      const { assessment } = analyze(stamp);
      const reading = describeExpertNatalResearchAssessment(assessment);
      expect(reading.find((section) => section.title === '신강·신약·중화')?.paragraphs.join(' ')).toContain(text);
      expect(assessment).toEqual(analyze(stamp).assessment);
    }
    const unknown = analyze('2024-02-04 unknown').assessment.scenarios;
    expect(unknown).toHaveLength(2);
    expect(
      unknown.every(
        (s) =>
          s.strengthJudgment.verdict === 'withheld' &&
          s.strengthJudgment.reasons.includes('birth_input_incomplete') &&
          !s.strengthJudgment.claim,
      ),
    ).toBe(true);
  });
});
