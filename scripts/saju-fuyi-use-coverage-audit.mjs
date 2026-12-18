import console from 'node:console';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const [samplePath,outputPath,baselinePath] = process.argv.slice(2);
if(!samplePath||!outputPath) throw new Error('Usage: node scripts/saju-fuyi-use-coverage-audit.mjs <500-menu report> <output.json> [previous-geju-use-report]');
const sample=JSON.parse(readFileSync(samplePath,'utf8'));
assert.equal(sample.count,500);
assert.equal(sample.failedCases,0);
assert.equal(sample.wealthChartDiagnostics.length,500);
assert.equal(new Set(sample.wealthChartDiagnostics.map(r=>r.birth)).size,500);
const now=new Date('2026-11-28T03:00:00Z');
const rows=sample.wealthChartDiagnostics.map(({birth,birthInput})=>{
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot(birthInput,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  assert.equal(assessment.scenarios.length,1);
  const {fuyiUse:u,gejuUse:g,patternJudgment:p,strengthJudgment:s,fuyiGejuComparison:comparison}=assessment.scenarios[0];
  assert.deepEqual(assessment.evidenceIndex[u.claim.claimId],u.index);
  assert.equal(u.globalAssignmentAuthorized,false);
  assert.equal(comparison.forceSingleWinner,false);
  if(s.verdict==='special_structure_review_required') assert.equal(u.routes.length,0);
  if(u.status==='confirmed') assert.ok(u.functionalUse.length>0);
  else assert.equal(u.functionalUse.length,0);
  return {birth,calculationHash:snapshot.calculationHash,status:u.status,strength:s.verdict,pattern:p.status,
    family:p.selected?.family??null,gejuStatus:g.status,monthUse:g.monthUseState,
    fuyi:u,comparison,
    gejuBaseline:{birth,calculationHash:snapshot.calculationHash,pattern:p.status,family:p.selected?.family??null,
      strength:s.verdict,status:g.status,monthUse:g.monthUseState,functionalUse:g.functionalUse,
      conditionalUse:g.conditionalUse,favorable:g.favorable,conditionalFavorable:g.conditionalFavorable,
      unfavorable:g.unfavorable,rescue:g.rescue??null,holds:g.holds,
      alternatives:g.routes.filter(r=>r.basis==='conditional_source_route').map(r=>({action:r.action,state:r.state,helper:r.helper}))}
  };
});
if(baselinePath) {
  const baseline=JSON.parse(readFileSync(baselinePath,'utf8'));
  assert.deepEqual(JSON.parse(JSON.stringify(rows.map(r=>r.gejuBaseline))),baseline.rows);
}
const tally=(items)=>items.reduce((a,k)=>(a[k]=(a[k]??0)+1,a),{});
const count=(pred)=>rows.filter(pred).length;
const summary={births:rows.length,statuses:{confirmed:0,conditional:0,withheld:0,...tally(rows.map(r=>r.status))},
  strength:tally(rows.map(r=>r.strength)),pattern:tally(rows.map(r=>r.pattern)),geju:tally(rows.map(r=>r.gejuStatus)),
  comparisons:tally(rows.map(r=>r.comparison.status)),
  favorableConfirmed:count(r=>r.fuyi.favorable.length),favorableConditional:count(r=>r.fuyi.conditionalFavorable.length),
  favorableAny:count(r=>r.fuyi.favorable.length||r.fuyi.conditionalFavorable.length),
  unfavorableLocal:count(r=>r.fuyi.unfavorable.length),unfavorableConditional:count(r=>r.fuyi.conditionalUnfavorable.length),
  unfavorableAny:count(r=>r.fuyi.unfavorable.length||r.fuyi.conditionalUnfavorable.length),
  conditionalWithStrengthWithheld:count(r=>r.status==='conditional'&&r.strength==='withheld'),
  baselineCompared:Boolean(baselinePath),globalAssignmentAuthorized:false};
writeFileSync(outputPath,JSON.stringify({summary,rows},null,2)+'\n','utf8');
console.log(JSON.stringify(summary));
