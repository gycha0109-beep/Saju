import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { calculateAuthorizedMyeonghwaProductionSnapshot } from '../dist/production/production-calculation-runtime.js';
import { buildExpertNatalResearchAssessment } from '../dist/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalIntegratedYongshin } from '../dist/reading/expert-temporal-integrated-yongshin.js';
import { renderExpertTemporalIntegratedYongshinHtml } from '../dist/preview/expert-temporal-integrated-yongshin-reading.js';

const args = process.argv.slice(2);
const usage = 'Usage: node scripts/expert-temporal-integrated-yongshin-demo.mjs [birth YYYY-MM-DD] [time HH:mm|unknown] [targetYear] [targetMonth] [output.html] [--sex male|female|unspecified] [--reference ISO-8601]';
if (args.length < 4) throw new TypeError(usage);

const birthDate = args[0];
const birthTime = args[1];
const targetYear = Number(args[2]);
const targetMonth = Number(args[3]);
const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(birthDate ?? '');
const timeMatch = birthTime === 'unknown' ? null : /^([01]\d|2[0-3]):([0-5]\d)$/u.exec(birthTime ?? '');
if (!dateMatch || (!timeMatch && birthTime !== 'unknown')) throw new TypeError(usage);

const birthYear = Number(dateMatch[1]);
const birthMonth = Number(dateMatch[2]);
const birthDay = Number(dateMatch[3]);
const birthDateCheck = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
if (birthYear < 1800 || birthYear > 2300 ||
    birthDateCheck.getUTCFullYear() !== birthYear ||
    birthDateCheck.getUTCMonth() + 1 !== birthMonth ||
    birthDateCheck.getUTCDate() !== birthDay) {
  throw new RangeError('A valid Gregorian birth date from 1800 through 2300 is required.');
}
if (!Number.isInteger(targetYear) || targetYear < 1800 || targetYear > 2300 ||
    !Number.isInteger(targetMonth) || targetMonth < 1 || targetMonth > 12) {
  throw new RangeError(usage);
}

let output = args[4] && !args[4].startsWith('--') ? args[4] : 'expert-temporal-integrated-yongshin-v1.html';
let sex = 'unspecified';
let referenceDateTime;
for (let index = 4; index < args.length; index += 1) {
  const value = args[index];
  if (value === '--sex') {
    const candidate = args[index + 1];
    if (!['male', 'female', 'unspecified'].includes(candidate)) throw new TypeError(usage);
    sex = candidate;
    index += 1;
  } else if (value === '--reference') {
    referenceDateTime = args[index + 1];
    if (referenceDateTime === undefined) throw new TypeError(usage);
    index += 1;
  } else if (index !== 4 || value.startsWith('--')) {
    if (value !== output) throw new TypeError(usage);
  }
}

if (referenceDateTime === undefined) {
  referenceDateTime = new Date(Date.UTC(targetYear, targetMonth - 1, 15, 3, 0, 0)).toISOString();
}
if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/u.test(referenceDateTime) ||
    !Number.isFinite(Date.parse(referenceDateTime))) {
  throw new RangeError('Reference instant must be an ISO 8601 timestamp with an explicit UTC offset.');
}

const now = new Date();
const birthInput = {
  calendarType: 'solar',
  date: { year: birthYear, month: birthMonth, day: birthDay },
  time: timeMatch === null
    ? { known: false }
    : { known: true, hour: Number(timeMatch[1]), minute: Number(timeMatch[2]) },
  sexForTraditionalCalculation: sex,
};
const calculation = calculateAuthorizedMyeonghwaProductionSnapshot(birthInput, { now });
const snapshot = calculation.snapshot;
const legacyComparisonBaseline = JSON.parse(readFileSync(
  resolve('src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json'),
  'utf8',
));
const assessment = buildExpertNatalResearchAssessment(snapshot, {
  now,
  legacyComparisonBaseline,
});
const temporal = buildExpertTemporalIntegratedYongshin({
  snapshot,
  assessment,
  targetYear,
  targetMonth,
  referenceDateTime,
});
const htmlPath = resolve(output);
writeFileSync(htmlPath, renderExpertTemporalIntegratedYongshinHtml(temporal), 'utf8');

const scenario = temporal.scenarios[0];
const methodEffectCount = scenario
  ? [
      ...scenario.dayun.layers,
      scenario.annual,
      ...scenario.monthly,
    ].reduce((total, layer) => total + layer.methodEffects.reduce(
      (count, method) => count + method.candidateEffects.length,
      0,
    ), 0)
  : 0;
const summary = [
  '명하 대운·세운·월운 통합 엔진 V1',
  '입력 명식: ' + birthDate + ' ' + birthTime + ' · ' + sex,
  '원국 통합: ' + (scenario?.natalBaseline.methods.length ?? 0) + '개 방법론 보존',
  '대운: ' + temporal.temporalFacts.dayun.status +
    ' · 구간 ' + (temporal.temporalFacts.dayun.status === 'resolved'
      ? temporal.temporalFacts.dayun.segments.length
      : 0) + '개',
  '세운: ' + temporal.temporalFacts.annual.annualPillar.stem +
    temporal.temporalFacts.annual.annualPillar.branch,
  '월운: ' + temporal.temporalFacts.monthly.segments.length + '개 절입 구간',
  '시점 조합: ' + (scenario?.timepoints.length ?? 0) + '개',
  '방법론 후보와 시간 간지의 생극 관찰: ' + methodEffectCount + '건',
  '최종 길흉·자동 용신 재선정·사건 확정: 미실행',
  '상품 발급·판매: HOLD',
  'HTML: ' + htmlPath,
];
process.stdout.write(summary.join('\n') + '\n');
