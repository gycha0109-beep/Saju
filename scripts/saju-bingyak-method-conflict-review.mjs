import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';

const [samplePath, outputPath] = process.argv.slice(2);
if (!samplePath || !outputPath) throw new Error('Usage: node scripts/saju-bingyak-method-conflict-review.mjs <sample.json> <output.json>');
const sample = JSON.parse(readFileSync(samplePath, 'utf8'));
const now = new Date('2026-11-28T12:00:00.000Z');
const rows = [];
for (const item of sample.wealthChartDiagnostics) {
  const { snapshot } = calculateAuthorizedMyeonghwaProductionSnapshot(item.birthInput, { now });
  const assessment = buildExpertNatalResearchAssessment(snapshot, { now });
  const s = assessment.scenarios[0];
  const comparison = s.bingyakMethodComparison;
  if (!comparison.conflicts.length) continue;
  const pathById = new Map(s.bingyakUse.paths.map(p => [p.id, p]));
  const conflicts = comparison.conflicts.map(c => {
    const diseasePath = pathById.get(c.path);
    const disease = s.bingyakUse.diseases.find(d =>
      [...d.sourcePathIds, ...d.targetPathIds].includes(c.path));
    const medicine = s.bingyakUse.medicines.find(m => m.pathIds.some(id => id === c.path));
    const method = c.method === 'geju' ? s.gejuUse : c.method === 'fuyi' ? s.fuyiUse : s.tiaohouUse;
    let methodPositive;
    let methodPositiveEffective;
    let methodNegative;
    let methodNegativeEffective;
    let methodConditional;
    const matches = (x, slot, component, stem) => slot === diseasePath?.slot &&
      component === (diseasePath?.channel === 'visible_stem' ? 'stem' : 'branch') && stem === diseasePath?.stem;
    if (c.method === 'geju') {
      methodPositiveEffective = method.functionalUse.some(x => matches(x.path, x.path.position, x.path.component, x.path.stem));
      methodConditional = method.conditionalUse.some(x => matches(x.path, x.path.position, x.path.component, x.path.stem));
      methodPositive = methodPositiveEffective || methodConditional;
      methodNegativeEffective = method.unfavorable.some(x => matches(x, x.position, x.component, x.stem));
      methodNegative = methodNegativeEffective;
    } else if (c.method === 'fuyi') {
      methodPositiveEffective = method.functionalUse.some(x => matches(x.path, x.path.slot, x.path.channel, x.path.stem));
      methodConditional = method.conditionalUse.some(x => matches(x.path, x.path.slot, x.path.channel, x.path.stem));
      methodPositive = methodPositiveEffective || methodConditional;
      methodNegativeEffective = method.unfavorable.some(x => matches(x, x.slot, x.channel, x.stem));
      methodNegative = methodNegativeEffective || method.conditionalUnfavorable.some(x => matches(x, x.slot, x.channel, x.stem));
    } else {
      methodPositiveEffective = method.routes.some(x => x.paths.some(p =>
        p.state === 'effective' && matches(p, p.position, p.component, x.stem)));
      methodConditional = [...method.routes, ...method.supporting].some(x => x.paths.some(p =>
        matches(p, p.position, p.component, x.stem) && p.state !== 'effective'));
      methodPositive = methodPositiveEffective || methodConditional || method.supporting.some(x => x.paths.some(p =>
        matches(p, p.position, p.component, x.stem)));
      methodNegativeEffective = method.unfavorable.some(x => x.status === 'confirmed' &&
        x.stem === diseasePath?.stem && (x.paths ?? []).some(p => matches(p, p.position, p.component, x.stem)));
      methodNegative = methodNegativeEffective || method.conditionalUnfavorable.some(x =>
        x.stem === diseasePath?.stem && (x.paths ?? []).some(p => matches(p, p.position, p.component, x.stem)));
    }
    const methodPathDetails = c.method === 'geju'
      ? [...method.functionalUse.map(x => ({ ...x, judgment: 'functional' })),
         ...method.conditionalUse.map(x => ({ ...x, judgment: 'conditional' }))]
          .filter(x => matches(x.path, x.path.position, x.path.component, x.path.stem))
          .map(x => ({ judgment: x.judgment, path: x.path, action: x.action, conditions: x.conditions, risks: x.risks }))
      : c.method === 'fuyi'
        ? [...method.functionalUse.map(x => ({ ...x, judgment: 'functional' })),
           ...method.conditionalUse.map(x => ({ ...x, judgment: 'conditional' }))]
            .filter(x => matches(x.path, x.path.slot, x.path.channel, x.path.stem))
            .map(x => ({ judgment: x.judgment, path: x.path, action: x.action, conditions: x.conditions, risks: x.risks }))
        : [...method.routes.map(x => ({ ...x, judgment: 'route' })),
           ...method.supporting.map(x => ({ ...x, judgment: 'supporting' })),
           ...method.unfavorable.map(x => ({ ...x, judgment: 'unfavorable' })),
           ...method.conditionalUnfavorable.map(x => ({ ...x, judgment: 'conditional_unfavorable' }))]
            .filter(x => x.stem === diseasePath?.stem &&
              (x.paths ?? []).some(p => matches(p, p.position, p.component, x.stem)))
            .map(x => ({ judgment: x.judgment, stem: x.stem, element: x.element, need: x.need,
              role: x.role, status: x.status, sourcePriorityLabel: x.sourcePriorityLabel,
              paths: x.paths, notes: x.notes }));
    const methodStatus = method.status;
    const confirmedDisease = disease?.state === 'confirmed';
    const effectiveMedicine = medicine?.state === 'effective';
    let classification;
    let rationale;
    if (methodStatus === 'withheld' || methodStatus === 'low_or_not_required' || methodStatus === 'insufficient' ||
        s.bingyakUse.status === 'withheld') {
      classification = 'method_withheld';
      rationale = '비교 대상 방법론 중 하나의 판정이 유보되어 방향을 대조할 수 없음';
    } else if (!confirmedDisease && !effectiveMedicine) {
      classification = 'evidence_insufficient';
      rationale = '병약 측 병이 조건부이거나 약 효력이 확인되지 않아 실제 방향 충돌을 확정할 근거가 없음';
    } else if (confirmedDisease && methodPositiveEffective && disease?.state === 'confirmed' &&
        !disease.sourcePathIds.includes(c.path)) {
      classification = 'coexisting_methods';
      rationale = '병약은 손상된 대상을 병의 대상으로 보고, 다른 방법론은 같은 경로를 별도 목적의 보완 경로로 사용하므로 공존 가능';
    } else if (confirmedDisease && methodPositiveEffective) {
      classification = 'same_evidence_different_reading';
      rationale = '병약은 확인된 병의 근원으로, 다른 방법론은 별도 조절 목적의 유효 경로로 사용하지만 요구 강도와 실제 부작용의 상쇄 여부가 검증되지 않아 상반으로 단정하지 않음';
    } else if (effectiveMedicine && methodNegativeEffective) {
      classification = 'opposite_direction';
      rationale = '병약에서 실제 효력이 확인된 약 경로를 다른 방법론은 확정적으로 불리한 경로로 판정함';
    } else if (methodPositive || methodNegative) {
      classification = 'same_evidence_different_reading';
      rationale = '동일 위치를 서로 다른 방법론이 다른 기능으로 해석하지만 적어도 한쪽의 실제 효력은 조건부이거나 제한됨';
    } else {
      classification = 'evidence_insufficient';
      rationale = '충돌 후보는 생성됐으나 경로의 기능 방향·유효성이 비교 가능한 수준으로 확인되지 않음';
    }
    return {
      method: c.method, path: c.path, element: diseasePath?.element ?? null,
      pathState: diseasePath?.state ?? null,
      disease: disease ? { id: disease.id, state: disease.state, sourceElement: disease.sourceElement, targetElement: disease.targetElement, role: disease.sourcePathIds.includes(c.path) ? 'disease_source' : 'disease_target' } : null,
      medicine: medicine ? { id: medicine.id, state: medicine.state, element: medicine.element, action: medicine.action } : null,
      methodStatus, methodPositive, methodPositiveEffective, methodConditional,
      methodNegative, methodNegativeEffective, methodPathDetails,
      classification, rationale, originalReason: c.reason,
    };
  });
  const categories = [...new Set(conflicts.map(c => c.classification))];
  const classification = categories.includes('opposite_direction') ? 'opposite_direction'
    : categories.includes('same_evidence_different_reading') ? 'same_evidence_different_reading'
    : categories.includes('coexisting_methods') ? 'coexisting_methods'
    : categories.includes('method_withheld') ? 'method_withheld'
    : 'evidence_insufficient';
  rows.push({
    birth: item.birth,
    birthInput: item.birthInput,
    pillars: Object.fromEntries(['year','month','day','hour'].map(slot => {
      const p = s.pillars[slot];
      return [slot, p ? p.stem.hanja + p.branch.hanja : null];
    })),
    methodStatuses: {
      geju: s.gejuUse.status, fuyi: s.fuyiUse.status, tiaohou: s.tiaohouUse.status, bingyak: s.bingyakUse.status,
    },
    classification,
    conflicts,
  });
}
const summary = rows.reduce((acc, row) => {
  acc.cases[row.classification] = (acc.cases[row.classification] ?? 0) + 1;
  for (const c of row.conflicts) acc.conflictRows[c.classification] = (acc.conflictRows[c.classification] ?? 0) + 1;
  return acc;
}, {
  totalCases: rows.length,
  cases: {
    coexisting_methods: 0,
    opposite_direction: 0,
    same_evidence_different_reading: 0,
    method_withheld: 0,
    evidence_insufficient: 0,
  },
  conflictRows: {
    coexisting_methods: 0,
    opposite_direction: 0,
    same_evidence_different_reading: 0,
    method_withheld: 0,
    evidence_insufficient: 0,
  },
});
writeFileSync(outputPath, JSON.stringify({ summary, rows }, null, 2) + '\n', 'utf8');
process.stdout.write(JSON.stringify(summary) + '\n');
