import console from 'node:console';
import { writeFileSync } from 'node:fs';
import process from 'node:process';
import { buildExpertCompatibilityContext } from '../expert-compatibility-dist/reading/expert-compatibility-context.js';
const a={calendarType:'solar',date:{year:1990,month:5,day:15},time:{known:true,hour:14,minute:30},sexForTraditionalCalculation:'male'};
const b={calendarType:'solar',date:{year:1996,month:1,day:9},time:{known:true,hour:9,minute:30},sexForTraditionalCalculation:'female'};
const result=buildExpertCompatibilityContext(a,b,{requestId:'expert-compatibility-demo',subjectPersonRef:'A',targetPersonRef:'B',referenceDateTime:'2026-12-01T00:00:00.000Z',relationshipContext:'romantic_partner',period:{startMonth:{year:2026,month:2},monthCount:1}});
console.log(result.koreanReading);
if (process.argv.includes('--html')) writeFileSync('expert-compatibility-research-preview.html',result.html,'utf8');
