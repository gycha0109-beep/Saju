import { describe, expect, it } from 'vitest';
import type { CanonicalSajuSnapshot, EarthlyBranch, HeavenlyStem, TenGod } from '../src/contracts/calculation.js';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { buildZipingMonthCommandPrerequisites } from '../src/preview/ziping-month-command-prerequisites.js';

const pillar = (stem:HeavenlyStem, branch:EarthlyBranch) =>
  ({status:'resolved' as const,value:{stem:{value:stem},branch:{value:branch}}});
function chart(branch:EarthlyBranch, label:TenGod, hidden?:readonly HeavenlyStem[]):CanonicalSajuSnapshot {
  return {
    pillars:{
      year:pillar('갑','인'),month:pillar('신',branch),
      day:pillar('정','묘'),hour:pillar('계','해'),
    },
    derivedFacts:{
      tenGods:{status:'resolved',value:{
        year:{},month:{branch:{status:'resolved',value:label}},day:{},hour:{},
      }},
      hiddenStems:{
        year:{status:'resolved',value:getHiddenStemMembership('인')},
        month:{status:'resolved',value:hidden ?? getHiddenStemMembership(branch)},
        day:{status:'resolved',value:getHiddenStemMembership('묘')},
        hour:{status:'resolved',value:getHiddenStemMembership('해')},
      },
    },
  } as unknown as CanonicalSajuSnapshot;
}

describe('Ziping monthly command prerequisites are not settled 格局',()=>{
  it('reuses canonical month, branch Ten-God and raw hidden members; never chooses principal Qi',()=>{
    const result=buildZipingMonthCommandPrerequisites(chart('유','편재'));
    expect(result.status).toBe('prerequisites_observed');
    expect(result.monthBranch).toBe('유');
    expect(result.monthBranchTenGod).toBe('편재');
    expect(result.hiddenStemCandidates.map(item=>item.stem)).toEqual(['신']);
    expect(result.hiddenStemCandidates[0]?.visibleAt).toEqual(['month']);
    expect(result.hiddenStemCandidates[0]?.sourcePaths).toContain('pillars.month.value.stem.value');
    expect(result.patternEstablished).toBe(false);
    expect(result.monthCommandUsefulDeityEstablished).toBe(false);
    expect(result.successFailureRescueEstablished).toBe(false);
    expect(result.mayIssueT8T9Claim).toBe(false);
  });
  it('marks month peer exception without inventing a substitute useful deity',()=>{
    const result=buildZipingMonthCommandPrerequisites(chart('인','비견'));
    expect(result.monthPeerExceptionRequiresOtherPillars).toBe(true);
    expect(result.patternEstablished).toBe(false);
    expect(result.temporalDirectionAuthorized).toBe(false);
  });
  it('does not treat missing month as zero hidden stems or an affirmative pattern',()=>{
    const c=chart('유','편재');
    c.pillars.month={status:'unavailable',reasonCode:'unknown'} as never;
    const result=buildZipingMonthCommandPrerequisites(c);
    expect(result.status).toBe('prerequisites_incomplete');
    expect(result.unresolved).toContain('원국 월지 미확정');
    expect(result.hiddenStemCandidates).toHaveLength(0);
    expect(result.patternEstablished).toBe(false);
  });
  it('detects a contradictory canonical hidden-stem record instead of laundering it',()=>{
    const result=buildZipingMonthCommandPrerequisites(chart('유','편재',['계']));
    expect(result.status).toBe('canonical_conflict');
    expect(result.hiddenStemCandidates).toHaveLength(0);
    expect(result.mayPublish).toBe(false);
  });
});
