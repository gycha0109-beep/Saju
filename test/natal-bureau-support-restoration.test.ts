import { describe, expect, test } from 'vitest';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';

const now = new Date('2026-11-28T03:00:00Z');

function analyze(stamp: string) {
  const [year, month, day, hour, minute] = stamp.split(/[- :]/).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot(
    {
      calendarType: 'solar',
      date: { year, month, day },
      time: { known: true, hour, minute },
      sexForTraditionalCalculation: 'female',
    },
    { now },
  );
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  const scenario = assessment.scenarios[0]!;
  if (!scenario.clashRootEffects) throw new Error('Expected a complete chart');
  return { assessment, scenario, ...scenario.clashRootEffects };
}

// Fixed birth inputs, independent of the earlier 40-chart clash suite.
const cases = {
  brokenAndLost: [
    '1972-08-23 08:30',
    '1974-10-18 12:30',
    '1976-10-11 00:30',
    '1978-04-30 04:30',
    '1980-10-10 00:30',
  ],
  separatedSourceInterpretations: ['1975-09-26 14:30', '1983-09-24 14:30', '1995-09-21 14:30'],
  nonCentralClash: ['1977-09-15 02:30', '1989-09-12 02:30'],
  preservedByArrangement: ['1975-09-16 10:30', '1987-09-13 10:30', '1999-09-10 10:30'],
  parallelRoot: ['1970-01-28 04:30', '1970-09-09 22:30', '1970-04-10 02:30', '1970-11-09 00:30'],
  parallelResource: [
    '1970-01-10 06:30',
    '1970-04-12 16:30',
    '1970-04-22 02:30',
    '1970-05-02 16:30',
    '1970-05-03 16:30',
  ],
  parallelPeer: ['1970-11-04 12:30', '1970-04-10 06:30', '1970-04-20 16:30', '1970-04-30 16:30'],
  overlappingBranch: [
    '1970-03-01 02:30',
    '1970-03-02 22:30',
    '1970-03-04 02:30',
    '1970-03-05 04:30',
  ],
  conflictingSeason: [
    '1970-03-01 16:30',
    '1970-03-02 16:30',
    '1970-03-03 16:30',
    '1970-03-04 16:30',
  ],
  supportCandidateOnly: [
    '1970-03-01 00:30',
    '1970-03-02 08:30',
    '1970-09-11 06:30',
    '1970-09-28 10:30',
    '1970-11-08 00:30',
  ],
  normalBureauRoots: ['1970-02-15 12:30', '1974-11-10 14:30'],
  retainedButOtherElement: ['1972-12-15 16:30', '1973-09-30 02:30', '1974-03-19 22:30'],
  guardedResource: ['1978-05-25 08:30', '1983-05-09 08:30', '1983-05-18 12:30', '1983-05-19 08:30'],
  waterRootStillSupports: [
    '1975-12-03 04:30',
    '1979-11-12 06:30',
    '1979-12-02 04:30',
    '1986-12-05 06:30',
    '1998-12-02 06:30',
  ],
  waterRootSignificantlyLimited: ['1975-03-18 14:30', '1995-03-13 14:30', '1998-03-17 14:30'],
  leadOutLimited: ['1974-03-23 14:30', '2034-03-08 14:30', '2043-03-01 14:30'],
  rootCompensates: [
    '1971-05-12 12:30',
    '1977-03-30 08:30',
    '1981-05-09 12:30',
    '1984-05-24 20:30',
    '1984-06-03 12:30',
  ],
} as const;

describe('natal bureau, individual root activity, and independent support', () => {
  test.each(cases.brokenAndLost)(
    '%s distinguishes a broken bureau from loss of the root',
    (stamp) => {
      const { structures, effects } = analyze(stamp);
      const group = structures.find((item) => item.effectiveness === 'broken');
      const root = effects.find(
        (item) => item.supportFunction === 'lost' && group?.clashIds.includes(item.clashId),
      );
      expect(group?.effectivenessBasis).toBe('tight_embedded_clash');
      expect(root?.supportFunction).toBe('lost');
      expect(root?.verdict).toMatchObject({ rule: 'sole_yang_storehouse_direct_clash' });
      expect(root?.compensationSufficiency).toBe('withheld');
    },
  );

  test.each(cases.separatedSourceInterpretations)(
    '%s preserves the placement conflict between the sources',
    (stamp) => {
      const { structures } = analyze(stamp);
      const group = structures.find((item) => item.methodConflict);
      expect(group?.effectiveness).toBe('withheld');
      expect(group?.clashIds).toHaveLength(1);
      expect(group?.intervention).toBeUndefined();
    },
  );

  test.each(cases.nonCentralClash)(
    '%s does not apply the Mao–You remedy to a different member',
    (stamp) => {
      const { structures } = analyze(stamp);
      expect(structures).toHaveLength(1);
      expect(structures[0]).toMatchObject({ effectiveness: 'withheld', methodConflict: false });
      expect(structures[0]?.intervention).toBeUndefined();
    },
  );

  test.each(cases.preservedByArrangement)(
    '%s binds rescue to the same clash and bureau participants',
    (stamp) => {
      const { structures, effects, scenario } = analyze(stamp);
      const group = structures.find((item) => item.effectiveness === 'retained');
      expect(group?.intervention).toMatchObject({
        targetClashId: group?.clashIds[0],
        enablingRelationId: group?.id,
        state: 'clash_resolved',
      });
      expect(group?.interference).toEqual([]);
      expect(effects.find((item) => item.clashId === group?.clashIds[0])?.intervention).toEqual(
        group?.intervention,
      );
      expect(['withheld', 'special_structure_review_required']).toContain(scenario.decision);
    },
  );

  test.each(cases.parallelRoot)('%s traces root support to a separate branch', (stamp) => {
    const { effects } = analyze(stamp);
    const effect = effects.find((item) =>
      item.separateRoots.some((path) => path.state === 'supported'),
    );
    const path = effect?.separateRoots.find((item) => item.state === 'supported');
    expect(['旺', '相']).toContain(path?.phase);
    expect([effect?.root, effect?.opponent]).not.toContain(path?.position);
    expect(effect?.compensationSufficiency).toBe('withheld');
  });

  const stemCases = [
    ...cases.parallelResource.map((stamp) => [stamp, 'resource_stem'] as const),
    ...cases.parallelPeer.map((stamp) => [stamp, 'peer_stem'] as const),
  ];
  test.each(stemCases)('%s validates the independent %s near the day master', (stamp, kind) => {
    const { effects } = analyze(stamp);
    const effect = effects.find((item) =>
      item.effectiveRoutes.some((path) => path.kind === kind && path.state === 'supported'),
    );
    const route = effect?.effectiveRoutes.find(
      (path) => path.kind === kind && path.state === 'supported',
    );
    expect(['month', 'hour']).toContain(route?.slot);
    expect(route?.counterevidence).toEqual([]);
    expect(route?.sources.length).toBeGreaterThan(0);
    expect(route?.sources).not.toContain(effect?.root);
    expect(route?.sources).not.toContain(effect?.opponent);
    expect(effect?.compensationSufficiency).toBe('withheld');
  });

  test.each(cases.overlappingBranch)(
    '%s withholds where another branch contact can intervene',
    (stamp) => {
      const { effects } = analyze(stamp);
      const effect = effects.find(
        (item) => item.localCounterevidence.length + item.extraRelationIds.length > 0,
      );
      expect(effect?.supportFunction).toBe('withheld');
    },
  );

  test.each(cases.conflictingSeason)(
    '%s retains opposing axes without assigning a winner',
    (stamp) => {
      const { effects } = analyze(stamp);
      const root = effects.find((item) => item.opposingAxes);
      expect(root?.holdReasons).toContain('opposing_season_and_support');
      expect(root?.supportFunction).toBe('withheld');
    },
  );

  test.each(cases.supportCandidateOnly)(
    '%s refuses to turn a root/exposure candidate into compensation',
    (stamp) => {
      const { effects } = analyze(stamp);
      expect(
        effects.some(
          (item) => item.compensation === 'withheld' && item.supportFunction === 'withheld',
        ),
      ).toBe(true);
    },
  );

  test.each(cases.normalBureauRoots)(
    '%s confirms a retained bureau and ordinary same-element root',
    (stamp) => {
      const { structures, memberRootFunctions } = analyze(stamp);
      const group = structures.find((item) => item.effectiveness === 'retained');
      expect(group?.normalRootPositions.length).toBeGreaterThan(0);
      expect(group?.effectivenessBasis).toBe('season_supported_and_free_lead_stem');
      expect(group?.clashIds).toEqual([]);
      expect(memberRootFunctions).toEqual([]);
    },
  );

  test.each(cases.retainedButOtherElement)(
    '%s distinguishes the bureau element from the day master’s separate root',
    (stamp) => {
      const { structures } = analyze(stamp);
      const group = structures.find((item) => item.effectiveness === 'retained');
      expect(group?.normalRootPositions).toEqual([]);
      expect(group?.effectivenessBasis).toBe('season_supported_and_free_lead_stem');
    },
  );

  test.each(cases.waterRootStillSupports)(
    '%s retains the Wood bureau with partially weakened Water support',
    (stamp) => {
      const { structures, memberRootFunctions } = analyze(stamp);
      expect(memberRootFunctions).toHaveLength(1);
      const [root] = memberRootFunctions;
      const group = structures.find((item) => item.id === root?.relationId);
      expect(group).toMatchObject({
        element: '목',
        effectiveness: 'retained',
        normalRootPositions: [],
      });
      expect(root).toMatchObject({
        root: 'month',
        monthBranch: '해',
        supportFunction: 'partially_weakened',
        residualSupport: 'seasonal_water_support',
      });
    },
  );

  test.each(cases.waterRootSignificantlyLimited)(
    '%s retains the Wood bureau and limits the sole Water route',
    (stamp) => {
      const { structures, memberRootFunctions } = analyze(stamp);
      expect(memberRootFunctions).toHaveLength(1);
      const [root] = memberRootFunctions;
      const group = structures.find((item) => item.id === root?.relationId);
      expect(group).toMatchObject({
        element: '목',
        effectiveness: 'retained',
        normalRootPositions: [],
      });
      expect(root).toMatchObject({
        monthBranch: '묘',
        supportFunction: 'significantly_limited',
        residualSupport: 'withheld',
      });
    },
  );

  test.each(cases.leadOutLimited)(
    '%s keeps formation separate from exposure through an unobstructed stem',
    (stamp) => {
      const { structures, memberRootFunctions } = analyze(stamp);
      const group = structures.find((item) => item.effectiveness === 'lead_out_limited');
      expect(group?.positions).toHaveLength(3);
      expect(group?.leadStems.length).toBeGreaterThan(0);
      expect(group?.freeLeadStems).toEqual([]);
      expect(memberRootFunctions).toEqual([]);
    },
  );

  test.each(cases.rootCompensates)(
    '%s uses an independent root to supplement an impaired exposed route',
    (stamp) => {
      const { effects } = analyze(stamp);
      const effect = effects.find(
        (item) => item.compensation === 'supplies_support_despite_local_loss',
      );
      expect(effect?.separateRoots.some((path) => path.state === 'supported')).toBe(true);
      expect(effect?.exposedImpediments.some((path) => path.state === 'impaired')).toBe(true);
      expect(effect?.compensationSufficiency).toBe('withheld');
    },
  );

  test.each(cases.guardedResource)(
    '%s binds the resource stem to preservation of the affected Snake root',
    (stamp) => {
      const { effects, scenario } = analyze(stamp);
      const effect = effects.find((item) => item.resourceIntervention !== undefined);
      expect(effect?.supportFunction).toBe('preserved');
      expect(effect?.resourceIntervention?.targetClashId).toBe(effect?.clashId);
      expect(effect?.resourceIntervention?.supportPositions.length).toBeGreaterThan(0);
      expect(
        scenario.pillars[effect!.resourceIntervention!.supportPositions[0]!]?.stem.element,
      ).toBe('목');
      expect(effect?.localCounterevidence).toEqual([]);
    },
  );

  test('contrasts adjacent hours without changing the chart day or season', () => {
    const clashed = analyze('1975-12-03 02:30');
    const supported = analyze('1975-12-03 04:30');
    const repeatedMember = analyze('1975-12-03 06:30');
    expect(clashed.scenario.pillars.month).toEqual(supported.scenario.pillars.month);
    expect(clashed.structures[0]?.effectiveness).toBe('withheld');
    expect(clashed.memberRootFunctions).toEqual([]);
    expect(supported.structures[0]?.effectiveness).toBe('retained');
    expect(supported.memberRootFunctions[0]?.supportFunction).toBe('partially_weakened');
    expect(repeatedMember.structures).toHaveLength(2);
    expect(repeatedMember.memberRootFunctions).toHaveLength(1);
    expect(analyze('1975-12-03 06:30').memberRootFunctions).toEqual(
      repeatedMember.memberRootFunctions,
    );
  });

  test('keeps bureau break separate from the Snake root and checks the neighboring hour', () => {
    const withOpposingInfluence = analyze('2057-05-30 16:30');
    const withBreak = analyze('2057-05-30 18:30');
    const before = withOpposingInfluence.effects.find((item) => item.root === 'month');
    const after = withBreak.effects.find((item) => item.root === 'month');
    expect(before?.clashId).toBe(after?.clashId);
    expect(before?.supportFunction).toBe('withheld');
    expect(withOpposingInfluence.structures).toEqual([]);
    expect(withBreak.structures[0]?.effectiveness).toBe('broken');
    expect(after?.supportFunction).toBe('preserved');
  });

  test('distinguishes an effective alternate root and resource remedy from nearby candidate-only charts', () => {
    const weak = analyze('1971-05-12 14:30').effects.find((item) => item.root === 'month');
    expect(weak?.separateRoots).toContainEqual(
      expect.objectContaining({ position: 'hour', state: 'withheld' }),
    );
    expect(weak?.compensation).toBe('withheld');
    const interrupted = analyze('1983-05-09 10:30').effects.find((item) => item.root === 'month');
    expect(interrupted?.extraRelationIds.length).toBeGreaterThan(0);
    expect(interrupted?.resourceIntervention).toBeUndefined();
  });

  test('shows the outcome and its limits in directly rendered Korean', () => {
    const reading = (stamp: string) =>
      describeExpertNatalResearchAssessment(analyze(stamp).assessment).find(
        (section) => section.title === '신강·신약·중화',
      )!;
    const partial = reading('1975-12-03 04:30');
    expect(partial.paragraphs.join(' ')).toContain('삼합의 효력을 유지합니다');
    expect(partial.paragraphs.join(' ')).toContain('일간을 향한 지원은 일부 약해집니다');
    expect(partial.paragraphs.join(' ')).not.toContain('근으로서 정상적으로 지원합니다');
    expect(partial.evidence?.join(' ')).toContain('干支總論');
    expect(reading('1998-03-17 14:30').paragraphs.join(' ')).toContain(
      '일간을 향한 지원은 상당히 제한됩니다',
    );
    expect(reading('1971-05-12 12:30').paragraphs.join(' ')).toContain(
      '투간 지원을 일부 보완합니다',
    );
    expect(reading('1975-09-16 10:30').paragraphs.join(' ')).toContain('묘유충은');
    expect(reading('1970-01-10 06:30').paragraphs.join(' ')).toContain('천간의 인성은');
    expect(reading('1983-05-09 08:30').paragraphs.join(' ')).toContain(
      '근을 지키는 구응으로 작용합니다',
    );
  });
});
