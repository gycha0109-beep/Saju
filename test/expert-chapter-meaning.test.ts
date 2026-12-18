
import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {EXPERT_CHAPTER_REGISTRY,EXPERT_CHAPTER_PREVIOUS_REGISTRY,prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {prepareExpertCompatibilityPerson,compareExpertCompatibilityPeople} from '../src/reading/expert-compatibility-context.js';
import {CHAPTER_MEANING_PROFILES,CHAPTER_MEANING_SOURCES} from '../src/research/expert-chapter-meaning-sources.js';
import {CHAPTER_FAMILIES} from '../src/research/expert-seven-chapter-rules.js';
import {renderExpertIntegratedResearchHtml,describeExpertIntegratedReading} from '../src/preview/natal-five-domain-multifactor-reader.js';
const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const ids=EXPERT_CHAPTER_REGISTRY.map(c=>c.id);
const profiles=Object.keys(CHAPTER_MEANING_PROFILES);
const known:BirthInput={calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:true,hour:1,minute:17},sexForTraditionalCalculation:'female'};
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{
 if(v===null||typeof v!=='object'||seen.has(v))return v;
 seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
};
describe('심화 챕터 의미 검증',()=>{
 it('자원 투입·보존과 역할 준비 및 활동 형성의 별도 규칙',()=>{
  const p=freeze(prepareExpertReading('subject',known,reference,period));
  const r=runExpertReading(p,{chapters:['wealth.invest','wealth.manage','career.employment','career.promotion','career.honor','business.start','business.expand','business.aptitude','business.partner','romance.new','romance.develop','academic.learning','academic.exam','academic.admission']});
  const get=(id:string)=>r.meaningReviews.find(x=>x.chapterId===id)!;
  const invest=get('wealth.invest');
  expect(invest.findings.find(x=>x.id==='capital_competition')?.state).toBe('local_confirmed');
  expect(invest.edges.some(e=>e.from==='peer'&&e.to==='wealth'&&e.confirmedPressure.some(d=>d.sourcePathIds.includes('year:visible_stem:임')&&d.targetPathIds.includes('month:visible_stem:병')))).toBe(true);
  expect(r.originals.seven.find(x=>x.chapterId==='wealth.manage')?.rules.every(x=>x.from!=='peer')).toBe(true);
  expect(get('career.employment').axes.map(x=>x.axis.id)).toEqual(['requirements','readiness']);
  expect(get('career.promotion').axes.map(x=>x.axis.id)).toEqual(['resource_to_role','role_growth','capacity']);
  expect(r.chapters.find(x=>x.id==='career.honor')?.support).toBe('implemented');
  expect(get('career.honor').sourceReferences.some(x=>x.sourceId==='SRC-CHAPTER-CLOSURE-SANMING-GUAN')).toBe(true);
  expect(get('academic.admission').axes.map(x=>[x.axis.id,x.axis.temporal])).toEqual([['long_reception','long'],['long_expression','long'],['long_requirements','long']]);
  expect(get('career.promotion').findings.map(x=>x.id)).toContain('resource_role_capacity_same_window');
  expect(get('business.expand').findings.map(x=>x.id)).toContain('production_resource_obligation_same_window');
  expect(get('wealth.invest').findings.map(x=>x.id)).toContain('capital_preparation_competition_same_window');
  expect(get('business.aptitude').findings.map(x=>x.id)).toContain('autonomy_production_resource_same_window');
  expect(get('business.partner').findings.map(x=>x.id)).toContain('individual_partnership_readiness_same_window');
  expect(get('romance.new').findings.map(x=>x.id)).toContain('spouse_star_palace_formation_same_window');
  expect(get('romance.develop').findings.map(x=>x.id)).toContain('relationship_star_palace_same_window');
  // A single common record must not be used as proof for two independent axes.
  const romance=get('romance.new');
  const coexist=romance.findings.find(x=>x.id==='spouse_star_palace_formation_same_window')!;
  expect(coexist.meaning).toContain('형성 자체나 만남');
  const [a,b]=romance.axes;
  const distinct=!!a&&!!b&&a.records.some(x=>x.record.kind!=='relation'&&b.records.some(y=>y.frameId===x.frameId&&y.record.kind!=='relation'&&y.record.key!==x.record.key));
  expect(coexist.state==='local_confirmed').toBe(distinct);
  expect(get('business.start').findings.map(x=>x.id)).toContain('initial_output');
  expect(get('business.expand').findings.map(x=>x.id)).toContain('production_continuity');
  expect(get('academic.learning').axes.flatMap(x=>x.paths).every(x=>['정인','편인','식신','상관'].includes(x.tenGod))).toBe(true);
  expect(get('academic.exam').axes[0]!.paths.every(x=>['정관','편관'].includes(x.tenGod))).toBe(true);
  for(const q of r.meaningReviews)expect(q.eventPredictionAuthorized).toBe(false);
  const standalone=runExpertReading(p,{chapters:['wealth.invest']});
  expect(standalone.meaningReviews[0]).toEqual(invest);
  expect(standalone.meaningReviews).toHaveLength(1);
  expect(standalone.chapters[0]!.paragraphs).toEqual(invest.paragraphs);
  expect(standalone.chapters[0]!.claimIds).toContain(invest.claim.claimId);
  expect(renderExpertIntegratedResearchHtml(standalone)).toContain('챕터 지원 범위: 부분 지원');
  expect(describeExpertIntegratedReading(standalone)).toContain('부분 지원');
 },120_000);
 it('사업 적성 근거를 단독·복수 챕터와 한국어 Reader까지 전달한다',()=>{
  const businessBirth:BirthInput={calendarType:'solar',date:{year:1984,month:5,day:5},time:{known:true,hour:9,minute:30},sexForTraditionalCalculation:'female'};
  const p=freeze(prepareExpertReading('subject',businessBirth,reference,period));
  const single=runExpertReading(p,{chapters:['business.aptitude']});
  const multiple=runExpertReading(p,{chapters:['business.aptitude','business.start']});
  const review=single.meaningReviews.find(x=>x.chapterId==='business.aptitude')!;
  const multiReview=multiple.meaningReviews.find(x=>x.chapterId==='business.aptitude')!;
  const finding=review.findings.find(x=>x.id==='autonomy_production_resource_same_window')!;
  const claims=new Set(single.evidenceCatalog.map(x=>x.claimId));
  const indexes=new Set(single.evidenceIndex.map(x=>x.claimId));
  const chronology=p.person.chronology?.scenarios[0];
  const recordRefs=new Set([...(chronology?.frames??[]),...(chronology?.parentFrames??[])].flatMap(frame=>frame.records.flatMap(record=>record.recordRefs)));
  expect(finding.state).toBe('local_confirmed');
  expect(finding.claimIds.length).toBeGreaterThan(0);
  expect(finding.recordRefs.length).toBeGreaterThan(0);
  expect(finding.claimIds.every(id=>claims.has(id)&&indexes.has(id))).toBe(true);
  expect(finding.claimIds.every(id=>review.claim.upstreamClaimRefs.includes(id))).toBe(true);
  expect(finding.recordRefs.every(id=>recordRefs.has(id))).toBe(true);
  expect(single.evidenceCatalog.find(x=>x.claimId===review.claim.claimId)).toEqual(review.claim);
  expect(single.evidenceIndex.find(x=>x.claimId===review.claim.claimId)).toEqual(review.index);
  expect(single.chapters[0]!.claimIds).toContain(review.claim.claimId);
  expect(single.chapters[0]!.paragraphs).toEqual(review.paragraphs);
  expect(renderExpertIntegratedResearchHtml(single)).toContain('주도·산출·자원화의 독립 기록이 같은 기간에 공존');
  expect(multiReview).toEqual(review);
  expect(renderExpertIntegratedResearchHtml(multiple)).toContain('주도·산출·자원화의 독립 기록이 같은 기간에 공존');
 });
 it('기존 생재 성립과 반례 및 인성 과다 조절 조건을 챕터별로 유지',()=>{
  const mk=(year:number,month:number,day:number,hour:number,minute:number)=>prepareExpertReading('contrast',{calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'},reference);
  const a=runExpertReading(mk(2003,8,2,17,17),{chapters:['business.start']}).meaningReviews[0]!;
  const b=runExpertReading(mk(1980,11,11,22,30),{chapters:['business.start']}).meaningReviews[0]!;
  expect(a.findings.find(x=>x.id==='initial_resource_path')?.state).toBe('local_confirmed');
  expect(b.findings.find(x=>x.id==='initial_resource_path')?.state).toBe('conditional');
  expect(a.findings.find(x=>x.id==='initial_output')?.state).toBe('withheld');
  const learning=(hour:number)=>runExpertReading(mk(1958,2,18,hour,17),{chapters:['academic.learning']}).meaningReviews[0]!;
  expect(learning(1).findings.find(x=>x.id==='learning_excess_regulation')?.state).toBe('conditional');
  expect(learning(9).findings.find(x=>x.id==='learning_excess_regulation')?.state).toBe('withheld');
 });
 it('준비된 두 명식의 비교를 재계산 없이 재사용하고 관계별 증거를 분리',()=>{
  const subject=prepareExpertReading('subject',known,reference,period);
  const target=prepareExpertCompatibilityPerson('target',{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'male'},reference,period);
  Object.defineProperty(subject.person,'birth',{configurable:true,get(){throw new Error('subject birth recalculated');}});
  Object.defineProperty(target,'birth',{configurable:true,get(){throw new Error('target birth recalculated');}});
  const request={requestId:'snapshot-reuse-context',subjectPersonRef:'subject',targetPersonRef:'target',referenceDateTime:reference,period,relationshipContext:'married_couple' as const};
  const comparison=compareExpertCompatibilityPeople(subject.person,target,request);
  expect(comparison.subject.snapshot.snapshotId).toBe(subject.person.snapshot.snapshotId);
  expect(comparison.target.snapshot.snapshotId).toBe(target.snapshot.snapshotId);
  const result=runExpertReading(subject,{chapters:['marriage.timing','marriage.conjugal'],comparison:{result:comparison}});
  for(const id of ['marriage.timing','marriage.conjugal']){
   const pair=result.chapters.find(x=>x.id===id)?.detail?.find(x=>x.id===id+'.comparison');
   const sections=pair?.detail?.map(x=>x.pairEvidence?.sectionId)??[];
   expect(sections).toContain('core');
   expect(sections).toContain('temporal');
   expect(pair?.detail?.every(x=>x.claimIds.length===0)).toBe(true);
  }
  expect(result.compatibilityEvidenceSeparated).toBe(true);
  expect(result.maySell).toBe(false);
 }); it('재회 연구는 본인 근의 회복과 상대의 구조를 분리하며 미지원 유지',()=>{
  const p=freeze(prepareExpertReading('first',known,reference,period));
  const solo=runExpertReading(p,{chapters:['romance.reunion']});
  expect(solo.reunionBoundary?.pair).toBeUndefined();
  expect(solo.chapters[0]!.support).toBe('unsupported');
  expect(solo.chapters[0]!.coverage).toBe('unsupported');
  const target=freeze(prepareExpertCompatibilityPerson('second',{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'male'},reference,period));
  const comparison=compareExpertCompatibilityPeople(p.person,target,{requestId:'reunion-research',subjectPersonRef:'first',targetPersonRef:'second',referenceDateTime:reference,period,relationshipContext:'romantic_partner'});
  const both=runExpertReading(p,{chapters:['romance.reunion','romance.develop'],comparison:{result:comparison}});
  expect(both.reunionBoundary?.pair?.targetPersonRef).toBe('second');
  expect(both.reunionBoundary?.pair?.relationshipEffect).toBe('withheld');
  expect(both.reunionBoundary?.historyRequired).toBe(true);
  expect(both.reunionBoundary?.actualReunionAuthorized).toBe(false);
  expect(both.chapters[0]!.coverage).toBe('unsupported');
  const pair=both.chapters.find(x=>x.id==='romance.develop')?.detail?.find(x=>x.id==='romance.develop.comparison');
  expect(pair?.detail?.map(x=>x.pairEvidence?.sectionId)).toContain('core');
  expect(pair?.detail?.map(x=>x.pairEvidence?.sectionId)).toContain('temporal');
  expect(pair?.detail?.every(x=>x.claimIds.length===0)).toBe(true);
  expect(both.originals.seven.find(x=>x.chapterId==='romance.reunion')!.functions).toEqual([]);
  expect(both.reunionBoundary?.recovery.every(x=>x.change.state==='recovered'&&x.change.certainty==='confirmed')).toBe(true);
  const claim=both.evidenceCatalog.find(x=>x.claimType==='EXPERT_REUNION_RESEARCH_BOUNDARY')!;
  expect(claim.snapshotId).toBe(p.person.snapshot.snapshotId);
  expect(claim.upstreamClaimRefs.every(id=>both.evidenceCatalog.some(c=>c.claimId===id&&c.snapshotId===p.person.snapshot.snapshotId))).toBe(true);
  expect(both.evidenceIndex.some(x=>x.claimId===claim.claimId)).toBe(true);
  expect(both.maySell).toBe(false);
 },120_000);
 it('기존 84명식의 35개 후보 전체 실행과 독립 의미·원본 근거 검증',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  expect(EXPERT_CHAPTER_PREVIOUS_REGISTRY.filter(x=>x.support==='partial')).toHaveLength(20);
  const sigs=new Set<string>();
  const metrics=new Map(ids.map(id=>[id,{runs:0,clear:0,bounded:0,partial:0,withheld:0,unsupported:0,temporal:0,structures:new Set<string>(),confirmedFindings:new Set<string>(),limitedAxes:0}]));
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
   const p=prepareExpertReading('corpus',birth,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const before=[p.person.snapshot.calculationHash,p.person.assessment.scenarios[0]!.integratedYongshin.claim.claimId,...(p.person.chronology?.scenarios.map(c=>c.claim.claimId)??[])];
   freeze(p);
   const r=runExpertReading(p,{chapters:ids});
   const catalog=new Map(r.evidenceCatalog.map(c=>[c.claimId,c])),index=new Set(r.evidenceIndex.map(c=>c.claimId));
   expect(r.chapters).toHaveLength(35);expect(r.meaningReviews).toHaveLength(20);
   expect(r.chapters.map(c=>c.id)).toEqual(ids);
   expect(r.reunionBoundary?.support).toBe('unsupported');
   expect([p.person.snapshot.calculationHash,p.person.assessment.scenarios[0]!.integratedYongshin.claim.claimId,...(p.person.chronology?.scenarios.map(c=>c.claim.claimId)??[])]).toEqual(before);
   const g=p.context.domains.find(d=>d.domain==='general')!.synthesis;
   const spouse=p.context.kin.find(k=>k.rule.role==='spouse')!;
   const c=p.person.chronology!.scenarios[0]!;
   const frames=new Map([...c.frames,...c.parentFrames].map(f=>[f.id,f]));
   for(const panel of r.chapters){
    const m=metrics.get(panel.id as typeof ids[number])!;
    m.runs++;m[panel.coverage]++;
    expect(panel.support).toBe(EXPERT_CHAPTER_REGISTRY.find(x=>x.id===panel.id)!.support);
    expect(panel.claimIds.every(id=>catalog.get(id)?.snapshotId===p.person.snapshot.snapshotId&&index.has(id))).toBe(true);
    const rev=r.meaningReviews.find(x=>x.chapterId===panel.id);
    if(rev){
     const prof=CHAPTER_MEANING_PROFILES[panel.id]!;
     expect(panel.paragraphs).toEqual(rev.paragraphs);
     expect(rev.unresolved).toEqual([]);
     expect(rev.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&index.has(id))).toBe(true);
     expect(rev.index.upstreamClaimRefs).toEqual(rev.claim.upstreamClaimRefs);
     expect(rev.sourceReferences.map(x=>x.sourceId)).toEqual(prof.sourceIndices.map(i=>CHAPTER_MEANING_SOURCES[i]!.sourceId));
     expect(rev.findings.every(f=>f.claimIds.every(id=>rev.claim.upstreamClaimRefs.includes(id)))).toBe(true);
     expect(rev.findings.every(f=>f.state!=='local_confirmed'||f.claimIds.length>0)).toBe(true);
     for(const a of rev.axes){
      const source=a.axis.scope==='palace'?spouse.palaceFunctions:a.axis.scope==='spouse_star'?spouse.functions:g.functions;
      const allowed=a.axis.scope==='spouse_star'?spouse.rule.stars:a.axis.families.flatMap(f=>CHAPTER_FAMILIES[f]);
      for(const path of a.paths){
       const original=source.find(f=>f.occurrence.factPath===path.factPath)!;
       expect(original).toBeDefined();expect(allowed.includes(path.tenGod)).toBe(true);
       const active=original.strength.some(p=>p.state==='effective')||original.functional.some(p=>p.state==='working')||original.localPaths.some(p=>p.state==='effective');
       const restricted=original.strength.some(p=>p.state==='restricted')||original.functional.some(p=>p.state==='limited')||original.localPaths.some(p=>p.state==='damaged')||original.stemSettlements.some(p=>p.state==='impaired'||p.state==='constrained');
       expect(path.active).toBe(active);expect(path.restricted).toBe(restricted);
      }
      for(const rec of a.records){expect(frames.get(rec.frameId)?.records.includes(rec.record)).toBe(true);expect(rec.record.certainty).toBe('confirmed');}
      if(a.axis.temporal==='long')expect(a.records.every(x=>x.layers.length===1&&x.layers[0]?.kind!=='monthly')).toBe(true);
      for(const ch of a.changes)expect(c.transitions.some(t=>t.beforeId===ch.beforeId&&t.afterId===ch.afterId&&t.changes.some(z=>z===ch.change))).toBe(true);
      m.temporal+=a.records.length;m.limitedAxes+=Number(a.state==='mixed'||a.state==='limited');
     }
     // Only state and interpreted condition differences count, not titles, positions, dates or opaque IDs.
     m.structures.add(JSON.stringify({states:rev.axes.map(a=>a.state),findings:rev.findings.map(x=>x.state),temporal:rev.axes.map(a=>[...new Set(a.changes.map(t=>t.change.state))].sort())}));
     for(const finding of rev.findings.filter(f=>f.state==='local_confirmed'))m.confirmedFindings.add(finding.id);
     expect(rev.productReleaseAuthorized).toBe(false);expect(rev.eventPredictionAuthorized).toBe(false);
    }else if(panel.id==='romance.reunion'){
     expect(panel.coverage).toBe('unsupported');expect(r.reunionBoundary?.actualReunionAuthorized).toBe(false);
    }else{
     const seven=r.originals.seven.find(x=>x.chapterId===panel.id);
     const health=r.originals.health.find(x=>'health.'+x.chapterId===panel.id);
     if(seven){expect(seven.missingUpstreamIds).toEqual([]);m.structures.add(JSON.stringify({state:seven.assessment.state,roles:[...new Set(seven.functions.map(f=>f.tenGod+':'+f.state))].sort(),edges:seven.rules.map(x=>x.state)}));m.temporal+=seven.time.frames.length;}
     else{expect(health).toBeDefined();expect(health!.medicalPredictionAuthorized).toBe(false);m.structures.add(JSON.stringify(health!.scenarios.map(s=>s.paragraphs.map(x=>[x.stage,x.text]))));}
    }
   }
  }
  expect(sigs.size).toBe(84);
  console.info('CHAPTER_MEANING_CORPUS',JSON.stringify(Object.fromEntries([...metrics].map(([id,m])=>[id,{...m,structures:m.structures.size,confirmedFindings:[...m.confirmedFindings]}]))));

  for(const [id,m] of metrics){expect(m.runs).toBe(84);if(id==='romance.reunion'){expect(m.unsupported).toBe(84);}else{expect(m.structures.size,id+" 구조 차이").toBeGreaterThan(1);expect(m.clear+m.bounded+m.partial,id+" 판독 가능").toBeGreaterThan(0);}}
  for(const id of profiles)expect(metrics.get(id as typeof ids[number])!.confirmedFindings.size,id+" 실제 확인 조건").toBeGreaterThan(0);

 },900_000);
});
