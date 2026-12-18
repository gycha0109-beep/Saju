# 명하 V1.1 — 트랙 3 연애·결혼·동업 집중 연구·구현 실행 프롬프트

## 1. 목표 및 착수 조건
대상: romance.new, romance.develop, marriage.timing, marriage.conjugal, business.partner. 부모 검토 및 실행 지시 이후 실제 구현. 상품 9개 분야/34개 챕터 의미 지원 목표, 재회 제외. 현재 부분 지원이며 이번 프롬프트는 승격 자체가 아니다. expert-v1-1-product-focused-completion-2026-12-03.md가 기존 순차 핵심 엔진 심화 및 통근 562개 일괄 해소 계획보다 우선한다.

## 2. 환경·소유권·인수인계
저장소 C:\Users\M\Documents\Saju-Expert-V1, branch codex/saju-expert-v1, 기준 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26, 복구본 C:\Users\M\Documents\Saju-Expert-V1-BASELINE-20261201. 모든 기존 변경/미추적 파일 보존. 무단 커밋·푸시·초기화·삭제·브랜치 변경·복구본 수정 금지. 작업 시작 전 현재 파일·HEAD·다른 담당자 실행/소유권 확인.
필수 공통 문서: docs/ROADMAP.md, docs/research/project-handover-2026-11-29.md, expert-chapter-meaning-completeness-2026-12-01.md, expert-engine-residual-final-verification-2026-12-01.md, expert-v1-1-common-judgment-2026-12-02.md, expert-v1-1-promotion-business-expansion-2026-12-02.md, expert-v1-1-stem-combination-phase1-2026-12-02.md, expert-v1-1-branch-root-effectiveness-2026-12-02.md, expert-v1-1-branch-root-residual-2026-12-03.md 및 신규 전략 문서.
기존 실제 코드 읽기/재사용: src/reading/expert-compatibility-context.ts, src/reading/expert-shinsal-research.ts, src/reading/expert-seven-chapters.ts, src/reading/expert-chapter-meaning.ts, src/reading/expert-temporal-chronology.ts, 관련 source/profile, 기존 테스트 및 실제 검증 JSON.
신규 독립 파일 소유: src/reading/expert-v11-product-track3-*.ts, src/research/expert-v11-product-track3-*.ts, test/expert-v11-product-track3-*.test.ts 및 docs/research/expert-v1-1-product-track-3-implementation-2026-12-03.md. 기존 파일은 읽기 전용, 독립 모듈에서 호출. shared core, contracts, registry, context, temporal, stem/root, compound, 공용 테스트, ROADMAP/handover는 부모 단일 담당. 필요 변경은 챕터 ID·실패 명식/정확 경로·원문·조건/반례·기존 API로 불가능한 이유·최소 변경/버전/영향·검증 계획을 요청하고 독립 작업 진행. 기존 전문 구현 폐기 금지.

## 3. 문헌 집중 연구
삼명통회 卷七 論六親 및 卷三 咸池, 적천수천미 夫妻/女命 관련 문맥, 자평진전 論行運, 연해자평/명리정종 관계 문헌. 배우자성 배정의 역사적 전제와 함지 원문 납음/목욕 등 학설을 구분. 동업은 재성·비겁·관성·식상 및 공동 활동의 근거를 별도 조사한다.
궁통보감·명리정종·신봉통고·기타 검증 가능한 문헌과 주석도 필요한 범위 탐색한다. 원문/주석/판본/장절/URL·확인일·source ID/적용 조건/예외·반례/학설 차이를 기록. 문헌 원문과 현대적 적용 모델은 분리. 새로운 규칙을 검증된 문헌처럼 발명 금지. 실제 연구 전에는 출처 후보로 취급.

## 4. 실제 코드 구현
### romance.new — 새로운 인연
기존 배우자성/일지의 실제 기능과 새 형성, 함지 후보를 재사용. 새로운 관계를 탐색할 구조 변화와 기존 관계 유지·단순 새 관찰을 구별. 채택 함지 학설 및 예외를 확인하고 보조 표지와 관계 효력을 분리. 실제 만남/상대 정체·감정 제외.
### romance.develop — 관계 발전
기존 관계라는 선언 아래 성/궁위의 유지·보완·제약·변화, 개인 해석과 특정 상대 두 명식 해석을 분리. 같은 경로 회복에 실제 근거 필요, 출처 종료는 회복 아님. 새 인연 및 부부관계와 구별. 실제 쌍방 의사/관계 발전 사건 제외.
### marriage.timing — 결혼 시기
대운·세운 중심 성/궁위의 실제 작용 및 같은 기간 연결·제약, 혼인 관련 전통 조건을 명시. 혼인 관련 구조 변화 구간을 제공하되 결혼 날짜/성사 확정 금지. 서로 무관한 기록 동기간 공존·월운만 장기 확대 반례.
### marriage.conjugal — 부부관계
역사적 배우자성/궁위와 개인 제한, declared married_couple에서 두 명식 보완·충돌의 방향별 근거 및 기간 비교. 기존 adopted/direct/directional/time 비교 재사용. 상대 catalog를 본인과 혼합하거나 관계Effect withheld를 그대로 확정으로 변경 금지. 배우자 구조/연애 발전과 구분, 실제 상대 행동·만족도 제외.
### business.partner — 동업운
기존 business_partnership unsupported와 개인 비겁·재성·관성 기능을 확인. 개인 자원 공유/주도권/책임 구조와 실제 두 명식의 자원·산출·책임 상호작용을 별도 사업 전용 문헌 규칙으로 해석. 두 번째 명식/동업 관계 및 역할·자원 맥락 입력을 설계. 부부 규칙 또는 colleague 문맥을 사업에 전용 금지, 실제 계약·기여·사업 성과 제외.
공통 양자 검증: 단일 명식에서 제공 가능한 의미와 두 명식 필수 영역 분리, 정확 personRef/birth/snapshot/scenario/기간/관계 선언, 양방향·입력 누락·다른 사람/기간·관계 불일치·동기간≠인과 반례. 필요시 관계 맥락만 제공받아도 사건 예측 권한을 얻는 것은 아니다. 재회 신규 상품 제외, 기존 연구 삭제 금지.
기존 PreparedExpertReading을 소비하는 선택 챕터 독립 실행 API 구현. chapterId, snapshotId/calculationHash, scenarioRef, personRef, 정확 occurrence/path/근/기간, 원본 Claim/Evidence/record refs, source refs, 실제 상태·성립/보완/제약/반대 근거·유보 사유·필요 입력을 보존. 원본을 수정하지 않고 신규 결과 비교·실제 소비 가능하게 한다. 단순 비교 자료 생성 또는 문장 재작성으로 종료 금지. 공통 schema 수정은 부모 담당.

## 5. 챕터별 지원 완료 게이트
1) 독립 상품 질문. 2) 실제 원문 근거와 실행 규칙. 3) 명식별 실질 결과 차이. 4) 성립·보완·제약 조건. 5) 필요한 실제 원국/운의 관계. 6) 타 챕터와 구별. 7) 원본 근거 추적. 8) 성립/제한/불성립/유보 및 사유 구분. 9) 실제 달력 양성·반례·유보 검증. 10) 한국어 상품 설명과 실제 제공 범위 일치.
정상 개별 유보는 실패 아님; 핵심 규칙 자체 부재 또는 사실상 전부 유보면 미완료. 모든 명식에서 긍정/전체 감당 확정을 강요하지 않는다. 임의 점수·조건 완화·지원 상태만 수정·의미 삭제 금지. 독립 유효 경로와 전체 효과 구분. 추가 핵심 규칙은 해당 챕터에 필수인 경우만 연구 및 요청.

## 6. 검증
기존 고정 시드 84개(0x4d591201, 실제 기존 test/expert-chapter-meaning.test.ts 및 통근 감사 입력/성별/순서 대조), 2026년 2월 기존 기간 및 해당 표적/반례 재사용. 희소 양성은 문헌 조건 정의 후 유한 실제 달력 탐색. 실제 달력/고전 동일 구성/근거 주입 검증 구별. 독립/합성 운 정확 scope, 출처 종료≠기능 종료, 새 관찰≠새 형성, 동기간≠인과. 입력 미상, 원본 누락·중복·타 위치/시나리오/기간·타 사람, 정상 유보, 기존 19개와 차이 검증. 챕터별 구조 상태/의미별 결과 분포 및 양성/제약/유보 한국어 해설 예시 생성.
신규 전용과 관련 회귀: expert-compatibility-context.test.ts, expert-seven-chapters.test.ts, expert-chapter-meaning.test.ts, expert-reading-integration.test.ts. 원본 테스트 기대값/제한 시간 변경 금지. TS 검사, 변경 파일 ESLint, 격리 빌드, Git diff --check, V1 복구본 src/test 2502개 SHA256 확인. 고비용 테스트/빌드는 PC 단위 큐에서 직렬 실행, 다른 담당 파일 변경 여부 및 검사 기준 해시 기록. 전체 회귀 및 120개월 Reader는 통합 담당만. 합성 명식 통과를 실제 미래 예측력 검증으로 설명하지 않는다.

## 7. 인계·권한
독립 모듈·출처·테스트·감사 JSON/실제 exit/log, 챕터별 지원 게이트·미완료 사유 및 필요한 공유 변경 요청을 연구 문서에 기록. 의미 지원 완료 여부를 부모가 검토하고 공식 연결은 expert-v1-1-product-service-handoff-2026-12-03.md 기준. 기존 19개 보호, 공식 등록/지원 등급 무단 변경 금지. 발급·판매 HOLD. 최종 보고 완료/남은 과제/다음 작업/블로커·승인 각 1~2줄과 실제 검증 경로. 문헌·계획만으로 종료 금지.
