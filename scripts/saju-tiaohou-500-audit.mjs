import console from 'node:console';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const [samplePath,outputPath]=process.argv.slice(2);
if(!samplePath||!outputPath) throw new Error('Usage: node scripts/saju-tiaohou-500-audit.mjs <500-menu-report.json> <output.json>');
const sample=JSON.parse(readFileSync(samplePath,'utf8'));
assert.equal(sample.count,500);
assert.equal(sample.failedCases,0);
assert.equal(sample.wealthChartDiagnostics.length,500);
assert.equal(new Set(sample.wealthChartDiagnostics.map(r=>r.birth)).size,500);
const now=new Date('2026-11-28T12:00:00Z');
const rows=sample.wealthChartDiagnostics.map(({birth,birthInput})=>{
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot(birthInput,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  assert.equal(assessment.scenarios.length,1);
  const s=assessment.scenarios[0],u=s.tiaohouUse;
  assert.deepEqual(assessment.evidenceIndex[u.needClaim.claimId],u.needIndex);
  assert.deepEqual(assessment.evidenceIndex[u.claim.claimId],u.index);
  assert.equal(u.globalAssignmentAuthorized,false);
  assert.equal(s.tiaohouMethodComparison.forceSingleWinner,false);
  if(u.status==='satisfied') assert.ok(u.needs.every(n=>n.state==='effective'));
  if(u.status==='rescued') assert.ok(u.needs.every(n=>n.state==='effective'||n.state==='rescued'));
  if(s.strengthJudgment.verdict==='special_structure_review_required') assert.equal(u.globalAssignmentAuthorized,false);
  return {birth,status:u.status,band:u.status==='satisfied'||u.status==='low_or_not_required'?'confirmed':
      ['requirement_confirmed','partially_satisfied','rescued'].includes(u.status)?'conditional':'withheld',
    strength:s.strengthJudgment.verdict,geju:s.gejuUse.status,fuyi:s.fuyiUse.status,
    comparison:s.tiaohouMethodComparison.status,monthBranch:u.monthBranch,dayStem:u.dayStem,
    sourceCoverage:u.requirement?.sourceCoverage??null,needs:u.needs.map(n=>({need:n.need,state:n.state,candidates:n.candidates,
      effective:n.routes.filter(r=>r.status==='effective').map(r=>r.stem),
      conditional:n.routes.filter(r=>r.status==='conditional'||r.status==='hidden_only').map(r=>r.stem),
      damaged:n.routes.filter(r=>r.status==='damaged').map(r=>r.stem)})),
    favorable:u.favorable.map(r=>r.stem),conditionalFavorable:u.conditionalFavorable.map(r=>r.stem),
    unfavorable:u.unfavorable.map(r=>r.stem),conditionalUnfavorable:u.conditionalUnfavorable.map(r=>r.stem),
    dayMasterContribution:u.dayMasterContributions.map(r=>r.stem),holds:u.holds};
});
const tally=items=>items.reduce((a,k)=>(a[k]=(a[k]??0)+1,a),{});
const count=pred=>rows.filter(pred).length;
const byMonth={};
for(const row of rows){const k=row.monthBranch??'unknown';byMonth[k]??={total:0,status:{}};byMonth[k].total++;byMonth[k].status[row.status]=(byMonth[k].status[row.status]??0)+1;}
const byDayStem={};
for(const row of rows){const k=row.dayStem??'unknown';byDayStem[k]??={total:0,status:{}};byDayStem[k].total++;byDayStem[k].status[row.status]=(byDayStem[k].status[row.status]??0)+1;}
const summary={sampleSize:rows.length,status:tally(rows.map(r=>r.status)),bands:tally(rows.map(r=>r.band)),
  strength:tally(rows.map(r=>r.strength)),geju:tally(rows.map(r=>r.geju)),fuyi:tally(rows.map(r=>r.fuyi)),
  methodComparison:tally(rows.map(r=>r.comparison)),sourceCoverage:tally(rows.map(r=>r.sourceCoverage)),
  favorableConfirmed:count(r=>r.favorable.length>0),favorableConditional:count(r=>r.conditionalFavorable.length>0),
  favorableAny:count(r=>r.favorable.length>0||r.conditionalFavorable.length>0),
  unfavorableConfirmed:count(r=>r.unfavorable.length>0),unfavorableConditional:count(r=>r.conditionalUnfavorable.length>0),
  unfavorableAny:count(r=>r.unfavorable.length>0||r.conditionalUnfavorable.length>0),
  dayMasterClimateContribution:count(r=>r.dayMasterContribution.length>0),
  directCandidatePresent:count(r=>r.needs.some(n=>n.candidates.length>0)),
  effectiveDirectRoute:count(r=>r.needs.some(n=>n.effective.length>0)),
  byMonth,byDayStem,globalAssignmentAuthorized:false};
writeFileSync(outputPath,JSON.stringify({summary,rows},null,2)+'\n','utf8');
console.log(JSON.stringify(summary));
