import { describe,expect,it } from 'vitest';
import type { CanonicalSajuSnapshot,HeavenlyStem } from '../src/contracts/calculation.js';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { buildZipingExactYinTransparencyReview } from '../src/preview/ziping-exact-yin-transparency.js';

const pillar=(stem:HeavenlyStem,branch:'인'|'자')=>({
  status:'resolved' as const,value:{stem:{value:stem},branch:{value:branch}},
});
function fixture(stems:readonly [HeavenlyStem,HeavenlyStem,HeavenlyStem,HeavenlyStem]):CanonicalSajuSnapshot {
  return {
    pillars:{
      year:pillar(stems[0],'자'),month:pillar(stems[1],'인'),
      day:pillar(stems[2],'자'),hour:pillar(stems[3],'자'),
    },
    derivedFacts:{hiddenStems:{
      month:{status:'resolved',value:getHiddenStemMembership('인')},
    }},
  } as unknown as CanonicalSajuSnapshot;
}
describe('source-only 寅 month role replay (existing R131/R160 evidence)',()=>{
  it('replays 不透甲而透丙 without promoting a selected Yongshin or pattern',()=>{
    const q=buildZipingExactYinTransparencyReview(fixture(['무','병','정','계']));
    expect(q.status).toBe('bing_substitution_antecedent_matched');
    expect(q.exactBingSubstitutionAntecedentMatched).toBe(true);
    expect(q.observedActor).toBe('병');
    expect(q.observedVisibleJiaPillars).toHaveLength(0);
    expect(q.observedVisibleBingPillars).toEqual(['month']);
    expect(q.sources.substitutionAnchor).toContain('不透甲而透丙');
    expect(q.actualYongshinEstablished).toBe(false);
    expect(q.natalPatternEstablished).toBe(false);
    expect(q.mayIssueT8T9Claim).toBe(false);
  });
  it('does not replay the 丙 substitution with any 甲 visible in non-day stems',()=>{
    const q=buildZipingExactYinTransparencyReview(fixture(['갑','병','정','계']));
    expect(q.status).toBe('jia_primary_transparent');
    expect(q.exactBingSubstitutionAntecedentMatched).toBe(false);
    expect(q.observedActor).toBe('갑');
    expect(q.generalizedMonthSelectorAuthorized).toBe(false);
  });
  it('excludes the day stem from transparent other-pillar observations',()=>{
    const q=buildZipingExactYinTransparencyReview(fixture(['무','병','갑','계']));
    expect(q.status).toBe('bing_substitution_antecedent_matched');
  });
  it('does not treat incomplete hour or wrong month as 甲 absent',()=>{
    const c=fixture(['무','병','정','계']);
    c.pillars.hour={status:'unavailable',reasonCode:'unknown'} as never;
    expect(buildZipingExactYinTransparencyReview(c).status).toBe('canonical_input_incomplete');
    const wrong=fixture(['무','병','정','계']);
    wrong.pillars.month=pillar('병','자') as never;
    expect(buildZipingExactYinTransparencyReview(wrong).status).toBe('not_yin_month');
    expect(buildZipingExactYinTransparencyReview(wrong).observedActor).toBe(null);
  });
  it('rejects a contradictory canonical hidden membership',()=>{
    const c=fixture(['무','병','정','계']);
    c.derivedFacts.hiddenStems!.month={status:'resolved',value:['계']};
    const q=buildZipingExactYinTransparencyReview(c);
    expect(q.status).toBe('canonical_hidden_conflict');
    expect(q.exactBingSubstitutionAntecedentMatched).toBe(false);
  });
});
