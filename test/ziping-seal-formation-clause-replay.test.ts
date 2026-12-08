import { describe,expect,it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildZipingSealFormationClauseReview } from '../src/preview/ziping-seal-formation-clause-replay.js';
import type { CanonicalSajuSnapshot } from '../src/contracts/calculation.js';

function natal(year:number,month:number,day:number,hour:number,minute:number){
  return calculateCanonicalSajuSnapshot({
    calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},
    sexForTraditionalCalculation:'male',
  },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
}
const clause=(r:ReturnType<typeof buildZipingSealFormationClauseReview>,id:string)=>{
  const q=r.clauses.find(c=>c.sourceId==='R024:'+id);
  if(!q)throw new Error('R024 clause missing: '+id);
  return q;
};
describe('R024 success/failure/contamination literal gates, not binary Gyeokguk',()=>{
  it('replays a visible kill in the 1990 source-matched seal chart without claiming 印重/身強',()=>{
    const result=buildZipingSealFormationClauseReview(natal(1990,6,13,2,8));
    expect(result.status).toBe('seal_context_observed');
    const failure=clause(result,'strong-body-heavy-seal-exposes-kill');
    expect(failure.sourceRole).toBe('FAILURE');
    expect(failure.state).toBe('observable_conditions_present_effect_unresolved');
    expect(failure.observedOperands.find(o=>o.key==='exposed_kill')?.state).toBe('observed');
    expect(failure.observedOperands.find(o=>o.key==='daymaster_strong')?.state).toBe('needs_method');
    expect(failure.observedOperands.find(o=>o.key==='seal_heavy')?.state).toBe('needs_method');
    const contamination=clause(result,'kill-generates-seal-then-wealth-breaks-seal');
    expect(contamination.sourceRole).toBe('CONTAMINATION');
    expect(contamination.observedOperands.find(o=>o.key==='exposed_wealth')?.state).toBe('observed');
    expect(contamination.canAssertThisSourceClauseAsActualFormationOrFailure).toBe(false);
    expect(result.formationOrFailureEstablished).toBe(false);
  });
  it('rejects the required 透煞 subcondition in the 1993 chart, not all possible 印格 failures',()=>{
    const result=buildZipingSealFormationClauseReview(natal(1993,2,14,5,13));
    expect(result.status).toBe('seal_context_observed');
    for(const id of ['strong-body-heavy-seal-exposes-kill',
      'kill-generates-seal-then-wealth-breaks-seal']){
      const row=clause(result,id);
      expect(row.state).toBe('literal_required_transparency_absent');
      expect(row.observedOperands.find(o=>o.key==='exposed_kill')?.state)
        .toBe('literal_transparency_absent');
      expect(row.canAssertThisSourceClauseAsActualFormationOrFailure).toBe(false);
    }
    const weakSeal=clause(result,'light-seal-meets-wealth');
    expect(weakSeal.observedOperands.find(o=>o.key==='wealth_encounter')?.state).toBe('observed');
    expect(weakSeal.observedOperands.find(o=>o.key==='seal_light')?.state).toBe('needs_method');
    expect(weakSeal.sourceRole).toBe('FAILURE');
    expect(weakSeal.state).toBe('observable_conditions_present_effect_unresolved');
    expect(result.patternEstablished).toBe(false);
    expect(result.mayIssueT8T9Claim).toBe(false);
  });
  it('does not emit seal-formation clauses outside month seal context',()=>{
    const result=buildZipingSealFormationClauseReview(natal(1996,1,9,9,30));
    expect(result.status).toBe('not_seal_month_context');
    expect(result.clauses).toHaveLength(0);
  });
  it('treats forged canonical ten-god labels as conflicted evidence',()=>{
    const chart=natal(1993,2,14,5,13);
    const copy=structuredClone(chart) as CanonicalSajuSnapshot;
    if(copy.derivedFacts.tenGods.status!=='resolved')throw new Error('fixture');
    copy.derivedFacts.tenGods.value.year.stem={status:'resolved',value:'일간'};
    const result=buildZipingSealFormationClauseReview(copy);
    expect(result.status).toBe('canonical_contradiction');
    expect(result.clauses).toHaveLength(0);
    expect(result.mayIssueT8T9Claim).toBe(false);
  });
  it('retains hidden-stem membership only and never promotes it to effective daymaster roots',()=>{
    const result=buildZipingSealFormationClauseReview(natal(1990,6,13,2,8));
    expect(result.canonicalDaymasterHiddenMembership.length).toBeGreaterThan(0);
    expect(result.canonicalDaymasterHiddenMembership.every(x=>
      x.effectiveRootEstablished===false)).toBe(true);
    expect(result.sourceClauseAsDirectFateClaimAuthorized).toBe(false);
  });
});
