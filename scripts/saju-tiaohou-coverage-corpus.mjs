import console from 'node:console';
import { writeFileSync } from 'node:fs';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { TIAOHOU_MONTHLY_RULES } from '../dist/research/general-natal-tiaohou-monthly-rules.js';

const now = new Date('2026-11-28T12:00:00Z');
const key = (stem, branch) => stem + '/' + branch;
const expected = new Set(TIAOHOU_MONTHLY_RULES.map(r => key(r.dayStem, r.monthBranch)));
const matrix = new Map();
const splits = [
  ['을','오','망종','하지'],
  ['을','유','백로','추분'],
  ['계','진','청명','곡우'],
  ['계','미','소서','대서'],
  ['임','축','소한','대한'],
];
const splitCases = new Map(splits.flatMap(([stem,branch,start,end]) => [
  [key(stem,branch)+'/'+start,{stem,branch,term:start,phase:'before'}],
  [key(stem,branch)+'/'+end,{stem,branch,term:end,phase:'after'}],
]));
const foundSplits = new Map();
function evaluate(year,month,day,captureSplits=false) {
  const birth={calendarType:'solar',date:{year,month,day},time:{known:true,hour:12,minute:0},sexForTraditionalCalculation:'female'};
  const {snapshot}=calculateAuthorizedMyeonghwaProductionSnapshot(birth,{now});
  const stem=snapshot.pillars.day.value.stem.value,branch=snapshot.pillars.month.value.branch.value;
  const stamp=year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const base={date:stamp,time:'12:00',expectedDayStem:stem,expectedMonthBranch:branch,previousTerm:snapshot.solarTermContext?.previous?.name??null,caseType:'matrix'};
  const pair=key(stem,branch);
  if(expected.has(pair)&&!matrix.has(pair)) matrix.set(pair,{...base,pair});
  const splitKey=pair+'/'+base.previousTerm;
  if(captureSplits&&splitCases.has(splitKey)&&!foundSplits.has(splitKey)){
    const s=splitCases.get(splitKey);
    foundSplits.set(splitKey,{...base,pair,caseType:'term_split',splitPhase:s.phase,splitMarker:s.term});
  }
}
for(let year=1980;year<=1992&&matrix.size<120;year++){
  for(let month=1;month<=12;month++){
    const days=new Date(Date.UTC(year,month,0)).getUTCDate();
    for(let day=1;day<=days;day++) evaluate(year,month,day);
  }
}
if(matrix.size!==120) throw new Error('Unable to generate all 120 stem-month pairs: '+matrix.size);
for(let year=2010;year<=2025&&foundSplits.size<10;year++){
  for(let month=1;month<=12;month++){
    const days=new Date(Date.UTC(year,month,0)).getUTCDate();
    for(let day=1;day<=days;day++) evaluate(year,month,day,true);
  }
}
if(foundSplits.size!==10) throw new Error('Unable to generate all ten before/after solar-term fixtures: '+foundSplits.size);
const rows=[...matrix.values(),...foundSplits.values()];
const uniqueDates=new Set(rows.map(r=>r.date));
if(uniqueDates.size!==rows.length) { const duplicates=rows.filter((r,i)=>rows.findIndex(x=>x.date===r.date)!==i); throw new Error('Duplicate fixture dates: '+JSON.stringify(duplicates)); }
const result={schemaVersion:'tiaohou-case-corpus-v1',generatedAt:'2026-11-28',matrixCount:matrix.size,splitCount:foundSplits.size,count:rows.length,rows};
writeFileSync('test/fixtures/expert-natal-tiaohou-130-cases.json',JSON.stringify(result,null,2)+'\n','utf8');
console.log(JSON.stringify({count:rows.length,matrix:matrix.size,splits:foundSplits.size,splitFixtures:[...foundSplits.values()].map(r=>({date:r.date,pair:r.pair,term:r.previousTerm,phase:r.splitPhase}))}));
