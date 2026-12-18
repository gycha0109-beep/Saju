import { describe,expect,it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertTemporalIntegratedYongshin,buildExpertTemporalSolarYearIntegration } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { buildExpertTemporalChronology,projectChronologyFrame } from '../src/reading/expert-temporal-chronology.js';
import { contentId } from '../src/reading/expert-temporal-final-relations.js';
import { buildFlowSeries,compareFlowFrames,boundaryKinds,type FlowFrame,type FlowRecord,type FlowLayer } from '../src/reading/expert-temporal-flow-series.js';
import { resolveDayunTemporalContext } from '../src/reading/dayun-temporal-context.js';
import { annualSexagenaryPillar } from '../src/reading/temporal-reading-context.js';
import { buildMonthlyInterpretationFacts } from '../src/reading/monthly-interpretation-facts.js';

const now=new Date('2026-12-01T00:00:00Z');
const dates=['2026-01-01T00:00:00.000Z','2026-02-01T00:00:00.000Z','2026-03-01T00:00:00.000Z','2026-04-01T00:00:00.000Z'] as const;
const d:FlowLayer={kind:'dayun',layerId:'d0',occurrenceKey:'dayun:A',pillar:'갑인',start:'2020-01-01T00:00:00.000Z',endExclusive:'2030-01-01T00:00:00.000Z'};
const y:FlowLayer={kind:'annual',layerId:'y0',occurrenceKey:'annual:A',pillar:'병오',start:dates[0],endExclusive:dates[3]};
const moon=(i:number):FlowLayer=>({kind:'monthly',layerId:'m'+i,occurrenceKey:'monthly:'+i,pillar:['갑인','을묘','병진'][i]!,start:dates[i]!,endExclusive:dates[i+1]!});
const record=(state:string,over:Partial<FlowRecord>={}):FlowRecord=>({key:'root:year:병',kind:'root',method:'actual',target:'natal:year:병',role:'natal_root',state,certainty:'confirmed',
  routeKeys:['natal:year:병'],eventKeys:[],sourceOccurrences:[d.occurrenceKey],conditions:[],evidence:['기존 실제 근 판정'],recordRefs:['root:proof'],claimIds:['claim:actual'],...over});
const frame=(i:number,records:readonly FlowRecord[],over:Partial<FlowFrame>={}):FlowFrame=>({id:'f'+i,start:dates[i]!,endExclusive:dates[i+1]!,layers:[d,y,moon(i)],eligible:true,dayunKnown:true,
  finalClaimId:'claim:final:'+i,methodClaimIds:['claim:actual'],records,holdReasons:[],...over});
const changes=(a:FlowRecord[],b:FlowRecord[])=>compareFlowFrames(frame(0,a),frame(1,b)).changes;
describe('시계열 구조 표적 — 합성 Claim 및 근거 주입, 실제 출생 명식 아님',()=>{
  it('같은 대운 기능이 인접 구간에서 같은 근·조건으로 재확인되면 지속',()=>{
    const a=record('maintained'),b=record('maintained',{recordRefs:['다른 ID'],claimIds:['새 claim']});
    const series=buildFlowSeries([frame(1,[b]),frame(0,[a])]);
    expect(series.transitions[0]?.changes[0]?.state).toBe('maintained');expect(series.episodes).toHaveLength(1);
    expect(series.episodes[0]?.frameIds).toEqual(['f0','f1']);expect(series.episodes[0]?.durationMs).toBe(Date.parse(dates[2])-Date.parse(dates[0]));
  });
  it('대운 교체 자체로 기능 전환을 추정하지 않는다',()=>{
    const next={...d,occurrenceKey:'dayun:B',layerId:'d1',start:dates[1],endExclusive:'2036-02-01T00:00:00.000Z'};
    const previous={...d,endExclusive:dates[1]};
    const a=record('maintained',{sourceOccurrences:[]});
    const r=compareFlowFrames(frame(0,[a],{layers:[previous,y,moon(0)]}),frame(1,[a],{layers:[next,y,moon(1)]}));
    expect(r.boundaries).toContain('dayun_replacement');expect(r.changes[0]?.state).toBe('maintained');
  });
  it('대운 교체와 독립적인 근 손상이 함께 확인되면 손상을 기록하되 인과는 확정하지 않는다',()=>{
    const prev={...d,endExclusive:dates[1]},next={...d,occurrenceKey:'dayun:B',layerId:'d1',start:dates[1]};
    const r=compareFlowFrames(frame(0,[record('maintained')],{layers:[prev,y,moon(0)]}),frame(1,[record('damaged',{sourceOccurrences:[next.occurrenceKey]})],{layers:[next,y,moon(1)]}));
    expect(r.boundaries).toContain('dayun_replacement');expect(r.changes[0]?.state).toBe('damaged');expect(r.changes[0]?.causalAttributionAuthorized).toBe(false);
  });
  it('대운 단독과 세운 중첩의 동일 기능 강화는 중첩 범위에 한정',()=>{
    const parent=frame(0,[record('maintained')],{start:dates[0],endExclusive:dates[3],layers:[d]});
    const joint=frame(1,[record('strengthened',{sourceOccurrences:[d.occurrenceKey,y.occurrenceKey]})],{layers:[d,y]});
    expect(compareFlowFrames(parent,joint,'overlay').changes[0]?.state).toBe('strengthened');
    expect(compareFlowFrames(parent,joint).status).toBe('gap_or_overlap');
  });
  it('세운에서 기존 대운 근 제한을 독립 판정에 따라 기록',()=>{
    const a=frame(0,[record('strengthened')],{endExclusive:dates[3]});
    const b=frame(1,[record('limited',{sourceOccurrences:[y.occurrenceKey],eventKeys:['settlement:exact']})]);
    expect(compareFlowFrames(a,b,'overlay').changes[0]?.state).toBe('limited');
  });
  it('월운의 일시적 구응은 그 뒤 다시 제한될 수 있다',()=>{
    const f=buildFlowSeries([frame(0,[record('limited')]),frame(1,[record('rescued',{sourceOccurrences:[moon(1).occurrenceKey]})]),frame(2,[record('limited')])]);
    expect(f.transitions.map(t=>t.changes[0]?.state)).toEqual(['recovered','limited']);
    expect(f.episodes).toHaveLength(3);
  });
  it('월운에서 실제 손상되면 손상, 이후 독립 확인이 없으면 회복 유보',()=>{
    const f=buildFlowSeries([frame(0,[record('maintained')]),frame(1,[record('damaged')]),frame(2,[record('withheld',{certainty:'withheld'})])]);
    expect(f.transitions[0]?.changes[0]?.state).toBe('damaged');
    expect(f.transitions[1]?.changes[0]?.certainty).toBe('withheld');expect(f.transitions[1]?.changes[0]?.state).not.toBe('recovered');
  });
  it('동일 근에 대해 후속 유지가 확인될 때만 국소 회복',()=>{
    expect(changes([record('limited')],[record('maintained')])[0]?.state).toBe('recovered');
    expect(changes([record('limited')],[])[0]?.state).toBe('withheld');
  });
  it('정확한 시간 천간 신규 형성과 출처 종료를 구분한다',()=>{
    const a=record('formed',{key:'incoming',kind:'action',method:'tiaohou',target:'monthly:1:stem:을',role:'new_route',exclusiveOccurrence:moon(1).occurrenceKey,sourceOccurrences:[moon(1).occurrenceKey]});
    const f=buildFlowSeries([frame(0,[]),frame(1,[a]),frame(2,[])]);
    expect(f.transitions[0]?.changes[0]?.state).toBe('formed');expect(f.transitions[1]?.changes[0]?.state).toBe('source_ended');
    expect(f.episodes[0]?.temporary).toBe('monthly_source');expect(f.episodes[0]?.endExclusive).toBe(dates[2]);
  });
  it('조건부 신규 통관 후보가 만료되어도 실제 통관 소멸로 승격하지 않는다',()=>{
    const a=record('formed_candidate',{kind:'action',method:'tongguan',key:'new-chain',certainty:'conditional',exclusiveOccurrence:moon(0).occurrenceKey});
    const c=changes([a],[])[0]!;
    expect(c.state).toBe('source_ended');expect(c.certainty).toBe('conditional');
  });
  it('기존 경로 미출현은 소멸 근거가 아니다',()=>{
    expect(changes([record('strengthened')],[])[0]?.state).toBe('withheld');
  });
  it('확정 lost 상태와 단순 누락을 분리한다',()=>{
    expect(changes([record('maintained')],[record('lost')])[0]?.state).toBe('ended');
  });
  it('복수 구응 경로 중 한 경로만 약화되면 다른 경로의 유지도 보존한다',()=>{
    const a=record('maintained',{key:'rescue:A',kind:'action',method:'bingyak'}),b=record('strengthened',{key:'rescue:B',kind:'action',method:'bingyak'});
    const c=changes([a,b],[a,{...b,state:'weakened'}]);
    expect(c.find(x=>x.key==='rescue:A')?.state).toBe('maintained');expect(c.find(x=>x.key==='rescue:B')?.state).toBe('weakened');
  });
  it('통관 경로가 동일 대상에서도 근거가 바뀌면 지속으로 합치지 않는다',()=>{
    const a=record('strengthened',{kind:'action',method:'tongguan',key:'chain',routeKeys:['root:A']});
    const c=changes([a],[{...a,routeKeys:['root:B']}]);
    expect(c[0]?.state).toBe('route_changed');expect(buildFlowSeries([frame(0,[a]),frame(1,[{...a,routeKeys:['root:B']}])]).episodes).toHaveLength(2);
  });
  it('한난조습 네 축은 각각 비교하고 계절 배경을 전역 효력으로 확대하지 않는다',()=>{
    const axes=['coldness','warmth','dryness','dampness'];
    const a=axes.map((key,i)=>record(['high','low','moderate','moderate'][i]!,{key,kind:'climate',method:'tiaohou',role:'seasonal_background',routeKeys:[key]}));
    const b=a.map((r,i)=>({...r,state:['moderate','moderate','moderate','high'][i]!}));
    const c=changes(a,b);
    expect(c.find(x=>x.key==='coldness')?.state).toBe('weakened');expect(c.find(x=>x.key==='warmth')?.state).toBe('strengthened');
    expect(c.find(x=>x.key==='dryness')?.state).toBe('maintained');expect(c.find(x=>x.key==='dampness')?.state).toBe('strengthened');
  });
  it('병약 부작용 후보와 별도 확인된 보완의 공존을 보존한다',()=>{
    const support=record('strengthened',{key:'support',kind:'action',method:'bingyak'}),risk=record('side_effect_candidate',{key:'risk',kind:'constraint',method:'bingyak',certainty:'conditional'});
    const c=changes([support],[support,risk]);
    expect(c.find(x=>x.key==='support')?.state).toBe('maintained');expect(c.find(x=>x.key==='risk')?.certainty).toBe('conditional');
  });
  it('동일 실제 관계의 상반 형성 및 후속 확정 관계 전환',()=>{
    const a=record('complementary',{kind:'relation',method:'fuyi/tiaohou',key:'pair'});
    const b={...a,state:'actual_opposition'};
    const r=buildFlowSeries([frame(0,[a]),frame(1,[b]),frame(2,[a])]);
    expect(r.transitions.map(t=>t.changes[0]?.state)).toEqual(['formed','ended']);
  });
  it('상반 기록이 다음 구간에서 사라졌다는 이유만으로 종료 확정 금지',()=>{
    const a=record('actual_opposition',{kind:'relation',method:'geju/fuyi',key:'pair'});
    expect(changes([a],[])[0]?.state).toBe('withheld');
  });
  it('식별자 변화나 다른 간지가 같은 실제 경로 유지의 반례가 아니다',()=>{
    const a=record('strengthened',{sourceOccurrences:[]}),b={...a,claimIds:['other'],recordRefs:['other']};
    expect(changes([a],[b])[0]?.state).toBe('maintained');
  });
  it('같은 식별자여도 조건 변화는 기록한다',()=>{
    const a=record('maintained'),b={...a,conditions:['구응 조건 제한']};
    expect(changes([a],[b])[0]?.state).toBe('condition_changed');
  });
  it('비인접 반대 작용은 동시 상반 또는 연속으로 결합하지 않는다',()=>{
    const r=buildFlowSeries([frame(0,[record('strengthened')]),frame(2,[record('limited')])]);
    expect(r.transitions[0]?.status).toBe('gap_or_overlap');expect(r.transitions[0]?.changes).toHaveLength(0);expect(r.episodes).toHaveLength(2);
  });
  it('중첩 구간을 연속으로 간주하지 않는다',()=>{
    const a=frame(0,[record('maintained')],{endExclusive:dates[2]});
    expect(compareFlowFrames(a,frame(1,[record('maintained')])).status).toBe('gap_or_overlap');
  });
  it('근거 부족은 다른 작용을 삭제하지 않는다',()=>{
    const a=record('withheld',{certainty:'withheld',key:'held'}),b=record('maintained',{key:'known'});
    const r=changes([a,b],[a,b]);expect(r.find(x=>x.key==='held')?.certainty).toBe('withheld');expect(r.find(x=>x.key==='known')?.certainty).toBe('confirmed');
  });
  it('동일 경로의 복수 상반 상태는 임의 우세 없이 유보',()=>{
    const c=changes([record('strengthened'),record('limited')],[record('maintained')]);
    expect(c[0]?.certainty).toBe('withheld');
  });
  it('동일 기록·Claim 중복 및 입력 순서에 불변',()=>{
    const a=record('maintained'),b=record('limited',{key:'other'});
    expect(buildFlowSeries([frame(1,[b,a,a]),frame(0,[b,a])]).transitions).toEqual(buildFlowSeries([frame(0,[a,b]),frame(1,[a,b])]).transitions);
  });
  it('월력 월초는 같은 실제 월운이면 새 절입 경계가 아니다',()=>{
    const a=moon(0),b={...a,layerId:'monthly-new-civil-id'};
    expect(boundaryKinds(frame(0,[],{layers:[d,y,a]}),frame(1,[],{layers:[d,y,b]}))).toEqual([]);
  });
  it('대운 자료가 없는 두 구간은 부분 관찰만 유지하고 대운 추가 시 전체 변화는 유보',()=>{
    const a=frame(0,[record('maintained')],{dayunKnown:false,layers:[y,moon(0)]}),b=frame(1,[record('maintained')],{dayunKnown:false,layers:[y,moon(1)]});
    expect(compareFlowFrames(a,b).changes[0]?.state).toBe('maintained');
    expect(compareFlowFrames(a,frame(1,[record('maintained')])).changes[0]?.certainty).toBe('withheld');
  });
});
function freeze<T>(value:T,seen=new WeakSet<object>()):T{
  if(value===null||typeof value!=='object'||seen.has(value))return value;
  seen.add(value);for(const v of Object.values(value))freeze(v,seen);return Object.freeze(value);
}
function birth(input:BirthInput){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});freeze(snapshot);freeze(assessment);
  return {snapshot,assessment};
}
const dated=birth({calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'});
function facts(year:number,month:number,snapshot=dated.snapshot){
  return buildMonthlyInterpretationFacts(snapshot,{scope:'monthly',targetYear:year,targetMonth:month,timeZone:'Asia/Seoul',referenceDateTime:'2026-02-15T03:00:00Z',annualPillar:annualSexagenaryPillar(year)});
}
function chronology(startMonth:{year:number;month:number},monthCount:number,referenceDateTime='1986-02-15T03:00:00Z'){
  return buildExpertTemporalChronology({...dated,startMonth,monthCount,referenceDateTime});
}
describe('달력 기반 합성 명식 — 실제 계산 경계 및 이전 판정 불변',()=>{
  it('입춘 전후는 다른 세운, 달력 월초는 같은 절기 월운으로 보존',()=>{
    const c=chronology({year:1986,month:1},3),s=c.scenarios[0]!,ip=facts(1986,2).jeolBoundary.at;
    expect(s.frames[0]?.start).toBe(c.request.start);expect(s.frames.at(-1)?.endExclusive).toBe(c.request.endExclusive);
    expect(s.frames.every((f,i)=>i===0||s.frames[i-1]?.endExclusive===f.start)).toBe(true);
    const b=s.transitions.find(t=>t.at===ip);
    expect(b?.boundaries).toContain('annual_ipchun');expect(b?.boundaries).toContain('monthly_jeol');
    const pre=s.frames.find(f=>f.endExclusive===ip),post=s.frames.find(f=>f.start===ip);
    const expected=(year:number)=>{const p=annualSexagenaryPillar(year);return p.stem+p.branch;};
    expect(pre?.layers.find(l=>l.kind==='annual')?.pillar).toBe(expected(1985));expect(post?.layers.find(l=>l.kind==='annual')?.pillar).toBe(expected(1986));
    const civil=facts(1986,2).civilMonth.startsAt;
    expect(s.transitions.find(t=>t.at===civil)?.boundaries).not.toContain('monthly_jeol');
    expect(s.calendarEvidence.some(e=>e.at===ip&&e.index===2)).toBe(true);
    expect(s.frames.find(f=>f.id===s.currentFrameId)?.start).toBe(ip);
  },30_000);
  it('대운 교체 연도에서 실제 시작과 종료 경계를 보존',()=>{
    const dy=resolveDayunTemporalContext(dated.snapshot,1993);
    expect(dy.status).toBe('resolved');if(dy.status!=='resolved')throw new Error('expected dayun');
    expect(dy.segments).toHaveLength(2);
    const boundary=new Date(dy.segments[1]!.startLocalDateTime+'+09:00').toISOString();
    const c=chronology({year:1993,month:6},1),s=c.scenarios[0]!;
    const b=s.transitions.find(t=>t.at===boundary);
    expect(b?.boundaries).toContain('dayun_replacement');
    expect(s.frames.find(f=>f.endExclusive===boundary)?.layers.find(l=>l.kind==='dayun')?.pillar).not.toBe(s.frames.find(f=>f.start===boundary)?.layers.find(l=>l.kind==='dayun')?.pillar);
  });
  it('첫 대운 이전의 실제 기간을 세운·월운 부분 관찰로 남긴다',()=>{
    const c=chronology({year:1983,month:6},1),s=c.scenarios[0]!;
    expect(s.frames.some(f=>!f.dayunKnown)).toBe(true);expect(s.frames.some(f=>f.dayunKnown)).toBe(true);
    expect(s.coverageHolds.some(x=>x.includes('대운 미확인'))).toBe(true);
    expect(s.transitions.some(t=>t.boundaries.includes('dayun_start'))).toBe(true);
  });
  it('기존 달력연도 통합 결과와 입춘 범위 통합 결과가 불변이며 Claim을 추적한다',()=>{
    const args={...dated,targetYear:1986,targetMonth:2,referenceDateTime:'1986-02-15T03:00:00Z'};
    const old=buildExpertTemporalIntegratedYongshin(args),exact=buildExpertTemporalSolarYearIntegration(args,1986);
    freeze(old);freeze(exact);
    const s=chronology({year:1986,month:2},1).scenarios[0]!;
    expect(buildExpertTemporalIntegratedYongshin(args)).toEqual(old);
    expect(buildExpertTemporalSolarYearIntegration(args,1986)).toEqual(exact);
    expect(s.natalClaimId).toBe(dated.assessment.scenarios[0]!.integratedYongshin.claim.claimId);
    const catalog=new Map(s.upstreamClaims.map(c=>[c.claimId,c])),idx=new Map(s.upstreamEvidence.map(e=>[e.claimId,e]));
    for(const f of s.frames){
      expect(catalog.has(f.finalClaimId)).toBe(true);
      for(const r of f.records)for(const id of r.claimIds){expect(catalog.has(id)).toBe(true);expect(idx.has(id)).toBe(true);}
    }
    const t=exact.scenarios[0]!.timepoints.find(t=>t.activeInterval.status==='overlap')!;
    expect(catalog.get(t.finalIntegration.claim.claimId)).toEqual(t.finalIntegration.claim);
    expect(s.claim.upstreamClaimRefs).toContain(t.finalIntegration.claim.claimId);
    expect(s.claim.upstreamClaimRefs.every(id=>idx.has(id))).toBe(true);
    expect(s.unresolvedUpstreamClaimIds).toEqual([]);
    for(const c of s.upstreamClaims)for(const id of c.upstreamClaimRefs){expect(catalog.has(id)).toBe(true);expect(idx.has(id)).toBe(true);}
    expect(s.natalMutationAuthorized).toBe(false);expect(s.priorIntegrationMutationAuthorized).toBe(false);
    const {claim,index,upstreamClaims,upstreamEvidence,...claimValue}=s;
    void index;void upstreamClaims;void upstreamEvidence;
    expect(claim.claimId).toBe(contentId('expert_temporal_chronology',{snapshotId:claim.snapshotId,scenarioRef:claim.scenarioRef,value:claimValue,upstreamClaimRefs:s.upstreamClaimIds}));
    expect(s.productReleaseAuthorized).toBe(false);
    expect(chronology({year:1986,month:2},1).scenarios[0]?.claim.claimId).toBe(s.claim.claimId);
  },30_000);
  it('최대 120개월 범위의 실제 계산·근거 연결·연속 구간을 보존한다',()=>{
    const c=chronology({year:2026,month:12},120),s=c.scenarios[0]!;
    const kstParts=(value:string)=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    const startBefore=new Date(Date.parse(c.request.start)-1).toISOString();
    const startAfter=new Date(Date.parse(c.request.start)+1).toISOString();
    const endBefore=new Date(Date.parse(c.request.endExclusive)-1).toISOString();
    const endAfter=new Date(Date.parse(c.request.endExclusive)+1).toISOString();
    expect(c.request.start).toBe('2026-11-30T15:00:00.000Z');
    expect(startBefore).toBe('2026-11-30T14:59:59.999Z');
    expect(kstParts(startBefore)).toMatchObject({year:'2026',month:'11',day:'30',hour:'23',minute:'59',second:'59'});
    expect(kstParts(c.request.start)).toMatchObject({year:'2026',month:'12',day:'01',hour:'00',minute:'00',second:'00'});
    expect(startAfter).toBe('2026-11-30T15:00:00.001Z');
    expect(kstParts(startAfter)).toMatchObject({year:'2026',month:'12',day:'01',hour:'00',minute:'00',second:'00'});
    expect(c.request.endExclusive).toBe('2036-11-30T15:00:00.000Z');
    expect(endBefore).toBe('2036-11-30T14:59:59.999Z');
    expect(kstParts(endBefore)).toMatchObject({year:'2036',month:'11',day:'30',hour:'23',minute:'59',second:'59'});
    expect(kstParts(c.request.endExclusive)).toMatchObject({year:'2036',month:'12',day:'01',hour:'00',minute:'00',second:'00'});
    expect(endAfter).toBe('2036-11-30T15:00:00.001Z');
    expect(kstParts(endAfter)).toMatchObject({year:'2036',month:'12',day:'01',hour:'00',minute:'00',second:'00'});
    expect(s.frames.length).toBeGreaterThanOrEqual(120);
    expect(s.frames[0]?.start).toBe(c.request.start);
    expect(s.frames.at(-1)?.endExclusive).toBe(c.request.endExclusive);
    expect(s.frames.every((f,i)=>i===0||s.frames[i-1]?.endExclusive===f.start)).toBe(true);
    expect(s.transitions).toHaveLength(s.frames.length-1);
    expect(s.transitions.every(t=>t.status==='compared')).toBe(true);
    expect(s.coverageHolds).toEqual([]);
    const catalog=new Set(s.upstreamClaims.map(x=>x.claimId));
    const indexes=new Set(s.upstreamEvidence.map(x=>x.claimId));
    expect(s.upstreamClaimIds.every(id=>catalog.has(id)&&indexes.has(id))).toBe(true);
    expect(s.unresolvedUpstreamClaimIds).toEqual([]);
    expect(s.claim.upstreamClaimRefs.every(id=>catalog.has(id)&&indexes.has(id))).toBe(true);
    expect(s.productReleaseAuthorized).toBe(false);
    expect(c.productReleaseAuthorized).toBe(false);
  },180_000);  it('요청 범위 바깥의 미래 효력을 이어붙이지 않는다',()=>{
    const c=chronology({year:1986,month:2},1),s=c.scenarios[0]!;
    expect(s.episodes.every(e=>e.start>=c.request.start&&e.endExclusive<=c.request.endExclusive)).toBe(true);
    expect(s.periodSummaries.filter(p=>p.kind==='dayun').every(p=>!p.fullPeriodObserved)).toBe(true);
    expect(()=>chronology({year:1800,month:1},1)).toThrow(RangeError);
  });
});
function corpus():BirthInput[]{
  let seed=0x6d831201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  return Array.from({length:84},()=>{
    const year=2000+Math.floor(random()*10),month=1+Math.floor(random()*12);
    return {calendarType:'solar',date:{year,month,day:1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate())},
      time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:random()<.5?'male':'female'};
  });
}
describe('신규 달력 합성 대조군 84건',()=>{
  it('서로 다른 명식의 1·2월 인접 시계열, 입춘, 보존, 범위 및 근거 연결',()=>{
    const signatures=new Set<string>();let frameCount=0,transitions=0,major=0,episodes=0,boundaries=0,partial=0;const stats:Record<string,number>={};
    for(const input of corpus()){
      const ctx=birth(input),n=ctx.assessment.scenarios[0]!;
      signatures.add(Object.values(n.pillars).map(p=>p?.stem.value+':'+p?.branch.value).join('|'));
      const original=JSON.stringify(n.integratedYongshin);
      const c=buildExpertTemporalChronology({...ctx,startMonth:{year:2026,month:1},monthCount:2,referenceDateTime:'2026-02-15T03:00:00Z'}),s=c.scenarios[0]!;
      expect(JSON.stringify(n.integratedYongshin)).toBe(original);
      expect(s.natalClaimId).toBe(n.integratedYongshin.claim.claimId);
      expect(s.frames[0]?.start).toBe(c.request.start);expect(s.frames.at(-1)?.endExclusive).toBe(c.request.endExclusive);
      expect(s.frames.every((f,i)=>i===0||s.frames[i-1]?.endExclusive===f.start)).toBe(true);
      expect(s.transitions.some(t=>t.boundaries.includes('annual_ipchun'))).toBe(true);
      expect(s.transitions.every(t=>t.status==='compared')).toBe(true);
      const ids=new Set(s.upstreamClaims.map(x=>x.claimId)),evidence=new Set(s.upstreamEvidence.map(x=>x.claimId));
      expect(s.claim.upstreamClaimRefs.every(id=>ids.has(id)&&evidence.has(id))).toBe(true);
      for(const f of s.frames)expect(ids.has(f.finalClaimId)).toBe(true);
      for(const e of s.episodes){
        expect(e.start>=c.request.start&&e.endExclusive<=c.request.endExclusive).toBe(true);
        expect(e.durationMs).toBe(Date.parse(e.endExclusive)-Date.parse(e.start));
      }
      for(const t of s.transitions){
        for(const x of t.changes){
          stats[x.certainty+':'+x.state]=(stats[x.certainty+':'+x.state]??0)+1;
          expect(x.causalAttributionAuthorized).toBe(false);
        }
        if(t.boundaries.includes('dayun_replacement'))boundaries++;
        major+=t.majorChangeIds.length;
      }
      frameCount+=s.frames.length;transitions+=s.transitions.length;episodes+=s.episodes.length;partial+=s.frames.filter(f=>!f.dayunKnown).length;
      expect(c.productReleaseAuthorized).toBe(false);
    }
    console.info('CHRONOLOGY_CORPUS',JSON.stringify({charts:signatures.size,frameCount,transitions,episodes,major,boundaries,partial,stats}));
    expect(signatures.size).toBe(84);expect(frameCount).toBeGreaterThanOrEqual(336);expect(transitions).toBe(frameCount-84);
  },240_000);
});

describe('추가 시계열 보강 표적',()=>{
  it('복합 통근의 지지 출처가 종료되면 동일 천간의 전체 소멸이 아닌 해당 통근 경로 종료',()=>{
    const a=record('available',{key:'cross-root',kind:'root',method:'tongguan',exclusiveOccurrence:d.occurrenceKey,
      requiredOccurrences:[d.occurrenceKey,moon(0).occurrenceKey],sourceOccurrences:[d.occurrenceKey,moon(0).occurrenceKey]});
    const c=changes([a],[])[0]!;
    expect(c.state).toBe('source_ended');expect(c.certainty).toBe('confirmed');
    expect(buildFlowSeries([frame(0,[a])]).episodes[0]?.temporary).toBe('monthly_source');
  });
  it('동일 계절 축 수준이 유지되면 월운 교체만으로 실제 변화 시점을 만들지 않는다',()=>{
    const a=record('high',{kind:'climate',key:'axis',sourceOccurrences:[moon(0).occurrenceKey]});
    const b={...a,sourceOccurrences:[moon(1).occurrenceKey]};
    const r=buildFlowSeries([frame(0,[a]),frame(1,[b])]);
    expect(r.transitions[0]?.changes[0]?.state).toBe('maintained');
    expect(r.transitions[0]?.majorChangeIds).toHaveLength(0);expect(r.episodes).toHaveLength(1);
  });
  it('실제 종료 경계가 아닌 자료 범위 변화에서는 정확한 월운 전환을 주장하지 않는다',()=>{
    const r=boundaryKinds(frame(0,[],{layers:[d,y,moon(0)]}),frame(1,[],{layers:[d,y,{...moon(1),start:dates[0]}]}));
    expect(r).toContain('monthly_context_changed');expect(r).not.toContain('monthly_jeol');
  });
  it('두 확정 상태에서 동일 경로가 제한에서 강화로 변경되면 국소 회복',()=>{
    expect(changes([record('limited')],[record('strengthened')])[0]?.state).toBe('recovered');
  });
  it('기존 1986 합성 사례의 시간 범위·독립 운 시계열 및 공통 사건 보존',()=>{
    const c=chronology({year:1985,month:12},3),s=c.scenarios[0]!;
    expect(s.trajectories.map(t=>t.kind)).toEqual(['dayun','annual','monthly','dayun_annual','annual_monthly']);
    expect(s.trajectories.every(t=>t.independentScopeOnly&&!t.wholeChartPersistenceAuthorized)).toBe(true);
    const ip=facts(1986,2).jeolBoundary.at;
    const annual=s.trajectories.find(t=>t.kind==='annual')!;
    expect(annual.transitions.find(t=>t.at===ip)?.boundaries).toEqual(['annual_ipchun']);
    const jan=facts(1986,1).civilMonth.startsAt;
    expect(annual.transitions.find(t=>t.at===jan)?.boundaries).toEqual([]);
    const catalog=new Map(s.upstreamClaims.map(x=>[x.claimId,x]));
    for(const t of s.trajectories)for(const slice of t.slices){
      expect([...s.frames,...s.parentFrames].some(f=>f.id===slice.parentFrameId)).toBe(true);
      expect(catalog.has(slice.finalClaimId)).toBe(true);
    }
    expect(s.frames.some(f=>f.records.some(r=>r.role.startsWith('shared_event_group:')&&r.certainty==='confirmed'))).toBe(true);
    expect(s.overlays.some(o=>o.kind==='dayun_to_annual')).toBe(true);
    expect(s.overlays.some(o=>o.kind==='dayun_annual_to_joint')).toBe(true);
  });
  it('약의 제한 후보만 존재하고 실제 약 경로는 유지되면 합성 주입을 확정 제한으로 승격하지 않는다',()=>{
    const args={...dated,targetYear:1986,targetMonth:2,referenceDateTime:'1986-02-15T03:00:00Z'};
    const exact=buildExpertTemporalSolarYearIntegration(args,1986),s=exact.scenarios[0]!;
    const t=s.timepoints.find(t=>t.activeInterval.status==='overlap')!;
    const flow=chronology({year:1986,month:2},1).scenarios[0]!;
    const frame=flow.frames.find(f=>f.finalClaimId===t.finalIntegration.claim.claimId)!;
    const b=t.bingyakEffects!;
    const m=b.medicineEffects.find(m=>m.pathEffects.length>0)!;
    expect(m).toBeDefined();
    const injected={...t,bingyakEffects:{...b,medicineEffects:[{...m,baselineState:'effective' as const,state:'limited' as const,
      temporalRouteState:'constraint_candidate' as const,pathEffects:m.pathEffects.map(p=>({...p,state:'maintained' as const}))}]}};
    const projected=projectChronologyFrame(injected,frame.layers,{start:frame.start,endExclusive:frame.endExclusive},true);
    const medicine=projected.records.find(r=>r.role==='medicine_state'&&r.target===m.medicineId);
    expect(medicine?.state).toBe('limited');expect(medicine?.certainty).toBe('conditional');
  });
});