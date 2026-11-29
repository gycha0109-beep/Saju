import { describe, expect, test } from 'vitest';
import type {
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StructuralRelationCandidate,
} from '../src/contracts/calculation.js';
import {
  compareExpertNatalTongguanMethods,
  judgeExpertNatalTongguanUse,
} from '../src/interpretation/expert-natal-tongguan-use.js';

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
function pillar(pair: string): PillarFact {
  const stem = pair[0] as HeavenlyStem;
  const branch = pair[1] as EarthlyBranch;
  return {
    stem: { value: stem, ...STEMS[stem] },
    branch: { value: branch, ...BRANCHES[branch] },
  };
}
function chart(year: string, month: string, day: string, hour: string) {
  return {
    year: pillar(year), month: pillar(month), day: pillar(day), hour: pillar(hour),
  } satisfies Readonly<Record<PillarSlot, PillarFact>>;
}
function judge(pillars: ReturnType<typeof chart>, extra: {
  relations?: readonly StructuralRelationCandidate[];
  clashRootEffects?: unknown;
} = {}) {
  return judgeExpertNatalTongguanUse({
    snapshotId: 'tongguan-test-' + JSON.stringify(pillars),
    pillars,
    ...(extra.relations ? { relations: extra.relations } : {}),
    ...(extra.clashRootEffects ? { clashRootEffects: extra.clashRootEffects as never } : {}),
  });
}

const pairTemplates = [
  { id: 'wood-earth', source: '목', target: '토', mediator: '화', pillars: ['갑인', '무인', '병인'] },
  { id: 'earth-water', source: '토', target: '수', mediator: '금', pillars: ['무신', '임신', '경신'] },
  { id: 'water-fire', source: '수', target: '화', mediator: '목', pillars: ['임신', '병인', '갑인'] },
  { id: 'fire-metal', source: '화', target: '금', mediator: '토', pillars: ['병인', '경신', '무인'] },
  { id: 'metal-wood', source: '금', target: '목', mediator: '수', pillars: ['경신', '갑인', '임신'] },
] as const;
const hourVariants = [
  '갑자', '을축', '병인', '정묘', '무진', '기사', '경오', '신미',
  '임신', '계유', '갑술', '을해', '병자', '정축', '무인', '기묘',
] as const;
const comparisonCharts = pairTemplates.flatMap((template) =>
  hourVariants.map((hour, index) => ({
    id: template.id + '-' + String(index + 1).padStart(2, '0'),
    source: template.source,
    target: template.target,
    mediator: template.mediator,
    pillars: chart(template.pillars[0], template.pillars[1], template.pillars[2], hour),
  })),
);

describe('Expert Natal Tongguan V1', () => {
  test('does not request mediation merely because different elements coexist', () => {
    const use = judge(chart('갑인', '을묘', '갑인', '을묘'));
    expect(use.needStatus).toBe('not_required');
    expect(use.status).toBe('not_required');
    expect(use.oppositions).toHaveLength(0);
    expect(use.favorable).toEqual([]);
    expect(use.unfavorable).toEqual([]);
  });

  test('establishes a rooted, seasonally supported wood-fire-earth mediation chain', () => {
    const use = judge(chart('갑인', '무인', '병인', '계해'));
    expect(use.needStatus).toBe('confirmed');
    expect(use.oppositions.some((item) =>
      item.sourceElement === '목' && item.targetElement === '토' && item.mediatorElement === '화')).toBe(true);
    expect(use.candidates.some((item) =>
      item.element === '화' && item.state === 'established' &&
      item.sourceConnection && item.targetConnection)).toBe(true);
    expect(use.status).toBe('established');
    expect(use.favorable.length).toBeGreaterThan(0);
    expect(use.claim.claimType).toBe('TONGGUAN_MEDIATOR_USE');
    expect(use.needClaim.claimType).toBe('FLOW_BLOCKAGE');
    expect(use.globalAssignmentAuthorized).toBe(false);
  });

  test('records a hidden-only mediator as a candidate without establishing tongguan', () => {
    const use = judge(chart('을미', '무술', '기축', '기미'));
    expect(use.oppositions.some((item) => item.sourceElement === '목' && item.targetElement === '토')).toBe(true);
    expect(use.candidates.some((item) => item.element === '화' && item.state === 'candidate_found')).toBe(true);
    expect(use.status).toBe('candidate_found');
    expect(use.favorable).toEqual([]);
  });

  test('does not promote an exposed but unrooted mediator to actual mediation', () => {
    const use = judge(chart('을묘', '무술', '병술', '무술'));
    expect(use.candidates.some((item) => item.element === '화' && item.pathState === 'conditional')).toBe(true);
    expect(use.status).toBe('conditional');
    expect(use.favorable).toEqual([]);
  });

  test('reports partial mediation when only one generating link reaches the opposing paths', () => {
    const use = judge(chart('을묘', '무술', '병인', '임자'));
    const candidate = use.candidates.find((item) => item.element === '화' && item.state === 'partial');
    expect(candidate).toBeDefined();
    expect(candidate?.sourceConnection).toBe(false);
    expect(candidate?.targetConnection).toBe(true);
    expect(use.status).toBe('partial');
  });

  test('reports failure when opposition exists but the intermediate element is absent', () => {
    const use = judge(chart('을묘', '무진', '기축', '기축'));
    expect(use.needStatus).toBe('confirmed');
    expect(use.oppositions.some((item) => item.sourceElement === '목' && item.targetElement === '토')).toBe(true);
    expect(use.candidates.filter((item) => item.element === '화')).toHaveLength(0);
    expect(use.status).toBe('failed');
  });

  test('restricts a mediator whose only root is damaged by a settled local clash', () => {
    const relation: StructuralRelationCandidate = {
      relationId: 'clash:day-hour',
      kind: 'branch_clash',
      participants: [
        { pillar: 'day', component: 'branch', value: '인' },
        { pillar: 'hour', component: 'branch', value: '신' },
      ],
      sourceIds: ['SRC-TEST-CLASH'],
      semantics: { structuralMatchOnly: true, transformationEstablished: false },
    };
    const clashRootEffects = {
      effects: [{
        root: 'day', clashId: 'clash:day-hour', rootStems: ['병'],
        verdict: { status: 'damaged' },
      }],
    };
    const use = judge(chart('을묘', '무술', '병인', '임신'), {
      relations: [relation], clashRootEffects,
    });
    expect(use.candidates.some((item) => item.element === '화' && item.state === 'restricted')).toBe(true);
    expect(use.status).toBe('restricted');
  });

  test('keeps an established mediation separate from a confirmed secondary control pressure', () => {
    const use = judge(chart('갑인', '무인', '병인', '경신'));
    expect(use.sideEffects.some((item) =>
      item.kind === 'secondary_control_pressure' && item.state === 'confirmed')).toBe(true);
    expect(use.status).toBe('side_effect');
    expect(use.favorable).toEqual([]);
  });

  test('allows one mediator element to connect multiple opposition records without choosing a global winner', () => {
    const use = judge(chart('갑인', '무인', '무인', '병인'));
    const woodEarth = use.oppositions.filter((item) =>
      item.sourceElement === '목' && item.targetElement === '토');
    expect(woodEarth.length).toBeGreaterThanOrEqual(2);
    const fireCandidates = use.candidates.filter((item) =>
      item.element === '화' && item.state === 'established');
    expect(new Set(fireCandidates.map((item) => item.pathId)).size).toBe(1);
    expect(use.sideEffects.some((item) => item.kind === 'mediator_overconcentration')).toBe(true);
    expect(use.globalAssignmentAuthorized).toBe(false);
  });

  test('marks a mediator path as a local conflict only when another method opposes the same location', () => {
    const use = judge(chart('갑인', '무인', '병인', '계해'));
    const mediator = use.candidates.find((item) => item.state === 'established');
    expect(mediator).toBeDefined();
    const path = use.paths.find((item) => item.id === mediator?.pathId)!;
    const claim = (id: string) => ({ claim: { claimId: id }, index: { sourceRefs: [] } });
    const geju = {
      ...claim('geju'), status: 'confirmed', functionalUse: [], conditionalUse: [],
      unfavorable: [{ position: path.slot, component: 'stem', stem: path.stem }],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[1];
    const fuyi = {
      ...claim('fuyi'), status: 'confirmed', functionalUse: [], conditionalUse: [],
      unfavorable: [], conditionalUnfavorable: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[2];
    const tiaohou = {
      ...claim('tiaohou'), status: 'satisfied', routes: [], supporting: [],
      unfavorable: [], conditionalUnfavorable: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[3];
    const bingyak = {
      ...claim('bingyak'), status: 'no_disease_observed', diseases: [], paths: [], medicines: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[4];
    const comparison = compareExpertNatalTongguanMethods(use, geju, fuyi, tiaohou, bingyak);
    expect(comparison.status).toBe('local_conflict_unresolved');
    expect(comparison.conflicts.some((item) => item.method === 'geju' && item.path === path.id)).toBe(true);
    expect(comparison.forceSingleWinner).toBe(false);
  });

  test('preserves different method outputs as parallel judgments when no same-path opposition exists', () => {
    const use = judge(chart('갑인', '무인', '병인', '계해'));
    const claim = (id: string) => ({ claim: { claimId: id }, index: { sourceRefs: [] } });
    const geju = {
      ...claim('geju'), status: 'confirmed', functionalUse: [], conditionalUse: [],
      unfavorable: [{ position: 'hour', component: 'stem', stem: '계' }],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[1];
    const fuyi = {
      ...claim('fuyi'), status: 'confirmed', functionalUse: [], conditionalUse: [],
      unfavorable: [], conditionalUnfavorable: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[2];
    const tiaohou = {
      ...claim('tiaohou'), status: 'satisfied', routes: [], supporting: [],
      unfavorable: [], conditionalUnfavorable: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[3];
    const bingyak = {
      ...claim('bingyak'), status: 'no_disease_observed', diseases: [], paths: [], medicines: [],
    } as unknown as Parameters<typeof compareExpertNatalTongguanMethods>[4];
    const comparison = compareExpertNatalTongguanMethods(use, geju, fuyi, tiaohou, bingyak);
    expect(comparison.status).toBe('parallel_methods');
    expect(comparison.conflicts).toEqual([]);
    expect(comparison.globalPriorityAuthorized).toBe(false);
  });

  test.each(comparisonCharts)(
    '$id preserves the source-control-target chain and creates an auditable comparison chart',
    ({ pillars, source, target, mediator }) => {
      const use = judge(pillars);
      expect(use.oppositions.some((item) =>
        item.sourceElement === source && item.targetElement === target &&
        item.mediatorElement === mediator)).toBe(true);
      expect(use.paths.length).toBeGreaterThanOrEqual(12);
      expect(use.claim.snapshotId).toBe(use.needClaim.snapshotId);
      expect(use.index.sourceRefs.length).toBeGreaterThan(0);
      expect(use.index.factRefs).toContain('derivedFacts.hiddenStems');
      expect(use.globalAssignmentAuthorized).toBe(false);
    },
  );
  test('the new deterministic comparison corpus contains at least eighty unique charts', () => {
    const keys = new Set(comparisonCharts.map((item) =>
      JSON.stringify([item.pillars.year, item.pillars.month, item.pillars.day, item.pillars.hour])));
    expect(comparisonCharts).toHaveLength(80);
    expect(keys.size).toBe(80);
    expect(new Set(comparisonCharts.map((item) => item.id)).size).toBe(80);
  });
});
