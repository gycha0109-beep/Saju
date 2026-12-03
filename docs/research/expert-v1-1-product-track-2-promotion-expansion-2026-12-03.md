# 명하 V1.1 — 트랙 2 승진·사업 확장 집중 연구·구현 실행 프롬프트

## 1. 목표 및 착수 조건
대상: career.promotion, business.expand. 부모 검토 및 실행 지시 이후 실제 구현. 상품 9개 분야/34개 챕터 의미 지원 목표, 재회 제외. 현재 부분 지원이며 이번 프롬프트는 승격 자체가 아니다. expert-v1-1-product-focused-completion-2026-12-03.md가 기존 순차 핵심 엔진 심화 및 통근 562개 일괄 해소 계획보다 우선한다.

## 2. 환경·소유권·인수인계
저장소 C:\Users\M\Documents\Saju-Expert-V1, branch codex/saju-expert-v1, 기준 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26, 복구본 C:\Users\M\Documents\Saju-Expert-V1-BASELINE-20261201. 모든 기존 변경/미추적 파일 보존. 무단 커밋·푸시·초기화·삭제·브랜치 변경·복구본 수정 금지. 작업 시작 전 현재 파일·HEAD·다른 담당자 실행/소유권 확인.
필수 공통 문서: docs/ROADMAP.md, docs/research/project-handover-2026-11-29.md, expert-chapter-meaning-completeness-2026-12-01.md, expert-engine-residual-final-verification-2026-12-01.md, expert-v1-1-common-judgment-2026-12-02.md, expert-v1-1-promotion-business-expansion-2026-12-02.md, expert-v1-1-stem-combination-phase1-2026-12-02.md, expert-v1-1-branch-root-effectiveness-2026-12-02.md, expert-v1-1-branch-root-residual-2026-12-03.md 및 신규 전략 문서.
기존 실제 코드 읽기/재사용: src/reading/expert-career-promotion.ts, src/reading/expert-business-expansion.ts, src/reading/expert-promotion-business-common.ts, src/reading/expert-promotion-business-expansion.ts, src/reading/expert-v11-compound-judgment.ts, src/reading/expert-v11-compound-depth.ts, src/reading/expert-v11-stem-depth.ts, src/reading/expert-v11-relative-root-function.ts, 관련 source/profile, 기존 테스트 및 실제 검증 JSON.
신규 독립 파일 소유: src/reading/expert-v11-product-track2-*.ts, src/research/expert-v11-product-track2-*.ts, test/expert-v11-product-track2-*.test.ts 및 docs/research/expert-v1-1-product-track-2-implementation-2026-12-03.md. 기존 승진/확장 전용 4개 파일(expert-career-promotion, expert-business-expansion, expert-promotion-business-common, expert-promotion-business-expansion)은 트랙2 단독 소유로 보강 가능. shared core, contracts, registry, context, temporal, stem/root, compound, 공용 테스트, ROADMAP/handover는 부모 단일 담당. 필요 변경은 챕터 ID·실패 명식/정확 경로·원문·조건/반례·기존 API로 불가능한 이유·최소 변경/버전/영향·검증 계획을 요청하고 독립 작업 진행. 기존 전문 구현 폐기 금지.

## 3. 문헌 집중 연구
기존 전문 27개/공통 13개 출처를 우선 확인. 자평진전 正官·印·財·食神·七煞 및 각 取運, 삼명통회 관위·재성·제살, 적천수천미 通關/源流 등의 실제 작용. 재생관/관인상생/식상생재 외에 해당 주제의 독립 의미를 성립시키는 출처별 경로도 적극 탐색한다.
궁통보감·명리정종·신봉통고·기타 검증 가능한 문헌과 주석도 필요한 범위 탐색한다. 원문/주석/판본/장절/URL·확인일·source ID/적용 조건/예외·반례/학설 차이를 기록. 문헌 원문과 현대적 적용 모델은 분리. 새로운 규칙을 검증된 문헌처럼 발명 금지. 실제 연구 전에는 출처 후보로 취급.

## 4. 실제 코드 구현
기존 reviewExpertPromotionAndBusinessExpansion 및 reviewExpertCompoundJudgment를 재사용. 84명식/전문6개 전체 감당 확정 0의 원인을 실제 규칙 누락·조건 불충족·정상 근거 유보로 구분한다. 전체 감당 미확정을 지원 불가능으로 결론 내리지 않는다. 기존 전문 모듈의 여러 후보에서 조건을 모아 하나의 후보를 확정할 위험을 실제 코드 및 반례로 감사하고, 같은 candidateId/정확 발생 위치/동일 겹침 기간에서만 조건을 결속. strengthened와 recovered, formed와 recovered, 국소 연결과 전체 작용을 분리한다. 원래 강한 전체 연쇄 조건을 완화하지 않고 독립 유효 의미 경로를 추가한다.
### career.promotion — 승진운
기존 관성 역할의 실제 강화·유지, 재성 지원, 인성 감당/구응, 제약을 실제 경로에 연결. 재생관→정인 전체 감당 외에 관인·제살 등 문헌상 독립적인 책임 관련 작용을 각각 검증. 기존 역할 맥락/직책/조직 입력이 필요한 해석을 명시하고 실제 승진·직급·확률 제외. 하나의 후보의 실제 강화/제약 및 반례와 동일 기간 확인.
### business.expand — 사업 확장
기존 생산/산출의 지속, 추가 자원 활용, 책임 변화와 감당 제약, 식상생재/재생관 등 독립 작용의 실제 조건을 검증. 새 사업 시작·일상 경영과 구별. 기존 사업·운영 단계 입력과 현실 매출/규모 증가를 분리. 전체 확장 연쇄와 국소 자원 강화 구별.
### 필수 재검증
expert-v11-stem-depth-nonday-probe-20261202.json의 rows 44개(기존 독립지원 19개 포함), 전문 기존 표적 6개(승진 1988-06-05 14:30 여, 1967-05-27 00:30 여, 1979-03-25 13:30 여; 확장 1971-01-31 09:30 남, 1943-02-11 19:30 여, 2025-03-15 10:30 남; 실제 기존 테스트 입력 및 기준시각과 대조) 전수 재실행. reviewV11RelativeRootFunction의 정확 원국 근, stemDependencies, relativeIndependent/relativeCombined의 보전/제한/신규 근과 기존 후보의 node/key/기간을 실제 결속, Claim/Evidence scope 검증. 단순 표/비교 연결만으로 소비 완료 주장 금지. 84개와 44+6 별도 집계, 원본 테스트 기대값 변경 금지. 일반 합화·562근 해소와 모든 감당 양성을 출시 게이트로 삼지 않는다.
기존 PreparedExpertReading을 소비하는 선택 챕터 독립 실행 API 구현. chapterId, snapshotId/calculationHash, scenarioRef, personRef, 정확 occurrence/path/근/기간, 원본 Claim/Evidence/record refs, source refs, 실제 상태·성립/보완/제약/반대 근거·유보 사유·필요 입력을 보존. 원본을 수정하지 않고 신규 결과 비교·실제 소비 가능하게 한다. 단순 비교 자료 생성 또는 문장 재작성으로 종료 금지. 공통 schema 수정은 부모 담당.

## 5. 챕터별 지원 완료 게이트
1) 독립 상품 질문. 2) 실제 원문 근거와 실행 규칙. 3) 명식별 실질 결과 차이. 4) 성립·보완·제약 조건. 5) 필요한 실제 원국/운의 관계. 6) 타 챕터와 구별. 7) 원본 근거 추적. 8) 성립/제한/불성립/유보 및 사유 구분. 9) 실제 달력 양성·반례·유보 검증. 10) 한국어 상품 설명과 실제 제공 범위 일치.
정상 개별 유보는 실패 아님; 핵심 규칙 자체 부재 또는 사실상 전부 유보면 미완료. 모든 명식에서 긍정/전체 감당 확정을 강요하지 않는다. 임의 점수·조건 완화·지원 상태만 수정·의미 삭제 금지. 독립 유효 경로와 전체 효과 구분. 추가 핵심 규칙은 해당 챕터에 필수인 경우만 연구 및 요청.

## 6. 검증
기존 고정 시드 84개(0x4d591201, 실제 기존 test/expert-chapter-meaning.test.ts 및 통근 감사 입력/성별/순서 대조), 2026년 2월 기존 기간 및 해당 표적/반례 재사용. 희소 양성은 문헌 조건 정의 후 유한 실제 달력 탐색. 실제 달력/고전 동일 구성/근거 주입 검증 구별. 독립/합성 운 정확 scope, 출처 종료≠기능 종료, 새 관찰≠새 형성, 동기간≠인과. 입력 미상, 원본 누락·중복·타 위치/시나리오/기간·타 사람, 정상 유보, 기존 19개와 차이 검증. 챕터별 구조 상태/의미별 결과 분포 및 양성/제약/유보 한국어 해설 예시 생성.
신규 전용과 관련 회귀: expert-promotion-business-expansion.test.ts, expert-v11-compound-depth.test.ts, expert-v11-stem-depth.test.ts, expert-v11-relative-root-function.test.ts, expert-chapter-meaning.test.ts. 원본 테스트 기대값/제한 시간 변경 금지. TS 검사, 변경 파일 ESLint, 격리 빌드, Git diff --check, V1 복구본 src/test 2502개 SHA256 확인. 고비용 테스트/빌드는 PC 단위 큐에서 직렬 실행, 다른 담당 파일 변경 여부 및 검사 기준 해시 기록. 전체 회귀 및 120개월 Reader는 통합 담당만. 합성 명식 통과를 실제 미래 예측력 검증으로 설명하지 않는다.

## 7. 인계·권한
독립 모듈·출처·테스트·감사 JSON/실제 exit/log, 챕터별 지원 게이트·미완료 사유 및 필요한 공유 변경 요청을 연구 문서에 기록. 의미 지원 완료 여부를 부모가 검토하고 공식 연결은 expert-v1-1-product-service-handoff-2026-12-03.md 기준. 기존 19개 보호, 공식 등록/지원 등급 무단 변경 금지. 발급·판매 HOLD. 최종 보고 완료/남은 과제/다음 작업/블로커·승인 각 1~2줄과 실제 검증 경로. 문헌·계획만으로 종료 금지.
