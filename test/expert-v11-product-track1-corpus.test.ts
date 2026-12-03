import {describe,it,expect} from 'vitest';
import {writeFileSync,mkdirSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading,EXPERT_CHAPTER_REGISTRY} from '../src/reading/expert-reading-registry.js';
import {reviewExpertV11ProductTrack1,TRACK1_CHAPTERS} from '../src/reading/expert-v11-product-track1-review.js';
const reference='2026-02-15T03:00:00.000Z',period={startMonth:{year:2026,month:2},monthCount:1};
const dir='.cache/track1-20261203';
type Review=ReturnType<typeof reviewExpertV11ProductTrack1>;
type State=Review['findings'][number]['state'];
const states=['established','limited','not_established','withheld'] as const;
const blank=()=>({established:0,limited:0,not_established:0,withheld:0});
describe('트랙 1 실제 달력 감사',()=>{
 it('고정 시드 84명식 및 4챕터의 근거·상태 분포·예시를 보존한다',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>();
  const totals=Object.fromEntries(TRACK1_CHAPTERS.map(id=>[id,blank()])) as Record<string,ReturnType<typeof blank>>;
  const rules:Record<string,Record<string,ReturnType<typeof blank>>>={};
  const examples:Record<string,Partial<Record<State,unknown>>>={};
  const rows:unknown[]=[],signatures:Record<string,Set<string>>={};
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const p=prepareExpertReading('corpus',birth,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const before=[p.person.snapshot.calculationHash,p.person.assessment.scenarios[0]!.integratedYongshin.claim.claimId,...(p.person.chronology?.scenarios.map(c=>c.claim.claimId)??[])];
   const rr=TRACK1_CHAPTERS.map(id=>reviewExpertV11ProductTrack1(p,id));
   const compact=rr.map(r=>{
    const id=r.chapterId;rules[id]??={};examples[id]??={};signatures[id]??=new Set();
    signatures[id].add(r.findings.map(f=>f.id+':'+f.state).join('|'));
    const originals=new Set([...p.context.evidenceCatalog.map(c=>c.claimId),r.originalClaimId]);
    for(const f of r.findings){
     totals[id]![f.state]++;rules[id]![f.id]??=blank();rules[id]![f.id]![f.state]++;
     if(f.state==='established'||f.state==='limited'){expect(f.evidence.claimIds.length).toBeGreaterThan(0);expect(f.evidence.claimIds.every(c=>originals.has(c))).toBe(true);}
     examples[id]![f.state]??={birth,sig,finding:f,paragraphs:r.paragraphs};
    }
    expect(r.personRef).toBe('corpus');expect(r.snapshotId).toBe(p.person.snapshot.snapshotId);expect(r.productReleaseAuthorized).toBe(false);
    if(id==='wealth.invest')for(const control of r.controls){
     if(control.finding.state==='withheld')expect(r.findings.find(f=>f.id===control.finding.id+'_remedy')?.state).toBe('withheld');
    }
    for(const t of r.time)for(const x of t.changes){
     expect(x.before||x.after).toBeDefined();
     if(x.before&&x.after){expect(x.before.scope).toBe(x.after.scope);expect(x.before.endExclusive).toBe(x.after.start);}
     if(x.change.state==='formed')expect(x.after?.record.state).toBe('formed');
    }
    const temporal=r.time.flatMap(t=>t.changes.map(x=>({family:t.family,scope:x.scope,at:x.at,key:x.change.key,state:x.change.state,before:x.before?.record.state,after:x.after?.record.state,beforeId:x.beforeId,afterId:x.afterId,beforeSourceFrameId:x.before?.sourceFrameId,afterSourceFrameId:x.after?.sourceFrameId,occurrence:x.occurrence.factPath,recordRefs:x.evidence.recordRefs})));
    return {chapterId:id,findings:r.findings.map(f=>({id:f.id,state:f.state,claimIds:f.evidence.claimIds,recordRefs:f.evidence.recordRefs})),temporal};
   });
   expect([p.person.snapshot.calculationHash,p.person.assessment.scenarios[0]!.integratedYongshin.claim.claimId,...(p.person.chronology?.scenarios.map(c=>c.claim.claimId)??[])]).toEqual(before);
   rows.push({birth,sig,chapters:compact});
  }
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'/corpus.json',JSON.stringify({seed:'0x4d591201',reference,period,count:sigs.size,totals,rules,examples,distinct:Object.fromEntries(Object.entries(signatures).map(([k,v])=>[k,v.size])),rows},null,2));
  expect(sigs.size).toBe(84);
  for(const id of TRACK1_CHAPTERS){expect(signatures[id]!.size).toBeGreaterThan(1);for(const state of states)expect(totals[id]![state]).toBeGreaterThan(0);}
 },300000);
 it('기존 지원 챕터 19개 선택 결과를 독립 실행 전후 비교한다',()=>{
  const birth:BirthInput={calendarType:'solar',date:{year:1984,month:5,day:5},time:{known:true,hour:9,minute:30},sexForTraditionalCalculation:'female'};
  const p=prepareExpertReading('track1-protection',birth,reference,period);
  const ids=EXPERT_CHAPTER_REGISTRY.filter(c=>c.support==='implemented').map(c=>c.id);
  expect(ids).toHaveLength(19);
  const before=runExpertReading(p,{chapters:ids});
  for(const id of TRACK1_CHAPTERS)reviewExpertV11ProductTrack1(p,id);
  const after=runExpertReading(p,{chapters:ids});
  expect(after.chapters).toEqual(before.chapters);expect(after.meaningReviews).toEqual(before.meaningReviews);
 },120000);
});
