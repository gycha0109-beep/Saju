import type { ExpertTemporalChronology } from '../reading/expert-temporal-chronology.js';
import type {
  ExpertTemporalIntegratedYongshinV1,
  ExpertTemporalIntegratedYongshinScenarioV1,
  ExpertTemporalLayerAssessmentV1,
  ExpertTemporalCrossLayerInteractionV1,
  ExpertTemporalStructuralObservationV1,
  ExpertTemporalCandidateEffectV1,
} from '../reading/expert-temporal-integrated-yongshin.js';

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/gu, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

const METHOD_LABELS: Readonly<Record<string, string>> = {
  geju: '격국용신',
  fuyi: '억부용신',
  tiaohou: '조후용신',
  bingyak: '병약용신',
  tongguan: '통관용신',
  jonggyeok: '종격용신',
};

const IMPACT_LABELS: Readonly<Record<string, string>> = {
  same_element_presence: '동일 오행 공존',
  supports_candidate_element: '후보 오행 생조 관찰',
  constrains_candidate_element: '후보 오행 극제 관찰',
  drains_candidate_element: '후보 오행 설기 관계',
  candidate_element_controls_temporal_source: '후보 오행의 시간 오행 제어',
  no_direct_element_relation: '직접 생극 관계 없음',
};

const RELATION_LABELS: Readonly<Record<string, string>> = {
  stem_five_combination: '천간 오합',
  branch_six_combination: '지지 육합',
  branch_clash: '지지 충',
  branch_three_combination: '삼합',
  branch_break: '지지 파(출처 제한)',
};

const ELEMENT_RELATION_LABELS: Readonly<Record<string, string>> = {
  same_element: '동일 오행',
  source_generates_target: '시간 오행이 후보 오행을 생함',
  target_generates_source: '후보 오행이 시간 오행을 생함',
  source_controls_target: '시간 오행이 후보 오행을 극함',
  target_controls_source: '후보 오행이 시간 오행을 극함',
  none: '직접 관계 없음',
};

function list(items: readonly string[], empty = '해당 없음'): string {
  return items.length === 0
    ? '<span class="muted">' + escapeHtml(empty) + '</span>'
    : '<ul>' + items.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>';
}

function table(headers: readonly string[], rows: readonly (readonly unknown[])[], empty = '표시할 항목이 없습니다.'): string {
  if (rows.length === 0) return '<p class="muted">' + escapeHtml(empty) + '</p>';
  return '<div class="table-wrap"><table><thead><tr>' +
    headers.map((header) => '<th>' + escapeHtml(header) + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.map((row) => '<tr>' + row.map((cell) => '<td>' + escapeHtml(cell) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

function pillarLabel(layer: ExpertTemporalLayerAssessmentV1): string {
  return layer.layer.pillar.stem.value + layer.layer.pillar.branch.value +
    ' (' + layer.layer.pillar.stem.hanja + layer.layer.pillar.branch.hanja + ')';
}

function layerLabel(layer: ExpertTemporalLayerAssessmentV1): string {
  const name = layer.layer.layer === 'dayun' ? '대운' : layer.layer.layer === 'annual' ? '세운' : '월운';
  return name + ' · ' + layer.layer.periodKey;
}

function layerRows(layer: ExpertTemporalLayerAssessmentV1): readonly (readonly unknown[])[] {
  return [[
    layer.layer.layer === 'dayun' ? '대운' : layer.layer.layer === 'annual' ? '세운' : '월운',
    layer.layer.periodKey,
    pillarLabel(layer),
    layer.layer.tenGod,
    layer.layer.hiddenStems.join(' · '),
    layer.layer.temporalStemRootedInOwnBranch ? '해당 지지에 천간 통근 관찰' : '동일 천간 통근 미관찰',
    layer.layer.activeAtReference === undefined ? '기간 구간' : layer.layer.activeAtReference ? '기준 시각 포함' : '기준 시각 미포함',
  ]];
}

function participantLabel(relation: ExpertTemporalStructuralObservationV1): string {
  return relation.participants.map((participant) => {
    const layer = participant.layer === 'natal'
      ? '원국 ' + participant.slot
      : (participant.layerId ?? participant.layer) + ' ' + participant.slot;
    return layer + ' ' + participant.value;
  }).join(' ↔ ');
}

function structuralRows(relations: readonly ExpertTemporalStructuralObservationV1[]): readonly (readonly unknown[])[] {
  return relations.map((relation) => [
    RELATION_LABELS[relation.kind] ?? relation.kind,
    participantLabel(relation),
    relation.sourceIds.join(', '),
    '구조 일치 관찰만; 합화·충의 길흉 및 기능 변화는 확정하지 않음',
  ]);
}

function candidateRows(effect: ExpertTemporalCandidateEffectV1): readonly unknown[] {
  return [
    effect.direction,
    effect.certainty,
    effect.element,
    effect.role,
    effect.action,
    ELEMENT_RELATION_LABELS[effect.elementRelation] ?? effect.elementRelation,
    IMPACT_LABELS[effect.impact] ?? effect.impact,
    effect.matchedNatalPaths.map((path) => path.key + ' [' + path.state + ']').join(', ') || '직접 연결 경로 미확인',
    effect.matchedStemSettlementChanges.map((change) =>
      change.role + ' ' + change.pillar + ':' + change.stem + ' ' + change.before + ' → ' + change.after,
    ).join(', ') || '기능 상태 변경 미관찰',
  ];
}

function branchQualifierSummary(layer: ExpertTemporalLayerAssessmentV1): string {
  const qualifiers = layer.branchQualifiers;
  const items = [
    ...qualifiers.sixCombinationObservations.map((item) => '육합: ' + item.relationId),
    ...qualifiers.sixClashObservations.map((item) => '충: ' + item.relationId),
    ...qualifiers.selfPunishmentObservations.map((item) => '자형: ' + item.relationId),
    ...qualifiers.punishmentPairObservations.map((item) => '상호 형: ' + item.relationId),
    ...qualifiers.directedPunishmentPairObservations.map((item) =>
      '방향 형: ' + item.punisherBranch + ' → ' + item.punishedBranch + ' · ' + item.relationId,
    ),
  ];
  return '<p>단독 qualifier 상태: ' + escapeHtml(qualifiers.status) + '</p>' +
    list(items, qualifiers.status === 'ambiguous' ? '복수 관계 또는 미지원 조합으로 판정 유보' : '단독 qualifier 없음') +
    (qualifiers.status === 'ambiguous'
      ? '<p class="muted">동시에 성립한 관계 후보: ' + escapeHtml(qualifiers.relationIds.join(' · ')) + '</p>'
      : '');
}

function methodEffectTable(layer: ExpertTemporalLayerAssessmentV1): string {
  const rows = layer.methodEffects.flatMap((method) =>
    method.candidateEffects.length === 0
      ? [[METHOD_LABELS[method.method], method.baselineStatus, '후보 없음', '—', '—', '—', '—', '—', '—', '—', '—']]
      : method.candidateEffects.map((effect) => [
          METHOD_LABELS[method.method],
          method.baselineStatus,
          ...candidateRows(effect),
        ]),
  );
  return table(
    ['방법론', '원국 상태', '기존 방향', '확실성', '후보 오행', '역할', '후보 작용', '시간 관계', '관찰 결과', '연결된 원국 경로', '천간 기능 상태 변화'],
    rows,
  );
}

function methodRelationshipTable(layer: ExpertTemporalLayerAssessmentV1): string {
  return table(
    ['방법론 A', '방법론 B', '원국 관계', '시간 관계 관찰', 'A의 천간 기능 변화', 'B의 천간 기능 변화'],
    layer.methodRelationships.map((item) => [
      METHOD_LABELS[item.left],
      METHOD_LABELS[item.right],
      item.baselineRelation,
      item.temporalRelation,
      item.leftStemFunctionStateChanges,
      item.rightStemFunctionStateChanges,
    ]),
  );
}

const EFFECT_STATE_KO: Readonly<Record<string,string>> = {
  maintained:'근의 구성 유지',strengthened:'강화',partially_strengthened:'부분 강화',weakened:'약화',limited:'제한',
  damaged:'손상',lost:'상실',rescued:'구응',withheld:'판단 유보',unchanged:'변화 미확인',
  opposed:'보완·상반 공존',mixed:'복수 작용 공존',path_changed:'기능 경로 변화',no_confirmed_change:'확정 변화 없음',
};
const EFFECT_REASON_KO: Readonly<Record<string,string>> = {
  no_new_local_interference:'새로운 국소 방해 없음(기존 근 구성만 유지)',
  incomplete_natal_positions:'원국 위치 정보 부족',opposed_stem_function_changes:'천간 기능 변화 상반',
  exact_exposed_stem_function_limited:'해당 지장간과 투출 천간의 기능 제한',
  branch_contact_effect_unsettled:'형·해·파·합충 등 관계 확인, 기능 변화는 미확정',
  baseline_root_function_unsettled_or_limited:'원국 근 기능 자체의 제한 또는 유보',
  exact_exposed_stem_function_restored:'연결된 투출 천간 기능 회복',
  independent_rooted_peer_route:'계절상 지원되는 독립 통근 비겁 경로',
  independent_rooted_resource_route:'계절상 지원되는 독립 통근 인성 경로',
  isolated_clash_with_rooted_seasonal_controller:'고립 충과 계절상 우세한 통근 극제 경로(연구 규칙)',
  independent_same_element_peer_route:'계절상 지원되는 동일 오행의 별도 통근 경로',
  water_command_and_wood_diversion:'해월 수근이 목국으로 일부 전용됨(기존 국소 규칙)',
  wood_command_and_sole_water_root_diversion:'묘월의 유일한 수근이 목국으로 전용되어 제한됨(기존 국소 규칙)',
};
const CONTACT_KO: Readonly<Record<string,string>> = {
  punishment:'형',self_punishment_contact:'자형 접촉',harm:'해',scoped_break:'출처 제한 파',general_break_disputed:'일반 파(효과 유보)',
  branch_clash:'충',branch_six_combination:'육합',branch_three_combination:'삼합',directional_group:'방합',stem_five_combination:'천간합',
};
const POSITION_KO: Readonly<Record<string,string>> = {year:'연주',month:'월주',day:'일주',hour:'시주'};
const ROLE_KO: Readonly<Record<string,string>> = {peer:'비겁',resource:'인성',officer:'관성',output:'식상',wealth:'재성'};
const BASELINE_STATUS_KO: Readonly<Record<string,string>> = {
  established:'성립',candidate:'후보',conditional:'조건부',withheld:'판정 유보',damaged:'손상',broken:'파격',
  rescued:'구응',changed:'구조 변화',conditions_met:'성립 조건 충족',partial_conditions:'일부 조건 충족',
  not_established:'미성립',general:'일반 구조',
};
const ROUTE_STATE_KO: Readonly<Record<string,string>> = {
  confirmed:'확인',conditional:'조건부',withheld:'판단 유보',working:'작동',reinforced:'강화',
  limited:'제한',countered:'반대 작용',baseline_conditional:'원국 조건부',
};
const PATH_STATE_KO: Readonly<Record<string,string>> = {
  effective:'유효',active:'작동',confirmed:'확인',observed:'관찰',conditional:'조건부',
  restricted:'제한',limited:'제한',withheld:'판단 유보',unresolved:'미해결',blocked:'차단',
};
const FORCE_STATE_KO: Readonly<Record<string,string>> = {
  maintained:'유지',strengthened:'강화',weakened:'약화',mixed:'강화·약화 공존',
  withheld:'판단 유보',baseline_conditional:'원국 조건부',
};
const PURITY_STATE_KO: Readonly<Record<string,string>> = {
  compromised_candidate:'순수성 저하 후보',no_new_counter_route_observed:'새 반대 경로 미관찰',
};
const REVIEW_STATE_KO: Readonly<Record<string,string>> = {candidate:'재검토 후보',not_indicated:'재검토 근거 미확인'};
const RESCUE_STATE_KO: Readonly<Record<string,string>> = {
  baseline_rescue_not_reassessed:'원국 구응 존재 · 시간별 유지 여부 미판정',
  baseline_and_temporal_rescue_candidate:'원국 구응과 시간별 구응 후보 병존',
  rescue_candidate:'시간 운에 의한 구응 후보',
  no_new_rescue_confirmed:'새 구응 근거 미확인',
};
function temporalNodeLabel(id:string):string {
  if(id.startsWith('natal:'))return POSITION_KO[id.slice(6)]??id;
  if(/dayun/iu.test(id))return '대운 '+id;
  if(/annual/iu.test(id))return '세운 '+id;
  if(/monthly/iu.test(id))return '월운 '+id;
  return id;
}
function temporalRootLabel(id:string):string {
  const [,slot,stem]=id.split(':');
  return slot&&stem?(POSITION_KO[slot]??slot)+' '+stem+'근':id;
}
function temporalPathLabel(key:string):string {
  const [slot,component,stem]=key.split(':');
  if(!slot||!component||!stem)return key;
  return (POSITION_KO[slot]??slot)+' '+(component==='stem'?'천간':'지장간')+' '+stem;
}
function fuyiPathLabel(key:string):string {
  const [slot,channel,stem]=key.split(':');
  if(!slot||!channel||!stem)return key;
  return (POSITION_KO[slot]??slot)+' '+(channel==='stem'?'천간':'지지')+' '+stem;
}
function patternEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['patternEffects'] | null): string {
  if(effects===null)return '<p class="muted">운 구간이 겹치지 않아 격국·종격의 동시 작용을 결합하지 않았습니다.</p>';
  const geju=effects.geju;
  const jong=effects.jonggyeok;
  const gejuLabels:Readonly<Record<string,string>>={not_applicable:'대상 격국 미선정',conditional_baseline:'원국 격국 성립 유보',maintained:'기존 조건 유지',strengthened:'상신·핵심 경로 강화',limited:'핵심 경로 제한',break_candidate:'파격 가능성 검토',rescue_candidate:'구응 가능성 검토',mixed:'강화와 제한 공존',withheld:'판단 유보'};
  const jongLabels:Readonly<Record<string,string>>={not_applicable:'종격 후보 없음',conditional_baseline:'원국 종격 미확정',maintained:'종격 조건 유지',strengthened:'종하는 기세 강화',target_weakened:'종하는 기세 약화',purity_compromised:'종격 순수성 저하 후보',mixed:'기세 강화와 순수성 저하 공존',withheld:'판단 유보',unchanged:'변화 미확인',limited:'제한',weakened:'약화',rescued:'구응'};
  return '<h4>격국의 시간별 구조 변화</h4>' +
    '<p>원국: '+escapeHtml(geju.baseline.label??'격국 미선정')+' · 원국 상태 '+escapeHtml(BASELINE_STATUS_KO[geju.baseline.status]??geju.baseline.status)+' · 격국용신 '+escapeHtml(ROUTE_STATE_KO[geju.baseline.useStatus]??geju.baseline.useStatus)+' · 시간 변화 <strong>'+escapeHtml(gejuLabels[geju.state]??geju.state)+'</strong></p>' +
    table(['핵심 경로','역할','원국 작용','시간별 변화','근거 위치'],geju.pathChanges.filter(p=>p.state!=='unchanged').map(p=>[temporalPathLabel(p.key),p.role,p.baselineActive?'작동':'조건부',gejuLabels[p.state]??EFFECT_STATE_KO[p.state]??p.state,p.rootIds.map(temporalRootLabel).join(' / ')||'직접 연결 미확인'])) +
    table(['상신 경로','원국 상태','시간별 상태','보조 경로','반대 경로'],geju.routes.map(r=>[r.action,ROUTE_STATE_KO[r.baselineState]??r.baselineState,ROUTE_STATE_KO[r.state]??r.state,r.supporting.map(p=>temporalPathLabel(p.key)).join(' / ')||'없음',r.opposing.map(p=>temporalPathLabel(p.key)).join(' / ')||'없음'])) +
    table(['새 파격 검토 관계','참여 위치','출처','판정'],geju.newBreakFactors.map(r=>[CONTACT_KO[r.kind]??r.kind,r.nodes.map(temporalNodeLabel).join(' / '),r.sourceRefs.join(' / '),'관계만 확인 · 파격 미확정'])) +
    table(['약화된 기존 파격 요인','시간 상태','해석'],geju.removedBreakFactors.map(r=>[temporalPathLabel(r.pathKey),EFFECT_STATE_KO[r.state]??r.state,r.reason])) +
    '<p>구응: '+escapeHtml(RESCUE_STATE_KO[geju.rescue.temporalState]??geju.rescue.temporalState)+' · 원국 격국의 성립 재판정 및 파격 확정은 수행하지 않았습니다.</p>' +
    '<h4>종격의 시간별 성립 조건</h4>' +
    '<p>원국: '+escapeHtml(jong.baseline.typeLabel??'종격 미선정')+' · 원국 상태 '+escapeHtml(BASELINE_STATUS_KO[jong.baseline.status]??jong.baseline.status)+' · 대상 '+escapeHtml(jong.baseline.targetElement??'미정')+' / '+escapeHtml(ROLE_KO[jong.baseline.targetRole??'']??jong.baseline.targetRole??'미정')+' · 시간 변화 <strong>'+escapeHtml(jongLabels[jong.state]??jong.state)+'</strong></p>' +
    table(['종격 목표 경로','위치','역할','원국 상태','시간별 근 변화','연결 근거'],jong.pathChanges.map(p=>[(POSITION_KO[p.slot]??p.slot)+' '+(p.channel==='stem'?'천간':'지지')+' '+(ROLE_KO[p.role]??p.role),POSITION_KO[p.slot]??p.slot,ROLE_KO[p.role]??p.role,PATH_STATE_KO[p.baselineState]??p.baselineState,jongLabels[p.state]??EFFECT_STATE_KO[p.state]??p.state,p.rootIds.map(temporalRootLabel).join(' / ')||'직접 근 연결 미확인'])) +
    table(['종격 목표를 돕는 새 통근','천간','오행','계절'],jong.targetSupportRoutes.map(r=>[temporalNodeLabel(r.layerId),r.stem,r.element,r.seasonalPhase])) +
    table(['종격 순수성을 흔드는 새 경로','역할','천간','오행','계절'],jong.counterRoutes.map(r=>[ROLE_KO[r.role]??r.role,r.stem,r.element,r.seasonalPhase])) +
    '<p>종하는 기세: '+escapeHtml(FORCE_STATE_KO[jong.targetForceState]??jong.targetForceState)+' · 순수성: '+escapeHtml(PURITY_STATE_KO[jong.purityState]??jong.purityState)+' · 일반 억부 재검토: '+escapeHtml(REVIEW_STATE_KO[jong.generalBalanceReview]??jong.generalBalanceReview)+' · 종격 재분류 금지 유지</p>' +
    table(['방법론 A','방법론 B','같은 실제 근','각 방법론의 방향'],effects.crossMethodDifferences.map(d=>[METHOD_LABELS[d.left],METHOD_LABELS[d.right],temporalRootLabel(d.rootId),(d.leftDirection==='favorable'?'유리':d.leftDirection==='unfavorable'?'불리':'반대 근거')+' / '+(d.rightDirection==='favorable'?'유리':d.rightDirection==='unfavorable'?'불리':'반대 근거')])) +
    '<p class="muted">동일 오행의 출현만으로 충돌을 판정하지 않습니다. 관계만 관찰된 형·해·파는 파격·종격 손상으로 승격하지 않습니다.</p>';
}
function fuyiEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['fuyiEffects'] | null): string {
  if(effects===null)return '<p class="muted">실제 운 기간이 겹치지 않아 억부의 시간별 조절 작용을 결합하지 않았습니다.</p>';
  const balanceLabels:Readonly<Record<string,string>>={
    toward_balance:'원국 억부 방향에 부합',away_from_balance:'기존 편중을 키우는 방향',
    mixed:'상호 상반',conditional:'조건부 방향 관찰',no_confirmed_change:'확인된 변화 없음',
    withheld:'판단 유보',not_assessable:'원국 방향 미확정',
  };
  const stateLabels:Readonly<Record<string,string>>={
    unchanged:'유지',strengthened:'강화',partially_strengthened:'부분 강화',
    weakened:'약화',limited:'제한',damaged:'손상',lost:'상실',rescued:'구응',
    opposed:'상반 작용',withheld:'판단 유보',
  };
  const causeLabels:Readonly<Record<string,string>>={
    resource_excess:'인성 과다',peer_excess:'비겁 과다',officer_pressure:'관살 압박',
    output_leakage:'식상 설기',wealth_expenditure:'재성 소모',
  };
  const roleLabels:Readonly<Record<string,string>>={
    peer:'비겁',resource:'인성',officer:'관살',output:'식상',wealth:'재성',
  };
  const kindLabels:Readonly<Record<string,string>>={
    cause:'원인 작용',cause_target:'원인 경로',regulation:'조절 작용',
    favorable:'유리 경로',conditional_favorable:'조건부 유리 경로',
    unfavorable:'불리 경로',conditional_unfavorable:'조건부 불리 경로',
  };
  const baselinePathLabels:Readonly<Record<string,string>>={
    effective:'유효',light:'약함',restricted:'제한',withheld:'판단 유보',
  };
  const seasonalLabels:Readonly<Record<string,string>>={旺:'왕',相:'상',休:'휴',囚:'수',死:'사'};
  const baseline=effects.baseline;
  return '<h4>억부용신의 시간별 조절 작용</h4>' +
    '<p>원국 억부: '+escapeHtml(baseline.direction==='strong'?'신강':baseline.direction==='weak'?'신약':'미확정')+
    ' · 원국 용신 상태 '+escapeHtml(baseline.status==='confirmed'?'확정':baseline.status==='conditional'?'조건부':'판단 유보')+
    ' · 시간별 균형 변화 <strong>'+escapeHtml(balanceLabels[effects.overallBalanceEffect]??effects.overallBalanceEffect)+'</strong></p>' +
    table(['작용 경로','기능','역할','원국 상태','시간별 변화','균형 방향','근거 위치'],effects.pathChanges.map(path=>[
      fuyiPathLabel(path.key),path.kinds.map(kind=>kindLabels[kind]??kind).join(' / '),roleLabels[path.role]??path.role,
      baselinePathLabels[path.baselineState]??path.baselineState,stateLabels[path.state]??path.state,
      balanceLabels[path.balanceEffect]??path.balanceEffect,
      path.rootIds.map(temporalRootLabel).join(' / ')||'실제 근 연결 미확인',
    ])) +
    table(['원인','조절 작용','조절 위치','원국 확정도','시간별 상태','원인 변화','조절 방향'],effects.regulationRoutes.map(route=>[
      causeLabels[route.cause]??route.cause,route.action,fuyiPathLabel(route.path.key),
      route.baselineStatus==='confirmed'?'확정':route.baselineStatus==='conditional'?'조건부':'유보',
      stateLabels[route.state]??route.state,
      stateLabels[route.causeState]??route.causeState,
      balanceLabels[route.balanceEffect]??route.balanceEffect,
    ])) +
    table(['새 시간 경로','천간','오행','십성 역할','계절','기능','균형 방향','판정'],effects.newActions.map(route=>[
      temporalNodeLabel(route.layerId),route.stem,route.element,roleLabels[route.role]??route.role,
      seasonalLabels[route.seasonalPhase]??route.seasonalPhase,route.kind==='new_pressure_path'?'새 편중 경로':route.kind==='new_adjustment_path'?'새 조절 경로':'분류 유보',
      balanceLabels[route.balanceEffect]??route.balanceEffect,'조건부 후보 · 용신 재선정 아님',
    ])) +
    table(['방법론 A','방법론 B','같은 실제 근','억부 방향','상대 방향','작용 변화'],effects.methodDifferences.map(item=>[
      METHOD_LABELS[item.left],METHOD_LABELS[item.right],temporalRootLabel(item.rootId),
      item.leftDirection==='favorable'?'유리':item.leftDirection==='unfavorable'?'불리':'기타',
      item.rightDirection==='favorable'?'유리':item.rightDirection==='unfavorable'?'불리':'기타',
      stateLabels[item.state]??item.state,
    ])) +
    '<p>원국 억부용신·신강약 재판정: 수행하지 않음 · 신규 억부용신 지정: 수행하지 않음 · 원국 Claim 보존: '+escapeHtml(baseline.claimId)+'</p>' +
    (effects.holds.length?'<p>유보 사항: '+effects.holds.map(escapeHtml).join(' · ')+'</p>':'');
}

function tiaohouEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['tiaohouEffects'] | null): string {
  if(effects===null)return '<p class="muted">실제 기간 중첩 없음: 조후의 시간별 작용을 결합하지 않았습니다.</p>';
  const stateLabels:Readonly<Record<string,string>>={maintained:'기존 조후 작용 유지',improved:'조후 개선 후보',worsened:'조후 악화 후보',partially_improved:'부분 개선',partially_worsened:'부분 악화',mixed:'개선·악화 공존',conditional:'조건부 작용',withheld:'판단 유보'};
  const routeLabels:Readonly<Record<string,string>>={direct:'직접 조후 경로',supporting:'보조 조후 경로',blocker:'방해·제한 경로',day_master_contribution:'일간 기후 기여'};
  const effectLabels:Readonly<Record<string,string>>={toward_need:'조후 요구에 부합하는 방향',away_from_need:'조후 요구에서 멀어지는 방향',mixed:'상반 작용',no_confirmed_change:'확인된 변화 없음',conditional:'조건부',withheld:'판단 유보',context_only:'기후 맥락만 기록'};
  const needLabels:Readonly<Record<string,string>>={warmth:'온난',cooling:'냉각',moisture:'보습',drying:'조습',water_regulation:'수기 조절'};
  const pathLabels:Readonly<Record<string,string>>={unchanged:'변화 미확인',maintained:'유지',strengthened:'강화',partially_strengthened:'부분 강화',weakened:'약화',limited:'제한',damaged:'손상',lost:'상실',rescued:'구응',opposed:'상반 작용',withheld:'판단 유보'};
  const temperatureLabels:Readonly<Record<string,string>>={cold:'한랭',cool:'서늘',mild:'온화',warm:'따뜻',hot:'고온'};
  const moistureLabels:Readonly<Record<string,string>>={damp:'습',balanced:'중간',dry:'조'};
  const shiftLabels:Readonly<Record<string,string>>={warmer:'온난화',colder:'한기 강화',drier:'건조화',damper:'습윤화',unchanged:'변화 없음',withheld:'비교 유보'};
  const axisLabels:Readonly<Record<string,string>>={coldness:'한기',warmth:'온기',dryness:'건조',dampness:'습기'};
  const axisStateLabels:Readonly<Record<string,string>>={strengthened:'강화',weakened:'완화',unchanged:'변화 없음',withheld:'비교 유보'};
  const axisLevelLabels:Readonly<Record<string,string>>={low:'낮음',moderate:'중간',high:'높음',withheld:'비교 유보'};
  const alignmentLabels:Readonly<Record<string,string>>={toward_need:'기존 조후 요구에 가까워짐',away_from_need:'기존 조후 요구에서 멀어짐',mixed:'요구별 방향 상반',unchanged:'변화 없음',conditional:'조건부',withheld:'판단 유보'};
  const seasonal=effects.seasonalBackground;
  const baselineClimate=seasonal.baseline?.climate;
  const temporal=seasonal.temporal;
  return '<h4>조후용신의 시간별 기후 작용</h4>' +
    '<p>원국 조후: '+escapeHtml(effects.baseline.status)+' · 원국 월령 '+escapeHtml(effects.baseline.monthBranch??'미확정')+' · 시간별 변화 <strong>'+escapeHtml(stateLabels[effects.state]??effects.state)+'</strong></p>' +
    '<p>기존 조후용신 경로: '+escapeHtml(stateLabels[effects.existingYongshinEffect]??effects.existingYongshinEffect)+' · 원국 요구 재판정: 수행하지 않음 · 원국 조후 Claim 보존: '+escapeHtml(effects.baseline.claimId)+'</p>' +
    '<p>계절 배경: 원국 '+escapeHtml(seasonal.baseline?.monthBranch??'미확정')+' ('+escapeHtml(baselineClimate?temperatureLabels[baselineClimate.temperature]+'/'+moistureLabels[baselineClimate.moisture]:'미확정')+') → 시간 월령 '+escapeHtml(temporal?.monthBranch??'미제공')+' · '+escapeHtml(shiftLabels[seasonal.temperatureShift]??seasonal.temperatureShift)+' / '+escapeHtml(shiftLabels[seasonal.moistureShift]??seasonal.moistureShift)+' · 기존 요구와의 관계 '+escapeHtml(alignmentLabels[seasonal.needAlignment]??seasonal.needAlignment)+'</p>' +
    table(['기후 축','원국 강도','해당 월령 강도','독립 변화'],[
      [axisLabels.coldness,axisLevelLabels[seasonal.axisLevels.baseline.coldness],axisLevelLabels[seasonal.axisLevels.temporal.coldness],axisStateLabels[seasonal.axisChanges.coldness]],
      [axisLabels.warmth,axisLevelLabels[seasonal.axisLevels.baseline.warmth],axisLevelLabels[seasonal.axisLevels.temporal.warmth],axisStateLabels[seasonal.axisChanges.warmth]],
      [axisLabels.dryness,axisLevelLabels[seasonal.axisLevels.baseline.dryness],axisLevelLabels[seasonal.axisLevels.temporal.dryness],axisStateLabels[seasonal.axisChanges.dryness]],
      [axisLabels.dampness,axisLevelLabels[seasonal.axisLevels.baseline.dampness],axisLevelLabels[seasonal.axisLevels.temporal.dampness],axisStateLabels[seasonal.axisChanges.dampness]],
    ]) +
    table(['조후 요구','원국 상태','시간 계절 배경'],seasonal.needDetails.map(item=>[needLabels[item.need]??item.need, item.baselineState, alignmentLabels[item.alignment]??item.alignment])) +
    table(['기존 조후 경로','요구','위치·글자','원국 상태','시간별 상태','작용 방향','연결 근'],effects.pathChanges.map(path=>[
      routeLabels[path.kind]??path.kind,needLabels[path.need]??path.need,(POSITION_KO[path.position]??path.position)+' '+(path.component==='stem'?'천간':'지장간')+' '+path.stem,
      PATH_STATE_KO[path.baselineState]??path.baselineState,pathLabels[path.state]??path.state,effectLabels[path.effect]??path.effect,path.rootIds.map(temporalRootLabel).join(' / ')||'근 연결 미확인',
    ])) +
    table(['새 조후 보완 후보','천간','오행','요구','계절 단계','통근·독립성','판정'],effects.newRoutes.map(route=>[
      temporalNodeLabel(route.layerId),route.stem,route.element,needLabels[route.need]??route.need,route.seasonalPhase??'미확정',
      (route.rooted?'통근':'무근')+' / '+(route.independent?'독립':'관계 접촉'),route.state==='formed'?'새 경로 형성 후보':'조건부 후보',
    ])) +
    table(['손상·제한된 기존 보완 경로','위치','글자','변화','근거'],effects.supportPathDamage.map(path=>[
      path.key,path.stem,pathLabels[path.state]??path.state,path.rootIds.map(temporalRootLabel).join(' / ')||'근 연결 미확인',path.relationIds.join(' / ')||'직접 관계 미확인',
    ])) +
    table(['조후와 다른 방법론','동일 경로','공통 실제 근','조후 방향','상대 방향','작용'],effects.methodDifferences.map(item=>[
      METHOD_LABELS[item.right]??item.right,item.key,temporalRootLabel(item.rootId),item.leftDirection,item.rightDirection,pathLabels[item.state]??item.state,
    ])) +
    '<p>적용 구간: '+escapeHtml(effects.periods.map(period=>(period.layer==='dayun'?'대운':period.layer==='annual'?'세운':'월운')+' '+(period.startLocalDateTime??'미확정')+' ~ '+(period.endExclusiveLocalDateTime??'미확정')).join(' · '))+'</p>' +
    '<p class="muted">계절 배경 변화와 실제 통근·투출 경로는 별도로 판정합니다. 같은 오행이라는 이유만으로 충돌을 확정하지 않으며, 원국 조후용신·우선순위·Claim은 변경하지 않습니다.</p>' +
    (effects.holds.length?'<p>유보 사항: '+effects.holds.map(escapeHtml).join(' · ')+'</p>':'');
}
function bingyakEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['bingyakEffects'] | null): string {
  if(effects===null)return '<p class="muted">실제 기간 중첩 없음: 병약 시간 작용을 결합하지 않았습니다.</p>';
  const baselineLabels:Readonly<Record<string,string>>={
    no_disease_observed:'원국 병 미확인',disease_uncertain:'원국 병 조건부',medicine_missing:'원국 약 경로 미확인',
    medicine_constrained:'원국 약 제한',partially_resolved:'일부 병 해소',resolved:'원국 병·약 관계 확인',
    overcorrected:'과잉 제거 위험',complex:'복합 병약 관계',withheld:'판단 유보',
  };
  const diseaseLabels:Readonly<Record<string,string>>={
    maintained:'기존 병 유지',strengthened:'병 강화',weakened:'병 약화',limited:'병 작용 제한',
    removed_candidate:'일시적 제거 후보',mixed:'강화·약화 공존',withheld:'판단 유보',
  };
  const trendLabels:Readonly<Record<string,string>>={
    none:'방향 변화 후보 없음',reintensification_candidate:'후속 운에서 재강화 후보',
    temporary_relief_candidate:'월운의 일시 완화 후보',mixed_temporal_candidates:'운별 방향 상반',
    withheld:'운별 비교 유보',
  };
  const medicineLabels:Readonly<Record<string,string>>={
    maintained:'기존 효력 유지',strengthened:'약의 효력 강화',weakened:'약의 작용 약화',
    limited:'약의 작용 제한',damaged:'약의 작용 손상',lost:'약의 효력 상실',
    new_route_candidate:'새 약 경로 후보',overcorrection_candidate:'과잉 제거 후보',withheld:'판단 유보',
  };
  const rescueLabels:Readonly<Record<string,string>>={
    maintained:'기존 구응 유지',strengthened:'구응 강화',limited:'구응 제한',damaged:'구응 손상',
    formed_candidate:'새 구응 경로 후보',extinguished_candidate:'구응 경로 소멸 후보',withheld:'판단 유보',
  };
  const trendText=(value:string)=>trendLabels[value]??value;
  const pathState=(value:string)=>PATH_STATE_KO[value]??value;
  const influenceLabels:Readonly<Record<string,string>>={
    source_supported:'병의 근원 생조·강화',source_drained:'병의 근원 설기',source_controlled:'병의 근원 제어',
    target_supported:'병의 대상 생조',target_drained:'병의 대상 설기',target_controlled:'병의 대상 제어',
  };
  return '<h4>병약용신의 시간별 병·약·구응 작용</h4>' +
    '<p>원국 병약: '+escapeHtml(baselineLabels[effects.baseline.status]??effects.baseline.status)+
    ' · 원국 병 '+effects.baseline.diseaseIds.length+'건 · 원국 약 '+effects.baseline.medicineIds.length+'건'+
    ' · 시간별 병 변화 <strong>'+escapeHtml(diseaseLabels[effects.summary.diseaseStateChange]??effects.summary.diseaseStateChange)+'</strong>'+
    ' · 시간별 구응 변화 <strong>'+escapeHtml(rescueLabels[effects.summary.rescueStateChange]??effects.summary.rescueStateChange)+'</strong></p>' +
    table(['원국 병','원인 → 대상','원국 상태','시간별 실제 변화','운별 방향 후보','근거 경로'],effects.diseaseEffects.map(d=>[
      d.kind,d.sourceElement+' → '+d.targetElement,baselineLabels[d.baselineState]??d.baselineState,
      diseaseLabels[d.state]??d.state,trendText(d.trend),
      [...d.sourcePathEffects.map(p=>'원인 '+temporalPathLabel(p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+p.stem)+' '+pathState(p.state)),
       ...d.targetPathEffects.map(p=>'대상 '+temporalPathLabel(p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+p.stem)+' '+pathState(p.state)),
       ...d.blockerPathEffects.map(p=>'차단 '+temporalPathLabel(p.slot+':'+(p.channel==='visible_stem'?'stem':'branch')+':'+p.stem)+' '+pathState(p.state))].join(' / ')||'근거 경로 미확인',
    ])) +
    table(['병의 시간 오행 영향','운 구간','오행','관계','후보 방향','판정 근거'],effects.diseaseEffects.flatMap(d=>d.temporalInfluences.map(i=>[
      d.diseaseId,i.layerId,i.element,i.influences.map(v=>influenceLabels[v]??v).join(' / '),
      i.direction==='strengthening_candidate'?'병 강화 후보':i.direction==='weakening_candidate'?'병 약화 후보':'복합 후보',
      i.evidence.slice(-2).join(' / '),
    ]))) +
    table(['기존 약','약의 기능','원국 상태','시간별 변화','새 지원 경로','제한 경로','부작용 병'],effects.medicineEffects.map(m=>[
      m.action+' · '+m.element,m.action,m.baselineState,medicineLabels[m.state]??m.state,
      m.temporalSupportPathIds.join(' / ')||'없음',m.temporalConstraintPathIds.join(' / ')||'없음',
      m.sideEffectDiseaseIds.join(' / ')||'없음',
    ])) +
    table(['기존 병','구응 변화','기존 약 경로','새 경로 후보','부작용 연결'],effects.rescueEffects.map(r=>[
      r.diseaseId,rescueLabels[r.state]??r.state,r.baselineMedicineIds.join(' / ')||'없음',
      r.newRouteCandidateIds.join(' / ')||'없음',r.sideEffectDiseaseIds.join(' / ')||'없음',
    ])) +
    table(['신규 병 후보','운 구간','원인 오행','대상 경로','대상 오행','확정 여부','약 후보'],effects.newDiseaseCandidates.map(d=>[
      d.id,d.sourceLayerId,d.sourceElement,d.targetPathId,d.targetElement,
      '조건부 후보 · 원국 병 Claim 불변',
      d.medicineCandidates.map(m=>m.action+' '+m.element+' ('+m.state+')').join(' / ')||'미확인',
    ])) +
    table(['신규 약 후보','대응 병','약의 작용','오행','시간 경로','연결 위치','판정'],effects.newMedicineCandidates.map(m=>[
      m.id,m.diseaseIds.join(' / '),m.action,m.element,m.temporalPathIds.join(' / ')||'없음',
      m.connectedNatalSlots.map(slot=>POSITION_KO[slot]??slot).join(' / ')||'연결 미확인',
      m.state==='formed_candidate'?'형성 후보':'조건부 후보',
    ])) +
    table(['병약과 비교 방법론','원국 관계','시간별 관계','동일 경로','근거'],effects.methodRelationships.map(m=>[
      METHOD_LABELS[m.otherMethod]??m.otherMethod,m.baselineRelation,
      m.temporalRelation==='actual_opposition'?'동일 경로 실제 상반':m.temporalRelation==='common_direction'?'공통 방향':
        m.temporalRelation==='complementary_observation'?'상호 보완 관찰':m.temporalRelation==='conditional_coexistence'?'조건부 양립':
          m.temporalRelation==='withheld'?'판단 유보':'직접 관계 미확인',
      m.matchedPathKeys.join(' / ')||'없음',m.evidence.join(' / ')||'동일 오행만으로 충돌 판정하지 않음',
    ])) +
    table(['부작용·과잉 제거','대상 약','위험 설명','근거'],effects.postResolutionRisks.map(r=>[
      r.state==='baseline_risk'?'원국 기존 위험':r.state==='temporal_overcorrection_candidate'?'시간 과잉 제거 후보':'다른 병의 부작용 후보',
      r.medicineId??'기존 원국 위험',r.explanation,r.evidence.join(' / '),
    ])) +
    '<p>원국 Claim: '+escapeHtml(effects.baseline.claimId)+' · 시간별 Claim: '+escapeHtml(effects.claim.claimId)+
    ' · 원국 병·약·구응 변경: 금지 · 용신 재선정: 금지 · 상품 발급: HOLD</p>' +
    (effects.holds.length?'<p>판단 유보: '+effects.holds.map(escapeHtml).join(' · ')+'</p>':'');
}

function tongguanEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['tongguanEffects'] | null): string {
  if(effects===null)return '<p class="muted">실제 기간 중첩 없음: 통관 시간 작용 미판정</p>';
  const labels:Readonly<Record<string,string>>={
    maintained:'유지',strengthened:'강화',weakened:'약화',limited:'제한',damaged:'손상',collapse_candidate:'기존 성립 경로 붕괴 후보',recovery_candidate:'회복 후보',
    withheld:'판단 유보',relief_candidate:'대립 완화 후보',pressure_change_candidate:'대립 압력 변화 후보',
    established:'성립',confirmed:'확인',conditional:'조건부',candidate_found:'후보 발견',partial:'부분 성립',restricted:'제한',
    not_required:'필요 미확인',failed:'실패',side_effect:'부수 작용',effective:'유효',hidden_only:'지장간',presence_only:'존재만 확인',
    rooted_season_supported:'독립 통근·계절 지원 확인',rooted_unconfirmed:'통근 후보',unrooted:'해당 운 자체 통근 미확인',
    formed_candidate:'생조 경로 형성 후보',conditional_candidate:'조건부 후보',parallel_route_preserved:'다른 기존 경로 보존',
    conditional_new_route:'새 보완 경로 후보',not_confirmed:'보완 미확인',actual_opposition:'실제 상반 후보',common_direction:'공통 방향',complementary:'상호 보완',conditional_coexistence:'조건부 양립',local_path_evidence:'국소 작용 근거',same_element:'동일 오행',resource_support:'생조 후보',control_pressure:'극제 후보',drain_candidate:'설기 후보',
  };
    const extraLabels:Readonly<Record<string,string>>={
    available:'국소 통근 가능',parallel_compensation:'다른 근 보완(원래 근 복구 아님)',no_root:'동일 글자 통근 없음',
    natal:'원국',own_temporal:'동일 운',cross_temporal:'다른 운',rooted_chain_candidate:'양단 연결·통근 후보 확인',
    root_available_chain_conditional:'통근 가능·통관 연결 조건부',connection_withheld:'연결 근거 유보',
    side_effect_candidate:'부작용 후보',secondary_influence_candidate:'부수 생조·설기 후보',local_constraint_observed:'국소 제한 관찰',
    overconcentration_candidate:'과집중 위험 후보',generation_support:'생조 후보',
    source_pressure_relief_candidate:'대립 원인 약화 후보(통관 인과 미확정)',mediation_relief_not_established:'통관에 의한 실제 완화 미확정',
    increase:'기능 강화',decrease:'기능 제한',favorable:'유리 경로',unfavorable:'불리 경로',counterevidence:'반대 근거',
  };
  const ko=(v:string)=>labels[v]??extraLabels[v]??v;
  return '<h4>통관용신의 시간별 실제 경로 작용</h4>'+
    '<p>원국 통관: '+escapeHtml(ko(effects.baseline.status))+' · 통관 필요성: '+escapeHtml(ko(effects.baseline.needStatus))+'</p>'+
    table(['원국 대립','중간 오행','원국 대립 상태','필요성 변화','기존 경로 변화','전체 연결 작용','판정 범위','보완','대립 완화'],effects.oppositionEffects.map(o=>[
      o.sourceElement+' → '+o.targetElement,o.mediatorElement,ko(o.baselineState),ko(o.needChange),ko(o.state),ko(o.chainEffect),ko(o.chainCertainty),ko(o.compensation),ko(o.reliefAssessment)]))+
    table(['원국 상극 및 통관 경로 근거','기존 중간 경로','원국 상태','시간별 변화','연결 작용','판정 범위','근거·조건'],effects.oppositionEffects.flatMap(o=>o.candidates.map(c=>[
      o.sourceElement+' → '+o.mediatorElement+' → '+o.targetElement,c.pathId,ko(c.baselineState),ko(c.state),ko(c.chainEffect),ko(c.chainCertainty),
      [...o.evidence,...c.evidence,...c.conditions,...c.layerInfluences.map(i=>i.layerId+' '+ko(i.direction)+' (조건부)')].join(' / ')])))+
    table(['시간 중간 경로','오행','작용 상태','원국 월령','월운 계절 관찰','통근 위치 후보','합충 접촉'],effects.temporalPaths.map(p=>[
      p.periodKey+' '+p.stem,p.element,ko(p.state),p.seasonalPhase??'유보',p.periodSeasonalPhase??'해당 없음',p.rootLayerIds.join(' / ')||'없음',p.relationIds.join(' / ')||'없음']))+
    '<h5>시간 계층 사이의 실제 통근 효력</h5>'+
    '<p>동일 글자 지장간과 독립 기능 근거를 구분합니다. 공통 기간 밖으로 효력을 소급하지 않습니다.</p>'+
    table(['시간 천간','통근 종합','기존 근의 보완','사용 가능 근'],effects.rootLinks.links.map(r=>[
      r.stemPeriodKey+' '+r.stem,ko(r.state),r.parallelCompensation?'다른 근 보완':'별도 보완 미확인',r.availableRootIds.join(' / ')||'없음']))+
    table(['천간 기간','근 위치·기간','통근 범위','국소 효력','원국 월령','판정 근거'],effects.rootLinks.links.flatMap(r=>r.roots.map(x=>[
      x.stemPeriodKey+' '+x.stem,x.rootScope==='natal'?(POSITION_KO[x.rootSlot]??x.rootSlot):x.rootPeriodKey,ko(x.rootScope),ko(x.state),x.phase??'유보',x.evidence.join(' / ')])))+
    table(['신규 통관 후보','대립','판정','통근과 연결','연결 위치','성립 조건'],effects.oppositionEffects.flatMap(o=>o.newCandidates.map(c=>[
      c.pathId,o.sourceElement+' → '+o.mediatorElement+' → '+o.targetElement,ko(c.state),ko(c.connectionAssessment),c.anchorSlots.map(s=>POSITION_KO[s]??s).join(' / ')||'미확인',c.evidence.join(' / ')])))+
    table(['새 대립 후보','중간 오행','판정','근거'],effects.newOppositionCandidates.map(c=>[
      c.sourceElement+' → '+c.targetElement,c.mediatorElement,ko(c.state),c.evidence.join(' / ')]))+
    table(['다른 운 사이의 새 대립 후보','중간 오행','판정','근거'],effects.crossTemporalOppositionCandidates.map(c=>[
      c.sourceElement+' → '+c.targetElement,c.mediatorElement,ko(c.state),c.evidence.join(' / ')]))+
    table(['방법론','동일 작용 경로','관계'],effects.methodRelationships.map(r=>[
      (METHOD_LABELS[r.left]??r.left)+' / '+(METHOD_LABELS[r.right]??r.right),r.pathKey,ko(r.relation)]))+
    table(['방법론 실제 관계 상세','통관 경로','다른 방법론 경로','판정','근거'],effects.methodRelationships.flatMap(r=>r.matchedEffects.map(m=>[
      METHOD_LABELS[m.otherMethod]??m.otherMethod,m.tongguanPathId,m.pathKey,ko(m.relation),
      [...m.tongguanEvidence,...m.otherEvidence.flatMap(e=>e.evidence),...m.evidence].join(' / ')])))+
    table(['시간 경로의 다른 방법론 작용','통관 경로','다른 방법론 역할','판정','근거'],effects.methodRelationships.flatMap(r=>r.linkedTemporalEffects.map(m=>[
      METHOD_LABELS[r.right]??r.right,m.tongguanPathId,m.role,ko(m.relation),m.evidence.join(' / ')])))+
    '<h5>신규 통관에 따른 부작용 후보</h5>'+
    table(['통관 경로','영향 대상','작용 방향','판정','다른 방법론 근거'],effects.newSideEffects.map(r=>[
      r.mediatorPathId,r.targetKey,ko(r.influence),ko(r.state),
      [...r.affectedMethods.map(m=>(METHOD_LABELS[m.method]??m.method)+' '+m.role+' '+(m.observedLocalChange?'국소 변화 확인':'조건부 영향')),
        ...r.linkedBingyakDiseaseIds,...r.linkedBingyakMedicineIds,...r.otherTongguanOppositionIds,...r.evidence].join(' / ')]))+
    table(['과집중 위험 후보','관련 경로','판정 근거'],effects.overconcentrationCandidates.map(r=>[
      ko(r.state),r.mediatorPathId,r.evidence.join(' / ')]))+
    table(['원국 부수 작용','관련 경로','근거'],effects.baselineSideEffects.map(r=>[r.kind,r.mediatorPathId,r.explanation]))+
    table(['시간별 부수 작용 관찰','중간 경로 변화','다른 대상 경로 변화','근거'],effects.sideEffectObservations.map(r=>[
      ko(r.state),r.mediator?ko(r.mediator.state):'미확인',r.affected?ko(r.affected.state):'미확인',r.evidence.join(' / ')]))+
    '<p>원국 Claim: '+escapeHtml(effects.baseline.claimId)+' · 시간별 Claim: '+escapeHtml(effects.claim.claimId)+' · 상품 발급: HOLD</p>'+
    '<p>판단 유보: '+effects.holds.map(escapeHtml).join(' · ')+'</p>';
}


const FINAL_RELATION_LABELS:Readonly<Record<string,string>>={
  common_direction:'공통 작용',complementary:'상호 보완',conditional_coexistence:'조건부 양립',actual_opposition:'실제 상반',withheld:'판단 유보',
  confirmed:'국소 근거 확인',conditional:'조건부',maintained:'유지',unchanged:'변화 미확인',strengthened:'강화',
  weakened:'약화',limited:'제한',damaged:'손상',lost:'소멸',rescued:'구응',partially_strengthened:'부분 강화',
  formed:'신규 경로 확인',formed_candidate:'신규 형성 후보',conditional_candidate:'조건부 후보',unknown:'방향 미확정',
  not_applicable:'해당 없음',no_confirmed_change:'확정 변화 없음',path_changed:'경로 변화',conditional_baseline:'원국 조건부',
  partial_actual_effects:'국소 실제 작용 확인·종합 유보',conditional_or_withheld:'조건부 또는 판단 유보',actual_opposition_unresolved:'실제 상반·우선 관계 유보',
  supports:'해당 방법론의 목적 지원',constrains:'해당 방법론의 목적 제한',increase:'기능 강화',decrease:'기능 약화',maintain:'유지',
  unavailable:'구간 판정 없음',candidate_only:'후보만 확인',mixed:'복합 변화',improved:'개선',worsened:'악화',
  partially_improved:'부분 개선',partially_worsened:'부분 악화',recovery_candidate:'회복 후보',
  collapse_candidate:'기존 경로 붕괴 후보',break_candidate:'파격 후보',rescue_candidate:'구응 후보',target_weakened:'목표 기세 약화',
  purity_compromised:'순수성 제한 후보',extinguished_candidate:'구응 소멸 후보',secondary_influence_candidate:'부수 작용 후보',
  side_effect_candidate:'부작용 후보',local_constraint_observed:'국소 제한 확인',overconcentration_candidate:'과집중 위험 후보',
  root_effect_unsettled:'통근 효력 미확정',relation_effect_unsettled:'합충형파해 기능 미확정',period_not_comparable:'시간 구간 비교 불가',
  actual_evidence_unavailable:'실제 작용 근거 부족',method_withheld:'개별 방법론 유보',method_conditions:'개별 방법론 성립·제한 조건',
  stem_settlement_unavailable:'천간 기능 결산 부족',seasonal_context_partial:'계절·월령 자료 제한',
  rescue_conditions_unconfirmed:'구응 조건 미확정',insufficient_actual_evidence:'확정 작용 근거 부족',
  pattern_rescue_condition:'격국 구응 조건',pattern_transition_candidate:'격국 변화 후보',structural_contact_candidate:'구조 접촉 후보',
  regulation_condition:'억부 조절 조건',climate_support_condition:'조후 경로 제한',new_disease_candidate:'새 병 후보',
  medicine_side_effect:'약의 부작용',rescue_condition:'병약 구응 조건',mediation_chain_condition:'통관 연결 조건',
  mediation_side_effect:'통관 부작용',mediator_concentration:'중간 오행 과집중',unresolved_new_mediation:'신규 통관 조건 미충족',
  target_purity_constraint:'종격 순수성 제한',target_force_condition:'종격 목표 기세 조건',
};
function finalKo(v:string):string{return v.split('/').map(x=>FINAL_RELATION_LABELS[x]??x).join(' / ');}
function finalIntegrationHtml(f:ExpertTemporalLayerAssessmentV1['finalIntegration']):string{
  const byId=new Map(f.actions.map(a=>[a.id,a]));
  const pair=(a:string,b:string)=>(METHOD_LABELS[a]??a)+' / '+(METHOD_LABELS[b]??b);
  const range=f.scope.interval.status==='overlap'?f.scope.interval.start+' ~ '+f.scope.interval.endExclusive:'중첩 또는 경계 미확정';
  const actual=f.actions.filter(a=>a.certainty==='confirmed'&&a.direction!=='maintain'&&a.direction!=='unknown');
  return '<details class="panel" open><summary><strong>여섯 방법론 시간별 최종 통합 판정</strong></summary>'+
    '<p>적용 구간: '+escapeHtml(range)+' · '+escapeHtml(finalKo(f.status))+' · 원국 변경 및 단일 길흉·용신 확정 없음</p>'+
    table(['방법론','독립 시간 판정','시간 Claim'],f.methodJudgments.map(m=>[METHOD_LABELS[m.method]??m.method,finalKo(m.state),m.temporalClaimId??'해당 구간 근거 없음']))+
    '<h4>확인된 공통 작용 (동일 기능은 한 번만 관측)</h4>'+
    table(['작용 대상','실제 근거','방법론','방향'],f.commonGroups.map(g=>[temporalPathLabel(g.targetKey),g.eventKey,g.methods.map(m=>METHOD_LABELS[m]??m).join(' / '),finalKo(g.purpose)]))+
    '<h4>공통 작용 · 상호 보완 · 조건부 양립 · 실제 상반</h4>'+
    table(['방법론 쌍','직접 관계','확인된 경로'],f.pairSummaries.map(r=>[pair(r.left,r.right),r.categories.map(finalKo).join(' / '),r.relationIds.length?r.relationIds.length+'건':r.reason]))+
    table(['관계','방법론','작용 대상','근·결산·시간 출처','성립 조건 및 근거'],f.relations.map(r=>[
      finalKo(r.relation),pair(r.left,r.right),r.targetKeys.map(temporalPathLabel).join(' / '),
      [...r.rootIds,...r.settlementIds,...r.sourceLayerIds].join(' / ')||'독립 대상 비교',
      [...r.evidence,...r.conditions].join(' / ')]))+
    '<h4>확인된 국소 기능 변화</h4>'+
    table(['방법론','작용 경로','상태','해당 목적','실제 근거'],actual.map(a=>[
      METHOD_LABELS[a.method]??a.method,temporalPathLabel(a.targetKey),finalKo(a.state),finalKo(a.purpose),
      [...a.eventKeys,...a.evidence].join(' / ')]))+
    '<h4>신규 경로·부작용 및 제한 조건</h4>'+
    table(['방법론','작용 대상','신규 경로 상태','조건'],f.actions.filter(a=>['formed','formed_candidate','conditional_candidate'].includes(a.state)&&a.certainty!=='withheld').map(a=>[
      METHOD_LABELS[a.method]??a.method,temporalPathLabel(a.targetKey),finalKo(a.state),[...a.conditions,...a.limits].join(' / ')]))+
    table(['방법론','제약·위험','대상','상태','조건·근거'],f.constraints.map(c=>[
      METHOD_LABELS[c.method]??c.method,finalKo(c.kind),c.targetKeys.join(' / '),finalKo(c.state),[...c.evidence,...c.conditions].join(' / ')]))+
    '<h4>판단 유보 및 의존 관계</h4>'+
    table(['유보 원인','방법론','판정 근거'],f.holds.map(h=>[finalKo(h.code),h.method?METHOD_LABELS[h.method]??h.method:'통합',h.evidence.join(' / ')]))+
    table(['선행 검토 대상','기존 연결','판정 근거'],f.dependencies.filter(d=>byId.get(d.actionId)?.certainty!=='withheld').map(d=>[
      temporalPathLabel(d.targetKey),d.requiresReviewOf.map(temporalPathLabel).join(' / '),d.conditions.join(' / ')||'기존 개별 경로의 조건 검토']))+
    '<p class="muted">통합 Claim: '+escapeHtml(f.claim.claimId)+' · 독립 Claim과 Evidence를 참조하며 우선순위는 자동 결정하지 않습니다. 상품 발급 HOLD.</p></details>';
}
function actualEffectsHtml(effects: ExpertTemporalLayerAssessmentV1['actualEffects'] | null, patternEffects: ExpertTemporalLayerAssessmentV1['patternEffects'] | null, fuyiEffects: ExpertTemporalLayerAssessmentV1['fuyiEffects'] | null, tiaohouEffects: ExpertTemporalLayerAssessmentV1['tiaohouEffects'] | null, bingyakEffects: ExpertTemporalLayerAssessmentV1['bingyakEffects'] | null, tongguanEffects: ExpertTemporalLayerAssessmentV1['tongguanEffects'] | null): string {
  if(effects===null)return '<p class="muted">실제 기간 중첩 없음 또는 경계 확인 불가: 종합 작용 미판정</p>'+patternEffectsHtml(patternEffects)+fuyiEffectsHtml(fuyiEffects)+tiaohouEffectsHtml(tiaohouEffects)+bingyakEffectsHtml(bingyakEffects)+tongguanEffectsHtml(tongguanEffects);
  return '<h4>시간별 실제 작용 변화(연구용)</h4>' +
    '<p>관계 성립과 기능 변화는 별개입니다. 형·해·파 자체의 손상 효과는 확정하지 않습니다.</p>' +
    table(['관계','참여 위치·운 식별자','판정'],effects.contacts.map(c=>[CONTACT_KO[c.kind]??c.kind,c.nodes.map(temporalNodeLabel).join(' / '),'관계 확인 · 독립 효과 미확정'])) +
    table(['원국 위치','지장간','계절','변화','이유','보완 경로'],effects.roots.map(r=>[
      POSITION_KO[r.slot]??r.slot,r.stem,r.seasonalPhase??'미확정',EFFECT_STATE_KO[r.state]??r.state,EFFECT_REASON_KO[r.reason]??r.reason,
      [...r.independentRootSlots.map(s=>POSITION_KO[s]??s),...r.independentResourceSlots.map(s=>'생조 '+(POSITION_KO[s]??s)),...r.supportLayerIds].join(' / ')||'확인되지 않음',
    ])) +
    table(['새 통근 지원 경로','천간','오행','계절'],effects.newRootRoutes.map(r=>[r.layerId,r.stem,r.element,r.seasonalPhase])) +
    '<p>일간 독립 지원·극제 경로: '+escapeHtml(effects.dayMasterRoutes.map(r=>r.stem+' '+({peer:'비겁',resource:'인성',officer:'관성',other:'기타'}[r.role]??r.role)).join(' · ')||'없음')+
    ' · 종격 목표 기세 지원 경로 '+effects.followSupport.length+'건, 독립 생조 반대 경로 '+effects.followCounter.length+'건 (종격 자체 재판정 아님)</p>' +
    table(['조후 요구','기존 상태','직접 보완 후보','보조 후보'],effects.climateNeeds.map(n=>[n.need,n.baselineState,n.directRoutes.map(r=>r.stem+' '+r.layerId).join(' / ')||'없음',n.supportingRoutes.map(r=>r.stem+' '+r.layerId).join(' / ')||'없음'])) +
    table(['통관 대립','기존 상태','중간 오행','새 연결 후보(조건부)'],effects.mediationRoutes.map(r=>[r.sourceElement+' → '+r.targetElement,r.baselineState,r.mediatorElement,r.rootedCandidates.map(c=>c.stem+' '+c.layerId).join(' / ')||'없음'])) +
    table(['방법론','확정된 원국 용신 경로 강화','확정된 원국 용신 경로 제한','불리·반대 경로 강화','불리·반대 경로 제한'],effects.methods.map(m=>[METHOD_LABELS[m.method],m.favorableStrengthened.join(' / ')||'없음',m.favorableLimited.join(' / ')||'없음',m.opposingStrengthened.join(' / ')||'없음',m.opposingLimited.join(' / ')||'없음'])) +
    table(['방법론','기능 경로','원국 방향','확실성','작용 변화'],effects.methods.flatMap(m=>m.paths.filter(p=>p.state!=='unchanged').map(p=>[
      METHOD_LABELS[m.method]??m.method,p.key,({favorable:'유리',unfavorable:'불리',counterevidence:'반대 근거'}[p.direction]),p.certainty==='confirmed'?'확정된 원국 경로':'조건부 원국 경로',EFFECT_STATE_KO[p.state]??p.state,
    ]))) +
    table(['상반 방법론 A','상반 방법론 B','동일 경로','작용'],effects.opposition.map(o=>[METHOD_LABELS[o.left],METHOD_LABELS[o.right],o.pathKey,EFFECT_STATE_KO[o.state]??o.state])) +
    patternEffectsHtml(patternEffects) +
    fuyiEffectsHtml(fuyiEffects) +
    tiaohouEffectsHtml(tiaohouEffects) +
    bingyakEffectsHtml(bingyakEffects)+tongguanEffectsHtml(tongguanEffects) +
    '<p class="muted">각 방법론의 시간 작용은 기존 원국 결과를 덮어쓰지 않으며 위 최종 통합 판정의 독립 근거입니다.</p>';
}

function layerSections(layer: ExpertTemporalLayerAssessmentV1, renderFinal: typeof finalIntegrationHtml): string {
  const roots = layer.rootObservation;
  const rootRows = roots.natalPositions.map((item) => [
    item.slot,
    item.natalBranch,
    item.natalHiddenStems.join(' · '),
    item.temporalStemFoundInNatalHiddenStems ? '시간 천간이 원국 지장간에 존재' : '시간 천간의 원국 지장간 존재 미확인',
    item.natalVisibleStemFoundInTemporalHiddenStems ? '원국 천간이 시간 지장간에 존재' : '원국 천간의 시간 지장간 존재 미확인',
    item.structuralRelationIds.length,
  ]);
  return '<section class="panel"><h3>' + escapeHtml(layerLabel(layer)) + ' — ' + escapeHtml(pillarLabel(layer)) + '</h3>' +
    '<p>적용 구간: ' + escapeHtml(layer.layer.startLocalDateTime??'미확정') + ' ~ ' + escapeHtml(layer.layer.endExclusiveLocalDateTime??'미확정') + '</p>' +
    '<p>십성: <strong>' + escapeHtml(layer.layer.tenGod) + '</strong> · 지장간: ' +
    escapeHtml(layer.layer.hiddenStems.join(' · ')) + ' · 기간 내 천간 통근: ' +
    escapeHtml(roots.temporalStemRootedInTemporalBranch ? '관찰' : '미관찰') + '</p>' +
    '<h4>원국과의 구조 관계</h4>' +
    table(['관계', '참여 위치', '근거 출처', '판정 범위'], structuralRows(layer.natalStructuralRelations)) +
    renderFinal(layer.finalIntegration) +
    actualEffectsHtml(layer.actualEffects,layer.patternEffects,layer.fuyiEffects,layer.tiaohouEffects,layer.bingyakEffects,layer.tongguanEffects) +
    '<h4>형·충·합 계열 단독 qualifier</h4>' + branchQualifierSummary(layer) +
    '<h4>방법론별 용신 후보 작용</h4>' + methodEffectTable(layer) +
    '<h4>통근·지장간 및 뿌리 관계</h4>' +
    table(['원국 위치', '원국 지지', '원국 지장간', '시간 천간의 원국 통근', '원국 천간의 시간 통근', '구조 관계 수'], rootRows) +
    '<p>동일 오행 통근 후보: ' + escapeHtml(roots.sameElementHiddenStems.join(' · ') || '없음') +
    ' · 동일 오행 통근 관찰: ' + escapeHtml(roots.sameElementRootSupportObserved ? '있음' : '없음') + '</p>' +
    '<p class="notice">지장간 존재 자체는 실제 발현을 뜻하지 않습니다. 별도의 실제 작용 표에서 확인된 경로만 제한적으로 판정합니다.</p>' +
    '<h4>기존 천간 결합의 기능 상태 변화</h4>' +
    table(['기존 결합', '시간 출처', '작용 대상', '기존 상태', '시간 적용 상태', '기능 상태 변경'], layer.stemSettlementEffects.observations.map((item) => [
      item.baseSettlementId,
      item.sourcePeriodKeys.join(', '),
      item.controller.pillar + ':' + item.controller.stem + ' / ' + item.controlled.pillar + ':' + item.controlled.stem,
      item.controller.before + ' / ' + item.controlled.before,
      item.controller.after + ' / ' + item.controlled.after,
      item.stateChanged ? '변경 관찰' : '상태 변경 없음',
    ])) +
    (layer.stemSettlementEffects.status === 'unavailable'
      ? '<p class="muted">천간 결합 기능 상태 자료 미제공: ' + escapeHtml(layer.stemSettlementEffects.reasonCode) + '</p>'
      : '<p class="muted">시간 간지의 생극 관계가 기존 천간 결합의 기능 상태에 반영된 결과입니다. 원국 결합 자체를 수정하지 않습니다.</p>') +
    '<h4>방법론 간 관계 변화 관찰</h4>' + methodRelationshipTable(layer) +
    '<h4>격국·종격 변화 검토</h4>' +
    '<p>원국 격국 상태: ' + escapeHtml(layer.patternObservation.natalPatternStatus) +
    ' · 종격 상태: ' + escapeHtml(layer.patternObservation.natalJonggyeokStatus) +
    ' · 시간 구조 검토: ' + escapeHtml(layer.patternObservation.temporalPatternTransition) +
    ' · 결과 격국 재판정: 미실행</p>' +
    '<p>구조 검토 후보: ' + escapeHtml(layer.patternObservation.structuralChangeCandidateIds.length) +
    '건 · 종격 핵심 경로와 맞닿은 후보: ' +
    escapeHtml(layer.patternObservation.structurallyTouchedTargetForcePathIds.length) + '건</p>' +
    '<h4>조후·병약·통관 연결</h4>' +
    '<ul><li>조후: 원국 상태 ' + escapeHtml(layer.domainObservations.climate.baselineStatus) +
    ' · 요구 ' + escapeHtml(layer.domainObservations.climate.requiredNeeds.join(', ') || '없음') +
    ' · 요구 자체의 재판정은 하지 않음</li><li>병약: 원국 상태 ' +
    escapeHtml(layer.domainObservations.diseaseAndRescue.baselineStatus) +
    ' · 병의 발생·해소 및 구응 변화는 미확정</li><li>통관: 원국 상태 ' +
    escapeHtml(layer.domainObservations.mediation.baselineStatus) +
    ' · 통관 구조의 형성·붕괴는 미확정</li></ul>' +
    '<p class="muted">원국 근거 Claim: ' + escapeHtml(layer.evidence.baselineClaimIds.join(', ')) + '</p></section>';
}

function crossLayerSection(title: string, interactions: readonly ExpertTemporalCrossLayerInteractionV1[], renderFinal: typeof finalIntegrationHtml): string {
  const rows = interactions.map((item) => [
    item.leftLayer + ' → ' + item.rightLayer,
    ELEMENT_RELATION_LABELS[item.stemElementRelation] ?? item.stemElementRelation,
    item.structuralRelations.map((relation) => RELATION_LABELS[relation.kind] ?? relation.kind).join(', ') || '쌍 관계 미관찰',
    item.combinedNatalThreeCombinations.length,
    item.stemSettlementEffects.observations.filter((observation) => observation.stateChanged).length,
    item.branchQualifiers.status + ' · ' + item.branchQualifiers.relationIds.length,
    '우선순위·합화·길흉 확정 없음',
  ]);
  return '<section class="panel"><h3>' + escapeHtml(title) + '</h3>' +
    table(['시간 층', '천간 오행 관계', '쌍 구조 관계', '원국 포함 삼합 후보', '천간 기능 상태 변경', '형·충·합 qualifier', '판정 범위'], rows) +
    interactions.map(item=>'<p>기간 중첩: '+escapeHtml(item.activeInterval.status==='overlap'?item.activeInterval.start+' ~ '+item.activeInterval.endExclusive:'중첩 없음 또는 미확정')+'</p>'+renderFinal(item.finalIntegration)+actualEffectsHtml(item.actualEffects,item.patternEffects,item.fuyiEffects,item.tiaohouEffects,item.bingyakEffects,item.tongguanEffects)).join('') +
    '<p class="muted">시간 층은 독립적으로 보존됩니다. 관계의 존재만으로 합화, 파격, 사건 또는 길흉을 확정하지 않습니다.</p></section>';
}

function scenarioHtml(scenario: ExpertTemporalIntegratedYongshinScenarioV1, index: number): string {
  const renderedFinal=new Set<string>();
  const renderFinal:typeof finalIntegrationHtml=(f)=>{
    if(renderedFinal.has(f.scope.id))return '<p class="muted">같은 시간 구간의 최종 통합 판정은 위에서 한 번만 표시했습니다. Claim: '+escapeHtml(f.claim.claimId)+'</p>';
    renderedFinal.add(f.scope.id);
    return finalIntegrationHtml(f);
  };
  const layers = [
    ...scenario.dayun.layers,
    scenario.annual,
    ...scenario.monthly,
  ];
  const methodRows = scenario.natalBaseline.methods.map((method) => [
    METHOD_LABELS[method.method],
    method.status,
    method.candidates.length,
    method.claimId,
  ]);
  const timepointRows = scenario.timepoints.map((item) => [
    item.dayunLayerId ?? '대운 미확정',
    item.annualLayerId,
    item.monthlyLayerId,
    item.status,
    item.crossLayerInteractionIds.length,
    item.netFortunePolarity,
  ]);
  const claims = [...scenario.natalClaims, ...scenario.temporalClaims].map((claim) =>
    claim.claimType + ' · ' + claim.claimId + ' · ' + claim.predicate,
  );
  const facts = [...new Set([
    ...scenario.annual.evidence.factRefs,
    ...scenario.monthly.flatMap((layer) => layer.evidence.factRefs),
    ...scenario.dayun.layers.flatMap((layer) => layer.evidence.factRefs),
  ])].sort();
  const sources = [...new Set([
    ...scenario.annual.evidence.sourceRefs,
    ...scenario.monthly.flatMap((layer) => layer.evidence.sourceRefs),
    ...scenario.dayun.layers.flatMap((layer) => layer.evidence.sourceRefs),
  ])].sort();
  return '<div class="scenario"><h2>명식 시나리오 ' + escapeHtml(index + 1) + '</h2>' +
    '<p>통합 상태: <strong>' + escapeHtml(scenario.status) + '</strong> · 원국 통합 상태: ' +
    escapeHtml(scenario.natalBaseline.status) + ' · 대운: ' + escapeHtml(scenario.dayun.status) + '</p>' +
    '<h3>1. 원국의 기본 구조</h3>' +
    '<p>원국 여섯 방법론의 판정과 최종 통합 결과를 변경하지 않고 기준선으로 보존합니다.</p>' +
    '<p>신강약: ' + escapeHtml(scenario.natalStructure.strengthJudgment.verdict) +
    ' · 격국: ' + escapeHtml(scenario.natalStructure.patternJudgment.status) +
    ' · 종격: ' + escapeHtml(scenario.natalStructure.jonggyeokUse.status) +
    ' · 특수격 검토: ' + escapeHtml(scenario.natalStructure.specialPattern.status) + '</p>' +
    table(['방법론', '원국 판정', '후보 수', '기존 Claim'], methodRows) +
    '<p>원국 통합 관계: ' + escapeHtml(scenario.natalBaseline.relationships.map((item) =>
      item.left + '/' + item.right + ':' + item.relation).join(' · ')) + '</p>' +
    '<h3>2. 해당 운에서 들어오는 작용</h3>' +
    table(['시간 층', '기간', '간지', '십성', '지장간', '통근 관찰', '기준 시각'], layers.map((layer) => layerRows(layer)[0] ?? [])) +
    '<h3>3. 원국과의 관계</h3>' + layers.map((layer) => layerSections(layer,renderFinal)).join('') +
    '<h3>4. 강화되는 용신 작용 관찰</h3>' +
    '<p>시간 천간이 원국 후보 오행을 생하는 경우만 후보 오행 생조 관계로 표시합니다. 후보의 기존 방향과 확실성은 그대로 유지합니다.</p>' +
    '<h3>5. 제한되는 용신 작용 관찰</h3>' +
    '<p>시간 천간이 후보 오행을 극하거나 후보 오행이 시간 오행을 생하는 관계를 분리합니다. 실제 기능 상태 변경은 별도 근거가 없어 확정하지 않습니다.</p>' +
    '<h3>6. 새롭게 발생하는 병과 구응</h3>' +
    '<p>개별 병·약·구응의 상세 근거는 위 해당 운의 판독 표에서 확인할 수 있습니다.</p>' +
    '<h3>7. 방법론별 변화</h3>' +
    '<p>각 시간 층의 방법론 관계를 원국의 15개 관계와 나란히 보존합니다. 원국 관계 자체는 변경되지 않습니다.</p>' +
    crossLayerSection('대운과 세운의 상호작용', scenario.dayunAnnualInteractions,renderFinal) +
    crossLayerSection('세운과 월운의 상호작용', scenario.annualMonthlyInteractions,renderFinal) +
    '<h3>8. 시점별 종합 해석</h3>' +
    '<p>대운 구간과 월운 절입 전·후를 조합하되, 길흉 점수나 단일 승자 용신을 만들지 않습니다.</p>' +
    table(['대운', '세운', '월운', '시점 상태', '교차 관계 수', '최종 길흉'], timepointRows) +
    scenario.timepoints.map(item=>'<h4>실제 시점 종합: '+escapeHtml(item.activeInterval.status==='overlap'?item.activeInterval.start+' ~ '+item.activeInterval.endExclusive:'중첩 없음 또는 미확정')+'</h4>'+renderFinal(item.finalIntegration)+actualEffectsHtml(item.actualEffects,item.patternEffects,item.fuyiEffects,item.tiaohouEffects,item.bingyakEffects,item.tongguanEffects)).join('') +
    '<h4>시간 분리 관계 (동시 상반 아님)</h4>'+
    table(['이전 구간','이후 구간','반대 작용 대상','관계'],scenario.separatedRelations.map(r=>[r.earlierScopeId,r.laterScopeId,r.targetKey,'서로 다른 시간 구간']))+
    '<h3>9. 판정 근거와 유보 사항</h3>' +
    '<p>원국 Claim은 기준선으로 유지하고, 여섯 방법론의 시간 판정과 최종 통합 Claim·Evidence를 별도 연결합니다.</p>' +
    '<h4>기존 Claim</h4>' + list(claims) +
    '<h4>사용 사실 경로</h4>' + list(facts) +
    '<h4>출처 및 근거 식별자</h4>' + list(sources) +
    '<p class="notice">이 결과는 내부 연구용입니다. 원국의 영구 변경, 자동 용신 재선정, 확정 길흉, 숫자 운세 점수 및 결정론적 사건 예측은 허용하지 않습니다.</p></div>';
}


const FLOW_LABELS:Readonly<Record<string,string>>={
  dayun:'대운',annual:'세운',monthly:'월운',dayun_replacement:'대운 교체',dayun_start:'대운 시작',dayun_end:'대운 종료',dayun_coverage_changed:'대운 자료 범위 변경',
  annual_ipchun:'입춘·세운 전환',monthly_jeol:'월운 절입',annual_context_changed:'세운 구간 근거 변경',monthly_context_changed:'월운 구간 근거 변경',maintained:'유지',strengthened:'강화',weakened:'약화',limited:'제한',damaged:'손상',ended:'종료',
  formed:'신규 형성',recovered:'국소 회복·구응',source_ended:'시간 경로의 적용 종료',condition_changed:'조건·효력 상태 변화',route_changed:'작용 경로 변화',
  newly_observed:'신규 관찰(이전 부재 미확정)',withheld:'판단 유보',confirmed:'국소 근거 확인',conditional:'조건부',actual:'실제 근 판정',common:'공통 작용',
  action:'개별 작용',root:'근 기능',relation:'방법론 관계',constraint:'부작용·제약',climate:'계절 배경',
  coldness:'한',warmth:'난',dryness:'조',dampness:'습',low:'낮음',moderate:'중간',high:'높음',available:'사용 가능 근',
  dayun_annual:'대운·세운',annual_monthly:'세운·월운',dayun_to_annual:'대운 단독 → 대운·세운',dayun_annual_to_joint:'대운·세운 → 월운 포함 복합',annual_to_joint:'세운 단독 → 복합',
  dayun_to_joint:'대운 단독 → 복합',monthly_to_joint:'월운 단독 → 복합',annual_monthly_to_joint:'세운·월운 → 대운 포함 복합',
  monthly_source:'월운 한정 경로',annual_source:'세운 한정 경로',dayun_source:'대운 한정 경로',not_established:'독점 출처 미확정',
  support_source_changed:'관련 시간 출처 변화',path_basis_changed:'근·결산 경로 변화',function_evidence_changed:'실제 기능 근거 변화',
  root_function_review:'통근 기능 검토',seasonal_axis_review:'계절 배경 축 검토',method_relation_changed:'방법론 관계 검토',
  restriction_or_candidate_changed:'제약·후보 검토',mediation_path_review:'통관 경로 검토',rescue_or_medicine_review:'구응·약 경로 검토',
  rooted_resource_support_observed:'독립 생조 근 확인',rooted_peer_support_observed:'동료 근 지원 확인',bounded_control_clash_observed:'국소 극제·충 근거',
  exact_stem_settlement_observed:'정확한 천간 기능 결산 확인',contact_effect_unsettled:'합충 접촉 실효 유보',specific_cause_unresolved:'정확한 원인 유보',
  local_basis_identified:'국소 판정 근거 확인',unresolved:'인과 미확정',
};
const flowKo=(s:string)=>FLOW_LABELS[s]??METHOD_LABELS[s]??finalKo(s);
const flowMethod=(s:string)=>s.split('/').map(flowKo).join(' / ');
function flowTarget(s:string):string{
  if(/^(year|month|day|hour):(?:stem|branch):/u.test(s))return temporalPathLabel(s);
  if(s.startsWith('natal:'))return temporalRootLabel(s);
  return flowKo(s);
}
function flowRange(start:string,end:string):string{
  const kst=(v:string)=>new Date(Date.parse(v)+9*3600000).toISOString().slice(0,16).replace('T',' ');
  return kst(start)+' ~ '+kst(end)+' KST (종료 제외)';
}
function chronologyHtml(c:ExpertTemporalChronology):string{
  return '<section class="panel"><h2>대운·세운·월운 시점별 종합 판정 V1</h2>'+
    '<p>관찰 범위: '+escapeHtml(flowRange(c.request.start,c.request.endExclusive))+' · 입춘과 절입 및 실제 대운 경계를 적용합니다. 기존 달력연도 관찰과 구분합니다.</p>'+
    '<p class="notice">각 구간에서 확인된 국소 작용만 비교합니다. 시간 출처 종료는 전체 명식의 소멸·회복을 뜻하지 않습니다. 계절 배경은 조후 실효 확정이 아니며, 근거 없는 인과·길흉·사건 예측을 하지 않습니다.</p>'+
    c.scenarios.map((s,i)=>{
      const current=s.frames.find(f=>f.id===s.currentFrameId);
      const changes=s.transitions.flatMap(t=>t.changes.filter(x=>t.majorChangeIds.includes(x.id)).map(x=>({...x,at:t.at})));
      const currentActions=current?.records.filter(r=>r.certainty==='confirmed'&&r.kind!=='constraint'&&r.kind!=='climate'&&r.state!=='maintained'&&r.state!=='unchanged'&&r.state!=='working')??[];
      return '<h3>시나리오 '+(i+1)+' · 현재 구간</h3>'+
        (current?'<p>'+escapeHtml(flowRange(current.start,current.endExclusive))+' · '+escapeHtml(current.layers.map(l=>flowKo(l.kind)+' '+l.pillar).join(' / '))+' · '+(current.dayunKnown?'대운 확인':'대운 미확인, 부분 관찰')+'</p>':'<p>기준 시각은 요청 범위 밖입니다. 현재 상태를 추정하지 않습니다.</p>')+
        table(['판정 유형','방법론','작용 대상','현재 효력','실제 조건'],currentActions.map(r=>[flowKo(r.kind),flowMethod(r.method),flowTarget(r.target),flowKo(r.state),r.conditions.join(' / ')]))+
        '<h3>시간 흐름과 실제 전환 경계</h3>'+
        table(['실제 구간','대운·세운·월운','범위'],s.frames.map(f=>[flowRange(f.start,f.endExclusive),f.layers.map(l=>flowKo(l.kind)+' '+l.pillar).join(' / '),f.dayunKnown?'복합 범위':'부분 관찰']))+
        '<h3>주요 변화 시점 — 실제 근거가 확인된 국소 변화</h3>'+
        table(['시점','방법론·대상','변화','이전 → 이후','확인 근거·원인 범위'],changes.map(x=>[
          flowRange(x.at,x.at).split(' ~ ')[0],flowMethod(x.method)+' / '+flowTarget(x.target),flowKo(x.state),
          x.beforeStates.map(flowKo).join(' / ')+' → '+x.afterStates.map(flowKo).join(' / '),
          [flowKo(x.causeStatus),...x.causeCodes.map(flowKo),...x.evidence].join(' / ')]))+
        '<h3>지속성 및 일시적 작용</h3>'+
        '<p>동일 경로·효력·조건이 실제 인접 구간에서 확인된 기간만 표시합니다. 조건부 반복을 실제 효력의 지속으로 보지 않습니다.</p>'+
        '<details><summary>확인된 지속 기록·출처 한정 기록</summary>'+
        table(['구간','방법론·대상','상태','적용 범위','조건'],s.episodes.filter(e=>e.certainty==='confirmed'&&(e.frameIds.length>1||e.temporary!=='not_established')).map(e=>[
          flowRange(e.start,e.endExclusive),flowMethod(e.method)+' / '+flowTarget(e.target),flowKo(e.state),flowKo(e.temporary),e.conditions.join(' / ')]))+'</details>'+
        '<h3>대운별 · 세운별 · 월운별 종합 판정</h3>'+
        table(['운','간지','실제 효력 기간','관찰 범위','독립·중첩 근거','지속·제약'],s.periodSummaries.map(p=>[
          flowKo(p.kind),p.pillar,flowRange(p.effectiveStart,p.effectiveEndExclusive),
          p.observedIntervals.length?p.observedIntervals.map(r=>flowRange(r.start,r.endExclusive)).join(' / '):'관찰 없음',
          '독립 '+p.independentClaimIds.length+' · 중첩 '+p.combinedClaimIds.length+' · 복합 '+p.jointClaimIds.length+' (Claim 참조)',
          '인접 지속 '+p.sustainedEpisodeIds.length+' · 제약 기록 '+p.restrictionRecordRefs.length+' · '+(p.fullPeriodObserved?'기간 전체 관찰':'일부 기간만 관찰')]))+
        '<h3>독립 운 및 중첩 범위의 시간 흐름</h3>'+
        s.trajectories.map(t=>'<details><summary>'+escapeHtml(flowKo(t.kind)+' · 독립 범위 '+t.slices.length+'개 · 인접 지속 '+t.episodes.filter(e=>e.certainty==='confirmed'&&e.frameIds.length>1).length+'건')+'</summary>'+table(['시점','경계','방법론·대상','실제 변화','조건·근거'],t.transitions.flatMap(b=>b.changes.filter(x=>b.majorChangeIds.includes(x.id)).map(x=>[b.at,b.boundaries.map(flowKo).join(' / '),flowMethod(x.method)+' / '+flowTarget(x.target),flowKo(x.state),[...x.conditions,...x.evidence].join(' / ')])))+'</details>').join('')+
        '<h3>상위 운의 작용이 하위 운에서 달라진 내용</h3>'+
        '<details><summary>중첩 조건 비교 (시간 선후·인과와 구분)</summary>'+
        s.overlays.map(o=>{
          const child=[...s.frames,...s.parentFrames].find(f=>f.id===o.frameId);
          const major=o.comparison.changes.filter(x=>x.certainty==='confirmed'&&x.state!=='maintained'&&x.state!=='newly_observed'&&x.state!=='withheld');
          return '<details><summary>'+escapeHtml(flowKo(o.kind)+' · '+(child?flowRange(child.start,child.endExclusive):o.frameId)+' · 확인된 변화 '+major.length+'건')+'</summary>'+
            table(['방법론','대상','효력 변화','조건·근거'],major.map(x=>[flowMethod(x.method),flowTarget(x.target),flowKo(x.state),[...x.conditions,...x.evidence].join(' / ')]))+'</details>';
        }).join('')+'</details>'+
        '<h3>이전 시점 대비 조건부 작용·상반·제약·유보</h3>'+
        s.transitions.map(t=>{
          const rows=t.changes.filter(x=>x.state!=='maintained'||x.kind==='relation'&&x.afterStates.includes('actual_opposition'));
          return '<details><summary>'+escapeHtml(flowRange(t.at,t.at).split(' ~ ')[0]+' · '+(t.boundaries.map(flowKo).join(' / ')||'달력 경계·같은 실제 운 확인')+' · 변화·유보 기록 '+rows.length+'건')+'</summary>'+
            table(['방법론','대상','이전 → 이후','변화·확실성','성립·제한 조건 및 근거'],rows.map(x=>[flowMethod(x.method),flowTarget(x.target),x.beforeStates.map(flowKo).join(' / ')+' → '+x.afterStates.map(flowKo).join(' / '),
              flowKo(x.state)+' · '+flowKo(x.certainty),[...x.conditions,...x.evidence].join(' / ')]))+'</details>';
        }).join('')+
        '<details><summary>현재 구간의 관계·신규 후보·부작용 및 제약</summary>'+
        table(['방법론','대상','상태','근거·제약'],(current?.records??[]).filter(r=>r.kind==='constraint'||r.kind==='relation'||r.kind==='action'&&r.state.includes('candidate')).map(r=>[
          flowMethod(r.method),flowTarget(r.target),flowKo(r.state)+' · '+flowKo(r.certainty),[...r.conditions,...r.evidence].join(' / ')]))+'</details>'+
        '<h3>판단 유보 및 시점별 Claim·Evidence</h3>'+
        list([...s.coverageHolds,...(current?.holdReasons??[])],'별도 유보 기록 없음')+
        '<p>시점별 종합 Claim: '+escapeHtml(s.claim.claimId)+' · 원국 Claim: '+escapeHtml(s.natalClaimId)+' · '+escapeHtml(s.upstreamClaimIds.length)+'개 직접 참조 · 상품 발급 HOLD.</p>'+
        '<details><summary>시간 구간별 기존 최종 통합 Claim과 근거 추적</summary>'+
        table(['기간','기존 최종 통합 Claim','독립 방법론 Claim'],s.frames.map(f=>[flowRange(f.start,f.endExclusive),f.finalClaimId,f.methodClaimIds.join(' / ')]))+
        list(s.unresolvedUpstreamClaimIds,'미확인 기존 상위 참조 없음')+'</details>';
    }).join('')+'</section>';
}

export function renderExpertTemporalIntegratedYongshinHtml(
  result: ExpertTemporalIntegratedYongshinV1,
  chronology?: ExpertTemporalChronology,
): string {
  const scenarios = result.scenarios.map(scenarioHtml).join('');
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>명하 대운·세운·월운 통합 판독 V1</title><style>' +
    'body{margin:0;background:#f3f1eb;color:#24251f;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;line-height:1.7}' +
    'main{max-width:1100px;margin:0 auto;padding:36px 22px 80px}.hero,.panel,.scenario{background:#fff;border:1px solid #e4e1d8;border-radius:16px;padding:24px;margin:0 0 18px}' +
    'h1{font-size:30px;margin:8px 0}h2{font-size:24px;margin:30px 0 14px}h3{font-size:19px;margin:24px 0 10px}h4{font-size:15px;margin:18px 0 8px}' +
    '.eyebrow{font-size:12px;letter-spacing:.08em;color:#82704d;font-weight:700}.muted{color:#777;font-size:13px}.notice{background:#f5f2e9;border-left:3px solid #9a8358;padding:12px 16px;border-radius:8px;font-size:13px}' +
    '.table-wrap{overflow-x:auto;margin:10px 0 18px}table{border-collapse:collapse;width:100%;font-size:13px;min-width:680px}th,td{border-bottom:1px solid #e8e6df;padding:10px;text-align:left;vertical-align:top}th{background:#f6f5f1;white-space:nowrap}' +
    'ul{padding-left:20px}li{margin:3px 0}.scenario{padding:28px}.panel{padding:20px;margin:14px 0}.metadata{color:#68675f;font-size:13px;margin-top:12px}' +
    '@media(max-width:640px){main{padding:16px 10px 48px}.hero,.scenario{padding:18px}h1{font-size:24px}}' +
    '</style></head><body><main><header class="hero">' +
    '<div class="eyebrow">MYEONGHA · INTERNAL TEMPORAL RESEARCH</div>' +
    '<h1>대운·세운·월운 통합 판독 V1</h1>' +
    '<p>원국의 여섯 독립 용신 판정을 고정하고 시간 층별 작용과 교차 관계를 분리해 기록합니다.</p>' +
    '<div class="metadata">대상: ' + escapeHtml(result.targetYear + '년 ' + result.targetMonth + '월') +
    ' · 기준 시각: ' + escapeHtml(result.referenceDateTime) +
    ' · 계산 ID: ' + escapeHtml(result.snapshotId) +
    ' · 결과 상태: ' + escapeHtml(result.status) + '</div></header>' +
    '<section class="panel"><h2>판독 범위와 제한</h2>' +
    '<p>대운은 기존 명식의 대운 배열과 정밀 시작 시각을 사용합니다. 세운은 기존 연운 계산, 월운은 절기 기준 두 구간을 사용합니다.</p>' +
    '<p>시간 오행의 생극 관계와 원국의 실제 간지·지장간·방법론 경로가 만나는 지점을 표시합니다. 관계가 관찰됐다는 이유만으로 길흉, 합화, 파격 또는 사건을 확정하지 않습니다.</p>' +
    '<p>현재 관찰 범위: ' + escapeHtml(result.relationCoverage.observed.join(' · ')) +
    '<br>미판정 범위: ' + escapeHtml(result.relationCoverage.withheld.join(' · ')) + '</p>' +
    '<p class="notice">연구용 결과 · 상품 발급 및 판매 불가 · 원국 판정 불변 · 자동 용신 재선정 금지</p></section>' +
    (chronology===undefined?'':chronologyHtml(chronology))+scenarios + '</main></body></html>';
}
