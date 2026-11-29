import { describe, expect, test } from 'vitest';
import { getTenGod } from 'manseryeok';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';

const now = new Date('2026-11-28T03:00:00Z');

function reading(stamp: string) {
  const [year, month, day, hour, minute] = stamp.split(/[- :]/u).map(Number) as [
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
      time: stamp.endsWith('unknown') ? { known: false } : { known: true, hour, minute },
      sexForTraditionalCalculation: 'female',
    },
    { now },
  );
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  const scenario = assessment.scenarios[0]!;
  return { assessment, scenario, judgment: scenario.patternJudgment };
}

// These fixtures pin the selected hidden stem and decision level, including holds.
const ordinary = {
  정관격: [
    ['1957-12-01 14:43', 'established', 'principal', '임'],
    ['1960-11-15 12:41', 'conditional', 'principal', '임'],
    ['1957-01-04 10:41', 'damaged', 'principal', '계'],
    ['1981-07-19 00:46', 'withheld', 'mixed_exposure', '을'],
  ],
  칠살격: [
    ['1957-05-08 13:47', 'conditional', 'principal', '병'],
    ['1970-11-22 21:11', 'withheld', 'principal', '임'],
    ['1984-01-24 04:41', 'conditional', 'mixed_exposure', '계'],
    ['1976-01-22 11:35', 'withheld', 'mixed_exposure', '기'],
  ],
  정재격: [
    ['1992-06-25 22:40', 'conditional', 'principal', '정'],
    ['1959-05-11 01:48', 'withheld', 'principal', '병'],
    ['1978-12-03 03:32', 'withheld', 'principal', '임'],
    ['1982-06-28 10:53', 'withheld', 'principal', '정'],
  ],
  편재격: [
    ['1973-08-28 18:55', 'established', 'principal', '경'],
    ['1975-03-26 01:34', 'conditional', 'principal', '을'],
    ['1987-01-18 10:03', 'damaged', 'mixed_exposure', '신'],
    ['1971-02-24 21:59', 'withheld', 'principal', '갑'],
  ],
  정인격: [
    ['1969-09-05 16:07', 'conditions_met', 'principal', '경'],
    ['1953-04-13 10:44', 'conditional', 'mixed_exposure', '계'],
    ['1951-12-30 04:44', 'withheld', 'principal', '계'],
    ['1974-11-20 11:56', 'withheld', 'principal', '임'],
  ],
  편인격: [
    ['1980-09-17 13:12', 'conditional', 'principal', '신'],
    ['2003-03-04 12:57', 'damaged', 'principal', '갑'],
    ['1953-08-19 05:27', 'withheld', 'principal', '경'],
    ['1950-06-23 07:11', 'withheld', 'principal', '정'],
  ],
  식신격: [
    ['1982-01-26 21:58', 'conditional', 'mixed_exposure', '신'],
    ['1963-08-13 16:03', 'damaged', 'principal', '경'],
    ['1973-07-10 17:42', 'withheld', 'mixed_exposure', '기'],
    ['1967-08-22 10:28', 'withheld', 'principal', '경'],
  ],
  상관격: [
    ['1950-12-11 04:56', 'conditions_met', 'principal', '계'],
    ['2002-04-14 09:53', 'conditional', 'mixed_exposure', '을'],
    ['1986-12-03 00:28', 'withheld', 'principal', '임'],
    ['1984-09-11 01:24', 'withheld', 'principal', '신'],
  ],
  건록: [
    ['1954-08-12 19:05', 'conditional', 'month_lu', '경'],
    ['2001-03-02 18:13', 'withheld', 'month_lu', '갑'],
    ['1981-08-20 13:27', 'conditional', 'month_lu', '경'],
    ['1973-11-22 15:50', 'withheld', 'month_lu', '임'],
  ],
  양인: [
    ['1978-09-25 21:13', 'conditional', 'month_blade', '신'],
    ['1966-09-28 12:34', 'damaged', 'month_blade', '신'],
    ['1998-03-28 22:19', 'withheld', 'month_blade', '을'],
    ['1969-09-22 01:14', 'withheld', 'month_blade', '신'],
  ],
  월겁: [
    ['1981-02-16 04:52', 'conditional', 'month_peer', '갑'],
    ['1992-02-09 05:23', 'withheld', 'month_peer', '갑'],
    ['2004-02-16 19:00', 'withheld', 'month_peer', '갑'],
    ['2004-08-10 07:55', 'conditional', 'month_peer', '경'],
  ],
} as const;

const contrast = [
  ['1965-04-06 14:28', 'candidate', ['정재격', '상관격'], 'special_structure_review_required'],
  ['1966-10-10 21:31', 'candidate', ['칠살격', '정인격'], 'special_structure_review_required'],
  ['2005-07-24 06:10', 'candidate', ['칠살격', '편인격'], 'withheld'],
  ['1996-04-05 10:36', 'candidate', ['상관격'], 'special_structure_review_required'],
  ['1957-01-04 19:30', 'established', ['정관격'], 'withheld'],
  ['1957-12-01 01:30', 'established', ['정관격'], 'withheld'],
  ['2001-10-03 11:30', 'broken', ['식신격'], 'withheld'],
  ['1971-09-11 11:30', 'broken', ['식신격'], 'withheld'],
  ['1998-06-27 07:30', 'established', ['식신격'], 'special_structure_review_required'],
  ['2001-09-28 16:30', 'rescued', ['정관격'], 'withheld'],
  ['1981-09-13 16:30', 'withheld', ['정관격'], 'withheld'],
  ['1975-09-16 10:30', 'conditional', ['칠살격'], 'special_structure_review_required'],
  ['1975-09-16 08:30', 'withheld', ['칠살격'], 'special_structure_review_required'],
  ['1987-09-13 10:30', 'conditional', ['칠살격'], 'special_structure_review_required'],
  ['1999-09-10 10:30', 'conditional', ['칠살격'], 'special_structure_review_required'],
  ['1969-03-06 01:30', 'changed', ['편재격', '칠살격'], 'withheld'],
  ['1972-02-12 07:30', 'changed', ['상관격', '정재격'], 'withheld'],
  ['1952-02-07 07:30', 'changed', ['상관격', '정재격'], 'withheld'],
  ['1962-12-18 19:30', 'conditional', ['상관격'], 'weak'],
  ['2003-08-02 17:30', 'established', ['식신격'], 'weak'],
  ['2004-10-24 19:30', 'conditional', ['식신격'], 'weak'],
  ['1941-06-24 22:30', 'withheld', ['편재격'], 'balanced'],
  ['2001-06-09 22:30', 'withheld', ['편재격'], 'balanced'],
  ['1958-02-18 20:30', 'established', ['편인격', '식신격'], 'balanced'],
  ['1946-02-21 20:30', 'candidate', ['편인격', '식신격'], 'balanced'],
  ['1958-05-29 20:30', 'established', ['건록', '식신격'], 'strong'],
  ['1947-05-27 20:30', 'withheld', ['건록', '식신격'], 'strong'],
] as const;

const relationshipBoundaries = [
  ['1952-12-26 15:37', 'withheld', '정관격', 'principal', '계', 'month_limits'],
  ['1963-06-16 11:14', 'withheld', '정관격', 'principal', '정', 'month_limits'],
  ['1979-10-04 19:50', 'withheld', '정관격', 'principal', '신', 'month_limits'],
  ['2000-07-22 18:15', 'conditional', '칠살격', 'mixed_exposure', '정', 'helper'],
  ['1996-07-11 00:28', 'withheld', '칠살격', 'mixed_exposure', '을', 'month_limits'],
  ['1997-07-18 11:33', 'withheld', '칠살격', 'mixed_exposure', '정', 'month_limits'],
  ['1971-12-09 11:27', 'withheld', '정재격', 'principal', '계', 'month_limits'],
  ['1999-05-11 09:41', 'withheld', '정재격', 'principal', '병', 'month_limits'],
  ['1999-03-29 23:44', 'withheld', '정재격', 'principal', '을', 'month_limits'],
  ['2002-11-16 21:07', 'withheld', '편재격', 'principal', '임', 'month_limits'],
  ['2003-08-11 03:06', 'withheld', '편재격', 'principal', '경', 'month_limits'],
  ['1971-03-27 23:24', 'withheld', '편재격', 'principal', '을', 'month_limits'],
  ['1978-03-15 07:00', 'withheld', '정인격', 'principal', '을', 'month_limits'],
  ['1983-11-13 10:12', 'withheld', '정인격', 'principal', '임', 'month_limits'],
  ['1959-07-17 00:45', 'withheld', '정인격', 'mixed_exposure', '기', 'month_limits'],
  ['1982-12-07 14:30', 'conditional', '편인격', 'principal', '임', 'helper'],
  ['1990-06-13 02:08', 'withheld', '편인격', 'principal', '정', 'month_limits'],
  ['1953-06-27 06:17', 'withheld', '편인격', 'principal', '정', 'month_limits'],
  ['1957-04-09 09:57', 'withheld', '식신격', 'mixed_exposure', '계', 'month_limits'],
  ['2001-05-03 19:04', 'withheld', '식신격', 'mixed_exposure', '무', 'month_limits'],
  ['1991-09-16 23:21', 'withheld', '식신격', 'principal', '신', 'month_limits'],
  ['1963-08-14 12:32', 'conditional', '상관격', 'principal', '경', 'helper'],
  ['1971-03-28 22:44', 'withheld', '상관격', 'principal', '을', 'month_limits'],
  ['1980-01-14 16:31', 'withheld', '상관격', 'mixed_exposure', '기', 'month_limits'],
  ['2005-03-01 15:32', 'withheld', '건록', 'month_lu', '갑', 'month_limits'],
  ['1989-09-07 22:42', 'withheld', '건록', 'month_lu', '경', 'month_limits'],
  ['2001-09-04 21:38', 'withheld', '건록', 'month_lu', '경', 'month_limits'],
  ['1956-06-30 16:25', 'conditional', '양인', 'month_blade', '정', 'helper'],
  ['2002-06-19 15:44', 'withheld', '양인', 'month_blade', '정', 'month_limits'],
  ['1995-07-06 00:18', 'withheld', '양인', 'month_blade', '정', 'month_limits'],
  ['1975-05-11 08:55', 'conditional', '월겁', 'month_peer', '병', 'helper'],
  ['1996-08-12 02:49', 'withheld', '월겁', 'month_peer', '경', 'month_limits'],
  ['1971-06-01 13:04', 'withheld', '월겁', 'month_peer', '병', 'month_limits'],
] as const;

describe('월령 중심 격국 판독', () => {
  test.each(relationshipBoundaries)(
    '%s 월령의 근거와 제약',
    (stamp, status, label, basis, stem, condition) => {
      const { scenario, judgment } = reading(stamp);
      expect(judgment.status).toBe(status);
      expect(judgment.selected).toMatchObject({ label, basis, stem });
      if (condition === 'month_limits') {
        expect(judgment.monthLimits?.length).toBeGreaterThan(0);
        expect(judgment.holds.join(' ')).toContain('월령 자리의 관계');
      } else {
        expect(judgment.monthLimits).toEqual([]);
        expect(
          judgment.routes?.some(
            ({ helper }) => scenario.pillars[helper.position]?.stem.value === helper.stem,
          ),
        ).toBe(true);
        expect(judgment.routes?.every(({ completed }) => !completed)).toBe(true);
      }
    },
  );
  describe.each(Object.entries(ordinary))('%s', (label, rows) => {
    const cases = rows.map(([stamp, status, basis, stem]) => ({ stamp, status, basis, stem }));
    test.each(cases)('$stamp → $status', ({ stamp, status, basis, stem }) => {
      const { assessment, scenario, judgment } = reading(stamp);
      expect(judgment.status).toBe(status);
      expect(judgment.selected).toMatchObject({ label, basis, stem });
      const selected = judgment.selected!;
      expect(judgment.hiddenStems).toContain(stem);
      expect(selected.evidence).toContain('pillars.month.branch');
      if (basis === 'mixed_exposure') expect(selected.exposedAt.length).toBeGreaterThan(0);
      if (basis === 'principal') expect(judgment.principalStem).toBe(stem);
      if (!['건록', '양인', '월겁'].includes(label)) {
        expect(getTenGod(scenario.pillars.day!.stem.value, selected.stem)).toBe(selected.family);
      }
      expect(assessment.evidenceIndex[judgment.claim.claimId]).toEqual(judgment.index);
      expect(judgment.claim.methodologyRef.id).toBe('M-GEJU-MONTH-ORDER');
      expect(judgment.claim.upstreamClaimRefs).toEqual([]);
      expect(judgment.index.sourceRefs).toContain(
        'SRC-GEJU-ZIPING-ZHENQUAN-MONTH-ORDER-SUCCESS-FAILURE',
      );
      if (status === 'withheld') expect(judgment.holds.length).toBeGreaterThan(0);
      if (status === 'damaged') expect(judgment.counter?.length).toBeGreaterThan(0);
    });
  });

  test.each(contrast)('%s 대조 → %s', (stamp, status, candidates, strength) => {
    const { scenario, judgment } = reading(stamp);
    expect(judgment.status).toBe(status);
    expect(scenario.strengthJudgment.verdict).toBe(strength);
    expect(judgment.candidates.map(({ label }) => label)).toEqual(candidates);
    if (status === 'candidate') {
      expect(judgment.selected).toBeUndefined();
      expect(judgment.holds.length).toBeGreaterThan(0);
      expect(judgment.claim.claimType).toBe('GEJU_CANDIDATE');
    }
    if (status === 'changed') {
      expect(judgment).toMatchObject({
        transformed: true,
        actualCommand: 'unresolved',
        principalStem: '갑',
      });
      expect(judgment.selected).toMatchObject({ stem: '병', basis: 'other_exposure' });
      expect(judgment.claim.claimType).toBe('GEJU_TRANSFORMATION_STATE');
    }
    if (status === 'broken') {
      expect(judgment.injury).toMatchObject({ role: '편인', position: 'month' });
      expect(judgment.injury?.activeRoots).toContain('hour');
      expect(judgment.counter?.join(' ')).toContain('이웃한 식신격의 투출');
    }
  });

  test('시주 하나가 달라지면 상신이 손상된 경로와 재생관 경로가 달라진다', () => {
    const damaged = reading('1957-01-04 10:41');
    const formed = reading('1957-01-04 19:30');
    for (const slot of ['year', 'month', 'day'] as const) {
      expect(formed.scenario.pillars[slot]).toEqual(damaged.scenario.pillars[slot]);
    }
    expect(formed.judgment.selected?.stem).toBe(damaged.judgment.selected?.stem);
    expect(damaged.judgment.counter?.join(' ')).toContain('상신 후보');
    expect(damaged.judgment.routes?.some((route) => route.helper.rootLimitations.length > 0)).toBe(
      true,
    );
    expect(formed.judgment.routes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          action: '재성이 정관을 생함',
          completed: true,
          helper: expect.objectContaining({ position: 'month', role: '편재' }),
        }),
      ]),
    );
  });

  test('식신이 직접 생하는 재성의 자리는 일간 강약과 독립적으로 성격 근거가 된다', () => {
    const { judgment, scenario, assessment } = reading('2003-08-02 17:30');
    expect(scenario.strengthJudgment.verdict).toBe('weak');
    expect(judgment.formation).toBe('formed');
    expect(judgment.routes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          active: true,
          completed: true,
          helper: expect.objectContaining({
            position: 'hour',
            component: 'branch',
            stem: '신',
            role: '편재',
          }),
        }),
      ]),
    );
    const text = describeExpertNatalResearchAssessment(assessment)
      .find((item) => item.title === '격국 및 성립 상태')
      ?.paragraphs.join(' ');
    expect(text).toContain('성격으로 봅니다');
    expect(text).toContain('신강약 결과는 신약');
  });

  test('동일한 묘유충에서 회국이 실제로 충을 푸는 시주에만 구응을 기록한다', () => {
    const restored = reading('1975-09-16 10:30');
    const held = reading('1975-09-16 08:30');
    expect(restored.scenario.pillars.month).toEqual(held.scenario.pillars.month);
    expect(restored.judgment.rescue).toMatchObject({
      mechanism: 'month_clash',
      targetId: expect.stringContaining('branch_clash'),
      completesPattern: false,
    });
    expect(restored.judgment.monthLimits).toEqual([]);
    expect(held.judgment.rescue).toBeUndefined();
    expect(held.judgment.monthLimits).toEqual(
      expect.arrayContaining([expect.stringContaining('branch_clash')]),
    );
  });

  test('중화 명식에서도 월령 인성이 투출하고 일간에서 식신으로 이어지는 조건으로 격을 세운다', () => {
    const formed = reading('1958-02-18 20:30');
    const pending = reading('1946-02-21 20:30');
    expect(formed.scenario.strengthJudgment.verdict).toBe('balanced');
    expect(pending.scenario.strengthJudgment.verdict).toBe('balanced');
    expect(formed.judgment.selected).toMatchObject({
      label: '편인격',
      stem: '갑',
      exposedAt: ['month'],
    });
    expect(pending.judgment.selected).toBeUndefined();
    expect(formed.judgment.routes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          completed: true,
          helper: expect.objectContaining({ role: '식신', position: 'hour' }),
        }),
      ]),
    );
    const root = formed.scenario.roots.find((item) => item.position === 'day')!;
    expect(formed.judgment.claim.upstreamClaimRefs).toEqual(root.claimIds);
    expect(formed.judgment.claim.upstreamClaimRefs).not.toContain(
      formed.scenario.strengthJudgment.claim?.claimId,
    );
  });

  test('신강으로 같아도 월령이 보존되고 식상의 통근이 이어진 건록에만 성격을 부여한다', () => {
    const formed = reading('1958-05-29 20:30');
    const held = reading('1947-05-27 20:30');
    expect(formed.scenario.strengthJudgment.verdict).toBe('strong');
    expect(held.scenario.strengthJudgment.verdict).toBe('strong');
    expect(formed.judgment.selected?.label).toBe('건록');
    expect(held.judgment.selected?.label).toBe('건록');
    expect(formed.judgment.routes).toContainEqual(
      expect.objectContaining({
        basis: 'lu_outlet',
        completed: true,
        helper: expect.objectContaining({ activeRoots: expect.arrayContaining(['hour']) }),
      }),
    );
    expect(held.judgment.monthLimits).toEqual(
      expect.arrayContaining([expect.stringContaining('branch_clash')]),
    );
    expect(held.judgment.routes?.some((route) => route.basis === 'lu_outlet')).toBe(false);
  });

  test('상관을 묶은 구응은 해당 상관에만 적용하고 월령의 자형까지 풀지 않는다', () => {
    const released = reading('2001-09-28 16:30');
    const held = reading('1981-09-13 16:30');
    expect(released.judgment.rescue).toMatchObject({
      mechanism: 'officer_protection',
      enablingId: expect.stringContaining('stem_five_combination'),
      targetId: 'pillars.month.stem',
      completesPattern: false,
    });
    expect(released.judgment.settlementId).toBeTruthy();
    expect(released.judgment.claim.factRefs).toContain('derivedFacts.stemInteractionSettlements');
    expect(held.judgment.monthLimits).toEqual(
      expect.arrayContaining([expect.stringContaining('punishment_contact')]),
    );
    expect(held.judgment.status).toBe('withheld');
    expect(held.judgment.rescue?.completesPattern).toBe(false);
  });

  test('시주 하나가 합화와 일반격의 경합을 바꾸며 두 경우 모두 특수격 확정을 보류한다', () => {
    const competing = reading('1976-05-06 10:30');
    const incomplete = reading('1976-05-06 18:30');
    for (const slot of ['year', 'month', 'day'] as const) {
      expect(competing.scenario.pillars[slot]).toEqual(incomplete.scenario.pillars[slot]);
    }
    expect(competing.judgment).toMatchObject({
      selected: { label: '편인격' },
      status: 'conditional',
      special: expect.arrayContaining([
        expect.objectContaining({
          form: '일간 합화',
          state: 'ordinary_conflict',
        }),
      ]),
    });
    expect(incomplete.judgment).toMatchObject({
      selected: { label: '편인격' },
      status: 'withheld',
      special: expect.arrayContaining([
        expect.objectContaining({
          form: '일간 합화',
          state: 'conditions_observed',
        }),
      ]),
    });
  });

  test('종아 쪽 조건이 일부 확보된 경우에도 월령 후보와 종격 미해결 근거를 보존한다', () => {
    const { judgment } = reading('1974-02-10 14:30');
    expect(judgment.status).toBe('candidate');
    expect(judgment.candidates.length).toBeGreaterThan(0);
    expect(judgment.special).toContainEqual(
      expect.objectContaining({
        form: '종아격',
        state: 'conditions_observed',
        reason: expect.stringContaining('절지'),
      }),
    );
  });

  test('특수격의 단순 신호가 별도의 일반 격국 성립을 막지 않는다', () => {
    const { judgment } = reading('1998-06-27 07:30');
    expect(judgment.special).toContainEqual(
      expect.objectContaining({
        form: '일간 합화',
        state: 'partial_conditions',
      }),
    );
    expect(judgment).toMatchObject({ selected: { label: '식신격' }, status: 'established' });
  });

  test('잡기월의 투출이 두 갈래이면 둘을 증거로 보존한다', () => {
    const { judgment, scenario } = reading('1965-04-06 14:28');
    const monthMembers = getHiddenStemMembership(scenario.pillars.month!.branch.value);
    expect(judgment.candidates.map(({ stem }) => stem)).toEqual(['을', '계']);
    for (const candidate of judgment.candidates) {
      expect(monthMembers).toContain(candidate.stem);
      expect(candidate.exposedAt).not.toContain('day');
      expect(
        candidate.evidence.some((id) => id.startsWith('general_natal_geju_source_signal_')),
      ).toBe(true);
    }
    expect(judgment.holds.join(' ')).toContain('우선권');
  });

  test('실제 생시 미상 명식은 가능한 출생 시나리오마다 독립적인 판독을 만든다', () => {
    const { assessment } = reading('2024-02-04 unknown');
    expect(assessment.scenarios.length).toBeGreaterThan(1);
    const ids = new Set(
      assessment.scenarios.map((scenario) => scenario.patternJudgment.claim.claimId),
    );
    expect(ids.size).toBe(assessment.scenarios.length);
    expect(
      assessment.scenarios.map((scenario) => scenario.patternJudgment.monthBranch).sort(),
    ).toEqual(['인', '축']);
    const patternSection = describeExpertNatalResearchAssessment(assessment).find(({ title }) =>
      title === '격국 및 성립 상태',
    );
    expect(patternSection).toBeDefined();
    expect(patternSection?.paragraphs).toContain('가능한 명식 1 —');
    expect(patternSection?.paragraphs).toContain('가능한 명식 2 —');
    expect(patternSection?.evidence).toEqual(expect.arrayContaining([...ids]));
    for (const scenario of assessment.scenarios) {
      expect(scenario.patternJudgment.claim.scenarioRef).toBe(scenario.scenarioRef);
      expect(scenario.patternJudgment.index).toEqual(
        assessment.evidenceIndex[scenario.patternJudgment.claim.claimId],
      );
    }
    expect(describeExpertNatalResearchAssessment(reading('2024-02-04 unknown').assessment)).toEqual(
      describeExpertNatalResearchAssessment(assessment),
    );
  });

  test('판정 근거, 규칙, 한국어 설명을 열 번의 반복에도 같은 값으로 보존한다', () => {
    const original = reading('2001-09-28 16:30');
    for (let repeat = 0; repeat < 10; repeat++) {
      const replay = reading('2001-09-28 16:30');
      expect(replay.judgment).toEqual(original.judgment);
      expect(describeExpertNatalResearchAssessment(replay.assessment)).toEqual(
        describeExpertNatalResearchAssessment(original.assessment),
      );
    }
  });
});
