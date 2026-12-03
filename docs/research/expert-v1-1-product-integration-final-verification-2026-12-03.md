# 명하 Saju Expert V1.1 — 통합 검증 기록 (2026-12-03)

## 현재 판정
상품 중심 통합 구현 및 84개 고정 시드 통합 검증 완료. 전체 회귀 및 120개월 검증의 최종 종료 확인 전에는 통합 완료 승인·공식 발급 승인·판매 승인을 요청하지 않는다. 발급·판매 HOLD.

## 실제 연결
- 기존 연구용 35개 등록 및 V1 실행 경로 보존. 명시적인 product 선택으로 V1.1 34개 상품 경로 실행. 신규 재회 선택 거부. 과거 구매·발급 기록 및 실제 서비스 카탈로그 변경 없음.
- src/reading/expert-reading-registry.ts: runExpertReading(prepared, {chapters, product:{}}) / expertProductChapterRegistry() / runExpertProductReading. 원본 연구 판독 재사용, 기존 19개 패널 유지.
- src/reading/expert-v11-product-integration.ts: 부모 승인 범위, 5개 트랙 실제 호출, 신규 15개 해석 패널, 원본 Claim/Evidence 검증 및 신규 통합 Claim, 상대 명식 근거 분리. engineVersion expert-v11-product-integration.1. 기존 버전 계약 별도 보존.
- 트랙1/3/4는 동일 PreparedExpertReading의 기존 결과를 재사용. 트랙2의 두 전문 챕터 공동 실행. 트랙2/3의 복합·근 연구 결과 공유 최적화 및 120개월 메모리 검토는 최종 성능 결과에서 확인 필요.
- 기존 Reader에 실제 결과 패널 전달. CLI: node scripts/expert-integrated-research-demo.mjs <expert-integrated-*.html> all all pair|single product 1. 기존 research 모드 기본값 유지.
- 공식 상품 API/발급·서명은 기존 검증 및 승인 경계를 유지. 독립 엔진의 product 결과는 researchOnly=true, productReleaseAuthorized=false, maySell=false, product.officialIssueAuthorized=false, product.eventPredictionAuthorized=false. 기존 공식 발급 결과로 강제 승격 금지.

## 확인된 검증
- 신규 통합 테스트 1/1 통과: 34개 실제 호출, 신규 15개 독립 결과, 기존 19개 패널 동일성, 근거 연결, 재회 거절, HOLD, 한국어 Reader.
- 고정 시드 통합 테스트 1/1 통과: 84개 고유 명식 × 34개 = 2,856건; 모든 챕터의 출력 차이, 원본 Claim/Index, 기존 19개 패널 동일성, 미지원 0 확인. 해당 검증은 개별 현실 사건 예측의 정확도 검증이 아니다.
- 전체 TypeScript, 통합 변경 파일 ESLint, 빌드 exit 0. 성능 측정 스크립트는 별도 추가 후 검사 필요.
- 실제 CLI/HTML 9개 분야, 34개 챕터, 두 명식 비교 연결, HOLD, exit 0. HTML 784,764 bytes.
- 복구본의 기존 SHA256 매니페스트 3,867/3,867 일치, 불일치 0. 기준 HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26. 기준선 변경 없음.
- 전체 회귀 및 120개월 통합 성능 검증 실행 기록은 최종 종료 코드 확인 후 별도 갱신. 이전 V1 회귀 13,312/13,312와 구별. 기존 통합 검증의 원본 로그 위치: .cache/product-integration-20261203. 캐시 및 산출물 원격 업로드 금지.

## 지원 등록과 제한
부모 승인 범위 안에서 34개 상품 등록 지원, 기존 19/신규 15(제한 8 포함). 개별 판독 유보와 지원 등급 구분. 아래 표는 등록 상태이며 전체 기술 완료 승인 또는 판매 상태가 아니다.

| ID | 챕터 | 승인 | 범위 |
|---|---|---|---|
| wealth.acquire | 재물 획득 | existing | 수입·거래 성사 및 획득 규모는 예측하지 않습니다. |
| wealth.accumulate | 축재 | existing | 자산 규모나 실제 저축률은 판정하지 않습니다. |
| wealth.manage | 재산 관리 | existing | 구체적인 자산 배분이나 재무 조언은 제공하지 않습니다. |
| wealth.invest | 투자 성향 | bounded | 재성 제어·자원 유지·강화·회복·제약에 한정합니다. 유효 보완 작용과 근 자체 손상의 미확보 양성 범위는 유보합니다. 투자 성과·수익률·매매 결정은 판단하지 않습니다. |
| career.aptitude | 직업 적성 | supported | 전통 직업 기능의 실제 작용과 제약을 탐색합니다. 객관적 직업 능력이나 직업 배정을 확정하지 않습니다. |
| career.employment | 취업 | existing | 채용·취업일은 제외합니다. 관인·살인의 전체 성립은 원본 판정의 유보를 보존합니다. |
| career.change | 이직 | bounded | 기존 역할 유지·제약 심화·신규 대안 형성에 한정합니다. 실제 기존 역할 기능의 완전한 소멸은 미검증이며 출처 종료를 역할 소멸로 해석하지 않습니다. |
| career.promotion | 승진 | bounded | 확인된 국소 책임·지원·제약 및 근 작용에 한정합니다. 시간별 근 지원을 전문 기능 강화·형성이나 전체 복합 연쇄의 감당 및 성립으로 확대하지 않습니다. |
| career.honor | 명예 및 사회적 지위 | existing | 역사적 관직·공적 책임의 구조만 해석합니다. 현대 평판·수상·대중의 인정 및 지위 획득 사건은 명리학적 판정 범위가 아닙니다. |
| business.aptitude | 사업 적성 | supported | 주도·산출·자원화의 개별 실제 기능에 한정하며 사업 성공이나 전체 감당을 확정하지 않습니다. |
| business.start | 창업 | existing | 사업 등록·창업 성사·매출은 제외합니다. 국소 기능이 실제 창업 활동을 뜻하지 않습니다. |
| business.manage | 경영 | existing | 실제 회사 경영 능력·성과나 재무 상태는 판단하지 않습니다. |
| business.partner | 동업 | supported | 개별 역할 및 선언된 공동·별도 자원과 국소 양자 비교에 한정합니다. 실제 자원 이전·상대 행동·의존·성공을 확정하지 않습니다. |
| business.expand | 사업 확장 | bounded | 확인된 국소 생산·자원·책임 기능과 근 작용에 한정합니다. 시간별 근 지원과 전체 전문 기능 강화·형성·복합 감당의 미검증 범위는 유보합니다. |
| romance.new | 새로운 인연 | supported | 원국 대비 정확한 국소 기능 형성·노출만 관찰합니다. 실제 사람의 출현·만남 및 사건 시점을 확정하지 않습니다. |
| romance.develop | 관계 발전 | bounded | 확인된 동일 성궁 경로의 유지·강화·제약에 한정합니다. 동일 경로의 실제 회복 양성 미확인 범위는 유보합니다. |
| interpersonal.benefactor | 귀인 | bounded | 인성 실제 지원과 제약, 전통 귀인 표지를 구별합니다. 관인상생·구응 단독 성립 및 미확인 시간별 독립 지원 양성은 유보합니다. |
| interpersonal.support | 인복 | bounded | 인성·비겁의 국소 지원·제약과 공존에 한정합니다. 관인상생·구응 단독 성립 및 미확인 시간별 독립 지원 양성은 유보합니다. |
| interpersonal.cooperate | 협력 | existing | 실제 타인의 협력 여부를 확정하지 않습니다. |
| interpersonal.compete | 경쟁 | existing | 승패·갈등·타인의 행동을 예측하지 않습니다. |
| marriage.spouse | 배우자 구조 | existing | 배우자의 성격·외모·존재·성적 지향을 추정하지 않습니다. |
| marriage.timing | 결혼운 | supported | 성궁 직접 연결과 독립 장기 기능의 조건·동기간 공존을 구별합니다. 결혼 사건·날짜를 확정하지 않습니다. |
| marriage.conjugal | 부부관계 | bounded | 혼인 특화 성궁 구조 및 검증된 방향별 제약에 한정합니다. 두 명식 간 방향별 확정 보완 양성 미확인 범위는 유보합니다. |
| family.parents | 부모 | existing | 부모의 실제 건강·재산·생사·행동을 추정하지 않습니다. |
| family.siblings | 형제자매 | existing | 형제자매 수·관계 만족도나 실제 행동을 판단하지 않습니다. |
| family.children | 자녀 | existing | 출산 여부·자녀 수·건강·미래를 단정하지 않습니다. |
| family.relations | 가족관계 | existing | 가족 전체 화목·불화나 구성원의 행동을 단정하지 않습니다. |
| health.historical | 전통적 체질 개념 | existing | 전통적 구조만 해석하며 의학적 체질·진단·질병 예측을 산출하지 않습니다. |
| health.balance | 명리학적 균형 구조 | existing | 전통적 구조만 해석하며 의학적 체질·진단·질병 예측을 산출하지 않습니다. |
| health.time | 시기별 변화 | existing | 전통적 구조만 해석하며 의학적 체질·진단·질병 예측을 산출하지 않습니다. |
| academic.learning | 학습 성향 | existing | 현대 학습 방식의 탐색 관점에 한정하며 성향의 객관 측정·지능은 제외합니다. |
| academic.exam | 시험 | existing | 성적·합격은 제외하며 관인·살인 전체 성립 및 문창·학당의 추가 조건 유보를 보존합니다. |
| academic.admission | 진학 | supported | 기존 학습 기반과 새 교육 단계의 요구 및 확인된 국소 장기 작용을 구별합니다. 진학·합격 사건은 확정하지 않습니다. |
| academic.major | 전공 적성 탐색 | supported | 독립 학문 활동별 전통 기능을 현대 탐색에 제한적으로 적용합니다. 객관적 능력 등급이나 전공 추천 순위를 확정하지 않습니다. |

## 2026-12-03 잔여 검증 실제 기록
- 전체 회귀: 1,720개 파일, 13,566개 테스트 통과, 실패/skip 0, exit 0 (19:34 종료). 신규 수정 전 결과.
- 120개월 첫 실행: Track5 scope 값의 JSON.stringify에서 Invalid string length 발생. 원본 비교를 isDeepStrictEqual로 변경하여 근거 값 동일성 검사를 유지하고 거대 문자열 생성을 제거. 변조/복제 비교 추가 회귀 1/1 통과. 120개월 수정 후 재실행 결과는 종료 로그 확인 필요.
- Git 공백 오류 32개 파일 정리, staged diff --check 0. 변경 TypeScript/MJS 142개 ESLint 0. 전체 typecheck 0, 수정 후 build 0. V1 복구본 3,867/3,867 SHA256 일치 재확인.
- Track4 시험의 실행 순서·기존 로컬 cache 의존 제거: 역사적 168행/49개 분류를 최소 고정 합성 fixture로 보존, test/fixtures/expert-v11-track4-baseline-20261203.json. 시험 결과물은 cache에만 기록. 해당 수정 후 3개 파일 14/14 통과, 실패/skip 0.
- 공식 서비스 요구 대조 및 실행 가능한 합성 서명/검증/아카이브 재생: docs/research/expert-v1-1-official-service-execution-handoff-2026-12-03.md. 기존 공식 capability/7개 목차/plan-render/운영 서명 및 공식 DB replay는 미승격·미완료. 발급·판매 HOLD.

## 2026-12-03 22:00 이후 최종 통합 및 전달 검증 (이전 진행 상태 대체)

- 엔진 상품 선택 9개 분야 34개 지원(기존 19, 신규 15, 신규 제한 8), 상품 부분/미지원 0. 84개 명식×34=2,856 실제 실행 및 기존 19개 출력 동일성 통과. 연구 35개와 기존 자료 보존, 재회 신규 선택 거부. 의미 지원은 운영 공식 지원/발급 승인과 다르다.
- 전체 최종 회귀 1,720파일 13,567/13,567, 실패/skip 0, exit 0. 120개월 수정 후 실제 실행 성공: 34개/15개 독립 결과, claim/evidence 각 26,180, panel/upstream 누락 0, frame 241/parent 505/transition 240/episode 4,985, 한국어 CLI/HTML 성공. 총 1,170,404ms(준비 143,031ms, 판독 1,027,311ms, 출력 62ms), peak 6,749,597,696 bytes. V1 기록 321,470ms/4,567,134,208 bytes 대비 약 3.64배/1.48배이며 작업 범위·동시 실행 조건 차이로 직접 성능 회귀 판정은 보류. V1 복구본 3,867/3,867 SHA256 동일.
- 최종 전달 코드 검증 SHA: 85ef538d1356459dabe6085039ad8c2e76dbcb1e. 직전 엔진 후보와 달라진 파일은 package.json의 별도 export 및 독립 신규 전달 MJS/D.MTS뿐이며 기존 엔진/테스트 소스는 동일. TypeScript/변경 ESLint/빌드/선언 검사 성공. 최종 전달 모듈은 별도 실제 단일/양자/선택 생성 및 재생으로 검증.
- 7개 기본 목차별 원본 근거 연결 63/63(9×7), 단일 및 양자 각 34/34 원문·claim·source·상태·제약·사람 참조 복원, 선택 wealth.invest 1/1 및 7/7. 근거 부족/빈 평가의 유보 보존. 모든 단일·양자·선택 서명/변조 검사 및 아카이브 재생 성공. 합성 서명 검사 단일 14/14, 양자 15/15, 선택 14/14; 별도 세부 근거 페이지 정확 복원 및 변조 거부 각 성공.
- 분리 응답 128KiB(131,072 bytes) 이하: 서명 목록 단일 6,752/양자 7,803/선택 2,726 bytes, 최대 일반 패킷 130,881 bytes, 최대 세부 근거 패킷 131,069 bytes. 선택 예시 실제 기본 조회 24,461 bytes(서명 목록·추가 세부 조회 제외). 전체 원본 아카이브는 내부 보관; 여러 응답 합계가 128KiB 이내라는 뜻이 아님. 원본 잘라내기·삭제·기존 검증 우회·한도 상향 없음.
- 새 버전의 실행 가능한 합성 전달 계약 및 Adapter 인계 완료. 기존 서비스의 정식 grounding/semanticSource 형식과 공식 proof에는 호환되지 않으며 서비스 코드/운영 키/공식 권한 변경 없음. 별도 서비스 Adapter, 구매·권한 검증, 운영 서명 및 공식 DB 아카이브 연결은 후속 서비스 단계. 120개월은 엔진 전체 판독 검증이며 새 전달 계약은 고정 합성 1개월 검증에 한정. 모든 공식 지원 미승격, 발급·판매 HOLD.
- 세부 계약/재현: docs/research/expert-v1-1-official-service-execution-handoff-2026-12-03.md. 결과: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md. 로컬 증거는 .cache/product-integration-20261203/full-final-clean.json, performance-120m.json, baseline-final.json, delivery-verified-{single,pair,selected}/summary.json 및 각 .exit/.log. 원본 및 캐시 원격 업로드 금지.
