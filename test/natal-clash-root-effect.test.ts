import { describe, expect, test } from 'vitest';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { assessNatalClashRootEffects } from '../src/interpretation/natal-clash-root-effect.js';

const now = new Date('2026-11-28T03:00:00Z');

// The structure column refers to the same clash as the root outcome, even
// when the affected root is the member outside the bureau.
const contrastCases = [
  ['2057-05-30 18:30', 'month', 'day', 'preserved', ['three_combination:broken'], [], false, false],
  ['2117-05-16 18:30', 'month', 'day', 'preserved', ['three_combination:broken'], [], false, false],
  ['2057-05-30 20:30', 'month', 'day', 'withheld', [], ['hour'], false, false],
  ['1952-10-17 00:30', 'month', 'year', 'damaged', ['three_combination:broken'], [], false, false],
  ['1952-10-17 02:30', 'month', 'year', 'withheld', [], [], false, true],
  ['1954-05-06 04:30', 'month', 'day', 'damaged', ['three_combination:broken'], [], false, false],
  ['1956-08-17 20:30', 'hour', 'day', 'damaged', [], [], false, false],
  ['1956-10-16 00:30', 'month', 'day', 'damaged', ['three_combination:broken'], [], false, false],
  ['1956-12-15 20:30', 'hour', 'day', 'damaged', ['three_combination:withheld'], [], false, false],
  ['1958-04-29 00:30', 'year', 'month', 'damaged', [], [], false, false],
  ['1958-05-05 04:30', 'month', 'year', 'damaged', ['three_combination:broken'], [], false, false],
  ['1960-04-28 00:30', 'day', 'month', 'damaged', [], [], false, false],
  ['1950-01-07 16:30', 'hour', 'day', 'withheld', [], ['year', 'month'], false, false],
  ['1950-01-12 04:30', 'day', 'month', 'withheld', [], ['hour'], false, true],
  ['1950-01-13 04:30', 'day', 'hour', 'withheld', [], ['year', 'month'], false, false],
  ['1950-01-16 10:30', 'hour', 'day', 'withheld', [], ['year', 'month'], true, false],
  ['1950-01-19 14:30', 'hour', 'month', 'withheld', [], ['day'], false, true],
  ['1950-01-20 14:30', 'hour', 'month', 'withheld', [], ['day'], false, true],
  ['1950-01-01 12:30', 'hour', 'month', 'withheld', [], [], false, true],
  ['1950-01-02 12:30', 'hour', 'month', 'withheld', [], [], false, true],
  ['1950-01-03 08:30', 'day', 'hour', 'withheld', [], [], false, true],
  ['1950-01-04 10:30', 'hour', 'day', 'withheld', ['directional:withheld'], [], false, true],
  ['1950-01-05 14:30', 'year', 'hour', 'withheld', [], [], false, true],
  ['1950-01-06 14:30', 'day', 'hour', 'withheld', [], [], false, true],
  ['1950-01-01 04:30', 'hour', 'day', 'withheld', [], [], true, false],
  ['1950-01-03 12:30', 'hour', 'month', 'withheld', [], ['day'], true, true],
  [
    '1950-04-05 20:30',
    'hour',
    'month',
    'withheld',
    ['three_combination:withheld'],
    [],
    false,
    false,
  ],
  ['1950-04-07 00:30', 'day', 'year', 'withheld', ['three_combination:withheld'], [], false, false],
  [
    '1950-04-11 16:30',
    'year',
    'hour',
    'withheld',
    ['three_combination:withheld'],
    [],
    false,
    false,
  ],
  [
    '1950-04-17 20:30',
    'month',
    'hour',
    'withheld',
    ['three_combination:withheld'],
    [],
    false,
    false,
  ],
  ['1950-04-19 00:30', 'year', 'day', 'withheld', ['three_combination:withheld'], [], false, false],
  [
    '1950-04-23 16:30',
    'year',
    'hour',
    'withheld',
    ['three_combination:withheld'],
    [],
    false,
    false,
  ],
  ['1950-03-10 16:30', 'year', 'hour', 'withheld', ['directional:withheld'], [], false, true],
  ['1950-03-14 08:30', 'year', 'day', 'withheld', ['directional:withheld'], [], false, true],
  ['1950-03-16 08:30', 'day', 'hour', 'withheld', ['directional:withheld'], [], false, true],
  ['1963-02-10 06:30', 'month', 'day', 'preserved', [], ['year', 'hour'], false, false],
  ['1968-02-15 00:30', 'month', 'year', 'preserved', [], ['day'], false, false],
  ['1968-02-24 06:30', 'month', 'year', 'preserved', [], ['hour'], false, false],
  ['1950-04-21 12:30', 'day', 'month', 'withheld', ['three_combination:broken'], [], false, false],
  ['1950-05-03 12:30', 'day', 'month', 'withheld', ['three_combination:broken'], [], false, false],
] as const;

function analyze(stamp: string) {
  const [year, month, day] = stamp.slice(0, 10).split('-').map(Number) as [number, number, number];
  const [hour, minute] = stamp.slice(11).split(':').map(Number) as [number, number];
  const snapshot = calculateAuthorizedMyeonghwaProductionSnapshot(
    {
      calendarType: 'solar',
      date: { year, month, day },
      time: stamp.endsWith('unknown') ? { known: false } : { known: true, hour, minute },
      sexForTraditionalCalculation: 'female',
    },
    { now },
  ).snapshot;
  return buildExpertNatalResearchAssessment(snapshot, { now });
}

describe('independent natal structure and clash-root judgments', () => {
  test.each(contrastCases)(
    '%s distinguishes structure, the individual root, and counterevidence',
    (stamp, root, opponent, expected, groupStates, independentRoots, opposition, overlap) => {
      const assessment = analyze(stamp);
      const scenario = assessment.scenarios[0]!;
      const review = scenario.clashRootEffects;
      const effect = review?.effects.find(
        (item) => item.root === root && item.opponent === opponent,
      );
      expect(effect?.verdict.status).toBe(expected);
      expect(effect?.rootStems.length).toBeGreaterThan(0);
      expect(effect?.opponentHiddenStems.length).toBeGreaterThan(0);
      expect(effect?.factRefs).toContain('derivedFacts.hiddenStems.' + root);
      expect(
        review?.structures
          .filter((group) => group.clashIds.includes(effect!.clashId))
          .map((group) => group.kind + ':' + group.status),
      ).toEqual(groupStates);
      expect(effect?.otherIndependentRoots).toEqual(independentRoots);
      expect(effect?.opposingAxes).toBe(opposition);
      expect(Boolean(effect?.extraRelationIds.length)).toBe(overlap);
      expect(scenario.readiness.strongWeakVerdict).toBe('not_emitted');
      expect(scenario.readiness.numericScoringAuthorized).toBe(false);
    },
  );

  test('keeps the fire root in a broken metal bureau and damages a separate fire storehouse in a broken water bureau', () => {
    const retained = analyze('2057-05-30 18:30');
    const damaged = analyze('1952-10-17 00:30');
    const retainedFacts = retained.scenarios[0]?.clashRootEffects;
    const damagedFacts = damaged.scenarios[0]?.clashRootEffects;
    expect(retainedFacts?.effects[0]?.rootSupportRemaining).toBe('confirmed_for_clash');
    expect(damagedFacts?.effects[0]?.rootSupportRemaining).toBe('removed_by_local_rule');
    expect(retainedFacts?.structures[0]?.positions).toContain('month');
    expect(damagedFacts?.structures[0]?.positions).not.toContain('month');
    expect(retainedFacts?.structures[0]?.status).toBe('broken');
    expect(damagedFacts?.structures[0]?.status).toBe('broken');
    const firstReading = describeExpertNatalResearchAssessment(retained).find(
      (section) => section.title === '신강·신약·중화',
    );
    const secondReading = describeExpertNatalResearchAssessment(damaged).find(
      (section) => section.title === '신강·신약·중화',
    );
    expect(firstReading?.paragraphs.join(' ')).toContain('사화의 근은 지원을 이어갑니다');
    expect(secondReading?.paragraphs.join(' ')).toContain('지원이 끊기는 것으로 판정');
    expect(secondReading?.evidence?.join(' ')).toContain('滴天髓闡微');
  });

  test('one hour pillar changes an overlapping relation while the year/month clash stays put', () => {
    const before = analyze('1952-10-17 00:30').scenarios[0]?.clashRootEffects?.effects[0];
    const after = analyze('1952-10-17 02:30').scenarios[0]?.clashRootEffects?.effects[0];
    expect(before?.clashId).toBe(after?.clashId);
    expect(before?.rootStems).toEqual(after?.rootStems);
    expect(after?.extraRelationIds.some((id) => id.startsWith('branch_break'))).toBe(true);
    expect(after?.holdReasons).toContain('competing_relations');
    expect(after?.rootSupportRemaining).toBe('withheld');
  });

  test('the same root verdict is reproducible with the bureau settlement unavailable', () => {
    const scenario = analyze('2057-05-30 18:30').scenarios[0]!;
    const { year, month, day, hour } = scenario.pillars;
    if (!year || !month || !day || !hour) throw new Error('Expected complete chart');
    const independent = assessNatalClashRootEffects(
      { year, month, day, hour },
      scenario.rootRelation,
      scenario.branchBreaks,
    );
    expect(independent.effects).toEqual(scenario.clashRootEffects?.effects);
    expect(independent.structures[0]?.status).toBe('withheld');
    expect(scenario.clashRootEffects?.structures[0]?.status).toBe('broken');
  });

  test('traces lost elemental support and exact exposure as distinct facts', () => {
    const damaged = analyze('1956-08-17 20:30').scenarios[0]?.clashRootEffects?.effects[0];
    const preserved = analyze('1963-02-10 06:30').scenarios[0]?.clashRootEffects?.effects[0];
    expect(damaged?.exposed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slot: 'year',
          stem: '병',
          match: 'same_element',
          rootLink: 'lost_at_this_branch',
        }),
      ]),
    );
    expect(preserved?.exposed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slot: 'month',
          stem: '갑',
          match: 'exact_hidden_stem',
          rootLink: 'preserved_at_this_branch',
        }),
      ]),
    );
  });

  test('does not resolve effective bureau persistence from a root verdict or missing birth hour', () => {
    const found = analyze('1956-12-15 20:30').scenarios[0]?.clashRootEffects;
    expect(found?.effects[0]?.verdict.status).toBe('damaged');
    expect(found?.structures.find((item) => item.kind === 'three_combination')?.status).toBe(
      'withheld',
    );
    // The birth date straddles a real month boundary and lacks an observed hour.
    const unresolved = analyze('2024-02-04 unknown');
    expect(unresolved.scenarios).toHaveLength(2);
    expect(unresolved.scenarios.every((scenario) => scenario.clashRootEffects === undefined)).toBe(
      true,
    );
  });
});
