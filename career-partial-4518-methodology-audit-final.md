# 직업운 1만 건: 천간 중심 조건 실측 판별

- 테스트 커밋: `${doc.testedCommit}`
- 생성된 원국 사례: 10,000건(출생시각 모두 알려짐)
- 결과: 완성 **${total.complete.toLocaleString()}건**, 부분 **${total.partial.toLocaleString()}건**, 근거 부족 **${total.insufficient.toLocaleString()}건**
- 4개 2,500건 검사 결과와 원본 요약의 숫자 재대조: **PASS**
- 실행 오류: **0건**

## 부분 풀이 4,518건 세부 유형

| 유형 | 사례 수 | 의미 |
|---|---:|---|
| 지지에 비긴장 구조 해석 존재 | **${categories.sourceBoundBranchNonTension.toLocaleString()}건** | 현행 방법론에서는 보조 맥락만 인정, 천간 중심이 없어 부분 판정 |
| └ 천간 긴장 해석도 존재 | ${categories.branchNonTensionWithVisibleTension.toLocaleString()}건 | 위 3,302건 중 일부 |
| └ 천간 긴장 해석도 없음 | ${categories.branchOnlyNonTensionWithoutVisibleTension.toLocaleString()}건 | 위 3,302건 중 일부 |
| 비긴장 구조 해석 없음(긴장만) | **${categories.tensionOnly.toLocaleString()}건** | 분리된 직업 중심 구조 주장 근거 부족 |
| └ 천간 긴장 해석 존재 | ${categories.visibleTensionInTensionOnly.toLocaleString()}건 | 위 1,216건 중 일부 |
| └ 지지 긴장 해석만 존재 | ${categories.onlyBranchTension.toLocaleString()}건 | 위 1,216건 중 일부 |

## 방법론 vs 숫자 맞추기

- Source: `src/research/career-natal-multifactor-candidate.ts` method assumptions explicitly say "Visible stems may form an interpretive headline; branch channel is supporting context."
- Registry emits both channels and assigns emphasis `major` (visible stems) and `minor` (branches).
- Report: `src/preview/career-natal-multifactor-report.ts` selects primary as non-tension visible-stem T8, not branch.
- Thus 3,302 cases are **not evidence-free**. But promoting them to complete by changing one conditional would contradict the current methodology. Do not claim those cases are automatically product-complete.
- The 1,216 tension-only cases do not meet even a relaxed non-tension pair rule.
- The 638 insufficient cases emitted no active Career T8.

## 결론

**사주 전체의 원칙으로 천간이 직업의 필수 중심이라는 사실을 입증한 것이 아니다.** 현행 연구 방법론이 선택한 범위와 표현 권한이 그 조건을 강제하고 있다. 따라서 서비스 수준에서 천간만으로 전체 직업운의 완성 여부를 판단하는 것은 과도할 수 있지만, 지금의 지지-only 연구 claim을 곧바로 명리적으로 동등한 '중심'으로 승격해도 된다는 근거는 없다.

**처리:** 본 분석에서는 코드 판정, 명리 규칙, 판매 권한을 변경하지 않았다. 기존 지지 증거는 보조 설명으로 보존할 수 있지만 '완성' 승격에는 별도의 방법론 변경 근거와 검증이 필요하다.

**한계:** 합성 1만 명의 연구 전용 T8 결과이며 공식 유료 발급 품질·실제 생애 결과를 검증하지 않는다.
