import { getTenGod } from 'manseryeok';
import type { BirthInput, FiveElement, PillarSlot } from '../contracts/calculation.js';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { buildCompatibilityTwoBirthResearchReadingFromSnapshots, type CompatibilityTwoBirthResearchRequest } from '../preview/compatibility-two-birth-research-runtime.js';
import { buildExpertTemporalChronology, type ChronologyInput } from './expert-temporal-chronology.js';
import type { FlowFrame } from './expert-temporal-flow-series.js';
import { buildSpousePositionSnapshotResearchReading } from '../preview/spouse-position-birth-research-runtime.js';

const slots = ['year', 'month', 'day', 'hour'] as const;
const positions: Record<PillarSlot, string> = {year:'연주',month:'월주',day:'일주',hour:'시주'};
const layerNames = {dayun:'대운',annual:'세운',monthly:'월운'} as const;
const states: Record<string,string> = {strong:'신강',weak:'신약',balanced:'중화',withheld:'유보',special_structure_review_required:'특수 구조 검토 필요',established:'성립',conditional:'조건부',candidate:'후보',conditions_met:'조건 충족',damaged:'손상',broken:'파격',rescued:'구응',changed:'변화',common_direction:'공통 방향',multi_role_complementary:'복수 역할 보완',actual_opposition_unresolved:'상반 미해결',method_scoped:'방법별 판단',confirmed:'확인',favorable:'유리 작용',unfavorable:'제약 작용',counterevidence:'반대 근거',working:'작동',light:'약한 근',limited:'제한',lost:'상실',partially_weakened:'부분 약화',maintained:'유지',strengthened:'강화',weakened:'약화',formed:'형성',mixed:'혼재',observed:'관찰',effective:'실효',restricted:'제약',recovered:'회복',side_effect_candidate:'부작용 후보',formed_candidate:'형성 후보'};
const methods: Record<string,string> = {geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',actual:'실제 작용'};
const extraStates:Record<string,string>={insufficient:'근거 부족',disease_uncertain:'병 확정 유보',candidate_found:'후보 확인',partial_conditions:'일부 조건 충족',confirmed_need:'요구 확인',shared_favorable:'복수 방법 유리',method_scoped_favorable:'특정 방법 유리',shared_unfavorable:'복수 방법 제약',method_scoped_unfavorable:'특정 방법 제약',counterevidence_only:'반대 근거만 확인'};
const ko = (v:string) => states[v] ?? extraStates[v] ?? v;
const methodKo = (v:string) => methods[v] ?? v;
const validInstant = (s:string) => Number.isFinite(Date.parse(s)) && new Date(s).toISOString()===s;
type Period = Pick<ChronologyInput,'startMonth'|'monthCount'>;
export interface ExpertCompatibilityRequest extends CompatibilityTwoBirthResearchRequest {
  period?: Period;
}

function checkPreparationIdentity(personRef:string,referenceDateTime:string){
  if(!personRef.trim() || personRef!==personRef.trim() || personRef.length>200 || !validInstant(referenceDateTime)) throw new TypeError('Invalid person or reference instant');
}
type BirthSnapshot=ReturnType<typeof calculateAuthorizedMyeonghwaProductionSnapshot>['snapshot'];
function completeExpertPerson(personRef:string,birth:BirthInput,referenceDateTime:string,period:Period|undefined,snapshot:BirthSnapshot){
  const now=new Date(referenceDateTime);
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  const chronology=period ? buildExpertTemporalChronology({snapshot,assessment,...period,referenceDateTime}) : undefined;
  return {personRef,birth:structuredClone(birth),referenceDateTime,snapshot,assessment,chronology,period:period?structuredClone(period):undefined};
}
export function prepareExpertCompatibilityPerson(personRef:string,birth:BirthInput,referenceDateTime:string,period?:Period) {
  checkPreparationIdentity(personRef,referenceDateTime);
  const snapshot=calculateAuthorizedMyeonghwaProductionSnapshot(birth,{now:new Date(referenceDateTime)}).snapshot;
  return completeExpertPerson(personRef,birth,referenceDateTime,period,snapshot);
}
/** Isolated candidate only: one owner-bound, short-lived in-memory birth calculation.
 * No paid interpretation, stored report, signature, or entitlement is created by warm().
 * The cache is never imported from the client, disk, or another process. */
export function createExpertBirthPreparationSession(ownerRef:string,engineCommit:string){
  if(process.env.NODE_ENV==='production'||process.env.MYEONGHA_BIRTH_REUSE_RESEARCH!=='explicit-local-only'||!ownerRef.trim()||!/^\w[\w.-]*$/u.test(ownerRef)||!(/^[a-f0-9]{40}$/u.test(engineCommit)))throw Error('BIRTH_REUSE_ISOLATED_ONLY');
  type Input={ownerRef:string;personRef:string;birthRevisionId:string;birth:BirthInput;referenceDateTime:string;period?:Period;engineCommit:string};
  let cached:{key:string;expires:number;snapshot:BirthSnapshot}|undefined;
  const ttlMs=120000;
  let expiry:ReturnType<typeof setTimeout>|undefined;
  function clear(){if(expiry)clearTimeout(expiry);expiry=undefined;cached=undefined;}
  function identity(input:Input){
    if(input.ownerRef!==ownerRef||input.engineCommit!==engineCommit||!input.birthRevisionId.trim())throw Error('BIRTH_REUSE_SCOPE');
    checkPreparationIdentity(input.personRef,input.referenceDateTime);
    return JSON.stringify([input.ownerRef,input.personRef,input.birthRevisionId,input.birth,input.referenceDateTime,input.period??null,input.engineCommit]);
  }
  function get(input:Input){
    const key=identity(input);
    if(cached&&cached.expires<=performance.now())clear();
    if(cached?.key===key)return {snapshot:structuredClone(cached.snapshot),hit:true};
    const snapshot=calculateAuthorizedMyeonghwaProductionSnapshot(input.birth,{now:new Date(input.referenceDateTime)}).snapshot;
    clear();
    cached={key,expires:performance.now()+ttlMs,snapshot:structuredClone(snapshot)};
    expiry=setTimeout(clear,ttlMs);expiry.unref();
    return {snapshot,hit:false};
  }
  return Object.freeze({
    warm(input:Input){return {hit:get(input).hit};},
    prepare(input:Input){const {snapshot,hit}=get(input);return {hit,person:completeExpertPerson(input.personRef,input.birth,input.referenceDateTime,input.period,snapshot)};},
    clear
  });
}
type Person = ReturnType<typeof prepareExpertCompatibilityPerson>;

export function intersectExpertCompatibilityFrames(a:readonly FlowFrame[],b:readonly FlowFrame[]) {
  const ordered=(frames:readonly FlowFrame[])=>{
    const result=[...frames].sort((x,y)=>x.start.localeCompare(y.start));
    for(const [i,f] of result.entries()){
      if(!validInstant(f.start)||!validInstant(f.endExclusive)||f.start>=f.endExclusive||(i>0&&result[i-1]!.endExclusive>f.start)) throw new RangeError('Invalid or overlapping individual frames');
    }
    return result;
  };
  const left=ordered(a),right=ordered(b);
  const result:{start:string;endExclusive:string;subject:FlowFrame;target:FlowFrame;relationshipEffect:'withheld'}[]=[];
  let i=0,j=0;
  while(i<left.length&&j<right.length){
    const subject=left[i]!,target=right[j]!;
    const start=subject.start>target.start?subject.start:target.start;
    const endExclusive=subject.endExclusive<target.endExclusive?subject.endExclusive:target.endExclusive;
    if(start<endExclusive) result.push({start,endExclusive,subject,target,relationshipEffect:'withheld'});
    if(subject.endExclusive<=target.endExclusive)i++;
    if(target.endExclusive<=subject.endExclusive)j++;
  }
  return result;
}

function visible(person:Person) {
  return slots.flatMap(slot=>{
    const p=person.snapshot.pillars[slot];
    return p.status==='resolved' ? (['stem','branch'] as const).map(channel=>({personRef:person.personRef,snapshotId:person.snapshot.snapshotId,path:'pillars.'+slot+'.value.'+channel,slot,channel,value:p.value[channel].value,element:p.value[channel].element})) : [];
  });
}


function localElementEvidence(person:Person,element:FiveElement){
  return person.assessment.scenarios.map(s=>{
    const methods=[...s.bingyakUse.paths.map(p=>({method:'bingyak',claimId:s.bingyakUse.claim.claimId,path:p})),...s.tongguanUse.paths.map(p=>({method:'tongguan',claimId:s.tongguanUse.claim.claimId,path:p}))];
    const observations=methods.flatMap(({method,claimId,path:p})=>{
      if(p.element!==element)return [];
      const pillar=s.pillars[p.slot];
      if(!pillar)return [];
      const hidden=person.snapshot.derivedFacts.hiddenStems?.[p.slot];
      const exact=p.channel==='visible_stem'?p.stem===pillar.stem.value&&element===pillar.stem.element:
        p.channel==='hidden_stem'?hidden?.status==='resolved'&&p.stem!==undefined&&hidden.value.includes(p.stem):
        p.channel==='branch_element'&&element===pillar.branch.element;
      if(!exact||!person.assessment.evidenceIndex[claimId])return [];
      const scope=p.channel==='branch_element'?'surface_presence_only':'exact_individual_path';
      return [{personRef:person.personRef,snapshotId:person.snapshot.snapshotId,scenarioClaimId:s.integratedYongshin.claim.claimId,method,claimId,path:p,scope,
        localEffective:scope==='exact_individual_path'&&p.state==='effective',
        factPath:p.channel==='visible_stem'?'pillars.'+p.slot+'.value.stem':p.channel==='hidden_stem'?'derivedFacts.hiddenStems.'+p.slot+'.value.'+(hidden?.status==='resolved'&&p.stem?hidden.value.indexOf(p.stem):-1):'pillars.'+p.slot+'.value.branch'}];
    });
    return {scenarioRef:s.scenarioRef,scenarioClaimId:s.integratedYongshin.claim.claimId,observations,
      status:observations.some(x=>x.localEffective)?'local_effective_path_observed':observations.length?'local_effect_not_confirmed':'no_linked_local_path',
      crossChartEffect:'withheld' as const};
  });
}

function relatedPositionKeys(person:Person,scenario:ChronologyScenario,linked:readonly string[]){
  const natal=person.assessment.scenarios.find(s=>s.integratedYongshin.claim.claimId===scenario.natalClaimId);
  const keys=new Set<string>();
  for(const slot of slots){
    const p=person.snapshot.pillars[slot],h=person.snapshot.derivedFacts.hiddenStems?.[slot];
    if(p.status!=='resolved')continue;
    const stem=slot==='day'||linked.includes('pillars.'+slot+'.value.stem');
    const branch=slot==='day'||linked.includes('pillars.'+slot+'.value.branch');
    if(stem)keys.add(slot+':stem:'+p.value.stem.value);
    if(branch){
      keys.add(slot+':branch:'+p.value.branch.value);
      if(h?.status==='resolved')for(const v of h.value){keys.add(slot+':branch:'+v);keys.add('natal:'+slot+':'+v);}
    }
    const paths=[...(natal?.bingyakUse.paths??[]),...(natal?.tongguanUse.paths??[])].filter(x=>x.slot===slot&&(stem&&x.channel==='visible_stem'&&x.stem===p.value.stem.value||branch&&x.channel==='hidden_stem'&&h?.status==='resolved'&&x.stem!==undefined&&h.value.includes(x.stem)||branch&&x.channel==='branch_element'&&x.element===p.value.branch.element));
    for(const path of paths)keys.add(path.id);
  }
  return keys;
}
type ChronologyScenario=NonNullable<Person['chronology']>['scenarios'][number];
function relatedRecords(person:Person,scenario:ChronologyScenario,frame:FlowFrame,linked:readonly string[]){
  const keys=relatedPositionKeys(person,scenario,linked);
  const owned=new Set(scenario.upstreamClaims.filter(c=>c.snapshotId===person.snapshot.snapshotId).map(c=>c.claimId));
  const indexed=new Set(scenario.upstreamEvidence.filter(e=>owned.has(e.claimId)).map(e=>e.claimId));
  return frame.records.filter(r=>{
    if(r.kind==='climate')return false;
    const targets=r.role==='direct_method_relation'?r.target.split(' / ').flatMap(x=>{
      try {const v:unknown=JSON.parse(x);return Array.isArray(v)&&typeof v[1]==='string'?[v[1]]:[];} catch{return [];}
    }):[r.target];
    return [...targets,...r.routeKeys].some(k=>keys.has(k));
  }).map(record=>({record,availableClaimIds:record.claimIds.filter(id=>indexed.has(id)),unresolvedClaimIds:record.claimIds.filter(id=>!indexed.has(id)),
    factScope:'individual_day_or_cross_comparison_position_only' as const,relationshipEffect:'withheld' as const}));
}
function timeSide(person:Person,scenario:ChronologyScenario,frame:FlowFrame,start:string,endExclusive:string,linked:readonly string[]){
  const records=relatedRecords(person,scenario,frame,linked);
  const keys=new Set(records.map(r=>r.record.key));
  const entry=scenario.transitions.find(t=>t.at===start&&t.afterId===frame.id&&t.status==='compared');
  const before=entry?scenario.frames.find(f=>f.id===entry.beforeId):undefined;
  const beforeKeys=new Set(before?relatedRecords(person,scenario,before,linked).map(r=>r.record.key):[]);
  const changes=entry?.changes.filter(c=>c.state!=='maintained'&&(keys.has(c.key)||beforeKeys.has(c.key)))??[];
  const owned=new Set(scenario.upstreamClaims.filter(c=>c.snapshotId===person.snapshot.snapshotId).map(c=>c.claimId));
  const availableClaimIds=scenario.upstreamEvidence.filter(e=>owned.has(e.claimId)).map(e=>e.claimId);
  const episodes=scenario.episodes.filter(e=>keys.has(e.key)&&e.frameIds.includes(frame.id)&&e.start<=start&&e.endExclusive>=endExclusive).map(e=>({...e,observedStart:start,observedEndExclusive:endExclusive}));
  return {personRef:person.personRef,scenarioClaimId:scenario.claim.claimId,frameId:frame.id,records,changes,episodes,availableClaimIds,
    holds:[...frame.holdReasons,...scenario.coverageHolds],layers:frame.layers,linkedFactPaths:linked,boundaries:entry?.boundaries??[],dayunKnown:frame.dayunKnown,eligible:frame.eligible,
    scope:'local_day_or_cross_position_not_relationship_event' as const};
}

export function summarizeExpertCompatibilityTemporalCoexistence(
  subject:Pick<ReturnType<typeof timeSide>,'records'|'changes'|'availableClaimIds'>,
  target:Pick<ReturnType<typeof timeSide>,'records'|'changes'|'availableClaimIds'>,
){
  const summarize=(side:typeof subject)=>{
    const verified=(ids:readonly string[])=>ids.length>0&&ids.every(id=>side.availableClaimIds.includes(id));
    const states=[...new Set(side.records.filter(x=>x.record.certainty==='confirmed'&&verified(x.record.claimIds)).map(x=>x.record.state))].sort();
    const changes=side.changes.filter(x=>x.certainty==='confirmed'&&verified(x.claimIds));
    return {states,changeIds:changes.map(x=>x.id),strengthening:states.some(x=>['strengthened','partially_strengthened','reinforced','rescued'].includes(x)),restriction:states.some(x=>['limited','damaged','weakened','lost','countered'].includes(x))};
  };
  const a=summarize(subject),b=summarize(target);
  return {subject:a,target:b,simultaneousConfirmedChanges:a.changeIds.length>0&&b.changeIds.length>0,
    differentLocalDirections:a.strengthening&&b.restriction||b.strengthening&&a.restriction,
    netRelationshipEffect:'withheld' as const};
}

function directionalContext(anchor:Person,other:Person){
  const d=directionalTenGod(anchor,other);
  const a=anchor.snapshot.pillars.day,b=other.snapshot.pillars.day;
  return {...d,anchorDayStem:a.status==='resolved'?a.value.stem.value:null,otherDayStem:b.status==='resolved'?b.value.stem.value:null,
    anchorContexts:anchor.assessment.scenarios.map(s=>({scenarioClaimId:s.integratedYongshin.claim.claimId,strength:s.strengthJudgment.verdict,pattern:s.patternJudgment.status,requirements:b.status==='resolved'?s.integratedYongshin.methods.flatMap(m=>m.candidates.filter(c=>c.element===b.value.stem.element).map(c=>({method:m.method,claimId:m.claimId,direction:c.direction,certainty:c.certainty,conditions:c.conditions,risks:c.risks}))):[]})),
    meaning:'directional_classification_and_individual_context_only' as const};
}
function individualCenter(person:Person){
  return person.assessment.scenarios.map(s=>({personRef:person.personRef,scenarioRef:s.scenarioRef,monthBranch:s.pillars.month?.branch.value??null,phase:s.seasonal?.phase??null,
    strength:s.strengthJudgment.verdict,pattern:s.patternJudgment.selected?.label??null,patternState:s.patternJudgment.status,
    integration:s.integratedYongshin.status,roots:s.strengthJudgment.roots,claims:[s.strengthJudgment.claim?.claimId,s.patternJudgment.claim.claimId,s.integratedYongshin.claim.claimId].filter((id):id is string=>id!==undefined)}));
}


function spouseContext(p:Person,relationshipContext:string){
  const applicable=relationshipContext==='married_couple'||relationshipContext==='romantic_partner';
  const t=p.snapshot.derivedFacts.tenGods;
  const starObservations=t.status==='resolved'?slots.flatMap(slot=>(['stem','branch'] as const).flatMap(channel=>{
    const fact=t.value[slot][channel];
    return fact?.status==='resolved'&&['정재','편재','정관','편관'].includes(fact.value)?
      [{personRef:p.personRef,slot,channel,value:fact.value,factPath:'derivedFacts.tenGods.value.'+slot+'.'+channel+'.value'}]:[];
  })):[];
  return {personRef:p.personRef,snapshotId:p.snapshot.snapshotId,applicable,position:applicable?buildSpousePositionSnapshotResearchReading(p.snapshot).report:null,
    starObservations:applicable?starObservations:[],starSelection:'withheld' as const,starStrength:'withheld' as const,
    scope:'traditional_position_and_unselected_individual_ten_god_facts' as const};
}
function chapterContracts(context:string){
  const romantic=context==='romantic_partner'||context==='married_couple';
  const specified=context!=='unspecified';
  const base={requiredInputs:['two distinct person refs','two original BirthInput values','canonical referenceDateTime','declared relationshipContext','period if temporal requested'],
    authorization:'research_only_no_issue' as const,evidence:['subject.assessment.evidenceIndex','target.assessment.evidenceIndex','adopted.sentences','direct','requirements.otherLocalEvidence','relatedTimeComparisons'],
    output:'sections[].paragraphs, evidence references retained; no score or outcome' as const};
  return [
    {...base,chapter:'romance',status:romantic?'conditional':'unsupported',supportedContexts:['romantic_partner','married_couple'],reuse:['directionalContexts','direct','requirements','relatedTimeComparisons','sections'],conditions:['existing adopted structure meaning only','past period requires exact time interval'],withheld:['actual feelings','meeting or reunion events','relationship development forecast']},
    {...base,chapter:'marriage_spouse',status:context==='married_couple'?'conditional':context==='romantic_partner'?'position_only':'unsupported',supportedContexts:['married_couple','romantic_partner (position only)'],reuse:['spouseContexts','direct','comparisonAudit','sections'],conditions:['no inferred historical roles','marital study scope only for declared marriage'],withheld:['spouse star selection/strength','marital outcomes','universal palace priority']},
    {...base,chapter:'interpersonal',status:specified&&romantic?'conditional':'facts_only',supportedContexts:['romantic_partner','married_couple','friend','family','colleague','unspecified (facts only)'],reuse:['directionalContexts','direct','requirements','sections'],conditions:['no transfer of marital-specific rules'],withheld:['actual cooperation success','intent or traits','relationship outcome']},
    {...base,chapter:'business_partnership',status:'unsupported',supportedContexts:[],reuse:['direct','directionalContexts (calculation only for declared colleague)'],conditions:['colleague is not a verified business partnership contract','no business-specific adopted T10 rule'],withheld:['business partnership interpretation','commercial outcome']},
  ];
}
function formatTimeSide(side:ReturnType<typeof timeSide>){
  const relevant=side.records.filter(x=>x.record.certainty==='confirmed'&&x.unresolvedClaimIds.length===0);
  const significant=side.changes.filter(c=>c.certainty==='confirmed'&&c.claimIds.length>0&&c.claimIds.every(id=>side.availableClaimIds.includes(id)));
  const text=significant.map(c=>methodKo(c.method)+' '+c.target+' '+ko(c.state)).join(' / ');
  const current=[...new Set(relevant.map(x=>methodKo(x.record.method)+' '+x.record.target+' '+ko(x.record.state)))];
  const temporary=side.episodes.filter(e=>e.temporary==='monthly_source'&&e.certainty==='confirmed'&&e.claimIds.length>0&&e.claimIds.every(id=>side.availableClaimIds.includes(id))).map(e=>methodKo(e.method)+' '+e.target+' '+ko(e.state)+' ('+e.observedStart+'~'+e.observedEndExclusive+')');
  return side.layers.map(l=>layerNames[l.kind]+' '+l.pillar).join(' · ')+'; '+(text||'이 경계에서 확인된 국소 변화 없음(미확정·미관찰 포함)')+'; 일주·직접 비교 위치 관련 확인 기록 '+relevant.length+'개'+(current.length?' ('+current.join(' / ')+')':'')+', 조건부·유보 또는 근거 미연결 '+(side.records.length-relevant.length)+'개.'+(temporary.length?' 월운 출처 한정: '+[...new Set(temporary)].join(' / '):'')+(!side.dayunKnown?' 대운 미확인.':'')+(!side.eligible?' 비교 근거 제한.':'');
}

function compareRequirements(anchor:Person,other:Person) {
  const observed=visible(other);
  const local=new Map<FiveElement,ReturnType<typeof localElementEvidence>>();
  for(const e of ['목','화','토','금','수'] as const)local.set(e,localElementEvidence(other,e));
  return anchor.assessment.scenarios.flatMap(s=>s.integratedYongshin.methods.flatMap(m=>m.candidates.map(c=>({
    anchorPersonRef:anchor.personRef,otherPersonRef:other.personRef,anchorSnapshotId:anchor.snapshot.snapshotId,otherSnapshotId:other.snapshot.snapshotId,scenarioClaimId:s.integratedYongshin.claim.claimId,methodClaimId:m.claimId,sourceRefs:m.sourceRefs,factRefs:m.factRefs,
    candidate:c,otherVisibleMatches:observed.filter(o=>o.element===c.element),otherLocalEvidence:local.get(c.element)??[],actualCrossChartEffect:'withheld' as const,
    limitation:'상대 명식의 오행 존재는 개인 용신의 실제 보완 또는 손상 근거가 아닙니다.',
  }))));
}

function directionalTenGod(anchor:Person,other:Person){
  const a=anchor.snapshot.pillars.day,b=other.snapshot.pillars.day;
  return {anchorPersonRef:anchor.personRef,otherPersonRef:other.personRef,anchorSnapshotId:anchor.snapshot.snapshotId,otherSnapshotId:other.snapshot.snapshotId,anchorFactPath:'pillars.day.value.stem',otherFactPath:'pillars.day.value.stem',tenGod:a.status==='resolved'&&b.status==='resolved'?getTenGod(a.value.stem.value,b.value.stem.value):null,calculationBasis:'existing manseryeok getTenGod' as const,scope:'cross_day_stem_classification_only' as const,actualEffect:'withheld' as const};
}

function describePerson(p:Person){
  const pillars=slots.map(slot=>{const f=p.snapshot.pillars[slot];return positions[slot]+' '+(f.status==='resolved'?f.value.stem.value+f.value.branch.value:'미확정');}).join(' · ');
  return [pillars,...p.assessment.scenarios.map((s,i)=>{
    const root=s.strengthJudgment.roots.map(r=>ko(r.state)).join(' / ')||'확인 가능한 근 없음';
    const pattern=s.patternJudgment;
    const y=s.integratedYongshin;
    return ['판정 '+(i+1)+': 월령 '+(s.pillars.month?.branch.value??'미확정')+', 신강약 '+ko(s.strengthJudgment.verdict)+', 통근 '+root+', 격국 '+(pattern.selected?.label??'미확정')+' ('+ko(pattern.status)+').',
      '개인 용신 통합: '+ko(y.status)+'.',
      ...y.methods.map(m=>methodKo(m.method)+' — '+ko(m.status)+': '+(m.candidates.map(c=>c.element+' '+ko(c.direction)+'('+ko(c.certainty)+', '+c.action+(c.conditions.length?' / 조건 '+c.conditions.join('; '):'')+')').join(' / ')||'확정 후보 없음')+(m.holds.length?' / 유보 '+m.holds.join('; '):'')),
      ...y.unresolved.map(x=>'미결: '+x)].join('\n');
  })].join('\n');
}
function describeFrame(f:FlowFrame){
  const layers=f.layers.map(l=>layerNames[l.kind]+' '+l.pillar).join(' · ');
  const records=f.records.filter(r=>r.kind==='action'||r.kind==='constraint'||r.kind==='root').map(r=>methodKo(r.method)+' '+r.target+' '+ko(r.state)+'('+ko(r.certainty)+')'+(r.conditions.length?' ['+r.conditions.join('; ')+']':''));
  return [layers+(f.dayunKnown?'':' (대운 미확인)'),...records,...f.holdReasons].join('\n');
}

export function compareExpertCompatibilityPeople(subject:Person,target:Person,request:ExpertCompatibilityRequest){
  if(subject.personRef===target.personRef||subject.personRef!==request.subjectPersonRef||target.personRef!==request.targetPersonRef||subject.referenceDateTime!==request.referenceDateTime||target.referenceDateTime!==request.referenceDateTime)throw new TypeError('Distinct person and same reference clock required');
  for(const p of [subject,target]){
    if(request.period&&(!p.period||p.period.monthCount!==request.period.monthCount||p.period.startMonth.year!==request.period.startMonth.year||p.period.startMonth.month!==request.period.startMonth.month))throw new TypeError('Prepared chronology does not match the requested period');
    if(p.snapshot.snapshotId!==p.assessment.snapshotId||p.snapshot.calculationHash!==p.assessment.calculationHash||p.chronology&&(p.chronology.snapshotId!==p.snapshot.snapshotId||p.chronology.calculationHash!==p.snapshot.calculationHash))throw new TypeError('Person evidence mismatch');
  }
  // Existing T10 calculates the exact same independent births and provides the adopted interpretation.
  const context=request.relationshipContext??'unspecified';
  const t10=buildCompatibilityTwoBirthResearchReadingFromSnapshots({personRef:subject.personRef,snapshot:subject.snapshot},{personRef:target.personRef,snapshot:target.snapshot},{requestId:request.requestId,subjectPersonRef:subject.personRef,targetPersonRef:target.personRef,referenceDateTime:request.referenceDateTime,candidateScope:'traditional_marital_palace_comparison',relationshipContext:context});
  if(t10.report.subject.snapshotId!==subject.snapshot.snapshotId||t10.report.target.snapshotId!==target.snapshot.snapshotId||t10.report.subject.calculationHash!==subject.snapshot.calculationHash||t10.report.target.calculationHash!==target.snapshot.calculationHash)throw new TypeError('T10 canonical evidence mismatch');
  const adopted=t10.internalServiceInterpretationDraft;
  const boundary=t10.relationshipContextBoundary;
  if(!adopted||!boundary)throw new Error('Existing T10 evidence unavailable');
  const direct=t10.sourceScopeHandoff.crossChartStructuralMatches;
  const directional=[directionalTenGod(subject,target),directionalTenGod(target,subject)];
  const requirements=[...compareRequirements(subject,target),...compareRequirements(target,subject)];
  const elementComparisons=subject.assessment.scenarios.flatMap(a=>target.assessment.scenarios.flatMap(b=>
    a.integratedYongshin.elements.flatMap(left=>{
      const right=b.integratedYongshin.elements.find(x=>x.element===left.element);
      if(!right)return [];
      return [{element:left.element,subjectPersonRef:subject.personRef,targetPersonRef:target.personRef,
        subjectClaimId:a.integratedYongshin.claim.claimId,targetClaimId:b.integratedYongshin.claim.claimId,
        subject:left,target:right,scope:'individual_method_directions_only' as const,actualCrossChartEffect:'withheld' as const}];
    })));
  const timeComparisons=(subject.chronology?.scenarios??[]).flatMap(a=>(target.chronology?.scenarios??[]).flatMap(b=>
    intersectExpertCompatibilityFrames(a.frames,b.frames).map(overlap=>({...overlap,subjectPersonRef:subject.personRef,targetPersonRef:target.personRef,subjectNatalClaimId:a.natalClaimId,targetNatalClaimId:b.natalClaimId,subjectChronologyClaimId:a.claim.claimId,targetChronologyClaimId:b.claim.claimId}))));
  const contextLabel={married_couple:'부부',romantic_partner:'연인',friend:'친구',family:'가족',colleague:'동료',unspecified:'미지정'}[context];
  const detailedReading=[
    '전문가형 궁합 연구 — 관계 유형: '+contextLabel,
    '첫 번째 사람의 독립 원국\n'+describePerson(subject),
    '두 번째 사람의 독립 원국\n'+describePerson(target),
    '두 명식의 직접 비교\n'+adopted.koreanDraft,
    '직접 비교 위치\n'+(direct.length?direct.map(x=>{
      const label=(path:string)=>positions[path.split('.')[2] as PillarSlot]??path;
      const kind:Record<string,string>={stem_five_combination:'천간 오합',branch_six_combination:'지지 육합',branch_clash:'지지 충'};
      return '첫째 '+label(x.subject.factPath)+' '+x.subject.value+' ↔ 둘째 '+label(x.target.factPath)+' '+x.target.value+': '+(kind[x.kind]??x.kind);
    }).join('\n'):'지원하는 명식 간 구조 미관찰')+'\n이 목록은 구조적 접촉에 한정되며 실제 효력은 판단하지 않습니다.',
    '관계 유형의 적용 범위\n'+boundary.scopeParagraph+' 역사적 배우자성은 자동 적용하지 않습니다.',
    '방향별 일간 십신(계산 관찰)\n'+directional.map((d,i)=>(i===0?'첫째→둘째':'둘째→첫째')+': '+(d.tenGod??'미확정')).join('\n'),
    '개인 용신과 상대 명식의 비교\n'+requirements.map(r=>(r.anchorPersonRef===subject.personRef?'첫째→둘째':'둘째→첫째')+' '+methodKo(r.candidate.method)+' '+r.candidate.element+' '+ko(r.candidate.direction)+'('+ko(r.candidate.certainty)+'): '+(r.otherVisibleMatches.map(o=>positions[o.slot]+' '+o.value).join(', ')||'확정된 표면 오행에서 미관찰')).join('\n')+'\n상대의 실제 용신 보완·손상 효력은 유보합니다.',
    '두 사람의 개인별 방법 방향 비교\n'+(elementComparisons.length?elementComparisons.map(e=>e.element+': 첫째 '+ko(e.subject.state)+' / 둘째 '+ko(e.target.state)).join('\n'):'동일 오행에 대해 비교 가능한 개인별 판정 없음')+'\n공통 또는 다른 개인별 요구의 관찰이며 관계의 실제 상반·보완을 확정하지 않습니다.',
    '시기별 독립 작용\n'+(timeComparisons.length?timeComparisons.map(t=>t.start+' ~ '+t.endExclusive+' (종료 제외)\n첫째: '+describeFrame(t.subject)+'\n둘째: '+describeFrame(t.target)+'\n동시 관찰이며 궁합 변화 확정 아님.').join('\n\n'):'두 사람의 공통 관찰 구간 없음 또는 미요청.'),
    '한계: 합·충의 존재는 통근·합화·실제 관계 결과가 아닙니다. 두 사람의 독립 원국과 운을 변경하지 않으며 점수, 감정 및 미래 관계 사건을 판정하지 않습니다.',
  ].join('\n\n');
  const directionalContexts=[directionalContext(subject,target),directionalContext(target,subject)];
  const centers=[individualCenter(subject),individualCenter(target)];
  const spouseContexts=[spouseContext(subject,context),spouseContext(target,context)];
  const relatedTimeComparisons=timeComparisons.map(t=>{
    const a=subject.chronology!.scenarios.find(s=>s.claim.claimId===t.subjectChronologyClaimId)!;
    const b=target.chronology!.scenarios.find(s=>s.claim.claimId===t.targetChronologyClaimId)!;
    const left=timeSide(subject,a,t.subject,t.start,t.endExclusive,direct.map(x=>x.subject.factPath.replace(/^subject\./u,'')));
    const right=timeSide(target,b,t.target,t.start,t.endExclusive,direct.map(x=>x.target.factPath.replace(/^target\./u,'')));
    return {start:t.start,endExclusive:t.endExclusive,subject:left,target:right,coexistence:summarizeExpertCompatibilityTemporalCoexistence(left,right),relationshipEffect:'withheld' as const};
  });
  const positive=adopted.sentences.filter(s=>['T10-SERVICE-DAY-SIX-COMBINATION','T10-SERVICE-DAY-STEM-FIVE-COMBINATION'].includes(s.ruleId));
  const negative=adopted.sentences.filter(s=>s.ruleId==='T10-SERVICE-DAY-CLASH');
  const mixed=adopted.sentences.filter(s=>s.sectionId==='coexisting_structure'||s.sectionId==='other_positions');
  const daySentences=adopted.sentences.filter(s=>s.sectionId==='day_branch_interaction'||s.sectionId==='day_stem_interaction');
  const traditionalScope=context==='married_couple'||context==='romantic_partner';
  const elementLabels={same_element:'같은 오행',subject_generates_target:'첫째 오행이 둘째 오행을 생함',target_generates_subject:'둘째 오행이 첫째 오행을 생함',subject_controls_target:'첫째 오행이 둘째 오행을 극함',target_controls_subject:'둘째 오행이 첫째 오행을 극함'} as const;
  const directDay=t10.directDayComparisonResearch;
  const dayElements=[...(directDay?.dayStem.elementalComparison?[{position:'일간',comparison:directDay.dayStem.elementalComparison}]:[]),...(directDay?.dayBranch.elementalComparison?[{position:'일지',comparison:directDay.dayBranch.elementalComparison}]:[])];
  const directFacts=direct.map(x=>({kind:x.kind,subject:x.subject,target:x.target,sourceIds:x.sourceIds,definitionContentHash:x.definitionContentHash}));
  const factualDay=dayElements.map(x=>x.position+' '+x.comparison.subject.value+'·'+x.comparison.target.value+': '+elementLabels[x.comparison.relation]+'. 오행 분류이며 명식 간 생조·제어 효력은 확정하지 않습니다.');
  const literalContacts=directFacts.filter(x=>x.subject.factPath.includes('.day.')||x.target.factPath.includes('.day.')).map(x=>'첫째 '+positions[x.subject.factPath.split('.')[2] as PillarSlot]+' '+x.subject.value+' / 둘째 '+positions[x.target.factPath.split('.')[2] as PillarSlot]+' '+x.target.value+': '+({stem_five_combination:'천간 오합',branch_six_combination:'지지 육합',branch_clash:'지지 충'} as Record<string,string>)[x.kind]);
  const historicalOptIn=context==='married_couple'&&request.candidateScope==='traditional_marital_palace_comparison';
  const historicalAxis=historicalOptIn?t10.divorceStudy2018MethodBoundary:undefined;
  const maritalSources=context==='married_couple'?{palace:t10.maritalPalaceIntraChartResearch,criteria:t10.spouseCriteria2025Scope,limitations:t10.crossMethodContrastResearch?.unresolvedMethodPrerequisites,
    historicalAxis:historicalAxis??null,historicalRoleAssigned:false as const,elementIllustrations:t10.classicalUsefulElementResearch?.source??null}:null;
  const historicalParagraphs=historicalAxis?[historicalAxis.subject,historicalAxis.target].map((x,i)=>(i===0?'첫째':'둘째')+': 별도 전통 혼인 문헌 검토 선택에 따른 역사적 범주의 관찰입니다. '+x.paragraph+' 실제 역할이나 배우자성 선정·강약·관계 결과는 확정하지 않습니다.'):[];
  const hasContact=direct.some(x=>x.kind==='stem_five_combination'||x.kind==='branch_six_combination');
  const hasTension=direct.some(x=>x.kind==='branch_clash');
  const summarizeDirection=(index:number)=>{
    const d=directionalContexts[index]!;
    const own=centers[index]!;
    return (index===0?'첫째 기준 둘째':'둘째 기준 첫째')+': '+(d.anchorDayStem??'미확정')+' 일간에 대한 상대 '+(d.otherDayStem??'미확정')+'의 십신은 '+(d.tenGod??'미확정')+'입니다. '+own.map(s=>'신강약 '+ko(s.strength)+', 용신 '+ko(s.integration)).join(' / ')+'. 상대 일간 오행에 대응하는 개인 후보는 '+([...new Set(d.anchorContexts.flatMap(s=>s.requirements.map(r=>methodKo(r.method)+' '+ko(r.direction)+'('+ko(r.certainty)+')')))].join(' / ')||'연결된 후보 없음')+'. 십신 분류를 상대의 성격·의사로 해석하지 않습니다.';
  };
  const summarizeRequirements=(p:Person,direction:'favorable'|'unfavorable'|'counterevidence')=>{
    const req=requirements.filter(r=>r.anchorPersonRef===p.personRef&&r.candidate.direction===direction);
    return (p===subject?'첫째 기준':'둘째 기준')+' '+ko(direction)+': '+((['목','화','토','금','수'] as const).flatMap(element=>{
      const same=req.filter(r=>r.candidate.element===element);if(!same.length)return [];
      const found=same[0]!;
      const local=found.otherLocalEvidence;
      const visible=found.otherVisibleMatches;
      const localText=local.map((x,i)=>{
        const actual=x.observations.filter(o=>o.localEffective);
        const restricted=x.observations.filter(o=>!o.localEffective&&o.scope==='exact_individual_path');
        const describe=(items:typeof actual)=>[...new Set(items.map(o=>positions[o.path.slot]+' '+(o.path.stem??'')+' '+ko(o.path.state)+(o.path.rootPositions.length?'(근 위치 '+o.path.rootPositions.map(v=>positions[v]).join('·')+')':'')))].join(', ');
        return (local.length>1?'상대 판정 '+(i+1)+' ':'')+(actual.length?'확인 경로 '+describe(actual):'확인 경로 없음')+(restricted.length?'; 조건부·손상·지장간 관찰 '+describe(restricted):'');
      }).join(' / ');
      const sample=same.flatMap(r=>r.candidate.conditions).filter((x,i,a)=>a.indexOf(x)===i).slice(0,2);
      return [element+'('+[...new Set(same.map(r=>methodKo(r.candidate.method)+' '+ko(r.candidate.certainty)))].join(', ')+'): 상대 표면 '+(visible.length?visible.map(v=>positions[v.slot]+' '+v.value).join(', '):'미관찰')+'; 상대 자신의 국소 작용 '+(localText||'미확정')+(sample.length?'; 개인 후보 조건 '+sample.join('; '):'')+'. 다른 사람에게 전달되는 효력은 유보.'];
    }).join(' / ')||'연결된 개인 후보 없음');
  };
  const scopeEvidence={ruleIds:adopted.sentences.map(s=>s.ruleId),directFactPaths:direct.flatMap(x=>[x.subject.factPath,x.target.factPath]),personClaimIds:centers.flatMap(x=>x.flatMap(s=>s.claims))};
  const personEvidence=(person:Person,ids:readonly string[])=>({personRef:person.personRef,snapshotId:person.snapshot.snapshotId,claimIds:[...new Set(ids)].filter(id=>person.assessment.evidenceIndex[id]),unresolvedClaimIds:[...new Set(ids)].filter(id=>!person.assessment.evidenceIndex[id])});
  const evidenceBySection={
    core:{rules:traditionalScope?daySentences:[],structural:direct,dayElements},
    natal:{persons:[personEvidence(subject,centers[0]!.flatMap(x=>x.claims)),personEvidence(target,centers[1]!.flatMap(x=>x.claims))],spouse:spouseContexts,maritalSources},
    direction:{directions:directionalContexts},
    complement:{rules:traditionalScope?positive:[],requirements:requirements.filter(r=>r.candidate.direction==='favorable')},
    tension:{rules:traditionalScope?[...negative,...mixed]:[],requirements:requirements.filter(r=>r.candidate.direction!=='favorable')},
    temporal:{intervals:relatedTimeComparisons},
    synthesis:{rules:traditionalScope?adopted.sentences:[],individualDirections:elementComparisons},
    limits:{scope:boundary.scopeParagraph,sourcePopulations:boundary.sourcePopulations},
  };
  const sections=[
    {id:'core',title:'두 사람의 핵심 관계 구조',paragraphs:[...(traditionalScope?daySentences.map(s=>s.paragraph):literalContacts),...factualDay,hasContact&&hasTension?(traditionalScope?'연결 접점과 조율 지점이 함께 관찰됩니다.':'합과 충의 구조가 함께 관찰됩니다.')+' 두 구조를 상쇄하거나 어느 한쪽을 우선시하지 않습니다.':hasContact?'합 구조가 관찰되지만 실제 관계 보완을 확정하지 않습니다.':hasTension?'충 구조가 관찰되지만 실제 갈등을 확정하지 않습니다.':'현재 지원하는 합충의 부재로 관계의 적합성을 평가하지 않습니다.'],evidence:scopeEvidence},
    {id:'natal',title:'각자의 독립 원국 맥락',paragraphs:[...centers.flatMap((ss,i)=>ss.map(s=>(i===0?'첫째':'둘째')+': '+slots.map(slot=>{const fact=(i===0?subject:target).snapshot.pillars[slot];return positions[slot]+' '+(fact.status==='resolved'?fact.value.stem.value+fact.value.branch.value:'미확정');}).join(' · ')+'; 월령 '+(s.monthBranch??'미확정')+', 신강약 '+ko(s.strength)+', 격국 '+(s.pattern??'미확정')+'('+ko(s.patternState)+'), 개인 용신 '+ko(s.integration)+'.')),...centers[0]!.flatMap(a=>centers[1]!.map(b=>'개인 판정 비교: 월령 '+(a.monthBranch&&b.monthBranch?a.monthBranch===b.monthBranch?'동일':'다름':'미확정')+', 신강약 '+(a.strength===b.strength?'같은 판정 상태':'다른 판정 상태')+', 격국 '+(a.pattern&&b.pattern?a.pattern===b.pattern?'같은 선택 격국':'다른 선택 격국':'선택 미확정 포함')+'. 이는 두 원국의 구조 비교이며 관계 적합성 판정이 아닙니다.')),...spouseContexts.flatMap((s,i)=>s.position?[(i===0?'첫째':'둘째')+': '+s.position.observation+' 재성·관성 관찰(배우자성 지정 아님): '+(s.starObservations.map(o=>positions[o.slot]+' '+o.value).join(', ')||'확인된 위치 없음')+'. 배우자성 선정·강약은 유보합니다.']:[]),...historicalParagraphs],evidence:scopeEvidence},
    {id:'direction',title:'방향별 관계',paragraphs:[summarizeDirection(0),summarizeDirection(1)],evidence:scopeEvidence},
    {id:'complement',title:'보완 가능성과 성립 조건',paragraphs:[...(traditionalScope?positive.map(s=>s.paragraph):[]),summarizeRequirements(subject,'favorable'),summarizeRequirements(target,'favorable'),'오행 존재, 상대 자신의 국소 작용, 다른 명식의 실제 용신 보완은 서로 다른 판단입니다. 기존 채택 규칙은 구조적 접점을 검토할 조건만 제공하며 명식 간 실효를 확인하지 않습니다.'],evidence:scopeEvidence},
    {id:'tension',title:'긴장 및 제약',paragraphs:[...(traditionalScope?[...negative,...mixed].map(s=>s.paragraph):[]),summarizeRequirements(subject,'unfavorable'),summarizeRequirements(target,'unfavorable'),summarizeRequirements(subject,'counterevidence'),summarizeRequirements(target,'counterevidence')],evidence:scopeEvidence},
    {id:'temporal',title:'시기별 관련 구조 변화',paragraphs:relatedTimeComparisons.length?relatedTimeComparisons.flatMap(t=>[t.start+' ~ '+t.endExclusive+' (종료 제외)\n첫째: '+formatTimeSide(t.subject)+'\n둘째: '+formatTimeSide(t.target)+(t.coexistence.simultaneousConfirmedChanges?'\n같은 시간 경계에서 두 사람의 독립 변화가 확인됩니다.':'')+(t.coexistence.differentLocalDirections?'\n한 사람의 국소 강화와 다른 사람의 국소 제한이 공존합니다. 서로의 작용이 원인이라고 판단하지 않습니다.':'')+'\n동시 관찰이며 궁합 변화 확정 아님.']):['두 사람의 공통 관찰 구간 없음 또는 미요청.'],evidence:scopeEvidence},
    {id:'synthesis',title:'종합적인 관계 해석',paragraphs:[!traditionalScope?'이 관계 유형에 혼인 관련 해석을 적용하지 않습니다. 계산 구조와 개인별 작용만 비교합니다.':hasContact&&hasTension?'기존 합의 접점과 충의 조율 지점을 함께 살피되, 두 사람의 독립 원국 조건 때문에 한 방향으로 정리할 수 없습니다.':hasContact?'계산된 합의 접점은 함께 살펴볼 주제이며, 각자의 개인 조건을 충족하는지 별도로 확인해야 합니다.':hasTension?'계산된 충의 조율 지점을 살피되 개인 조건을 확인하지 않고 관계 결과로 확대하지 않습니다.':'확인된 구조 범위에서 관계 결과를 도출할 근거가 없습니다.',...elementComparisons.map(e=>e.element+'의 개인별 방향: 첫째 '+ko(e.subject.state)+' / 둘째 '+ko(e.target.state)+'.'), '서로 다른 개인별 작용의 공존은 관계 자체의 보완 또는 상반 확정이 아닙니다.'],evidence:scopeEvidence},
    {id:'limits',title:'판단의 한계',paragraphs:[boundary.scopeParagraph,'역사적 배우자성은 자동 적용하지 않습니다. 합·충과 오행의 존재를 실제 관계 효력으로 확대하지 않으며 점수·감정·만남·재회·결혼·이별을 판정하지 않습니다.'],evidence:scopeEvidence},
  ].map(s=>({...s,paragraphs:s.paragraphs.filter(p=>p.trim().length>0),evidence:evidenceBySection[s.id as keyof typeof evidenceBySection]}));
  const title='전문가형 궁합 연구 — 관계 유형: '+contextLabel;
  const koreanReading=title+'\n\n'+sections.map(s=>s.title+'\n'+s.paragraphs.join('\n')).join('\n\n');
  const html=renderExpertCompatibilityHtml(title,sections);
  return {version:'expert-compatibility-v1' as const,subject,target,relationshipContext:context,adopted,direct,directional,requirements,elementComparisons,timeComparisons,
    directionalContexts,centers,spouseContexts,maritalSources,dayElements,relatedTimeComparisons,sections,chapterContracts:chapterContracts(context),detailedReading,
    contextBoundary:{contextSourceApplicability:boundary.contextSourceApplicability,scopeParagraph:boundary.scopeParagraph,sourcePopulations:boundary.sourcePopulations},
    comparisonAudit:{directDay:t10.directDayComparisonResearch,coexistence:t10.coexistingEvidenceReview,quality:t10.productReadingQualityReview?.traceAudit,crossMethod:t10.crossMethodContrastResearch?.structural,maritalScope:maritalSources},
    koreanReading,html,existingIntakeHtml:t10.html,researchOnly:true as const,maySell:false as const,mayPublish:false as const,mayPersist:false as const,mayGrantOfficialAuthority:false as const,relationshipEffect:'withheld' as const,compatibilityScore:null,relationshipForecast:null};
}

export function renderExpertCompatibilityHtml(title:string,sections:readonly {id:string;title:string;paragraphs:readonly string[]}[]){
  const escape=(s:string)=>s.replace(/[&<>"']/gu,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]!));
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title><style>body{margin:0;background:#f6f5f2;color:#24211e;font-family:system-ui,sans-serif;line-height:1.75}main{max-width:860px;margin:auto;padding:32px 20px}header,section{background:white;padding:24px;margin:0 0 16px;border:1px solid #ddd8d1;border-radius:12px}h1{font-size:1.65rem;margin:0}h2{font-size:1.2rem;margin:0 0 14px}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 12px}small{color:#62564a}</style></head><body><main><header><small>연구용 · 상품 발급 및 판매 보류</small><h1>'+escape(title)+'</h1></header>'+sections.map(s=>'<section id="'+escape(s.id)+'"><h2>'+escape(s.title)+'</h2>'+s.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'</section>').join('')+'</main></body></html>';
}

export function buildExpertCompatibilityContext(subjectBirth:BirthInput,targetBirth:BirthInput,request:ExpertCompatibilityRequest){
  const subject=prepareExpertCompatibilityPerson(request.subjectPersonRef,subjectBirth,request.referenceDateTime,request.period);
  const target=prepareExpertCompatibilityPerson(request.targetPersonRef,targetBirth,request.referenceDateTime,request.period);
  return compareExpertCompatibilityPeople(subject,target,request);
}
