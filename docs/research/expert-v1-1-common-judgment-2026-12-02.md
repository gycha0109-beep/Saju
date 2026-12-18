# Saju Expert V1.1 — 공통 복합 판정 선행 연구 (2026-12-02)

## 상태와 보호 조건
기준선 V1의 1,690파일/13,312테스트 통과, 실패·건너뜀 0, exit 0 및 부모의 3,867개 SHA256 일치 기록을 승계. 기존 회귀 재실행 없음. 실제 브랜치 codex/saju-expert-v1, HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26 확인. 스냅샷 승인 대기. 이번 기록은 읽기 전용 연구 결과의 신규 문서화이며 코드·기존 문서·공유 레지스트리 변경 없음. 지원 19/15/1, 공식 미확인 34/미지원 1, 판매 0/35 및 HOLD 유지.

## 인수한 자료
ROADMAP.md 및 project-handover-2026-11-29.md의 역사/최신 V1.1 절, expert-chapter-meaning-completeness-2026-12-01.md, expert-engine-residual-final-verification-2026-12-01.md, expert-v1-1-next-common-judgment-2026-12-02.md, 서비스 saju-engine-official-handoff-execution-20261201.md 열람. 공식 실행·서명·서비스 통합은 후속 담당 범위. 35개 결손 전체의 재조사는 하지 않는다.

## 기준선 사본 준비
원본 C:/Users/M/Documents/Saju-Expert-V1, 예정 위치 C:/Users/M/Documents/Saju-Expert-V1-BASELINE-20261201(미존재 확인). 읽기 전용 파일 열거 44,461개, 합계 1,562,727,753 bytes(약 1.46 GiB), C: 여유 67,929,747,456 bytes. 실제 복사 시 다시 인벤토리 확정. .git은 숨김 디렉터리이며 git common-dir은 .git, 단일 worktree 확인. node_modules/@myeongha/face-reading은 원본 packages/face-reading을 가리키는 junction이므로 복사본에서는 해당 복사본의 packages/face-reading을 가리키도록 별도 재현해야 한다. 원본 junction은 건드리지 않는다. 승인 후 원본의 Git 이력·인덱스·로그, 추적/미추적/ignored 파일, 연구 자료·빌드·테스트 증거 및 의존성 포함하여 새 경로에 복사. 재분석점은 따라 중복 복사하지 않고 명시적 인벤토리로 기록하며 원본과 복사본의 파일 상대 경로·크기·SHA256 및 Git HEAD/status 비교, 최종 회귀 manifest 3,867개 대조와 복사본 Git 읽기 검증으로 복구 가능성 확인. 추가/누락/해시 차이가 있으면 구현 금지. 기존 폴더 삭제·덮어쓰기·커밋·푸시 금지.

## 실제 코드 추적 및 재사용 범위
- expert-reading-registry.ts:69–81,183 이하: prepareExpertReading/FromPerson이 기존 원국/시간 및 분야 컨텍스트를 준비. runExpertReading은 기존 native 선택 및 meaningReviews를 연결한다. 이번 전용 모듈은 이 계약을 변경하지 않는다.
- expert-domain-context.ts:30–47,56–124,347–390: 실제 천간/지장간의 factPath·slot·channel·stem·keys, 근·격국 기능·병약/통관 경로·방법별 조건/위험·claimId, 천간 상호작용 및 기존 시간 기록 인덱스 재사용. 대표 지지 십신은 개별 지장간의 근거로 승격하지 않는다. interactionPairs는 방향이 있는 실제 두 천간 위치를 제공하지만 단독으로 전체 기능 성립 근거는 아님.
- expert-natal-geju-judgment.ts:125–134,190–272,559–665: WorkingRoute의 helper, supporting/opposing, active/completed, balancePending, basis. 같은 재생관/관인 문구라도 격국 중심이 관성인지 재성·인성인지에 따라 helper 역할이 바뀐다. food_wealth_seat는 helper가 재성이다. 문자열/십신 계열만으로 엣지의 양 끝을 정하면 잘못된 방향과 동일 노드 오인이 발생한다. selected 격의 실제 중심 위치와 route/관련 근거를 함께 추적해야 한다. 명시적 대상 위치를 유일하게 역추적하지 못하면 유보. balancePending은 새 공통 모듈에서 없애지 않는다.
- expert-domain-closure.ts:8–14: reviewCareerRoutes는 관인·살인·식신제살의 기존 조건(rooted, connected, balanceResolved, noOpposing, monthClear, patternFormed)을 모두 충족해야 confirmed. 이 판정은 기존 그대로 재사용하며 다른 경로 전체 연쇄의 감당으로 복제하지 않는다. reviewMonthlySupport/reviewDomainRelations는 동일 기록/시간층/반대 작용의 비교를 제공.
- expert-seven-chapters.ts:44–68: selectRules는 from/to 가족별 국소 pairs/routes/pressures/medicines를 선택. confirmed route가 있더라도 전체 chain 여부를 반환하지 않는다. chapter-meaning.ts:96–103,120,125,140–191,200,205: connectedEdges와 topicFindings는 국소 근거·동기간 독립 기록을 분리. sameWindow는 서로 다른 record key의 공존을 확인할 뿐 동일 중간 노드나 연쇄를 증명하지 않는다. 승진·사업 확장 문구가 전체 연쇄 미확정을 명시함.
- expert-temporal-flow-series.ts:14–65: FlowRecord key, target, routeKeys, eventKeys, sourceOccurrences, requiredOccurrences, claimIds, recordRefs, certainty. FlowFrame interval/eligible/dayunKnown, compareFlowFrames 및 buildFlowSeries 활용. expert-temporal-chronology.ts의 projectChronologyFrame은 기존 원본 경로의 시간별 투영을 제공한다. routeKeys는 근/결산/의존 ID의 혼합일 수 있으므로 문자열 교집합만으로 동일 연쇄를 확정하지 않는다. 동일 원본 작용 ID, 대상, 기간 및 실제 조건을 검증해야 한다.
- 기존 테스트 expert-chapter-meaning.test.ts는 승진·확장 독립 동기간 finding 및 산출 지속을 확인. expert-domain-closure.test.ts는 관인 전체 성립/근·월령·반대 경로/유보 검증. expert-reading-integration.test.ts는 공통 실행 및 기존 결과 보존의 회귀 대상. 이번에는 실행하지 않음.

## 추가 문헌 확인 — 1차 전사본 근거, 판본 및 적용 제한
1. 子平真詮 秘本卷一 9 論用神成敗救應, 東里書齋 교정 전사(중주본 교정 표시 포함): https://www.donglishuzhai.net/chapter/3722.html. 관격의 재·인 보완과 형충파해 제약, 재격의 생재/재생관/패인 조건, 성중유패와 구응을 구별. 단순 재성·관성·인성 존재로 전체 성격을 승인할 수 없다.
2. 子平真詮 秘本卷三 33 論財: https://www.donglishuzhai.net/chapter/3746.html. 재성의 근, 투출, 재왕생관의 신강 및 상관·혼살 제한, 식신생재의 별도 조건과 신약 투관의 제약, 재격패인의 인성 생신을 구분. 모든 생재에 관성을 추가하면 좋아진다는 규칙을 금지. 현대 규모·수익 예측 근거 아님.
3. 子平真詮 秘本卷三 37 論食神: https://caipu.donglishuzhai.net/chapter/3750.html. 식신생재에서 재성 통근과 신강·식왕·재투, 편인에 의한 탈식, 금수 및 기후 예외, 재·살의 배치 차이. 식신과 상관을 무조건 동일 규칙으로 합치지 않음.
4. 子平真詮 秘本卷二 15 論相神緊要: https://donglishuzhai.net/chapter/3728.html. 상신은 격의 실제 성립을 돕는 기능이며 고정된 십신 명칭이 아니다. 인성이 상관을 제어해 관을 보호하는 경우에도 재성 합으로 인성 기능이 손상될 수 있다는 사례. 상신의 존재와 효력을 구분.
5. 子平真詮 秘本卷二 20 論生尅先後分吉凶: https://www.donglishuzhai.net/chapter/3733.html. 동일 재·상관 또는 재·식신의 존재라도 위치·선후·중간 경로에 따라 구응과 손상이 달라짐. 관인 연결에서 인성이 사이에 있어 천간 합 제한이 달라지는 대조. 이 구절은 위치별 원본 경로 검증을 지지하나 소프트웨어상의 특정 ID 동등성 알고리즘을 직접 정한 것은 아니다.
6. 滴天髓闡微 通神論 八格(任鐵樵注) 전사 https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/012/ ; 通神論 通關 전사 https://www.mingyisidao.cn/classics/bazi/%E6%BB%B4%E5%A4%A9%E9%AB%93%E9%98%90%E5%BE%AE/ . 원국의 월령·투출·정변격 구별, 살인과 식상재관에서도 실제 중재와 공간적 간격·제약·운의 연결을 검토. 전사 오기/중복 가능성이 있어 인쇄판과 원문 대조 전 신규 공식 출처 등록 보류. 임철초 주석과 본문을 구분.
7. 三命通會 四庫全書本 卷五: https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷05 . 인식관재의 전통 명칭 및 생극제화 체계. 기존 SRC-CHAPTER-CLOSURE-SANMING-GUAN 재사용. 淵海子平 전사 https://zh.wikisource.org/zh-hant/淵海子平 의 論食神/正官論/論偏官은 신왕, 재성 생조, 편인의 식신 손상, 관살 혼잡과 제어 조건을 구분한다. 전사본의 정확한 인쇄 저본 및 학파 차이 추가 확인 필요.
8. 기존 채택 자료 論財取運/論正官取運/論行運/論印은 expert-chapter-meaning-sources.ts의 등록을 재사용. 궁통보감의 월별 기후 조건 및 적천수 주석 판본 대조, 원문 구절별 조건·예외의 정확한 비교는 후속 세부 연구. 현재 확인은 전사본 내용 확인이며 학계 합의·현실 예측 실증 또는 신규 규칙 채택 완료 아님.

## 구현 설계 후보 — 승인 후 근거 확보된 범위에서만
- 별도 연구 모듈의 입력은 준비된 동일 인물/스냅샷/시나리오에서 실제 원국 및 해당 시간층 원본 근거를 소비한다. 각 directed leg는 정확한 from/to occurrence, 관계 종류(생/극), 원본 record/fact/claim/source refs, rule/methodology 및 실효/제약/유보를 보존한다.
- 승진: 재성→정관→인성의 두 leg에서 동일 관성 노드 및 적용 시간·격 중심·실효가 일치할 때에만 연결 구조 후보. 살인 경로는 별도 규칙이며 재생정관과 임의 연결 금지. 사업 확장: 식신/상관→정편재→정관에서 정확한 동일 재성 노드와 실효 확인; 식신생재 단독, 서로 다른 재성, 생재와 재생관의 단순 공존을 구별한다.
- 연결 확인과 감당 확인을 독립 결과로 둔다. 원국 강약, 기존 격/상신·통근·투출·유효 기능, 해당 경로의 반대 작용/구응/기후·종격 제한을 읽는다. V1의 조건부/유보를 확인으로 재라벨링하지 않는다. 신강만으로 감당을 보장하지 않고 신약도 모든 경우 실패로 단정하지 않는다. 통관·병약의 동일 경로 근거 및 보완이 있어야 해당 제한의 해소 후보가 된다.
- 시계열은 동일 경로 ID와 기간의 연속성 및 실제 원본 상태를 비교. 경계 부재/유보는 새 형성·종료가 아님. 원국과 각각의 대운·세운·월운을 분리하고 전체 연쇄 활성/부분 손상/종료/회복을 독립적으로 판정. 같은 원본이 증명되지 않으면 조건부/유보로 남긴다.
- 대상 챕터의 공통 결손은 승진·확장 동일 중간 노드 및 전체 감당. 나머지 투자/직업 적성/이직/사업 적성/진학/전공 적성은 해당 구조의 재사용 가능성을 검토하되 각 현대 의미 결손은 별도 유지. 동업·관계·재회·혼인·인복 등은 독립 직접 의미·추가 입력/계약 연구에 맡긴다. 공식 계약 부족은 공통 연구의 해결 대상으로 취급하지 않는다.
- 신규 전용 모듈/출처 등록/테스트를 계획하되 기존 registry, Reader, 공식 issuer, 공통 타입을 변경하지 않는다. 원본 endpoint 정보가 실제로 부족하면 해당 producer와 영향 범위를 부모에게 보고. 연구 출력은 researchOnly=true 및 productReleaseAuthorized=false, maySell=false. 구현명/계약 확정 전 부모와 통합 검토.

## 검증 계획과 미실행 범위
기존 84개 합성 명식 및 직접 표적 명식에서 동일 경로 성립/다른 중간 노드/시간 불일치/근거 누락/감당 제한/구응/반대 작용/동일 원국의 기간 변화/회복/출생 시간 미상/기존 V1 결과 불변을 확인. 근거 주입 표적과 실제 명식 실증을 별도로 기록. 승인 전 신규 구현·전용 테스트·기존 회귀·TypeScript·ESLint·빌드·120개월 재측정 모두 미실행. 전체 회귀는 최종 통합에서만. 현재 개발 완료 판정 불가.

## 2026-12-02 승인 후 실제 구현 기록

### 작업 경계 및 구현 상태
부모의 V1 기준선 보존·복구 검증 완료 승계를 근거로 구현에 착수하였다. 기준선 사본 44,462개, 전체 해시 불일치 0, 기존 검증 소스 3,867개 일치, Git 복구 확인은 부모 기록을 인용하며 이 작업에서 재검증하거나 사본에 쓰지 않았다. 작업 위치 C:/Users/M/Documents/Saju-Expert-V1, 브랜치 codex/saju-expert-v1, HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26. 이전 절의 '승인 대기/미구현'은 선행 작업 당시 상태이며 이 절로 갱신한다.

신규 파일:
- src/reading/expert-v11-compound-judgment.ts: 공통 복합 작용 연구 모듈, 실제 PreparedExpertReading의 원국/시간/근거를 읽어 별도 Claim 및 EvidenceIndex를 반환.
- src/research/expert-v11-compound-sources.ts: 7개 신규 문헌 참조의 연구용 등록.
- test/expert-v11-compound-judgment.test.ts: 독립 경로·감당·시간 변화의 반례 및 실제 달력 기반 합성 명식 대조.

기존 Reader, registry, domain closure, 원국·시간 producer, 공식 계약/권한은 수정하지 않았다. 기존 지원 19/15/1, 공식 미승격·확인 불가 34/미지원 1, 판매 0/35 및 HOLD를 유지한다. 신규 모듈의 존재와 기존 챕터의 공식/Reader 연결 완료를 혼동하지 않는다.

### 추가 문헌 근거 및 채택 한계
동리서재 전사본의 직접 열람이 일부 400/502 오류로 제한되어 검색 색인의 해당 구절과 독립 전사본을 교차 확인하였다. 아래 구절은 연구 설계 근거이며 특정 문자열 ID, 디지털 시간 프레임, 현대 승진·매출 예측에 관한 원전의 직접 진술로 해석하지 않는다. 인쇄 저본 전면 대조 및 전문가 합의 확인은 미완료이다.

| 문헌·확인 위치 | 원문 단서 또는 논지 | 실제 채택 범위 |
| --- | --- | --- |
| 子平真詮 秘本卷二 20 論生尅先後分吉凶 https://www.donglishuzhai.net/chapter/3733.html | 丁先戊後와 戊先丁後의 배치 대비 | 동일한 십신 집합도 실제 방향·위치에 따라 다르므로 중간 occurrence가 동일해야 두 leg를 결합. |
| 子平真詮 秘本卷三 33 論財 https://www.donglishuzhai.net/chapter/3746.html | 財旺生官者，身强而不透傷官，不混七煞 | 신강의 단독 승격 금지, 실제 격 경로·상관·칠살·제약을 별도 확인. 재격패인의 인성 부조는 다른 조건군. |
| 子平真詮 秘本卷一 9 論用神成敗救應 https://www.donglishuzhai.net/chapter/3722.html | 관격 재인, 식생재, 성중유패·구응 | 생조 자체의 성립과 격·감당을 분리하고 손상/반대 경로를 유지. |
| 子平真詮 秘本卷二 15 論相神緊要 https://donglishuzhai.net/chapter/3728.html | 상신이 다른 합 등에 의해 기능을 잃는 사례 | 상신·보완의 이름이 아니라 실제 유효 경로 및 제약을 확인. |
| 子平真詮 秘本卷三 34 論財取運 https://www.donglishuzhai.net/chapter/3747.html | 원국 재격 유형별 행운 차이 | 원국 성립/감당을 각 운의 결과로 자동 상속하지 않음. |
| 滴天髓闡微 通關 任鐵樵注 https://zh.wikisource.org/zh-hant/滴天髓闡微 | 局內有印，被財星損壞，或官星化之 | 재성·관성·인성의 통관 경로를 원본 통관의 양단과 중재 위치로 확인. 위치 및 행운에 따른 구응도 별도 조건. |
| 子平真詮 秘本卷三 37 論食神 https://caipu.donglishuzhai.net/chapter/3750.html 및 徐樂吾評註 https://www.nccsoft.com/fate/paleo/bg/bg_035.htm | 평주의 丙辰 庚子 辛卯 乙未 배치 사례에서 식생재·재생관의 연쇄 해석 | 식상→재→관 구조 연구, 원문과 평주 구별. 해당 고전 사례 자체를 실제 달력 대조 성공이나 지장간 전체 자동 성립 근거로 삼지 않음. |

三命通會 卷五(https://ctext.org/wiki.pl?chapter=864968&if=gb, 전사 교차 https://www.chenshupaipan.com/books/2/842.html), 淵海子平(https://www.chinese-classics.org/read/shushu/mingli/yuan-hai-zi-ping/001), 窮通寶鑑(https://zh.wikisource.org/zh-hant/窮通寶鑑)은 관살의 순잡·생극 역할·기후 조건의 보조 검토에만 사용했다. OCR/전사 판본 문제와 독립 규칙 결손 때문에 이번 신규 7개 참조 외에 추가 확정 규칙으로 등록하지 않았다.

### 실제 판정 계약 및 경계
1. joinCompoundLegs: output_wealth_officer(식상→재성→관성) / wealth_officer_resource(재성→관성→인성)의 방향성 있는 두 leg를 결합한다. 세 노드가 서로 다르고 중간 노드의 실제 ID가 같아야 한다. 역할 계열이나 동기간 존재만으로는 결합 불가. proofId, claimIds, 유효 근과 경로 상태가 필요한 조건이다. 기존 strength.roleInteractions의 직접 천간 경로와 singleton tongguan.oppositions의 양단, 같은 candidate의 pathId와 양쪽 연결, established 상태를 재사용한다. 후자는 V1이 이미 인정한 국소 통관의 연결 증거이며 새 격 성립을 발명하지 않는다.
2. assessCompoundCapacity: 연결과 감당을 별도 결과로 유지. 실제 신강약·동일 격 중심과 helper 양 끝·기존 완료/실효/반대·특수격·월령·제약을 확인한다. 인성의 보완은 동일 관성에 대한 기존 확정 억부 조절 경로만 별도 채택. 상관·칠살 계열 구조는 실제 연결이 확인되어도 정관의 순수 성립 또는 전체 감당으로 승격하지 않는다. 해당 경로의 실제 방법론 상반, side effect, 조건부 기신을 보존한다. 점수화나 유불리 상쇄 없음.
3. observeCompoundFrame / compareCompoundFrames: eligible, 동일 기간층의 범위와 원본 final Claim, 필요한 source occurrence, 실제 양단을 식별하는 oppositionId 및 mediatorCandidateId가 맞는 원본 통관 action을 확인한다. 정확한 record가 하나이고 confirmed인 경우만 유지/강화/손상/종료의 근거로 채택. 원본 경로의 명시적 손상/상실이 없으면 단순 시간 종료나 다른 운 출처를 연쇄 종료로 처리하지 않는다. 인접 프레임 간 동일 chainId·층 구성·대운 확인 여부 및 route/source 변화를 보존한다. 명시적 후속 회복도 전체 감당 회복으로 자동 승격하지 않는다. 다른 방법의 반대 작용은 독립적인 감당 제한이며 같은 연결 자체가 끊어졌다는 증거가 아니다. 신설 시간 중간 경로는 정확한 source occurrence와 원본 proof를 찾은 경우에도 조건부 후보로 유지한다.
4. reviewExpertCompoundJudgment(prepared): 기존 context.evidenceCatalog 및 evidenceIndex의 실제 active Claim을 검증한다. snapshotId, scenarioRef, methodology/version, factRefs/sourceRefs/upstreamClaimRefs 일치 및 참조 존재를 확인하며 원국·시간 원본을 수정하지 않는다. 결과에 candidates, summaries, localControls, careerRoutes, series, independent, temporalCandidates, transitions, claim, index를 보존한다. 결과의 새 연구 Claim은 EXPERT_V11_COMPOUND_RESEARCH이며 연구 방법 M-EXPERT-V11-COMPOUND-RESEARCH 및 전용 규칙 버전으로 식별한다. 개별 경로에 실제 원본 claimIds·proofId/recordRefs·factPath를 유지한다. 기존 지장간/천간 위치를 역할명만으로 합치지 않는다. 전체 결과의 researchOnly=true, productReleaseAuthorized=false, maySell=false; eventPredictionAuthorized=false. 출생 시간 미상은 확정 연쇄와 전체 시간 판정 유보.
5. 기존 reviewCareerRoutes의 관인/살인/식신제살 판정을 별도로 노출하되 기존 감당 미확정을 덮어쓰지 않는다. 직접 경로와 통관 경로가 같을 때 중복된 연쇄 후보를 만들지 않는 방향으로 결합한다. 기존 V1의 모든 생극제화 경로를 완전한 일반 그래프로 바꾸는 작업은 아니다.

### 검증 기록 (최종 실행 전 단계)
- 초기 신규 전용 7개 중 6개 통과, 1개 실패: 84명식 단일 테스트의 기본 5초 제한 초과(실제 실행 약 95초). 테스트 제한을 늘리지 않고 실제 명식별 독립 테스트로 분리하였다.
- 다음 전용 94개 중 92개 통과, 2개 실패: 최초 84회 추첨에서 동일 명식 1개가 중복되어 고유 명식 수 83, 개별 중복 검증과 집계 검증이 실패. 기존 시드와 고유 명식 선정 규칙 그대로 canonical snapshot 사전 중복 제거 후 84개를 선정하였다. 실패 기록을 숨기지 않으며 검증 기대값·기존 테스트 제한을 변경하지 않았다.
- 실제 추가 탐색: expert-v11-compound-target-search-20261202.log, 달력 기반 명식 2,400개 평가, 오류 0, 재→관→인 동일 통관 연결 3개, 식→재→관 0개. 기존 확정 통관 경로를 찾는 탐색이며 전체 인구의 발생률 추정이 아니다.
- 식→재→관 추가 표적: expert-v11-compound-owg-target-search-20261202.json, 5,384개 추첨, 기존 만세력/동일 통근·왕상 조건 사전 필터 후 34개 실제 원국 평가, 오류 0, 정확한 양단·중재 노드 연결 3개. 모집단 무작위 5,384개 전체의 원국 평가로 계산하지 않는다.
- 6개 표적 입력: 1988-06-05 14:30 여성, 1967-05-27 00:30 여성, 1979-03-25 13:30 여성(재→관→인; 세 건 모두 칠살 계열). 1971-01-31 09:30 남성(상관·편재·정관), 1943-02-11 19:30 여성(상관·편재·편관), 2025-03-15 10:30 남성(식신·편재·편관). 모두 실제 인물이 아닌 합성 입력. 탐색으로 확인된 것은 원국의 국소 연쇄 성립이며 전체 감당·현대 사건의 실증 아님.
- 최종 소스 TypeScript 0, 신규 3개 파일 ESLint 0, 격리 전체 빌드 0. 증거 expert-v11-compound-compile-20261202.exit.json(11:56:26~11:57:15 KST). 원래 dist/기준선 사본을 덮어쓰지 않고 .cache/expert-v11-compound-build-20261202 사용.
- 최종 전용 및 관련 회귀 6개 파일 실행 기록 expert-v11-compound-verified-20261202.{log,json,exit.json}. 최종 종료 기록은 후속 절에 실제 결과로 추가한다. 기존 1,690개 파일/13,312개 전체 회귀와 120개월 Reader 검증을 반복하지 않았다.

### 후속 담당자 재사용 및 잔여 결손
- 승진(career.promotion): 재→관→인 연결, 감당, 해당 경로 제약/보완, 시간 상태를 공통 기능으로 소비 가능. 정관의 실제 전체 감당 사례와 희소 성립 조건, 승진 주제의 독립 의미는 아직 완료하지 않았다.
- 사업 확장(business.expand): 식상→재→관의 동일 중간 재성, 두 leg의 실제 연결·독립 존재, 전체 감당 제한을 소비 가능. 지장간을 포함한 모든 경로의 완전 일반화, 실제 전 경로 감당, 현대 확장 의미/공식 계약은 잔여.
- 투자 성향·직업 적성·이직·사업 적성·진학·전공 적성: 동일 대상의 방향성 있는 경로 증명과 감당/조건/시간 근거의 분리 원칙을 재사용할 수 있다. 각 챕터의 독립적인 현대 의미와 필요한 원본 경로는 별도 연구 대상으로 유지한다.
- 동업·새로운 인연·관계 발전·귀인·인복·결혼운·부부관계·재회: 이 모듈의 생조 연쇄만으로 해석을 완성할 수 없다. 별도 직접 근거/관계 기능 및 필요 입력, 계약 검토가 필요하다. 기존 재회 미지원 유지.
- 공통 API는 독립 연구 결과이며 향후 부모 승인 후 소비/등록 계약 및 Reader 연결을 검토한다. 기존 shared 파일 변경 없음. 실제 감당 확정, 전체 신설·종료·회복의 시간별 원본 증거 및 해당 경로의 모든 제한 해소가 입증되지 않으면 조건부/유보로 유지한다. 공식 미승격·발급·판매 HOLD 해제 없음.


### 최종 검증 결과 (실제 종료 기록)
- expert-v11-compound-verified-20261202.exit.json 및 Vitest JSON: 2026-12-02 11:57:32~12:03:53 KST, 6개 파일 통과, 183/183 통과, 실패 0, 건너뜀 0, exit 0, 실행 381.07초. 신규 expert-v11-compound-judgment.test.ts 97/97; 기존 expert-chapter-meaning 6/6, expert-domain-closure 8/8, expert-reading-integration 6/6, expert-temporal-chronology 40/40, expert-temporal-final-integration 26/26(기존 합계 86/86). 기존 최종 V1 전체 13,312개 결과와 별도이며 그 전체 회귀는 재실행하지 않았다.
- 신규 97개는 독립 근거 주입 5개, 기존 고정 시드 고유 명식 84개, 집계/지원 상태 1개, 추가 달력 표적 6개, 출생 시각 미상 1개로 구성된다. 84명식은 기존 승진/사업 확장 출력의 Claim IDs와 meaningReviews가 신규 연구 호출 전후 불변임을 검증하고 동결된 입력을 사용하였다. 기존 지원 상태 19/15/1 유지, 신규 연구의 original Claim/Evidence 참조 누락 0.
- 고정 84명식: 후보 72개 중 연결 confirmed 0, conditional 51, withheld 21, damaged 0. 감당 confirmed 0, limited 3. 해당 월의 합성 시간 프레임 144개 모두 withheld; 신설 중간 노드 후보 0. 표적 6명식과 합산해 84명식의 무작위 성립률을 계산하지 않는다.
- 표적 6명식: 재→관→인 3개 및 식상→재→관 3개의 실제 원국 국소 연쇄 confirmed. 전체 감당 confirmed 0, limited 3, withheld 3. 재관인 사례는 편관 계열이므로 정관 관인성격 확정으로 재분류하지 않았다. 식재관은 상관/편관 혼입 제약이 남는다. 표적 6개는 원국 연결 성립과 전체 감당 불충족의 구분을 확인한 사례다.
- 독립 근거 주입 반례: 서로 다른 중간 위치, leg 부재/근거 누락, 무근, 명시적 손상, 신약·인성 보완, 특수 구조, 방법론 반대, 기간 불연속, 출처 만료, 중복 원본 record, 조건부 record, 동일 경로 유지/강화/손상/회복/상실 분기 확인. 전체 감당의 긍정·전체 회복 자체를 실제 달력 원국의 확정 결과라고 부르지 않는다.

### 추가 실제 시간 검증 (12개월, 합성 표적 6명식)
expert-v11-compound-target-temporal-20261202.json 및 대응 exit.json: 격리 빌드로 2026-01부터 12개월을 평가, 6/6 입력 종료, exit 0, 원본 upstream Claim/Evidence 참조 전수 존재 확인. 이 실행은 V1 120개월 성능 재검증이 아니다.

| 합성 명식 | 원국 연결 | 감당 | 독립 시간 프레임 유지/강화/유보 | 합성 프레임 유보 |
| --- | --- | --- | --- | --- |
| 1988-06-05 14:30 여성 | 재관인 | 제한 | 3/0/50 | 24 |
| 1967-05-27 00:30 여성 | 재관인 | 유보 | 5/0/48 | 24 |
| 1979-03-25 13:30 여성 | 재관인 | 유보 | 9/0/44 | 24 |
| 1971-01-31 09:30 남성 | 식재관 | 제한 | 2/0/51 | 24 |
| 1943-02-11 19:30 여성 | 식재관 | 제한 | 6/0/47 | 24 |
| 2025-03-15 10:30 남성 | 식재관 | 유보 | 7/2/17 | 24 |
| 합계 | 6 | 제한 3/유보 3 | 32/2/257 | 144 |

독립 프레임 291개 중 유지 32, 강화 2, 유보 257. 합성 프레임 144개와 인접 합성 전이 138개는 모두 유보. 시간상 신설 중간 노드 후보 0. 여기서 프레임 수는 독립 사건 수가 아니다.

실제 강화 근거 별도 추출: expert-v11-compound-temporal-strengthening-evidence-20261202.json, exit 0. 2025-03-15 10:30 남성 합성 명식의 식신 을(year)→편재 정(hour)→편관 기(month) 경로에서 2026 을미 월운의 단일 occurrence가 민간 월 경계로 두 평가 프레임으로 나뉘어 두 번 강화 관찰되었다.
- 실제 occurrence: 2026-07-07T01:57:00.000Z~2026-08-07T11:43:00.000Z (KST 07-07 10:57~08-07 20:43). 프레임 경계 2026-07-31T15:00:00.000Z. 두 건을 서로 다른 운/강화 사건으로 세지 않는다.
- 동일 원본 recordRefs: hour:visible_stem:정 / tongguan_candidate_f9c1b09e7ec0893da9f4 / tongguan_opposition_wood_earth:year:visible_stem:을:month:visible_stem:기.
- 전반 Claim: expert_temporal_final_621d201df52859b0aaf11a95, expert_temporal_tongguan_d26960ac249b93313dc272ce.
- 후반 Claim: expert_temporal_final_7919b2f4423b678cbdb4a02b, expert_temporal_tongguan_6689b47f79ef654d7cc8103e.
- 추출본은 exact Claim IDs, fact/source/upstream refs 및 EvidenceIndex를 포함하고 참조 누락 0이다. 이 월운의 국소 강화는 실증되었지만 전체 감당은 conditional이며, 대운/세운/월운 합성 결과의 강화나 실제 사업 확장으로 승격하지 않는다.

### 마감 판정 및 부모 인계
공통 전용 연구 모듈의 구현 및 해당 범위의 검증은 완료하였다. 승진·사업 확장 챕터의 명리학적 독립 해석 완성 및 공식 기술 통합은 미완료이다. 특히 실제 정관→인성의 전체 감당, 식재관 전체 감당 확정, 재격패인·식신제살 감당의 일반화, 합성 시간층의 전체 연쇄 종료/회복은 원본 근거 부족으로 남긴다. 근거 주입 테스트의 성공을 실제 달력 명식에서의 성공으로 계수하지 않는다.

재사용 진입점은 reviewExpertCompoundJudgment(prepared)이다. 후속 담당자는 candidates의 connection/capacity/constraints/complements 및 summaries, series/independent/temporalCandidates/transitions, claim/index를 연구용으로 소비할 수 있다. 기존 공식 계약 및 공통 등록/Reader는 수정하지 않았으므로 기존 서비스 자동 연결을 완료했다고 보고하지 않는다. 부모는 위 결손 검토 후 전용 연구 보완/통합 범위와 다음 챕터 착수를 결정한다. 상품 발급·판매 HOLD 및 19/15/1, 공식 34/1, 판매 0/35 유지.

## 2026-12-02 — 2차 심화 연구 및 구현 기록

### 범위 및 기준선
부모가 승인한 1차 구현·검증 97+86=183건, 실제 동일 경로 6개, 독립 운 유지 32·강화 2 프레임, 근거 누락 0을 기준선으로 승계한다. 강화 2개는 같은 월운을 민간 월 경계로 나눈 관찰이다. 저장소 C:/Users/M/Documents/Saju-Expert-V1, codex/saju-expert-v1, HEAD 659c2d0517a12bea53c6c2edbd7d5c09662c1c26 확인. V1 복구 스냅샷은 변경하지 않았으며 전체 저장소 회귀 및 120개월 Reader는 이번 범위에서 재실행하지 않는다.

### 실제 감당 미확정의 원인
- 기존 expert-natal-fuyi-use.ts의 confirmed 조절 경로는 월령 건록, 신강, 독립 유근 식상에 대한 outletProven에 한정된다. officer_pressure에 대응하는 인성 후보는 있어도 확정되는 경로가 없다. 그러므로 1차 신약·관압 경로에서 요구한 확정 인성 보완은 현 원본의 일반적 산출 범위 밖이다. 이는 인성이 명리학적으로 보완 불가능하다는 뜻이 아니라 원본 판정 부족이다.
- expert-natal-geju-judgment.ts의 정관→인성, 인성격의 정관 경로에는 재성이 opposing 후보에 포함된다. 재생관과 관인상생이 함께 있는 경우를 그 재성이 실제 인성을 방해하는지, 관을 통해 통하는지 별도로 해결하지 않고 전체 감당으로 승인할 수 없다. 식신제살 balancePending 역시 실제 식·살·신의 감당이 남았음을 뜻한다.
- 1차 연결에 존재한 개선 가능 결손: 격국 functionalPaths는 selected.stem을 제외한 보조경로 목록이므로 중심 글자가 존재하지 않는다고 판정해서는 안 된다. selected.exposedAt, 실제 원국 주, 통관 원본 경로를 대조하여 전체 투출 위치를 찾고 유일성이 확인된 경우에만 중심으로 사용하도록 보완했다. 중심의 중복 투출을 임의 선택하지 않는다.
- food_wealth_seat처럼 원본 규칙이 동일 주의 식신 천간과 재성 지지를 명시한 경우 및 비투출 월령 본기의 격국 확정 경로는 정확한 국소 작용을 연결할 수 있었다. 이를 모든 지장간의 실효, 다른 경로 또는 전체 감당으로 일반화하지 않는다.
- 재격패인 전체 성립, 식신제살 전체 감당, 재·관·인의 실제 무상극 배치, 합충의 실효 확정, 인성 보완은 원본/추가 연구 결손으로 분리했다. 단순 보조 십신 존재, 신강약 한 가지, 국소 병약의 해소를 전체 감당으로 승격하지 않는다. 기존 감당 확정 문턱은 유지한다.
- capacityReview에 unmet / upstream_missing / upstream_withheld / connection_gap / rule_gap을 구분하며 원본 강약, 격국 중심·해당 경로, 인성 조절, 병약 disease/medicine 동일 식별자, 실제 경로 및 claim을 남긴다. 국소 병약 해결은 원본 resolvedDiseaseIds와 effective medicine, blocker/side effect 조건 확인에 한정하며 전체 제약을 해제하지 않는다.

### 문헌 및 규칙 근거 (연구용, 공식 의미 승인 아님)
기존 7개 참조 유지, 신규 6개 연구 참조 추가. 아래는 직접 관련 구절 및 주석의 조건 비교이다. 동리서재 일부 본문 URL(3744, 3748, 3752, 3738)은 이번 조회에서 502였으므로 검색 색인 전사와 아래 독립 전사/평주로 교차 확인하였다. 영인본 원판·모든 이본의 대조를 완료했다고 주장하지 않는다. 한문 원문의 격국 조건과 아래 소프트웨어의 동일 위치/원본 참조 검증은 구분한다.

| 문헌 및 장 | 구절·해석과 적용 조건 | 예외·한계 |
|---|---|---|
| 子平真詮 秘本卷三 論正官 / 論正官取運 | 재·인의 병투가 서로 방해하지 않아야 한다는 조건. 재생관과 인성의 신약 보완을 별개의 실제 경로로 검토한다. 徐樂吾 평주는 신강·관경과 신약·관중의 취용 차이를 명시한다. | 재인 동시 존재만으로 성격하지 않으며 합·형충 및 재인 상극을 따져야 한다. 격국 관 중심과 인 중심을 구분한다. |
| 同書 論財 / 論財取運 / 論印 / 論印取運 | 재격패인의 인성 생신, 재·인의 위치 적합 여부 및 재성의 인성 방해를 함께 검토. 인성격에 관이 있는 것과 정관격에 인성이 있는 것은 취운도 동일하지 않다. | 현 원본은 일반 재격패인 성립 및 관압 인성 보완 확정이 부족하다. 인성 존재나 원본의 국소 구응만으로 감당을 승인하지 않는다. |
| 同書 論食神 / 論食神取運 / 論偏官 / 論偏官取運 | 식신생재에서 신·식·재의 감당, 식신제살에서 살의 압력과 식신의 제어 및 일간의 감당을 분리. 편관의 재·인 개입도 원래 구조에 따라 검토. | 식신생재가 성립해도 정관까지의 확장이 자동 성립하지 않는다. 제살의 강약 및 과제·인성의 식신 제약은 별도이며 balancePending 보존. |
| 滴天髓闡微 任鐵樵注 源流 / 通關 / 清氣 / 衰旺 | 흐름의 실제 연결, 중간 방해, 종착과 청탁, 왕쇠 및 실제 통관을 함께 검토. | 원국 단일 작용과 복합 운을 동일하지 않게 다루며 한 운의 출처 종료를 전체 기능 종료로 단정하지 않는다. 현대 사건 예측 공식이 아니다. |
| 三命通會 四庫全書本 卷五, 論正官·偏官·食神·印綬; 淵海子平 관련 격국 | 관살·식신·인수의 기능과 혼잡, 형충 및 재인 제약을 대조. | 격국 명칭의 일치가 동일 작용의 확정은 아니다. 전사 판본과 주석의 강약 강조 차이는 원본 결과 없이 단일 규칙으로 합치지 않는다. |

문헌 위치:
- 子平真詮 논정관/취운 https://m.donglishuzhai.net/chapter/3744.html ; https://donglishuzhai.net/chapter/3745.html
- 논재/취운 https://www.donglishuzhai.net/chapter/3746.html ; https://www.donglishuzhai.net/chapter/3747.html ; 논인/취운 https://www.donglishuzhai.net/chapter/3748.html ; https://www.donglishuzhai.net/chapter/3749.html
- 논식신/취운 https://www.donglishuzhai.net/chapter/3750.html ; https://www.donglishuzhai.net/chapter/3751.html ; 논편관/취운 https://donglishuzhai.net/chapter/3752.html ; https://www.donglishuzhai.net/chapter/3753.html
- 徐樂吾評註 독립 전사 https://www.ncc.com.tw/fate/paleo/bg/bg_033.htm ; https://ncc.com.tw/fate/paleo/bg/bg_035.htm ; https://dao.time.actor/ziping-zhenquan-pingzhu/juan-3 ; 재격패인 교차 참고 https://www.kaucim.ai/bazi/ziping-zhenquan/lun-cai
- 滴天髓闡微 https://taodial.com/learn/classics/di-tian-sui/read/019/ ; https://ctext.org/wiki.pl?chapter=826601&if=en ; https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/023/ ; https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/017/
- 三命通會 四庫本 https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷05 ; 독립 전사 https://www.shidianguji.com/zh/book/NGJ89241199902970167139/chapter/1lvorfakpmlnt ; https://www.chenshupaipan.com/books/2/874.html ; https://www.chenshupaipan.com/books/2/938.html ; https://www.chenshupaipan.com/books/2/984.html
- 淵海子平 https://www.chinese-classics.org/read/shushu/mingli/yuan-hai-zi-ping/001 ; https://www.chenshupaipan.com/books/4/3596.html
- 궁통보감 계절/조후는 기존 조후 판정의 조건으로 유지; 이번 연구에서는 새로운 조후 확정 규칙을 추가하지 않았다.

### 순수 구조 제한 탐색
사전 구조는 연·월·시 천간이 각각 식신/재성/정관 또는 재성/정관/정인이 되는 경우. 네 지지에 해당 천간과 같은 글자의 지장간 membership이 있고 중간 오행의 월령 계절 상태가 기존 旺·相인 경우만 정밀 계산한다. 단순 membership은 실제 통근 확정이 아니다. 1940~2026년, 홀수 일자 1,3,..., 홀수 시각 1,3,...,23시의 30분 기준; 각 구조 canonical 180개로 한정, 두 상한을 채우면 종료. 무작위 반복 대신 역할 및 계절·통근 후보를 먼저 제한했다. 첫 PowerShell stdin 한글 인코딩 오류로 0건이 나온 파일은 무효, Unicode escape 보정 후 유효 결과를 별도 보관했다.

증거 expert-v11-compound-phase2-pure-search-valid-20261202.json (이전 잘못된 탐색 expert-v11-compound-phase2-pure-search-20261202.json은 무효). 원시 달력 후보 107825회, 정밀 원국 계산 360개, 계산 오류·중복·canonical 불일치 0. 원시 후보 횟수는 정밀 원국 검증 건수가 아니다.

| 필터/원본 결과 | 식신→재성→정관 | 재성→정관→정인 |
|---|---:|---:|
| 순수 천간 역할 사전 통과 (탐색 중 집계) | 1297 | 1329 |
| 동일 글자 membership 필터 (각 상한 전 집계) | 335 | 344 |
| 계절 필터 및 실제 원국 평가 | 180 | 180 |
| 실제 동일 경로 확정 | 0 | 0 |
| 신강·신약·중화 확정 | 0 | 0 |
| 강약 유보/특수 검토 | 180 | 180 |
| 격국 성립 원본 | 1 | 0 |
| 확정 격국 경로 원본 | 1 | 0 |
| 관압 인성 억부 확정 | 0 | 0 |

10개 일간 × 2개 재성 음양 × 2개 순수 구조의 40가지 천간 집합을 기존 I36_TRADITIONAL_STEM_TRANSFORMATION_REFERENCES 및 getTenGod로 대조: 40/40에서 최소 한 쌍의 천간 오합 후보가 발생한다(구조별 20/20). 따라서 단순 희소성뿐 아니라 천간 합 효력 및 근 작용의 원본 유보가 주요 원인이다. 이 조합 관계는 실제 합화·합거·손상 확정 또는 명리학적으로 성립 불가능하다는 의미가 아니다. 순수 구조의 지장간 확장은 일반 실효 원본 없이 강제하지 않는다.

실제 반례: 1941-10-13 03:30 남성(辛巳 戊戌 甲午 丙寅) 및 1940-10-17 11:30 남성(庚辰 丙戌 癸巳 戊午)은 순수 천간 구조이지만 합충/근·강약 원본 미확정으로 전체 연결 및 감당을 승인하지 않는다. 유효 탐색 JSON에는 구조별 근접 사례 최대 8개와 실패 이유를 남긴다(360개 모든 원국 전문을 저장한 것은 아니다). 현 원본으로 반복 탐색하는 비용 대비 해결 가능 범위가 낮아 탐색을 종료한다.

### 기존 원본의 국소 경로 연결 실증
23개 제한 표적(근접 사례 16개 및 기존 판정 사례 7개) 최종 빌드 대조, expert-v11-compound-phase2-special-mechanisms-20261202.json, exit 0.
- 1957-12-01 14:43 여성: 월간 신 → 월지 본기 임의 재생관 국소 확정. expert_geju_use_4a0f0ec0bb030677c835b70d / expert_geju_6171ab9f3e08adc7df51e535 / expert_tongguan_6c61bb3a334c60a2cdc404c7.
- 2003-08-02 17:30 여성: 신약 원본, 식신 월/시 중복 투출 가운데 식신 아래 재성 지지라는 원본 food_wealth_seat 규칙으로 시주 기 → 시지 신의 정확한 국소 생재 확정. expert_geju_use_7e98f8e3d2c9b73ae98ae3ba / expert_geju_c9142ee6c7f4589333123b37 / expert_tongguan_a458150d82ab47d203714880.
- 1976-01-22 11:35 여성: 연간 을→월간 기 식신제살 후보, balancePending 유지, 국소 및 전체 감당 유보. expert_geju_use_7f1cf0f0c37348459ea09041 / expert_geju_d8593b96e68a93b59ca1f5e9 / expert_tongguan_40fe8900fbeced52b68d096d.
- 재격패인 일반 확정 사례는 이 표적에서 확보하지 못했다. 재격 중심과 실제 인성 경로 및 동일 병약 근거를 구분해 반환하되 전체 확정하지 않는다. 위 2개 국소 확정은 새로운 3노드 전체 연쇄 2건이 아니다.

### 합성 운 유보의 원본 추적 및 연결 보완
1차 시간 관찰의 투영 기록은 통관 전체/중간 기록 중심으로, 각 끝점의 실제 판정 및 신규 형성 유보 후보를 충분히 드러내지 않았다. 원본 TEMPORAL_FINAL_INTEGRATION의 scope/layerIds/interval/methodJudgments와 TEMPORAL_TONGGUAN_EFFECTS의 natalPathEffects를 결속하고 TEMPORAL_ACTUAL_RESULT_REFERENCE의 해당 root·stem settlement를 같은 scope에서 검증한다. 다른 범위의 Claim이나 root를 결합하지 않으며 단순 root membership, 다른 천간 위치의 변화, 출처 만료, 상반 효과는 전체 확인 근거가 될 수 없다.

예: 1971-01-31 09:30 남성, 2026년 2월 첫 합성 구간(乙未 대운·乙巳 세운·己丑 월운). 재성 연간 경의 root는 maintained이나 실제 천간 합 접촉이 유보, 식상·관성의 근은 지지 접촉 효력이 미확정이다. expert_temporal_tongguan_15b563b631b38138745c8a61, expert_temporal_actual_reference_fbaa1f5d4f90bea834038e81, scope temporal_final_scope_706e793f03f8b1bb1a866e40. 원본 scope ID 부재가 아니라 실제 기능의 미확정이다. 독립 월운의 강화 상태를 합성으로 복사하지 않는다.

신규 memberEffects는 정확한 구성 노드의 원본 근, 실제 천간 위치, 기능 결산의 명시적 손상/상실을 확인한다. 부분 제한, 손상, 해당 occurrence의 명시적 상실, 유지, 강화, 유보를 구분하고 whole chain/capacity와 분리한다. 연쇄 유지/강화의 기존 직접 원본은 보존하며 상반 근거가 있으면 유보한다. 국소 제한의 해소 또는 source occurrence 종료는 전체 감당 회복이 아니다. 신규 formationReviews는 기존 원본의 신규 중간 경로 후보를 정확한 양단·근·scope와 함께 제공하되 형성의 실제 성립 및 감당은 유보한다. 실제 확인되지 않은 전체 종료·회복을 근거 주입 시험의 성공으로 대체하지 않는다.

### 최종 빌드 실제 12개월 대조
expert-v11-compound-phase2-temporal-20261202.json 및 .exit.json, 13:08:55~13:10:00 KST exit 0. 1차 표적 6개, 동일 원국 경로 확정 6개 유지, 전체 감당 제한 3/유보 3/확정 0. 독립 291 프레임 유지 32/강화 2/유보 257(강화는 한 월운의 분할 관찰). 합성 144 프레임 및 전이 138 모두 유보 유지. 구성 노드 432개 관찰 전부 유보, 합성 144개 모두 member_effect_unsettled와 branch_contact_effect_unsettled가 관찰된다. 각 후보의 실제 원본 scope 및 구성 경로를 추적했고 원본 Claim·Evidence 참조 누락 0. 신규 형성 검토 기록은 233개(모두 유보, 실제 사건 또는 고유 occurrence 개수 아님). 전체 종료·회복·감당 확정·신규 연쇄 성립 실증 0. 따라서 이번 연결 보강은 유보를 제거하기 위한 규칙 완화가 아니며, 유보 근거를 원본까지 추적하고 가능한 국소 연결을 소비하도록 한 것이다.

### 구현 변경 및 후속 소비
- src/reading/expert-v11-compound-judgment.ts: 기존 reviewExpertCompoundJudgment 진입점 및 후보 구조 유지, capacityReview, specialMechanisms, memberEffects/holdCodes/localContinuity, formationReviews, capacityChange 추가. 연구 버전 1.1.0-research. 원본 Claim/Evidence의 동일 snapshot·scenario·활성 상태·참조·규칙 및 중복 ID 검증 보강. 기존 공식 등록 및 권한은 변경하지 않음.
- src/reading/expert-v11-compound-depth.ts: 정확한 격 중심/보조 작용, 감당 불가 사유, 국소 생재/재생관·제살·재인, 동일 병약 원본, 시간 scope 및 실제 구성원 변화 검토. 주입 검증에서 명시적 실제 근/천간 기능 손상·상실과 반대·다른 위치·근거 부재·불일치 구분.
- src/research/expert-v11-compound-sources.ts: 기존 7개 유지, 관련 6개 추가(총 13).
- test/expert-v11-compound-depth.test.ts: 신규 12건, 기존 97건 및 관련 86건 기대값·시간 제한 변경 없음. 신규 개발 중 다른 위치의 손상에 대한 반례를 withheld로 엄격화했다.
- 최종 소스 TypeScript·변경 관련 파일 ESLint·격리 전체 build exit 0. expert-v11-compound-phase2-final-compile-20261202.exit.json (13:07:41~13:08:32 KST), .cache/expert-v11-compound-phase2-final-build-20261202. git diff --check exit 0(기존 LF/CRLF 경고만). 원본 배포 dist와 복구 스냅샷 변경 없음.
- 승진·사업 확장 담당자는 candidates의 동일 경로와 capacityReview, specialMechanisms의 국소 격국 작용, series/independent의 memberEffects·holdCodes, formationReviews와 근거를 소비할 수 있다. 기존 V1 출력과 공식 계약은 그대로다. 해당 챕터 특화 의미 및 공통 Reader 연결은 부모 결정 후 진행한다.

### 남은 원본 결손 및 승인 경계
공통 연구 모듈 수준에서 해결 가능한 연결을 보완하고 확정 가능한 범위를 확인했다. 순수 정관·정인 및 식신·재·정관의 전체 성립/감당, 인성 억부 보완의 일반 확정, 재격패인·식신제살의 전체 감당, 실제 합성 운에서 합충·근·천간 기능 결산과 전체 종료·회복은 미완료. 기존 격국/억부/강약/통관 및 시간 기능 원본 producer의 변경이 필요한 영역이며, 이번에는 보호 범위에 따라 변경하지 않았다. 부모가 별도 원본 규칙 연구를 승인할 경우 판본·원문 조건, 실제 사례와 반례, 기존 V1 원본 불변 또는 명시적 버전 분리, 전체 회귀/120개월 Reader 검증을 설계해야 한다. 동일 탐색을 무한 반복하지 않는다. 현 지원 19/15/1, 공식 34 미확인/1 미지원, 판매 0/35, 상품 발급·판매 HOLD 유지. 커밋·푸시·초기화·삭제 없음.

### 2차 최종 관련 회귀 종료 및 인계 판정
expert-v11-compound-phase2-regression-20261202.json / .exit.json / .log, 2026-12-02 13:10:27~13:17:40 KST, 실제 exit 0. 7개 테스트 파일 195/195 통과, 실패·건너뜀·todo 0. 기존 공통 복합 97/97, 기존 관련 회귀 86/86(챕터 의미 6, domain closure 8, reading integration 6, chronology 40, final integration 26), 신규 심화 12/12. 기존 테스트 조건 변경 없음. TypeScript·변경 관련 ESLint·격리 빌드 exit 0은 앞 절과 동일 최종 소스 기준. 실제 계산 표적·반례 및 원본 근거 연결의 검증 완료. 이번 공통 범위는 종료하되 전체 감당 확정 및 합성 운 실제 종료/회복은 원본 결손으로 남으며, 전체 저장소 회귀와 120개월 Reader 검증은 최종 통합 범위다. 후속 승진·사업 확장 전문 챕터는 신규 공통 결과와 유보 사유를 활용하도록 부모 검토에 인계한다. 지원 등급 및 공식 권한 변경 없음, 상품 발급·판매 HOLD.
