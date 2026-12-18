import {buildFlowSeries,compareFlowFrames,type FlowFrame,type FlowRecord,type FlowLayer} from '../src/reading/expert-temporal-flow-series.js';
import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {calculateCanonicalSajuSnapshot} from '../src/calculation/calculation-engine.js';
import {PRODUCTION_DEFAULT_CALCULATION_POLICY} from '../src/production/production-calculation-policy.js';
import {buildExpertNatalResearchAssessment} from '../src/interpretation/expert-natal-research-assessment.js';
import {buildExpertTemporalChronology} from '../src/reading/expert-temporal-chronology.js';
import {buildExpertHealthDomain,describeExpertHealthDomain,renderExpertHealthDomainHtml,executeExpertHealthChapter,describeExpertHealthChapter,renderExpertHealthChapterHtml} from '../src/reading/expert-health-domain.js';
const now=new Date('2026-12-01T00:00:00Z');
const base:BirthInput={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'};
function fixture(input:BirthInput,months=0){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const chronology=months?buildExpertTemporalChronology({snapshot,assessment,startMonth:{year:2026,month:2},monthCount:months,referenceDateTime:'2026-02-15T03:00:00Z'}):undefined;
  return {snapshot,assessment,chronology};
}
function freeze<T>(v:T,seen=new WeakSet<object>()):T{
  if(v===null||typeof v!=='object'||seen.has(v))return v;
  seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);
}
describe('health traditional structure',()=>{
  it('keeps existing claims, source paths, four axes and time boundaries',()=>{
    const f=freeze(fixture(base,3)),r=buildExpertHealthDomain(f.snapshot,f.assessment,f.chronology);
    expect(r).toEqual(buildExpertHealthDomain(f.snapshot,f.assessment,f.chronology));
    expect(r.medicalPredictionAuthorized).toBe(false);
    expect(r.productReleaseAuthorized).toBe(false);
    for(const s of r.scenarios){
      expect(s.axes.map(a=>a.axis)).toEqual(['coldness','warmth','dryness','dampness']);
      const n=f.assessment.scenarios.find(n=>n.scenarioRef===s.scenarioRef)!;
      for(const p of s.paths)expect(n.integratedYongshin.methods.find(m=>m.method===p.method)?.candidates.some(a=>a.paths.includes(p.path))).toBe(true);
      const claims=new Set(s.upstreamClaims.map(c=>c.claimId)),indexes=new Set(s.upstreamEvidence.map(e=>e.claimId));
      for(const p of s.paragraphs){
        expect(p.claim.upstreamClaimRefs.every(id=>claims.has(id)&&indexes.has(id))).toBe(true);
        expect(p.claim.sourceRefs.length).toBeGreaterThan(0);
        expect(p.claim.claimId).toBe(p.index.claimId);
      }
      expect(s.timeFrames.some(x=>x.layers.some(l=>l.kind==='monthly'))).toBe(true);
      expect(s.transitions.some(t=>t.boundaries.includes('annual_ipchun'))).toBe(true);
      expect(s.transitions.some(t=>t.boundaries.includes('monthly_jeol'))).toBe(true);
      for(const p of s.timeFrames)expect(p.start<p.endExclusive).toBe(true);
    }
    expect(describeExpertHealthDomain(r)).toContain('의료 전문가');
    for(const title of ['핵심 구조','실제 근거','보완 및 제약','시기별 변화','해석 한계'])expect(renderExpertHealthDomainHtml(r)).toContain(title);
  },120000);
  it('keeps unknown birth time partial and rejects another chart',()=>{
    const a=fixture({...base,time:{known:false}}),b=fixture({...base,date:{year:1974,month:2,day:7}});
    const r=buildExpertHealthDomain(a.snapshot,a.assessment);
    expect(r.scenarios.every(s=>s.holds.some(h=>h.includes('출생 시각 미상')))).toBe(true);
    expect(r.scenarios.every(s=>s.paths.every(p=>p.path.slot!=='hour'))).toBe(true);
    expect(()=>buildExpertHealthDomain(a.snapshot,b.assessment)).toThrow('Health chart mismatch');
  });
  it('84 distinct synthetic canonical charts without fabricated effects',()=>{
    let seed=0x4d591201;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const signatures=new Set<string>(),patterns=new Set<string>();
    let effective=0,conditional=0,problems=0,paragraphs=0;
    for(let i=0;i<120&&signatures.size<84;i++){
      const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
      const f=fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
      const signature=Object.values(f.assessment.scenarios[0]!.pillars).map(p=>(p?.stem.value??'?')+(p?.branch.value??'?')).join('/');
      if(signatures.has(signature))continue;
      signatures.add(signature);
      const r=buildExpertHealthDomain(f.snapshot,f.assessment);
      for(const s of r.scenarios){
        expect(s.axes.length).toBe(4);
        patterns.add(JSON.stringify(s.axes.map(a=>[a.axis,a.background,a.routes.map(r=>r.stem)])));
        for(const p of s.paths){if(p.candidate.certainty==='confirmed')effective++;else conditional++;}
        problems+=s.structuralProblems.length;paragraphs+=s.paragraphs.length;
        expect(s.paragraphs.every(p=>p.claim.sourceRefs.length>0)).toBe(true);
        expect(s.paragraphs.filter(p=>p.text.includes('병약의 구조적 문제')).every(p=>p.text.includes('명식 구조'))).toBe(true);
      }
      expect(r.medicalPredictionAuthorized).toBe(false);
    }
    expect(signatures.size).toBe(84);expect(patterns.size).toBeGreaterThan(1);expect(effective).toBeGreaterThan(0);expect(conditional).toBeGreaterThan(0);expect(problems).toBeGreaterThan(0);
    console.info('HEALTH_CORPUS',JSON.stringify({charts:signatures.size,patterns:patterns.size,effective,conditional,problems,paragraphs}));
  },300000);
});


describe('건강 분야 표적 의미 대조',()=>{
  it('기존 84개 명식에서 월령·실효·조후 네 축의 차이를 검증',()=>{
    let seed=0x4d591201;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
    const unique=new Set<string>();
    const rows:{composition:string;month:string;axes:readonly string[];paths:string;roots:string;label:string}[]=[];
    let presenceWithoutEffect=0,opposition=0,conditionalCoexistence=0,structuralProblems=0;
    for(let i=0;i<120&&unique.size<84;i++){
      const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate()),hour=Math.floor(random()*24);
      const f=fixture({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:i%2?'male':'female'});
      const n=f.assessment.scenarios[0]!,pillars=Object.values(n.pillars).filter(p=>p!==undefined);
      const signature=pillars.map(p=>p.stem.value+p.branch.value).join('/');
      if(unique.has(signature))continue;unique.add(signature);
      const s=buildExpertHealthDomain(f.snapshot,f.assessment).scenarios[0]!;
      rows.push({composition:pillars.flatMap(p=>[p.stem.element,p.branch.element]).sort().join(''),month:n.pillars.month!.branch.value,axes:s.axes.map(a=>a.background),paths:JSON.stringify(n.bingyakUse.paths.filter(p=>p.state==='effective').map(p=>[p.slot,p.stem,p.rootPositions])),roots:JSON.stringify(n.bingyakUse.paths.map(p=>[p.stem,p.rootPositions])),label:year+'-'+month+'-'+day+' '+hour+':30 '+(i%2?'male':'female')});
      for(const p of n.bingyakUse.paths.filter(p=>p.state==='conditional'||p.state==='hidden_only'||p.state==='damaged')){
        const evidence=s.paragraphs.find(q=>q.recordRefs.includes(p.id)&&q.stage==='evidence');
        expect(evidence).toBeDefined();expect(evidence?.text).not.toContain('유효 상태');presenceWithoutEffect++;
      }
      for(const r of s.relations.filter(r=>r.relation==='actual_opposition'||r.relation==='conditional_coexistence')){
        expect(s.paragraphs.some(p=>p.stage==='balance'&&p.claim.upstreamClaimRefs.includes(n.integratedYongshin.claim.claimId)&&r.matchedPaths.every(x=>p.recordRefs.includes(x.key)))).toBe(true);
        if(r.relation==='actual_opposition')opposition++;else conditionalCoexistence++;
      }
      for(const d of n.bingyakUse.diseases){expect(s.paragraphs.some(p=>p.recordRefs.includes(d.id)&&p.text.includes('명식 구조'))).toBe(true);structuralProblems++;}
      for(const p of s.paragraphs){expect(p.claim.sourceRefs.length).toBeGreaterThan(0);expect(p.claim.upstreamClaimRefs.every(id=>s.upstreamClaims.some(c=>c.claimId===id)&&s.upstreamEvidence.some(e=>e.claimId===id))).toBe(true);}
    }
    expect(unique.size).toBe(84);
    const pairs=rows.flatMap((a,i)=>rows.slice(i+1).map(b=>({a,b,diff:a.axes.map((v,j)=>v===b.axes[j]?0:1),signs:a.axes.map((v,j)=>['low','moderate','high'].indexOf(b.axes[j]??'')-['low','moderate','high'].indexOf(v))})));
    const equalComposition=pairs.find(({a,b})=>a.composition===b.composition&&a.month!==b.month&&a.roots!==b.roots&&a.paths!==b.paths);
    const oneAxis=pairs.find(p=>p.diff.reduce<number>((a,b)=>a+b,0)===1);
    const opposingAxes=pairs.find(p=>p.signs.some(s=>s>0)&&p.signs.some(s=>s<0));
    const sameClimate=pairs.find(p=>p.diff.every(v=>v===0)&&p.a.paths!==p.b.paths&&p.a.roots!==p.b.roots);
    const brief=(p:typeof pairs[number]|undefined)=>p?{a:p.a.label,b:p.b.label,axes:[p.a.axes,p.b.axes]}:null;
    console.info('HEALTH_NATAL_TARGETS',JSON.stringify({equalComposition:brief(equalComposition),oneAxis:brief(oneAxis),opposingAxes:brief(opposingAxes),sameClimate:brief(sameClimate),presenceWithoutEffect,opposition,conditionalCoexistence,structuralProblems}));
    expect(equalComposition).toBeDefined();expect(oneAxis).toBeDefined();expect(opposingAxes).toBeDefined();expect(sameClimate).toBeDefined();expect(presenceWithoutEffect).toBeGreaterThan(0);expect(conditionalCoexistence+opposition).toBeGreaterThan(0);expect(structuralProblems).toBeGreaterThan(0);
  },120000);
});


describe('건강 분야 시간 및 챕터',()=>{
  it('달력 계산의 대운 교체, 세운 및 월운의 독립 관찰과 출처 종료를 보존',()=>{
    const f=fixture(base);
    const c=buildExpertTemporalChronology({...f,startMonth:{year:1986,month:1},monthCount:3,referenceDateTime:'1986-02-15T03:00:00Z'});
    const r=buildExpertHealthDomain(f.snapshot,f.assessment,c).scenarios[0]!;
    const original=c.scenarios[0]!;
    for(const tr of r.trajectories){
      const source=original.trajectories.find(t=>t.kind===tr.kind)!;
      expect(tr.episodes.every(e=>source.episodes.some(p=>p.id===e.id&&p.start===e.start&&p.endExclusive===e.endExclusive))).toBe(true);
      expect(tr.transitions.every(t=>t.changes.every(x=>source.transitions.some(y=>y.changes.some(z=>z.id===x.id))))).toBe(true);
    }
    expect(r.trajectories.find(t=>t.kind==='dayun')?.episodes.length).toBeGreaterThan(0);
    expect(r.trajectories.find(t=>t.kind==='annual')?.transitions.some(t=>t.boundaries.includes('annual_ipchun'))).toBe(true);
    expect(r.trajectories.find(t=>t.kind==='monthly')?.transitions.some(t=>t.boundaries.includes('monthly_jeol'))).toBe(true);
    const changes=r.trajectories.flatMap(t=>t.transitions.flatMap(x=>x.changes));
    for(const x of changes.filter(x=>x.state==='source_ended'||x.state==='ended'))expect(r.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('자동 복구가 아닙니다'))).toBe(true);
    const dy=buildExpertTemporalChronology({...f,startMonth:{year:1993,month:6},monthCount:1,referenceDateTime:'1993-06-15T03:00:00Z'});
    const d=buildExpertHealthDomain(f.snapshot,f.assessment,dy).scenarios[0]!;
    const dayun=d.trajectories.find(t=>t.kind==='dayun')!;
    expect(dayun.transitions.some(t=>t.boundaries.includes('dayun_replacement'))).toBe(true);
    const annual=r.overlays.filter(o=>o.kind==='dayun_to_annual').flatMap(o=>o.comparison.changes);
    const monthEnd=changes.filter(x=>x.state==='source_ended'&&x.sourceOccurrences.some(s=>s.includes('/monthly/')));
    console.info('HEALTH_TIME_TARGETS',JSON.stringify({dayun:dayun.transitions.flatMap(t=>t.changes).reduce<Record<string,number>>((a,x)=>(a[x.certainty+':'+x.state]=(a[x.certainty+':'+x.state]??0)+1,a),{}),annual:annual.reduce<Record<string,number>>((a,x)=>(a[x.certainty+':'+x.state]=(a[x.certainty+':'+x.state]??0)+1,a),{}),monthlyEnd:monthEnd.length,monthlyConfirmed:monthEnd.filter(x=>x.certainty==='confirmed').length,confirmedRecovery:changes.filter(x=>x.state==='recovered'&&x.certainty==='confirmed').length}));
  },120000);
  it('기본 및 심화 챕터의 고유 해설, 정확한 근거, 결정성 및 부분 유보',()=>{
    const f=freeze(fixture(base,2));
    const ids=['basic','historical','balance','time'] as const;
    const results=ids.map(id=>executeExpertHealthChapter(id,f.snapshot,f.assessment,f.chronology));
    const baseTexts=new Set(results[0]!.scenarios[0]!.paragraphs.map(p=>p.text));
    for(const [i,r] of results.entries()){
      expect(r).toEqual(executeExpertHealthChapter(ids[i]!,f.snapshot,f.assessment,f.chronology));
      expect(r.medicalPredictionAuthorized).toBe(false);expect(r.productReleaseAuthorized).toBe(false);
      expect(renderExpertHealthChapterHtml(r)).toContain(r.contract.title);
      for(const s of r.scenarios){
        const catalog=new Set(s.upstreamClaims.map(c=>c.claimId)),indexes=new Set(s.upstreamEvidence.map(c=>c.claimId));
        expect(s.paragraphs.every(p=>p.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&indexes.has(id)))).toBe(true);
        expect(s.paragraphs.every(p=>p.claim.sourceRefs.length>0)).toBe(true);
        if(i>0)expect(s.paragraphs.filter(p=>p.stage!=='limit').every(p=>!baseTexts.has(p.text))).toBe(true);
        if(i===1||i===2)expect(s.paragraphs.every(p=>p.stage!=='time')).toBe(true);
        if(i===3)expect(s.paragraphs.every(p=>p.stage==='time'||p.stage==='limit')).toBe(true);
        const text=describeExpertHealthChapter(r);
        expect(text).toContain('의료 전문가');expect(text).not.toMatch(/(?:질환|질병|장기 이상|발병|수명|치료)\s*(?:위험도|확률|발생 시점|예측 결과|점수)/u);
      }
    }
    expect(executeExpertHealthChapter('time',f.snapshot,f.assessment).scenarios[0]?.holds).toContain('시간 운 입력 미제공');
    expect(executeExpertHealthChapter('historical',f.snapshot,f.assessment)).toEqual(results[1]);
    expect(executeExpertHealthChapter('balance',f.snapshot,f.assessment)).toEqual(results[2]);
  },120000);
});


describe('시간 운 합성 근거 반례 — 출생 인물 검증 아님',()=>{
  it('기존 비교 판정의 제한·회복·월운 종료와 원본 근거 누락을 구분',()=>{
    const f=fixture(base,1),c=f.chronology!,o=c.scenarios[0]!;
    const claimId='expert-health-synthetic-only';
    const claim={...o.claim,claimId,claimType:'SYNTHETIC_TEST_ONLY',sourceRefs:['HEALTH-SYNTHETIC-TEST-ONLY'],factRefs:[],upstreamClaimRefs:[],value:{synthetic:true}};
    const index={...o.index,claimId,sourceRefs:claim.sourceRefs,factRefs:[],upstreamClaimRefs:[]};
    const dates=['2026-02-01T00:00:00.000Z','2026-02-02T00:00:00.000Z','2026-02-03T00:00:00.000Z','2026-02-04T00:00:00.000Z'];
    const d:FlowLayer={kind:'dayun',layerId:'synthetic-dayun',occurrenceKey:'synthetic-dayun',pillar:'갑인',start:dates[0]!,endExclusive:dates[3]!};
    const y:FlowLayer={kind:'annual',layerId:'synthetic-annual',occurrenceKey:'synthetic-annual',pillar:'병오',start:dates[0]!,endExclusive:dates[3]!};
    const m=(i:number):FlowLayer=>({kind:'monthly',layerId:'synthetic-month'+i,occurrenceKey:'synthetic-month'+i,pillar:'을묘',start:dates[i]!,endExclusive:dates[i+1]!});
    const row=(state:string,over:Partial<FlowRecord>={}):FlowRecord=>({key:'synthetic-route',kind:'action',method:'tiaohou',target:'year:stem:병',role:'climate_route',state,certainty:'confirmed',routeKeys:['synthetic-route'],eventKeys:[],sourceOccurrences:[d.occurrenceKey],conditions:['목적:supports'],evidence:['synthetic only'],recordRefs:['synthetic-route-ref'],claimIds:[claimId],...over});
    const frame=(i:number,records:readonly FlowRecord[],over:Partial<FlowFrame>={}):FlowFrame=>({id:'synthetic-frame-'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers:[d,y,m(i)],eligible:true,dayunKnown:true,finalClaimId:claimId,methodClaimIds:[claimId],records,holdReasons:[],...over});
    const temporary=row('formed',{key:'synthetic-month-route',target:'month:stem:병',recordRefs:['synthetic-month-ref'],sourceOccurrences:[m(1).occurrenceKey],exclusiveOccurrence:m(1).occurrenceKey});
    const flow=buildFlowSeries([frame(0,[row('limited')]),frame(1,[row('strengthened'),temporary]),frame(2,[row('limited')])]);
    const parent=frame(0,[row('strengthened')],{id:'synthetic-parent',layers:[d],endExclusive:dates[3]!});
    const joint=frame(0,[row('limited',{sourceOccurrences:[y.occurrenceKey],conditions:['목적:constrains']})],{id:'synthetic-joint',layers:[d,y]});
    const comparison=compareFlowFrames(parent,joint,'overlay');
    expect(comparison.changes.some(x=>x.state==='limited'&&x.certainty==='confirmed')).toBe(true);
    expect(flow.transitions[0]?.changes.some(x=>x.state==='recovered'&&x.certainty==='confirmed')).toBe(true);
    expect(flow.transitions[1]?.changes.some(x=>x.state==='source_ended'&&x.certainty==='confirmed')).toBe(true);
    const tr={...o.trajectories.find(t=>t.kind==='monthly')!,episodes:flow.episodes,transitions:flow.transitions};
    const synthetic={...c,scenarios:[{...o,...flow,parentFrames:[parent,joint],trajectories:[tr],overlays:[{kind:'dayun_to_annual' as const,frameId:joint.id,parentId:parent.id,comparison}],upstreamClaims:[claim],upstreamEvidence:[index]}]};
    const out=buildExpertHealthDomain(f.snapshot,f.assessment,synthetic).scenarios[0]!;
    const healthChapter=executeExpertHealthChapter('time',f.snapshot,f.assessment,synthetic).scenarios[0]!;
    for(const x of flow.transitions.flatMap(t=>t.changes).filter(x=>x.state==='source_ended')){
      expect(out.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('자동 복구가 아닙니다'))).toBe(true);
      expect(healthChapter.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('자동 복구가 아닙니다'))).toBe(true);
    }
    for(const x of flow.transitions.flatMap(t=>t.changes).filter(x=>x.state==='recovered'))expect(out.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('경로 회복'))).toBe(true);
    for(const x of comparison.changes.filter(x=>x.state==='limited'))expect(healthChapter.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('제한'))).toBe(true);
    const missing={...synthetic,scenarios:[{...synthetic.scenarios[0]!,upstreamEvidence:[]}]};
    const held=buildExpertHealthDomain(f.snapshot,f.assessment,missing).scenarios[0]!;
    expect(held.holds.some(h=>h.includes('Claim·Evidence 누락'))).toBe(true);
    expect(held.paragraphs.every(p=>!p.recordRefs.includes('synthetic-month-ref'))).toBe(true);
    expect(executeExpertHealthChapter('historical',f.snapshot,f.assessment,missing)).toEqual(executeExpertHealthChapter('historical',f.snapshot,f.assessment));
  },120000);
});


describe('기존 문헌·시간 연구에서 확보된 달력 표적 재실행',()=>{
  it('기존 1988년 합성 명식의 세운 중첩 근 제한과 후속 국소 회복을 그대로 연결',()=>{
    const f=fixture({calendarType:'solar',date:{year:1988,month:4,day:19},time:{known:true,hour:17,minute:30},sexForTraditionalCalculation:'female'},3);
    const s=buildExpertHealthDomain(f.snapshot,f.assessment,f.chronology).scenarios[0]!;
    const annual=s.overlays.filter(o=>o.kind==='dayun_to_annual').flatMap(o=>o.comparison.changes).filter(x=>x.method==='actual'&&x.kind==='root'&&x.state==='limited'&&x.certainty==='confirmed');
    const recovered=s.transitions.flatMap(t=>t.changes).filter(x=>x.method==='actual'&&x.kind==='root'&&x.state==='recovered'&&x.certainty==='confirmed');
    expect(annual.length).toBeGreaterThan(0);expect(recovered.length).toBeGreaterThan(0);
    for(const x of annual)expect(s.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('제한'))).toBe(true);
    for(const x of recovered)expect(s.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('경로 회복'))).toBe(true);
  },120000);
  it('기존 1981년 합성 명식의 월운 근 출처 종료는 전체 경로 복귀가 아님',()=>{
    const f=fixture({calendarType:'solar',date:{year:1981,month:4,day:12},time:{known:true,hour:0,minute:30},sexForTraditionalCalculation:'male'},3);
    const s=buildExpertHealthDomain(f.snapshot,f.assessment,f.chronology).scenarios[0]!;
    const ended=s.transitions.flatMap(t=>t.changes).filter(x=>x.method==='tongguan'&&x.kind==='root'&&x.state==='source_ended'&&x.certainty==='confirmed'&&x.sourceOccurrences.some(k=>k.includes('/monthly/')));
    expect(ended.length).toBeGreaterThan(0);
    for(const x of ended)expect(s.paragraphs.some(p=>p.recordRefs.includes(x.id)&&p.text.includes('자동 복구가 아닙니다'))).toBe(true);
  },120000);
});


describe('최종 잔여 표적 5·8·10 — 합성 판정의 기술 계약',()=>{
  function syntheticContext(){
    const f=fixture(base,1),c=f.chronology!,o=c.scenarios[0]!;
    const ids=['climate','constraint','dayun','monthly','frame'].map(x=>'health-final-synthetic-'+x);
    const claims=ids.map(claimId=>({...o.claim,claimId,claimType:'SYNTHETIC_TEST_ONLY',sourceRefs:['HEALTH-SYNTHETIC-TEST-ONLY'],factRefs:[],upstreamClaimRefs:[],value:{synthetic:true}}));
    const indexes=claims.map(claim=>({...o.index,claimId:claim.claimId,sourceRefs:claim.sourceRefs,factRefs:[],upstreamClaimRefs:[]}));
    const dates=Array.from({length:7},(_,i)=>new Date(Date.UTC(2026,1,i+1)).toISOString());
    const layer=(kind:FlowLayer['kind'],i:number,end=i+1):FlowLayer=>({kind,layerId:kind+i,occurrenceKey:kind+':'+i,pillar:['갑인','을묘','병진','정사','무오','기미'][i]!,start:dates[i]!,endExclusive:dates[end]!});
    const row=(key:string,method:string,state:string,claimId:string,over:Partial<FlowRecord>={}):FlowRecord=>({key,kind:'action',method,target:'year:stem:병',role:'synthetic-route',state,certainty:'confirmed',routeKeys:[key],eventKeys:[],sourceOccurrences:[],conditions:['목적:supports'],evidence:['synthetic only'],recordRefs:[key+':'+state],claimIds:[claimId],...over});
    const frame=(i:number,layers:readonly FlowLayer[],records:readonly FlowRecord[]):FlowFrame=>({id:'health-final-frame-'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers,records,eligible:true,dayunKnown:true,finalClaimId:ids[4]!,methodClaimIds:ids,holdReasons:[]});
    function context(frames:readonly FlowFrame[],kind?:'dayun'|'monthly'){
      const flow=buildFlowSeries(frames);
      const trajectories=kind?[{...o.trajectories.find(t=>t.kind===kind)!,episodes:flow.episodes,transitions:flow.transitions,slices:[]}]:[];
      const chronology=freeze({...c,scenarios:[{...o,...flow,parentFrames:[],trajectories,overlays:[],upstreamClaims:claims,upstreamEvidence:indexes}]});
      const before=JSON.stringify([f.assessment,chronology]);
      const full=buildExpertHealthDomain(f.snapshot,f.assessment,chronology).scenarios[0]!;
      const chapter=executeExpertHealthChapter('time',f.snapshot,f.assessment,chronology).scenarios[0]!;
      expect(JSON.stringify([f.assessment,chronology])).toBe(before);
      for(const r of [full,chapter])for(const p of r.paragraphs){
        expect(p.claim.upstreamClaimRefs.every(id=>r.upstreamClaims.some(x=>x.claimId===id)&&r.upstreamEvidence.some(x=>x.claimId===id))).toBe(true);
      }
      return {flow,full,chapter};
    }
    return {ids,dates,layer,row,frame,context};
  }
  it('5: 동일 시간 범위 조후 보완과 타 방법론 제한 각각의 확정 근거 및 비상쇄',()=>{
    const h=syntheticContext();
    const a=h.row('climate-support','tiaohou','strengthened',h.ids[0]!);
    const b=h.row('other-limit','fuyi','limited',h.ids[1]!,{conditions:['목적:constrains']});
    const g=h.row('geju-limit','geju','limited',h.ids[1]!,{conditions:['목적:constrains']});
    const layers=[h.layer('dayun',0,3),h.layer('annual',0,3),h.layer('monthly',0)];
    const r=h.context([h.frame(0,layers,[a,b,g])]);
    for(const s of [r.full,r.chapter]){
      const p=s.paragraphs.find(p=>p.text.includes('임의로 상쇄하지 않습니다')&&p.recordRefs.includes(a.recordRefs[0]!)&&p.recordRefs.includes(b.recordRefs[0]!)&&p.recordRefs.includes(g.recordRefs[0]!));
      expect(p).toBeDefined();expect(p?.text).toContain('조후의 작용 보완 역할 강화 (확인)');expect(p?.text).toContain('억부의 작용 제약 역할 제한 (확인)');expect(p?.text).toContain('격국의 작용 제약 역할 제한 (확인)');
      expect(p?.text).toContain(h.dates[0]+' ~ '+h.dates[1]);
      expect(p?.claim.upstreamClaimRefs).toContain(h.ids[0]);expect(p?.claim.upstreamClaimRefs).toContain(h.ids[1]);
    }
    const uncertain=h.context([h.frame(0,layers,[a,{...b,certainty:'conditional'}])]);
    expect(uncertain.full.paragraphs.some(p=>p.text.includes('임의로 상쇄하지 않습니다'))).toBe(false);
    expect(uncertain.chapter.paragraphs.some(p=>p.text.includes('임의로 상쇄하지 않습니다'))).toBe(false);
  },120000);
  it('8: 대운 교체 자체와 실제 강화·제한·회복·종료·신규 형성을 구분',()=>{
    const h=syntheticContext();
    const layers=Array.from({length:6},(_,i)=>h.layer('dayun',i));
    const statuses=['maintained','maintained','strengthened','limited','maintained','lost'];
    const frames=statuses.map((state,i)=>{
      const rows=[h.row('stable-root','actual',state,h.ids[2]!,{kind:'root'})];
      if(i===2)rows.push(h.row('new-dayun','tiaohou','formed',h.ids[2]!,{sourceOccurrences:[layers[i]!.occurrenceKey],exclusiveOccurrence:layers[i]!.occurrenceKey}));
      return h.frame(i,[layers[i]!],rows);
    });
    const r=h.context(frames,'dayun');
    expect(r.flow.transitions.every(t=>t.boundaries.includes('dayun_replacement'))).toBe(true);
    expect(r.flow.transitions.map(t=>t.changes.find(c=>c.key==='stable-root')?.state)).toEqual(['maintained','strengthened','limited','recovered','ended']);
    expect(r.flow.transitions[1]?.changes.some(c=>c.key==='new-dayun'&&c.state==='formed'&&c.certainty==='confirmed')).toBe(true);
    expect(r.flow.transitions[2]?.changes.some(c=>c.key==='new-dayun'&&c.state==='source_ended'&&c.certainty==='confirmed')).toBe(true);
    for(const t of r.flow.transitions)for(const c of t.changes.filter(c=>c.state!=='maintained')){
      expect(c.certainty).toBe('confirmed');expect(c.causalAttributionAuthorized).toBe(false);
      for(const s of [r.full,r.chapter]){
        const p=s.paragraphs.find(p=>p.recordRefs.includes(c.id)&&p.text.includes(t.at));
        expect(p).toBeDefined();expect(p?.claim.upstreamClaimRefs).toContain(h.ids[2]);
      }
    }
    const stable=r.flow.transitions[0]!.changes.find(c=>c.key==='stable-root')!;
    expect(r.full.paragraphs.filter(p=>p.recordRefs.includes(stable.id)).every(p=>p.text.includes('유지'))).toBe(true);
  },120000);
  it('10: 중첩 월운의 형성·절입 종료·후속 독립 회복과 누락 유보',()=>{
    const h=syntheticContext(),d=h.layer('dayun',0,3),y=h.layer('annual',0,3),m=[0,1,2].map(i=>h.layer('monthly',i));
    const temp=h.row('monthly-route','tiaohou','formed',h.ids[3]!,{sourceOccurrences:[m[1]!.occurrenceKey],exclusiveOccurrence:m[1]!.occurrenceKey});
    const limited=h.row('separate-root','actual','limited',h.ids[2]!,{kind:'root'});
    const restored=h.row('separate-root','actual','maintained',h.ids[2]!,{kind:'root'});
    const frames=[h.frame(0,[d,y,m[0]!],[limited]),h.frame(1,[d,y,m[1]!],[limited,temp]),h.frame(2,[d,y,m[2]!],[restored])];
    const r=h.context(frames);
    const formed=r.flow.transitions[0]!.changes.find(x=>x.key==='monthly-route')!,ended=r.flow.transitions[1]!.changes.find(x=>x.key==='monthly-route')!,recovered=r.flow.transitions[1]!.changes.find(x=>x.key==='separate-root')!;
    expect([formed.state,ended.state,recovered.state]).toEqual(['formed','source_ended','recovered']);
    expect([formed.certainty,ended.certainty,recovered.certainty]).toEqual(['confirmed','confirmed','confirmed']);
    expect(r.flow.transitions.every(t=>t.boundaries.includes('monthly_jeol')&&!t.boundaries.includes('dayun_replacement')&&!t.boundaries.includes('annual_ipchun'))).toBe(true);
    const ep=r.flow.episodes.find(e=>e.key==='monthly-route')!;expect([ep.start,ep.endExclusive,ep.temporary]).toEqual([h.dates[1],h.dates[2],'monthly_source']);
    for(const s of [r.full,r.chapter]){
      expect(s.paragraphs.some(p=>p.recordRefs.includes(formed.id)&&p.text.includes(h.dates[1]!)&&p.text.includes('형성'))).toBe(true);
      expect(s.paragraphs.some(p=>p.recordRefs.includes(ended.id)&&p.text.includes(h.dates[2]!)&&p.text.includes('자동 복구가 아닙니다'))).toBe(true);
      expect(s.paragraphs.some(p=>p.recordRefs.includes(recovered.id)&&p.text.includes(h.dates[2]!)&&p.text.includes('경로 회복'))).toBe(true);
    }
    for(const s of [r.full,r.chapter])expect(s.paragraphs.some(p=>p.recordRefs.includes(ep.id)&&p.text.includes(h.dates[1]+' ~ '+h.dates[2])&&p.text.includes('월운 출처에 한정'))).toBe(true);
    const missing=h.context([frames[0]!,frames[1]!,h.frame(2,[d,y,m[2]!],[])]);
    expect(missing.flow.transitions[1]?.changes.find(x=>x.key==='separate-root')?.state).toBe('withheld');
    const noRecovery=missing.flow.transitions[1]!.changes.find(x=>x.key==='separate-root')!;
    expect(missing.chapter.paragraphs.some(p=>p.recordRefs.includes(noRecovery.id)&&p.text.includes('유보')&&!p.text.includes('경로 회복'))).toBe(true);
  },120000);
});
