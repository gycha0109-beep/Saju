import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildZipingSealKillWealthChainReview } from '../src/preview/ziping-seal-kill-wealth-chain.js';
import { buildZipingSealFormationClauseReview } from '../src/preview/ziping-seal-formation-clause-replay.js';
import type { CanonicalSajuSnapshot } from '../src/contracts/calculation.js';

function chart(year:number,month:number,day:number,hour:number,minute:number){
  return calculateCanonicalSajuSnapshot({
    calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},
    sexForTraditionalCalculation:'male',
  },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:new Date('2026-09-03T13:00:00Z')});
}
describe('R024/R049 exact seal–kill–wealth opposing elemental directions',()=>{
  for(const birth of [
    [1990,6,13,2,8],
    [1997,7,18,11,33],
  ] as const){
    it('replays three directional structural relations for '+birth.join('-'),()=>{
      const snapshot=chart(birth[0],birth[1],birth[2],birth[3],birth[4]);
      const result=buildZipingSealKillWealthChainReview(snapshot);
      expect(result.status).toBe('literal_three_direction_topology_observed');
      expect(result.exposedKillNecessaryConditionSatisfied).toBe(true);
      expect(result.exposedWealthNecessaryConditionSatisfied).toBe(true);
      expect(result.sourceAntecedentVisibleCorrespondenceEstablished).toBe(true);
      expect(result.opposingElementDirectionsSimultaneouslyObserved).toBe(true);
      expect(new Set(result.relations.map(x=>x.relation))).toEqual(new Set([
        'kill_generates_month_hidden_seal',
        'wealth_controls_month_hidden_seal',
        'wealth_generates_visible_kill',
      ]));
      expect(result.relations.filter(x=>x.to.hiddenMembershipOnly).length).toBeGreaterThan(1);
      expect(result.relations.find(x=>x.relation==='wealth_generates_visible_kill')
        ?.originalSourceScope).toBe('canonical_five_element_only');
      expect(result.relations.every(x=>x.effectiveActionEstablished===false &&
        x.sourceFactPaths.length>0)).toBe(true);
      expect(result.monthHiddenSealActors.every(x=>
        x.effectiveMonthCommandOrRootEstablished===false)).toBe(true);
      expect(result.actualGenerationOrDestructionEffectEstablished).toBe(false);
      expect(result.actualSealPatternOrSuccessFailureEstablished).toBe(false);
      expect(result.mayIssueT8T9Claim).toBe(false);
      const r024=buildZipingSealFormationClauseReview(snapshot);
      expect(r024.structuralKillSealWealthChain.status).toBe(result.status);
      expect(r024.clauses.find(x=>x.sourceId===
        'R024:kill-generates-seal-then-wealth-breaks-seal')
        ?.canAssertThisSourceClauseAsActualFormationOrFailure).toBe(false);
    });
  }
  it('removes the literal three-direction source clause when 七煞 is not 透干',()=>{
    const result=buildZipingSealKillWealthChainReview(chart(1993,2,14,5,13));
    expect(result.status).toBe('required_kill_stem_not_exposed');
    expect(result.exposedKillNecessaryConditionSatisfied).toBe(false);
    expect(result.exposedWealthNecessaryConditionSatisfied).toBe(true);
    expect(result.literalClauseRouteExcludedByMissingVisibleStem).toBe(true);
    expect(result.opposingElementDirectionsSimultaneouslyObserved).toBe(false);
    expect(result.actualGenerationOrDestructionEffectEstablished).toBe(false);
  });
  it('fails closed on missing hour rather than declaring a missing 透煞',()=>{
    const source=chart(1990,6,13,2,8);
    const forged=structuredClone(source) as CanonicalSajuSnapshot;
    forged.pillars.hour={status:'unavailable',reasonCode:'test-time-unknown'};
    const result=buildZipingSealKillWealthChainReview(forged);
    expect(result.status).toBe('canonical_input_incomplete');
    expect(result.literalClauseRouteExcludedByMissingVisibleStem).toBe(false);
    expect(result.relations).toHaveLength(0);
  });
  it('does not accept hidden-stem storage tampering as a valid month seal',()=>{
    const source=chart(1990,6,13,2,8);
    const forged=structuredClone(source) as CanonicalSajuSnapshot;
    if(forged.derivedFacts.hiddenStems?.month?.status!=='resolved')throw new Error('fixture');
    forged.derivedFacts.hiddenStems.month.value=['갑'];
    const result=buildZipingSealKillWealthChainReview(forged);
    expect(result.status).toBe('canonical_source_conflict');
    expect(result.relations).toHaveLength(0);
    expect(result.actualSealPatternOrSuccessFailureEstablished).toBe(false);
  });
  it('rejects canonical stem/ten-god mismatch rather than synthesizing source evidence',()=>{
    const source=chart(1997,7,18,11,33);
    const forged=structuredClone(source) as CanonicalSajuSnapshot;
    if(forged.derivedFacts.tenGods.status!=='resolved')throw new Error('fixture');
    forged.derivedFacts.tenGods.value.hour.stem={status:'resolved',value:'비견'};
    const result=buildZipingSealKillWealthChainReview(forged);
    expect(result.status).toBe('canonical_source_conflict');
    expect(result.relations).toHaveLength(0);
    expect(result.sourceAntecedentVisibleCorrespondenceEstablished).toBe(false);
  });
});
