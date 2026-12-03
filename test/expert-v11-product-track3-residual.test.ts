import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {runExpertProductTrack3,track3Binding,track3XianchiNayin} from '../src/reading/expert-v11-product-track3-relationship.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
it('Siku anchor nayin: element must match the branch group, not the candidate pillar',()=>{
  expect(track3XianchiNayin('무','오')).toMatchObject({nayin:'화',expectedElement:'화',state:'matched'});
  expect(track3XianchiNayin('갑','오')).toMatchObject({nayin:'금',expectedElement:'화',state:'not_matched'});
  expect(track3XianchiNayin('병','자')).toMatchObject({nayin:'수',expectedElement:'수',state:'matched'});
  expect(track3XianchiNayin('갑','축').state).toBe('withheld');
});
it('independent relationship and business roles: real fixed-calendar comparisons and negative input',()=>{
  const samples=[
    [1984,5,5,9,'female'],[1985,7,14,0,'female'],[1985,8,11,16,'female'],
    [1981,2,12,0,'male'],[1983,8,29,9,'female'],[1986,1,13,5,'female'],
    [1985,8,25,3,'male'],[1980,11,11,22,'female'],[1984,3,6,7,'male'],
    [1988,4,19,17,'female'],[1986,12,16,13,'female'],[1980,2,11,5,'male'],[1989,5,30,4,'female'],[1986,12,26,8,'male'],[1981,4,12,0,'male'],[1981,8,1,8,'male'],[1982,12,21,6,'female']
  ] as const;
  const prepared=samples.map(([year,month,day,hour,sexForTraditionalCalculation],i)=>{
    const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation};
    return prepareExpertReading('chart'+i,birth,reference,period);
  });
  const roles=['capital','production','responsibility','coordination'] as const;
  const rows:unknown[]=[];
  let businessSupport=0,businessConflict=0,businessHold=0,marriageSpecific=0,marriagePair=0;
  for(const [i,j] of [[0,4],[1,5],[2,6],[3,7],[4,8],[5,9],[6,10],[7,11],[8,1],[9,2],[10,3],[11,0],[2,0],[4,5],[12,13],[13,4],[14,5],[15,16]] as const){
    const p=prepared[i]!,q=prepared[j]!;
    const pair={prepared:q,subject:track3Binding(p),target:track3Binding(q)};
    const rolePlan=[{personRef:p.person.personRef,roles},{personRef:q.person.personRef,roles}];
    const business=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair:{...pair,roles:rolePlan,resourceArrangement:'shared'}});
    const romantic=runExpertProductTrack3(p,{chapters:['romance.develop'],relationship:'romantic_partner',pair});
    const married=runExpertProductTrack3(p,{chapters:['marriage.conjugal'],relationship:'married_couple',pair});
    const b=business.chapters[0]!,r=romantic.chapters[0]!,m=married.chapters[0]!;
    expect(b.relationshipEffect).toBe('withheld');
    expect(r.findings.some(f=>f.id.startsWith('conjugal_'))).toBe(false);
    expect(m.findings.some(f=>f.id.startsWith('develop_'))).toBe(false);
    const pairFindings=b.findings.filter(f=>new Set(f.evidence.map(e=>e.personRef)).size===2);
    for(const f of pairFindings)for(const e of f.evidence){
      const source=e.personRef===p.person.personRef?business.original:business.partnerOriginal!;
      expect(e.snapshotId).toBe(source.snapshotId);
      expect(e.claimIds.every(id=>source.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
    }
    if(pairFindings.some(f=>f.state==='established'))businessSupport++;
    if(pairFindings.some(f=>f.state==='limited'))businessConflict++;
    if(b.pairState==='withheld')businessHold++;
    if(m.findings.some(f=>f.id.startsWith('conjugal_')&&(f.state==='established'||f.state==='limited')))marriageSpecific++; if(m.findings.some(f=>f.id.startsWith('conjugal_independent_palace_alignment_')&&new Set(f.evidence.map(e=>e.personRef)).size===2&&f.state==='established'))marriagePair++;
    const summarize=(x:typeof b)=>({state:x.state,pairState:x.pairState,pairPattern:x.pairPattern,personalState:x.personalState,findings:x.findings.map(f=>({id:f.id,state:f.state,meaning:f.meaning,evidence:f.evidence.map(e=>({personRef:e.personRef,claimIds:e.claimIds,keys:e.keys,factPaths:e.factPaths,frameIds:e.frameIds,recordRefs:e.recordRefs}))}))});
    rows.push({i,j,births:[samples[i],samples[j]],business:summarize(b),romance:summarize(r),marriage:summarize(m)});
  }
  const p=prepared[0]!,q=prepared[4]!;
  const negative=runExpertProductTrack3(p,{chapters:['business.partner'],relationship:'business_partner',pair:{prepared:q,subject:track3Binding(p),target:track3Binding(q),roles:[{personRef:p.person.personRef,roles:['capital']},{personRef:'wrong',roles:['production']}],resourceArrangement:'shared'}});
  expect(negative.chapters[0]!.pairState).toBe('withheld');
  expect(negative.partnerOriginal).toBeNull();
  const counts={businessSupport,businessConflict,businessHold,marriageSpecific,marriagePair};
  writeFileSync('.cache/expert-v11-product-track3-pairs-closure-20261203.json',JSON.stringify({counts,rows},null,2),'utf8');
  console.info('TRACK3_PAIR_RESIDUAL',JSON.stringify(counts));
  expect(businessSupport).toBeGreaterThan(0);
  expect(businessConflict).toBeGreaterThan(0);
  expect(marriageSpecific).toBeGreaterThan(0); expect(marriagePair).toBeGreaterThan(0);
},900_000);
