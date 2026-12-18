import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalIntegratedYongshin } from '../dist/reading/expert-temporal-integrated-yongshin.js';
import { buildExpertTemporalChronology } from '../dist/reading/expert-temporal-chronology.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../dist/preview/expert-temporal-integrated-yongshin-reading.js';

const args = process.argv.slice(2);
const usage = 'Usage: node scripts/expert-temporal-integrated-yongshin-demo.mjs [birth YYYY-MM-DD] [time HH:mm|unknown] [targetYear] [targetMonth] [output.html] [--sex male|female|unspecified] [--reference ISO-8601] [--flow-months 1..120] [--flow-start YYYY-MM]';
if (args.length < 4) throw new TypeError(usage);

const birthDate = args[0];
const birthTime = args[1];
const targetYear = Number(args[2]);
const targetMonth = Number(args[3]);
const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(birthDate ?? '');
const timeMatch = birthTime === 'unknown' ? null : /^([01]\d|2[0-3]):([0-5]\d)$/u.exec(birthTime ?? '');
if (!dateMatch || (!timeMatch && birthTime !== 'unknown')) throw new TypeError(usage);

const birthYear = Number(dateMatch[1]);
const birthMonth = Number(dateMatch[2]);
const birthDay = Number(dateMatch[3]);
const birthDateCheck = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
if (birthYear < 1800 || birthYear > 2300 ||
    birthDateCheck.getUTCFullYear() !== birthYear ||
    birthDateCheck.getUTCMonth() + 1 !== birthMonth ||
    birthDateCheck.getUTCDate() !== birthDay) {
  throw new RangeError('A valid Gregorian birth date from 1800 through 2300 is required.');
}
if (!Number.isInteger(targetYear) || targetYear < 1800 || targetYear > 2300 ||
    !Number.isInteger(targetMonth) || targetMonth < 1 || targetMonth > 12) {
  throw new RangeError(usage);
}

let output = args[4] && !args[4].startsWith('--') ? args[4] : 'expert-temporal-integrated-yongshin-v1.html';
let sex = 'unspecified';
let referenceDateTime;
let flowMonths=3;
let flowStart;
for (let index = 4; index < args.length; index += 1) {
  const value = args[index];
  if (value === '--sex') {
    const candidate = args[index + 1];
    if (!['male', 'female', 'unspecified'].includes(candidate)) throw new TypeError(usage);
    sex = candidate;
    index += 1;
  } else if (value === '--reference') {
    referenceDateTime = args[index + 1];
    if (referenceDateTime === undefined) throw new TypeError(usage);
    index += 1;
  } else if(value==='--flow-months'){
    flowMonths=Number(args[++index]);
    if(!Number.isInteger(flowMonths)||flowMonths<1||flowMonths>120)throw new TypeError(usage);
  } else if(value==='--flow-start'){
    const m=/^(\d{4})-(0[1-9]|1[0-2])$/u.exec(args[++index]??'');
    if(!m)throw new TypeError(usage);
    flowStart={year:Number(m[1]),month:Number(m[2])};
  } else if (index !== 4 || value.startsWith('--')) {
    if (value !== output) throw new TypeError(usage);
  }
}

if (referenceDateTime === undefined) {
  referenceDateTime = new Date(Date.UTC(targetYear, targetMonth - 1, 15, 3, 0, 0)).toISOString();
}
if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/u.test(referenceDateTime) ||
    !Number.isFinite(Date.parse(referenceDateTime))) {
  throw new RangeError('Reference instant must be an ISO 8601 timestamp with an explicit UTC offset.');
}

const now = new Date();
const birthInput = {
  calendarType: 'solar',
  date: { year: birthYear, month: birthMonth, day: birthDay },
  time: timeMatch === null
    ? { known: false }
    : { known: true, hour: Number(timeMatch[1]), minute: Number(timeMatch[2]) },
  sexForTraditionalCalculation: sex,
};
const calculation = calculateAuthorizedMyeonghwaProductionSnapshot(birthInput, { now });
const snapshot = calculation.snapshot;
const legacyComparisonBaseline = JSON.parse(readFileSync(
  resolve('src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json'),
  'utf8',
));
const assessment = buildExpertNatalResearchAssessment(snapshot, {
  now,
  legacyComparisonBaseline,
});
const temporal = buildExpertTemporalIntegratedYongshin({
  snapshot,
  assessment,
  targetYear,
  targetMonth,
  referenceDateTime,
});
const defaultStart=new Date(Date.UTC(targetYear,targetMonth-2,1));
const rangeStart=flowStart??{year:defaultStart.getUTCFullYear(),month:defaultStart.getUTCMonth()+1};
let chronology;
let chronologyHold;
try{
  chronology=buildExpertTemporalChronology({snapshot,assessment,startMonth:rangeStart,monthCount:flowMonths,referenceDateTime});
}catch(error){
  // The legacy preview can still be generated at the calculation boundary.
  // Explicitly requested chronology errors are not silently downgraded.
  if(flowStart||args.includes('--flow-months')||!(error instanceof RangeError)||!error.message.startsWith('Chronology requires'))throw error;
  chronologyHold=error.message;
}
const htmlPath = resolve(output);
writeFileSync(htmlPath, renderExpertTemporalIntegratedYongshinHtml(temporal,chronology), 'utf8');

const scenario = temporal.scenarios[0];
const tiaohouAxisSummary = [
  ['한', 'coldness'],
  ['난', 'warmth'],
  ['조', 'dryness'],
  ['습', 'dampness'],
].map(([label, axis]) => {
  const states = scenario?.timepoints.flatMap((timepoint) => {
    const change = timepoint.tiaohouEffects?.seasonalBackground.axisChanges[axis];
    return change === undefined ? [] : [change];
  }) ?? [];
  const strengthened = states.filter((state) => state === 'strengthened').length;
  const weakened = states.filter((state) => state === 'weakened').length;
  const unchanged = states.filter((state) => state === 'unchanged').length;
  const withheld = states.filter((state) => state === 'withheld').length;
  return label + ' 강화 ' + strengthened + ' / 완화 ' + weakened + ' / 유지 ' + unchanged + ' / 유보 ' + withheld;
}).join(' · ');
const methodEffectCount = scenario
  ? [
      ...scenario.dayun.layers,
      scenario.annual,
      ...scenario.monthly,
    ].reduce((total, layer) => total + layer.methodEffects.reduce(
      (count, method) => count + method.candidateEffects.length,
      0,
    ), 0)
  : 0;
const summary = [
  '명하 대운·세운·월운 통합 엔진 V1',
  '입력 명식: ' + birthDate + ' ' + birthTime + ' · ' + sex,
  '원국 통합: ' + (scenario?.natalBaseline.methods.length ?? 0) + '개 방법론 보존',
  '대운: ' + temporal.temporalFacts.dayun.status +
    ' · 구간 ' + (temporal.temporalFacts.dayun.status === 'resolved'
      ? temporal.temporalFacts.dayun.segments.length
      : 0) + '개',
  '세운: ' + temporal.temporalFacts.annual.annualPillar.stem +
    temporal.temporalFacts.annual.annualPillar.branch,
  '월운: ' + temporal.temporalFacts.monthly.segments.length + '개 절입 구간',
  '시점 조합: ' + (scenario?.timepoints.length ?? 0) + '개',
  '방법론 후보와 시간 간지의 생극 관찰: ' + methodEffectCount + '건',
  '실제 기간 중첩: ' + (scenario?.timepoints.filter(t=>t.actualEffects!==null).length ?? 0) + '개',
  '근 및 기능 변화: ' + (scenario?.timepoints.flatMap(t=>t.actualEffects?.roots??[]).filter(r=>!['maintained','withheld'].includes(r.state)).length ?? 0) + '건',
  '격국 구조 변화 후보: ' + (scenario?.timepoints.filter(t=>t.patternEffects!==null && ['strengthened','limited','break_candidate','rescue_candidate','mixed'].includes(t.patternEffects.geju.state)).length ?? 0) + '개 시점',
  '종격 조건 변화 후보: ' + (scenario?.timepoints.filter(t=>t.patternEffects!==null && ['strengthened','target_weakened','purity_compromised','mixed'].includes(t.patternEffects.jonggyeok.state)).length ?? 0) + '개 시점',
  '억부 시간별 균형 변화 후보: ' + (scenario?.timepoints.filter(t=>t.fuyiEffects!==null && ['path_changed','mixed','conditional','withheld'].includes(t.fuyiEffects.state)).length ?? 0) + '개 시점',
  '억부 조절 경로 변화: ' + (scenario?.timepoints.flatMap(t=>t.fuyiEffects?.pathChanges??[]).filter(p=>p.state!=='unchanged'&&p.state!=='withheld').length ?? 0) + '건',
  '조후 시간별 변화 후보: ' + (scenario?.timepoints.filter(t=>t.tiaohouEffects!==null && ['improved','worsened','partially_improved','partially_worsened','mixed','conditional','withheld'].includes(t.tiaohouEffects.state)).length ?? 0) + '개 시점',
  '한난조습 독립 변화: ' + tiaohouAxisSummary,
  '조후 기존 경로 변화: ' + (scenario?.timepoints.flatMap(t=>t.tiaohouEffects?.pathChanges??[]).filter(p=>!['unchanged','maintained','withheld'].includes(p.state)).length ?? 0) + '건',
  '새 조후 보완 경로: ' + (scenario?.timepoints.flatMap(t=>t.tiaohouEffects?.newRoutes??[]).filter(r=>r.state==='formed').length ?? 0) + '건',
  '통관 시간별 기존 경로 변화: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.oppositionEffects??[]).filter(x=>x.state!=='maintained'&&x.state!=='withheld').length ?? 0) + '건',
  '통관 시간별 신규 후보: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.oppositionEffects.flatMap(o=>o.newCandidates)??[]).length ?? 0) + '건',
  '통관 운 사이 국소 통근 확인: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.rootLinks.links??[]).filter(r=>r.crossSupported).length ?? 0) + '건',
  '통관 신규 부작용 후보: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.newSideEffects??[]).filter(r=>r.state!=='secondary_influence_candidate').length ?? 0) + '건',
  '통관 방법론 상호 보완: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.methodRelationships??[]).filter(r=>r.relation==='complementary').length ?? 0) + '건',
  '통관 방법론 실제 상반: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.methodRelationships??[]).filter(r=>r.relation==='actual_opposition').length ?? 0) + '건',
  '통관 시간별 Claim: ' + (scenario?.temporalClaims.filter(c=>c.claimType==='TEMPORAL_TONGGUAN_EFFECTS').length ?? 0) + '건',
  '통관 시간별 신규 대립 후보: ' + (scenario?.timepoints.flatMap(t=>t.tongguanEffects?.newOppositionCandidates??[]).length ?? 0) + '건',
  '병약 시간별 병 변화: ' + (scenario?.timepoints.flatMap(t=>t.bingyakEffects?.diseaseEffects??[]).filter(x=>x.state!=='maintained'&&x.state!=='withheld').length ?? 0) + '건',
  '병약 시간별 약 변화: ' + (scenario?.timepoints.flatMap(t=>t.bingyakEffects?.medicineEffects??[]).filter(x=>x.state!=='maintained'&&x.state!=='withheld').length ?? 0) + '건',
  '병약 신규 병 후보: ' + (scenario?.timepoints.flatMap(t=>t.bingyakEffects?.newDiseaseCandidates??[]).length ?? 0) + '건',
  '병약 신규 약 후보: ' + (scenario?.timepoints.flatMap(t=>t.bingyakEffects?.newMedicineCandidates??[]).length ?? 0) + '건',
  '병약 구응 변화: ' + (scenario?.timepoints.flatMap(t=>t.bingyakEffects?.rescueEffects??[]).filter(x=>!['maintained','withheld'].includes(x.state)).length ?? 0) + '건',
  '병약 시간별 Claim: ' + (scenario?.temporalClaims.filter(c=>c.claimType==='TEMPORAL_BINGYAK_EFFECTS').length ?? 0) + '건',
  '신규 억부용신 재선정: 미실행',
  '원국 조후용신 재선정: 미실행',
  '최종 길흉·사건 확정: 미실행',
  '상품 발급·판매: HOLD',
  'HTML: ' + htmlPath,
];
const tongguanLabels={conditional:'조건부',maintained:'유지',strengthened:'강화',weakened:'약화',limited:'제한',damaged:'손상',collapse_candidate:'기존 성립 경로 붕괴 후보',recovery_candidate:'회복 후보',withheld:'판단 유보',relief_candidate:'대립 완화 후보',pressure_change_candidate:'대립 압력 변화 후보'};
const tongguanLayers=scenario?[...scenario.dayun.layers,scenario.annual,...scenario.monthly]:[];
for(const layer of tongguanLayers){
  const effects=layer.tongguanEffects;
  const formed=effects.oppositionEffects.flatMap(o=>o.newCandidates).filter(c=>c.state==='formed_candidate').length;
  const conditional=effects.oppositionEffects.flatMap(o=>o.newCandidates).filter(c=>c.state==='conditional_candidate').length;
  summary.push('통관 '+({dayun:'대운',annual:'세운',monthly:'월운'}[layer.layer.layer])+' '+layer.layer.periodKey+' · 신규 연결 후보 '+formed+' / 조건부 '+conditional);
  for(const r of effects.rootLinks.links)if(r.availableRootIds.length||r.roots.length)summary.push('  통근 '+r.stem+' · 사용 가능 근 '+r.availableRootIds.length+' · 다른 운 근 '+r.crossRootIds.length+' · '+(r.parallelCompensation?'보완(복구 아님)':r.availableRootIds.length?'국소 효력 확인':'판단 유보'));
  for(const r of effects.newSideEffects)summary.push('  통관 부수 작용: '+r.mediatorPathId+' → '+r.targetKey+' · '+(r.state==='local_constraint_observed'?'국소 제한 관찰':'조건부 후보'));
  for(const r of effects.methodRelationships)if(r.relation!=='withheld')summary.push('  방법론 관계: '+({geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',jonggyeok:'종격'}[r.right]??r.right)+' · '+({common_direction:'공통 방향',complementary:'상호 보완',actual_opposition:'실제 상반',conditional_coexistence:'조건부 양립'}[r.relation]??r.relation));
  for(const o of effects.oppositionEffects)summary.push('  '+o.sourceElement+' → '+o.mediatorElement+' → '+o.targetElement+' · 필요성 '+(tongguanLabels[o.needChange]??o.needChange)+' · 중간 경로 '+(tongguanLabels[o.state]??o.state)+' · 전체 연결 '+(tongguanLabels[o.chainEffect]??o.chainEffect));
  if(effects.oppositionEffects.length===0)summary.push('  원국 대립 경로 미확인: 새 대립은 조건부 후보로만 기록');
}
const finalLabels={geju:'격국',fuyi:'억부',tiaohou:'조후',bingyak:'병약',tongguan:'통관',jonggyeok:'종격',common_direction:'공통 작용',complementary:'상호 보완',conditional_coexistence:'조건부 양립',actual_opposition:'실제 상반',withheld:'판단 유보'};
const finalState={partial_actual_effects:'국소 작용 확인',conditional_or_withheld:'조건부·유보',actual_opposition_unresolved:'실제 상반 미해결',withheld:'기간·근거 유보'};
summary.push('여섯 방법론 시간별 최종 통합 판정 V1 (원국 및 개별 판정 보존)');
const finals=scenario?[...scenario.dayun.layers,scenario.annual,...scenario.monthly,...scenario.dayunAnnualInteractions,...scenario.annualMonthlyInteractions,...scenario.timepoints].map(x=>x.finalIntegration):[];
for(const f of [...new Map(finals.map(x=>[x.scope.id,x])).values()]){
  summary.push('  '+f.scope.periods.map(p=>p.periodKey).join(' + ')+' · '+(finalState[f.status]??f.status)+' · 공통 작용 '+f.commonGroups.length+' · 보완 '+f.complementaryRelationIds.length+' · 조건부 양립 '+f.conditionalRelationIds.length+' · 실제 상반 '+f.oppositionRelationIds.length+' · 부작용·제약 '+f.constraints.length+' · 유보 '+f.holds.length);
  const states={maintained:'유지',strengthened:'강화',limited:'제한',weakened:'약화',withheld:'유보',not_applicable:'해당 없음',no_confirmed_change:'확정 변화 없음',conditional_baseline:'원국 조건부',conditional:'조건부',mixed:'복합',path_changed:'경로 변화',unavailable:'구간 미확인',candidate_only:'후보',improved:'개선',worsened:'악화',partially_improved:'부분 개선',partially_worsened:'부분 악화',break_candidate:'파격 후보',rescue_candidate:'구응 후보',target_weakened:'목표 기세 약화',purity_compromised:'순수성 제한 후보'};
  summary.push('    독립 판정: '+f.methodJudgments.map(m=>finalLabels[m.method]+' '+m.state.split('/').map(x=>states[x]??x).join('/')).join(' · '));
  const holdLabels={period_not_comparable:'시간 구간 비교 불가',actual_evidence_unavailable:'실제 근거 부족',method_withheld:'개별 판정 유보',method_conditions:'개별 성립 조건',root_effect_unsettled:'통근 효력 미확정',relation_effect_unsettled:'합충형파해 효력 미확정',stem_settlement_unavailable:'천간 기능 결산 부족',seasonal_context_partial:'월령 조건 제한',rescue_conditions_unconfirmed:'구응 조건 유보',actual_opposition_unresolved:'실제 상반의 우선 관계 유보',insufficient_actual_evidence:'확정 작용 부족'};
  summary.push('    판단 유보: '+([...new Set(f.holds.map(h=>holdLabels[h.code]??h.code))].join(' · ')||'별도 유보 없음'));
  for(const r of f.pairSummaries.filter(r=>r.categories.some(c=>c==='actual_opposition'||c==='complementary'||c==='common_direction')))summary.push('    '+finalLabels[r.left]+' / '+finalLabels[r.right]+' · '+r.categories.map(c=>finalLabels[c]??c).join(' / '));
  summary.push('    통합 Claim: '+f.claim.claimId);
}
summary.push('시간 분리 관계: '+(scenario?.separatedRelations.length??0)+'건 (동시 상반으로 처리하지 않음)');
const flowLabels={dayun:'대운',annual:'세운',monthly:'월운',dayun_replacement:'대운 교체',dayun_start:'대운 시작',dayun_end:'대운 종료',dayun_coverage_changed:'대운 자료 변경',annual_ipchun:'입춘·세운 전환',monthly_jeol:'월운 절입',maintained:'유지',strengthened:'강화',weakened:'약화',limited:'제한',damaged:'손상',ended:'종료',formed:'신규 형성',recovered:'국소 회복',source_ended:'시간 경로 종료',condition_changed:'조건 변화',route_changed:'경로 변화',newly_observed:'신규 관찰',withheld:'유보',actual:'실제 근',common:'공통 작용',coldness:'한',warmth:'난',dryness:'조',dampness:'습'};
const flowKo=v=>flowLabels[v]??finalLabels[v]??v;
summary.push('대운·세운·월운 시점별 종합 판정 V1');
if(chronologyHold)summary.push('  시계열 적용 범위 유보: '+chronologyHold);
for(const s of chronology?.scenarios??[]){
  const frame=s.frames.find(f=>f.id===s.currentFrameId);
  summary.push('  관찰 범위: '+s.request.start+' ~ '+s.request.endExclusive+' · 구간 '+s.frames.length+'개 · 인접 비교 '+s.transitions.length+'개');
  summary.push('  현재 구간: '+(frame?frame.layers.map(l=>flowKo(l.kind)+' '+l.pillar).join(' / ')+' · '+frame.start+' ~ '+frame.endExclusive:'기준 시각이 관찰 범위 밖'));
  for(const t of s.transitions){
    const major=t.changes.filter(x=>t.majorChangeIds.includes(x.id));
    summary.push('  전환 '+t.at+' · '+(t.boundaries.map(flowKo).join(' / ')||'달력 경계·동일 실제 운')+' · 국소 변화 '+major.length+'건');
    for(const m of major)summary.push('    '+flowKo(m.method)+' '+flowKo(m.target)+' · '+flowKo(m.state)+' · '+m.beforeStates.map(flowKo).join('/')+' → '+m.afterStates.map(flowKo).join('/')+' · '+(m.causeStatus==='local_basis_identified'?'국소 근거 확인':'인과 유보'));
  }
  summary.push('  인접 구간 지속 기록: '+s.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1).length+' · 월운 한정 확인 기록: '+s.episodes.filter(e=>e.certainty==='confirmed'&&e.temporary==='monthly_source').length);
  summary.push('  제약·부작용·조건부 변화 상세 및 근거: 한국어 HTML');
  summary.push('  판단 유보: '+([...s.coverageHolds,...(frame?.holdReasons??[])].join(' / ')||'별도 유보 없음'));
  summary.push('  시점별 Claim: '+s.claim.claimId+' · 원국 및 기존 통합 판정 불변 · 상품 발급 HOLD');
}
process.stdout.write(summary.join('\n') + '\n');
