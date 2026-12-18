# 명하 V1.1 — 트랙 5 학업 집중 연구·구현 실행 프롬프트

## 1. 목표 및 착수 조건
대상: academic.admission, academic.major. 부모 검토 및 실행 지시 이후 실제 구현. 상품 9개 분야/34개 챕터 의미 지원 목표, 재회 제외. 현재 부분 지원이며 이번 프롬프트는 승격 자체가 아니다. expert-v1-1-product-focused-completion-2026-12-03.md가 기존 순차 핵심 엔진 심화 및 통근 562개 일괄 해소 계획보다 우선한다.

## 2. 환경·소유권·인수인계
저장소 C:\Users\M\Documents\Saju-Expert-V1, branch codex/saju-expert-v1, 기준 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26, 복구본 C:\Users\M\Documents\Saju-Expert-V1-BASELINE-20261201. 모든 기존 변경/미추적 파일 보존. 무단 커밋·푸시·초기화·삭제·브랜치 변경·복구본 수정 금지. 작업 시작 전 현재 파일·HEAD·다른 담당자 실행/소유권 확인.
필수 공통 문서: docs/ROADMAP.md, docs/research/project-handover-2026-11-29.md, expert-chapter-meaning-completeness-2026-12-01.md, expert-engine-residual-final-verification-2026-12-01.md, expert-v1-1-common-judgment-2026-12-02.md, expert-v1-1-promotion-business-expansion-2026-12-02.md, expert-v1-1-stem-combination-phase1-2026-12-02.md, expert-v1-1-branch-root-effectiveness-2026-12-02.md, expert-v1-1-branch-root-residual-2026-12-03.md 및 신규 전략 문서.
기존 실제 코드 읽기/재사용: src/reading/expert-academic-final.ts, src/reading/expert-academic-domain.ts, src/reading/expert-chapter-meaning.ts, src/reading/expert-temporal-chronology.ts, 관련 source/profile, 기존 테스트 및 실제 검증 JSON.
신규 독립 파일 소유: src/reading/expert-v11-product-track5-*.ts, src/research/expert-v11-product-track5-*.ts, test/expert-v11-product-track5-*.test.ts 및 docs/research/expert-v1-1-product-track-5-implementation-2026-12-03.md. 기존 파일은 읽기 전용, 독립 모듈에서 호출. shared core, contracts, registry, context, temporal, stem/root, compound, 공용 테스트, ROADMAP/handover는 부모 단일 담당. 필요 변경은 챕터 ID·실패 명식/정확 경로·원문·조건/반례·기존 API로 불가능한 이유·최소 변경/버전/영향·검증 계획을 요청하고 독립 작업 진행. 기존 전문 구현 폐기 금지.

## 3. 문헌 집중 연구
삼명통회 卷三 論學堂詞館 및 문창 관련 판본, 자평진전 論印/論正官/論食神/論行運, 적천수천미의 학업 관련 활동 문맥. 역사적 문장·과거와 현대 학문 과제 및 교육 단계의 유비를 분리. 학당·문창·사관 등은 출처별 존재와 효과 조건을 검증한다.
궁통보감·명리정종·신봉통고·기타 검증 가능한 문헌과 주석도 필요한 범위 탐색한다. 원문/주석/판본/장절/URL·확인일·source ID/적용 조건/예외·반례/학설 차이를 기록. 문헌 원문과 현대적 적용 모델은 분리. 새로운 규칙을 검증된 문헌처럼 발명 금지. 실제 연구 전에는 출처 후보로 취급.

## 4. 실제 코드 구현
reviewAcademicChains/evaluateAcademicStars/reviewAcademicPeriods/runExpertAcademicChapter를 재사용한다. 문창/학당 후보를 무조건 실제 효력으로 승격하지 않는다.
### academic.admission — 진학운
기존 학습 기반 및 새 교육 단계의 규범/평가 요구, 수용·준비와 표현·산출의 유지·변화·제약 및 구응. 독립 대운·세운 및 합성 운 기간을 정확 결속하고 월운을 장기 지속으로 확대하지 않는다. 현재 교육 단계/목표가 필요한 해석은 명시적으로 입력을 요청하는 계약 설계. 학습 성향/시험과 차이, 진학 합격/성적/학교 예측 제외. 장기 유지·변화·제약·기간 불일치 반례.
### academic.major — 전공 적성
인성의 수용·개념 정리·탐구, 식상의 분석/설명·제작·표현, 관성의 기준 적용 등 구체 학문 과제와 혼합·보완·제약을 실제 작용별 비교. 단순 기존 학습 문장 복사 금지. 분야별 현대 활동 유비는 출처와 적용 모델을 분리하며 학과 배정·전공 순위·지능을 산출하지 않는다. 관심·실제 수행·교육과정 정보는 선택 맥락. 같은 십신 존재라도 실제 기능에 따른 결과 차이와 상충 사례 확인.
기존 PreparedExpertReading을 소비하는 선택 챕터 독립 실행 API 구현. chapterId, snapshotId/calculationHash, scenarioRef, personRef, 정확 occurrence/path/근/기간, 원본 Claim/Evidence/record refs, source refs, 실제 상태·성립/보완/제약/반대 근거·유보 사유·필요 입력을 보존. 원본을 수정하지 않고 신규 결과 비교·실제 소비 가능하게 한다. 단순 비교 자료 생성 또는 문장 재작성으로 종료 금지. 공통 schema 수정은 부모 담당.

## 5. 챕터별 지원 완료 게이트
1) 독립 상품 질문. 2) 실제 원문 근거와 실행 규칙. 3) 명식별 실질 결과 차이. 4) 성립·보완·제약 조건. 5) 필요한 실제 원국/운의 관계. 6) 타 챕터와 구별. 7) 원본 근거 추적. 8) 성립/제한/불성립/유보 및 사유 구분. 9) 실제 달력 양성·반례·유보 검증. 10) 한국어 상품 설명과 실제 제공 범위 일치.
정상 개별 유보는 실패 아님; 핵심 규칙 자체 부재 또는 사실상 전부 유보면 미완료. 모든 명식에서 긍정/전체 감당 확정을 강요하지 않는다. 임의 점수·조건 완화·지원 상태만 수정·의미 삭제 금지. 독립 유효 경로와 전체 효과 구분. 추가 핵심 규칙은 해당 챕터에 필수인 경우만 연구 및 요청.

## 6. 검증
기존 고정 시드 84개(0x4d591201, 실제 기존 test/expert-chapter-meaning.test.ts 및 통근 감사 입력/성별/순서 대조), 2026년 2월 기존 기간 및 해당 표적/반례 재사용. 희소 양성은 문헌 조건 정의 후 유한 실제 달력 탐색. 실제 달력/고전 동일 구성/근거 주입 검증 구별. 독립/합성 운 정확 scope, 출처 종료≠기능 종료, 새 관찰≠새 형성, 동기간≠인과. 입력 미상, 원본 누락·중복·타 위치/시나리오/기간·타 사람, 정상 유보, 기존 19개와 차이 검증. 챕터별 구조 상태/의미별 결과 분포 및 양성/제약/유보 한국어 해설 예시 생성.
신규 전용과 관련 회귀: expert-academic-domain.test.ts, expert-chapter-meaning.test.ts, expert-reading-integration.test.ts. 원본 테스트 기대값/제한 시간 변경 금지. TS 검사, 변경 파일 ESLint, 격리 빌드, Git diff --check, V1 복구본 src/test 2502개 SHA256 확인. 고비용 테스트/빌드는 PC 단위 큐에서 직렬 실행, 다른 담당 파일 변경 여부 및 검사 기준 해시 기록. 전체 회귀 및 120개월 Reader는 통합 담당만. 합성 명식 통과를 실제 미래 예측력 검증으로 설명하지 않는다.

## 7. 인계·권한
독립 모듈·출처·테스트·감사 JSON/실제 exit/log, 챕터별 지원 게이트·미완료 사유 및 필요한 공유 변경 요청을 연구 문서에 기록. 의미 지원 완료 여부를 부모가 검토하고 공식 연결은 expert-v1-1-product-service-handoff-2026-12-03.md 기준. 기존 19개 보호, 공식 등록/지원 등급 무단 변경 금지. 발급·판매 HOLD. 최종 보고 완료/남은 과제/다음 작업/블로커·승인 각 1~2줄과 실제 검증 경로. 문헌·계획만으로 종료 금지.
