import {describe,it,expect,beforeAll} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,EXPERT_CHAPTER_REGISTRY,type PreparedExpertReading} from '../src/reading/expert-reading-registry.js';
import {runExpertProductTrack3,track3Binding,TRACK3_CHAPTERS} from '../src/reading/expert-v11-product-track3-relationship.js';
import {TRACK3_SOURCES} from '../src/research/expert-v11-product-track3-sources.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const birth:BirthInput={calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:true,hour:1,minute:17},sexForTraditionalCalculation:'female'};
const targetBirth:BirthInput={calendarType:'solar',date:{year:1984,month:5,day:5},time:{known:true,hour:9,minute:30},sexForTraditionalCalculation:'male'};
describe('V1.1 product track 3 independent research',()=>{
  let p:PreparedExpertReading,q:PreparedExpertReading;
  beforeAll(()=>{
    p=prepareExpertReading('subject',birth,reference,period);
    q=prepareExpertReading('target',targetBirth,reference,period);
  },120_000);
  it('actual calendar, five selected chapters, distinct evidence and immutable release boundary',()=>{
    const before=JSON.stringify(track3Binding(p));
    const r=runExpertProductTrack3(p,{chapters:TRACK3_CHAPTERS});
    expect(r.chapters.map(x=>x.chapterId)).toEqual(TRACK3_CHAPTERS);
    expect(r.maySell).toBe(false);
    expect(r.productReleaseAuthorized).toBe(false);
    const ids=new Set(r.original.evidenceCatalog.map(x=>x.claimId));
    const indexes=new Set(r.original.evidenceIndex.map(x=>x.claimId));
    const refs=new Set([...(p.person.chronology?.scenarios[0]?.frames??[]),...(p.person.chronology?.scenarios[0]?.parentFrames??[])].flatMap(f=>f.records.flatMap(x=>x.recordRefs)));
    for(const c of r.chapters){
      expect(c.eventPredictionAuthorized).toBe(false);
      expect(c.relationshipEffect).toBe('withheld');
      expect(c.findings.length).toBeGreaterThan(0);
      expect(c.paragraphs.length).toBeGreaterThan(0);
      for(const f of c.findings)for(const e of f.evidence){
        expect(e.personRef).toBe('subject');
        expect(e.snapshotId).toBe(p.person.snapshot.snapshotId);
        expect(e.claimIds.every(id=>ids.has(id)&&indexes.has(id))).toBe(true);
        if(e.frameIds.length)expect(e.recordRefs.every(ref=>refs.has(ref))).toBe(true);
      }
    }
    const newChapter=r.chapters[0]!;
    expect(newChapter.findings.filter(f=>f.id.endsWith('_function')).every(f=>f.evidence.every(e=>typeof e.original==='object'&&e.original!==null&&'state' in e.original&&e.original.state==='formed'))).toBe(true);
    const timing=r.chapters[2]!;
    const allFrames=[...(p.person.chronology?.scenarios[0]?.frames??[]),...(p.person.chronology?.scenarios[0]?.parentFrames??[])];
    expect(timing.findings.flatMap(f=>f.evidence).every(e=>e.frameIds.every(id=>allFrames.some(x=>x.id===id&&x.layers.length===1&&x.layers[0]?.kind!=='monthly')))).toBe(true);
    expect(JSON.stringify(track3Binding(p))).toBe(before);
    expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='implemented')).toHaveLength(19);
    expect(Object.keys(TRACK3_SOURCES).length).toBeGreaterThanOrEqual(8);
    console.info('TRACK3_FOCUSED',JSON.stringify(r.chapters.map(c=>({id:c.chapterId,state:c.state,findings:c.findings.map(f=>({id:f.id,state:f.state,evidence:f.evidence.length})),requiredInputs:c.requiredInputs}))));
  },120_000);
  it('declared relationship and bound second chart are required; no pair catalog merging',()=>{
    const pair={prepared:q,subject:track3Binding(p),target:track3Binding(q)};
    const missing=runExpertProductTrack3(p,{chapters:['romance.develop','marriage.conjugal'],relationship:'romantic_partner'});
    expect(missing.chapters[0]!.findings.some(f=>f.id==='pair_boundary'&&f.state==='withheld')).toBe(true);
    expect(missing.chapters[1]!.findings.some(f=>f.id==='relationship_context'&&f.state==='withheld')).toBe(true);
    const mismatch=runExpertProductTrack3(p,{chapters:['marriage.conjugal'],relationship:'married_couple',pair:{...pair,target:{...pair.target,personRef:'wrong'}}});
    expect(mismatch.partnerOriginal).toBeNull();
    expect(mismatch.chapters[0]!.findings.some(f=>f.holdReasons.includes('person_snapshot_or_period_mismatch'))).toBe(true);
    const result=runExpertProductTrack3(p,{chapters:['marriage.conjugal'],relationship:'married_couple',pair});
    expect(result.partnerOriginal?.personRef).toBe('target');
    expect(result.chapters[0]!.relationshipEffect).toBe('withheld');
    expect(result.chapters[0]!.comparison).not.toBeNull();
    for(const e of result.chapters[0]!.findings.flatMap(f=>f.evidence)){
      const original=e.personRef==='subject'?result.original:result.partnerOriginal!;
      expect(e.snapshotId).toBe(original.snapshotId);
      expect(e.claimIds.every(id=>original.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
    }
  },120_000);
  it('business-specific role and resource input, both directions and no marital adoption',()=>{
    const pair={prepared:q,subject:track3Binding(p),target:track3Binding(q)};
    const missing=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair});
    expect(missing.partnerOriginal).toBeNull();
    expect(missing.chapters[0]!.findings.some(f=>f.holdReasons.includes('declared_business_roles_and_resource_arrangement_required'))).toBe(true);
    const roles=[{personRef:'subject',roles:['capital','production','responsibility','coordination'] as const},{personRef:'target',roles:['capital','production','responsibility','coordination'] as const}];
    const result=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair:{...pair,roles,resourceArrangement:'shared'}});
    expect(result.partnerOriginal?.personRef).toBe('target');
    const c=result.chapters[0]!;
    expect(c.comparison).toBeNull();
    expect(c.relationshipEffect).toBe('withheld');
    expect(c.findings.some(f=>f.id.startsWith('business_direction_')||f.id.startsWith('business_role_')||f.id==='business_pair_unconfirmed')).toBe(true);
    for(const f of c.findings.filter(f=>f.id.startsWith('business_direction_')||f.id.startsWith('business_role_'))){
      expect(new Set(f.evidence.map(e=>e.personRef))).toEqual(new Set(['subject','target']));
      expect(f.sourceRefs).toContain(TRACK3_SOURCES.business.id);
    }
    console.info('TRACK3_BUSINESS_PAIR',JSON.stringify(c.findings.map(f=>({id:f.id,state:f.state,people:[...new Set(f.evidence.map(e=>e.personRef))]}))));
  },120_000);
  it('unknown time and birth mismatch are not treated as established structure',()=>{
    const unknown=prepareExpertReading('unknown',{...birth,time:{known:false}},reference);
    const r=runExpertProductTrack3(unknown,{chapters:TRACK3_CHAPTERS});
    expect(r.chapters.every(c=>c.state==='withheld')).toBe(true);
    expect(()=>runExpertProductTrack3({...p,person:{...p.person,birth:targetBirth}},{chapters:['romance.new']})).toThrow('Track3 prepared evidence mismatch');
  },120_000);
});
