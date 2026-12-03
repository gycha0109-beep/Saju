import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {runExpertProductTrack3,track3Binding} from '../src/reading/expert-v11-product-track3-relationship.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number,sex:NonNullable<BirthInput['sexForTraditionalCalculation']>):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex});
it('confirmed exposure, independent marital conditions, existing root continuity and counterexamples',()=>{
 const p=prepareExpertReading('exposure',birth(1989,5,30,4,'female'),reference,period);
 const r=runExpertProductTrack3(p,{chapters:['romance.new','marriage.timing']});
 const newRows=r.chapters[0]!.findings.filter(x=>x.state==='established'&&x.id.endsWith('_exposure'));
 const marriage=r.chapters[1]!.findings.filter(x=>x.id==='marital_exposed_palace_link'&&x.state==='established');
 expect(newRows.length).toBeGreaterThan(0);
 expect(marriage.length).toBeGreaterThan(0);
 const n=prepareExpertReading('continuity',birth(1985,7,14,0,'female'),reference,{...period,monthCount:4});
 const c=runExpertProductTrack3(n,{chapters:['romance.develop','marriage.timing','romance.new'],relationship:'romantic_partner'});
 const current=c.chapters[0]!.findings.filter(x=>x.id==='develop_exact_root_working'&&x.state==='established');
 expect(current.length).toBeGreaterThan(0);
 const recovery=c.chapters[0]!.findings.filter(x=>x.id==='develop_exact_root_recovery');
 for(const f of recovery)for(const e of f.evidence){
   expect(e.frameIds).toHaveLength(2);
   expect(e.original).toHaveProperty('localRecovery','same_exact_root_function_restored');
 }
 expect(c.chapters[1]!.findings.some(x=>x.id.startsWith('marital_independent_')&&x.state==='established')).toBe(true);
 expect(c.chapters[1]!.findings.filter(x=>x.id.startsWith('marital_independent_')).every(x=>x.evidence.every(e=>e.researchClaimIds?.length===1))).toBe(true);
 const noTime=prepareExpertReading('unknown',{...birth(1989,5,30,4,'female'),time:{known:false}},reference);
 expect(runExpertProductTrack3(noTime,{chapters:['romance.new','marriage.timing']}).chapters.every(x=>x.state==='withheld')).toBe(true);
 const report={newExposure:newRows.length,maritalLink:marriage.length,continuity:current.length,recovery:recovery.length,maritalIndependent:c.chapters[1]!.findings.filter(x=>x.id.startsWith('marital_independent_')&&x.state!=='withheld').length,examples:[...newRows,...marriage,...current.slice(0,1)].map(f=>({id:f.id,state:f.state,meaning:f.meaning,keys:f.evidence.map(e=>e.keys),claimIds:f.evidence.map(e=>e.claimIds)}))};
 writeFileSync('.cache/expert-v11-product-track3-targeted-closure-20261203.json',JSON.stringify(report,null,2),'utf8');
 console.info('TRACK3_TARGETED',JSON.stringify(report));
},180_000);
it('targeted business pressure: confirmed native role conflict plus partner function; no role substitution',()=>{
 const p=prepareExpertReading('pressure',birth(1981,4,12,0,'male'),reference,period);
 const candidates=[
 [1984,8,20,1,'female'],[1983,2,22,7,'male'],[1982,12,21,6,'female'],[1982,9,23,16,'female'],[1986,4,14,14,'male']
 ] as const;
 const roles=['capital','production','responsibility','coordination'] as const;
 const rows=[];
 for(const [i,[y,m,d,h,s]] of candidates.entries()){
  const q=prepareExpertReading('counterpart'+i,birth(y,m,d,h,s),reference,period);
  const pair={prepared:q,subject:track3Binding(p),target:track3Binding(q),roles:[{personRef:p.person.personRef,roles},{personRef:q.person.personRef,roles}],resourceArrangement:'shared' as const};
  const x=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair});
  const f=x.chapters[0]!.findings.filter(f=>f.id.startsWith('business_role_conflict_')||f.id.startsWith('business_generation_'));
  for(const finding of f)for(const e of finding.evidence){
    const o=e.personRef===p.person.personRef?x.original:x.partnerOriginal!;
    expect(o.snapshotId).toBe(e.snapshotId);
    expect(e.claimIds.every(id=>o.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
  }
  rows.push({birth:candidates[i],pairState:x.chapters[0]!.pairState,pattern:x.chapters[0]!.pairPattern,findings:f.map(f=>({id:f.id,state:f.state,meaning:f.meaning,keys:f.evidence.map(e=>e.keys)}))});
  const restricted=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair:{...pair,roles:[{personRef:p.person.personRef,roles:['capital']},{personRef:q.person.personRef,roles:['capital']}]}});
  expect(restricted.chapters[0]!.findings.some(f=>f.id.includes('business_role_conflict_pressure_production_responsibility'))).toBe(false);
 }
 expect(rows.filter(r=>r.findings.some(f=>f.id.startsWith('business_role_conflict_')&&f.state==='limited')).length).toBeGreaterThanOrEqual(2);
 writeFileSync('.cache/expert-v11-product-track3-targeted-business-20261203.json',JSON.stringify(rows,null,2),'utf8');
 console.info('TRACK3_TARGETED_BUSINESS',JSON.stringify(rows));
},180_000);

it('independent incoming spouse root in a distinct actual annual window',()=>{
 const p=prepareExpertReading('new-annual-root',birth(1989,5,30,4,'female'),'2027-02-15T03:00:00.000Z',{startMonth:{year:2027,month:2},monthCount:1});
 const r=runExpertProductTrack3(p,{chapters:['romance.new','marriage.timing']});
 const newFunction=r.chapters[0]!.findings.filter(f=>f.id==='new_star_function'&&f.state==='established');
 for(const f of newFunction)for(const e of f.evidence)expect(e.original).toHaveProperty('state','formed');
 const actualFrames=[...(p.person.chronology?.scenarios[0]?.frames??[]),...(p.person.chronology?.scenarios[0]?.parentFrames??[])];
 const native=actualFrames.flatMap(f=>f.records.filter(r=>r.kind==='root'&&r.role==='new_temporal_root'&&r.state==='formed'&&r.certainty==='confirmed').map(r=>({frameId:f.id,target:r.target,recordRefs:r.recordRefs})));
 const relevant=native.filter(x=>x.target.endsWith(':stem:정')||x.target.endsWith(':stem:병'));
 if(relevant.length)expect(newFunction.length).toBeGreaterThan(0);
 writeFileSync('.cache/expert-v11-product-track3-formed-annual-20261203.json',JSON.stringify({native,relevant,findings:newFunction,chapterState:r.chapters[0]!.state},null,2),'utf8');
 console.info('TRACK3_ANNUAL_FORMED',JSON.stringify({native:native.length,relevant:relevant.length,found:newFunction.length}));
},180_000);

it('confirmed production-to-capital leg and spouse-direction comparison on targeted calendar charts',()=>{
 const roles=['capital','production','responsibility','coordination'] as const;
 const p=prepareExpertReading('production',birth(1971,1,31,9,'male'),reference,period);
 const q=prepareExpertReading('partner',birth(1986,1,13,5,'female'),reference,period);
 const pair={prepared:q,subject:track3Binding(p),target:track3Binding(q),roles:[{personRef:p.person.personRef,roles},{personRef:q.person.personRef,roles}],resourceArrangement:'shared' as const};
 const b=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair});
 const production=b.chapters[0]!.findings.filter(f=>f.id.startsWith('business_compound_production_capital_')&&f.state==='established');
 for(const f of production)for(const e of f.evidence){
   const source=e.personRef===p.person.personRef?b.original:b.partnerOriginal!;
   expect(source.snapshotId).toBe(e.snapshotId);
   expect(e.claimIds.every(id=>source.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
 }
 const a=prepareExpertReading('married-anchor',birth(1986,12,26,8,'male'),reference,period);
 const candidates=[[1985,8,11,16,'female'],[1985,7,14,0,'female'],[1986,1,13,5,'female'],[1986,2,6,17,'female'],[1982,4,1,14,'male'],[1982,12,21,6,'female'],[1982,4,7,6,'female']] as const;
 const rows=[];
 for(const [i,[y,m,d,h,s]] of candidates.entries()){
   const other=prepareExpertReading('married-other'+i,birth(y,m,d,h,s),reference,period);
   const x=runExpertProductTrack3(a,{chapters:['marriage.conjugal'],relationship:'married_couple',pair:{prepared:other,subject:track3Binding(a),target:track3Binding(other)}});
   const f=x.chapters[0]!.findings.filter(f=>(f.id.startsWith('conjugal_direction_')||f.id.startsWith('conjugal_spouse_role_direction_'))&&f.state!=='withheld');
   for(const finding of f)for(const e of finding.evidence){
     const source=e.personRef===a.person.personRef?x.original:x.partnerOriginal!;
     expect(source.snapshotId).toBe(e.snapshotId);
     expect(e.claimIds.every(id=>source.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
   }
   rows.push({birth:candidates[i],pairState:x.chapters[0]!.pairState,findings:f});
 }
 writeFileSync('.cache/expert-v11-product-track3-compound-pair-20261203.json',JSON.stringify({production,marriage:rows},null,2),'utf8');
 console.info('TRACK3_COMPOUND_PAIR',JSON.stringify({production:production.length,marriage:rows.map(r=>({birth:r.birth,pairState:r.pairState,directions:r.findings.length}))}));
 expect(production.length).toBeGreaterThan(0);
 const separate=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair:{...pair,resourceArrangement:'separate'}});
 expect(separate.chapters[0]!.findings.some(f=>f.id.startsWith('business_compound_production_capital_'))).toBe(false);
 const left=prepareExpertReading('bilateral-left',birth(1985,8,11,16,'female'),reference,period);
 const right=prepareExpertReading('bilateral-right',birth(1982,8,27,13,'male'),reference,period);
 const both=runExpertProductTrack3(left,{chapters:['business.partner'],relationship:'business_partner',pair:{prepared:right,subject:track3Binding(left),target:track3Binding(right),roles:[{personRef:left.person.personRef,roles},{personRef:right.person.personRef,roles}],resourceArrangement:'shared'}});
 const bilateral=both.chapters[0]!.pairPattern;
 expect(bilateral.supportPattern).toBe('bilateral_comparison');
 expect(bilateral.actualDependence).toBe('withheld');
 writeFileSync('.cache/expert-v11-product-track3-bilateral-20261203.json',JSON.stringify({bilateral,findings:both.chapters[0]!.findings.filter(f=>new Set(f.evidence.map(e=>e.personRef)).size===2)},null,2),'utf8');
 console.info('TRACK3_BILATERAL',JSON.stringify(bilateral));
},180_000);
