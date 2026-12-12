import assert from 'node:assert/strict';
import {createExpertBirthPreparationSession,prepareExpertCompatibilityPerson} from '../dist/reading/expert-compatibility-context.js';
import {prepareExpertReadingFromPerson,runExpertReading,EXPERT_DOMAIN_REGISTRY,expertProductChapterRegistry} from '../dist/reading/expert-reading-registry.js';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const hash=s=>createHash('sha256').update(s).digest('hex');
function structural(root){
 const memo=new WeakMap();
 const visit=v=>{
  if(v===null||typeof v!=='object')return hash(JSON.stringify([typeof v,typeof v==='number'?Object.is(v,-0)?'-0':String(v):v]));
  const prior=memo.get(v);if(prior)return prior;
  const result=hash(JSON.stringify(v instanceof Date?['date',v.toISOString()]:Array.isArray(v)?['array',Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)?visit(v[i]):'hole')]:['object',Object.keys(v).sort().map(k=>[k,visit(v[k])])]));
  memo.set(v,result);return result;
 };
 return visit(root);
}
const profile=process.argv[2];
assert.ok(['known','unknown','lunar'].includes(profile));
const ownerRef='synthetic-owner',personRef='synthetic-person',birthRevisionId='synthetic-revision';
const birth=profile==='lunar'?{calendarType:'lunar',date:{year:1987,month:5,day:12},isLeapMonth:false,time:{known:true,hour:10,minute:30},sexForTraditionalCalculation:'female'}:{calendarType:'solar',date:{year:1974,month:2,day:6},time:profile==='unknown'?{known:false}:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'};
const input={ownerRef,personRef,birthRevisionId,birth,referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:2026,month:12},monthCount:profile==='unknown'?1:12},engineCommit:commit};
const session=createExpertBirthPreparationSession(ownerRef,commit);
const started=performance.now();
assert.equal(session.warm(input).hit,false);
const warmMs=performance.now()-started;
assert.equal(session.warm(input).hit,true);
assert.throws(()=>session.warm({...input,ownerRef:'different-owner'}),/BIRTH_REUSE_SCOPE/);
assert.throws(()=>session.warm({...input,engineCommit:'0'.repeat(40)}),/BIRTH_REUSE_SCOPE/);
assert.equal(session.warm({...input,birthRevisionId:'different-revision'}).hit,false);
assert.equal(session.warm(input).hit,false);
assert.equal(session.warm({...input,referenceDateTime:'2026-12-02T00:00:00.000Z'}).hit,false);
assert.equal(session.warm(input).hit,false);
assert.equal(session.warm({...input,period:{...input.period,monthCount:2}}).hit,false);
assert.equal(session.warm(input).hit,false);
assert.equal(session.warm({...input,birth:{...birth,sexForTraditionalCalculation:'unspecified'}}).hit,false);
assert.equal(session.warm(input).hit,false);
const chapters=expertProductChapterRegistry().filter(c=>c.domain==='wealth').map(c=>c.id);
const selection={domains:EXPERT_DOMAIN_REGISTRY.map(d=>d.id),chapters,includeNatal:true,includeShinsal:true,product:{}};
function measure(prepared){
 const result=runExpertReading(prepareExpertReadingFromPerson(prepared),selection);
 return structural({result,snapshot:prepared.snapshot,chronology:prepared.chronology});
}
let t=performance.now();
const original=measure(prepareExpertCompatibilityPerson(personRef,birth,input.referenceDateTime,input.period));
const originalMs=performance.now()-t;
t=performance.now();
const reused=session.prepare(input);
assert.equal(reused.hit,true);
assert.equal(measure(reused.person),original,'Complete calculation or evidence changed after birth reuse');
const reuseMs=performance.now()-t;
session.clear();
assert.equal(session.warm(input).hit,false);
session.clear();
console.log('BIRTH_PREPARATION_REUSE_PARITY_PASS '+JSON.stringify({profile,warmMs,originalMs,reuseMs,peakRssKiB:process.resourceUsage().maxRSS}));
