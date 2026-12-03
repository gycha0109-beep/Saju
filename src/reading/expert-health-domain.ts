import type { CanonicalSajuSnapshot } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { ExpertTemporalChronology } from './expert-temporal-chronology.js';
import { contentId, sortedUnique } from './expert-temporal-final-relations.js';
import { HEALTH_LIMIT, HEALTH_SOURCES, HEALTH_DETAIL_SOURCES, HEALTH_HISTORICAL_CONCEPT } from '../research/expert-health-domain-sources.js';

const METHOD = { id: 'M-EXPERT-HEALTH-RESEARCH', version: '1.0.0-research' } as const;
const labels: Readonly<Record<string,string>> = { tiaohou:'조후', fuyi:'억부', tongguan:'통관', bingyak:'구조적 병약', geju:'격국', jonggyeok:'종격', actual:'실제 근', common:'공통 작용', coldness:'한', warmth:'난', dryness:'조', dampness:'습', confirmed:'확인', conditional:'조건부', withheld:'유보', effective:'유효', damaged:'손상', limited:'제한', missing:'미확인', strengthened:'강화', weakened:'약화', maintained:'유지', source_ended:'출처 종료', ended:'종료', recovered:'경로 회복', formed:'형성', high:'높음', moderate:'중간', low:'낮음', favorable:'지원', unfavorable:'제약', counterevidence:'반대 근거', dayun:'대운', annual:'세운', monthly:'월운', actual_opposition:'상반', complementary:'보완', common_direction:'공통 방향', conditional_coexistence:'조건부 공존', hidden_only:'지장간에만 존재', absent:'부재', rescued:'구응', blocked:'제한', satisfied:'충족', partially_satisfied:'부분 충족', insufficient:'불충분', cold:'차가움', cool:'서늘함', mild:'온화함', warm:'따뜻함', hot:'뜨거움', dry:'건조', damp:'습윤', balanced:'중간' };
const ko = (s:string) => labels[s] ?? s;
const stateLabels:Readonly<Record<string,string>>={observed:'존재 관찰',restricted:'제한',working:'작동',light:'약한 근',partially_weakened:'부분 약화',lost:'소실',preserved:'보존',cooling:'냉각',moisture:'수분',drying:'건조 조절',water_regulation:'수기 조절',control_source:'원인 극제',drain_source:'원인 설기',mediate_flow:'흐름 연결',support_target:'대상 보완',control_blocker:'방해 극제',established:'성립',candidate_found:'후보 확인',partial:'부분',constrained:'제약',excessive:'과잉 후보',presence_only:'존재만 확인',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'신규 관찰',no_confirmed_change:'확정 변화 없음',mixed:'혼재',opposed:'상반',unknown:'미확정',reinforced:'강화',countered:'반대 작용',unchanged:'유지',available:'가능',formed_candidate:'형성 후보',recovery_candidate:'회복 후보',partially_strengthened:'부분 강화',collapse_candidate:'붕괴 후보',not_applicable:'미적용'};
const stateKo=(s:string)=>stateLabels[s]??ko(s);
const phaseKo=(s:unknown)=>({旺:'왕',相:'상',休:'휴',囚:'수',死:'사',prosperous:'왕',supported:'상',resting:'휴',imprisoned:'수',dead:'사',wang:'왕',xiang:'상',xiu:'휴',qiu:'수',si:'사',commanded:'득령',same:'동일',generated:'생조',generating:'설기',controlled:'극제',controlling:'소모'} as Record<string,string>)[String(s)]??String(s??'미확정');
const slots:Readonly<Record<string,string>> = { year:'연주', month:'월주', day:'일주', hour:'시주' };
const relevant = (m:string) => m.split('/').every(x=>['tiaohou','fuyi','tongguan','bingyak','actual','common','geju','jonggyeok'].includes(x)) && m.split('/').some(x=>['tiaohou','fuyi','tongguan','bingyak','actual','common'].includes(x));
type Stage = 'core'|'evidence'|'balance'|'time'|'limit';
type TimeObservation={kind:string;method:string;role:string;target:string;state:string;certainty:string;conditions:readonly string[]};
const timeKind:Readonly<Record<string,string>>={action:'작용',root:'근',relation:'방법론 관계',constraint:'제약',climate:'계절 배경'};
const groupBy=<T>(rows:readonly T[],key:(row:T)=>string)=>{const groups=new Map<string,T[]>();for(const row of rows){const k=key(row);const group=groups.get(k);if(group)group.push(row);else groups.set(k,[row]);}return [...groups.values()];};
const timePurpose=(r:TimeObservation)=>{const support=r.conditions.includes('목적:supports'),limit=r.conditions.includes('목적:constrains');return support&&limit?'보완·제약 역할 공존':support?'보완 역할':limit?'제약 역할':'';};
const timeKey=(r:TimeObservation)=>[r.kind,r.method,r.state,r.certainty,timePurpose(r),r.kind==='climate'?r.target:''].join('|');
const methodKo=(m:string)=>m.split('/').map(ko).join('·');
const timeText=(rows:readonly TimeObservation[])=>{
  const r=rows[0]!;
  const targets=sortedUnique(rows.flatMap(x=>{const m=/(year|month|day|hour):(?:visible_stem|hidden_stem|stem|branch):([갑을병정무기경신임계자축인묘진사오미신유술해])(?:$|:)/u.exec(x.target);return m?[slots[m[1]!]+' '+m[2]]:[];}));
  const label=r.kind==='climate'?ko(r.target)+'의 계절 배경':(timeKind[r.kind]??'국소 경로');
  return methodKo(r.method)+'의 '+label+(timePurpose(r)?' '+timePurpose(r):'')+' '+stateKo(r.state)+' ('+ko(r.certainty)+')'+(targets.length?' — '+targets.slice(0,4).join('·'):'')+(rows.length>1?' ['+rows.length+'개 개별 기록]':'');
};
const endingText=(state:string)=>state==='source_ended'?'기존 출처의 종료이며 자동 복구가 아닙니다.':state==='ended'?'기존 국소 작용의 종료이며 자동 복구가 아닙니다.':state==='recovered'?'후속 구간의 독립 판정에 따른 경로 회복입니다.':'국소 관찰만 유지하며 전체 효력은 확정하지 않습니다.';
const verifiedClimateSupport=(r:TimeObservation)=>r.method==='tiaohou'&&r.kind==='action'&&r.certainty==='confirmed'&&r.conditions.includes('목적:supports')&&['maintained','strengthened','formed','rescued','reinforced','working','available','preserved','unchanged'].includes(r.state);
const verifiedOtherConstraint=(r:TimeObservation)=>['geju','fuyi','bingyak','tongguan','jonggyeok'].includes(r.method)&&r.certainty==='confirmed'&&r.kind!=='climate'&&(['limited','damaged','countered','lost','weakened'].includes(r.state)||r.conditions.includes('목적:constrains')&&['maintained','strengthened','formed','rescued','reinforced','working','available','preserved','unchanged'].includes(r.state));
const coexistenceText=(rows:readonly TimeObservation[])=>groupBy(rows,timeKey).map(timeText).join('; ')+'. 동일 시간 범위의 보완과 제약은 각각의 근거로 유지하며 임의로 상쇄하지 않습니다.';
const stageOrder:readonly Stage[]=['core','evidence','balance','time','limit'];
interface Paragraph { stage:Stage; text:string; claim:InterpretationClaim; index:EvidenceIndexEntry; recordRefs:readonly string[] }
export function buildExpertHealthDomain(snapshot:CanonicalSajuSnapshot, assessment:ExpertNatalResearchAssessment, chronology?:ExpertTemporalChronology) {
  if(snapshot.snapshotId!==assessment.snapshotId || snapshot.calculationHash!==assessment.calculationHash || chronology && (chronology.snapshotId!==snapshot.snapshotId||chronology.calculationHash!==snapshot.calculationHash)) throw new Error('Health chart mismatch');
  const scenarios=assessment.scenarios.map(n=>{
    const c=chronology?.scenarios.find(s=>s.natalClaimId===n.integratedYongshin.claim.claimId);
    if(chronology&&!c)throw new Error('Health scenario mismatch');
    const catalog=new Map([...assessment.sourceEvidenceClaims,...(c?.upstreamClaims??[]),...(c?[c.claim]:[]),n.tiaohouUse.needClaim,n.tiaohouUse.claim,n.fuyiUse.claim,n.bingyakUse.claim,n.tongguanUse.claim,n.tongguanUse.needClaim,n.gejuUse.claim,n.jonggyeokUse.claim,n.integratedYongshin.claim,...(n.strengthJudgment.claim?[n.strengthJudgment.claim]:[])].map(x=>[x.claimId,x]));
    const indexes=new Map([...Object.values(assessment.evidenceIndex),...(c?.upstreamEvidence??[]),...(c?[c.index]:[])].map(x=>[x.claimId,x]));
    const paragraphs:Paragraph[]=[];
    const add=(stage:Stage,text:string,ids:readonly string[],sources:readonly string[],recordRefs:readonly string[]=[],facts:readonly string[]=[])=>{
      const resolved=sortedUnique(ids.filter(id=>catalog.has(id)&&indexes.has(id)));
      const missing=sortedUnique(ids.filter(id=>!resolved.includes(id)));
      const safeText=missing.length ? '일부 필수 근거가 누락되어 해당 구조 판단을 유보합니다.' : text; const value={stage,text:safeText,recordRefs,unresolvedClaimIds:missing};
      const sourceRefs=sortedUnique([...sources,...resolved.flatMap(id=>catalog.get(id)!.sourceRefs)]);
      const factRefs=sortedUnique([...facts,...resolved.flatMap(id=>catalog.get(id)!.factRefs)]);
      const claimId=contentId('expert_health',{snapshotId:snapshot.snapshotId,scenarioRef:n.scenarioRef,value,resolved,sourceRefs,factRefs});
      const ruleId='expert-health.'+stage+'.v1';
      const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,...(n.scenarioRef?{scenarioRef:n.scenarioRef}:{}),taxonomy:{tier:'T8',category:'health',subcategory:'traditional_structure_research'},claimType:'EXPERT_HEALTH_TRADITIONAL_STRUCTURE',subject:'health',predicate:'research_structure_only',value,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:resolved,state:'active'};
      const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs:resolved,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
      paragraphs.push({stage,text:safeText,claim,index,recordRefs});
    };
    const t=n.tiaohouUse, climate=t.climateSignals;
    const axes = climate ? [
      {axis:'coldness',background:climate.baseline.temperature==='cold'?'high':climate.baseline.temperature==='cool'?'moderate':'low', routes:climate.activeWater},
      {axis:'warmth',background:climate.baseline.temperature==='hot'?'high':climate.baseline.temperature==='warm'?'moderate':'low', routes:climate.activeWarmth},
      {axis:'dryness',background:climate.baseline.moisture==='dry'?'high':'low', routes:climate.activeWarmth},
      {axis:'dampness',background:climate.baseline.moisture==='damp'?'high':'low', routes:climate.activeWater},
    ] : [];
    add('core', climate ? '월령 '+t.monthBranch+'의 '+climate.baseline.season+' 배경에서 한·난·조·습을 별도로 살핍니다. 오행이 모두 있거나 개수가 균등하다는 이유만으로 중화를 확정하지 않습니다.' : '월령 또는 일간의 근거가 부족하여 조후 배경을 유보합니다.',[t.claim.claimId],[HEALTH_SOURCES.climate.id,HEALTH_SOURCES.harmony.id]);
    for(const a of axes) add('evidence',ko(a.axis)+'의 계절 배경은 '+ko(a.background)+'입니다. '+(a.routes.length?'기존 판정에서 확인된 관련 천간 경로: '+a.routes.map(r=>r.stem+'('+r.visiblePositions.map(s=>slots[s]).join('·')+' / 근 '+r.rootPositions.map(s=>slots[s]).join('·')+')').join(', '):'관련 유효 천간 경로 미확인')+'. 계절 배경과 경로 존재만으로 전체 조후를 확정하지 않습니다.',[t.claim.claimId],[HEALTH_SOURCES.climate.id],['climateSignals:'+a.axis]);
    const strength=n.strengthJudgment;
    const roleLabels:Readonly<Record<string,string>>={peer:'비겁의 부조',resource:'인성의 생조',officer:'관살의 극제',output:'식상의 설기',wealth:'재성의 소모'};
    const verdictLabels:Readonly<Record<string,string>>={strong:'신강',weak:'신약',balanced:'중화',withheld:'유보',special_structure_review_required:'특수 구조 검토 필요'};
    const strengthIds=strength.claim?[strength.claim.claimId]:[];
    add('evidence','일간 '+(n.pillars.day?.stem.value??'미확정')+'의 세력 판정: '+verdictLabels[strength.verdict]+'. '+(n.seasonal?'월령과 일간의 계절 관계는 '+phaseKo(n.seasonal.phase)+'입니다. ':'')+'이는 체력이나 실제 신체 상태의 판정이 아닙니다.',strengthIds.length?strengthIds:[t.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],[],['pillars.month','pillars.day']);
    for(const p of strength.paths) add('evidence',slots[p.slot]+' '+(p.channel==='stem'?'천간':'지지')+'의 '+roleLabels[p.role]+'는 '+stateKo(p.state)+' 상태입니다. '+(p.origin.length?'근 위치: '+p.origin.map(s=>slots[s]).join('·')+'. ':'근 미확인. ')+'계절 관계 '+phaseKo(p.phase)+'. '+(p.blockingRelationIds.length?'방해 관계가 있어 단순 존재와 실제 작용을 구분합니다.':''),[...strengthIds,...p.claimIds],[HEALTH_DETAIL_SOURCES.strength.id],[...p.relationIds,...p.blockingRelationIds],['pillars.'+p.slot]);
    for(const link of strength.roleInteractions){
      const from=n.pillars[link.from]?.stem,to=n.pillars[link.to]?.stem;
      if(from&&to)add('evidence',slots[link.from]+' '+from.value+'('+from.element+')에서 '+slots[link.to]+' '+to.value+'('+to.element+')으로 이어지는 '+(link.kind==='generation'?'생조':'극제')+' 관계는 기존 신강약의 국소 작용 판정입니다. 전체 균형은 별도 판단입니다.',strengthIds,[HEALTH_DETAIL_SOURCES.strength.id],['strength.roleInteractions:'+link.from+':'+link.to+':'+link.kind],['pillars.'+link.from+'.stem','pillars.'+link.to+'.stem']);
    }
    for(const e of n.clashRootEffects?.effects??[]) add('evidence',slots[e.root]+'의 근은 '+slots[e.opponent]+'와 충 관계에서 '+stateKo(e.verdict.status)+' 판정입니다. '+(e.otherIndependentRoots.length?'별도 근 '+e.otherIndependentRoots.map(s=>slots[s]).join('·')+'을 관찰하되 보완 충분성은 유보합니다.':'별도 독립 근 미확인.'),[...strengthIds,n.integratedYongshin.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],[e.clashId],e.factRefs);
    for(const p of n.bingyakUse.paths) add('evidence',slots[p.slot]+' '+p.stem+'('+p.element+')은 '+(p.channel==='visible_stem'?'투출':'지장간')+' 관찰이며 '+stateKo(p.state)+' 상태입니다. '+(p.rootPositions.length?'근 위치 '+p.rootPositions.map(s=>slots[s]).join('·')+'. ':'통근 미확인. ')+'계절 관계 '+phaseKo(p.seasonalPhase)+'.',[n.bingyakUse.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],[p.id,...p.relationIds]);
    for(const need of t.needs) add('balance','조후 '+stateKo(need.need)+' 요구는 '+stateKo(need.state)+'입니다. '+need.routes.map(r=>r.stem+' '+stateKo(r.status)).join('·')+(need.blockers.length?' / 제약: '+need.blockers.map(r=>r.stem+' '+stateKo(r.status)).join('·'):'')+'. 직접 후보와 방해 경로를 별도로 유지합니다.',[t.claim.claimId,t.needClaim.claimId],[HEALTH_SOURCES.climate.id],need.routes.flatMap(r=>r.paths.flatMap(p=>p.relationIds)));
    for(const r of n.fuyiUse.routes) add('balance',stateKo(r.status)+' 범위에서 '+slots[r.path.slot]+' '+r.path.stem+'의 조절: '+r.action+'. 대상 '+r.targets.map(p=>slots[p.slot]+' '+p.stem).join('·')+'. '+r.conditions.join(' / ')+'. 제약: '+r.risks.join(' / '),[n.fuyiUse.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],r.path.evidence.relationIds);
    const causeLabels:Readonly<Record<string,string>>={resource_excess:'인성 편중',peer_excess:'비겁 편중',officer_pressure:'관살 극제 부담',output_leakage:'식상 설기 부담',wealth_expenditure:'재성 소모 부담'};
    for(const cause of n.fuyiUse.causes) add('balance','억부에서 '+slots[cause.path.slot]+' '+cause.path.stem+'의 '+causeLabels[cause.cause]+'를 조절 검토 대상으로 삼습니다. '+(n.fuyiUse.tentative?'전체 세력은 미확정이며 조건부 원인입니다.':'기존 판정 범위의 구조적 원인입니다.'),[n.fuyiUse.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],cause.path.evidence.claimIds);
    for(const candidate of n.tongguanUse.candidates){
      const o=n.tongguanUse.oppositions.find(x=>x.id===candidate.oppositionId),path=n.tongguanUse.paths.find(p=>p.id===candidate.pathId);
      if(!o||!path)continue;
      add('balance',o.sourceElement+'와 '+o.targetElement+'의 기존 대립에서 '+slots[path.slot]+' '+candidate.element+' 매개는 '+stateKo(candidate.state)+'입니다. 원인 쪽 연결 '+(candidate.sourceConnection?'확인':'미확인')+', 대상 쪽 연결 '+(candidate.targetConnection?'확인':'미확인')+'. 양쪽 연결과 근의 작용을 구분하며, 전체 통관을 강제 확정하지 않습니다.',[n.tongguanUse.claim.claimId,n.tongguanUse.needClaim.claimId],[HEALTH_DETAIL_SOURCES.flow.id],[o.id,candidate.id,path.id,...candidate.relationIds]);
    }
    const paths=n.integratedYongshin.methods.filter(m=>['tiaohou','fuyi','tongguan','bingyak'].includes(m.method)).flatMap(m=>m.candidates.flatMap(candidate=>candidate.paths.map(path=>({method:m.method,claimId:m.claimId,candidate,path}))));
    for(const x of paths){
      const p=x.path, a=x.candidate;
      add('balance',ko(x.method)+'에서 '+slots[p.slot]+' '+p.stem+'('+p.element+')의 '+a.role+' 경로는 '+ko(p.state)+'이며, '+ko(a.certainty)+' 범위의 '+ko(a.direction)+' 근거입니다. '+(a.conditions.length?'조건 '+a.conditions.join(' / ')+'。':'')+(a.risks.length?'제약 근거 '+a.risks.join(' / ')+'。':''),[x.claimId],[HEALTH_SOURCES.harmony.id],[p.id,...p.relationIds]);
    }
    const relations=n.integratedYongshin.relationships.filter(r=>relevant(r.left+'/'+r.right)&&r.matchedPaths.length>0);
    for(const r of relations) add('balance',ko(r.left)+'와 '+ko(r.right)+'의 동일 경로 비교는 '+ko(r.relation)+'입니다. 한 방법의 보완을 다른 방법의 전체 결론으로 바꾸지 않습니다.',[n.integratedYongshin.claim.claimId],[HEALTH_SOURCES.harmony.id],r.matchedPaths.map(p=>p.key));
    for(const d of n.bingyakUse.diseases) add('balance','병약의 구조적 문제: '+d.sourceElement+'에서 '+d.targetElement+'에 관한 기존 판정은 '+ko(d.state)+'입니다. 여기서 병은 명식 구조를 뜻합니다.',[n.bingyakUse.claim.claimId],[HEALTH_SOURCES.harmony.id],[d.id,...d.sourcePathIds,...d.targetPathIds,...d.blockerPathIds]);
    for(const m of n.bingyakUse.medicines) add('balance','구조 조절 '+m.element+'의 '+stateKo(m.action)+' 후보는 '+stateKo(m.state)+'입니다. 명식의 조절 경로이며 의학적 처방이 아닙니다.',[n.bingyakUse.claim.claimId],[HEALTH_SOURCES.harmony.id],[m.id,...m.pathIds,...m.diseaseIds,...m.blockerPathIds]);
    const confirmed=paths.filter(x=>x.candidate.certainty==='confirmed'&&x.path.state==='effective');
    const summary=(dir:string)=>sortedUnique(confirmed.filter(x=>x.candidate.direction===dir).map(x=>ko(x.method)+' '+slots[x.path.slot]+' '+x.path.stem)).join('·');
    add('core','원국의 '+(climate?climate.baseline.season+' 월령 배경':'월령 미확정')+'과 '+verdictLabels[strength.verdict]+' 판정을 함께 보면, '+(summary('favorable')?'확인된 국소 보완은 '+summary('favorable'):'확정된 국소 보완 근거는 제한적')+'입니다. '+(summary('unfavorable')?'별도 제약은 '+summary('unfavorable')+'입니다. ':'제약이 없다고 확정하지 않습니다. ')+(relations.length?'방법론 사이 '+sortedUnique(relations.map(r=>ko(r.relation))).join('·')+' 관계도 보존합니다. ':'전체 방법론 합의는 확정하지 않습니다. ')+'시기별 관찰은 원국을 변경하지 않습니다.',[n.integratedYongshin.claim.claimId,t.claim.claimId,...strengthIds],[HEALTH_SOURCES.harmony.id,HEALTH_DETAIL_SOURCES.strength.id],confirmed.map(x=>x.path.id));
    const frames=c?[...c.frames,...c.parentFrames.filter(f=>f.layers.length===1)]:[];
    const timeFrames=frames.map(f=>{
      const supported=f.records.filter(r=>r.claimIds.length>0&&r.claimIds.every(id=>catalog.has(id)&&indexes.has(id)));
      const climate=supported.some(verifiedClimateSupport);
      return {...f,records:supported.filter(r=>relevant(r.method)||climate&&verifiedOtherConstraint(r))};
    });
    for(const f of timeFrames) {
      const records=f.records.filter(r=>r.kind==='climate'||r.kind==='action'&&r.routeKeys.length>0||r.kind==='constraint'||r.kind==='relation'||r.kind==='root');
      if(!records.length)continue;
      const text=groupBy(records,timeKey).map(timeText).join('; ');
      const coexisting=records.filter(r=>verifiedClimateSupport(r)||verifiedOtherConstraint(r));
      if(coexisting.some(verifiedClimateSupport)&&coexisting.some(verifiedOtherConstraint))add('time','['+f.start+' ~ '+f.endExclusive+' 미포함] '+coexistenceText(coexisting),[f.finalClaimId,...coexisting.flatMap(r=>r.claimIds)],[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(coexisting.flatMap(r=>r.recordRefs)));
      add('time',f.layers.map(l=>ko(l.kind)+' '+l.pillar).join('·')+' ['+f.start+' ~ '+f.endExclusive+' 미포함] '+text+'. '+(!f.dayunKnown?'대운 미확인; 부분 관찰.':''),[f.finalClaimId,...records.flatMap(r=>r.claimIds)],[HEALTH_SOURCES.climate.id,HEALTH_SOURCES.harmony.id],records.flatMap(r=>r.recordRefs));
    }
    const transitions=c?.transitions.map(t=>({...t,changes:t.changes.filter(r=>relevant(r.method)&&r.claimIds.length>0&&r.claimIds.every(id=>catalog.has(id)&&indexes.has(id)))}))??[];
    for(const t of transitions)for(const group of groupBy(t.changes.filter(r=>r.state!=='maintained'),timeKey)) add('time',t.at+' 경계의 '+timeText(group)+'. '+endingText(group[0]!.state),sortedUnique(group.flatMap(r=>r.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(group.flatMap(r=>[r.id,...r.beforeRefs,...r.afterRefs])));
    const episodes=c?.episodes.filter(e=>relevant(e.method)&&e.claimIds.length>0&&e.claimIds.every(id=>catalog.has(id)&&indexes.has(id)))??[];
    const temporalSource=HEALTH_DETAIL_SOURCES.temporal.id;
    const supported=(ids:readonly string[])=>ids.length>0&&ids.every(id=>catalog.has(id)&&indexes.has(id));
    const trajectories=(c?.trajectories??[]).map(tr=>({...tr,episodes:tr.episodes.filter(e=>relevant(e.method)&&supported(e.claimIds)),transitions:tr.transitions.map(t=>({...t,changes:t.changes.filter(x=>relevant(x.method)&&supported(x.claimIds))}))}));
    const overlays=(c?.overlays??[]).map(o=>({...o,comparison:{...o.comparison,changes:o.comparison.changes.filter(x=>relevant(x.method)&&supported(x.claimIds)&&x.state!=='maintained')}}));
    const scopeLabels:Readonly<Record<string,string>>={dayun:'독립 대운',annual:'독립 세운',monthly:'독립 월운',dayun_annual:'대운·세운 중첩',annual_monthly:'세운·월운 중첩',dayun_to_annual:'대운에 세운 추가',annual_to_joint:'세운에 중첩 운 추가',dayun_annual_to_joint:'대운·세운에 월운 추가',dayun_to_joint:'대운에 세운·월운 추가',monthly_to_joint:'월운에 상위 운 추가',annual_monthly_to_joint:'세운·월운에 대운 추가'};
    for(const tr of trajectories){
      for(const group of groupBy(tr.episodes.filter(e=>e.certainty==='confirmed'),e=>[timeKey(e),e.start,e.endExclusive,e.temporary].join('|'))){
        const e=group[0]!;add('time',scopeLabels[tr.kind]+'에서 '+timeText(group)+' 관찰 구간: '+e.start+' ~ '+e.endExclusive+' 미포함. '+(e.temporary==='monthly_source'?'월운 출처에 한정된 작용입니다. ':'')+'다른 운이나 관찰 범위 밖으로 자동 확대하지 않습니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[temporalSource],sortedUnique(group.flatMap(x=>[x.id,...x.recordRefs])));
      }
      for(const t of tr.transitions)for(const group of groupBy(t.changes,timeKey)) add('time',scopeLabels[tr.kind]+' '+t.at+'의 '+timeText(group)+'. '+endingText(group[0]!.state),sortedUnique(group.flatMap(x=>x.claimIds)),[temporalSource],sortedUnique(group.flatMap(x=>[x.id,...x.beforeRefs,...x.afterRefs])));
    }
    for(const o of overlays)for(const group of groupBy(o.comparison.changes,timeKey)) add('time',scopeLabels[o.kind]+' 범위 비교: '+timeText(group)+'. 동일 구간의 독립·중첩 판정 비교이며 전체 구조의 인과를 확정하지 않습니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[temporalSource],sortedUnique([o.frameId,o.parentId,...group.flatMap(x=>[x.id,...x.beforeRefs,...x.afterRefs])]));
    for(const group of groupBy(episodes.filter(e=>e.certainty==='confirmed'&&(e.frameIds.length>1||e.temporary==='monthly_source')),e=>[timeKey(e),e.start,e.endExclusive,e.temporary].join('|'))){const e=group[0]!;add('time','중첩 판정에서 '+timeText(group)+' 상태가 '+e.start+' ~ '+e.endExclusive+' 미포함까지 관찰됩니다. '+(e.temporary==='monthly_source'?'월운 출처에 한정. ':'')+'관찰 범위 밖으로 연장하지 않습니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[temporalSource],sortedUnique(group.flatMap(x=>[x.id,...x.recordRefs])));}
    const omittedRecords=frames.reduce((count,f)=>count+f.records.filter(r=>relevant(r.method)&&!supported(r.claimIds)).length,0);
    if(c?.frames.length) add('time','원국과 별도로 '+c.frames.length+'개의 실제 관찰 구간에서 '+(episodes.some(e=>e.certainty==='confirmed'&&e.frameIds.length>1)?'지속 확인된 국소 경로가 있으며':'확정 지속 경로는 별도 확인되지 않으며')+' 종료와 후속 회복을 구분합니다. '+(c.frames.some(f=>!f.dayunKnown)?'대운 근거가 없는 부분 구간도 포함됩니다.':''),[c.claim.claimId],[temporalSource],c.frames.map(f=>f.id));
    const holds=sortedUnique([...(n.pillars.hour?[]:['출생 시각 미상: 시주 및 이에 의존하는 판단 유보']),...t.holds,...n.integratedYongshin.unresolved,...(c?.coverageHolds??[]),...(chronology?[]:['시기별 입력 미제공']),...(omittedRecords?['기존 Claim·Evidence 누락으로 '+omittedRecords+'개 시기별 기록의 설명 유보']:[]),...(!paths.length?['실제 작용 경로 근거 부족']:[])]);
    add('limit',HEALTH_LIMIT+' '+(holds.length?'유보 사항: '+holds.join(' / '):''),[t.claim.claimId,n.integratedYongshin.claim.claimId,...(c?[c.claim.claimId]:[])],[HEALTH_SOURCES.historical.id]);
    return {scenarioRef:n.scenarioRef,axes,strength,paths,relations,structuralProblems:n.bingyakUse.diseases,timeFrames,transitions,episodes,trajectories,overlays,holds,paragraphs,upstreamClaims:[...catalog.values()],upstreamEvidence:[...indexes.values()]};
  });
  return {snapshotId:snapshot.snapshotId,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,medicalPredictionAuthorized:false as const,chapters:{historical:{source:HEALTH_DETAIL_SOURCES.historical,description:HEALTH_HISTORICAL_CONCEPT},balance:{stages:['core','evidence','balance'] as const},time:{stages:['time'] as const}}};
}
export type ExpertHealthDomain=ReturnType<typeof buildExpertHealthDomain>;
export function describeExpertHealthDomain(result:ExpertHealthDomain){
  return result.scenarios.flatMap(s=>stageOrder.flatMap(stage=>s.paragraphs.filter(p=>p.stage===stage).map(p=>p.text+' [근거 '+p.claim.claimId+']'))).join('\n\n');
}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderExpertHealthDomainHtml(result:ExpertHealthDomain){
  const sections:Record<Stage,string>={core:'핵심 구조',evidence:'실제 근거',balance:'보완 및 제약',time:'시기별 변화',limit:'해석 한계'};
  return '<!doctype html><html lang="ko"><meta charset="utf-8"><title>명하 건강 분야 연구</title><h1>명하 건강 분야 연구</h1>'+result.scenarios.map((s,i)=>'<section><h2>명식 후보 '+(i+1)+'</h2>'+Object.entries(sections).map(([stage,label])=>'<h3>'+label+'</h3>'+s.paragraphs.filter(p=>p.stage===stage).map(p=>'<p>'+escape(p.text)+'<small> [근거 '+escape(p.claim.claimId)+']</small></p>').join('')).join('')+'</section>').join('')+'</html>';
}


export const HEALTH_CHAPTERS = {
  basic:{title:'기본 건강 종합 통변',requires:'natal; optional chronology',purpose:'구조 요약'},
  historical:{title:'전통적 체질 개념',requires:'natal',purpose:'역사적 개념과 적용 경계'},
  balance:{title:'명리학적 균형 구조',requires:'natal',purpose:'개별 경로의 작용과 제약'},
  time:{title:'시기별 변화',requires:'natal; chronology for time observations',purpose:'독립 운과 중첩 운의 관찰 및 지속성'},
} as const;
export type HealthChapterId=keyof typeof HEALTH_CHAPTERS;
export function executeExpertHealthChapter(id:HealthChapterId,snapshot:CanonicalSajuSnapshot,assessment:ExpertNatalResearchAssessment,chronology?:ExpertTemporalChronology){
  if(!Object.hasOwn(HEALTH_CHAPTERS,id))throw new Error('Unknown health chapter');
  const temporal=id==='basic'||id==='time'?chronology:undefined;
  return executeHealthFromPrepared(id,snapshot,assessment,temporal,buildExpertHealthDomain(snapshot,assessment,temporal));
}
/** Reuse one natal-only and one temporal health interpretation when several chapters are selected. */
export function executeExpertHealthChapters(ids:readonly HealthChapterId[],snapshot:CanonicalSajuSnapshot,assessment:ExpertNatalResearchAssessment,chronology?:ExpertTemporalChronology){
 const selected=[...new Set(ids)];
 if(selected.some(id=>!Object.hasOwn(HEALTH_CHAPTERS,id)))throw new Error('Unknown health chapter');
 let natal:ExpertHealthDomain|undefined,time:ExpertHealthDomain|undefined;
 return selected.map(id=>{
   const temporal=id==='basic'||id==='time'?chronology:undefined;
   const result=temporal?(time??=buildExpertHealthDomain(snapshot,assessment,temporal)):(natal??=buildExpertHealthDomain(snapshot,assessment));
   return executeHealthFromPrepared(id,snapshot,assessment,temporal,result);
 });
}
function executeHealthFromPrepared(id:HealthChapterId,snapshot:CanonicalSajuSnapshot,assessment:ExpertNatalResearchAssessment,temporal:ExpertTemporalChronology|undefined,result:ExpertHealthDomain){
  const scenarios=result.scenarios.map((s,i)=>{
    const n=assessment.scenarios[i]!;
    const upstream=new Map(s.upstreamClaims.map(c=>[c.claimId,c]));
    const indexes=new Map(s.upstreamEvidence.map(e=>[e.claimId,e]));
    const paragraphs:Paragraph[]=[];
    const emit=(stage:Stage,text:string,refs:readonly string[],sources:readonly string[],records:readonly string[]=[],facts:readonly string[]=[])=>{
      const resolved=sortedUnique(refs.filter(x=>upstream.has(x)&&indexes.has(x)));
      const unresolved=sortedUnique(refs.filter(x=>!resolved.includes(x)));
      const finalText=unresolved.length?'필수 원본 근거가 부족하여 해당 설명을 유보합니다.':text;
      const sourceRefs=sortedUnique([...sources,...resolved.flatMap(x=>upstream.get(x)!.sourceRefs)]);
      const factRefs=sortedUnique([...facts,...resolved.flatMap(x=>upstream.get(x)!.factRefs)]);
      const value={chapter:id,text:finalText,stage,recordRefs:records,unresolvedClaimIds:unresolved};
      const claimId=contentId('expert_health_chapter',{snapshotId:snapshot.snapshotId,scenarioRef:n.scenarioRef,value,resolved,sourceRefs,factRefs});
      const ruleId='expert-health.chapter.'+id+'.'+stage+'.v1';
      const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snapshot.snapshotId,...(n.scenarioRef?{scenarioRef:n.scenarioRef}:{}),taxonomy:{tier:'T8',category:'health',subcategory:'traditional_health_chapter_'+id},claimType:'EXPERT_HEALTH_CHAPTER',subject:'health',predicate:'research_structure_only',value,methodologyRef:METHOD,ruleRefs:[{ruleId,version:METHOD.version,evaluationId:claimId}],sourceRefs,factRefs,upstreamClaimRefs:resolved,state:'active'};
      const index:EvidenceIndexEntry={claimId,sourceRefs,factRefs,upstreamClaimRefs:resolved,methodologyRef:METHOD,ruleRefs:[{id:ruleId,version:METHOD.version}]};
      paragraphs.push({stage,text:finalText,claim,index,recordRefs:records});
    };
    const t=n.tiaohouUse;
    if(id==='basic'){
      paragraphs.push(...s.paragraphs.filter(p=>p.stage==='core'||p.stage==='limit'));
      const direct=t.needs.filter(x=>x.state==='effective'||x.state==='rescued'),pending=t.needs.filter(x=>x.state!=='effective'&&x.state!=='rescued');
      emit('evidence','계절 조후에서 '+(direct.length?direct.map(x=>stateKo(x.need)+'의 '+stateKo(x.state)).join('·')+'를 확인하며':'직접 보완은 아직 확인하지 못했으며')+(pending.length?' '+pending.map(x=>stateKo(x.need)+' '+stateKo(x.state)).join('·')+'은 추가 근거가 필요합니다.':' 추가 조후 요구를 별도로 강제하지 않습니다.'),[t.claim.claimId,t.needClaim.claimId],[HEALTH_SOURCES.climate.id]);
      const confirmed=s.paths.filter(x=>x.candidate.certainty==='confirmed'&&x.path.state==='effective');
      emit('balance','확인된 국소 작용: '+(confirmed.length?sortedUnique(confirmed.map(x=>ko(x.method)+' '+x.path.stem+' '+stateKo(x.candidate.direction))).join('·'):'근거 부족')+'. 조건부 작용과 다른 방법론의 상반은 별도로 보존합니다.',confirmed.length?sortedUnique(confirmed.map(x=>x.claimId)):[n.integratedYongshin.claim.claimId],[HEALTH_SOURCES.harmony.id],confirmed.map(x=>x.path.id));
      const c=temporal?.scenarios[i];
      if(c)emit('time','시간 운은 '+c.request.start+'부터 '+c.request.endExclusive+' 미포함 범위의 기존 판정을 관찰합니다. '+(s.episodes.some(e=>e.certainty==='confirmed'&&e.frameIds.length>1)?'동일 국소 경로의 지속 관찰이 있습니다.':'확정 지속 관찰은 제한적입니다.')+' 월운 출처 종료와 실제 경로 회복을 구별합니다.',[c.claim.claimId],[HEALTH_DETAIL_SOURCES.temporal.id],s.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1).map(e=>e.id));
      else emit('time','시기별 입력이 없어 시간 운의 설명만 유보합니다.',[],[HEALTH_DETAIL_SOURCES.temporal.id]);
    }else if(id==='historical'){
      emit('core',HEALTH_HISTORICAL_CONCEPT,[],[HEALTH_DETAIL_SOURCES.historical.id]);
      emit('evidence','고전의 한난·조습은 계절의 상징적 구분이며, 사람의 체온이나 수분 측정치가 아닙니다. '+(t.monthClimate?'이 명식에서 확인된 계절 배경은 '+t.monthClimate.season+'입니다.':'이 명식의 계절 배경은 미확정입니다.'),[t.claim.claimId],[HEALTH_SOURCES.climate.id]);
      emit('balance','전통적 중화는 모든 오행을 같은 개수로 맞춘다는 뜻이 아닙니다. 생조·극제의 적합성을 살피는 역사적 관점입니다. 개인의 장부 대응이나 의학적 체질은 산출하지 않습니다.',[],[HEALTH_SOURCES.harmony.id]);
    }else if(id==='balance'){
      for(const axis of s.axes)emit('evidence',ko(axis.axis)+'의 월령 배경 '+ko(axis.background)+'; 관련 유효 경로 '+(axis.routes.length?axis.routes.map(r=>r.stem+' 투출 '+r.visiblePositions.map(p=>slots[p]).join('·')+' / 통근 '+r.rootPositions.map(p=>slots[p]).join('·')).join('; '):'미확인')+'. 계절 배경과 실효를 별도로 관찰합니다.',[t.claim.claimId],[HEALTH_SOURCES.climate.id],['climateSignals:'+axis.axis]);
      if(!s.axes.length)emit('evidence','월령 배경의 근거가 부족하여 네 축을 유보합니다.',[t.claim.claimId],[HEALTH_SOURCES.climate.id]);
      for(const element of ['목','화','토','금','수'] as const){
        const paths=n.bingyakUse.paths.filter(p=>p.element===element);
        emit('balance',element+'의 경로별 관찰: '+(paths.length?paths.map(p=>slots[p.slot]+' '+p.stem+' '+(p.channel==='visible_stem'?'투출':'지장간')+' '+stateKo(p.state)+' / 계절 '+phaseKo(p.seasonalPhase)+' / 근 '+(p.rootPositions.map(x=>slots[x]).join('·')||'미확인')).join('; '):'확인된 경로 없음')+'. 부재만으로 부족이나 전체 불균형을 판단하지 않습니다.',[n.bingyakUse.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],paths.flatMap(p=>[p.id,...p.relationIds]));
      }
      for(const route of n.fuyiUse.routes)emit('balance','억부 조절의 근거: '+route.action+'; '+route.path.stem+'에서 '+route.targets.map(p=>p.stem).join('·')+' 방향으로 '+stateKo(route.status)+'입니다. 조건: '+route.conditions.join(' / ')+'; 제약: '+route.risks.join(' / '),[n.fuyiUse.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id],route.path.evidence.relationIds);
      for(const candidate of n.tongguanUse.candidates){
        const o=n.tongguanUse.oppositions.find(x=>x.id===candidate.oppositionId),p=n.tongguanUse.paths.find(x=>x.id===candidate.pathId);
        if(o&&p)emit('balance','통관 세부 경로: '+o.sourceElement+' → '+candidate.element+' → '+o.targetElement+'. '+slots[p.slot]+'의 매개는 '+stateKo(candidate.state)+'이며 양단 연결은 각각 '+(candidate.sourceConnection?'확인':'미확인')+'·'+(candidate.targetConnection?'확인':'미확인')+'입니다.',[n.tongguanUse.claim.claimId,n.tongguanUse.needClaim.claimId],[HEALTH_DETAIL_SOURCES.flow.id],[o.id,candidate.id,p.id,...candidate.relationIds]);
      }
      for(const relation of s.relations)emit('balance',ko(relation.left)+'와 '+ko(relation.right)+'의 '+ko(relation.relation)+'은 '+relation.matchedPaths.map(p=>p.element+' '+stateKo(p.leftPathState)+' / '+stateKo(p.rightPathState)).join('·')+'에서 확인한 방법론 비교입니다.',[n.integratedYongshin.claim.claimId],[HEALTH_SOURCES.harmony.id],relation.matchedPaths.map(p=>p.key));
      for(const d of n.bingyakUse.diseases)emit('balance','구조적 조절 대상은 '+d.sourceElement+' → '+d.targetElement+'의 '+ko(d.state)+' 경로입니다. 이는 명식 구조에 한정합니다.',[n.bingyakUse.claim.claimId],[HEALTH_SOURCES.harmony.id],[d.id,...d.sourcePathIds,...d.targetPathIds]);
      if(!n.strengthJudgment.claim)emit('limit','신강약을 확정할 근거가 부족하여 부분 관찰만 제공합니다.',[t.claim.claimId],[HEALTH_DETAIL_SOURCES.strength.id]);
    }else{
      const c=temporal?.scenarios[i];
      if(!c)emit('time','시간 운 입력 미제공: 지속·변화 해석만 유보합니다.',[],[HEALTH_DETAIL_SOURCES.temporal.id]);
      else {
        for(const tr of s.trajectories){
          const label=tr.kind.split('_').map(ko).join('·');
          for(const group of groupBy(tr.episodes.filter(e=>e.certainty!=='withheld'),e=>[timeKey(e),e.start,e.endExclusive,e.temporary].join('|'))){const ep=group[0]!;emit('time',label+' 비교 범위의 '+timeText(group)+' — '+ep.start+' ~ '+ep.endExclusive+' 미포함. '+(ep.temporary==='monthly_source'?'월운 출처에 한정. ':'')+'전체 지속으로 확대하지 않습니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(group.flatMap(x=>[x.id,...x.recordRefs])));}
          for(const change of tr.transitions)for(const group of groupBy(change.changes,timeKey))emit('time',label+' '+change.at+'의 '+timeText(group)+'. '+endingText(group[0]!.state),sortedUnique(group.flatMap(x=>x.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(group.flatMap(x=>[x.id,...x.beforeRefs,...x.afterRefs])));
        }
        for(const o of s.overlays)for(const group of groupBy(o.comparison.changes,timeKey))emit('time',o.kind.replaceAll('_to_',' → ').split('_').map(ko).join(' ')+' 중첩 비교의 '+timeText(group)+'. 동일 구간의 독립 판정과 대조합니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique([o.frameId,o.parentId,...group.flatMap(x=>[x.id,...x.beforeRefs,...x.afterRefs])]));
        const jointIds=new Set(c.frames.map(f=>f.id));
        for(const frame of s.timeFrames.filter(f=>jointIds.has(f.id))){
          const rows=frame.records.filter(r=>verifiedClimateSupport(r)||verifiedOtherConstraint(r));
          if(rows.some(verifiedClimateSupport)&&rows.some(verifiedOtherConstraint))emit('time','동일 관찰 범위 ['+frame.start+' ~ '+frame.endExclusive+' 미포함] '+coexistenceText(rows),[frame.finalClaimId,...rows.flatMap(r=>r.claimIds)],[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(rows.flatMap(r=>r.recordRefs)));
        }
        for(const group of groupBy(s.episodes.filter(e=>e.certainty!=='withheld'),e=>[timeKey(e),e.start,e.endExclusive,e.temporary].join('|'))){
          const ep=group[0]!;emit('time','실제 중첩 구간의 '+timeText(group)+' — '+ep.start+' ~ '+ep.endExclusive+' 미포함. '+(ep.temporary==='monthly_source'?'월운 출처에 한정. ':'')+'관찰 범위 밖으로 확대하지 않습니다.',sortedUnique(group.flatMap(x=>x.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(group.flatMap(x=>[x.id,...x.recordRefs])));
        }
        for(const change of s.transitions)for(const group of groupBy(change.changes.filter(x=>x.state!=='maintained'),timeKey))emit('time','실제 중첩 구간 '+change.at+'의 '+timeText(group)+'. '+endingText(group[0]!.state),sortedUnique(group.flatMap(x=>x.claimIds)),[HEALTH_DETAIL_SOURCES.temporal.id],sortedUnique(group.flatMap(x=>[x.id,...x.beforeRefs,...x.afterRefs])));
        if(!paragraphs.length)emit('time','시기별 국소 작용을 판정할 근거가 부족합니다.',[c.claim.claimId],[HEALTH_DETAIL_SOURCES.temporal.id]);
      }
    }
    if(id!=='basic')emit('limit',HEALTH_LIMIT,[],[HEALTH_DETAIL_SOURCES.historical.id]);
    const pending=paragraphs.flatMap(p=>p.claim.upstreamClaimRefs),selected=new Set<string>();
    while(pending.length){const key=pending.pop()!;if(selected.has(key)||!upstream.has(key)||!indexes.has(key))continue; selected.add(key);pending.push(...upstream.get(key)!.upstreamClaimRefs,...indexes.get(key)!.upstreamClaimRefs);}
    const refs=sortedUnique([...selected]);
    return {scenarioRef:s.scenarioRef,paragraphs,upstreamClaims:refs.map(x=>upstream.get(x)!),upstreamEvidence:refs.map(x=>indexes.get(x)!),holds:id==='time'&&!temporal?['시간 운 입력 미제공']:id==='historical'?t.holds:s.holds.filter(x=>id==='basic'||!x.includes('시기별 입력 미제공'))};
  });
  return {chapterId:id,contract:HEALTH_CHAPTERS[id],snapshotId:snapshot.snapshotId,scenarios,medicalPredictionAuthorized:false as const,productReleaseAuthorized:false as const,researchOnly:true as const};
}
export type ExpertHealthChapter=ReturnType<typeof executeExpertHealthChapter>;
export function describeExpertHealthChapter(r:ExpertHealthChapter){return r.contract.title+'\n'+r.scenarios.flatMap(s=>stageOrder.flatMap(stage=>s.paragraphs.filter(p=>p.stage===stage).map(p=>p.text+' [근거 '+p.claim.claimId+']'))).join('\n\n');}
export function renderExpertHealthChapterHtml(r:ExpertHealthChapter){return '<!doctype html><html lang="ko"><meta charset="utf-8"><title>'+escape(r.contract.title)+'</title><h1>'+escape(r.contract.title)+'</h1>'+r.scenarios.map((s,i)=>'<section><h2>명식 후보 '+(i+1)+'</h2>'+s.paragraphs.map(p=>'<p>'+escape(p.text)+'<small> [근거 '+escape(p.claim.claimId)+']</small></p>').join('')+'</section>').join('')+'</html>';}
