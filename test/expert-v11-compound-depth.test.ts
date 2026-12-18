import {describe,it,expect} from 'vitest';
import type {BirthInput} from '../src/contracts/calculation.js';
import {prepareExpertReading,runExpertReading} from '../src/reading/expert-reading-registry.js';
import {reviewExpertCompoundJudgment,observeCompoundFrame,compareCompoundFrames,type CompoundNode} from '../src/reading/expert-v11-compound-judgment.js';
import {classifyCompoundMember,readCompoundScope,exactPatternCore} from '../src/reading/expert-v11-compound-depth.js';

const ref='2026-02-15T03:00:00.000Z';
const period={startMonth:{year:2026,month:1},monthCount:1};
const birth=(year:number,month:number,day:number,hour:number,minute:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
const freeze=<T>(v:T,seen=new WeakSet<object>()):T=>{if(v===null||typeof v!=='object'||seen.has(v))return v;seen.add(v);for(const x of Object.values(v))freeze(x,seen);return Object.freeze(v);};
type Effect=Parameters<typeof classifyCompoundMember>[1];
type Root=Parameters<typeof classifyCompoundMember>[2][number];
type Change=Root['exposedFunctionChanges'][number];
const n:CompoundNode={id:'month:visible_stem:갑',key:'month:stem:갑',tenGod:'정인',family:'resource',state:'effective',factPath:'pillars.month.value.stem',roots:['year']};
const change=(before:Change['before'],after:Change['after'],pillar:Change['pillar']='month'):Change=>({pillar,stem:'갑',before,after,changed:true,sourcePeriodKeys:['period'],settlementId:'settlement'} as Change);
const effect=(state:Effect['state'],over:Partial<Effect>={}):Effect=>({pathId:n.id,slot:'month',channel:'visible_stem',element:'목',stem:'갑',baselineState:'effective',seasonalPhase:'旺',state,unresolved:false,rootIds:['natal:year:갑'],supportingLayerIds:[],crossSupportRootIds:[],parallelSupport:false,relationIds:[],settlementIds:['settlement'],affectedPeriodKeys:['period'],evidence:['synthetic source path'],...over});
const root=(state:Root['state'],changes:readonly Change[]=[],over:Partial<Root>={}):Root=>({id:'natal:year:갑',slot:'year',branch:'인',stem:'갑',element:'목',baseline:'membership',state,reason:'synthetic root proof',seasonalPhase:'旺',exposedSlots:['month'],relationIds:[],settlementIds:['settlement'],exposedFunctionChanges:changes,sourceRefs:[],supportLayerIds:[],independentRootSlots:[],independentResourceSlots:[],compensation:'none',...over} as Root);
const classify=(e:Effect,rs:readonly Root[],node=n)=>classifyCompoundMember(node,e,rs,['synthetic-final','synthetic-tong','synthetic-actual']);
describe('2차 독립 근거 주입 — 실제 달력 사례와 분리',()=>{
 it('동일 원본 근 및 천간의 명시적 손실만 해당 occurrence 종료로 인정',()=>{
  const r=classify(effect('damaged'),[root('limited',[change('preserved','lost')])]);
  expect(r.state).toBe('lost');expect(r.settlementIds).toEqual(['settlement']);
  expect(classify(effect('damaged'),[root('limited',[change('preserved','impaired')])]).state).toBe('damaged');
  expect(classify(effect('damaged',{parallelSupport:true}),[root('limited',[change('preserved','lost')])]).state).toBe('damaged');
 });
 it('실제 근 제한과 해당 경로의 명시적 손상, 유보를 분리',()=>{
  expect(classify(effect('limited'),[root('limited')]).state).toBe('limited');
  expect(classify(effect('withheld'),[root('withheld')]).state).toBe('withheld');
  expect(classify(effect('damaged'),[root('limited',[change('preserved','impaired','hour')])]).state).toBe('withheld');
  expect(classify(effect('damaged'),[root('limited',[change('preserved','lost')],{exposedSlots:['hour']})]).state).toBe('withheld');
  expect(classify(effect('damaged'),[root('limited',[change('preserved','lost')])],{...n,roots:['year','hour']}).state).toBe('withheld');
 });
 it('개선·악화 혼재나 단순 접촉은 실제 종료로 승격하지 않음',()=>{
  expect(classify(effect('damaged'),[root('limited',[change('lost','impaired')])]).state).toBe('withheld');
  expect(classify(effect('damaged'),[root('limited',[change('preserved','impaired'),change('lost','preserved')])]).state).toBe('withheld');
  expect(classify(effect('withheld',{unresolved:true,relationIds:['contact']}),[root('withheld')]).state).toBe('withheld');
  expect(classify(effect('maintained'),[root('maintained')]).state).toBe('maintained');
  expect(classify(effect('strengthened'),[root('strengthened')]).state).toBe('strengthened');
  expect(classify(effect('recovery_candidate'),[root('rescued')]).state).toBe('withheld');
 });
});
describe('2차 실제 달력 기반 원국 및 원본 근거 검증',()=>{
 it.each([birth(1941,10,13,3,30),birth(1940,10,17,11,30)])('순수 투출 연쇄의 합충·감당 미확정 %#',(b)=>{
  const p=prepareExpertReading('pure-counter',b,ref);
  const s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  const pure=s.candidates.filter(c=>c.capacityReview?.pure&&c.nodes.every(n=>n.key.includes(':stem:')));
  expect(pure.length).toBeGreaterThan(0);
  expect(pure.every(c=>c.connection!=='confirmed'&&c.capacity!=='confirmed')).toBe(true);
  expect(pure.some(c=>c.capacityReview!.reasons.some(r=>r.kind==='upstream_withheld'))).toBe(true);
 });
 it('식신 아래 단일 재성 지지의 원본 격국 성립을 국소적으로 연결하되 신약 전체 감당은 유보',()=>{
  const p=prepareExpertReading('seat',birth(2003,8,2,17,30,'female'),ref);
  const n=p.person.assessment.scenarios[0]!,s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  expect(n.strengthJudgment.verdict).toBe('weak');
  expect(n.patternJudgment.selected?.exposedAt).toEqual(['month','hour']);
  const r=s.specialMechanisms.find(r=>r.kind==='food_wealth_seat');
  expect(r).toMatchObject({localState:'confirmed',capacity:'withheld',scope:'pattern_local_only'});
  expect(r?.nodes.map(n=>n.key)).toEqual(['hour:stem:기','hour:branch:신']);
  expect(r?.claimIds).toContain(n.gejuUse.claim.claimId);
 });
 it('월령 본기 정관의 원본 국소 재생관 성립을 일반 지장간 실효와 구분',()=>{
  const p=prepareExpertReading('principal',birth(1957,12,1,14,43,'female'),ref);
  const n=p.person.assessment.scenarios[0]!,s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  expect(n.patternJudgment.selected?.exposedAt).toEqual([]);
  const r=s.specialMechanisms.find(r=>r.kind==='principal_wealth_officer');
  expect(r).toMatchObject({localState:'confirmed',capacity:'withheld',scope:'pattern_local_only'});
  expect(r?.nodes[1]?.key).toBe('month:branch:임');
  expect(r?.nodes[1]?.state).toBe('hidden_only');
 });
 it('식신제살의 원본 balancePending과 제약을 그대로 보존',()=>{
  const p=prepareExpertReading('kill',birth(1976,1,22,11,35,'female'),ref);
  const n=p.person.assessment.scenarios[0]!,s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  const r=s.specialMechanisms.find(r=>r.kind==='food_kill');
  expect(r).toMatchObject({localState:'withheld',capacity:'withheld',proof:{balancePending:true}});
  expect(r?.nodes.map(n=>n.key)).toEqual(['year:stem:을','month:stem:기']);
  expect(r?.claimIds).toContain(n.gejuUse.claim.claimId);
 });
 it('선택 중심 투출이 원본 helper 목록에서 제외되어도 실제 위치로 복원하고 중복 투출은 거절',()=>{
  const p=prepareExpertReading('core',birth(1976,1,22,11,35,'female'),ref);
  const s=p.person.assessment.scenarios[0]!,r=reviewExpertCompoundJudgment(p).scenarios[0]!.specialMechanisms.find(x=>x.kind==='food_kill')!;
  expect(s.patternJudgment.functionalPaths?.some(x=>x.stem===s.patternJudgment.selected?.stem)).toBe(false);
  expect(exactPatternCore(s,r.nodes)?.key).toBe('month:stem:기');
  const multi=prepareExpertReading('multi',birth(2003,8,2,17,30,'female'),ref);
  const v=reviewExpertCompoundJudgment(multi).scenarios[0]!.specialMechanisms.find(x=>x.kind==='food_wealth_seat')!;
  expect(exactPatternCore(multi.person.assessment.scenarios[0]!,v.nodes)).toBeUndefined();
 });
 it('합성 운의 원본 통관·실제 뿌리 판정 결속 및 타 범위 근거 거절, V1 불변',()=>{
  const p=prepareExpertReading('joint',birth(1971,1,31,9,30),ref,period);
  const n=p.person.assessment.scenarios[0]!,f=p.person.chronology!.scenarios[0]!.frames[0]!;
  const selection={chapters:['career.promotion','business.expand'] as ('career.promotion'|'business.expand')[]};
  const before=runExpertReading(p,selection);
  const s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!,c=s.candidates.find(c=>c.connection==='confirmed')!;
  const by=new Map(p.context.evidenceCatalog.map(c=>[c.claimId,c])),index=new Set(p.context.evidenceIndex.map(e=>e.claimId));
  const get=(id:string)=>index.has(id)?by.get(id):undefined,valid=(id:string)=>get(id)!==undefined;
  const scope=readCompoundScope(f,get,n.tongguanUse.claim.claimId);
  expect(scope?.actual?.value.roots.length).toBeGreaterThan(0);
  const r=observeCompoundFrame(c,f,valid,{get,baselineClaimId:n.tongguanUse.claim.claimId});
  expect(r.memberEffects).toHaveLength(3);expect(r.connection).toBe('withheld');
  expect(r.holdCodes).toContain('member_effect_unsettled');
  expect(r.claimIds.every(valid)).toBe(true);
  expect(readCompoundScope({...f,methodClaimIds:[]},get,n.tongguanUse.claim.claimId)).toBeUndefined();
  expect(readCompoundScope({...f,layers:f.layers.slice(1)},get,n.tongguanUse.claim.claimId)).toBeUndefined();
  expect(readCompoundScope(f,get,'different-natal')).toBeUndefined();
  expect(readCompoundScope(f,id=>id===scope?.actual?.claim.claimId?undefined:get(id),n.tongguanUse.claim.claimId)?.actual).toBeUndefined();
  const after=runExpertReading(p,selection);
  expect(after.meaningReviews).toEqual(before.meaningReviews);
  expect(s.claim.upstreamClaimRefs.every(valid)).toBe(true);
 });
 it('새 운의 중간 노드 후보를 실제 원본에서 찾아도 양단·통근 미확정이면 형성 유보',()=>{
  const p=prepareExpertReading('formation',birth(1943,2,11,19,30,'female'),ref,period);
  const s=reviewExpertCompoundJudgment(freeze(p)).scenarios[0]!;
  expect(s.formationReviews.length).toBeGreaterThan(0);
  expect(s.formationReviews.every(r=>r.connection!=='confirmed'&&r.capacity==='withheld'&&r.wholeFormationAuthorized===false)).toBe(true);
  const ids=new Set(s.claim.upstreamClaimRefs);
  expect(s.formationReviews.every(r=>r.claimIds.every(id=>ids.has(id)))).toBe(true);
 });
 it('감당 제한의 해소 미확인은 전체 감당 회복이 아니다',()=>{
  const p=prepareExpertReading('flow',birth(1971,1,31,9,30),ref,period);
  const r=reviewExpertCompoundJudgment(p).scenarios[0]!,c=r.candidates.find(c=>c.connection==='confirmed')!;
  const fs=r.series.filter(f=>f.chainId===c.id);
  expect(fs.length).toBeGreaterThan(1);
  const t=compareCompoundFrames({...fs[0]!,capacity:'limited'},{...fs[1]!,capacity:'withheld'});
  expect(t.capacityChange).toBe('limitation_no_longer_confirmed');
  expect(t.wholeCapacityRecoveryAuthorized).toBe(false);
 });
});
