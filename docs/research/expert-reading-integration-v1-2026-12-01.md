
# 2026-12-01 명하 9개 분야·35개 심화 후보·궁합 공통 통합 V1

## 구현 조사 및 통합 범위
- 작업 1 docs/research/expert-domain-reading-2026-12-01.md, expert-seven-chapters-2026-12-01.md 및 attachExpertDomainContext/runExpertSevenChapters, 작업 2 expert-health-domain-v1-2026-12-01.md 및 executeExpertHealthChapter, 작업 3 expert-academic-domain-v1-2026-12-01.md 및 runExpertAcademicChapter, 작업 4 expert-compatibility-v1-2026-12-01.md 및 prepareExpertCompatibilityPerson/compareExpertCompatibilityPeople의 실제 소스·실행 계약을 확인했다. 기존 담당자별 검증 기록은 보존하며 합산하여 전체 회귀 통과로 발표하지 않는다.
- 기존 연구용 원국·시간 판정 및 T8/T9 분야 연구 레지스트리, T10 두 명식 연구 실행과 공식 상품/구매/동의/서명/발급 보호 경로의 분리를 유지한다. 공식 상품 식별자 및 권한을 변경하지 않았다.
- src/reading/expert-reading-registry.ts: 연구용 공통 등록 및 실행. EXPERT_DOMAIN_REGISTRY(9), EXPERT_CHAPTER_REGISTRY(35), EXPERT_SHINSAL_REGISTRY(5), EXPERT_COMPATIBILITY_REGISTRY. 기본 원국은 별도 유료 분야로 만들지 않는다.
- prepareExpertReading(personRef,birth,referenceDateTime,period?)는 기존 authorized calculator, natal assessment, chronology를 한 번 준비하고 기존 5분야 레지스트리/보고서/attachExpertDomainContext를 사용한다. prepareExpertReadingFromPerson은 기존 Person의 원국/시간 판정을 재사용한다. runExpertReading(prepared,{domains?,chapters?,includeNatal?,includeShinsal?,academicPeriod?,comparison?})은 선택 ID만 실행, 중복 제거 및 최초 순서 유지. 단일·복수·기본+심화 조합과 빈 선택을 지원한다. 지원 상태는 상품 판매 상태가 아니다.
- src/reading/expert-health-domain.ts, expert-academic-final.ts: 기존 단일 진입점 유지. 선택 일괄 어댑터로 건강의 원국 전용/시간 포함 공통 해석 수집을 최대 각각 1회, 학업의 선택 챕터 공통 수집을 1회로 제한. 기존 명리 판정·단일 챕터 Claim 내용 변경 없음.
- src/preview/natal-five-domain-multifactor-reader.ts: 기존 Reader에 선택형 integratedReading 연결 및 같은 연구 Reader의 standalone HTML/한국어 text 진입점. 기존 입력 경로 및 표시 계약 유지. 소비자 본문은 기존 근거 기반 한국어, Claim ID/출처/양쪽 인물 근거는 details에 배치. 연구용 상세의 기존 경로 표기가 일부 남아 있으며 전체 서비스 UI 개편 및 판매 가능한 소비자용 최종 편집은 범위 외.
- scripts/expert-integrated-research-demo.mjs: 실제 계산/통합/출력 CLI. 예: node scripts/expert-integrated-research-demo.mjs expert-integrated-example.html all all pair; 선택형 예: node scripts/expert-integrated-research-demo.mjs expert-integrated-subset.html none health.historical,academic.exam,wealth.acquire single. CLI는 고정 합성 출생값, 실제 사용자 아님, 기존 출력 덮어쓰기 금지.
- test/expert-reading-integration.test.ts: 9+35 등록, 모든 후보 실행, 선택 실행/결정성, 기존 단일 반환값 동일, 원본 동결·직렬 비교, Claim/index 추적, 시각·성별 미상, pair source/context 경계, 구형 Reader/신규 선택 Reader 및 제한 연결 검증.

## 후보 35개 지원 분류
기존 28개는 작업 1의 개별 지원 분류를 유지한다. 건강 3개는 해당 전통 구조 질문의 독립 기술 완료로 등록; 학업 4개는 해당 독립 구현 완료를 부정하지 않되 현대 학습·시험·진학·전공에 대한 직접 의미가 아닌 조건부 응용이므로 공통 지원 분류에서는 부분 지원으로 등록한다. 사용자별 해석 근거 부족 시 구현 완료 후보도 부분/유보될 수 있다.

| 분야 | 구현 완료(전통 구조 범위) | 부분 지원 | 미지원 |
| --- | --- | --- | --- |
| 재물 | 획득·축재·관리 | 투자 성향 | — |
| 직업 | — | 적성·취업·이직·승진·명예 | — |
| 사업 | 경영 | 적성·창업·동업·확장 | — |
| 연애 | — | 새로운 인연·관계 발전 | 재회 |
| 인간관계 | 협력·경쟁 | 귀인·인복 | — |
| 결혼·배우자 | 배우자 구조 | 결혼운·부부관계 | — |
| 가족·육친 | 부모·형제자매·자녀·가족관계 | — | — |
| 건강 | 전통적 체질 개념·명리학적 균형 구조·시기별 변화 | — | — |
| 학업·시험 | — | 학습 성향·시험·진학·전공 적성 | — |
| 합계 | 14 | 20 | 1 |

### 기존 16개 부분/1개 미지원의 원인과 통합 보강
| 후보 | 분류 | 실제 지원 및 한계 |
| --- | --- | --- |
| wealth.invest | 현대 의미/직접 성향 근거 부족 | 재성 자원·인성 준비·비겁 제약만; 투자 수익·위험성향 측정 없음 |
| career.aptitude | 현대 적성 근거 부족, 기존 보조 연결 보강 | 관인·식상생재와 확인된 화개의 역사적 술예 보조 관찰; 객관 직업 적성/직업명 미지원 |
| career.employment | 직접 사건 의미/현실 입력 부족 | 관인 요구·준비; 채용 결과 및 시점 미지원 |
| career.change | 직접 사건 의미 부족, 기존 보조 연결 보강 | 역할의 실제 변화 및 역마의 자리/시간 조건부 관찰; 이동·이직 확정 금지 |
| career.promotion | 직접 사건 및 일부 감당/격 성립 연구 한계 | 재생관·관인; 직급·승진 여부 및 시점 미지원 |
| career.honor | 직접 사회 평판/지위 근거 부족 | 관성 책임·역할 경계; 수상·평판·지위 미지원 |
| business.aptitude | 현대 적성 직접 의미 부족 | 식상/재성/비겁의 독립 활동 구조; 실제 역량 미지원 |
| business.start | 직접 사건/현실 자본 및 계획 입력 부족 | 준비·실행·산출 자원 형성; 창업 성사 미지원 |
| business.partner | 두 사람/실제 계약 및 사업별 T10 의미 부족 | 개인 자원/책임 경계; colleague 계산 관찰은 궁합에서만 별도, 동업 전용 궁합 미지원 |
| business.expand | 직접 사건 및 규모 근거 부족 | 산출·자원·책임과 시간 변화; 확장 성사·규모 미지원 |
| romance.new | 현대 직접 만남 근거 부족 | 개인 관계성 형성·함지 후보; 현재의 궁합 상대를 미래 인연으로 자동 적용하지 않음 |
| romance.develop | 현대 직접 관계 결과, 상대 입력 부족 | 개인 일지 기능 및 실제 접촉, 선언 연인/부부의 기존 궁합 구조 참고; 감정·발전 사건 미지원 |
| interpersonal.benefactor | 실제 귀인 및 미등록 신살 근거 부족 | 인성/관성 지원; 특정 귀인·천을귀인 규칙을 새로 만들지 않음 |
| interpersonal.support | 타인의 호의 및 실제 인맥 정보 부족 | 개인 지원/자기 기준; 쌍방 방향 비교는 개인 조건에 한정 |
| marriage.timing | 직접 혼인 시점 의미 부족 | 배우자성/일지의 실제 국소 변화; 선언 부부의 궁합 시간 관찰은 별도, 결혼일 미지원 |
| marriage.conjugal | 두 명식/실제 관계 결과 부족 | 개인 궁위 기능과 선언 부부의 기존 관계 구조; 배우자 행동/관계 만족도 및 혼인 결과 미지원 |
| romance.reunion | 두 명식 및 현실 이력, 직접 재회 의미 부족 | 미지원 유지. 선택적 궁합은 선언 연인/부부의 독립 구조를 참고할 뿐 재회 판단으로 승격하지 않음 |

추가로 marriage.spouse의 기존 별도 일지 궁위 기능을 구조 챕터에 연결했다. native seven 결과를 덮어쓰지 않고 공통 판독의 별도 근거 패널로 부착한다. 기본 판독 coverage는 기존 실제 synthesis.coverage/kin.coverage를 사용해 의미 규칙 존재와 실제 실효를 구분한다. 구현 결함 수정은 통합 연결에 한정, 공통 판정 엔진의 제살 감당 유보 등을 바꾸지 않는다.

## 궁합·신살·근거
- comparison은 명시적으로 두 번째 기존 prepared person 및 기존 ExpertCompatibilityRequest를 받거나 기존 전문가형 궁합 result를 재사용한다. 동일 인물 금지, 기존 두 출생값 및 공통 기준시각/기간/해시 검증, 주체의 원국·시간 Claim 및 연구 권한 경계를 보존한다. 기존 T10 내부의 독립 계산 대조(원본 출생값과 canonical 검증)는 보안/정합성 검증 경로이므로 유지한다. 선택 챕터마다 원국·시간·궁합을 다시 계산하지 않는다. 통합 실행 자체는 내부 연구용이며 실제 동의 토큰·서명·구매·발급을 생성하거나 우회하지 않는다.
- 연애 관계 발전·재회, 결혼·배우자 및 일부 일반 관계 챕터는 같은 기존 궁합 result의 관련 섹션만 재사용. 일반 인간관계에는 방향별 계산 분류와 개인 조건만, 혼인 의미 전이 금지. 연인의 배우자 위치 한정 및 부부의 조건부 범위 보존. 두 명식 용신 전달 실효 및 배우자성 선택/강약 유보, 점수·성사·감정·행동 예측 없음.
- 궁합은 별도 사람별 snapshotId, Claim/Index, 계산 경로·문헌 규칙을 원본 sections.evidence와 함께 보존. 공통 단일 명식 Claim catalog에 상대 Claim을 섞지 않는다. Reader details에 분리 표시. 기존 T10 공식 보호 발급 계약을 수정하지 않았다.
- 역마·화개는 기존 위치 및 조건부 의미, 함지는 기본 후보와 사고전서본의 납음 조건 미확정. 문창 두 판본/기준 가설 및 학당 명시 예문 후보는 기존 evaluator를 그대로 사용. 공통 연구 등록 5종, 기존 학업 결과에 별도 candidate reference T7 Claim/index를 연결, 문곡 미지원 유지. 새로운 계산 규칙·공식 승인·길흉 우선순위 없음.
- 공통 출력: ExpertIntegratedReading.panels, domains, chapters, natal/shinsal, originals(각 native 결과 및 궁합), evidenceCatalog/evidenceIndex, 연구 권한 false 유지. 각 단일 명식 panel의 Claim/index 존재 검증, nested detail도 검사. 원래 판단과 지원 범위를 바꾸지 않는다.

## 기존 연구 한계 보존
희소 달력 명식, 관인·살인 일부 전체 성립, 식신제살 감당, 함지·문창·학당 추가 조건, 건강 일부 확정 사례, 명식 간 실제 용신 보완 실효, 배우자성 선택/강약, 현대적 심화 챕터 직접 의미는 후속 연구. 실제 사건·의학·학업 능력 및 현실 예측력의 입증 아님. 독립 전문가 검증은 필수 개발 조건에서 제외. 기존 120개월 성능 검증과 전체 회귀는 별도 실제 결과로 기록한다. 가격·판매·결제·권한·추가 구매 및 환불 미구현(별도 상품화 단계). 질문별 해석은 미착수.


## 기술 검증 — 최종 통합 코드
- 신규 통합 테스트 6/6 통과. 9개 기본 및 35개 후보 등록/선택 실행·기존 단일 실행 결과 동일성·동결된 원본 판정 불변·시각 미상·근거 인덱스·궁합 인물 분리·Reader·후보 범위와 기존 근거 추가 연결 검증.
- 전체 TypeScript 검사 및 전체 빌드 통과. 전체 src/test/scripts ESLint 통과 후 좁은 통합 연결 보강분에 대해 최종 변경 파일 ESLint 재통과. git diff --check 통과(기존 CRLF 변환 경고만).
- 실제 한국어 CLI/HTML: expert-integrated-final-all-20261201.html (814,200 bytes; 9개 분야, 35개 후보, 궁합, 원국, 신살 및 근거 분리), expert-integrated-final-single-20261201.html (13,770 bytes; 단일 명식 및 선택 3개 챕터). 두 명령 모두 exit 0. HTML 구조 및 선택/제외 검증이며 실제 브라우저 시각 렌더링 검사는 미실행.
- 전체 저장소 단일 회귀 명령: node node_modules/vitest/vitest.mjs run --maxWorkers=3 --no-cache --reporter=dot --no-color. 로그 expert-integration-full-regression-20261201.log. 최종 좁은 통합 보강 전 시작했으며, 최종 통합 6/6 재검증 및 최종 타입·린트·빌드·출력 검사는 별도 통과. 모든 테스트 종료 요약 전에는 전체 무실패로 판정하지 않는다.
- 최종 통합 코드의 병렬 작업 1~4 전용 테스트 및 통합 테스트 재실행 로그: expert-integration-final-focused-20261201.log. 종료 결과는 아래 별도 최종 기록에 명시한다.


## 2026-12-01 통합 검증 종료 시점의 실제 기록
- 병렬 작업 1~4 전용 + 신규 통합 최종 코드 재검증: 단일 대상 실행 9파일 101/101 통과, 실패 0, exit 0 (296.55초). 기존 분야 60, 건강 전용 12, 학업 14, 궁합 9, 신규 통합 6. 담당자별 기존 관련 회귀 결과는 합산하지 않음. 로그 expert-integration-final-focused-20261201.log.
- 전체 저장소 회귀: 한 번의 전체 실행을 시작했으나 이 작업 보고 시점에는 종료 요약을 확보하지 못했다. 전체 무실패·전체 완료를 선언하지 않는다. 로그 expert-integration-full-regression-20261201.log. 최종 코드의 전용 재검증과 전체 회귀는 별도 결과이며, 전체 실행은 마지막 통합 연결 보강 전 시작했다. 최종 소스 전체 회귀 종료/실패 원인 확인 및 필요 재실행이 남음.
- 확인된 신규 통합 결함은 최종 전용 테스트·타입·린트·빌드·출력 범위 내 없음. 전체 통합 완료 판정 및 질문별 해석 착수는 전체 저장소 최종 회귀 확인 전 보류. 기존 판정/공식 계약 및 상품 발급·판매 HOLD 유지.
