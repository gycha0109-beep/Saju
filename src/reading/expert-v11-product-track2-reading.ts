import type {PreparedExpertReading} from './expert-reading-registry.js';
import {reviewExpertPromotionAndBusinessExpansion} from './expert-promotion-business-expansion.js';
import {reviewV11RelativeRootFunction} from './expert-v11-relative-root-function.js';
import {sortedUnique} from './expert-temporal-final-relations.js';
import type {SpecialistChapterId} from './expert-promotion-business-common.js';

type State='established'|'limited'|'not_established'|'withheld';
type Window={start:string;endExclusive:string};
export function overlaps(a:Window,b:Window){return a.start<a.endExclusive&&b.start<b.endExclusive&&a.start<b.endExclusive&&b.start<a.endExclusive;}
export function sameCandidateWindow<T extends Window&{candidateId:string}>(rows:readonly T[],candidateId:string,window:Window){
 return rows.filter(r=>r.candidateId===candidateId&&overlaps(r,window));
}
const equal=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
const negative=(s:string)=>['limited','damaged','lost','weakened','ended','restricted'].includes(s);

export function reviewProductTrack2(p:PreparedExpertReading,chapterId:SpecialistChapterId){
 return evaluate(p,chapterId,reviewExpertPromotionAndBusinessExpansion(p),reviewV11RelativeRootFunction(p));
}
export function reviewBothProductTrack2(p:PreparedExpertReading){
 const shared=reviewExpertPromotionAndBusinessExpansion(p),relative=reviewV11RelativeRootFunction(p);
 return [evaluate(p,'career.promotion',shared,relative),evaluate(p,'business.expand',shared,relative)] as const;
}
function evaluate(p:PreparedExpertReading,chapterId:SpecialistChapterId,shared:ReturnType<typeof reviewExpertPromotionAndBusinessExpansion>,relative:ReturnType<typeof reviewV11RelativeRootFunction>){
 const item=chapterId==='career.promotion'?shared.promotion:shared.businessExpansion;
 const compound=shared.sharedCompoundReview.scenarios.length===1?shared.sharedCompoundReview.scenarios[0]:undefined;
 const root=relative.scenarios.length===1?relative.scenarios[0]:undefined;
 const scenarioRef=compound?.scenarioRef;
 const claims=p.context.evidenceCatalog,indexes=p.context.evidenceIndex;
 const valid=(id:string)=>{
  const cs=claims.filter(c=>c.claimId===id),ix=indexes.filter(i=>i.claimId===id);
  if(cs.length!==1||ix.length!==1)return false;
  const c=cs[0]!,i=ix[0]!;
  return c.state==='active'&&c.snapshotId===p.person.snapshot.snapshotId&&c.scenarioRef===scenarioRef&&c.sourceRefs.length>0&&equal(c.sourceRefs,i.sourceRefs)&&equal(c.factRefs,i.factRefs)&&equal(c.upstreamClaimRefs,i.upstreamClaimRefs)&&c.methodologyRef.id===i.methodologyRef.id&&c.methodologyRef.version===i.methodologyRef.version&&equal(c.ruleRefs.map(r=>r.ruleId+'@'+r.version),i.ruleRefs.map(r=>r.id+'@'+r.version));
 };
 const scopeValid=!!compound&&compound.knownTime&&!!root&&root.claim.snapshotId===p.person.snapshot.snapshotId&&root.claim.scenarioRef===scenarioRef&&root.claim.claimId===root.index.claimId&&root.status==='resolved'&&equal(root.claim.sourceRefs,root.index.sourceRefs)&&equal(root.claim.factRefs,root.index.factRefs)&&equal(root.claim.upstreamClaimRefs,root.index.upstreamClaimRefs)&&root.claim.upstreamClaimRefs.every(valid)&&item.missingUpstreamIds.length===0&&!item.holds.some(x=>x.includes('mismatch')||x.includes('duplicate'));
 const kind=chapterId==='career.promotion'?'wealth_officer_resource':'output_wealth_officer';
 const candidates=(compound?.candidates??[]).filter(c=>c.kind===kind);
 const sourceIds=chapterId==='career.promotion'?['SRC-PROMOTION-ZIPING-OFFICER','SRC-PROMOTION-ZIPING-RESOURCE','SRC-PROMOTION-ZIPING-KILL','SRC-PROMOTION-ZIPING-OFFICER-LUCK']:['SRC-BUSINESS-EXPANSION-ZIPING-FOOD','SRC-BUSINESS-EXPANSION-ZIPING-WEALTH','SRC-BUSINESS-EXPANSION-ZIPING-FOOD-LUCK','SRC-BUSINESS-EXPANSION-ZIPING-RESCUE'];
 const native=item.native;
 const roles=chapterId==='career.promotion'?['정관','편관','정인','편인','정재','편재','식신']:['식신','상관','정재','편재','정관','편관'];
 const functions=native.functions.filter(f=>roles.includes(f.tenGod)).flatMap(f=>{
  const paths=root?.paths.filter(q=>q.originalPathId!==null&&f.keys.includes(q.id)&&f.factPath==='derivedFacts.tenGods.value.'+q.slot+'.stem.value')??[];
  if(paths.length!==1)return [];
  const q=paths[0]!;
  const rootIds=[...q.workingExactIds,...q.lightExactIds];
  const exact=f.claimIds.length>0&&f.claimIds.every(valid)&&q.claimIds.length>0&&q.claimIds.every(valid);
  const state:State=!scopeValid||!exact?'withheld':negative(f.state)||f.state==='mixed'||q.restrictedExactIds.length?'limited':q.localUsable&&q.nativeEffective&&rootIds.length>0&&f.state==='working'?'established':'withheld';
  return [{key:q.originalPathId!,rootPathKey:q.id,pillarFactPath:"pillars."+q.slot+".value.stem",factPath:f.factPath,position:f.position,tenGod:f.tenGod,state,rootIds,workingRootIds:q.workingExactIds,lightRootIds:q.lightExactIds,restrictedRootIds:q.restrictedExactIds,unresolvedRootIds:q.unresolvedExactIds,claimIds:sortedUnique([...f.claimIds,...q.claimIds]),sourceIds,scope:'natal_local_function' as const}];
 });
 const pathRows=candidates.flatMap(c=>c.legs.map(l=>{
  const nodes=c.nodes.filter(n=>n.id===l.from||n.id===l.to);
  const exact=nodes.length===2&&l.claimIds.length>0&&l.claimIds.every(valid);
  const linked=nodes.map(n=>functions.find(f=>f.key===n.id&&f.rootPathKey===n.key&&f.pillarFactPath===n.factPath));
  const state:State=!scopeValid||!exact?'withheld':l.state==='damaged'||linked.some(f=>f?.state==='limited')?'limited':l.state==='confirmed'?'established':l.state==='conditional'?'limited':'withheld';
  return {candidateId:c.id,kind:c.kind,from:l.from,to:l.to,nodes,state,rootFunctions:linked,proofId:l.proofId,claimIds:l.claimIds,conditions:l.conditions,sourceIds,scope:'local_leg_only' as const};
 }));
 const independentPairs=native.rules.flatMap(r=>{
  const relevant=chapterId==='career.promotion'?(r.from==='wealth'&&r.to==='officer'||r.from==='officer'&&r.to==='resource'||r.from==='output'&&r.to==='officer'&&r.kind==='control'):(r.from==='output'&&r.to==='wealth'||r.from==='wealth'&&r.to==='officer');
  if(!relevant)return [];
  return r.pairs.flatMap(pair=>{
   const a=functions.filter(f=>f.factPath===pair.fromOccurrence.factPath&&pair.fromOccurrence.keys.includes(f.rootPathKey));
   const b=functions.filter(f=>f.factPath===pair.toOccurrence.factPath&&pair.toOccurrence.keys.includes(f.rootPathKey));
   if(a.length!==1||b.length!==1||a[0]!.key===b[0]!.key)return [];
   const from=a[0]!,to=b[0]!;
   const validKind=r.kind==='generation'||from.tenGod==='식신'&&to.tenGod==='편관';
   if(!validKind)return [];
   const state:State=!scopeValid?'withheld':from.state==='limited'||to.state==='limited'?'limited':from.state==='established'&&to.state==='established'?'established':'withheld';
   return [{from,to,kind:r.kind,state,meaning:r.meaning,sourceIds,claimIds:sortedUnique([...from.claimIds,...to.claimIds]),scope:'independent_pair_only' as const}];
  });
 });
 const special=(compound?.specialMechanisms??[]).filter(r=>chapterId==='career.promotion'?['principal_wealth_officer','principal_officer_resource','food_kill'].includes(r.kind):['food_wealth_seat','principal_wealth_officer'].includes(r.kind)).map(r=>{
  const state:State=!scopeValid||!r.claimIds.length||!r.claimIds.every(valid)?'withheld':r.localState==='confirmed'?'established':r.localState==='conditional'?'limited':'withheld';
  return {...r,state,sourceIds,scope:'pattern_local_only' as const};
 });
 const temporalFrames=[...(root?.independent??[]).map(f=>({frame:f,scope:'independent' as const})),...(root?.combined??[]).map(f=>({frame:f,scope:'combined' as const}))];
 const temporalFunctions=temporalFrames.flatMap(({frame,scope})=>{
  if(frame.status!=='resolved')return [];
  const nf=native.time.frames.filter(f=>f.id===frame.frameId&&f.start===frame.start&&f.endExclusive===frame.endExclusive&&equal(f.layers.map(l=>l.occurrenceKey),frame.activeOccurrences));
  if(nf.length!==1)return [];
  return functions.flatMap(fn=>{
   const paths=frame.paths.filter(q=>q.id===fn.rootPathKey);
   if(paths.length!==1)return [];
   const q=paths[0]!;
   const records=nf[0]!.records.filter(r=>(r.target===fn.key||r.target===fn.rootPathKey)&&r.kind==='action'&&r.certainty==='confirmed'&&r.claimIds.length>0&&r.claimIds.every(valid)&&r.recordRefs.length>0&&r.evidence.length>0&&r.sourceOccurrences.length>0&&r.sourceOccurrences.every(x=>frame.activeOccurrences.includes(x)));
   const dependencies=(root?.stemDependencies??[]).flatMap(d=>(scope==='independent'?d.relativeIndependent:d.relativeCombined).filter(t=>t.frameId===frame.frameId&&t.start===frame.start&&t.endExclusive===frame.endExclusive&&t.claimIds.every(valid)).flatMap(t=>t.originalPaths.filter(x=>x.key===q.id).map(x=>({judgmentId:d.judgmentId,...x}))));
   const rootScopeValid=scopeValid&&frame.claimIds.length>0&&frame.claimIds.every(valid)&&equal(q.claimIds,frame.claimIds);
   const exactRoots=(ids:readonly string[],states:readonly string[])=>ids.flatMap(id=>{
    const found=frame.roots.filter(r=>r.id===id&&r.stem===q.stem&&states.includes(r.state)&&equal(r.claimIds,frame.claimIds));
    return found.length===1?found:[];
   });
   const retainedProof=exactRoots(q.relativeRetainedIds,['working','light']);
   const restrictedProof=exactRoots(q.relativeRestrictedIds,['limited','damaged','lost','restricted']);
   const incomingProof=q.relativeIncomingIds.flatMap(id=>{
    const found=frame.incomingRoots.filter(r=>r.id===id&&r.stem===q.stem&&['working','light'].includes(r.state)&&equal(r.claimIds,frame.claimIds)&&frame.activeOccurrences.some(o=>id.startsWith(o+':')));
    return found.length===1?found:[];
   });
   const restrictedIncomingProof=q.relativeRejectedIncomingIds.flatMap(id=>{
    const found=frame.incomingRoots.filter(r=>r.id===id&&r.stem===q.stem&&negative(r.state)&&equal(r.claimIds,frame.claimIds)&&frame.activeOccurrences.some(o=>id.startsWith(o+':')));
    return found.length===1?found:[];
   });
   const rootEffect:'withheld'|'restricted'|'retained_support'|'reinforced_support'|'incoming_support'=!rootScopeValid?'withheld':restrictedProof.length||restrictedIncomingProof.length?'restricted':!q.exactStemFree?'withheld':retainedProof.length&&incomingProof.length?'reinforced_support':retainedProof.length?'retained_support':incomingProof.length?'incoming_support':'withheld';
   const restricted=q.relativeRestrictedIds.length>0||dependencies.some(d=>d.restricted.length>0)||records.some(r=>negative(r.state));
   const unresolved=!q.exactStemFree||dependencies.some(d=>d.stemContactUnsettled);
   const state:State=!scopeValid||!frame.claimIds.every(valid)||!records.length?'withheld':restricted?'limited':!unresolved&&(q.relativeRetainedIds.length>0||q.relativeIncomingIds.length>0)&&records.some(r=>['working','maintained','strengthened','partially_strengthened','preserved','available','unchanged'].includes(r.state))?'established':'withheld';
   const changes=native.time.changes.filter(x=>(x.change.target===fn.key||x.change.target===fn.rootPathKey)&&x.change.kind==='action'&&x.at>=frame.start&&x.at<frame.endExclusive&&x.change.certainty==='confirmed'&&x.change.claimIds.length>0&&x.change.claimIds.every(valid)&&x.change.evidence.length>0&&x.change.sourceOccurrences.length>0&&(x.change.beforeRefs.length>0||x.change.afterRefs.length>0)&&x.change.sourceOccurrences.every(id=>frame.activeOccurrences.includes(id)));
   return [{key:fn.key,rootPathKey:q.id,frameId:frame.frameId,start:frame.start,endExclusive:frame.endExclusive,scope,tenGod:fn.tenGod,state,rootEffect,rootProof:{scope:'exact_local_root_only' as const,retained:rootScopeValid?retainedProof:[],restricted:rootScopeValid?restrictedProof:[],incoming:rootScopeValid?incomingProof:[],restrictedIncoming:rootScopeValid?restrictedIncomingProof:[],claimIds:rootScopeValid?frame.claimIds:[]},retained:q.relativeRetainedIds,incoming:q.relativeIncomingIds,restricted:q.relativeRestrictedIds,dependencies,changes,records,claimIds:sortedUnique([...frame.claimIds,...records.flatMap(r=>r.claimIds)]),recordRefs:sortedUnique(records.flatMap(r=>r.recordRefs)),sourceIds}];
  });
 });
 const periods=[...(compound?.series??[]).map(f=>({f,scope:'combined' as const})),...(compound?.independent??[]).map(f=>({f,scope:'independent' as const}))].filter(({f})=>candidates.some(c=>c.id===f.chainId)).map(({f,scope})=>{
  const c=candidates.find(c=>c.id===f.chainId)!;
  const members=(f.memberEffects??[]).map(m=>{
   const node=c.nodes.find(n=>n.id===m.nodeId);
   const matching=temporalFunctions.filter(t=>t.scope===scope&&t.frameId===f.frameId&&t.start===f.start&&t.endExclusive===f.endExclusive&&t.key===m.nodeId);
   const exact=matching.length===1?matching[0]:undefined;
   const state:State=!scopeValid||!node||!exact||!m.claimIds.length||!m.claimIds.every(valid)?'withheld':exact.state==='limited'||negative(m.state)?'limited':exact.state==='established'&&['maintained','strengthened'].includes(m.state)&&!m.unresolved?'established':'withheld';
   return {node,member:m,state,relative:exact??null};
  });
  const continuity=(id:string)=>native.time.episodes.some(e=>(e.target===id||e.target===c.nodes.find(n=>n.id===id)?.key)&&e.kind==='action'&&e.certainty==='confirmed'&&e.frameIds.length>1&&e.frameIds.includes(f.frameId)&&overlaps(e,f)&&e.claimIds.length>0&&e.claimIds.every(valid)&&e.recordRefs.length>0);
  const changed=(id:string,states:readonly string[])=>members.some(m=>m.node?.id===id&&m.relative?.changes.some(x=>states.includes(x.change.state)));
  const condition=chapterId==='career.promotion'?continuity(c.nodes[1].id)&&changed(c.nodes[1].id,['strengthened']):continuity(c.nodes[0].id)&&changed(c.nodes[1].id,['strengthened'])&&changed(c.nodes[2].id,['strengthened','formed']);
  const complete=scopeValid&&c.connection==='confirmed'&&c.capacity==='confirmed'&&scope==='combined'&&f.connection==='confirmed'&&f.capacity==='confirmed'&&members.length===c.nodes.length&&new Set(members.map(m=>m.node?.id)).size===c.nodes.length&&members.every(m=>m.state==='established')&&condition;
  return {candidateId:c.id,frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,scope,members,connection:f.connection,capacity:f.capacity,wholeCapacityEstablished:complete,claimIds:f.claimIds,recordRefs:f.recordRefs,sourceOccurrences:f.sourceOccurrences,holds:f.holdCodes??[]};
 });
 const primary=functions.filter(x=>chapterId==='career.promotion'?['정관','편관'].includes(x.tenGod):['식신','상관','정재','편재'].includes(x.tenGod));
 const local=[...pathRows,...independentPairs,...special,...primary];
 const hasLocal=local.some(x=>x.state==='established');
 const hasLimit=local.some(x=>x.state==='limited')||temporalFunctions.some(x=>x.state==='limited');
 const meaningState:State=!scopeValid?'withheld':hasLocal?'established':hasLimit?'limited':local.length?'withheld':'not_established';
 const label=(state:State)=>({established:'국소 작용 확인',limited:'제약 확인',not_established:'불성립',withheld:'유보'})[state];
 const details=functions.map(f=>f.position+' '+f.tenGod+': '+label(f.state)+' (실제 근 '+f.rootIds.length+', 제한 근 '+f.restrictedRootIds.length+', 미확정 근 '+f.unresolvedRootIds.length+')');
 const pairDetails=independentPairs.map(p=>p.from.position+' '+p.from.tenGod+' → '+p.to.position+' '+p.to.tenGod+': '+label(p.state));
 const temporalDetails=temporalFunctions.filter(t=>t.state!=='withheld').map(t=>t.start+' ~ '+t.endExclusive+' '+(t.scope==='independent'?'독립 운':'합성 운')+' '+t.tenGod+': '+label(t.state));
 const rootLabels:Readonly<Record<string,string>>={retained_support:'정확한 근 유지',reinforced_support:'기존 근과 추가 근 지원',incoming_support:'운의 별도 근 지원',restricted:'국소 근 제약',withheld:'유보'};
 const rootDetails=temporalFunctions.filter(t=>t.rootEffect!=='withheld').map(t=>t.start+' ~ '+t.endExclusive+' '+(t.scope==='independent'?'독립 운':'합성 운')+' '+t.tenGod+': '+(rootLabels[t.rootEffect]??'유보')+' (근의 국소 근거이며 전체 기능 강화·형성 확정 아님)');
 const paragraph=chapterId==='career.promotion'?'기존 조직 역할의 책임·지원·제약을 전통 관성의 구조로 비교합니다.':'기존 사업의 산출 지속·자원 운용·책임 제약을 전통 식상과 재성의 구조로 비교합니다.';
 return {chapterId,personRef:p.person.personRef,snapshotId:p.person.snapshot.snapshotId,calculationHash:p.person.snapshot.calculationHash,scenarioRef,meaningState,scopeValid,functions,pathRows,independentPairs,special,temporalFunctions,periods,wholeCapacityEstablished:periods.some(x=>x.wholeCapacityEstablished),requiredContext:chapterId==='career.promotion'?['current_role','organization']:['existing_business','operating_stage'],contextStatus:'not_supplied',sourceIds:sortedUnique(sourceIds),paragraphs:[paragraph,...details,...pairDetails,...temporalDetails,...rootDetails,meaningState==='established'?'국소 작용이 확인된 경로가 있습니다. 전체 책임 확대 또는 확장 성립과는 별개입니다.':meaningState==='limited'?'선택 경로에 제약이 확인됩니다. 다른 경로에 대한 결론은 아닙니다.':meaningState==='not_established'?'선택 조건의 해당 국소 경로가 성립하지 않았습니다.':'근거 또는 동일 범위의 실제 작용이 부족해 판단을 유보합니다.','현실 사건·날짜·확률·직급·매출은 판정하지 않습니다.'],original:item,relativeClaim:root?.claim,relativeIndex:root?.index,researchOnly:true as const,productReleaseAuthorized:false as const,eventPredictionAuthorized:false as const};
}
