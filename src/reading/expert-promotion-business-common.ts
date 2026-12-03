import type {InterpretationClaim,EvidenceIndexEntry,SourceReference} from '../contracts/interpretation.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import {runExpertSevenChapter} from './expert-seven-chapters.js';
import {reviewExpertCompoundJudgment} from './expert-v11-compound-judgment.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';

export type SpecialistChapterId='career.promotion'|'business.expand';
export type SpecialistNative=ReturnType<typeof runExpertSevenChapter>;
export type SpecialistFunction=SpecialistNative['functions'][number];
export type SpecialistCompound=ReturnType<typeof reviewExpertCompoundJudgment>['scenarios'][number];
export type SpecialistCompoundReview=ReturnType<typeof reviewExpertCompoundJudgment>;
export type SpecialistCoverage='bounded_structure'|'partial_structure'|'withheld';
const METHOD={id:'M-EXPERT-PROMOTION-BUSINESS-SPECIALIST',version:'1.1.0-research'} as const;
const same=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));

export function isVisibleStemFunction(f:SpecialistFunction){
 return f.keys.some(k=>k.split(':')[1]==='visible_stem')||f.factPath.startsWith('pillars.');
}
export function isHiddenStemFunction(f:SpecialistFunction){
 return f.keys.some(k=>k.split(':')[1]==='hidden_stem')||f.factPath.startsWith('derivedFacts.hiddenStems.');
}
export function functionRecordRefs(native:SpecialistNative,keys:readonly string[]){
 const selected=new Set(keys);
 return sortedUnique(native.time.independent.flatMap(f=>f.records.filter(r=>selected.has(r.key)).flatMap(r=>r.recordRefs)));
}
export function validSpecialistClaimIds(context:SpecialistContext,ids:readonly string[]){
 const valid=new Set(context.validClaimIds);
 return sortedUnique([context.native.claim.claimId,...(context.compound?[context.compound.claim.claimId]:[]),...ids.filter(id=>valid.has(id))]);
}

function sourceValid(claim:InterpretationClaim|undefined,index:EvidenceIndexEntry|undefined,p:PreparedExpertReading){
 return !!claim&&!!index&&claim.state==='active'&&claim.snapshotId===p.person.snapshot.snapshotId&&claim.sourceRefs.length>0&&same(claim.sourceRefs,index.sourceRefs)&&same(claim.factRefs,index.factRefs)&&same(claim.upstreamClaimRefs,index.upstreamClaimRefs)&&claim.methodologyRef.id===index.methodologyRef.id&&claim.methodologyRef.version===index.methodologyRef.version&&same(claim.ruleRefs.map(r=>r.ruleId+'@'+r.version),index.ruleRefs.map(r=>r.id+'@'+r.version));
}

export interface SpecialistContext {
 chapterId:SpecialistChapterId;
 native:SpecialistNative;
 compound?:SpecialistCompound;
 compoundReview:SpecialistCompoundReview;
 originalClaims:readonly InterpretationClaim[];
 originalIndexes:readonly EvidenceIndexEntry[];
 missingUpstreamIds:readonly string[];
 holds:readonly string[];
 validClaimIds:readonly string[];
}

export function prepareSpecialistContext(p:PreparedExpertReading,chapterId:SpecialistChapterId,compoundReview=reviewExpertCompoundJudgment(p)):SpecialistContext{
 const native=runExpertSevenChapter({snapshot:p.person.snapshot,context:p.context,...(p.person.chronology?{chronology:p.person.chronology}:{})},chapterId);
 const compound=compoundReview.scenarios.length===1?compoundReview.scenarios[0]:undefined;
 const catalog=new Map(p.context.evidenceCatalog.map(c=>[c.claimId,c]));
 const indexMap=new Map(p.context.evidenceIndex.map(e=>[e.claimId,e]));
 const duplicateIds=new Set<string>(),seenClaims=new Set<string>(),seenIndexes=new Set<string>();
 for(const c of p.context.evidenceCatalog){if(seenClaims.has(c.claimId))duplicateIds.add(c.claimId);seenClaims.add(c.claimId);}
 for(const e of p.context.evidenceIndex){if(seenIndexes.has(e.claimId))duplicateIds.add(e.claimId);seenIndexes.add(e.claimId);}
 const valid=(id:string)=>!duplicateIds.has(id)&&sourceValid(catalog.get(id),indexMap.get(id),p);
 const requested=sortedUnique([...native.claim.upstreamClaimRefs,...(compound?.claim.upstreamClaimRefs??[])]);
 const missing=sortedUnique([...native.missingUpstreamIds,...requested.filter(id=>!valid(id))]);
 const holds=[...(compound?[]:['compound_scenario_not_unique']),...(sourceValid(native.claim,native.index,p)?[]:['native_claim_index_mismatch']),...(compound&&sourceValid(compound.claim,compound.index,p)?[]:compound?['compound_claim_index_mismatch']:[]),...(native.coverage==='withheld'?['native_chapter_coverage_withheld']:[]),...(missing.length?['upstream_claim_or_evidence_missing']:[]),...(duplicateIds.size?['duplicate_original_claim_or_index_id']:[])];
 const originalClaims=requested.filter(valid).flatMap(id=>catalog.get(id)??[]);
 const originalIndexes=requested.filter(valid).flatMap(id=>indexMap.get(id)??[]);
 return {chapterId,native,...(compound?{compound}:{}),compoundReview,originalClaims,originalIndexes,missingUpstreamIds:missing,holds:sortedUnique(holds),validClaimIds:requested.filter(valid)};
}

export interface SpecialistClaimInput {
 p:PreparedExpertReading;
 context:SpecialistContext;
 sources:readonly SourceReference[];
 facts:readonly string[];
 value:Record<string,unknown>;
}

export function buildSpecialistClaim(input:SpecialistClaimInput){
 const {p,context,sources,facts}=input;
 const upstreamClaims=[context.native.claim,...(context.compound?[context.compound.claim]:[])];
 const upstreamIndexes=[context.native.index,...(context.compound?[context.compound.index]:[])];
 const upstreamClaimRefs=sortedUnique(upstreamClaims.map(c=>c.claimId));
 const sourceRefs=sortedUnique([...sources.map(s=>s.sourceId),...upstreamClaims.flatMap(c=>c.sourceRefs)]);
 const factRefs=sortedUnique([...facts,...upstreamClaims.flatMap(c=>c.factRefs)]);
 const value={...input.value,chapterId:context.chapterId,upstreamClaimRefs,missingUpstreamIds:context.missingUpstreamIds,holdCodes:context.holds,researchOnly:true as const,productReleaseAuthorized:false as const,eventPredictionAuthorized:false as const};
 const claimId=contentId('expert_promotion_business_specialist',{snapshotId:p.person.snapshot.snapshotId,calculationHash:p.person.snapshot.calculationHash,value,sourceRefs,factRefs});
 const ruleId='expert-promotion-business-specialist.'+context.chapterId+'.v1';
 const category=context.chapterId==='career.promotion'?'career':'business';
 const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:p.person.snapshot.snapshotId,taxonomy:{tier:'T8',category,subcategory:context.chapterId},claimType:'EXPERT_SPECIALIST_CHAPTER_REVIEW',subject:context.chapterId,predicate:'source_bounded_responsibility_or_expansion_structure',value,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
 const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
 const claims=[...context.originalClaims,...upstreamClaims,claim];
 const indexes=[...context.originalIndexes,...upstreamIndexes,index];
 return {claim,index,evidence:{claims,indexes},sourceReferences:sources,missingUpstreamIds:context.missingUpstreamIds};
}

export function chapterFunctionFamilies(native:SpecialistNative,families:readonly string[]){
 return native.functions.filter(f=>families.includes(f.tenGod));
}

export function exactConfirmedChanges(native:SpecialistNative,keys:readonly string[]){
 const selected=new Set(keys);
 return native.time.changes.filter(x=>selected.has(x.change.key)&&x.change.certainty==='confirmed'&&x.change.claimIds.length>0&&x.change.evidence.length>0&&x.change.sourceOccurrences.length>0&&(x.change.beforeRefs.length>0||x.change.afterRefs.length>0));
}

export function exactConfirmedEpisodes(native:SpecialistNative,keys:readonly string[]){
 const selected=new Set(keys);
 return native.time.episodes.filter(x=>selected.has(x.key)&&x.certainty==='confirmed'&&x.frameIds.length>1&&x.claimIds.length>0&&x.recordRefs.length>0);
}

export function priorRestrictionExists(native:SpecialistNative,key:string,at:string,sourceOccurrences:readonly string[]){
 return sourceOccurrences.length>0&&native.time.changes.some(x=>x.change.key===key&&x.at<at&&['limited','damaged','weakened','ended'].includes(x.change.state)&&x.change.certainty==='confirmed'&&same(x.change.sourceOccurrences,sourceOccurrences));
}
