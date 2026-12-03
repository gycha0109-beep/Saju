import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewTrack4Chapter} from '../src/reading/expert-v11-product-track4-reading.js';
import {tianyiTargets,tianyiSeason,evaluateTrack4Tianyi} from '../src/reading/expert-v11-product-track4-tianyi.js';
import {mkdirSync,writeFileSync} from 'node:fs';
const reference='2026-02-15T03:00:00.000Z',period={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:'female'});
describe('V1.1 track 4',()=>{
 it('seasonal tables and distinct day witness',()=>{
  expect(tianyiTargets('갑','yang','day').map(x=>x.targets)).toEqual([['미'],['축'],['미']]);
  expect(tianyiTargets('무','yin','day').map(x=>x.targets)).toEqual([['미'],['축'],[]]);
  expect(tianyiTargets('신',undefined,undefined).map(x=>x.targets)).toEqual([[],[],['인','오']]);
 });
 it('real calendar season boundary',()=>{
  const a=prepareExpertReading('a',birth(1992,6,21,8),reference),b=prepareExpertReading('b',birth(1992,6,21,14),reference);
  expect(tianyiSeason(a.person.snapshot).season).toBe('yang');
  expect(tianyiSeason(b.person.snapshot).season).toBe('yin');
  const unknown=prepareExpertReading('u',{...birth(1992,6,21,8),time:{known:false}},reference);
  expect(tianyiSeason(unknown.person.snapshot).season).toBeUndefined();
  const star=evaluateTrack4Tianyi(unknown);
  expect(star.daylight).toBeUndefined();
  expect(star.anchors.some(x=>x.method==='san_che_yi_lan'&&x.targets.length>0)).toBe(true);
 },120000);
 it('selected chapters have distinct scope and original evidence',()=>{
  const p=prepareExpertReading('subject',birth(1992,6,25,10),reference,period);
  const a=reviewTrack4Chapter(p,'interpersonal.benefactor'),b=reviewTrack4Chapter(p,'interpersonal.support');
  const original=runExpertReading(p,{chapters:['interpersonal.benefactor','interpersonal.support']});
  expect(a.star).toBeDefined();expect(b.star).toBeUndefined();expect(b.peerState).toBeDefined();
  expect(a.paragraphs).not.toEqual(b.paragraphs);
  for(const r of [a,b]){
   expect(r.invalid).toEqual([]);
   expect(r.personRef).toBe('subject');
   expect(r.snapshotId).toBe(p.person.snapshot.snapshotId);
   expect(r.claim.upstreamClaimRefs.every(id=>original.evidenceCatalog.some(c=>c.claimId===id)&&original.evidenceIndex.some(c=>c.claimId===id))).toBe(true);
   expect(r.maySell).toBe(false);
  }
  expect(a.star?.anchors.some(x=>x.method==='tongxuan_seasonal'&&x.anchor==='year'&&x.matches.some(m=>m.slot==='hour'&&m.branch==='사'))).toBe(true);
  const rows=[a,b].map(r=>({id:r.chapterId,state:r.overall,star:r.star?.anchors.map(a=>({method:a.method,anchor:a.anchor,matches:a.matches,hold:a.hold})),paragraphs:r.paragraphs,invalid:r.invalid,claimId:r.claim.claimId,records:r.times.resource.records.length}));
  console.info('TRACK4_WITNESS',JSON.stringify(rows));
 },120000);
 it('missing evidence cannot authorize a finding',()=>{
  const p=prepareExpertReading('subject',birth(1992,6,25,13),reference);
  const id=p.person.assessment.scenarios[0]!.bingyakUse.claim.claimId;
  const broken={...p,context:{...p.context,evidenceCatalog:p.context.evidenceCatalog.filter(c=>c.claimId!==id)}};
  const r=reviewTrack4Chapter(broken,'interpersonal.support');
  expect(r.overall).toBe('withheld');expect(r.peerState).toBe('withheld');expect(r.invalid).toContain(id);
  const claim=p.context.evidenceCatalog.find(c=>c.claimId===id)!;
  const duplicate={...p,context:{...p.context,evidenceCatalog:[...p.context.evidenceCatalog,claim]}};
  expect(reviewTrack4Chapter(duplicate,'interpersonal.support').invalid).toContain(id);
 },120000);
 it.skipIf(process.env.TRACK4_CORPUS!=='1')('fixed seed actual calendar corpus',()=>{

  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>(),rows:unknown[]=[];
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const input:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const p=prepareExpertReading('corpus',input,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   for(const chapter of ['interpersonal.benefactor','interpersonal.support'] as const){
    const r=reviewTrack4Chapter(p,chapter);
    expect(r.invalid).toEqual([]);
    rows.push({input,sig,chapter,overall:r.overall,peerState:r.peerState,markers:r.star?.anchors.map(x=>[x.method,x.anchor,x.state,x.temporal.length]),resource:r.resource.map(x=>[x.occurrence.factPath,x.state]),time:Object.values(r.times).map(t=>[t.records.length,t.changes.length,t.episodes.length]),paragraphs:r.paragraphs});
   }
  }
  expect(sigs.size).toBe(84);
  mkdirSync('.cache',{recursive:true}); writeFileSync('.cache/expert-v11-product-track4-corpus-20261203.json',JSON.stringify(rows,null,2),'utf8');
 },900000);
});
