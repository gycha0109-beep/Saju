import { describe,expect,it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalChronology } from '../src/reading/expert-temporal-chronology.js';
import { contentId } from '../src/reading/expert-temporal-final-relations.js';

const referenceDateTime='2026-12-01T00:00:00.000Z';
const now=new Date(referenceDateTime);
const birthInput={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'} as const;

function deepFreeze<T>(value:T,seen=new WeakSet<object>()):T{
  if(value===null||typeof value!=='object'||seen.has(value))return value;
  seen.add(value);
  for(const child of Object.values(value))deepFreeze(child,seen);
  return Object.freeze(value);
}

const snapshot=deepFreeze(calculateCanonicalSajuSnapshot(birthInput,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now}));
const assessment=deepFreeze(buildExpertNatalResearchAssessment(snapshot,{now}));
const startMonth={year:2026,month:12};
const kstMonthStart=(offset:number)=>new Date(Date.UTC(startMonth.year,startMonth.month-1+offset,1)-9*60*60*1000).toISOString();

function assertCompleteResult(result:ReturnType<typeof buildExpertTemporalChronology>,monthCount:number){
  const scenario=result.scenarios[0]!;
  expect(result.request.start).toBe(kstMonthStart(0));
  expect(result.request.endExclusive).toBe(kstMonthStart(monthCount));
  expect(scenario.frames.length).toBeGreaterThanOrEqual(monthCount);
  expect(scenario.frames[0]?.start).toBe(result.request.start);
  expect(scenario.frames.at(-1)?.endExclusive).toBe(result.request.endExclusive);
  expect(scenario.frames.every((frame,index)=>index===0||scenario.frames[index-1]?.endExclusive===frame.start)).toBe(true);
  expect(scenario.transitions).toHaveLength(Math.max(0,scenario.frames.length-1));
  expect(scenario.unresolvedUpstreamClaimIds).toEqual([]);
  expect(scenario.claim.claimId.length).toBeGreaterThan(0);
  expect(scenario.index.claimId).toBe(scenario.claim.claimId);
  expect(scenario.index.upstreamClaimRefs).toEqual(scenario.claim.upstreamClaimRefs);
  const claimValue=scenario.claim.value as {request:typeof result.request;frames:typeof scenario.frames;parentFrames:typeof scenario.parentFrames;periodSummaries:typeof scenario.periodSummaries;upstreamClaimIds:typeof scenario.upstreamClaimIds};
  expect(claimValue.request).toEqual(result.request);
  expect(claimValue.frames).toEqual(scenario.frames);
  expect(claimValue.parentFrames).toEqual(scenario.parentFrames);
  expect(claimValue.periodSummaries).toEqual(scenario.periodSummaries);
  expect(claimValue.upstreamClaimIds).toEqual(scenario.upstreamClaimIds);

  const claims=new Map(scenario.upstreamClaims.map(claim=>[claim.claimId,claim]));
  const evidence=new Map(scenario.upstreamEvidence.map(item=>[item.claimId,item]));
  expect(scenario.claim.upstreamClaimRefs).toEqual(scenario.upstreamClaimIds);
  for(const id of scenario.claim.upstreamClaimRefs){
    expect(claims.has(id)).toBe(true);
    expect(evidence.has(id)).toBe(true);
  }
  for(const claim of scenario.upstreamClaims){
    for(const id of claim.upstreamClaimRefs){
      expect(claims.has(id)).toBe(true);
      expect(evidence.has(id)).toBe(true);
    }
  }
  for(const frame of [...scenario.frames,...scenario.parentFrames]){
    for(const record of frame.records){
      for(const id of record.claimIds){
        expect(claims.has(id)).toBe(true);
        expect(evidence.has(id)).toBe(true);
      }
    }
  }
  return scenario;
}

describe('120개월 장기 시계열 Claim·Evidence 보존 회귀',()=>{
  it('12·24·60·120개월 결과를 끝까지 생성하고 공통 기간의 판정·근거를 동일하게 보존한다',()=>{
    let baseline:{
      frames:ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['frames'];
      parentFrames:ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['parentFrames'];
      overlays:ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['overlays'];
      calendarEvidence:ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['calendarEvidence'];
      claims:Map<string,ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['upstreamClaims'][number]>;
      evidence:Map<string,ReturnType<typeof buildExpertTemporalChronology>['scenarios'][number]['upstreamEvidence'][number]>;
    }|undefined;

    for(const monthCount of [12,24,60,120]){
      const result=buildExpertTemporalChronology({snapshot,assessment,startMonth,monthCount,referenceDateTime});
      const scenario=assertCompleteResult(result,monthCount);
      if(monthCount===12){
        expect(scenario.claim.claimId).toBe(contentId('expert_temporal_chronology',{
          snapshotId:scenario.claim.snapshotId,
          scenarioRef:scenario.claim.scenarioRef,
          value:scenario.claim.value,
          upstreamClaimRefs:scenario.claim.upstreamClaimRefs,
        }));
        baseline={
          frames:scenario.frames,
          parentFrames:scenario.parentFrames,
          overlays:scenario.overlays,
          calendarEvidence:scenario.calendarEvidence,
          claims:new Map(scenario.upstreamClaims.map(claim=>[claim.claimId,claim])),
          evidence:new Map(scenario.upstreamEvidence.map(item=>[item.claimId,item])),
        };
        continue;
      }
      const frameById=new Map(scenario.frames.map(frame=>[frame.id,frame]));
      const parentById=new Map(scenario.parentFrames.map(frame=>[frame.id,frame]));
      const overlayById=new Map(scenario.overlays.map(item=>[item.frameId+'|'+item.parentId,item]));
      const calendarByTime=new Map(scenario.calendarEvidence.map(item=>[item.at,item]));
      const claimById=new Map(scenario.upstreamClaims.map(claim=>[claim.claimId,claim]));
      const evidenceById=new Map(scenario.upstreamEvidence.map(item=>[item.claimId,item]));
      for(const frame of baseline!.frames)expect(frameById.get(frame.id)).toEqual(frame);
      for(const frame of baseline!.parentFrames)expect(parentById.get(frame.id)).toEqual(frame);
      for(const item of baseline!.overlays)expect(overlayById.get(item.frameId+'|'+item.parentId)).toEqual(item);
      for(const item of baseline!.calendarEvidence)expect(calendarByTime.get(item.at)).toEqual(item);
      for(const [id,claim] of baseline!.claims)expect(claimById.get(id)).toEqual(claim);
      for(const [id,item] of baseline!.evidence)expect(evidenceById.get(id)).toEqual(item);
    }
  },300_000);
  it('기존 84개 합성 명식 집합의 고정 대표 명식에서도 120개월 Claim·Evidence를 끝까지 보존한다',()=>{
    let seed=0x6d831201;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const year=2000+Math.floor(random()*10);
    const month=1+Math.floor(random()*12);
    const syntheticBirth={
      calendarType:'solar' as const,
      date:{year,month,day:1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate())},
      time:{known:true as const,hour:Math.floor(random()*24),minute:30},
      sexForTraditionalCalculation:random()<.5?'male' as const:'female' as const,
    };
    const syntheticSnapshot=deepFreeze(calculateCanonicalSajuSnapshot(syntheticBirth,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now}));
    const syntheticAssessment=deepFreeze(buildExpertNatalResearchAssessment(syntheticSnapshot,{now}));
    const result=buildExpertTemporalChronology({snapshot:syntheticSnapshot,assessment:syntheticAssessment,startMonth,monthCount:120,referenceDateTime});
    const scenario=assertCompleteResult(result,120);
    expect(scenario.frames.length).toBeGreaterThanOrEqual(120);
    expect(scenario.upstreamClaims.length).toBeGreaterThan(0);
    expect(scenario.upstreamEvidence.length).toBeGreaterThan(0);
  },180_000);
});
