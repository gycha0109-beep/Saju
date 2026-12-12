import {createHash,generateKeyPairSync,sign,verify,createPublicKey} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {Buffer} from 'node:buffer';
import {performance} from 'node:perf_hooks';
import process from 'node:process';
import console from 'node:console';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {EXPERT_DOMAIN_REGISTRY,expertProductChapterRegistry,prepareExpertReading,runExpertReading} from '../dist/reading/expert-reading-registry.js';
import {prepareExpertCompatibilityPerson} from '../dist/reading/expert-compatibility-context.js';

const VERSION='myeongha-expert-v11-synthetic-handoff-v1';
const SIGNATURE_DOMAIN='myeongha/saju/expert-v11/synthetic-handoff/v1\0';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const canonical=value=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const hash=value=>sha(canonical(value));
const unique=values=>[...new Set(values)].sort();
const sectionIds=['domain-judgment','natal-structure','strengths-constraints','interactions','dayun-changes','period-flows','practical-guidance'];
const registry=()=>expertProductChapterRegistry().map(({id,domain,title,approval,limit,requiredInputs,optionalInputs})=>({id,domain,title,approval,limit,requiredInputs,optionalInputs}));
const authorityHash=()=>hash({version:VERSION,domains:EXPERT_DOMAIN_REGISTRY,chapters:registry(),officialIssueAuthorized:false});

/** Exact graph representation of the native JS output, retaining sharing and undefined.
 * Not a legacy production JSON body or legacy production hash. */
export function buildNativeGraph(value){
 const seen=new WeakMap(),nodes=[];
 function encode(v){
  if(v===undefined)return ['undefined'];
  if(v===null||typeof v==='string'||typeof v==='boolean')return ['scalar',v];
  if(typeof v==='number')return ['number',Object.is(v,-0)?'-0':String(v)];
  if(typeof v!=='object')throw new TypeError('Unsupported native graph value');
  if(seen.has(v))return ['ref',seen.get(v)];
  const id=nodes.length;seen.set(v,id);nodes.push(null);
  if(Array.isArray(v))nodes[id]=['array',Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)?encode(v[i]):['hole'])];
  else if(v instanceof Date)nodes[id]=['date',v.toISOString()];
  else if(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null)nodes[id]=['object',Object.keys(v).sort().map(k=>[k,encode(v[k])])];
  else throw new TypeError('Unsupported native graph object '+v.constructor?.name);
  return ['ref',id];
 }
 const root=encode(value);
 return {version:'native-object-graph-v1',root,nodes};
}
export function encodeNativeGraph(value){
 return Buffer.from(JSON.stringify(buildNativeGraph(value)));
}

function bindings(person,role,revisionId){
 return {role,personRef:person.personRef,birthRevisionId:revisionId,snapshotId:person.snapshot.snapshotId,calculationHash:person.snapshot.calculationHash,birthTimeKnown:person.birth.time.known,referenceDateTime:person.referenceDateTime};
}
function catalog(personRef,snapshotId,claims,indexes){
 const c=new Map(claims.map(x=>[x.claimId,x])),i=new Map(indexes.map(x=>[x.claimId,x]));
 if(c.size!==claims.length||i.size!==indexes.length)throw new Error('Duplicate source evidence');
 function link(id){
  const claim=c.get(id),index=i.get(id);
  if(!claim||!index||claim.snapshotId!==snapshotId||['sourceRefs','factRefs','upstreamClaimRefs'].some(k=>hash(unique(claim[k]))!==hash(unique(index[k]))))return null;
  return {personRef,snapshotId,claimId:id};
 }
 return {link,metadata:claims.map((claim,n)=>({claimId:claim.claimId,claimType:claim.claimType,snapshotId:claim.snapshotId,scenarioRef:claim.scenarioRef??null,subject:claim.subject,predicate:claim.predicate,state:claim.state,polarity:claim.polarity??null,methodology:claim.methodologyRef,ruleRefs:claim.ruleRefs,sourceRefs:claim.sourceRefs,factRefs:claim.factRefs,upstreamClaimRefs:claim.upstreamClaimRefs,unresolvedUpstreamClaimRefs:claim.upstreamClaimRefs.filter(id=>!link(id)),nativeClaimIndex:n,indexVerified:!!link(claim.claimId)}))};
}
function project(r,p,target,request,serviceDetails=false){
 const own=catalog(r.personRef,r.snapshotId,r.evidenceCatalog,r.evidenceIndex);
 const pe=r.product.partnerEvidence;
 const other=pe?catalog(pe.personRef,pe.snapshotId,pe.evidenceCatalog,pe.evidenceIndex):null;
 const charts=[bindings(p.person,'subject',request.subject.birthRevisionId),...(target?[bindings(target,'target',request.target.birthRevisionId)]:[])];
 const unit=(panel)=>{
  const claimRefs=panel.claimIds.map(id=>own.link(id)).filter(Boolean);
  const unresolvedClaimRefs=panel.claimIds.filter(id=>!own.link(id));
  const pair=panel.pairEvidence?.persons.map(person=>{
   const cat=person.personRef===r.personRef&&person.snapshotId===r.snapshotId?own:pe&&person.personRef===pe.personRef&&person.snapshotId===pe.snapshotId?other:null;
   return {personRef:person.personRef,snapshotId:person.snapshotId,factPaths:person.factPaths,claimRefs:person.claimIds.map(id=>cat?.link(id)).filter(Boolean),unresolvedClaimRefs:person.claimIds.filter(id=>!cat?.link(id))};
  })??[];
  return {id:panel.id,title:panel.title,paragraphs:panel.paragraphs,coverage:panel.coverage,state:unresolvedClaimRefs.length||pair.some(x=>x.unresolvedClaimRefs.length)?'withheld':panel.coverage==='bounded'?'bounded':panel.coverage==='partial'?'conditional_or_conflicted':'withheld',claimRefs,unresolvedClaimRefs,sourceRefs:panel.sourceRefs,pairEvidence:pair,children:(panel.detail??[]).map(unit),officialSupport:'unapproved'};
 };
 const domains=r.domains.map(unit),chapters=r.chapters.map(panel=>({...unit(panel),approval:r.product.approvals.find(x=>x.chapterId===panel.id),meaningState:r.evidenceCatalog.find(c=>c.claimId===panel.claimIds[0]&&c.claimType==='EXPERT_V11_PRODUCT_INTEGRATION')?.value?.meaningState??null}));
 const natal=r.natal?unit(r.natal):null;
 // No invented chapter-to-section meaning. Missing official section bindings stay withheld.
 const basicSections=domains.map(domain=>({domainId:domain.id,sections:sectionIds.map(id=>({id,state:id==='domain-judgment'?'research_candidate':id==='natal-structure'&&natal?'research_context_only':'withheld',unitRefs:id==='domain-judgment'?[domain.id]:id==='natal-structure'&&natal?[natal.id]:[],officialSupport:'unapproved'}))}));
 const periods=[p.person,...(target?[target]:[])].map(person=>({personRef:person.personRef,snapshotId:person.snapshot.snapshotId,requestedPeriod:person.period??null,scenarios:person.chronology?.scenarios.map(s=>({scenarioRef:s.claim.scenarioRef??null,chronologyClaimId:s.claim.claimId,frames:[...s.frames,...s.parentFrames].map(f=>({frameId:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,eligible:f.eligible,dayunKnown:f.dayunKnown,finalClaimId:f.finalClaimId,methodClaimIds:f.methodClaimIds,holdReasons:f.holdReasons,records:f.records.map(x=>({key:x.key,state:x.state,certainty:x.certainty,conditions:x.conditions,recordRefs:x.recordRefs,claimIds:x.claimIds}))}))}))??[]}));
 if(serviceDetails)for(const [i,person] of [p.person,...(target?[target]:[])].entries()){
  periods[i].requestedInterval=person.chronology.request;
  for(const [j,s] of person.chronology.scenarios.entries()){
   const out=periods[i].scenarios[j];
   out.primaryCount=s.frames.length;
   out.frames.forEach((f,k)=>{f.records=[...s.frames,...s.parentFrames][k].records});
   out.series={transitions:s.transitions,episodes:s.episodes,periodSummaries:s.periodSummaries,trajectories:s.trajectories,coverageHolds:s.coverageHolds,overlays:s.overlays,calendarEvidence:s.calendarEvidence,currentFrameId:s.currentFrameId,unresolvedUpstreamClaimIds:s.unresolvedUpstreamClaimIds};
  }
 }

 return {version:VERSION,engineVersion:r.product.engineVersion,authorityHash:authorityHash(),charts,relationshipContext:request.target?.relationshipContext??null,registry:registry(),domains,chapters,natal,compatibility:r.panels.filter(x=>x.id==='compatibility').map(unit),basicSections,periods,evidence:{subject:own.metadata,target:other?.metadata??[]},constraints:{researchOnly:true,officialIssueAuthorized:false,maySell:false,productReleaseAuthorized:false,mayGenerateNewMeaning:false}};
}
function validateRequest(request){
 if(request.mode!=='synthetic_validation'||!/^synthetic-[a-z0-9-]+$/.test(request.requestId)||!/^synthetic-[a-z0-9-]+$/.test(request.subject?.personRef)||!/^synthetic-[a-z0-9-]+$/.test(request.subject?.birthRevisionId)||!Number.isInteger(request.period?.monthCount)||request.period.monthCount<1||request.period.monthCount>1||request.target&&(!/^synthetic-[a-z0-9-]+$/.test(request.target.personRef)||!/^synthetic-[a-z0-9-]+$/.test(request.target.birthRevisionId)||request.target.personRef===request.subject.personRef||request.target.birthRevisionId===request.subject.birthRevisionId))throw new Error('Only isolated one-month synthetic validation is admitted');
 if(!Array.isArray(request.chapters)||!request.chapters.length||new Set(request.chapters).size!==request.chapters.length||request.chapters.some(id=>!registry().some(c=>c.id===id)))throw new Error('Invalid product selection');
}
export function executeSyntheticHandoff(request,{issuer,audience,keyId,engineCommit,signingKey}){
 validateRequest(request);
 if(!/^[a-f0-9]{40}$/.test(engineCommit)||!issuer||!audience||!keyId||signingKey.type!=='private'||signingKey.asymmetricKeyType!=='ed25519')throw new Error('Invalid synthetic signing configuration');
 const {raw,readerSource,engineVersion}=executeUnsignedExpertSource(request);
 const payload={version:VERSION,issuer,audience,keyId,engineCommit,engineVersion,authorityHash:authorityHash(),requestId:request.requestId,requestHash:hash(request),nativeGraphHash:sha(raw),readerSourceHash:hash(readerSource),evidenceHash:hash(readerSource.evidence),officialIssueAuthorized:false,maySell:false};
 const signature=sign(null,Buffer.from(SIGNATURE_DOMAIN+hash(payload)),signingKey).toString('base64url');
 return {raw,envelope:{payload,signature,readerSource}};
}
// Internal unsigned source construction; not an issuance authority.
export function executeUnsignedExpertSource(request,{archiveEncoder=encodeNativeGraph,serviceDetails=false,observe=()=>{},requestedDomainsOnly=false}={}){
 // Explicit research candidate only; existing signed delivery callers keep the full-domain contract.
 if(requestedDomainsOnly&&(!serviceDetails||!Array.isArray(request.domains)||!request.domains.length||request.target||new Set(request.domains).size!==request.domains.length||request.domains.some(id=>!EXPERT_DOMAIN_REGISTRY.some(d=>d.id===id))||!request.chapters.every(id=>request.domains.includes(registry().find(c=>c.id===id)?.domain))))throw Error('Invalid single-person requested domain candidate');
 const started=performance.now();
 const p=prepareExpertReading(request.subject.personRef,request.subject.birth,request.referenceDateTime,request.period);
 observe("subject-prepared");
 const target=request.target?prepareExpertCompatibilityPerson(request.target.personRef,request.target.birth,request.referenceDateTime,request.period):undefined;
 const comparison=target?{target,request:{requestId:request.requestId,subjectPersonRef:request.subject.personRef,targetPersonRef:target.personRef,referenceDateTime:request.referenceDateTime,period:request.period,relationshipContext:request.target.relationshipContext}}:undefined;
 observe("target-prepared");
 const prepared=performance.now();
 const r=runExpertReading(p,{chapters:request.chapters,domains:requestedDomainsOnly?EXPERT_DOMAIN_REGISTRY.filter(d=>request.domains.includes(d.id)).map(d=>d.id):EXPERT_DOMAIN_REGISTRY.map(x=>x.id),includeNatal:true,includeShinsal:true,...(comparison?{comparison}:{}),product:{}});
 if(!r.researchOnly||r.productReleaseAuthorized||r.maySell||r.product.officialIssueAuthorized)throw new Error('Unexpected product authority');
 observe("interpreted");
 const interpreted=performance.now();
 const raw=archiveEncoder({response:r,subjectSnapshot:p.person.snapshot,targetSnapshot:target?.snapshot,subjectChronology:p.person.chronology,targetChronology:target?.chronology});
 observe("archive-encoded");
 const readerSource=project(r,p,target,request,serviceDetails);
 observe("evidence-projected");
 return {raw,readerSource,engineVersion:r.product.engineVersion,metrics:{prepareMs:prepared-started,interpretMs:interpreted-prepared,archiveMs:performance.now()-interpreted}};
}
export function verifySourceStructure(source,request,{requestedDomainsOnly=false}={}){
 if(requestedDomainsOnly&&(!Array.isArray(request.domains)||!request.domains.length||request.target||new Set(request.domains).size!==request.domains.length||request.domains.some(id=>!EXPERT_DOMAIN_REGISTRY.some(d=>d.id===id))||!request.chapters.every(id=>request.domains.includes(registry().find(c=>c.id===id)?.domain))))return false;
 const expectedDomains=EXPERT_DOMAIN_REGISTRY.filter(d=>!requestedDomainsOnly||request.domains.includes(d.id)).map(d=>d.id);
 const expectedCharts=[request.subject,...(request.target?[request.target]:[])];
 if(source.authorityHash!==authorityHash()||hash(source.registry)!==hash(registry())||source.charts.length!==expectedCharts.length||source.relationshipContext!==(request.target?.relationshipContext??null)||source.domains.map(d=>d.id).join('|')!==expectedDomains.join('|')||source.chapters.map(c=>c.id).join('|')!==request.chapters.join('|'))return false;
 const persons=new Map();
 for(const [i,chart] of source.charts.entries()){
  const expected=expectedCharts[i],rows=i===0?source.evidence.subject:source.evidence.target;
  if(chart.role!==(i===0?'subject':'target')||chart.personRef!==expected.personRef||chart.birthRevisionId!==expected.birthRevisionId||chart.birthTimeKnown!==expected.birth.time.known||chart.referenceDateTime!==request.referenceDateTime||!chart.snapshotId||!chart.calculationHash)return false;
  const ids=new Map(rows.map(c=>[c.claimId,c]));
  if(ids.size!==rows.length||rows.some((c,n)=>c.snapshotId!==chart.snapshotId||c.nativeClaimIndex!==n||c.indexVerified!==true||c.unresolvedUpstreamClaimRefs.length!==0||c.upstreamClaimRefs.some(id=>!ids.has(id))))return false;
  persons.set(chart.personRef,{chart,ids});
 }
 if(!request.target&&source.evidence.target.length!==0)return false;
 const validRef=(ref,personRef)=>{const entry=persons.get(personRef);return !!entry&&ref.personRef===personRef&&ref.snapshotId===entry.chart.snapshotId&&entry.ids.has(ref.claimId);};
 const unitIds=new Set();
 function validUnit(unit){
  unitIds.add(unit.id);
  return unit.officialSupport==='unapproved'&&unit.claimRefs.every(ref=>validRef(ref,request.subject.personRef))&&(!unit.unresolvedClaimRefs.length||unit.state==='withheld')&&unit.pairEvidence.every(p=>persons.get(p.personRef)?.chart.snapshotId===p.snapshotId&&p.claimRefs.every(ref=>validRef(ref,p.personRef))&&(!p.unresolvedClaimRefs.length||unit.state==='withheld'))&&unit.children.every(validUnit);
 }
 if(![...source.domains,...source.chapters,...source.compatibility,...(source.natal?[source.natal]:[])].every(validUnit))return false;
 if(source.chapters.some(c=>hash(c.approval)!==hash((({id,approval,limit})=>({chapterId:id,approval,limit}))(registry().find(x=>x.id===c.id)))))return false;
 return source.basicSections.length===source.domains.length&&source.basicSections.every((d,i)=>d.domainId===source.domains[i].id&&d.sections.map(s=>s.id).join('|')===sectionIds.join('|')&&d.sections.every(s=>s.officialSupport==='unapproved'&&s.unitRefs.every(id=>unitIds.has(id))&&(s.state!=='withheld'||s.unitRefs.length===0)));
}

export function verifySyntheticHandoff(envelope,raw,expectedRequest,trust){
 try{
  validateRequest(expectedRequest);
  const {payload,signature,readerSource}=envelope;
  if(payload.version!==VERSION||readerSource.version!==VERSION||payload.issuer!==trust.issuer||payload.audience!==trust.audience||payload.keyId!==trust.keyId||payload.engineCommit!==trust.engineCommit||payload.authorityHash!==authorityHash()||payload.engineVersion!==readerSource.engineVersion||payload.requestId!==expectedRequest.requestId||payload.requestHash!==hash(expectedRequest)||payload.nativeGraphHash!==sha(raw)||payload.readerSourceHash!==hash(readerSource)||payload.evidenceHash!==hash(readerSource.evidence)||payload.officialIssueAuthorized!==false||payload.maySell!==false||readerSource.constraints.officialIssueAuthorized!==false||readerSource.constraints.productReleaseAuthorized!==false||readerSource.constraints.maySell!==false||trust.verificationKey.type!=='public'||trust.verificationKey.asymmetricKeyType!=='ed25519')return false;
  return verify(null,Buffer.from(SIGNATURE_DOMAIN+hash(payload)),trust.verificationKey,Buffer.from(signature,'base64url'))&&verifySourceStructure(readerSource,expectedRequest);
 }catch{return false;}
}
function assert(ok,message){if(!ok)throw new Error(message);}
export function sampleRequest(pair=true){
 return {mode:'synthetic_validation',requestId:'synthetic-v11-handoff-pair',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:1986,month:2},monthCount:1},subject:{personRef:'synthetic-first',birthRevisionId:'synthetic-revision-first',birth:{calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'}},...(pair?{target:{personRef:'synthetic-second',birthRevisionId:'synthetic-revision-second',relationshipContext:'romantic_partner',birth:{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'}}}:{}),chapters:registry().map(c=>c.id)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode='generate',out='.cache/product-integration-20261203/handoff',engineCommit='']=process.argv.slice(2);
 if(mode==='replay'){
  const request=JSON.parse(readFileSync(out+'/request.json','utf8')),envelope=JSON.parse(readFileSync(out+'/envelope.json','utf8')),trust={...JSON.parse(readFileSync(out+'/trust.json','utf8')),verificationKey:createPublicKey(readFileSync(out+'/verification-public.pem'))};
  assert(verifySyntheticHandoff(envelope,readFileSync(out+'/native-graph.json'),request,trust),'Archive replay failed');console.log('SYNTHETIC ARCHIVE REPLAY PASS');
 }else{
  const request=sampleRequest(),keys=generateKeyPairSync('ed25519'),config={issuer:'saju-engine-synthetic',audience:'myeongha-adapter-synthetic',keyId:'synthetic-ephemeral',engineCommit};
  const trust={...config,verificationKey:keys.publicKey};
  const {raw,envelope}=executeSyntheticHandoff(request,{...config,signingKey:keys.privateKey});
  const verifyIt=(e=envelope,b=raw,q=request,t=trust)=>verifySyntheticHandoff(e,b,q,t);
  const badKey=generateKeyPairSync('ed25519').publicKey;
  const checks={valid:verifyIt(),wrongKey:!verifyIt(envelope,raw,request,{...trust,verificationKey:badKey}),wrongIssuer:!verifyIt(envelope,raw,request,{...trust,issuer:'other'}),wrongAudience:!verifyIt(envelope,raw,request,{...trust,audience:'other'}),wrongKeyId:!verifyIt(envelope,raw,request,{...trust,keyId:'other'}),wrongCommit:!verifyIt(envelope,raw,request,{...trust,engineCommit:'0'.repeat(40)}),tamperedSignature:!verifyIt({...envelope,signature:'A'.repeat(86)}),tamperedRaw:!verifyIt(envelope,Buffer.concat([raw,Buffer.from(' ')])),tamperedSource:!verifyIt({...envelope,readerSource:{...envelope.readerSource,chapters:[]}}),wrongRevision:!verifyIt(envelope,raw,{...request,subject:{...request.subject,birthRevisionId:'synthetic-other'}}),wrongPeriod:!verifyIt(envelope,raw,{...request,period:{...request.period,startMonth:{year:1987,month:2}}}),swappedPersons:!verifyIt(envelope,raw,{...request,subject:request.target,target:{...request.subject,relationshipContext:'romantic_partner'}}),differentRequest:!verifyIt(envelope,raw,{...request,requestId:'synthetic-other-request'})};
  assert(Object.values(checks).every(Boolean),'Signature binding checks failed');
  assert(envelope.readerSource.domains.length===9&&envelope.readerSource.chapters.length===34&&envelope.readerSource.charts.length===2,'Unexpected sample scope');
  mkdirSync(out,{recursive:true});writeFileSync(out+'/request.json',JSON.stringify(request,null,2));writeFileSync(out+'/envelope.json',JSON.stringify(envelope));writeFileSync(out+'/native-graph.json',raw);writeFileSync(out+'/trust.json',JSON.stringify(config,null,2));writeFileSync(out+'/verification-public.pem',keys.publicKey.export({type:'spki',format:'pem'}));
  const summary={checks,domains:9,chapters:34,bounded:envelope.readerSource.registry.filter(x=>x.approval==='bounded').length,charts:2,rawBytes:raw.length,sourceBytes:Buffer.byteLength(JSON.stringify(envelope.readerSource)),nativeGraphHash:envelope.payload.nativeGraphHash,readerSourceHash:envelope.payload.readerSourceHash,evidenceHash:envelope.payload.evidenceHash,officialIssueAuthorized:false,maySell:false,engineCommit};
  writeFileSync(out+'/summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
 }
}
