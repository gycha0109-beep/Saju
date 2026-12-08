# 500명×8메뉴 — T8 Claim 원본 의미·출처 결박과 의미 대조

**범위:** `docs/ROADMAP.md` 5·6·7단계에서 실제 구현 가능한 연구용 Claim 계보·해석 의미 구분·고정 500건 품질 검사. 근거 없는 T8/T9 해석이나 제품 승격을 생성하지 않는다.

## 1. 수정한 실제 누락

- 원국 5메뉴 중 총운·직업·관계·사업의 기존 T8 출력에서 **발행된 Claim의 Methodology ID가 화면 및 500명 감사 데이터에 전달되지 않았다**. 직업에서는 원본 `calculatedFactPaths`를 감사가 `observedFactPaths`로만 읽어 근거가 없는 것처럼 집계했다.
- 다섯 분야의 각 선택된 T8 문단에 **실제 발행된 Claim ID·검증된 Claim.value·Rule ID@version·Methodology ID@version·Source ID·원국 관측 위치·Fact 경로**를 함께 결박했다. 기존 명식별 `InterpretationClaim`과 Registry의 규칙·평가를 이용하며 별도 의미 엔진이나 새 규칙을 만들지 않는다.
- `src/preview/natal-five-domain-multifactor-reader.ts` 및 `scripts/natal-personalized-preview.mjs`에서 위 근거를 기존 연구용 한국어 풀이와 함께 표시한다.
- **Claim ID 및 명식 해시·출생일은 의미 다양성에 포함하지 않는다.** 검증용 원본 ID는 `selectedClaimLineage`에만, 의미를 가르는 `Claim.value`는 독립적인 정규화 근거에 포함한다.

## 2. 의미 대조의 정확한 기준

`scripts/saju-500-evidence-pattern-audit.mjs`의 고정 입력으로 다음을 구분한다.

1. **원문:** 실제 한국어 본문 해시 — 출생 시각·표시 위치·구간 표현이 다르면 달라질 수 있지만 새 의미로 세지 않는다.
2. **관측 근거:** 선택된 T8 Rule·Methodology·Source·Fact 위치의 실제 조합. 이전 2,030종 기록은 직업 Fact 경로 미전달 상태에서 집계된 과소 수치였으며, 정정된 기록은 **2,489종**이다. 근거 종류의 변화는 독립 운세 결과 증가를 뜻하지 않는다.
3. **등록 연구 Claim 의미:** 유형과 실제 `Claim.value`의 의미 성분, 방법론과 출처를 묶되 Claim ID·날짜·원국 해시 및 위치 차이만으로 고유하게 만들지 않는다. **390개** 정규화 연구용 의미 프로필을 관측했다. 원본 규칙 ID와 버전은 추적 자료에 그대로 두되, 의미 집계에서는 같은 등록 해석이 단순히 천간/지지 채널로 바뀐 차이만으로 추가 의미를 만들지 않도록 규칙 ID의 채널 접미사를 정규화했다. 특정 채널로 이동했다는 이유만으로 새로운 인생 결론으로 단정하지 않는다.
4. **강한 대조:** 같은 메뉴에서 *원래 선택된 Claim 의미가 다른* 실제 명식 100쌍의 T8/T9 원본 근거와 한국어 문장을 보존한다. 선택 가능한 해석 의미 자체의 차이지 현실에서 예측이 맞았다는 입증은 아니다.
5. **음성 대조:** *등록 Claim 의미 자체는 같은데* 실제 관측 근거는 다른 명식 100쌍을 보존해, 주소·시간·팩트만 달라진 것이 새 운세라고 집계되지 않는지 검사한다.
6. **결정론:** 동일 선택 근거로 상충하는 원문을 만든 사례는 고정 500명 관찰 범위에서 0집단이다. 이는 전체 서비스에 대한 일반화된 무결성 보증이 아니다.

## 3. 결과와 실제 남은 한계

| 기준 | 고정 코호트 |
| --- | ---: |
| 입력 | 500명, 동일 시드 `0x5a1a2026`, 8메뉴 |
| 계산·해석 실행 오류 | 0 |
| 원국 5개 메뉴의 실제 선택된 T8 출처 계보 (버전 포함) | 5,129문단 / 누락 0 |
| 월운 T9 출처 계보 (원본 규칙·평가·의미 값·방법론·출처·버전) | 1,330문단 / 누락 0 |
| 출처 있는 관측 근거 유형 | 2,489 |
| 정규화된 등록 연구 Claim 의미 프로필 | 390 |
| 뜻이 다른 등록 Claim 대조 / 뜻이 같고 위치·근거가 다른 대조 | 각 100쌍 |
| 직전 연구 구현 대비 8메뉴 Claim 의미 변경 | 0 |
| 재물 insufficient 원인과 실제 T5 근거 공개 | 17/17 |
| 새로운 연운·월운 사건 예측 Claim 발행 | 0 |
| Official/Production/공개/판매 권한 | 보류 |

월운 T9는 기존 `buildGeneralMonthlyExplorationReport`에서 선택된 Claim이 원본 Registry Rule.value, matched RuleEvaluation, Versioned Methodology, SourceReference 및 실제 temporal.factRefs에 일치하지 않으면 출력하지 않도록 강화했다. 서로 다른 의미·출처·평가를 원본 Claim으로 위장해도 차단한다. 이 검사는 새로운 점술 결론을 발행하는 기능이 아니다.

### 기존 재물 T8 미선택 대안의 실제 출력

- 고정 500명 중 367명에서 실제 발행된 적격 재물 T8 766건이 기존 독립 근거 중심 MUR 본문에서 선택되지 않았다. 기존에는 일부 출처와 경로만 감사에 기록했으나, 이제 원본 Claim ID·Claim.value·한국어 풀이·규칙과 방법론 버전·출처·상위 T5·계산 위치를 그대로 보존한다.
- 원국 다섯 분야의 연구 페이지와 개인화 메인 연구 미리보기의 재물 영역에 접힘 상세 목록을 추가했다. MUR 핵심/보조 본문은 변경하지 않으며, 대안별로 해석 축 중복·계산 근거 비증가·기존 세 축 충족·선정 우선순위 중 해당되는 미선정 이유를 보여준다.
- 검증: 선택/미선택 Claim ID 중복, 근거 경로 부재, 실제 MUR 선택과 다른 미선정 사유, insufficient 상태에서의 부당한 대안 승격을 차단한다. 재물 partial 359명 전체에 대해 실제 선택/미선택 적격 T8 조합을 다시 탐색했으나 기존 등록 Claim만으로 중심 1축+독립 보조 2축을 채울 수 있는 명식은 **0명**이었다. 기존 124/359/17 상태와 8메뉴 의미가 유지되며 실제 금전 성과나 미래 예측을 새로 발행하지 않는다.

**일부 메뉴는 실제 개인별 새 의미를 추가하지 않았다.** 특히 연운 56종과 월운 131종의 기존 의미 프로필을 유지했다. R153·R154의 원국×대운×세운 및 월운 결합 *해석 권한*이 아직 없어 원국 관계를 길흉/사건으로 바꾸지 않는다. 따라서 기술적 계보·검증 완료가 로드맵 전체의 `PASS`나 `Official` 권한은 아니다.

## 4. 재현

동일 체크아웃에서 빌드한 후, 고정된 기존 메인 기준선 `saju500-main-baseline.json`의 실제 파일 경로를 전달한다.

```powershell
npm.cmd run build
$env:SAJU_500_CASE_RESULTS='1'
node scripts/saju-500-eight-menu-audit.mjs .\saju500-roadmap-source-version.json
node scripts/saju-500-wealth-insufficient-audit.mjs .\saju500-roadmap-source-version.json .\saju500-roadmap-source-version-wealth.json
node scripts/saju-500-evidence-pattern-audit.mjs .\saju500-roadmap-source-version.json .\saju500-roadmap-semantic-final.json
node scripts/saju-500-quality-report.mjs C:\Users\M\Documents\Saju-Main-Compare-20261027\saju500-main-baseline.json .\saju500-roadmap-source-version.json .\saju500-roadmap-semantic-final.json .\saju500-roadmap-summary-final.json .\saju500-roadmap-summary-final.md
```

결과 JSON에는 100개의 의미 상이 쌍과 100개의 의미 동일·근거 상이 쌍의 원본 한국어·선택 Claim 근거를 포함한다. 기준선 비교의 목적은 기술 구현의 무단 의미 변경을 차단하는 것이며, 출처가 없는 해석을 완성으로 표시하지 않는다.
