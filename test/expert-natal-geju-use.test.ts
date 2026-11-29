import { describe, expect, test } from 'vitest';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';

const now = new Date('2026-11-28T03:00:00Z');
function reading(stamp: string) {
  const [year, month, day, hour, minute] = stamp.split(/[- :]/u).map(Number) as [number,number,number,number,number];
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot({
    calendarType: 'solar', date: { year, month, day },
    time: { known: true, hour, minute }, sexForTraditionalCalculation: 'female',
  }, { now });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  return { assessment, scenario: assessment.scenarios[0]! };
}

// Fixed hour contrasts: W = withheld, C = conditional, F = confirmed.
// These are bounded regression expectations, not independent expert labels.
const rows = [
  [
    "1957-01-04",
    "WWCWWC"
  ],
  [
    "1957-05-08",
    "WWWWWW"
  ],
  [
    "1973-08-28",
    "CFWCFW"
  ],
  [
    "1992-06-25",
    "WWWWWW"
  ],
  [
    "1969-09-05",
    "CCWCCW"
  ],
  [
    "1958-02-18",
    "WWWWWW"
  ],
  [
    "2003-08-02",
    "WWWWFW"
  ],
  [
    "1950-12-11",
    "WWCWWC"
  ],
  [
    "1958-05-29",
    "WWWWWW"
  ],
  [
    "1978-09-25",
    "WWWWWC"
  ],
  [
    "1965-04-06",
    "WWWWWW"
  ],
  [
    "1981-02-16",
    "CCWCCW"
  ],
  [
    "2001-09-28",
    "WWWWWW"
  ],
  [
    "1975-09-16",
    "WWCWWW"
  ],
  [
    "1954-01-21",
    "WCWWWW"
  ],
  [
    "1958-10-22",
    "WWWWWW"
  ],
  [
    "1957-12-01",
    "FWWFCW"
  ],
  [
    "2001-10-03",
    "WWWWWW"
  ],
  [
    "1984-01-24",
    "WCWWWW"
  ],
  [
    "1963-08-13",
    "CCWCCW"
  ]
] as const;
const hours = ['01','05','09','13','17','21'];
const status = { W:'withheld', C:'conditional', F:'confirmed' } as const;
describe('격국용신 시간 대조', () => {
  test.each(rows.flatMap(([date, states]) => hours.map((hour, i) => [date + ' ' + hour + ':17', status[states[i] as keyof typeof status]] as const)))('%s %s', (stamp, expected) => {
    const {assessment, scenario} = reading(stamp);
    const use = scenario.gejuUse;
    expect(use.status).toBe(expected);
    expect(use.globalAssignmentAuthorized).toBe(false);
    expect(assessment.evidenceIndex[use.claim.claimId]).toEqual(use.index);
    expect(use.claim.upstreamClaimRefs).toEqual([scenario.patternJudgment.claim.claimId]);
    expect(use.claim.methodologyRef.id).toBe('M-GEJU-MONTH-ORDER');
    expect(use.claim.claimType).toBe('GEJU_FUNCTIONAL_USE');
    if (expected === 'confirmed') {
      expect(scenario.patternJudgment.formation).toBe('formed');
      expect(use.functionalUse.length).toBeGreaterThan(0);
      for (const {path} of use.functionalUse) {
        const pillar = scenario.pillars[path.position]!;
        if (path.component === 'stem') expect(pillar.stem.value).toBe(path.stem);
        expect(path.activeRoots.length).toBeGreaterThan(0);
        expect(path.limitations).toEqual([]);
      }
    } else expect(use.functionalUse).toEqual([]);
    if (expected === 'conditional') expect(use.conditionalUse.length > 0 || use.rescue !== undefined).toBe(true);
    if (scenario.patternJudgment.status === 'candidate') expect(use.selected).toBeUndefined();
  });

  test('재생관의 동일한 재성은 시주로 인해 확정과 유보가 달라진다', () => {
    const a = reading('1957-12-01 13:17').scenario;
    const b = reading('1957-12-01 09:17').scenario;
    for (const slot of ['year','month','day'] as const) expect(a.pillars[slot]).toEqual(b.pillars[slot]);
    expect(a.gejuUse.functionalUse).toContainEqual(expect.objectContaining({path: expect.objectContaining({stem:'신',role:'편재',position:'month'})}));
    expect(b.gejuUse.functionalUse).toEqual([]);
    expect(b.gejuUse.status).toBe('withheld');
  });
  test('살인상생 후보의 실제 인성 경로를 식신제살의 확정과 혼동하지 않는다', () => {
    const {scenario} = reading('1954-01-21 05:17');
    const route = scenario.gejuUse.routes.find(r => r.basis === 'conditional_source_route');
    expect(route).toMatchObject({state:'conditional', balancePending:true, helper:{stem:'을',role:'편인',position:'month'}});
    expect(scenario.gejuUse.functionalUse).toEqual([]);
  });
  test('신약 식신격의 재성은 억부 판정과 독립적이다', () => {
    const {assessment,scenario} = reading('2003-08-02 17:30');
    expect(scenario.strengthJudgment.verdict).toBe('weak');
    expect(scenario.gejuUse.monthUse).toMatchObject({family:'식신'});
    expect(scenario.gejuUse.functionalUse).toContainEqual(expect.objectContaining({path:expect.objectContaining({stem:'신',role:'편재',position:'hour',component:'branch'})}));
    expect(describeExpertNatalResearchAssessment(assessment).find((section) => section.title === '격국용신')?.paragraphs.join(' ')).toContain('격국용신: 확정');
  });
  test('건록의 월령 비겁을 월령용신이나 별도 상신으로 자동 지정하지 않는다', () => {
    const {scenario} = reading('1958-05-29 20:30');
    expect(scenario.gejuUse.externalUseRequired).toBe(true);
    expect(scenario.gejuUse.monthUse).toBeUndefined();
    expect(scenario.gejuUse.functionalUse).toContainEqual(expect.objectContaining({path:expect.objectContaining({role:'식신',position:'hour'})}));
    expect(scenario.gejuUse.assistants).toEqual([]);
  });
  test('파격의 상관은 국소 기신이며 확인되지 않은 구응을 용신으로 배정하지 않는다', () => {
    const {scenario} = reading('2001-09-28 09:17');
    expect(scenario.patternJudgment.status).toBe('broken');
    expect(scenario.gejuUse.unfavorable).toContainEqual(expect.objectContaining({role:'상관'}));
    expect(scenario.gejuUse.repairRequirements).toContain('정관을 보존');
    expect(scenario.gejuUse.functionalUse).toEqual([]);
  });
  test('충의 구응과 최종 성격을 분리한다', () => {
    const {scenario} = reading('1975-09-16 09:17');
    expect(scenario.gejuUse.rescue).toMatchObject({mechanism:'month_clash',completesPattern:false});
    expect(scenario.gejuUse.status).toBe('conditional');
    expect(scenario.gejuUse.functionalUse).toEqual([]);
  });
});
