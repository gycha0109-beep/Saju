import {getTenGod} from 'manseryeok';
import type {CanonicalSajuSnapshot} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import type {ExpertNatalResearchAssessment} from '../interpretation/expert-natal-research-assessment.js';
import {COMPOUND_JUDGMENT_SOURCES} from '../research/expert-v11-compound-sources.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
import type {FlowFrame} from './expert-temporal-flow-series.js';
import {reviewCareerRoutes} from './expert-domain-closure.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import {inspectCompoundCapacity,inspectCompoundTemporalMembers,reviewSpecialCompoundMechanisms,reviewTemporalFormation,type CompoundMemberEffect} from './expert-v11-compound-depth.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Path=Scenario['tongguanUse']['paths'][number];
type State='confirmed'|'conditional'|'withheld'|'damaged';
type Family='output'|'wealth'|'officer'|'resource'|'peer'|'other';
type Kind='output_wealth_officer'|'wealth_officer_resource';
const METHOD={id:'M-EXPERT-V11-COMPOUND-RESEARCH',version:'1.1.0-research'} as const;
const sources=COMPOUND_JUDGMENT_SOURCES.map(s=>s.sourceId);
const family=(god:string):Family=>['식신','상관'].includes(god)?'output':['정재','편재'].includes(god)?'wealth':['정관','편관'].includes(god)?'officer':['정인','편인'].includes(god)?'resource':['비견','겁재'].includes(god)?'peer':'other';
const roles:Record<Kind,readonly Family[]>={output_wealth_officer:['output','wealth','officer'],wealth_officer_resource:['wealth','officer','resource']};
export interface CompoundNode {id:string;key:string;tenGod:string;family:Family;state:string;factPath:string;roots:readonly string[]}
export interface CompoundLeg {from:string;to:string;state:State;proofId:string;claimIds:readonly string[];conditions:readonly string[]}
export interface CompoundCandidate {
 id:string;kind:Kind;nodes:readonly [CompoundNode,CompoundNode,CompoundNode];legs:readonly CompoundLeg[];
 connection:State;capacity:'confirmed'|'conditional'|'withheld'|'limited';
 constraints:readonly string[];complements:readonly string[];claimIds:readonly string[];
 oppositionId?:string;mediatorCandidateId?:string;capacityReview?:ReturnType<typeof inspectCompoundCapacity>;
}
const pair=(a:CompoundNode,b:CompoundNode)=>a.id!==b.id;
export function joinCompoundLegs(kind:Kind,nodes:readonly CompoundNode[],legs:readonly CompoundLeg[]){
 const [a,b,c]=roles[kind];
 const byId=new Map(nodes.map(n=>[n.id,n]));
 if(byId.size!==nodes.length)throw new Error('Ambiguous node identity');
 return legs.flatMap(l=>{
  const x=byId.get(l.from),y=byId.get(l.to);
  if(!x||!y||x.family!==a||y.family!==b||!pair(x,y)||!l.proofId||!l.claimIds.length)return [];
  return legs.flatMap(r=>{
   const z=byId.get(r.to);
   if(r.from!==y.id||!z||z.family!==c||!pair(y,z)||!pair(x,z)||!r.proofId||!r.claimIds.length)return [];
   const chain=[x,y,z] as const;
   const connection:State=[l,r].some(e=>e.state==='damaged')?'damaged':[l,r].some(e=>e.state==='withheld')?'withheld':
     [l,r].every(e=>e.state==='confirmed')&&chain.every(n=>n.state==='effective'&&n.roots.length>0)?'confirmed':'conditional';
   return [{nodes:chain,legs:[l,r],connection}];
  });
 });
}
type CapacityInput={kind:Kind;strength:string;connection:State;exactPatternSupport:boolean;exactResourceSupport:boolean;limitations:readonly string[];pending:readonly string[];special:boolean};
export function assessCompoundCapacity(x:CapacityInput):CompoundCandidate['capacity']{
 if(x.limitations.length||x.connection==='damaged')return 'limited';
 if(x.connection==='withheld'||x.special||!['strong','weak','balanced'].includes(x.strength))return 'withheld';
 if(x.connection!=='confirmed'||x.pending.length||!x.exactPatternSupport)return 'conditional';
 if(x.strength==='strong')return 'confirmed';
 // A weak/balanced natal verdict does not establish whole-chain capacity.
 // For officer -> resource use only an independently confirmed exact regulation.
 if(x.kind==='wealth_officer_resource'&&x.exactResourceSupport)return 'confirmed';
 return 'conditional';
}
function proofMap(p:PreparedExpertReading){
 const claims=new Map(p.context.evidenceCatalog.map(c=>[c.claimId,c]));
 const indexes=new Map(p.context.evidenceIndex.map(e=>[e.claimId,e]));
 const equal=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
 const duplicates=new Set<string>(),seen=new Set<string>();
 for(const c of p.context.evidenceCatalog){if(seen.has(c.claimId))duplicates.add(c.claimId);seen.add(c.claimId);}seen.clear();
 for(const e of p.context.evidenceIndex){if(seen.has(e.claimId))duplicates.add(e.claimId);seen.add(e.claimId);}
 const valid=(id:string)=>{const c=claims.get(id),e=indexes.get(id);return !duplicates.has(id)&&!!c&&!!e&&c.state==='active'&&c.snapshotId===p.person.snapshot.snapshotId&&c.sourceRefs.length>0&&c.factRefs.length>0&&equal(c.sourceRefs,e.sourceRefs)&&equal(c.factRefs,e.factRefs)&&equal(c.upstreamClaimRefs,e.upstreamClaimRefs)&&c.methodologyRef.id===e.methodologyRef.id&&c.methodologyRef.version===e.methodologyRef.version&&equal(c.ruleRefs.map(r=>r.ruleId+'@'+r.version),e.ruleRefs.map(r=>r.id+'@'+r.version));};
 return {claims,indexes,valid};
}
function nodeOf(s:Scenario,p:Path,snapshot:CanonicalSajuSnapshot):CompoundNode|undefined{
 const dm=s.pillars.day?.stem.value,stem=p.stem;
 if(!dm||!stem||p.channel==='branch_element'||p.slot==='day'&&p.channel==='visible_stem')return;
 const tenGod=getTenGod(dm,stem);
 const key=p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+stem;
 const h=snapshot.derivedFacts.hiddenStems?.[p.slot];
 const i=h?.status==='resolved'?h.value.indexOf(stem):-1;
 if(p.channel==='hidden_stem'&&i<0)return;
 return {id:p.id,key,tenGod,family:family(tenGod),state:p.state,factPath:p.channel==='visible_stem'?'pillars.'+p.slot+'.value.stem':'derivedFacts.hiddenStems.'+p.slot+'.value.'+i,roots:[...p.rootPositions]};
}
const negative=new Set(['damaged','limited','weakened','lost','countered','restricted']);
const positive=new Set(['maintained','strengthened','partially_strengthened','rescued','working','preserved','available']);
export interface CompoundFrameResult {frameId:string;start:string;endExclusive:string;layers:FlowFrame['layers'];dayunKnown:boolean;chainId:string;connection:State;capacity:CompoundCandidate['capacity'];observation:'maintained'|'strengthened'|'limited'|'damaged'|'ended'|'withheld';claimIds:readonly string[];recordRefs:readonly string[];conditions:readonly string[];routeKeys:readonly string[];sourceOccurrences:readonly string[];oppositions:readonly string[];memberEffects?:readonly CompoundMemberEffect[];holdCodes?:readonly string[];localContinuity?:boolean}
export function observeCompoundFrame(candidate:CompoundCandidate,frame:FlowFrame,valid:(id:string)=>boolean,original?:{get:(id:string)=>InterpretationClaim|undefined;baselineClaimId:string}):CompoundFrameResult{
 const usable=frame.eligible&&frame.start<frame.endExclusive&&frame.layers.length>0&&frame.layers.every(l=>l.start<=frame.start&&l.endExclusive>=frame.endExclusive)&&valid(frame.finalClaimId);
 const validRecord=(r:FlowFrame['records'][number])=>r.claimIds.length>0&&r.recordRefs.length>0&&r.evidence.length>0&&r.claimIds.every(valid)&&r.sourceOccurrences.every(id=>frame.layers.some(l=>l.occurrenceKey===id))&&(r.requiredOccurrences??[]).every(id=>frame.layers.some(l=>l.occurrenceKey===id));
 const exact=frame.records.filter(r=>r.method==='tongguan'&&r.kind==='action'&&candidate.oppositionId!==undefined&&candidate.mediatorCandidateId!==undefined&&r.role==='chain:'+candidate.oppositionId&&r.target===candidate.nodes[1].id&&r.recordRefs.includes(candidate.mediatorCandidateId)&&r.recordRefs.includes(candidate.oppositionId)&&validRecord(r));
 const memberKeys=new Set(candidate.nodes.flatMap(n=>[n.id,n.key]));
 const restrictions=frame.records.filter(r=>r.kind==='action'&&r.certainty==='confirmed'&&memberKeys.has(r.target)&&negative.has(r.state)&&r.conditions.includes('기능 방향:decrease')&&r.conditions.includes('목적:constrains')&&validRecord(r));
 const directRelations=frame.records.filter(r=>r.kind==='relation'&&r.certainty==='confirmed'&&r.role==='direct_method_relation'&&r.state==='actual_opposition'&&validRecord(r)&&r.target.split(' / ').some(v=>{try{const x:unknown=JSON.parse(v);return Array.isArray(x)&&typeof x[1]==='string'&&memberKeys.has(x[1]);}catch{return false;}}));
 const known=exact.length===1&&exact[0]!.certainty==='confirmed'?exact[0]:undefined;
 let observation:CompoundFrameResult['observation']='withheld',connection:State='withheld';
 if(usable){
  if(known&&negative.has(known.state)){observation=known.state==='lost'?'ended':known.state==='damaged'?'damaged':'limited';connection='damaged';}
  else if(known&&positive.has(known.state)&&candidate.connection==='confirmed'){observation=known.state==='strengthened'?'strengthened':'maintained';connection='confirmed';}
 }
 // Time-specific whole capacity is not inherited from natal capacity.
 const memberReview=usable&&original?inspectCompoundTemporalMembers(candidate,frame,original.get,original.baselineClaimId):undefined;
 // An exact loss or injury of an essential occurrence is sufficient for a bounded
 // chain restriction even when the other endpoints cannot be settled.
 // A local root restriction alone never certifies whole-chain cessation.
 const memberConflict=memberReview!==undefined&&connection==='confirmed'&&memberReview.state!=='withheld';
 if(memberConflict){connection='withheld';observation='withheld';}
 if(!memberConflict&&memberReview&&connection==='withheld'&&candidate.connection==='confirmed'){
  if(memberReview.state==='ended'||memberReview.state==='damaged'){connection='damaged';observation=memberReview.state;}
  else if(memberReview.state==='limited'){connection='conditional';observation='limited';}
 }
 const capacity:CompoundCandidate['capacity']=connection==='damaged'||observation==='limited'||memberConflict||usable&&(directRelations.length>0||restrictions.length>0)?'limited':connection==='confirmed'?'conditional':'withheld';
 const records=usable?[...exact,...restrictions,...directRelations]:[];
 return {frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,layers:frame.layers,dayunKnown:frame.dayunKnown,chainId:candidate.id,connection,capacity,observation,claimIds:sortedUnique([...(usable?[frame.finalClaimId]:[]),...records.flatMap(r=>r.claimIds),...(memberReview?.claimIds??[])]),recordRefs:sortedUnique([...records.flatMap(r=>r.recordRefs),...(memberReview?.recordRefs??[])]),routeKeys:sortedUnique(exact.flatMap(r=>r.routeKeys)),sourceOccurrences:sortedUnique(records.flatMap(r=>r.sourceOccurrences)),oppositions:sortedUnique(directRelations.flatMap(r=>r.recordRefs)),conditions:sortedUnique([...frame.holdReasons,...records.flatMap(r=>r.conditions),...(frame.dayunKnown?[]:['대운 미확정: 부분 기간 관찰']), '전체 감당의 시간별 독립 근거는 별도'] ),...(memberReview?{memberEffects:memberReview.members,holdCodes:sortedUnique([...memberReview.holdCodes,...(memberConflict?['chain_member_conflict']:[])]),localContinuity:memberReview.localContinuity??false}:{})};
}
export function compareCompoundFrames(a:CompoundFrameResult,b:CompoundFrameResult){
 const comparable=a.chainId===b.chainId&&a.endExclusive===b.start&&a.dayunKnown===b.dayunKnown&&a.layers.map(l=>l.kind).sort().join()===b.layers.map(l=>l.kind).sort().join()&&a.claimIds.length>0&&b.claimIds.length>0;
 const before=a.connection,after=b.connection;
 const state=!comparable||before==='withheld'||after==='withheld'?'withheld':before==='damaged'&&after==='confirmed'?'recovered':after==='conditional'&&b.observation==='limited'&&before==='confirmed'?'partially_limited':after==='damaged'&&before==='confirmed'?b.observation==='ended'?'ended':'partially_damaged':before==='confirmed'&&after==='confirmed'?b.observation==='strengthened'?'strengthened':a.routeKeys.join('|')!==b.routeKeys.join('|')||a.sourceOccurrences.join('|')!==b.sourceOccurrences.join('|')?'condition_changed':'maintained':'condition_changed';
 return {chainId:a.chainId,beforeFrameId:a.frameId,afterFrameId:b.frameId,at:b.start,state,claimIds:sortedUnique([...a.claimIds,...b.claimIds]),recordRefs:sortedUnique([...a.recordRefs,...b.recordRefs]),capacityChange:!comparable?'withheld':a.capacity===b.capacity?'same_observed_state':b.capacity==='limited'?'limitation_observed':a.capacity==='limited'?'limitation_no_longer_confirmed':'condition_changed',wholeCapacityRecoveryAuthorized:false as const};
}
export function reviewExpertCompoundJudgment(p:PreparedExpertReading){
 const proof=proofMap(p),{snapshot,assessment,chronology}=p.person;
 if(assessment.snapshotId!==snapshot.snapshotId||assessment.calculationHash!==snapshot.calculationHash)throw new Error('Snapshot mismatch');
 const knownTime=p.person.birth.time.known&&assessment.scenarios.length===1;
 const scenarios=assessment.scenarios.map(s=>{
  const t=s.tongguanUse;
  const nodes=t.paths.flatMap(path=>nodeOf(s,path,snapshot)??[]);
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const valid=(id:string)=>proof.valid(id)&&proof.claims.get(id)?.scenarioRef===s.scenarioRef;
  const candidates:CompoundCandidate[]=[];
  const directLegs:CompoundLeg[]=[];
  const localControls:CompoundLeg[]=[];
  const candidateLegs:CompoundLeg[]=[];
  const strength=s.strengthJudgment;
  const strengthId=strength.claim?.claimId;
  const general=p.context.domains.find(d=>d.domain==='general')?.synthesis;
  if(knownTime&&strengthId&&valid(strengthId)){
   for(const r of strength.roleInteractions){
    const a=nodes.find(n=>n.key.startsWith(r.from+':stem:')),b=nodes.find(n=>n.key.startsWith(r.to+':stem:'));
    if(a&&b)(r.kind==='generation'?directLegs:localControls).push({from:a.id,to:b.id,state:a.state==='effective'&&b.state==='effective'?'confirmed':'conditional',proofId:strengthId+':'+r.from+':'+r.to,claimIds:[strengthId],conditions:[r.kind==='generation'?'기존 원국 실제 천간 생조 관계':'기존 원국 실제 천간 극제 관계']});
   }
  }
  const add=(kind:Kind,joined:ReturnType<typeof joinCompoundLegs>[number],oppositionId?:string,mediatorCandidateId?:string)=>{
   const ns=joined.nodes,keys=new Set(ns.map(n=>n.key)),ids=new Set(ns.map(n=>n.id));
   const limitations:string[]=[],pending:string[]=[],complements:string[]=[];
   const upstream=new Set(joined.legs.flatMap(l=>l.claimIds));
   const use=(id:string)=>{if(valid(id)){upstream.add(id);return true;}pending.push('원본 근거 미확인: '+id);return false;};
   if(strengthId)use(strengthId);else pending.push('원국 강약 원본 Claim 부재');
   const geo=s.gejuUse;
   const pattern=s.patternJudgment;
   const geoMatches=geo.routes.filter(r=>keys.has(r.helper.position+':'+r.helper.component+':'+r.helper.stem)&&(/재성이 정관|재성을 생함|정관이 인성/.test(r.action)));
   const capacityReview=inspectCompoundCapacity(s,{kind,nodes:ns,connection:joined.connection},valid);
   const exactPatternSupport=capacityReview.exactPatternSupport;
   for(const id of capacityReview.claimIds)upstream.add(id);
   if(geoMatches.length){use(geo.claim.claimId);if(geoMatches.some(r=>r.state!=='confirmed'||r.balancePending||r.opposing.length))pending.push('관련 격국 경로의 감당 또는 반대 조건 미확정');}
   if(pattern.monthLimits?.length){use(pattern.claim.claimId);pending.push('월령 제한 보존');}
   if(ns.some(n=>n.tenGod==='편관'))pending.push('칠살 연쇄는 정관 연쇄와 별도 감당 연구 필요');
   if(ns.some(n=>n.tenGod==='상관'))pending.push('상관생재와 상관견관의 독립 제약 검토 필요');
   if(ns.some(n=>n.state==='damaged'))limitations.push('연쇄 구성 경로의 기존 손상');
   if(ns.some(n=>n.state!=='effective'||!n.roots.length))pending.push('구성 경로의 실제 통근·투출 미확정');
   const side=t.sideEffects.filter(x=>ids.has(x.mediatorPathId)||x.affectedPathId!==undefined&&ids.has(x.affectedPathId));
   if(side.length&&use(t.claim.claimId))for(const r of side)(r.state==='confirmed'?limitations:pending).push(r.id+': '+r.explanation);
   const related=general?.functions.filter(f=>f.occurrence.keys.some(k=>keys.has(k)))??[];
   for(const f of related){
    for(const r of f.relations.filter(r=>r.relation==='actual_opposition'||r.relation==='complementary')){
     if(use(s.integratedYongshin.claim.claimId))(r.relation==='actual_opposition'?limitations:complements).push(r.left+'/'+r.right+': '+r.pathKey);
    }
    for(const r of f.methodPaths.filter(r=>keys.has(r.pathKey)&&r.direction!=='favorable')){
     if(use(r.claimId))(r.certainty==='confirmed'&&r.direction==='unfavorable'?limitations:pending).push(r.method+': '+r.action);
    }
   }
   const exactResourceSupport=capacityReview.exactResourceSupport;
   if(exactResourceSupport)complements.push('동일 관성에 대한 인성의 확정 억부 조절');
   for(const m of capacityReview.medicine.filter(m=>m.resolved))complements.push('동일 대상 병약의 국소 해소: '+m.diseaseId+' / '+m.medicineId);
   const special=strength.verdict==='special_structure_review_required'||strength.specialReview.some(r=>r.state==='credible_candidate'||r.state==='conflicts_with_ordinary');
   const connection=knownTime?joined.connection:'withheld';
   const capacity=assessCompoundCapacity({kind,strength:strength.verdict,connection,exactPatternSupport,exactResourceSupport,limitations,pending,special});
   const id=contentId('v11_compound',{snapshotId:snapshot.snapshotId,scenario:s.scenarioRef,kind,nodes:ns.map(n=>n.id),oppositionId,mediatorCandidateId});
   candidates.push({id,kind,nodes:ns,legs:joined.legs,connection,capacity,constraints:sortedUnique([...limitations,...pending,...(!exactPatternSupport?['동일 중심 격·감당의 확인 근거 부족']:[])]),complements:sortedUnique(complements),claimIds:sortedUnique([...upstream]),capacityReview,...(oppositionId?{oppositionId}:{}),...(mediatorCandidateId?{mediatorCandidateId}:{})});
  };
  if(knownTime&&valid(t.claim.claimId)){
   for(const o of t.oppositions){
    if(o.sourcePathIds.length!==1||o.targetPathIds.length!==1)continue;
    const a=byId.get(o.sourcePathIds[0]!),c=byId.get(o.targetPathIds[0]!);
    if(!a||!c)continue;
    for(const m of t.candidates.filter(m=>m.oppositionId===o.id)){
     const b=byId.get(m.pathId);
     if(!b)continue;
     for(const kind of Object.keys(roles) as Kind[]){
      if([a.family,b.family,c.family].join()!==roles[kind].join())continue;
      const state:State=m.state==='established'&&o.state==='confirmed'&&m.sourceConnection&&m.targetConnection?'confirmed':m.pathState==='damaged'?'damaged':m.state==='restricted'?'withheld':'conditional';
      const ls:CompoundLeg[]=[{from:a.id,to:b.id,state:m.sourceConnection?state:'withheld',proofId:m.id+':source',claimIds:[t.claim.claimId],conditions:m.conditions},{from:b.id,to:c.id,state:m.targetConnection?state:'withheld',proofId:m.id+':target',claimIds:[t.claim.claimId],conditions:m.conditions}];
      candidateLegs.push(...ls);
      for(const j of joinCompoundLegs(kind,[a,b,c],ls))add(kind,j,o.id,m.id);
     }
    }
   }
  }
  for(const kind of Object.keys(roles) as Kind[])for(const j of joinCompoundLegs(kind,nodes,directLegs))if(!candidates.some(c=>c.kind===kind&&c.nodes.every((n,i)=>n.id===j.nodes[i]!.id)))add(kind,j);
  const time=knownTime?chronology?.scenarios.find(c=>c.natalClaimId===s.integratedYongshin.claim.claimId):undefined;
  const original={get:(id:string)=>valid(id)?proof.claims.get(id):undefined,baselineClaimId:t.claim.claimId};
  const series=candidates.flatMap(c=>(time?.frames??[]).map(f=>observeCompoundFrame(c,f,valid,original)));
  const independent=candidates.flatMap(c=>(time?.parentFrames??[]).map(f=>observeCompoundFrame(c,f,valid,original)));
  const transitions=candidates.flatMap(c=>{const f=series.filter(x=>x.chainId===c.id).sort((a,b)=>a.start.localeCompare(b.start));return f.slice(1).map((b,i)=>compareCompoundFrames(f[i]!,b));});
  const localLegs=[...directLegs,...candidateLegs];
  const careerRoutes=valid(s.gejuUse.claim.claimId)?reviewCareerRoutes(s.gejuUse.routes,s.patternJudgment).map(r=>({...r,claimId:s.gejuUse.claim.claimId})):[];
  const temporalCandidates=(time?[...time.frames,...time.parentFrames]:[]).flatMap(f=>{
   if(!f.eligible||!valid(f.finalClaimId))return [];
   return f.records.flatMap(r=>{
    if(r.method!=='tongguan'||r.kind!=='action'||!r.role.startsWith('new_chain:')||!r.claimIds.length||!r.claimIds.every(valid)||!r.recordRefs.length||!r.evidence.length)return [];
    const o=t.oppositions.find(o=>r.role==='new_chain:'+o.id&&r.recordRefs.includes(o.id));
    if(!o||!valid(t.claim.claimId)||o.sourcePathIds.length!==1||o.targetPathIds.length!==1)return [];
    const a=byId.get(o.sourcePathIds[0]!),c=byId.get(o.targetPathIds[0]!);
    const layer=f.layers.find(l=>r.target.startsWith(l.occurrenceKey+':stem:')&&r.exclusiveOccurrence===l.occurrenceKey&&r.sourceOccurrences.includes(l.occurrenceKey));
    const dm=s.pillars.day?.stem.value;
    if(!a||!c||!layer||!dm)return [];
    const stem=layer.pillar.slice(0,1) as NonNullable<Path['stem']>;
    if(r.target!==layer.occurrenceKey+':stem:'+stem)return [];
    const god=getTenGod(dm,stem);
    const kind=(Object.keys(roles) as Kind[]).find(k=>roles[k].join()===[a.family,family(god),c.family].join());
    return kind?[{kind,frameId:f.id,start:f.start,endExclusive:f.endExclusive,layers:f.layers,sourceOccurrence:layer.occurrenceKey,nodes:[a.id,r.target,c.id],tenGod:god,connection:'conditional' as const,capacity:'withheld' as const,upstreamState:r.state,claimIds:sortedUnique([f.finalClaimId,...r.claimIds,t.claim.claimId]),recordRefs:r.recordRefs,conditions:r.conditions}]:[];
   });
  });
  const summaries=(Object.keys(roles) as Kind[]).map(kind=>{
   const [a,b,c]=roles[kind],related=candidates.filter(x=>x.kind===kind);
   const first=localLegs.filter(l=>byId.get(l.from)?.family===a&&byId.get(l.to)?.family===b);
   const second=localLegs.filter(l=>byId.get(l.from)?.family===b&&byId.get(l.to)?.family===c);
   return {kind,confirmedConnections:related.filter(x=>x.connection==='confirmed').map(x=>x.id),confirmedCapacity:related.filter(x=>x.capacity==='confirmed').map(x=>x.id),independentLegs:first.length>0&&second.length>0&&!first.some(l=>second.some(r=>l.to===r.from)),firstLegs:first,secondLegs:second,holds:related.length?[]:['동일 경로의 두 생조 작용 근거 미확정']};
  });
  const specialMechanisms=knownTime?reviewSpecialCompoundMechanisms(s,nodes,valid):[];
  const formationReviews=(time&&valid(t.claim.claimId)?[...time.frames,...time.parentFrames]:[]).flatMap(f=>reviewTemporalFormation(s,nodes,f,original.get));
  const value={knownTime,scenarioRef:s.scenarioRef,candidates,summaries,localControls,careerRoutes,specialMechanisms,series,independent,temporalCandidates,formationReviews,transitions,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const,eventPredictionAuthorized:false as const};
  const upstreamClaimRefs=sortedUnique([...(valid(s.integratedYongshin.claim.claimId)?[s.integratedYongshin.claim.claimId]:[]),...candidates.flatMap(c=>c.claimIds),...localLegs.flatMap(l=>l.claimIds),...localControls.flatMap(l=>l.claimIds),...careerRoutes.map(r=>r.claimId),...specialMechanisms.flatMap(r=>r.claimIds),...series.flatMap(f=>f.claimIds),...independent.flatMap(f=>f.claimIds),...temporalCandidates.flatMap(f=>f.claimIds),...formationReviews.flatMap(f=>f.claimIds)]);
  const originals=upstreamClaimRefs.flatMap(id=>proof.claims.get(id)??[]);
  const factRefs=sortedUnique([...originals.flatMap(c=>c.factRefs),...candidates.flatMap(c=>c.nodes.map(n=>n.factPath))]);
  const sourceRefs=sortedUnique([...sources,...originals.flatMap(c=>c.sourceRefs)]);
  const claimId=contentId('expert_v11_compound_research',{snapshotId:snapshot.snapshotId,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,...(s.scenarioRef===undefined?{}:{scenarioRef:s.scenarioRef}),taxonomy:{tier:'T8',category:'general',subcategory:'compound_research'},claimType:'EXPERT_V11_COMPOUND_RESEARCH',subject:'same_occurrence_generation_chain',predicate:'research_structure_and_capacity_review',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'expert-v11-compound-research.v1.1',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'expert-v11-compound-research.v1.1',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
