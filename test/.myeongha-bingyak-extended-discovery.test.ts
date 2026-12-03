import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { BirthInput } from '../src/contracts/calculation.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertTemporalIntegratedYongshin } from '../src/reading/expert-temporal-integrated-yongshin.js';

const NOW = new Date('2026-11-30T00:00:00.000Z');
function corpus(count:number){
  let seed=0xbb67ae85;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
  const used=new Set<string>(),out:BirthInput[]=[];
  while(out.length<count){
    const year=1940+Math.floor(random()*65),month=1+Math.floor(random()*12);
    const day=1+Math.floor(random()*new Date(Date.UTC(year,month,0)).getUTCDate());
    const hour=Math.floor(random()*24),minute=Math.floor(random()*60),sex=random()<.5?'male' as const:'female' as const;
    const input:BirthInput={calendarType:'solar',date:{year,month,day},time:{known:true,hour,minute},sexForTraditionalCalculation:sex};
    const key=[year,month,day,hour,minute,sex].join(':');if(used.has(key))continue;used.add(key);out.push(input);
  }
  return out;
}
describe('Bingyak extended rare-state search',()=>{
  it('searches 2,400 additional synthetic charts over multiple life-stage dayun periods',()=>{
    const charts=corpus(2400),counts:Record<string,number>={},found:Record<string,unknown>={};
    const add=(key:string,detail:unknown)=>{counts[key]=(counts[key]??0)+1;found[key]??=detail;};
    for(let i=0;i<charts.length;i++){
      const input=charts[i]!,snapshot=calculateCanonicalSajuSnapshot(input,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now:NOW});
      const assessment=buildExpertNatalResearchAssessment(snapshot,{now:NOW});
      const year=input.date.year+18+(i%48),month=1+((i*7)%12);
      const temporal=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:year,targetMonth:month,
        referenceDateTime:new Date(Date.UTC(year,month-1,15,3)).toISOString()});
      for(const scenario of temporal.scenarios){
        const layers=[...scenario.dayun.layers,scenario.annual,...scenario.monthly];
        for(const layer of layers){
          const e=layer.bingyakEffects,kind=layer.layer.layer;
          for(const r of e.rescueEffects.filter(x=>x.state==='formed_candidate'))add('rescueFormed:'+kind,{birth:input,year,month,kind,layerId:layer.layer.layerId,pillar:layer.layer.pillar,rescue:r});
          for(const r of e.rescueEffects.filter(x=>x.state==='extinguished_candidate'))add('rescueExtinguished:'+kind,{birth:input,year,month,kind,rescue:r,medicines:e.medicineEffects.map(m=>({state:m.state,action:m.action,element:m.element}))});
          for(const m of e.medicineEffects.filter(x=>x.overcorrectionCandidate))add('overcorrection:'+kind,{birth:input,year,month,kind,medicine:m,diseases:e.diseaseEffects.map(d=>({id:d.diseaseId,state:d.state,trend:d.trend}))});
          for(const d of e.diseaseEffects.filter(x=>x.removalCandidate))add('removedDisease:'+kind,{birth:input,year,month,kind,disease:d});
          const pairs=layer.actualEffects.opposition.filter(x=>(x.left==='bingyak'&&['fuyi','tiaohou'].includes(x.right))||(x.right==='bingyak'&&['fuyi','tiaohou'].includes(x.left)));
          for(const pair of pairs)add('actualOpposition:'+pair.left+':'+pair.right,{birth:input,year,month,kind,pair});
          const methods=layer.actualEffects.methods;
          for(const left of methods.filter(m=>m.method==='bingyak'))for(const right of methods.filter(m=>m.method==='fuyi'||m.method==='tiaohou')){
            for(const p of left.paths)for(const q of right.paths){
              if(p.key!==q.key||p.direction===q.direction||!['strengthened','limited'].includes(p.state)||!['strengthened','limited'].includes(q.state))continue;
              const cert=p.certainty==='confirmed'&&q.certainty==='confirmed'?'confirmed':'conditional';
              add('nearOpposition:'+right.method+':'+cert,{birth:input,year,month,kind,pair:{key:p.key,leftDirection:p.direction,rightDirection:q.direction,leftState:p.state,rightState:q.state,leftCertainty:p.certainty,rightCertainty:q.certainty}});
            }
        }
        }
        for(const point of scenario.timepoints){
          const e=point.bingyakEffects;if(!e)continue;
          for(const r of e.rescueEffects.filter(x=>x.state==='formed_candidate'))add('rescueFormed:timepoint',{birth:input,year,month,rescue:r});
          for(const r of e.rescueEffects.filter(x=>x.state==='extinguished_candidate'))add('rescueExtinguished:timepoint',{birth:input,year,month,rescue:r});
          for(const m of e.medicineEffects.filter(x=>x.overcorrectionCandidate))add('overcorrection:timepoint',{birth:input,year,month,medicine:m});
          for(const d of e.diseaseEffects.filter(x=>x.removalCandidate))add('removedDisease:timepoint',{birth:input,year,month,disease:d});
          for(const pair of (point.actualEffects?.opposition??[]).filter(x=>(x.left==='bingyak'&&['fuyi','tiaohou'].includes(x.right))||(x.right==='bingyak'&&['fuyi','tiaohou'].includes(x.left))))add('actualOpposition:timepoint',{birth:input,year,month,pair});
        }
      }
    }
    console.info('BINGYAK_EXTENDED_DISCOVERY',JSON.stringify({charts:charts.length,counts,found},null,2));
    expect(charts).toHaveLength(2400);
  },900_000);
});
