import {describe,it,expect} from 'vitest';
import type { BirthInput } from '../src/contracts/calculation.js';
import {calculateCanonicalSajuSnapshot} from '../src/calculation/calculation-engine.js';
import {PRODUCTION_DEFAULT_CALCULATION_POLICY} from '../src/production/production-calculation-policy.js';
import {buildExpertNatalResearchAssessment} from '../src/interpretation/expert-natal-research-assessment.js';
import {buildExpertTemporalChronology} from '../src/reading/expert-temporal-chronology.js';
import {runInterpretation} from '../src/interpretation/interpretation-engine.js';
import {createGeneralNatalMultifactorRegistry} from '../src/research/general-natal-multifactor-candidate.js';
import {createCareerMultifactorResearchRegistry} from '../src/research/career-natal-multifactor-candidate.js';
import {createWealthNatalMultifactorRegistry} from '../src/research/wealth-natal-multifactor-candidate.js';
import {createBusinessNatalMultifactorRegistry} from '../src/research/business-natal-multifactor-candidate.js';
import {createRelationshipNatalMultifactorRegistry} from '../src/research/relationship-natal-multifactor-candidate.js';
import {buildGeneralNatalMultifactorReport} from '../src/preview/general-natal-multifactor-report.js';
import {buildCareerMultifactorResearchReport} from '../src/preview/career-natal-multifactor-report.js';
import {buildWealthNatalMultifactorReport} from '../src/preview/wealth-natal-multifactor-report.js';
import {buildBusinessNatalMultifactorReport} from '../src/preview/business-natal-multifactor-report.js';
import {buildRelationshipNatalMultifactorReport} from '../src/preview/relationship-natal-multifactor-report.js';
import {attachExpertDomainContext,selectExactDomainRecords} from '../src/reading/expert-domain-context.js';



const now=new Date('2026-12-01T00:00:00Z');
const registries={general:createGeneralNatalMultifactorRegistry(),career:createCareerMultifactorResearchRegistry(),wealth:createWealthNatalMultifactorRegistry(),business:createBusinessNatalMultifactorRegistry(),relationship:createRelationshipNatalMultifactorRegistry()};
function freeze<T>(v:T,seen=new WeakSet<object>()):T{
  if(v===null||typeof v!=='object'||seen.has(v))return v;
  seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
}
function fixture(input:BirthInput){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const a=runInterpretation(snapshot,registries.general,{now}),b=runInterpretation(snapshot,registries.career,{now}),c=runInterpretation(snapshot,registries.wealth,{now}),d=runInterpretation(snapshot,registries.business,{now}),e=runInterpretation(snapshot,registries.relationship,{now});
  const reports={general:buildGeneralNatalMultifactorReport(snapshot,a,registries.general),career:buildCareerMultifactorResearchReport(snapshot,b,registries.career),wealth:buildWealthNatalMultifactorReport(snapshot,c,registries.wealth),business:buildBusinessNatalMultifactorReport(snapshot,d,registries.business),relationship:buildRelationshipNatalMultifactorReport(snapshot,e,registries.relationship)};
  return {snapshot,assessment,reports,executions:{general:a,career:b,wealth:c,business:d,relationship:e}};
}
const dated={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'} as const;
const link=(f:ReturnType<typeof fixture>,chronology?:ReturnType<typeof buildExpertTemporalChronology>)=>attachExpertDomainContext(f.snapshot,f.reports,f.executions,f.assessment,chronology);

import { runExpertSevenChapter,runExpertSevenChapters,renderExpertSevenChaptersHtml,EXPERT_SEVEN_CHAPTERS } from '../src/reading/expert-seven-chapters.js';
import {CHAPTER_FAMILIES,type ExpertSevenChapterId,type ChapterSpec} from '../src/research/expert-seven-chapter-rules.js';
const allIds=EXPERT_SEVEN_CHAPTERS.map(s=>s.id);
const inputOf=(f:ReturnType<typeof fixture>,chronology?:ReturnType<typeof buildExpertTemporalChronology>)=>({snapshot:f.snapshot,context:link(f,chronology),...(chronology?{chronology}:{})});
describe('기존 7분야 28개 챕터 선택 실행',()=>{
 it('지원 범위와 고유 식별자, 입력 선택 계약',()=>{
  expect(new Set(allIds).size).toBe(28);
  expect(EXPERT_SEVEN_CHAPTERS.filter(s=>s.support==='implemented')).toHaveLength(11);
  expect(EXPERT_SEVEN_CHAPTERS.filter(s=>s.support==='partial')).toHaveLength(16);
  expect(EXPERT_SEVEN_CHAPTERS.filter(s=>s.support==='unsupported')).toHaveLength(1);
  const f=fixture(dated),i=inputOf(f); freeze(i);
  const a=runExpertSevenChapter(i,'wealth.acquire');
  const b=runExpertSevenChapters(i,['wealth.acquire','career.employment','wealth.acquire']);
  expect(b.map(x=>x.chapterId)).toEqual(['wealth.acquire','career.employment']);
  expect(a).toEqual(b[0]);
  expect(runExpertSevenChapters(i,[])).toEqual([]);
  expect(()=>runExpertSevenChapter(i,'invalid' as ExpertSevenChapterId)).toThrow();
  expect(()=>runExpertSevenChapter({...i,snapshot:{...i.snapshot,snapshotId:'bad'}},'wealth.acquire')).toThrow('Chapter chart mismatch');
  const html=renderExpertSevenChaptersHtml(b);
  expect(html).toContain('data-chapter="wealth.acquire"');expect(html).toContain('data-chapter="career.employment"');
  expect(html).not.toContain('data-chapter="wealth.manage"');expect(html).toContain('상품 발급 HOLD');
 });
 it('재회는 상대 정보 없이 기능 회복과 혼동하지 않는다',()=>{
  const i=inputOf(fixture(dated));
  const r=runExpertSevenChapter(i,'romance.reunion');
  expect(r.support).toBe('unsupported');expect(r.coverage).toBe('unsupported');
  expect(r.functions).toEqual([]);expect(r.rules).toEqual([]);expect(r.claim.upstreamClaimRefs).toEqual([]);
  expect(r.requiresCompatibility).toBe(true);expect(r.eventPredictionAuthorized).toBe(false);
 });
 it('재물 획득은 생재 연결의 실제 성립과 유보를 구별한다',()=>{
  const mk=(year:number,month:number,day:number,hour:number,minute:number)=>inputOf(fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'}));
  const a=runExpertSevenChapter(mk(2003,8,2,17,17),'wealth.acquire'),b=runExpertSevenChapter(mk(1980,11,11,22,30),'wealth.acquire');
  expect(a.rules.some(r=>r.routes.some(x=>x.action==='뿌리를 둔 식신이 바로 아래 지지의 재성을 생함'&&x.state==='confirmed'))).toBe(true);
  expect(b.rules.every(r=>r.routes.every(x=>x.state!=='confirmed'))).toBe(true);
  expect(a.assessment.confirmedEdges).not.toEqual(b.assessment.confirmedEdges);
 });
 it('재물 획득과 축재는 동일 명식의 생성·제어 경로를 구별한다',()=>{
  const f=fixture({calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:true,hour:1,minute:17},sexForTraditionalCalculation:'female'});
  const [acquire,accumulate,manage]=runExpertSevenChapters(inputOf(f),['wealth.acquire','wealth.accumulate','wealth.manage']);
  expect(acquire!.rules.every(r=>r.from==='output'&&r.to==='wealth')).toBe(true);
  expect(accumulate!.rules.some(r=>r.from==='peer'&&r.to==='wealth'&&r.pressures.some(p=>p.state==='confirmed'&&p.sourcePathIds.includes('year:visible_stem:임')&&p.targetPathIds.includes('month:visible_stem:병')))).toBe(true);
  expect(manage!.rules.every(r=>r.from!=='peer')).toBe(true);
  expect(acquire!.rules.flatMap(r=>r.pressures)).toEqual([]);
  expect(accumulate!.paragraphs.some(p=>p.includes('기존 병약 제어'))).toBe(true);
 });
 it('성별 미확정·시주 미상에서 육친 및 배우자 의미의 적용을 제한한다',()=>{
  const i=inputOf(fixture({...dated,sexForTraditionalCalculation:'unspecified',time:{known:false}}));
  const r=runExpertSevenChapters(i,['marriage.spouse','family.children','romance.new']);
  for(const c of r){
   expect(c.kinObservations.every(k=>k.stars.length===0)).toBe(true);
   expect(c.functions.every(f=>!f.factPath.includes('.hour.'))).toBe(true);
   expect(c.coverage).not.toBe('bounded');
  }
 });
 it('기존 84명식에서 28개 후보의 실제 구조·근거·시간 연결 및 불변성 검증',()=>{
  let seed=0x4d591201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const sigs=new Set<string>(),metrics=new Map(allIds.map(id=>[id,{runs:0,active:0,withheld:0,temporal:0,signatures:new Set<string>(),patterns:new Set<string>()}]));
  for(let i=0;i<120&&sigs.size<84;i++){
   const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
   const f=fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
   const sig=Object.values(f.assessment.scenarios[0]!.pillars).map(p=>(p?.stem.value??'?')+(p?.branch.value??'?')).join('/');
   if(sigs.has(sig))continue;sigs.add(sig);
   const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:2026,month:2},monthCount:1,referenceDateTime:'2026-02-15T03:00:00Z'});
   const input=inputOf(f,c); freeze(f);freeze(input);
   const results=runExpertSevenChapters(input,allIds),catalog=new Set(input.context.evidenceCatalog.map(cl=>cl.claimId)),index=new Set(input.context.evidenceIndex.map(cl=>cl.claimId));
   expect(results).toHaveLength(28);
   for(const r of results){
    const id=r.chapterId as ExpertSevenChapterId,m=metrics.get(id)!,spec:ChapterSpec=EXPERT_SEVEN_CHAPTERS.find(s=>s.id===id)!;
    m.runs++;m.active+=Number(r.coverage==='bounded'||r.coverage==='partial');m.withheld+=Number(r.coverage==='withheld');m.temporal+=r.time.frames.length;
    m.signatures.add(JSON.stringify({state:r.assessment.state,functions:r.functions.map(f=>[f.tenGod,f.factPath,f.state,f.roots,f.localPaths.map(p=>p.state)]),edges:r.rules.map(r=>[r.from,r.to,r.state]),kin:r.kinObservations.map(k=>[k.role,k.stars,k.observedStars.map(x=>x.factPath)])}));
    m.patterns.add(JSON.stringify(r.meaningSources.map(s=>s.pattern)));
    expect(r.missingUpstreamIds).toEqual([]);
    expect(r.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&index.has(id))).toBe(true);
    expect(r.index.upstreamClaimRefs).toEqual(r.claim.upstreamClaimRefs);
    expect(r.productReleaseAuthorized).toBe(false);expect(r.eventPredictionAuthorized).toBe(false);
    if(!spec.kin)expect(r.functions.every(f=>spec.roles.some(role=>(CHAPTER_FAMILIES[role] as readonly string[]).includes(f.tenGod)))).toBe(true);
    expect(r.meaningSources.every(s=>spec.patterns.includes(s.pattern))).toBe(true);
    for(const fr of r.time.frames){
     const original=[...c.scenarios[0]!.frames,...c.scenarios[0]!.parentFrames].find(x=>x.id===fr.id)!;
     expect(fr.records.every(rec=>original.records.includes(rec))).toBe(true);
     expect(fr.records.every(rec=>selectExactDomainRecords(original,fr.keys).includes(rec))).toBe(true);
    }
    if(spec.support==='unsupported'){expect(r.coverage).toBe('unsupported');expect(r.functions).toEqual([]);expect(r.time.frames).toEqual([]);}
    else expect(input.context.domains.every(d=>r.paragraphs!==d.synthesis.paragraphs)).toBe(true);
   }
   expect(new Set(results.map(r=>r.claim.claimId)).size).toBe(28);
  }
  expect(sigs.size).toBe(84);
  for(const [id,m] of metrics){
   expect(m.runs).toBe(84);
   if(id!=='romance.reunion'){expect(m.signatures.size).toBeGreaterThan(1);expect(m.active).toBeGreaterThan(0);}
  }
  console.info('CHAPTER_CORPUS',JSON.stringify(Object.fromEntries([...metrics].map(([id,m])=>[id,{runs:m.runs,active:m.active,withheld:m.withheld,temporal:m.temporal,structures:m.signatures.size,patterns:m.patterns.size}]))));
 },300_000);
});
