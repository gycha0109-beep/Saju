import { describe, it, expect } from 'vitest';
import { getTenGod } from 'manseryeok';
import type { FiveElement } from '../src/contracts/calculation.js';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';
import type { ExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { assessTemporalActualEffects, type TemporalActualEffects } from '../src/reading/expert-temporal-actual-effects.js';
import { assessTemporalPatternEffects } from '../src/reading/expert-temporal-pattern-effects.js';

const now=new Date('2026-11-30T00:00:00Z');
function chart(i:number) {
  const snapshot=calculateCanonicalSajuSnapshot({
    calendarType:'solar',date:{year:1948+(i*13)%59,month:1+(i*7)%12,day:1+(i*11)%27},
    time:{known:true,hour:(i*5)%24,minute:(i*17)%60},sexForTraditionalCalculation:i%2===0?'male':'female',
  },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const temporal=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:2026,targetMonth:9,
    referenceDateTime:'2026-09-15T12:00:00+09:00'});
  return {snapshot,assessment,scenario:assessment.scenarios[0]!,temporal,layer:temporal.scenarios[0]!.annual.layer};
}
const TARGET_ROLE:Readonly<Record<string,string>>={
  jongjae:'wealth',jonggwan:'officer',jongah:'output',jonggang:'peer',jongwang:'peer',jeonwang:'peer',
};
const COUNTER_ROLE:Readonly<Record<string,string>>={
  jongjae:'peer',jonggwan:'resource',jongah:'peer',jonggang:'officer',jongwang:'resource',jeonwang:'wealth',
};
const GENERATES:Record<FiveElement,FiveElement>={목:'화',화:'토',토:'금',금:'수',수:'목'};
const CONTROLS:Record<FiveElement,FiveElement>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const GENERATOR:Record<FiveElement,FiveElement>={목:'수',화:'목',토:'화',금:'토',수:'금'};
const CONTROLLED_BY:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const STEM:Record<string,string>={목:'갑',화:'병',토:'무',금:'경',수:'임'};
function elementForRole(day:FiveElement,role:string):FiveElement {
  if(role==='peer')return day;
  if(role==='resource')return GENERATOR[day]!;
  if(role==='output')return GENERATES[day]!;
  if(role==='wealth')return CONTROLS[day]!;
  return CONTROLLED_BY[day]!;
}
function withRoutes(actual:TemporalActualEffects,day:FiveElement,roles:readonly string[]):TemporalActualEffects {
  const newRootRoutes=roles.map((role,index)=>{
    const element=elementForRole(day,role);
    return {layerId:'test-route-'+index,stem:STEM[element]!,element,seasonalPhase:'旺' as const,natalStemSlots:['year' as const]};
  });
  return {...actual,newRootRoutes} as TemporalActualEffects;
}
function withRootState(actual:TemporalActualEffects,rootId:string,state:'limited'|'strengthened'):TemporalActualEffects {
  return {...actual,roots:actual.roots.map(root=>root.id===rootId?{...root,state}:root)} as TemporalActualEffects;
}
type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
function gejuFixture(scenario:Scenario,root:TemporalActualEffects['roots'][number]) {
  const day=scenario.pillars.day!;
  const role=getTenGod(day.stem.value,root.stem);
  const path={
    position:root.slot,component:'branch' as const,stem:root.stem,role,
    roots:[root.slot],activeRoots:[root.slot],rootLimitations:[],limitations:[],
  };
  const selected={family:role,label:role+'격',stem:root.stem,basis:'principal' as const,depth:'principal' as const,
    exposedAt:[root.slot],evidence:[]};
  const route={basis:'rooted_exposure' as const,action:'시간별 상신 경로 대조',helper:path,active:true,completed:true,
    balancePending:false,opposing:[],supporting:[],state:'confirmed' as const};
  return {
    ...scenario,
    patternJudgment:{...scenario.patternJudgment,status:'established',selected,formation:'formed',
      functionalPaths:[path],routes:[route],holds:[],injury:undefined},
    gejuUse:{...scenario.gejuUse,status:'confirmed',monthUseState:'confirmed',routes:[route]},
  } as unknown as typeof scenario;
}
describe('Temporal geju and jonggyeok structural effects',()=>{
  it('separates a damaged core path from a weakened existing break factor and preserves withheld local evidence',()=>{
    const {scenario,layer}=chart(5);
    const initial=assessTemporalActualEffects(scenario,[layer],{status:'resolved',observations:[]});
    const root=initial.roots[0]!;
    const fixture=gejuFixture(scenario,root);
    const damaged=withRootState(initial,root.id,'limited');
    const breakResult=assessTemporalPatternEffects(fixture,[layer],damaged);
    expect(breakResult.geju.state).toBe('break_candidate');
    expect(breakResult.geju.breakConfirmed).toBe(false);
    expect(breakResult.geju.coreChanges[0]?.state).toBe('limited');

    const rescueFixture={
      ...fixture,
      patternJudgment:{...fixture.patternJudgment,status:'broken',selected:fixture.patternJudgment.selected,
        functionalPaths:[],routes:[],injury:fixture.patternJudgment.functionalPaths![0]},
    gejuUse:{...fixture.gejuUse,routes:[]},
    } as unknown as typeof fixture;
    const rescue=assessTemporalPatternEffects(rescueFixture,[layer],damaged);
    expect(rescue.geju.state).toBe('rescue_candidate');
    expect(rescue.geju.removedBreakFactors).toHaveLength(1);
    expect(rescue.geju.formationRecomputed).toBe(false);

    const withheldFixture={
      ...fixture,
      patternJudgment:{...fixture.patternJudgment,status:'withheld',selected:undefined,formation:'unresolved'},
    } as unknown as typeof fixture;
    const withheld=assessTemporalPatternEffects(withheldFixture,[layer],damaged);
    expect(withheld.geju.state).toBe('withheld');
    expect(withheld.geju.pathChanges[0]?.state).toBe('limited');
    expect(withheld.geju.breakConfirmed).toBe(false);
  });

  it('covers all six jonggyeok types and keeps target reinforcement separate from purity counter-routes',()=>{
    const {scenario,layer}=chart(8);
    const actual=assessTemporalActualEffects(scenario,[layer],{status:'resolved',observations:[]});
    const day=scenario.pillars.day!.stem.element;
    const types=['jongjae','jonggwan','jongah','jonggang','jongwang','jeonwang'] as const;
    for(const type of types){
      const targetRole=TARGET_ROLE[type]!;
      const counterRole=COUNTER_ROLE[type]!;
      const targetElement=elementForRole(day,targetRole);
      const fixture={
        ...scenario,
        jonggyeokUse:{
          ...scenario.jonggyeokUse,status:'established',selectedType:type,targetElement,
          targetRole:targetRole as typeof scenario.jonggyeokUse.targetRole,
          targetForce:{...scenario.jonggyeokUse.targetForce,continuity:'confirmed',paths:[]},
        },
      } as unknown as typeof scenario;
      const result=assessTemporalPatternEffects(fixture,[layer],withRoutes(actual,day,[targetRole,counterRole]));
      expect(result.jonggyeok.baseline.type).toBe(type);
      expect(result.jonggyeok.targetRoles).toContain(targetRole);
      expect(result.jonggyeok.targetSupportRoutes).toHaveLength(1);
      expect(result.jonggyeok.counterRoutes).toHaveLength(1);
      expect(result.jonggyeok.state).toBe('mixed');
      expect(result.jonggyeok.generalBalanceReview).toBe('candidate');
      expect(result.jonggyeok.typeReclassificationAuthorized).toBe(false);
      expect(result.natalReclassificationAuthorized).toBe(false);
    }
  });

  it('requires the same actual root path and opposed confirmed method directions before reporting method differences',()=>{
    const {scenario,layer}=chart(11);
    const actual=assessTemporalActualEffects(scenario,[layer],{status:'resolved',observations:[]});
    const root=actual.roots[0]!;
    const makePath=(direction:'favorable'|'unfavorable',rootId:string)=>({
      key:'month:branch:shared',role:'test',direction,certainty:'confirmed' as const,element:root.element,
      baselineState:'effective',state:'strengthened',rootIds:[rootId],settlementIds:[],conditions:[],risks:[],
      unresolved:false,parallelSupport:false,action:'test',
    });
    const methods=actual.methods.map((method,index)=>({
      ...method,paths:index===0?[makePath('favorable',root.id)]:index===1?[makePath('unfavorable',root.id)]:[],
    }));
    const shared=assessTemporalPatternEffects(scenario,[layer],{...actual,methods} as TemporalActualEffects);
    expect(shared.crossMethodDifferences.some(item=>item.rootId===root.id)).toBe(true);
    const different=assessTemporalPatternEffects(scenario,[layer],{...actual,methods:methods.map((method,index)=>({
      ...method,paths:index===1?[makePath('unfavorable','different-root')]:method.paths,
    }))} as TemporalActualEffects);
    expect(different.crossMethodDifferences).toHaveLength(0);
    expect(shared.sameElementAloneIsNotConflict).toBe(true);
  });
});
