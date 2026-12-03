import {describe,it,expect} from 'vitest';
import {readFileSync,writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewBothProductTrack2} from '../src/reading/expert-v11-product-track2-reading.js';

const ref='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number,minute:number,sex:'male'|'female'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
const signature=(p:ReturnType<typeof prepareExpertReading>)=>Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
const inspect=(p:ReturnType<typeof prepareExpertReading>)=>{
 const before=JSON.stringify(p),results=reviewBothProductTrack2(p);
 expect(JSON.stringify(p)).toBe(before);
 return results.map(r=>{
  expect(r.personRef).toBe(p.person.personRef);
  expect(r.snapshotId).toBe(p.person.snapshot.snapshotId);
  expect(r.calculationHash).toBe(p.person.snapshot.calculationHash);
  expect(r.productReleaseAuthorized).toBe(false);
  expect(r.eventPredictionAuthorized).toBe(false);
  expect(typeof r.wholeCapacityEstablished).toBe("boolean");
  for(const row of r.periods)for(const m of row.members)if(m.relative){
   expect(m.relative.key).toBe(m.node?.id);
   expect(m.relative.frameId).toBe(row.frameId);
   expect(m.relative.scope).toBe(row.scope);
   expect(m.relative.start).toBe(row.start);
   expect(m.relative.endExclusive).toBe(row.endExclusive);
  }
  for(const t of r.temporalFunctions){
   if(t.rootEffect==='withheld')continue;
   expect(t.rootProof.claimIds.length).toBeGreaterThan(0);
   expect(t.rootProof.scope).toBe('exact_local_root_only');
   expect(t.rootProof.retained.every(x=>t.retained.includes(x.id))).toBe(true);
   expect(t.rootProof.incoming.every(x=>t.incoming.includes(x.id))).toBe(true);
   expect(t.rootProof.restricted.every(x=>t.restricted.includes(x.id))).toBe(true);
  }
  const states=(xs:readonly {state:string}[])=>xs.reduce<Record<string,number>>((a,x)=>(a[x.state]=(a[x.state]??0)+1,a),{});
  return {chapter:r.chapterId,state:r.meaningState,scopeValid:r.scopeValid,capacity:r.wholeCapacityEstablished,functions:states(r.functions),legs:states(r.pathRows),pairs:states(r.independentPairs),special:states(r.special),temporal:states(r.temporalFunctions),rootEffects:states(r.temporalFunctions.map(x=>({state:x.rootEffect}))),dependencyMatches:r.temporalFunctions.reduce((a,x)=>a+x.dependencies.length,0),relativeMemberMatches:r.periods.reduce((a,x)=>a+x.members.filter(m=>m.relative!==null).length,0),paragraphs:r.paragraphs};
 });
};
describe('track2 actual calendar audits',()=>{
 it('fixed 84 and original 44+6 independently',()=>{
  type Row={birth:BirthInput;sig:string;results:ReturnType<typeof inspect>;originalSupport?:string[]};
  const rows84:Row[]=[],rows44:Row[]=[],rows6:Row[]=[];
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const seen=new Set<string>();
  for(let i=0;i<120&&seen.size<84;i++){
   const y=1980+Math.floor(random()*10),m=1+Math.floor(random()*12),d=1+Math.floor(random()*new Date(Date.UTC(y,m,0)).getUTCDate());
   const b=birth(y,m,d,Math.floor(random()*24),30,i%2?'male':'female');
   const p=prepareExpertReading('corpus',b,ref,period),sig=signature(p);
   if(seen.has(sig))continue;seen.add(sig);
   rows84.push({birth:b,sig,results:inspect(p)});
  }
  expect(rows84).toHaveLength(84);
  const fixture=JSON.parse(readFileSync('expert-v11-stem-depth-nonday-probe-20261202.json','utf8')) as {rows:{b:BirthInput;results:{support:string}[]}[]};
  expect(fixture.rows).toHaveLength(44);
  for(const row of fixture.rows){const p=prepareExpertReading('track2-stem-target',row.b,ref,period);rows44.push({birth:row.b,originalSupport:row.results.map(x=>x.support),sig:signature(p),results:inspect(p)});}
  for(const [y,m,d,h,min,sex] of [[1988,6,5,14,30,'female'],[1967,5,27,0,30,'female'],[1979,3,25,13,30,'female'],[1971,1,31,9,30,'male'],[1943,2,11,19,30,'female'],[2025,3,15,10,30,'male']] as const){
   const b=birth(y,m,d,h,min,sex),p=prepareExpertReading('track2-special-target',b,ref,period);
   rows6.push({birth:b,sig:signature(p),results:inspect(p)});
  }
  const summarize=(rows:typeof rows84)=>Object.fromEntries(['career.promotion','business.expand'].map(chapter=>{
   const results=rows.flatMap(x=>x.results).filter(r=>r.chapter===chapter);
   const distribution:Record<string,number>={};
   for(const r of results)distribution[r.state]=(distribution[r.state]??0)+1;
   return [chapter,{distribution,scopeValid:results.filter(r=>r.scopeValid).length,relativeMemberMatches:results.reduce((a,r)=>a+r.relativeMemberMatches,0),dependencyMatches:results.reduce((a,r)=>a+r.dependencyMatches,0)}];
  }));
  const summary={fixed84:summarize(rows84),stem44:summarize(rows44),special6:summarize(rows6)};
  writeFileSync('expert-v11-product-track2-audit-20261203.json',JSON.stringify({summary,rows84,rows44,rows6},null,2),'utf8');
  console.info(JSON.stringify(summary));
  for(const chapter of ['career.promotion','business.expand']){
   const results=rows84.flatMap(x=>x.results).filter(r=>r.chapter===chapter);
   expect(results.some(r=>r.state==='established'),chapter+' local positive').toBe(true);
   expect(new Set(results.map(r=>r.state)).size,chapter+' meaningful variation').toBeGreaterThan(1);
   expect(results.some(r=>Object.keys(r.rootEffects).some(k=>k!=='withheld')),chapter+' verified local temporal root effect').toBe(true);
  }
 },900_000);
});
