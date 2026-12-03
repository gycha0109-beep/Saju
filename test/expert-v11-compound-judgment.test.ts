import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {calculateAuthorizedMyeonghwaProductionSnapshot} from '../src/production/production-calculation-runtime.js';
import {EXPERT_CHAPTER_REGISTRY,prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {assessCompoundCapacity,joinCompoundLegs,observeCompoundFrame,compareCompoundFrames,reviewExpertCompoundJudgment,type CompoundCandidate,type CompoundNode,type CompoundLeg} from '../src/reading/expert-v11-compound-judgment.js';
import type {FlowFrame,FlowRecord} from '../src/reading/expert-temporal-flow-series.js';

const reference='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:2},monthCount:1};
const node=(id:string,family:CompoundNode['family'],tenGod:string):CompoundNode=>({id,key:id,family,tenGod,state:'effective',factPath:'synthetic:'+id,roots:['month']});
const a=node('a','output','식신'),b=node('b','wealth','정재'),c=node('c','officer','정관'),d=node('d','wealth','정재'),e=node('e','resource','정인');
const leg=(from:string,to:string,state:CompoundLeg['state']='confirmed'):CompoundLeg=>({from,to,state,proofId:from+'>'+to,claimIds:['synthetic-proof'],conditions:[]});
const input={kind:'output_wealth_officer' as const,strength:'strong',connection:'confirmed' as const,exactPatternSupport:true,exactResourceSupport:false,limitations:[],pending:[],special:false};
const candidate:CompoundCandidate={id:'synthetic-chain',kind:'output_wealth_officer',nodes:[a,b,c],legs:[leg('a','b'),leg('b','c')],connection:'confirmed',capacity:'confirmed',constraints:[],complements:[],claimIds:['synthetic-proof'],oppositionId:'opposition',mediatorCandidateId:'mediator'};
const dates=['2026-01-01T00:00:00.000Z','2026-02-01T00:00:00.000Z','2026-03-01T00:00:00.000Z','2026-04-01T00:00:00.000Z'] as const;
const rec=(state:string,over:Partial<FlowRecord>={}):FlowRecord=>({key:'exact-chain',kind:'action',method:'tongguan',target:'b',role:'chain:opposition',state,certainty:'confirmed',routeKeys:[],eventKeys:[],sourceOccurrences:[],conditions:[],evidence:['synthetic direct proof'],recordRefs:['opposition','mediator','b'],claimIds:['synthetic-proof'],...over});
const frame=(i:number,records:readonly FlowRecord[],over:Partial<FlowFrame>={}):FlowFrame=>({id:'f'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers:[{kind:'monthly',layerId:'m'+i,occurrenceKey:'m'+i,pillar:'갑인',start:dates[i]!,endExclusive:dates[i+1]!}],eligible:true,dayunKnown:true,finalClaimId:'synthetic-proof',methodClaimIds:[],records,holdReasons:[],...over});
const valid=(id:string)=>id==='synthetic-proof';
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{if(v===null||typeof v!=='object'||seen.has(v))return v;seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);};
describe('V1.1 동일 경로 — 독립 근거 주입 표적 (실제 명식과 구분)',()=>{
 it('정확한 동일 재성의 두 생조 경로만 결합',()=>{
  expect(joinCompoundLegs('output_wealth_officer',[a,b,c,d],[leg('a','b'),leg('b','c')])[0]?.connection).toBe('confirmed');
  expect(joinCompoundLegs('output_wealth_officer',[a,b,c,d],[leg('a','b'),leg('d','c')])).toEqual([]);
  expect(joinCompoundLegs('output_wealth_officer',[a,b,c],[leg('a','b')])).toEqual([]);
  expect(joinCompoundLegs('output_wealth_officer',[a,b,c],[leg('a','b'),{...leg('b','c'),claimIds:[]}])).toEqual([]);
 });
 it('동일 관성의 정확한 연결 및 실효와 존재 분리',()=>{
  expect(joinCompoundLegs('wealth_officer_resource',[b,c,e],[leg('b','c'),leg('c','e')])[0]?.connection).toBe('confirmed');
  expect(joinCompoundLegs('wealth_officer_resource',[b,c,{...e,state:'hidden_only'}],[leg('b','c'),leg('c','e')])[0]?.connection).toBe('conditional');
  expect(joinCompoundLegs('wealth_officer_resource',[b,c,e],[leg('b','c'),leg('c','e','damaged')])[0]?.connection).toBe('damaged');
  expect(joinCompoundLegs('wealth_officer_resource',[b,c,e],[leg('b','c'),leg('c','e','withheld')])[0]?.connection).toBe('withheld');
 });
 it('강약·감당·인성 보완·특수격·반대 작용을 독립 판정',()=>{
  expect(assessCompoundCapacity(input)).toBe('confirmed');
  expect(assessCompoundCapacity({...input,exactPatternSupport:false})).toBe('conditional');
  expect(assessCompoundCapacity({...input,strength:'weak'})).toBe('conditional');
  expect(assessCompoundCapacity({...input,kind:'wealth_officer_resource',strength:'weak',exactResourceSupport:true})).toBe('confirmed');
  expect(assessCompoundCapacity({...input,pending:['opposing']})).toBe('conditional');
  expect(assessCompoundCapacity({...input,limitations:['counter']})).toBe('limited');
  expect(assessCompoundCapacity({...input,special:true})).toBe('withheld');
 });
 it('같은 연쇄의 시간별 강화·손상·회복 및 전체 감당 유보',()=>{
  const rows=[frame(0,[rec('strengthened')]),frame(1,[rec('damaged')]),frame(2,[rec('maintained')])].map(f=>observeCompoundFrame(candidate,f,valid));
  expect(rows.map(r=>r.connection)).toEqual(['confirmed','damaged','confirmed']);
  expect(rows.map(r=>r.capacity)).toEqual(['conditional','limited','conditional']);
  expect(compareCompoundFrames(rows[0]!,rows[1]!).state).toBe('partially_damaged');
  expect(compareCompoundFrames(rows[1]!,rows[2]!).state).toBe('recovered');
  expect(compareCompoundFrames(rows[1]!,rows[2]!).wholeCapacityRecoveryAuthorized).toBe(false);
  const lost=observeCompoundFrame(candidate,frame(1,[rec('lost')]),valid);
  expect(compareCompoundFrames(rows[0]!,lost).state).toBe('ended');
 });
 it('다른 경로·근거 부재·시기 불연속·조건부 및 출처 종료를 전체 성립으로 승격하지 않음',()=>{
  for(const f of [frame(0,[rec('maintained',{target:'d'})]),frame(0,[rec('maintained',{recordRefs:['different']})]),frame(0,[rec('maintained',{claimIds:['missing']})]),frame(0,[rec('maintained',{certainty:'conditional'})]),frame(0,[rec('maintained',{requiredOccurrences:['expired']})]),frame(0,[]),frame(0,[rec('maintained'),rec('maintained')])]){
   expect(observeCompoundFrame(candidate,f,valid).connection).toBe('withheld');
  }
  const x=observeCompoundFrame(candidate,frame(0,[rec('maintained')]),valid),y=observeCompoundFrame(candidate,frame(2,[rec('maintained')]),valid);
  expect(compareCompoundFrames(x,y).state).toBe('withheld');
 });
});
describe('실제 계산된 합성 명식',()=>{
 let seed=0x4d591201;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
 const signatures=new Set<string>();
 const stats:Record<string,number>={charts:0,connections:0,confirmed:0,conditional:0,damaged:0,withheld:0,capacityConfirmed:0,capacityLimited:0,frames:0,frameMaintained:0,frameStrengthened:0,frameLimited:0,frameDamaged:0,frameEnded:0,frameWithheld:0,recovered:0,temporalCandidates:0};
 const examples:unknown[]=[];
 const births:BirthInput[]=[];
 const preflight=new Set<string>();
 for(let i=0;i<120&&births.length<84;i++){
  const year=1980+Math.floor(random()*10),month=1+Math.floor(random()*12),day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
  const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:i%2?'male':'female'};
  const snapshot=calculateAuthorizedMyeonghwaProductionSnapshot(birth,{now:new Date(reference)}).snapshot;
  const sig=Object.values(snapshot.pillars).map(p=>p.status==='resolved'?p.value.stem.value+p.value.branch.value:'?').join('/');
  if(preflight.has(sig))continue;preflight.add(sig);births.push(birth);
 }
 it.each(births)('기존 고정 시드 명식의 실제 경로·근거·V1 불변 %#',(birth)=>{
   const p=prepareExpertReading('corpus',birth,reference,period);
   const sig=Object.values(p.person.assessment.scenarios[0]!.pillars).map(x=>(x?.stem.value??'?')+(x?.branch.value??'?')).join('/');
   expect(signatures.has(sig)).toBe(false);signatures.add(sig);
   const selection={chapters:['career.promotion','business.expand'] as const};
   const before=runExpertReading(p,{chapters:[...selection.chapters]});
   freeze(p);
   const result=reviewExpertCompoundJudgment(p);
   const after=runExpertReading(p,{chapters:[...selection.chapters]});
   expect(after.chapters.map(x=>x.claimIds)).toEqual(before.chapters.map(x=>x.claimIds));
   expect(after.meaningReviews).toEqual(before.meaningReviews);
   expect(result.researchOnly&&!result.maySell&&!result.productReleaseAuthorized).toBe(true);
   const s=result.scenarios[0]!,n=p.person.assessment.scenarios[0]!;
   const ids=new Set(p.context.evidenceCatalog.map(x=>x.claimId)),indexes=new Set(p.context.evidenceIndex.map(x=>x.claimId));
   for(const id of s.claim.upstreamClaimRefs){expect(ids.has(id)&&indexes.has(id)).toBe(true);}
   expect(s.index.upstreamClaimRefs).toEqual(s.claim.upstreamClaimRefs);
   for(const q of s.candidates){
    stats.connections!++;stats[q.connection]!++;
    expect(q.legs[0]?.to).toBe(q.legs[1]?.from);
    if(q.capacity==='confirmed')stats.capacityConfirmed!++;
    if(q.capacity==='limited')stats.capacityLimited!++;
    if(q.connection==='confirmed'){
     expect(q.nodes.every(x=>x.state==='effective'&&x.roots.length)).toBe(true);
     if(q.mediatorCandidateId)expect(n.tongguanUse.candidates.find(x=>x.id===q.mediatorCandidateId)?.state).toBe('established');
     examples.push({birth,sig,kind:q.kind,nodes:q.nodes.map(x=>x.id),capacity:q.capacity,claim:q.claimIds});
    }
   }
   for(const row of s.series){stats.frames!++;const k='frame'+row.observation[0]!.toUpperCase()+row.observation.slice(1);stats[k]=(stats[k]??0)+1;for(const id of row.claimIds)expect(ids.has(id)&&indexes.has(id)).toBe(true);}
   for(const row of s.transitions)if(row.state==='recovered')stats.recovered!++;
   stats.temporalCandidates!+=s.temporalCandidates.length;
   stats.charts!++;
 });
 it('84개 대조군 집계 및 지원 상태 보존',()=>{
  console.info('V11_COMPOUND_CORPUS',JSON.stringify({stats,examples:examples.slice(0,12)}));
  expect(signatures.size).toBe(84);
  expect(stats.connections).toBeGreaterThan(0);
  expect(stats.confirmed!+stats.conditional!+stats.damaged!+stats.withheld!).toBe(stats.connections);
  expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='implemented')).toHaveLength(19);
  expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='partial')).toHaveLength(15);
  expect(EXPERT_CHAPTER_REGISTRY.filter(x=>x.support==='unsupported')).toHaveLength(1);
 });
 it.each([[1988,6,5,14],[1967,5,27,0],[1979,3,25,13]] as const)('추가 달력 기반 재관인 실제 연결 및 감당 유보 %#',(year,month,day,hour)=>{
  const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:'female'};
  const p=prepareExpertReading('target',birth,reference,period);
  const s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  const confirmed=s.candidates.filter(c=>c.kind==='wealth_officer_resource'&&c.connection==='confirmed');
  expect(confirmed.length).toBeGreaterThan(0);
  expect(confirmed.every(c=>c.capacity!=='confirmed')).toBe(true);
  console.info('V11_COMPOUND_TARGET',JSON.stringify({birth,confirmed:confirmed.map(c=>({nodes:c.nodes.map(n=>n.id),capacity:c.capacity,constraints:c.constraints,series:s.series.filter(f=>f.chainId===c.id).map(f=>({start:f.start,end:f.endExclusive,observation:f.observation,capacity:f.capacity}))}))}));
 });
 it.each([[1971,1,31,9,'male'],[1943,2,11,19,'female'],[2025,3,15,10,'male']] as const)('추가 달력 기반 식재관 실제 연결 및 감당 유보 %#',(year,month,day,hour,sex)=>{
  const birth:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute:30},sexForTraditionalCalculation:sex};
  const p=prepareExpertReading('target',birth,reference,period);
  const s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  const confirmed=s.candidates.filter(c=>c.kind==='output_wealth_officer'&&c.connection==='confirmed');
  expect(confirmed.length).toBeGreaterThan(0);
  expect(confirmed.every(c=>c.capacity!=='confirmed')).toBe(true);
  console.info('V11_COMPOUND_TARGET',JSON.stringify({birth,confirmed:confirmed.map(c=>({kind:c.kind,nodes:c.nodes.map(n=>n.id),capacity:c.capacity,constraints:c.constraints,series:s.series.filter(f=>f.chainId===c.id).map(f=>({start:f.start,end:f.endExclusive,observation:f.observation,capacity:f.capacity}))}))}));
 });
 it('출생 시각 미상은 전체 연쇄 유보, 기존 연구 권한 유지',()=>{
  const birth:BirthInput={calendarType:'solar',date:{year:1992,month:6,day:25},time:{known:false},sexForTraditionalCalculation:'female'};
  const p=prepareExpertReading('unknown',birth,reference);
  const r=reviewExpertCompoundJudgment(p);
  expect(r.scenarios.every(s=>!s.knownTime&&s.candidates.every(c=>c.connection!=='confirmed')&&s.series.length===0)).toBe(true);
 });
});
