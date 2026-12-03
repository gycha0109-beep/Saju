# 명하 V1.1 — 공식 상품 연결 담당자 인수인계 (2026-12-03)

## 1. 범위와 권한
신규 상품 9개 분야/34개 챕터. romance.reunion은 상품 제외, 내부 연구 기록 및 기존 구매/발급/열람 데이터 보존. 연구 등록 35개(19/15/1)는 별개. 현재 상품 의미 34 지원(기존 19, 신규 15, 제한 8)/0 부분/0 미지원, 공식 판정 34 미확인·미승격, 판매 0/34, 발급·판매 HOLD. 이번 엔진 문서 재편은 서비스 저장소의 실제 목록/권한을 변경하거나 검증하지 않았다. 담당 부모가 아래 요구사항을 실제 적용·검증하고 보고한다.

## 2. 상태별 검증 게이트
| 상태 | 통과 조건 | 권한 |
|---|---|---|
| 의미 지원 | 독립 문헌 규칙·결과 차이·성립/제한/불성립/유보·시기·근거·양성/반례·상품 설명 일치, 부모 검토 | 의미 지원만 |
| 공식 판정 지원 | 해당 ID/버전/정확 snapshot·scenario·scope/Claim/Evidence, 실제 선택 Reader 결속 및 기존 19개 회귀 | 공식 판정 연결 검증 |
| 상품 생성 가능 | 실제 서비스 API·한국어 해설·저장/열람·오류/권한/복구 검증, 근거 일치 | 제한된 테스트 생성, 운영 발급 HOLD |
| 판매 가능 | 운영 결제·보안·구매권·환불/회수/삭제·서비스 승인, 명시적 HOLD 해제 | 이번 미승인 |

완료 챕터부터 공식 연결 후보로 전달. 34개 의미 지원까지 공식 연결 작업을 일괄 대기시키지 않는다. 연구 API의 researchOnly/productReleaseAuthorized/maySell 플래그를 승인 없이 제거하지 않는다. 위 네 상태를 서로 대체하지 않는다.

## 3. 실제 근거 소비 계약
기존 prepareExpertReading / prepareExpertReadingFromPerson 및 runExpertReading의 선택 계약과 panels/originals/meaningReviews/evidenceCatalog/evidenceIndex를 재사용. 신규 독립 전문 API를 실제 선택 챕터에서만 호출, 필요한 공통 복합·통근 결과는 한 번 준비/공유. 트랙별 신규 결과를 원본과 비교한 것만으로 공식 소비 완료로 인정하지 않는다.
제안 전달 필드(현재 공식 schema 확정 아님): chapterId, engine/rule version, snapshotId/calculationHash, scenarioRef, personRef, scope/period/start/endExclusive, exact occurrence/path/claim/record refs, source refs, 의미 상태, 조건·보완·제약·반대 근거·유보 코드·필요 입력. 통합 담당이 계약을 확정한다. 두 명식의 원본 catalog와 권한 분리, 교차 참조 명시. 다른 사람/시나리오/기간·누락/중복 근거 확정 차단.
DeepSeek/캐릭터는 검증된 선택 챕터 판정과 해당 근거만 소비. 기존 120개월 전체 그래프 단순 펼침은 수 GB이므로 전체 전달 금지, 필요한 근거만 참조 그래프로 제한. 서술에서 판정·권한·사건·확률·능력 발명 금지. 성립/제약/불성립/유보, 전통 규칙과 현대 적용의 차이, 입력 누락을 한국어로 구분. 실제 사건 약속·예측력 광고 금지.
맥락 입력은 필요한 경우만 요구: 현재 직무/사업/교육 단계, 관계 선언 및 특정 상대 비교의 두 번째 명식. 미입력시 개인 해석과 정상 유보를 분리. 현실 정보를 입력해도 사건 예측 확정 권한은 부여되지 않는다.

## 4. 재회 상품 제외 실행 요청
- 신규 판매 카탈로그, 구매·발급 선택, 신규 생성 요청, 추천/번들/검색 노출에서 romance.reunion 제외. 기존 구매 데이터/발급본/승인된 과거 접근 정책 삭제·일괄 회수 금지. 신규 직접 API 우회 차단. 기존 구매권 접근 충돌은 부모 검토.
- 내부 연구 35개와 상품용 34개 allowlist 분리. 기존 ID 변경 금지. 신규 카탈로그/서버 검증/클라이언트 UI 동기화. 34개 목록 및 재회 신규 요청 차단, 과거 구매/열람 유지, 다른 챕터 영향 검증.

## 5. 공식 연결 검증 요청
- 의미 완료된 챕터 각각 선택 Reader와 실제 근거 전달을 연결. 기존 지원 19개 및 원본 출력 회귀 보호. 상품별 양성·제약·유보 한국어 해설과 상품 설명 일치.
- Web/Mobile 실제 생성/저장/열람 결과·권한 일치, 기간/입력/재실행/복구/회수·삭제 후 접근 제한, 원본 누락/권한 오류·구매권 검증. 개인정보 최소 전달. 생성 테스트는 운영 발급과 분리.
- 전체 V1 회귀/120개월 Reader는 최종 엔진 통합 담당 1회 실행, 운영 성능 별도 측정. 공식 연결, 생성 및 판매 상태를 구별하여 실제 검증 증거와 부모 승인 기록.
- 별도 명시적 승인 없이는 운영 발급·판매 활성화 금지. 이번 전달서는 서비스 담당에게 전달할 요구사항이며 실제 서비스 수정 결과가 아니다.

상위 전략: expert-v1-1-product-focused-completion-2026-12-03.md. 5개 실행 프롬프트는 같은 디렉터리에 저장.


## 2026-12-03 실제 엔진 연결 계약 (검증 중)
서비스 담당은 별도 상품 등록 expertProductChapterRegistry()와 명시적인 runExpertReading(prepared,{chapters,product:{}})를 사용한다. 기존 research 호출의 35개 등록을 상품 카탈로그로 사용하지 않는다. 신규 15개 독립 결과는 product.reviews, 승인/제한은 product.approvals, 엔진 식별은 product.engineVersion, 결과 및 근거는 chapters/panels/evidenceCatalog/evidenceIndex, 상대 근거는 product.partnerEvidence로 분리된다. 원본 snapshotId/calculationHash/personRef/scenario 및 기간 근거를 보존하고 필요한 참조만 전달한다. 기존 공식 서명 및 발급 검증을 대체하지 않으며 researchOnly, productReleaseAuthorized, maySell, officialIssueAuthorized, eventPredictionAuthorized 제한을 유지한다. 별도 공식 서비스 어댑터·발급 서명·구매권·판매 카탈로그 검증은 아직 승인되지 않았다. 재회 신규 선택 거부, 기존 데이터 호환 유지. 84×34 및 기존 19개 회귀 비교·단기 양자 CLI/HTML 성공. 전체 회귀 13,566/13,566 통과. 120개월 첫 실패 수정 및 재검증 중. 상세: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md.

실행 가능한 합성 검증 계약 및 공식 요구사항 대조: expert-v1-1-official-service-execution-handoff-2026-12-03.md. 기존 운영 발급 proof와 구분되며 공식 지원 승격 및 발급·판매는 미승인.
