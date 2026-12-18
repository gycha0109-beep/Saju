import {describe,it,expect} from 'vitest';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import type {BirthInput} from '../src/contracts/calculation.js';
import {runExpertV11ProductTrack5} from '../src/reading/expert-v11-product-track5-academic.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {calculateAuthorizedMyeonghwaProductionSnapshot} from '../src/production/production-calculation-runtime.js';
import {resolveDomainOccurrence} from '../src/reading/expert-domain-context.js';
import {runExpertAcademicChapter} from '../src/reading/expert-academic-final.js';

const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth:BirthInput={calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:true,hour:1,minute:17},sexForTraditionalCalculation:'female'};
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{
 if(v===null||typeof v!=='object'||seen.has(v))return v;
 seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
};
describe('학업 트랙 5 독립 상품 의미',()=>{
 it('원본 불변, 선택 챕터·인물·시간 경계 및 실제 근거 보존',()=>{
  const p=freeze(prepareExpertReading('subject',birth,reference,period));
  const a=runExpertV11ProductTrack5(p,'academic.admission');
  const m=runExpertV11ProductTrack5(p,'academic.major');
  expect(a.chapterId).toBe('academic.admission');
  expect(m.chapterId).toBe('academic.major');
  expect(m.temporal).toHaveLength(0);
  expect(m.activities).toHaveLength(7);
  for(const activity of m.activities)expect(activity.paths.every(path=>activity.gods.includes(path.occurrence.tenGod))).toBe(true);
  const legacyInput={snapshot:p.person.snapshot,context:p.context,assessment:p.person.assessment,chronology:p.person.chronology!};
  const learning=runExpertAcademicChapter(legacyInput,'learning'),exam=runExpertAcademicChapter(legacyInput,'exam');
  expect(learning.chapterId).not.toBe(m.chapterId);
  expect(exam.chapterId).not.toBe(a.chapterId);
  expect(m.original).not.toEqual(learning);
  expect(a.original).not.toEqual(exam);
  expect(a.personRef).toBe('subject');
  expect(a.snapshotId).toBe(p.person.snapshot.snapshotId);
  expect(a.calculationHash).toBe(p.person.snapshot.calculationHash);
  expect(a.original.chapterId).toBe(a.chapterId);
  expect(a.neededInputs).toContain('currentEducationStage');
  expect(m.neededInputs).toContain('actualWork');
  expect(a.stars.meaningState).toBe('calculation_candidate_only');
  expect(a.productReleaseAuthorized).toBe(false);
  expect(m.maySell).toBe(false);
  expect(a.eventPredictionAuthorized).toBe(false);
  const frames=[...p.person.chronology!.scenarios[0]!.frames,...p.person.chronology!.scenarios[0]!.parentFrames];
  expect(a.temporal.length).toBeGreaterThan(0);
  for(const row of a.temporal){
   const f=frames.find(f=>f.id===row.frameId)!;
   expect(f.records).toContain(row.record);
   expect(row.originalInterval).toEqual({start:f.start,endExclusive:f.endExclusive});
   expect(row.interval.start>=f.start&&row.interval.endExclusive<=f.endExclusive).toBe(true);
   expect(row.long).toBe(f.layers.every(l=>l.kind!=='monthly'));
   if(row.state!=='withheld')expect(row.record.certainty).toBe('confirmed');
  }
  for(const id of a.claimIds.concat(m.claimIds)){
   expect(p.context.evidenceCatalog.filter(c=>c.claimId===id)).toHaveLength(1);
   expect(p.context.evidenceIndex.filter(c=>c.claimId===id)).toHaveLength(1);
  }
  expect(()=>runExpertV11ProductTrack5(p,'academic.major',{personRef:'another'})).toThrow();
  expect(()=>runExpertV11ProductTrack5(p,'academic.admission',{period:{start:'2026-01-01T00:00:00Z',endExclusive:'2026-02-01T00:00:00Z'}})).toThrow();
  const context=runExpertV11ProductTrack5(p,'academic.admission',{currentEducationStage:'고등학교',targetEducationStage:'대학',targetRequirements:['자료 분석']});
  expect(context.neededInputs).toHaveLength(0);
  expect(context.taskContext[0]?.axis).toBe('production');
  expect(context.taskContext[0]?.activity).toBe('analysis');
  expect(context.taskContext[0]?.activityState).toBe(context.activities.find(x=>x.id==='analysis')?.state);
  expect(context.taskContext[0]?.natalState).toBe(context.axes.find(x=>x.id==='production')?.state);
  expect(context.state).toBe(a.state);
  expect(context.reviewId).not.toBe(a.reviewId);
  expect(context.paragraphs.join(' ')).toContain('고등학교 → 대학');
  expect(a.paragraphs.concat(m.paragraphs).join(' ')).not.toMatch(/\b(?:dayun_annual|dayun|annual|reception|production|discipline)\b/u);
  console.log('track5 fixed:',a.state,m.state,a.temporal.length,a.longChanges.length,a.continuity.length,a.missingClaimIds.length,m.missingClaimIds.length);
 },60000);
 it('시각 미상 및 지정 기간 미제공의 정상 유보',()=>{
  const p=prepareExpertReading('unknown',{...birth,time:{known:false}},reference);
  const a=runExpertV11ProductTrack5(p,'academic.admission'),m=runExpertV11ProductTrack5(p,'academic.major');
  expect(a.state).toBe('withheld');
  expect(a.temporal).toHaveLength(0);
  expect(m.axes.flatMap(x=>x.paths).every(x=>x.occurrence.slot!=='hour')).toBe(true);
 },60000);
 it('원본 Claim 중복 및 누락의 해당 경로 효력 승격 방지',()=>{
  const p=prepareExpertReading('subject',birth,reference);
  const m=runExpertV11ProductTrack5(p,'academic.major');
  const path=m.axes.flatMap(a=>a.paths).find(x=>x.valid&&x.claimIds.length)!;
  expect(path).toBeDefined();
  const id=path.claimIds[0]!;
  const claim=p.context.evidenceCatalog.find(c=>c.claimId===id)!;
  const duplicated={...p,context:{...p.context,evidenceCatalog:[...p.context.evidenceCatalog,claim]}};
  const result=runExpertV11ProductTrack5(duplicated,'academic.major');
  expect(result.missingClaimIds).toContain(id);
  expect(result.axes.flatMap(a=>a.paths).find(x=>x.occurrence.factPath===path.occurrence.factPath)?.state).toBe('withheld');
  const missing={...p,context:{...p.context,evidenceIndex:p.context.evidenceIndex.filter(e=>e.claimId!==id)}};
  const withheld=runExpertV11ProductTrack5(missing,'academic.major');
  expect(withheld.missingClaimIds).toContain(id);
  expect(withheld.axes.flatMap(a=>a.paths).find(x=>x.occurrence.factPath===path.occurrence.factPath)?.state).toBe('withheld');
 },60000);
 it('고정 시드 84명식 진학·전공 분포 및 실제 계산 예시',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>();
  const counts:Record<string,number>={};
  const rolePatterns=new Map<string,Set<string>>();
  const sameOccurrence=new Map<string,Map<string,string>>();
  const examples:Record<string,unknown>={};
  const withheldReasons:Record<string,number>={};
  const fixedBirths=new Map<string,{birth:BirthInput;sig:string;states:string}>();
  const activityDistributions:Record<string,number>={};
  const functionalKinds:Record<string,number>={};
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const b:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const p=prepareExpertReading('corpus',b,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const a=runExpertV11ProductTrack5(p,'academic.admission'),m=runExpertV11ProductTrack5(p,'academic.major');
   if(m.state==='withheld')for(const axis of m.axes)for(const reason of axis.holdReasons)withheldReasons[reason]=(withheldReasons[reason]??0)+1;
   if(a.state==='established')expect(a.admissionBasis.some(x=>x.natalState==='established'&&x.functionalRecordRefs.length>0)).toBe(true);
   for(const r of [a,m]){
    const k=r.chapterId+':'+r.state;counts[k]=(counts[k]??0)+1;
    examples[k]??={birth:b,signature:sig,paragraphs:r.paragraphs,axes:r.axes.map(x=>({id:x.id,state:x.state})),claims:r.claimIds.length,temporal:r.temporal.length};
    expect(r.productReleaseAuthorized).toBe(false);
    expect(r.axes.flatMap(x=>x.paths).every(x=>!x.support||x.valid)).toBe(true);
   }
   for(const axis of m.axes)for(const path of axis.paths){
    if(!path.valid)continue;
    const key=[axis.id,path.occurrence.slot,path.occurrence.channel,path.occurrence.tenGod].join('|');
    const states=sameOccurrence.get(key)??new Map<string,string>();
    states.set(path.state,sig);sameOccurrence.set(key,states);
   }
   const roles=m.axes.flatMap(x=>x.paths.map(y=>y.occurrence.tenGod)).sort().join('|');
   const states=m.axes.map(x=>x.state).join('|');
   const set=rolePatterns.get(roles)??new Set<string>();set.add(states);rolePatterns.set(roles,set);
   fixedBirths.set(roles,{birth:b,sig,states});
   for(const activity of m.activities){const k=activity.id+':'+activity.state;activityDistributions[k]=(activityDistributions[k]??0)+1;}
   for(const row of a.temporal.filter(row=>row.long&&row.functionalKind)){const k=row.functionalKind!;functionalKinds[k]=(functionalKinds[k]??0)+1;}
  }
  const fixedCorpusContrasts=[...rolePatterns.values()].filter(x=>x.size>1).length;
  const fixedRolePatternGroups=rolePatterns.size;
  const targetGroups=new Map(fixedBirths);
  const targetedWitnesses:{roleMultiset:string;first:{birth:BirthInput;sig:string;states:string};second:{birth:BirthInput;sig:string;states:string}}[]=[];
  let targetedCandidates=0,actualPairs=0;
  // Fixed 84 remain unchanged; deterministic additional real-calendar matching
  // supplies the missing same-multiset counterfactual, not relaxed expectations.
  for(let i=0;i<480&&targetedWitnesses.length<3;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const b:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const snapshot=calculateAuthorizedMyeonghwaProductionSnapshot(b,{now:new Date(reference)}).snapshot;
   targetedCandidates++;
   const roles=['year','month','day','hour'].flatMap(slot=>{
    const paths=[...(slot==='day'?[]:['derivedFacts.tenGods.value.'+slot+'.stem.value']),...Array.from({length:3},(_,j)=>'derivedFacts.hiddenStems.'+slot+'.value.'+j)];
    return paths.flatMap(path=>{const o=resolveDomainOccurrence(snapshot,path);return o&&['정인','편인','식신','상관','정관','편관'].includes(o.tenGod)?[o.tenGod]:[];});
   }).sort().join('|');
   const first=targetGroups.get(roles);
   // Only full native results are accepted; no fabricated chart or claim.
   const p=prepareExpertReading('targeted',b,reference);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig)||first?.sig===sig)continue;
   const m=runExpertV11ProductTrack5(p,'academic.major');
   const actualRoles=m.axes.flatMap(x=>x.paths.map(y=>y.occurrence.tenGod)).sort().join('|');
   expect(actualRoles).toBe(roles);
   const states=m.axes.map(x=>x.state).join('|');
   const second={birth:b,sig,states};
   if(!first){targetGroups.set(roles,second);continue;}
   actualPairs++;
   if(first.states===states)continue;
   targetedWitnesses.push({roleMultiset:roles,first,second});
   const set=rolePatterns.get(roles)??new Set<string>();set.add(first.states);set.add(second.states);rolePatterns.set(roles,set);
  }
  const contrasts=[...rolePatterns.values()].filter(x=>x.size>1).length;
  const occurrenceContrasts=[...sameOccurrence].filter(([,states])=>states.size>1).map(([key,states])=>({key,states:Object.fromEntries(states)}));
  mkdirSync('.cache/track5-20261203',{recursive:true});
  writeFileSync('.cache/track5-20261203/corpus-closure.json',JSON.stringify({seed:'0x4d591201',sigs:sigs.size,counts,fixedCorpusContrasts,fixedRolePatternGroups,wholeChartRoleMultisetContrasts:contrasts,targetedCandidates,actualPairs,targetedWitnesses,occurrenceContrasts,withheldReasons,activityDistributions,functionalKinds,examples},null,2));
  console.log('track5 corpus',sigs.size,counts,contrasts,occurrenceContrasts.length);
  expect(sigs.size).toBe(84);
  expect(contrasts).toBeGreaterThan(0);
  expect(targetedWitnesses.length+fixedCorpusContrasts).toBeGreaterThan(0);
  expect(occurrenceContrasts.length).toBeGreaterThan(0);
  expect(occurrenceContrasts.some(c=>'established' in c.states&&('limited' in c.states||'withheld' in c.states))).toBe(true);
  expect((counts['academic.major:established']??0)+(counts['academic.major:limited']??0)).toBeGreaterThan(0);
  expect((counts['academic.admission:established']??0)+(counts['academic.admission:limited']??0)).toBeGreaterThan(0);
 },240000);
});

describe('120-month scope equality regression',()=>{
 it('keeps structural scope comparison and rejects a changed catalog value',()=>{
  const p=prepareExpertReading('subject',birth,reference,period);
  const scenario=p.person.chronology!.scenarios[0]!;
  const original=p.context.evidenceCatalog.find(c=>c.claimId===scenario.claim.claimId)!;
  const clone={...p,context:{...p.context,evidenceCatalog:p.context.evidenceCatalog.map(c=>c.claimId===original.claimId?{...c,value:structuredClone(c.value)}:c)}};
  const result=runExpertV11ProductTrack5(clone,'academic.admission');
  expect(result.temporal.length).toBeGreaterThan(0);
  const altered={...p,context:{...p.context,evidenceCatalog:p.context.evidenceCatalog.map(c=>c.claimId===original.claimId?{...c,value:{...c.value as object,changed:true}}:c)}};
  const rejected=runExpertV11ProductTrack5(altered,'academic.admission');
  expect(rejected.temporal).toHaveLength(0);
  expect(rejected.state).toBe('withheld');
 },120000);
});
