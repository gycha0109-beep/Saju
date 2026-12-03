import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {EXPERT_CHAPTER_REGISTRY,expertProductChapterRegistry,prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {renderExpertIntegratedResearchHtml,describeExpertIntegratedReading} from '../src/preview/natal-five-domain-multifactor-reader.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth:BirthInput={calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:true,hour:1,minute:17},sexForTraditionalCalculation:'female'};
const registry=expertProductChapterRegistry(),ids=registry.map(c=>c.id);
describe('V1.1 product integration',()=>{
 it('runs all 34 chapters and preserves 19 V1 panels',()=>{
  expect(registry).toHaveLength(34);
  expect(registry.filter(c=>c.approval==='existing')).toHaveLength(19);
  expect(registry.filter(c=>c.approval==='bounded')).toHaveLength(8);
  expect(registry.every(c=>c.support==='implemented'&&!c.officialIssueAuthorized)).toBe(true);
  expect(EXPERT_CHAPTER_REGISTRY).toHaveLength(35);
  const p=prepareExpertReading('product-smoke',birth,reference,period);
  const old=runExpertReading(p,{chapters:ids});
  const result=runExpertReading(p,{chapters:ids,product:{}});
  expect(result.chapters).toHaveLength(34);
  expect(result.product.reviews).toHaveLength(15);
  expect(result.product.officialIssueAuthorized).toBe(false);
  expect(result.maySell).toBe(false);
  const catalog=new Map(result.evidenceCatalog.map(c=>[c.claimId,c]));
  const indexes=new Map(result.evidenceIndex.map(c=>[c.claimId,c]));
  for(const panel of result.chapters){
   expect(panel.support).toBe('implemented');
   expect(panel.paragraphs.length+(panel.detail??[]).reduce((n,d)=>n+d.paragraphs.length,0),panel.id).toBeGreaterThan(0);
   expect(panel.claimIds.every(id=>catalog.has(id)&&indexes.has(id))).toBe(true);
   if(registry.find(c=>c.id===panel.id)!.approval==='existing')expect(panel).toEqual(old.chapters.find(c=>c.id===panel.id));
   else{
    const claim=catalog.get(panel.claimIds[0]!)!;
    expect(claim.claimType).toBe('EXPERT_V11_PRODUCT_INTEGRATION');
    expect(claim.upstreamClaimRefs.length).toBeGreaterThan(0);
    expect(claim.upstreamClaimRefs.every(id=>catalog.has(id)&&indexes.has(id))).toBe(true);
   }
  }
  expect(new Set(result.product.reviews.map(r=>r.result.chapterId)).size).toBe(15);
  expect(()=>runExpertReading(p,{chapters:['romance.reunion'],product:{}})).toThrow();
  expect(renderExpertIntegratedResearchHtml(result)).toContain('HOLD');
  expect(describeExpertIntegratedReading(result)).toContain('지원');
 },180_000);
});
