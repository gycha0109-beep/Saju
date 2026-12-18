import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {TemporalActualEffects} from './expert-temporal-actual-effects.js';
import {reviewV11CompetingRootEffects} from './expert-v11-competing-root-effects.js';
import {contentId,sameScope,sortedUnique} from './expert-temporal-final-relations.js';
const METHOD={id:'M-EXPERT-V11-ROOT-FUNCTION-CONTINUITY',version:'1.0.0-research'} as const;
const SOURCE={id:'SRC-V11-ZIPING-ROOT-CONTINUITY',url:'https://www.donglishuzhai.net/chapter/3741.html',section:'子平真詮 二十八 論支中喜忌逢運透清',scope:'natal hidden qi revealed by luck, distinct local root contribution; no general whole-stem prediction'} as const;
const available=(s:string)=>s==='working'||s==='light';
const adverse=(s:string)=>['lost','limited','damaged','weakened'].includes(s);
export function reviewV11RootFunctionContinuity(p:PreparedExpertReading){
 const previous=reviewV11CompetingRootEffects(p),snap=p.person.snapshot;
 const scenarios=previous.scenarios.map((s,i)=>{
  const month=previous.previous.scenarios[i]!,activation=previous.previous.previous.previous.scenarios[i]!,depth=previous.previous.previous.previous.previous.scenarios[i]!,base=previous.previous.previous.previous.previous.previous.scenarios[i]!,original=p.person.assessment.scenarios[i]!;
  const relations=snap.derivedFacts.structuralRelations;
  const valid=s.status==='resolved'&&relations?.status==='resolved';
  const frame=(f:typeof base.combined[number])=>{
   const held={frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'withheld' as const,paths:[],roots:[],claimIds:[] as string[],activeOccurrences:[] as string[]};
   if(!valid||f.status!=='resolved')return held;
   const df=[...depth.independent,...depth.combined].find(q=>q.frameId===f.frameId),af=[...activation.independent,...activation.combined].find(q=>q.frameId===f.frameId);
   if(df?.status!=='resolved'||af?.status!=='resolved'||!sameScope(df.claimIds,f.claimIds)||!sameScope(af.claimIds,f.claimIds))return held;
   const ac=p.context.evidenceCatalog.filter(c=>f.claimIds.includes(c.claimId)&&c.claimType==='TEMPORAL_ACTUAL_RESULT_REFERENCE'&&c.snapshotId===snap.snapshotId&&c.scenarioRef===original.scenarioRef);
   if(ac.length!==1)return held;
   const actual=ac[0]!.value as TemporalActualEffects;
   if(!sameScope(actual.layerIds,f.layers.map(l=>l.layerId))||!Array.isArray(actual.contacts)||!Array.isArray(actual.roots))return held;
   const contacts=(id:string,component:'stem'|'branch')=>actual.contacts.filter(c=>c.component===component&&c.nodes.includes(id));
   const roots=s.roots.flatMap(r=>{
    const a=actual.roots.find(x=>x.id===r.id),d=df.roots.find(x=>x.id===r.id);
    if(!a||!d||a.stem!==r.stem||a.slot!==r.slot)return [];
    const rootContacts=contacts('natal:'+r.slot,'branch');
    const state=adverse(d.state)?'restricted':available(r.competingLocalState)&&a.state==='maintained'&&rootContacts.length===0?'available':d.state==='locally_relieved'?'explicit_relief':'withheld';
    return [{id:r.id,stem:r.stem,slot:r.slot,state,baseline:r.competingLocalState,actualState:a.state,depthState:d.state,depthRule:d.rule,contactIds:rootContacts.map(c=>c.id),appliedFindingIds:d.appliedFindingIds,claimIds:f.claimIds}];
   });
   const paths=s.paths.map(q=>{
    const natalFree=relations?.status==='resolved'&&!relations.value.some(r=>r.participants.some(v=>v.component==='stem'&&v.pillar===q.slot));
    const pathFree=natalFree&&!contacts('natal:'+q.slot,'stem').length;
    const originalIds=s.roots.filter(r=>r.stem===q.stem&&available(r.competingLocalState)).map(r=>r.id);
    const retained=roots.filter(r=>r.stem===q.stem&&r.state==='available'&&originalIds.includes(r.id));
    const restricted=roots.filter(r=>r.stem===q.stem&&r.state==='restricted');
    const oldRestricted=s.roots.filter(r=>r.stem===q.stem&&adverse(r.competingLocalState));
    const incoming=pathFree?af.links.filter(l=>l.kind==='incoming_principal_root_for_natal_stem'&&l.stem===q.stem&&l.exposedOccurrence==='natal:'+q.slot&&f.layers.some(a=>a.occurrenceKey===l.rootOccurrence)&&contacts(f.layers.find(a=>a.occurrenceKey===l.rootOccurrence)!.layerId,'branch').length===0):[];
    const state=!pathFree?'stem_contact_unsettled':incoming.length&&retained.length?'reinforced_exact_root_support':incoming.length&&oldRestricted.length&&!retained.length?'independent_replacement_root_support':incoming.length?'new_exact_root_support':retained.length&&restricted.length?'parallel_retained_and_restricted':retained.length?'retained_exact_root_support':restricted.length?'local_root_restriction':'withheld';
    return {id:q.id,stem:q.stem,slot:q.slot,state,originalRootIds:originalIds,retainedRootIds:pathFree?retained.map(r=>r.id):[],restrictedRootIds:restricted.map(r=>r.id),incomingRootIds:sortedUnique(incoming.map(r=>r.rootId)),incomingLinkIds:incoming.map(r=>r.id),natalRestrictedRootIds:oldRestricted.map(r=>r.id),exactStemFree:pathFree,claimIds:f.claimIds,wholeStemFunction:'withheld' as const};
   });
   return {frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,status:'resolved' as const,paths,roots,claimIds:f.claimIds,activeOccurrences:f.layers.map(l=>l.occurrenceKey)};
  };
  const independent=base.independent.map(frame),combined=base.combined.map(frame);
  const transitions=combined.slice(1).flatMap((b,j)=>{
   const a=combined[j]!;if(a.status!=='resolved'||b.status!=='resolved'||a.endExclusive!==b.start)return [];
   return b.paths.flatMap(q=>{
    const prior=a.paths.find(x=>x.id===q.id);
    if(!prior)return [];
    const regained=q.retainedRootIds.filter(id=>prior.restrictedRootIds.includes(id)&&q.originalRootIds.includes(id)&&a.roots.some(r=>r.id===id&&r.state==='restricted'&&r.contactIds.length>0&&r.appliedFindingIds.length>0)&&b.roots.some(r=>r.id===id&&r.state==='available'&&r.actualState==='maintained'&&r.contactIds.length===0));
    const added=q.incomingRootIds.filter(id=>!prior.incomingRootIds.includes(id));
    const ended=prior.incomingRootIds.filter(id=>!q.incomingRootIds.includes(id)&&a.activeOccurrences.some(o=>id.startsWith(o+':')&&!b.activeOccurrences.includes(o)));
    if(prior.state===q.state&&!regained.length&&!added.length&&!ended.length)return [];
    return [{id:q.id,beforeFrame:a.frameId,afterFrame:b.frameId,before:prior.state,after:q.state,regainedSameRootIds:regained,addedIndependentRootIds:added,endedSourceRootIds:ended,localRecovery:regained.length?'same_root_actual_maintenance_after_restriction':'withheld',wholeStemRecovery:'withheld' as const,claimIds:sortedUnique([...a.claimIds,...b.claimIds])}];
   });
  });
  const rootStates=(ids:readonly string[])=>s.roots.filter(r=>ids.includes(r.id)).map(r=>({id:r.id,state:r.competingLocalState,rule:r.competingRule}));
  const methodLinks=month.methodLinks.map(m=>{
   const method=original.integratedYongshin.methods.find(q=>q.method===m.method&&q.claimId===m.claimId);
   const keys=sortedUnique((method?.candidates??[]).flatMap(c=>c.paths.filter(q=>q.id===m.pathId&&q.component==='stem').map(q=>q.slot+':stem:'+q.stem)));
   const temporalExactPaths=keys.length===1?combined.flatMap(f=>f.paths.filter(q=>q.id===keys[0]&&q.incomingRootIds.length>0).map(q=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,state:q.state,rootIds:q.incomingRootIds,claimIds:q.claimIds}))):[];
   return {...m,competingRoots:rootStates(m.rootIds),exactStemPathKey:keys.length===1?keys[0]:null,temporalExactPaths};
  });
  const stemDependencies=s.stemDependencies.map(d=>({...d,continuity:combined.flatMap(f=>f.paths.filter(q=>d.competingIndependentRoots.some(x=>x.id===q.id)&&q.incomingRootIds.length>0).map(q=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,id:q.id,state:q.state,rootIds:q.incomingRootIds,claimIds:q.claimIds}))),wholeTransformation:'withheld' as const}));
  const value={status:valid?'resolved':'withheld',independent,combined,transitions,methodLinks,stemDependencies,priorClaimId:s.claim.claimId,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=sortedUnique([...s.claim.upstreamClaimRefs,...independent.flatMap(f=>f.claimIds),...combined.flatMap(f=>f.claimIds)]),sourceRefs=sortedUnique([...s.claim.sourceRefs,SOURCE.id]),factRefs=s.claim.factRefs;
  const claimId=contentId('v11_root_function_continuity',{snapshotId:snap.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snap.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'root_function_continuity'},claimType:'V11_ROOT_FUNCTION_CONTINUITY',subject:'exact_visible_stem_root_path',predicate:'independent_root_support_and_same_root_recovery',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-root-function-continuity',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-root-function-continuity',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
