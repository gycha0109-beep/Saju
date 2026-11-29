import { readFileSync } from 'node:fs';
import type { EarthlyBranch, HeavenlyStem } from '../src/contracts/calculation.js';
import { describe, expect, test } from 'vitest';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { compareExpertNatalTiaohouMethods } from '../src/interpretation/expert-natal-tiaohou-use.js';
import {
  TIAOHOU_MONTHLY_RULES,
  TIAOHOU_MONTHLY_RULE_INDEX,
  TIAOHOU_MONTHLY_RULE_SUMMARY,
} from '../src/research/general-natal-tiaohou-monthly-rules.js';

const now = new Date('2026-11-28T12:00:00Z');
const corpus = JSON.parse(readFileSync(new URL('./fixtures/expert-natal-tiaohou-130-cases.json', import.meta.url), 'utf8')) as {
  count:number;
  matrixCount:number;
  splitCount:number;
  rows:readonly {
    date:string;time:string;expectedDayStem:string;expectedMonthBranch:string;
    previousTerm:string|null;caseType:'matrix'|'term_split';pair:string;
    splitPhase?:'before'|'after';splitMarker?:string;
  }[];
};
function read(date:string,time:'known'|'unknown'='known',clock='12:00') {
  const parts=date.split('-');
  const year=Number(parts[0]),month=Number(parts[1]),day=Number(parts[2]);
  const clockParts=clock.split(':');
  const hour=Number(clockParts[0]),minute=Number(clockParts[1]);
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot({
    calendarType:'solar',date:{year,month,day},
    time:time==='known'?{known:true,hour,minute}:{known:false},
    sexForTraditionalCalculation:'female',
  },{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  return {snapshot,assessment,scenario:assessment.scenarios[0]!};
}

describe('명하 조후용신 V1',()=>{
  test('10일간 × 12월령 120개 규칙을 보존하고 출처 범위를 분리한다',()=>{
    expect(TIAOHOU_MONTHLY_RULES).toHaveLength(120);
    expect(new Set(TIAOHOU_MONTHLY_RULES.map(r=>r.dayStem+'/'+r.monthBranch)).size).toBe(120);
    expect(TIAOHOU_MONTHLY_RULE_SUMMARY).toMatchObject({
      dayStemCount:10,monthCount:12,ruleCount:120,
      monthlyClauseCount:116,seasonalGeneralCount:1,legacyReuseCount:3,splitRuleCount:5,
    });
    expect(TIAOHOU_MONTHLY_RULES.every(r=>r.section&&r.sourceLines[0]>0&&r.summary.length>0)).toBe(true);
    expect(TIAOHOU_MONTHLY_RULES.filter(r=>r.needs.length===0).length).toBeGreaterThan(0);
  });

  test('신규 대조 명식 130건에서 원국·월령·절기·Claim·Evidence가 일치한다',()=>{
    expect(corpus.count).toBe(130);
    expect(corpus.matrixCount).toBe(120);
    expect(corpus.splitCount).toBe(10);
    expect(new Set(corpus.rows.map(r=>r.date)).size).toBe(130);
    const observed=new Set<string>();
    const statuses=new Set(['low_or_not_required','requirement_confirmed','satisfied','partially_satisfied','insufficient','damaged','rescued','withheld']);
    const routeStates=new Set(['effective','conditional','damaged','hidden_only','absent']);
    for(const fixture of corpus.rows){
      const {snapshot,assessment,scenario}=read(fixture.date);
      const dayPillar=snapshot.pillars.day.status==='resolved'?snapshot.pillars.day.value:undefined;
      const monthPillar=snapshot.pillars.month.status==='resolved'?snapshot.pillars.month.value:undefined;
      expect(dayPillar?.stem.value).toBe(fixture.expectedDayStem);
      expect(monthPillar?.branch.value).toBe(fixture.expectedMonthBranch);
      expect(snapshot.solarTermContext?.previous?.name??null).toBe(fixture.previousTerm);
      expect(assessment.scenarios).toHaveLength(1);
      const u=scenario.tiaohouUse;
      expect(statuses.has(u.status)).toBe(true);
      expect(u.globalAssignmentAuthorized).toBe(false);
      expect(u.researchOnly).toBe(true);
      expect(u.relationCoverage).toMatchObject({branchBreak:'source_scoped_po_sha_only',branchPunishment:'not_authorized',branchHarm:'not_authorized',universalBranchBreak:'not_authorized'});
      expect(u.claim.claimType).toBe('TIAOHOU_CLIMATE_USE');
      expect(u.needClaim.claimType).toBe('CLIMATE_BALANCE_NEED');
      expect(u.claim.methodologyRef.id).toBe('M-CLIMATE-TIAOHOU');
      expect(u.needClaim.upstreamClaimRefs).toEqual([]);
      expect(u.claim.upstreamClaimRefs).toEqual([u.needClaim.claimId]);
      expect(assessment.evidenceIndex[u.needClaim.claimId]).toEqual(u.needIndex);
      expect(assessment.evidenceIndex[u.claim.claimId]).toEqual(u.index);
      expect(u.requirement?.sourceCoverage).toBe(TIAOHOU_MONTHLY_RULE_INDEX[fixture.expectedDayStem as HeavenlyStem][fixture.expectedMonthBranch as EarthlyBranch].coverage);
      expect(scenario.tiaohouMethodComparison.forceSingleWinner).toBe(false);
      expect(scenario.tiaohouMethodComparison.globalPriorityAuthorized).toBe(false);
      observed.add(u.status);
      for(const route of [...u.routes,...u.supporting,...u.blockers]){
        expect(routeStates.has(route.status)).toBe(true);
        if(route.status==='effective'){
          expect(route.visiblePositions.length).toBeGreaterThan(0);
          expect(route.rootPositions.length).toBeGreaterThan(0);
        }
        if(route.status==='hidden_only'){
          expect(route.visiblePositions).toEqual([]);
          expect(route.rootPositions.length).toBeGreaterThan(0);
        }
        if(route.status==='absent'){
          expect(route.visiblePositions).toEqual([]);
          expect(route.rootPositions).toEqual([]);
        }
      }
      if(u.status==='satisfied') {
        expect(u.needs.every(n=>n.state==='effective')).toBe(true);
        expect(u.climateSignals?.excessSignals).toEqual([]);
      }
      if(u.status==='rescued') {
        expect(u.needs.every(n=>n.state==='effective'||n.state==='rescued')).toBe(true);
        expect(u.needs.some(n=>n.state==='rescued')).toBe(true);
      }
      if(fixture.caseType==='term_split'){
        expect(u.requirement?.termPhase).toContain(fixture.splitPhase==='before'?'이전':'이후');
      }
      for(const b of u.branchBreakObservations??[]) expect(b.relationEffectAuthorized).toBe(false);
    }
    expect(observed.size).toBeGreaterThanOrEqual(5);
  }, 30000);

  test('동일 월령의 일간 차이와 동일 일간의 월령 차이를 구별한다',()=>{
    const jiaZi=TIAOHOU_MONTHLY_RULE_INDEX['갑']['자'];
    const yiZi=TIAOHOU_MONTHLY_RULE_INDEX['을']['자'];
    const jiaWu=TIAOHOU_MONTHLY_RULE_INDEX['갑']['오'];
    expect(jiaZi.sourceOrder).not.toEqual(yiZi.sourceOrder);
    expect(jiaZi.needs).not.toEqual(jiaWu.needs);
    expect(jiaZi.sourceOrder).not.toEqual(jiaWu.sourceOrder);
  });

  test('절기 전후 다섯 분기의 후보 순서와 구간을 반영한다',()=>{
    const splitRows=corpus.rows.filter(r=>r.caseType==='term_split');
    expect(splitRows).toHaveLength(10);
    for(const row of splitRows){
      const {scenario}=read(row.date);
      const rule=TIAOHOU_MONTHLY_RULE_INDEX[row.expectedDayStem as HeavenlyStem][row.expectedMonthBranch as EarthlyBranch];
      expect(rule.split).toBeDefined();
      expect(scenario.tiaohouUse.requirement?.termPhase).toContain(row.splitPhase==='before'?'이전':'이후');
      expect(scenario.tiaohouUse.requirement?.sourceOrder).toEqual(
        row.splitPhase==='before'?(rule.split?.beforeOrder??rule.sourceOrder):(rule.split?.afterOrder??rule.sourceOrder),
      );
    }
  });

  test('겨울 갑목은 기존 WINTER_JIA 자산을 세 월령에서 재사용한다',()=>{
    const fixtures=corpus.rows.filter(r=>r.expectedDayStem==='갑'&&['해','자','축'].includes(r.expectedMonthBranch));
    expect(fixtures).toHaveLength(3);
    for(const fixture of fixtures){
      const {scenario}=read(fixture.date);
      const legacy=scenario.usefulRoleSources.climate;
      if(!legacy) throw new Error('Winter Jia legacy source was not supplied.');
      expect(scenario.tiaohouUse.requirement?.sourceCoverage).toBe('legacy_reuse');
      expect(scenario.tiaohouUse.requirement?.sourceOrder).toEqual(legacy.primary);
      expect(scenario.tiaohouUse.requirement?.supporting).toEqual(legacy.supporting);
    }
  });

  test('한 오행이 한 조후 축에는 희신이고 다른 축에는 방해가 될 수 있다',()=>{
    const {scenario}=read('1992-10-15');
    const u=scenario.tiaohouUse;
    expect(u.favorable.some(r=>r.stem==='임')).toBe(true);
    expect(u.unfavorable.some(r=>r.stem==='임')).toBe(true);
    expect(u.status).toBe('partially_satisfied');
    expect(scenario.tiaohouMethodComparison.forceSingleWinner).toBe(false);
  });

  test('일간 자체의 기후 기여를 용신 후보와 분리한다',()=>{
    const {scenario}=read('1980-06-08');
    const u=scenario.tiaohouUse;
    expect(u.dayMasterContributions.length).toBeGreaterThan(0);
    expect(u.routes.some(r=>r.stem===scenario.pillars.day?.stem.value)).toBe(false);
  });

  test('조후와 격국의 동일 오행·상이한 기능 및 서로 다른 오행을 구분한다',()=>{
    const different=read('1950-12-11','known','04:56').scenario;
    const same=read('1973-08-28','known','18:55').scenario;
    expect(different.tiaohouMethodComparison.status).toBe('different_method_outputs_preserved');
    expect(different.tiaohouMethodComparison.climateElements).toContain('화');
    expect(different.tiaohouMethodComparison.gejuElements).toContain('토');
    expect(same.tiaohouMethodComparison.status).toBe('same_element_different_questions');
    expect(same.tiaohouMethodComparison.climateElements).toContain('수');
    expect(same.tiaohouMethodComparison.gejuElements).toContain('수');
    expect(different.tiaohouMethodComparison.forceSingleWinner).toBe(false);
    expect(same.tiaohouMethodComparison.forceSingleWinner).toBe(false);
  });

  test('동일 위치·글자의 격국 손상과 조후 필요가 충돌하면 최종 우선순위를 유보한다',()=>{
    const {scenario}=read('1950-12-11','known','04:56');
    const route=scenario.tiaohouUse.routes.find(r=>r.paths.length>0);
    if(!route) throw new Error('Expected a climate candidate path for the collision fixture.');
    const path=route.paths[0]!;
    const syntheticGeju={...scenario.gejuUse,unfavorable:[{
      position:path.position,component:path.component,stem:route.stem,role:'resource',
    }]} as unknown as typeof scenario.gejuUse;
    const comparison=compareExpertNatalTiaohouMethods(scenario.tiaohouUse,syntheticGeju,scenario.fuyiUse);
    expect(comparison.status).toBe('local_conflict_unresolved');
    expect(comparison.conflicts).toHaveLength(1);
    expect(comparison.forceSingleWinner).toBe(false);
    expect(comparison.globalPriorityAuthorized).toBe(false);
  });

  test('출생 시각 미상은 전체 조후 충족을 확정하지 않는다',()=>{
    const {assessment}=read('1980-06-08','unknown');
    expect(assessment.scenarios.length).toBeGreaterThan(0);
    for(const scenario of assessment.scenarios){
      expect(['satisfied','rescued']).not.toContain(scenario.tiaohouUse.status);
      expect(scenario.tiaohouUse.holds.some(h=>h.includes('미확정'))).toBe(true);
    }
  });

  test('동일 입력 반복 시 조후 Claim과 판독 결과가 결정적으로 유지된다',()=>{
    const first=read('2010-06-24');
    const second=read('2010-06-24');
    expect(first.scenario.tiaohouUse.claim.claimId).toBe(second.scenario.tiaohouUse.claim.claimId);
    expect(first.scenario.tiaohouUse.claim.value).toEqual(second.scenario.tiaohouUse.claim.value);
    expect(first.scenario.tiaohouMethodComparison).toEqual(second.scenario.tiaohouMethodComparison);
  });
});
