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

function layerSections(layer: ExpertTemporalLayerAssessmentV1): string {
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
    '<p>십성: <strong>' + escapeHtml(layer.layer.tenGod) + '</strong> · 지장간: ' +
    escapeHtml(layer.layer.hiddenStems.join(' · ')) + ' · 기간 내 천간 통근: ' +
    escapeHtml(roots.temporalStemRootedInTemporalBranch ? '관찰' : '미관찰') + '</p>' +
    '<h4>원국과의 구조 관계</h4>' +
    table(['관계', '참여 위치', '근거 출처', '판정 범위'], structuralRows(layer.natalStructuralRelations)) +
    '<h4>형·충·합 계열 단독 qualifier</h4>' + branchQualifierSummary(layer) +
    '<h4>방법론별 용신 후보 작용</h4>' + methodEffectTable(layer) +
    '<h4>통근·지장간 및 뿌리 관계</h4>' +
    table(['원국 위치', '원국 지지', '원국 지장간', '시간 천간의 원국 통근', '원국 천간의 시간 통근', '구조 관계 수'], rootRows) +
    '<p>동일 오행 통근 후보: ' + escapeHtml(roots.sameElementHiddenStems.join(' · ') || '없음') +
    ' · 동일 오행 통근 관찰: ' + escapeHtml(roots.sameElementRootSupportObserved ? '있음' : '없음') + '</p>' +
    '<p class="notice">뿌리의 강화·손상 여부는 별도 작용 판정 근거가 없어 확정하지 않았습니다. 지장간 존재는 세력 가중치나 실제 발현을 뜻하지 않습니다.</p>' +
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

function crossLayerSection(title: string, interactions: readonly ExpertTemporalCrossLayerInteractionV1[]): string {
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
    '<p class="muted">시간 층은 독립적으로 보존됩니다. 관계의 존재만으로 합화, 파격, 사건 또는 길흉을 확정하지 않습니다.</p></section>';
}

function scenarioHtml(scenario: ExpertTemporalIntegratedYongshinScenarioV1, index: number): string {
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
  const claims = scenario.natalClaims.map((claim) =>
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
    '<h3>3. 원국과의 관계</h3>' + layers.map((layer) => layerSections(layer)).join('') +
    '<h3>4. 강화되는 용신 작용 관찰</h3>' +
    '<p>시간 천간이 원국 후보 오행을 생하는 경우만 후보 오행 생조 관계로 표시합니다. 후보의 기존 방향과 확실성은 그대로 유지합니다.</p>' +
    '<h3>5. 제한되는 용신 작용 관찰</h3>' +
    '<p>시간 천간이 후보 오행을 극하거나 후보 오행이 시간 오행을 생하는 관계를 분리합니다. 실제 기능 상태 변경은 별도 근거가 없어 확정하지 않습니다.</p>' +
    '<h3>6. 새롭게 발생하는 병과 구응</h3>' +
    '<p>병약용신의 원국 병·약·구응 판정은 보존합니다. 시간 관계는 후보 오행의 생극 관찰로만 연결하며 병의 신규 발생이나 해소를 단정하지 않습니다.</p>' +
    '<h3>7. 방법론별 변화</h3>' +
    '<p>각 시간 층의 방법론 관계를 원국의 15개 관계와 나란히 보존합니다. 원국 관계 자체는 변경되지 않습니다.</p>' +
    crossLayerSection('대운과 세운의 상호작용', scenario.dayunAnnualInteractions) +
    crossLayerSection('세운과 월운의 상호작용', scenario.annualMonthlyInteractions) +
    '<h3>8. 시점별 종합 해석</h3>' +
    '<p>대운 구간과 월운 절입 전·후를 조합하되, 길흉 점수나 단일 승자 용신을 만들지 않습니다.</p>' +
    table(['대운', '세운', '월운', '시점 상태', '교차 관계 수', '최종 길흉'], timepointRows) +
    '<h3>9. 판정 근거와 유보 사항</h3>' +
    '<p>원국 Claim과 Evidence를 그대로 참조합니다. 시간 판정의 별도 InterpretationClaim은 근거 승격이 완료되지 않아 발행하지 않습니다.</p>' +
    '<h4>기존 Claim</h4>' + list(claims) +
    '<h4>사용 사실 경로</h4>' + list(facts) +
    '<h4>출처 및 근거 식별자</h4>' + list(sources) +
    '<p class="notice">이 결과는 내부 연구용입니다. 원국의 영구 변경, 자동 용신 재선정, 확정 길흉, 숫자 운세 점수 및 결정론적 사건 예측은 허용하지 않습니다.</p></div>';
}

export function renderExpertTemporalIntegratedYongshinHtml(
  result: ExpertTemporalIntegratedYongshinV1,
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
    scenarios + '</main></body></html>';
}
