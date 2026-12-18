import { describe, expect, test } from 'vitest';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { judgeExpertNatalFuyiUse } from '../src/interpretation/expert-natal-fuyi-use.js';
import { describeExpertNatalResearchAssessment } from '../src/preview/expert-natal-research-reading.js';

const now = new Date('2026-11-28T03:00:00Z');
function reading(stamp: string) {
  const [year,month,day,hour,minute] = stamp.split(/[- :]/u).map(Number) as [number,number,number,number,number];
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot({
    calendarType:'solar',date:{year,month,day},
    time: stamp.endsWith('unknown') ? {known:false} : {known:true,hour,minute},
    sexForTraditionalCalculation:'female',
  },{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  return {snapshot,assessment,scenario:assessment.scenarios[0]!};
}
// Fixed implementation regression expectations, not independent practitioner labels.
const rows = [
  [
    "1958-05-29",
    "WWWWWF"
  ],
  [
    "1958-02-18",
    "CWCWWW"
  ],
  [
    "2003-08-02",
    "WWWWWW"
  ],
  [
    "2038-01-04",
    "WWWWWW"
  ],
  [
    "1927-07-22",
    "WWWWWW"
  ],
  [
    "1951-07-16",
    "WWWWWW"
  ],
  [
    "1964-01-09",
    "WWWWWW"
  ],
  [
    "1994-02-09",
    "CWCWWW"
  ],
  [
    "2029-12-19",
    "WWWWWW"
  ],
  [
    "1993-02-14",
    "WWCWWC"
  ],
  [
    "1981-08-20",
    "WWWCCW"
  ],
  [
    "1992-10-21",
    "CWWCCC"
  ],
  [
    "1986-04-09",
    "WWWWWW"
  ],
  [
    "1992-02-09",
    "WWWWWW"
  ],
  [
    "2004-08-10",
    "WWWCWW"
  ],
  [
    "1961-06-03",
    "WWWWWW"
  ],
  [
    "1978-04-28",
    "WWWCWW"
  ],
  [
    "1978-01-01",
    "WWWWWW"
  ],
  [
    "1996-11-13",
    "WWWWWW"
  ],
  [
    "1954-01-21",
    "WWWWWW"
  ],
  [
    "1957-12-01",
    "WWWWWW"
  ],
  [
    "1957-01-04",
    "WWWWWW"
  ],
  [
    "1958-10-22",
    "WWWWWW"
  ],
  [
    "1965-04-06",
    "WWWWWW"
  ],
  [
    "1973-08-28",
    "WWWWWW"
  ],
  [
    "1998-06-27",
    "WWWWWW"
  ],
  [
    "2001-10-03",
    "WWWWWW"
  ],
  [
    "2004-12-27",
    "WWWWWW"
  ],
  [
    "1958-12-18",
    "WWWWWW"
  ],
  [
    "2001-09-28",
    "WWWWWW"
  ]
] as const;
const hours=['00','04','08','12','16','20'];
const states={W:'withheld',C:'conditional',F:'confirmed'} as const;
describe('억부용신 대조 명식',()=>{
  test.each(rows.flatMap(([date,s])=>hours.map((hour,i)=>[date+' '+hour+':37',states[s[i] as keyof typeof states]] as const)))('%s %s',(stamp,expected)=>{
    const {assessment,scenario,snapshot}=reading(stamp);
    const u=scenario.fuyiUse;
    expect(u.status).toBe(expected);
    expect(u.globalAssignmentAuthorized).toBe(false);
    expect(u.strengthVerdict).toBe(scenario.strengthJudgment.verdict);
    expect(u.claim.methodologyRef.id).toBe('M-STRENGTH-FUYI');
    expect(u.claim.claimType).toBe('FUYI_BALANCING_USE');
    expect(assessment.evidenceIndex[u.claim.claimId]).toEqual(u.index);
    expect(u).toEqual(judgeExpertNatalFuyiUse({snapshotId:snapshot.snapshotId,scenarioRef:scenario.scenarioRef,pillars:scenario.pillars,strength:scenario.strengthJudgment}));
    expect(scenario.fuyiGejuComparison.forceSingleWinner).toBe(false);
    for(const r of u.routes){
      expect(r.path.evidence.origin.length).toBeGreaterThan(0);
      expect(r.targets.length).toBeGreaterThan(0);
      expect(r.conditions.length).toBeGreaterThan(0);
      expect(r.risks.length).toBeGreaterThan(0);
      const p=scenario.pillars[r.path.slot]!;
      expect(r.path.stem).toBe(r.path.channel==='stem'?p.stem.value:p.branch.value);
      if(r.status==='confirmed'){
        expect(r.path.evidence.state).toBe('effective');
        expect(r.path.evidence.counterPositions).toEqual([]);
        expect(r.path.evidence.blockingRelationIds).toEqual([]);
      }
    }
    if(expected!=='confirmed') expect(u.functionalUse).toEqual([]);
    if(scenario.strengthJudgment.verdict==='withheld') expect(u.functionalUse).toEqual([]);
    if(scenario.strengthJudgment.verdict==='special_structure_review_required') expect(u.routes).toEqual([]);
  });
  test('신강이라도 설기·극제·소모의 선택이 서로 다르다',()=>{
    const output=reading('1958-05-29 20:30').scenario;
    const officer=reading('1981-08-20 13:27').scenario;
    const wealth=reading('1994-02-09 18:30').scenario;
    for(const s of [output,officer,wealth]) expect(s.strengthJudgment.verdict).toBe('strong');
    expect(output.fuyiUse.functionalUse).toContainEqual(expect.objectContaining({role:'output',path:expect.objectContaining({slot:'hour',channel:'stem',stem:'무'})}));
    expect(officer.fuyiUse.conditionalUse).toContainEqual(expect.objectContaining({role:'officer',cause:'peer_excess'}));
    expect(wealth.fuyiUse.conditionalUse).toContainEqual(expect.objectContaining({role:'wealth',cause:'resource_excess'}));
    expect(officer.fuyiUse.functionalUse).toEqual([]);
    expect(wealth.fuyiUse.functionalUse).toEqual([]);
  });
  test('신약의 관살 부담에 인성이 필요해도 부재하는 용신은 배정하지 않는다',()=>{
    const {scenario}=reading('1986-04-09 14:48');
    expect(scenario.strengthJudgment.verdict).toBe('weak');
    expect(scenario.fuyiUse.requirements).toContainEqual(expect.objectContaining({cause:'officer_pressure',role:'resource'}));
    expect(scenario.fuyiUse.status).toBe('withheld');
    expect(scenario.fuyiUse.unfavorable).toContainEqual(expect.objectContaining({role:'officer',slot:'hour'}));
  });
  test('신약 식신격의 재성은 격국용신과 억부 기신의 국소 충돌을 보존한다',()=>{
    const {scenario,assessment}=reading('2003-08-02 17:30');
    expect(scenario.strengthJudgment.verdict).toBe('weak');
    expect(scenario.gejuUse.status).toBe('confirmed');
    expect(scenario.fuyiUse.requirements).toContainEqual(expect.objectContaining({cause:'output_leakage',role:'resource'}));
    expect(scenario.fuyiUse.requirements).toContainEqual(expect.objectContaining({cause:'wealth_expenditure',role:'peer'}));
    expect(scenario.fuyiGejuComparison.status).toBe('local_conflict_unresolved');
    expect(scenario.fuyiGejuComparison.conflicts).toContainEqual(expect.objectContaining({fuyi:expect.objectContaining({slot:'hour',channel:'branch',role:'wealth'})}));
    expect(describeExpertNatalResearchAssessment(assessment).find((section) => section.title === '억부용신')?.paragraphs.join(' ')).toContain('격국·억부 충돌 검토');
  });
  test('평주의 동일 명식만 유금 부조를 조건부로 재현하고 조후와 구분한다',()=>{
    const {scenario}=reading('2038-01-04 18:00');
    expect(scenario.strengthJudgment.verdict).toBe('withheld');
    expect(scenario.fuyiUse.conditionalUse).toContainEqual(expect.objectContaining({role:'peer',path:expect.objectContaining({slot:'hour',stem:'유'})}));
    expect(reading('2038-01-04 02:00').scenario.fuyiUse.conditionalUse.every(r=>!r.action.includes('평주의 명식 일치'))).toBe(true);
  });
  test('중화·특수 구조·미상 시각에는 일률적 억부를 배정하지 않는다',()=>{
    const balanced=reading('1958-02-18 20:30').scenario;
    expect(balanced.strengthJudgment.verdict).toBe('balanced');
    expect(balanced.fuyiUse.routes).toEqual([]);
    const special=reading('2004-12-27 16:00').scenario;
    expect(special.strengthJudgment.verdict).toBe('special_structure_review_required');
    expect(special.fuyiUse.routes).toEqual([]);
    const {assessment}=reading('2024-02-04 unknown');
    expect(assessment.scenarios).toHaveLength(2);
    for(const s of assessment.scenarios) expect(s.fuyiUse.status).toBe('withheld');
  });
});
