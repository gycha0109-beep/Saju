
import {performance} from 'node:perf_hooks';
import process from 'node:process';
import console from 'node:console';
import {writeFileSync} from 'node:fs';
import {cpus,totalmem,platform,release} from 'node:os';
import {calculateAuthorizedMyeonghwaProductionSnapshot} from '../dist/production/production-calculation-runtime.js';
import {buildExpertNatalResearchAssessment} from '../dist/interpretation/expert-natal-research-assessment.js';
import {prepareExpertReadingFromPerson,runExpertReading,EXPERT_CHAPTER_REGISTRY,EXPERT_DOMAIN_REGISTRY} from '../dist/reading/expert-reading-registry.js';
import {prepareExpertCompatibilityPerson,compareExpertCompatibilityPeople} from '../dist/reading/expert-compatibility-context.js';
const ref='2026-12-01T00:00:00.000Z',now=new Date(ref);
const birth={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'};
const other={...birth,date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'};
const path='expert-engine-final-short-performance-20261201.json';
const report={environment:{node:process.version,os:platform(),release:release(),cpu:cpus()[0]?.model,logical:cpus().length,memory:totalmem()},started:new Date().toISOString(),rows:[]};
const save=()=>writeFileSync(path,JSON.stringify(report,null,2));
const sample=(name,n,fn)=>{const runs=[];let last;for(let i=0;i<n;i++){globalThis.gc?.();const start=performance.now(),before=process.memoryUsage();try{last=fn();runs.push({ms:performance.now()-start,rssBefore:before.rss,rssAfter:process.memoryUsage().rss,heapAfter:process.memoryUsage().heapUsed});}catch(e){runs.push({error:String(e)});}}const a=runs.filter(x=>x.ms!==undefined).map(x=>x.ms).sort((x,y)=>x-y);const row={name,n,runs,coldMs:runs[0]?.ms,median:a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null,p95:a[Math.ceil(.95*a.length)-1]??null,max:a.at(-1)??null,peakRssBytes:process.resourceUsage().maxRSS*1024};report.rows.push(row);save();console.log(JSON.stringify({name,median:row.median,p95:row.p95,max:row.max,errors:runs.filter(x=>x.error).length}));return last;};
const snapshot=sample('calendar',5,()=>calculateAuthorizedMyeonghwaProductionSnapshot(birth,{now}).snapshot);
sample('natal_six_methods_and_integration',5,()=>buildExpertNatalResearchAssessment(snapshot,{now}));
const person=sample('person_one_month',3,()=>prepareExpertCompatibilityPerson('subject',birth,ref,{startMonth:{year:2026,month:12},monthCount:1}));
const prepared=sample('domain_context_reusing_person',3,()=>prepareExpertReadingFromPerson(person));
const domains=EXPERT_DOMAIN_REGISTRY.map(x=>x.id),chapters=EXPERT_CHAPTER_REGISTRY.filter(x=>x.support!=='unsupported').map(x=>x.id);
for(const [name,sel] of [['one_domain',{domains:['wealth']}],['nine_domains',{domains}],['one_chapter',{chapters:['wealth.invest']}],['selected_chapters',{chapters:['wealth.invest','career.honor','academic.exam']}],['all_supported_and_partial',{chapters}],['basic_and_chapters',{domains,chapters:['wealth.invest','career.honor','academic.exam']}]]){
 sample(name,3,()=>runExpertReading(prepared,sel));
}
const target=sample('target_one_month',3,()=>prepareExpertCompatibilityPerson('target',other,ref,{startMonth:{year:2026,month:12},monthCount:1}));
sample('compatibility_reusing_two_people',3,()=>compareExpertCompatibilityPeople(person,target,{requestId:'perf',subjectPersonRef:'subject',targetPersonRef:'target',referenceDateTime:ref,period:{startMonth:{year:2026,month:12},monthCount:1},relationshipContext:'married_couple'}));
report.finished=new Date().toISOString();save();
