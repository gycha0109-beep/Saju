import {buildExpertAcademicFinal,runExpertAcademicChapter,renderAcademicFinalHtml,reviewAcademicChains,reviewAcademicPeriods,academicStarTarget,evaluateAcademicStars} from '../src/reading/expert-academic-final.js';
import type {Path} from '../src/interpretation/expert-natal-geju-judgment.js';
import type {ExpertNatalResearchAssessment} from '../src/interpretation/expert-natal-research-assessment.js';
import type {FlowFrame,FlowLayer,FlowRecord} from '../src/reading/expert-temporal-flow-series.js';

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
import {attachExpertDomainContext} from '../src/reading/expert-domain-context.js';
import {buildExpertAcademicDomain,renderExpertAcademicHtml} from '../src/reading/expert-academic-domain.js';
const now=new Date('2026-12-01T00:00:00Z');
const registries={general:createGeneralNatalMultifactorRegistry(),career:createCareerMultifactorResearchRegistry(),wealth:createWealthNatalMultifactorRegistry(),business:createBusinessNatalMultifactorRegistry(),relationship:createRelationshipNatalMultifactorRegistry()};
const dated={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'} as const;
function freeze<T>(v:T,seen=new WeakSet<object>()):T{
  if(v===null||typeof v!=='object'||seen.has(v))return v;
  seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
}
function fixture(input:BirthInput,withTime=false,window={startMonth:{year:1986,month:2},monthCount:3,referenceDateTime:'1986-02-15T03:00:00Z'}){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const a=runInterpretation(snapshot,registries.general,{now}),b=runInterpretation(snapshot,registries.career,{now}),c=runInterpretation(snapshot,registries.wealth,{now}),d=runInterpretation(snapshot,registries.business,{now}),e=runInterpretation(snapshot,registries.relationship,{now});
  const reports={general:buildGeneralNatalMultifactorReport(snapshot,a,registries.general),career:buildCareerMultifactorResearchReport(snapshot,b,registries.career),wealth:buildWealthNatalMultifactorReport(snapshot,c,registries.wealth),business:buildBusinessNatalMultifactorReport(snapshot,d,registries.business),relationship:buildRelationshipNatalMultifactorReport(snapshot,e,registries.relationship)};
  const chronology=withTime?buildExpertTemporalChronology({snapshot,assessment,...window}):undefined;
  const context=attachExpertDomainContext(snapshot,reports,{general:a,career:b,wealth:c,business:d,relationship:e},assessment,chronology);
  freeze(snapshot);freeze(assessment);freeze(context);freeze(chronology);
  return {snapshot,context,chronology,assessment};
}
describe('학업 독립 연구 규칙',()=>{
  it('기존 실제 근과 제한을 보존하며 84개 비중복 합성 명식에서 결과 단정 및 관련 없는 역할을 배제한다',()=>{
    let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const signatures=new Set<string>();const groups=new Map<string,Set<string>>();const routeStates=new Map<string,number>();let working=0,limited=0,observed=0,excluded=0,pairs=0,oppositions=0;
    for(let i=0;i<120&&signatures.size<84;i++){
      const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
      const f=fixture({...dated,date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
      const signature=Object.values(f.assessment.scenarios[0]!.pillars).map(p=>(p?.stem.value??'?')+(p?.branch.value??'?')).join('/');
      if(signatures.has(signature))continue;signatures.add(signature);
      const r=buildExpertAcademicDomain(f.snapshot,f.context,f.chronology);
      const orig=f.context.domains.find(x=>x.domain==='general')!.synthesis.functions;
      const signatureRole=r.functions.map(o=>o.occurrence.tenGod).sort().join('|');const states=groups.get(signatureRole)??new Set<string>();states.add(r.functions.map(o=>o.occurrence.tenGod+':'+o.state).sort().join('|'));groups.set(signatureRole,states);
      for(const route of r.routes){expect(f.context.domains.find(x=>x.domain==='general')!.synthesis.routes).toContain(route);routeStates.set(route.state,(routeStates.get(route.state)??0)+1);}
      pairs+=r.pairs.length;oppositions+=r.resourceOutputOppositions.length;
      expect(r.functions.filter(o=>['정관','편관'].includes(o.occurrence.tenGod)).every(o=>r.routes.some(route=>[route.helper,...route.supporting,...route.opposing].some(p=>o.occurrence.keys.includes(p.position+':'+p.component+':'+p.stem))))).toBe(true);
      for(const o of r.functions){
        const x=orig.find(t=>t.occurrence.factPath===o.occurrence.factPath)!;
        expect(o.occurrence).toEqual(x.occurrence);
        expect(['정인','편인','식신','상관','정관','편관']).toContain(o.occurrence.tenGod);
        expect(o.occurrence.channel).not.toBe('branch');
        const hasLimit=x.strength.some(p=>p.state==='restricted')||x.functional.some(p=>p.state==='limited')||x.stemSettlements.some(p=>['impaired','constrained'].includes(p.state))||x.localPaths.some(p=>p.state==='damaged');
        if(hasLimit){expect(['limited','mixed']).toContain(o.state);limited++;}
        if(o.state==='working')working++;
        if(o.state==='observed')observed++;
      }
      excluded+=orig.filter(x=>['비견','겁재','정재','편재'].includes(x.occurrence.tenGod)).length;
      expect(r.claim.upstreamClaimRefs.every(id=>f.context.evidenceCatalog.some(c=>c.claimId===id)&&f.context.evidenceIndex.some(e=>e.claimId===id))).toBe(true);
      expect(r.claim.claimId).toBe(buildExpertAcademicDomain(f.snapshot,f.context).claim.claimId);
      expect(r.paragraphs).not.toEqual(f.context.domains.find(d=>d.domain==='career')!.synthesis.paragraphs);
      expect(r.productReleaseAuthorized).toBe(false);
      expect(r.paragraphs.join(' ')).not.toMatch(/반드시 합격|합격한다|불합격한다|IQ\s*\d|합격률\s*\d/u);
    }
    expect(signatures.size).toBe(84);expect(working).toBeGreaterThan(0);expect(limited).toBeGreaterThan(0);expect(observed).toBeGreaterThan(0);expect(excluded).toBeGreaterThan(0);
    const contrasts=[...groups.values()].filter(s=>s.size>1).length;expect(contrasts).toBeGreaterThan(0);console.log('academic synthetic:',signatures.size,{working,limited,observed,excluded,contrasts,pairs,oppositions,routes:Object.fromEntries(routeStates)});
  },180_000);
  it('관인 경로의 국소 연결 충족과 불충족을 구별하고 둘 다 전체 성립으로 승격하지 않는다',()=>{
    const a=fixture({...dated,date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30}});
    const b=fixture({...dated,date:{year:1983,month:6,day:21},time:{known:true,hour:17,minute:30}});
    const x=buildExpertAcademicDomain(a.snapshot,a.context),y=buildExpertAcademicDomain(b.snapshot,b.context);
    const officer=(r:typeof x)=>r.routes.filter(t=>['정관이 인성으로 이어짐','정관이 인성을 생함','칠살이 인성을 생함'].includes(t.action));
    expect(officer(x).some(r=>r.active&&r.completed&&r.helper.activeRoots.includes('year')&&r.state==='withheld')).toBe(true);
    expect(officer(y).some(r=>!r.active&&!r.completed&&r.helper.activeRoots.length===0)).toBe(true);
    expect(officer(x).every(r=>r.state!=='confirmed')).toBe(true);
    expect(x.chapters[1]?.paragraphs).not.toEqual(y.chapters[1]?.paragraphs);
  });
  it('인성에서 식상으로 이어지는 확정 경로와 조건부 살인 및 비학업 경로를 구별한다',()=>{
    const make=(year:number,month:number,day:number,hour:number,minute:number)=>fixture({...dated,date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:'female'});
    const a=make(1958,2,18,20,30),b=make(1954,1,21,5,17),c=make(1973,8,28,5,17);
    const x=buildExpertAcademicDomain(a.snapshot,a.context),y=buildExpertAcademicDomain(b.snapshot,b.context),z=buildExpertAcademicDomain(c.snapshot,c.context);
    expect(x.routes.some(r=>r.action.includes('시주의 식상으로 이어짐')&&r.state==='confirmed')).toBe(true);
    expect(y.routes.some(r=>r.action.startsWith('칠살이 인성으로 이어지는 살인상생 후보')&&r.state==='conditional')).toBe(true);
    expect(c.context.domains.find(d=>d.domain==='general')!.synthesis.routes.some(r=>r.action==='재성이 정관을 생함'&&r.state==='confirmed')).toBe(true);
    expect(z.routes.some(r=>r.action==='재성이 정관을 생함')).toBe(false);
  });

  it('시각 미상과 신살 미등록은 유보하며 시주를 만들지 않는다',()=>{
    const f=fixture({...dated,time:{known:false}});const r=buildExpertAcademicDomain(f.snapshot,f.context);
    expect(r.functions.every(x=>x.occurrence.slot!=='hour')).toBe(true);
    expect(r.holds.join(' ')).toContain('시각');expect(r.holds.join(' ')).toContain('문창');
  });
  it('시간 출처와 경계를 기존 기록에 결속하고 한국어 HTML을 생성한다',()=>{
    const f=fixture(dated,true);const r=buildExpertAcademicDomain(f.snapshot,f.context,f.chronology);
    expect(r.frames.length).toBeGreaterThan(0);
    const frames=f.chronology!.scenarios[0]!.frames.concat(f.chronology!.scenarios[0]!.parentFrames);
    for(const frame of r.frames){
      const original=frames.find(x=>x.id===frame.id)!;
      expect(frame.start).toBe(original.start);expect(frame.endExclusive).toBe(original.endExclusive);
      expect(frame.records.every(x=>original.records.some(y=>y===x))).toBe(true);
    }
    expect(renderExpertAcademicHtml(r)).toContain('학업·시험');expect(renderExpertAcademicHtml(r)).toContain(r.claim.claimId);
    expect(r.claim.claimId).toBe(buildExpertAcademicDomain(f.snapshot,f.context,f.chronology).claim.claimId);
  },60_000);
});


describe('학업 의미 보강 및 심화 챕터',()=>{
  it('동일 기존 84명식에서 정확한 근거, 인성·식상·재성 제약 및 격국·방법별 차이를 대조',()=>{
    let seed=0x4d591201;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const signatures=new Set<string>(),groups=new Map<string,Set<string>>(),details=new Map<string,Set<string>>();
    let support=0,restricted=0,output=0,outputLimited=0,pressure=0,wealthPressure=0,resourceOutlet=0,oppositions=0,officerComplete=0,killComplete=0,officerPartial=0,killPartial=0,starHits=0,schoolHits=0;
    for(let i=0;i<120&&signatures.size<84;i++){
      const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
      const f=fixture({...dated,date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
      const n=f.assessment.scenarios[0]!;
      const signature=Object.values(n.pillars).map(p=>(p?.stem.value??'?')+(p?.branch.value??'?')).join('/');
      if(signatures.has(signature))continue;signatures.add(signature);
      const r=buildExpertAcademicFinal({snapshot:f.snapshot,context:f.context,assessment:f.assessment});
      const original=f.context.domains.find(x=>x.domain==='general')!.synthesis;
      const res=r.resource.map(x=>x.occurrence.tenGod).sort().join('|');
      const states=groups.get(res)??new Set<string>();
      states.add(r.resource.map(x=>[x.occurrence.tenGod,x.state,x.strength.map(p=>p.phase+':'+p.roots.join(',')).join('/'),x.localPaths.map(p=>p.phase+':'+p.rootPositions.join(',')).join('/')].join(':')).sort().join('|'));
      groups.set(res,states);
      const ten=r.base.functions.map(x=>x.occurrence.tenGod).sort().join('|');const p=details.get(ten)??new Set<string>();
      p.add(JSON.stringify([n.patternJudgment.selected?.family,n.patternJudgment.status,n.integratedYongshin.methods.map(m=>[m.method,m.candidates.map(c=>c.direction+':'+c.certainty).sort()])]));
      details.set(ten,p);
      for(const x of r.resource.concat(r.output)){
        const o=original.functions.find(v=>v.occurrence.factPath===x.occurrence.factPath)!;
        expect(x.occurrence).toEqual(o.occurrence);expect(x.methodPaths).toEqual(o.methodPaths);expect(x.localPaths).toEqual(o.localPaths);
      }
      expect(r.strength?.verdict).toBe(n.strengthJudgment.verdict);
      expect(r.strength?.patternStatus).toBe(n.patternJudgment.status);
      expect(r.resourcePressure.every(d=>n.bingyakUse.diseases.includes(d)&&d.kind==='concentration_pressure')).toBe(true);
      expect(r.wealthResource.every(d=>n.bingyakUse.diseases.includes(d)&&d.kind==='control_pressure')).toBe(true);
      expect(r.fuyi.every(t=>n.fuyiUse.routes.includes(t))).toBe(true);
      expect(r.chains.every(t=>!t.fullStructure||t.upstreamState==='confirmed'&&Object.values(t.conditions).every(Boolean))).toBe(true);
      expect(r.star.academicOutcomeAuthorized).toBe(false);
      expect(r.chapters.every(ch=>ch.productReleaseAuthorized===false&&ch.claim.upstreamClaimRefs.every(id=>f.context.evidenceCatalog.some(x=>x.claimId===id)&&f.context.evidenceIndex.some(e=>e.claimId===id)))).toBe(true);
      support+=r.resource.filter(v=>v.state==='working').length;restricted+=r.resource.filter(v=>v.state==='limited'||v.state==='mixed').length;
      output+=r.output.filter(v=>v.state==='working').length;outputLimited+=r.output.filter(v=>v.state==='limited'||v.state==='mixed').length;
      pressure+=r.resourcePressure.length;wealthPressure+=r.wealthResource.length;resourceOutlet+=r.actualResourceOutputRoutes.filter(v=>v.state==='confirmed').length;
      oppositions+=r.base.resourceOutputOppositions.length;officerComplete+=r.chains.filter(x=>x.kind==='officer_resource'&&x.fullStructure).length;killComplete+=r.chains.filter(x=>x.kind==='kill_resource'&&x.fullStructure).length;
      officerPartial+=r.chains.filter(x=>x.kind==='officer_resource'&&!x.fullStructure).length;killPartial+=r.chains.filter(x=>x.kind==='kill_resource'&&!x.fullStructure).length;
      starHits+=r.star.wenchang.reduce((s,w)=>s+w.hits.length,0);schoolHits+=r.star.school.hits.length;
    }
    expect(signatures.size).toBe(84);expect(support).toBeGreaterThan(0);expect(restricted).toBeGreaterThan(0);expect(output).toBeGreaterThan(0);expect(oppositions).toBeGreaterThan(0);expect(starHits).toBeGreaterThan(0);
    const sameResourceDifferent=[...groups.values()].filter(x=>x.size>1).length,sameRolesDifferent=[...details.values()].filter(x=>x.size>1).length;
    expect(sameResourceDifferent).toBeGreaterThan(0);expect(sameRolesDifferent).toBeGreaterThan(0);
    console.log('ACADEMIC_FINAL_84',JSON.stringify({charts:signatures.size,sameResourceDifferent,sameRolesDifferent,support,restricted,output,outputLimited,pressure,wealthPressure,resourceOutlet,oppositions,officerComplete,killComplete,officerPartial,killPartial,starHits,schoolHits}));
  },180_000);
  it('관인과 살인 전체 성립 및 제한 — 공통 엔진의 합성 판정 기록을 그대로 보존',()=>{
    const helper:Path={position:'month',component:'stem',stem:'을',role:'정관',roots:['year'],activeRoots:['year'],rootLimitations:[],limitations:[]};
    const formed={status:'established',formation:'formed',monthLimits:[]} as const;
    type R=ExpertNatalResearchAssessment['scenarios'][number]['gejuUse']['routes'][number];
    const route=(action:string,over:Partial<R>={}):R=>({action,basis:'rooted_exposure',helper,active:true,completed:true,balancePending:false,opposing:[],supporting:[],state:'confirmed',...over});
    const officer=route('정관이 인성을 생함'),kill=route('칠살이 인성을 생함',{helper:{...helper,role:'편관'}});
    const r=reviewAcademicChains([officer,kill,{...officer,active:false,completed:false,state:'conditional'},{...kill,balancePending:true,state:'conditional'},{...officer,state:'withheld'}],formed);
    expect(r.map(x=>[x.kind,x.fullStructure])).toEqual([['officer_resource',true],['kill_resource',true],['officer_resource',false],['kill_resource',false],['officer_resource',false]]);
    expect(r[2]?.holds).toContain('connected');expect(r[3]?.holds).toContain('balanceResolved');
    expect(reviewAcademicChains([officer,kill],{...formed,monthLimits:['월령 제한']}).every(x=>!x.fullStructure)).toBe(true);
    expect(r[0]?.meaning).not.toBe(r[1]?.meaning);
  });
  it('달력 합성 사례에서 완결 인성→식상 및 관인·살인의 제한을 학업과 구별',()=>{
    const make=(year:number,month:number,day:number,hour:number,minute:number,sex:'male'|'female')=>fixture({...dated,date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
    const a=make(1958,2,18,20,30,'female'),b=make(1954,1,21,5,17,'female'),c=make(1987,5,29,22,30,'male'),d=make(1983,6,21,17,30,'male');
    const read=(f:ReturnType<typeof fixture>)=>buildExpertAcademicFinal({snapshot:f.snapshot,assessment:f.assessment,context:f.context});
    expect(read(a).actualResourceOutputRoutes.some(r=>r.state==='confirmed')).toBe(true);
    expect(read(b).chains.some(r=>r.kind==='kill_resource'&&!r.fullStructure)).toBe(true);
    expect(read(c).chains.some(r=>r.kind==='officer_resource'&&r.status==='partial'&&!r.fullStructure)).toBe(true);
    expect(read(d).chains.some(r=>r.kind==='officer_resource'&&!r.conditions.rooted&&!r.fullStructure)).toBe(true);
  });
  it('문창 판본 대응 및 학당 계산 후보와 실제 학업 의미를 분리',()=>{
    const stems=['갑','을','병','정','무','기','경','신','임','계'] as const;
    expect(stems.map(s=>academicStarTarget('sanming_wenchang_gui',s))).toEqual(['사','해','술','진','신','오','인','미','묘','축']);
    expect(stems.map(s=>academicStarTarget('gujin_wenchang',s))).toEqual(['사','오','신','유','신','유','해','술','인','묘']);
    const f=fixture({...dated,time:{known:false}});const r=evaluateAcademicStars(f.snapshot,f.assessment);
    expect(r.wenchang.every(w=>w.hits.every(h=>h.slot!=='hour'&&h.slot!==w.basis))).toBe(true);
    expect(r.meaningState).toBe('calculation_candidate_only');expect(r.academicOutcomeAuthorized).toBe(false);
    expect(r.school.holds.join(' ')).toContain('납음');
    expect(r.paragraphs.join(' ')).toContain('문곡은 자미두수의 별도 성');
  });
  it('챕터별 독립 실행, 고유 근거 및 입력·판정 불변과 결정론',()=>{
    const f=fixture(dated);const input={snapshot:f.snapshot,context:f.context,assessment:f.assessment};
    const result=buildExpertAcademicFinal(input);
    const ids=['basic','learning','exam','admission','major'] as const;
    const independent=ids.map(id=>runExpertAcademicChapter(input,id));
    expect(independent.map(x=>x.claim.claimId)).toEqual(result.chapters.map(x=>x.claim.claimId));
    expect(new Set(independent.map(x=>x.claim.claimId)).size).toBe(5);
    expect(new Set(independent.map(x=>JSON.stringify(x.paragraphs))).size).toBe(5);
    for(const r of independent){
      expect(r.contract.requiredInputs).toEqual(['snapshot','assessment','context']);
      expect(r.index.claimId).toBe(r.claim.claimId);
      expect(r.claim.upstreamClaimRefs.every(id=>f.context.evidenceCatalog.some(c=>c.claimId===id))).toBe(true);
      expect(r.paragraphs.join(' ')).not.toMatch(/반드시 합격|합격한다|불합격한다|IQ\s*\d|합격률\s*\d/u);
      expect(renderAcademicFinalHtml(r)).toContain(r.contract.title);
    }
    expect(independent[2]?.paragraphs.join(' ')).toContain('시간 판정 미제공');
    expect(independent[4]?.paragraphs.join(' ')).toContain('전공 순위');
    expect(f.context.productReleaseAuthorized).toBe(false);
    expect(result.base.claim.claimId).toBe(buildExpertAcademicDomain(f.snapshot,f.context).claim.claimId);
  });
  it('지정 기간의 입춘·절입 경계 및 관찰 범위와 원본 시간 판정을 보존',()=>{
    const f=fixture(dated,true);const c=f.chronology!;
    const input={snapshot:f.snapshot,assessment:f.assessment,context:f.context,chronology:c};
    const result=buildExpertAcademicFinal(input);
    const period={start:'1986-02-02T00:00:00+09:00',endExclusive:'1986-03-10T00:00:00+09:00'};
    const selected=buildExpertAcademicFinal({...input,period});
    expect(selected.frames.every(x=>x.start<selected.period!.endExclusive&&x.endExclusive>selected.period!.start)).toBe(true);
    expect(selected.changes.every(x=>x.at>=selected.period!.start&&x.at<selected.period!.endExclusive)).toBe(true);
    expect(selected.frames.every(x=>result.frames.some(o=>o.id===x.id&&o.start===x.start&&o.endExclusive===x.endExclusive))).toBe(true);
    expect(c.scenarios[0]!.transitions.some(t=>t.boundaries.some(b=>b.includes('ipchun')))).toBe(true);
    expect(c.scenarios[0]!.transitions.some(t=>t.boundaries.some(b=>b.includes('jeol')))).toBe(true);
    expect(()=>runExpertAcademicChapter({...input,period:{start:'1985-01-01T00:00:00Z',endExclusive:'1985-01-02T00:00:00Z'}},'exam')).toThrow('outside chronology');
    expect(()=>runExpertAcademicChapter({...input,period:{start:'1986-02-01',endExclusive:'1986-02-02'}},'exam')).toThrow('offset-aware');
    console.log('ACADEMIC_FINAL_TIME',JSON.stringify({frames:result.frames.length,changes:result.changes.reduce<Record<string,number>>((a,t)=>{const k=t.change.state+':'+t.change.certainty;a[k]=(a[k]??0)+1;return a;},{}),episodes:result.episodes.length,monthly:result.monthly.length,relations:result.relations.length,selectedFrames:selected.frames.length}));
  },60_000);
  it('월운 한정 회복·종료와 동시 보완·상반 — 합성 시간 기록의 별도 대조',()=>{
    const dates=['2026-01-01T00:00:00.000Z','2026-02-01T00:00:00.000Z','2026-03-01T00:00:00.000Z','2026-04-01T00:00:00.000Z'] as const;
    const dayun:FlowLayer={kind:'dayun',layerId:'d',occurrenceKey:'d',pillar:'갑인',start:'2020-01-01T00:00:00.000Z',endExclusive:'2030-01-01T00:00:00.000Z'};
    const annual:FlowLayer={kind:'annual',layerId:'y',occurrenceKey:'y',pillar:'병오',start:dates[0],endExclusive:dates[3]};
    const month=(i:number):FlowLayer=>({kind:'monthly',layerId:'m'+i,occurrenceKey:'m'+i,pillar:['기축','경인','신묘'][i]!,start:dates[i]!,endExclusive:dates[i+1]!});
    const rec=(state:string,over:Partial<FlowRecord>={}):FlowRecord=>({key:'root:resource',kind:'root',method:'actual',target:'natal:year:병',role:'natal_root',state,certainty:'confirmed',routeKeys:['natal:year:병'],eventKeys:[],sourceOccurrences:['d'],conditions:[],evidence:['synthetic independent root judgment'],recordRefs:['root:proof'],claimIds:['synthetic:root'],...over});
    const frame=(i:number,records:readonly FlowRecord[],over:Partial<FlowFrame>={}):FlowFrame=>({id:'f'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers:[dayun,annual,month(i)],eligible:true,dayunKnown:true,finalClaimId:'synthetic:final:'+i,methodClaimIds:[],records,holdReasons:[],...over});
    const targets=[{domain:'academic_resource',keys:['natal:year:병','year:stem:병']},{domain:'academic_output',keys:['month:stem:계','hour:stem:계']}];
    const parent=frame(0,[rec('limited')],{id:'parent',start:dates[0],endExclusive:dates[3],layers:[dayun,annual]});
    const f0=frame(0,[rec('limited')]),f1=frame(1,[rec('rescued',{sourceOccurrences:['d','m1']})]),f2=frame(2,[rec('limited')]);
    const r=reviewAcademicPeriods([f0,f1,f2],[parent],targets);
    expect(r.monthly).toHaveLength(1);expect(r.monthly[0]).toMatchObject({start:dates[1],endExclusive:dates[2],enter:{state:'recovered'},end:{state:'limited'},annualExtensionAuthorized:false});
    expect(reviewAcademicPeriods([f0,f1],[parent],targets).monthly).toEqual([]);
    expect(reviewAcademicPeriods([f0,frame(1,[rec('rescued')]),f2],[parent],targets).monthly).toEqual([]);
    const action=(id:string,method:string,target:string):FlowRecord=>rec('strengthened',{key:id,kind:'action',method,target,role:id,recordRefs:[id],claimIds:['synthetic:'+id],conditions:['목적:supports']});
    const a=action('a','geju','year:stem:병'),b=action('b','fuyi','month:stem:계'),k=action('c','bingyak','hour:stem:계');
    const rel=(id:string,left:FlowRecord,right:FlowRecord,state:string):FlowRecord=>rec(state,{key:id,kind:'relation',method:left.method+'/'+right.method,target:[left,right].map(x=>JSON.stringify([x.method,x.target,x.role])).join(' / '),role:'direct_method_relation',recordRefs:[id,...left.recordRefs,...right.recordRefs],claimIds:[...left.claimIds,...right.claimIds],evidence:['synthetic prior relation']});
    const x=reviewAcademicPeriods([frame(0,[a,b,k,rel('ab',a,b,'complementary'),rel('ac',a,k,'actual_opposition')])],[],targets);
    expect(x.relations[0]?.coexistence).toBe(true);expect(x.relations[0]?.nettingAuthorized).toBe(false);
  });
});

describe('학업 최종 고정 표적 — 과다 조건과 대운 교체',()=>{
  it('인성의 존재와 과다 조절 후보는 다르며 조건부 억부를 완전 성립으로 올리지 않는다',()=>{
    const make=(hour:number)=>fixture({...dated,date:{year:1958,month:2,day:18},time:{known:true,hour,minute:17},sexForTraditionalCalculation:'female'});
    const a=make(1),b=make(9);
    const r=(f:ReturnType<typeof fixture>)=>buildExpertAcademicFinal({snapshot:f.snapshot,assessment:f.assessment,context:f.context});
    const x=r(a),y=r(b);
    expect(x.strength?.verdict).toBe('strong');
    expect(x.fuyi.some(t=>t.cause==='resource_excess'&&t.role==='output'&&t.status==='conditional')).toBe(true);
    expect(y.fuyi.some(t=>t.cause==='resource_excess')).toBe(false);
    expect(x.constraints.join(' ')).toContain('일간과 인성의 생조가 왕한 구조에서 식상으로 설기');
    expect(x.resource.some(f=>f.occurrence.tenGod==='편인')).toBe(true);
    expect(y.resource.some(f=>f.occurrence.tenGod==='편인')).toBe(true);
  });
  it('같은 원국의 대운 교체 양측 학업 관련 경로와 실제 경계를 독립 보존',()=>{
    const f=fixture(dated,true,{startMonth:{year:1993,month:6},monthCount:1,referenceDateTime:'1993-06-15T03:00:00Z'});
    const c=f.chronology!,r=buildExpertAcademicFinal({snapshot:f.snapshot,assessment:f.assessment,context:f.context,chronology:c});
    const original=c.scenarios[0]!;
    const transition=original.transitions.find(t=>t.boundaries.includes('dayun_replacement'));
    expect(transition).toBeDefined();
    const periods=r.independent.filter(fr=>fr.layers[0]?.kind==='dayun').sort((a,b)=>a.start.localeCompare(b.start));
    expect(new Set(periods.map(p=>p.layers[0]?.occurrenceKey)).size).toBe(2);
    expect(periods[0]?.endExclusive).toBe(periods[1]?.start);
    expect(periods[1]?.start).toBe(transition?.at);
    expect(periods.every(fr=>original.parentFrames.some(o=>o.id===fr.id&&fr.records.every(rec=>o.records.includes(rec))))).toBe(true);
    expect(r.chapters.find(ch=>ch.chapterId==='academic.admission')?.paragraphs.join(' ')).toContain('대운');
    console.log('ACADEMIC_DAYUN_CONTRAST',JSON.stringify(periods.map(p=>({pillar:p.layers[0]?.pillar,start:p.start,endExclusive:p.endExclusive,records:p.records.length}))));
  },60_000);
});