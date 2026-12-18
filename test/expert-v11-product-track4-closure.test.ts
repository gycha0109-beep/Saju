import {describe,it,expect} from 'vitest';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewTrack4Chapter} from '../src/reading/expert-v11-product-track4-reading.js';

const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const chapters=['interpersonal.benefactor','interpersonal.support'] as const;
type Prior={sig:string;input:BirthInput;chapter:typeof chapters[number];overall:string;resource:string;peer?:string;oldState:string;audit:{category:string}};
type Saved={rows:Prior[];classified:Prior[]};
const saved=()=>JSON.parse(readFileSync('test/fixtures/expert-v11-track4-baseline-20261203.json','utf8')) as Saved;
const compact=(r:ReturnType<typeof reviewTrack4Chapter>)=>({chapter:r.chapterId,overall:r.overall,resource:r.resourceState,peer:r.peerState,positive:[...r.resource,...r.peer].filter(x=>x.rooted&&x.positive.length>0).map(x=>({occurrence:x.occurrence,positive:x.positive,rooted:x.rooted,state:x.state,claimIds:x.claimIds})),officer:r.officerRoutes,rescues:r.rescues,regulation:r.regulation,markers:r.star?.anchors.map(a=>({anchor:a.anchor,method:a.method,targets:a.targets,matches:a.matches,hold:a.hold})),invalid:r.invalid,refs:r.claim.upstreamClaimRefs,paragraphs:r.paragraphs});
describe('track 4 final closure evidence',()=>{
 it('preserves original 84 chart audit and independently reproduces all eight support positives',()=>{
  const prior=saved();
  expect(prior.rows.length).toBe(168);expect(new Set(prior.rows.map(x=>x.sig)).size).toBe(84);
  expect(prior.classified.length).toBe(49);
  expect(prior.classified.filter(x=>x.audit.category==='condition_unmet').length).toBe(46);
  expect(prior.classified.filter(x=>x.audit.category==='normal_hold').length).toBe(3);
  const selected=prior.rows.filter(x=>x.chapter===chapters[1]&&['established','mixed'].includes(x.overall));
  expect(selected.length).toBe(8);
  const rows=[];
  for(const x of selected){
   const p=prepareExpertReading('closure',x.input,reference,period);
   const a=reviewTrack4Chapter(p,chapters[0]),b=reviewTrack4Chapter(p,chapters[1]);
   expect(b.overall).toBe(x.overall);expect(b.resourceState).toBe(x.resource);expect(b.peerState).toBe(x.peer);
   expect(a.overall).toBe(prior.rows.find(y=>y.sig===x.sig&&y.chapter===chapters[0])!.overall);
   expect(a.invalid).toEqual([]);expect(b.invalid).toEqual([]);
   const original=runExpertReading(p,{chapters:[...chapters,'interpersonal.cooperate','interpersonal.compete']});
   for(const r of [a,b]){
    expect(r.claim.upstreamClaimRefs.every(id=>original.evidenceCatalog.some(c=>c.claimId===id)&&original.evidenceIndex.some(e=>e.claimId===id))).toBe(true);
    expect([...r.resource,...r.peer].some(q=>q.rooted&&q.positive.length>0)).toBe(['established','mixed'].includes(r.overall));
   }
   rows.push({sig:x.sig,input:x.input,benefactor:compact(a),support:compact(b)});
  }
  mkdirSync('.cache',{recursive:true}); writeFileSync('.cache/expert-v11-product-track4-final-eight-20261203.json',JSON.stringify(rows,null,2),'utf8');
 },120000);
 it('checks bounded independent routes using actual calendar cases from existing natal regressions',()=>{
  const selected=[['1954-01-21',5,17],['1973-08-28',5,17],['1973-08-28',17,17],['2003-08-02',17,30],['1957-12-01',1,17],['1957-12-01',13,17],['1958-05-29',20,37],['1986-04-09',14,48],['1987-06-15',5,57],['1992-06-25',10,30]] as const;
  const rows=[];
  for(const [date,hour,minute] of selected){
   const [year,month,day]=date.split('-').map(Number) as [number,number,number];
   const input:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'};
   const p=prepareExpertReading('closure',input,reference);
   const r=reviewTrack4Chapter(p,chapters[0]);
   expect(r.invalid).toEqual([]);
   for(const o of r.officerRoutes.filter(o=>o.state==='confirmed')){
    expect(o.originalRoute.state).toBe('confirmed');expect(Object.values(o.conditions).every(Boolean)).toBe(true);
   }
   for(const q of r.rescues.filter(q=>q.state==='established')){
    expect(q.medicine.state).toBe('effective');expect(q.targets.every(d=>d.state==='confirmed')).toBe(true);
    expect(q.helpers.every(h=>h.state==='effective')).toBe(true);
   }
   rows.push({input,...compact(r)});
  }
  mkdirSync('.cache',{recursive:true}); writeFileSync('.cache/expert-v11-product-track4-final-targets-20261203.json',JSON.stringify(rows,null,2),'utf8');
 },120000);
 it('compares longer actual windows without turning observation into formation',()=>{
  const prior=saved();
  const selected=prior.rows.filter(x=>x.chapter===chapters[1]&&x.overall==='established');
  expect(selected.length).toBe(2);
  const temporalInput=prior.rows.find(x=>x.chapter===chapters[0]&&x.sig==='기사/병인/무오/신유')!;
  const rows=[];
  for(const input of [...selected.map(x=>x.input),temporalInput.input]){
   const p=prepareExpertReading('closure',input,reference,{startMonth:{year:2026,month:1},monthCount:4});
   for(const chapter of chapters){
    const r=reviewTrack4Chapter(p,chapter),c=p.person.chronology!.scenarios[0]!;
    const frames=[...c.frames,...c.parentFrames];
    expect(r.invalid).toEqual([]);
    for(const t of Object.values(r.times)){
     for(const e of t.episodes){
      expect(e.certainty).toBe('confirmed');expect(e.frameIds.length).toBeGreaterThan(1);
      const fs=e.frameIds.map(id=>frames.find(f=>f.id===id)!);
      expect(fs.every(f=>f.records.some(q=>q.key===e.key&&q.certainty==='confirmed'&&q.recordRefs.some(z=>e.recordRefs.includes(z))))).toBe(true);
      expect(fs[0]!.start).toBe(e.start);expect(fs.at(-1)!.endExclusive).toBe(e.endExclusive);
     }
     for(const x of t.changes){
      expect(x.change.certainty).toBe('confirmed');expect(x.change.causalAttributionAuthorized).toBe(false);
      expect(x.change.beforeRefs.length+x.change.afterRefs.length).toBeGreaterThan(0);
     }
    }
    rows.push({input,chapter,overall:r.overall,times:Object.entries(r.times).map(([role,t])=>({role,records:t.records.length,changes:t.changes.map(x=>({at:x.at,state:x.change.state,role:x.change.role,before:x.change.beforeStates,after:x.change.afterStates,refs:[...x.change.beforeRefs,...x.change.afterRefs]})),episodes:t.episodes,overlays:t.overlays.length})),paragraphs:r.paragraphs});
   }
  }
  mkdirSync('.cache',{recursive:true}); writeFileSync('.cache/expert-v11-product-track4-final-time-20261203.json',JSON.stringify(rows,null,2),'utf8');
 },120000);
});
