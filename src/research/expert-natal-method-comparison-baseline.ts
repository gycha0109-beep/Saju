import type { BirthInput, FiveElement, PillarFact, PillarSlot } from '../contracts/calculation.js';

export type LegacyMethodComparisonClass =
  | 'coexisting_methods'
  | 'opposite_direction'
  | 'same_evidence_different_reading'
  | 'method_withheld'
  | 'evidence_insufficient';

export interface LegacyMethodComparisonConflict {
  method: 'geju' | 'fuyi' | 'tiaohou';
  path: string;
  element: FiveElement | null;
  pathState: string | null;
  classification: LegacyMethodComparisonClass;
  rationale: string;
  originalReason: string;
  [key: string]: unknown;
}

export interface LegacyMethodComparisonCase {
  birth: string;
  birthInput: BirthInput;
  pillars: Readonly<Partial<Record<PillarSlot, string | null>>>;
  methodStatuses: Readonly<Record<string, string>>;
  classification: LegacyMethodComparisonClass;
  conflicts: readonly LegacyMethodComparisonConflict[];
}

export interface LegacyMethodComparisonDataset {
  summary: {
    totalCases: number;
    cases: Readonly<Record<LegacyMethodComparisonClass, number>>;
    conflictRows: Readonly<Record<LegacyMethodComparisonClass, number>>;
  };
  rows: readonly LegacyMethodComparisonCase[];
}

export interface LegacyMethodComparisonContext {
  datasetRef: 'src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json';
  datasetVersion: '2026-11-29';
  methodScope: readonly ['geju', 'fuyi', 'tiaohou', 'bingyak'];
  totalCases: number;
  caseClassificationCounts: Readonly<Record<LegacyMethodComparisonClass, number>>;
  conflictRowClassificationCounts: Readonly<Record<LegacyMethodComparisonClass, number>>;
  matchState: 'matched' | 'not_matched';
  matchedCases: readonly LegacyMethodComparisonCase[];
  limitations: readonly string[];
}

const SLOTS: readonly PillarSlot[] = ['year', 'month', 'day', 'hour'];

function sameBirthInput(left: BirthInput, right: BirthInput): boolean {
  if (
    left.calendarType !== right.calendarType ||
    left.date.year !== right.date.year ||
    left.date.month !== right.date.month ||
    left.date.day !== right.date.day ||
    left.time.known !== right.time.known ||
    (left.sexForTraditionalCalculation ?? 'unspecified') !==
      (right.sexForTraditionalCalculation ?? 'unspecified') ||
    (left.isLeapMonth ?? false) !== (right.isLeapMonth ?? false)
  ) return false;
  return !left.time.known || (
    right.time.known &&
    left.time.hour === right.time.hour &&
    left.time.minute === right.time.minute
  );
}

function samePillars(
  row: LegacyMethodComparisonCase,
  pillars: Readonly<Partial<Record<PillarSlot, PillarFact | undefined>>>,
): boolean {
  return SLOTS.every((slot) => {
    const pillar = pillars[slot];
    const current = pillar ? pillar.stem.hanja + pillar.branch.hanja : null;
    return row.pillars[slot] === current;
  });
}

export function createLegacyMethodComparisonContext(
  input: BirthInput,
  pillars: Readonly<Partial<Record<PillarSlot, PillarFact | undefined>>>,
  dataset?: LegacyMethodComparisonDataset,
): LegacyMethodComparisonContext | undefined {
  if (dataset === undefined) return undefined;
  if (dataset.summary.totalCases !== dataset.rows.length) {
    throw new Error('Legacy method-comparison dataset count does not match its rows.');
  }
  const matchedCases = dataset.rows.filter((row) =>
    sameBirthInput(input, row.birthInput) && samePillars(row, pillars),
  );
  return {
    datasetRef: 'src/research/data/expert-natal-method-comparison-baseline-2026-11-29.json',
    datasetVersion: '2026-11-29',
    methodScope: ['geju', 'fuyi', 'tiaohou', 'bingyak'],
    totalCases: dataset.summary.totalCases,
    caseClassificationCounts: dataset.summary.cases,
    conflictRowClassificationCounts: dataset.summary.conflictRows,
    matchState: matchedCases.length > 0 ? 'matched' : 'not_matched',
    matchedCases,
    limitations: [
      '기존 194건의 분류·근거는 원본 그대로 보존하며 새 통합 관계 판정으로 재분류하지 않습니다.',
      '기존 비교 범위는 격국·억부·조후·병약이며 통관·종격 결과를 포함하지 않습니다.',
      '출생 입력과 네 기둥이 모두 일치하는 자료만 현재 명식의 과거 대조 사례로 연결합니다.',
    ],
  };
}
