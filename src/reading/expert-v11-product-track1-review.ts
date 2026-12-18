import {reuseExpertResearchReading,type PreparedExpertReading,type ExpertIntegratedReading} from './expert-reading-registry.js';
import {resolveDomainOccurrence,selectExactDomainRecords} from './expert-domain-context.js';
import {sortedUnique} from './expert-temporal-final-relations.js';
import {CHAPTER_FAMILIES,type ChapterFamily} from '../research/expert-seven-chapter-rules.js';
import {TRACK1_SOURCES} from '../research/expert-v11-product-track1-sources.js';
import {getTenGod} from 'manseryeok';
import type {HeavenlyStem,TenGod} from '../contracts/calculation.js';
import {compareFlowFrames,type FlowRecord,type FlowFrame,type FlowChange} from './expert-temporal-flow-series.js';
import type {assessTemporalActualEffects} from './expert-temporal-actual-effects.js';

export const TRACK1_CHAPTERS=['wealth.invest','career.aptitude','career.change','business.aptitude'] as const;
export type Track1Chapter=typeof TRACK1_CHAPTERS[number];
type State='established'|'limited'|'not_established'|'withheld';
type Family=ChapterFamily;
type Fn=PreparedExpertReading['context']['domains'][number]['synthesis']['functions'][number];
type Evidence={claimIds:readonly string[];recordRefs:readonly string[];factPaths:readonly string[];sourceRefs:readonly string[]};
type Finding={id:string;state:State;meaning:string;reason:string;evidence:Evidence};
const families=Object.keys(CHAPTER_FAMILIES) as Family[];
const belongs=(god:TenGod,f:Family)=>(CHAPTER_FAMILIES[f] as readonly TenGod[]).includes(god);
const eq=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
const working=(f:Fn)=>f.strength.some(x=>x.state==='effective')||f.functional.some(x=>x.state==='working')||f.localPaths.some(x=>x.state==='effective');
const restricted=(f:Fn)=>f.strength.some(x=>x.state==='restricted')||f.functional.some(x=>x.state==='limited')||f.localPaths.some(x=>x.state==='damaged')||f.stemSettlements.some(x=>x.state==='impaired'||x.state==='constrained');
const pos=['working','preserved','available','maintained','unchanged','strengthened','partially_strengthened','rescued','reinforced','formed'];
const neg=['weakened','limited','damaged','lost','countered'];
const src=(...sources:(keyof typeof TRACK1_SOURCES)[])=>sources.map(x=>TRACK1_SOURCES[x].id);
const label:Record<State,string>={established:'성립',limited:'제한',not_established:'불성립',withheld:'유보'};
const changeLabel:Record<FlowChange['state'],string>={maintained:'유지',strengthened:'강화',weakened:'국소 약화',limited:'국소 제한',damaged:'국소 손상',ended:'국소 기능 종료',formed:'신규 형성',recovered:'국소 회복',source_ended:'시간 출처 종료',condition_changed:'조건 변경',route_changed:'경로 변경',newly_observed:'새 기록 관찰',withheld:'유보'};
const empty:Evidence={claimIds:[],recordRefs:[],factPaths:[],sourceRefs:[]};
const combine=(...items:Evidence[]):Evidence=>({claimIds:sortedUnique(items.flatMap(x=>x.claimIds)),recordRefs:sortedUnique(items.flatMap(x=>x.recordRefs)),factPaths:sortedUnique(items.flatMap(x=>x.factPaths)),sourceRefs:sortedUnique(items.flatMap(x=>x.sourceRefs))});
const finding=(id:string,state:State,meaning:string,reason:string,evidence:Evidence=empty):Finding=>({id,state,meaning,reason,evidence});
function keys(f:Fn){return sortedUnique([...f.occurrence.keys,...f.supportingRootKeys,...f.localPaths.map(x=>x.id),...f.methodPaths.map(x=>x.pathId)]);}
function recordProof(r:FlowRecord,frame:FlowFrame,chronologyId:string):Evidence{return {claimIds:sortedUnique([...r.claimIds,chronologyId,frame.finalClaimId]),recordRefs:r.recordRefs,factPaths:[],sourceRefs:[]};}
function changeProof(c:FlowChange,chronologyId:string):Evidence{return {claimIds:sortedUnique([...c.claimIds,chronologyId]),recordRefs:sortedUnique([...c.beforeRefs,...c.afterRefs]),factPaths:[],sourceRefs:[]};}
export interface Track1Context { employment?:'employed'|'not_employed'|'unknown'; currentRole?:string; }
export function reviewExpertV11ProductTrack1(p:PreparedExpertReading,chapterId:Track1Chapter,context:Track1Context={},originalReading?:ExpertIntegratedReading){
  if(!TRACK1_CHAPTERS.includes(chapterId))throw new Error('Unknown track 1 chapter');
  const original=reuseExpertResearchReading(p,[chapterId],originalReading);
  const native=original.originals.seven.find(r=>r.chapterId===chapterId)!;
  const {person}=p;
  const {snapshot,assessment,chronology}=person;
  const n=assessment.scenarios.length===1&&assessment.scenarios[0]?.scenarioRef===undefined?assessment.scenarios[0]:undefined;
  const c=n&&chronology?.scenarios.length===1&&chronology.scenarios[0]?.natalClaimId===n.integratedYongshin.claim.claimId?chronology.scenarios[0]:undefined;
  const g=p.context.domains.find(d=>d.domain==='general')!.synthesis;
  const claimMap=new Map<string,typeof original.evidenceCatalog>();
  const indexMap=new Map<string,typeof original.evidenceIndex>();
  for(const x of original.evidenceCatalog)claimMap.set(x.claimId,[...(claimMap.get(x.claimId)??[]),x]);
  for(const x of original.evidenceIndex)indexMap.set(x.claimId,[...(indexMap.get(x.claimId)??[]),x]);
  const validClaim=(id:string)=>{const a=claimMap.get(id)??[],b=indexMap.get(id)??[];return a.length===1&&b.length===1&&a[0]!.snapshotId===snapshot.snapshotId&&a[0]!.scenarioRef===undefined&&a[0]!.state==='active'&&eq(a[0]!.sourceRefs,b[0]!.sourceRefs)&&eq(a[0]!.factRefs,b[0]!.factRefs)&&eq(a[0]!.upstreamClaimRefs,b[0]!.upstreamClaimRefs);};
  const allValid=(ids:readonly string[])=>ids.length>0&&ids.every(validClaim);
  const complete=!!n&&snapshot.pillars.hour.status==='resolved';
  const raw=g.functions.filter(f=>f.occurrence.channel!=='branch');
  const exact=raw.filter(f=>{const o=resolveDomainOccurrence(snapshot,f.occurrence.factPath);return raw.filter(x=>x.occurrence.factPath===f.occurrence.factPath).length===1&&o!==undefined&&o.stem===f.occurrence.stem&&o.tenGod===f.occurrence.tenGod&&eq(o.keys,f.occurrence.keys)&&allValid(f.claimIds);});
  const paths=exact.map(f=>({family:families.find(x=>belongs(f.occurrence.tenGod,x))!,occurrence:f.occurrence,keys:keys(f),working:working(f),restricted:restricted(f),strength:f.strength,functional:f.functional,roots:sortedUnique([...f.functional.flatMap(x=>x.activeRoots),...f.localPaths.filter(x=>x.state==='effective').flatMap(x=>x.rootPositions)]),localPaths:f.localPaths,methods:f.methodPaths,settlements:f.stemSettlements,claimIds:f.claimIds}));
  const fp=(family:Family)=>paths.filter(x=>x.family===family);
  const proof=(ps:typeof paths):Evidence=>({claimIds:sortedUnique(ps.flatMap(x=>x.claimIds)),recordRefs:sortedUnique(ps.flatMap(x=>x.localPaths.map(y=>y.id))),factPaths:sortedUnique(ps.map(x=>x.occurrence.factPath)),sourceRefs:[]});
  const activity=(family:Family,meaning:string,sources:readonly string[]):Finding=>{
    const ps=fp(family),active=ps.filter(x=>x.working),limits=ps.filter(x=>x.restricted),ev=combine(proof(ps),{...empty,sourceRefs:sources});
    if(!complete||raw.some(f=>belongs(f.occurrence.tenGod,family)&&!exact.includes(f)))return finding(family,'withheld',meaning,'원국 또는 정확 근거가 불완전합니다.',ev);
    if(limits.length)return finding(family,'limited',meaning,active.length?'유효 경로와 제한이 공존합니다. 상쇄하지 않습니다.':'실제 국소 제약이 확인됩니다.',ev);
    if(active.length)return finding(family,'established',meaning,'개별 기능의 실제 작용이 확인됩니다.',ev);
    return finding(family,ps.length?'withheld':'not_established',meaning,ps.length?'십신 관찰만으로 실효를 확정할 수 없습니다.':'해당 원국 발생 위치가 관찰되지 않습니다.',ev);
  };
  const ids=(f:Family)=>new Set(fp(f).flatMap(x=>x.localPaths.filter(y=>y.method==='bingyak').map(y=>y.id)));
  const pressure=(from:Family,to:Family,id:string,meaning:string,sources:readonly string[])=>{
    const a=ids(from),b=ids(to);
    const diseases=g.diseases.filter(d=>(d.kind==='control_pressure'||d.kind==='concentration_pressure'||d.kind==='compound_pressure'&&(d.id.startsWith('control_pressure:')||d.id.startsWith('concentration_pressure:')))&&!d.blockerElement&&d.sourcePathIds.length>0&&d.targetPathIds.length>0&&d.sourcePathIds.every(x=>a.has(x))&&d.targetPathIds.every(x=>b.has(x)));
    const verified=!!n&&validClaim(n.bingyakUse.claim.claimId)&&diseases.every(d=>n.bingyakUse.diseases.some(x=>x.id===d.id&&eq(x.sourcePathIds,d.sourcePathIds)&&eq(x.targetPathIds,d.targetPathIds)&&x.state===d.state));
    const confirmed=verified?diseases.filter(d=>d.state==='confirmed'):[];
    const remedies=verified?g.medicines.filter(m=>m.state==='effective'&&m.diseaseIds.some(x=>confirmed.some(d=>d.id===x))&&m.pathIds.length>0&&m.pathIds.every(x=>paths.some(p=>p.localPaths.some(y=>y.id===x&&y.state==='effective')))&&n!.bingyakUse.medicines.some(x=>x.id===m.id&&x.state===m.state&&eq(x.diseaseIds,m.diseaseIds)&&eq(x.pathIds,m.pathIds))):[];
    const positions=['year','month','day','hour'];
    const medicineBindings=remedies.flatMap(m=>confirmed.filter(d=>m.diseaseIds.includes(d.id)).flatMap(d=>{
      const endpoints=[...d.sourcePathIds,...d.targetPathIds,...d.blockerPathIds];
      const local=m.pathIds.filter(id=>{
        const a=n!.bingyakUse.paths.find(p=>p.id===id&&p.state==='effective');
        return a!==undefined&&!endpoints.includes(id)&&endpoints.some(key=>{
          const b=n!.bingyakUse.paths.find(p=>p.id===key);
          return b!==undefined&&Math.abs(positions.indexOf(a.slot)-positions.indexOf(b.slot))<=1;
        });
      });
      return local.length?[{diseaseId:d.id,medicineId:m.id,pathIds:local}]:[];
    }));
    const exactRemedies=remedies.filter(m=>medicineBindings.some(b=>b.medicineId===m.id));
    const used=paths.filter(x=>x.localPaths.some(y=>diseases.some(d=>d.sourcePathIds.includes(y.id)||d.targetPathIds.includes(y.id))||medicineBindings.some(m=>m.pathIds.includes(y.id))));
    const evidence=combine(proof(used),{claimIds:verified&&diseases.length?[n!.bingyakUse.claim.claimId]:[],recordRefs:sortedUnique([...diseases.map(x=>x.id),...exactRemedies.map(x=>x.id)]),factPaths:[],sourceRefs:sources});
    return {finding:finding(id,confirmed.length?'limited':!complete||diseases.length?'withheld':!fp(from).length||!fp(to).length?'not_established':'withheld',meaning,confirmed.length?'정확한 출발·대상 경로의 실제 제어가 확인됩니다.':'실제 제어 미확정; 제약 부재를 보장하지 않습니다.',evidence),diseases:confirmed,remedies:exactRemedies,medicineBindings};
  };
  const generation=(from:Family,to:Family,id:string,meaning:string,sources:readonly string[])=>{
    const edge=native.rules.find(x=>x.from===from&&x.to===to&&x.kind==='generation');
    const routes=edge?.routes.filter(r=>r.state==='confirmed'&&fp(from).concat(fp(to)).some(x=>x.occurrence.keys.includes(r.helper.position+':'+r.helper.component+':'+r.helper.stem)))??[];
    const verified=!!n&&validClaim(n.gejuUse.claim.claimId)&&validClaim(native.claim.claimId);
    const ev=combine(proof(fp(from).concat(fp(to))),{claimIds:verified&&routes.length?[n!.gejuUse.claim.claimId,native.claim.claimId]:[],recordRefs:[],factPaths:[],sourceRefs:sources});
    return {finding:finding(id,verified&&routes.length?'established':complete&&(!fp(from).length||!fp(to).length)?'not_established':'withheld',meaning,verified&&routes.length?'기존 격국의 국소 생조 경로 확인; 전체 연쇄와 별개입니다.':'단순 공존이나 방향 쌍으로 생조를 확정하지 않습니다.',ev),routes:verified?routes:[]};
  };
  const rawFrames=c?[...new Map([...c.parentFrames,...c.frames].map(f=>[f.id,f])).values()]:[];
  const originals=new Map(rawFrames.map(f=>[f.id,f]));
  const jointIds=new Set(c?.frames.map(f=>f.id)??[]);
  const scopes=c?.trajectories.flatMap(t=>t.slices.flatMap(s=>{
    const f=originals.get(s.parentFrameId);
    if(!f||!f.eligible||f.finalClaimId!==s.finalClaimId||f.start>s.start||s.start>=s.endExclusive||s.endExclusive>f.endExclusive||!eq(f.layers.map(l=>l.occurrenceKey),s.occurrenceKeys)||f.layers.map(l=>l.kind).sort().join('_')!==t.kind.split('_').sort().join('_'))return [];
    return [{...f,id:s.id,start:s.start,endExclusive:s.endExclusive,dayunKnown:true,scope:t.kind,sourceFrameId:f.id}];
  }))??[];
  const frames=[...rawFrames.filter(f=>f.eligible).map(f=>({...f,scope:jointIds.has(f.id)?'joint':'parent_'+f.layers.map(l=>l.kind).sort().join('_'),sourceFrameId:f.id})),...scopes];
  const frameMap=new Map(frames.map(f=>[f.id,f]));
  const transitions=c?[...c.transitions.map(t=>({...t,scope:'joint'})),...c.trajectories.flatMap(trajectory=>trajectory.transitions.flatMap(t=>{
    const before=frameMap.get(t.beforeId),after=frameMap.get(t.afterId);
    if(!before||!after||before.scope!==trajectory.kind||after.scope!==trajectory.kind||before.endExclusive!==after.start||after.start!==t.at||t.status!=='compared')return [];
    const restored=compareFlowFrames(before,after);
    if(restored.status!=='compared'||!eq(t.changes.map(q=>q.id),restored.changes.filter(q=>q.state!=='maintained').map(q=>q.id)))return [];
    return [{...t,changes:restored.changes,scope:trajectory.kind}];
  }))]:[];
  const temporal=(family:Family)=>{
    const ps=fp(family),allKeys=sortedUnique(ps.flatMap(x=>x.keys));
    const observations=frames.flatMap(frame=>{
      const dm=snapshot.derivedFacts.dayMaster;
      const incoming=dm.status==='resolved'?frame.layers.flatMap(l=>{
        const stem=l.pillar.slice(0,1) as HeavenlyStem,tenGod=getTenGod(dm.value.value,stem);
        const key=l.occurrenceKey+':stem:'+stem;
        return belongs(tenGod,family)?[{factPath:key,keys:[key],stem,tenGod,channel:'temporal' as const,slot:l.kind}]:[];
      }):[];
      return selectExactDomainRecords(frame,[...allKeys,...incoming.flatMap(o=>o.keys)]).filter(r=>r.kind==='root'||r.kind==='action').filter(r=>r.certainty==='confirmed'&&r.recordRefs.length>0&&new Set(r.recordRefs).size===r.recordRefs.length&&r.evidence.length>0&&allValid([...r.claimIds,c!.claim.claimId,frame.finalClaimId])).flatMap(record=>{
      if(record.sourceOccurrences.some(k=>!frame.layers.some(l=>l.occurrenceKey===k)))return [];
      if(frame.records.filter(r=>r.key===record.key).length!==1)return [];
      const incomingMatch=incoming.filter(o=>o.keys.includes(record.target));
      const matched=ps.filter(x=>x.occurrence.keys.includes(record.target)||x.localPaths.some(y=>y.id===record.target)||x.methods.some(y=>y.pathId===record.target));
      if(incomingMatch.length+matched.length!==1)return [];
      const occurrence=incomingMatch[0]??matched[0]!.occurrence;
      return [{frameId:frame.id,sourceFrameId:frame.sourceFrameId,scope:frame.scope,start:frame.start,endExclusive:frame.endExclusive,layers:frame.layers,record,occurrence,evidence:combine(recordProof(record,frame,c!.claim.claimId),proof(matched))}];
    });});
    const changes=c?transitions.flatMap(t=>t.changes.filter(x=>x.certainty==='confirmed'&&(x.kind==='action'||x.kind==='root')&&x.evidence.length>0&&allValid([...x.claimIds,c.claim.claimId])).flatMap(change=>{
      const bf=frameMap.get(t.beforeId),af=frameMap.get(t.afterId);
      if(!bf||!af||bf.scope!==t.scope||af.scope!==t.scope||bf.endExclusive!==af.start||af.start!==t.at||t.status!=='compared'||change.sourceOccurrences.some(k=>![...bf.layers,...af.layers].some(l=>l.occurrenceKey===k)))return [];
      const before=observations.filter(o=>o.frameId===t.beforeId&&o.record.key===change.key&&change.beforeRefs.length>0&&change.beforeRefs.every(r=>o.record.recordRefs.includes(r)));
      const after=observations.filter(o=>o.frameId===t.afterId&&o.record.key===change.key&&change.afterRefs.length>0&&change.afterRefs.every(r=>o.record.recordRefs.includes(r)));
      if(before.length>1||after.length>1||!before.length&&!after.length||change.beforeRefs.length>0&&!before.length||change.afterRefs.length>0&&!after.length)return [];
      if(before[0]&&after[0]&&before[0].occurrence.factPath!==after[0].occurrence.factPath)return [];
      return [{at:t.at,scope:t.scope,beforeId:t.beforeId,afterId:t.afterId,change,before:before[0],after:after[0],occurrence:(before[0]??after[0]!).occurrence,evidence:combine(changeProof(change,c.claim.claimId),...before.map(x=>x.evidence),...after.map(x=>x.evidence))}];
    })):[];
    return {family,observations,changes};
  };
  type Observation=ReturnType<typeof temporal>['observations'][number];
  const activeObservation=(o:Observation)=>pos.includes(o.record.state)&&(
    o.record.kind!=='root'||o.record.role!=='natal_root'||o.record.state!=='maintained'||
    paths.some(p=>p.occurrence.factPath===o.occurrence.factPath&&p.working&&!p.restricted));
  const relevant:Family[]=chapterId==='wealth.invest'?['wealth','resource','peer']:chapterId==='career.change'?['officer','output','peer']:chapterId==='career.aptitude'?['officer','resource','output','wealth']:['peer','output','wealth','officer'];
  const time=relevant.map(temporal);
  const natal=(f:Family)=>activity(f,({wealth:'자원 운용',resource:'수용·준비',officer:'역할·규범',output:'산출·표현',peer:'자기 주도'})[f],src('wealth','officer','resource','output','injury','failure'));
  const findings:Finding[]=[],controls:ReturnType<typeof pressure>[]=[],connections:ReturnType<typeof generation>[]=[],conditions:string[]=[],needs:string[]=[];
  const tf=(id:string,items:ReturnType<typeof temporal>['changes'],meaning:string,state:State)=>finding(id,items.length?state:'withheld',meaning,items.length?'정확한 국소 기능과 전환 경계: '+sortedUnique(items.map(x=>x.at+' ('+({joint:'합성 범위',dayun:'대운 단독',annual:'세운 단독',monthly:'월운 단독',dayun_annual:'대운·세운',annual_monthly:'세운·월운'} as Record<string,string>)[x.scope]+') '+x.occurrence.stem+' '+x.occurrence.tenGod+' — '+changeLabel[x.change.state])).slice(0,4).join('; ')+' [UTC]. 전체 기능·현실 사건과 구별합니다.':'해당 변화의 확정 근거 없음.',combine(...items.map(x=>x.evidence),{...empty,sourceRefs:chapterId==='wealth.invest'?src('time','wealthTime'):src('time')}));
  if(chapterId==='wealth.invest'){
    findings.push(natal('wealth'),natal('resource'));
    const a=pressure('wealth','resource','capital_preparation_conflict','자원 투입과 준비의 상충',src('resource','injury','remedy'));
    const b=pressure('peer','wealth','capital_preservation_pressure','자원 보존에 대한 비겁 제어',src('wealth','failure'));
    controls.push(a,b);findings.push(a.finding,b.finding);
    for(const x of [a,b])findings.push(finding(x.finding.id+'_remedy',x.remedies.length?'established':x.finding.state==='not_established'?'not_established':'withheld','동일 제어에 대한 독립 보완',x.remedies.length?'동일 병의 유효 보완 경로; 전체 해소 아님.':'확정된 동일 병의 유효 보완 근거 없음.',x.finding.evidence));
    const t=time.find(x=>x.family==='wealth')!.changes.filter(x=>x.before&&x.after);
    findings.push(tf('capital_maintained',t.filter(x=>x.change.state==='maintained'&&activeObservation(x.before!)&&activeObservation(x.after!)),'기존 자원 유지','established'),tf('capital_strengthened',t.filter(x=>['strengthened','recovered'].includes(x.change.state)),'기존 자원 강화·회복','established'),tf('capital_limited',t.filter(x=>['weakened','limited','damaged','ended'].includes(x.change.state)),'기존 자원 제약·손상','limited'));
    conditions.push('같은 자원의 투입·보존·준비를 비교하며 획득액·축재·재산 관리와 구별합니다. 자산배정·종목·수익률·위험성향은 산출하지 않습니다.');
  }else if(chapterId==='career.aptitude'){
    findings.push(...relevant.map(natal));
    const a=generation('officer','resource','role_preparation_link','규범 요구를 자료 탐구·준비로 연결',src('officer','resource'));
    const b=generation('output','wealth','production_application_link','산출을 자원 활용으로 연결',src('output','wealth','injury'));
    connections.push(a,b);findings.push(a.finding,b.finding);
    const x=pressure('resource','output','investigation_expression_constraint','준비와 표현 사이 제약',src('output','resource'));controls.push(x);findings.push(x.finding);
    conditions.push('역할·규범은 기준 준수와 책임 수행, 수용·탐구는 자료 이해와 준비, 산출·표현은 제작·설명, 자원 운용은 결과 활용 과제로 해석합니다. 직업 순위·역량·채용 가능성은 판정하지 않습니다.');
  }else if(chapterId==='career.change'){
    const current=time.find(x=>x.family==='officer')!,alternatives=time.filter(x=>x.family!=='officer').flatMap(x=>x.changes);
    const active=current.changes.filter(x=>x.before&&activeObservation(x.before));
    const maintained=active.filter(x=>x.change.state==='maintained'&&x.after&&activeObservation(x.after));
    const end=active.filter(x=>x.change.state==='ended'&&x.after&&x.after.record.state==='lost');
    type RoleChange=typeof current.changes[number];
    type ActualRoots=ReturnType<typeof assessTemporalActualEffects>['roots'];
    const actualRoot=(o:Observation)=>{
      const a=o.record.claimIds.map(id=>claimMap.get(id)?.[0]).filter(q=>q?.claimType==='TEMPORAL_ACTUAL_RESULT_REFERENCE');
      if(a.length!==1||!a[0]||!validClaim(a[0].claimId))return;
      const v=a[0].value as unknown as {layerIds?:readonly string[];roots?:ActualRoots};
      if(!Array.isArray(v.layerIds)||!eq(v.layerIds,o.layers.map(l=>l.layerId))||!Array.isArray(v.roots))return;
      const roots=(v.roots as ActualRoots).filter(q=>q.id===o.record.target&&q.stem===o.occurrence.stem&&q.slot===o.occurrence.slot&&q.state===o.record.state);
      return roots.length===1?roots[0]:undefined;
    };
    const furtherRestricted=(x:RoleChange):RoleChange[]=>{
      if(!x.before||!x.after||x.change.state!=='limited'||x.change.causeStatus!=='local_basis_identified'||!x.change.causeCodes.includes('exact_stem_settlement_observed')||x.before.record.kind!=='root'||x.after.record.role!=='natal_root'||x.after.record.method!=='actual'||x.before.record.state!=='maintained'||x.after.record.state!=='limited'||x.occurrence.channel!=='hidden')return [];
      const before=actualRoot(x.before),after=actualRoot(x.after);
      if(!before||!after||before.baseline!=='membership'||after.baseline!=='membership'||before.id!==after.id||after.reason!=='exact_exposed_stem_function_limited')return [];
      const exact=after.exposedFunctionChanges.filter(q=>q.changed&&q.before==='constrained'&&q.after==='impaired'&&q.stem===after.stem&&before.exposedSlots.includes(q.pillar)&&after.exposedSlots.includes(q.pillar)&&after.settlementIds.includes(q.settlementId)&&x.after!.record.eventKeys.includes('settlement:'+q.settlementId)&&x.after!.record.eventKeys.includes(q.pillar+':'+q.stem+':constrained>impaired'));
      const linked=fp('officer').filter(p=>p.occurrence.channel==='stem'&&p.restricted&&p.keys.includes(after.id)&&p.localPaths.some(l=>l.rootPositions.includes(after.slot))&&exact.some(q=>p.occurrence.slot===q.pillar&&p.occurrence.stem===q.stem&&p.settlements.some(s=>s.settlementId===q.settlementId&&s.state==='constrained')));
      return linked.length?[{...x,evidence:combine(x.evidence,proof(linked))}]:[];
    };
    const limited=[...active.filter(x=>x.after&&neg.includes(x.after.record.state)&&x.change.state!=='ended'),...current.changes.filter(x=>!active.includes(x)).flatMap(furtherRestricted)];
    const formed=alternatives.filter(x=>x.change.state==='formed'&&x.change.causeStatus==='local_basis_identified'&&x.after&&x.after.record.state==='formed');
    const paired=end.flatMap(a=>formed.filter(b=>a.at===b.at&&a.beforeId===b.beforeId&&a.afterId===b.afterId&&a.occurrence.factPath!==b.occurrence.factPath&&a.change.key!==b.change.key&&!a.change.beforeRefs.some(r=>b.change.afterRefs.includes(r))).map(b=>({a,b})));
    findings.push(natal('officer'),...(['peer','output'] as const).map(f=>activity(f,'기존 대안 활동 기반 (새 형성 아님)',src('time','output'))),tf('role_maintenance',maintained,'기존 역할 유지','established'),tf('role_limitation',limited,'기존 역할 제약','limited'),tf('role_function_end',end,'기존 역할 국소 종료','limited'),tf('alternative_formation',formed,'독립 대안 실제 형성','established'),tf('source_end_only',current.changes.filter(x=>x.change.state==='source_ended'),'시간 출처 종료 (역할 종료 아님)','established'),tf('new_observation_only',alternatives.filter(x=>x.change.state==='newly_observed'),'새 기록 관찰 (기능 형성 아님)','established'));
    findings.push(finding('same_boundary_independent_paths',paired.length?'established':'withheld','기존 역할 종료와 대안 형성의 정확 경계 비교',paired.length?'서로 다른 국소 기능이 같은 경계에서 확인됨; 인과·이직 미확정.':'종료·형성 및 동일 경계 조건 미확정.',combine(...paired.flatMap(x=>[x.a.evidence,x.b.evidence]),{...empty,sourceRefs:src('time')})));
    const q=pressure('output','officer','role_output_constraint','산출과 기존 역할의 제약',src('officer','injury'));controls.push(q);findings.push(q.finding);
    if(context.employment!=='employed'||!context.currentRole?.trim())needs.push('재직 여부 및 현재 직무: 명리상 역할과 실제 재직 맥락의 구별');
    conditions.push('실제 이직 성사·날짜를 예측하지 않습니다. 출처 종료와 기능 종료, 새 관찰과 실제 형성, 동기간과 인과를 구별합니다.');
  }else{
    findings.push(...relevant.map(natal));
    const a=generation('output','wealth','business_conversion','독립 산출의 자원 전환',src('output','wealth','injury'));connections.push(a);findings.push(a.finding);
    const b=pressure('peer','wealth','autonomy_resource_constraint','자기 주도와 자원 보존의 긴장',src('wealth','failure'));
    const d=pressure('officer','peer','responsibility_autonomy_constraint','책임과 독립 운영의 제약',src('officer','failure'));controls.push(b,d);findings.push(b.finding,d.finding);
    findings.push(finding('independent_operation',findings.find(x=>x.id==='peer')?.state==='established'&&a.finding.state==='established'&&findings.find(x=>x.id==='officer')?.state==='established'&&!controls.some(x=>x.finding.state==='limited')?'established':controls.some(x=>x.finding.state==='limited')?'limited':'withheld','주도·산출·자원 전환·책임을 함께 검토하는 독립 운영','개별 기능과 국소 생재 비교; 전체 연쇄·감당·실제 운영 능력은 확정하지 않습니다.',combine(...findings.map(x=>x.evidence))));
    conditions.push('업종 대신 자기 결정, 제작·서비스 제공, 자원 전환, 책임·규범 활동을 비교합니다. 창업 시기·경영 실적·사업 성공·직업 순위와 구별합니다.');
  }
  const stars=chapterId==='career.change'||chapterId==='career.aptitude'?p.context.researchShinsal.rules.filter(r=>r.rule.id===(chapterId==='career.change'?'horse':'canopy')).filter(r=>validClaim(r.claim.claimId)).map(r=>({rule:r.rule,target:r.target,hits:r.hits,temporal:r.temporal,claimId:r.claim.claimId,sourceRefs:r.claim.sourceRefs,meaning:'문헌 조건부 보조 관찰. 기능·적성·이직 성립 근거 아님.'})):[];
  const safe=findings.map(f=>{const invalid=f.evidence.claimIds.some(id=>!validClaim(id));return invalid||!complete?{...f,state:'withheld' as const,reason:invalid?'원본 Claim/Evidence 확인 실패.':'단일 확정 원국 및 시간 입력 필요.'}:f;});
  return {chapterId,version:'expert-v11-product-track1.1',personRef:person.personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,scenarioRef:n?.scenarioRef??null,findings:safe,paths:paths.filter(x=>relevant.includes(x.family)),time,controls,connections,stars,conditions,requiredInputs:needs,sourceRefs:sortedUnique([...safe.flatMap(x=>x.evidence.sourceRefs),...safe.flatMap(x=>x.evidence.claimIds.flatMap(id=>claimMap.get(id)?.[0]?.sourceRefs??[])),...stars.flatMap(x=>x.sourceRefs)]),originalClaimId:native.claim.claimId,paragraphs:[...safe.map(f=>f.meaning+': '+label[f.state]+'. '+f.reason),...conditions,...needs],researchOnly:true as const,eventPredictionAuthorized:false as const,productReleaseAuthorized:false as const,maySell:false as const};
}
