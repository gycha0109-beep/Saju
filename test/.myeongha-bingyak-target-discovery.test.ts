import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';

type TemporalBuild = ReturnType<typeof buildExpertTemporalIntegratedYongshin>;
type TemporalScenario = TemporalBuild['scenarios'][number];
type TemporalLayer = TemporalScenario['annual'];
type NatalScenario = ReturnType<typeof buildExpertNatalResearchAssessment>['scenarios'][number];
type TemporalActualEffects = TemporalLayer['actualEffects'];

const NOW = new Date('2026-11-30T00:00:00.000Z');
function corpus(count: number): BirthInput[] {
  let seed = 0x6a09e667;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 0x100000000; };
  const used = new Set<string>();
  const out: BirthInput[] = [];
  while (out.length < count) {
    const year = 1940 + Math.floor(random() * 65);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
    const hour = Math.floor(random() * 24);
    const minute = Math.floor(random() * 60);
    const sex = random() < 0.5 ? 'male' as const : 'female' as const;
    const key = [year,month,day,hour,minute,sex].join(':');
    if (used.has(key)) continue;
    used.add(key);
    out.push({calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex});
  }
  return out;
}
function key(input: BirthInput) {
  return [input.date.year,input.date.month,input.date.day,input.time.known?input.time.hour:'?',input.time.known?input.time.minute:'?',input.sexForTraditionalCalculation].join(':');
}
function old84(): BirthInput[] {
  let seed = 0xb17e2026;
  const random = () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/0x100000000; };
  const used = new Set<string>();
  const out: BirthInput[] = [];
  while(out.length<84){
    const year=1960+Math.floor(random()*40),month=1+Math.floor(random()*12);
    const day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
    const hour=Math.floor(random()*24),minute=Math.floor(random()*60),sex=random()<0.5?'male' as const:'female' as const;
    const item:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex};
    const k=key(item);if(used.has(k))continue;used.add(k);out.push(item);
  }
  return out;
}
describe('Bingyak sparse-effect discovery', () => {
  it('searches 1,200 new synthetic charts and records rare-state eligibility', () => {
    const charts=corpus(1200);
    const oldKeys=new Set(old84().map(key));
    const overlap=charts.filter(item=>oldKeys.has(key(item))).map(key);
    const found:Record<string,unknown>={};
    const counts:Record<string,number>={};
    const add=(name:string,detail:unknown)=>{counts[name]=(counts[name]??0)+1;found[name]??=detail;};
    const base=(input:BirthInput,year:number,month:number,baseline:NatalScenario,layer:TemporalLayer)=>({
      birth:input,targetYear:year,targetMonth:month,baselineDiseaseIds:baseline.bingyakUse.diseases.map((disease)=>disease.id),
      layerType:layer.layer.layer,layerId:layer.layer.layerId,pillar:layer.layer.pillar,
    });
    const nearOpp=(actual:TemporalActualEffects)=>{
      const pairs: Array<{left:string;right:string;key:string;leftDirection:string;rightDirection:string;leftState:string;rightState:string;leftCertainty:string;rightCertainty:string}> = [];
      for(let i=0;i<actual.methods.length;i++){
        const left=actual.methods[i]!;
        for(const right of actual.methods.slice(i+1)){
          for(const p of left.paths){
            for(const q of right.paths){
              if(q.key!==p.key||p.direction===q.direction||!['strengthened','limited'].includes(p.state)||!['strengthened','limited'].includes(q.state))continue;
              pairs.push({left:left.method,right:right.method,key:p.key,leftDirection:p.direction,rightDirection:q.direction,leftState:p.state,rightState:q.state,leftCertainty:p.certainty,rightCertainty:q.certainty});
            }
          }
        }
      }
      return pairs;
    };
    for(let i=0;i<charts.length;i++){
      const input=charts[i]!;
      const snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:NOW});
      const assessment=buildExpertNatalResearchAssessment(snapshot,{now:NOW});
      const year=2024+(i%7),month=1+(i%12);
      const temporal=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:year,targetMonth:month,
        referenceDateTime:new Date(Date.UTC(year,month-1,15,3)).toISOString()});
      for(const scenario of temporal.scenarios){
        const baseline=assessment.scenarios.find((item)=>item.scenarioRef===scenario.scenarioRef)??assessment.scenarios[0]!;
        for(const layer of [...scenario.dayun.layers,scenario.annual,...scenario.monthly]){
          const e=layer.bingyakEffects,b=base(input,year,month,baseline,layer);
          for(const c of e.newDiseaseCandidates)add('newDisease:'+layer.layer.layer,{...b,candidate:c,targetPath:baseline.bingyakUse.paths.find((path)=>path.id===c.targetPathId)});
          for(const r of e.methodRelationships.filter((relationship)=>relationship.temporalRelation==='actual_opposition'))add('actualOpposition:'+r.otherMethod,{...b,relation:r});
          for(const pair of nearOpp(layer.actualEffects).filter((x)=>(x.left==='bingyak'||x.right==='bingyak')&&['fuyi','tiaohou'].includes(x.left==='bingyak'?x.right:x.left)))add('nearOpposition:bingyak:'+ (pair.left==='bingyak'?pair.right:pair.left),{...b,pair});
          for(const r of e.rescueEffects.filter((rescue)=>rescue.state==='formed_candidate'))add('rescueFormed:'+layer.layer.layer,{...b,rescue:r,medicine:e.medicineEffects.map((medicine)=>({id:medicine.medicineId,state:medicine.state,action:medicine.action,element:medicine.element,route:medicine.temporalRouteState,connected:medicine.temporalSupportPathIds}))});
          for(const r of e.rescueEffects.filter((rescue)=>['extinguished_candidate','damaged','limited'].includes(rescue.state)))add('rescueChanged:'+r.state+':'+layer.layer.layer,{...b,rescue:r});
          for(const m of e.medicineEffects.filter((medicine)=>medicine.overcorrectionCandidate))add('overcorrection:'+layer.layer.layer,{...b,medicine:m,diseases:e.diseaseEffects.map((disease)=>({id:disease.diseaseId,state:disease.state,trend:disease.trend}))});
          for(const d of e.diseaseEffects.filter((disease)=>disease.removalCandidate))add('removedDisease:'+layer.layer.layer,{...b,disease:d});
          for(const r of e.postResolutionRisks.filter((risk)=>risk.state==='side_effect_candidate'||risk.state==='temporal_overcorrection_candidate'))add('risk:'+r.state+':'+layer.layer.layer,{...b,risk:{state:r.state,medicineId:r.medicineId,explanation:r.explanation}});
        }
        for(const point of scenario.timepoints){
          if(!point.bingyakEffects)continue;
          const e=point.bingyakEffects,b={birth:input,targetYear:year,targetMonth:month,timepointId:point.timepointId,activeInterval:point.activeInterval,layerIds:e.layerIds};
          for(const c of e.newDiseaseCandidates)add('newDisease:timepoint',{...b,candidate:c});
          for(const r of e.methodRelationships.filter((relationship)=>relationship.temporalRelation==='actual_opposition'))add('actualOpposition:timepoint:'+r.otherMethod,{...b,relation:r});
          for(const pair of nearOpp(point.actualEffects).filter((x)=>(x.left==='bingyak'||x.right==='bingyak')&&['fuyi','tiaohou'].includes(x.left==='bingyak'?x.right:x.left)))add('nearOpposition:bingyak:timepoint',{...b,pair});
          for(const r of e.rescueEffects.filter((rescue)=>rescue.state==='formed_candidate'))add('rescueFormed:timepoint',{...b,rescue:r});
          for(const r of e.rescueEffects.filter((rescue)=>['extinguished_candidate','damaged','limited'].includes(rescue.state)))add('rescueChanged:timepoint:'+r.state,{...b,rescue:r});
          for(const m of e.medicineEffects.filter((medicine)=>medicine.overcorrectionCandidate))add('overcorrection:timepoint',{...b,medicine:m});
          for(const d of e.diseaseEffects.filter((disease)=>disease.removalCandidate))add('removedDisease:timepoint',{...b,disease:d});
          for(const r of e.postResolutionRisks.filter((risk)=>risk.state==='side_effect_candidate'||risk.state==='temporal_overcorrection_candidate'))add('risk:timepoint:'+r.state,{...b,risk:{state:r.state,medicineId:r.medicineId}});
          for(const d of e.diseaseEffects.filter((disease)=>disease.trend==='temporary_relief_candidate'||disease.trend==='reintensification_candidate')){
            add('monthlyTrend:'+d.trend,{...b,diseaseId:d.diseaseId,sourceElement:d.sourceElement,targetElement:d.targetElement,diseaseState:d.state,
              monthlyInfluences:d.temporalInfluences.filter((influence)=>influence.layerId.startsWith('monthly_layer_')).map((influence)=>({element:influence.element,direction:influence.direction,pathId:influence.pathId})),
              allInfluences:d.temporalInfluences.map((influence)=>({layerId:influence.layerId,element:influence.element,direction:influence.direction}))});
          }
        }
      }
    }
    console.info('BINGYAK_SPARSE_DISCOVERY',JSON.stringify({charts:charts.length,overlapWithPrior84:overlap,counts,found},null,2));
    expect(charts).toHaveLength(1200);
    expect(overlap).toEqual([]);
  },600_000);
});
