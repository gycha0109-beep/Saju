import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {expertProductChapterRegistry,prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
describe('V1.1 product corpus',()=>{
 it('84 fixed-seed charts x 34 actual product chapters',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const registry=expertProductChapterRegistry(),ids=registry.map(c=>c.id);
  const sigs=new Set<string>();
  const metrics=new Map(ids.map(id=>[id,{runs:0,clear:0,bounded:0,partial:0,withheld:0,unsupported:0,outputs:new Set<string>()}]));
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const p=prepareExpertReading('corpus',birth,'2026-02-15T03:00:00.000Z',{startMonth:{year:2026,month:2},monthCount:1});
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const old=runExpertReading(p,{chapters:ids});
   const r=runExpertReading(p,{chapters:ids,product:{}});
   const claims=new Map(r.evidenceCatalog.map(c=>[c.claimId,c])),index=new Map(r.evidenceIndex.map(c=>[c.claimId,c]));
   expect(r.chapters.map(x=>x.id)).toEqual(ids);
   expect(r.product.reviews.length).toBe(15);
   expect(r.maySell||r.productReleaseAuthorized||r.product.officialIssueAuthorized).toBe(false);
   for(const panel of r.chapters){
    const m=metrics.get(panel.id as typeof ids[number])!;
    m.runs++;m[panel.coverage]++;
    expect(panel.support).toBe('implemented');
    expect(panel.claimIds.every(id=>claims.get(id)?.snapshotId===p.person.snapshot.snapshotId&&index.has(id)),panel.id).toBe(true);
    m.outputs.add(JSON.stringify([panel.coverage,panel.paragraphs,panel.detail?.map(d=>[d.coverage,d.paragraphs])]));
    if(registry.find(c=>c.id===panel.id)!.approval==='existing')expect(panel).toEqual(old.chapters.find(c=>c.id===panel.id));
    else{
     const c=claims.get(panel.claimIds[0]!)!;
     expect(c.claimType).toBe('EXPERT_V11_PRODUCT_INTEGRATION');
     expect(c.upstreamClaimRefs.every(id=>claims.has(id)&&index.has(id)),panel.id).toBe(true);
    }
   }
   if(sigs.size%12===0)console.info('PRODUCT_CORPUS_PROGRESS',sigs.size, sigs.size*34);
  }
  expect(sigs.size).toBe(84);
  for(const [id,m] of metrics){expect(m.runs,id).toBe(84);expect(m.unsupported,id).toBe(0);expect(m.outputs.size,id).toBeGreaterThan(1);}
  console.info('PRODUCT_CORPUS_RESULT',JSON.stringify(Object.fromEntries([...metrics].map(([id,m])=>[id,{...m,outputs:m.outputs.size}]))));
 },900_000);
});
