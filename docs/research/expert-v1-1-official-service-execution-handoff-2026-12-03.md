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

## 2026-12-03 22:00 이후 최종 통합 및 전달 검증 (이전 진행 상태 대체)

- 엔진 상품 선택 9개 분야 34개 지원(기존 19, 신규 15, 신규 제한 8), 상품 부분/미지원 0. 84개 명식×34=2,856 실제 실행 및 기존 19개 출력 동일성 통과. 연구 35개와 기존 자료 보존, 재회 신규 선택 거부. 의미 지원은 운영 공식 지원/발급 승인과 다르다.
- 전체 최종 회귀 1,720파일 13,567/13,567, 실패/skip 0, exit 0. 120개월 수정 후 실제 실행 성공: 34개/15개 독립 결과, claim/evidence 각 26,180, panel/upstream 누락 0, frame 241/parent 505/transition 240/episode 4,985, 한국어 CLI/HTML 성공. 총 1,170,404ms(준비 143,031ms, 판독 1,027,311ms, 출력 62ms), peak 6,749,597,696 bytes. V1 기록 321,470ms/4,567,134,208 bytes 대비 약 3.64배/1.48배이며 작업 범위·동시 실행 조건 차이로 직접 성능 회귀 판정은 보류. V1 복구본 3,867/3,867 SHA256 동일.
- 최종 전달 코드 검증 SHA: 85ef538d1356459dabe6085039ad8c2e76dbcb1e. 직전 엔진 후보와 달라진 파일은 package.json의 별도 export 및 독립 신규 전달 MJS/D.MTS뿐이며 기존 엔진/테스트 소스는 동일. TypeScript/변경 ESLint/빌드/선언 검사 성공. 최종 전달 모듈은 별도 실제 단일/양자/선택 생성 및 재생으로 검증.
- 7개 기본 목차별 원본 근거 연결 63/63(9×7), 단일 및 양자 각 34/34 원문·claim·source·상태·제약·사람 참조 복원, 선택 wealth.invest 1/1 및 7/7. 근거 부족/빈 평가의 유보 보존. 모든 단일·양자·선택 서명/변조 검사 및 아카이브 재생 성공. 합성 서명 검사 단일 14/14, 양자 15/15, 선택 14/14; 별도 세부 근거 페이지 정확 복원 및 변조 거부 각 성공.
- 분리 응답 128KiB(131,072 bytes) 이하: 서명 목록 단일 6,752/양자 7,803/선택 2,726 bytes, 최대 일반 패킷 130,881 bytes, 최대 세부 근거 패킷 131,069 bytes. 선택 예시 실제 기본 조회 24,461 bytes(서명 목록·추가 세부 조회 제외). 전체 원본 아카이브는 내부 보관; 여러 응답 합계가 128KiB 이내라는 뜻이 아님. 원본 잘라내기·삭제·기존 검증 우회·한도 상향 없음.
- 새 버전의 실행 가능한 합성 전달 계약 및 Adapter 인계 완료. 기존 서비스의 정식 grounding/semanticSource 형식과 공식 proof에는 호환되지 않으며 서비스 코드/운영 키/공식 권한 변경 없음. 별도 서비스 Adapter, 구매·권한 검증, 운영 서명 및 공식 DB 아카이브 연결은 후속 서비스 단계. 120개월은 엔진 전체 판독 검증이며 새 전달 계약은 고정 합성 1개월 검증에 한정. 모든 공식 지원 미승격, 발급·판매 HOLD.
- 세부 계약/재현: docs/research/expert-v1-1-official-service-execution-handoff-2026-12-03.md. 결과: docs/research/expert-v1-1-product-integration-final-verification-2026-12-03.md. 로컬 증거는 .cache/product-integration-20261203/full-final-clean.json, performance-120m.json, baseline-final.json, delivery-verified-{single,pair,selected}/summary.json 및 각 .exit/.log. 원본 및 캐시 원격 업로드 금지.

## 6. 신규 분할 전달 계약 v2 — 서비스 담당 구현 기준

기존 1차 합성 계약의 5개 목차 withheld 상태와 대형 단일 응답 문제를 대체한다. 단일·양자 각각 7×9 원본 연결을 실행 검증했다. officialSupport는 여전히 unapproved이며, 실제 판정이 유보된 목차는 유보를 유지한다. 다음은 운영 발급 승인이 아니라 서비스가 소비할 신규 버전의 검증 가능한 계약이다.

- 엔진 export: myeonghwa-saju-engine/expert-v11-product. expertProductChapterRegistry 및 prepareExpertReading / runExpertReading의 명시적 product 선택. 정확한 34개 ID, 지원/제한은 최종 통합 검증 문서의 표와 registry 참조. 서비스 전달 export: myeonghwa-saju-engine/expert-v11-service-delivery. 공개 선언 scripts/expert-v11-service-delivery.d.mts. npm run build 후 사용.
- 입력 SyntheticDeliveryRequest: mode=synthetic_validation, requestId, referenceDateTime, period.startMonth/year/month, period.monthCount=1, subject(personRef/birthRevisionId/birth), 선택 target(별도 personRef/birthRevisionId/birth/relationshipContext), chapters. 운영 입력·권한·기간 확장 계약은 이 합성 승인에 포함하지 않는다.
- generateSyntheticDelivery(request,trust,signingKey) → archive 및 delivery. trust는 issuer/audience/keyId/engineCommit/verificationKey. 원본 archive.raw와 archive.envelope는 엔진 측 보관, delivery.receipt 및 hash별 delivery.packets는 선택 소비용. 서명된 directory에는 archiveHash, engineVersion, authorityHash, charts, domains/chapters/compatibility/periods, 제한이 포함된다.
- 기본 조회: verifyDeliveryReceipt 또는 openDeliveryReader(receipt,request,trust,readPacketByHash). callback은 동기 hash→packet 조회로 구현되어 있으므로 서비스는 필요한 비동기 저장소 조회를 완료한 후 전달하거나 별도 검증된 조회 어댑터를 구성한다. selectChapter(id)의 panel/sections 및 resolveMetadata(ref)를 사용. 응답의 참조 해시와 바이트 제한 검증을 유지한다. 한 상품 요청에서는 그 상품만 선택하고 모든 34개 선택은 합성 검증에만 사용한다.
- 목차: domain-judgment는 해당 분야 원본 및 판정, natal-structure는 원국 구조, strengths-constraints는 실제 선택 규칙의 지원/제약, interactions는 정확 상호작용 및 유보/빈 평가, dayun-changes는 독립 대운 기록 또는 원본 연결된 독립 대운 근거, period-flows는 기간별 원본, practical-guidance는 원본 적용 범위/제약/필요 입력. 목차별 sourceFields/contextRefs/unitRefs/limits 및 state/reason을 보존한다. 원본 없는 긍정 해석이나 조언을 생성하지 않는다.
- 원본 세부 확인: openVerifiedDelivery(receipt,packets,archive,request,trust)는 원본 전체 해시 및 기존 합성 envelope 검증 후 정확한 분할 결과 재구성 대조. resolve(ref)/resolvePanelSource(ref)는 원본 위치를 검증해 읽는다. 서비스 소비 시 원본 전체를 받지 않고, 엔진 보관 측 createFieldDelivery(archive,delivery,request,trust,signingKey,chapterId,ref)로 별도 서명된 세부 field receipt/packets를 발급(합성 검증 전용). readVerifiedField(fieldReceipt,readFieldPacket,parentReceipt,readParentPacket,request,trust,chapterId,ref)는 선택 상품 범위·부모 서명·원본 결속·페이지 해시를 확인하고 값 전체를 복원한다. 값 절단 없음. 페이지마다 크기를 검사한다.
- 원본 식별: role, claimId, nativeClaimIndex, path, tokenHash, metadataHash, snapshot/사람/출생 revision과 원본 archiveHash. 독립 review는 chapterId/reviewIndex까지 결속. 대상/주체 catalog를 혼합하지 않는다. 사람 교환·다른 기간/revision/request·변조·누락을 거부. canonical JSON(객체 키 정렬) SHA256, Ed25519 base64url. 목록 서명 domain은 myeongha/saju/expert-v11/service-delivery/v2 + NUL + payload digest hex, field 서명 domain은 myeongha/saju/expert-v11/field-delivery/v1 + NUL + payload digest hex. private key는 저장/전달하지 않는다.
- 서비스 기존 실제 한도: apps/api/src/saju-canonical-reader-source-v1.ts의 128*1024 및 grounding/semanticSource/temporal 정식 schema. 기존 apps/api/src/saju-production-reading-issue-source-v1.ts 공식 proof, apps/api/src/saju-narrative-source-adapter-v1.ts 지원 gate 유지. 신규 분할 계약은 한도 내 개별 메시지로 검증됐으나 기존 canonical reader parser에 그대로 넣을 수 없다. 최소 변경: 버전 구별 및 신규 verifier/신뢰 레지스트리, 승인된 사용자·구매권·요청 범위에 묶인 hash 조회, 서명 목록/페이지/원본 식별자의 불변 저장 및 재생, 7개 목차와 선택 챕터를 narrative adapter에 연결. 기존 공식 발급 자료와 신규 연구 서명을 혼용하지 않는다. 기존 DB 및 정식 proof 회귀, 운영 승인/서명키, 기간·대형 실서비스 성능/재생은 서비스 담당 검증 사항. 실시간 동기 60초 제약도 고려하여 생성·조회 분리 검토. 현재 운영 변경 없음.

재현 (PowerShell, 저장소 루트; 검증 대상 커밋 SHA를 입력, 실제 키가 아닌 새 합성 키 사용):

    npm run build
    $sha = git rev-parse HEAD
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs generate .cache/product-integration-20261203/delivery-verified-pair $sha pair
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs replay .cache/product-integration-20261203/delivery-verified-pair
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs generate .cache/product-integration-20261203/delivery-verified-single $sha single
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs replay .cache/product-integration-20261203/delivery-verified-single
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs generate .cache/product-integration-20261203/delivery-verified-selected $sha single wealth.invest
    node --max-old-space-size=12288 scripts/expert-v11-service-delivery.mjs replay .cache/product-integration-20261203/delivery-verified-selected

출력은 request.json/source-envelope.json/native-graph.json/receipt.json/trust.json/verification-public.pem/packets/packet-index.json/field-receipt.json/field-selection.json/field-packets/field-index.json/summary.json. 로컬 검증 자료이며 원본 명식/그래프/키/캐시는 커밋하지 않는다. 34개 전체 전달의 63/63 목차 및 34/34 챕터 검증은 실제 단일·양자 결과에서 각각 확인. 실제 양성 작용의 전수 확정을 뜻하지 않는다. 검증 코드 SHA와 문서 최종 커밋은 문서 변경으로 구분하며 엔진/스크립트 동일성을 Git으로 확인한다.
