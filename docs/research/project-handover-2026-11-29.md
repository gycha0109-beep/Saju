# 명하(Saju) 프로젝트 개발 현황 인수인계

- 조사 기준 시각: 2026-11-29 (KST)
- 조사 대상: 사용자 PC의 실제 로컬 Git worktree
- 목적: 구현·연구·테스트 상태 복구. 신규 기능 개발 및 코드 수정은 수행하지 않음.
- 상품 발급·판매 상태: **HOLD 유지**

## 0. 핵심 판정

1. 여섯 독립 용신 방법론과 원국 통합 엔진은 현재 로컬 worktree에 실제 코드로 존재합니다.
2. 통합 엔진은 방법론별 결과를 보존하고 6개 방법론 사이의 15개 쌍 관계를 판정합니다. 단일 오행 투표나 단일 용신 강제 선택은 하지 않습니다.
3. 다만 통합 엔진 이후의 전체 검증 완료는 확인되지 않았습니다. 1,106건 통과 기록은 통합 엔진 파일 생성보다 앞선 실행입니다.
4. 100개 통합 명식 검증은 테스트 코드에 존재하지만 현재 버전의 통과 결과 파일은 찾지 못했습니다. 189/189 집중 테스트 결과도 찾지 못했습니다.
5. 500명 × 8개 메뉴 결과는 존재하지만 해당 감사 스크립트는 통합 엔진을 호출하지 않습니다. 따라서 통합 V1의 검증 실적으로 계산하면 안 됩니다.
6. 기존 7건 실패는 후속 전체 재실행에서 통과 기록이 있으나, 실패와 재실행 사이에 테스트 파일이 수정되었습니다. 수정 원인을 코드 변경으로 단정할 수 없습니다.

## 1. 실제 작업 환경

### 저장소와 worktree

- GitHub 저장소: https://github.com/gycha0109-beep/Saju
- 로컬 Git 루트: C:\Users\hun\.codex\worktrees\saju-expert-v1\Saju
- 현재 브랜치: codex/saju-expert-v1
- 현재 HEAD: 951bf4bca2472b7cf84dc5351a9dc7ed4e6b61d2
- origin/main HEAD: 951bf4bca2472b7cf84dc5351a9dc7ed4e6b61d2
- 마지막 커밋 메시지: revert: restore documentation and research removed by mistaken cleanup
- 원격 브랜치 확인: GitHub에는 main만 확인됨. codex/saju-expert-v1 원격 브랜치는 없음.
- 로컬 브랜치에는 upstream 설정이 없습니다. 현재 브랜치의 구현물은 커밋되지 않은 로컬 변경으로 보존 중입니다.

### 혼동하면 안 되는 별도 worktree

C:\Users\hun\Documents\Saju도 별도로 존재하지만, 이는 main 브랜치의 다른 worktree이며 origin/main보다 621개 커밋 뒤처져 있습니다. 이번 인수인계 대상은 그 폴더가 아니라 위의 .codex\worktrees\saju-expert-v1\Saju입니다. 이후 작업도 반드시 대상 worktree에서 진행하십시오.

### Git 상태

- 수정된 추적 파일: 10개
- 미추적 파일: 100개
- 스테이징된 변경: 0개
- 커밋·푸시: 이번 조사에서 수행하지 않음
- Saju 관련 실행 프로세스: 조사 시점에 확인되지 않음
- 미추적 파일 중 이름이 true인 파일이 하나 있습니다. 생성 경위는 확인되지 않았으며 삭제하지 않았습니다.

현재 엔진 소스, 신규 테스트, 연구 문서, JSON 결과물 상당수가 미추적 상태입니다. git clean, reset, 강제 checkout, 폴더 정리 명령을 실행하면 핵심 작업물이 사라질 수 있습니다.

### 수정된 추적 파일 10개

- docs/ROADMAP.md
- scripts/natal-five-domain-multifactor-research-demo.mjs
- scripts/yeoul-career-temporal-evidence-assembly.mjs
- scripts/yeoul-career-temporal-research-demo.mjs
- src/preview/natal-five-domain-multifactor-reader.ts
- src/preview/wealth-natal-multifactor-report.ts
- src/research/i47-challenge-root-three-combination-clash-placement-settlement-evidence.ts
- src/research/i68-challenge-combination-support-channel-pair-local-clash-relative-force-comparative-evidence.ts
- src/research/interpretation-methodology-catalog.ts
- test/wealth-natal-multifactor-consumer-report.test.ts

## 2. 미추적 파일 전체 목록

아래 목록은 조사 시점의 git ls-files --others --exclude-standard 결과입니다. 파일 내용은 수정하지 않았습니다.

- .saju-final-regression-files.txt
- .saju-jonggyeok-baseline-1106-exit-20261129.txt
- .saju-jonggyeok-baseline-1106-files.txt
- .saju-jonggyeok-baseline-regression-exit-20261129.txt
- .saju-jonggyeok-build-rerun-exit-20261129.txt
- .saju-jonggyeok-eslint-rerun-exit-20261129.txt
- .saju-jonggyeok-typecheck-rerun-exit-20261129.txt
- .saju-v1-representative-chart-search.exit.txt
- docs/research/jonggyeok-v1-classification.md
- docs/research/jonggyeok-v1-final-validation-2026-11-29.md
- docs/research/myeongha-expert-methodology-profile-v1.md
- docs/research/myeongha-tiaohou-v1-500-sample-audit.md
- docs/research/myeongha-tiaohou-v1-methodology.md
- docs/research/myeonghwa-bingyak-v1-final-review-2026-11-29.md
- docs/research/myeonghwa-bingyak-v1-validation-2026-11-29.md
- saju-500-eight-menu-regression-20261129.json
- saju-bingyak-final-review.json
- saju-bingyak-method-conflict-review.json
- saju-final-lint-report.txt
- saju-final-regression-report.json
- saju-final-test-inventory.json
- saju-integrated-v1-review.html
- saju-jonggyeok-500-eight-menu-20261129.json
- saju-jonggyeok-baseline-1106-20261129.json
- saju-jonggyeok-baseline-regression-20261129.json
- saju-jonggyeok-bingyak-500-current-20261129.json
- saju-jonggyeok-cli-output-20261129.txt
- saju-jonggyeok-cli.html
- saju-jonggyeok-method-conflict-current-20261129.json
- saju-jonggyeok-targeted-133-20261129.json
- saju-jonggyeok-tiaohou-11-20261129.json
- saju-jonggyeok-v1-browser-dom-20261129.txt
- saju-jonggyeok-v1-final-cli-utf8.txt
- saju-jonggyeok-v1-final.html
- saju-tongguan-cli-check.html
- saju-tongguan-cli-validation.txt
- saju-tongguan-final-tests.json
- saju-tongguan-final.html
- saju-tongguan-validation.html
- saju-v1-final-500-eight-menu.exit.txt
- saju-v1-final-500-eight-menu.json
- saju-v1-final-batch1-rerun.json
- saju-v1-final-batch1-rerun.json.exit.txt
- saju-v1-final-batch5-rerun.json
- saju-v1-final-batch5-rerun.json.exit.txt
- saju-v1-final-corrected-root-tests.exit.txt
- saju-v1-final-corrected-root-tests.json
- saju-v1-final-corrected-tests.exit.txt
- saju-v1-final-corrected-tests.json
- saju-v1-final-regression-batch-1.json
- saju-v1-final-regression-batch-1.json.exit.txt
- saju-v1-final-regression-batch-2.json
- saju-v1-final-regression-batch-2.json.exit.txt
- saju-v1-final-regression-batch-3.json
- saju-v1-final-regression-batch-3.json.exit.txt
- saju-v1-final-regression-batch-4.json
- saju-v1-final-regression-batch-4.json.exit.txt
- saju-v1-final-regression-batch-5.json
- saju-v1-final-regression-batch-5.json.exit.txt
- saju500-bingyak-final-review-repeat.json
- saju500-bingyak-final-review.json
- scripts/saju-bingyak-500-audit.mjs
- scripts/saju-bingyak-method-conflict-review.mjs
- scripts/saju-expert-v1-regression-744.json
- scripts/saju-fuyi-use-coverage-audit.mjs
- scripts/saju-geju-use-coverage-audit.mjs
- scripts/saju-strength-coverage-audit.mjs
- scripts/saju-tiaohou-500-audit.mjs
- scripts/saju-tiaohou-coverage-corpus.mjs
- src/interpretation/expert-natal-bingyak-use.ts
- src/interpretation/expert-natal-fuyi-use.ts
- src/interpretation/expert-natal-geju-judgment.ts
- src/interpretation/expert-natal-geju-use.ts
- src/interpretation/expert-natal-integrated-yongshin.ts
- src/interpretation/expert-natal-jonggyeok-use.ts
- src/interpretation/expert-natal-research-assessment.ts
- src/interpretation/expert-natal-strength-judgment.ts
- src/interpretation/expert-natal-tiaohou-use.ts
- src/interpretation/expert-natal-tongguan-use.ts
- src/interpretation/natal-clash-root-effect.ts
- src/preview/expert-natal-research-reading.ts
- src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json
- src/research/expert-natal-method-comparison-baseline.ts
- src/research/general-natal-tiaohou-monthly-rules.ts
- src/research/general-natal-yongxi-source-reading.ts
- test/expert-natal-bingyak-use.test.ts
- test/expert-natal-fuyi-use.test.ts
- test/expert-natal-geju-judgment.test.ts
- test/expert-natal-geju-use.test.ts
- test/expert-natal-integrated-yongshin.test.ts
- test/expert-natal-jonggyeok-use.test.ts
- test/expert-natal-research-assessment.test.ts
- test/expert-natal-strength-coverage.test.ts
- test/expert-natal-strength-judgment.test.ts
- test/expert-natal-tiaohou-use.test.ts
- test/expert-natal-tongguan-use.test.ts
- test/fixtures/expert-natal-tiaohou-130-cases.json
- test/natal-bureau-support-restoration.test.ts
- test/natal-clash-root-effect.test.ts
- true

인수인계 보고서 자체는 이번 조사에서 새로 생성하는 파일이므로, 저장 후 미추적 파일 수가 1개 증가합니다.

## 3. 기존 구현 엔진 조사

아래 구현은 모두 대상 worktree의 실제 파일에서 확인했습니다. 파일명이나 이전 보고만으로 완료 판정을 내리지 않았습니다.

| 영역 | 실제 구현 파일 / 진입 함수 | 입력과 출력의 핵심 | 한국어 판독·테스트 |
|---|---|---|---|
| 신강·신약·중화 | src/interpretation/expert-natal-strength-judgment.ts / synthesizeExpertNatalStrength | 명식 기둥, 계절 지원, 뿌리·합충 관계, 특수격 신호, 구응·근 손상 근거를 입력으로 받아 strong / weak / balanced / withheld / special_structure_review_required 판정과 역할·근거 경로를 반환 | expert-natal-strength-judgment.test.ts, expert-natal-strength-coverage.test.ts. 한국어 strengthLines에 연결 |
| 격국 판정 | src/interpretation/expert-natal-geju-judgment.ts / judgeExpertNatalGeju | 네 기둥, 뿌리 관찰, 격국 선택 신호, 근 관계, 지지 파괴·구응, 특수 구조, 천간 합의 성립 정보를 입력으로 받아 후보·선정·성립 상태·구제 근거를 반환 | expert-natal-geju-judgment.test.ts. 한국어 patternLines에 연결 |
| 격국용신 | src/interpretation/expert-natal-geju-use.ts / judgeExpertNatalGejuUse | 격국 판정 결과를 입력으로 받아 기능적 용신 경로, 조건부 경로, 불리한 경로, 월령 작용 상태 및 근거 색인을 반환 | expert-natal-geju-use.test.ts. 한국어 gejuUseLines에 연결 |
| 억부용신 | src/interpretation/expert-natal-fuyi-use.ts / judgeExpertNatalFuyiUse | 신강약 판정, 네 기둥, 역할·근 경로를 입력으로 받아 유리·조건부 유리·불리·조건부 불리 경로와 작용 조건을 반환. 격국용신과 별도 비교 함수 보유 | expert-natal-fuyi-use.test.ts. 한국어 fuyiUseLines에 연결 |
| 조후용신 | src/interpretation/expert-natal-tiaohou-use.ts / judgeExpertNatalTiaohouUse | 네 기둥, 절기, 지지 관계, 천간 합의 작용, 뿌리 손상·구응을 입력으로 받아 계절별 필요와 유효·조건부 경로를 반환. 월령·천간 조합 규칙을 별도 보유 | expert-natal-tiaohou-use.test.ts. 한국어 tiaohouUseLines에 연결 |
| 병약용신 | src/interpretation/expert-natal-bingyak-use.ts / judgeExpertNatalBingyakUse | 병 후보, 병의 위치·작용 경로, 약 후보의 실제 연결, 지장간·천간 합·근 상태, 부작용 경로를 평가해 disease / medicine route와 resolved·medicine_constrained·complex·withheld 등의 상태를 반환 | expert-natal-bingyak-use.test.ts. 한국어 bingyakUseLines에 연결 |
| 통관용신 | src/interpretation/expert-natal-tongguan-use.ts / judgeExpertNatalTongguanUse | 실제 충돌 경로, 중재 오행 후보, 지지·천간 관계, 합의 성립, 부작용을 입력으로 받아 통관 후보·경로·조건·유보 사유를 반환 | expert-natal-tongguan-use.test.ts. 한국어 tongguanUseLines에 연결 |
| 종격용신 | src/interpretation/expert-natal-jonggyeok-use.ts / judgeExpertNatalJonggyeok | 신강약, 격국, 일반 용신, 다른 방법론 결과, 잔존 방국·삼합 근거를 입력으로 받아 종격 후보와 성립 상태를 반환. 종재·종관살·종아·종강·종왕·전왕 6개 유형 정의 | expert-natal-jonggyeok-use.test.ts. 한국어 jonggyeokUseLines에 연결 |
| 여섯 방법론 통합 | src/interpretation/expert-natal-integrated-yongshin.ts / classifyExpertNatalYongshinRelationship, buildExpertNatalIntegratedYongshin | 격국·억부·조후·병약·통관·종격의 독립 결과를 받아 방법론별 후보·근거·관계·역할별 종합을 반환 | expert-natal-integrated-yongshin.test.ts. 한국어 통합 판독에 연결 |
| 통합 평가 조립 | src/interpretation/expert-natal-research-assessment.ts / buildExpertNatalResearchAssessment | 동일 명식의 증거 실행을 확인한 뒤 신강약, 격국, 여섯 용신 방법론, 과거 비교 데이터를 시나리오별로 조립. 반환값은 researchOnly=true | expert-natal-research-assessment.test.ts. 한국어 판독·CLI·HTML에서 사용 |

### 구현 경계

- 신강약 판정은 여섯 용신 방법론 중 하나가 아니라, 격국·억부·다른 방법론이 참조하는 기초 판정입니다.
- 격국 판정과 격국용신은 별도 단계입니다. 격국 후보를 확정하는 일과 해당 격의 기능적 용신을 판단하는 일을 분리합니다.
- 통합 엔진에 들어가는 여섯 결과는 geju, fuyi, tiaohou, bingyak, tongguan, jonggyeok입니다.
- 각 방법론은 자체 claim, 근거 경로, 출처·규칙 색인 및 유보 사유를 보존합니다.
- 통합 모듈은 src/index.ts의 공개 패키지 export에서 확인되지 않았습니다. 현재 확인된 연결은 내부 평가·한국어 판독·CLI·HTML 경로입니다. 상품용 공개 API에 연결됐다고 판단하면 안 됩니다.

## 4. 원국 통합 엔진 V1의 실제 데이터 흐름

buildExpertNatalResearchAssessment는 동일한 CanonicalSajuSnapshot을 기준으로 증거 실행의 무결성, snapshot ID, 계산 해시가 일치하는지 확인합니다. 이후 시나리오별로 신강약 판정과 격국 판정을 만들고, 격국용신·억부·조후·병약·통관·종격 결과를 각각 독립적으로 계산합니다. 마지막에 buildExpertNatalIntegratedYongshin으로 여섯 결과를 결합합니다.

통합 엔진이 분류하는 방법론 간 관계는 다음과 같습니다.

- common_direction: 동일한 유효 작용 경로와 역할에서 확인된 유리 방향이 일치
- complementary: 서로 다른 역할·경로의 확인된 유리 작용이 보완
- conditional_coexistence: 역할·경로가 다르거나 조건부 근거여서 공존 가능성을 유지
- actual_opposition: 동일한 유효 경로와 역할에서 확인된 방향이 실제로 반대
- withheld: 비교 가능한 작용 근거가 부족해 관계 판정을 유보

6개 방법론의 쌍 조합은 15개입니다. 현재 통합 테스트 설계에는 다음 제약이 명시되어 있습니다.

- 같은 오행이라는 이유만으로 충돌로 보지 않음
- 오행 빈도나 다수결을 우선순위로 사용하지 않음
- 단일 승자나 primaryElement를 강제로 만들지 않음
- globalAssignmentAuthorized=false 유지
- 방법론별 확인·조건부 유리, 확인·조건부 불리, 반증 근거를 각 방법론 소속으로 보존

100개 명식 비교를 수행하는 테스트 코드도 존재합니다. 해당 테스트는 여섯 방법론이 모두 존재하고, 관계가 15개이며, 단일 승자를 강제하지 않는지 확인합니다. 다만 현재 버전에서 이 테스트가 통과했다는 종료 코드·JSON 결과는 확보되지 않았습니다.

## 5. 기존 방법론 비교 자료와 연구 문서

### 194건 방법론 비교 자료

- 원본 비교 결과: saju-bingyak-method-conflict-review.json
- 통합 평가가 사용하는 데이터: src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json
- 두 JSON 파일의 SHA-256이 동일함을 확인했습니다.
- 총 194개 명식, 충돌·비교 행 421개입니다.
- 통합 평가 테스트가 확인하는 methodScope는 geju, fuyi, tiaohou, bingyak 4개입니다. tongguan과 jonggyeok의 과거 비교 자료까지 포함한 데이터는 아닙니다.
- 명식 입력과 네 기둥이 정확히 일치하는 경우에만 과거 사례를 연결합니다. 유사 명식에 대한 추정 매칭은 하지 않습니다.
- 분류 건수: 명식 단위 coexisting_methods 0, opposite_direction 0, same_evidence_different_reading 15, method_withheld 9, evidence_insufficient 170.
- 충돌 행 단위: coexisting_methods 0, opposite_direction 0, same_evidence_different_reading 17, method_withheld 10, evidence_insufficient 394.

CLI 실행 스크립트는 readingMode에서 이 데이터 파일을 읽고 buildExpertNatalResearchAssessment에 legacyComparisonBaseline으로 전달합니다. 따라서 과거 비교 자료는 단순 보관에 그치지 않고 현재 내부 CLI 평가 경로에 연결되어 있습니다.

### 실제 존재하는 연구 문서

- docs/research/jonggyeok-v1-classification.md
- docs/research/jonggyeok-v1-final-validation-2026-11-29.md
- docs/research/myeongha-expert-methodology-profile-v1.md
- docs/research/myeongha-tiaohou-v1-methodology.md
- docs/research/myeongha-tiaohou-v1-500-sample-audit.md
- docs/research/myeonghwa-bingyak-v1-final-review-2026-11-29.md
- docs/research/myeonghwa-bingyak-v1-validation-2026-11-29.md

### 요청된 파일명과 실제 파일명의 차이

요청한 docs/research/myeongha-bingyak-v1-final-review-2026-11-29.md는 존재하지 않습니다. 실제 파일은 myeonghwa-bingyak-v1-final-review-2026-11-29.md입니다. validation 문서도 myeonghwa 철자로 존재합니다. 파일명 차이를 무시하고 같은 이름이라고 보고하지 않습니다.

병약 최종 검토 문서의 대표 명식 패킷은 A~D 네 사례입니다. 병 확인·약 작용 확인, 병은 확인되나 유효 약 없음, 복수 병·복수 약의 복합, 다른 병을 악화시킬 가능성이 있는 약 후보의 네 유형입니다. 이것은 병약 전용 사례이며 통합 엔진용 대표 명식 6개 패킷이 아닙니다.

해당 문서에 적힌 신규 생년월일 기반 100건은 병약용신 검증입니다. 통합 엔진의 100개 명식 테스트와 동일한 실적으로 계산하지 않습니다.

## 6. 테스트 및 실행 결과 복구

### 과거 실행 결과와 현재 통합 이후 실행 결과 구분

| 기록 | 결과 | 실행 시점 및 의미 |
|---|---:|---|
| saju-final-regression-report.json | 1,014/1,014 통과 | 2026-11-28 17:15 UTC. 통합 엔진 생성 전의 기존 회귀 |
| saju-jonggyeok-baseline-1106-20261129.json | 1,106/1,106 통과 | 2026-11-29 08:00 UTC. 통합 엔진 파일 생성 전. 47개 테스트 파일, 106개 테스트 스위트 |
| saju-jonggyeok-targeted-133-20261129.json | 133/133 통과 | 종격 전용 test/expert-natal-jonggyeok-use.test.ts. 통합 엔진 생성 전 |
| saju-jonggyeok-tiaohou-11-20261129.json | 11/11 통과 | 조후 전용 테스트. 통합 엔진 생성 전 |
| saju-v1-final-regression-batch-1~5.json | 합계 1,058건 | 46개 테스트 파일 실행 기록. 초기 9건 실패 |
| saju-v1-final-batch1-rerun.json | 734/734 통과 | 배치 1 재실행 |
| saju-v1-final-batch5-rerun.json | 140/140 통과 | 배치 5 재실행 |
| saju-v1-final-corrected-tests.json | 7 통과, 616 건너뜀 | 7개 실패 사례를 선택한 부분 실행. 전체 통과가 아님 |
| saju-v1-final-corrected-root-tests.json | 2 통과, 111 건너뜀 | 2개 추가 실패 사례의 부분 실행. 전체 통과가 아님 |
| .saju-integrated-full-suite.log | 최종 결과 불명 | 출력 로그는 있으나 Test Files/Tests 요약과 종료 코드가 없음 |

### 46개 회귀 파일 목록의 불일치

- .saju-final-regression-files.txt에는 46개 파일이 기록되어 있습니다.
- 실제 batch-1~5 JSON 결과를 합친 파일도 46개입니다.
- 두 목록의 교집합은 45개입니다.
- manifest에는 있으나 실제 batch 결과에 없는 파일: test/expert-natal-research-assessment.test.ts
- batch 결과에는 있으나 manifest에 없는 파일: test/expert-natal-tongguan-use.test.ts
- scripts/saju-expert-v1-regression-744.json은 37개 파일, 744개 테스트 수를 적은 목록 파일입니다. 이 파일 자체는 실행 결과가 아닙니다.
- 따라서 batch-1~5 결과를 .saju-final-regression-files.txt에 적힌 정확한 46개 파일 전체를 실행한 결과라고 보고하면 안 됩니다.

### 통합 전후 테스트 범위

현재 test/expert-natal-integrated-yongshin.test.ts는 5개 테스트를 포함하지만, 주로 geju·fuyi 두 가상 방법론 증거를 사용해 관계 분류기를 검증합니다. 여섯 실제 엔진의 전체 연결을 검증하는 단독 테스트 결과는 찾지 못했습니다.

현재 test/expert-natal-research-assessment.test.ts는 494줄이며 48개 테스트를 포함합니다. 이 중 하나는 100개 명식을 순회해 여섯 방법론, 15개 관계, 단일 승자 미강제, 전역 용신 배정 금지를 확인합니다. 이 파일은 .saju-final-regression-files.txt에는 있지만 batch-1~5 실행 결과에는 없습니다. 1,106건 결과에는 같은 파일의 이전 버전이 포함됐으나 현재 파일은 그 실행 이후 수정되었습니다.

따라서 100개 통합 명식 테스트는 코드에 존재하지만, 현재 코드 버전의 완료된 실행 결과로 인정할 수 없습니다. 별도로 언급된 189/189 집중 테스트도 해당 수치와 일치하는 JSON, 로그, 종료 코드 또는 연구 문서를 찾지 못했습니다.

### 500명 × 8개 메뉴 결과의 범위

saju-v1-final-500-eight-menu.json은 500개의 고유 출생 일시와 500개의 고유 계산 해시를 기록합니다. 전체 사주, 직업·커리어, 재물, 연애·관계, 사업, 올해, 이번 달, 삶의 단계의 8개 메뉴에서 각각 500개 결과가 생성되어 총 4,000개 메뉴 출력에 해당합니다. 메뉴별 읽을 수 있는 텍스트는 500개이며 계산 실패는 0건으로 기록되어 있습니다. 다만 재물 메뉴에는 가용한 T5 관찰 경로가 없는 2개 사례가 근거 부족으로 남아 있습니다. 이는 계산 실패와 구분해야 합니다.

그러나 실행 스크립트 scripts/saju-500-eight-menu-audit.mjs는 기존 다섯 원국 메뉴와 세 시간 메뉴를 실행하며 buildExpertNatalResearchAssessment 또는 buildExpertNatalIntegratedYongshin을 호출하지 않습니다. 따라서 이 4,000개 출력은 기존 메뉴 파이프라인 회귀 자료이지, 여섯 방법론 통합 엔진의 4,000건 검증이 아닙니다.

500명 병약 표본은 별도 자료입니다. 병약 전용 표본에서 확정 1건, 조건부 13건, 유보 304건, 병 미확인 182건으로 기록되어 있습니다. 병약 결과를 전체 통합 엔진의 검증 결과로 바꾸어 해석하지 않습니다.

## 7. 최초 회귀 실패 7건과 추가 실패 2건

### 최초 배치 1: 10개 테스트 파일, 734건 중 7건 실패

초기 JSON은 727 통과, 7 실패를 기록합니다. 실패는 6개 파일에 분포합니다.

1. test/expert-natal-bingyak-use.test.ts:443
   - 테스트: 병약용신 V1 한국어 판독에 병의 원인·작용 경로·약의 효력·방법론 충돌이 출력된다
   - 오류: expected undefined to be defined
   - 병약 한국어 판독 섹션 또는 대상 출력이 정의되지 않았다는 실패입니다.

2. test/expert-natal-fuyi-use.test.ts:198
   - 테스트: 신약 식신격의 재성은 격국용신과 억부 기신의 국소 충돌을 보존한다
   - 오류: 실제 문자열에 '격국·억부 충돌 검토'가 포함되지 않음
   - 통합 판정 Claim으로 시작하는 출력이 기존 한국어 문구를 포함하지 않았습니다.

3. test/expert-natal-geju-judgment.test.ts:283
   - 테스트: 식신이 직접 생하는 재성의 자리는 일간 강약과 독립적으로 성격 근거가 된다
   - 오류: undefined와 string을 대상으로 한 contain assertion 조합이 유효하지 않음
   - 기대한 한국어 격국 판독 문자열이 정의되지 않았습니다.

4. test/expert-natal-geju-judgment.test.ts:446
   - 테스트: 실제 생시 미상 명식은 가능한 출생 시나리오마다 독립적인 판독을 만든다
   - 오류: expected [] to have a length of 2 but got 0
   - 생시 미상 명식의 두 시나리오가 반환되지 않았습니다.

5. test/expert-natal-geju-use.test.ts:146
   - 테스트: 신약 식신격의 재성은 억부 판정과 독립적이다
   - 오류: 실제 문자열에 '격국용신: 확정'이 포함되지 않음

6. test/expert-natal-strength-coverage.test.ts:547
   - 테스트: 강약과 특수격 조건의 근거 보존 및 반복 실행
   - 오류: 실제 한국어 원국 출력에 '일반 강약 조건을 검토합니다'가 포함되지 않음

7. test/expert-natal-strength-judgment.test.ts:381
   - 테스트: 기존 한국어 판독에서 다섯 강약 분류를 출력하고 생시 미상 시나리오를 분리
   - 오류: 실제 한국어 원국 출력에 '종합 판정은 신강입니다.'가 포함되지 않음

### 추가 배치 5: 6개 테스트 파일, 140건 중 2건 실패

8. test/natal-bureau-support-restoration.test.ts:357
   - 오류: 실제 한국어 출력에 '삼합의 효력을 유지합니다'가 포함되지 않음

9. test/natal-clash-root-effect.test.ts:147
   - 오류: 실제 한국어 출력에 '사화의 근은 지원을 이어갑니다'가 포함되지 않음

### 실패 후 상태와 원인 판정

- batch-1 전체 재실행은 734/734 통과입니다.
- batch-5 전체 재실행은 140/140 통과입니다.
- 별도 부분 재실행은 최초 7개 사례 7/7, 추가 2개 사례 2/2 통과를 기록합니다.
- 현재 테스트 소스에는 위에서 실패했던 한국어 기대 문구들이 여전히 존재합니다. 기대 문구를 단순 삭제하거나 낮춘 흔적은 확인하지 못했습니다.
- 다만 최초 실패 이후 일부 테스트 파일이 수정된 타임스탬프가 확인됩니다. 최초 7개 관련 테스트는 11:55~11:56 UTC에 수정되었고, 추가 2개 테스트는 12:01 UTC 이후 수정되었습니다. 현재 테스트 파일이 미추적 상태이므로 최초 버전과의 Git diff는 불가능합니다.
- 한국어 reader 파일도 12:01 UTC에 수정됐습니다. 그러나 최초 7개 부분 재실행 통과 결과는 이 reader 수정 시각보다 앞섭니다.
- 따라서 후속 재실행에서 통과한 사실은 확인되지만, 각 실패가 코드 수정·테스트 fixture 변경·테스트 실행 조건 중 무엇으로 해결됐는지는 현재 증거만으로 확정할 수 없습니다.
- 현재 코드에서 실패를 다시 실행하지 않았으므로 현재 재현 여부도 미확인입니다.

## 8. 한국어 CLI와 HTML

### 실제 연결 경로

package.json의 saju:read는 빌드 후 scripts/natal-five-domain-multifactor-research-demo.mjs를 --read 모드로 실행합니다. 이 스크립트는 내부 평가 함수 buildExpertNatalResearchAssessment를 호출하고, 194건 비교 baseline JSON을 읽어 전달합니다. 한국어 reader는 다음 13개 섹션을 생성합니다.

1. 원국 종합 요약
2. 신강·신약·중화
3. 격국 및 성립 상태
4. 격국용신
5. 억부용신
6. 조후용신
7. 병약용신
8. 통관용신
9. 종격용신
10. 최종 용신 종합
11. 희신·기신 종합
12. 방법론 간 공존·보완·상반 관계
13. 주요 근거 및 유보 사유

### 실제 파일 확인

- saju-integrated-v1-review.html: 존재. UTF-8 strict decode 성공, meta charset UTF-8, html lang=ko, 위 13개 섹션 제목이 모두 포함됨.
- 이 HTML의 마지막 수정 시각은 2026-11-29 11:25 UTC입니다. 한국어 reader 소스는 12:01 UTC에 수정됐으므로 현재 소스와 동일한 최종 출력물이라고 단정할 수 없습니다.
- .integrated-edge-render.log는 0바이트입니다. 통합 review HTML에 대한 브라우저 렌더 결과·DOM 캡처·스크린샷은 확인되지 않았습니다.
- saju-jonggyeok-v1-final.html 및 saju-jonggyeok-v1-final-cli-utf8.txt는 08:28 UTC 무렵 생성된 자료입니다. 통합 엔진 파일 생성 시각보다 앞서므로 통합 V1의 최종 출력 증거가 아닙니다.
- 이 구형 Jonggyeok HTML에 대해서는 Edge headless DOM 및 PNG가 임시 폴더에 존재합니다. 이는 구형 독립 출력의 브라우저 검증이지 통합 HTML의 브라우저 검증은 아닙니다.
- 프로젝트 안의 saju-jonggyeok-v1-browser-dom-20261129.txt는 0바이트입니다.

### 남은 출력 검증

현재 소스 기준으로 saju:read를 다시 실행하고, 새 UTF-8 HTML을 생성한 뒤 Edge 브라우저에서 실제 DOM과 스크린샷을 확보해야 합니다. 기존 Jonggyeok HTML의 브라우저 캡처를 통합 HTML 검증으로 재사용하면 안 됩니다.

## 9. 빌드·TypeScript·ESLint

### package.json 기준 환경

- Node.js 요구 버전: >=24 <25
- packageManager: npm@11.17.0
- TypeScript: 6.0.2
- Vitest: 4.1.10
- ESLint: 10.8.0
- test 명령: vitest run
- typecheck: tsc -p tsconfig.json --noEmit
- build: tsc -p tsconfig.build.json
- lint: eslint .

### 확인된 기록

- .saju-jonggyeok-typecheck-rerun-exit-20261129.txt: 종료 코드 0
- .saju-jonggyeok-build-rerun-exit-20261129.txt: 종료 코드 0
- 두 기록은 통합 엔진 파일 생성 전의 실행입니다. 현재 통합 소스 전체에 대한 TypeScript·빌드 성공 증거로 인정하지 않습니다.
- saju-final-lint-report.txt는 npm run lint 전체 실행 결과이며 18개 오류를 기록합니다.
- 오류는 여러 감사 스크립트의 process/console no-undef, yeoul career 스크립트의 process/console no-undef, expert-natal-tiaohou-use.ts의 type-only import 2건 및 사용되지 않는 status 대입 1건입니다.
- 별도의 ESLint 종료 코드 0 파일은 있으나 대응하는 명령 로그가 없어 전체 eslint . 실행인지 변경 파일 한정 실행인지 확인할 수 없습니다. 전체 ESLint 성공으로 취급하지 않습니다.
- 통합 엔진 생성 이후의 전체 typecheck·build 결과는 확인되지 않았습니다.
- npm run check는 lint → typecheck → test → build → preview:research:smoke 순서이므로, 현재 전체 lint 오류가 남은 상태에서 실행하면 첫 단계에서 실패할 수 있습니다. 이번 인수인계 조사에서는 실행하지 않았습니다.

## 10. 현재 남은 과제

1. 통합 전 1,106/1,106 결과를 최종 통합 검증으로 잘못 인용하지 않도록 기준을 분리합니다.
2. 현재 test/expert-natal-integrated-yongshin.test.ts와 test/expert-natal-research-assessment.test.ts를 실행해 관계 분류와 100개 명식 통합 테스트를 검증합니다.
3. 현재 통합 코드 전체 TypeScript 검사와 빌드를 다시 실행합니다.
4. 전체 ESLint 18개 오류의 현재 유효성을 확인하고 수정 범위를 결정합니다. 규칙을 끄거나 테스트 기대값을 완화하지 않습니다.
5. .saju-final-regression-files.txt의 정확한 46개 파일을 실행합니다. 이전 batch 결과에서 빠진 expert-natal-research-assessment.test.ts를 반드시 포함하고, 추가로 실행된 expert-natal-tongguan-use.test.ts도 별도 포함합니다.
6. 통합 엔진 포함 상태에서 전체 1,106건 회귀를 다시 실행해 현재 스냅샷의 종료 코드와 JSON 결과를 확보합니다.
7. 100개 통합 명식 테스트 결과를 별도 결과 파일로 보존합니다.
8. 대표 명식 6가지 유형의 정확한 정의와 샘플을 복구합니다. 현재 대표 명식 검색 종료 코드는 1이며 결과 파일이 없습니다. 병약 문서의 A~D 네 사례를 여섯 통합 대표 명식으로 대체하지 않습니다.
9. 통합 엔진을 사용하는 한국어 CLI를 다시 실행하고 UTF-8 HTML을 생성합니다.
10. 새 통합 HTML의 실제 Edge 브라우저 렌더링, DOM, 스크린샷을 저장합니다.
11. 검증 결과를 갱신한 뒤에만 원국 통합 V1 완료 여부를 판단합니다.

## 11. 권장 다음 작업 순서

첫 번째 작업은 기능 추가가 아니라 현재 통합 엔진 전용 테스트 두 파일을 실행해 현재 소스의 실제 상태를 확정하는 것입니다.

1. 대상 worktree에서 git status와 파일 해시를 다시 기록합니다. 기존 미추적 파일은 그대로 보존합니다.
2. npx vitest run test/expert-natal-integrated-yongshin.test.ts test/expert-natal-research-assessment.test.ts 를 실행하고 종료 코드와 전체 결과 JSON을 저장합니다. 이 실행에는 100개 명식 비교 테스트가 포함됩니다.
3. npm run typecheck와 npm run build를 실행해 통합 코드의 컴파일 상태를 확인합니다.
4. 새 엔진 및 변경 파일의 ESLint를 확인한 뒤, 전체 lint 오류 18건의 수정 여부를 별도 판단합니다.
5. 정확한 회귀 파일 목록을 재구성해 배치별 실행 결과를 저장합니다. 테스트 manifest와 실행 결과의 파일 목록이 일치하는지 확인합니다.
6. 여섯 대표 명식과 CLI·HTML·브라우저 렌더링을 검증합니다.
7. 모든 종료 코드와 결과 파일을 확인한 후 원국 통합 V1 완료 여부를 판정합니다.

## 12. 실행 명령 참고

- 통합 전용 테스트: npx vitest run test/expert-natal-integrated-yongshin.test.ts test/expert-natal-research-assessment.test.ts
- TypeScript 검사: npm run typecheck
- 빌드: npm run build
- 한국어 통합 판독 및 HTML 생성: npm run saju:read -- [생년월일] [출생시각] [출력 HTML 경로] --sex [male|female|unspecified]
- 전체 테스트: npm test

전체 테스트는 통합 전용 테스트와 컴파일 검증 결과를 먼저 확보한 다음 실행합니다. 1,106건 결과는 현재 버전에서 다시 실행하기 전까지 과거 기준선으로만 사용합니다.

## 13. 주의사항 및 변경 금지

- git reset --hard, git clean -fd, 강제 checkout 금지
- 브랜치 초기화·삭제 금지
- 기존 미커밋 변경 및 미추적 파일 삭제 금지
- 기존 테스트 삭제 및 기대값 완화 금지
- 기존 독립 엔진의 임의 재작성 금지
- 무단 커밋 및 푸시 금지
- 원국 통합 V1 검증이 끝날 때까지 대규모 신규 기능 개발 금지
- 상품 발급·판매·공식 서비스 호출은 계속 HOLD
- 통합 엔진은 researchOnly=true이며 globalAssignmentAuthorized=false 상태를 유지

## 14. 이번 조사에서 수행하지 않은 작업

- 어떠한 기존 소스·테스트·연구 문서도 수정하지 않았습니다.
- 테스트·빌드·TypeScript·ESLint를 새로 실행하지 않았습니다. 기존 실행 기록과 결과 파일만 조사했습니다.
- 브랜치 변경, reset, clean, commit, push를 수행하지 않았습니다.
- 이번에 생성하는 파일은 이 인수인계 문서 하나뿐입니다.

