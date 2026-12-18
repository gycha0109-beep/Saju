# 명하 Saju Expert V1.1 — 상품 중심 완성 전략 (2026-12-03)

## 1. 우선순위 및 범위
이 전략은 2026-12-03 사용자 승인으로 기존 순차 핵심 엔진 심화 계획을 대체한다. 목표: 9개 분야·34개 상품 챕터 의미 지원 34/34, 부분·미지원 0. 재회(romance.reunion)는 신규 상품에서 제외하고 기존 연구·구매·발급 기록은 보존한다. 현재 상품 대상 19 지원/15 부분/0 미지원, 공식 판정 34 미확인·미승격, 판매 0/34. 내부 연구 등록 35개(19/15/1)는 이번에 변경하지 않는다. 발급·판매 HOLD.
작업 경로 C:\Users\M\Documents\Saju-Expert-V1, branch codex/saju-expert-v1, HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26, 복구본 C:\Users\M\Documents\Saju-Expert-V1-BASELINE-20261201. 기존 변경·미추적 파일 보존. 이번 전략 작업은 문서만 변경.

## 2. 실제 인수인계 및 코드 조사
- ROADMAP 및 project-handover의 역사적 기록, expert-chapter-meaning-completeness-2026-12-01 및 expert-engine-residual-final-verification-2026-12-01: 84×35=2,940 조합 관찰, 18/16/1에서 career.honor 후속 승격 19/15/1. 개별 판독 coverage와 챕터 지원 등급은 다르다.
- expert-v1-1-common-judgment-2026-12-02: 복합 동일 경로/감당/특수 기제/시간 scope 연구, 195/195 관련 검증.
- expert-v1-1-promotion-business-expansion-2026-12-02: 전문 모듈 2개, 전용 19/19, 문헌 27개, 84명식·전문 6개·12개월 검증, 전체 감당 확정 0. 모듈 폐기 금지.
- expert-v1-1-stem-combination-phase1-2026-12-02: 관련 278/278, 고전 구성 재현 4개, 비일간 표적 44개/독립 지원 19, 일반 합화 확정 0.
- expert-v1-1-branch-root-effectiveness-2026-12-02 및 expert-v1-1-branch-root-residual-2026-12-03: 84명식 774근 미확정 639→587→567→563→562, 최종 434/434 및 최종 수정분 6/6, 기술 검사 통과, V1 src/test 2502/2502 일치. 562개는 미확정 관찰이며 562개 구현 결함이 아니다. 이를 감소시키기 위한 반복 연구 중단.
- 실제 과거 JSON 확인: myeongha-v1-closure-20261201-1845.json 13312/13312, expert-v11-relative-root-regression-20261203.json 434/434, expert-v11-relative-root-final-20261203.json 6/6. 위 수치는 이전 검증으로 서로 중복 가능하며 합산하지 않는다. 이번 문서 개편에서 회귀를 새로 실행하지 않는다.

## 3. 실제 연결 및 공유 의존성 지도
| 구성 | 실제 구현/계약 | 연결 상태 | 출시 전 |
|---|---|---|---|
| 원국/시간 | PreparedExpertReading; expert-domain-context.ts; expert-temporal-chronology.ts, actual-effects, final-integration, flow-series, tongguan-root-links | native/context에서 실제 소비 | 동일 사람·시나리오·경로·기간 근거, 기존 결과 재사용 |
| 기존 챕터 | expert-seven-chapters.ts, expert-chapter-meaning.ts, expert-academic-final.ts | runExpertReading에서 native 및 reviewChapterMeaning 실제 호출·Claim/Index 병합. 연구용 | 선택 챕터에 신규 전문 결과 연결 |
| 공통 복합 | expert-v11-compound-judgment.ts / expert-v11-compound-depth.ts, reviewExpertCompoundJudgment | 별도 연구 API 및 전문 모듈 소비 | 정확 후보 및 기간 유지, 필요한 트랙만 |
| 승진/확장 | expert-career-promotion.ts, expert-business-expansion.ts, expert-promotion-business-expansion.ts, reviewExpertPromotionAndBusinessExpansion | 별도 실행, stem-combinations에서도 소비. runExpertReading 직접 호출 아님 | 독립 의미 보강 및 실제 선택 챕터 결속 |
| 합·통근 | expert-v11-stem-combinations.ts → stem-depth → branch-roots → depth/activation/contact/month/competing/continuity → expert-v11-relative-root-function.ts | 신규 상대 효력 API의 stemDependencies, relativeIndependent/relativeCombined, methodLinks/strengthLinks/patternLinks/chainLinks/specialistLinks는 비교·근거 연결. 원본 강약·격국·전문 재계산/공식 등록 아님 | 특정 필수 작용의 실제 소비만, 전체 연쇄 무조건 실행 금지 |
| 궁합 | expert-compatibility-context.ts, compareExpertCompatibilityPeople | adopted/direct/directional/time 비교, relationshipEffect withheld, business_partnership unsupported | 트랙3 독립 양자 해석 및 명시적 맥락 |
| 신살 | expert-shinsal-research.ts evaluateResearchShinsal; expert-academic-final.ts evaluateAcademicStars | 역마·화개 조건부, 함지·문창·학당 후보, 천을귀인 문헌만/계산 미등록 | 출처별 필요 규칙만 구현 |
| 공식 연결 | expert-reading-registry.ts runExpertReading, panels/originals/meaningReviews/evidenceCatalog/evidenceIndex | researchOnly true, productReleaseAuthorized false, maySell false | 단일 통합 담당, 실제 서비스 검증 |

흐름: 기존 입력 준비 → 원국·시간 context → 트랙 독립 의미 규칙 → 정확 근거/조건/상태 출력 → 단일 통합 담당의 선택 Reader 결속 → 서비스 검증. 공통 복합/근 계산은 필요한 곳에서만 공유·캐시. 두 명식 catalog 분리. 기존 V1 공식 판정을 임의 덮어쓰지 않는다.

## 4. 15개 챕터 전수 재평가
분류: 의미=독립 규칙, 연결=원본 실제 판정 소비, 핵심=필수 원본 규칙 부족 입증 시, 시간=실제 기능 변화, 입력=맥락 계약, 학설=출처별 선택, 현대=전통 개념의 현대 적용. 모두 실제 구현 과제가 있다. 정상 유보는 모든 챕터에서 허용하고 자료 부족/조건 불충족/경쟁 미결을 구분. 현실 사건은 각 행 범위 밖.

| 챕터·트랙 | 실제 구현 및 결손 | 최소 지원 완료 조건·검증 | 핵심 의존성 / 입력·한계 |
|---|---|---|---|
| wealth.invest 투자운·1 | 재성 보존·투입, 재극인, 비겁 제어·시간; 의미/시간/현대 | 자원 투입·보존·준비의 상충과 보완을 동일 실제 경로·운 변화로 판정. 재산 관리와 차이, 양성/제약 반례 | 재성·비겁·인성 실제 기능/기간만; 실제 위험성향 측정·수익률·종목 추천 제외 |
| career.aptitude 직업 적성·1 | 관인 준비/식상생재/화개; 의미/현대 | 역할·규범, 탐구·수용, 산출·표현, 자원 활용의 활동 구조 및 혼합·제약 판정. 동일 십신 존재라도 실제 작용에 따른 차이 | 정확 기능·격국 재사용; 객관 역량·직업 순위 제외, 경험/관심 선택 입력 |
| career.change 이직운·1 | 기존 역할 종료/대안 형성·역마 보조; 의미/연결/시간 | 동일 역할 유지·제약·변경과 대안 형성, 시간 경계 연결 및 독립 발생 구별. 출처 종료/역마만 있는 반례 | 실제 역할 변화 및 동일 key 시간; 재직·직무 맥락 선택, 성사/날짜 제외 |
| career.promotion 승진·2 | 재생관/관인·복합 전문 모듈; 의미/연결/핵심/시간/입력 | 책임 강화·재성 지원·인성 감당·제약을 동일 후보/기간 또는 별도 유효 출처 경로로 판정. 전체 연쇄와 독립 국소 의미 분리. 44+6 표적 | 관성 실제 기능·감당/강화; 필요한 근/억부만. 현재 직책/조직 맥락, 승진 사건 제외 |
| business.aptitude 사업 적성·1 | 비겁 주도·식상 산출·재성 전환; 의미/현대 | 주도·산출·자원 전환·책임의 운영 활동 유형 및 보완/제약. 직업 적성과 구별 | 실제 생재 및 제어만; 사업 능력/성공/업종 순위 제외 |
| business.partner 동업·3 | 개인 자원·주도권·책임; 사업 궁합 미지원; 의미/연결/입력/시간 | 개인 동업 구조와 양자 자원·생산·책임의 방향별 보완/충돌을 사업 전용 근거로 판정. 두 사람/맥락/기간 불일치 반례 | 두 명식/동업 선언 및 역할·공동 자원 맥락; 계약/성과 제외, 부부 규칙 복제 금지 |
| business.expand 사업 확장·2 | 식상→재→관 전문 모듈·시간; 의미/연결/핵심/시간/입력 | 기존 산출 유지, 자원 추가 운용, 책임 변화 및 감당 제약. 독립 식상생재/재생관 등과 전체 연쇄 구별. 창업/경영 대조, 44+6 표적 | 정확 동일 후보의 실제 변화·감당; 기존 사업 단계 맥락, 매출·규모 수치 제외 |
| romance.new 새 인연·3 | 배우자성/일지 형성 관찰, 함지 후보; 의미/연결/시간/학설 | 관계성·궁위의 새 기능 형성과 기존 지속 구분, 채택 함지설 보조 검증. 후보만 있는 반례 | 실제 성/궁 변화 및 기간; 관계 맥락 선택, 만남·상대 감정 제외 |
| romance.develop 관계 발전·3 | 일지 지속·제약·회복 및 배우자성 변화/궁합; 의미/연결/입력/시간 | 기존 관계의 지속/보완/제약/변화, 개인 및 양자 해석 구별. 동기간 관찰≠양자 효력 | 기존 관계 선언, 특정 상대는 두 명식; 실제 발전·의사 제외 |
| interpersonal.benefactor 귀인·4 | 인성/관성 지원, 천을귀인 문헌만; 의미/규칙/학설/시간 | 채택 천을귀인 계산설·조건·예외 실제 구현, 표지와 인성/관인/구응의 실효 구분 및 운 변화. 학설/시간 미상/제약 반례 | 귀인 독립 계산 및 지원 연결; 실제 인물·호의·출현 제외 |
| interpersonal.support 인복·4 | 인성 지속·비겁 경계; 의미/연결/시간 | 지속적 지원·수용·협력 자원 및 경계/과다/소모/구응을 독립 해석. 귀인·협력·경쟁과 차이 | 인성·비겁·관인 실제 지원 및 시간; 실제 사회망/호의 측정 제외 |
| marriage.timing 결혼 시기·3 | 성/궁 각각 시간·동기간; 의미/연결/시간/학설 | 전통 혼인 성과 궁위의 실제 기능·동기간 연결과 제약, 관계 구조 변화 구간. 무관한 동기간 기록 반례 | 대운/세운 중심 성궁 실제 결속; 혼인 상태 선택, 성사·날짜 제외 |
| marriage.conjugal 부부관계·3 | 성/궁 지속·제약 및 궁합 비교; 의미/연결/입력/시간 | 혼인 성/궁 및 두 명식 보완·충돌, 방향·개인 제한을 부부 전용으로 해석. 배우자 구조/연애 발전 대조 | 배우자 관계 선언·특정 상대 두 명식; 전체 양자 용신 전달 자동 확정 금지, 실제 행동/만족도 제외 |
| academic.admission 진학·5 | 독립 대운·세운 수용/표현/평가, 학당 후보; 의미/시간/입력/연결 | 기존 학습 기반과 교육 단계의 새 요구·준비·표현 및 장기 전환/제약. 시험과 차이, 월운 단독 장기 확대 반례 | 실제 활동/기간 변화, 필요한 신살 조건; 교육 단계/목표 맥락, 합격/성적 제외 |
| academic.major 전공 적성·5 | 탐구·제작·규범 활동, 문창·학당 후보; 의미/현대/학설 | 학문 과제(분석·수용/표현·제작/규범 적용) 유형과 실제 작용·혼합·제약. 학습 성향과 차이 | 실제 인성·식상·관성 기능, 신살 보조; 관심/성과 선택 입력, 지능·학과 배정/순위 제외 |

## 5. 지원 완료 공통 게이트
1. 독립 상품 질문과 기존 지원 챕터 차이 정의. 2. 검증된 원문·주석·판본·구절·조건/예외·source ID와 현대 적용 구분. 3. 실제 독립 실행 규칙, 단순 십신/신살 목록·문장 재작성 금지. 4. 성립/제한/불성립/유보, 보완·반대 근거·원인 구별. 5. 시기형은 동일 원국/운의 실제 변화 및 기간, 독립/합성 구분. 6. 정확 사람/명식/시나리오/경로/Claim/Evidence/기간 추적. 7. 달력 양성·반례·조건 불충족·자료 불일치/시각 미상 검증. 8. 결과 차이와 독립 핵심 기능의 실제 유용성, 모든 명식에서 긍정/전체 감당 요구하지 않음. 9. 한국어 양성·제한·유보 상품 예시 및 설명 일치, 필요한 입력과 현실 한계 명시. 10. 신규/관련 테스트, TS/ESLint/격리 빌드/Git/원본 V1/19개 보호, 부모 검토.
모든 핵심 의미가 사실상 유보이면 불합격. 개별 명식의 정상 유보는 실패 아님. 희소 표적은 조건을 먼저 정의하고 유한 탐색, 기존 기대값·시간 제한 변경 금지. 실제 미래 예측 정확도 검증으로 설명 금지.

## 6. 출시 필수 / 출시 이후 / 정책
| 항목 | 출시 필수 | 출시 이후 또는 정책 |
|---|---|---|
| 근거·연결 | 실제 원본과 정확 경로/시간/사람, 신규 전문 결과 소비·선택 Reader | 원본 전체 재해석 불필요 |
| 강약·억부·격국·용신·합·근 | 특정 챕터 필수 작용에서 증명된 누락만 | 562근 감소, 일반 합화/근 전환·반복 제어/쟁합, 모든 사령/진태양시, 전역 형충파해 일괄 연구 이관 |
| 복합·운 | 필요한 동일 경로 실제 형성/유지/강화/제약 등, 독립 유효 경로와 전체 감당 구별 | 전체 연쇄·모든 감당/회복 보편 확정 이관 |
| 신살 | 귀인 계산 및 필요한 함지/문창/학당 조건 | 모든 신살/학설 통합 이관 |
| 양자 관계 | 특정 관계의 정확 입력·방향·맥락 및 독립 의미 | 전체 궁합 점수·용신 전달 일반화 이관, 현실 사건 예측 제외 |
| 정상 유보/학설 | 조건 불충족/근거 부족 구분, 학설 명시 또는 병렬 | 모든 학설 동일 결론 요구 금지. 현실 사건의 불확실성은 개발 결손 아님 |

핵심 엔진 요청서는 챕터 ID, 독립 의미, 실제 실패 명식/원본 경로, 원문·조건·반례, 기존 API로 불가능한 이유, 최소 변경 파일·버전·영향·회귀를 첨부. 공유 담당자만 변경. 이관 과제라도 특정 출시 필수 규칙에 해당하면 해당 좁은 범위만 재분류.

## 7. 5개 트랙 병렬 경계
1 재물·직업·사업 적성(4), 2 승진·사업 확장(2), 3 연애·결혼·동업(5), 4 귀인·인복(2), 5 학업(2). 우선 제안: 4·5·1의 독립 문헌/규칙과 2의 기존 44+6 표적 감사, 3의 입력 계약/문헌을 병행. 실제 코딩 착수는 부모 검토 이후. 트랙별 독립 모듈·출처·테스트 소유; 공유 core/registry/context/temporal/contracts/stem/root/common/공용 테스트 및 로드맵은 단일 담당. 트랙2 기존 전문 파일만 단독 소유 수정 가능. 고비용 코퍼스/빌드/회귀는 PC 단위 직렬, 전체 회귀/120개월 단일 통합 담당.
실행 프롬프트: expert-v1-1-product-track-1-resource-career-business-2026-12-03.md, track-2-promotion-expansion, track-3-relationship-partnership, track-4-benefactor-support, track-5-academic (같은 접두사/날짜/확장자). 각 문서는 독립 착수 가능하도록 작성한다.

## 8. 공식 연결 및 최종 통합
expert-v1-1-product-service-handoff-2026-12-03.md 참조. 의미 지원/공식 판정/생성/판매 별도 상태. 완료된 챕터부터 공식 연결 검증 가능, 전체 34개 지원까지 대기 강제하지 않는다. 재회 신규 상품 제외 요청, 기존 연구/구매 기록 보존. 이번에는 서비스 직접 변경 없음.
각 트랙 실제 84 고정 명식 및 표적, 한국어 상품 예시, 신규·관련 테스트 및 V1 보호. 최종 통합 담당이 34개 선택 전수·단독/혼합·입력 누락·두 명식, 전체 회귀 및 120개월 Reader, 선택 근거 전달·서비스 품질 및 권한 검증. 전체 실행 기준 fingerprint 보존. 기존 13,312/13,312 및 434/434는 이후 변경분의 새로운 검증을 대체하지 않는다. 이번 문서 실행에서 상태 승격·코드·권한 변경 없음. 부모 검토 이후 실제 5트랙 구현.


## 2026-12-03 통합 구현 결과
부모 승인 15개를 실제 product 선택 경로에 연결. 상품 등록 34개 지원(19 기존, 15 신규, 제한 승인 8), 내부 연구 35개 보존. 84×34=2,856건 및 기존 19개 출력 동일성 통과. TypeScript/변경 ESLint/빌드 통과. 전체 회귀·120개월·원격 동일성의 최종 검증 전 통합 완료 승인 보류. 위 과거 전략 상태와 구분. 상세: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md. 발급·판매 HOLD.

## 2026-12-03 22:00 이후 최종 통합 및 전달 검증 (이전 진행 상태 대체)

- 엔진 상품 선택 9개 분야 34개 지원(기존 19, 신규 15, 신규 제한 8), 상품 부분/미지원 0. 84개 명식×34=2,856 실제 실행 및 기존 19개 출력 동일성 통과. 연구 35개와 기존 자료 보존, 재회 신규 선택 거부. 의미 지원은 운영 공식 지원/발급 승인과 다르다.
- 전체 최종 회귀 1,720파일 13,567/13,567, 실패/skip 0, exit 0. 120개월 수정 후 실제 실행 성공: 34개/15개 독립 결과, claim/evidence 각 26,180, panel/upstream 누락 0, frame 241/parent 505/transition 240/episode 4,985, 한국어 CLI/HTML 성공. 총 1,170,404ms(준비 143,031ms, 판독 1,027,311ms, 출력 62ms), peak 6,749,597,696 bytes. V1 기록 321,470ms/4,567,134,208 bytes 대비 약 3.64배/1.48배이며 작업 범위·동시 실행 조건 차이로 직접 성능 회귀 판정은 보류. V1 복구본 3,867/3,867 SHA256 동일.
- 최종 전달 코드 검증 SHA: 85ef538d1356459dabe6085039ad8c2e76dbcb1e. 직전 엔진 후보와 달라진 파일은 package.json의 별도 export 및 독립 신규 전달 MJS/D.MTS뿐이며 기존 엔진/테스트 소스는 동일. TypeScript/변경 ESLint/빌드/선언 검사 성공. 최종 전달 모듈은 별도 실제 단일/양자/선택 생성 및 재생으로 검증.
- 7개 기본 목차별 원본 근거 연결 63/63(9×7), 단일 및 양자 각 34/34 원문·claim·source·상태·제약·사람 참조 복원, 선택 wealth.invest 1/1 및 7/7. 근거 부족/빈 평가의 유보 보존. 모든 단일·양자·선택 서명/변조 검사 및 아카이브 재생 성공. 합성 서명 검사 단일 14/14, 양자 15/15, 선택 14/14; 별도 세부 근거 페이지 정확 복원 및 변조 거부 각 성공.
- 분리 응답 128KiB(131,072 bytes) 이하: 서명 목록 단일 6,752/양자 7,803/선택 2,726 bytes, 최대 일반 패킷 130,881 bytes, 최대 세부 근거 패킷 131,069 bytes. 선택 예시 실제 기본 조회 24,461 bytes(서명 목록·추가 세부 조회 제외). 전체 원본 아카이브는 내부 보관; 여러 응답 합계가 128KiB 이내라는 뜻이 아님. 원본 잘라내기·삭제·기존 검증 우회·한도 상향 없음.
- 새 버전의 실행 가능한 합성 전달 계약 및 Adapter 인계 완료. 기존 서비스의 정식 grounding/semanticSource 형식과 공식 proof에는 호환되지 않으며 서비스 코드/운영 키/공식 권한 변경 없음. 별도 서비스 Adapter, 구매·권한 검증, 운영 서명 및 공식 DB 아카이브 연결은 후속 서비스 단계. 120개월은 엔진 전체 판독 검증이며 새 전달 계약은 고정 합성 1개월 검증에 한정. 모든 공식 지원 미승격, 발급·판매 HOLD.
- 세부 계약/재현: docs/research/expert-v1-1-official-service-execution-handoff-2026-12-03.md. 결과: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md. 로컬 증거는 .cache/product-integration-20261203/full-final-clean.json, performance-120m.json, baseline-final.json, delivery-verified-{single,pair,selected}/summary.json 및 각 .exit/.log. 원본 및 캐시 원격 업로드 금지.
