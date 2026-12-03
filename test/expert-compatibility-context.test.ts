import { describe,expect,it } from 'vitest';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertCompatibilityContext, compareExpertCompatibilityPeople, intersectExpertCompatibilityFrames, prepareExpertCompatibilityPerson, renderExpertCompatibilityHtml, summarizeExpertCompatibilityTemporalCoexistence } from '../src/reading/expert-compatibility-context.js';
import { buildFlowSeries, type FlowFrame, type FlowRecord } from '../src/reading/expert-temporal-flow-series.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';

const clock='2026-12-01T00:00:00.000Z';
const query={requestId:'expert-compatibility-test',subjectPersonRef:'A',targetPersonRef:'B',referenceDateTime:clock};
const born=(year:number,month:number,day:number,sex:'male'|'female'='male'):BirthInput=>({calendarType:'solar',date:{year,month,day},time:{known:true,hour:14,minute:30},sexForTraditionalCalculation:sex});
const dates=[born(1990,5,15),born(1996,1,9,'female'),born(1988,3,4),born(1992,7,11,'female'),born(1974,2,6),born(1985,6,15,'female'),born(1999,11,20),born(2000,12,5,'female'),born(1980,8,17),born(1987,9,22,'female'),born(1993,4,3),born(1995,10,24,'female'),born(2001,2,8),born(2002,6,19,'female')];
const combos=['자축','인해','묘술','진유','사신','오미'];
const clashes=['자오','축미','인신','묘유','진술','사해'];
const stemCombos=['갑기','을경','병신','정임','무계'];
const matches=(list:string[],a:string,b:string)=>list.includes(a+b)||list.includes(b+a);
function frozen<T>(v:T,seen=new WeakSet<object>()):T{
  if(v===null||typeof v!=='object'||seen.has(v))return v;
  seen.add(v);for(const x of Object.values(v))frozen(x,seen);
  return Object.freeze(v);
}
describe('전문가형 궁합 — 합성 출생입력',()=>{
  it('91개 고유 명식쌍에서 직접 합충·위치·개인 판정 및 근거 보존',()=>{
    const people=dates.map((birth,i)=>frozen(prepareExpertCompatibilityPerson('p'+i,birth,clock)));
    expect(new Set(people.map(p=>p.snapshot.calculationHash)).size).toBe(14);
    const coverage=new Set<string>(); const sameRelationStructures=new Map<string,Set<string>>(); const stemStructures=new Map<string,Set<string>>(),branchStructures=new Map<string,Set<string>>();
    const candidateStates=new Map<string,Set<string>>(); let count=0;let observedRequirements=0;let localEffective=0;let localRestricted=0;let visibleRootRestricted=0;let mixedRequirements=0;
    for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){
      const a=people[i]!,b=people[j]!;
      const r=compareExpertCompatibilityPeople(a,b,{...query,subjectPersonRef:a.personRef,targetPersonRef:b.personRef,relationshipContext:'romantic_partner'});
      const dayA=a.snapshot.pillars.day,dayB=b.snapshot.pillars.day;
      if(dayA.status!=='resolved'||dayB.status!=='resolved')throw new Error('Synthetic day must resolve');
      const day=r.direct.filter(x=>x.subject.factPath.includes('.day.')&&x.target.factPath.includes('.day.'));
      expect(day.some(x=>x.kind==='branch_six_combination')).toBe(matches(combos,dayA.value.branch.value,dayB.value.branch.value));
      expect(day.some(x=>x.kind==='branch_clash')).toBe(matches(clashes,dayA.value.branch.value,dayB.value.branch.value));
      expect(day.some(x=>x.kind==='stem_five_combination')).toBe(matches(stemCombos,dayA.value.stem.value,dayB.value.stem.value));
      const signature=JSON.stringify(day.map(x=>x.kind).sort());
      const structures=sameRelationStructures.get(signature)??new Set<string>();
      const structureSignature=JSON.stringify([a.assessment.scenarios.map(s=>[s.seasonal?.phase,s.strengthJudgment.verdict,s.patternJudgment.status,s.integratedYongshin.status]),b.assessment.scenarios.map(s=>[s.seasonal?.phase,s.strengthJudgment.verdict,s.patternJudgment.status,s.integratedYongshin.status])]); structures.add(structureSignature);
      sameRelationStructures.set(signature,structures);
      for(const [map,kind,component] of [[stemStructures,'stem_five_combination','stem'],[branchStructures,'branch_six_combination','branch'],[branchStructures,'branch_clash','branch']] as const){
        if(day.some(x=>x.kind===kind)){
          const key=[kind,...[dayA.value[component].value,dayB.value[component].value].sort()].join(':');
          const set=map.get(key)??new Set<string>();set.add(structureSignature);map.set(key,set);
        }
      }
      const reqDirections=new Map<string,Set<string>>();
      for(const q of r.requirements){
        const key=q.anchorPersonRef+':'+q.scenarioClaimId+':'+q.candidate.element;
        const dirs=reqDirections.get(key)??new Set<string>();dirs.add(q.candidate.direction);reqDirections.set(key,dirs);
      }
      if([...reqDirections.values()].some(v=>v.has('favorable')&&(v.has('unfavorable')||v.has('counterevidence'))))mixedRequirements++;
      for(const left of ['year','month','day','hour'] as const)for(const right of ['year','month','day','hour'] as const){
        const lp=a.snapshot.pillars[left],rp=b.snapshot.pillars[right];
        if(lp.status!=='resolved'||rp.status!=='resolved')continue;
        const actual=r.direct.filter(x=>x.subject.factPath.includes('.'+left+'.')&&x.target.factPath.includes('.'+right+'.'));
        expect(actual.some(x=>x.kind==='branch_six_combination')).toBe(matches(combos,lp.value.branch.value,rp.value.branch.value));
        expect(actual.some(x=>x.kind==='branch_clash')).toBe(matches(clashes,lp.value.branch.value,rp.value.branch.value));
        expect(actual.some(x=>x.kind==='stem_five_combination')).toBe(matches(stemCombos,lp.value.stem.value,rp.value.stem.value));
      }
      const hasSix=r.direct.some(x=>x.kind==='branch_six_combination'),hasClash=r.direct.some(x=>x.kind==='branch_clash');
      coverage.add(String(hasSix)+'/'+String(hasClash));
      expect(r.subject.assessment).toBe(a.assessment);expect(r.target.assessment).toBe(b.assessment);
      for(const req of r.requirements){
        const owner=req.anchorPersonRef===a.personRef?a:b;
        const other=owner===a?b:a;
        expect(owner.assessment.evidenceIndex[req.methodClaimId]).toBeDefined();
        expect(req.otherVisibleMatches.every(o=>o.personRef===other.personRef&&o.element===req.candidate.element)).toBe(true);
        expect(req.actualCrossChartEffect).toBe('withheld');
        if(req.otherVisibleMatches.length)observedRequirements++;
        for(const local of req.otherLocalEvidence){
          expect(other.assessment.evidenceIndex[local.scenarioClaimId]).toBeDefined();
          expect(local.crossChartEffect).toBe('withheld');
          for(const o of local.observations){
            expect(o.personRef).toBe(other.personRef);expect(o.snapshotId).toBe(other.snapshot.snapshotId);
            expect(other.assessment.evidenceIndex[o.claimId]).toBeDefined();
            expect(o.path.element).toBe(req.candidate.element);
            const actual=other.assessment.scenarios.find(s=>s.integratedYongshin.claim.claimId===local.scenarioClaimId)!;
            const paths=o.method==='bingyak'?actual.bingyakUse.paths:actual.tongguanUse.paths;
            expect(paths.some(p=>p===o.path)).toBe(true);
            expect(o.localEffective).toBe(o.path.state==='effective'&&o.path.channel!=='branch_element');
            if(o.localEffective)localEffective++;
            if(req.otherVisibleMatches.some(v=>v.slot===o.path.slot)&&['damaged','conditional','hidden_only'].includes(o.path.state))localRestricted++;
            if(o.path.channel==='visible_stem'&&o.path.state!=='effective'&&req.otherVisibleMatches.some(v=>v.slot===o.path.slot&&v.channel==='stem'&&v.value===o.path.stem))visibleRootRestricted++;
          }
          const key=req.anchorPersonRef+':'+req.methodClaimId+':'+req.candidate.element+':'+req.candidate.role;
          const state=candidateStates.get(key)??new Set<string>();state.add(local.status);candidateStates.set(key,state);
        }
      }
      for(const e of r.elementComparisons){
        expect(e.subject.element).toBe(e.target.element);
        expect(e.subjectPersonRef).toBe(a.personRef);expect(e.targetPersonRef).toBe(b.personRef);
        expect(a.assessment.evidenceIndex[e.subjectClaimId]).toBeDefined();
        expect(b.assessment.evidenceIndex[e.targetClaimId]).toBeDefined();
        expect(e.actualCrossChartEffect).toBe('withheld');
      }
      expect(r.contextBoundary.contextSourceApplicability).toBe('outside_verifiable_marital_population');
      expect(r.compatibilityScore).toBeNull();expect(r.relationshipForecast).toBeNull();expect(r.maySell).toBe(false);
      count++;
    }
    expect(count).toBe(91);expect(observedRequirements).toBeGreaterThan(0);expect([...sameRelationStructures].some(([k,v])=>k!=='[]'&&v.size>1)).toBe(true);
    expect([...coverage].sort()).toEqual(['false/false','false/true','true/false','true/true']);
    expect([...stemStructures.values()].some(v=>v.size>1)).toBe(true);expect([...branchStructures.values()].some(v=>v.size>1)).toBe(true);expect(localEffective).toBeGreaterThan(0);expect(localRestricted).toBeGreaterThan(0);expect(visibleRootRestricted).toBeGreaterThan(0);expect(mixedRequirements).toBeGreaterThan(0);
    expect([...candidateStates.values()].some(v=>v.has('local_effective_path_observed')&&v.has('local_effect_not_confirmed'))).toBe(true);
    console.log('expert compatibility synthetic unique pairs:',count,'branch coverage:',[...coverage],'element observations:',observedRequirements);
    console.log('MEANING_COVERAGE',JSON.stringify({localEffective,localRestricted,visibleRootRestricted,mixedRequirements,stemDistinct:[...stemStructures].map(([k,v])=>[k,v.size]),branchDistinct:[...branchStructures].map(([k,v])=>[k,v.size]),differentLocalConditions:[...candidateStates.values()].filter(v=>v.has('local_effective_path_observed')&&v.has('local_effect_not_confirmed')).length}));
  },180000);
  it('방향·역순·동일 출생 다른 인물·결정론',()=>{
    const a=prepareExpertCompatibilityPerson('A',dates[0]!,clock),b=prepareExpertCompatibilityPerson('B',dates[1]!,clock);
    const r=compareExpertCompatibilityPeople(a,b,query);
    const swapped=compareExpertCompatibilityPeople(b,a,{...query,subjectPersonRef:'B',targetPersonRef:'A'});
    expect(r.directional.map(x=>x.tenGod)).toEqual(['정재','정관']);
    expect(r.directional).toEqual([...swapped.directional].reverse());
    expect(r.directionalContexts).toEqual([...swapped.directionalContexts].reverse());
    expect(r.dayElements.map(x=>x.comparison.relation)).toEqual(swapped.dayElements.map(x=>({same_element:'same_element',subject_generates_target:'target_generates_subject',target_generates_subject:'subject_generates_target',subject_controls_target:'target_controls_subject',target_controls_subject:'subject_controls_target'})[x.comparison.relation]));
    expect(r.sections.map(s=>s.id)).toEqual(['core','natal','direction','complement','tension','temporal','synthesis','limits']);
    expect(r.sections.every(s=>s.paragraphs.length&&r.html.includes('<section id="'+s.id+'">')&&r.koreanReading.includes(s.title))).toBe(true);
    expect(r.html).toContain('상품 발급 및 판매 보류');
    expect(renderExpertCompatibilityHtml('<script>',[{id:'x',title:'<b>',paragraphs:['<img src=x>']}])).not.toContain('<script>');
    expect(renderExpertCompatibilityHtml('<script>',[{id:'x',title:'<b>',paragraphs:['<img src=x>']}])).toContain('&lt;img src=x&gt;');
    expect(r.koreanReading).toContain('정재');expect(r.koreanReading).toContain('정관');
    expect(r.direct.map(x=>[x.kind,x.subject.value,x.target.value]).sort()).toEqual(swapped.direct.map(x=>[x.kind,x.target.value,x.subject.value]).sort());
    expect(compareExpertCompatibilityPeople(a,b,query).koreanReading).toBe(r.koreanReading);
    const same=buildExpertCompatibilityContext(dates[0]!,dates[0]!,query);
    expect(same.subject.personRef).not.toBe(same.target.personRef);
    expect(same.subject.snapshot.calculationHash).toBe(same.target.snapshot.calculationHash);
    expect(same.directional.map(x=>x.tenGod)).toEqual(['비견','비견']);
    expect(()=>compareExpertCompatibilityPeople(a,a,query)).toThrow();
    expect(a.assessment).toEqual(buildExpertNatalResearchAssessment(a.snapshot,{now:new Date(clock)}));
  },30000);
  it('시각 미상·관계 미지정 및 역사적 성별 역할 자동 적용 금지',()=>{
    const unknown={...dates[1]!,time:{known:false} as const};
    const r=buildExpertCompatibilityContext(dates[0]!,unknown,query);
    expect(r.target.snapshot.pillars.hour.status).not.toBe('resolved');
    expect(r.direct.every(x=>!x.target.factPath.includes('.hour.'))).toBe(true);
    expect(r.contextBoundary.contextSourceApplicability).toBe('no_relationship_context_supplied');
    expect(r.koreanReading).toContain('역사적 배우자성은 자동 적용하지 않습니다');
    expect(r.koreanReading).toContain('시주 미확정');
    const both=buildExpertCompatibilityContext({...dates[0]!,time:{known:false}},unknown,query);
    expect(both.direct.every(x=>!x.subject.factPath.includes('.hour.')&&!x.target.factPath.includes('.hour.'))).toBe(true);
    expect(both.subject.snapshot.pillars.hour.status).not.toBe('resolved');
    expect(both.target.snapshot.pillars.hour.status).not.toBe('resolved');
  },30000);
  it('한 사람의 실제 대운 교체를 상대의 변화로 상속하지 않는다',()=>{
    const a={...born(1974,2,6),time:{known:true,hour:4,minute:30} as const};
    const r=buildExpertCompatibilityContext(a,dates[1]!,{...query,period:{startMonth:{year:1993,month:6},monthCount:1}});
    const own=r.subject.chronology!.scenarios[0]!;
    const transition=own.transitions.find(t=>t.boundaries.includes('dayun_replacement'));
    expect(transition).toBeDefined();
    const before=r.timeComparisons.find(t=>t.endExclusive===transition!.at),after=r.timeComparisons.find(t=>t.start===transition!.at);
    expect(before).toBeDefined();expect(after).toBeDefined();
    expect(before?.subject.layers.find(l=>l.kind==='dayun')?.pillar).not.toBe(after?.subject.layers.find(l=>l.kind==='dayun')?.pillar);
    expect(before?.target.layers.find(l=>l.kind==='dayun')?.pillar).toBe(after?.target.layers.find(l=>l.kind==='dayun')?.pillar);
    expect(after?.relationshipEffect).toBe('withheld');
  },120000);
  it('부부 및 비혼·동성 여부를 추론하지 않고 선언된 관계 범위만 표시한다',()=>{
    const a=dates[0]!,b=dates[2]!;
    const married=buildExpertCompatibilityContext(a,b,{...query,relationshipContext:'married_couple'});
    const friend=buildExpertCompatibilityContext(a,b,{...query,relationshipContext:'friend'});
    expect(married.contextBoundary.contextSourceApplicability).toBe('marital_population_overlap_not_prediction');
    expect(friend.contextBoundary.contextSourceApplicability).toBe('outside_verifiable_marital_population');
    expect(married.adopted).toEqual(friend.adopted);
    expect(married.directional).toEqual(friend.directional);
    expect(married.relationshipEffect).toBe('withheld');
    expect(married.spouseContexts.every(x=>x.position&&x.starSelection==='withheld'&&x.starStrength==='withheld')).toBe(true);
    expect(married.maritalSources?.historicalAxis).toBeNull();
    const explicit=buildExpertCompatibilityContext(dates[0]!,dates[1]!,{...query,relationshipContext:'married_couple',candidateScope:'traditional_marital_palace_comparison'});
    expect(explicit.maritalSources?.historicalAxis?.historicalSexScope).toBe('male_female_pair_in_original_marital_scope');
    expect(explicit.maritalSources?.historicalRoleAssigned).toBe(false);
    expect(explicit.maritalSources?.historicalAxis?.weakStarConditionEstablished).toBe(false);
    expect(friend.spouseContexts.every(x=>x.position===null&&x.starObservations.length===0)).toBe(true);
    expect(friend.maritalSources).toBeNull();
    expect(married.chapterContracts.find(x=>x.chapter==='marriage_spouse')?.status).toBe('conditional');
    expect(friend.chapterContracts.find(x=>x.chapter==='marriage_spouse')?.status).toBe('unsupported');
    expect(friend.chapterContracts.find(x=>x.chapter==='business_partnership')?.status).toBe('unsupported');
    expect(friend.koreanReading).not.toContain('전통 명리에서 배우자궁');
    for(const context of ['romantic_partner','family','colleague','unspecified'] as const){
      const x=buildExpertCompatibilityContext(a,b,{...query,relationshipContext:context});
      expect(x.chapterContracts.find(c=>c.chapter==='business_partnership')?.status).toBe('unsupported');
      expect(x.spouseContexts.every(s=>s.applicable===(context==='romantic_partner'))).toBe(true);
      expect(x.maritalSources).toBeNull();
    }
  },30000);

  it('기존 합성 명식의 제한된 시간 표본에서 개별 관련 작용·공존·월운 범위를 대조한다',()=>{
    const period={startMonth:{year:2026,month:1},monthCount:3};
    const people=dates.map((birth,i)=>frozen(prepareExpertCompatibilityPerson('t'+i,birth,clock,period)));
    const results=[];
    for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){
      const a=people[i]!,b=people[j]!;
      const originalA=JSON.stringify(a.chronology),originalB=JSON.stringify(b.chronology);
      const r=compareExpertCompatibilityPeople(a,b,{...query,subjectPersonRef:a.personRef,targetPersonRef:b.personRef,period});
      for(const t of r.relatedTimeComparisons){
        expect(t.relationshipEffect).toBe('withheld');
        const sides=[t.subject,t.target].map(s=>{
          const p=s.personRef===a.personRef?a:b;
          const n=p.chronology!.scenarios.find(x=>x.claim.claimId===s.scenarioClaimId)!;
          const f=n.frames.find(x=>x.id===s.frameId)!;
          expect(s.records.every(x=>f.records.includes(x.record))).toBe(true);
          expect(s.changes.every(x=>n.transitions.some(z=>z.at===t.start&&z.afterId===f.id&&z.changes.some(v=>v===x)))).toBe(true);
          expect(s.episodes.every(x=>x.observedStart===t.start&&x.observedEndExclusive===t.endExclusive)).toBe(true);
          const verified=(ids:readonly string[])=>ids.length>0&&ids.every(id=>s.availableClaimIds.includes(id));
          return {annual:s.layers.find(l=>l.kind==='annual')?.pillar,states:[...new Set(s.records.filter(x=>x.record.certainty==='confirmed'&&verified(x.record.claimIds)).map(x=>x.record.state))].sort(),changes:[...new Set(s.changes.filter(x=>x.certainty==='confirmed'&&verified(x.claimIds)).map(x=>x.state))].sort(),monthly:s.episodes.filter(e=>e.temporary==='monthly_source'&&e.certainty==='confirmed'&&verified(e.claimIds)).length,monthlyConditional:s.episodes.filter(e=>e.temporary==='monthly_source'&&e.certainty!=='confirmed').length};
        });
        results.push({pair:[i,j],start:t.start,end:t.endExclusive,a:sides[0]!,b:sides[1]!});
      }
      expect(JSON.stringify(a.chronology)).toBe(originalA);expect(JSON.stringify(b.chronology)).toBe(originalB);
    }
    const sameAnnualDifferent=results.filter(x=>x.a.annual&&x.a.annual===x.b.annual&&JSON.stringify(x.a.states)!==JSON.stringify(x.b.states));
    const oneChanged=results.filter(x=>Boolean(x.a.changes.length)!==Boolean(x.b.changes.length));
    const bothChanged=results.filter(x=>x.a.changes.length&&x.b.changes.length);
    const pos=(states:readonly string[])=>states.some(s=>['strengthened','recovered','rescued','reinforced','partially_strengthened'].includes(s));
    const neg=(states:readonly string[])=>states.some(s=>['limited','damaged','weakened','lost','countered'].includes(s));
    const differentEffects=results.filter(x=>pos(x.a.states)&&neg(x.b.states)||pos(x.b.states)&&neg(x.a.states));
    const monthly=results.filter(x=>x.a.monthly+x.b.monthly>0);
    const monthlyConditional=results.filter(x=>x.a.monthlyConditional+x.b.monthlyConditional>0);
    console.log('ACTUAL_TEMPORAL_COVERAGE',JSON.stringify({intervals:results.length,sameAnnualDifferent:sameAnnualDifferent.length,oneChanged:oneChanged.length,bothChanged:bothChanged.length,differentEffects:differentEffects.length,monthly:monthly.length,monthlyConditional:monthlyConditional.length,examples:{oneChanged:oneChanged[0],bothChanged:bothChanged[0],differentEffects:differentEffects[0],monthly:monthly[0],monthlyConditional:monthlyConditional[0]}}));
    expect(sameAnnualDifferent.length).toBeGreaterThan(0);expect(oneChanged.length).toBeGreaterThan(0);expect(monthly.length).toBeGreaterThan(0);
    expect(results.length).toBeGreaterThan(0);
  },180000);

  it('입춘·절입 실제 경계를 양쪽 독립 운과 함께 보존',()=>{
    const r=buildExpertCompatibilityContext(dates[0]!,dates[1]!,{...query,period:{startMonth:{year:2026,month:2},monthCount:2}});
    expect(r.timeComparisons.length).toBeGreaterThanOrEqual(4);
    for(const t of r.timeComparisons){
      expect(t.start>=t.subject.start&&t.start>=t.target.start).toBe(true);
      expect(t.endExclusive<=t.subject.endExclusive&&t.endExclusive<=t.target.endExclusive).toBe(true);
      expect(t.subjectPersonRef).toBe('A');expect(t.targetPersonRef).toBe('B');
      expect(t.relationshipEffect).toBe('withheld');
      expect(r.subject.chronology?.scenarios.some(s=>s.claim.claimId===t.subjectChronologyClaimId&&s.frames.some(f=>f.id===t.subject.id))).toBe(true);
      expect(r.target.chronology?.scenarios.some(s=>s.claim.claimId===t.targetChronologyClaimId&&s.frames.some(f=>f.id===t.target.id))).toBe(true);
    }
    expect(r.koreanReading).toContain('동시 관찰이며 궁합 변화 확정 아님');
    expect(r.relatedTimeComparisons).toHaveLength(r.timeComparisons.length);
    for(const t of r.relatedTimeComparisons){
      for(const side of [t.subject,t.target]){
        const p=side.personRef==='A'?r.subject:r.target;
        const scenario=p.chronology!.scenarios.find(s=>s.claim.claimId===side.scenarioClaimId)!;
        const frame=scenario.frames.find(f=>f.id===side.frameId)!;
        expect(side.records.every(x=>frame.records.includes(x.record))).toBe(true);
        expect(side.records.every(x=>x.record.claimIds.length===x.availableClaimIds.length+x.unresolvedClaimIds.length)).toBe(true);
        expect(side.changes.every(x=>scenario.transitions.some(c=>c.at===t.start&&c.afterId===frame.id&&c.changes.some(v=>v===x)))).toBe(true);
        expect(side.episodes.every(e=>e.observedStart===t.start&&e.observedEndExclusive===t.endExclusive&&e.start<=t.start&&e.endExclusive>=t.endExclusive)).toBe(true);
      }
    }
    console.log('expert compatibility temporal overlaps:',r.timeComparisons.length,r.timeComparisons.map(t=>[t.start,t.endExclusive]));
    console.log('TEMPORAL_TARGETS',JSON.stringify(r.relatedTimeComparisons.map(t=>({start:t.start,a:t.subject.changes.map(c=>[c.state,c.certainty]),b:t.target.changes.map(c=>[c.state,c.certainty]),aMonthly:t.subject.episodes.filter(e=>e.temporary==='monthly_source').map(e=>e.certainty),bMonthly:t.target.episodes.filter(e=>e.temporary==='monthly_source').map(e=>e.certainty),aConfirmed:t.subject.records.filter(x=>x.record.certainty==='confirmed').map(x=>x.record.state),bConfirmed:t.target.records.filter(x=>x.record.certainty==='confirmed').map(x=>x.record.state)}))));
  },120000);
});
describe('시간 구간 구조 — 합성 frame, 출생 명식 수에 포함하지 않음',()=>{
  const f=(id:string,start:string,endExclusive:string):FlowFrame=>({id,start,endExclusive,layers:[],eligible:true,dayunKnown:false,finalClaimId:id,methodClaimIds:[],records:[],holdReasons:[]});
  const t=(day:number)=>'2026-02-'+String(day).padStart(2,'0')+'T00:00:00.000Z';

  it('동시 확정 변화 및 강화·제한 공존은 개별 기록으로만 표시하고 근거 누락 시 유보한다',()=>{
    const record=(id:string,state:string):FlowRecord=>({key:id,kind:'action',method:'actual',target:'day:stem:갑',role:'individual_path',state,certainty:'confirmed',routeKeys:['day:stem:갑'],eventKeys:[],sourceOccurrences:[],conditions:[],evidence:['합성 구조 검증용'],recordRefs:[id],claimIds:[id]});
    const af=[{...f('a1',t(1),t(2)),records:[record('a','maintained')]},{...f('a2',t(2),t(3)),records:[record('a','strengthened')]}];
    const bf=[{...f('b1',t(1),t(2)),records:[record('b','maintained')]},{...f('b2',t(2),t(3)),records:[record('b','limited')]}];
    const side=(frames:FlowFrame[],id:string)=>({records:frames[1]!.records.map(record=>({record,availableClaimIds:[id],unresolvedClaimIds:[],factScope:'individual_day_or_cross_comparison_position_only' as const,relationshipEffect:'withheld' as const})),changes:buildFlowSeries(frames).transitions[0]!.changes,availableClaimIds:[id,...frames.map(x=>x.finalClaimId)]});
    const a=side(af,'a'),b=side(bf,'b');
    const same=summarizeExpertCompatibilityTemporalCoexistence(a,b);
    expect(same.simultaneousConfirmedChanges).toBe(true);
    expect(same.differentLocalDirections).toBe(true);
    expect(same.netRelationshipEffect).toBe('withheld');
    expect(summarizeExpertCompatibilityTemporalCoexistence(a,{...b,availableClaimIds:[]}).differentLocalDirections).toBe(false);
    expect(intersectExpertCompatibilityFrames([af[1]!],[{...bf[1]!,start:t(3),endExclusive:t(4)}])).toEqual([]);
  });

  it('서로 겹치지 않거나 맞닿은 구간 제외, 교차하는 실제 구간만 표시',()=>{
    expect(intersectExpertCompatibilityFrames([f('a',t(1),t(3))],[f('b',t(3),t(5))])).toEqual([]);
    const r=intersectExpertCompatibilityFrames([f('a',t(1),t(5))],[f('b',t(2),t(3)),f('c',t(3),t(6))]);
    expect(r.map(x=>[x.start,x.endExclusive])).toEqual([[t(2),t(3)],[t(3),t(5)]]);
    expect(()=>intersectExpertCompatibilityFrames([f('a',t(1),t(5)),f('b',t(2),t(3))],[])).toThrow();
  });
});
