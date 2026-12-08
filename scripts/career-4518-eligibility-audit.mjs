import {writeFileSync} from 'node:fs';
import {calculateCanonicalSajuSnapshot} from '../dist/calculation/calculation-engine.js';
import {PRODUCTION_DEFAULT_CALCULATION_POLICY} from '../dist/production/production-calculation-policy.js';
import {runInterpretation} from '../dist/interpretation/interpretation-engine.js';
import {createCareerMultifactorResearchRegistry} from '../dist/research/career-natal-multifactor-candidate.js';
import {buildCareerMultifactorResearchReport} from '../dist/preview/career-natal-multifactor-report.js';

const seeds=[0x5a1a2026,0x2ca1b923,0x7e3a6c11,0x19f58a42];
const shard=Number(process.argv[2]);
if(!Number.isInteger(shard)||shard<1||shard>4) throw Error('shard 1-4');
let seed=seeds[shard-1];
function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
function number(min,max){return min+Math.floor(rand()*(max-min+1))}
function pad(n){return String(n).padStart(2,'0')}
const used=new Set();
function sampleBirth(){
 for(;;){
 const y=number(1950,2005),m=number(1,12),d=number(1,new Date(Date.UTC(y,m,0)).getUTCDate()),h=number(0,23),mi=number(0,59);
 const stamp=y+'-'+pad(m)+'-'+pad(d)+' '+pad(h)+':'+pad(mi);
 if(used.has(stamp))continue;used.add(stamp);
 return {stamp,birth:{calendarType:'solar',date:{year:y,month:m,day:d},time:{known:true,hour:h,minute:mi},sexForTraditionalCalculation:rand()<0.5?'male':'female'}};
 }
}
const now=new Date('2026-10-25T00:00:00.000Z'),registry=createCareerMultifactorResearchRegistry();
const count={complete:0,partial:0,insufficient:0};
const partial={withVisibleTension:0,withVisibleNonTension:0,withBranchNonTension:0,branchOnlyNonTension:0,visibleTensionPlusBranchNonTension:0,onlyTension:0,withoutAnyNonTension:0,withAlternativeSourceBoundCore:0,withoutAlternativeSourceBoundCore:0};
const patterns=new Map(), cases=[],errors=[];
for(let i=0;i<2500;i++){
 const {stamp,birth}=sampleBirth();
 try{
  const snapshot=calculateCanonicalSajuSnapshot(birth,PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const run=runInterpretation(snapshot,registry,{now});
  const report=buildCareerMultifactorResearchReport(snapshot,run,registry);
  count[report.state]++;
  if(report.state!=='partial')continue;
  const active=run.claims.filter(c=>c.taxonomy?.tier==='T8'&&c.taxonomy?.category==='career'&&c.taxonomy?.subcategory==='multifactor_structure'&&c.state==='active'&&c.snapshotId===snapshot.snapshotId);
  const units=active.map(c=>({
   id:c.claimType,channel:c.metadata?.channel??'unknown',
   axis:c.metadata?.axis??'unknown',
   factPaths:c.metadata?.calculatedFactPaths??[],
   upstreamCount:(c.upstreamClaimIds??[]).length,
  }));
  // Use rendered sections for normalized, source-correlated channel/axis/facts.
  const displayed=[...(report.sections??[]),...(report.additionalVerifiedSections??[])];
  const types=new Set(displayed.map(s=>s.claimType));
  const visibleTension=displayed.some(s=>s.channel==='visible_stems'&&s.axis==='tension');
  const visibleNonTension=displayed.some(s=>s.channel==='visible_stems'&&s.axis!=='tension');
  const branchNonTension=displayed.some(s=>s.channel==='branches'&&s.axis!=='tension');
  const otherNonTension=displayed.filter(s=>s.axis!=='tension');
  const alt=otherNonTension.some(s=>(s.calculatedFactPaths??[]).length>=2&&(s.upstreamClaimIds??[]).length>=2&&(s.sourceIds??[]).length>0);
  if(visibleTension)partial.withVisibleTension++;
  if(visibleNonTension)partial.withVisibleNonTension++;
  if(branchNonTension)partial.withBranchNonTension++;
  if(branchNonTension&&!visibleTension)partial.branchOnlyNonTension++;
  if(visibleTension&&branchNonTension)partial.visibleTensionPlusBranchNonTension++;
  if(visibleTension&&!otherNonTension.length)partial.onlyTension++;
  if(!otherNonTension.length)partial.withoutAnyNonTension++;
  if(alt)partial.withAlternativeSourceBoundCore++;else partial.withoutAlternativeSourceBoundCore++;
  const key=displayed.map(s=>s.channel+':'+s.axis).sort().join('|')||'NO_DISPLAYED_UNITS';
  patterns.set(key,(patterns.get(key)??0)+1);
  if(cases.length<18)cases.push({birth:stamp,pattern:key,activeT8:active.length,rendered:displayed.map(s=>({axis:s.axis,channel:s.channel,upstream:(s.upstreamClaimIds??[]).length,factPaths:(s.calculatedFactPaths??[]).length,sourceIds:(s.sourceIds??[]).length,claimType:s.claimType})),missing:report.missing});
 }catch(e){errors.push({i,error:String(e?.stack??e).slice(0,450)});if(errors.length>3)break}
}
const out={shard,seed:'0x'+seeds[shard-1].toString(16),cases:used.size,count,partial,patterns:[...patterns.entries()].map(([name,cases])=>({name,cases})).sort((a,b)=>b.cases-a.cases),examples:cases,errors};
const dest=process.argv[3];if(dest)writeFileSync(dest,JSON.stringify(out,null,2));console.log(JSON.stringify({shard,cases:out.cases,count,partial,errors:errors.length,topPatterns:out.patterns.slice(0,7)}));
if(errors.length||count.complete+count.partial+count.insufficient!==2500)process.exitCode=1;
