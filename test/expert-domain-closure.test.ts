
import {describe,it,expect} from 'vitest';
import {reviewCareerRoutes,reviewMonthlySupport,reviewDomainRelations} from '../src/reading/expert-domain-closure.js';
import type {FlowFrame,FlowLayer,FlowRecord} from '../src/reading/expert-temporal-flow-series.js';
import type {Path} from '../src/interpretation/expert-natal-geju-judgment.js';
import type {ExpertNatalResearchAssessment} from '../src/interpretation/expert-natal-research-assessment.js';
type R=ExpertNatalResearchAssessment['scenarios'][number]['gejuUse']['routes'][number];
const helper:Path={position:'month',component:'stem',stem:'을',role:'정관',roots:['year'],activeRoots:['year'],rootLimitations:[],limitations:[]};
const route=(action:string,over:Partial<R>={}):R=>({action,basis:'rooted_exposure',helper,active:true,completed:true,balancePending:false,opposing:[],supporting:[],state:'confirmed',...over});
const formed={status:'established',formation:'formed',monthLimits:[]} as const;
const dates=['2026-01-01T00:00:00.000Z','2026-02-01T00:00:00.000Z','2026-03-01T00:00:00.000Z','2026-04-01T00:00:00.000Z'] as const;
const dayun:FlowLayer={kind:'dayun',layerId:'d',occurrenceKey:'d',pillar:'갑인',start:'2020-01-01T00:00:00.000Z',endExclusive:'2030-01-01T00:00:00.000Z'};
const annual:FlowLayer={kind:'annual',layerId:'y',occurrenceKey:'y',pillar:'병오',start:dates[0],endExclusive:dates[3]};
const month=(i:number):FlowLayer=>({kind:'monthly',layerId:'m'+i,occurrenceKey:'m'+i,pillar:['기축','경인','신묘'][i]!,start:dates[i]!,endExclusive:dates[i+1]!});
const rec=(state:string,over:Partial<FlowRecord>={}):FlowRecord=>({key:'root:wealth',kind:'root',method:'actual',target:'natal:year:병',role:'natal_root',state,certainty:'confirmed',routeKeys:['natal:year:병'],eventKeys:[],sourceOccurrences:['d'],conditions:[],evidence:['synthetic independent root judgment'],recordRefs:['root:proof'],claimIds:['synthetic:root'],...over});
const frame=(i:number,records:readonly FlowRecord[],over:Partial<FlowFrame>={}):FlowFrame=>({id:'f'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers:[dayun,annual,month(i)],eligible:true,dayunKnown:true,finalClaimId:'synthetic:final:'+i,methodClaimIds:[],records,holdReasons:[],...over});
const targets=[{domain:'wealth',keys:['natal:year:병','year:stem:병']},{domain:'career',keys:['month:stem:계','hour:stem:계']}];
const parent=frame(0,[rec('limited')],{id:'parent',start:dates[0],endExclusive:dates[3],layers:[dayun,annual]});
describe('작업 1 최종 대조 — 합성 판정 기록, 실제 출생 명식 아님',()=>{
 it('관인상생 성립 경로만 전체 성립, 근·월령·반대 경로 및 기존 유보를 유지',()=>{
  const x=route('정관이 인성을 생함');
  const r=reviewCareerRoutes([x,route(x.action,{active:false,completed:false,state:'conditional'}),route(x.action,{state:'withheld'})],formed);
  expect(r.map(x=>x.state)).toEqual(['confirmed','conditional','withheld']);
  expect(r[1]?.holds).toContain('connected');
  expect(reviewCareerRoutes([x],{...formed,monthLimits:['월령 손상']})[0]?.state).toBe('conditional');
  expect(reviewCareerRoutes([x],{...formed,formation:'unresolved'})[0]?.state).toBe('conditional');
 });
 it('식신제살은 감당·반대 경로 해소 및 국소 기능과 격 성립을 모두 요구',()=>{
  const x=route('식신이 칠살을 제어함',{helper:{...helper,role:'식신',stem:'임'}});
  const results=reviewCareerRoutes([x,{...x,balancePending:true,state:'conditional'},{...x,opposing:[helper],state:'conditional'},{...x,helper:{...x.helper,activeRoots:[]},state:'withheld'}],formed);
  expect(results.map(r=>r.state)).toEqual(['confirmed','conditional','conditional','withheld']);
  expect(results[1]?.holds).toContain('balanceResolved');expect(results[2]?.holds).toContain('noOpposing');expect(results[3]?.holds).toContain('rooted');
 });
 const middle=rec('rescued',{sourceOccurrences:['d','m1']});
 const f0=frame(0,[rec('limited')]),f1=frame(1,[middle]),f2=frame(2,[rec('limited')]);
 it('16 월운 한정 구응과 종료 이후 재제한을 실제 구간 비교로 확인',()=>{
  const r=reviewMonthlySupport([f2,f0,f1],[parent],targets);
  expect(r).toHaveLength(1);expect(r[0]).toMatchObject({domains:['wealth'],start:dates[1],endExclusive:dates[2],enter:{state:'recovered'},end:{state:'limited'},annualExtensionAuthorized:false});
  expect(r[0]?.claimIds).toContain(parent.finalClaimId);
 });
 it('16 보완이 월운 출처에 의존하지 않거나 뒤의 실제 결과가 없으면 완결 주장 금지',()=>{
  expect(reviewMonthlySupport([f0,frame(1,[rec('rescued')]),f2],[parent],targets)).toEqual([]);
  expect(reviewMonthlySupport([f0,f1],[parent],targets)).toEqual([]);
  expect(reviewMonthlySupport([f0,f1,frame(2,[rec('limited',{certainty:'conditional'})])],[parent],targets)).toEqual([]);
  expect(reviewMonthlySupport([f0,f1,f2],[{...parent,records:[rec('maintained')]}],targets)).toEqual([]);
 });
 it('16 다른 세운·다른 경로·일부 구간의 보완을 한 달 전체로 확대하지 않음',()=>{
  expect(reviewMonthlySupport([f0,f1,{...f2,layers:[dayun,{...annual,occurrenceKey:'y2'},month(2)]}],[parent],targets)).toEqual([]);
  expect(reviewMonthlySupport([f0,frame(1,[{...middle,routeKeys:['other']}]),f2],[parent],targets)).toEqual([]);
  expect(reviewMonthlySupport([f0,{...f1,endExclusive:'2026-02-15T00:00:00.000Z'},f2],[parent],targets)).toEqual([]);
 });
 const action=(id:string,method:string,target:string,purpose:'supports'|'constrains',certainty:FlowRecord['certainty']='confirmed')=>rec('strengthened',{key:id,kind:'action',method,target,role:id,certainty,conditions:['목적:'+purpose],recordRefs:[id],claimIds:['synthetic:'+id],evidence:['synthetic action '+id]});
 const a=action('a','geju','year:stem:병','supports'),b=action('b','fuyi','month:stem:계','supports'),c=action('c','bingyak','hour:stem:계','constrains');
 const relation=(id:string,left:FlowRecord,right:FlowRecord,state:string,certainty:FlowRecord['certainty']='confirmed')=>rec(state,{key:id,kind:'relation',method:left.method+'/'+right.method,target:[left,right].map(x=>JSON.stringify([x.method,x.target,x.role])).join(' / '),role:'direct_method_relation',certainty,recordRefs:[id,...left.recordRefs,...right.recordRefs],claimIds:[...left.claimIds,...right.claimIds],evidence:['synthetic prior relation']});
 it('18 재물 지원과 직업 제약의 대상이 다르면 서로 독립된 방향으로 유지',()=>{
  const r=reviewDomainRelations([frame(0,[a,c])],targets);
  expect(r[0]?.differences).toHaveLength(1);
  expect(r[0]?.differences[0]).toMatchObject({wealth:{purpose:'supports'},career:{purpose:'constrains'},oppositionInferred:false});
  expect(r[0]?.relations).toEqual([]);
 });
 it('20 동일 기간에 보완과 실제 상반이 공존해도 상쇄 금지',()=>{
  const r=reviewDomainRelations([frame(0,[a,b,c,relation('ab',a,b,'complementary'),relation('ac',a,c,'actual_opposition')])],targets);
  expect(r[0]?.relations.map(x=>x.state)).toEqual(['complementary','actual_opposition']);
  expect(r[0]?.coexistence).toBe(true);expect(r[0]?.nettingAuthorized).toBe(false);
 });
 it('20 다른 시간, 조건부 및 독립 작용 근거 누락은 실제 상반으로 승격하지 않음',()=>{
  const cond={...c,certainty:'conditional' as const};
  const r=reviewDomainRelations([frame(0,[a,b,relation('ab',a,b,'complementary')]),frame(1,[a,cond,relation('ac',a,cond,'conditional_coexistence','conditional')])],targets);
  expect(r.every(x=>!x.coexistence)).toBe(true);
  expect(r[1]?.relations[0]?.state).toBe('conditional_coexistence');
  const missing=reviewDomainRelations([frame(0,[a,c,{...relation('ac',a,c,'actual_opposition'),recordRefs:['not-linked']}])],targets);
  expect(missing[0]?.relations[0]?.state).toBe('withheld');
  const split=reviewDomainRelations([frame(0,[a,relation('ac',a,c,'actual_opposition')]),frame(1,[c])],targets);
  expect(split[0]?.relations[0]?.state).toBe('withheld');
 });
});
