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
