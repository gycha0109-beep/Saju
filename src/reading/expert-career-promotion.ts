import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {SpecialistCompoundReview,SpecialistContext,SpecialistCoverage} from './expert-promotion-business-common.js';
import {prepareSpecialistContext,buildSpecialistClaim,chapterFunctionFamilies,exactConfirmedChanges,exactConfirmedEpisodes,priorRestrictionExists,isVisibleStemFunction,isHiddenStemFunction,functionRecordRefs,validSpecialistClaimIds} from './expert-promotion-business-common.js';
import {reviewExpertCompoundJudgment} from './expert-v11-compound-judgment.js';
import {PROMOTION_SOURCES} from '../research/expert-promotion-business-expansion-sources.js';
import {sortedUnique} from './expert-temporal-final-relations.js';

const officerGods=['정관','편관'];
const roleChangeStates=new Set(['strengthened','recovered','limited','damaged','ended','formed','weakened','route_changed']);
const routeView=(r:SpecialistContext['native']['rules'][number]['routes'][number])=>({action:r.action,state:r.state,balancePending:r.balancePending,opposing:r.opposing,helper:r.helper});
const familyState=(paths:SpecialistContext['native']['functions'])=>{
 const visible=paths.filter(isVisibleStemFunction);
 const latent=paths.some(isHiddenStemFunction);
 const active=visible.filter(p=>(p.state==='working'||p.state==='mixed')&&p.roots.length>0).length;
 const limited=visible.filter(p=>p.state==='limited'||p.state==='mixed').length;
 return active&&limited?'mixed':active?'working':limited?'limited':latent?'latent_only':'unconfirmed';
};

export function reviewExpertCareerPromotion(p:PreparedExpertReading,compoundReview:SpecialistCompoundReview=reviewExpertCompoundJudgment(p)){
 const context=prepareSpecialistContext(p,'career.promotion',compoundReview),native=context.native,compound=context.compound;
 const officer=chapterFunctionFamilies(native,officerGods);
 const visibleOfficer=officer.filter(isVisibleStemFunction);
 const officerKeys=sortedUnique(visibleOfficer.flatMap(f=>f.keys));
 const activeOfficer=visibleOfficer.filter(f=>(f.state==='working'||f.state==='mixed')&&f.roots.length>0);
 const restrictedOfficer=visibleOfficer.filter(f=>f.state==='limited'||f.state==='mixed'||f.methods.some(m=>m.direction==='unfavorable'||m.certainty!=='confirmed'));
 const changes=exactConfirmedChanges(native,officerKeys).filter(x=>roleChangeStates.has(x.change.state));
 const roleStrengthening=changes.filter(x=>x.change.state==='strengthened'||x.change.state==='recovered'&&priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences));
 const roleRestrictions=changes.filter(x=>['limited','damaged','ended','weakened','route_changed'].includes(x.change.state));
 const roleContinuity=exactConfirmedEpisodes(native,officerKeys);
 const candidates=(compound?.candidates??[]).filter(c=>c.kind==='wealth_officer_resource');
 const candidateOfficerKeys=sortedUnique(candidates.flatMap(c=>c.nodes.filter(n=>n.family==='officer').map(n=>n.id)));
 const samePathOfficerFunctions=officer.filter(f=>f.keys.some(k=>candidateOfficerKeys.includes(k)));
 const samePathOfficerActive=samePathOfficerFunctions.some(f=>(f.state==='working'||f.state==='mixed')&&f.roots.length>0);
 const samePathRoleStrengthening=roleStrengthening.filter(x=>candidateOfficerKeys.includes(x.change.key));
 const samePathRoleContinuity=roleContinuity.filter(x=>candidateOfficerKeys.includes(x.key));
 const candidateReviews=candidates.map(c=>{
  const officerKeysForCandidate=c.nodes.filter(n=>n.family==='officer').map(n=>n.id);
  return {
   candidateId:c.id,connection:c.connection,capacity:c.capacity,nodes:c.nodes.map(n=>({id:n.id,key:n.key,tenGod:n.tenGod,state:n.state,roots:n.roots})),
   legs:c.legs.map(l=>({from:l.from,to:l.to,state:l.state,proofId:l.proofId,claimIds:l.claimIds,conditions:l.conditions})),
   capacityReasons:c.capacityReview?.reasons??[],patternSupport:c.capacityReview?.exactPatternSupport??false,resourceSupport:c.capacityReview?.exactResourceSupport??false,
   samePathOfficerStrengthening:roleStrengthening.filter(x=>officerKeysForCandidate.includes(x.change.key)).map(x=>({key:x.change.key,at:x.at,state:x.change.state,claimIds:x.change.claimIds})),
   samePathOfficerContinuity:roleContinuity.filter(x=>officerKeysForCandidate.includes(x.key)),limitations:c.constraints,complements:c.complements,claimIds:c.claimIds
  };
 });
 const careerRoutes=(compound?.careerRoutes??[]).filter(r=>r.kind==='officer_resource'||r.kind==='food_kill');
 const specialMechanisms=(compound?.specialMechanisms??[]).filter(r=>r.kind==='principal_wealth_officer'||r.kind==='principal_officer_resource'||r.kind==='food_kill'||r.kind==='wealth_resource');
 const formationCandidates=(compound?.formationReviews??[]).filter(r=>r.kind==='wealth_officer_resource');
 const series=(compound?.series??[]).filter(f=>candidates.some(c=>c.id===f.chainId));
 const temporalChanges=changes.map(x=>({at:x.at,key:x.change.key,state:x.change.state,certainty:x.change.certainty,sourceOccurrences:x.change.sourceOccurrences,claimIds:x.change.claimIds,evidence:x.change.evidence,priorRestrictionConfirmed:x.change.state==='recovered'?priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences):false}));
 const chainConfirmed=candidates.some(c=>c.connection==='confirmed');
 const capacityConfirmed=candidates.some(c=>c.connection==='confirmed'&&c.capacity==='confirmed');
 const boundedCandidate=candidates.some(c=>c.connection==='confirmed'&&c.capacity==='confirmed'&&c.nodes.filter(n=>n.family==='officer').some(n=>activeOfficer.some(f=>f.keys.includes(n.key)&&n.factPath==="pillars."+n.key.split(":")[0]+".value.stem"&&f.factPath==="derivedFacts.tenGods.value."+n.key.split(":")[0]+".stem.value")&&series.some(frame=>frame.chainId===c.id&&frame.connection==='confirmed'&&frame.capacity==='confirmed'&&roleStrengthening.some(x=>x.change.state==="strengthened"&&x.change.key===n.id&&x.at>=frame.start&&x.at<frame.endExclusive)&&roleContinuity.some(e=>e.key===n.id&&e.frameIds.includes(frame.frameId)&&e.start<frame.endExclusive&&frame.start<e.endExclusive))));
 const roleState=familyState(officer);
 const evidencePresent=officer.length>0||candidates.length>0||careerRoutes.length>0||specialMechanisms.length>0;
 const coverage:SpecialistCoverage=context.missingUpstreamIds.length||context.holds.includes('native_chapter_coverage_withheld')?'withheld':boundedCandidate?'bounded_structure':evidencePresent?'partial_structure':'withheld';
 const conditions={
  officerFunctionObserved:activeOfficer.length>0,
  samePathOfficerFunctionObserved:samePathOfficerActive,
  samePathWealthOfficerResource:chainConfirmed,
  wholeCapacityConfirmed:capacityConfirmed,
  existingOfficerPathStrengthening:roleStrengthening.length>0,
  samePathOfficerStrengthening:samePathRoleStrengthening.length>0,
  temporalOfficerContinuity:roleContinuity.length>0,
  samePathOfficerContinuity:samePathRoleContinuity.length>0,
  newRoleFormationDistinct:formationCandidates.length>0,
  employmentContextSupplied:false
 };
 const ruleRoutes=native.rules.map(r=>({from:r.from,to:r.to,state:r.state,confirmedRoutes:r.routes.filter(x=>x.state==='confirmed').map(routeView),conditionalRoutes:r.routes.filter(x=>x.state!=='confirmed').map(routeView),pressure:r.pressures.map(x=>({id:x.id,state:x.state,cause:x.cause,sourcePathIds:x.sourcePathIds,targetPathIds:x.targetPathIds})),pressureMedicines:r.pressureMedicines.map(x=>({id:x.id,state:x.state,explanation:x.explanation,pathIds:x.pathIds}))}));
 const ruleEvidence=[
  {ruleId:'promotion.public_role_foundation',sourceIds:['SRC-PROMOTION-ZIPING-FORMATION','SRC-PROMOTION-ZIPING-OFFICER','SRC-PROMOTION-ZIPING-KILL','SRC-PROMOTION-ZIPING-KILL-LUCK','SRC-PROMOTION-ZIPING-OUTPUT','SRC-PROMOTION-ZIPING-OUTPUT-LUCK','SRC-PROMOTION-SANMING-OFFICER','SRC-PROMOTION-SANMING-OFFICER-ALT','SRC-PROMOTION-SANMING-ROLE'],state:activeOfficer.length?'observed':'withheld',conditions:['관성 경로의 실제 작용','월령·투출·순수성 및 재인 보조','상관·칠살·형충파해·합거 제약'],claimIds:validSpecialistClaimIds(context,officer.flatMap(f=>f.claimIds)),recordRefs:functionRecordRefs(native,officerKeys)},
  {ruleId:'promotion.same_path_responsibility_capacity',sourceIds:['SRC-PROMOTION-ZIPING-OFFICER','SRC-PROMOTION-ZIPING-OFFICER-LUCK','SRC-PROMOTION-ZIPING-RESOURCE','SRC-PROMOTION-ZIPING-RESOURCE-LUCK','SRC-PROMOTION-ZIPING-LUCK','SRC-PROMOTION-SANMING-ROLE'],state:boundedCandidate?'confirmed':chainConfirmed?'limited_or_unsettled':'withheld',conditions:['재성→정관→정인의 동일 발생 경로','원본 격국·억부·감당의 독립 확인','국소 재생관 또는 관인만으로 전체 책임 확대를 단정하지 않음'],claimIds:validSpecialistClaimIds(context,candidates.flatMap(c=>c.claimIds)),recordRefs:functionRecordRefs(native,candidateOfficerKeys),pathIds:sortedUnique(candidates.flatMap(c=>c.nodes.map(n=>n.id)))},
  {ruleId:'promotion.existing_role_time',sourceIds:['SRC-PROMOTION-ZIPING-OFFICER-LUCK','SRC-PROMOTION-ZIPING-LUCK'],state:boundedCandidate?'confirmed':roleStrengthening.length?'other_officer_path_only':'withheld',conditions:['동일 관성 occurrence의 지속','동일 key의 실제 강화','이전 제한 후 회복만 회복으로 인정'],claimIds:validSpecialistClaimIds(context,[...samePathRoleStrengthening.flatMap(x=>x.change.claimIds),...samePathRoleContinuity.flatMap(x=>x.claimIds)]),recordRefs:sortedUnique([...functionRecordRefs(native,officerKeys),...samePathRoleContinuity.flatMap(x=>x.recordRefs)])}
 ];
 const value={
  chapterId:'career.promotion',nativeClaimId:native.claim.claimId,compoundClaimId:compound?.claim.claimId??null,
  title:'승진 전문 구조 판정',coverage,support:'partial' as const,supportDecision:'retain_partial_pending_parent_review' as const,structuralScope:'전통 관성의 공적 역할·규범·책임 구조를 현대 조직의 책임 확대 관점에서 제한적으로 비교',
  roleStructure:{state:roleState,officerPaths:officer.map(f=>({position:f.position,factPath:f.factPath,visibility:isVisibleStemFunction(f)?'visible':isHiddenStemFunction(f)?'hidden':'other',state:f.state,roots:f.roots,keys:f.keys,methods:f.methods,relations:f.relations,settlements:f.settlements,claimIds:f.claimIds})),activePathCount:activeOfficer.length,restrictedPathCount:restrictedOfficer.length},
  existingRole:{structuralContinuity:roleContinuity,samePathContinuity:samePathRoleContinuity,confirmedChanges:temporalChanges,strengthening:roleStrengthening.length?'same_officer_path_strengthened':'not_confirmed',samePathStrengthening:samePathRoleStrengthening.map(x=>({at:x.at,key:x.change.key,state:x.change.state,sourceOccurrences:x.change.sourceOccurrences,claimIds:x.change.claimIds,evidence:x.change.evidence})),restrictions:roleRestrictions.map(x=>({at:x.at,key:x.change.key,state:x.change.state,claimIds:x.change.claimIds,evidence:x.change.evidence}))},
  responsibilityChain:{kind:'wealth_officer_resource',candidates:candidateReviews,samePathOfficerKeys:candidateOfficerKeys,careerRoutes,specialMechanisms,formationCandidates},
  temporal:{available:!!p.person.chronology,independentFrames:native.time.independent.map(f=>({id:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers.map(l=>({kind:l.kind,pillar:l.pillar,occurrenceKey:l.occurrenceKey})),records:f.records.map(r=>({key:r.key,state:r.state,certainty:r.certainty,claimIds:r.claimIds,recordRefs:r.recordRefs}))})),series:series.map(f=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,connection:f.connection,capacity:f.capacity,observation:f.observation,memberEffects:f.memberEffects,holdCodes:f.holdCodes,claimIds:f.claimIds,recordRefs:f.recordRefs})),transitions:(compound?.transitions??[]).filter(t=>candidates.some(c=>c.id===t.chainId))},
  conditions,ruleRoutes,ruleEvidence,distinctions:{promotionVsEmployment:'채용·취업 요구의 형성과 다르며 이미 존재하는 관성 경로의 동일 occurrence 강화 여부를 별도 관찰',promotionVsHonor:'역사적 관위·공적 지위의 일반 의미와 구별해 재성·관성·인성의 동일 책임 연쇄를 요구',existingRoleVsNewFormation:'기존 관성 경로의 동일 키 강화와 운에서 관성 노드가 새로 나타나는 후보를 서로 다른 항목으로 보존',modernOrganization:'현대 직급 체계·인사 평가·승진 심사 정보는 원국에 포함되지 않음'},
  holds:sortedUnique([...context.holds,...(!activeOfficer.length?['natal_officer_function_not_confirmed']:[]),...(!chainConfirmed?['same_occurrence_wealth_officer_resource_chain_not_confirmed']:[]),...(!capacityConfirmed?['whole_chain_capacity_not_confirmed']:[]),...(!samePathRoleStrengthening.length?['same_chain_officer_path_strengthening_not_confirmed']:[]),...(!samePathRoleContinuity.length?['same_chain_officer_path_continuity_not_observed']:[]),'employment_and_organization_context_not_supplied']),
  paragraphs:[
   '승진은 전통 관성의 공적 역할·규범·책임을 현대 조직의 역할 확대 구조와 비교하는 제한적 응용입니다.',
   '관성의 존재나 재생관 한 구간만으로 승진 구조를 확정하지 않습니다. 재성→관성→인성의 동일 작용 경로, 원본 격국·억부 조건과 전체 감당을 별도로 확인합니다.',
   '기존 관성 경로의 동일 occurrence 강화·지속과 시간 운에서 새 관성 경로가 나타나는 후보는 서로 다른 결과입니다. 새 후보는 기존 역할 강화로 간주하지 않습니다.',
   '상관·칠살 혼잡, 합거·형충, 인성의 실제 보완, 신주 감당 및 병약·구응의 미확정 조건을 제한으로 보존합니다.',
   '현재 직장·직급·인사 이력·조직 구조가 입력되지 않았으므로 실제 승진 여부와 시점은 판정하지 않습니다.'
  ],
  actualPromotion:'not_assessed' as const,employmentContext:'not_supplied' as const,wholeCapacityConfirmed:capacityConfirmed,
  researchOnly:true as const,productReleaseAuthorized:false as const,eventPredictionAuthorized:false as const
 };
 const facts=sortedUnique([...officer.map(f=>f.factPath),...candidates.flatMap(c=>c.nodes.map(n=>n.factPath))]);
 const built=buildSpecialistClaim({p,context,sources:PROMOTION_SOURCES,facts,value});
 return {...value,...built,native,...(compound?{compound}:{}),compoundReview};
}
