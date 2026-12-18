# 종격용신 V1 최종 기술 검증 및 통합 인계

- 검증일: 2026-11-29
- 작업 브랜치: `codex/saju-expert-v1`
- 판정 로직: 이번 마무리 단계에서 변경하지 않음
- Git 처리: 커밋·초기화·강제 복구 없음. 기존 변경 사항 보존.

## 1. 최종 검증 결과

| 항목 | 결과 | 증빙 |
|---|---:|---|
| 종격 전용 테스트 | 133/133 통과 | `saju-jonggyeok-targeted-133-20261129.json` |
| 기존 회귀 테스트 | 1,106/1,106 통과 | `saju-jonggyeok-baseline-1106-20261129.json` |
| 표본 회귀 | 500명 × 8개 메뉴 = 4,000건, 실패 0 | `saju-jonggyeok-500-eight-menu-20261129.json` |
| TypeScript | 통과(exit 0) | `.saju-jonggyeok-typecheck-rerun-exit-20261129.txt` |
| ESLint | 통과(exit 0) | `.saju-jonggyeok-eslint-rerun-exit-20261129.txt` |
| 전체 빌드 | 통과(exit 0) | `.saju-jonggyeok-build-rerun-exit-20261129.txt` |

## 2. 기존 결과 보존

- 500명·8개 메뉴 회귀에서 기존 감사 결과와 계산 해시, 메뉴 결과, 진단 집계의 비교 대상 필드가 동일했다.
- 병약용신 500명 판정 결과는 기존 `saju-bingyak-final-review.json`과 500개 행 및 요약이 동일했다.
- 병약 방법론 충돌 194건은 기존 `saju-bingyak-method-conflict-review.json`과 194개 행 및 요약이 동일했다.
- 종격 결과가 격국·억부·조후·병약·통관의 결과를 덮어쓰거나 방법론별 단일 우선순위를 강제하지 않는 것을 확인했다.
- 비교는 저장된 기준 산출물의 구조적 동일성 대조다. 독립 명리 전문가의 판정 일치 검증을 의미하지 않는다.

## 3. 한국어 CLI 및 HTML 출력

- 실제 CLI 명령: `npm run saju:read -- 1996-01-09 09:30 saju-jonggyeok-v1-final.html --sex male`
- CLI 출력: `saju-jonggyeok-v1-final-cli-utf8.txt`
- HTML 출력: `saju-jonggyeok-v1-final.html`
- CLI 텍스트와 HTML 원본은 UTF-8로 읽고 다시 인코딩했을 때 바이트 왕복이 일치했고, 대체문자(U+FFFD) 및 연속 물음표 깨짐은 없었다.
- HTML은 `<meta charset="utf-8">`, `lang="ko"`를 포함한다.
- Microsoft Edge Headless에서 실제 HTML을 열어 DOM 출력 및 PNG 스크린샷을 생성했다. DOM에 한글 제목과 종격 후보·판정·용신·희신·기신 항목이 존재했고, 화면 캡처에서도 한글 글리프가 정상 표시됐다.
- 브라우저 증빙: `C:\\Users\\hun\\AppData\\Local\\Temp\\myeongha-edge-dom.txt`, `C:\\Users\\hun\\AppData\\Local\\Temp\\saju-jonggyeok-v1-final-render.png`

### 출력 문구 유의사항

샘플 명식의 기존 강약 설명에 `월주의 편재이 월주에 뿌리를 두어`라는 조사 오류가 확인됐다. 이는 인코딩 깨짐이 아니라 기존 한국어 문구 생성 문제다. 이번 요청 범위는 출력 인코딩과 종격 판독 렌더링 확인이므로 문구 생성 로직은 변경하지 않았다. 전체 통합 단계의 한국어 문장 교정 항목으로 이관한다.

샘플 명식에서는 종격 후보가 표시되지만 근·생조와 월령 복수 투출의 불확실성이 남아 종격 성립 및 종격용신을 확정하지 않았다. 이는 엔진이 종격용신을 강제로 부여하지 않고 유보한 실제 출력 사례다.

## 4. 전체 용신 통합 단계 인계

### 독립 판정 엔진

| 방법론 | 구현 모듈 |
|---|---|
| 격국 판정 | `src/interpretation/expert-natal-geju-judgment.ts` |
| 격국용신 | `src/interpretation/expert-natal-geju-use.ts` |
| 억부용신 | `src/interpretation/expert-natal-fuyi-use.ts` |
| 조후용신 | `src/interpretation/expert-natal-tiaohou-use.ts` |
| 병약용신 | `src/interpretation/expert-natal-bingyak-use.ts` |
| 통관용신 | `src/interpretation/expert-natal-tongguan-use.ts` |
| 종격용신 | `src/interpretation/expert-natal-jonggyeok-use.ts` |
| 공통 비교·판독 연결 | `src/interpretation/expert-natal-research-assessment.ts` |

### 통합 엔진에서 지켜야 할 계약

1. 각 방법론의 원본 판정, 상태, 용신 후보, 희신·기신, Claim/Evidence, 출처를 독립 보존한다.
2. 후보·조건부·확정·유보 상태를 하나의 확정 용신으로 평탄화하지 않는다.
3. 동일 오행이 여러 방법론에서 선택됐다는 이유만으로 충돌로 보지 않는다. 서로 다른 문제를 해결하는 공존 가능성을 먼저 구분한다.
4. 실제 작용 방향이 반대되거나 같은 근거를 다르게 해석하는 경우에만 국소 충돌을 기록하고, 근거가 부족하면 비교 유보한다.
5. 종격은 성립이 확인된 경우에만 일반 억부와 분기한다. 종격 후보 또는 일부 조건 충족만으로 일반 경로를 차단하지 않는다.
6. 대운·세운·월운은 원국의 방법론별 판정을 덮어쓰지 않고, 시간 구간에서 각 작용이 어떻게 활성·약화·손상되는지 별도 평가한다.
7. 최종 종합 결론은 방법론별 적용 범위와 충돌·유보 근거를 함께 설명한다. 근거가 없으면 통합 결론도 유보한다.

## 5. 완료 판정 및 제한

- 종격용신 V1의 기술 검증 기준(전용 테스트, 기존 1,106건 회귀, 500명·8개 메뉴, 타입 검사, ESLint, 빌드, CLI·HTML 렌더링)을 통과했다.
- 종격 판정 로직은 이번 최종 마무리에서 수정하지 않았다.
- 남은 품질 과제는 한국어 문장 조사 오류 교정 및 독립 명리 전문가 대조 검증이다.
- 상품 발급·판매는 계속 HOLD다. 이 문서는 기술 검증 완료를 기록할 뿐, 상품 출시 승인이나 외부 전문가 검증을 의미하지 않는다.
