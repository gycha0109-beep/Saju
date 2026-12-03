import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading} from '../src/reading/expert-reading-registry.js';
import {runExpertProductTrack3,TRACK3_CHAPTERS,track3Binding} from '../src/reading/expert-v11-product-track3-relationship.js';
it('84 fixed-calendar charts: evidence trace, distributions and examples',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>();
  const reference='2026-02-15T03:00:00.000Z',period={startMonth:{year:2026,month:2},monthCount:1};
  type Row={sig:string;birth:BirthInput;chapters:{id:string;state:string;findings:{id:string;state:string;meaning:string;proofCount:number;holds:readonly string[]}[]}[]};
  const rows:Row[]=[];
  const declared:Record<string,number>={}; const declaredExamples:Record<string,unknown>={}; const directCounts:Record<string,number>={};
  for(let i=0;i<120&&sigs.size<84;i++){
    const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
    const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
    const p=prepareExpertReading('corpus',birth,reference,period);
    const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
    if(sigs.has(sig))continue;
    sigs.add(sig);
    const before=track3Binding(p);
    const r=runExpertProductTrack3(p,{chapters:TRACK3_CHAPTERS});
    const known=new Set(r.original.evidenceCatalog.map(c=>c.claimId)),indexed=new Set(r.original.evidenceIndex.map(c=>c.claimId));
    const frames=new Map([...(p.person.chronology?.scenarios[0]?.frames??[]),...(p.person.chronology?.scenarios[0]?.parentFrames??[])].map(f=>[f.id,f]));
    expect(r.chapters).toHaveLength(5);expect(track3Binding(p)).toEqual(before);
    for(const c of r.chapters){
      expect(c.productReleaseAuthorized).toBe(false);
      for(const f of c.findings){
        if(f.state==='established'||f.state==='limited')expect(f.evidence.length).toBeGreaterThan(0);
        for(const e of f.evidence){
          expect(e.personRef).toBe('corpus');expect(e.snapshotId).toBe(before.snapshotId);
          expect(e.claimIds.every(id=>known.has(id)&&indexed.has(id))).toBe(true);
          if(e.researchClaimIds)expect(e.researchClaimIds.every(id=>id===r.researchEvidence.subject?.claim.claimId&&id===r.researchEvidence.subject?.index.claimId)).toBe(true);
          expect(e.frameIds.every(id=>frames.has(id))).toBe(true);
          if(c.chapterId==='marriage.timing')expect(e.frameIds.every(id=>frames.get(id)?.layers.length===1&&frames.get(id)?.layers[0]?.kind!=='monthly')).toBe(true);
        }
      }
    }
    const md=r.chapters.find(c=>c.chapterId==='marriage.timing')!.maritalDirectState;
    directCounts[md]=(directCounts[md]??0)+1;
    const romance=runExpertProductTrack3(p,{chapters:['romance.develop'],relationship:'romantic_partner'});
    for(const f of romance.chapters[0]!.findings.filter(f=>f.state!=='withheld')){
      const key=f.id+':'+f.state;declared[key]=(declared[key]??0)+1;
      declaredExamples[key]??={sig,birth,meaning:f.meaning,evidence:f.evidence};
      for(const e of f.evidence){
        expect(e.claimIds.every(id=>known.has(id)&&indexed.has(id))).toBe(true);
        expect(e.frameIds.every(id=>frames.has(id))).toBe(true);
        if(e.researchClaimIds)expect(e.researchClaimIds.every(id=>id===romance.researchEvidence.subject?.claim.claimId&&id===romance.researchEvidence.subject?.index.claimId)).toBe(true);
        if(e.frameIds.length)expect(e.recordRefs.every(ref=>e.frameIds.some(id=>frames.get(id)?.records.some(r=>r.recordRefs.includes(ref))))).toBe(true);
      }
    }
    rows.push({sig,birth,chapters:r.chapters.map(c=>({id:c.chapterId,state:c.state,findings:c.findings.map(f=>({id:f.id,state:f.state,meaning:f.meaning,proofCount:f.evidence.length,holds:f.holdReasons}))}))});
  }
  expect(rows).toHaveLength(84);
  const counts=Object.fromEntries(TRACK3_CHAPTERS.map(id=>{const entries=rows.flatMap(r=>r.chapters.filter(c=>c.id===id));return [id,Object.fromEntries(['established','limited','not_established','withheld'].map(s=>[s,entries.filter(e=>e.state===s).length]))];}));
  const kinds=Object.fromEntries(TRACK3_CHAPTERS.map(id=>{const f=rows.flatMap(r=>r.chapters.filter(c=>c.id===id).flatMap(c=>c.findings));return [id,Object.fromEntries([...new Set(f.map(x=>x.id))].map(k=>[k,Object.fromEntries(['established','limited','not_established','withheld'].map(s=>[s,f.filter(x=>x.id===k&&x.state===s).length]))]))];}));
  writeFileSync('.cache/expert-v11-product-track3-corpus-closure-20261203.json',JSON.stringify({seed:'0x4d591201',reference,period,counts,kinds,directCounts,declared,declaredExamples,rows},null,2),'utf8');
  console.info('TRACK3_CORPUS',JSON.stringify({counts,kinds}));
},900_000);
