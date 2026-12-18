import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {SpecialistCompoundReview,SpecialistContext,SpecialistCoverage} from './expert-promotion-business-common.js';
import {prepareSpecialistContext,buildSpecialistClaim,chapterFunctionFamilies,exactConfirmedChanges,exactConfirmedEpisodes,priorRestrictionExists,isVisibleStemFunction,isHiddenStemFunction,functionRecordRefs,validSpecialistClaimIds} from './expert-promotion-business-common.js';
import {reviewExpertCompoundJudgment} from './expert-v11-compound-judgment.js';
import {BUSINESS_EXPANSION_SOURCES} from '../research/expert-promotion-business-expansion-sources.js';
import {sortedUnique} from './expert-temporal-final-relations.js';

const outputGods=['식신','상관'];
const wealthGods=['정재','편재'];
const officerGods=['정관','편관'];
const changeStates=new Set(['strengthened','recovered','limited','damaged','ended','formed','weakened','route_changed']);
const familyState=(paths:SpecialistContext['native']['functions'])=>{
 const visible=paths.filter(isVisibleStemFunction);
 const latent=paths.some(isHiddenStemFunction);
 const active=visible.filter(p=>(p.state==='working'||p.state==='mixed')&&p.roots.length>0).length;
 const limited=visible.filter(p=>p.state==='limited'||p.state==='mixed').length;
 return active&&limited?'mixed':active?'working':limited?'limited':latent?'latent_only':'unconfirmed';
};
const routeView=(r:SpecialistContext['native']['rules'][number]['routes'][number])=>({action:r.action,state:r.state,balancePending:r.balancePending,opposing:r.opposing,helper:r.helper});

export function reviewExpertBusinessExpansion(p:PreparedExpertReading,compoundReview:SpecialistCompoundReview=reviewExpertCompoundJudgment(p)){
 const context=prepareSpecialistContext(p,'business.expand',compoundReview),native=context.native,compound=context.compound;
 const output=chapterFunctionFamilies(native,outputGods),wealth=chapterFunctionFamilies(native,wealthGods),officer=chapterFunctionFamilies(native,officerGods);
 const visibleOutput=output.filter(isVisibleStemFunction),visibleWealth=wealth.filter(isVisibleStemFunction),visibleOfficer=officer.filter(isVisibleStemFunction);
 const outputKeys=sortedUnique(visibleOutput.flatMap(f=>f.keys)),wealthKeys=sortedUnique(visibleWealth.flatMap(f=>f.keys)),officerKeys=sortedUnique(visibleOfficer.flatMap(f=>f.keys));
 const outputEpisodes=exactConfirmedEpisodes(native,outputKeys);
 const outputChanges=exactConfirmedChanges(native,outputKeys).filter(x=>changeStates.has(x.change.state));
 const wealthChanges=exactConfirmedChanges(native,wealthKeys).filter(x=>changeStates.has(x.change.state));
 const officerChanges=exactConfirmedChanges(native,officerKeys).filter(x=>changeStates.has(x.change.state));
 const outputStrengthening=outputChanges.filter(x=>x.change.state==='strengthened'||x.change.state==='recovered'&&priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences));
 const wealthStrengthening=wealthChanges.filter(x=>x.change.state==='strengthened'||x.change.state==='recovered'&&priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences));
 const responsibilityGrowth=officerChanges.filter(x=>x.change.state==='strengthened'||x.change.state==='formed'||x.change.state==='recovered'&&priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences));
 const limitations=[...outputChanges,...wealthChanges,...officerChanges].filter(x=>['limited','damaged','ended','weakened','route_changed'].includes(x.change.state));
 const candidates=(compound?.candidates??[]).filter(c=>c.kind==='output_wealth_officer');
 const candidateOutputKeys=sortedUnique(candidates.map(c=>c.nodes[0].id));
 const candidateWealthKeys=sortedUnique(candidates.map(c=>c.nodes[1].id));
 const candidateOfficerKeys=sortedUnique(candidates.map(c=>c.nodes[2].id));
 const samePathOutputContinuity=outputEpisodes.filter(e=>candidateOutputKeys.includes(e.key));
 const samePathWealthStrengthening=wealthStrengthening.filter(x=>candidateWealthKeys.includes(x.change.key));
 const samePathResponsibilityGrowth=responsibilityGrowth.filter(x=>candidateOfficerKeys.includes(x.change.key));
 const samePathLimitations=limitations.filter(x=>[...candidateOutputKeys,...candidateWealthKeys,...candidateOfficerKeys].includes(x.change.key));
 const candidateReviews=candidates.map(c=>({
  candidateId:c.id,connection:c.connection,capacity:c.capacity,nodes:c.nodes.map(n=>({id:n.id,key:n.key,tenGod:n.tenGod,state:n.state,roots:n.roots})),
  legs:c.legs.map(l=>({from:l.from,to:l.to,state:l.state,proofId:l.proofId,claimIds:l.claimIds,conditions:l.conditions})),
  capacityReasons:c.capacityReview?.reasons??[],patternSupport:c.capacityReview?.exactPatternSupport??false,resourceSupport:c.capacityReview?.exactResourceSupport??false,
  firstLegSupport:c.capacityReview?.firstLegSupport??false,
  samePathOutputContinuity:outputEpisodes.filter(e=>e.key===c.nodes[0].id),
  samePathWealthStrengthening:wealthStrengthening.filter(x=>x.change.key===c.nodes[1].id).map(x=>({key:x.change.key,at:x.at,state:x.change.state,claimIds:x.change.claimIds})),
  samePathResponsibilityGrowth:responsibilityGrowth.filter(x=>x.change.key===c.nodes[2].id).map(x=>({key:x.change.key,at:x.at,state:x.change.state,claimIds:x.change.claimIds})),
  samePathLimitations:limitations.filter(x=>c.nodes.some(n=>n.id===x.change.key)).map(x=>({key:x.change.key,at:x.at,state:x.change.state,claimIds:x.change.claimIds})),
  limitations:c.constraints,complements:c.complements,claimIds:c.claimIds
 }));
 const formationCandidates=(compound?.formationReviews??[]).filter(r=>r.kind==='output_wealth_officer');
 const specialMechanisms=(compound?.specialMechanisms??[]).filter(r=>['food_wealth_seat','food_kill','wealth_resource','principal_wealth_officer','principal_officer_resource'].includes(r.kind));
 const series=(compound?.series??[]).filter(f=>candidates.some(c=>c.id===f.chainId));
 const ruleRoutes=native.rules.map(r=>({from:r.from,to:r.to,state:r.state,pairs:r.pairs.map(x=>({from:x.from,to:x.to,kind:x.kind})),confirmedRoutes:r.routes.filter(x=>x.state==='confirmed').map(routeView),conditionalRoutes:r.routes.filter(x=>x.state!=='confirmed').map(routeView),pressure:r.pressures.map(x=>({id:x.id,state:x.state,cause:x.cause,sourcePathIds:x.sourcePathIds,targetPathIds:x.targetPathIds})),pressureMedicines:r.pressureMedicines.map(x=>({id:x.id,state:x.state,explanation:x.explanation,pathIds:x.pathIds}))}));
 const outputState=familyState(output),wealthState=familyState(wealth),officerState=familyState(officer);
 const sameChain=candidates.some(c=>c.connection==='confirmed');
 const wholeCapacityConfirmed=candidates.some(c=>c.connection==='confirmed'&&c.capacity==='confirmed');
 const productionContinuous=samePathOutputContinuity.length>0;
 const resourcePathStrengthened=samePathWealthStrengthening.length>0;
 const responsibilityStructureChanged=samePathResponsibilityGrowth.length>0;
 const boundedCandidate=candidates.some(c=>c.connection==='confirmed'&&c.capacity==='confirmed'&&series.some(frame=>frame.chainId===c.id&&frame.connection==='confirmed'&&frame.capacity==='confirmed'&&outputEpisodes.some(e=>e.key===c.nodes[0].id&&e.frameIds.includes(frame.frameId)&&e.start<frame.endExclusive&&frame.start<e.endExclusive)&&wealthStrengthening.some(x=>x.change.state==="strengthened"&&x.change.key===c.nodes[1].id&&x.at>=frame.start&&x.at<frame.endExclusive)&&responsibilityGrowth.some(x=>x.change.state!=="recovered"&&x.change.key===c.nodes[2].id&&x.at>=frame.start&&x.at<frame.endExclusive)));
 const evidencePresent=output.length>0||wealth.length>0||officer.length>0||candidates.length>0||specialMechanisms.length>0;
 const coverage:SpecialistCoverage=context.missingUpstreamIds.length||context.holds.includes('native_chapter_coverage_withheld')?'withheld':boundedCandidate?'bounded_structure':evidencePresent?'partial_structure':'withheld';
 const ruleEvidence=[
  {ruleId:'business.production_to_resource',sourceIds:['SRC-BUSINESS-EXPANSION-ZIPING-FOOD','SRC-BUSINESS-EXPANSION-ZIPING-FOOD-LUCK','SRC-BUSINESS-EXPANSION-SANMING-FOOD'],state:candidates.some(c=>c.legs[0]?.state==='confirmed')?'connected':visibleOutput.length?'observed':'withheld',conditions:['식상 산출의 실제 작용','재성의 뿌리 및 일간 감당','인성의 탈식·관살 혼잡·재성 선후 제약'],claimIds:validSpecialistClaimIds(context,[...output.flatMap(f=>f.claimIds),...candidates.flatMap(c=>c.claimIds)]),recordRefs:functionRecordRefs(native,outputKeys)},
  {ruleId:'business.resource_to_responsibility',sourceIds:['SRC-BUSINESS-EXPANSION-ZIPING-WEALTH','SRC-BUSINESS-EXPANSION-ZIPING-WEALTH-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-RESOURCE-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-RESCUE','SRC-BUSINESS-EXPANSION-SANMING-KILL'],state:candidates.some(c=>c.legs[1]?.state==='confirmed')?'connected':visibleWealth.length?'observed':'withheld',conditions:['재성→관성의 같은 occurrence 경로','관성 혼잡·상관 손상·재인 배치 제약','국소 재생관을 식상생재와 자동 연결하지 않음'],claimIds:validSpecialistClaimIds(context,[...wealth.flatMap(f=>f.claimIds),...candidates.flatMap(c=>c.claimIds)]),recordRefs:functionRecordRefs(native,wealthKeys)},
  {ruleId:'business.same_path_expansion_capacity',sourceIds:['SRC-BUSINESS-EXPANSION-ZIPING-FOOD-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-WEALTH-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-RESOURCE-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-PEER','SRC-BUSINESS-EXPANSION-SANMING-WEALTH','SRC-BUSINESS-EXPANSION-SANMING-KILL','SRC-BUSINESS-EXPANSION-DITIAN-TONGGUAN','SRC-BUSINESS-EXPANSION-DITIAN-SOURCE'],state:boundedCandidate?'confirmed':sameChain?'capacity_or_existing_path_unsettled':'withheld',conditions:['동일 식상 occurrence의 실제 지속','동일 재성 occurrence의 실제 강화','동일 관성 occurrence의 책임 기능 변화','원국 전체 감당과 시간별 실제 결산'],claimIds:validSpecialistClaimIds(context,candidates.flatMap(c=>c.claimIds)),recordRefs:sortedUnique([...functionRecordRefs(native,outputKeys),...functionRecordRefs(native,wealthKeys),...functionRecordRefs(native,officerKeys),...samePathOutputContinuity.flatMap(x=>x.recordRefs)])}
 ];
 const value={
  chapterId:'business.expand',nativeClaimId:native.claim.claimId,compoundClaimId:compound?.claim.claimId??null,
  title:'사업 확장 전문 구조 판정',coverage,support:'partial' as const,supportDecision:'retain_partial_pending_parent_review' as const,structuralScope:'기존 산출·재성·책임의 동일 작용 경로 및 그 지속·강화·제약을 비교하는 전통 구조의 현대 사업 확장 유비',
  production:{state:outputState,paths:output.map(f=>({position:f.position,factPath:f.factPath,visibility:isVisibleStemFunction(f)?'visible':isHiddenStemFunction(f)?'hidden':'other',state:f.state,roots:f.roots,keys:f.keys,methods:f.methods,relations:f.relations,settlements:f.settlements,claimIds:f.claimIds})),continuity:outputEpisodes,samePathContinuity:samePathOutputContinuity,confirmedChanges:outputChanges.map(x=>({at:x.at,key:x.change.key,state:x.change.state,sourceOccurrences:x.change.sourceOccurrences,claimIds:x.change.claimIds,evidence:x.change.evidence})),strengthening:outputStrengthening.length?'same_output_path_strengthened':'not_confirmed'},
  resources:{state:wealthState,paths:wealth.map(f=>({position:f.position,factPath:f.factPath,visibility:isVisibleStemFunction(f)?'visible':isHiddenStemFunction(f)?'hidden':'other',state:f.state,roots:f.roots,keys:f.keys,methods:f.methods,relations:f.relations,settlements:f.settlements,claimIds:f.claimIds})),changes:wealthChanges.map(x=>({at:x.at,key:x.change.key,state:x.change.state,sourceOccurrences:x.change.sourceOccurrences,claimIds:x.change.claimIds,evidence:x.change.evidence,priorRestrictionConfirmed:x.change.state==='recovered'?priorRestrictionExists(native,x.change.key,x.at,x.change.sourceOccurrences):false})),strengthening:wealthStrengthening.length?'same_wealth_path_strengthened':'not_confirmed',samePathStrengthening:samePathWealthStrengthening.map(x=>({at:x.at,key:x.change.key,state:x.change.state,claimIds:x.change.claimIds,evidence:x.change.evidence}))},
  responsibility:{state:officerState,paths:officer.map(f=>({position:f.position,factPath:f.factPath,visibility:isVisibleStemFunction(f)?'visible':isHiddenStemFunction(f)?'hidden':'other',state:f.state,roots:f.roots,keys:f.keys,methods:f.methods,relations:f.relations,settlements:f.settlements,claimIds:f.claimIds})),changes:officerChanges.map(x=>({at:x.at,key:x.change.key,state:x.change.state,sourceOccurrences:x.change.sourceOccurrences,claimIds:x.change.claimIds,evidence:x.change.evidence})),growth:responsibilityGrowth.length?'same_officer_path_strengthened_or_formed':'not_confirmed',samePathGrowth:samePathResponsibilityGrowth.map(x=>({at:x.at,key:x.change.key,state:x.change.state,claimIds:x.change.claimIds,evidence:x.change.evidence})),limitations:limitations.filter(x=>officerKeys.includes(x.change.key)).map(x=>({at:x.at,key:x.change.key,state:x.change.state,claimIds:x.change.claimIds,evidence:x.change.evidence}))},
  expansionChain:{kind:'output_wealth_officer',candidates:candidateReviews,formationCandidates,specialMechanisms,samePathNodeKeys:{output:candidateOutputKeys,wealth:candidateWealthKeys,officer:candidateOfficerKeys},samePathLimitations:samePathLimitations.map(x=>({at:x.at,key:x.change.key,state:x.change.state,claimIds:x.change.claimIds,evidence:x.change.evidence}))},
  temporal:{available:!!p.person.chronology,independentFrames:native.time.independent.map(f=>({id:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers.map(l=>({kind:l.kind,pillar:l.pillar,occurrenceKey:l.occurrenceKey})),records:f.records.map(r=>({key:r.key,state:r.state,certainty:r.certainty,claimIds:r.claimIds,recordRefs:r.recordRefs}))})),series:series.map(f=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,connection:f.connection,capacity:f.capacity,observation:f.observation,memberEffects:f.memberEffects,holdCodes:f.holdCodes,claimIds:f.claimIds,recordRefs:f.recordRefs})),transitions:(compound?.transitions??[]).filter(t=>candidates.some(c=>c.id===t.chainId))},
  conditions:{productionContinuityConfirmed:outputEpisodes.length>0,samePathProductionContinuityConfirmed:productionContinuous,samePathOutputWealthOfficerConfirmed:sameChain,wholeCapacityConfirmed,resourceStrengtheningConfirmed:wealthStrengthening.length>0,samePathResourceStrengtheningConfirmed:resourcePathStrengthened,responsibilityStructureChanged,samePathResponsibilityStructureChanged:responsibilityStructureChanged,existingBusinessContextSupplied:false},
  ruleRoutes,ruleEvidence,distinctions:{businessStart:'신규 활동의 형성 후보와 기존 산출 경로의 지속은 별도 판정',businessManagement:'자원·책임의 운영 제약은 기존 경영 해석과 연결되지만 확장 연쇄 성립을 대신하지 않음',businessExpansion:'산출→재성→관성의 같은 occurrence 경로와 기존 산출의 지속, 재성·책임 변화가 함께 필요',modernBusiness:'실제 사업 운영 여부·생산량·시장·자본·조직 규모 정보는 원국에 포함되지 않음'},
  holds:sortedUnique([...context.holds,...(!productionContinuous?['same_chain_output_record_continuity_not_confirmed']:[]),...(!sameChain?['same_occurrence_output_wealth_officer_chain_not_confirmed']:[]),...(!wholeCapacityConfirmed?['whole_chain_capacity_not_confirmed']:[]),...(!resourcePathStrengthened?['same_chain_wealth_path_strengthening_not_confirmed']:[]),...(!responsibilityStructureChanged?['same_chain_responsibility_path_change_not_confirmed']:[]),'existing_business_baseline_not_supplied']),
  paragraphs:[
   '사업 확장은 식상 산출, 재성 자원화, 관성 책임이 같은 작용 경로에서 연결되는 구조적 조건으로 제한해 해석합니다.',
   '식신생재 한 구간, 재성의 강화, 재생관의 국소 연결 또는 서로 다른 경로의 동기간 공존만으로 전체 확장을 확정하지 않습니다.',
   '기존 산출의 동일 기록 지속과 운에서 새로 관찰된 중간 경로 후보는 구별합니다. 신규 형성 후보는 기존 생산 구조의 확장 완료가 아닙니다.',
   '식신의 설기 과다, 재식의 경중과 일간 감당, 인성의 탈식·재인 상극, 비겁의 재성 제어, 관성 책임의 제한 및 병약·구응의 미확정을 함께 보존합니다.',
   '현재 사업 운영 여부와 실제 생산·자본·시장 규모가 입력되지 않았으므로 실제 사업 확장·매출·성공 여부와 시점은 판정하지 않습니다.'
  ],
  existingBusinessContext:'not_supplied' as const,actualExpansion:'not_assessed' as const,wholeCapacityConfirmed,
  researchOnly:true as const,productReleaseAuthorized:false as const,eventPredictionAuthorized:false as const
 };
 const facts=sortedUnique([...output,...wealth,...officer].map(f=>f.factPath).concat(candidates.flatMap(c=>c.nodes.map(n=>n.factPath))));
 const built=buildSpecialistClaim({p,context,sources:BUSINESS_EXPANSION_SOURCES,facts,value});
 return {...value,...built,native,...(compound?{compound}:{}),compoundReview};
}
