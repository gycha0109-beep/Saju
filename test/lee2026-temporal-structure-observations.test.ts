import { describe, expect, it } from 'vitest';
import type {
  CanonicalSajuSnapshot, HeavenlyStem, EarthlyBranch,
} from '../src/contracts/calculation.js';
import type { CompositionRelation } from
  '../src/preview/temporal-composition-conditional-context.js';
import {
  buildLee2026NatalStructureObservation, findLee2026BranchOverlaps,
} from '../src/preview/lee2026-temporal-structure-observations.js';

type Stem=HeavenlyStem;
type Branch=EarthlyBranch;
const pillar=(stem:Stem,branch:Branch)=>({
  status:'resolved' as const,
  value:{stem:{value:stem},branch:{value:branch}},
});
const resolved=(value:readonly Stem[])=>({status:'resolved' as const,value});
function chart(
  stems:readonly [Stem,Stem,Stem,Stem],
  missingHour=false,
):CanonicalSajuSnapshot {
  const slots={
    year:pillar(stems[0],'묘'),
    month:pillar(stems[1],'유'),
    day:pillar(stems[2],'진'),
    hour:missingHour ? {status:'unavailable' as const,reasonCode:'birth-hour-unknown'}:
      pillar(stems[3],'사'),
  };
  return {
    pillars:slots,
    derivedFacts:{
      hiddenStems:{
        year:resolved(['을']),
        month:resolved(['신']),
        day:resolved(['을','무','계']),
        hour:missingHour ? {status:'unavailable',reasonCode:'birth-hour-unknown'}:
          resolved(['병','무','경']),
      },
    },
  } as unknown as CanonicalSajuSnapshot;
}

const annual={layer:'annual' as const,pillar:null,branch:'오' as const};
const clash={layer:'natal' as const,pillar:'year' as const,branch:'자' as const};
const combo={layer:'dayun' as const,pillar:null,branch:'미' as const};
function relation(
  kind:CompositionRelation['kind'],
  right:CompositionRelation['right'],
):CompositionRelation{
  return {
    kind,left:annual,right,
    sourceIds:['EXISTING_CLASSICAL_BRANCH_PAIR'],
    structuralMatchOnly:true,
    transformationEstablished:false,
    relativeStrengthEstablished:false,
    eventPredictionAuthorized:false,
  };
}

describe('Lee 2026 direct conditions translated to structural facts only',()=>{
  it('observes the same competing stem, intervening pillars, and hidden membership without declaring 合化 or 通根',()=>{
    const report=buildLee2026NatalStructureObservation(chart(['을','경','을','신']));
    expect(report.natalStemCandidates).toHaveLength(2);
    expect(report.natalUnavailablePillars).toEqual([]);
    const item=report.natalStemCandidates[0]!;
    expect(item.participants.map(x=>[x.pillar,x.stem])).toEqual([['year','을'],['month','경']]);
    expect(item.sameStemCompetingPillars).toContain('day');
    expect(item.interveningPillars).toEqual([]);
    expect(item.hiddenStemMembership.some(root=>
      root.stemPillar==='year' && root.branchPillar==='year' && root.hiddenStem==='을')).toBe(true);
    expect(item.hiddenStemMembership.some(root=>
      root.stemPillar==='month' && root.branchPillar==='hour' && root.hiddenStem==='경')).toBe(true);
    expect(item.transformationEstablished).toBe(false);
    expect(item.effectiveRootEstablished).toBe(false);
    expect(item.competitionEffectEstablished).toBe(false);
    expect(report.combinationEstablishmentMethodQualified).toBe(false);
    expect(report.rootEffectMethodQualified).toBe(false);
    expect(report.annualMonthlySemanticAuthority).toBe(false);
  });

  it('distinguishes a remote natal stem pair from a formed combination',()=>{
    const report=buildLee2026NatalStructureObservation(chart(['을','정','무','경']));
    const hit=report.natalStemCandidates.find(item=>
      item.participants[0].stem==='을' && item.participants[1].stem==='경');
    expect(hit?.interveningPillars).toEqual(['month','day']);
    expect(hit?.status).toBe('pair_observed_transformation_unresolved');
    expect(hit?.distanceEffectEstablished).toBe(false);
  });

  it('does not infer negative proof from no candidate in an unresolved natal chart',()=>{
    const report=buildLee2026NatalStructureObservation(chart(['갑','병','정','무'],true));
    expect(report.natalStemCandidates).toHaveLength(0);
    expect(report.natalUnavailablePillars).toContain('hour');
    expect(report.hiddenStemUnavailablePillars).toContain('hour');
    expect(report.combinationEstablishmentMethodQualified).toBe(false);
  });

  it('reports exact simultaneous clash and six-combination with no winner or accident forecast',()=>{
    const result=findLee2026BranchOverlaps([
      relation('branch_clash',clash),
      relation('branch_six_combination',combo),
    ]);
    expect(result).toHaveLength(1);
    expect(result[0]?.participant).toEqual(annual);
    expect(result[0]?.clashWith).toEqual([clash]);
    expect(result[0]?.sixCombinationWith).toEqual([combo]);
    expect(result[0]?.status).toBe('both_structurally_observed_no_precedence');
    expect(result[0]?.combinationNeutralizesClashEstablished).toBe(false);
    expect(result[0]?.clashCancelsCombinationEstablished).toBe(false);
    expect(result[0]?.resultOrEventEstablished).toBe(false);
    expect(findLee2026BranchOverlaps([relation('branch_clash',clash)])).toHaveLength(0);
    expect(findLee2026BranchOverlaps([relation('branch_six_combination',combo)]))
      .toHaveLength(0);
    expect(findLee2026BranchOverlaps([
      relation('branch_six_combination',combo),
      relation('branch_clash',clash),
    ])).toEqual(result);
  });

  it('rejects relations that already claim a transformation or life outcome',()=>{
    const valid=relation('branch_six_combination',combo);
    expect(()=>findLee2026BranchOverlaps([{...valid,transformationEstablished:true as never}]))
      .toThrow('source-only structural relations');
    expect(()=>findLee2026BranchOverlaps([{...valid,eventPredictionAuthorized:true as never}]))
      .toThrow('source-only structural relations');
  });
});
