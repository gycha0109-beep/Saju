import { describe, expect, test } from 'vitest';
import type {
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  PillarFact,
  PillarSlot,
  StructuralRelationCandidate,
} from '../src/contracts/calculation.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { judgeExpertNatalBingyakUse } from '../src/interpretation/expert-natal-bingyak-use.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';
import { getResearchInterpretationMethodology } from '../src/research/interpretation-methodology-catalog.js';

const now = new Date('2026-11-28T12:00:00Z');
const STEM_ELEMENT: Readonly<Record<HeavenlyStem, FiveElement>> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토',
  기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};
const STEM_HANJA: Readonly<Record<HeavenlyStem, string>> = {
  갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊',
  기: '己', 경: '庚', 신: '辛', 임: '壬', 계: '癸',
};
const STEM_YINYANG: Readonly<Record<HeavenlyStem, '양' | '음'>> = {
  갑: '양', 을: '음', 병: '양', 정: '음', 무: '양',
  기: '음', 경: '양', 신: '음', 임: '양', 계: '음',
};
const BRANCH_ELEMENT: Readonly<Record<EarthlyBranch, FiveElement>> = {
  자: '수', 축: '토', 인: '목', 묘: '목', 진: '토', 사: '화',
  오: '화', 미: '토', 신: '금', 유: '금', 술: '토', 해: '수',
};
const BRANCH_HANJA: Readonly<Record<EarthlyBranch, string>> = {
  자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳',
  오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥',
};
const BRANCH_YINYANG: Readonly<Record<EarthlyBranch, '양' | '음'>> = {
  자: '양', 축: '음', 인: '양', 묘: '음', 진: '양', 사: '음',
  오: '양', 미: '음', 신: '양', 유: '음', 술: '양', 해: '음',
};
function pillar(stem: HeavenlyStem, branch: EarthlyBranch): PillarFact {
  return {
    stem: { value: stem, hanja: STEM_HANJA[stem], element: STEM_ELEMENT[stem], yinYang: STEM_YINYANG[stem] },
    branch: { value: branch, hanja: BRANCH_HANJA[branch], element: BRANCH_ELEMENT[branch], yinYang: BRANCH_YINYANG[branch] },
  };
}
function chart(year: PillarFact, month: PillarFact, day: PillarFact, hour: PillarFact) {
  return { year, month, day, hour };
}
function branchClash(
  pillars: ReturnType<typeof chart>,
  relationId: string,
  left: PillarSlot,
  right: PillarSlot,
): StructuralRelationCandidate {
  return {
    relationId,
    kind: 'branch_clash',
    participants: [
      { pillar: left, component: 'branch', value: pillars[left].branch.value },
      { pillar: right, component: 'branch', value: pillars[right].branch.value },
    ],
    sourceIds: ['test-fixture-branch-clash'],
    semantics: { structuralMatchOnly: true, transformationEstablished: false },
  };
}
function stemCombination(
  pillars: ReturnType<typeof chart>,
  relationId: string,
  left: PillarSlot,
  right: PillarSlot,
): StructuralRelationCandidate {
  return {
    relationId,
    kind: 'stem_five_combination',
    participants: [
      { pillar: left, component: 'stem', value: pillars[left].stem.value },
      { pillar: right, component: 'stem', value: pillars[right].stem.value },
    ],
    sourceIds: ['test-fixture-stem-combination'],
    semantics: { structuralMatchOnly: true, transformationEstablished: false },
  };
}
function effects(...items: { root: PillarSlot; stem: HeavenlyStem; status: 'preserved' | 'damaged' }[]) {
  return {
    effects: items.map((item) => ({
      root: item.root,
      rootStems: [item.stem],
      verdict: { status: item.status },
    })),
  } as never;
}
function evaluate(
  pillars: ReturnType<typeof chart>,
  relations: readonly StructuralRelationCandidate[],
  clashRootEffects?: ReturnType<typeof effects>,
  stemSettlements?: readonly never[],
) {
  return judgeExpertNatalBingyakUse({
    snapshotId: 'bingyak-fixture',
    pillars,
    relations,
    ...(clashRootEffects ? { clashRootEffects } : {}),
    ...(stemSettlements ? { stemSettlements: stemSettlements as never } : {}),
  });
}
function metalControlsWood(medicine: 'absent' | 'effective' | 'hidden' | 'clash' = 'effective') {
  const pillars = chart(
    medicine === 'clash' ? pillar('임', '해') : pillar('신', '유'),
    pillar('신', '유'),
    pillar('을', '묘'),
    medicine === 'effective' ? pillar('정', '오')
      : medicine === 'hidden' ? pillar('기', '오')
        : medicine === 'clash' ? pillar('병', '사') : pillar('신', '유'),
  );
  const relations = [
    branchClash(pillars, '酉卯:month-day', 'month', 'day'),
    ...(medicine === 'clash' ? [branchClash(pillars, '亥巳:year-hour', 'year', 'hour')] : []),
  ];
  const rootEffects = effects(
    { root: 'day', stem: '을', status: 'damaged' },
    ...(medicine === 'clash' ? [
      { root: 'month' as const, stem: '신' as const, status: 'preserved' as const },
      { root: 'year' as const, stem: '임' as const, status: 'preserved' as const },
      { root: 'hour' as const, stem: '병' as const, status: 'damaged' as const },
    ] : []),
  );
  return { pillars, relations, rootEffects };
}

describe('명하 병약용신 V1', () => {
  test('독립 방법론 등록과 고전 원문·주석 계층을 구분한다', () => {
    const method = getResearchInterpretationMethodology('M-BINGYAK-STRUCTURAL');
    expect(method.family).toBe('yongshin');
    expect(method.allowedClaimTypes).toContain('BINGYAK_STRUCTURAL_JUDGMENT');
    expect(method.sourceLayerNotes.join(' ')).toContain('任氏曰');
    expect(method.sourceLayerNotes.join(' ')).toContain('十八、中和');
    expect(method.sourceLayerNotes.join(' ')).toContain('not attributed to a separate 病藥篇');
  });

  test('병이 명확하고 약이 없는 명식과 약이 실제 작용하는 명식을 구분한다', () => {
    const absent = metalControlsWood('absent');
    const missing = evaluate(absent.pillars, absent.relations, absent.rootEffects);
    expect(missing.diseases.some((disease) => disease.state === 'confirmed')).toBe(true);
    expect(missing.status).toBe('medicine_missing');
    expect(missing.medicines.some((medicine) => medicine.state === 'missing')).toBe(true);

    const effective = metalControlsWood('effective');
    const resolved = evaluate(effective.pillars, effective.relations, effective.rootEffects);
    expect(resolved.diseases.some((disease) => disease.state === 'confirmed')).toBe(true);
    expect(resolved.medicines.some((medicine) => medicine.element === '화' && medicine.state === 'effective')).toBe(true);
    expect(resolved.status).toBe('resolved');
    expect(resolved.favorable).toContain('화');
    expect(resolved.globalAssignmentAuthorized).toBe(false);
  });

  test('약이 지장간에만 존재하면 실제 효력을 확정하지 않는다', () => {
    const fixture = metalControlsWood('hidden');
    const result = evaluate(fixture.pillars, fixture.relations, fixture.rootEffects);
    expect(result.diseases.some((disease) => disease.state === 'confirmed')).toBe(true);
    expect(result.medicines.some((medicine) => medicine.element === '화' && medicine.state === 'constrained')).toBe(true);
    expect(result.favorable).not.toContain('화');
    expect(result.conditionalFavorable).toContain('화');
  });

  test('합충으로 약의 뿌리가 손상되면 약의 존재와 효력을 분리한다', () => {
    const fixture = metalControlsWood('clash');
    const result = evaluate(fixture.pillars, fixture.relations, fixture.rootEffects);
    expect(result.diseases.some((disease) => disease.state === 'confirmed')).toBe(true);
    expect(result.paths.some((path) => path.id === 'hour:visible_stem:병' && path.state === 'damaged')).toBe(true);
    expect(result.medicines.some((medicine) => medicine.element === '화' && medicine.state === 'constrained')).toBe(true);
    expect(result.medicines.some((medicine) => medicine.element === '화' && medicine.blockerPathIds.length > 0)).toBe(true);
  });

  test('복수 병은 각각 기록하고 하나의 약이 복수 병에 연결되면 병 ID를 합쳐 보존한다', () => {
    const fixture = metalControlsWood('effective');
    const result = evaluate(fixture.pillars, fixture.relations, fixture.rootEffects);
    const fireRoute = result.medicines.find((medicine) => medicine.action === 'control_source' && medicine.element === '화');
    expect(result.diseases.length).toBeGreaterThan(1);
    expect(result.diseases.every((disease) => disease.kind === 'compound_pressure')).toBe(true);
    expect(fireRoute?.diseaseIds.length).toBeGreaterThan(1);
  });

  test('복수 병에 서로 다른 약이 필요할 때 후보와 부작용을 각각 보존한다', () => {
    const pillars = chart(
      pillar('계', '자'),
      pillar('신', '유'),
      pillar('을', '묘'),
      pillar('기', '오'),
    );
    const relations = [
      branchClash(pillars, '酉卯:month-day', 'month', 'day'),
      branchClash(pillars, '子午:year-hour', 'year', 'hour'),
    ];
    const result = evaluate(
      pillars,
      relations,
      effects(
        { root: 'year', stem: '계', status: 'damaged' },
        { root: 'month', stem: '신', status: 'preserved' },
        { root: 'day', stem: '을', status: 'damaged' },
        { root: 'hour', stem: '기', status: 'preserved' },
      ),
    );
    expect(result.diseases.length).toBeGreaterThanOrEqual(2);
    expect(new Set(result.diseases.map((disease) => disease.sourceElement)).size).toBeGreaterThan(1);
    expect(new Set(result.medicines.map((medicine) => medicine.element)).size).toBeGreaterThan(1);
    expect(result.medicines.some((medicine) => medicine.sideEffects.length > 0)).toBe(true);
    expect(result.unresolvedDiseaseIds.length).toBeGreaterThan(0);
  });

  test('병을 제거한 뒤 약이 생하는 다른 경로의 과잉 가능성을 별도로 기록한다', () => {
    const pillars = chart(
      pillar('갑', '해'),
      pillar('신', '유'),
      pillar('을', '묘'),
      pillar('임', '자'),
    );
    const relations = [branchClash(pillars, '酉卯:month-day', 'month', 'day')];
    const result = evaluate(
      pillars,
      relations,
      effects(
        { root: 'month', stem: '신', status: 'preserved' },
        { root: 'day', stem: '을', status: 'damaged' },
      ),
    );
    expect(result.medicines.some((medicine) =>
      medicine.action === 'support_target' && medicine.element === '수' && medicine.state === 'effective')).toBe(true);
    expect(result.resolvedDiseaseIds.length).toBeGreaterThan(0);
    expect(result.postResolutionRisks.some((risk) => risk.includes('수 약') && risk.includes('목 경로'))).toBe(true);

    const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot({
      calendarType: 'solar',
      date: { year: 1987, month: 6, day: 15 },
      time: { known: true, hour: 5, minute: 57 },
      sexForTraditionalCalculation: 'female',
    }, { now });
    const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
    const unresolved = assessment.scenarios[0]?.bingyakUse;
    if (!unresolved) throw new Error('The known-hour chart must produce one resolved scenario.');
    expect(unresolved.diseases.some((disease) => disease.state === 'conditional')).toBe(true);
    expect(unresolved.medicines.some((medicine) => medicine.state === 'effective')).toBe(true);
    expect(unresolved.resolvedDiseaseIds).toEqual([]);
    expect(unresolved.favorable).toEqual([]);
    expect(unresolved.conditionalFavorable.length).toBeGreaterThan(0);
    expect(unresolved.postResolutionRisks).toEqual([]);
  });

  test('강하게 작용하는 약이 다른 확인된 구조를 해칠 때 과잉 제거 위험을 분리한다', () => {
    const pillars = chart(
      pillar('신', '사'),
      pillar('병', '유'),
      pillar('을', '묘'),
      pillar('무', '축'),
    );
    const relations = [branchClash(pillars, '酉卯:month-day', 'month', 'day')];
    const result = evaluate(
      pillars,
      relations,
      effects(
        { root: 'month', stem: '신', status: 'damaged' },
        { root: 'hour', stem: '신', status: 'preserved' },
        { root: 'year', stem: '병', status: 'preserved' },
        { root: 'day', stem: '을', status: 'damaged' },
      ),
    );
    const fireMedicine = result.medicines.find((medicine) =>
      medicine.action === 'control_source' && medicine.element === '화');
    expect(result.diseases.some((disease) => disease.state === 'confirmed' && disease.sourceElement === '금' && disease.targetElement === '목')).toBe(true);
    expect(fireMedicine?.sideEffects.some((id) => result.diseases.some((disease) => disease.id === id && disease.state === 'confirmed'))).toBe(true);
    expect(fireMedicine?.state).toBe('excessive');
    expect(fireMedicine?.sideEffects.length).toBeGreaterThan(0);
    expect(result.status).toBe('overcorrected');
    expect(result.holds.some((hold) => hold.includes('과잉 제거 위험'))).toBe(true);
  });

  test('약의 부작용 후보가 조건부에 그치면 과잉 제거로 확정하지 않는다', () => {
    const pillars = chart(
      pillar('신', '사'),
      pillar('병', '유'),
      pillar('을', '묘'),
      pillar('무', '축'),
    );
    const relations = [branchClash(pillars, '酉卯:month-day', 'month', 'day')];
    const result = evaluate(
      pillars,
      relations,
      effects(
        { root: 'month', stem: '신', status: 'preserved' },
        { root: 'year', stem: '병', status: 'preserved' },
        { root: 'day', stem: '을', status: 'damaged' },
      ),
    );
    const fireMedicine = result.medicines.find((medicine) =>
      medicine.action === 'control_source' && medicine.element === '화');
    expect(fireMedicine?.sideEffects.some((id) =>
      result.diseases.some((disease) => disease.id === id && disease.state === 'conditional'))).toBe(true);
    expect(fireMedicine?.sideEffects.some((id) =>
      result.diseases.some((disease) => disease.id === id && disease.state === 'confirmed'))).toBe(false);
    expect(fireMedicine?.state).not.toBe('excessive');
    expect(result.status).not.toBe('overcorrected');
  });

  test('상생 경로가 다른 기운의 극제로 막히면 통류 차단 병을 별도 식별한다', () => {
    const pillars = chart(
      pillar('임', '해'),
      pillar('신', '유'),
      pillar('을', '묘'),
      pillar('정', '오'),
    );
    const relations = [branchClash(pillars, '酉卯:month-day', 'month', 'day')];
    const result = evaluate(
      pillars,
      relations,
      effects(
        { root: 'month', stem: '신', status: 'preserved' },
        { root: 'day', stem: '을', status: 'damaged' },
      ),
    );
    expect(result.diseases.some((disease) => disease.kind === 'flow_blockage' && disease.sourceElement === '수' && disease.targetElement === '목' && disease.blockerElement === '금')).toBe(true);
  });

  test('천간 오합으로 약의 기능이 제한되는 경우를 판정한다', () => {
    const pillars = chart(
      pillar('임', '유'),
      pillar('신', '유'),
      pillar('을', '묘'),
      pillar('정', '오'),
    );
    const relations = [
      branchClash(pillars, '酉卯:month-day', 'month', 'day'),
      stemCombination(pillars, '丁壬:year-hour', 'year', 'hour'),
    ];
    const settlements = [{
      relationId: '丁壬:year-hour',
      participants: {
        controller: { pillar: 'hour', stem: '정', functionState: 'constrained' },
        controlled: { pillar: 'year', stem: '임', functionState: 'constrained' },
      },
    }] as never;
    const result = evaluate(
      pillars,
      relations,
      effects({ root: 'day', stem: '을', status: 'damaged' }),
      settlements,
    );
    expect(result.paths.some((path) => path.id === 'hour:visible_stem:정' && path.state === 'conditional')).toBe(true);
    expect(result.medicines.some((medicine) => medicine.element === '화' && medicine.state === 'constrained')).toBe(true);
  });

  test('불완전한 명식은 병약 판정을 유보한다', () => {
    const incomplete = {
      year: pillar('신', '유'),
      month: pillar('신', '유'),
      day: pillar('을', '묘'),
      hour: undefined,
    };
    const result = judgeExpertNatalBingyakUse({ snapshotId: 'incomplete', pillars: incomplete });
    expect(result.status).toBe('withheld');
    expect(result.diseases).toEqual([]);
    expect(result.globalAssignmentAuthorized).toBe(false);
  });

  test('동일 입력은 동일 Claim과 Evidence를 생성하고 주 판정에는 다른 방법론을 입력하지 않는다', () => {
    const fixture = metalControlsWood('effective');
    const first = evaluate(fixture.pillars, fixture.relations, fixture.rootEffects);
    const second = evaluate(fixture.pillars, fixture.relations, fixture.rootEffects);
    expect(first.claim.claimId).toBe(second.claim.claimId);
    expect(first.claim.value).toEqual(second.claim.value);
    expect(first.claim.methodologyRef.id).toBe('M-BINGYAK-STRUCTURAL');
    expect(first.claim.upstreamClaimRefs).toEqual([]);
    expect(first.index).toEqual({
      claimId: first.claim.claimId,
      factRefs: first.index.factRefs,
      sourceRefs: first.index.sourceRefs,
      upstreamClaimRefs: [],
      methodologyRef: first.index.methodologyRef,
      ruleRefs: first.index.ruleRefs,
    });
  });

  test('신규 고유 명식 100건에서 Claim·Evidence·CLI 판독 연결을 검증한다', () => {
    const cases = Array.from({ length: 100 }, (_, index) => {
      const year = 1925 + index;
      const month = ((index * 7 + Math.floor(index / 11)) % 12) + 1;
      const day = ((index * 11 + Math.floor(index / 7)) % 27) + 1;
      const hour = (index * 5 + Math.floor(index / 13)) % 24;
      const minute = (index * 17) % 60;
      return { year, month, day, hour, minute };
    });
    const signatures = new Set<string>();
    const statuses = new Set<string>();
    for (const item of cases) {
      const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot({
        calendarType: 'solar',
        date: { year: item.year, month: item.month, day: item.day },
        time: { known: true, hour: item.hour, minute: item.minute },
        sexForTraditionalCalculation: 'female',
      }, { now });
      const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
      expect(assessment.scenarios.length).toBeGreaterThan(0);
      for (const scenario of assessment.scenarios) {
        const use = scenario.bingyakUse;
        const comparison = scenario.bingyakMethodComparison;
        const signature = ['year', 'month', 'day', 'hour'].map((slot) => {
          const fact = snapshot.pillars[slot as PillarSlot];
          return fact.status === 'resolved' ? fact.value.stem.value + fact.value.branch.value : '?';
        }).join('/');
        signatures.add(signature);
        expect(use.claim.claimType).toBe('BINGYAK_STRUCTURAL_JUDGMENT');
        expect(use.claim.methodologyRef.id).toBe('M-BINGYAK-STRUCTURAL');
        expect(use.claim.upstreamClaimRefs).toEqual([]);
        expect(assessment.evidenceIndex[use.claim.claimId]).toEqual(use.index);
        expect(comparison.claim.claimType).toBe('BINGYAK_METHOD_COMPARISON');
        expect(comparison.independentPrimaryJudgment).toBe(true);
        expect(comparison.forceSingleWinner).toBe(false);
        expect(assessment.evidenceIndex[comparison.claim.claimId]).toEqual(comparison.index);
        expect(use.globalAssignmentAuthorized).toBe(false);
        expect(use.researchOnly).toBe(true);
        statuses.add(use.status);
      }
    }
    expect(signatures.size).toBe(100);
    expect(statuses.size).toBeGreaterThanOrEqual(2);
  }, 120000);

  test('한국어 판독에 병의 원인·작용 경로·약의 효력·방법론 충돌이 출력된다', () => {
    let assessment: ReturnType<typeof buildExpertNatalResearchAssessment> | undefined;
    for (let index = 0; index < 100 && assessment === undefined; index += 1) {
      const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot({
        calendarType: 'solar',
        date: { year: 1925 + index, month: ((index * 7 + Math.floor(index / 11)) % 12) + 1, day: ((index * 11 + Math.floor(index / 7)) % 27) + 1 },
        time: { known: true, hour: (index * 5 + Math.floor(index / 13)) % 24, minute: (index * 17) % 60 },
        sexForTraditionalCalculation: 'female',
      }, { now });
      const candidate = buildExpertNatalResearchAssessment(snapshot, { now });
      if (candidate.scenarios.some((scenario) => scenario.bingyakUse.diseases.length > 0)) assessment = candidate;
    }
    expect(assessment).toBeDefined();
    const sections = describeExpertNatalResearchAssessment(assessment!);
    const methodSection = sections.find((section) => section.title === '병약용신');
    expect(methodSection).toBeDefined();
    expect(methodSection?.paragraphs.some((line) => line.startsWith('병약용신:'))).toBe(true);
    expect(methodSection?.paragraphs.some((line) => line.includes('병의 근원 경로'))).toBe(true);
    expect(methodSection?.paragraphs.some((line) => line.includes('약 후보'))).toBe(true);
    expect(methodSection?.paragraphs.some((line) => line.includes('격국·억부·조후와의 비교'))).toBe(true);
  });
});
