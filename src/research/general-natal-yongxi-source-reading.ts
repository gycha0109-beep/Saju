import type { HeavenlyStem, PillarFact, PillarSlot } from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from './interpretation-methodology-catalog.js';
import {
  R039_YONGXI_CASES,
  R039_YONGXI_CASE_CORPUS_VERSION,
} from './general-natal-yongxi-multimethod-case-corpus.js';
import { R137_CONFLICT_PROBES } from './general-natal-tiaohou-structure-conflict-preservation.js';
import {
  R138_CONFLICT_PROBES,
  R138_TONGGUAN_BINGYAO_CONFLICT_VERSION,
} from './general-natal-tongguan-bingyao-conflict-corpus.js';
import {
  R081_CLASSICAL_WORKED_EXAMPLE_CORPUS_VERSION,
  R081_EXAMPLES,
} from './general-natal-classical-worked-example-corpus.js';

const PILLARS = ['year', 'month', 'day', 'hour'] as const;
const ZIPING_VOLUME_TWO = 'https://www.ncc.com.tw/fate/paleo/bg/bg_032.htm';
const ZIPING_VOLUME_THREE = 'https://www.ncc.com.tw/fate/paleo/bg/bg_033.htm';
type NatalPillars = Readonly<Record<PillarSlot, PillarFact | undefined>>;
type WinterBranch = '해' | '자' | '축';

/** The default reading in the Three Winter Jia Wood section, before exceptions. */
const WINTER_JIA = {
  해: { primary: ['경', '정'], supporting: ['병'] },
  자: { primary: ['정', '경'], supporting: ['병'] },
  축: { primary: ['경', '정'], supporting: [] },
} as const satisfies Readonly<
  Record<WinterBranch, { primary: readonly HeavenlyStem[]; supporting: readonly HeavenlyStem[] }>
>;

function winterJiaConditions(pillars: NatalPillars) {
  const branch = pillars.month?.branch.value;
  if (pillars.day?.stem.value !== '갑' || (branch !== '해' && branch !== '자' && branch !== '축')) {
    return undefined;
  }

  const rule = WINTER_JIA[branch];
  const appearances = [...rule.primary, ...rule.supporting].map((stem) => ({
    stem,
    visible: PILLARS.filter((slot) => pillars[slot]?.stem.value === stem),
    hidden: PILLARS.filter((slot) => {
      const branchValue = pillars[slot]?.branch.value;
      return branchValue !== undefined && getHiddenStemMembership(branchValue).includes(stem);
    }),
  }));

  return {
    monthBranch: branch,
    primary: rule.primary,
    supporting: rule.supporting,
    appearances,
    missingPillars: PILLARS.filter((slot) => pillars[slot] === undefined),
    source: INTERPRETATION_METHODOLOGY_SOURCES.qiongtongBaojian,
    sourceSection: '三冬甲木',
    factRefs: ['pillars.day.stem', 'pillars.month.branch', 'derivedFacts.hiddenStems'],
    exceptionEffectsResolved: false as const,
  };
}

function exactCommentary(chart: string) {
  const precedent = R039_YONGXI_CASES.find((item) => item.chart === chart);
  const comparison = R137_CONFLICT_PROBES.find(
    (item) =>
      item.r039SeedReplay &&
      item.chartOrContext === chart &&
      item.provenance === 'SOURCE_GOVERNED_DIRECT' &&
      item.relation === precedent?.relation,
  );
  if (precedent === undefined || comparison === undefined) return undefined;

  return {
    precedent,
    comparison,
    version: R039_YONGXI_CASE_CORPUS_VERSION,
    sourceUrl: comparison.structuralMethod === 'BINGYAO' ? ZIPING_VOLUME_TWO : ZIPING_VOLUME_THREE,
    ...(comparison.structuralMethod === 'BINGYAO'
      ? { companionSourceUrl: ZIPING_VOLUME_THREE }
      : {}),
    factRefs: PILLARS.map((slot) => 'pillars.' + slot),
  };
}

/** Replays source-local input conditions and exact precedents without issuing a chart role. */
export function inspectGeneralNatalYongxiSources(pillars: NatalPillars) {
  const chart = PILLARS.every((slot) => pillars[slot] !== undefined)
    ? PILLARS.map((slot) => pillars[slot]!.stem.hanja + pillars[slot]!.branch.hanja).join(' ')
    : undefined;
  const mediation = R138_CONFLICT_PROBES.find(
    (item) =>
      item.provenance === 'SOURCE_GOVERNED_FAMILY_SEED' &&
      item.directFamilySeed &&
      item.chartOrContext === chart &&
      item.tongguanNeed !== null,
  );
  const follow = R081_EXAMPLES.find(
    (item) => item.id === 'WU-TINGFANG-FOLLOW-KILL' && item.chart.join(' ') === chart,
  );
  return {
    climate: winterJiaConditions(pillars),
    precedent: chart === undefined ? undefined : exactCommentary(chart),
    mediation:
      mediation === undefined
        ? undefined
        : {
            need: mediation.tongguanNeed,
            sourceRefs: mediation.sourceRefs,
            sourceUrl: ZIPING_VOLUME_TWO,
            version: R138_TONGGUAN_BINGYAO_CONFLICT_VERSION,
            factRefs: PILLARS.map((slot) => 'pillars.' + slot),
          },
    follow:
      follow === undefined
        ? undefined
        : {
            sourceConclusion: follow.sourceConclusion,
            sourceUrl: ZIPING_VOLUME_TWO,
            version: R081_CLASSICAL_WORKED_EXAMPLE_CORPUS_VERSION,
            factRefs: PILLARS.map((slot) => 'pillars.' + slot),
          },
  };
}
