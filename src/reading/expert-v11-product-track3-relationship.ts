import { isDeepStrictEqual } from 'node:util';
import { getTenGod } from 'manseryeok';
import type { HeavenlyStem, TenGod } from '../contracts/calculation.js';
import { runExpertReading, reuseExpertResearchReading, type PreparedExpertReading, type ExpertIntegratedReading } from './expert-reading-registry.js';
import type { ChapterMeaningReview } from './expert-chapter-meaning.js';
import { compareExpertCompatibilityPeople } from './expert-compatibility-context.js';
import { compareXianchiWitnesses, evaluateResearchShinsal } from './expert-shinsal-research.js';
import { resolveDomainOccurrence, selectExactDomainRecords } from './expert-domain-context.js';
import { compareFlowFrames, type FlowFrame, type FlowRecord, type FlowChange } from './expert-temporal-flow-series.js';
import { reviewExpertCompoundJudgment } from './expert-v11-compound-judgment.js';
import { reviewV11RelativeRootFunction } from './expert-v11-relative-root-function.js';
import { TRACK3_SOURCES, TRACK3_MODERN_MODEL } from '../research/expert-v11-product-track3-sources.js';

export const TRACK3_CHAPTERS = ['romance.new','romance.develop','marriage.timing','marriage.conjugal','business.partner'] as const;
export type Track3Chapter = typeof TRACK3_CHAPTERS[number];
type State = 'established' | 'limited' | 'not_established' | 'withheld';
type Relation = 'unspecified' | 'seeking_new' | 'romantic_partner' | 'married_couple' | 'business_partner';
type Role = 'capital' | 'production' | 'responsibility' | 'coordination';
type RolePlan = {personRef:string;roles:readonly Role[]};
type Binding = {personRef:string;snapshotId:string;calculationHash:string;referenceDateTime:string};
type PairInput = {prepared:PreparedExpertReading;subject:Binding;target:Binding;roles?:readonly RolePlan[];resourceArrangement?:'shared'|'separate'};
export type Track3Selection = {chapters:readonly Track3Chapter[];relationship?:Relation;pair?:PairInput;mode?:'singleChart'};
type Window = {start:string;endExclusive:string};
type Proof = Binding & {scenarioRef:string|null;claimIds:readonly string[];sourceRefs:readonly string[];factPaths:readonly string[];recordRefs:readonly string[];keys:readonly string[];frameIds:readonly string[];period:Window|null;original:unknown;researchClaimIds?:readonly string[]};
type Finding = {id:string;state:State;meaning:string;sourceRefs:readonly string[];evidence:readonly Proof[];holdReasons:readonly string[]};
type Axis=ChapterMeaningReview['axes'][number];
type Path=Axis['paths'][number];
type Fn=PreparedExpertReading['context']['domains'][number]['synthesis']['functions'][number];
const uniq=(xs:readonly string[])=>[...new Set(xs)].sort();
const same=isDeepStrictEqual;
const overlap=(a:readonly string[],b:readonly string[])=>a.some(x=>b.includes(x));
const sources=(...names:(keyof typeof TRACK3_SOURCES)[])=>names.map(x=>TRACK3_SOURCES[x].id);
const relationshipSources=sources('kin','palace','spouse','female','luck','exposed','marriage');
const businessSources=sources('business','luck','spouse');
const activeStates=new Set(['effective','working','maintained','unchanged','preserved','available','strengthened','partially_strengthened','rescued','reinforced','formed','recovered','no_confirmed_change']);
const limitedStates=new Set(['restricted','weakened','limited','damaged','lost','countered','ended','partially_weakened']);
export function track3Binding(p:PreparedExpertReading):Binding {
  const {person:{personRef,snapshot,referenceDateTime}}=p;
  return {personRef,snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,referenceDateTime};
}
function single(p:PreparedExpertReading) {
  const {person}=p;
  const n=person.assessment.scenarios;
  return person.birth.time.known && n.length===1 && n[0]?.scenarioRef===undefined && (!person.chronology || person.chronology.scenarios.length===1);
}
function validate(p:PreparedExpertReading) {
  const {person,context}=p,{snapshot,assessment,chronology}=person;
  if(!person.personRef.trim()||!same(person.birth,snapshot.input)||snapshot.snapshotId!==context.snapshotId||snapshot.calculationHash!==context.calculationHash||
    snapshot.snapshotId!==assessment.snapshotId||snapshot.calculationHash!==assessment.calculationHash||
    chronology&&(chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash)) throw new TypeError('Track3 prepared evidence mismatch');
}
function proofFactory(p:PreparedExpertReading,r:ExpertIntegratedReading){
  const catalog=new Map(r.evidenceCatalog.map(x=>[x.claimId,x]));
  const index=new Map(r.evidenceIndex.map(x=>[x.claimId,x]));
  const duplicates=new Set<string>(),seen=new Set<string>(),seenIndex=new Set<string>(); for(const c of r.evidenceCatalog){if(seen.has(c.claimId))duplicates.add(c.claimId);seen.add(c.claimId);} for(const c of r.evidenceIndex){if(seenIndex.has(c.claimId))duplicates.add(c.claimId);seenIndex.add(c.claimId);}
  return (claimIds:readonly string[],factPaths:readonly string[],recordRefs:readonly string[],keys:readonly string[],frameIds:readonly string[],period:Window|null,original:unknown):Proof|undefined=>{
    if(!claimIds.length||!single(p))return;
    const ids=uniq(claimIds);
    if(ids.some(id=>duplicates.has(id)||catalog.get(id)?.snapshotId!==p.person.snapshot.snapshotId||catalog.get(id)?.scenarioRef!==undefined||catalog.get(id)?.state!=='active'||!index.has(id)))return;
    return {...track3Binding(p),scenarioRef:null,claimIds:ids,sourceRefs:uniq(ids.flatMap(id=>catalog.get(id)!.sourceRefs)),factPaths:uniq([...factPaths,...ids.flatMap(id=>catalog.get(id)!.factRefs)]),recordRefs:uniq(recordRefs),keys:uniq(keys),frameIds:uniq(frameIds),period,original};
  };
}
type MakeProof=ReturnType<typeof proofFactory>;
function finding(id:string,state:State,meaning:string,sourceRefs:readonly string[],evidence:readonly (Proof|undefined)[]=[],holds:readonly string[]=[]):Finding {
  const present=evidence.filter((x):x is Proof=>!!x);
  if((state==='established'||state==='limited')&&(!present.length||present.length!==evidence.length))return {id,state:'withheld',meaning:'정확한 원본 근거 연결이 부족하여 판단을 유보합니다.',sourceRefs,evidence:present,holdReasons:uniq([...holds,'missing_or_mismatched_original_evidence'])};
  return {id,state,meaning,sourceRefs:uniq([...sourceRefs,...present.flatMap(p=>p.sourceRefs)]),evidence:present,holdReasons:holds};
}
function pathProof(p:PreparedExpertReading,x:Path,make:MakeProof){
  const o=resolveDomainOccurrence(p.person.snapshot,x.factPath);
  if(!o||o.channel==='branch'||o.tenGod!==x.tenGod||!overlap(o.keys,x.keys))return;
  return make(x.claimIds,[x.factPath],[],x.keys,[],null,x);
}
function frames(p:PreparedExpertReading){
  const c=p.person.chronology?.scenarios;
  return c?.length===1?[...c[0]!.frames,...c[0]!.parentFrames]:[];
}
function validRecord(r:FlowRecord){
  return r.certainty==='confirmed'&&r.claimIds.length>0&&r.recordRefs.length>0&&r.evidence.length>0&&new Set(r.recordRefs).size===r.recordRefs.length;
}
function recordProof(frame:FlowFrame,r:FlowRecord,make:MakeProof){
  if(!frame.eligible||!validRecord(r)||!frame.records.includes(r))return;
  return make(r.claimIds,[],r.recordRefs,[r.key,r.target,...r.routeKeys],[frame.id],{start:frame.start,endExclusive:frame.endExclusive},r);
}
function changeProof(p:PreparedExpertReading,before:FlowFrame,after:FlowFrame,c:FlowChange,make:MakeProof){
  if(!single(p)||!before.eligible||!after.eligible||before.endExclusive!==after.start||c.certainty!=='confirmed'||!c.claimIds.length||!c.evidence.length)return;
  const left=before.records.filter(r=>r.key===c.key&&validRecord(r)&&overlap(r.recordRefs,c.beforeRefs));
  const right=after.records.filter(r=>r.key===c.key&&validRecord(r)&&overlap(r.recordRefs,c.afterRefs));
  if(c.beforeRefs.some(ref=>!left.some(r=>r.recordRefs.includes(ref)))||c.afterRefs.some(ref=>!right.some(r=>r.recordRefs.includes(ref))))return;
  if(c.state==='formed'&&(!right.length||c.causeStatus!=='local_basis_identified'||c.kind==='relation'))return;
  if(c.state==='recovered'&&(!left.some(r=>limitedStates.has(r.state))||!right.some(r=>activeStates.has(r.state))||
    !left.some(l=>right.some(r=>l.target===r.target&&(l.routeKeys.length===0||overlap(l.routeKeys,r.routeKeys))))))return;
  if(c.state==='source_ended'||c.state==='newly_observed')return;
  return make(c.claimIds,[],[...c.beforeRefs,...c.afterRefs],[c.key,c.target,...left.flatMap(r=>r.routeKeys),...right.flatMap(r=>r.routeKeys)],[before.id,after.id],{start:after.start,endExclusive:after.endExclusive},c);
}
function axisNatal(p:PreparedExpertReading,a:Axis,make:MakeProof){
  return a.paths.flatMap(x=>{const evidence=pathProof(p,x,make);return evidence?[{path:x,evidence}]:[];});
}
function natalFinding(p:PreparedExpertReading,a:Axis,make:MakeProof,id:string,meaning:string,refs:readonly string[]){
  const rows=axisNatal(p,a,make),good=rows.filter(x=>x.path.active&&!x.path.restricted),bad=rows.filter(x=>x.path.restricted);
  return finding(id,bad.length?'limited':good.length?'established':'withheld',meaning+(bad.length?' 제약 경로를 별도로 보존합니다.':good.length?' 국소 작용이 확인됩니다.':' 확인된 국소 작용이 없습니다.'),refs,[...good,...bad].map(x=>x.evidence),good.length||bad.length?[]:['local_function_unconfirmed']);
}
function exactKeys(a:Axis){return uniq(a.paths.flatMap(x=>x.keys));}

const stemCycle='갑을병정무기경신임계',branchCycle='자축인묘진사오미신유술해';
const nayinCycle='금화목토금화수토금목수토화목수금화목토금화수토금목수토화목수';
export function track3XianchiNayin(stem:string,branch:string){
  const expected=['인오술','사유축','신자진','해묘미'].findIndex(g=>g.includes(branch)&&branch.length===1);
  const element=['화','금','수','목'][expected];
  const index=Array.from({length:60},(_,i)=>i).find(i=>stemCycle[i%10]===stem&&branchCycle[i%12]===branch);
  const nayin=index===undefined?undefined:nayinCycle[Math.floor(index/2)];
  return {nayin,expectedElement:element,state:!element||!nayin?'withheld':element===nayin?'matched':'not_matched',scope:'siku_annotated_anchor_nayin_only' as const};
}
const actualActive=new Set(['effective','working','preserved','strengthened','partially_strengthened','rescued','reinforced','formed','recovered']);
function actualRecord(r:FlowRecord){
  return validRecord(r)&&r.kind!=='relation'&&(actualActive.has(r.state)||limitedStates.has(r.state)||r.kind==='action'&&r.state==='maintained'&&r.eventKeys.length>0);
}
function kin(p:PreparedExpertReading){return p.context.kin.find(x=>x.rule.role==='spouse')!;}
function fnKeys(f:Fn){return uniq([...f.occurrence.keys,...f.supportingRootKeys,...f.localPaths.map(x=>x.id),...f.methodPaths.map(x=>x.pathId)]);}
type RootResearch=ReturnType<typeof reviewV11RelativeRootFunction>['scenarios'][number];
const rootCache=new WeakMap<PreparedExpertReading,RootResearch>();
function roots(p:PreparedExpertReading):RootResearch|undefined{
  if(!single(p))return undefined;
  const cached=rootCache.get(p);if(cached)return cached;
  const s=reviewV11RelativeRootFunction(p).scenarios[0];
  if(s&&s.claim.snapshotId===p.person.snapshot.snapshotId&&s.claim.scenarioRef===undefined&&s.claim.state==='active'&&s.claim.claimId===s.index.claimId&&same(s.claim.factRefs,s.index.factRefs)&&same(s.claim.sourceRefs,s.index.sourceRefs)&&same(s.claim.upstreamClaimRefs,s.index.upstreamClaimRefs)){rootCache.set(p,s);return s;}
  return undefined;
}
function researchProof(p:PreparedExpertReading,proof:Proof|undefined){
  const s=roots(p);
  if(!proof||!s||s.status!=='resolved'||!proof.claimIds.every(id=>s.claim.upstreamClaimRefs.includes(id)))return;
  return {...proof,researchClaimIds:[s.claim.claimId],sourceRefs:uniq([...proof.sourceRefs,...s.claim.sourceRefs])};
}
function fnLocal(p:PreparedExpertReading,f:Fn,make:MakeProof){
  const o=resolveDomainOccurrence(p.person.snapshot,f.occurrence.factPath);
  if(!o||o.channel==='branch'||o.stem!==f.occurrence.stem||o.tenGod!==f.occurrence.tenGod||!overlap(o.keys,f.occurrence.keys))return [];
  const n=p.person.assessment.scenarios[0]!;
  const result:{state:'established'|'limited';evidence:Proof}[]=[];
  const add=(state:'established'|'limited',claimId:string|undefined,original:unknown,keys:readonly string[])=>{
    if(!claimId||!f.claimIds.includes(claimId))return;
    const evidence=make([claimId],[o.factPath],[],uniq([...o.keys,...keys]),[],null,original);
    if(evidence)result.push({state,evidence});
  };
  for(const x of f.localPaths)if(x.state==='effective'||x.state==='damaged')add(x.state==='effective'?'established':'limited',x.claimId,x,[x.id]);
  for(const x of f.functional)if(x.state==='working'||x.state==='limited')add(x.state==='working'?'established':'limited',n.patternJudgment.claim.claimId,x,[]);
  for(const x of f.strength)if(o.channel==='stem'&&(x.state==='effective'||x.state==='restricted'))add(x.state==='effective'?'established':'limited',n.strengthJudgment.claim?.claimId,x,[]);
  if(o.channel==='hidden'){
    const s=roots(p),root=s?.roots.find(r=>r.slot===o.slot&&r.stem===o.stem);
    if(root&&(root.relativeLocalState==='working'||limitedStates.has(root.relativeLocalState))){
      const evidence=researchProof(p,make(root.claimIds,[o.factPath],[],[root.id,...o.keys],[],null,root));
      if(evidence)result.push({state:root.relativeLocalState==='working'?'established':'limited',evidence});
    }
  }
  return result;
}
function kinFunctionFinding(p:PreparedExpertReading,fs:readonly Fn[],make:MakeProof,id:string,meaning:string){
  const rows=fs.flatMap(f=>fnLocal(p,f,make));
  return finding(id,rows.some(x=>x.state==='limited')?'limited':rows.length?'established':'withheld',meaning+(rows.length?' 확인된 개별 경로와 제한을 구분합니다.':' 원본에서 실효가 확인되지 않습니다.'),relationshipSources,rows.map(x=>x.evidence),rows.length?[]:['local_function_unconfirmed']);
}
function exactTimeRecords(p:PreparedExpertReading,frame:FlowFrame,scope:'star'|'palace'){
  const k=kin(p),fs=scope==='star'?k.functions:k.palaceFunctions;
  const keys=uniq(fs.flatMap(fnKeys));
  if(scope==='star'){
    const dm=p.person.snapshot.derivedFacts.dayMaster;
    if(dm.status==='resolved')for(const layer of frame.layers){
      const stem=layer.pillar.slice(0,1) as HeavenlyStem;
      if(k.rule.stars.includes(getTenGod(dm.value.value,stem)))keys.push(layer.occurrenceKey+':stem:'+stem);
    }
  }
  return selectExactDomainRecords(frame,keys).filter(r=>actualRecord(r)&&keys.includes(r.target));
}
function exposureLinks(p:PreparedExpertReading,frame:FlowFrame){
  const k=kin(p),dm=p.person.snapshot.derivedFacts.dayMaster;
  if(!frame.eligible||dm.status!=='resolved')return [];
  return frame.records.flatMap(r=>{
    if(!validRecord(r)||r.kind!=='root'||r.method!=='tongguan'||!['available','strengthened','weakened','limited','damaged','lost'].includes(r.state))return [];
    const layer=frame.layers.find(l=>r.exclusiveOccurrence===l.occurrenceKey&&r.sourceOccurrences.includes(l.occurrenceKey));
    if(!layer)return [];
    const stem=layer.pillar.slice(0,1) as HeavenlyStem;
    if(r.target!==layer.occurrenceKey+':stem:'+stem)return [];
    const key=r.role.slice('temporal_root:'.length);
    if(!r.role.startsWith('temporal_root:natal:')||!r.routeKeys.includes(key))return [];
    const f=[...k.functions,...k.palaceFunctions].find(f=>f.occurrence.channel==='hidden'&&f.occurrence.stem===stem&&f.occurrence.keys.includes(key));
    if(!f)return [];
    const o=resolveDomainOccurrence(p.person.snapshot,f.occurrence.factPath);
    if(!o||o.channel!=='hidden'||o.stem!==stem||!o.keys.includes(key))return [];
    const star=k.rule.stars.includes(getTenGod(dm.value.value,stem)),palace=o.slot==='day';
    if(!star&&!palace)return [];
    const previouslyExposed=Object.values(p.person.snapshot.pillars).some(pillar=>pillar.status==='resolved'&&pillar.value.stem.value===stem);
    return [{r,layer,f,star,palace,previouslyExposed}];
  });
}
function newFormation(p:PreparedExpertReading,scope:'star'|'palace',make:MakeProof){
  const found:Finding[]=[];
  const all=frames(p);
  for(const frame of all.filter(x=>x.eligible)){
    for(const x of exposureLinks(p,frame).filter(x=>x[scope])){
      const proof=recordProof(frame,x.r,make);if(!proof)continue;
      const evidence={...proof,factPaths:uniq([...proof.factPaths,x.f.occurrence.factPath])};
      const state=x.previouslyExposed?'not_established':limitedStates.has(x.r.state)?'limited':'established';
      found.push(finding('new_'+scope+'_exposure',state,x.previouslyExposed?'원국에 이미 투출된 글자의 운 연결이므로 신규 투출로 계산하지 않습니다.':(scope==='star'?'배우자성':'일지 궁위')+'의 원국 지장간이 운 천간에 정확히 연결되는 '+(state==='limited'?'국소 제약':'새 투출 경로')+'입니다. 원국 대비 변화이며 실제 만남과 해당 기간 최초 발생은 판단하지 않습니다.',sources('exposed','luck','palace','spouse'),[evidence]));
    }
    for(const r of exactTimeRecords(p,frame,scope)){
      if(r.state!=='formed'||r.kind!=='root'&&r.kind!=='action')continue;
      const owner=frame.layers.find(l=>r.exclusiveOccurrence===l.occurrenceKey&&r.sourceOccurrences.includes(l.occurrenceKey));
      if(!owner)continue;
      if(scope==='star'&&r.role==='new_temporal_root'&&r.target!==owner.occurrenceKey+':stem:'+owner.pillar.slice(0,1))continue;
      if(scope==='palace'&&!kin(p).palaceFunctions.some(f=>fnKeys(f).includes(r.target)))continue;
      const proof=recordProof(frame,r,make);if(!proof)continue;
      const incomingStem=owner.pillar.slice(0,1);
      const existingStem=scope==='star'&&kin(p).functions.some(f=>f.occurrence.channel==='stem'&&f.occurrence.stem===incomingStem);
      found.push(finding('new_'+scope+(existingStem?'_independent_support':'_function'),'established',(scope==='star'?'배우자성':'일지 궁위')+'의 운 출처에 결속된 독립 신규 '+(existingStem?'지원 경로입니다. 원국에 이미 투출된 배우자성 자체의 신규 형성으로 합산하지 않습니다.':'국소 기능입니다. 원국 대비 새 경로의 형성이며 요청 기간 중 새 만남이나 출처 시작일을 뜻하지 않습니다.'),relationshipSources,[proof]));
    }
  }
  if(found.length)return found;
  return [finding('new_'+scope+'_function','withheld','확인된 신규 형성 기록이 부족합니다. 기존 작용이나 신규 관찰을 새 관계로 대체하지 않습니다.',relationshipSources,[],[all.length?'no_confirmed_new_path':'time_input_required'])];
}
function existingPalace(p:PreparedExpertReading,make:MakeProof){
  const all=frames(p).filter(f=>f.eligible),out:Finding[]=[];
  for(const scope of ['palace','star'] as const){
    const fs=scope==='palace'?kin(p).palaceFunctions:kin(p).functions;
    const natalKeys=uniq(fs.flatMap(fnKeys));
    const eligible=all.map(f=>({frame:f,records:exactTimeRecords(p,f,scope).filter(r=>natalKeys.includes(r.target)&&r.state!=='formed')}));
    for(const {frame,records} of eligible)for(const r of records){
      const proof=recordProof(frame,r,make);if(!proof)continue;
      const limited=limitedStates.has(r.state);
      out.push(finding('develop_'+scope+'_existing_'+r.state,limited?'limited':'established',(scope==='palace'?'일지':'배우자성')+'의 기존 경로에서 '+(limited?'실제 국소 제한':'기존 기능의 확인된 작용')+'을 보존합니다. 관계의 실제 진전이나 상대 행동은 별도입니다.',relationshipSources,[proof]));
    }
    for(const before of eligible)for(const after of eligible){
      if(before.frame.endExclusive!==after.frame.start||before.frame.layers.map(l=>l.kind).join()!==after.frame.layers.map(l=>l.kind).join())continue;
      for(const c of compareFlowFrames(before.frame,after.frame).changes.filter(c=>natalKeys.includes(c.target)&&['maintained','strengthened','weakened','limited','damaged','recovered'].includes(c.state))){
        if(!before.records.some(r=>r.key===c.key)||!after.records.some(r=>r.key===c.key))continue;
        const proof=changeProof(p,before.frame,after.frame,c,make);if(!proof)continue;
        out.push(finding('develop_'+scope+'_transition_'+c.state,limitedStates.has(c.state)?'limited':'established','기존 '+(scope==='palace'?'일지':'배우자성')+'의 동일 경로를 인접 기간에서 비교한 실제 기능 변화입니다. 출처 종료나 새로운 관찰을 회복으로 해석하지 않습니다.',relationshipSources,[proof]));
      }
    }
  }
  const s=roots(p);
  if(s?.status==='resolved'){
    const k=kin(p),local=[...k.palaceFunctions,...k.functions].filter(f=>f.occurrence.channel==='hidden');
    for(const q of [...s.independent,...s.combined].filter(q=>q.status==='resolved')){
      const frame=all.find(f=>f.id===q.frameId);if(!frame)continue;
      for(const root of q.roots){
        const f=local.find(f=>f.occurrence.slot===root.slot&&f.occurrence.stem===root.stem&&f.occurrence.keys.includes(root.id));
        if(!f||!['working','limited','damaged','lost'].includes(root.state)||root.baseline==='withheld'&&!root.findings.length)continue;
        const native=frame.records.find(r=>r.kind==='root'&&r.target===root.id&&r.state===root.actualState);
        if(!native||!native.claimIds.length||!native.recordRefs.length)continue;
        const evidence=researchProof(p,make(root.claimIds,[f.occurrence.factPath],native.recordRefs,[native.key,root.id],[frame.id],{start:frame.start,endExclusive:frame.endExclusive},{root,native}));
        if(!evidence)continue;
        const limited=root.state!=='working';
        out.push(finding('develop_exact_root_'+root.state,limited?'limited':'established','원국 '+(root.slot==='day'?'일지':'배우자성')+'의 동일 지장간 경로에 대한 기존 '+(limited?'국소 제한':'실효 유지')+'입니다. 관계 결과를 확정하지 않습니다.',relationshipSources,[evidence]));
      }
    }
    for(const t of s.transitions.filter(t=>t.localRecovery==='same_exact_root_function_restored')){
      const f=local.find(f=>f.occurrence.keys.includes(t.rootId));if(!f)continue;
      const before=all.find(f=>f.id===t.beforeFrame),after=all.find(f=>f.id===t.afterFrame);
      if(!before||!after||before.endExclusive!==after.start)continue;
      const left=before.records.find(r=>r.kind==='root'&&r.target===t.rootId),right=after.records.find(r=>r.kind==='root'&&r.target===t.rootId);
      if(!left?.recordRefs.length||!right?.recordRefs.length)continue;
      const evidence=researchProof(p,make(t.claimIds,[f.occurrence.factPath],[...left.recordRefs,...right.recordRefs],[t.rootId],[before.id,after.id],{start:after.start,endExclusive:after.endExclusive},t));
      if(evidence)out.push(finding('develop_exact_root_recovery','established','확인된 제약과 해소가 동일 지장간의 인접 기간에 연결됩니다. 새로운 관찰을 회복으로 취급하지 않으며 상대의 행동은 유보합니다.',relationshipSources,[evidence]));
    }
  }
  return out.length?out:[finding('develop_existing_path','withheld','기존 기능의 확인된 시간별 기록이 부족합니다.',relationshipSources,[],['no_confirmed_existing_path'])];
}
function conjugalNatal(p:PreparedExpertReading,make:MakeProof){
  const k=kin(p),out:Finding[]=[];
  for(const f of k.functions){
    const local=fnLocal(p,f,make);
    if(!local.length)continue;
    const atPalace=f.occurrence.slot==='day'&&f.occurrence.channel==='hidden';
    if(atPalace)out.push(finding('conjugal_star_in_palace',local.some(x=>x.state==='limited')?'limited':'established','일지에 자리한 전통 배우자성 자체의 국소 실효와 제약을 혼인 구조로 읽습니다. 동일 경로를 두 기능으로 합산하지 않습니다.',relationshipSources,local.map(x=>x.evidence)));
    if(f.occurrence.channel!=='stem'||!f.occurrence.stem)continue;
    const root=k.palaceFunctions.find(x=>x.occurrence.stem===f.occurrence.stem);
    if(!root)continue;
    const rootKey='natal:day:'+f.occurrence.stem;
    const exactRoot=f.supportingRootKeys.includes(rootKey)&&f.functional.some(x=>x.state==='working'&&x.activeRoots.includes('day'));
    const exactLocal=f.localPaths.filter(x=>x.state==='effective'&&x.rootPositions.includes('day'));
    if(!exactRoot&&!exactLocal.length)continue;
    const path=local.filter(x=>x.evidence.keys.some(key=>exactLocal.some(r=>r.id===key))||exactRoot&&x.evidence.claimIds.includes(p.person.assessment.scenarios[0]!.patternJudgment.claim.claimId));
    if(!path.length)continue;
    out.push(finding('conjugal_star_rooted_in_palace',local.some(x=>x.state==='limited')?'limited':'established','일지의 정확한 지장간에 통근하는 배우자성의 실제 경로를 혼인 내 역할의 유지 조건으로 검토합니다. 상대의 성격과 행동은 단정하지 않습니다.',relationshipSources,[...path.map(x=>x.evidence),...local.filter(x=>x.state==='limited').map(x=>x.evidence)]));
  }
  return out.length?out:[finding('conjugal_star_palace_link','withheld','혼인 해석에 필요한 배우자성과 일지의 동일 성 또는 실제 통근 연결을 확정하지 못했습니다.',relationshipSources,[],['no_confirmed_spouse_palace_link'])];
}

function directMembers(r:FlowRecord):string[]{
  if(r.role!=='direct_method_relation')return [];
  return r.target.split(' / ').flatMap(s=>{try{const v:unknown=JSON.parse(s);return Array.isArray(v)&&typeof v[1]==='string'?[v[1]]:[];}catch{return [];}});
}

function independentMarriageConditions(p:PreparedExpertReading,frame:FlowFrame,make:MakeProof){
  const s=roots(p),k=kin(p);
  if(s?.status!=='resolved'||frame.layers.length!==1||frame.layers[0]?.kind==='monthly')return [];
  const scoped=s.independent.find(q=>q.frameId===frame.id&&q.status==='resolved');
  if(!scoped)return [];
  const out:Finding[]=[];
  for(const root of scoped.roots){
    const f=[...k.functions,...k.palaceFunctions].find(f=>f.occurrence.channel==='hidden'&&f.occurrence.slot===root.slot&&f.occurrence.stem===root.stem&&f.occurrence.keys.includes(root.id));
    if(!f)continue;
    const star=k.functions.some(x=>x.occurrence.factPath===f.occurrence.factPath),palace=root.slot==='day';
    if(!star&&!palace)continue;
    const positive=root.state==='working'&&root.baseline==='working'&&root.actualState==='maintained'&&root.sourceContactIds.length===0;
    const negative=limitedStates.has(root.state)&&(limitedStates.has(root.baseline)||root.findings.length>0);
    if(!positive&&!negative)continue;
    const native=frame.records.find(r=>r.kind==='root'&&r.method==='actual'&&r.target===root.id&&r.state===root.actualState&&r.claimIds.length&&r.recordRefs.length);
    if(!native)continue;
    const evidence=researchProof(p,make(root.claimIds,[f.occurrence.factPath],native.recordRefs,[native.key,root.id],[frame.id],{start:frame.start,endExclusive:frame.endExclusive},{root,native}));
    if(!evidence)continue;
    out.push(finding('marital_independent_'+(star&&palace?'star_in_palace':star?'star':'palace')+'_condition',negative?'limited':'established','대운·세운에서 '+(star&&palace?'일지의 배우자성':star?'배우자성':'배우자궁')+' 자체의 '+(negative?'확인된 국소 제약':'원국의 실제 근 기능 유지')+'를 읽습니다. 독립 조건이며 다른 성·궁 작용의 직접 연결, 새 형성, 혼인 성사를 뜻하지 않습니다.',sources('marriage','luck','spouse','palace'),[evidence]));
  }
  return out;
}

function marriageWindows(p:PreparedExpertReading,star:Axis,palace:Axis,make:MakeProof){
  const sk=uniq([...exactKeys(star),...kin(p).functions.flatMap(fnKeys)]),pk=uniq([...exactKeys(palace),...kin(p).palaceFunctions.flatMap(fnKeys)]);
  const long=frames(p).filter(f=>f.eligible&&f.layers.length===1&&f.layers[0]?.kind!=='monthly');
  const results:Finding[]=[];
  for(const frame of long){
    results.push(...independentMarriageConditions(p,frame,make));
    for(const x of exposureLinks(p,frame).filter(x=>x.star&&x.palace)){
      const proof=recordProof(frame,x.r,make);if(!proof)continue;
      results.push(finding('marital_exposed_palace_link',limitedStates.has(x.r.state)?'limited':'established','대운·세운의 배우자성 천간과 일지 동일 지장간 사이에서 확인된 통근·투출의 직접 경로입니다. 독립적인 성궁 연결의 국소 조건이며 결혼 날짜나 성사는 유보합니다.',sources('exposed','marriage','palace','luck'),[{...proof,factPaths:uniq([...proof.factPaths,x.f.occurrence.factPath])}]));
    }
    const stars=exactTimeRecords(p,frame,'star');
    const palaces=exactTimeRecords(p,frame,'palace');
    const shared=stars.filter(r=>palaces.includes(r)&&kin(p).functions.some(f=>f.occurrence.slot==='day'&&f.occurrence.keys.includes(r.target)));
    for(const r of shared){
      results.push(finding('marital_same_occurrence',limitedStates.has(r.state)?'limited':'established','대운·세운에서 배우자성과 일지의 동일 실제 경로가 확인됩니다. 한 기록을 두 독립 작용으로 계산하지 않습니다.',relationshipSources,[recordProof(frame,r,make)]));
    }
    for(const r of frame.records.filter(x=>validRecord(x)&&x.role==='direct_method_relation')){
      const ends=directMembers(r);
      const a=ends.find(k=>stars.some(x=>x.target===k)&&!palaces.some(x=>x.target===k)),b=ends.find(k=>palaces.some(x=>x.target===k)&&!stars.some(x=>x.target===k));
      if(!a||!b||a===b||!['complementary','actual_opposition'].includes(r.state))continue;
      const left=stars.find(x=>x.target===a),right=palaces.find(x=>x.target===b);
      if(!left||!right||left.key===right.key)continue;
      const limited=r.state==='actual_opposition'||limitedStates.has(left.state)||limitedStates.has(right.state);
      results.push(finding('marital_direct_path_window',limited?'limited':'established','대운·세운의 동일 구간에서 성과 궁위의 명시적 연결을 확인합니다. 혼인 날짜나 성사를 뜻하지 않습니다.',relationshipSources,[recordProof(frame,left,make),recordProof(frame,right,make),recordProof(frame,r,make)]));
    }
    if(stars.length&&palaces.length&&!shared.length&&!results.some(x=>['marital_exposed_palace_link','marital_direct_path_window','marital_same_occurrence'].includes(x.id)&&x.evidence.some(e=>e.frameIds.includes(frame.id)))){
      const a=stars[0]!,b=palaces.find(r=>r.key!==a.key);
      if(b)results.push(finding('marital_independent_window','withheld','성과 궁위의 별개 국소 기록이 동기간에 관찰되나 직접 연결은 유보합니다.',relationshipSources,[recordProof(frame,a,make),recordProof(frame,b,make)],['coexistence_not_causation']));
    }
  }
  for(const kind of ['dayun','annual'] as const){
    const sorted=long.filter(f=>f.layers[0]?.kind===kind).sort((a,b)=>a.start.localeCompare(b.start));
    for(let i=1;i<sorted.length;i++){
      const before=sorted[i-1]!,after=sorted[i]!;
      const relevant=new Set([...selectExactDomainRecords(before,[...sk,...pk]),...selectExactDomainRecords(after,[...sk,...pk])].map(r=>r.key));
      for(const c of compareFlowFrames(before,after).changes.filter(c=>relevant.has(c.key)&&['formed','strengthened','limited','damaged','recovered'].includes(c.state))){
        const proof=changeProof(p,before,after,c,make);
        if(proof)results.push(finding('marital_long_local_change',limitedStates.has(c.state)?'limited':'established','독립 대운·세운의 인접 경계에서 성 또는 궁위의 국소 변화가 확인됩니다. 전체 혼인 성립은 별도입니다.',relationshipSources,[proof]));
      }
    }
  }
  return results.length?results:[finding('marital_long_window','withheld','독립 대운·세운에서 확인 가능한 성궁 연결 또는 국소 변화가 없습니다.',relationshipSources,[],[long.length?'no_confirmed_long_path':'long_period_required'])];
}
const roleLabels:Record<Role,string>={capital:'자원 운용',production:'산출 활동',responsibility:'책임 관리',coordination:'주도·조정'};
const roleGods:Readonly<Record<Role,readonly TenGod[]>>={capital:['정재','편재'],production:['식신','상관'],responsibility:['정관','편관'],coordination:['비견','겁재']};
function fnPaths(p:PreparedExpertReading,roles:readonly Role[],make:MakeProof){
  const fs=p.context.domains.find(d=>d.domain==='general')?.synthesis.functions??[];
  return fs.flatMap(f=>{
    if(f.occurrence.channel!=='stem'||!f.occurrence.stem)return [];
    const role=roles.find(r=>roleGods[r].includes(f.occurrence.tenGod));
    if(!role)return [];
    const actual=resolveDomainOccurrence(p.person.snapshot,f.occurrence.factPath);
    if(!actual||!overlap(actual.keys,f.occurrence.keys)||actual.stem!==f.occurrence.stem)return [];
    const active=f.strength.some(x=>x.state==='effective')||f.functional.some(x=>x.state==='working')||f.localPaths.some(x=>x.state==='effective');
    const limited=f.strength.some(x=>x.state==='restricted')||f.functional.some(x=>x.state==='limited')||f.localPaths.some(x=>x.state==='damaged')||f.stemSettlements.some(x=>x.state==='impaired'||x.state==='constrained');

    const local=fnLocal(p,f,make);
    const evidence=local.find(x=>x.state==='limited')?.evidence??local.find(x=>x.state==='established')?.evidence;
    return evidence?[{role,f,active:active&&local.some(x=>x.state==='established'),limited:limited&&local.some(x=>x.state==='limited'),evidence}]:[];
  });
}
function pairBoundary(p:PreparedExpertReading,pair:PairInput|undefined,relation:Relation){
  if(!pair)return 'second_birth_and_relationship_binding_required';
  validate(pair.prepared);
  if(!same(pair.subject,track3Binding(p))||!same(pair.target,track3Binding(pair.prepared))||p.person.personRef===pair.prepared.person.personRef||p.person.referenceDateTime!==pair.prepared.person.referenceDateTime||!same(p.person.period,pair.prepared.person.period))return 'person_snapshot_or_period_mismatch';
  if(!single(p)||!single(pair.prepared))return 'unresolved_individual_scenario';
  if(relation==='business_partner'&&(!['shared','separate'].includes(pair.resourceArrangement??'')||!pair.roles||pair.roles.length!==2||new Set(pair.roles.map(r=>r.personRef)).size!==2||![p.person.personRef,pair.prepared.person.personRef].every(id=>pair.roles!.some(r=>r.personRef===id&&r.roles.length>0&&r.roles.every(v=>Object.hasOwn(roleGods,v))&&new Set(r.roles).size===r.roles.length))))return 'declared_business_roles_and_resource_arrangement_required';
  return undefined;
}
function businessDirections(p:PreparedExpertReading,pair:PairInput,make:MakeProof,otherMake:MakeProof){
  const q=pair.prepared;
  const findings:Finding[]=[];
  const directions=[[p,q,make,otherMake],[q,p,otherMake,make]] as const;
  for(const [anchor,other,aMake,bMake] of directions){
    const ownRoles=pair.roles!.find(x=>x.personRef===anchor.person.personRef)!.roles;
    const otherRoles=pair.roles!.find(x=>x.personRef===other.person.personRef)!.roles;
    const own=fnPaths(anchor,ownRoles,aMake),their=fnPaths(other,otherRoles,bMake);
    const dm=anchor.person.snapshot.derivedFacts.dayMaster;
    const general=anchor.context.domains.find(d=>d.domain==='general')!.synthesis;
    const n=anchor.person.assessment.scenarios[0]!;
    if(dm.status!=='resolved')continue;
    const compound=reviewExpertCompoundJudgment(anchor);
    for(const b of their.filter(x=>x.active&&!x.limited)){
      const cross=getTenGod(dm.value.value,b.f.occurrence.stem!);
      const candidates=own.filter(a=>a.f.occurrence.tenGod===cross&&(a.active||a.limited));
      for(const a of candidates){
        const matches=a.f.methodPaths.filter(x=>x.certainty==='confirmed'&&x.pathKey&&a.f.occurrence.keys.includes(x.pathKey)&&['favorable','unfavorable','counterevidence'].includes(x.direction));
        for(const path of matches){
          const proof=aMake([path.claimId],[a.f.occurrence.factPath],[],[path.pathId,path.pathKey],[],null,path);
          if(!proof)continue;
          const restricted=a.limited||path.direction!=='favorable';
          if(!restricted&&!a.active)continue;
          findings.push(finding('business_direction_'+anchor.person.personRef+'_'+a.role,restricted?'limited':'established','상대의 선언된 '+roleLabels[b.role]+' 역할과 독립 실효를 본인 '+roleLabels[a.role]+'의 확정 보완·제약 경로에 대응시킵니다. 이는 역할 배분에 응용할 방향별 구조이며 두 명식 간 효력 전달은 유보합니다.',businessSources,[a.evidence,proof,b.evidence]));
        }
        for(const route of general.routes.filter(r=>r.state==='confirmed')){
          const involved=[route.helper,...route.supporting];
          const exact=(x:typeof a)=>involved.some(t=>t.position===x.f.occurrence.slot&&t.stem===x.f.occurrence.stem&&t.role===x.f.occurrence.tenGod&&x.f.occurrence.channel==='stem'&&t.component==='stem');
          const connected=own.find(x=>x!==a&&x.role!==a.role&&x.active&&!x.limited&&exact(x));
          if(!a.active||a.limited||!exact(a)||!connected)continue;
          const proof=aMake([n.gejuUse.claim.claimId],[a.f.occurrence.factPath,connected.f.occurrence.factPath],[],[...a.f.occurrence.keys,...connected.f.occurrence.keys],[],null,route);
          if(proof)findings.push(finding('business_role_chain_'+anchor.person.personRef+'_'+a.role,'established','본인 명식에서 확정된 '+roleLabels[a.role]+'와 '+roleLabels[connected.role]+'의 연결을 상대의 독립 유효 '+roleLabels[b.role]+' 역할과 대응시킵니다. 공동 활동의 보완 검토에 한정합니다.',businessSources,[a.evidence,connected.evidence,proof,b.evidence]));
        }
      }
      for(const chain of compound.scenarios[0]?.candidates??[]){
        if(chain.kind!=='output_wealth_officer'||chain.connection!=='confirmed'||b.role!=='production'||pair.resourceArrangement!=='shared')continue;
        const [sourceNode,targetNode]=chain.nodes;
        const leg=chain.legs.find(l=>l.from===sourceNode.id&&l.to===targetNode.id&&l.state==='confirmed');
        if(!leg||sourceNode.state!=='effective'||targetNode.state!=='effective'||!sourceNode.roots.length||!targetNode.roots.length)continue;
        const source=own.find(a=>a.role==='production'&&a.f.occurrence.tenGod===cross&&a.f.occurrence.keys.includes(sourceNode.key)&&a.f.localPaths.some(x=>x.id===sourceNode.id&&x.state==='effective')&&a.active&&!a.limited);
        const target=own.find(a=>a.role==='capital'&&a.f.occurrence.keys.includes(targetNode.key)&&a.f.localPaths.some(x=>x.id===targetNode.id&&x.state==='effective')&&a.active&&!a.limited);
        if(!source||!target)continue;
        const proof=aMake(leg.claimIds,[source.f.occurrence.factPath,target.f.occurrence.factPath],[],[sourceNode.key,targetNode.key,chain.id,leg.proofId],[],null,{leg,sourceNode,targetNode,wholeCapacity:chain.capacity,constraints:chain.constraints});
        if(!proof)continue;
        findings.push(finding('business_compound_production_capital_'+anchor.person.personRef,'established','본인 명식의 확정된 식상에서 재성으로 이어지는 국소 연결과 상대의 독립 유효 생산 역할을 대조합니다. '+(chain.capacity==='confirmed'?'원국 전체 연쇄의 감당 판단은 원본에서 별도로 유지합니다.':'원국 전체 연쇄 감당의 제한·유보는 그대로 보존합니다.')+' 공동 자원·수익의 실제 이전이나 동업 성공은 확정하지 않습니다.',businessSources,[source.evidence,target.evidence,proof,b.evidence]));
      }
      for(const edge of general.interactionPairs.filter(e=>e.kind==='generation')){
        const from=own.find(a=>a.f.occurrence.factPath===edge.fromOccurrence.factPath&&a.active&&!a.limited);
        const to=own.find(a=>a.f.occurrence.factPath===edge.toOccurrence.factPath&&a.active&&!a.limited);
        if(!from||!to||!((from.role==='production'&&to.role==='capital')||(from.role==='capital'&&to.role==='responsibility')))continue;
        if(from.f.occurrence.tenGod!==cross||b.role!==from.role)continue;
        if(from.role==='capital'&&pair.resourceArrangement!=='shared')continue;
        const claim=n.strengthJudgment.claim;
        if(!claim||!n.strengthJudgment.roleInteractions.some(e=>e.from===edge.from&&e.to===edge.to&&e.kind===edge.kind))continue;
        const proof=aMake([claim.claimId],[from.f.occurrence.factPath,to.f.occurrence.factPath],[],[...from.f.occurrence.keys,...to.f.occurrence.keys],[],null,edge);
        if(proof)findings.push(finding('business_generation_'+anchor.person.personRef+'_'+from.role+'_'+to.role,'established','본인의 실제 '+roleLabels[from.role]+'에서 '+roleLabels[to.role]+'으로 연결된 원국 경로와 상대의 독립 유효 역할을 대조합니다. 역할 배분의 조건이며 상대 작용의 전달과 실제 이익은 유보합니다.',businessSources,[from.evidence,to.evidence,proof,b.evidence]));
      }
      for(const disease of general.diseases.filter(d=>d.state==='confirmed')){
        const source=own.find(a=>a.f.occurrence.tenGod===cross&&a.f.localPaths.some(x=>disease.sourcePathIds.includes(x.id)));
        const target=own.find(a=>a!==source&&a.f.localPaths.some(x=>disease.targetPathIds.includes(x.id)));
        if(!source||!target||source.role===target.role||!source.active||!target.limited)continue;
        if(source.role==='coordination'&&target.role==='capital'&&pair.resourceArrangement!=='shared')continue;
        if(!source.active&&!source.limited||!target.active&&!target.limited)continue;
        const proof=aMake([n.bingyakUse.claim.claimId],[source.f.occurrence.factPath,target.f.occurrence.factPath],[disease.id],[...disease.sourcePathIds,...disease.targetPathIds],[],null,disease);
        if(proof)findings.push(finding('business_role_conflict_'+anchor.person.personRef+'_'+source.role+'_'+target.role,'limited','본인 명식에서 확인된 '+roleLabels[source.role]+'의 '+roleLabels[target.role]+' 제약과 상대의 독립 유효 역할을 비교합니다. 실제 상대의 자원 손상 또는 분쟁을 예측하지 않습니다.',businessSources,[source.evidence,target.evidence,proof,b.evidence]));
      }
    }
  }
  return findings.length?findings:[finding('business_pair_unconfirmed','withheld','두 사람의 선언된 역할과 실제 경로 사이에서 확인 가능한 방향별 비교가 부족합니다.',businessSources,[],['no_exact_role_function_match'])];
}
function conjugalPair(p:PreparedExpertReading,q:PreparedExpertReading,make:MakeProof,otherMake:MakeProof){
  const out:Finding[]=[];
  for(const [anchor,other,aMake,bMake] of [[p,q,make,otherMake],[q,p,otherMake,make]] as const){
    const links=conjugalNatal(anchor,aMake).filter(x=>x.state==='established'||x.state==='limited');
    const otherLinks=conjugalNatal(other,bMake).filter(x=>x.state==='established'||x.state==='limited');
    for(const f of kin(anchor).functions.filter(f=>f.occurrence.channel==='hidden'&&f.occurrence.slot==='day'&&f.occurrence.stem)){
      const key='natal:day:'+f.occurrence.stem;
      const a=links.find(x=>x.id==='conjugal_star_in_palace'&&x.evidence.some(e=>e.keys.includes(key)));
      if(!a)continue;
      const g=kin(other).functions.find(g=>g.occurrence.channel==='hidden'&&g.occurrence.slot==='day'&&g.occurrence.stem===f.occurrence.stem);
      if(!g)continue;
      const b=otherLinks.find(x=>x.id==='conjugal_star_in_palace'&&x.evidence.some(e=>e.keys.includes(key)));
      if(!b)continue;
      const left=a.evidence.filter(e=>e.keys.includes(key)),right=b.evidence.filter(e=>e.keys.includes(key));
      out.push(finding('conjugal_independent_palace_alignment_'+anchor.person.personRef,a.state==='limited'||b.state==='limited'?'limited':'established','양쪽 명식에서 각자의 전통 배우자성에 해당하는 동일 지장간이 일지에서 독립적으로 실효 또는 제한이 확인됩니다. 혼인 특화 구조의 직접 대조이며 상대방이 그 기능을 전달하거나 관계를 변화시킨다는 판단은 유보합니다.',sources('marriage','spouse','palace'),[...left,...right]));
    }
    const dm=anchor.person.snapshot.derivedFacts.dayMaster;
    if(dm.status!=='resolved'||!links.length)continue;
    for(const f of kin(anchor).functions.filter(f=>links.some(x=>x.evidence.some(e=>overlap(e.keys,f.occurrence.keys))))){
      for(const g of kin(other).functions.filter(g=>g.occurrence.channel==='stem'&&g.occurrence.stem)){
        if(getTenGod(dm.value.value,g.occurrence.stem!)!==f.occurrence.tenGod)continue;
        const local=fnLocal(other,g,bMake);
        if(!local.some(x=>x.state==='established'))continue;
        const link=links.find(x=>x.evidence.some(e=>overlap(e.keys,f.occurrence.keys)));
        if(!link)continue;
        for(const method of f.methodPaths.filter(m=>m.certainty==='confirmed'&&f.occurrence.keys.includes(m.pathKey)&&['favorable','unfavorable','counterevidence'].includes(m.direction))){
          const mp=aMake([method.claimId],[f.occurrence.factPath],[],[method.pathId,method.pathKey],[],null,method);
          if(!mp)continue;
          const limited=link.state==='limited'||method.direction!=='favorable'||local.some(x=>x.state==='limited');
          out.push(finding('conjugal_spouse_role_direction_'+anchor.person.personRef,limited?'limited':'established','본인의 확인된 배우자성·일지 연결에 대한 '+(limited?'제약 또는 방법상 반대 근거':'보완 방향')+'와 상대 명식에서 독립적으로 실효가 확인된 전통 배우자성을 방향별 대조합니다. 상대 배우자성의 실제 효력 전달이나 혼인 결과를 뜻하지 않으며 상대의 일지 연결 여부는 별개입니다.',relationshipSources,[...link.evidence,mp,...local.map(x=>x.evidence)]));
        }
      }
      for(const g of kin(other).palaceFunctions){
        if(!g.occurrence.stem||getTenGod(dm.value.value,g.occurrence.stem)!==f.occurrence.tenGod)continue;
        const local=fnLocal(other,g,bMake);
        if(!local.some(x=>x.state==='established'))continue;
        for(const method of f.methodPaths.filter(m=>m.certainty==='confirmed'&&f.occurrence.keys.includes(m.pathKey)&&['favorable','unfavorable','counterevidence'].includes(m.direction))){
          const mp=aMake([method.claimId],[f.occurrence.factPath],[],[method.pathId,method.pathKey],[],null,method);
          const link=links.find(x=>x.evidence.some(e=>overlap(e.keys,f.occurrence.keys)));
          if(!mp||!link)continue;
          const limited=link.state==='limited'||method.direction!=='favorable'||local.some(x=>x.state==='limited');
          out.push(finding('conjugal_direction_'+anchor.person.personRef,limited?'limited':'established','본인의 실제 배우자성·궁위 연결과 상대 일지의 독립 실효를 전통 배우자성 기준으로 방향별 대조합니다. 결혼 생활에 응용할 조건이며 상대의 실제 영향이나 혼인 결과는 유보합니다.',relationshipSources,[...link.evidence,mp,...local.map(x=>x.evidence)]));
        }
      }
    }
  }
  return out;
}

function relationshipPair(p:PreparedExpertReading,pair:PairInput,relation:'romantic_partner'|'married_couple',make:MakeProof,otherMake:MakeProof){
  const q=pair.prepared;
  const compared=compareExpertCompatibilityPeople(p.person,q.person,{requestId:'track3:'+p.person.personRef+':'+q.person.personRef,subjectPersonRef:p.person.personRef,targetPersonRef:q.person.personRef,referenceDateTime:p.person.referenceDateTime,relationshipContext:relation,candidateScope:'traditional_marital_palace_comparison',...(p.person.period?{period:p.person.period}:{})});
  const out:Finding[]=[];
  if(relation==='romantic_partner')for(const r of compared.requirements.filter(x=>x.candidate.certainty==='confirmed')){
    const anchor=r.anchorPersonRef===p.person.personRef?p:q, other=anchor===p?q:p, aMake=anchor===p?make:otherMake,bMake=anchor===p?otherMake:make;
    if(r.anchorSnapshotId!==anchor.person.snapshot.snapshotId||r.otherSnapshotId!==other.person.snapshot.snapshotId)continue;
    for(const item of r.otherLocalEvidence.flatMap(x=>x.observations).filter(x=>x.localEffective&&x.personRef===other.person.personRef&&x.snapshotId===other.person.snapshot.snapshotId)){
      const a=aMake([r.methodClaimId,r.scenarioClaimId],r.factRefs,[],[],[],null,r.candidate),b=bMake([item.claimId,item.scenarioClaimId],[item.factPath],[],[item.path.id],[],null,item);
      if(!['favorable','unfavorable','counterevidence'].includes(r.candidate.direction))continue;
      out.push(finding('relationship_direction_'+anchor.person.personRef,r.candidate.direction==='favorable'?'established':'limited','선언된 연인 관계에서 개인 요구와 상대의 독립 국소 기능을 방향별 비교합니다. 상대 용신의 실제 전달 및 관계 결과는 유보합니다.',relationshipSources,[a,b]));
    }
  }
  if(relation==='married_couple')out.push(...conjugalPair(p,q,make,otherMake));
  const periods=compared.relatedTimeComparisons.filter(x=>x.subject.eligible&&x.target.eligible).flatMap(x=>{
    const left=x.subject.records.find(y=>y.record.certainty==='confirmed'&&!y.unresolvedClaimIds.length&&validRecord(y.record));
    const right=x.target.records.find(y=>y.record.certainty==='confirmed'&&!y.unresolvedClaimIds.length&&validRecord(y.record));
    if(!left||!right)return [];
    const a=make(left.record.claimIds,[],left.record.recordRefs,[left.record.key,left.record.target,...left.record.routeKeys],[x.subject.frameId],{start:x.start,endExclusive:x.endExclusive},left);
    const b=otherMake(right.record.claimIds,[],right.record.recordRefs,[right.record.key,right.record.target,...right.record.routeKeys],[x.target.frameId],{start:x.start,endExclusive:x.endExclusive},right);
    return [finding('pair_period_coexistence','withheld','두 사람의 같은 기간 독립 작용이며 관계 효력이나 인과를 확인하지 않습니다.',relationshipSources,[a,b],['coexistence_not_causation'])];
  });
  return {findings:[...out,...periods],comparison:{direct:compared.direct,directional:compared.directional,adopted:compared.adopted,relatedTimeComparisons:compared.relatedTimeComparisons,relationshipEffect:compared.relationshipEffect}};
}
function chapter(p:PreparedExpertReading,id:Track3Chapter,r:ExpertIntegratedReading,selection:Track3Selection,make:MakeProof,otherReading:ExpertIntegratedReading|undefined){
  const review=r.meaningReviews.find(x=>x.chapterId===id);
  if(!review)throw new Error('Missing native chapter meaning');
  const relation=selection.relationship??'unspecified';
  const pair=selection.pair;
  const a=review.axes[0]!,b=review.axes[1]!;
  const results:Finding[]=[];
  let comparison:unknown=null;
  let peach:unknown=null;
  const need:string[]=[];
  if(!single(p))results.push(finding('scenario_boundary','withheld','출생 시각 또는 단일 명식 근거가 확정되지 않아 해석을 유보합니다.',relationshipSources,[],['unresolved_individual_scenario']));
  else if(id==='romance.new'){
    results.push(...newFormation(p,'star',make),...newFormation(p,'palace',make));
    const constraints=kin(p).palaceFunctions.flatMap(f=>fnLocal(p,f,make)).filter(x=>x.state==='limited');
    results.push(finding('new_palace_constraint',constraints.length?'limited':'withheld','새 관계 탐색의 기존 일지 국소 제한을 신규 형성과 별도로 검토합니다.',relationshipSources,constraints.map(x=>x.evidence),constraints.length?[]:['no_confirmed_palace_constraint']));
    const n=p.person.assessment.scenarios[0]!,c=p.person.chronology?.scenarios[0];
    const original=evaluateResearchShinsal(p.person.snapshot,n,c);
    const witness=compareXianchiWitnesses(original);
    const rule=original.rules.find(x=>x.rule.id==='peach')!;
    const year=p.person.snapshot.pillars.year;
    const nayin=year.status==='resolved'?track3XianchiNayin(year.value.stem.value,year.value.branch.value):null;
    peach={...witness,annotatedWitnessCondition:nayin,temporal:rule.temporal,scope:'branch_candidate_and_annotated_nayin_condition',actualRelationshipEffect:'withheld'};
    if(rule.hits.length||rule.temporal.length)results.push(finding('xianchi_auxiliary','withheld','함지 지지 일치에 대한 사고전서본 안어의 연주 납음 조건: '+(nayin?.state==='matched'?'충족':nayin?.state==='not_matched'?'불충족':'미확정')+'. 본문 후보와 구별하며 실제 관계 형성으로 해석하지 않습니다.',sources('peach','peach3'),[],['auxiliary_not_actual_formation']));
    if(!p.person.chronology)need.push('period');
  }else if(id==='romance.develop'||id==='marriage.conjugal'){
    const required=id==='romance.develop'?'romantic_partner':'married_couple';
    if(id==='romance.develop')results.push(kinFunctionFinding(p,kin(p).palaceFunctions,make,'develop_palace_conditions','친밀한 교류에 응용할 기존 일지 기능'),kinFunctionFinding(p,kin(p).functions,make,'develop_star_conditions','관계성의 기존 기능과 제약'));
    else results.push(...conjugalNatal(p,make));
    if(id==='romance.develop'&&selection.mode==='singleChart'&&!pair){
      if(!p.person.chronology)need.push('period');
      results.push(...existingPalace(p,make));
    }else if(relation!==required){need.push('declared_'+required);results.push(finding('relationship_context','withheld','선언된 관계 유형이 없어 기존 관계의 변화 의미를 적용하지 않습니다.',relationshipSources,[],['relationship_context_mismatch']));}
    else{
      if(!p.person.chronology)need.push('period');
      if(id==='romance.develop')results.push(...existingPalace(p,make));
      else results.push(...marriageWindows(p,b,a,make).map(f=>({...f,id:'conjugal_'+f.id,meaning:'혼인 관계의 장기 성·궁위 조건: '+f.meaning})));
      const boundary=pairBoundary(p,pair,relation);
      if(boundary||!pair||!otherReading){need.push('bound_second_birth');results.push(finding('pair_boundary','withheld','개인 명식의 작용과 별개로 특정 상대의 해석을 유보합니다.',relationshipSources,[],[boundary??'pair_missing']));}
      else{
        const pairResult=relationshipPair(p,pair,required,make,proofFactory(pair.prepared,otherReading));
        comparison=pairResult.comparison;results.push(...pairResult.findings);
        if(!pairResult.findings.some(x=>x.state==='established'||x.state==='limited'))results.push(finding('pair_local_effect','withheld','양자 국소 비교의 확정 근거가 부족합니다.',relationshipSources,[],['no_confirmed_directional_comparison']));
      }
    }
  }else if(id==='marriage.timing'){
    results.push(...marriageWindows(p,a,b,make));
    if(!p.person.chronology)need.push('dayun_annual_period');
  }else{
    const c=review.axes[2]!;
    results.push(natalFinding(p,a,make,'personal_autonomy','자원 공유에 응용할 개인 주도권',businessSources),natalFinding(p,b,make,'personal_capital','개인 자원 운용·보존',businessSources),natalFinding(p,c,make,'personal_responsibility','개인 책임 기준',businessSources));
    const production=fnPaths(p,['production'],make);
    results.push(finding('personal_production',production.some(x=>x.limited)?'limited':production.some(x=>x.active)?'established':'withheld','개인 산출 활동의 실효와 제약을 자원 및 책임 구조와 별도로 확인합니다.',businessSources,production.filter(x=>x.active||x.limited).map(x=>x.evidence),production.length?[]:['local_function_unconfirmed']));
    const edges=review.edges.filter(e=>e.confirmedPressure.length&&(e.from==='peer'&&e.to==='wealth'||e.from==='officer'&&e.to==='peer'));
    for(const e of edges)for(const pressure of e.confirmedPressure){
      const general=p.context.domains.find(x=>x.domain==='general')!.synthesis.functions;
      const exact=general.filter((f:Fn)=>f.localPaths.some(x=>pressure.sourcePathIds.includes(x.id)||pressure.targetPathIds.includes(x.id)));
      const proof=exact.map(f=>make(f.claimIds,[f.occurrence.factPath],[pressure.id],[...pressure.sourcePathIds,...pressure.targetPathIds],[],null,pressure));
      if(exact.length>=2)results.push(finding('personal_business_pressure','limited','개인 명식의 실제 자원·주도권·책임 제어 경로입니다. 동업 상대의 행동을 뜻하지 않습니다.',businessSources,proof));
    }
    const boundary=relation==='business_partner'?pairBoundary(p,pair,relation):'business_partner_declaration_required';
    if(boundary||!pair||!otherReading){need.push('bound_second_birth','declared_business_roles','resource_arrangement');results.push(finding('business_pair_boundary','withheld','동업 선언·상대 명식·역할·공동 자원 맥락 없이는 양자 해석을 하지 않습니다.',businessSources,[],[boundary??'pair_missing']));}
    else results.push(...businessDirections(p,pair,make,proofFactory(pair.prepared,otherReading)));
  }
  const primary=id==='romance.new'?results.filter(x=>['new_star_function','new_palace_function','new_star_exposure','new_palace_exposure'].includes(x.id)):results;
  const aggregate=(fs:readonly Finding[]):State=>fs.some(x=>x.state==='limited')?'limited':fs.some(x=>x.state==='established')?'established':fs.some(x=>x.state==='not_established')?'not_established':'withheld';
  const state=aggregate(primary);
  const maritalDirectState=aggregate(results.filter(x=>['marital_exposed_palace_link','marital_direct_path_window','marital_same_occurrence'].includes(x.id.replace(/^conjugal_/,''))));
  const personalState=aggregate(primary.filter(x=>new Set(x.evidence.map(e=>e.personRef)).size<2));
  const pairFindings=results.filter(x=>new Set(x.evidence.map(e=>e.personRef)).size===2);
  const pairState=aggregate(pairFindings);
  const directional=pairFindings.filter(x=>x.state==='established'||x.state==='limited');
  const directionFor=(personRef:string)=>directional.filter(x=>!x.id.startsWith('conjugal_independent_palace_alignment_')&&x.evidence[0]?.personRef===personRef);
  const subjectDirection=directionFor(p.person.personRef),targetDirection=pair?directionFor(pair.prepared.person.personRef):[];
  const supports=(fs:readonly Finding[])=>fs.some(x=>x.state==='established');
  const constraints=(fs:readonly Finding[])=>fs.some(x=>x.state==='limited');
  const pairPattern={subject:{support:supports(subjectDirection),constraint:constraints(subjectDirection)},target:{support:supports(targetDirection),constraint:constraints(targetDirection)},supportPattern:supports(subjectDirection)&&supports(targetDirection)?'bilateral_comparison':supports(subjectDirection)||supports(targetDirection)?'one_direction_only':'withheld',coexistingConstraint:directional.some(x=>x.state==='established')&&directional.some(x=>x.state==='limited'),actualDependence:'withheld' as const};
  return {chapterId:id,...track3Binding(p),scenarioRef:null,scope:TRACK3_MODERN_MODEL,relationship:relation,state,personalState,pairState,pairPattern,maritalDirectState,findings:results,requiredInputs:uniq(need),comparison,peach,originalReviewClaimId:review.claim.claimId,sourceRefs:uniq(results.flatMap(f=>f.sourceRefs)),paragraphs:results.map(x=>x.meaning),researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const,relationshipEffect:'withheld' as const,eventPredictionAuthorized:false as const};
}
export function runExpertProductTrack3(p:PreparedExpertReading,selection:Track3Selection,originalReading?:ExpertIntegratedReading){
  validate(p);
  if(!selection.chapters.length||selection.chapters.some(id=>!TRACK3_CHAPTERS.includes(id))||new Set(selection.chapters).size!==selection.chapters.length)throw new TypeError('Invalid track3 chapter selection');
  const r=reuseExpertResearchReading(p,selection.chapters,originalReading);
  const pair=selection.pair;
  const relation=selection.relationship??'unspecified';
  const allowed=relation==='business_partner'&&selection.chapters.includes('business.partner')||relation==='romantic_partner'&&selection.chapters.includes('romance.develop')||relation==='married_couple'&&selection.chapters.includes('marriage.conjugal');
  const other=pair&&allowed&&!pairBoundary(p,pair,relation)?runExpertReading(pair.prepared,{chapters:selection.chapters}):undefined;
  const chapters=selection.chapters.map(id=>chapter(p,id,r,selection,proofFactory(p,r),other));
  const research=(person:PreparedExpertReading)=>{const s=rootCache.get(person);return s?{claim:s.claim,index:s.index}:null;};
  return {version:'expert-v11-product-track3-research-v1',chapters,original:r,partnerOriginal:other??null,researchEvidence:{subject:research(p),target:other&&pair?research(pair.prepared):null},compatibilityEvidenceSeparated:true as const,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
