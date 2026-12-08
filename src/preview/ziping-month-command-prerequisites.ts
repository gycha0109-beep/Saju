import type { CanonicalSajuSnapshot, HeavenlyStem, PillarSlot, TenGod } from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { buildZipingExactYinTransparencyReview, type ZipingExactYinTransparencyReview } from './ziping-exact-yin-transparency.js';

export const ZIPING_MONTH_COMMAND_VERSION = 'ziping-month-command-prerequisites-v1' as const;
export const ZIPING_MONTH_COMMAND_SOURCE = Object.freeze({
  original: 'https://donglishuzhai.net/chapter/3721.html',
  rescue: 'https://donglishuzhai.net/chapter/3722.html',
  scope: 'ZiPing monthly command starts the method; hidden-stem membership and a branch Ten-God label alone do not settle pattern or useful deity.',
});

export type MonthCommandStatus = 'prerequisites_observed' | 'prerequisites_incomplete' | 'canonical_conflict';
export interface MonthCommandStemWitness {
  stem: HeavenlyStem;
  visibleAt: readonly PillarSlot[];
  sourcePaths: readonly string[];
}
export interface ZipingMonthCommandPrerequisites {
  version: typeof ZIPING_MONTH_COMMAND_VERSION;
  source: typeof ZIPING_MONTH_COMMAND_SOURCE;
  status: MonthCommandStatus;
  monthBranch: string | null;
  dayStem: HeavenlyStem | null;
  /** Existing T0 single-branch Ten-God label, not a settled 格局. */
  monthBranchTenGod: TenGod | null;
  hiddenStemCandidates: readonly MonthCommandStemWitness[];
  exactYinMonthWitness:ZipingExactYinTransparencyReview;
  /** Peer/rob-wealth months explicitly require a separate source-owned selection. */
  monthPeerExceptionRequiresOtherPillars: boolean | null;
  sourceFactPaths: readonly string[];
  unresolved: readonly string[];
  researchOnly: true;
  monthCommandUsefulDeityEstablished: false;
  patternEstablished: false;
  successFailureRescueEstablished: false;
  strengthOrRootEffectEstablished: false;
  temporalDirectionAuthorized: false;
  mayIssueT8T9Claim: false;
  mayPublish: false;
  maySell: false;
}

const SLOTS = ['year', 'month', 'day', 'hour'] as const satisfies readonly PillarSlot[];
const PERMITTED_GODS: readonly TenGod[] = [
  '비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인',
];

export function buildZipingMonthCommandPrerequisites(
  snapshot: CanonicalSajuSnapshot,
): ZipingMonthCommandPrerequisites {
  const month = snapshot.pillars.month;
  const day = snapshot.pillars.day;
  const tenGods = snapshot.derivedFacts.tenGods;
  const branch = month.status === 'resolved' ? month.value.branch.value : null;
  const dayStem = day.status === 'resolved' ? day.value.stem.value : null;
  const monthTenGod = tenGods.status === 'resolved' ? tenGods.value.month.branch : undefined;
  const label = monthTenGod?.status === 'resolved' ? monthTenGod.value : null;
  const hidden = snapshot.derivedFacts.hiddenStems?.month;
  const unresolved: string[] = [];
  if (branch === null) unresolved.push('원국 월지 미확정');
  if (dayStem === null) unresolved.push('원국 일간 미확정');
  if (label === null) unresolved.push('정본 월지 십신 미확정');
  if (hidden?.status !== 'resolved') unresolved.push('정본 월지 지장간 소속 미확정');

  let conflict = false;
  if (label !== null && !PERMITTED_GODS.includes(label)) conflict = true;
  if (branch !== null && hidden?.status === 'resolved') {
    const expected = getHiddenStemMembership(branch);
    if (expected.length !== hidden.value.length ||
        expected.some(stem => !hidden.value.includes(stem))) conflict = true;
  }
  const candidates = branch !== null && hidden?.status === 'resolved' && !conflict ?
    hidden.value.map(stem => {
      const visibleAt = SLOTS.filter(slot => {
        const pillar = snapshot.pillars[slot];
        return pillar.status === 'resolved' && pillar.value.stem.value === stem;
      });
      return {
        stem, visibleAt,
        sourcePaths: [
          'derivedFacts.hiddenStems.month',
          ...visibleAt.map(slot => `pillars.${slot}.value.stem.value`),
        ],
      };
    }) : [];
  return {
    version: ZIPING_MONTH_COMMAND_VERSION, source: ZIPING_MONTH_COMMAND_SOURCE,
    status: conflict ? 'canonical_conflict' :
      unresolved.length ? 'prerequisites_incomplete' : 'prerequisites_observed',
    monthBranch: branch, dayStem, monthBranchTenGod: label,
    hiddenStemCandidates: candidates,
    exactYinMonthWitness: buildZipingExactYinTransparencyReview(snapshot),
    monthPeerExceptionRequiresOtherPillars: label === null ? null :
      label === '비견' || label === '겁재',
    sourceFactPaths: [
      'pillars.day.value.stem.value', 'pillars.month.value.branch.value',
      'derivedFacts.tenGods.month.branch', 'derivedFacts.hiddenStems.month',
    ],
    unresolved: conflict ? [...unresolved,'월지와 정본 지장간 소속 불일치'] : unresolved,
    researchOnly:true,monthCommandUsefulDeityEstablished:false,
    patternEstablished:false,successFailureRescueEstablished:false,
    strengthOrRootEffectEstablished:false,temporalDirectionAuthorized:false,
    mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
  };
}
