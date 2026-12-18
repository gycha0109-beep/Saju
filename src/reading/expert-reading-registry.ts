import {projectExpertReality} from './expert-reality-projection.js';

import type {BirthInput} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {runInterpretation} from '../interpretation/interpretation-engine.js';
import {createGeneralNatalMultifactorRegistry} from '../research/general-natal-multifactor-candidate.js';
import {createCareerMultifactorResearchRegistry} from '../research/career-natal-multifactor-candidate.js';
import {createWealthNatalMultifactorRegistry} from '../research/wealth-natal-multifactor-candidate.js';
import {createBusinessNatalMultifactorRegistry} from '../research/business-natal-multifactor-candidate.js';
import {createRelationshipNatalMultifactorRegistry} from '../research/relationship-natal-multifactor-candidate.js';
import {buildGeneralNatalMultifactorReport} from '../preview/general-natal-multifactor-report.js';
import {buildCareerMultifactorResearchReport} from '../preview/career-natal-multifactor-report.js';
import {buildWealthNatalMultifactorReport} from '../preview/wealth-natal-multifactor-report.js';
import {buildBusinessNatalMultifactorReport} from '../preview/business-natal-multifactor-report.js';
import {buildRelationshipNatalMultifactorReport} from '../preview/relationship-natal-multifactor-report.js';
import {attachExpertDomainContext,type ExpertDomainContext} from './expert-domain-context.js';
import {EXPERT_SEVEN_CHAPTERS,runExpertSevenChapters,type ExpertSevenChapterResult} from './expert-seven-chapters.js';
import type {ExpertSevenChapterId,ChapterSupport} from '../research/expert-seven-chapter-rules.js';
import {HEALTH_CHAPTERS,executeExpertHealthChapters,type ExpertHealthChapter,type HealthChapterId} from './expert-health-domain.js';
import {runExpertAcademicChapters,evaluateAcademicStars,type AcademicChapter,type AcademicChapterId,type AcademicPeriod} from './expert-academic-final.js';
import {ACADEMIC_CHAPTER_CONTRACTS} from '../research/expert-academic-final-sources.js';
import {compareExpertCompatibilityPeople,prepareExpertCompatibilityPerson,type ExpertCompatibilityRequest} from './expert-compatibility-context.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import {CHAPTER_MEANING_PROFILES,CHAPTER_MEANING_SOURCES} from '../research/expert-chapter-meaning-sources.js';
import {reviewChapterMeaning,reviewReunionBoundary,type ChapterMeaningReview} from './expert-chapter-meaning.js';
import {runExpertProductReading,type ExpertProductContext,type ExpertProductIntegratedReading} from './expert-v11-product-integration.js';
export {runExpertProductReading,expertProductChapterRegistry} from './expert-v11-product-integration.js';
export type {ExpertProductContext,ExpertProductIntegratedReading} from './expert-v11-product-integration.js';

export const EXPERT_DOMAIN_REGISTRY=[
 {id:'wealth',title:'재물'},{id:'career',title:'직업'},{id:'business',title:'사업'},
 {id:'romance',title:'연애'},{id:'interpersonal',title:'인간관계'},
 {id:'marriage',title:'결혼·배우자'},{id:'family',title:'가족·육친'},
 {id:'health',title:'건강'},{id:'academic',title:'학업·시험'}
] as const;
export type ExpertDomainId=typeof EXPERT_DOMAIN_REGISTRY[number]['id'];
type HealthId=Exclude<HealthChapterId,'basic'>;
type AcademicId=Exclude<AcademicChapterId,'basic'>;
export type ExpertChapterId=ExpertSevenChapterId| `health.${HealthId}` | `academic.${AcademicId}`;
type Provider='seven'|'health'|'academic';
interface ChapterEntry{
 id:ExpertChapterId;domain:ExpertDomainId;title:string;purpose:string;support:ChapterSupport;
 provider:Provider;nativeId:ExpertSevenChapterId|HealthId|AcademicId;requiredInputs:readonly string[];
 optionalInputs:readonly string[];limit:string;supportReasons:readonly string[];
}
const sevenReasons=(id:ExpertSevenChapterId,support:ChapterSupport)=>support==='implemented'?[]:
 id==='romance.reunion'?['direct_event_meaning_unavailable','two_person_comparison_required','actual_relationship_history_required']:
 ['modern_application_only','direct_event_or_trait_meaning_unavailable',...(['romance.develop','business.partner','marriage.conjugal'].includes(id)?['two_person_comparison_for_relationship_context']:[])];
const healthIds=['historical','balance','time'] as const;
const academicIds=['learning','exam','admission','major'] as const;
export const EXPERT_CHAPTER_PREVIOUS_REGISTRY:readonly ChapterEntry[]=Object.freeze([
 ...EXPERT_SEVEN_CHAPTERS.map(s=>({id:s.id,domain:s.domain,title:s.title,purpose:s.purpose,support:s.support,provider:'seven' as const,nativeId:s.id,requiredInputs:['snapshot','context'],optionalInputs:['chronology'],limit:s.limit,supportReasons:sevenReasons(s.id,s.support)})),
 ...healthIds.map(id=>({id:('health.'+id) as `health.${HealthId}`,domain:'health' as const,title:HEALTH_CHAPTERS[id].title,purpose:HEALTH_CHAPTERS[id].purpose,support:'implemented' as const,provider:'health' as const,nativeId:id,requiredInputs:['snapshot','assessment'],optionalInputs:id==='time'?['chronology']:[],limit:'전통적 구조만 해석하며 의학적 체질·진단·질병 예측을 산출하지 않습니다.',supportReasons:[]})),
 ...academicIds.map(id=>({id:('academic.'+id) as `academic.${AcademicId}`,domain:'academic' as const,title:ACADEMIC_CHAPTER_CONTRACTS[id].title,purpose:ACADEMIC_CHAPTER_CONTRACTS[id].purpose,support:'partial' as const,provider:'academic' as const,nativeId:id,requiredInputs:['snapshot','assessment','context'],optionalInputs:['chronology','period'],limit:'전통 구조의 조건부 학업 응용이며 지능·적성의 측정, 합격·진학·성취 결과를 보장하지 않습니다.',supportReasons:['modern_application_only','direct_event_or_trait_meaning_unavailable']}))
]);
/** Historical native contracts remain unchanged. Current support follows the independent topic review. */
export const EXPERT_CHAPTER_REGISTRY:readonly ChapterEntry[]=Object.freeze(EXPERT_CHAPTER_PREVIOUS_REGISTRY.map(c=>{
 const profile=CHAPTER_MEANING_PROFILES[c.id];
 return profile?{...c,support:profile.reviewSupport,limit:profile.remaining,supportReasons:profile.reviewSupport==='implemented'?[]:['topic_semantics_incomplete',...profile.deficits.filter(n=>n===2||n===4||n===6||n===8).map(n=>'remaining_deficit_'+n)]}:c;
}));
export const EXPERT_SHINSAL_REGISTRY=[
 {id:'horse',title:'역마',support:'conditional_meaning',provider:'existing_domain'},
 {id:'canopy',title:'화개',support:'conditional_meaning',provider:'existing_domain'},
 {id:'peach',title:'함지',support:'calculation_candidate_only',provider:'existing_domain'},
 {id:'wenchang',title:'문창',support:'calculation_candidate_only',provider:'academic'},
 {id:'school',title:'학당',support:'calculation_candidate_only',provider:'academic'}
] as const;
export const EXPERT_COMPATIBILITY_REGISTRY={id:'compatibility',title:'전문가형 궁합',scope:'two_person_research_only',requires:['two distinct person refs','two original births','shared referenceDateTime','declared relationship context','period if requested'],productReleaseAuthorized:false} as const;
const registries={general:createGeneralNatalMultifactorRegistry(),career:createCareerMultifactorResearchRegistry(),wealth:createWealthNatalMultifactorRegistry(),business:createBusinessNatalMultifactorRegistry(),relationship:createRelationshipNatalMultifactorRegistry()};
type Person=ReturnType<typeof prepareExpertCompatibilityPerson>;
type Period=NonNullable<ExpertCompatibilityRequest['period']>;
/** The existing authorized calculator, natal and chronology engines are executed once per prepared person. */
export function prepareExpertReading(personRef:string,birth:BirthInput,referenceDateTime:string,period?:Period){
 return prepareExpertReadingFromPerson(prepareExpertCompatibilityPerson(personRef,birth,referenceDateTime,period));
}
export function prepareExpertReadingFromPerson(person:Person){
 const {snapshot,assessment,chronology}=person;
 const now=new Date(person.referenceDateTime);
 const general=runInterpretation(snapshot,registries.general,{now}),career=runInterpretation(snapshot,registries.career,{now}),wealth=runInterpretation(snapshot,registries.wealth,{now}),business=runInterpretation(snapshot,registries.business,{now}),relationship=runInterpretation(snapshot,registries.relationship,{now});
 const executions={general,career,wealth,business,relationship};
 const reports={general:buildGeneralNatalMultifactorReport(snapshot,general,registries.general),career:buildCareerMultifactorResearchReport(snapshot,career,registries.career),wealth:buildWealthNatalMultifactorReport(snapshot,wealth,registries.wealth),business:buildBusinessNatalMultifactorReport(snapshot,business,registries.business),relationship:buildRelationshipNatalMultifactorReport(snapshot,relationship,registries.relationship)};
 const context=attachExpertDomainContext(snapshot,reports,executions,assessment,chronology);
 return {person,reports,context};
}
export type PreparedExpertReading=ReturnType<typeof prepareExpertReading>;
export type ExpertCompatibilityResult=ReturnType<typeof compareExpertCompatibilityPeople>;
export type ExpertReadingSelection={
 domains?:readonly ExpertDomainId[];chapters?:readonly ExpertChapterId[];includeNatal?:boolean;includeShinsal?:boolean;academicPeriod?:AcademicPeriod;
 product?:ExpertProductContext;
 // Internal research request only; not a purchase, consent token, signed result, or issue authorization.
 comparison?:{target:Person;request:ExpertCompatibilityRequest}|{result:ExpertCompatibilityResult};
};
type PanelCoverage='clear'|'bounded'|'partial'|'withheld'|'unsupported';
export interface ExpertReadingPanel{
 id:string;title:string;paragraphs:readonly string[];claimIds:readonly string[];sourceRefs:readonly string[];
 coverage:PanelCoverage;support?:ChapterSupport;detail?:readonly ExpertReadingPanel[];
 pairEvidence?:{sectionId:string;original:unknown;persons:readonly {personRef:string;snapshotId:string;claimIds:readonly string[];factPaths:readonly string[]}[];ruleIds:readonly string[];sourceRefs:readonly string[]};
}
type EvidenceBundle={claims:InterpretationClaim[];index:EvidenceIndexEntry[]};
const scope=(p:ExpertReadingPanel)=>p.paragraphs.length?p:{...p,paragraphs:['해당 구조를 설명할 근거가 부족하여 판독을 유보합니다.'],coverage:'withheld' as const};
const linked=(id:string,title:string,p:{paragraphs:readonly string[];claim:InterpretationClaim;unresolvedUpstreamIds?:readonly string[]},coverage:PanelCoverage='bounded'):ExpertReadingPanel=>scope({id,title,paragraphs:p.paragraphs,claimIds:[p.claim.claimId],sourceRefs:p.claim.sourceRefs,coverage:p.unresolvedUpstreamIds?.length?'withheld':coverage});
const label=(id:ExpertDomainId)=>EXPERT_DOMAIN_REGISTRY.find(x=>x.id===id)!.title;
const normalize=(s:string):PanelCoverage=>s==='bounded_structure'?'bounded':s==='conditional_structure'?'partial':'withheld';
function basicSeven(context:ExpertDomainContext,id:Exclude<ExpertDomainId,'health'|'academic'>):ExpertReadingPanel{
 const title=label(id);
 const kin=context.kin.filter(k=>id==='marriage'?k.rule.role==='spouse':id==='family'?k.rule.role!=='spouse':false);
 const meaning=context.kinMeaning.filter(k=>kin.some(x=>x.rule.role===k.role));
 let detail:ExpertReadingPanel[];
 if(id==='romance')detail=[linked(id+'.structure','전통 관계 구조',context.romance,'partial'),linked(id+'.application','관계의 조건부 응용',context.romanceExtension,'partial'),linked(id+'.limits','친밀한 교류의 적용 한계',context.romanceScope,'partial')];
 else if(id==='interpersonal')detail=[linked(id+'.structure','일반 인간관계의 교류와 조정',context.humanReading,normalize(context.humanReading.coverage)),...context.supplements.filter(s=>s.domain==='relationship').map(s=>linked(id+'.meaning','교류와 조정의 실제 의미',s,normalize(context.humanReading.coverage)))];
 else if(id==='marriage'||id==='family')detail=[...kin.map(k=>linked(id+'.'+k.rule.role,k.rule.label,k,k.coverage==='bounded_structure'?'bounded':k.coverage==='conditional_structure'?'partial':'withheld')),...meaning.map(k=>linked(id+'.meaning.'+k.role,k.title,k,normalize(kin.find(x=>x.rule.role===k.role)!.coverage)))];
 else {
   const d=context.domains.find(d=>d.domain===id)!;
   detail=[linked(id+'.structure','핵심 구조',d.synthesis,normalize(d.synthesis.coverage)),...context.supplements.filter(s=>s.domain===id).map(s=>linked(id+'.meaning','작용과 성립 조건',s,normalize(d.synthesis.coverage)))];
 }
 const coverage=detail.every(p=>p.coverage==='withheld')?'withheld':detail.some(p=>p.coverage!=='bounded')?'partial':'bounded';
 return {id,title,paragraphs:[],claimIds:sortedUnique(detail.flatMap(p=>p.claimIds)),sourceRefs:sortedUnique(detail.flatMap(p=>p.sourceRefs)),coverage,detail};
}
function healthPanel(id:string,r:ExpertHealthChapter,missingTime:boolean,bundle:EvidenceBundle):ExpertReadingPanel{
 const detail=r.scenarios.map((s,i)=>{
   bundle.claims.push(...s.upstreamClaims,...s.paragraphs.map(p=>p.claim));
   bundle.index.push(...s.upstreamEvidence,...s.paragraphs.map(p=>p.index));
   return scope({id:id+'.scenario.'+(i+1),title:r.scenarios.length===1?r.contract.title:'명식 후보 '+(i+1),paragraphs:s.paragraphs.map(p=>p.text),claimIds:s.paragraphs.map(p=>p.claim.claimId),sourceRefs:sortedUnique(s.paragraphs.flatMap(p=>p.claim.sourceRefs)),coverage:missingTime?'withheld':s.holds.length?'partial':'bounded'});
 });
 return {id,title:r.contract.title,paragraphs:[],claimIds:sortedUnique(detail.flatMap(p=>p.claimIds)),sourceRefs:sortedUnique(detail.flatMap(p=>p.sourceRefs)),coverage:missingTime?'withheld':detail.some(p=>p.coverage!=='bounded')?'partial':'bounded',detail};
}
function academicPanel(id:string,r:AcademicChapter,bundle:EvidenceBundle):ExpertReadingPanel{
 bundle.claims.push(r.claim);bundle.index.push(r.index);
 return scope({id,title:r.contract.title,paragraphs:r.paragraphs,claimIds:[r.claim.claimId],sourceRefs:r.claim.sourceRefs,coverage:r.unresolved.length?'withheld':'partial'});
}
function sevenPanel(r:ExpertSevenChapterResult,bundle:EvidenceBundle):ExpertReadingPanel{
 bundle.claims.push(r.claim);bundle.index.push(r.index);
 return scope({id:r.chapterId,title:r.title,paragraphs:r.paragraphs,claimIds:[r.claim.claimId],sourceRefs:r.claim.sourceRefs,coverage:r.coverage as PanelCoverage,support:r.support});
}
function validatePrepared(p:PreparedExpertReading){
 const {person,context}=p;
 const {snapshot,assessment,chronology}=person;
 if(snapshot.snapshotId!==assessment.snapshotId||snapshot.calculationHash!==assessment.calculationHash||snapshot.snapshotId!==context.snapshotId||snapshot.calculationHash!==context.calculationHash||
   chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash||chronology.scenarios.some(c=>!context.evidenceCatalog.some(x=>x.claimId===c.claim.claimId)&&assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined)))throw new Error('Prepared expert evidence mismatch');
}
const relationshipContract=(domain:ExpertDomainId)=>domain==='romance'?'romance':domain==='marriage'?'marriage_spouse':domain==='interpersonal'?'interpersonal':domain==='business'?'business_partnership':undefined;
function comparisonPanel(r:ExpertCompatibilityResult,id:string,domain?:ExpertDomainId):ExpertReadingPanel{
 const contract=domain?r.chapterContracts.find(c=>c.chapter===relationshipContract(domain)):undefined;
 if(domain&&(!contract||contract.status==='unsupported')){
   return {id,title:'두 명식 비교 · 지원 범위',paragraphs:['이 관계 유형에 해당 챕터의 두 명식 의미를 적용하지 않습니다. 실제 관계 결과는 유보합니다.'],claimIds:[],sourceRefs:[],coverage:'withheld'};
 }
 const ids=domain==='marriage'?(contract?.status==='position_only'?['natal','limits']:['natal','core','temporal','limits']):domain==='romance'?['core','direction','complement','tension','temporal','limits']:domain==='interpersonal'?['direction']:undefined;
 // For general interpersonal use only directional classification, not adopted marital prose.
 const sections=r.sections.filter(s=>!ids||ids.includes(s.id));
 const persons=[r.subject,r.target];
 const detail:ExpertReadingPanel[]=sections.map(s=>{
   const refs=persons.map((p,i)=>{
     const own=(values:readonly string[])=>sortedUnique(values.filter(x=>p.assessment.evidenceIndex[x]||p.chronology?.scenarios.some(c=>c.upstreamEvidence.some(e=>e.claimId===x)||c.index.claimId===x)));
     const center=s.id==='natal'?r.centers[i]!.flatMap(x=>x.claims):[];
     const directions=s.id==='direction'?r.directionalContexts[i]!.anchorContexts.flatMap(x=>[x.scenarioClaimId,...x.requirements.map(y=>y.claimId)]):[];
     const requirements=s.id==='complement'||s.id==='tension'?r.requirements.filter(x=>s.id==='complement'?x.candidate.direction==='favorable':x.candidate.direction!=='favorable'):[];
     const method= requirements.filter(x=>x.anchorPersonRef===p.personRef).flatMap(x=>[x.scenarioClaimId,x.methodClaimId]);
     const local= requirements.filter(x=>x.otherPersonRef===p.personRef).flatMap(x=>x.otherLocalEvidence.flatMap(y=>y.observations.map(z=>z.claimId)));
     const time=s.id==='temporal'?r.relatedTimeComparisons.flatMap(t=>{
       const side=i===0?t.subject:t.target;
       return [side.scenarioClaimId,...side.records.flatMap(z=>z.availableClaimIds),...side.changes.flatMap(z=>z.claimIds.filter(k=>side.availableClaimIds.includes(k)))];
     }):[];
     const facts=s.id==='direction'?['pillars.day.value.stem']:s.id==='core'?r.direct.map(x=>(i===0?x.subject:x.target).factPath):s.id==='natal'?['pillars.year','pillars.month','pillars.day','pillars.hour',...r.spouseContexts[i]!.starObservations.map(x=>x.factPath)]:[];
     return {personRef:p.personRef,snapshotId:p.snapshot.snapshotId,claimIds:own([...center,...directions,...method,...local,...time]),factPaths:sortedUnique(facts)};
   });
   const structural='structural'in s.evidence?s.evidence.structural:[];
   const rules='rules'in s.evidence?s.evidence.rules:[];
   const sources=sortedUnique([...structural.flatMap(x=>x.sourceIds),...rules.flatMap(x=>x.calculationSourceIds)]);
   return {id:id+'.'+s.id,title:s.title,paragraphs:s.paragraphs,claimIds:[],sourceRefs:[],coverage:'partial',pairEvidence:{sectionId:s.id,original:s.evidence,persons:refs,ruleIds:sortedUnique(rules.map(x=>x.ruleId)),sourceRefs:sources}};
 });
 if(domain==='interpersonal')detail.push({id:id+'.limits',title:'일반 인간관계 적용 한계',paragraphs:['방향별 십신의 계산 분류와 개인 원국 조건만 비교합니다. 혼인·부부 문헌 의미는 일반 인간관계로 전이하지 않습니다. 실제 협력이나 타인의 의도를 판단하지 않습니다.'],claimIds:[],sourceRefs:[],coverage:'partial'});
 return {id,title:domain?'두 명식의 관계 구조 참고':'전문가형 궁합',paragraphs:domain?['선언된 관계 유형의 기존 구조 비교에 한정합니다. 실제 감정·성사·재회·관계 변화의 예측이 아닙니다.']:[],claimIds:[],sourceRefs:[],coverage:'partial',detail};
}function getComparison(p:PreparedExpertReading,s:ExpertReadingSelection){
 if(!s.comparison)return undefined;
 const r='result'in s.comparison?s.comparison.result:compareExpertCompatibilityPeople(p.person,s.comparison.target,s.comparison.request);
 if(r.subject.personRef!==p.person.personRef||r.subject.snapshot.snapshotId!==p.person.snapshot.snapshotId||r.subject.snapshot.calculationHash!==p.person.snapshot.calculationHash||r.subject.referenceDateTime!==p.person.referenceDateTime||
    r.subject.chronology?.scenarios.map(x=>x.claim.claimId).join('|')!==p.person.chronology?.scenarios.map(x=>x.claim.claimId).join('|')||r.target.personRef===r.subject.personRef||r.target.snapshot.snapshotId!==r.target.assessment.snapshotId||r.target.snapshot.calculationHash!==r.target.assessment.calculationHash||r.maySell||r.mayPublish||r.mayPersist||r.mayGrantOfficialAuthority||!r.researchOnly)throw new Error('Comparison subject or research scope mismatch');
 return r;
}
export interface ExpertIntegratedReading {
 version:'expert-reading-integration-v1';personRef:string;snapshotId:string;calculationHash:string;
 domains:ExpertReadingPanel[];chapters:ExpertReadingPanel[];natal:ExpertReadingPanel|undefined;shinsal:ExpertReadingPanel|undefined;panels:ExpertReadingPanel[];
 originals:{seven:ExpertSevenChapterResult[];health:ExpertHealthChapter[];academic:AcademicChapter[];comparison:ExpertCompatibilityResult|undefined;academicStars:ReturnType<typeof evaluateAcademicStars>|undefined};
 evidenceCatalog:InterpretationClaim[];evidenceIndex:EvidenceIndexEntry[];
 meaningReviews:ChapterMeaningReview[];reunionBoundary:ReturnType<typeof reviewReunionBoundary>|undefined;
 researchOnly:true;productReleaseAuthorized:false;maySell:false;compatibilityEvidenceSeparated:true;
}
const legacyOwners=new WeakMap<ExpertIntegratedReading,PreparedExpertReading>();
/** Reuse a verified reading made for the same prepared object, without recalculating native chapters. */
export function reuseExpertResearchReading(prepared:PreparedExpertReading,chapters:readonly ExpertChapterId[],original?:ExpertIntegratedReading):ExpertIntegratedReading{
 if(!original)return runExpertReading(prepared,{chapters});
 if(legacyOwners.get(original)!==prepared||chapters.some(id=>!original.chapters.some(c=>c.id===id)))throw new Error('Invalid reusable expert research reading');
 return original;
}
export function runExpertReading(prepared:PreparedExpertReading,selection:ExpertReadingSelection&{product:ExpertProductContext}):ExpertProductIntegratedReading;
export function runExpertReading(prepared:PreparedExpertReading,selection:ExpertReadingSelection):ExpertIntegratedReading;
export function runExpertReading(prepared:PreparedExpertReading,selection:ExpertReadingSelection):ExpertIntegratedReading{
 if(selection.product!==undefined)return runExpertProductReading(prepared,selection);
 validatePrepared(prepared);
 const {person,context}=prepared,{snapshot,assessment,chronology}=person;
 const domainIds=[...new Set(selection.domains??[])],chapterIds=[...new Set(selection.chapters??[])];
 if(domainIds.some(id=>!EXPERT_DOMAIN_REGISTRY.some(d=>d.id===id)))throw new Error('Unknown expert domain');
 const selected=chapterIds.map(id=>{const d=EXPERT_CHAPTER_REGISTRY.find(c=>c.id===id);if(!d)throw new Error('Unknown expert chapter: '+id);return d;});
 const bundle:EvidenceBundle={claims:[...context.evidenceCatalog],index:[...context.evidenceIndex]};
 const sevenIds=selected.filter(c=>c.provider==='seven').map(c=>c.nativeId as ExpertSevenChapterId);
 const seven=sevenIds.length?runExpertSevenChapters({snapshot,context,...(chronology?{chronology}:{})},sevenIds):[];
 const health=executeExpertHealthChapters([...(domainIds.includes('health')?['basic' as const]:[]),...selected.filter(c=>c.provider==='health').map(c=>c.nativeId as HealthId)],snapshot,assessment,chronology);
 const academic=runExpertAcademicChapters({snapshot,context,assessment,...(chronology?{chronology}:{}),...(selection.academicPeriod?{period:selection.academicPeriod}:{})},[...(domainIds.includes('academic')?['basic' as const]:[]),...selected.filter(c=>c.provider==='academic').map(c=>c.nativeId as AcademicId)]);
 const healthById=new Map(health.map(r=>[r.chapterId,healthPanel('health.'+r.chapterId,r,r.chapterId==='time'&&!chronology,bundle)]));
 const academicById=new Map(academic.map(r=>[r.chapterId,academicPanel(r.chapterId,r,bundle)]));
 const sevenById=new Map(seven.map(r=>[r.chapterId,sevenPanel(r,bundle)]));
 const domains=domainIds.map(id=>id==='health'?{...healthById.get('basic')!,id,title:label(id)}:id==='academic'?{...academicById.get('academic.basic')!,id,title:label(id)}:basicSeven(context,id));
 const comparison=getComparison(prepared,selection);
 const meaningReviews:ChapterMeaningReview[]=[];
 const reunionBoundary=chapterIds.includes('romance.reunion')?reviewReunionBoundary(prepared,comparison):undefined;
 const chapters=selected.map(s=>{
   const p=s.provider==='health'?healthById.get(s.nativeId as HealthId)!:s.provider==='academic'?academicById.get(s.id)!:sevenById.get(s.id)!;
   const compareAllowed=comparison&&relationshipContract(s.domain)&&s.id!=='business.partner'&&s.id!=='interpersonal.benefactor'&&s.id!=='romance.new';
   const secondary=compareAllowed?comparisonPanel(comparison,s.id+'.comparison',s.domain):undefined;
   const additions:ExpertReadingPanel[]=[];
   const starId=s.id==='career.change'?'horse':s.id==='career.aptitude'?'canopy':undefined;
   const star=context.researchShinsal.rules.find(r=>r.rule.id===starId);
   if(star&&(star.hits.length||star.temporal.length)){
     const positions:Readonly<Record<string,string>>={year:'연주',month:'월주',day:'일주',hour:'시주'};
     const times:Readonly<Record<string,string>>={dayun:'대운',annual:'세운',monthly:'월운'};
     additions.push({id:s.id+'.shinsal',title:star.rule.label+'의 문헌 한정 보조 관찰',paragraphs:[...star.hits.map(h=>positions[h.slot]+' '+h.target+': '+h.meaning),...star.temporal.map(t=>times[t.kind]+' '+t.pillar+' '+t.intervals.map(x=>x.start+'~'+x.endExclusive).join(', ')+'. '+t.meaning),'위치의 기존 실효와 신살 의미는 별개이며 직업 적성이나 이직 성사를 확정하지 않습니다.'],claimIds:[star.claim.claimId],sourceRefs:star.claim.sourceRefs,coverage:'partial'});
   }
   if(s.id==='marriage.spouse'){
     const k=context.kin.find(k=>k.rule.role==='spouse')!;
     const known=k.palaceFunctions.filter(f=>f.localPaths.some(x=>x.state==='effective'||x.state==='damaged'||x.state==='conditional')||f.strength.some(x=>x.state==='effective'||x.state==='restricted'));
     additions.push({id:s.id+'.palace',title:'배우자성과 별개인 일지 궁위의 기능',paragraphs:[known.length?'일지 지장간의 개별 작용: '+known.map(f=>f.occurrence.stem+' '+f.occurrence.tenGod+' — '+(f.localPaths.some(x=>x.state==='effective')||f.strength.some(x=>x.state==='effective')?'유효 경로 확인':'유효 경로 미확정')+(f.localPaths.some(x=>x.state==='damaged'||x.state==='conditional')||f.strength.some(x=>x.state==='restricted')?', 제한 또는 조건부 경로도 확인':'')).join('; ')+'.':'일지 궁위의 독립 실제 기능은 미확정입니다.','배우자성 배정과 궁위의 관찰은 별개입니다. 본인의 원국 기능을 배우자의 실제 성향이나 혼인 결과로 해석하지 않습니다.'],claimIds:[k.claim.claimId],sourceRefs:k.claim.sourceRefs,coverage:known.length?'partial':'withheld'});
   }
   if(secondary)additions.push(secondary);
   const native=seven.find(r=>r.chapterId===s.id)??academic.find(r=>r.chapterId===s.id);
   const review=native?reviewChapterMeaning(prepared,native,bundle.claims,bundle.index):undefined;
   if(review){
     meaningReviews.push(review);bundle.claims.push(review.claim);bundle.index.push(review.index);
     // Use the chapter-specific synthesis as the lead interpretation, not a copied basic-domain paragraph.
     // Native evidence and original claims remain traceable in the structured result.
     const presented=projectExpertReality(prepared,{...p,coverage:p.coverage==='withheld'||review.coverage==='withheld'?'withheld':review.coverage as PanelCoverage,paragraphs:p.coverage==='withheld'?p.paragraphs:review.paragraphs,claimIds:[review.claim.claimId]},review,comparison?'pair':'singleChart');
      return {...presented,support:s.support,
       claimIds:sortedUnique([...p.claimIds,review.claim.claimId]),sourceRefs:sortedUnique([...p.sourceRefs,...review.claim.sourceRefs]),
       detail:[...(p.detail??[]),{id:s.id+'.native',title:'기존 독립 챕터의 적용 조건 및 상세 근거',paragraphs:p.paragraphs,claimIds:p.claimIds,sourceRefs:p.sourceRefs,coverage:p.coverage},...additions]};
   }
   if(s.id==='romance.reunion'&&reunionBoundary){
     const catalog=new Map(bundle.claims.map(c=>[c.claimId,c])),indexes=new Set(bundle.index.map(x=>x.claimId));
     const ids=reunionBoundary.claimIds.filter(id=>catalog.has(id)&&indexes.has(id)&&catalog.get(id)!.snapshotId===snapshot.snapshotId);
     const resolved=ids.length===reunionBoundary.claimIds.length;
     const sourceRefs=sortedUnique([CHAPTER_MEANING_SOURCES[4].sourceId,...ids.flatMap(id=>catalog.get(id)!.sourceRefs)]);
     const factRefs=sortedUnique([...reunionBoundary.factRefs,...ids.flatMap(id=>catalog.get(id)!.factRefs)]);
     const value={support:'unsupported',reason:reunionBoundary.reason,recovery:resolved?reunionBoundary.recovery:[],sequences:resolved?reunionBoundary.sequences:[],sourceEnds:resolved?reunionBoundary.sourceEnds:[],episodes:resolved?reunionBoundary.episodes:[],historyRequired:true,actualReunionAuthorized:false,researchOnly:true,productReleaseAuthorized:false};
     const claimId=contentId('expert_reunion_research_boundary',{snapshotId:snapshot.snapshotId,value,ids,sourceRefs,factRefs});
     const methodologyRef={id:'M-EXPERT-REUNION-BOUNDARY',version:'1.0.0-research'};
     const ruleId='expert-reunion-boundary.reference';
     const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier:'T8',category:'romance',subcategory:'reunion_research_boundary'},claimType:'EXPERT_REUNION_RESEARCH_BOUNDARY',subject:s.id,predicate:'unsupported_topic_reference',value,methodologyRef,ruleRefs:[{ruleId,version:methodologyRef.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:ids,state:'active'};
     bundle.claims.push(claim);bundle.index.push({claimId,sourceRefs,factRefs,upstreamClaimRefs:ids,methodologyRef,ruleRefs:[{id:ruleId,version:methodologyRef.version}]});
     return {...p,support:s.support,coverage:'unsupported' as const,paragraphs:resolved?reunionBoundary.paragraphs:['재회는 미지원이며 관련 원본 근거 일부가 미해결입니다.'],claimIds:sortedUnique([...p.claimIds,claimId]),sourceRefs,...(additions.length?{detail:additions}:{})};
   }
   return {...p,support:s.support,...(additions.length?{detail:[...(p.detail??[]),...additions]}:{})};
 });
 const general=context.domains.find(d=>d.domain==='general')!;
 const natal=selection.includeNatal?{id:'natal',title:'공통 원국 구조',paragraphs:[],claimIds:[general.synthesis.claim.claimId,...context.supplements.filter(s=>s.domain==='general').map(s=>s.claim.claimId)],sourceRefs:general.synthesis.claim.sourceRefs,coverage:normalize(general.synthesis.coverage),detail:[linked('natal.structure','원국 종합 통변',general.synthesis,normalize(general.synthesis.coverage)),...context.supplements.filter(s=>s.domain==='general').map(s=>linked('natal.meaning','원국의 의미와 적용 조건',s,normalize(general.synthesis.coverage)))]}:undefined;
 const academicStars=selection.includeShinsal?(academic.find(r=>r.researchEvidence.stars)?.researchEvidence.stars??evaluateAcademicStars(snapshot,assessment)):undefined;
 const starClaims:InterpretationClaim[]=[];
 if(academicStars){
   const emit=(id:string,value:unknown,upstream:readonly string[],sources:readonly string[])=>{
     const claims=new Map(bundle.claims.map(c=>[c.claimId,c])),index=new Set(bundle.index.map(e=>e.claimId));
     const resolved=sortedUnique(upstream.filter(k=>claims.has(k)&&index.has(k)));
     const missing=sortedUnique(upstream.filter(k=>!resolved.includes(k)));
     const payload={candidate:value,missingUpstreamIds:missing,meaningState:'calculation_candidate_only',researchOnly:true,productReleaseAuthorized:false};
     const sourceRefs=sortedUnique([...sources,...resolved.flatMap(k=>claims.get(k)!.sourceRefs)]);
     const factRefs=sortedUnique([...academicStars.factRefs,...resolved.flatMap(k=>claims.get(k)!.factRefs)]);
     const claimId=contentId('expert_academic_star_candidate',{snapshotId:snapshot.snapshotId,id,payload,sourceRefs,factRefs,resolved});
     const methodologyRef={id:'M-EXPERT-SHINSAL-RESEARCH-INTEGRATION',version:'1.0.0-research'};
     const ruleId='expert-shinsal-reference.'+id;
     const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,taxonomy:{tier:'T7',category:'shinsal',subcategory:id},claimType:'EXPERT_ACADEMIC_STAR_CANDIDATE_REFERENCE',subject:id,predicate:'source_bounded_calculation_candidate',value:payload,methodologyRef,ruleRefs:[{ruleId,version:methodologyRef.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:resolved,state:'active'};
     bundle.claims.push(claim);bundle.index.push({claimId,sourceRefs,factRefs,upstreamClaimRefs:resolved,methodologyRef,ruleRefs:[{id:ruleId,version:methodologyRef.version}]});starClaims.push(claim);
   };
   emit('wenchang',academicStars.wenchang,academicStars.wenchang.flatMap(w=>w.hits.flatMap(h=>h.claimIds)),academicStars.wenchang.map(w=>w.sourceId));
   emit('school',academicStars.school,academicStars.school.hits.flatMap(h=>h.claimIds),[academicStars.school.sourceId]);
 }
 const shinsal=selection.includeShinsal?{id:'shinsal',title:'신살 · 문헌 한정 연구',paragraphs:['역마·화개는 원국 조건과 연결한 보조 관찰, 함지·문창·학당은 계산 후보에 한정합니다. 기존 원국 판정이나 공식 권한을 변경하지 않습니다.',...context.researchShinsal.paragraphs,...context.xianchiWitness.paragraphs,...(academicStars?.paragraphs??[])],claimIds:sortedUnique([...context.researchShinsal.rules.map(r=>r.claim.claimId),context.xianchiWitness.claim.claimId,...starClaims.map(c=>c.claimId)]),sourceRefs:sortedUnique([...context.researchShinsal.rules.flatMap(r=>r.claim.sourceRefs),...context.xianchiWitness.claim.sourceRefs,...(academicStars?.wenchang.map(w=>w.sourceId)??[]),...(academicStars?[academicStars.school.sourceId]:[])]),coverage:'partial' as const}:undefined;
 const present=(p:ExpertReadingPanel)=>p.paragraphs[0]?.startsWith('[결론] ')?p:projectExpertReality(prepared,p,undefined,comparison?'pair':'singleChart');
 const shownDomains=domains.map(present),shownChapters=chapters.map(present);
 const panels=[...(natal?[natal]:[]),...shownDomains,...shownChapters,...(shinsal?[shinsal]:[]),...(comparison?[comparisonPanel(comparison,'compatibility')]:[])];
 const claims=new Map(bundle.claims.map(c=>[c.claimId,c])),index=new Map(bundle.index.map(e=>[e.claimId,e]));
 const panelIds=(p:ExpertReadingPanel):string[]=>[...p.claimIds,...(p.detail??[]).flatMap(panelIds)];
 const referenced=sortedUnique(panels.flatMap(panelIds));
 const unresolved=referenced.filter(id=>!claims.has(id)||!index.has(id));
 if(unresolved.length)throw new Error('Integrated panel evidence missing: '+unresolved.join(','));
 const result:ExpertIntegratedReading={version:'expert-reading-integration-v1' as const,personRef:person.personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,domains:shownDomains,chapters:shownChapters,natal,shinsal,panels,
   originals:{seven,health,academic,comparison,academicStars},meaningReviews,reunionBoundary,evidenceCatalog:[...claims.values()],evidenceIndex:[...index.values()],
   researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const,compatibilityEvidenceSeparated:true as const};
 legacyOwners.set(result,prepared);
 return result;
}
