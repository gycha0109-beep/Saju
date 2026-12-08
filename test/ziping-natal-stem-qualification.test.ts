import { describe,expect,it } from 'vitest';
import type { CanonicalSajuSnapshot, HeavenlyStem } from '../src/contracts/calculation.js';
import { buildLee2026NatalStructureObservation } from
  '../src/preview/lee2026-temporal-structure-observations.js';
import { buildZipingNatalStemQualification } from
  '../src/preview/ziping-natal-stem-qualification.js';

type Stem = HeavenlyStem;
const filled=(value:Stem)=>({status:'resolved' as const,value:{stem:{value},branch:{value:'자'}}});
const hidden=(values:readonly Stem[])=>({status:'resolved' as const,value:values});
function specimen(
  stems:readonly [Stem,Stem,Stem,Stem],
  missing?:'month'|'day'|'hour',
):CanonicalSajuSnapshot {
  const slot=(name:'year'|'month'|'day'|'hour',value:Stem)=>
    missing===name?{status:'unavailable' as const,reasonCode:'not-known'}:filled(value);
  return {
    pillars:{
      year:slot('year',stems[0]),month:slot('month',stems[1]),
      day:slot('day',stems[2]),hour:slot('hour',stems[3]),
    },
    derivedFacts:{hiddenStems:{
      year:hidden(['갑']),month: hidden(['기']),
      day: missing==='day'?{status:'unavailable',reasonCode:'not-known'}:hidden(['정']),
      hour:missing==='hour'?{status:'unavailable',reasonCode:'not-known'}:hidden(['계']),
    }},
  } as unknown as CanonicalSajuSnapshot;
}
const review=(chart:CanonicalSajuSnapshot)=>
  buildZipingNatalStemQualification(chart,buildLee2026NatalStructureObservation(chart));

describe('ZiPing classical school-only negative witness for 合而不合',()=>{
  it('matches the original 甲–庚–己 intervening case, not a general transformation verdict',()=>{
    const r=review(specimen(['갑','경','기','병']));
    const found=r.qualifications.find(q=>q.participantStems.join(',')==='갑,기');
    expect(found?.disposition).toBe('explicit_ajiaji_intervening_geng_obstruction');
    expect(found?.observedInterveningGengPillars).toEqual(['month']);
    expect(found?.exactSourceNegativeConditionMatched).toBe(true);
    expect(found?.evidencePaths).toContain('pillars.month.value.stem.value');
    expect(found?.transformationQualified).toBe(false);
    expect(found?.rootEffectQualified).toBe(false);
    expect(r.generalizedPositiveCombinationResolverAuthorized).toBe(false);
    expect(r.T8T9InterpretationClaimAuthorized).toBe(false);
  });
  it('does not turn absence of an intervening 庚 into a successful 合/合化',()=>{
    const r=review(specimen(['갑','을','기','병']));
    const found=r.qualifications.find(q=>q.participantStems.join(',')==='갑,기');
    expect(found?.disposition).toBe('no_exact_obstruction_example_observed');
    expect(found?.transformationQualified).toBe(false);
    expect(found?.rawHiddenStemMembershipStatus).toBe('matched');
  });
  it('keeps an unresolved intermediary unresolved rather than treating it as no obstruction',()=>{
    const r=review(specimen(['갑','경','무','기'],'day'));
    const found=r.qualifications.find(q=>q.participantStems.join(',')==='갑,기');
    expect(found?.disposition).toBe('incomplete_intervening_pillar_evidence');
    expect(found?.exactSourceNegativeConditionMatched).toBe(false);
    expect(found?.observedInterveningGengPillars).toContain('month');
  });
  it('marks only the exact 甲 year / 己 hour distance example, without treating distance as a universal failure',()=>{
    const a=review(specimen(['갑','을','병','기']));
    const hit=a.qualifications.find(q=>q.participantStems.join(',')==='갑,기');
    expect(hit?.sourceDescribedJiaYearJiHourDistance).toBe(true);
    expect(hit?.disposition).toBe('no_exact_obstruction_example_observed');
    expect(hit?.transformationQualified).toBe(false);
    const b=review(specimen(['기','을','병','갑']));
    expect(b.qualifications.some(q=>q.sourceDescribedJiaYearJiHourDistance)).toBe(false);
  });
  it('rejects a forged or reordered pairing instead of laundering it into school evidence',()=>{
    const chart=specimen(['갑','경','기','병']);
    const original=buildLee2026NatalStructureObservation(chart);
    const forged={...original,natalStemCandidates:original.natalStemCandidates.map((c,i)=>
      i===0?{...c,participants:[
        {...c.participants[0],stem:'정' as const},c.participants[1],
      ] as typeof c.participants}:c)};
    expect(()=>buildZipingNatalStemQualification(chart,forged))
      .toThrow('forged canonical stem');
    const reorder={...original,natalStemCandidates:original.natalStemCandidates.map((c,i)=>
      i===0?{...c,interveningPillars:[]}:c)};
    expect(()=>buildZipingNatalStemQualification(chart,reorder))
      .toThrow('canonical natal order');
  });
  it('does not claim a positive witness when a required pillar is unavailable',()=>{
    const r=review(specimen(['갑','을','병','기'],'hour'));
    expect(r.qualifications.some(q=>q.exactSourceNegativeConditionMatched)).toBe(false);
    expect(r.qualifications).toHaveLength(0);
    expect(r.mayPublish).toBe(false);
  });
});
