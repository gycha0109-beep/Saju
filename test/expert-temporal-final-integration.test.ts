import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { assessFinalTemporalIntegration, compareSeparatedFinalScopes, type FinalTemporalIntegration } from '../src/reading/expert-temporal-final-integration.js';
import { FINAL_METHODS, classifyFinalTemporalRelations, finalAction, type FinalActionInput, type FinalLinkedRelation, type FinalMethod } from '../src/reading/expert-temporal-final-relations.js';
import { assessTemporalActualEffects } from '../src/reading/expert-temporal-actual-effects.js';
import { assessTemporalPatternEffects } from '../src/reading/expert-temporal-pattern-effects.js';
import { assessTemporalFuyiEffects } from '../src/reading/expert-temporal-fuyi-effects.js';
import { assessTemporalTiaohouEffects } from '../src/reading/expert-temporal-tiaohou-effects.js';
import { assessTemporalBingyakEffects } from '../src/reading/expert-temporal-bingyak-effects.js';
import { assessTemporalTongguanEffects } from '../src/reading/expert-temporal-tongguan-effects.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../src/preview/expert-temporal-integrated-yongshin-reading.js';

const now=new Date('2026-12-01T00:00:00Z');
const scope='scope:synthetic',ids=['annual:synthetic','monthly:synthetic'];
const root='natal:month:병';
const target='month:stem:병';
function action(method:FinalMethod,override:Partial<FinalActionInput>={}){
  return finalAction({method,scopeId:scope,layerIds:ids,targetKey:target,role:method+':independent_function',state:'strengthened',direction:'increase',
    purpose:'supports',certainty:'confirmed',eventKeys:['root:'+root+':increase'],rootIds:[root],settlementIds:[],sourceLayerIds:['annual:synthetic'],
    relationIds:[],dependencyKeys:[],claimId:'synthetic:'+method,sourceRefs:['source:'+method],factRefs:['fact:'+method],
    evidence:['independent confirmed function of '+method],conditions:[],limits:[],...override});
}
const graph=(actions:ReturnType<typeof action>[],links:FinalLinkedRelation[]=[],eligible=true)=>classifyFinalTemporalRelations(scope,ids,eligible,actions,links);
const relation=(g:ReturnType<typeof graph>,a:FinalMethod,b:FinalMethod)=>g.pairSummaries.find(p=>p.left===a&&p.right===b||p.left===b&&p.right===a)!;
describe('Final temporal relationships: synthetic independent claims, not birth charts',()=>{
  it('same target and active root, same direction: common action once',()=>{
    const g=graph([action('geju'),action('fuyi')]);
    expect(g.relations).toHaveLength(1);expect(g.relations[0]?.relation).toBe('common_direction');
    expect(g.commonGroups[0]?.physicalEffectMultiplicity).toBe(1);
  });
  it('three independent methods observe one action; groups do not count the root three times',()=>{
    const g=graph([action('geju'),action('fuyi'),action('tiaohou')]);
    expect(g.commonGroups).toHaveLength(1);
    expect(g.commonGroups[0]?.methods).toEqual(['geju','fuyi','tiaohou']);
    expect(g.relations).toHaveLength(3);expect(g.pairSummaries).toHaveLength(15);
  });
  it('distinct targets supported by exactly the same function are complementary',()=>{
    const g=graph([action('geju'),action('bingyak',{targetKey:'day:stem:병'})]);
    expect(relation(g,'geju','bingyak').categories).toEqual(['complementary']);
  });
  it('direct domain dependency with shared source can support different functions',()=>{
    const a=action('fuyi',{dependencyKeys:['day:stem:무']}),b=action('bingyak',{targetKey:'day:stem:무',direction:'decrease',state:'weakened',eventKeys:['root:natal:day:무:decrease'],rootIds:['natal:day:무']});
    const g=graph([a,b],[{scopeId:scope,layerIds:ids,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,
      relation:'complementary',certainty:'confirmed',evidence:['confirmed regulation and cause reduction'],conditions:[],rootIds:[],settlementIds:[],sourceLayerIds:['annual:synthetic'],basis:'explicit_domain_dependency'}]);
    expect(relation(g,'fuyi','bingyak').categories).toEqual(['complementary']);
  });
  it('same element at another position with an unrelated root is not a common action',()=>{
    const g=graph([action('geju'),action('fuyi',{targetKey:'hour:stem:병',eventKeys:['root:natal:hour:병:increase'],rootIds:['natal:hour:병']})]);
    expect(g.commonGroups).toHaveLength(0);
    expect(relation(g,'geju','fuyi').categories).toEqual(['conditional_coexistence']);
  });
  it('different preference and different actual path do not establish opposition',()=>{
    const g=graph([action('geju'),action('fuyi',{purpose:'constrains',targetKey:'hour:stem:병',eventKeys:['root:natal:hour:병:increase'],rootIds:['natal:hour:병']})]);
    expect(relation(g,'geju','fuyi').categories).toEqual(['withheld']);
  });
  it('same root effect and target, independent favorable and unfavorable function: actual opposition',()=>{
    const g=graph([action('geju'),action('fuyi',{purpose:'constrains'})]);
    expect(g.relations[0]?.relation).toBe('actual_opposition');
    expect(g.relations[0]?.claimIds).toEqual(['synthetic:fuyi','synthetic:geju']);
  });
  it('opposite actual functional changes on same target remain unresolved opposition',()=>{
    const g=graph([action('geju'),action('fuyi',{state:'limited',direction:'decrease',purpose:'constrains',rootIds:['natal:day:병'],eventKeys:['root:natal:day:병:decrease']})]);
    expect(g.relations[0]?.relation).toBe('actual_opposition');
  });
  it('conditional counterdirection never becomes actual opposition',()=>{
    const g=graph([action('geju'),action('tiaohou',{purpose:'constrains',certainty:'conditional'})]);
    expect(relation(g,'geju','tiaohou').categories).toEqual(['conditional_coexistence']);
  });
  it('same target and direction without actual evidence is not confirmed',()=>{
    const g=graph([action('geju'),action('fuyi',{eventKeys:[],rootIds:[]})]);
    expect(g.commonGroups).toHaveLength(0);
    expect(relation(g,'geju','fuyi').categories).toEqual(['conditional_coexistence']);
  });
  it('a missing independent source prevents a claim from establishing a relation',()=>{
    const g=graph([action('geju'),action('fuyi',{sourceRefs:[]})]);
    expect(relation(g,'geju','fuyi').categories).toEqual(['withheld']);
  });
  it('same source layer alone is not proof of shared function',()=>{
    const g=graph([action('geju'),action('tiaohou',{rootIds:['natal:hour:병'],eventKeys:['root:natal:hour:병:increase']})]);
    expect(relation(g,'geju','tiaohou').categories).toEqual(['conditional_coexistence']);
  });
  it('scope mismatch is excluded before comparison',()=>{
    const g=graph([action('geju'),action('fuyi',{scopeId:'another-period',purpose:'constrains'})]);
    expect(g.actions).toHaveLength(1);expect(g.relations).toHaveLength(0);
  });
  it('non-overlap prevents comparisons even with otherwise confirmed evidence',()=>{
    const g=graph([action('geju'),action('fuyi')],[],false);
    expect(g.relations).toHaveLength(0);expect(g.pairSummaries.every(p=>p.categories[0]==='withheld')).toBe(true);
  });
  it('a withheld method does not erase confirmed other-method relations',()=>{
    const g=graph([action('geju'),action('fuyi'),action('tiaohou',{certainty:'withheld'})]);
    expect(relation(g,'geju','fuyi').categories).toEqual(['common_direction']);
    expect(relation(g,'fuyi','tiaohou').categories).toEqual(['withheld']);
  });
  it('all six withheld produces 15 explicit held pairs, not a winner',()=>{
    const g=graph(FINAL_METHODS.map(m=>action(m,{certainty:'withheld'})));
    expect(g.relations).toHaveLength(0);expect(g.pairSummaries).toHaveLength(15);
    expect(g.pairSummaries.every(p=>p.categories[0]==='withheld')).toBe(true);
  });
  it('several positive actions cannot cancel an actual opposition',()=>{
    const g=graph([action('geju'),action('fuyi'),action('tiaohou'),action('bingyak',{purpose:'constrains'})]);
    expect(g.commonGroups[0]?.methods).toHaveLength(3);
    expect(g.relations.filter(r=>r.relation==='actual_opposition')).toHaveLength(3);
  });
  it('distinct opposing links are independently preserved',()=>{
    const a=action('geju'),b=action('fuyi',{purpose:'constrains'}),c=action('tiaohou',{targetKey:'day:stem:무',rootIds:['r2'],eventKeys:['root:r2:increase']}),
      d=action('bingyak',{targetKey:'day:stem:무',rootIds:['r2'],eventKeys:['root:r2:increase'],purpose:'constrains'});
    expect(graph([a,b,c,d]).relations.filter(r=>r.relation==='actual_opposition')).toHaveLength(2);
  });
  it('complementary relations do not transitively imply another complementary pair',()=>{
    const a=action('geju'),b=action('fuyi',{targetKey:'day:stem:병',rootIds:[root,'r2'],eventKeys:['root:'+root+':increase','root:r2:increase']}),
      c=action('tiaohou',{targetKey:'hour:stem:병',rootIds:['r2'],eventKeys:['root:r2:increase']});
    const g=graph([a,b,c]);
    expect(relation(g,'geju','fuyi').categories).toEqual(['complementary']);
    expect(relation(g,'fuyi','tiaohou').categories).toEqual(['complementary']);
    expect(relation(g,'geju','tiaohou').categories).not.toContain('complementary');
  });
  it('repeated claims and duplicate actions are not counted; input order does not change output',()=>{
    const a=action('geju'),b=action('fuyi');
    expect(graph([a,b,a,b])).toEqual(graph([b,a]));
    const shared=action('fuyi',{claimId:a.claimId});
    const g=graph([a,shared]);
    expect(g.commonGroups).toHaveLength(0);expect(g.relations).toHaveLength(0);
  });
  it('upstream tongguan relation uses exact action identities and retains its own evidence',()=>{
    const a=action('tongguan',{targetKey:'day:stem:병'}),b=action('jonggyeok');
    const link:FinalLinkedRelation={scopeId:scope,layerIds:ids,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,relation:'complementary',
      certainty:'confirmed',evidence:['existing independent tongguan link'],conditions:[],rootIds:[root],settlementIds:[],sourceLayerIds:['annual:synthetic'],basis:'existing_tongguan_relation'};
    const g=graph([a,b],[link,link]);
    expect(g.relations).toHaveLength(1);expect(g.relations[0]?.evidence).toContain('existing independent tongguan link');
  });
  it('upstream candidate cannot upgrade a conditional medicine or mediation path',()=>{
    const a=action('tongguan',{certainty:'conditional'}),b=action('bingyak',{purpose:'constrains'});
    const link:FinalLinkedRelation={scopeId:scope,layerIds:ids,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,relation:'actual_opposition',certainty:'confirmed',
      evidence:['upstream candidate'],conditions:[],rootIds:[root],settlementIds:[],sourceLayerIds:[],basis:'existing_tongguan_relation'};
    expect(graph([a,b],[link]).relations.every(r=>r.relation==='conditional_coexistence')).toBe(true);
  });
  it('exact direct settlement can link a tongguan side effect to another constrained method',()=>{
    const a=action('tongguan'),b=action('bingyak',{targetKey:'hour:stem:경',purpose:'constrains',direction:'decrease',state:'limited',
      rootIds:[],settlementIds:['settle:exact'],eventKeys:['settlement:settle:exact:hour:stem:경:decrease']});
    const link:FinalLinkedRelation={scopeId:scope,layerIds:ids,left:a.method,right:b.method,leftActionId:a.id,rightActionId:b.id,relation:'actual_opposition',certainty:'confirmed',
      evidence:['verified direct constraint from upstream'],conditions:[],rootIds:[],settlementIds:['settle:exact'],sourceLayerIds:['annual:synthetic'],basis:'existing_tongguan_side_effect'};
    expect(relation(graph([a,b],[link]),'tongguan','bingyak').categories).toEqual(['actual_opposition']);
  });
  it('disjoint time scopes with opposite actions are time separated, not same-period opposition',()=>{
    const make=(id:string,start:string,endExclusive:string,dir:'increase'|'decrease')=>({
      scope:{id,comparisonEligible:true,interval:{status:'overlap',start,endExclusive}},
      actions:[action('geju',{scopeId:id,direction:dir,state:dir==='increase'?'strengthened':'limited'})],claim:{claimId:'final:'+id}
    }) as unknown as FinalTemporalIntegration;
    const a=make('first','2026-02-01T00:00:00Z','2026-02-04T00:00:00Z','increase'),b=make('second','2026-02-04T00:00:00Z','2026-03-01T00:00:00Z','decrease');
    expect(compareSeparatedFinalScopes([b,a])).toEqual(compareSeparatedFinalScopes([a,b]));
    expect(compareSeparatedFinalScopes([a,b])[0]?.relation).toBe('time_separated');
    const c=make('third','2026-02-02T00:00:00Z','2026-02-06T00:00:00Z','decrease');
    expect(compareSeparatedFinalScopes([a,c])).toHaveLength(0);
  });
});

function freeze<T>(value:T,seen=new WeakSet<object>()):T {
  if(value===null||typeof value!=='object'||seen.has(value as object))return value;
  seen.add(value as object);for(const child of Object.values(value as Record<string,unknown>))freeze(child,seen);
  return Object.freeze(value);
}
function corpus():BirthInput[]{
  let seed=0x632e1201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  return Array.from({length:84},()=>{
    const year=1960+Math.floor(random()*10),month=1+Math.floor(random()*12);
    const day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
    return {calendarType:'solar',date:{year,month,day},time:{known:true,hour:Math.floor(random()*24),minute:30},sexForTraditionalCalculation:random()<0.5?'male':'female'};
  });
}
function reading(input:BirthInput,targetYear=2026,targetMonth=9,referenceDateTime='2026-09-03T13:00:00Z'){
  const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  freeze(snapshot);freeze(assessment);
  const result=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear,targetMonth,referenceDateTime});
  return {snapshot,assessment,result,s:result.scenarios[0]!};
}
describe('Final temporal integration: new dated synthetic charts',()=>{
  it('84 unique charts retain original claims and every independently evaluated scope',()=>{
    const charts=new Set<string>(),stats:Record<string,number>={};
    let scopes=0,overlap=0,disjoint=0,boundaries=0,confirmed=0;
    for(const input of corpus()){
      const {assessment,s}=reading(input),n=assessment.scenarios[0]!;
      charts.add(Object.values(n.pillars).map(p=>p?.stem.value+':'+p?.branch.value).join('|'));
      expect(s.natalBaseline).toBe(n.integratedYongshin);
      expect(s.natalClaims).toContain(n.tongguanUse.claim);
      expect(s.natalClaims).toContain(n.bingyakUse.claim);
      expect(s.monthly).toHaveLength(2);
      if(s.dayun.layers.length>1)boundaries++;
      expect(s.timepoints.length).toBe(Math.max(1,s.dayun.layers.length)*s.monthly.length);
      const published=new Map(s.temporalClaims.map(c=>[c.claimId,c]));
      const indexed=new Map(s.temporalEvidence.map(e=>[e.claimId,e]));
      expect(published.size).toBe(s.temporalClaims.length);
      expect(indexed.size).toBe(s.temporalEvidence.length);
      const all=[...s.dayun.layers,s.annual,...s.monthly,...s.dayunAnnualInteractions,...s.annualMonthlyInteractions,...s.timepoints];
      for(const item of all){
        const f=item.finalIntegration;scopes++;
        expect(f.methodJudgments.map(m=>m.method)).toEqual(FINAL_METHODS);
        expect(f.pairSummaries).toHaveLength(15);
        expect(f.productReleaseAuthorized).toBe(false);
        expect(f.natalMutationAuthorized).toBe(false);
        expect(f.individualMethodMutationAuthorized).toBe(false);
        expect(f.priorityInferred).toBe(false);
        expect(f.netFortunePolarity).toBe('not_assigned');
        expect(published.get(f.claim.claimId)).toEqual(f.claim);
        expect(indexed.get(f.claim.claimId)).toEqual(f.index);
        expect(f.claim.upstreamClaimRefs).toContain(n.integratedYongshin.claim.claimId);
        const available=f.scope.comparisonEligible;
        if(available)overlap++;else{disjoint++;expect(f.relations).toHaveLength(0);}
        for(const m of f.methodJudgments)if(m.temporalClaimId){
          expect(published.has(m.temporalClaimId)).toBe(true);
          expect(indexed.has(m.temporalClaimId)).toBe(true);
          expect(f.claim.upstreamClaimRefs).toContain(m.temporalClaimId);
        }
        for(const e of f.relations){
          stats[e.relation]=(stats[e.relation]??0)+1;
          expect(e.claimIds).toHaveLength(2);
          expect(e.claimIds.every(id=>published.has(id))).toBe(true);
          expect(e.actionIds.every(id=>f.actions.some(a=>a.id===id&&a.scopeId===f.scope.id))).toBe(true);
          if(e.certainty==='confirmed'){
            confirmed++;
            expect(e.evidence.length).toBeGreaterThan(0);
            expect(e.sourceRefs.length).toBeGreaterThan(0);
            expect(e.factRefs.length).toBeGreaterThan(0);
            expect(e.actionIds.every(id=>f.actions.find(a=>a.id===id)?.certainty==='confirmed')).toBe(true);
          }
        }
        if(item.bingyakEffects){expect(published.get(item.bingyakEffects.claim.claimId)).toBe(item.bingyakEffects.claim);}
        if(item.tongguanEffects){expect(published.get(item.tongguanEffects.claim.claimId)).toBe(item.tongguanEffects.claim);}
        if('activeInterval' in item&&item.activeInterval.status!=='overlap')expect(f.status).toBe('withheld');
      }
    }
    console.info('FINAL_INTEGRATION_CORPUS',JSON.stringify({charts:charts.size,scopes,overlap,disjoint,boundaries,confirmed,stats}));
    expect(charts.size).toBe(84);expect(overlap).toBeGreaterThan(0);expect(scopes).toBeGreaterThanOrEqual(84*7);
  },240_000);
  it('prior dated Tongguan case preserves all individual results, verifies final claim and clinical-style scope boundaries',()=>{
    const {assessment,s,result}=reading({calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'},1986,2,'1986-02-15T03:00:00Z');
    const n=assessment.scenarios[0]!,l=s.annual,ls=[l.layer],settlement=l.stemSettlementEffects;
    const actual=assessTemporalActualEffects(n,ls,settlement);
    const pattern=assessTemporalPatternEffects(n,ls,actual),fuyi=assessTemporalFuyiEffects(n,ls,actual),tiaohou=assessTemporalTiaohouEffects(n,ls,actual),bingyak=assessTemporalBingyakEffects(n,ls,actual);
    const tongguan=assessTemporalTongguanEffects(n,ls,actual,settlement,{pattern,fuyi,tiaohou,bingyak});
    expect(l.actualEffects).toEqual(actual);expect(l.patternEffects).toEqual(pattern);expect(l.fuyiEffects).toEqual(fuyi);expect(l.tiaohouEffects).toEqual(tiaohou);
    expect(l.bingyakEffects).toEqual(bingyak);expect(l.tongguanEffects).toEqual(tongguan);
    const original=JSON.stringify([actual,pattern,fuyi,tiaohou,bingyak,tongguan]);
    freeze(actual);freeze(pattern);freeze(fuyi);freeze(tiaohou);freeze(bingyak);freeze(tongguan);
    const recomputed=assessFinalTemporalIntegration(n,ls,{actual,pattern,fuyi,tiaohou,bingyak,tongguan,settlement});
    expect(recomputed.claim.claimId).toBe(l.finalIntegration.claim.claimId);
    expect(JSON.stringify([actual,pattern,fuyi,tiaohou,bingyak,tongguan])).toBe(original);
    expect(l.finalIntegration.methodPublications).toHaveLength(4);
    for(const pub of l.finalIntegration.methodPublications){
      const v=pub.claim.value as {result:unknown};
      const originals=[pattern.geju,pattern.jonggyeok,fuyi,tiaohou];
      expect(originals).toContainEqual(v.result);
    }
    expect(l.tongguanEffects.methodRelationships.some(r=>r.relation==='complementary')).toBe(true);
    expect(l.finalIntegration.relations.some(r=>r.relation==='complementary'&&(r.left==='tongguan'||r.right==='tongguan'))).toBe(true);
    const html=renderExpertTemporalIntegratedYongshinHtml(result);
    expect(html).toContain('여섯 방법론 시간별 최종 통합 판정');
    expect(html).toContain('공통 작용');expect(html).toContain('실제 상반');
    expect(html).toContain('상품 발급 및 판매 불가');
  });
});
