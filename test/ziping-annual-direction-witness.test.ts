import {describe,it,expect} from 'vitest';
import type {CanonicalSajuSnapshot,HeavenlyStem,EarthlyBranch} from '../src/contracts/calculation.js';
import type {AnnualInterpretationFacts} from '../src/reading/annual-interpretation-facts.js';
import {buildZipingAnnualDirectionReview} from '../src/preview/ziping-annual-direction-witness.js';

const p=(stem:HeavenlyStem,branch:EarthlyBranch)=>({
  status:'resolved' as const,value:{stem:{value:stem},branch:{value:branch}},
});
const sample=(year:[HeavenlyStem,EarthlyBranch],month:[HeavenlyStem,EarthlyBranch],
  day:[HeavenlyStem,EarthlyBranch])=>({
    pillars:{year:p(...year),month:p(...month),day:p(...day),
      hour:p('경','사')},
  }) as unknown as CanonicalSajuSnapshot;
const period=(stem:HeavenlyStem)=>({
  annualPillar:{stem,branch:'오'},
}) as AnnualInterpretationFacts;
const DING=sample(['임','인'],['갑','해'],['정','미']);
const JIA=sample(['무','진'],['신','유'],['갑','오']);
describe('source-conditioned classical direction without personal-year forecast',()=>{
  it('contrasts 丙 helping 丁 and 丁 combining 壬 for the exact classical natal premises',()=>{
    const help=buildZipingAnnualDirectionReview(DING,period('병'));
    const combine=buildZipingAnnualDirectionReview(DING,period('정'));
    expect(help.observationStatus).toBe('matched_classical_example');
    expect(help.witnesses[0]?.direction).toBe('stem_assists_day_master_in_original_example');
    expect(combine.witnesses[0]?.direction).toBe('stem_combines_natal_official_in_original_example');
    expect(help.witnesses[0]?.targetAnnualStem).toBe('병');
    expect(combine.witnesses[0]?.targetAnnualStem).toBe('정');
    expect(help.missingFullNativityAndMethodChecks).toBe(true);
    for(const review of [help,combine]){
      expect(review.generalizedDirectionAuthorized).toBe(false);
      expect(review.eventsOrOutcomesAuthorized).toBe(false);
      expect(review.mayIssueT8T9Claim).toBe(false);
      expect(review.witnesses[0]?.scientificallyValidatedEventPrediction).toBe(false);
    }
  });
  it('requires 徐樂吾 annotated 戊辰辛酉甲 natal coordinates and 癸 stem',()=>{
    const hit=buildZipingAnnualDirectionReview(JIA,period('계'));
    expect(hit.witnesses).toHaveLength(1);
    expect(hit.witnesses[0]?.sourceLayer).toBe('xu_annotated_example');
    expect(hit.witnesses[0]?.direction).toBe('apparently_supportive_stem_combines_natal_resource');
    expect(buildZipingAnnualDirectionReview(JIA,period('임')).witnesses).toHaveLength(0);
    const wrong=sample(['무','진'],['경','유'],['갑','오']);
    expect(buildZipingAnnualDirectionReview(wrong,period('계')).witnesses).toHaveLength(0);
  });
  it('does not infer a school direction from the natal year alone or unknown hour',()=>{
    const wrong=sample(['임','인'],['갑','자'],['정','미']);
    expect(buildZipingAnnualDirectionReview(wrong,period('정')).witnesses).toHaveLength(0);
    const unavailable={...DING,pillars:{...DING.pillars,
      month:{status:'unavailable',reasonCode:'unknown'}}} as unknown as CanonicalSajuSnapshot;
    const review=buildZipingAnnualDirectionReview(unavailable,period('정'));
    expect(review.observationStatus).toBe('natal_prerequisite_incomplete');
    expect(review.witnesses).toHaveLength(0);
  });
});
