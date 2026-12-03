import {describe,it,expect} from 'vitest';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewTrack4Chapter} from '../src/reading/expert-v11-product-track4-reading.js';
import {guangluTargets,guangluComparison,track4Nayin} from '../src/reading/expert-v11-product-track4-guanglu.js';
import {evaluateTrack4Tianyi} from '../src/reading/expert-v11-product-track4-tianyi.js';
const reference='2026-02-15T03:00:00.000Z',period={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:'female'});
const chapters=['interpersonal.benefactor','interpersonal.support'] as const;
type OldRow={input:BirthInput;sig:string;chapter:typeof chapters[number];overall:string};
describe('track 4 recovery',()=>{
 it('Guanglu preferences and Nayin source exception remain separate',()=>{
  for(const b of ['자','인','오'] as const)expect(guangluTargets('무',b).preferred).toEqual(['축']);
  for(const b of ['진','신','술'] as const)expect(guangluTargets('무',b).preferred).toEqual(['미']);
  expect(guangluTargets('갑','자').preferred).toEqual(['미']);
  expect(guangluTargets('경','오').preferred).toEqual(['축']);
  expect(track4Nayin('갑','자')).toBe('금');
  expect(track4Nayin('정','유')).toBe('화');
  expect(track4Nayin('갑','축')).toBeUndefined();
  expect(guangluComparison('갑','자','을','축').sourceQualification).toBe('same_element_supported');
  expect(guangluComparison('병','인','정','유').sourceQualification).toBe('fire_death_exception');
  expect(guangluComparison('갑','자','신','미').sourceQualification).toBe('different_element_not_supported');
 });
 it('Zi-Wu and Yin-Shen split at different hours',()=>{
  const r=evaluateTrack4Tianyi(prepareExpertReading('subject',birth(1992,6,25,13),reference));
  expect(r.daylight).toBe('day');expect(r.ziWu).toBe('night');
  expect(r.anchors.some(a=>a.method==='wuxing_zi_wu'&&a.targets.length>0)).toBe(true);
 });
 it('actual peer assistance is independent of Tianyi and resource support',()=>{
  const p=prepareExpertReading('subject',birth(1986,2,6,17),reference,period);
  const a=reviewTrack4Chapter(p,chapters[0]),b=reviewTrack4Chapter(p,chapters[1]);
  expect(a.invalid).toEqual([]);expect(b.invalid).toEqual([]);
  expect(a.guanglu).toBeDefined();expect(b.guanglu).toBeUndefined();
  expect(b.peerState).toBe('established');expect(['established','mixed']).toContain(b.overall);
  expect(a.paragraphs).not.toEqual(b.paragraphs);
  console.info('TRACK4_DISTINCT_WITNESS',JSON.stringify([a,b].map(r=>({chapter:r.chapterId,overall:r.overall,resource:r.resourceState,peer:r.peerState,paragraphs:r.paragraphs}))));
 },120000);
 it.skipIf(process.env.TRACK4_RECOVERY_CORPUS!=='1')('rechecks all saved actual charts and classifies the original 49',()=>{
  const prior=JSON.parse(readFileSync('test/fixtures/expert-v11-track4-baseline-20261203.json','utf8')) as {rows:(OldRow&{oldState:string})[]};
  const old=prior.rows.map(x=>({...x,overall:x.oldState}));
  const originals=old.filter(x=>x.chapter===chapters[1]);expect(originals.length).toBe(84);
  expect(originals.filter(x=>x.overall==='not_established').length).toBe(49);
  const rows=[];
  for(const x of originals){
   const p=prepareExpertReading('corpus',x.input,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(q=>(q?.stem.value??'?')+(q?.branch.value??'?')).join('/');
   expect(sig).toBe(x.sig);
   for(const chapter of chapters){
    const r=reviewTrack4Chapter(p,chapter);expect(r.invalid).toEqual([]);
    rows.push({sig,input:x.input,chapter,oldState:old.find(o=>o.sig===sig&&o.chapter===chapter)?.overall,overall:r.overall,resource:r.resourceState,peer:r.peerState,audit:r.audit,rescues:r.rescues,regulation:r.regulation,officer:r.officerRoutes,markers:r.guanglu,time:Object.values(r.times).map(t=>({records:t.records.length,changes:t.changes.length,episodes:t.episodes.length,overlays:t.overlays.length})),paragraphs:r.paragraphs});
   }
  }
  const classified=rows.filter(r=>r.chapter===chapters[1]&&r.oldState==='not_established');
  expect(classified.length).toBe(49);expect(classified.every(r=>!!r.audit.category)).toBe(true);
  mkdirSync('.cache',{recursive:true}); writeFileSync('.cache/expert-v11-product-track4-recovery-corpus-20261203.json',JSON.stringify({rows,classified},null,2),'utf8');
 },900000);
});

describe('track 4 actual support and time witnesses',()=>{
 it('actual resource support and limitations coexist without weakening the original rule',()=>{
  const p=prepareExpertReading('subject',birth(1986,5,20,5),reference,period);
  const a=reviewTrack4Chapter(p,chapters[0]),b=reviewTrack4Chapter(p,chapters[1]);
  expect(a.invalid).toEqual([]);expect(a.overall).toBe('mixed');expect(a.resourceState).toBe('mixed');
  expect(a.resource.some(r=>r.rooted&&r.positive.length>0)).toBe(true);
  expect(a.resource.some(r=>r.state==='mixed'||r.state==='limited')).toBe(true);
  expect(b.invalid).toEqual([]);
  const original=runExpertReading(p,{chapters:[...chapters,'interpersonal.cooperate','interpersonal.compete']});
  expect(original.chapters.map(r=>r.id)).toEqual([...chapters,'interpersonal.cooperate','interpersonal.compete']);
  expect(original.originals.seven.length).toBe(4);
  expect(new Set(original.originals.seven.map(r=>r.claim.claimId)).size).toBe(4);
  expect(original.meaningReviews.length).toBe(2);
  const coop=original.chapters.find(x=>x.id==='interpersonal.cooperate')!,compete=original.chapters.find(x=>x.id==='interpersonal.compete')!;
  expect(coop.paragraphs).not.toEqual(compete.paragraphs);
  expect(b.paragraphs).not.toEqual(coop.paragraphs);expect(b.paragraphs).not.toEqual(compete.paragraphs);
  for(const r of [a,b])expect(r.claim.upstreamClaimRefs.every(id=>original.evidenceCatalog.some(c=>c.claimId===id)&&original.evidenceIndex.some(c=>c.claimId===id))).toBe(true);
  expect(a.paragraphs.join(' ')).toContain('통현경 절기설');
  expect(b.paragraphs.join(' ')).toContain('지원의 수용');
  console.info('TRACK4_RESOURCE_WITNESS',JSON.stringify({overall:a.overall,resource:a.resourceState,positive:a.resource.filter(r=>r.positive.length).map(r=>r.occurrence.factPath),paragraphs:a.paragraphs}));
 },120000);
 it('actual dated transitions reference exact original flow records',()=>{
  const p=prepareExpertReading('subject',{...birth(1989,2,27,18),sexForTraditionalCalculation:'male'},reference,period);
  const r=reviewTrack4Chapter(p,chapters[0]),c=p.person.chronology!.scenarios[0]!;
  expect(r.invalid).toEqual([]);expect(r.times.resource.changes.length).toBe(2);
  const frames=[...c.frames,...c.parentFrames];
  for(const x of r.times.resource.records){
   const f=frames.find(y=>y.id===x.frameId)!;
   expect(f.start).toBe(x.start);expect(f.endExclusive).toBe(x.endExclusive);
   expect(f.records.some(y=>y.key===x.record.key&&y.recordRefs.every(z=>x.record.recordRefs.includes(z)))).toBe(true);
  }
  expect(r.paragraphs.some(x=>x.includes('동일 작용 기록'))).toBe(true);
  console.info('TRACK4_TIME_WITNESS',JSON.stringify({changes:r.times.resource.changes,paragraphs:r.paragraphs.filter(x=>x.includes('동일 작용 기록'))}));
 },120000);
});
