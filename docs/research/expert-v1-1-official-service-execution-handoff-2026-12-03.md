# 명하 Saju Expert V1.1 — 서비스 연동용 실행 계약과 합성 검증 (2026-12-03)

## 1. 상태와 권한

상품 의미 등록 9개 분야/34개 챕터(기존 19, 신규 15, 제한 8). 기존 연구 35개 및 재회 연구 보존, 신규 상품 재회 제외. **공식 발급·판매 HOLD**. 실제 서비스 저장소 변경 없음. 이 전달 계약은 기존 공식 발급 proof를 대체하지 않으며, 운영 capability 등록/발급 승인/구매권을 부여하지 않는다.

대조한 서비스 원본: C:\Users\M\Documents\MyeongHa-Refactor-20261201\docs\operations\saju-engine-official-handoff-execution-20261201.md. 기존 공식 issuer 및 verifier는 myeonghwa-production-reading-issue-proof-v1, canonical-v1, Ed25519, 승인된 authorityHash 및 releaseRef를 요구한다. 현재 신규 34개 전체를 수용하는 승인 registry/plan/render/semantic handoff/공식 archive replay는 아직 연결되지 않았다.

## 2. 엔진 실제 호출 및 선택

Node 24, npm run build. 패키지 진입점 myeonghwa-saju-engine/expert-v11-product (신규 공개 subpath, 기존 공식 권한 불변). src/reading/expert-reading-registry.ts → dist/reading/expert-reading-registry.js. prepareExpertReading(personRef, birth, referenceDateTime, period), runExpertReading(prepared,{domains,chapters,includeNatal:true,includeShinsal:true,product:{}}). engineVersion: expert-v11-product-integration.1. 최종 원격 커밋은 검증 종료 및 원격 일치 확인 후 기록한다. 로컬 후보 SHA는 공식 최종 커밋이 아니다.

분야 ID: wealth, career, business, romance, interpersonal, marriage, family, health, academic. 34개 ID 및 정확한 제한 범위는 expertProductChapterRegistry() 및 expert-v1-1-product-integration-final-verification-2026-12-03.md 표 참조. 지원 등급 existing/supported/bounded와 개인 판정 established/limited/mixed/not_established/withheld를 구별. 기존 19개 원본 패널의 coverage는 bounded/partial/withheld이며 partial을 임의로 확정 또는 상충으로 변환하지 않는다.

실제 응답: chapters, domains, natal, panels, originals, evidenceCatalog, evidenceIndex, product.reviews, product.approvals, product.partnerEvidence. Claim의 claimId, claimType, snapshotId, scenarioRef, value, sourceRefs, factRefs, upstreamClaimRefs, methodologyRef, ruleRefs, polarity 등을 직접 읽는다. 신규 독립 통합 claim은 EXPERT_V11_PRODUCT_INTEGRATION, value.meaningState 및 recordRefs를 보존. 세부 제한/조건은 원본 value와 연구 결과를 그대로 읽으며 없는 정보는 유보. 개별 명식의 부정/유보는 상품 미지원이 아니다.

## 3. 실제 합성 검증용 실행 경로 (운영 미승격)

scripts/expert-v11-service-handoff.mjs: executeSyntheticHandoff, verifySyntheticHandoff, encodeNativeGraph, sampleRequest. 새 버전 myeongha-expert-v11-synthetic-handoff-v1. 일개월 합성 시험에 한정. 운영과 분리된 Ed25519 임시 키를 생성하며 private key는 파일로 저장하지 않는다. 기존 공식 proof version/서명 도메인/검증 키를 사용하지 않는다.

재현 (엔진 저장소 루트에서, 실제 검증 후보 SHA 지정):
    npm run build
    node --max-old-space-size=8192 scripts/expert-v11-service-handoff.mjs generate .cache/product-integration-20261203/handoff <검증후보SHA>
    node scripts/expert-v11-service-handoff.mjs replay .cache/product-integration-20261203/handoff

출력: request.json, envelope.json, native-graph.json, trust.json, verification-public.pem, summary.json. 실제 엔진의 고정 합성 두 명식 응답이며 서비스 내부 가짜 응답이 아니다. 원본 그래프는 대형이므로 GitHub 업로드 금지, 재현 스크립트 및 최소 검증자료만 저장. 서명에는 새 임시 키가 쓰이므로 재생성 시 서명 자체는 달라진다. archive replay는 생성된 파일 및 공개키로 수행한다. engineCommit은 호출자가 넘긴 후보 SHA이며 로컬/원격 소스 일치 검증과 별개이다.

readerSource: charts 역할/사람/출생 revision/snapshot/calculationHash/출생시각 상태, registry, domains, chapters, natal, compatibility, basicSections, periods, evidence.subject/target, constraints. 각 claim의 nativeClaimIndex는 native-graph.json의 response.evidenceCatalog 또는 response.product.partnerEvidence.evidenceCatalog의 원본 배열 위치. native-object-graph-v1은 nodes의 인덱스와 ['ref',index]로 참조; object는 정렬 키와 값 토큰의 쌍, array는 순서 보존, scalar/number/undefined/hole/date를 구분한다. 이는 기존 공식 native JSON 해시가 아니다. 원본 파일 전체 바이트의 SHA256 = nativeGraphHash. readerSource/evidence/payload/request는 객체 키를 정렬한 JSON의 SHA256. 서명 메시지는 UTF-8 "myeongha/saju/expert-v11/synthetic-handoff/v1" + NUL + payload SHA256 hex. base64url Ed25519 signature. issuer/audience/keyId/engineCommit/authorityHash/requestHash/readerSourceHash/evidenceHash/nativeGraphHash를 결속한다. 여기 authorityHash는 합성 계약 범위 식별자이며 운영 capability 승인 해시가 아니다.

기본 7개 목차: domain-judgment는 분야 실제 panel, natal-structure는 공통 원국 panel의 연구 문맥 참조. strengths-constraints/interactions/dayun-changes/period-flows/practical-guidance는 별도 공식 의미 unit 결속이 없어 withheld. 7개 모두 officialSupport=unapproved. 원본 chapter 및 시간 근거는 별도 전달되지만 이를 공식 7개 목차 승인으로 간주하지 않는다. 120개월 전체 원본을 대화 모델에 전달하지 않는다.

시기별: periods의 각 사람·scenario·frameId·start/endExclusive·layers(dayun/annual/monthly)·dayunKnown·eligible·holdReasons·finalClaimId·methodClaimIds·원본 record key/state/certainty/conditions/recordRefs/claimIds. 월운 관찰을 대운 기능 승인으로 승격하지 않는다. 양자 비교: chart roles 및 immutable revision/snapshot 분리, 관계 맥락과 각 사람의 evidence catalog 분리, pairEvidence.person별 claimRefs/factPaths, 방향성 원본은 native graph의 compatibility 및 product.reviews에서 확인. 실제 상대의 행동/의사/재회 추론 금지.

검증용 verifier는 요청과 key/issuer/audience/commit/원본 hash/readerSource hash/evidence hash/서명을 확인하고, 사람·revision·요청·선택·근거 catalog 및 단위 참조의 구조를 검사한다. 생산 issuer의 운영 승인, 서명 키 관리, official plan/report/registrySnapshotId와 기존 canonical readerSourceHash의 결속, 사실 경로 자체의 독립 재계산 검증, 발급 attempt 재사용 방지, 공식 archive DB replay는 별도 미완료. 합성 아카이브 재생은 기존 공식 archive와 다르다.

## 4. 서비스 Adapter 인계 시 금지 사항과 남은 단계

- 기존 서비스의 4개 아카이브 소비/제한적 배우자/기존 공식 issuer를 변경하지 않는다. 신규 합성 서명을 기존 공식 proof로 취급하지 않는다.
- 실제 운영 신규 capability 및 7개 목차의 원본 의미 승인/계약, 선택된 작은 근거 묶음, 기존 서명 호환성 또는 명시적 신규 verifier, 공식 plan/render/archive replay, 구매권/발급 gate는 서비스 통합 전에 별도 검증한다. 실제 서비스 저장소 수정은 이번 범위 밖이다.
- 9개/34개 의미 지원과 공식 서비스의 생성/판매 자격을 구분. 재회 신규 상품은 제외. 기존 과거 데이터는 삭제하지 않는다. 실제 고객 발급, 결제, 운영 배포 및 판매는 계속 HOLD.

## 5. 검증 기록

첫 합성 실행: 실제 9개 분야, 34개 챕터, 8개 제한 범위, 두 명식, subject 947개/target 250개 claims, 직접 패널 및 양자 참조 미해결 0, upstream 미해결 0, index 오류 0. 정상/잘못된 키·issuer·audience·commit·서명·원본·readerSource·revision·기간·인물 교환·다른 요청 12개 검증 통과, 생성 자료의 공개키로 archive replay 통과. 초기 실행은 기준 SHA를 표기한 시험으로 최종 커밋 일치 검증이 아니다. 구조 검증 추가 후 초기 아카이브 재생도 통과. 초기 원본 138,239,896 bytes, readerSource 8,227,464 bytes로 운영 128KiB 제한에 맞지 않는다. 공식 API 직결 불가. 후보 SHA로 다시 생성할 때의 실제 hash 및 검사 결과는 summary.json에서 확인.

후속 검증: 로컬 후보 3f22b731464fe3ef671ed45f906ddb10e33e1969에서 13개 서명·요청 결속 검사 및 합성 아카이브 재생 통과. 직접 근거 947+250개, 미해결 0. 해당 후보는 최종 원격 커밋이 아니다.
