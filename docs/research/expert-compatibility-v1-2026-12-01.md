# 명하 전문가형 궁합 V1 — 2026-12-01

## 범위 및 상태
작업 브랜치 codex/saju-expert-v1의 최신 로컬 미커밋 원국·시간별 구현을 기준으로 연결했다. 기존 T10 2026-11-23 완료 범위(지원되는 조건부 한국어 Reading, Ed25519 발급, 세 구매 구성, 동의/Reader 검증)를 변경하지 않았다. 연구용 한국어 판독과 근거 연결에만 한정하며, 상품 발급·판매 HOLD 유지. 실제 사건 예측력 검증 아님.

## 변경 파일 및 실행
- src/reading/expert-compatibility-context.ts: 두 출생 입력을 기존 canonical/전문가형 원국 평가로 분리 생성; 기존 시간별 chronology 선택 실행; 두 사람의 준비된 결과를 개인 식별자, snapshotId, calculationHash, 동일 reference clock으로 결속. 기존 T10 runtime을 직접 호출하고 원래 명식 해시와 일치 검증. 기존 구조 비교, 내부 채택 해석 문장, 관계 유형 경계, 직접 비교/병존/품질 감사 사용. A/B 각각의 assessment 및 chronology와 원본 Claim/Evidence 인덱스 보존.
- test/expert-compatibility-context.test.ts: 전용 합성 출생입력 및 구조 검증.
- scripts/expert-compatibility-research-demo.mjs: 독립 한국어 연구 출력. 공유 dist 대신 전용 expert-compatibility-dist 사용. expert-compatibility-demo-output.txt는 합성 예시 출력이며 개인정보 없음.
- 본 연구 문서. 기존 공용 타입, Reader, CLI, 상품/발급, ROADMAP 및 공용 인수인계 파일 수정 없음.

## 근거 및 해석 범위
| 항목 | 기존 근거 및 적용 |
| --- | --- |
| 독립 원국 | calculateAuthorizedMyeonghwaProductionSnapshot, buildExpertNatalResearchAssessment. 월령·통근·격국·신강약·격국/억부/조후/병약/통관/종격의 기존 판정과 integratedYongshin을 그대로 유지. 개별 scenario, sourceEvidenceClaims, evidenceIndex와 조건·제약·유보 보존. 상대에 의한 재선정 없음. |
| 직접 구조 및 조건부 의미 | compatibility-two-birth-research-runtime, compatibility-two-chart-intake-preview, family-pair-source-scope-handoff, compatibility-t10-internal-service-interpretation. 기존 명하 내부 채택 lexicon의 일간 오합/일지 육합·충/다른 위치의 접점 및 조율 지점, 병존 문장을 그대로 사용. 계산 위치·sourceIds·definitionContentHash와 구별. 합충만으로 관계 성패나 효력 확정 금지. |
| 십신 | 기존 manseryeok 2.0.0 getTenGod 분류 함수를 각 일간을 기준으로 별도 호출; 원국 derivedFacts.tenGods는 변경하지 않는다. 방향과 양측 원본 사실 경로 명시. 십신은 계산 관찰이며 실제 관계 효력 아님. |
| 용신 비교 | integratedYongshin.methods의 후보·조건·경로·원본 methodClaimId/sourceRefs/factRefs와 다른 명식의 확정된 천간/지지 오행 위치를 대응. 두 사람의 elements 상태는 독립 방법 방향의 공존으로만 병렬 표시. 상대 오행 존재를 실효 보완·손상·통근·합화로 확대하지 않는다. |
| 문헌 경계 | 기존 compatibility-t10-classical-cross-ten-god(神峰通考/命理探源/김만태 2025), classical-useful-element(命理探源 조건부 예시), cross-method-contrast(남기동 2020 공개 초록의 제한), direct-day-comparison(命理約言/三命通會의 문자 관찰), coexisting-evidence-review 및 relationship-context-boundary/product-reading-quality-review를 runtime을 통해 실행. 미지원 전통 용신·십신·역사적 배우자성의 실제 상호 효력은 채택하지 않는다. 배우자성 규칙을 자동 적용하지 않는다. 직접 비교 감사 자료와 일반화 금지 범위를 구분. |
| 시간별 | buildExpertTemporalChronology의 독립 scenario별 실제 frame·원본 natalClaimId 및 chronology claim과 근거를 보존. UTC 반개구간의 교집합만 출력; 상대의 운 상속 및 원국 수정 없음. 관계 효과 확정은 유보. 겹치지 않거나 맞닿기만 한 구간 제외. |
| 권한 | 연구용이며 compatibilityScore/relationshipForecast=null, maySell/mayPublish/mayPersist/mayGrantOfficialAuthority=false. 서명, 동의, 발급 규칙 및 기존 공식 경로 수정하지 않음. |

## 표적 검증 기대와 결과
| 유형 | 독립 기대/근거 | 검증 |
| --- | --- | --- |
| 1 일간·일지/위치 | 육합 6쌍, 충 6쌍, 천간 오합 5쌍의 고정 전통 목록; 위치별 정확한 비교 | 91쌍의 일간·일지 및 각 주 위치 |
| 2 합·충 병존 및 대조 | 계산 사실을 결합하거나 상쇄하지 않는다 | 91쌍에서 병존/합만/충만/둘 다 없음 네 유형 출현 |
| 3 같은 직접 관계, 다른 원국 | 직접 구조가 같아도 개인 월령·신강약·격국·통합 결과는 독립 | 동일 일간·일지 관계 분류와 다른 개인 판정 조합 확인 |
| 4 상대 오행 존재 반례 | 오행 존재가 효과의 근거는 아니다 | 상대 위치의 일치 관찰 3,670건에서 실제 효력 유보 |
| 5 채택 보완·제약 | 내부 lexicon의 접점/조율/병존과 기존 연구 경계 유지 | 기존 T10 회귀 및 전용 결과에서 개인 후보/원본 조건 유지 |
| 6 방향/역순 | 경일간→을 정재, 을일간→경 정관; 역순에서 위치/방향 교환 | 별도 역순 검사, 독립 표본 중복 집계 안 함 |
| 7 동일 출생/근거 오염 | 다른 식별자 유지, 해시 동일 가능, 원국 불변 | 동일 출생값 별도 인물, 동일인 거부, freeze 및 기존 판정 재실행 |
| 8 시각 미상/관계 미지정 | 시주 추정 없음; 역사적 관계 유형 추정 없음 | 미상 시주, 미지정, 부부/친구 비교; 조건 제한 |
| 9 시간 경계 | 실제 입춘/절입 및 한 사람의 대운 교체는 상대에게 상속하지 않음 | 2026-02~03 공통 4구간; 1974-02-06 04:30 출생 합성 fixture의 1993-06 대운 교체 |
| 10 비중첩 구간 | [start,endExclusive) 교집합만 출력 | 합성 frame 구조 테스트: 맞닿음/비중첩 제외, 중첩된 개인 frame 거부 |
| 11 개인 용신 불변 | 상대 명식 때문에 개인 결과를 수정하지 않는다 | 91쌍에서 원본 assessment 참조/근거, 상대 위치 비교 유보, 독립 재계산 비교 |
| 12 기존 권한·한국어 회귀 | 변경 전 공식 발급 및 보호 계약 보존 | 기존 compatibility-* / product-host 관련 / production-relationship-official-reading-issuer 테스트 실행 |
| 13 금지 판정 | 점수/감정/결혼/재회/이별 등 관계 사건 판정 없음 | score/forecast null 및 권한 false, 한국어 한계 표시 |

## 실행 및 검증 기록
- 설치 버전 Node 24.20.0, TypeScript 6.0.2, ESLint 10.8.0, Vitest 4.1.10. 의존성 갱신 없음.
- 기존 8쌍 및 기존 T10 fixture/공식 발급 회귀는 별도 검증 경로 유지. 신규 14개 서로 다른 합성 명식의 무순서 조합 91쌍 실행(역순/동일 출생 반례 중복 집계 제외). 실제 인물 명식/사건 추적 샘플 0; 합성 frame 검증은 별도. 예측 정확성 검증이 아니다.
- 전용 테스트: node_modules/.bin/vitest.cmd run test/expert-compatibility-context.test.ts --reporter=verbose --no-color. 보강 전 및 보강 후 중간 실행 7/7 통과.
- 영향 범위 회귀: compatibility-*.test.ts, product-host-t10-production-pair-issue.test.ts, product-host-compatibility-protected-preview-http.test.ts, production-relationship-official-reading-issuer.test.ts, expert-temporal-chronology.test.ts. 30파일 295테스트 중 294 통과, chronology의 기존 입춘 테스트만 기본 5초 제한 시간 초과. 동일 기대값·제한 시간으로 해당 테스트를 단독 실행해 1/1 통과(3.37초). 최초 회귀 실행의 시간 초과 이력을 지우거나 전체 동시 실행 성공으로 표현하지 않음.
- 변경 파일 ESLint 및 TypeScript 전체 noEmit 검사 통과(2026-12-01 중간 보강 기준).
- 격리 빌드: node_modules/.bin/tsc.cmd -p tsconfig.build.json --outDir expert-compatibility-dist; node scripts/expert-compatibility-research-demo.mjs. 첫 빌드 및 한국어 실제 출력 성공. 공유 dist 및 공용 전체 테스트/빌드 미실행.
- 최신 추가 위치/개인 방향 비교 보강 검증 결과는 아래 최종 실행 기록에 별도 갱신한다.

## 통합 요청 및 한계
공통 등록 담당자는 src/reading/expert-compatibility-context.ts의 buildExpertCompatibilityContext 연구용 진입점과 koreanReading/근거 구조를 기존 T10 Reading의 별도 선택형 연결로 검토할 것. 공통 Reader/CLI 등록, 기존 연애·배우자·인간관계 심화 챕터의 안정된 계약 연결, 고객용 요약/중복 문장 정리, 권한/서명/동의/발급 유지 회귀, 통합 전체 빌드/테스트를 단일 통합 담당자가 수행. 현재 기존 T8 개인 relationship report는 T10 runtime을 통해 실행되나 별도 심화 챕터 내용은 이 결과에 자동 병합하지 않는다. 두 명식 사이의 실제 생조·통근·합화, 용신 보완, 역사적 배우자성의 현대적 관계 효과 및 직접적인 두 명식 시간별 관계 변화 규칙은 지원 근거가 없어 유보. 개인별 조건과 직접 비교의 사실·의미를 삭제하지 않는다. 모든 개인 시나리오를 합쳐 새로운 원국/궁합 점수 또는 관계 효과로 확정하지 않는다. 판매 HOLD 유지.

## 최종 실행 기록 (2026-12-01)
- 91쌍 모든 위치의 구조 대조, 동일 직접 관계에서 다른 개인 판정, 방향별 정재/정관 고정 기대 추가 후 전용 테스트 7/7 통과.
- 최종 변경 파일 ESLint 0, TypeScript noEmit 0, 전용 격리 빌드 0, CLI 한국어 출력 0. 직접 비교 위치, 양쪽 개인별 방법 방향, 시간별 독립 작용 및 관계 판정 한계가 실제 출력에 존재함을 확인했다.
- 기존 영향 범위 295개 검사 중 동시 실행 294개 성공, 1개 시간 초과 후 동일 기준 단독 재실행 성공. 기존 코드 및 기대값 수정 없음. 공유 전체 검증은 통합 담당자에게 인계한다.
- 작업 자체의 연구용 기능 및 검증 완료; 공식 상품 연결 및 판매는 HOLD. 커밋/푸시 없음.
## 의미 완결성 검증 및 통합 준비 — 2026-12-01 후속 작업

### 변경 파일 및 재사용 범위
- src/reading/expert-compatibility-context.ts: 기존 buildExpertCompatibilityContext 진입점, 두 원본 명식/독립 전문가형 원국·시간 엔진, T10 직접 비교 및 내부 채택 의미 유지. 기존 병약·통관의 정확한 개인 경로 및 근거를 비교하고 방향별 맥락, 관계별 범위, 시간별 국소 작용, 8개 한국어 섹션 및 섹션별 증거, chapterContracts 연결 계약을 추가.
- test/expert-compatibility-context.test.ts: 기존 7개 테스트 보존·보강, 실제 달력 계산 및 합성 구조 대조 2개 추가. scripts/expert-compatibility-research-demo.mjs: 기존 CLI 및 --html 지원.
- expert-compatibility-tsconfig.json, expert-compatibility-build-config.json: 공용 설정을 바꾸지 않는 전용 타입 검사/빌드. 전용 산출물 expert-compatibility-dist, expert-compatibility-demo-output.txt, expert-compatibility-research-preview.html. 본 전용 연구 문서 갱신.
- 공통 원국/시간 엔진, 공통 타입/레지스트리/Reader, 상품 계약·서명·동의·발급 경로 및 공용 로드맵 수정 없음. 기존 미커밋 작업 보존; 커밋·푸시 없음.

### 판정 경계와 한국어 통변
1. 표면 오행 존재: 원본 canonical의 확정 위치만 비교. 2. 상대 명식 자체 국소 작용: 기존 병약·통관 경로의 동일 글자/위치/채널과 방법별 Claim/Evidence 연결, effective와 conditional/damaged/hidden_only/presence_only 구분. 지지 표면 오행만으로 실제 통근을 확정하지 않음. 3. 타인에게 전달되는 용신 보완 실효: 기존 명리탐원 역사적 조건 예시 및 남기동 2020 공개 초록의 제한을 유지; 구체적 전달/상쇄 기준 미확립으로 withheld. 국소 실효를 타인에 대한 실효로 승격하거나 새로운 합성 원국을 만들지 않음.
- T10의 기존 채택 일간 오합/일지 육합·충/다른 위치 접점 및 조율 조건을 재사용. 두 사람의 독립 구조와 방향별 십신·생극 비교, 보완·제약의 병존, 기존 시간 작용을 분리 표시. 감정·의도·관계 결과 추정 금지.
- 연인·부부는 승인된 일지 배우자궁 위치와 재관 가시 관찰을 별개 제공. 배우자성 선정·강약은 유보. 선언 부부 + 전통 혼인 범위 명시 선택 시 기존 2018 연구 범위만 참고. 친구·가족·동료·미지정에 혼인 의미 자동 적용 금지.
- 독립 chronology frame/transition/episode의 정확한 대상/경로 및 소유 Claim/Evidence만 비교. 반개구간 교집합, 각자의 경계 유지, 월운 출처 한정 기록, 양쪽 국소 작용 병존은 실제 관계 효과 아님. 같은 시각의 두 국소 변화도 원인 또는 관계 결과로 합치지 않음.
- 출력: sections[].paragraphs/evidence 기반 8개 순서(핵심 구조, 독립 원국, 방향별 관계, 보완 조건, 긴장/제약, 시기별 관련 구조, 종합 관계 해석, 한계). koreanReading 및 html 동일 섹션 사용. 기존 상세 자료는 detailedReading, existingIntakeHtml로 분리. 궁합 점수·확률·사건 예측 없음.

### 심화 챕터 연결 계약
입력: 두 개의 원래 BirthInput, 서로 다른 personRef, canonical UTC referenceDateTime, 선언된 relationshipContext, 시기 요청 시 period(startMonth,monthCount). 기존 원본 snapshotId/calculationHash 및 시기 일치 검증. 한 사람의 입력으로 상대 생성 금지. 기존 양자 동의·권한·서명 검증은 공식 보호 발급 경로에서 유지.
| 대상 | 지원/재사용 | 적용 조건 및 미지원 |
| --- | --- | --- |
| 연애 | romantic_partner / married_couple; directionalContexts, direct, requirements, relatedTimeComparisons, sections | 기존 구조 접점/조율 및 실제 과거 구간 근거만 사용; 애정·발전·만남·재회 예측 금지 |
| 결혼·배우자 | married_couple 조건부, 연인은 위치 관찰에 한정; spouseContexts, direct, comparisonAudit, maritalSources | 배우자궁·재관 가시 관찰 및 별도 선택한 전통 연구의 범위; 배우자성 선정/강약·결혼 결과 유보 |
| 인간관계 | 연인·부부의 채택 구조 의미; friend/family/colleague/unspecified는 계산 사실·방향별 분류·개인 조건 | 혼인 의미 전이 금지; 실제 협력·의도·성패 유보 |
| 사업·동업 | colleague 계산 비교만 참고 가능 | 전용 유형 및 동업 의미 미지원; 신규 상품·사업 결과 예측 없음 |

chapterContracts가 필요 입력, 지원 범위, 결과 필드, 근거, 조건, 유보, 한국어 출력 계약을 제공한다. 근거는 인물별 assessment.evidenceIndex, adopted.sentences(원본 rule/source/경로), direct(정확 위치/출처/해시), requirements.otherLocalEvidence, relatedTimeComparisons(개별 chronology Claim/Evidence), 섹션별 evidence로 추적한다.

### 18종 표적 검증: 독립 기대와 실제 확인
| 번호 | 기대 | 확인 |
| --- | --- | --- |
| 1 | 동일 일간 관계라도 원국 구조가 다름 | 경·을, 임·정 동일 관계별 다른 개인 구조 2종씩 |
| 2 | 동일 일지 관계라도 원국 구조가 다름 | 유·진 육합 2종, 술·진 충 2종, 오·자 충 4종 |
| 3 | 합충 병존을 상쇄/순위화하지 않음 | 합만/충만/병존/둘 다 없음 4유형 |
| 4 | 보완 후보 및 불리·반대 근거 각각 유지 | 88쌍에서 병존 |
| 5 | 경→을 정재, 을→경 정관; 생극 방향은 사실 | 고정 기대와 양쪽 맥락 대조 |
| 6 | 순서 반전 시 인물별 방향 교환 및 공통 사실 유지 | 역순·정방향 및 일간/일지 생극 방향 확인 |
| 7 | 같은 용신 후보라도 상대 국소 조건 다름 | 116개 후보 키의 effective/미확정 차이 |
| 8 | 오행 표면 일치와 근·기능 제한 별개 | 같은 천간 위치에 non-effective 국소 경로 존재, 중복 포함 4,129건 |
| 9 | 국소 실효가 타인 용신 보완을 뜻하지 않음 | 91쌍의 후보/경로에서 전달 효력 withheld |
| 10 | 한 사람 대운 교체를 상대에 상속 금지 | 1974-02-06 04:30 합성 출생값의 1993-06 경계에서 상대 불변 |
| 11 | 같은 세운도 개인 국소 상태가 다름 | 2026-01~03의 546개 교집합 중 237개 상태 집합 차이(미확인 포함) |
| 12 | 월운 출처 변화와 개인/기간 귀속 보존 | 한쪽만 확인 변화 31개, 월운 출처 한정 확인 episode 포함 구간 10개 |
| 13 | 비중첩 제외; 동일 경계의 두 국소 변화/강화·제한은 별개 | 기존 입춘/절입 및 교집합 테스트와 합성 frame 구조 테스트. 실제 달력 546구간에서는 양쪽 동시 확정 변화 및 강화·제한 공존 희소 유형 각 0; 합성 구조 검증으로 분리 |
| 14 | 한쪽/양쪽 시각 미상 시주 보완 금지 | 양쪽·한쪽 미상 및 관련 경로 제한 확인 |
| 15 | 기존 선언 관계만 적용 | 6개 기존 컨텍스트·부부 별도 전통 검토·사업 전용 미지원 대조 |
| 16 | 개인별 원국/시간 Claim/Evidence 불변 | frozen 원국·chronology 및 전후 JSON 비교, 정확 개인 frame/transition/episode 참조 |
| 17 | 동일 입력 결정론, 동일 출생도 인물 분리 | 동일 입력/역순/동일 출생, 동일인 거부 검증 |
| 18 | 근거와 한국어 출력 일치 | 방향별 고정 기대, 8개 섹션/HTML 출력 대조 및 HTML escape 검증 |

기존 합성 출생값 14명 91쌍 재사용. 국소 effective 3,023건과 제한/조건부/지장간 13,755건은 후보별 중복 관찰 수이며 독립 쌍 수가 아니다. 기존 표면 오행 후보 관찰 3,670건 유지. 실제 인물 관계 사건 검증 아님. 희소 실제 계산 사례를 만들기 위한 추가 탐색은 종료하며 합성 검증 결과와 구분한다.

### 최종 실행 및 인계
- 전용 9/9 통과, 기존 91쌍 및 달력 546개 공통 관찰구간 대조. 관련 궁합·보호·발급 회귀 29개 파일 256건 통과. 기존 295건(294 + 단독 재검증 1) 이력 보존.
- 명령: node_modules/.bin/vitest.cmd run test/expert-compatibility-context.test.ts; 변경 파일 ESLint; node_modules/.bin/tsc.cmd -p expert-compatibility-tsconfig.json; node_modules/.bin/tsc.cmd -p expert-compatibility-build-config.json; node scripts/expert-compatibility-research-demo.mjs --html. 최종 전용 검사, 격리 빌드, CLI/HTML 모두 성공(exit 0).
- 전체 공용 타입 검사에서 다른 병렬 작업 expert-seven-chapters.ts의 TS7053 오류 확인 당시 해당 파일 변경하지 않음. 공용 빌드 및 통합 검증은 별도 담당자에게 인계.
- 독립 궁합 연구용 구현과 기술 검증 완료. 미확인 실제 용신 전달 효력, 배우자성 선정/강약 및 희소 실제 달력 동시 변화 사례는 해석/검증 한계로 유지. 실제 관계 변화 예측 불가능성은 구현 결함이 아니다.
- 통합 요청: buildExpertCompatibilityContext를 기존 T10의 선택형 연결로 공통 레지스트리에 등록하고 chapterContracts 기반 연애/배우자/인간관계 Reader를 연결할 것. 기존 3개 구매 구성 및 동의·권한·서명·발급 경로 회귀와 공용 전체 검증은 작업 1~4 통합 담당자가 수행. 추가 상품·가격·공식 발급 경로 없음. 상품 발급·판매 HOLD 유지.
