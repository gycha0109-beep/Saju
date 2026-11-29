import { describe, expect, test } from 'vitest';
import type {
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
} from '../src/contracts/calculation.js';
import {
  judgeExpertNatalJonggyeok,
  type JonggyeokInput,
  type JonggyeokType,
} from '../src/interpretation/expert-natal-jonggyeok-use.js';

const STEMS: Readonly<Record<HeavenlyStem, { hanja: string; element: FiveElement; yinYang: '양' | '음' }>> = {
  갑: { hanja: '甲', element: '목', yinYang: '양' }, 을: { hanja: '乙', element: '목', yinYang: '음' },
  병: { hanja: '丙', element: '화', yinYang: '양' }, 정: { hanja: '丁', element: '화', yinYang: '음' },
  무: { hanja: '戊', element: '토', yinYang: '양' }, 기: { hanja: '己', element: '토', yinYang: '음' },
  경: { hanja: '庚', element: '금', yinYang: '양' }, 신: { hanja: '辛', element: '금', yinYang: '음' },
  임: { hanja: '壬', element: '수', yinYang: '양' }, 계: { hanja: '癸', element: '수', yinYang: '음' },
};
const BRANCHES: Readonly<Record<EarthlyBranch, { hanja: string; element: FiveElement; yinYang: '양' | '음' }>> = {
  자: { hanja: '子', element: '수', yinYang: '양' }, 축: { hanja: '丑', element: '토', yinYang: '음' },
  인: { hanja: '寅', element: '목', yinYang: '양' }, 묘: { hanja: '卯', element: '목', yinYang: '음' },
  진: { hanja: '辰', element: '토', yinYang: '양' }, 사: { hanja: '巳', element: '화', yinYang: '음' },
  오: { hanja: '午', element: '화', yinYang: '양' }, 미: { hanja: '未', element: '토', yinYang: '음' },
  신: { hanja: '申', element: '금', yinYang: '양' }, 유: { hanja: '酉', element: '금', yinYang: '음' },
  술: { hanja: '戌', element: '토', yinYang: '양' }, 해: { hanja: '亥', element: '수', yinYang: '음' },
};
const BRANCH_ORDER: readonly EarthlyBranch[] = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const LIFE_STAGE_START: Readonly<Record<HeavenlyStem, EarthlyBranch>> = {
  갑: '해', 을: '오', 병: '인', 정: '유', 무: '인',
  기: '유', 경: '사', 신: '자', 임: '신', 계: '묘',
};
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목: '토', 화: '금', 토: '수', 금: '목', 수: '화',
};
const GENERATOR: Readonly<Record<FiveElement, FiveElement>> = {
  목: '수', 화: '목', 토: '화', 금: '토', 수: '금',
};
const CONTROLLED_BY: Readonly<Record<FiveElement, FiveElement>> = {
  목: '금', 화: '수', 토: '목', 금: '화', 수: '토',
};
const STEM_ORDER = Object.keys(STEMS) as HeavenlyStem[];
const ELEMENT_ORDER: readonly FiveElement[] = ['목', '화', '토', '금', '수'];
const BUREAU_BRANCHES: Readonly<Record<Exclude<FiveElement, '토'>, readonly EarthlyBranch[]>> = {
  목: ['해', '묘', '미'],
  화: ['인', '오', '술'],
  금: ['사', '유', '축'],
  수: ['신', '자', '진'],
};

function roleOf(day: FiveElement, other: FiveElement) {
  if (day === other) return 'peer' as const;
  if (GENERATES[other] === day) return 'resource' as const;
  if (GENERATES[day] === other) return 'output' as const;
  if (CONTROLS[day] === other) return 'wealth' as const;
  return 'officer' as const;
}
function roleElement(day: FiveElement, role: 'peer' | 'resource' | 'output' | 'wealth' | 'officer') {
  if (role === 'peer') return day;
  if (role === 'resource') return GENERATOR[day];
  if (role === 'output') return GENERATES[day];
  if (role === 'wealth') return CONTROLS[day];
  return CONTROLLED_BY[day];
}
function pillar(stem: HeavenlyStem, branch: EarthlyBranch): PillarFact {
  return {
    stem: { value: stem, ...STEMS[stem] },
    branch: { value: branch, ...BRANCHES[branch] },
  };
}
function stemFor(element: FiveElement, yinYang: '양' | '음'): HeavenlyStem {
  return STEM_ORDER.find((stem) =>
    STEMS[stem].element === element && STEMS[stem].yinYang === yinYang,
  )!;
}
function branchFor(element: FiveElement, yinYang: '양' | '음', offset = 0): EarthlyBranch {
  const matches = BRANCH_ORDER.filter((branch) =>
    BRANCHES[branch].element === element && BRANCHES[branch].yinYang === yinYang,
  );
  return matches[offset % matches.length]!;
}
function linJueBranch(stem: HeavenlyStem): EarthlyBranch {
  const start = BRANCH_ORDER.indexOf(LIFE_STAGE_START[stem]);
  const yang = STEMS[stem].yinYang === '양';
  return BRANCH_ORDER[(start + (yang ? 9 : -9) + 24) % 12]!;
}
function path(
  slot: PillarSlot,
  channel: 'stem' | 'branch',
  element: FiveElement,
  dayElement: FiveElement,
  origin: readonly PillarSlot[],
  state: 'effective' | 'observed' | 'restricted' | 'withheld' = 'effective',
) {
  const role = roleOf(dayElement, element);
  return {
    id: [slot, channel, role].join(':'),
    slot, channel, role, element, state, phase: '旺' as const,
    origin, counterPositions: [] as PillarSlot[],
    blockingRelationIds: [] as string[], relationIds: [] as string[],
  };
}

function makeCase(type: JonggyeokType, index: number): { id: string; input: JonggyeokInput } {
  const eligibleStems = type === 'jeonwang'
    ? STEM_ORDER.filter((stem) => STEMS[stem].element !== '토')
    : STEM_ORDER;
  const dayStem = eligibleStems[index % eligibleStems.length]!;
  const dayElement = STEMS[dayStem].element;
  const follow = type === 'jongjae' || type === 'jonggwan' || type === 'jongah';
  const targetRole = type === 'jongjae' ? 'wealth'
    : type === 'jonggwan' ? 'officer'
      : type === 'jongah' ? 'output' : 'peer';
  const monthRole = type === 'jonggang' ? 'resource'
    : type === 'jongwang' || type === 'jeonwang' ? 'peer' : targetRole;
  const targetElement = roleElement(dayElement, targetRole);
  const monthElement = roleElement(dayElement, monthRole);
  const variant = Math.floor(index / eligibleStems.length);
  const dayBranch = follow
    ? linJueBranch(dayStem)
    : branchFor(dayElement, STEMS[dayStem].yinYang, index);
  const monthBranch = type === 'jeonwang'
    ? BUREAU_BRANCHES[dayElement as Exclude<FiveElement, '토'>][index % 3]!
    : branchFor(monthElement, variant % 2 === 0 ? '양' : '음', index);
  const monthStem = stemFor(monthElement, BRANCHES[monthBranch].yinYang);
  const exposedElement = follow ? targetElement : dayElement;
  const yearBranch = type === 'jeonwang'
    ? BUREAU_BRANCHES[dayElement as Exclude<FiveElement, '토'>][(index + 1) % 3]!
    : branchFor(exposedElement, index % 2 === 0 ? '양' : '음', index + 1);
  const hourBranch = type === 'jeonwang'
    ? BUREAU_BRANCHES[dayElement as Exclude<FiveElement, '토'>][(index + 2) % 3]!
    : branchFor(exposedElement, index % 2 === 0 ? '음' : '양', index + 2);
  const yearStem = stemFor(exposedElement, BRANCHES[yearBranch].yinYang);
  const hourStem = stemFor(exposedElement, BRANCHES[hourBranch].yinYang);
  const pillars = {
    year: pillar(yearStem, yearBranch),
    month: pillar(monthStem, monthBranch),
    day: pillar(dayStem, dayBranch),
    hour: pillar(hourStem, hourBranch),
  };

  const paths = follow
    ? [
        path('month', 'branch', monthElement, dayElement, ['month']),
        path('month', 'stem', monthElement, dayElement, ['month']),
        path('year', 'branch', targetElement, dayElement, ['year']),
        path('year', 'stem', targetElement, dayElement, ['month']),
        path('hour', 'branch', targetElement, dayElement, ['hour']),
        path('hour', 'stem', targetElement, dayElement, ['year']),
      ]
    : [
        path('year', 'branch', dayElement, dayElement, ['year']),
        path('year', 'stem', dayElement, dayElement, ['year']),
        path('month', 'branch', monthElement, dayElement, ['month']),
        path('month', 'stem', monthElement, dayElement, ['month']),
        path('day', 'branch', dayElement, dayElement, ['day']),
        path('hour', 'branch', dayElement, dayElement, ['hour']),
        path('hour', 'stem', dayElement, dayElement, ['hour']),
      ];
  const specialForm = type === 'jongjae' ? '종재격'
    : type === 'jonggwan' ? '종관살격'
      : type === 'jongah' ? '종아격'
        : type === 'jonggang' ? '종강격'
          : type === 'jeonwang' ? '전왕격' : undefined;
  const specialReview = follow
    ? [{ signal: 'FOLLOW_STYLE_NO_SUPPORT_CANDIDATE', state: 'credible_candidate', basis: 'unsupported_day_and_commanded_pressure', relationIds: [] }]
    : [{ signal: 'EXCLUSIVE_FORCE_CANDIDATE', state: 'credible_candidate', basis: 'documented_one_sided_force', relationIds: [] }];
  const roots = follow ? [] : [
    { position: 'year' as const, state: 'working' as const, relationIds: [], blockingRelationIds: [] },
    { position: 'day' as const, state: 'working' as const, relationIds: [], blockingRelationIds: [] },
  ];
  const retainedBureaus = type === 'jeonwang'
    ? [{ kind: 'three_combination', element: dayElement, positions: ['year', 'month', 'hour'] as const, effectiveness: 'retained' }]
    : [];
  const input: JonggyeokInput = {
    snapshotId: 'jonggyeok-v1-' + type + '-' + index,
    pillars,
    strength: {
      verdict: follow ? 'weak' : 'strong',
      ...(follow ? { followCandidate: targetRole } : {}),
      roots,
      paths,
      specialReview,
    },
    pattern: {
      status: 'withheld',
      ordinaryCandidatePresent: false,
      special: specialForm
        ? [{ form: specialForm, state: 'conditions_observed', reason: 'candidate signal', relationIds: [] }]
        : [],
    },
    ordinaryUse: { status: 'withheld', monthUseState: 'withheld' },
    methods: [],
    retainedBureaus,
  };
  return { id: type + '-' + String(index + 1).padStart(2, '0'), input };
}

const caseTypes: readonly JonggyeokType[] = [
  'jongjae', 'jonggwan', 'jongah', 'jonggang', 'jongwang', 'jeonwang',
];
const comparisonCases = caseTypes.flatMap((type) =>
  Array.from({ length: 18 }, (_, index) => makeCase(type, index)),
);

function judge(input: JonggyeokInput) {
  return judgeExpertNatalJonggyeok(input);
}
function clone(input: JonggyeokInput): JonggyeokInput {
  return structuredClone(input);
}

describe('Expert Natal Jonggyeok V1', () => {
  test.each(comparisonCases)(
    '$id independently establishes its own special-pattern family',
    ({ id, input }) => {
      const expectedType = id.split('-').slice(0, -1).join('-') as JonggyeokType;
      const use = judge(input);
      expect(use.status).toBe('established');
      expect(use.selectedType).toBe(expectedType);
      expect(use.use.primaryElement).toBeDefined();
      expect(use.claim.claimType).toBe('SPECIAL_PATTERN_USE');
      expect(use.claim.methodologyRef.id).toBe('M-SPECIAL-FOLLOW');
      expect(use.index.sourceRefs.length).toBeGreaterThan(0);
      expect(use.globalAssignmentAuthorized).toBe(false);
    },
  );

  test('the comparative chart corpus contains at least one hundred unique four-pillar charts', () => {
    const signatures = new Set(comparisonCases.map(({ input }) =>
      JSON.stringify(input.pillars),
    ));
    expect(comparisonCases.length).toBeGreaterThanOrEqual(100);
    expect(signatures.size).toBe(comparisonCases.length);
  });

  test('does not turn an ordinary weak chart into a follow pattern without a candidate signal', () => {
    const input = clone(makeCase('jongjae', 0).input);
    delete input.strength.followCandidate;
    input.strength.specialReview = [];
    input.pattern.special = [];
    const use = judge(input);
    expect(use.status).toBe('general');
    expect(use.use.primaryElement).toBeUndefined();
    expect(use.ordinaryFallback).toBe('retain_general_geju_and_fuyi');
  });

  test('requires the day-master Lin-Jue precondition for wealth, officer/kill, and output follow', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.pillars = {
      ...input.pillars,
      day: pillar(input.pillars.day!.stem.value, '인'),
    };
    const use = judge(input);
    expect(use.dayMasterLinJue).toBe(false);
    expect(use.status).toBe('not_established');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('an independently working peer root blocks a weak follow candidate', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.paths = [...input.strength.paths, path('day', 'branch', '목', '목', ['day'])];
    input.strength.roots = [...input.strength.roots, {
      position: 'day', state: 'working', relationIds: [], blockingRelationIds: [],
    }];
    const use = judge(input);
    expect(use.status).toBe('not_established');
    expect(use.targetForce.supportBlockerPathIds.length).toBeGreaterThan(0);
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('an independently working resource path that controls the target breaks a weak follow candidate', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.paths = [...input.strength.paths, path('day', 'stem', '수', '목', ['day'])];
    const use = judge(input);
    expect(use.status).toBe('broken');
    expect(use.targetForce.counterPathIds.length).toBeGreaterThan(0);
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('a visible target path without a rooted month anchor remains partial', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.paths = input.strength.paths.filter((item) =>
      !(item.channel === 'branch' && item.slot === 'month'),
    );
    const use = judge(input);
    expect(use.status).toBe('partial_conditions');
    expect(use.targetForce.continuity).not.toBe('confirmed');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('an active element that controls the follow target breaks the special structure', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.paths = [...input.strength.paths, path('hour', 'stem', '수', '목', ['hour'])];
    const use = judge(input);
    expect(use.status).toBe('broken');
    expect(use.targetForce.counterPathIds.length).toBeGreaterThan(0);
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('an established ordinary month-order use blocks substitution by a special pattern', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.pattern.status = 'established';
    input.pattern.ordinaryCandidatePresent = true;
    input.ordinaryUse.status = 'confirmed';
    input.ordinaryUse.monthUseState = 'confirmed';
    const use = judge(input);
    expect(use.status).toBe('not_established');
    expect(use.use.primaryElement).toBeUndefined();
    expect(use.ordinaryFallback).toBe('retain_general_geju_and_fuyi');
  });

  test('a broken ordinary pattern is not treated as proof that a follow pattern exists', () => {
    const input = clone(makeCase('jonggwan', 0).input);
    input.pattern.status = 'broken';
    input.pattern.ordinaryCandidatePresent = true;
    const use = judge(input);
    expect(use.status).toBe('conditional');
    expect(use.use.primaryElement).toBeUndefined();
    expect(use.holds.some((item) => item.includes('종격 진입의 증거가 아닙니다'))).toBe(true);
  });

  test('a weak or limited root keeps the candidate conditional instead of treating it as absent', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.roots = [...input.strength.roots, {
      position: 'day', state: 'light', relationIds: ['root:day'], blockingRelationIds: [],
    }];
    const use = judge(input);
    expect(use.status).toBe('conditional');
    expect(use.use.primaryElement).toBeUndefined();
    expect(use.use.conditionalFavorablePathIds.length).toBeGreaterThan(0);
  });

  test('a conditional support path can expose a possible rescue without confirming it', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.paths = [...input.strength.paths, path('day', 'branch', '수', '목', ['day'], 'restricted')];
    const use = judge(input);
    expect(use.status).toBe('conditional');
    expect(use.targetForce.rescuePathIds.length).toBeGreaterThan(0);
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('a candidate with incomplete chart facts is withheld', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.pillars = { ...input.pillars, hour: undefined };
    const use = judge(input);
    expect(use.status).toBe('withheld');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('same-element method outputs coexist and are not classified as conflicts', () => {
    const input = clone(makeCase('jongjae', 0).input);
    const target = roleElement(input.pillars.day!.stem.element, 'wealth');
    input.methods = [{
      method: 'bingyak', status: 'resolved',
      favorableElements: [target], conditionalFavorableElements: [],
      unfavorableElements: [], conditionalUnfavorableElements: [],
    }];
    const use = judge(input);
    expect(use.methodologyComparison.status).toBe('coexisting');
    expect(use.methodologyComparison.conflicts).toEqual([]);
  });

  test('a different confirmed method conclusion is preserved as a method-specific difference', () => {
    const input = clone(makeCase('jongjae', 0).input);
    const target = roleElement(input.pillars.day!.stem.element, 'wealth');
    const other = ELEMENT_ORDER.find((element) => element !== target)!;
    input.methods = [{
      method: 'bingyak', status: 'resolved',
      favorableElements: [other], conditionalFavorableElements: [],
      unfavorableElements: [], conditionalUnfavorableElements: [],
    }];
    const use = judge(input);
    expect(use.methodologyComparison.status).toBe('method_specific_difference');
    expect(use.methodologyComparison.conflicts).toHaveLength(1);
    expect(use.methodologyComparison.forceSingleWinner).toBe(false);
  });

  test('conditional method differences do not become confirmed conflicts', () => {
    const input = clone(makeCase('jongjae', 0).input);
    const target = roleElement(input.pillars.day!.stem.element, 'wealth');
    const other = ELEMENT_ORDER.find((element) => element !== target)!;
    input.methods = [{
      method: 'tiaohou', status: 'conditional',
      favorableElements: [], conditionalFavorableElements: [other],
      unfavorableElements: [], conditionalUnfavorableElements: [],
    }];
    const use = judge(input);
    expect(use.methodologyComparison.status).toBe('conditional_difference');
    expect(use.methodologyComparison.conflicts[0]?.state).toBe('conditional');
  });

  test('keeps jonggang, jongwang, and jeonwang as three distinct selected types', () => {
    expect(judge(makeCase('jonggang', 0).input).selectedType).toBe('jonggang');
    expect(judge(makeCase('jongwang', 0).input).selectedType).toBe('jongwang');
    expect(judge(makeCase('jeonwang', 0).input).selectedType).toBe('jeonwang');
  });

  test('the five-element relationship is not used as a count-only establishment shortcut', () => {
    const input = clone(makeCase('jongwang', 0).input);
    input.strength.paths = input.strength.paths.map((item) =>
      item.channel === 'stem' ? { ...item, state: 'observed' as const, origin: [] } : item,
    );
    const use = judge(input);
    expect(use.status).toBe('partial_conditions');
    expect(use.use.primaryElement).toBeUndefined();
  });


  test('a working independent root blocks follow even when no visible support path was emitted', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.roots = [{
      position: 'year', state: 'working', relationIds: ['root:year'], blockingRelationIds: [],
    }];
    const use = judge(input);
    expect(use.status).toBe('not_established');
    expect(use.targetForce.supportBlockerRootPositions).toContain('year');
    expect(use.use.unfavorableRootPositions).toContain('year');
  });

  test('jonggang requires both peer and resource paths to be active', () => {
    const input = clone(makeCase('jonggang', 0).input);
    input.strength.paths = input.strength.paths.filter((item) => item.role !== 'resource');
    const use = judge(input);
    expect(use.selectedType).toBe('jonggang');
    expect(use.status).toBe('partial_conditions');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('a peer-led chart with active resource support is not classified as jongwang', () => {
    const input = clone(makeCase('jongwang', 0).input);
    input.strength.paths = [...input.strength.paths, path('hour', 'stem', GENERATOR[input.pillars.day!.stem.element], input.pillars.day!.stem.element, ['hour'])];
    const use = judge(input);
    expect(use.selectedType).toBe('jonggang');
    expect(use.status).toBe('established');
  });

  test('a jeonwang candidate without a retained same-element bureau cannot establish', () => {
    const input = clone(makeCase('jeonwang', 0).input);
    input.retainedBureaus = [];
    const use = judge(input);
    expect(use.selectedType).toBe('jeonwang');
    expect(use.status).toBe('partial_conditions');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('a jeonwang bureau with an active non-supporting element does not establish as a pure one-element structure', () => {
    const input = clone(makeCase('jeonwang', 0).input);
    input.strength.paths = [...input.strength.paths, path('hour', 'stem', GENERATES[input.pillars.day!.stem.element], input.pillars.day!.stem.element, ['hour'])];
    const use = judge(input);
    expect(use.selectedType).toBe('jeonwang');
    expect(use.status).toBe('partial_conditions');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('a jeonwang bureau with an active rooted resource path is reclassified as jonggang, not pure jeonwang', () => {
    const input = clone(makeCase('jeonwang', 0).input);
    const dayElement = input.pillars.day!.stem.element;
    input.strength.paths = [...input.strength.paths, path('hour', 'stem', GENERATOR[dayElement], dayElement, ['hour'])];
    const use = judge(input);
    expect(use.candidates.some((candidate) => candidate.type === 'jeonwang')).toBe(true);
    expect(use.selectedType).toBe('jonggang');
    expect(use.status).toBe('established');
    expect(use.use.primaryElement).toBe(dayElement);
  });

  test('a retained bureau that changes the original target is reported as a transformed candidate, not a confirmed yongshin', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.retainedBureaus = [{
      kind: 'three_combination',
      element: input.pillars.day!.stem.element,
      positions: ['year', 'month', 'hour'],
      effectiveness: 'retained',
    }];
    const use = judge(input);
    expect(use.status).toBe('transformed');
    expect(use.transformedFrom).toBe('jongjae');
    expect(use.transformedToType).toBe('jongwang');
    expect(use.use.primaryElement).toBeUndefined();
  });

  test('the emitted claim retains all independent method claims as upstream evidence', () => {
    const input = clone(makeCase('jongjae', 0).input);
    input.strength.claimId = 'strength-claim';
    input.pattern.claimId = 'pattern-claim';
    input.ordinaryUse.claimId = 'geju-use-claim';
    input.methods = [{
      method: 'fuyi', status: 'confirmed', favorableElements: ['목'],
      conditionalFavorableElements: [], unfavorableElements: [],
      conditionalUnfavorableElements: [], claimId: 'fuyi-claim',
    }];
    const use = judge(input);
    expect(use.claim.upstreamClaimRefs).toEqual([
      'strength-claim', 'pattern-claim', 'geju-use-claim', 'fuyi-claim',
    ]);
    expect(use.claim.state).toBe('active');
  });
});
