# 학업·시험 분야 연구 V1 — 2026-12-01

상태: 연구 구현 및 부분 검증. 판매 HOLD 유지. 독립 전문가 검증 및 전체 완료를 선언하지 않는다.

## 변경 범위
- src/reading/expert-academic-domain.ts: 기존 canonical snapshot, 일반 분야의 원국 작용 및 시간 판정, Claim/Evidence를 읽어 학업 전용 결과 구성.
- src/research/expert-academic-domain-sources.ts: 문헌, 적용 범위, 조건 및 반례.
- test/expert-academic-domain.test.ts: 비중복 합성 명식 84건, 관인 연결 대조, 시각 미상, 시간 경계 및 결정론.
- scripts/expert-academic-domain-research-demo.mjs: 연구용 한국어 CLI/HTML.
- 본 문서: 검증 및 통합 인계.
- 브랜치 codex/saju-expert-v1, 로컬 미커밋 상태 기준. 공용 코드 및 설정 수정, 커밋·푸시 없음.

## 문헌과 해석 경계
| 문헌 | 판본·위치 | 적용 및 반례 |
|---|---|---|
| 삼명통회 | 사庫全書 전자본 권3 論學堂詞館, https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷03 | 學堂·文章·官印 등 역사적 교육 및 과거 맥락. 관인이나 학당의 존재만으로 학문·급제를 단정하지 않는다. 신살 공식 등록 규칙 없음. |
| 자평진전 | 전자 전사본 論印綬 및 論印綬取運, https://libokang.com/zh-hant/classics/bazi/子平真詮原文/ | 印生身, 印旺身強과 傷食洩秀, 印淺身輕과 과중한 식상, 財破印 등 조건 대조. 인성 과다·손상 및 식상의 과중을 반례로 보존. 전자본 대조 수준이며 원판 교감 미완료. |
| 연해자평 | 전자본 論印綬, https://zh.wikisource.org/zh-hant/淵海子平 | 기존 T5 일반 십신 의미 출처 재사용. 인수의 생조와 재의 손상 가능성; 정편인 개수 또는 존재 자체로 성공 판단 금지. |
| 적천수·적천수천미 | https://ctext.org/wiki.pl?chapter=257437&if=gb&remap=gb | 관성 및 역사적 科甲 사례 검색 검토. 현대 학업 직접 규칙의 독립 근거로 채택하지 않음; 원문 판본 대조 추가 필요. |

역사적 과거·문장·관직 문맥은 현대 학교나 시험의 객관적 예측과 다르다. 실제 성취·합격·입학·IQ·전공 적합도 점수·성공 예측 미지원. 식신제살은 학업 직접 근거 부족으로 제외. 문창·학당은 기존 등록 범위에 없으므로 유보.

## 실행
- 인성·식상의 정확한 천간/지장간 역할과 근, 월령, 투출, 기존 실효·제한을 보존한다. 지지 대표 십신만으로 실행하지 않는다.
- 관성은 허용된 기존 관인·살인 경로에서 실제 위치가 결속될 때만 포함. 재생관 등 직업 경로를 학업으로 승격하지 않는다.
- 작용 확인/제한/병존/존재 관찰 분리. 인성→식상, 인성의 식상 제어, 조건부 관인·살인 경로, 기존 통관 대립을 별도 기록. 실제 방법론 상반을 임의 우선하지 않는다.
- 학습, 시험, 진학, 전공 탐색 챕터에 적용 규칙 및 출처 참조 기록. 진학·전공은 탐색 범위만 지원.
- 대운·세운·월운의 기존 정확한 경로와 출처를 연결하며, 독립 운·중첩·전환·회복·종료와 시간 경계를 구별. 일반 기간 테마라도 실제 연결이 없으면 적용하지 않는다.
- snapshot/hash 불일치 거부, 기존 Claim/Evidence ID 검증, 미해결 참조 표시, 결정적 ID, researchOnly 및 productReleaseAuthorized=false. 공식 레지스트리·Reader·상품 미등록.

## 실행 검증 (확인된 결과)
- node node_modules/vitest/vitest.mjs run test/expert-academic-domain.test.ts : 4/4 통과 (84명식 대조 포함, 이후 표적 추가는 별도 결과 기록).
- 비중복 합성 84건: 작용 확인 46, 제한 또는 병존 31, 존재 관찰 339, 제외 대상 581 (경로/역할 건수이며 사람 수 아님). 동일 십신 구성에서 작용 상태 차이 8그룹, 인성·식상 통관 대립 11기록, 강약 상호작용 pair 0건, 관련 격국 유보 7·조건부 1·확정 0건.
- 1987-05-29 22:30 남, 1983-06-21 17:30 남: 관인 국소 연결 충족/불충족 대조. 모두 전체 확정으로 승격하지 않음.
- 1974-02-06 04:30 남: 시간 경계와 원본 기록 객체 결속, HTML 및 결정론. 시각 미상 대조에서 가짜 시주 미생성.
- 기존 회귀 test/expert-domain-context.test.ts, test/expert-domain-meaning-final.test.ts, test/expert-domain-residuals.test.ts, test/expert-temporal-chronology.test.ts: 82/82 통과.
- TypeScript 6.0.2 noEmit 및 변경 TS ESLint 통과. 최초 격리 빌드 통과, 초기 CLI expert-academic-preview.html 생성(19,636 bytes); 최신 수정본 격리 재검증 결과는 별도 기록.
- 환경 Node 24.20.0, ESLint 10.8.0, Vitest 4.1.10. 공용 빌드 및 전체 저장소 테스트는 병렬 작업 보호를 위해 실행하지 않음.
- 실제 출생 명식 0건. 전문가 검증·실제 성취 예측 검증과 다름.

## 미완료 및 통합 요청
- 관인상생 전체 확정 사례, 동일 명식의 직접 인성·식상 강약 pair, 보완·제한 공존과 일시 회복/종료의 학업 전용 표적 전수 검증 미완료. 확인되지 않은 희소 사례를 임의 생성하지 않음.
- 공통 담당자에게 academic reader/registry 등록 및 기존 Claim/Evidence 집계에 buildExpertAcademicDomain(snapshot,context,chronology)의 claim/index/sources 연결 요청. 위치는 src/reading의 공통 Reader와 기존 분야 등록부에서 통합 담당자가 확정. 공식 CLI 및 HTML에 학업 챕터 연결, canonical·타 분야 출력 불변, 미상 시각, 시간 경계, 동일 입력 결정론, 권한 HOLD 회귀 검증 필요. 공용 파일은 직접 수정하지 않음.
- 문창·학당은 공식 신살 규칙 확인 후 통합 요청, 원판 문헌 대조 보완. 상품 발급/판매/가격/권한 변경 없음.

## 최종 추가 검증
- 전용 테스트 5/5 통과 (21.02초). 기존 84개 표본과 별도로 기존 합성 격국 fixture에서 1958-02-18 20:30 여 인성→식상 확정, 1954-01-21 05:17 여 조건부 살인, 1973-08-28 05:17 여 확정 재생관의 학업 제외를 확인했다. 관인상생 전체 확정 검증과는 구별한다.
- 최종 전체 타입 검사는 병렬 건강 모듈 src/reading/expert-health-domain.ts의 미사용 선언 및 phaseKo/stateKo 미정의 오류로 중단(종료 2). 건강 파일은 수정하지 않았다. 학업 및 직접 의존 범위의 별도 빌드 설정은 expert-academic-build/tsconfig.academic.json을 사용하며 공용 설정을 변경하지 않는다.
- 최종 학업 전용 ESLint, 의존 범위 엄격 타입/격리 빌드 및 CLI 실행 종료 0. ACADEMIC_SCOPED_CHECKS_PASSED. expert-academic-preview-final.html (47,266 bytes). 인성→식상 확정 및 인성·식상 통관 대립 병존 출력 확인. 일부 원본 경로 ID와 중첩 종류 영문 표기는 최종 소비자 문구 정제 필요.
- 재현: node node_modules/typescript/bin/tsc -p expert-academic-build/tsconfig.academic.json --outDir expert-academic-build --noEmitOnError ; node scripts/expert-academic-domain-research-demo.mjs 1958-02-18 20:30 female expert-academic-preview-final.html (재실행 시 새 출력 이름).
- 전체 통합 타입 재검사는 건강 분야 수정 후 통합 담당자 소관. 전체 V1 완료 선언 보류.
## 2026-12-01 — 병렬 작업 3 최종 의미 보강 및 인계

### 변경 범위 및 실행 계약
- 기존 src/reading/expert-academic-domain.ts와 src/research/expert-academic-domain-sources.ts의 판정 및 기존 테스트 5건을 유지. 신규 src/reading/expert-academic-final.ts, src/research/expert-academic-final-sources.ts에서 기존 실제 판정의 분야별 의미를 보강. test/expert-academic-domain.test.ts 추가 표적, scripts/expert-academic-domain-research-demo.mjs의 독립 챕터·기간 입력·한국어 출력 확장, 본 문서만 수정. 다른 작업 파일, 공식 레지스트리, Reader, 상품 계약, 공용 설정은 변경하지 않음.
- buildExpertAcademicFinal({snapshot,assessment,context,chronology?,period?})는 기존 학업 판독과 기존 원국·시간 종합 판정을 소비. runExpertAcademicChapter(input,id)는 다른 챕터의 결과를 요구하지 않는 독립 연구 실행. 입력 명식 및 판정 식별자 불일치 거부. 지정 기간은 오프셋을 포함한 시작/종료 미포함 구간, 기존 chronology 범위 이탈 거부. 실제 시간 경계를 새로 계산하지 않음.
- academic.basic: 원국 핵심 구조 → 전통 학습·표현 의미 → 보완·제약 → 평가 조건 → 시기별 변화 → 진학·전공 탐색 → 신살 범위 및 한계.
- academic.learning: 정·편인과 식신·상관의 수용·탐구·표현 경로, 유효 근과 제한, 인성 편중 및 제어, 실제 학습 환경 탐색 관점.
- academic.exam: 역사적 과거·평가 맥락의 현대 응용 한정, 관인·살인 경로의 성립/국소/제한, 준비·표현 및 지정 기간의 실제 작용, 신살 후보와 판단 유보.
- academic.admission: 독립 대운·세운의 학업 관련 경로, 연속 관찰과 교육환경 변경 조건. 진학 여부나 시점 확정 금지.
- academic.major: 월령·강약·격국, 실제 인성·식상·관성 구조와 이해·탐구·표현 활동 비교. 특정 전공 배정이나 순위·적합도 점수 미지원.
- 각 챕터는 목적, 필수(snapshot/assessment/context) 및 선택(chronology/period) 입력, 독립 규칙 식별자, 원본 Claim/Evidence 참조와 연구 근거 기록, 적용/부분 유보, 고유 결정적 Claim ID, 별도 한국어 출력 및 productReleaseAuthorized=false. 기존 분야의 결론이나 다른 챕터 결과를 그대로 복제하지 않음. 실제 시간 경로 원본은 HTML 세부 근거에 보존.

### 전통 근거 및 판본별 신살
- 자평진전 卷三 35 論印, 동리서재 전자 교정본 https://www.donglishuzhai.net/chapter/3748.html 및 Libo 전자 전사본: 印綬生身, 身強印旺而傷食洩身, 印重身強透財抑太過와 근의 조건. 인성의 생조와 과다 제어, 필요한 인성의 손상을 분리. 공통 억부 resource_excess 후보/제약 및 병약의 실제 압력 Claim, 격국의 생조→설기 성립 경로만 소비. 현대 학습 성향은 별도 조건부 응용이며 지능·성취의 측정 아님.
- 삼명통회 사고전서본 권3 論太極貴 https://www.shidianguji.com/zh/book/SK1610/chapter/1ktkuwj016kui : 문창귀 원문 대응 甲巳乙亥丙戌丁辰戊申己午庚寅辛未壬卯癸丑. 문예귀·문성귀·천인귀를 별도 열거. 일간/연간 중 어느 한 기준을 보편 명리 규칙으로 확정할 근거 부족.
- 고금도서집성 藝術典 권568 文昌此星入垣主大貴 https://www.shidianguji.com/zh/book/GJTS17/chapter/1lpfcu0bj1rfm 및 성평회해 論文昌詩 전자 전사 https://www.chenshupaipan.com/books/10/2064.html : 인원 설명과 辛戌 예외에 따른 甲巳乙午丙戊申丁己酉庚亥辛戌壬寅癸卯. 현대 통행표의 辛子와도 구분. 두 판본 대응표를 독립적으로 연간/일간 기준 연구 가설에만 적용, 기준 주 자체는 후보 위치에서 제외. 기존 신살 공식 등록을 변경하지 않음.
- 삼명통회 권3 論學堂詞館 https://www.shidianguji.com/zh/book/SK1610/chapter/1ktkuwj016xhm : 長生乃學堂之正位, 金命辛巳와 납음 동류, 臨官詞館, 학당회록·회식·관귀학당, 子平의 甲見亥乙見午와 월시의 위치 예, 형충극파·천을·덕수·재인식 조건을 명시. 명시 예문 甲亥·乙午의 월/시 위치 후보만 실행, 기준 일간은 연구 가설. 나머지 8간 및 납음 기반 정학당, 각 학파 추가 조건과 형충극파 전체 결산은 유보. 자료에서 확인된 역사적 교육·문장 맥락만 참고.
- 자미두수전서 권1 問文昌星及問文曲星 https://zh.wikisource.org/zh-hant/紫微斗數全書/卷一 : 문창·문곡을 별도 성으로 다룸. 사주 문창귀·문성귀 또는 학당과 합치지 않고 문곡 계산 미지원.
- 전자 원문 전사본 교차 확인 수준, 독립 인쇄 판본 대조 미완. 신살은 위치 일치 후보, 자리의 기존 유효 통근/제약 및 관계 기록을 분리해 표시. 신살 자체의 실효·학업 성취·합격·IQ를 확정하지 않음.

### 기존 84명식 및 표적 20종 대조
아래 숫자는 기존 비중복 달력 합성 입력의 경로/판정 기록 수이며 사람 수·적중률 아님. 84명식을 재사용하며 이전 84와 합산하지 않음.
| 번호 | 결과 | 근거 / 남은 범위 |
|---|---|---|
| 1 | 통과 | 동일 인성 구성의 월령/통근/작용 차이 11그룹 |
| 2 | 통과 | 인성 실효 13, 제한/병존 16, 존재만 관찰 구별 |
| 3 | 부분 | 기존 억부 resource_excess의 조건부 조절 및 인성→식상 보완 경로 지원. 84명식 병약 집중 압력 0, 별도 고정 표적 검사 기록 참조 |
| 4 | 통과 | 식상 실효 32, 제한/병존 15, 실제 경로 재사용 |
| 5 | 통과(범위 한정) | 1958-02-18 20:30 여의 기존 인성→식상 성립 및 통관 대립 병존; 84명식 대립 11기록. 상쇄 금지 |
| 6 | 부분 | 1987-05-29 22:30 남의 국소 근/연결 충족 vs 1983-06-21 17:30 남 미충족. 합성 Claim 전체 성립·제한 검증 통과. 84명식 완전 성립 0, 미완전 3경로 |
| 7 | 부분 | 1954-01-21 05:17 여 살인상생 조건부 확인; 합성 Claim 전체 성립·감당/월령 제한 통과. 84명식 완전 성립 0, 미완전 3경로. 공통 감당 유보 규칙을 덮어쓰지 않음 |
| 8 | 통과 | 재성이 인성을 제어하는 병약 기존 압력 7기록. 필요한 인성 손상/과다 조절은 공통 조건에 한정 |
| 9 | 통과 | 같은 역할 구성의 격국·용신 방법 판정 차이 11그룹 |
| 10 | 추가 표적 | 기존 공통 대운 교체 경계 회귀 통과. 학업 독립 대운 재확인 결과 별도 기록 |
| 11 | 부분 | 지정 기간 학업 관련 기존 국소 변화 연결 및 세운 독립 기록 검증. 세운만의 독립 확정 보완/제약의 모든 유형 확보 아님 |
| 12 | 부분 | 학업 관련 시간 출처의 실제 종료와 합성 월운 한정 회복→종료 후 제한 검증. 전 구간 완결 달력 명식 0 |
| 13 | 부분 | 실제 시간 지속 기록 및 강화/종료, 합성 기록의 회복 검증. 학업 직접 경로의 모든 실제 회복 유형 미확보 |
| 14 | 통과 | 1974-02-06 04:30 남 1986년 2~4월 입춘·절입과 지정 기간의 반개방 범위, 원본 경계 유지 |
| 15 | 통과 | 시각 미상 시 가짜 시주 미생성, 부족한 판단과 신살 후보 유보 |
| 16 | 통과(후보 한정) | 10간 두 판본 대응 전수, 84명식 문창 73 위치 일치·학당 2 위치 일치. 납음 등 추가 조건 유보 |
| 17 | 통과 | 위치 일치≠효력·학업 결과; 합격/성적/IQ/전공 성공 권한 없음 |
| 18 | 통과 | 기본+4개 심화 독립 실행, 서로 다른 한국어 본문 및 고유 Claim ID, HTML |
| 19 | 통과 | 동결 입력·기존 Claim과 판정 보존, 기존 일반/직업/시간 회귀 |
| 20 | 통과 | 독립/종합 실행 일치 및 동일 입력 결정적 Claim |

- 최초 요구 표적도 기존 5건 및 신규 테스트에서 확인: 존재와 실효, 동일 구성 차이, 관인 제한, 인성/식상, 관련 없는 재생관 제외, 기존 직업과 다른 학업 문단, 시간 경계, 시각 미상, 결과 단정 금지 및 결정론. 원국의 실제 상반과 단순 방법 선호는 기존 관계 기록으로 분리. 다른 분야와 서로 반대인 실제 확정 방향을 갖는 희소 명식은 확보하지 않았음.
- 시간 표적(1974-02-06 04:30 남, 1986년 2~4월): 연결 프레임 23, 사용자 지정 범위 선택 17, 연속/개별 episode 1,111, 관계 프레임 2, 월운 한정 완결 보완 0. 확정 강화 7, 형성 2, 새 관찰 19, 조건 변화 7, 시간 출처 종료 1. 조건부/유보 변화는 효력으로 승격하지 않음. 공통 시간 회귀의 실제 근 회복 사례는 해당 학업 경로와 연결되지 않을 때 학업에 강제 적용하지 않음.
- 합성 판정 기록(실제 명식과 분리): 관인 및 살인 전체/제한/유보, 동일 부모 운의 월운 한정 구응과 종료 후 제한, 다른 원인 또는 전후 누락 반례, 동일 구간의 보완/상반 공존 및 상쇄 금지.
- 실제 출생 명식 0건. 연구 규칙의 구조 검증이며 객관적 학업 능력·시험 예측 검증 아님. 희소 사례 무제한 탐색 금지 준수.

### 기술 검증 및 출력
- 최종 보강 전 기존 5/5, 82/82의 기록 유지. 보강 전용 12/12(기존 5 포함) 재실행 통과, 추가 고정 표적 재실행 결과는 아래 별도 기록. 관련 회귀 5파일 93/93 통과: expert-domain-context, expert-domain-meaning-final, expert-domain-residuals, expert-temporal-chronology, expert-domain-closure. 단일 작업자, 공유 캐시 비사용.
- Node 24.20.0, TypeScript 6.0.2, Vitest 4.1.10, ESLint 기존 설치 버전. 전용 타입 검사, 변경 파일 ESLint, 격리 빌드 모두 종료 0. 기존 격리 폴더를 덮어쓰지 않고 expert-academic-final-build/tsconfig.academic.json 및 tsconfig.check.json으로 실행; 공통 설정 변경 없음.
- 기존 CLI 확장 실제 실행 5/5 종료 0: node scripts/expert-academic-domain-research-demo.mjs 1958-02-18 20:30 female expert-academic-basic-verified-20261201.html basic 2026-12-01T00:00:00+09:00 2026-12-15T00:00:00+09:00. learning/exam/admission/major를 각각 선택해 다른 출력 파일을 생성.
- 한국어 HTML 바이트: basic 612,753 / learning 51,034 / exam 578,161 / admission 569,941 / major 49,065. 동일 접두사 txt CLI 출력 생성. 실제 통변은 한국시간, 전문 용어 풀이, 유보·조건부 요약 및 세부 근거 분리; 원본 판정 기록은 세부 근거에 남김.
- 재현 명령: node node_modules/vitest/vitest.mjs run test/expert-academic-domain.test.ts --maxWorkers=1 --no-file-parallelism --no-cache ; node node_modules/typescript/bin/tsc -p expert-academic-final-build/tsconfig.check.json --noEmit ; node node_modules/typescript/bin/tsc -p expert-academic-final-build/tsconfig.academic.json --outDir expert-academic-final-build --noEmitOnError. CLI 재실행 시 새로운 출력 이름 사용.
- 전체 tsconfig 검사: 이전 건강 분야 타입 오류는 작업 2 담당자에 인계하고 직접 수정하지 않음. 최신 전체 noEmit 종료 2, 병렬 작업 1 test/expert-seven-chapters.test.ts의 optional chronology 타입 오류 확인. 공용 설정 변경으로 숨기지 않음. 전체 저장소 테스트/공용 빌드 및 통합 권한 검증은 별도 단계.

### 통합 인계 및 잔여
- 학업 분야 통합 요청: 연구 진입점 buildExpertAcademicFinal 및 runExpertAcademicChapter의 5개 식별자, 챕터별 claim/index, original researchEvidence, sources를 공통 Reader와 레지스트리 담당자가 연결할 것. 학업 전용 판본별 문창·학당은 후보 상태 및 제한과 함께 신살 레지스트리 연구 등록 여부를 결정. 기존 공통 판단과 원국/시간 입력 불변 회귀 재확인.
- 공식 상품 권한, 가격, 결제 및 열람 계약은 미구현(범위 외); 공통 통합에 직접 착수하지 않음. 문헌 미확보 조건·희소 달력 사례와 실제 예측력은 연구 한계, 공통 판정 엔진의 감당 유보는 기존 지원 한계로 기록. 전체 20유형에서 모든 달력 명식의 확정 사례 확보를 주장하지 않음.
- 상품 발급 HOLD 유지. 브랜치 codex/saju-expert-v1. 기존 미커밋·미추적 작업 보존, 커밋·푸시·초기화·삭제 없음.

### 최종 고정 표적 및 독립 기술 종료 판정
- 학업 전용 최종 재실행 14/14 통과(기존 5건 유지, 추가 9건). 전용 타입 검사 및 변경 파일 ESLint 모두 종료 코드 0. 앞서 확인한 관련 회귀 93/93, 격리 빌드 및 기본/심화 5종 CLI·HTML 실행 성공을 함께 기록한다.
- 표적 3: 1958-02-18 여성 01:17은 신강 및 인성 과다에 관한 조건부 식상 설기 경로가 존재하며 09:17에는 해당 경로가 없다. 두 경우 편인이 존재한다. 인성 존재와 조건부 과다 조절을 구분하는 고정 대조는 통과했으나, 병약 집중압력의 확정 달력 사례는 미확보 상태로 남긴다.
- 표적 10: 1974-02-06 04:30 남성의 1993년 6월 대운 교체 전후 정묘/무진 학업 관련 원본 기록 각각 49/48건, 경계 1993-06-23T19:30:00.000Z 일치 검증 통과. 공통 판정을 변경하지 않고 양쪽 독립 구간을 보존했다.
- 종료 판정: 문헌 및 공통 엔진의 지원 범위 내 학업·시험 V1 독립 기술 완료. 표적 20종의 검증 결과를 기록했으며, 일부 완전 성립·일시 회복 달력 사례는 미확보로 구분하고 합성 판정 검증을 실제 출생 검증으로 간주하지 않는다. 문창·학당의 미확보 문헌 조건은 유보한다. 실제 출생 명식 검증은 미수행이다.
- 전체 통합 완료 및 상품 승인과 별개다. 최신 전체 타입 검사에서 작업 1 심화 챕터 테스트의 선택적 chronology 타입 오류가 확인되어 전체 통합 검증은 보류한다. 다른 작업 파일은 수정하지 않았으며 공통 등록/Reader 연결은 통합 담당자에게 인계한다. 상품 발급 HOLD 유지.
