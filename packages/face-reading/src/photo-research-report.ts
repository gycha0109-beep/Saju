import type { analyzePhotoThreeDivisionsResearch } from './photo-three-divisions-research.js';

type Report = ReturnType<typeof analyzePhotoThreeDivisionsResearch>;
const cell = (value: unknown) =>
  String(value ?? '보류').replace(
    /[&<>|\r\n]/gu,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '|': '\\|', '\r': ' ', '\n': ' ' })[char]!,
  );

/** Existing CLI's private human-readable view; no new result authority. */
export function renderPhotoResearchReport(report: Report): string {
  const scope = report.hairline?.scopeReview;
  const lengths = report.imageLabelDiagnostics?.lengths;
  const shares = report.imageLabelDiagnostics?.relativeOrder?.normalizedShares;
  return [
    '# 실제 사진 삼정 연구 결과',
    '',
    `A 관찰: ${report.stages.A.complete ? '완료' : '보류'} · B 정식 측정: 보류 · C 개인별 전통 해석: 보류`,
    `얼굴 ${report.imageObservation.faceCount}개 · 랜드마크 ${report.imageObservation.landmarkCount}개 · 헤어라인 후보 ${report.hairline?.candidatePointCount ?? 0}점`,
    '',
    '## 헤어라인 검토',
    '',
    `판정: ${cell(scope?.decision)} · 원래 후보 보존: 예 · 전체 헤어라인 측정 승인: 없음`,
    `검토 의견: ${cell(scope?.notes)}`,
    `영역별 후보점 — 보이는 경계 주장 ${scope?.visibleInterfaceAssertedPointCount ?? 0}, 앞머리/가림 ${scope?.fringeOrOccludedPointCount ?? 0}, 불확실 ${scope?.uncertainPointCount ?? 0}, 부적합 ${scope?.rejectedPointCount ?? 0}, 미검토 ${scope?.unreviewedPointCount ?? 0}`,
    '구간 위치가 지정되지 않은 부분 적합은 경계 좌표를 확보한 것으로 처리하지 않습니다.',
    ...(report.hairline?.localEdgeEvidence
      ? [
          `자동 국소 재질 신호 — 지지된 재질 경계 ${report.hairline.localEdgeEvidence.locallySupportedMaterialEdgePointCount}, 모호한 경계 ${report.hairline.localEdgeEvidence.ambiguousMaterialEdgePointCount}, 앞머리/가림 위험 ${report.hairline.localEdgeEvidence.fringeOrOcclusionRiskPointCount}, 근거 없음 ${report.hairline.localEdgeEvidence.unavailablePointCount}`,
          '재질 경계가 지지되어도 앞머리일 수 있습니다. 자동 신호는 실제 헤어라인 판정이나 사람 검토를 대체하지 않습니다.',
        ]
      : []),
    '',
    '## 사진 참고 수치',
    '',
    '사람이 직접 지정한 사진 픽셀 간격입니다. 보정된 실측 길이 또는 승인된 삼정 측정이 아닙니다.',
    '',
    '| 구간 | 참고 간격(px) | 전체 세 구간 중 비율 |',
    '| --- | --- | --- |',
    ...(['upper', 'middle', 'lower'] as const).map(
      (key, i) =>
        `| ${['상부', '중부', '하부'][i]} | ${cell(lengths?.[key])} | ${shares ? (shares[key] * 100).toFixed(2) + '%' : '보류'} |`,
    ),
    '',
    `정식 측정 보류: ${report.threeDivisions.blockedReasons.map(cell).join(', ')}`,
    '',
    '## 같은 출전의 전통 해석 연구 후보',
    '',
    `방법론: ${cell(report.methodology.ref)} (${cell(report.methodology.reviewStatus)})`,
    '아래 결과는 문헌이 서술한 조건/결과입니다. 사진 속 개인에게 적용한 결론이 아닙니다.',
    '',
    '| 원문 조건 | 문헌의 결과 | 개인별 실행 |',
    '| --- | --- | --- |',
    ...report.mayiCandidates.map(
      (c) => `| ${cell(c.conditionText)} | ${cell(c.resultText)} | 보류: ${cell(c.reason)} |`,
    ),
    '',
    ...report.mayiCandidates.map(
      (c) =>
        `- ${cell(c.rule.ruleId)}@${cell(c.rule.version)}: ${c.rule.sourceRefs.map(cell).join(', ')}; ${c.unresolvedItems.map(cell).join(', ')}`,
    ),
    '',
    '다른 출전의 등록 규칙:',
    ...report.rules.map(
      (r) => `- ${cell(r.ruleRef)} (${cell(r.methodologyRef)}): ${cell(r.reason)}`,
    ),
    '',
    '출전:',
    ...report.sources.map(
      (s) =>
        `- ${cell(s.ref)} · ${cell(s.witnessId)} · ${cell(s.verificationStatus)}: ${cell(s.originalText)}`,
    ),
    '',
    '과학적으로 검증된 개인 특성 판정이 아니며 Production·Character 공개 권한을 발행하지 않습니다.',
    '',
  ].join('\n');
}
