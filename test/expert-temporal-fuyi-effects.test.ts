import { describe, it, expect } from 'vitest';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../src/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment, type ExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { assessTemporalFuyiEffects } from '../src/reading/expert-temporal-fuyi-effects.js';
import type { TemporalActualEffects } from '../src/reading/expert-temporal-actual-effects.js';
import type { FiveElement } from '../src/contracts/calculation.js';

const now=new Date('2026-11-30T00:00:00Z');
type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
const RESOURCE:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const GENERATES:Record<FiveElement,FiveElement>={목:'화',화:'토',토:'금',금:'수',수:'목'};
const CONTROLS:Record<FiveElement,FiveElement>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const CONTROLLER:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const STEM:Record<FiveElement,string>={목:'갑',화:'병',토:'무',금:'경',수:'임'};

const DATES=[
  '1958-05-29','1958-02-18','2003-08-02','2038-01-04','1927-07-22','1951-07-16','1964-01-09',
  '1994-02-09','2029-12-19','1993-02-14','1981-08-20','1992-10-21','1986-04-09','1992-02-09',
] as const;
const HOURS=['00','04','08','12','16','20'] as const;

function assessChart(date:string,hour:number,minute:number,targetYear:number,targetMonth:number) {
  const [year,month,day]=date.split('-').map(Number) as [number,number,number];
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot({
    calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},
    sexForTraditionalCalculation:'female',
  },{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const temporal=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear,targetMonth,
    referenceDateTime:targetYear+'-'+String(targetMonth).padStart(2,'0')+'-15T12:00:00+09:00'});
  return {snapshot,assessment,temporal};
}

function chart(i:number) {
  const date=DATES[Math.floor(i/6)]!;
  const hour=Number(HOURS[i%6]);
  const year=2024+i%7,month=1+(i*5)%12;
  return assessChart(date,hour,37,year,month);
}

function knownChart(stamp:string) {
  const [date,time]=stamp.split(' ');
  const [hour,minute]=time!.split(':').map(Number) as [number,number];
  const result=assessChart(date!,hour,minute,2026,9);
  return { ...result,scenario:result.assessment.scenarios[0]!,layer:result.temporal.scenarios[0]!.annual };
}
function withPathState(
  actual:TemporalActualEffects,
  pathKey:string,
  state:'strengthened'|'partially_strengthened'|'weakened'|'limited'|'damaged'|'lost'|'rescued'|'withheld',
  rootIds:readonly string[],
):TemporalActualEffects {
  const methodPath=actual.methods.find(method=>method.method==='fuyi')?.paths.find(path=>path.key===pathKey);
  const ids=new Set([...rootIds,...(methodPath?.rootIds??[])]);
  const methodState=state==='strengthened'||state==='limited'||state==='withheld'?state:undefined;
  return {
    ...actual,
    roots:actual.roots.map(root=>ids.has(root.id)?{...root,state}:root),
    methods:actual.methods.map(method=>method.method!=='fuyi'||methodState===undefined?method:{
      ...method,paths:method.paths.map(path=>path.key===pathKey?{...path,state:methodState}:path),
    }),
  } as TemporalActualEffects;
}

function withOpposedPath(actual:TemporalActualEffects,rootIds:readonly string[]):TemporalActualEffects {
  const root=actual.roots.find(item=>rootIds.includes(item.id));
  if(!root)return actual;
  return {
    ...actual,
    roots:actual.roots.map(item=>item.id===root.id?{...item,state:'strengthened'}:item).concat({
      ...root,id:root.id+':parallel-opposition',state:'limited',
    }),
  } as TemporalActualEffects;
}

function withNewRoot(actual:TemporalActualEffects,layerId:string,element:FiveElement):TemporalActualEffects {
  return {
    ...actual,
    newRootRoutes:[...actual.newRootRoutes,{
      layerId,stem:STEM[element],element,seasonalPhase:'旺',natalStemSlots:['month'],
    }],
  } as TemporalActualEffects;
}

describe('Temporal Fuyi adjustment effects',()=>{
  it('preserves natal Fuyi Claims across 84 distinct charts and every overlapping time scope',()=>{
    const ids=new Set<string>();
    const directions:Record<string,number>={};
    const states:Record<string,number>={};
    const roles:Record<string,number>={};
    let overlap=0,disjoint=0;
    for(let i=0;i<84;i++){
      const {snapshot,assessment,temporal}=chart(i);
      const before=JSON.stringify(assessment);
      ids.add(snapshot.snapshotId);
      for(const [index,scenario] of temporal.scenarios.entries()){
        const original=assessment.scenarios[index]!;
        expect(scenario.natalBaseline).toBe(original.integratedYongshin);
        const layers=[...scenario.dayun.layers,scenario.annual,...scenario.monthly];
        for(const layer of layers){
          const fuyi=layer.fuyiEffects;
          expect(fuyi.layerIds).toEqual([layer.layer.layerId]);
          expect(fuyi.baseline.claimId).toBe(original.fuyiUse.claim.claimId);
          expect(fuyi.baselineClaimIds).toEqual([original.fuyiUse.claim.claimId]);
          expect(fuyi.yongshinReselected).toBe(false);
          expect(fuyi.natalMutationAuthorized).toBe(false);
          expect(fuyi.productReleaseAuthorized).toBe(false);
          directions[fuyi.baseline.direction??'withheld']=(directions[fuyi.baseline.direction??'withheld']??0)+1;
          states[fuyi.state]=(states[fuyi.state]??0)+1;
          for(const path of fuyi.pathChanges)roles[path.role]=(roles[path.role]??0)+1;
        }
        for(const interaction of [...scenario.dayunAnnualInteractions,...scenario.annualMonthlyInteractions]){
          if(interaction.activeInterval.status==='overlap'){
            expect(interaction.fuyiEffects?.layerIds).toEqual([interaction.leftLayerId,interaction.rightLayerId]);
          }else{
            expect(interaction.fuyiEffects).toBeNull();
          }
        }
        for(const timepoint of scenario.timepoints){
          if(timepoint.activeInterval.status==='overlap'){
            overlap++;
            expect(timepoint.fuyiEffects?.layerIds).toEqual([
              ...(timepoint.dayunLayerId?[timepoint.dayunLayerId]:[]),
              timepoint.annualLayerId,timepoint.monthlyLayerId,
            ]);
          }else{
            disjoint++;
            expect(timepoint.fuyiEffects).toBeNull();
          }
          expect(timepoint.natalYongshinReselected).toBe(false);
        }
      }
      expect(JSON.stringify(assessment)).toBe(before);
    }
    expect(ids.size).toBe(84);
    expect(overlap).toBeGreaterThan(0);
    expect(disjoint).toBeGreaterThan(0);
    expect(Object.values(roles).reduce((sum,count)=>sum+count,0)).toBeGreaterThan(0);
    console.log('TEMPORAL_FUYI_CORPUS',JSON.stringify({charts:ids.size,directions,states,roles,overlap,disjoint}));
  },120000);

  it('distinguishes stronger or weaker cause paths from stronger or weaker regulation paths',()=>{
    const {scenario,layer}=knownChart('1981-08-20 13:27');
    const actual=layer.actualEffects;
    const baseline=assessTemporalFuyiEffects(scenario,[layer.layer],actual);
    const cause=baseline.causeChanges.find(item=>item.path.rootIds.length>0);
    const route=baseline.regulationRoutes.find(item=>item.path.rootIds.length>0);
    expect(baseline.baseline.direction).toBe('strong');
    expect(cause).toBeDefined();
    expect(route).toBeDefined();
    expect(cause!.path.function).toBe('cause');
    expect(route!.path.function).toBe('regulation');

    const causeLimited=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'limited',cause!.path.rootIds));
    const causeResult=causeLimited.causeChanges.find(item=>item.path.key===cause!.path.key)!;
    expect(causeResult.state).toBe('limited');
    expect(causeResult.balanceEffect).toBe('toward_balance');

    const causeStrengthened=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'strengthened',cause!.path.rootIds));
    expect(causeStrengthened.causeChanges.find(item=>item.path.key===cause!.path.key)?.balanceEffect).toBe('away_from_balance');

    const routeLimited=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,route!.path.key,'limited',route!.path.rootIds));
    const routeResult=routeLimited.regulationRoutes.find(item=>item.path.key===route!.path.key)!;
    expect(routeResult.state).toBe('limited');
    expect(routeResult.balanceEffect).toBe('away_from_balance');

    const routeStrengthened=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,route!.path.key,'strengthened',route!.path.rootIds));
    expect(routeStrengthened.regulationRoutes.find(item=>item.path.key===route!.path.key)?.balanceEffect).toBe('toward_balance');

    const partial=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'partially_strengthened',cause!.path.rootIds));
    expect(partial.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('partially_strengthened');
    const weakened=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'weakened',cause!.path.rootIds));
    expect(weakened.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('weakened');
    const damaged=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'damaged',cause!.path.rootIds));
    expect(damaged.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('damaged');
    const lost=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'lost',cause!.path.rootIds));
    expect(lost.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('lost');
    const rescued=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'rescued',cause!.path.rootIds));
    expect(rescued.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('rescued');
    const opposed=assessTemporalFuyiEffects(scenario,[layer.layer],withOpposedPath(actual,cause!.path.rootIds));
    expect(opposed.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('opposed');
    expect(opposed.causeChanges.find(item=>item.path.key===cause!.path.key)?.balanceEffect).toBe('mixed');
    const withheld=assessTemporalFuyiEffects(scenario,[layer.layer],withPathState(actual,cause!.path.key,'withheld',cause!.path.rootIds));
    expect(withheld.causeChanges.find(item=>item.path.key===cause!.path.key)?.state).toBe('withheld');
    expect(withheld.baseline.claimId).toBe(scenario.fuyiUse.claim.claimId);
  },120000);
  it('classifies five Ten-God action roles without element voting or forced Yongshin selection',()=>{
    const {scenario,layer}=knownChart('1981-08-20 13:27');
    const actual=layer.actualEffects;
    const day=scenario.pillars.day!.stem.element;
    const roleElements=[
      {role:'peer',element:day},
      {role:'resource',element:RESOURCE[day]},
      {role:'output',element:GENERATES[day]},
      {role:'wealth',element:CONTROLS[day]},
      {role:'officer',element:CONTROLLER[day]},
    ] as const;
    for(const direction of ['strong','weak'] as const){
      const directedScenario={
        ...scenario,
        fuyiUse:{...scenario.fuyiUse,status:'confirmed',direction,tentative:false},
      } as Scenario;
      for(const item of roleElements){
        const result=assessTemporalFuyiEffects(directedScenario,[layer.layer],
          withNewRoot(actual,'synthetic-'+direction+'-'+item.role,item.element));
        const action=result.newActions.find(route=>route.layerId==='synthetic-'+direction+'-'+item.role)!;
        expect(action.role).toBe(item.role);
        expect(action.certainty).toBe('conditional');
        expect(action.yongshinReselected).toBe(false);
        const causeRole=direction==='strong'?item.role==='peer'||item.role==='resource':
          item.role==='officer'||item.role==='output'||item.role==='wealth';
        expect(action.balanceEffect).toBe(causeRole?'away_from_balance':'toward_balance');
      }
    }
  });

  it('keeps dayun, annual and temporary monthly adjustments in separate time scopes',()=>{
    const {scenario,temporal}=knownChart('1981-08-20 13:27');
    const result=temporal.scenarios[0]!;
    const dayun=result.dayun.layers[0]!;
    const annual=result.annual;
    const monthly=result.monthly[0]!;
    const cause=annual.fuyiEffects.causeChanges.find(item=>item.path.rootIds.length>0)!;
    expect(cause).toBeDefined();
    const dayunEffects=assessTemporalFuyiEffects(scenario,[dayun.layer],
      withPathState(dayun.actualEffects,cause.path.key,'weakened',cause.path.rootIds));
    const annualEffects=assessTemporalFuyiEffects(scenario,[annual.layer],
      withPathState(annual.actualEffects,cause.path.key,'strengthened',cause.path.rootIds));
    const monthlyEffects=assessTemporalFuyiEffects(scenario,[monthly.layer],
      withPathState(monthly.actualEffects,cause.path.key,'limited',cause.path.rootIds));
    expect(dayunEffects.layerIds).toEqual([dayun.layer.layerId]);
    expect(annualEffects.layerIds).toEqual([annual.layer.layerId]);
    expect(monthlyEffects.layerIds).toEqual([monthly.layer.layerId]);
    expect(dayunEffects.causeChanges.find(item=>item.path.key===cause.path.key)?.balanceEffect).toBe('toward_balance');
    expect(annualEffects.causeChanges.find(item=>item.path.key===cause.path.key)?.balanceEffect).toBe('away_from_balance');
    expect(monthlyEffects.causeChanges.find(item=>item.path.key===cause.path.key)?.balanceEffect).toBe('toward_balance');
    expect(result.timepoints.some(item=>item.fuyiEffects?.layerIds.includes(monthly.layer.layerId))).toBe(true);
  });

  it('requires a shared actual root and opposed confirmed directions for method differences',()=>{
    const {scenario,layer}=knownChart('1981-08-20 13:27');
    const actual=layer.actualEffects;
    const rootId='natal:month:갑';
    const path={
      key:'month:stem:갑',role:'peer',direction:'favorable',certainty:'confirmed',
      element:scenario.pillars.day!.stem.element,baselineState:'effective',state:'strengthened',
      rootIds:[rootId],settlementIds:[],conditions:[],risks:[],unresolved:false,
      parallelSupport:false,action:'controlled fixture',
    };
    const methods=actual.methods.map(method=>{
      if(method.method==='fuyi')return {...method,paths:[path]};
      if(method.method==='tiaohou')return {...method,paths:[{...path,direction:'unfavorable'}]};
      return {...method,paths:[]};
    });
    const shared=assessTemporalFuyiEffects(scenario,[layer.layer],{...actual,methods} as TemporalActualEffects);
    expect(shared.methodDifferences).toHaveLength(1);
    expect(shared.methodDifferences[0]?.rootId).toBe(rootId);
    const different=assessTemporalFuyiEffects(scenario,[layer.layer],{
      ...actual,methods:methods.map(method=>method.method==='tiaohou'?{
        ...method,paths:[{...path,direction:'unfavorable',rootIds:['natal:year:갑']}],
      }:method),
    } as TemporalActualEffects);
    expect(different.methodDifferences).toHaveLength(0);
    expect(shared.sameElementAloneIsNotConflict).toBe(true);
  });
});
