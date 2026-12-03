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
import {attachExpertDomainContext,describeExpertDomainContext,resolveDomainOccurrence,selectExactDomainRecords} from '../src/reading/expert-domain-context.js';
import type {FlowFrame,FlowRecord} from '../src/reading/expert-temporal-flow-series.js';
import {renderNatalFiveDomainMultifactorResearchHtml} from '../src/preview/natal-five-domain-multifactor-reader.js';
import {getTenGod} from 'manseryeok';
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
const record=(target:string,routeKeys:readonly string[]=[]):FlowRecord=>({key:target,kind:'action',method:'fuyi',target,role:'test',state:'limited',certainty:'confirmed',routeKeys,eventKeys:[],sourceOccurrences:[],conditions:[],evidence:['year:stem:갑'],recordRefs:['evidence'],claimIds:['claim']});
const frame=(records:FlowRecord[]):FlowFrame=>({id:'f',start:'2026-01-01T00:00:00.000Z',endExclusive:'2026-02-01T00:00:00.000Z',layers:[],eligible:true,dayunKnown:true,finalClaimId:'claim',methodClaimIds:[],records,holdReasons:[]});
describe('기존 해석의 정확한 위치와 실제 기능 연결',()=>{
  it('정확한 위치·글자만 선택하고 동일 오행·타 위치·문장 내 단어는 제외',()=>{
    const f=frame([record('year:stem:갑'),record('month:stem:갑'),record('year:stem:을'),record('candidate',['year:stem:갑']),record('year:stem:갑:extra')]);
    expect(selectExactDomainRecords(f,['year:stem:갑']).map(r=>r.target)).toEqual(['year:stem:갑','candidate']);
  });
  it('동일 방법론 관계의 명시적 대상만 연결',()=>{
    const r={...record(JSON.stringify(['fuyi','year:stem:갑','helper'])+' / '+JSON.stringify(['geju','month:stem:병','core'])),kind:'relation' as const,role:'direct_method_relation'};
    expect(selectExactDomainRecords(frame([r]),['year:stem:갑'])).toHaveLength(1);
    expect(selectExactDomainRecords(frame([r]),['day:stem:갑'])).toHaveLength(0);
  });
  it('지지 대표 십신과 실제 지장간을 혼동하지 않는다',()=>{
    const {snapshot}=fixture(dated);
    expect(resolveDomainOccurrence(snapshot,'derivedFacts.tenGods.value.year.branch.value')?.keys).toEqual([]);
    const h=resolveDomainOccurrence(snapshot,'derivedFacts.hiddenStems.year.value.0');
    expect(h?.channel).toBe('hidden');expect(h?.keys).toContain('natal:year:'+h?.stem);
    if(snapshot.derivedFacts.dayMaster.status==='resolved'&&h?.stem)expect(h.tenGod).toBe(getTenGod(snapshot.derivedFacts.dayMaster.value.value,h.stem));
    expect(resolveDomainOccurrence(snapshot,'derivedFacts.tenGods.value.day.stem.value')).toBeUndefined();
  });
  it('원국·기존 시간 판정을 변경하지 않고 기존 T8 문단과 근거를 유지한다',()=>{
    const f=fixture(dated);
    const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:1986,month:1},monthCount:2,referenceDateTime:'1986-02-15T03:00:00Z'});
    freeze(f);freeze(c);
    const result=link(f,c),again=link(f,c);
    const ids=new Set(result.evidenceCatalog.map(x=>x.claimId)),idx=new Set(result.evidenceIndex.map(x=>x.claimId));
    for(const d of result.domains){
      for(const s of d.sections){
        const originals=[...f.reports[d.domain].sections,...(d.domain==='career'?f.reports.career.additionalVerifiedSections:[])];
        expect(originals.some(x=>x.paragraph===s.paragraph&&x.ruleId===s.ruleId)).toBe(true);
        expect(s.claim.upstreamClaimRefs.every(id=>ids.has(id)&&idx.has(id))).toBe(true);
        expect(s.domainOutcomeAuthorized).toBe(false);
      }
      expect(d.periodThemes.length).toBeGreaterThan(0);
      for(const t of d.periodThemes){
        const parent=c.scenarios[0]!.frames.find(x=>x.id===t.frameId)!;
        expect(parent.layers.some(x=>x.occurrenceKey===t.occurrenceKey)).toBe(true);
        expect(t.actualRecordKeys.every(key=>parent.records.some(r=>r.key===key&&r.target===t.stemKey))).toBe(true);
        expect(ids.has(t.claimId)&&idx.has(t.claimId)).toBe(true);
      }
    }
    expect(again.domains.map(d=>d.sections.map(s=>s.claim.claimId))).toEqual(result.domains.map(d=>d.sections.map(s=>s.claim.claimId)));
    expect(result.productReleaseAuthorized).toBe(false);
    expect(result.family.every(x=>x.interpretationCoverage==='insufficient_evidence')).toBe(true);
    expect(result.spouse.mayPredictMarriage).toBe(false);
    expect(result.shinsal.state).toBe('not_connected');
    const html=renderNatalFiveDomainMultifactorResearchHtml(f.snapshot,f.reports,{assessmentContext:f.assessment,assessment:[],additionalReading:[],domainContext:result});
    for(const x of ['원국과 시간별 작용 연결','기존 세운·월운 해석 주제','결혼·배우자','가족·육친','신살'])expect(html).toContain(x);
    expect(describeExpertDomainContext(result).length).toBeGreaterThanOrEqual(8);
  },60_000);
  it('다른 명식의 시간 결과 연결 금지',()=>{
    const f=fixture(dated),other=fixture({...dated,date:{year:1974,month:2,day:7}});
    const c=buildExpertTemporalChronology({snapshot:other.snapshot,assessment:other.assessment,startMonth:{year:1986,month:2},monthCount:1,referenceDateTime:'1986-02-15T03:00:00Z'});
    expect(()=>link(f,c)).toThrow('Domain chart mismatch');
  },30_000);
  it('출생시간 미상에서 확인되지 않은 시주를 생성하지 않는다',()=>{
    const f=fixture({...dated,time:{known:false}}),r=link(f);
    expect(r.domains.flatMap(d=>d.sections.flatMap(s=>s.occurrences)).every(o=>o.slot!=='hour')).toBe(true);
    expect(r.family.find(x=>x.scope==='children')?.observationCoverage).toBe('insufficient_input');
  });
});
describe('신규 달력 합성 명식 대조군',()=>{
  it('84개 서로 다른 명식에서 기존 출처 문단·십신 사실·실제 경로와 제한의 추적 및 차별성을 확인',()=>{
    let seed=0x4d591201;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const signatures=new Set<string>(),patterns=new Map<string,Set<string>>(),counts:Record<string,number>={};
    let links=0,restricted=0,hidden=0,temporal=0; const closureCounts={officerResourceConfirmed:0,foodKillConfirmed:0,monthlyComplete:0,natalDirectionDifference:0,temporalDirectionDifference:0,coexistence:0};
    for(let i=0;i<120&&signatures.size<84;i++){
      const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
      const f=fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
      const signature=Object.values(f.assessment.scenarios[0]!.pillars).map(p=>(p?.stem.value??'?')+(p?.branch.value??'?')).join('/');
      if(signatures.has(signature))continue;
      signatures.add(signature);
      const c=buildExpertTemporalChronology({snapshot:f.snapshot,assessment:f.assessment,startMonth:{year:2026,month:2},monthCount:1,referenceDateTime:'2026-02-15T03:00:00Z'});
      freeze(f);freeze(c);const r=link(f,c);
      const ids=new Set(r.evidenceCatalog.map(cl=>cl.claimId));
      expect(r.closure.unresolvedUpstreamIds).toEqual([]);
      expect(r.xianchiWitness.unresolvedUpstreamIds).toEqual([]);
      expect(r.romanceScope.unresolvedUpstreamIds).toEqual([]);
      expect(r.closure.monthly.every(m=>!m.annualExtensionAuthorized)).toBe(true);
      expect(r.closure.domainRelations.every(f=>!f.nettingAuthorized&&f.differences.every(d=>!d.oppositionInferred))).toBe(true);
      closureCounts.officerResourceConfirmed+=Number(r.closure.routes.some(x=>x.kind==='officer_resource'&&x.state==='confirmed'));
      closureCounts.foodKillConfirmed+=Number(r.closure.routes.some(x=>x.kind==='food_kill'&&x.state==='confirmed'));
      closureCounts.monthlyComplete+=Number(r.closure.monthly.length>0);
      closureCounts.natalDirectionDifference+=Number(r.closure.natalDirections.length>0);
      closureCounts.temporalDirectionDifference+=Number(r.closure.domainRelations.some(f=>f.differences.length>0));
      closureCounts.coexistence+=Number(r.closure.domainRelations.some(f=>f.coexistence));
      for(const d of r.domains){
        const set=patterns.get(d.domain)??new Set<string>();
        set.add(d.sections.map(s=>s.pattern+'|'+s.occurrences.map(o=>o.tenGod+':'+o.channel).join(',')).join('/'));patterns.set(d.domain,set);
        counts[d.domain]=(counts[d.domain]??0)+d.sections.length;
        for(const s of d.sections){
          expect(s.claim.upstreamClaimRefs.every(id=>ids.has(id))).toBe(true);
          for(const o of s.occurrences){
            expect(o).toEqual(resolveDomainOccurrence(f.snapshot,o.factPath));
            if(o.channel==='hidden')hidden++;
          }
          for(const fn of s.functions){
            expect(fn.methodPaths.every(p=>fn.occurrence.keys.includes(p.pathKey))).toBe(true);
            links+=fn.methodPaths.length;restricted+=fn.strength.filter(p=>p.state==='restricted').length;
          }
          temporal+=(s.temporal?.changes??[]).length;
        }
      }
      expect(r.productReleaseAuthorized).toBe(false);
    }
    expect(signatures.size).toBe(84);expect([...patterns.values()].every(s=>s.size>1)).toBe(true);
    expect(links).toBeGreaterThan(0);expect(hidden).toBeGreaterThan(0);expect(temporal).toBeGreaterThan(0);
    console.info('DOMAIN_CORPUS',JSON.stringify({charts:signatures.size,counts,patterns:Object.fromEntries([...patterns].map(([k,v])=>[k,v.size])),links,restricted,hidden,temporal,closureCounts}));
  },300_000);
});