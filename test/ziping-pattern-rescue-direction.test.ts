import { describe, it, expect } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildTemporalReadingContext } from '../src/reading/temporal-reading-context.js';
import { buildMonthlyInterpretationFacts } from '../src/reading/monthly-interpretation-facts.js';
import { buildAnnualInterpretationFacts } from '../src/reading/annual-interpretation-facts.js';
import { buildTemporalCompositionConditionalContext } from '../src/preview/temporal-composition-conditional-context.js';
import { buildZipingMonthCommandPrerequisites } from '../src/preview/ziping-month-command-prerequisites.js';
import { buildZipingRescueDirectionReview } from '../src/preview/ziping-pattern-rescue-direction.js';
import { qualifyZipingRescueAgainstR133 } from '../src/preview/ziping-rescue-source-qualification.js';
import type { CanonicalSajuSnapshot } from '../src/contracts/calculation.js';
import type { ReadingRequest } from '../src/contracts/reading.js';

const birth=(year:number,month:number,day:number,sex:'male'|'female'='male')=>
  calculateCanonicalSajuSnapshot({
    calendarType:'solar',date:{year,month,day},time:{known:true,hour:9,minute:30},
    sexForTraditionalCalculation:sex,
  },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
function run(snapshot:CanonicalSajuSnapshot,month=9){
  const request:ReadingRequest={
    requestId:'ziping-rescue-fixture',intent:{domain:'general',temporalScope:'monthly'},
    targetPeriod:{
      scope:'monthly',year:2026,month,timeZone:'Asia/Seoul',
      referenceDateTime:'2026-09-03T13:00:00Z',resolution:'relative_current',
    },
  };
  const monthlyContext=buildTemporalReadingContext(request);
  if(monthlyContext?.scope!=='monthly')throw new Error('monthly fixture');
  const annualRequest:ReadingRequest={
    ...request,intent:{domain:'general',temporalScope:'annual'},
    targetPeriod:{scope:'annual',year:2026,timeZone:'Asia/Seoul',
      referenceDateTime:'2026-09-03T13:00:00Z',resolution:'relative_current'},
  };
  const annualContext=buildTemporalReadingContext(annualRequest);
  if(annualContext?.scope!=='annual')throw new Error('annual fixture');
  const monthFacts=buildMonthlyInterpretationFacts(snapshot,monthlyContext);
  const annualFacts=buildAnnualInterpretationFacts(snapshot,annualContext);
  const composed=buildTemporalCompositionConditionalContext(snapshot,annualFacts,monthFacts);
  const monthCommand=buildZipingMonthCommandPrerequisites(snapshot);
  return {snapshot,monthCommand,annualFacts,monthFacts,composed,
    result:buildZipingRescueDirectionReview(snapshot,monthCommand,annualFacts,monthFacts,composed)};
}
describe('classical rescue clauses joined to canonical 10-year Dayun, without false success',()=>{
  it('preserves chart, period and source while withholding global pattern settlement',()=>{
    const {result,composed}=run(birth(1996,1,9));
    expect(result.snapshotId).toBe(composed.snapshotId);
    expect(result.periods).toHaveLength(composed.slices.length);
    expect(result.periods.length).toBeGreaterThanOrEqual(2);
    for(let i=0;i<result.periods.length;i++){
      const period=result.periods[i]!;
      expect(period.startsAt).toBe(composed.slices[i]!.startsAt);
      expect(period.endsAtExclusive).toBe(composed.slices[i]!.endsAtExclusive);
      expect(period.dayunStatus).toBe(composed.slices[i]!.dayunStatus);
      expect(period.annualMonthlyExtensionAuthorized).toBe(false);
      for(const condition of period.dayunConditionalCases){
        expect(condition.effectiveFortuneAuthorized).toBe(false);
        expect(condition.factPaths).toContain('luckCycle.value.pillars');
      }
    }
    expect(result.monthCommandPatternConfirmed).toBe(false);
    expect(result.allChartSuccessFailureResolved).toBe(false);
    expect(result.mayIssueT8T9Claim).toBe(false);
    expect(result.mayPublish).toBe(false);
    const qualifier=qualifyZipingRescueAgainstR133(run(birth(1996,1,9)).snapshot,
      result,composed);
    expect(qualifier.t8T9ClaimAuthority).toBe(false);
    expect(qualifier.natalCases.length).toBe(result.candidates.length);
    expect(qualifier.periodGates.length).toBe(result.periods.reduce(
      (total,p)=>total+p.dayunConditionalCases.length,0));
    expect(qualifier.groupedDayunCorrespondences.reduce((n,g)=>
      n+g.observedMonthSlices.length,0)).toBe(qualifier.sourceConditionCorrespondenceIntervals);
    expect(qualifier.groupedDayunCorrespondences.every(g=>
      !g.settlementAndFortuneEstablished && !g.annualMonthlyMeaningAuthorized)).toBe(true);
  });
  it('replays a source-compatible canonical chart with seal / wealth / rob operands',()=>{
    const chart=calculateCanonicalSajuSnapshot({
      calendarType:'solar',date:{year:1950,month:6,day:23},
      time:{known:true,hour:7,minute:11},
      sexForTraditionalCalculation:'unspecified',
    },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
    const {result}=run(chart);
    const candidate=result.candidates.find(c=>c.caseId==='SEAL_WEALTH_ROB');
    expect(candidate?.stage).toBe('rescue_operands_visible');
    expect(candidate?.interferingPillars).toContain('month');
    expect(candidate?.protectingPillars).toContain('hour');
    expect(candidate?.effectiveProtectionConfirmed).toBe(false);
    expect(result.classicalConditionalReadingAvailable).toBe(true);
    expect(result.mayIssueT8T9Claim).toBe(false);
    const joined=run(chart);
    const qualified=qualifyZipingRescueAgainstR133(chart,joined.result,joined.composed);
    const seal=qualified.natalCases.find(c=>c.caseId==='SEAL_WEALTH_ROB');
    expect(seal?.sourceCaseId).toBe('R133-C10-SEAL-WEALTH-ROBBERY-RESCUE');
    expect(seal?.sourceClause).toContain('印逢財');
    expect(seal?.localRescueEffectEstablished).toBe(false);
    expect(seal?.canonicalOperandFunctionObservations.map(o=>o.pillar))
      .toEqual(['month','hour']);
    expect(seal?.canonicalOperandFunctionObservations.every(o=>
      o.actualClassicalRescueEffectAuthorized===false)).toBe(true);
    expect(qualified.settledCrossLayerDirectionAuthorized).toBe(false);
  });
  it('replays a documented source-protective ten-year segment, not an annual forecast',()=>{
    const reviews=(['male','female'] as const).map(sex=>{
      const chart=calculateCanonicalSajuSnapshot({
        calendarType:'solar',date:{year:1990,month:6,day:13},
        time:{known:true,hour:2,minute:8},
        sexForTraditionalCalculation:sex,
      },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
      return run(chart).result;
    });
    const sourceHits=reviews.flatMap(review=>review.periods.flatMap(p=>
      p.dayunConditionalCases.filter(c=>
        c.direction==='source_describes_protective_dayun_if_premises_hold')));
    expect(sourceHits.length).toBeGreaterThan(0);
    for(const hit of sourceHits){
      expect(hit.caseId).toBe('SEAL_WEALTH_ROB');
      expect(hit.effectiveFortuneAuthorized).toBe(false);
    }
    expect(reviews.every(r=>!r.annualMonthlyExtensionAuthorized && !r.mayIssueT8T9Claim))
      .toBe(true);
    const observed=(['male','female'] as const).map(sex=>{
      const chart=calculateCanonicalSajuSnapshot({
        calendarType:'solar',date:{year:1990,month:6,day:13},
        time:{known:true,hour:2,minute:8},sexForTraditionalCalculation:sex,
      },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
      const calc=run(chart);
      return qualifyZipingRescueAgainstR133(chart,calc.result,calc.composed);
    });
    const grouped=observed.flatMap(x=>x.groupedDayunCorrespondences);
    expect(grouped.length).toBeGreaterThan(0);
    expect(grouped.some(x=>x.observedMonthSlices.length>=2)).toBe(true);
    expect(grouped.some(x=>x.competingNatalSourceIds.includes(
      'R133-C12-SEAL-KILL-GENERATION-WEALTH-CONTAMINATION'))).toBe(true);
    expect(grouped.every(x=>!x.settlementAndFortuneEstablished &&
      !x.annualMonthlyMeaningAuthorized)).toBe(true);
    const failureConditions=grouped.flatMap(g=>g.sealFormationFailureAntecedents)
      .filter(c=>c.sourceId==='R024:strong-body-heavy-seal-exposes-kill');
    expect(failureConditions.length).toBeGreaterThan(0);
    expect(failureConditions.every(c=>c.sourceRole==='FAILURE' &&
      c.observedOperands.some(o=>o.key==='daymaster_strong' &&
        o.state==='needs_method') &&
      !c.canAssertThisSourceClauseAsActualFormationOrFailure)).toBe(true);
  });
  it('joins adopted T0 stem-settlement constraints without inventing classical rescue success',()=>{
    const chart=calculateCanonicalSajuSnapshot({
      calendarType:'solar',date:{year:1953,month:6,day:27},
      time:{known:true,hour:6,minute:17},
      sexForTraditionalCalculation:'unspecified',
    },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
    const context=run(chart);
    const review=qualifyZipingRescueAgainstR133(chart,context.result,context.composed);
    const candidate=review.natalCases.find(c=>c.caseId==='SEAL_WEALTH_ROB');
    const affected=candidate?.canonicalOperandFunctionObservations;
    expect(affected?.some(x=>x.pillar==='year' && x.status==='canonically_impaired')).toBe(true);
    expect(affected?.some(x=>x.pillar==='month' && x.status==='canonically_constrained')).toBe(true);
    expect(affected?.every(x=>!x.actualClassicalRescueEffectAuthorized)).toBe(true);
    expect(review.t8T9ClaimAuthority).toBe(false);
  });
  it('withholds when month command evidence is unavailable',()=>{
    const chart=birth(1996,1,9);
    const inputs=run(chart);
    const missing={...inputs.monthCommand,status:'prerequisites_incomplete' as const};
    const result=buildZipingRescueDirectionReview(chart,missing,
      inputs.annualFacts,inputs.monthFacts,inputs.composed);
    expect(result.candidates).toHaveLength(0);
    expect(result.unresolved).toContain('월령 또는 가시 천간·십신의 정본 증거 불충분');
  });
  it('does not join different monthly periods or conflicting Dayun contexts',()=>{
    const {snapshot,monthCommand,annualFacts,monthFacts,composed}=run(birth(1996,1,9));
    expect(()=>buildZipingRescueDirectionReview(snapshot,monthCommand,
      annualFacts,monthFacts,{...composed,targetYear:2025})).toThrow('same-chart');
    expect(()=>buildZipingRescueDirectionReview(snapshot,monthCommand,
      annualFacts,monthFacts,{...composed,slices:composed.slices.map((item,i)=>
        i?item:{...item,dayunBranch:'자' as const})})).toThrow('dayun branch');
  });
  it('does not promote conflict into positive school evidence',()=>{
    const {snapshot,monthCommand,annualFacts,monthFacts,composed}=run(birth(1996,1,9));
    const result=buildZipingRescueDirectionReview(snapshot,
      {...monthCommand,status:'canonical_conflict'},
      annualFacts,monthFacts,composed);
    expect(result.candidates).toHaveLength(0);
    expect(result.prerequisiteStatus).toBe('canonical_conflict');
    expect(result.mayIssueT8T9Claim).toBe(false);
  });
});
