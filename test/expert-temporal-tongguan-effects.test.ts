import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../src/preview/expert-temporal-integrated-yongshin-reading.js';

const now=new Date('2026-12-01T00:00:00Z');
function freeze<T>(value:T,seen=new WeakSet<object>()):T {
  if(value===null||typeof value!=='object'||seen.has(value as object))return value;
  seen.add(value as object);
  for(const child of Object.values(value as Record<string,unknown>))freeze(child,seen);
  return Object.freeze(value);
}
function corpus():BirthInput[] {
  let seed=0x70a62026;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  return Array.from({length:84},()=>{
    const year=1940+Math.floor(random()*20),month=1+Math.floor(random()*12);
    const day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
    return {calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},
      sexForTraditionalCalculation:random()<0.5?'male':'female'};
  });
}

describe('Temporal Tongguan V1 synthetic comparison corpus',()=>{
  it('preserves natal paths and checks 84 distinct charts and independent period claims',()=>{
    const charts=new Set<string>();
    const states:Record<string,number>={};
    const needs:Record<string,number>={};
    const candidateStates:Record<string,number>={};
    const relations:Record<string,number>={};
    let count=0,overlapCount=0,html='';
    for(const input of corpus()){
      const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
      const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
      const natal=assessment.scenarios[0]!;
      const baseline=natal.tongguanUse;
      charts.add(['year','month','day','hour'].map(s=>{
        const p=natal.pillars[s as keyof typeof natal.pillars];
        return p?.stem.value+':'+p?.branch.value;
      }).join('|'));
      const original=JSON.stringify(baseline);
      freeze(snapshot);freeze(assessment);
      const result=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:2026,targetMonth:9,referenceDateTime:'2026-09-03T13:00:00Z'});
      const scenario=result.scenarios[0]!;
      expect(scenario.natalClaims).toContain(baseline.claim);
      expect(JSON.stringify(baseline)).toBe(original);
      const layers=[...scenario.dayun.layers,scenario.annual,...scenario.monthly];
      for(const layer of layers){
        const t=layer.tongguanEffects;
        count++;
        expect(t.layerIds).toEqual([layer.layer.layerId]);
        expect(t.baseline.claimId).toBe(baseline.claim.claimId);
        expect(t.baseline.needClaimId).toBe(baseline.needClaim.claimId);
        expect(t.baseline.status).toBe(baseline.status);
        expect(t.baseline.needStatus).toBe(baseline.needStatus);
        expect(t.natalClaimMutationAuthorized).toBe(false);
        expect(t.yongshinReselected).toBe(false);
        expect(t.productReleaseAuthorized).toBe(false);
        expect(layer.domainObservations.mediation.timeEffects).toBe(t);
        expect(scenario.temporalClaims).toContain(t.claim);
        expect(scenario.temporalEvidence).toContain(t.index);
        expect(t.claim.upstreamClaimRefs).toContain(baseline.claim.claimId);
        expect(t.claim.upstreamClaimRefs).toContain(baseline.needClaim.claimId);
        expect(t.oppositionEffects.map(o=>o.oppositionId)).toEqual(baseline.oppositions.map(o=>o.id));
        for(const o of t.oppositionEffects){
          states[o.state]=(states[o.state]??0)+1;
          needs[o.needChange]=(needs[o.needChange]??0)+1;
          const originalOpposition=baseline.oppositions.find(x=>x.id===o.oppositionId)!;
          expect(o.mediatorElement).toBe(originalOpposition.mediatorElement);
          expect(o.candidates.map(c=>c.candidateId)).toEqual(baseline.candidates.filter(c=>c.oppositionId===o.oppositionId).map(c=>c.id));
          for(const c of o.newCandidates){
            candidateStates[c.state]=(candidateStates[c.state]??0)+1;
            const path=t.temporalPaths.find(p=>p.id===c.pathId)!;
            expect(path.element).toBe(o.mediatorElement);
            expect(c.certainty).toBe('conditional');
            if(path.channel==='hidden_stem'||path.state!=='rooted_season_supported')expect(c.state).toBe('conditional_candidate');
            if(c.state==='formed_candidate'){
              expect(c.anchorSlots.length).toBeGreaterThan(0);
              expect(c.sourceConnection&&c.targetConnection).toBe(true);
              expect(originalOpposition.state).toBe('confirmed');
            }
          }
          if(o.state==='collapse_candidate'){
            const established=o.candidates.filter(c=>c.baselineState==='established');
            expect(established.length).toBeGreaterThan(0);
            expect(established.every(c=>c.state==='damaged')).toBe(true);
          }
        }
        for(const r of t.methodRelationships){
          relations[r.relation]=(relations[r.relation]??0)+1;
          if(r.relation==='actual_opposition')expect(r.actualOppositions.length).toBeGreaterThan(0);
        }
      }
      for(const joint of [...scenario.dayunAnnualInteractions,...scenario.annualMonthlyInteractions,...scenario.timepoints]){
        const t=joint.tongguanEffects;
        if(joint.activeInterval.status!=='overlap'){expect(t).toBeNull();continue;}
        expect(t).not.toBeNull();
        if(!t)continue;
        overlapCount++;
        expect(t.layerIds.length).toBeGreaterThanOrEqual(2);
        expect(t.baseline.claimId).toBe(baseline.claim.claimId);
        expect(scenario.temporalClaims).toContain(t.claim);
        expect(scenario.temporalEvidence).toContain(t.index);
      }
      if(!html)html=renderExpertTemporalIntegratedYongshinHtml(result);
    }
    console.info('TEMPORAL_TONGGUAN_CORPUS',JSON.stringify({charts:charts.size,count,overlapCount,states,needs,candidateStates,relations}));
    expect(charts.size).toBe(84);
    expect(count).toBeGreaterThanOrEqual(168);
    expect(overlapCount).toBeGreaterThan(0);
    expect(candidateStates.conditional_candidate).toBeGreaterThan(0);
    expect(html).toContain('통관용신의 시간별 실제 경로 작용');
    expect(html).toContain('원국 Claim');
    expect(html).toContain('시간별 Claim');
    expect(html).toContain('상품 발급 및 판매 불가');
  },240_000);
});