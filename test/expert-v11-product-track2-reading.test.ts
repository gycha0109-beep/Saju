import {describe,it,expect} from 'vitest';
import {overlaps,sameCandidateWindow,reviewProductTrack2} from '../src/reading/expert-v11-product-track2-reading.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';

describe('track2 candidate and scope boundaries',()=>{
 it('does not join distinct candidates or nonoverlapping periods',()=>{
  const window={start:'2026-02-01',endExclusive:'2026-02-10'};
  const rows=[{candidateId:'a',...window},{candidateId:'b',...window},{candidateId:'a',start:'2026-02-10',endExclusive:'2026-02-20'}];
  expect(sameCandidateWindow(rows,'a',window)).toEqual([rows[0]]);
  expect(overlaps(window,rows[2]!)).toBe(false);
 });
 it.each([[1988,6,5,14,30,'female','career.promotion'],[1967,5,27,0,30,'female','career.promotion'],[1979,3,25,13,30,'female','career.promotion'],[1971,1,31,9,30,'male','business.expand'],[1943,2,11,19,30,'female','business.expand'],[2025,3,15,10,30,'male','business.expand']] as const)('actual target %# keeps whole capacity unconfirmed',(year,month,day,hour,minute,sex,chapter)=>{
  const p=prepareExpertReading('track2-target',{calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex},'2026-02-15T03:00:00.000Z',{startMonth:{year:2026,month:2},monthCount:1});
  const r=reviewProductTrack2(p,chapter);
  expect(r.snapshotId).toBe(p.person.snapshot.snapshotId);
  expect(r.personRef).toBe('track2-target');
  expect(r.functions.length).toBeGreaterThan(0);
  console.info(JSON.stringify({chapter,functions:r.functions.map(f=>({key:f.key,root:f.rootPathKey,state:f.state})),temporal:r.temporalFunctions.length,dependencies:r.temporalFunctions.reduce((a,x)=>a+x.dependencies.length,0),members:r.periods.reduce((a,x)=>a+x.members.filter(m=>m.relative!==null).length,0)}));
  if(year===1988&&chapter==='career.promotion'){
   expect(r.temporalFunctions.some(t=>t.rootEffect==='retained_support'&&t.rootProof.retained.length>0&&t.rootProof.claimIds.length>0)).toBe(true);
  }
  expect(r.wholeCapacityEstablished).toBe(false);
  expect(r.productReleaseAuthorized).toBe(false);
  expect(r.eventPredictionAuthorized).toBe(false);
  for(const period of r.periods)for(const member of period.members)if(member.relative){
   expect(member.relative.key).toBe(member.node?.id);
   expect(member.relative.frameId).toBe(period.frameId);
   expect(member.relative.start).toBe(period.start);
   expect(member.relative.endExclusive).toBe(period.endExclusive);
   expect(member.relative.scope).toBe(period.scope);
  }
 });
 it('keeps unknown birth time from producing confirmed expansion',()=>{
  const p=prepareExpertReading('track2-unknown',{calendarType:'solar',date:{year:1988,month:6,day:5},time:{known:false},sexForTraditionalCalculation:'unspecified'},'2026-02-15T03:00:00.000Z',{startMonth:{year:2026,month:2},monthCount:1});
  const r=reviewProductTrack2(p,'business.expand');
  expect(r.meaningState).toBe('withheld');
  expect(r.wholeCapacityEstablished).toBe(false);
 });
});
