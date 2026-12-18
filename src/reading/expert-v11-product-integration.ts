import {projectExpertReality,projectExpertRealityMonths} from './expert-reality-projection.js';
import {projectRealityEventTiming,selectRealityHighlights} from './expert-reality-event-timing.js';
import {isDeepStrictEqual} from 'node:util';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {EXPERT_CHAPTER_REGISTRY,runExpertReading,prepareExpertReadingFromPerson,type ExpertChapterId,type ExpertReadingSelection,type ExpertIntegratedReading,type ExpertReadingPanel,type PreparedExpertReading} from './expert-reading-registry.js';
import {TRACK1_CHAPTERS,reviewExpertV11ProductTrack1,type Track1Chapter,type Track1Context} from './expert-v11-product-track1-review.js';
import {reviewProductTrack2,reviewBothProductTrack2} from './expert-v11-product-track2-reading.js';
import {TRACK3_CHAPTERS,runExpertProductTrack3,track3Binding,type Track3Chapter,type Track3Selection} from './expert-v11-product-track3-relationship.js';
import {reviewTrack4Chapter,type Track4ChapterId} from './expert-v11-product-track4-reading.js';
import {runExpertV11ProductTrack5,type Track5ChapterId,type Track5Context} from './expert-v11-product-track5-academic.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';

const APPROVALS={
 'career.aptitude':{track:1,approval:'supported',limit:'전통 직업 기능의 실제 작용과 제약을 탐색합니다. 객관적 직업 능력이나 직업 배정을 확정하지 않습니다.'},
 'business.aptitude':{track:1,approval:'supported',limit:'주도·산출·자원화의 개별 실제 기능에 한정하며 사업 성공이나 전체 감당을 확정하지 않습니다.'},
 'wealth.invest':{track:1,approval:'bounded',limit:'재성 제어·자원 유지·강화·회복·제약에 한정합니다. 유효 보완 작용과 근 자체 손상의 미확보 양성 범위는 유보합니다. 투자 성과·수익률·매매 결정은 판단하지 않습니다.'},
 'career.change':{track:1,approval:'bounded',limit:'기존 역할 유지·제약 심화·신규 대안 형성에 한정합니다. 실제 기존 역할 기능의 완전한 소멸은 미검증이며 출처 종료를 역할 소멸로 해석하지 않습니다.'},
 'career.promotion':{track:2,approval:'bounded',limit:'확인된 국소 책임·지원·제약 및 근 작용에 한정합니다. 시간별 근 지원을 전문 기능 강화·형성이나 전체 복합 연쇄의 감당 및 성립으로 확대하지 않습니다.'},
 'business.expand':{track:2,approval:'bounded',limit:'확인된 국소 생산·자원·책임 기능과 근 작용에 한정합니다. 시간별 근 지원과 전체 전문 기능 강화·형성·복합 감당의 미검증 범위는 유보합니다.'},
 'romance.new':{track:3,approval:'supported',limit:'원국 대비 정확한 국소 기능 형성·노출만 관찰합니다. 실제 사람의 출현·만남 및 사건 시점을 확정하지 않습니다.'},
 'romance.develop':{track:3,approval:'bounded',limit:'확인된 동일 성궁 경로의 유지·강화·제약에 한정합니다. 동일 경로의 실제 회복 양성 미확인 범위는 유보합니다.'},
 'marriage.timing':{track:3,approval:'supported',limit:'성궁 직접 연결과 독립 장기 기능의 조건·동기간 공존을 구별합니다. 결혼 사건·날짜를 확정하지 않습니다.'},
 'marriage.conjugal':{track:3,approval:'bounded',limit:'혼인 특화 성궁 구조 및 검증된 방향별 제약에 한정합니다. 두 명식 간 방향별 확정 보완 양성 미확인 범위는 유보합니다.'},
 'business.partner':{track:3,approval:'supported',limit:'개별 역할 및 선언된 공동·별도 자원과 국소 양자 비교에 한정합니다. 실제 자원 이전·상대 행동·의존·성공을 확정하지 않습니다.'},
 'interpersonal.benefactor':{track:4,approval:'bounded',limit:'인성 실제 지원과 제약, 전통 귀인 표지를 구별합니다. 관인상생·구응 단독 성립 및 미확인 시간별 독립 지원 양성은 유보합니다.'},
 'interpersonal.support':{track:4,approval:'bounded',limit:'인성·비겁의 국소 지원·제약과 공존에 한정합니다. 관인상생·구응 단독 성립 및 미확인 시간별 독립 지원 양성은 유보합니다.'},
 'academic.admission':{track:5,approval:'supported',limit:'기존 학습 기반과 새 교육 단계의 요구 및 확인된 국소 장기 작용을 구별합니다. 진학·합격 사건은 확정하지 않습니다.'},
 'academic.major':{track:5,approval:'supported',limit:'독립 학문 활동별 전통 기능을 현대 탐색에 제한적으로 적용합니다. 객관적 능력 등급이나 전공 추천 순위를 확정하지 않습니다.'}
} as const satisfies Partial<Record<ExpertChapterId,{track:number;approval:'supported'|'bounded';limit:string}>>;
export const EXPERT_PRODUCT_APPROVALS=Object.freeze(APPROVALS);
type ApprovedId=keyof typeof APPROVALS;
type Approval=typeof APPROVALS[ApprovedId];
type Track2Id='career.promotion'|'business.expand';
type MeaningState='established'|'limited'|'mixed'|'not_established'|'withheld';
type Track1Result=ReturnType<typeof reviewExpertV11ProductTrack1>;
type Track2Result=ReturnType<typeof reviewProductTrack2>;
type Track3Run=ReturnType<typeof runExpertProductTrack3>;
type Track3Result=Track3Run['chapters'][number];
type Track4Result=ReturnType<typeof reviewTrack4Chapter>;
type Track5Result=ReturnType<typeof runExpertV11ProductTrack5>;
type Review={track:1;result:Track1Result}|{track:2;result:Track2Result}|{track:3;result:Track3Result}|{track:4;result:Track4Result}|{track:5;result:Track5Result};
type PairCatalog={personRef:string;snapshotId:string;calculationHash:string;evidenceCatalog:InterpretationClaim[];evidenceIndex:EvidenceIndexEntry[]};
export interface ExpertProductContext {
 track1?:Track1Context;
 track3?:Omit<Track3Selection,'chapters'>;
 track5?:Partial<Record<Track5ChapterId,Track5Context>>;
}
export interface ExpertProductIntegratedReading extends ExpertIntegratedReading {
 product:{
  engineVersion:'expert-v11-product-integration.1';
  chapterIds:ExpertChapterId[];
  reviews:Review[];
  approvals:{chapterId:ExpertChapterId;approval:'existing'|'supported'|'bounded';limit:string}[];
  partnerEvidence:PairCatalog|undefined;
  officialIssueAuthorized:false;
  eventPredictionAuthorized:false;
 };
}
export function expertProductChapterRegistry(){
 return EXPERT_CHAPTER_REGISTRY.filter(c=>c.id!=='romance.reunion').map(c=>{
  const approval=(APPROVALS as Partial<Record<ExpertChapterId,Approval>>)[c.id];
  return {...c,support:approval?'implemented' as const:c.support,limit:approval?.limit??c.limit,approval:approval?.approval??'existing' as const,track:approval?.track??null,
   supportReasons:approval?(approval.approval==='bounded'?['parent_approved_bounded_meaning']:[]):c.supportReasons,officialIssueAuthorized:false as const,productReleaseAuthorized:false as const};
 });
}
const label:Record<MeaningState,string>={established:'국소 작용 확인',limited:'제약 확인',mixed:'지원과 제약 공존',not_established:'해당 조건 불충족 또는 성립 미확인',withheld:'판단 유보'};
function aggregate(states:readonly MeaningState[]):MeaningState{
 const positive=states.includes('established')||states.includes('mixed'),negative=states.includes('limited')||states.includes('mixed');
 return positive&&negative?'mixed':negative?'limited':positive?'established':states.length&&states.every(s=>s==='not_established')?'not_established':'withheld';
}
const coverage=(state:MeaningState):ExpertReadingPanel['coverage']=>state==='withheld'?'withheld':state==='limited'||state==='mixed'?'partial':state==='established'?'clear':'bounded';
const eq=(a:readonly string[],b:readonly string[])=>isDeepStrictEqual(sortedUnique(a),sortedUnique(b));

class Evidence {
 readonly claims:Map<string,InterpretationClaim>;
 readonly indexes:Map<string,EvidenceIndexEntry>;
 readonly snapshotId:string;
 constructor(reading:Pick<ExpertIntegratedReading,'snapshotId'|'evidenceCatalog'|'evidenceIndex'>){
  this.snapshotId=reading.snapshotId;
  this.claims=new Map(reading.evidenceCatalog.map(c=>[c.claimId,c]));
  this.indexes=new Map(reading.evidenceIndex.map(i=>[i.claimId,i]));
  if(this.claims.size!==reading.evidenceCatalog.length||this.indexes.size!==reading.evidenceIndex.length)throw new Error('Duplicate expert evidence');
 }
 matches(c:InterpretationClaim|undefined,i:EvidenceIndexEntry|undefined){
  return !!c&&!!i&&c.claimId===i.claimId&&c.snapshotId===this.snapshotId&&eq(c.sourceRefs,i.sourceRefs)&&eq(c.factRefs,i.factRefs)&&eq(c.upstreamClaimRefs,i.upstreamClaimRefs)&&c.methodologyRef.id===i.methodologyRef.id&&c.methodologyRef.version===i.methodologyRef.version&&eq(c.ruleRefs.map(r=>r.ruleId+'@'+r.version),i.ruleRefs.map(r=>r.id+'@'+r.version));
 }
 valid(id:string){return this.matches(this.claims.get(id),this.indexes.get(id));}
 refs(ids:readonly string[],strict=true){
  const unique=sortedUnique(ids),present=unique.filter(id=>this.valid(id));
  if(strict&&present.length!==unique.length)throw new Error('Product evidence mismatch: '+unique.filter(id=>!present.includes(id)).join(','));
  return present;
 }
 add(c:InterpretationClaim,i:EvidenceIndexEntry){
  if(!this.matches(c,i))throw new Error('Invalid product claim/index: '+c.claimId);
  const existing=this.claims.get(c.claimId),index=this.indexes.get(c.claimId);
  if(existing||index){
   if((existing!==c&&!isDeepStrictEqual(existing,c))||(index!==i&&!isDeepStrictEqual(index,i)))throw new Error('Product evidence collision: '+c.claimId);
   return;
  }
  this.claims.set(c.claimId,c);this.indexes.set(i.claimId,i);
 }
}
type Adapted={state:MeaningState;paragraphs:readonly string[];claimIds:readonly string[];sources:readonly string[];recordRefs:readonly string[];detail?:readonly ExpertReadingPanel[]};
const pairSelectionHasDeclaration=(s:ExpertProductContext['track3'])=>!!s&&(!!s.pair||s.relationship!==undefined&&s.relationship!=='unspecified');
const confirmed=(s:MeaningState)=>s==='established'||s==='limited'||s==='mixed';
function track1(r:Track1Result,e:Evidence):Adapted{
 const state=aggregate(r.findings.map(f=>f.state));
 const ids=r.findings.flatMap(f=>e.refs(f.evidence.claimIds,confirmed(f.state)));
 return {state,paragraphs:r.paragraphs,claimIds:sortedUnique([r.originalClaimId,...ids]),sources:r.sourceRefs,recordRefs:sortedUnique(r.findings.filter(f=>confirmed(f.state)).flatMap(f=>f.evidence.recordRefs))};
}
function track2(r:Track2Result,e:Evidence):Adapted{
 const idx=new Map(r.original.evidence.indexes.map(i=>[i.claimId,i]));
 for(const c of r.original.evidence.claims){const i=idx.get(c.claimId);if(i)e.add(c,i);}
 const rows=[...r.functions,...r.pathRows,...r.independentPairs,...r.special,...r.temporalFunctions];
 const ids=rows.flatMap(x=>e.refs(x.claimIds,confirmed(x.state)));
 const verified=e.refs([r.original.claim.claimId]);
 if(r.relativeClaim&&r.relativeIndex){
  e.add(r.relativeClaim,r.relativeIndex);
  if(r.scopeValid){e.refs(r.relativeClaim.upstreamClaimRefs);verified.push(r.relativeClaim.claimId);}
 }
 return {state:r.meaningState,paragraphs:r.paragraphs,claimIds:sortedUnique([...verified,...ids]),sources:r.sourceIds,recordRefs:sortedUnique(r.temporalFunctions.filter(t=>confirmed(t.state)||t.rootEffect!=='withheld').flatMap(t=>t.recordRefs))};
}
function track3(r:Track3Result,e:Evidence,other:Evidence|undefined,partnerRef:string|undefined):Adapted{
 const detail:ExpertReadingPanel[]=[];
 const ownIds:string[]=[],records:string[]=[];
 for(const [n,f] of r.findings.entries()){
  const persons=new Map<string,{personRef:string;snapshotId:string;claimIds:string[];factPaths:string[]}>();
  for(const p of f.evidence){
   const own=p.personRef===r.personRef,source=own?e:p.personRef===partnerRef?other:undefined;
   if(!source||source.snapshotId!==p.snapshotId)throw new Error('Product relationship evidence subject mismatch');
   const ids=source.refs([...p.claimIds,...(p.researchClaimIds??[])]);
   const person=persons.get(p.personRef)??{personRef:p.personRef,snapshotId:p.snapshotId,claimIds:[],factPaths:[]};
   person.claimIds.push(...ids);person.factPaths.push(...p.factPaths);persons.set(p.personRef,person);
   if(own){ownIds.push(...ids);records.push(...p.recordRefs);}
  }
  if(persons.size>1){
   const refs=[...persons.values()].sort((a,b)=>Number(b.personRef===r.personRef)-Number(a.personRef===r.personRef)).map(p=>({...p,claimIds:sortedUnique(p.claimIds),factPaths:sortedUnique(p.factPaths)}));
   detail.push({id:r.chapterId+'.pair.'+n,title:'두 명식의 방향별 국소 비교',paragraphs:[label[f.state]+': '+f.meaning],claimIds:[],sourceRefs:[],coverage:coverage(f.state),pairEvidence:{sectionId:f.id,original:f,persons:refs,ruleIds:[],sourceRefs:f.sourceRefs}});
  }
 }
 const paragraphs=r.findings.map(f=>label[f.state]+': '+f.meaning);
 return {state:r.state,paragraphs,claimIds:sortedUnique([r.originalReviewClaimId,...ownIds]),sources:r.sourceRefs,recordRefs:sortedUnique(records),detail};
}
function track4(r:Track4Result,e:Evidence):Adapted{
 e.add(r.claim,r.index);e.refs(r.claim.upstreamClaimRefs);
 return {state:r.overall,paragraphs:r.paragraphs,claimIds:[r.claim.claimId],sources:r.sourceRefs,recordRefs:sortedUnique(Object.values(r.times).flatMap(t=>t.records.flatMap(x=>x.record.recordRefs)))};
}
function track5(r:Track5Result,e:Evidence):Adapted{
 return {state:r.state,paragraphs:r.paragraphs,claimIds:e.refs(r.claimIds),sources:r.sourceRefs,recordRefs:sortedUnique(r.temporal.filter(t=>t.valid).flatMap(t=>t.record.recordRefs))};
}

export function runExpertProductReading(prepared:PreparedExpertReading,selection:ExpertReadingSelection):ExpertProductIntegratedReading{
 const registry=expertProductChapterRegistry();
 if(registry.length!==34||registry.some(c=>c.support!=='implemented')||Object.keys(APPROVALS).length!==15)throw new Error('Invalid V1.1 product chapter registry');
 const {product,...legacySelection}=selection;
 const chapterIds=[...new Set(selection.chapters??[])];
 if(chapterIds.some(id=>!registry.some(c=>c.id===id)))throw new Error('Chapter is outside V1.1 product scope');
 const base=runExpertReading(prepared,legacySelection);
 const e=new Evidence(base);
 const context=product??{};
 const reviews:Review[]=[];
 const first=chapterIds.filter((id):id is Track1Chapter=>TRACK1_CHAPTERS.includes(id as Track1Chapter));
 for(const id of first)reviews.push({track:1,result:reviewExpertV11ProductTrack1(prepared,id,context.track1,base)});
 const second=chapterIds.filter((id):id is Track2Id=>id==='career.promotion'||id==='business.expand');
 if(second.length===2)for(const result of reviewBothProductTrack2(prepared))reviews.push({track:2,result});
 else for(const id of second)reviews.push({track:2,result:reviewProductTrack2(prepared,id)});
 const third=chapterIds.filter((id):id is Track3Chapter=>TRACK3_CHAPTERS.includes(id as Track3Chapter));
 let pair:Track3Run|undefined,partner:Evidence|undefined;
 if(third.length){
  let pairSelection:Track3Selection={...context.track3,chapters:third};
  const comparison=base.originals.comparison;
  // A request with neither a partner nor a relationship declaration is about
  // the subject alone; an explicitly requested comparison still needs both charts.
  if(!comparison&&!pairSelectionHasDeclaration(pairSelection)&&third.includes('romance.develop'))pairSelection={...pairSelection,mode:'singleChart'};
  if(comparison){
   const relation=comparison.relationshipContext;
   if(relation==='romantic_partner'||relation==='married_couple'){
    if(context.track3?.relationship&&context.track3.relationship!==relation)throw new Error('Conflicting relationship declarations');
    pairSelection={...pairSelection,relationship:relation};
    if(context.track3?.pair){
     const target=context.track3.pair.prepared.person;
     if(target.personRef!==comparison.target.personRef||target.snapshot.snapshotId!==comparison.target.snapshot.snapshotId||target.snapshot.calculationHash!==comparison.target.snapshot.calculationHash)throw new Error('Conflicting comparison target');
    }else{
     const other=prepareExpertReadingFromPerson(comparison.target);
     pairSelection={...pairSelection,relationship:relation,pair:{prepared:other,subject:track3Binding(prepared),target:track3Binding(other)}};
    }
   }
  }
  if(!pairSelection.pair&&!pairSelection.relationship)pairSelection={...pairSelection,mode:'singleChart'};
  pair=runExpertProductTrack3(prepared,pairSelection,base);
  if(pair.researchEvidence.subject)e.add(pair.researchEvidence.subject.claim,pair.researchEvidence.subject.index);
  if(pair.partnerOriginal){
   partner=new Evidence(pair.partnerOriginal);
   if(pair.researchEvidence.target)partner.add(pair.researchEvidence.target.claim,pair.researchEvidence.target.index);
  }
  for(const result of pair.chapters)reviews.push({track:3,result});
 }
 for(const id of chapterIds.filter((id):id is Track4ChapterId=>id==='interpersonal.benefactor'||id==='interpersonal.support'))reviews.push({track:4,result:reviewTrack4Chapter(prepared,id,base)});
 for(const id of chapterIds.filter((id):id is Track5ChapterId=>id==='academic.admission'||id==='academic.major')){
  const input={...(selection.academicPeriod?{period:selection.academicPeriod}:{}),...context.track5?.[id]};
  reviews.push({track:5,result:runExpertV11ProductTrack5(prepared,id,input)});
 }
 const byId=new Map(reviews.map(r=>[r.result.chapterId,r]));
 const chapters=base.chapters.map(p=>{
  const id=p.id as ExpertChapterId;
  const approval=(APPROVALS as Partial<Record<ExpertChapterId,Approval>>)[id];
  if(!approval)return p;
  const review=byId.get(id as ApprovedId);
  if(!review||review.track!==approval.track)throw new Error('Independent product chapter not executed: '+id);
  const r=review.result;
  if(r.personRef!==base.personRef||r.snapshotId!==base.snapshotId||r.calculationHash!==base.calculationHash||r.productReleaseAuthorized!==false||r.eventPredictionAuthorized!==false)throw new Error('Independent product result binding mismatch: '+id);
  const a=review.track===1?track1(review.result,e):review.track===2?track2(review.result,e):review.track===3?track3(review.result,e,partner,pair?.partnerOriginal?.personRef):review.track===4?track4(review.result,e):track5(review.result,e);
  if(!a.paragraphs.length)throw new Error('Independent product reading empty: '+id);
  const upstreamClaimRefs=e.refs([...p.claimIds,...a.claimIds]);
  if(!upstreamClaimRefs.length)throw new Error('Independent product reading has no original evidence: '+id);
  const factRefs=sortedUnique(upstreamClaimRefs.flatMap(ref=>e.claims.get(ref)!.factRefs));
  const sourceRefs=sortedUnique([...a.sources,...upstreamClaimRefs.flatMap(ref=>e.claims.get(ref)!.sourceRefs)]);
  const meaning=base.meaningReviews.find(m=>m.chapterId===id);
  const ownChartOnly=id==='romance.develop'&&!base.originals.comparison&&!pairSelectionHasDeclaration(context.track3);
  const ownProjection=ownChartOnly?projectExpertReality(prepared,p,meaning):p;
  // A specialist's lack of pair evidence does not erase a source-bound personal reading.
  const independentPersonal=ownChartOnly&&a.state==='withheld'&&ownProjection!==p;
  const blocked=p.coverage==='withheld'||a.state==='withheld'&&!independentPersonal;
  const state:MeaningState=blocked?'withheld':independentPersonal?'limited':a.state;
  // Approval scope and the strength of a verified finding are independent.
  // Keep the approval and its limits in the signed value without downgrading evidence.
  const shownCoverage:ExpertReadingPanel['coverage']=coverage(state);
  const withinScope=!blocked&&confirmed(state);
  const limit='지원 범위 및 해석 한계: '+approval.limit;
  // The research result remains the canonical evidence. Only the product
  // projection gets the editorial lead; its signed claim links to both sources.
  const editorial=withinScope&&!base.originals.comparison?(ownChartOnly?ownProjection:projectExpertReality(prepared,p,meaning)):p;
  const paragraphs=blocked?['이 주제는 이 명식과 기간만으로 방향을 짚을 수 없습니다.',limit]:editorial!==p?[...editorial.paragraphs,limit]:[label[state]+'.',...a.paragraphs,limit];
  const timedEvidence=!blocked&&confirmed(state)&&!base.originals.comparison&&meaning&&meaning.coverage!=='withheld';
  const timing=!timedEvidence?[]:selectRealityHighlights(projectRealityEventTiming(prepared,id.split('.')[0]!,meaning));
  // Carry the existing timing projection in the signed claim as data, never as model copy.
  const timingMonths=timedEvidence&&prepared.person.period?.monthCount===12
   ?projectExpertRealityMonths(prepared,[meaning]).map(({month,timing,annualTiming,highlight})=>({month,timing,annualTiming,highlight})):[];
  const value={chapterId:id,track:approval.track,approval:approval.approval,meaningState:state,scenarioRef:r.scenarioRef??null,paragraphs,timing,timingMonths,recordRefs:a.recordRefs,sourceRefs,officialIssueAuthorized:false,eventPredictionAuthorized:false};
  const claimId=contentId('expert_v11_product_integration',{personRef:base.personRef,snapshotId:base.snapshotId,calculationHash:base.calculationHash,value,upstreamClaimRefs,factRefs});
  const methodologyRef={id:'M-EXPERT-V11-PRODUCT-INTEGRATION',version:'1.1.0-research'};
  const ruleId='expert-v11-product-integration.'+id;
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:base.snapshotId,taxonomy:{tier:'T8',category:'chapter_meaning',subcategory:id},claimType:'EXPERT_V11_PRODUCT_INTEGRATION',subject:id,predicate:'approved_bounded_independent_meaning',value,methodologyRef,ruleRefs:[{ruleId,version:methodologyRef.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs,methodologyRef,ruleRefs:[{id:ruleId,version:methodologyRef.version}]};
  e.add(claim,index);
  return {id,title:p.title,paragraphs,claimIds:[claimId],sourceRefs,support:'implemented' as const,coverage:shownCoverage,...(a.detail?.length?{detail:a.detail}:{})};
 });
 const replacement=new Map(chapters.map(c=>[c.id,c]));
 const panels=base.panels.map(p=>replacement.get(p.id)??p);
 const partnerEvidence=partner&&pair?.partnerOriginal?{personRef:pair.partnerOriginal.personRef,snapshotId:pair.partnerOriginal.snapshotId,calculationHash:pair.partnerOriginal.calculationHash,evidenceCatalog:[...partner.claims.values()],evidenceIndex:[...partner.indexes.values()]}:undefined;
 return {...base,chapters,panels,evidenceCatalog:[...e.claims.values()],evidenceIndex:[...e.indexes.values()],product:{engineVersion:'expert-v11-product-integration.1',chapterIds,reviews,approvals:chapterIds.map(chapterId=>{const entry=registry.find(c=>c.id===chapterId)!;return {chapterId,approval:entry.approval,limit:entry.limit};}),partnerEvidence,officialIssueAuthorized:false,eventPredictionAuthorized:false}};
}
