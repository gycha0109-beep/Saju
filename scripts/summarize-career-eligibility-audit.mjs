import{readFileSync,writeFileSync}from'node:fs';
const root=new URL('../',import.meta.url);const load=f=>JSON.parse(readFileSync(new URL(f,root),'utf8'));
const shards=[1,2,3,4].map(i=>load('career-eligibility-shard-'+i+'.json'));
const baseline=load('saju-random-10000-recheck-summary.json');
const total={complete:0,partial:0,insufficient:0},categories={sourceBoundBranchNonTension:0,branchOnlyNonTensionWithoutVisibleTension:0,branchNonTensionWithVisibleTension:0,tensionOnly:0,visibleTensionInTensionOnly:0,onlyBranchTension:0};
for(const s of shards){
 if(s.errors.length||s.cases!==2500||Object.values(s.count).reduce((a,b)=>a+b,0)!==2500)throw Error('BAD_SHARD');
 for(const k of Object.keys(total))total[k]+=s.count[k];
 categories.sourceBoundBranchNonTension+=s.partial.withBranchNonTension;
 categories.branchOnlyNonTensionWithoutVisibleTension+=s.partial.branchOnlyNonTension;
 categories.branchNonTensionWithVisibleTension+=s.partial.visibleTensionPlusBranchNonTension;
 categories.tensionOnly+=s.partial.withoutAnyNonTension;
 categories.visibleTensionInTensionOnly+=s.partial.onlyTension;
}
categories.onlyBranchTension=categories.tensionOnly-categories.visibleTensionInTensionOnly;
const actual=baseline.menus.find(m=>m.name==='직업·커리어');
if(!actual||JSON.stringify(total)!==JSON.stringify({complete:actual.states.complete,partial:actual.states.partial,insufficient:actual.states.insufficient}))throw Error('BASELINE_MISMATCH');
if(categories.sourceBoundBranchNonTension+categories.tensionOnly!==total.partial||categories.branchOnlyNonTensionWithoutVisibleTension+categories.branchNonTensionWithVisibleTension!==categories.sourceBoundBranchNonTension)throw Error('CLASSIFICATION_MISMATCH');
const doc={title:'직업운 천간 중심 제한 1만 건 실측 판별',testedCommit:baseline.testedCommit,validity:'research_only_no_authority_change',total:10000,states:total,partialCause:categories,diagnosis:[
 '3,302 partial cases: a source-linked non-tension T8 pair is present in the branch channel; the Career registry explicitly defines branch T8 as supporting context, not a valid central Career interpretation',
 '1,216 partial cases: no non-tension T8 pair is rendered, so only tension-category research observations are available',
 '638 insufficient cases: no active Career T8 claim emitted',
 'A branch-backed T8 observation may be shown as sourced contextual explanation; changing its role to a complete Career core is a methodology change, not a simple removal of a numeric quota',
 'All inputs have known birth times, so unknown-hour data is not the explanation',
 'Earlier 3-axis quota removal is reflected in the tested commit; the visible-stem primary requirement remains'
 ],methodology:{
 file:'src/research/career-natal-multifactor-candidate.ts',
 constraints:['Visible stems may form an interpretive headline; branch channel is supporting context.','emphasis: visible_stems major, branches minor'],
 selector:'src/preview/career-natal-multifactor-report.ts: visible.find(axis !== tension)',
 result:'No unconditional promotion of branch-only partial to complete is justified under current governed source'
 },nextChangeRequired:'Any branch-core promotion requires explicit change to existing Career research methodology and matching registry/renderer contract. Not implemented in this audit.'};
const out=new URL('../career-partial-4518-methodology-audit-final.json',import.meta.url);
writeFileSync(out,JSON.stringify(doc,null,2)+'\n','utf8');
const md=`# 직업운 1만 건: 천간 중심 조건 실측 판별

- 테스트 커밋: \`\${doc.testedCommit}\`
- 생성된 원국 사례: 10,000건(출생시각 모두 알려짐)
- 결과: 완성 **\${total.complete.toLocaleString()}건**, 부분 **\${total.partial.toLocaleString()}건**, 근거 부족 **\${total.insufficient.toLocaleString()}건**
- 4개 2,500건 검사 결과와 원본 요약의 숫자 재대조: **PASS**
- 실행 오류: **0건**

## 부분 풀이 4,518건 세부 유형

| 유형 | 사례 수 | 의미 |
|---|---:|---|
| 지지에 비긴장 구조 해석 존재 | **\${categories.sourceBoundBranchNonTension.toLocaleString()}건** | 현행 방법론에서는 보조 맥락만 인정, 천간 중심이 없어 부분 판정 |
| └ 천간 긴장 해석도 존재 | \${categories.branchNonTensionWithVisibleTension.toLocaleString()}건 | 위 3,302건 중 일부 |
| └ 천간 긴장 해석도 없음 | \${categories.branchOnlyNonTensionWithoutVisibleTension.toLocaleString()}건 | 위 3,302건 중 일부 |
| 비긴장 구조 해석 없음(긴장만) | **\${categories.tensionOnly.toLocaleString()}건** | 분리된 직업 중심 구조 주장 근거 부족 |
| └ 천간 긴장 해석 존재 | \${categories.visibleTensionInTensionOnly.toLocaleString()}건 | 위 1,216건 중 일부 |
| └ 지지 긴장 해석만 존재 | \${categories.onlyBranchTension.toLocaleString()}건 | 위 1,216건 중 일부 |

## 방법론 vs 숫자 맞추기

- Source: \`src/research/career-natal-multifactor-candidate.ts\` method assumptions explicitly say "Visible stems may form an interpretive headline; branch channel is supporting context."
- Registry emits both channels and assigns emphasis \`major\` (visible stems) and \`minor\` (branches).
- Report: \`src/preview/career-natal-multifactor-report.ts\` selects primary as non-tension visible-stem T8, not branch.
- Thus 3,302 cases are **not evidence-free**. But promoting them to complete by changing one conditional would contradict the current methodology. Do not claim those cases are automatically product-complete.
- The 1,216 tension-only cases do not meet even a relaxed non-tension pair rule.
- The 638 insufficient cases emitted no active Career T8.

## 결론

**사주 전체의 원칙으로 천간이 직업의 필수 중심이라는 사실을 입증한 것이 아니다.** 현행 연구 방법론이 선택한 범위와 표현 권한이 그 조건을 강제하고 있다. 따라서 서비스 수준에서 천간만으로 전체 직업운의 완성 여부를 판단하는 것은 과도할 수 있지만, 지금의 지지-only 연구 claim을 곧바로 명리적으로 동등한 '중심'으로 승격해도 된다는 근거는 없다.

**처리:** 본 분석에서는 코드 판정, 명리 규칙, 판매 권한을 변경하지 않았다. 기존 지지 증거는 보조 설명으로 보존할 수 있지만 '완성' 승격에는 별도의 방법론 변경 근거와 검증이 필요하다.

**한계:** 합성 1만 명의 연구 전용 T8 결과이며 공식 유료 발급 품질·실제 생애 결과를 검증하지 않는다.
`;
writeFileSync(new URL('../career-partial-4518-methodology-audit-final.md',import.meta.url),md,'utf8');
console.log(JSON.stringify({states:total,partial:categories,valid:true,paths:['career-partial-4518-methodology-audit-final.json','career-partial-4518-methodology-audit-final.md']}));
