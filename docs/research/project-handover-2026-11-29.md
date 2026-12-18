# 명하(Saju) 프로젝트 개발 현황 인수인계

## 2026-12-01 — 사주 엔진 V1 최종 기술 개발 종료 (최신 판정)

이 절은 최종 전체 회귀 종료 후 확정한 최신 상태다. 아래 기존 기록은 당시의 역사적 검증 결과로 보존하며, 그중 전체 회귀 미완료·시간 초과·Reader 최적화 미완료 등의 상태는 이 절로 갱신한다.

- **최종 판정: 지원 범위 내 사주 엔진 V1 기술 개발 완료.** 상품 발급·판매 HOLD 유지. 독립 명리학 전문가 검증 및 명리학적 타당성 검증 완료를 뜻하지 않는다.
- 저장소 브랜치 `codex/saju-expert-v1`, 기준 HEAD `659c2d0517a12bea53c6c2edbd7d5c09662c1c26`. 최종 회귀 중 검증 대상 파일 3,867개 변경 0건을 확인한 기존 기록을 승계한다. 추가 코드 수정, 테스트 재실행, 커밋·푸시·초기화·삭제 없음.
- 최종 전체 회귀: 2026-12-01 18:50:25~19:45:58 KST, 테스트 파일 1,690/1,690, 테스트 13,312/13,312 통과, 실패 0, 건너뜀 0, 종료 코드 0. Vitest 실행 시간 3,332.01초(55분 32.01초). JSON 보고서 success=true 및 실제 종료 코드 기록 일치.
- 실행 환경: Windows 11, Node v24.20.0, Vitest 4.1.10, Intel Core i5-9600KF(논리 CPU 6개), RAM 약 32GiB. 동시 실행 수 4개에서 2개로 축소, 캐시 없이 전체 실행. 테스트 제외·필터링·기대값 완화·시간 제한 증가 없음.
- 검증 증거(저장소 루트): `myeongha-v1-closure-20261201-1845.log`, `myeongha-v1-closure-20261201-1845.json`, `myeongha-v1-closure-20261201-1845.exit.json`, `myeongha-v1-closure-20261201-1845.source.json`, `myeongha-v1-closure-20261201-1845-isolated.exit.json`.
- 과거 13,311건 실행의 실패 7건(시간 초과 5건, business.aptitude 근거 누락 및 KST/UTC 종료 경계 각 1건), 이후 13,312건 실행의 시간 초과 1건 및 직전 2건은 최종 전체 회귀에서 모두 통과했다. 직전 13,310/13,312, exit 1의 시간 초과 2건과 이전 InnerCipher 시간 초과 1건의 개별 재검증 18/18, exit 0도 승계한다. 동시 실행 부하를 줄인 최종 실행에서 재발하지 않았으며, 근본적인 자원 경합 원인을 단정하지 않는다.
- 기존 표적 검증 승계: 전문 Reader 통합 6/6, 시간순 판정 및 KST/UTC 경계 40/40, 공식 관계 Reader 3/3, 관계 접근 경계 8/8, 입력 관리 10/10(합계 67/67), business.aptitude 근거 검증 6/6, 합성 명식 84/84. TypeScript·전체 빌드 통과 및 변경 대상 74개 파일 ESLint 오류 0. 최종 회귀는 별도 검증이며 과거 표적 테스트 수를 중복 합산하지 않는다.
- 지원 범위: 원국 6개 방법론 및 원국 통합, 대운·세운·월운 통합, 시간별 개별 및 최종 통합 방법론, 시점별 종합 판정, 9개 분야 종합 통변, 심화 챕터 35개, 궁합·신살, 공통 Reader, Claim/Evidence 추적, 최대 120개월 시계열, 한국어 CLI/HTML. 챕터 지원 19개·부분 지원 15개·미지원 1개(재회) 유지. 부분 지원과 미지원은 연구 범위의 한계이지 전체 지원을 뜻하지 않는다.
- 기존 Reader 성능 실측 승계(이번 마감에서 재측정하지 않음): 12/24/60/120개월 전체 실행 시간 34.87/56.81/130.05/321.47초, Claim 4,052/6,474/12,469/26,161개. 120개월 시계열 241구간·240전환, Claim/Evidence 각 26,161개, 미해결 근거 참조 0, 한국어 CLI·HTML 생성 성공. 종전 약 381초 대비 개선, Reader 자체 처리 165.15초, 최대 메모리 약 4.35GiB. 기존 성능 기록은 최종 회귀와 구분한다.
- 기술 부채: 전체 ESLint 기존 기준선 오류 10,227건(생성 산출물 및 기존 파일 중심), 최대 메모리 4.35GiB의 운영 성능 검토 및 장기 실행 자원 관리. 이번 변경 파일의 lint 오류 0과 전체 lint 실패를 구분한다. 최종 회귀에서 미해결 테스트 실패 0건; 알려진 추가 코드 수정 필요 결함 없음.
- 후속 연구: 독립 명리학 전문가 검증, 실제 명식 기반 희소 관계 및 방법론 검증, 부분 지원/미지원 챕터의 명리학적 한계, 운영 부하·성능 검증. 질문별 해석 엔진, 챗봇, 신규 기능, 추가 챕터 보강에는 착수하지 않는다. 상품 발급·판매는 별도 승인 전 HOLD.

## 2026-12-01 — 제품 소유자 확정: 분야 확장 및 선택형 심화 챕터

이 절은 현재 활성 개발 순서에 대한 최신 결정이며, 아래 과거 7단계 및 인수인계 기록과 상충하는 순서·완료 조건보다 우선한다. 기존 연구·검증 기록과 상품 발급 HOLD는 유지한다.

- 기존 분야별 종합 통변 V1을 먼저 완료한다. 진행 중인 24개 대조 유형 및 신살 보강 범위는 변경하지 않는다.
- 이후 건강 → 학업·시험 → 9개 분야 심화 챕터 → 궁합 → 질문별 해석 → 기존 명리학 기능 잔여 보강 → 전체 종합·성능 검증 순서로 진행한다.
- 독립 명리학 전문가 검증(종전 17번)은 필수 로드맵 및 완료 조건에서 제외한다. 문헌 근거, 기술 검증, 실제 명식 검증의 한계 기록은 유지한다.
- 공통 원국 해석은 기반으로 유지한다. 성향·기질은 원국에, 이동·변동은 시간별 판정 및 관련 분야에, 명예는 직업에, 귀인은 인간관계에 포함한다.

| 해석 분야 | 심화 챕터 후보 |
| --- | --- |
| 재물 | 재물 획득·축재·재산 관리·투자 성향 |
| 직업 | 적성·취업·이직·승진·명예 |
| 사업 | 적성·창업·경영·동업·확장 |
| 연애 | 새로운 인연·관계 발전·재회 |
| 인간관계 | 귀인·인복·협력·경쟁 |
| 결혼·배우자 | 배우자 구조·결혼·부부관계 |
| 가족·육친 | 부모·형제자매·자녀·가족관계 |
| 건강 | 전통적 체질·신체 균형·시기별 변화 |
| 학업·시험 | 학습 성향·시험·진학·전공 적성 |

건강·학업은 기존 공통 판정 엔진을 재사용하고 문헌 기반 분야 규칙을 추가한다. 건강은 의학적 진단이나 질병 예측이 아니며 재회·합격·투자 결과 등을 확정하지 않는다. 심화 챕터는 독립 실행·출력·근거 추적 가능한 해석 단위로 구현한다. 구체적인 챕터 구성은 근거 검증 후 확정한다.

상품화 단계에서는 기본 상품 + 선택형 유료 심화 챕터를 적용한다. 구매 전 체크박스 선택, 가격 합산, 구매 후 추가 구매, 챕터별 열람 권한, 기존 판정 재사용, 중복 결제·발급 방지를 지원한다. 가격과 기본 제공 범위는 추후 확정한다. 기존 11개 유료 메뉴 정책을 즉시 변경하거나 신규 발급을 승인하지 않는다. 상품 발급 HOLD 유지.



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



## 2026-11-30 시간별 격국·종격 구조 변화 구현

- 상세 기록: `docs/research/temporal-pattern-condition-effects-2026-11-30.md`
- 신규 모듈 `src/reading/expert-temporal-pattern-effects.ts`를 추가하고 기존 시간 통합 엔진의 대운·세운·월운, 교차 구간 및 시점 종합에 연결했습니다.
- 격국은 핵심 기능 경로·상신·파격 검토·기존 손상 요인 약화 및 구응 후보를 별도 판정합니다. 종격은 여섯 유형의 목표 기세·독립 통근·순수성 반대 경로·일반 억부 재검토 후보를 분리합니다.
- 실제 기간 중첩이 있는 구간만 결합하며 원국 Claim·Evidence·격국·종격 판정은 변경하지 않습니다. 파격·유형 재분류·영구 구조 변경은 확정하지 않습니다.
- 84개 대조 명식, 관련 269/269 테스트, TypeScript·ESLint·빌드 및 한국어 CLI·HTML·Edge headless DOM 검증을 통과했습니다.
- 남은 과제: 비고립 형·해·파 중첩 효력, 기존 구응의 시간별 소멸·유지 재판정, 이후 억부·조후·병약·통관 시간별 기능 연결.
- 상품 발급 HOLD 유지. 커밋·푸시·브랜치 초기화 없음.

## 2026-11-30 시간별 억부용신 조절 작용 구현

- 상세 기록: docs/research/temporal-fuyi-adjustment-effects-2026-11-30.md
- 신규 모듈 src/reading/expert-temporal-fuyi-effects.ts를 추가하고 대운·세운·월운 개별 구간, 중첩 구간 및 실제 시점에 연결했습니다.
- 원국 억부 Claim·방향·신강약은 기준선으로 보존하며, 기존 원인·조절 경로의 강화·약화·제한·손상·구응과 신규 시간 경로를 독립 판정합니다. 억부용신 재선정과 원국 변경은 금지 상태입니다.
- 시간별 억부 관련 84개 명식 대조군, 3개 테스트 파일 12/12 통과, TypeScript·변경 파일 ESLint·빌드·연구 미리보기 smoke 및 한국어 CLI/UTF-8 HTML 검증을 통과했습니다.
- 남은 검증: 재성 소모의 실제 명식 사례, 실제 방법론 충돌 사례, 전체 회귀·전체 ESLint, Edge DOM 검증, 복합 형·해·파 및 구응의 시간별 유지·소멸.
- 상품 발급 HOLD 유지. 커밋·푸시·브랜치 초기화 없음. 다음 방법론 단계는 조후용신 시간별 작용입니다.

## 2026-11-30 조후용신 시간별 작용 V1

- 상세 기록: `docs/research/temporal-tiaohou-climate-effects-2026-11-30.md`
- `src/reading/expert-temporal-tiaohou-effects.ts`에서 ClimateAxisChange 타입 오류 4건을 해결하고, 한기·온기·건조·습기 강도를 기존 월령 기후 분류에서 각각 독립적으로 비교하도록 보완했습니다.
- 각 축은 낮음·중간·높음의 정성 단계와 강화·완화·변화 없음·유보 결과를 별도로 보존합니다. 단일 온도·습도 변화의 역방향 복제나 통합 점수 방식은 사용하지 않습니다.
- 원국 조후 Claim·필요 Claim은 불변 기준선으로 유지하며 대운·세운·월운, 절입 전후, 실제 중첩 구간, 기존 경로 및 신규 보완 후보를 시간별 결과로 연결했습니다.
- 84개 고유 명식 대조군에서 네 축 각각 강화·완화·유지 사례를 확인했습니다. 한 축만 변화하는 기간 29건도 확인했습니다.
- 검증: TypeScript 통과, 변경 파일 ESLint 통과, 전체 빌드 통과, 시간별 5개 테스트 파일 23건 통과, 원국 조후용신 테스트 11건 통과.
- 한국어 CLI 실행 및 UTF-8 HTML 생성·문자열 검증 완료. HTML은 기본 브라우저에서 열렸으나 `file://` 콘텐츠 읽기는 브라우저 정책상 차단되어 DOM 자동 검증은 수행하지 못했습니다.
- 검증용 HTML: `.myeongha-temporal-tiaohou-check-2026-11-30.html`
- 다음 단계: 원국 병약용신 Claim을 보존하는 병약용신 시간별 작용 V1 구현.
- 상품 발급 HOLD 유지. 커밋·푸시·브랜치 초기화 없음.


## 2026-11-30 병약용신 시간별 작용 V1 구현 및 기술 검증

- 상세 기록: `docs/research/temporal-bingyak-effects-2026-11-30.md`
- 시간별 병약 엔진 `src/reading/expert-temporal-bingyak-effects.ts`를 기존 원국 병약 판정과 시간 통합 계층에 연결했다. 대운·세운·월운 개별 구간, 대운·세운 및 세운·월운 교차 구간, 실제 시점 결과를 별도로 보존한다.
- 원국 병·약·구응 Claim을 기준선으로 유지하고 시간별 Claim·Evidence를 별도 생성한다. 원국 Claim 변경, 병·약·구응 재작성, 용신 재선정 및 상품 발급은 계속 금지 상태다.
- 한국어 HTML에 기존 병·약·구응, 시간별 변화, 신규 병·약 후보, 방법론 관계, 부작용·과잉 제거 위험 및 유보 사유를 연결했다. CLI에도 시간별 병약 요약을 추가했다.
- 신규 합성 명식 84개 검증: 346개 운 구간 결과 및 346개 시간별 Claim 생성. 병 상태는 유보 808·유지 324·약화 2·강화 4, 약 상태는 유보 939·유지 427·제한 9·손상 4, 구응 상태는 유보 1,031·유지 94·제한 9·손상 4였다.
- 주의: 84개 대조군에서 신규 병 후보 0건, 방법론 실제 상반 0건이었다. 따라서 신규 병 발생·새 구응 형성/소멸·실제 방법론 상반 등 희소 작용은 표적 대조 사례가 더 필요하며, 이를 검증 완료로 간주하지 않는다.
- 검증: 병약·통합 대조 2개 파일 7건 통과, 기존 원국 병약·실제 작용·억부·격국·조후 관련 회귀 5개 파일 32건 통과, TypeScript·변경 파일 ESLint·전체 빌드 통과.
- 한국어 CLI 실행 통과. UTF-8 HTML 생성 후 Microsoft Edge Headless DOM 확인 통과(표 168개, 주요 병약·Claim·구응·부작용·HOLD 항목 확인).
- 전체 저장소 테스트와 전체 ESLint는 이번 작업 범위에서 실행하지 않았다. 독립 명리 전문가 검증도 별도 과제다.
- 다음 작업: 신규 병 후보, 구응 경로 형성·소멸, 과잉 제거 및 방법론 상반을 검증하는 표적 대조 사례 보강 후 통관용신 시간별 작용 V1로 인계한다.
- 상품 발급 HOLD 유지. 커밋·푸시·브랜치 초기화 및 기존 사용자 파일 삭제 없음.


## 2026-11-30 병약 시간별 작용 희소 사례 최종 정리

- 상세 기록: `docs/research/temporal-bingyak-effects-2026-11-30.md` 9절.
- 기존 84건·100건, 1,200건 희소 탐색, 2,400건 추가 탐색의 원본 결과를 보존했다. 네 집합의 원본 합계는 3,784건이며, `1970-10-19 00:02 여성` 명식 1건이 두 탐색 집합 사이에서 중복되어 고유 명식은 3,783건이다.
- 1,200건 탐색에서 신규 병 후보 17건(대운 9·세운 6·월운 2), 구응 형성 후보 23건(세운 10·월운 13), 구응 손상·제한 및 부작용 후보를 확인했다. 신규 병 후보는 조건부로 보존했다.
- 2,400건 추가 탐색에서 구응 형성 후보 27건(대운 7·세운 9·월운 11), 동일 경로의 반대 방향 조건부 후보 46건을 확인했다.
- 두 탐색에서 구응 완전 소멸, 과잉 제거, 병 제거 및 실제 방법론 상반은 관찰되지 않았다. 해당 유형과 부작용 재구응은 미검증 연구 과제로 남겼다. 조건부 반대 방향을 실제 상반으로 분류하지 않았다.
- 희소 표적 테스트 12/12, 1,200건·2,400건 탐색 테스트 각각 통과. 병약·원국·시간별 통합 회귀 8개 파일 51/51 통과.
- TypeScript, 변경 파일 ESLint 및 전체 빌드 통과. 전체 저장소 테스트는 실행 결과를 별도 기록한다.
- 기존 CLI·UTF-8 HTML·Edge Headless DOM 확인 결과를 보존했다. 이번 희소 탐색 정리에서는 생산 판독기 변경이 없어 재실행하지 않았다.
- 상품 발급 HOLD 유지. 독립 명리 전문가 검증은 별도 과제다.


## 2026-12-01 병약용신 시간별 작용 V1 기술 종료

- 상세 기록: `docs/research/temporal-bingyak-effects-2026-11-30.md` 10절. 고유 합성 명식 3,783건, 희소 표적 12/12, 관련 회귀 51/51 및 원국 Claim 불변 검증 보존.
- 전체 저장소 실행: 1,674개 파일(1,672 통과·2 실패), 13,097건(13,095 통과·2 실패), 종료 코드 1. 실패 1은 희소 탐색 테스트의 범위 밖 변수 참조 오류로 해당 참조만 수정해 원래 조건의 단독 재실행 1/1 통과. 실패 2는 배우자 연구 테스트 5초 제한 초과로, 코드 수정 없이 단독 9/9 통과(해당 테스트 2,749ms).
- 두 실패 모두 재검증 통과. 전체 단일 무실패 실행은 확인하지 않았으며 전체 재실행 및 새로운 대량 탐색은 하지 않았다. 생산 병약 엔진의 미해결 회귀 오류는 이번 검증 범위에서 확인되지 않았다.
- 수정 탐색 파일 ESLint 및 TypeScript 통과. 생산 코드 변경 없이 기존 빌드·회귀·Edge DOM 결과 보존. 최신 빌드 CLI 및 HTML 네 사례 확인(신규 병·약 후보, 구응 형성·손상, 부작용 후보, 유보, 원국·시간별 Claim 분리).
- **병약 시간별 V1 기술 완료(검증된 범위)**. 구응 완전 소멸·과잉 제거·실제 부작용 재구응·방법론 실제 상반은 미확인 연구 과제로 이관. 독립 전문가 검증과 상품 발급 승인은 별개.
- 다음 작업은 통관용신 시간별 작용 V1. 이번 작업에서 통관 구현 미착수. 기존 브랜치와 변경 파일 보존, 커밋·푸시·초기화·삭제 없음. 상품 발급 HOLD.


## 2026-12-01 통관용신 시간별 작용 V1 — 구현 진행 및 기술 검증

- 통관 전용 시간 작용 엔진과 독립/중첩 구간 Claim·Evidence, 한국어 CLI/HTML 연결. 원국 판정 및 기존 방법론 보존.
- 신규 합성 명식 84건 자동 검증(347 개별, 432 중첩), 추가 달력 기반 합성 명식 2건 수동 실행, 표적 13/13, 관련 회귀 16파일 617/617, TypeScript·변경 파일 ESLint·전체 빌드 통과. CLI 실행/HTML 주요 항목 확인.
- 일부 표적은 상위 판정값 주입 검증. 운 간 실제 통근 효력, 신규 부작용/대립 완화 및 방법론 실제 상반·보완에 대한 판정/검증 보강 필요. V1 전체 기술 완료 선언 보류. 전체 저장소 단일 무실패 실행 및 독립 전문가 검증 미실행.
- 상세: docs/research/temporal-tongguan-effects-2026-12-01.md. 다음은 통관 잔여 보완과 검증 후 여섯 방법론 최종 시간별 통합. 상품 발급 HOLD, 기존 작업 보존, 커밋/푸시/초기화 없음.


## 2026-12-01 통관용신 시간별 작용 V1 — 잔여 보강 및 기술 완료

- 운 사이 국소 통근 가능·강화·제한·보완을 공통 기간과 정확한 근거로 판정하고, 중간 경로의 강화와 양단 전체 연결을 분리했다. 신규 통관 부작용 후보와 독립 방법론 공통 방향·상호 보완·조건부 양립·실제 상반·유보를 기존 시간 판정 및 Evidence에 연결했다.
- 기존 합성 명식 86건과 표적 13건 보존. 추가 표적 25/25, 최종 관련 회귀 17파일 642/642, TypeScript·변경 파일 ESLint·전체 빌드 통과. CLI 및 UTF-8 HTML/Edge DOM 검증 완료(표 311개). 기존 두 합성 입력의 24개 기간에서 운 간 통근 12건, 신규 연결 후보 6건, 부작용 후보 124건, 상호 보완 19건, 실제 상반·직접 부작용 귀속 0건(중복 맥락 포함 관찰 수).
- **통관 시간별 V1 기술 완료(연구 범위).** 실제 상반과 직접 부작용 귀속은 독립 근거 주입 표적에서 구조 검증했으며 실제 출생 명식 실증 및 전문가 독립 검증은 별도 연구 과제. 전체 저장소 추가 실행은 309.87초에 장시간으로 종료하여 단일 무실패 미확인. 이전 병약 연구 과제 보존.
- 상세: docs/research/temporal-tongguan-effects-2026-12-01.md. 다음은 여섯 방법론의 시간별 최종 통합 판정 엔진 V1. 이번 작업에서 미착수. 상품 발급 HOLD, 기존 브랜치·미커밋·미추적 보존, 커밋/푸시/초기화/파일 삭제 없음.


## 2026-12-01 여섯 방법론 시간별 최종 통합 판정 V1 — 기술 완료(연구 범위)

- 기존 원국·6개 독립 시간 판정 및 계산을 유지하고 각 시간 범위의 실제 근·기능 결산·독립 Claim/Evidence로 공통 작용, 상호 보완, 조건부 양립, 실제 상반, 유보를 분류했다. 15개 쌍 및 복수 관계 집합·동일 기능 중복 제거·비전이·시간 분리·부작용/성립/제약 근거를 연결했다. 기존 시간 결과 참조용 격국·억부·조후·종격 Claim과 최종 통합 Claim 발행.
- 신규 합성 명식 84건(776개 범위, 비교 가능 766, 비교 불가 10, 대운 경계 5), 추가 전용 26/26, 관련 20파일 689/689 통과. TypeScript·ESLint·빌드·CLI·한국어 HTML/Edge DOM 및 diff 검사 통과. 기존 1974-02-06 합성 명식의 1986년 2월에서 공통·보완 관찰; 실제 상반 등 희소 유형은 합성 독립 Claim 표적으로 검증. 신규 대조군의 확정 관계 0건은 연구 한계로 기록했다.
- 전체 저장소 단일 무실패 실행과 전문가 독립 검증은 별도 미완료. 이번 단계에서 이전 장시간 전체 테스트를 반복하지 않았다. 병약·통관 연구 과제 보존. 상세: docs/research/temporal-final-integration-2026-12-01.md.
- 다음 단계는 대운·세운·월운 시점별 종합 판정 엔진 V1. 이번 작업에서 미착수. 기존 브랜치/작업 상태 및 상품 발급 HOLD 유지, 커밋·푸시·초기화·파일 삭제 없음.

## 2026-12-01 대운·세운·월운 시점별 종합 판정 V1 — 기술 완료(연구 범위)

- 기존 시간 계산·원국·여섯 방법론·시간별 최종 통합을 재사용. 실제 입춘·절입·대운 교체 경계, 인접 변화/지속/신규/종료/회복, 조건과 원인 근거, 독립 운과 중첩 범위, 부분 관찰 및 Claim/Evidence 연결 구현. 대표 기존 판정 JSON 해시 3/3 불변. 분야별 통변 및 사건 예측 미구현.
- 신규 합성 84명식/340구간/256전환, 전용 39/39, 최종 관련 회귀 26파일 1,083/1,083. TypeScript·ESLint·빌드·한국어 CLI/HTML·Edge DOM 검증 완료. 연구 기록: docs/research/temporal-chronology-2026-12-01.md.
- 희소 실제 명식/독립 전문가 검증, 최대 관찰 범위 성능 검증, 전체 저장소 단일 무실패 미확인. 병약·통관·최종 통합 후속 연구 과제 유지.
- 다음: 분야별 종합 통변 V1. 기존 T5~T9 및 대운 해석의 미완성 범위 조사부터 시작. 기존 브랜치/작업 보존, 커밋·푸시·초기화·파일 삭제 없음. 상품 발급 HOLD.

## 2026-12-01 분야별 종합 통변 V1 — 5분야 연결 부분 구현, 전체 완료 보류

- 기존 T5/T6/T8/T9/대운 및 Reader 조사. 전체 원국·재물·직업·사업·관계 기존 의미 문단에 동일 명식/정확한 십신 위치·근·기능·방법론 관계 및 대운·세운·월운 작용 변화/지속/제약 연결. 기존 연간·월간 활성 주제 규칙과 Narrative 재사용. 새 의미론/상품/사건 예측 없음.
- 신규 고유 합성 명식 84건, 전용 7/7, 기존 관련 회귀 48파일 1,258/1,259 후 기존 입춘 timeout 파일 단독 39/39 통과. TypeScript·ESLint·빌드·한국어 CLI/HTML 주요 항목 확인. 이전 판정 및 기존 테스트 기대값 유지.
- 가족은 계산 관찰, 배우자는 일지 위치만 연결. 가족·육친, 결혼·배우자 실제 의미, 연애/일반 관계 분리, 신살 등록 규칙 및 의미 부족. 5분야 의미 종합 자체, T9 추가 주제, 독립 대운 의미와 요청 24유형 세부 대조 검증도 잔여. 전체 분야별 통변 V1 완료 선언 보류. 다음은 이 잔여 구현/출처 검증; T10/T11 미착수.
- 상세 인벤토리 및 결과: docs/research/expert-domain-reading-2026-12-01.md. 직전 연구/검증 과제 유지. 기존 브랜치·미커밋·미추적 보존, 커밋/푸시/초기화/파일 삭제 없음. 상품 발급 HOLD.

## 2026-12-01 분야별 종합 통변 V1 잔여 보강 — 부분 구현 / 전체 완료 보류

- 기존 5분야의 구조·성립·지원·제한·시간 변화 통변, 연해자평/삼명통회 육친 배정의 문헌 한정 연구용 가족·배우자 구조와 실제 기능, 일반 인간관계/연애 맥락 분리, 독립 대운 판독 구현. 기존 원국·시간 판정/상품 계약 유지. 연애 독립 의미 및 공식 규칙 승격은 미완료.
- 기존 84명식 포함 전용 7+15=22/22 최종 통과, 영향 회귀 25파일 204/204(최종 근 제한 보강 직전), TypeScript/ESLint/빌드/CLI/HTML 검사 및 diff check 통과. 이전 1,259건 기록 보존. 요청 24유형 중 11개 표적(22번 범위 한정), 4개 부분, 9개 미완료/미적용. 상세 출처·대조·미완성은 docs/research/expert-domain-reading-2026-12-01.md.
- 신살 등록 실행 목록 미확인으로 임의 추가 없음. 전수 대조, 독립 분야 의미, 원본 판본·학파 적용 조건 및 기존 희소 사례/전문가/120개월/전체 저장소 검증 잔여. T10/T11 미착수. 브랜치/미커밋/미추적 보존, 커밋·푸시·초기화·삭제 없음. 상품 발급 HOLD.

## 2026-12-01 분야별 종합 통변 의미 완결성 보강
- 상태: V1 기술 완료 보류. 24개 유형 19 통과(19·22 범위 한정), 4 부분(5·6·16·18), 1 미완료(20), 0 미적용. 이전 11개 통과 및 기존 판정과 권한 보존.
- 기존 5분야 의미/육친·배우자/독립 대운 보강, 연애는 삼명통회 지지 결합 조건부 응용으로 분리. 현대 연애 직접 의미는 미확정. 신살 연구 실행 규칙 3종: 역마·화개 지지 일치 및 원국 기능 조건부 의미, 함지 지지 후보 계산만(납음 등 추가 조건 미확정). 역마·함지 운 지지 일치 관찰, 화개 시간 의미 미확정. 공식 규칙 활성화 없음.
- 신규 src/reading/expert-shinsal-research.ts, 보강 src/reading/expert-domain-context.ts, 신규 test/expert-domain-meaning-final.test.ts. 기존 원국·시간 엔진 판정 변경 없음.
- 기존 84명식 재검증, 분야 전용 43/43, 마지막 보강 신규 21/21, 관련 회귀 204/204(마지막 소규모 보강 전), 최종 타입/린트/빌드, 한국어 CLI 및 HTML 13개 표제 확인. 전체 저장소 단일 무실패 미확인. 상세: docs/research/expert-domain-reading-2026-12-01.md.
- 남은 관인상생/식신제살 완전 성립, 월운 일시 보완 시작·종료, 재물/직업 확정 방향 차이, 복수 분야 실제 상반·보완 동시 성립 대조와 의미 근거 보강 후 V1 재판정. 궁합/질문별 해석 미착수. 전문가/실제 명식/120개월 성능 후속 과제 유지. 상품 발급 HOLD. 브랜치 codex/saju-expert-v1 및 HEAD 659c2d05 유지, 커밋/푸시 없음.

## 2026-12-01 병렬 작업 1 종료 — 기존 분야별 종합 통변 V1 지원 범위 기술 완료

- 관인·제살의 성립/제약 조건, 월운 한정 보완의 전후 검증, 재물·직업의 독립 방향 및 동일 시기 실제 보완·상반의 비상쇄 판독을 기존 Claim에 연결. 연애는 조건부 친밀 교류 응용, 함지는 일반 본문과 사고전서본 안어의 납음 조건을 분리. 공식 해석/발급 권한 변경 없음.
- 24유형 실제 달력 합성 명식 대조 19 통과(19·22 범위 한정), 5 부분(5·6·16·18·20, 20은 합성 기록만), 0 미검증·0 미적용. 84명식 추가 확정 사례 0. 공통 제살 감당 검토 유보는 기존 지원 한계로 명시, 단순 희소 명식으로 분류하지 않음. 모든 명리 판정 완료/현실 예측력 보장은 아님.
- 기존 43 + 신규 11 = 전용 54/54, 관련 회귀 28파일 395/395, TypeScript/변경 파일 ESLint/격리 전체 빌드 및 한국어 CLI/HTML, diff check 통과. 전체 저장소 무실패는 별도 종합 검증, 독립 전문가 검증은 최신 로드맵상 필수 제외. 문헌·한계·구현·검증 상세: docs/research/expert-domain-reading-2026-12-01.md.
- 다음은 작업 2/3/4 결과와 9개 분야 통합 및 선택형 심화 챕터 연결. 기존 attachExpertDomainContext의 추가 closure/romanceScope/xianchiWitness 및 근거 인덱스 재사용. 작업 1에서 다른 전용 엔진/공통 판정 변경 및 별도 궁합 착수 없음. 브랜치 codex/saju-expert-v1 및 HEAD 659c2d05 보존, 상품 발급 HOLD.


## 2026-12-01 — 병렬 작업 1~4 통합 인수인계

- 기존 7개 분야(작업 1), 건강(작업 2), 학업·시험(작업 3), 궁합(작업 4)의 지원 범위 내 독립 기술 개발 종료. 과거 검증과 연구 한계를 보존하며 담당자별 테스트 결과를 새 전체 회귀 통과 건수로 합산하지 않는다.
- 공통 연구 실행·Reader 연결: 9개 분야, 심화 35개 후보(지원 14 / 부분 20 / 미지원 재회 1), 기존 궁합의 명시적 두 사람 입력/결과 재사용, 신살 5종 기존 조건·후보 상태 보존. 학업의 4개 후보는 현대적 응용 한계 때문에 부분 지원. 가격·권한·결제·공식 발급 계약 변경 없음.
- 실제 변경: src/reading/expert-reading-registry.ts, src/reading/expert-health-domain.ts, src/reading/expert-academic-final.ts, src/preview/natal-five-domain-multifactor-reader.ts, scripts/expert-integrated-research-demo.mjs, test/expert-reading-integration.test.ts. 실행 진입점 prepareExpertReading/runExpertReading, renderExpertIntegratedResearchHtml/describeExpertIntegratedReading. 원래 각 분야·궁합의 판정 결과를 보존한다.
- 최종 신규 통합 테스트 6/6, 전체 TypeScript, 전체 소스 린트 및 최종 변경 파일 린트, 전체 빌드, 전체/선택 한국어 CLI·HTML 구조 확인 통과. 전체 저장소 단일 회귀는 별도 실행 기록으로 최종 판정한다.
- 상세 후보별 지원 범위, 기존 연결 보강, 남은 연구 및 실행 로그: docs/research/expert-reading-integration-v1-2026-12-01.md. 질문별 해석은 통합 검증 완료 후 별도 지시로 착수. 상품 발급·판매 HOLD, 기존 worktree 보존 및 커밋/푸시 금지.


### 통합 최종 검증 실측
- 최종 코드 대상 재검증 9파일 101/101 통과(exit 0, 296.55초). 전체 타입·린트·빌드·한국어 CLI/HTML 구조 검사 통과. 전체 저장소 단일 회귀는 실제 실행했으나 종료 요약 미확인; 마지막 연결 보강 전 시작했으므로 최종 소스 전체 검증도 미확정. 전체 완료 선언 및 질문별 해석 착수 보류, HOLD 유지. 실행 로그는 expert-integration-full-regression-20261201.log, expert-integration-final-focused-20261201.log.


## 2026-12-01 — 심화 챕터 의미 보강 및 서비스 방향 인계
- 이전 통합 전체 회귀 종료 복구: 1,688파일·13,302/13,302, 실패/건너뜀 0, exit 0(2365.17초). 실행 당시 미커밋 기준이며 이후 보강 최종 소스 검증과 구별한다.
- 20개 기존 부분 지원 후보의 보강 코드를 공통 runExpertReading 및 Reader에서 선택 실행. 기존 native Claim, 원국·시간·궁합 판정 불변. 지원 상태는 14/20/1→18/16/1(취업·창업·학습 성향·시험의 전통 구조 범위 승격, 재회 미지원). 재회는 독립 연구 경계·관련 기능의 회복/출처 종료/지속과 별도의 두 명식 구조 참조만, 실제 재회 판단 없음.
- 새 변경: src/research/expert-chapter-meaning-sources.ts, src/reading/expert-chapter-meaning.ts, src/reading/expert-reading-registry.ts, src/preview/natal-five-domain-multifactor-reader.ts, test/expert-chapter-meaning.test.ts, test/expert-reading-integration.test.ts. 과거 등록·native 계약은 유지, 공통 최신 등록과 Reader 지원 상태 일치.
- 실제 의미 및 문헌, 35개 후보별 결손 및 재판정, 84명식 검증 및 전체 최종 결과는 docs/research/expert-chapter-meaning-completeness-2026-12-01.md 참조. 기존 전문가 검증 필수 조건 제외 및 희소 사례/120개월 성능 등 연구 과제 유지.
- 초기 서비스는 캐릭터별 전문 해설본 중심: 사주 엔진의 구조화 판정·조건·근거와 DeepSeek의 근거 기반 서술을 분리한다. 캐릭터 배정/DeepSeek API/서비스 개편/결제·판매는 부모 작업 소관. 질문별 해석 및 실시간 챗봇 신규 개발 보류, 기존 코드 삭제 없음. 상품 발급·판매 HOLD 유지.

### 최종 코드 기술 검증 및 전체 회귀 상태
- 최종 보강 전용·연결 회귀: 10파일 105/105 통과, 실패·건너뜀 0, exit 0, Vitest 384.67초. 로그 `expert-chapter-meaning-final-focused-20261201.log`. 84명식×35개(2,940개) 실제 결과는 확인 범위 990·부분 1,853·유보 13·미지원 84로, 이는 챕터 카탈로그 지원 분류와 별개다.
- 전체 TypeScript 및 전체 ESLint, 마지막 변경 파일 ESLint, 최종 전체 빌드 exit 0. 전체/선택 한국어 CLI 및 공통 Reader HTML 검사 exit 0, 지원 표시 18/16/1 일치. 출력 `expert-integrated-meaning-verified-all-20261201.html`, `expert-integrated-meaning-verified-selected-20261201.html`. HTML 구조·표시 검사이며 시각 브라우저 검증은 별도다.
- 최종 소스 전체 단일 회귀: `expert-chapter-meaning-full-final-20261201.log` 실제 시작, Vitest 4 workers, no-cache, dot/JSON reporter. 출처 명세 `expert-chapter-meaning-full-final-20261201.source.json` 2,703파일 SHA256 705c037bde22f9c483ad0ecae98613b530cc68139878badd26b1825b7f4e913f. 종료 코드 파일 `expert-chapter-meaning-full-final-20261201.exit.json`, 결과 `expert-chapter-meaning-full-final-20261201.json`. 이전 13,302건 통과와 구분하며 이번 실행 종료 코드 확인 전 전체 최종 완료를 선언하지 않는다.

## 2026-12-01 — 120개월 시계열 직렬화 오류 인계

- 저장소와 브랜치는 기존 C:UsersMDocumentsSaju-Expert-V1 / codex/saju-expert-v1를 유지한다. 기존 미커밋 및 미추적 작업을 보존하고 커밋·푸시는 하지 않는다.
- 기존 Claim ID 생성 경로의 전체 JSON 문자열 생성이 120개월 해시 입력 약 980.96MiB를 단일 문자열로 만들려는 구조이며, Node v24.20.0 최대 문자열 약 512MiB를 초과하는 것이 원인이다. 최종 chronology 결과 구조는 약 2,524.28MiB다.
- expert-temporal-chronology.ts에 스트리밍 SHA-256을 적용했다. 기존 Claim ID 규칙을 유지하고 12개월 기존 해시와 신규 해시 일치 확인을 추가했다. 12·24·60·120개월 및 84개 합성 명식 생성기의 첫 번째 고정 명식 120개월 테스트는 통과했다.
- 120개월 복합 명식: 241개 구간, Claim 5,997개, Evidence 5,997개, 약 76.81초, 최대 RSS 약 1.34GiB. 120개월 HTML CLI 종료 코드 0, 결과 20,564,963 bytes.
- 기존 시간별 회귀는 39/40. 실패 1건은 test/expert-temporal-chronology.test.ts:230에서 UTC 자정으로 기대한 종료 시각과 KST 월초 반환값의 불일치다. 테스트 기대값은 변경하지 않는다.
- 신규 장기 테스트 2/2, TypeScript 및 빌드 통과. 공통 Reader의 120개월 전체 챕터 결과, ESLint, 전체 저장소 회귀 및 최종 문서 확정은 계속 검증한다.
- 완료로 처리하지 말 것: 결과 구조의 메모리/직렬화 규모가 여전히 크며, 모든 소비 경로 검증 전에는 120개월 완전 해결로 선언하지 않는다. 상품 발급·판매 HOLD.
### 후속 소비 경로 및 품질 검사 (2026-12-01)

- 120개월 한국어 CLI 및 HTML Reader: 종료 코드 0. HTML 20,564,963 bytes, 18,617개 표 행. 실제 시간 구간, 주요 변화, 지속 기록, Claim·Evidence 섹션 생성 확인.
- 공통 Reader 전체 연결 검사: 종료 코드 0. 9개 분야 요청/반환, 35개 심화 챕터 요청/반환, 120개월 241구간·240전환. chronology 상위 Claim 5,996개와 Evidence 5,996개가 Reader의 26,161개 Claim 및 26,161개 Evidence index 안에 연결됐다. 패널 Claim 참조 미해결 0개. researchOnly=true, productReleaseAuthorized=false, maySell=false.
- 변경 대상 파일 ESLint는 종료 코드 0. 전체 ESLint는 종료 코드 1이며 10,230개 오류를 보고했다. 대부분 기존 untracked expert-academic-build/ 및 expert-health-build/ 생성 산출물의 선언 파일·Node 전역 규칙 오류이고, 기존 시간별 테스트 파일의 미사용 변수도 포함된다. 이번 변경 대상 두 파일에서는 오류가 발견되지 않았다.
- 전체 저장소 회귀는 아직 실행하지 않았다. 기존 시간별 테스트 39/40의 종료 경계 기대값 불일치는 유지하며, 테스트 기준을 완화하거나 수정하지 않는다.
## 최종 회귀 결과 — 2026-12-01

- 전체 npm test: 1,690개 테스트 파일 중 1,684개 통과, 6개 파일 실패. 총 13,311개 테스트 중 13,304개 통과, 7개 실패. 종료 코드 1.
- 실패 7건 중 5건은 5초 또는 180초 제한 시간 초과다. 대상은 expert-reading-integration, 시간별 경계 테스트 1건, production-relationship-official-reading-issuer, 관계 T8 접근 경계, 관계 T8 역할 중립 테스트다. 여러 무거운 Node 프로세스가 동시에 실행된 상태였으나, 순차 재실행으로 해소되는지는 아직 검증하지 않았다.
- 나머지 2건: expert-chapter-meaning.test.ts에서 business.aptitude 챕터의 findings가 없어 TypeError가 발생했고, expert-temporal-chronology.test.ts의 기존 종료 경계 기대값이 KST 월초 반환과 다르다. 전자는 별도 원인 조사 필요. 후자는 UTC 자정 기대와 실제 KST 월초의 9시간 차이이며 테스트 기대값은 수정하지 않았다.
- 따라서 전체 회귀 무실패는 확인되지 않았다. 시간별 기능 관련 신규 장기 테스트 2/2, 공통 Reader 9/9 분야·35/35 챕터 및 26,161개 Claim/Evidence 연결은 별도 검증에서 통과했다. 공통 Reader 실행 시간은 약 381초로 추가 최적화가 필요하다.
- 전체 ESLint는 10,230개 오류로 실패했다. 대부분 기존 미추적 expert-academic-build/, expert-health-build/ 생성 산출물의 lint 오류이며 기존 시간별 테스트의 미사용 변수 오류도 포함한다. 이번 변경 대상 두 파일의 ESLint는 통과했다.
- TypeScript 검사 및 전체 빌드 통과. 판매·발급 HOLD, 커밋·푸시 없음. 120개월 전체 소비 경로 성능, 2건의 비시간초과 실패 원인, 타임아웃 테스트의 순차 재검증은 남아 있다.
## 2026-12-01 — 잔여 심화 챕터 및 엔진 최종 검증 인계
- 종전 18/16/1에서 실제 최신 worktree 19/15/1 확인(명예의 전통 관위·책임 지원). 16개 결손 A/B/C/D/E와 재회 미지원 사유를 expert-engine-residual-final-verification-2026-12-01.md에 기록.
- 기존 동기간 독립 기록의 중복 및 형성 과장 오류 수정; 실제 원본과 독립 경계 검사 강화. 기존 테스트 기대값/시간 제한 변경 없음. 집중 회귀 12/12, 84명식·2,940개 조합, TypeScript·변경 파일 ESLint·빌드 통과.
- 직전 13,306/13,306 전체 exit 0 복구. 추가 이전 실행 13,311/13,312, 시간 초과 1건 단독 5/5 exit 0. 최종 단일 회귀 실행은 별도 소스 해시와 JSON/exit 기록으로 확인해야 함. 미종료 상태를 통과로 간주하지 않는다.
- 기존 120개월 시계열 3회 65.66~68.01초, 전체 Reader 321.47초(1회), 근거 누락 0. 최종 수정 이전 별도 기록. 신규 짧은 경로 반복 실측 및 최종 장기 Reader 검증은 별도 결과 파일에 기록.
- 서비스 계약 prepareExpertReading / prepareExpertReadingFromPerson → runExpertReading → panels / originals / meaningReviews / evidenceCatalog / evidenceIndex. 선택된 결과와 근거만 해설 입력으로 사용. 궁합 인물별 증거 분리. 질문별 해석·챗봇 보류, DeepSeek·캐릭터·결제·UI 별도 담당. 상품 발급·판매 HOLD.


## 2026-12-01 — 사주 엔진 V1 최종 기술 완료 판정

**최신 상태: 지원 범위 내 기술 개발 완료. 상품 발급·판매 HOLD.** 이 절은 위의 과거 실행 결과 및 미완료 기록을 보존하되, 현재 기술 완료 여부에 대해서는 이를 갱신한다.

- 저장소: C:/Users/M/Documents/Saju-Expert-V1. 브랜치 codex/saju-expert-v1, 기준 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26. 미커밋·미추적 작업을 포함한 최종 소스 기준 검증이며 HEAD 단독 검증이 아니다.
- 최종 전체 회귀: 2026-12-01 18:50:25~19:45:58 KST, 1,690/1,690 테스트 파일 통과, 13,312/13,312 테스트 통과, 실패 0, 건너뜀 0, todo 0, 실제 종료 코드 0. Vitest 실행 시간 3,332.01초(55분 32.01초). 전체 파일 대상, 필터·제외 없음, 캐시 미사용, 동시 실행 수 4→2, 기존 테스트 기대값 및 시간 제한 유지. Windows 11, Node v24.20.0, Vitest 4.1.10. 실행 중 확인한 검증 대상 3,867개 파일의 해시 불일치 0건(19:21 확인 기록 승계).
- 최종 증거: 저장소 루트 myeongha-v1-closure-20261201-1845.log, .json, .exit.json, .source.json(동일 접두사). 직전 13,310/13,312, exit 1 결과와 구별한다. 최종 회귀의 무실패 및 실제 종료 코드를 확인한 뒤 추가 코드 변경 또는 전체 테스트 재실행 없이 문서만 갱신했다.
- 기존 시간 초과 5건은 최종 전체 회귀에서 모두 통과했다. 직전 실행의 시간 초과 2건 및 이전 InnerCipher 시간 초과 1건 관련 3개 파일 순차 재검증 18/18, 각각 exit 0. 동시 실행 부하에 민감한 현상으로 관찰되며, 동시 실행 수를 줄인 최종 전체 실행에서 재발하지 않았다. 동시 부하가 유일한 원인이라는 단정은 하지 않는다.
- 선행 수정/검증 승계: business.aptitude 근거 누락 관련 6/6, KST·UTC 경계를 포함한 시간순 판정 40/40, 공통 Reader 6/6, 공식 관계 Reader 3/3, 관계 접근 경계 8/8, 관계 입력 관리 10/10, 관련 표적 회귀 67/67, 합성 명식 84/84, TypeScript 및 전체 빌드 통과. 최종 전체 회귀에서도 실패가 없다. 선행 표적 건수를 최종 전체 테스트 건수에 추가 합산하지 않는다.
- 120개월 Reader 선행 검증 승계(재측정 없음): 9개 분야·35개 챕터, 241개 시계열 구간·240개 전환, Claim 26,161개 및 Evidence 26,161개, 미해결 참조 0개, 한국어 CLI·HTML 생성 성공. 12/24/60/120개월 전체 시간 34.87/56.81/130.05/321.47초, 120개월 Reader 자체 처리 165.15초, 기존 약 381초 대비 개선. 최대 메모리 약 4.35GiB는 후속 운영 성능·동시성 검토 대상으로 유지한다. 이 성능은 선행 실측이며 최종 전체 회귀 시간과 별개다.
- 기술 완료 범위: 원국 6개 방법론 및 통합, 대운·세운·월운 통합, 시간별 개별 방법론 및 여섯 방법론 최종 통합, 시점별 종합 판정, 9개 분야 종합 통변, 심화 35개 챕터, 궁합·신살, 공통 Reader, Claim/Evidence 추적, 최대 120개월 실행, 한국어 CLI·HTML. 챕터 지원 19개·부분 지원 15개·미지원 1개(재회) 유지. 부분/미지원 범위를 완전 지원으로 승격하지 않는다.
- 품질 및 기술 부채: 선행 변경 대상 74개 파일 ESLint 오류 0, 전체 ESLint 기존 오류 기준선 10,227건(exit 1)은 별도 기술 부채로 유지한다(과거 10,230건 기록과 구분). 관련 없는 기존 파일·생성 산출물 일괄 수정 없음. 현재 지원 범위 내 최종 회귀를 막는 기술 결함은 확인되지 않았다. 독립 명리학 전문가 검증, 실제 명식 희소 사례, 부분/미지원 챕터 연구 한계, 운영 성능과 메모리 검토 및 기존 ESLint 정리는 후속 과제다.
- 종료 경계: V1 기술 개발 종료. 질문별 해석 엔진·챗봇·신규 기능·심화 챕터 추가 보강은 착수하지 않는다. 기술 완료는 명리학적 타당성이나 상품 출시 승인과 동일하지 않다. 상품 발급·판매 HOLD 및 기존 권한 제한 유지. 커밋·푸시·초기화·삭제 없음.

## 2026-12-02 — Saju Expert V1.1 개발 착수 (사용자 승인)

- V1의 2026-12-01 기술 완료 기록은 그대로 보존한다. V1.1은 독립 심화 의미 고도화이며 기존 V1을 재개발하지 않는다. 질문별 엔진·실시간 챗봇 보류, 상품 발급·판매 HOLD.
- 기준선: codex/saju-expert-v1 / 659c2d0517a12bea53c6c2edbd7d5c09662c1c26. 최종 회귀 1690/1690 파일, 13312/13312 테스트, 실패·건너뜀 0, exit 0. 2026-12-02 실제 로컬에서 최종 회귀 source manifest의 3867개 파일 SHA256을 재대조하여 3867/3867 일치, 누락·변경 0, 합계 48,427,893 bytes 확인. 전체 회귀는 반복하지 않았다.
- 보존 범위: git status 요약 수정 16개·미추적 항목 226개(디렉터리 묶음 포함); git ls-files 개별 미추적 18,482개 중 manifest 포함 61개, 외부 18,421개(연구 문서·검증 산출물·생성 빌드 등). manifest는 검증 대상의 무결성 증거이지 복구 가능한 백업 자체가 아니다. 최종 log/json/exit/source, 연구 문서, 현재 파일 내용 및 Git 상태를 함께 보존해야 한다. 승인 전 별도 브랜치·커밋·스냅샷 생성 금지. 로컬 외부 위치의 파일 단위 복사와 SHA256 대조를 우선 제안한다. 승인 및 복구 검증 전 구현 파일 변경 금지; 읽기 전용 연구와 승인된 문서 갱신은 가능.
- 독립 상태 관리: (1) 명리학적 의미 지원 19/15/1 (2) 공식 챕터 지원 미승격·확인 불가 34/미지원 1 (3) 상품 판매 가능 0/35. 공식 기본 분야 기존 아카이브 연결 가능 4(재물·사업·직업·연애), 제한적 배우자 1, 공식 미지원 4(학업·인간관계·가족·건강). 기존 아카이브 소비 가능성과 신규 공식 발급은 별개. 의미 지원 승격으로 공식·판매 권한을 변경하지 않는다.
- 서비스 공식 인계 참조: C:/Users/M/Documents/MyeongHa-Refactor-20261201/docs/operations/saju-engine-official-handoff-execution-20261201.md (전문 확인). 승인 capability, 실제 원본 Claim/Evidence, 서명된 7개 목차/챕터 handoff, 권한·해시·서명 검증, 기존 호환성은 별도 공식 지원 작업으로 관리한다. 의미 연구 구현과 공식 승인·신규 발급·운영 판매를 분리하며 공식 코드 착수 범위는 별도 확정한다.

### V1.1 실행 로드맵 및 현재 상태

| 단계 | 범위 | 상태 |
| --- | --- | --- |
| 1 | 35개 지원 상태 및 16개 핵심 결손 조사, 세부 기존 문헌/코드 추적, 기준선 보존 | 핵심 조사 완료; 스냅샷 승인 대기, 세부 추적 진행 대상 |
| 2 | 공통 복합 작용: 동일 경로의 생재·재생관·관인/살인·감당·시간별 조건, 반례와 근거 | 첫 하위 작업 승인; 보존 전 읽기 전용 연구만 가능 |
| 3 | 재물·직업·사업 7개, 연애·결혼·인간관계 6개, 학업 2개 부분 지원의 연구·독립 구현·검증 | 대기; 독립 문헌 연구 병렬 가능 |
| 4 | 재회 고유 의미 연구: 기존 관계 이력, 동일 구조의 제한·회복, 두 명식 비교, 추가 입력 검토 | 독립 병렬 트랙; 미지원 유지 |
| 5 | 공통 실행·Reader·한국어 CLI/HTML 및 Claim/Evidence 통합, 기존 실행 계약 보존 | 대기 |
| 6 | 전체 35개 의미 재판정: 84명식 × 35개(2940 조합)와 추가 표적 명식, 기존 19개 보존 | 대기 |
| 7 | V1 판정/근거 불변 비교, TypeScript·변경 파일 ESLint·빌드, 120개월 실행, 최종 소스 전체 회귀(동시 실행 2 우선), 인수인계 갱신 | 대기 |

- 대상 16개: 투자 성향; 직업 적성·이직·승진; 사업 적성·동업·사업 확장; 새로운 인연·관계 발전·재회; 귀인·인복; 결혼운·부부관계; 진학·전공 적성 탐색. 기존 19개 지원은 보호 대상. 기존 결손 문서 expert-chapter-meaning-completeness-2026-12-01.md 및 expert-engine-residual-final-verification-2026-12-01.md 재사용.
- 공통 복합 판정은 첫 개발 과제 유지(승진·사업 확장 우선); 기존 개별 작용/동기간 관찰을 동일 경로 성립으로 오인 금지. 재회는 공통 코드와 독립된 연구 문서·전용 모듈/테스트로 병렬 수행 가능하나 구현은 기준선 보존 이후, 공통 등록·궁합·Reader 수정은 통합 담당자만 수행. 실제 상대 의사·행동·재회 성사는 단정하지 않는다.
- 문헌 원문·판본·조건·제약·학설 차이·현대 응용 범위를 기록하고, 근거가 확보된 규칙은 실제 코드·성립/반례/시간/근거 검증까지 수행한다. 지원 승격은 의미 완결성 검증 이후에만 판정한다. 근거가 없는 규칙은 유보하고 구체적 잔여 결손을 기록한다.
- 하위 작업 보고마다 부모 채팅은 실제 코드·증거 확인, 로드맵 갱신, 잔여 결손 확인, 다음 실행 프롬프트 제공을 수행한다. 전체 ESLint 기존 10227건과 운영 성능 전면 개선은 별도 범위. 실제 운영 발급·판매, 배포, 무단 커밋·푸시 금지.

## 2026-12-02 11:30 — V1 기준선 보존 완료 및 V1.1 구현 착수

- 최신 상태: 기준선 보존 조건 충족. 이전 승인 대기/구현 금지 기록은 당시 상태로 보존하며 현재 공통 복합 판정의 승인된 구현 범위에 한해 착수 가능하다.
- 복구 위치: C:/Users/M/Documents/Saju-Expert-V1-BASELINE-20261201. 실제 독립 Git 작업 경로 및 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26 확인.
- 2026-12-02 11:14:33 KST 검증 기록: C:/Users/M/Documents/Saju-Expert-V1-BASELINE-20261201-verification.json 및 대응 copy.log. 원본/사본 44,462/44,462개, 1,562,739,814 bytes, 전체 해시 불일치 0, 최종 회귀 manifest 3,867/3,867 일치, 내부 의존성 링크 검증 성공, Git 작업 상태 일치, git fsck exit 0. robocopy exit 1은 정상 복사 결과이며 최종 V1 회귀 exit 0과 구별한다. 부모는 검증 JSON 및 실제 사본 경로/HEAD/회귀 종료 기록을 확인했으며 전체 해시 재실행은 하지 않았다.
- 단계 1의 기준선 보호 완료, 단계 2 공통 복합 판정 연구·구현 착수(승진·사업 확장 우선). 세부 규칙 추적은 해당 작업에서 진행한다. 복구 사본은 변경하지 않고 원래 작업 저장소에서만 개발한다. 기존 하위 작업 및 보충 프롬프트를 승계하고 중복 실행하지 않는다.
- 의미 지원 19/15/1, 공식 챕터 미승격·확인 불가 34/미지원 1, 판매 가능 0/35 유지. 재회 독립 병렬 연구 및 공식 계약 읽기 전용 준비 가능, 공유 코드 수정은 부모 조정. 공식 실행·서명 후속 단계와 상품 발급·판매 HOLD 유지.

## 2026-12-02 12:49 — V1.1 공통 복합 판정 1차 구현 검토

- 단계 2: 1차 구현 및 관련 검증 완료, 잔여 보강 진행 대상으로 유지. 연구 문서 docs/research/expert-v1-1-common-judgment-2026-12-02.md, 신규 src/reading/expert-v11-compound-judgment.ts, src/research/expert-v11-compound-sources.ts, test/expert-v11-compound-judgment.test.ts 확인. 부모는 실제 연구 문서, 주요 판정 함수 및 테스트 JSON/종료 기록을 확인했으며 전체 코드를 재감사하거나 테스트를 재실행하지 않았다.
- 6개 테스트 파일 183/183(신규 97, 기존 86), 실패·건너뜀 0, exit 0. TypeScript·신규 파일 lint·격리 빌드 각각 exit 0. V1 전체 13312건은 별도 기준선 유지.
- 실제 합성 표적 6개에서 동일 경로 국소 연쇄 확인(재관인 3, 식재관 3); 전체 감당 확정 0, 제한 3, 유보 3. 12개월 독립 프레임 유지 32·강화 2·유보 257; 강화 2개는 같은 월운의 분할 관찰. 합성 프레임 144 및 전이 138 모두 유보. 근거 주입 테스트와 실제 계산 결과를 구분한다.
- 다음 작업: 동일 공통 담당자가 정관/식신의 순수 경로·실제 감당 조건·합성 운에서의 연쇄 상태와 원본 근거 누락 원인을 표적 연구하고 근거 있는 결손을 보완한다. 확인 사례 부족과 규칙 결함을 구분하며 무한 탐색 또는 유보 완화 금지. 승진·사업 확장의 챕터별 독립 의미 보강은 공통 잔여 연구 결과를 바탕으로 수행한다. 신규 모듈 진입점 reviewExpertCompoundJudgment(prepared) 재사용.
- 의미 지원 19/15/1, 공식 34 미확인/1 미지원, 판매 0/35 그대로. Reader/등록/공식 연결 미착수. 재회 독립 연구 병렬 가능, 공유 코드 수정은 부모 조정. 상품 발급·판매 HOLD.

## 2026-12-02 — 공통 복합 판정 2차 종료 및 전문 챕터 착수 결정

- 단계 2 공통 연구 모듈 범위 종료(전체 감당 및 합성 운의 원본 결손 미해결). 부모는 연구 문서 2차 절, 신규 depth 모듈/테스트 존재 및 주요 진입점, 실제 UTF-8 테스트 JSON과 종료 기록을 확인. 7개 파일 195/195(97+86+12), 실패·건너뜀·todo 0, typecheck/lint/build exit 0. 독립 재실행 및 전체 소스 감사 없음.
- 추가 문헌 6개(총 13), 실제 표적 360개(각 순수 구조 180), 국소 연결 2개(별도 23개 표적 대조), 기존 전체 연쇄 6/6 보존, 전체 감당 0, 합성 프레임 144 및 전이 138 유보, 원본 참조 누락 0. 360개 모두 강약 유보/특수 검토이며 천간 집합 40/40에 오합 후보가 있다는 기록은 합의 실효 확정이 아니다.
- 원본 보강 별도 의존 과제: 천간 합 실제 효력/합화·합거 제약, 지지 접촉과 통근 실제 결산, 격국 재인 상호작용·식신제살 감당, 관압 인성 억부 조절, 원국 강약 및 복합 운 기능 결산. 기존 V1 판정의 임의 변경 금지; 별도 연구 및 변경 범위 승인 후 버전 분리/회귀 검증. 이 과제를 삭제하거나 전문 해설로 대체하지 않는다.
- 단계 3 우선 승진·사업 확장 전용 의미 규칙 연구·구현·검증 착수. reviewExpertCompoundJudgment의 capacityReview/specialMechanisms/memberEffects/holdCodes/formationReviews 재사용. 기존 지원 주제와 차별화하고 원본 부족 시 유보 유지. 전문 챕터 구현 후에도 잔여 원본 의존성은 지원 승격 전 재평가. 원본 보강은 별도 읽기 전용 조사·설계 병행 가능; 공유 코드 변경 승인 대기. 재회 독립 연구 유지.
- 의미 19/15/1, 공식 34 미확인/1 미지원, 판매 0/35 유지. 상품 발급·판매 HOLD. V1 전체 회귀 및 120개월 검증은 최종 통합 단계.

## 2026-12-02 — V1.1 핵심 엔진 1차 천간 합 보강 (부분 완료)
- 신규 천간 합·합화·합거의 제한 범위 판정 및 공통/전문 비교 진입점 구현. 고전 5종/8개 참조, 신규 14/14, 관련 최종 회귀 9파일 263/263(실패·건너뜀 0, exit 0), TypeScript·신규 파일 ESLint·격리 빌드 exit 0. V1 기준선 src/test 2,502개 SHA256 동일, 누락/변경 0. 실제 명식 엄격 합화 조건 충족 2, 연해자평 출처 한정 화토 1, 자평진전 국소 합거 제한 1 및 차단 1 검증. 3개 전문 표적에서 기존 결과 불변 3/3, 동일 노드 연결 11, 실제 운 프레임 21개 조건 관찰. 일반 합화·합거 및 통근·복합 운 실효 결산은 미완료로 남긴다.
- 문서: docs/research/expert-v1-1-stem-combination-phase1-2026-12-02.md. 증거: expert-v11-stem-regression-20261202.json/.exit.json, expert-v11-stem-compile-20261202.exit.json, expert-v11-stem-v1-source-comparison-20261202.json, expert-v11-stem-actual-probe-20261202.json. 신규 엔진은 별도 버전으로 사용하며 기존 판정·Reader·권한을 덮어쓰지 않는다.
- 핵심 엔진 순서: (1) 천간 합 일반 효력 잔여 보강 진행 필요 → (2) 지지 접촉·통근 → (3) 원국 강약·억부 → (4) 재격패인·식신제살 → (5) 복합 운 결산. 현 1차 잔여가 해소되기 전 2단계 착수 금지. 다음 실제 구현 프롬프트는 신규 연구 문서 말미에 기록. 재회 독립 연구 유지. 지원 19/15/1, 승진·사업 확장 부분, 공식 신규 연결 보류, 상품 발급·판매 HOLD. 커밋·푸시·복구 사본 변경 없음.

## 2026-12-02 — V1.1 핵심 엔진 천간 합 2차 심화 인계 (부분 완료)
- 부모의 1차 제한 구현 승인·263/263 검증 승계. 별도 2차 연구 진입점 reviewV11StemDepth 및 독립 테스트 추가. 고전 명례 4개 실제 달력 재현, 비일간 표적 44개 중 독립 지원 19·유보 25(진화 확정 0), 5명식 국소 손상 4·제한 4, 목 대운 방해 양성/반례 및 실제 출처 종료 1 검증. 원본 근거와 정확 위치로 용신 및 공통·전문 후보를 연결하되 기존 판정과 권한 불변. 전체 감당·기능 상실/회복은 미확정.
- 신규 15/15, 전체 관련 10파일 278/278, 실패·건너뜀 0, exit 0. V1 src/test 2,502/2,502 SHA256 동일. 연구 문서 docs/research/expert-v1-1-stem-combination-phase1-2026-12-02.md의 2차 절 및 증거 expert-v11-stem-depth-regression-20261202.json/.exit.json, expert-v11-stem-depth-v1-source-comparison-20261202.json.
- 현재 실행 순서 수정: 천간 합 직접 해결 범위 종료 → 부모 검토 후 지지 접촉·통근 보강 → 천간 합 의존성 재검증 → 원국 강약·억부 → 재격패인·식신제살 → 복합 운 결산. 직전의 '천간 합 전체 완료 전 통근 착수 금지'는 의존성 해결에 한하여 이 최신 순서로 대체한다. 통근 착수 자체는 부모 결정 전 대기. 핵심 요구사항은 연구 문서 2차 말미 참조. 기존 V1 원본 변경 필요 시 별도 버전/범위 승인 및 회귀. 지원 19/15/1, 공식 34 미확인/1 미지원, 0/35 판매, 재회 독립, 공식 Reader 미등록, 발급·판매 HOLD.

최종 기술 검증: TypeScript·신규 두 파일 ESLint·격리 빌드·Git diff --check 모두 exit 0. 기록 expert-v11-stem-depth-technical-20261202.json.

## 2026-12-02 — 부모 검토: 천간 합 2차 승인 및 지지 접촉·통근 착수

- 실제 2차 연구 문서, 회귀 JSON/exit, 기술 검증 JSON 및 V1 비교 JSON 확인. 10파일 278/278, 실패/건너뜀/todo 0, exit 0, typecheck/lint/build/Git 검사 0, V1 src/test 2502/2502 일치. 부모 독립 재실행 및 전체 코드 감사 없음.
- 직접 보강 범위 종료 승인. 44개 표적 중 19개 독립 화신 지원은 일반 합화 확정이 아니며 확정 0. 국소 손상 4·제한 4, 목운 방해 출처 종료 1은 전체 기능 상실/회복 또는 감당 확정이 아니다. 고전 명례 4개 달력 재현은 역사 인물 또는 예측 실증이 아니다.
- 지지 접촉·통근 독립 연구 및 구현 착수 승인. 개별 근의 존재와 효력, 위치/대상별 근의 실제 유지·제한·손상·상실, 복수 근의 보전 및 운별 변화, 화신의 유효 근과 기존 근 전환의 근거를 분리한다. 기존 V1 원본/공식 계약을 보존하고 신규 연구 버전으로 실제 연결을 구현. 원본 변경이 필요한 경우 영향과 버전 분리 방안을 먼저 보고한다.
- 순서: 통근 보강 → 천간 합 잔여 재검증 → 원국 강약·억부 → 재격패인·식신제살 → 복합 운 결산 → 승진·사업 확장 재평가. 통근만으로 전체 합화·감당을 자동 확정하지 않는다. 기존 연구 및 테스트 기록 승계, 전체 V1 회귀/120개월은 최종 통합 단계.
- 의미 지원 19/15/1, 공식 34 미확인·미승격/1 미지원, 판매 0/35 유지. 재회 독립 연구, 공식 Reader 미등록, 상품 발급·판매 HOLD. 복구 사본 변경 및 무단 커밋·푸시·초기화 금지.


## 2026-12-02 — V1.1 지지 접촉·통근 보강 결과 (출처 한정 부분 완료)
- 신규 연구 API reviewV11BranchRoots 및 문헌 10개 참조, 개별 근·정확 투출·동일 오행 보조 근·관계 중첩·시간별 출처와 효력 분리, 기존 천간 합/강약/격국/용신/복합/전문 비교 연결을 구현. 기존 19개 화신 지원 표적의 7개 독립 유효 근, 5개 경근 지원, 7개 유보; 국소 충 근 상실 4·보존 1·중첩 반례, 목국 수근 제한 3, 별도 근 지원 8개 표적. 일반 근 전환/합화·전체 보상·기능 회복은 확정하지 않는다.
- 고정 시드 실제 계산 84명식, 개별 근 774개(working 50/light 85/withheld 639), 시간 근 관찰 5,418개(유지 174/유보 5,244), 신규 근 연결 관찰 1,291개(유효 4/유보 1,287), 경로 회복 후보 17, 출처 종료 연결 323(프레임별 관찰, 고유 사건 수 아님). 일반 회복 확정 0. 비일간 직접 충 제한 후보 탐색 19,396명식에서 양성 0으로 새 후보 규칙의 효력 유보.
- 신규 10/10, 선행 278/278 및 추가 기존 113/113 포함 관련 13파일 401/401, 실패/건너뜀/todo 0, exit 0. TypeScript/변경 ESLint/격리 빌드 exit 0, V1 src/test 2502/2502 SHA256 일치. 문서 docs/research/expert-v1-1-branch-root-effectiveness-2026-12-02.md. 증거 expert-v11-branch-root-regression-20261202.json/.log/.exit.json, expert-v11-branch-root-final-tech-20261202.json, expert-v11-branch-root-tech-20261202.json(V1 비교 및 수정 전 기술 오류 기록).
- 다음: 부모 검토 후 신규 근 API의 stemDependencies로 천간 합 잔여 재검증. 원래 근 전환·반복 제어 실효 및 비일간 충, 형파해·합의 일반 효력, 사령, 실제 강화/손상/회복의 미입증 범위는 유보한다. 이후 원국 강약·억부 단계. 기존 판정 재배정 및 지원 승격 금지. 지원 19/15/1, 공식 34/1, 판매 0/35, 공식 Reader 미등록, 재회 독립, 발급·판매 HOLD.


## 2026-12-03 — V1.1 통근 잔여 결손 진행 기록 (단계 미종료)
- 실제 84명식 774개 근 미확정 639→587→567→563. 운 투출 연결 신규 71개 관찰, 임철초 한정 형해파 실제 생극 판정 신규 20근, 월령 사령 및 유일 묘고 충 국소 효력 신규 4근. 삼명통회 첫 표·서락오 표 각 12월 독립 계산, 실제 절입 경계, 출처 정확 일치 58/오행만 일치 16/오행 불일치 10. 명목 일수와 실제 월말 정합을 위한 마지막 단계 조정은 구현 선택이며 진태양시 정책 미구현.
- 기존 실패 재검증 29/29, 신규 3파일 11/11, TypeScript/ESLint/격리 빌드/git diff --check 통과, V1 src/test SHA256 2502/2502 일치. 전체 V1 회귀 및 120개월 Reader 미실행. 상세 docs/research/expert-v1-1-branch-root-residual-2026-12-03.md. 남은 원국 미확정 563개 및 복합 관계/실제 운 회복/후속 재계산 계속 구현. 단계 종료·지원 승격·공식 Reader·발급·판매 승인 없음.

## 2026-12-03 — 복합 지지 관계 및 운 통근 기능 진행 (단계 미종료)
- 고정 84명식 미확정 563 유지. 별도 14,000명식 탐색 및 44개 표적, 고전 동일 사주 구성 2개 달력 재현에서 신규 국소 근 9관찰(별도 표적 3 + 동일 사주 구성 재현 6). 고정 코호트와 합산하지 않음. 반합·생묘 투출·월령 형충 경쟁·중복형 재작용 및 인해 수생목 출처별 구현.
- 동일 기간 기존 근 유지 293, 신규 지원 16, 추가 근 강화 14, 정확 용신 경로 연결 20관찰, 동일 근 실제 회복 양성 0. 후속 전체 기능 재계산은 미구현. 신규 2파일 테스트 6/6, 기술 검사 및 기준 2502파일 동일. 상세 docs/research/expert-v1-1-branch-root-residual-2026-12-03.md. 전체 V1 회귀/120개월 미실행. 단계 종료·공식 지원 승격·발급·판매 승인 없음.

## 2026-12-03 — 개별 통근 상대 효력 및 소비 연결 (단계 미종료)
- 신규 reviewV11RelativeRootFunction: 84명식 774개 근 중 563→562 미확정, 戊巳/己午 화토 건록의 실제 정확 근 1건 추가, 별도 고전 명례의 국소 보전·제한 3관찰, 신규 운 근 제한 및 독립 갑자 대운 근 상실 검증. 정확 천간·용신·복합·전문 연결 보강. 상세 문헌·규칙·표적·검증은 docs/research/expert-v1-1-branch-root-residual-2026-12-03.md 참조.
- 미해결: 원국 562근, 일반 근 전환·반복 제어 실효·쟁합, 실제 동일 근 회복, 전체 핵심 판정 재계산. 단계 미종료. 지원/공식 Reader/발급·판매 권한 불변, HOLD.

- 관련 20파일 434/434 통과, 마지막 신규 상대 효력 변경분 별도 6/6 재검증, 최종 기술 검사 통과, 기준 V1 2502/2502 동일. 새 운 근의 정확 천간 경로 추가 연결 11관찰. 상세 감사 및 증거는 잔여 결손 연구 문서 참조. 단계 미종료.


## 2026-12-03 — 사용자 승인: 상품 중심 전략 전환 (최우선)
이 절이 과거의 순차 핵심 엔진 심화 및 통근 미종료 조건을 대체한다. 재회 제외 9개 분야/34개 상품, 현재 19 지원/15 부분/0 상품 대상 미지원, 연구용 35개(19/15/1) 보존. 공식 판정 34 미확인·미승격, 판매 0/34, 발급·판매 HOLD. 통근 미확정 562개 전수 해소 중단.
15개 전수 조사·개별 최소 수용 조건·공유 의존성·출시 필수와 이후 과제: docs/research/expert-v1-1-product-focused-completion-2026-12-03.md.
5개 독립 실행 프롬프트: docs/research/expert-v1-1-product-track-1-resource-career-business-2026-12-03.md, docs/research/expert-v1-1-product-track-2-promotion-expansion-2026-12-03.md, docs/research/expert-v1-1-product-track-3-relationship-partnership-2026-12-03.md, docs/research/expert-v1-1-product-track-4-benefactor-support-2026-12-03.md, docs/research/expert-v1-1-product-track-5-academic-2026-12-03.md. 부모 검토 후 착수, 공통 파일 단일 담당, 고비용 검증 직렬. 트랙2 44+6 표적 재검증 및 기존 전문/공통/근 결과 실제 소비, 트랙3 관계/동업 개인 및 두 명식 분리, 트랙4 천을귀인·지속 지원, 트랙5 학업 독립 의미, 트랙1 활동/자원/전환. 기존 19개와 V1 보존.
서비스 담당 전달서: docs/research/expert-v1-1-product-service-handoff-2026-12-03.md. 완료 챕터부터 공식 연결 검증 가능, 판매 HOLD. 기존 재회 연구/구매 기록 보존. 전체 회귀·120개월 Reader는 최종 통합 담당. 이번 작업은 문서만 변경하며 실제 서비스 목록/레지스트리/권한은 변경하지 않음.

## 2026-12-03 14:05 — 부모 승인: 상품 중심 5개 트랙 실제 구현 착수

- 전략 문서 및 5개 독립 실행 명세, 서비스 인계서 7개 실재 확인. 기준 HEAD 일치. 대상 15개는 4+2+5+2+2로 누락·중복 없이 배정. 전략 전환 및 5개 트랙의 실제 문헌 연구·코드 구현 착수 승인. 의미 지원 등급 승격 자체의 승인은 아님.
- 트랙별 명세를 그대로 사용하고 독립 파일 소유권을 지킨다. 트랙2만 기존 승진/확장 전용 4개 파일의 보강 가능. 공용 core/registry/context/contracts/temporal/stem/root/compound, 공용 테스트, ROADMAP/handover는 단일 통합 담당만 수정. 공유 변경 요청에는 실제 챕터 필수 결손과 근거/반례/최소 변경을 첨부한다. 중복 연구 및 불필요한 일괄 엔진 심화 금지.
- 5개 문헌 연구 및 독립 구현 병행 허용. 동일 PC의 고비용 코퍼스/빌드/회귀는 직렬로 조정하고 각 트랙의 독립 출력·검증 로그 및 검사 기준을 분리. 기존 V1 및 19개 보호. 전체 회귀/120개월은 최종 통합 담당만. 실제 실행은 사용자가 지정한 Codex 세션에서 시작하며 이 승인 기록 자체가 구현 실행을 뜻하지 않는다.
- 상품 34개 기준 19 지원/15 부분/0 미지원, 재회 상품 제외(내부 연구·기존 기록 보존), 공식 34 미확인/미승격, 판매 0/34. 서비스 인계서 기준 완료된 챕터의 공식 연결 검증 병행 가능. 실제 카탈로그 제외 및 공식 서명/Reader 연결은 서비스 담당 검증 필요. 발급·판매 HOLD.


## 2026-12-03 — V1.1 상품 통합 인계 현황
5개 트랙 실제 연결 및 34개 상품 선택 실행, 84개 고정 시드 2,856건 통과. 기존 19개 출력 보호, 연구 35개 유지, 재회 신규 선택 차단. V1 복구본 SHA256 3,867개 일치. 전용 통합 브랜치 codex/saju-expert-v11-product-integration-20261203 생성. 전체 회귀·120개월 최종 결과 및 원격 동일성 확인 전 통합 완료 판정 보류. 공식 발급·판매 HOLD. 상세: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md.

## 2026-12-03 22:00 이후 최종 통합 및 전달 검증 (이전 진행 상태 대체)

- 엔진 상품 선택 9개 분야 34개 지원(기존 19, 신규 15, 신규 제한 8), 상품 부분/미지원 0. 84개 명식×34=2,856 실제 실행 및 기존 19개 출력 동일성 통과. 연구 35개와 기존 자료 보존, 재회 신규 선택 거부. 의미 지원은 운영 공식 지원/발급 승인과 다르다.
- 전체 최종 회귀 1,720파일 13,567/13,567, 실패/skip 0, exit 0. 120개월 수정 후 실제 실행 성공: 34개/15개 독립 결과, claim/evidence 각 26,180, panel/upstream 누락 0, frame 241/parent 505/transition 240/episode 4,985, 한국어 CLI/HTML 성공. 총 1,170,404ms(준비 143,031ms, 판독 1,027,311ms, 출력 62ms), peak 6,749,597,696 bytes. V1 기록 321,470ms/4,567,134,208 bytes 대비 약 3.64배/1.48배이며 작업 범위·동시 실행 조건 차이로 직접 성능 회귀 판정은 보류. V1 복구본 3,867/3,867 SHA256 동일.
- 최종 전달 코드 검증 SHA: 85ef538d1356459dabe6085039ad8c2e76dbcb1e. 직전 엔진 후보와 달라진 파일은 package.json의 별도 export 및 독립 신규 전달 MJS/D.MTS뿐이며 기존 엔진/테스트 소스는 동일. TypeScript/변경 ESLint/빌드/선언 검사 성공. 최종 전달 모듈은 별도 실제 단일/양자/선택 생성 및 재생으로 검증.
- 7개 기본 목차별 원본 근거 연결 63/63(9×7), 단일 및 양자 각 34/34 원문·claim·source·상태·제약·사람 참조 복원, 선택 wealth.invest 1/1 및 7/7. 근거 부족/빈 평가의 유보 보존. 모든 단일·양자·선택 서명/변조 검사 및 아카이브 재생 성공. 합성 서명 검사 단일 14/14, 양자 15/15, 선택 14/14; 별도 세부 근거 페이지 정확 복원 및 변조 거부 각 성공.
- 분리 응답 128KiB(131,072 bytes) 이하: 서명 목록 단일 6,752/양자 7,803/선택 2,726 bytes, 최대 일반 패킷 130,881 bytes, 최대 세부 근거 패킷 131,069 bytes. 선택 예시 실제 기본 조회 24,461 bytes(서명 목록·추가 세부 조회 제외). 전체 원본 아카이브는 내부 보관; 여러 응답 합계가 128KiB 이내라는 뜻이 아님. 원본 잘라내기·삭제·기존 검증 우회·한도 상향 없음.
- 새 버전의 실행 가능한 합성 전달 계약 및 Adapter 인계 완료. 기존 서비스의 정식 grounding/semanticSource 형식과 공식 proof에는 호환되지 않으며 서비스 코드/운영 키/공식 권한 변경 없음. 별도 서비스 Adapter, 구매·권한 검증, 운영 서명 및 공식 DB 아카이브 연결은 후속 서비스 단계. 120개월은 엔진 전체 판독 검증이며 새 전달 계약은 고정 합성 1개월 검증에 한정. 모든 공식 지원 미승격, 발급·판매 HOLD.
- 세부 계약/재현: docs/research/expert-v1-1-official-service-execution-handoff-2026-12-03.md. 결과: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md. 로컬 증거는 .cache/product-integration-20261203/full-final-clean.json, performance-120m.json, baseline-final.json, delivery-verified-{single,pair,selected}/summary.json 및 각 .exit/.log. 원본 및 캐시 원격 업로드 금지.
