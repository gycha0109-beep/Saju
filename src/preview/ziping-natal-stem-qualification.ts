import type { CanonicalSajuSnapshot, HeavenlyStem, PillarSlot } from
  '../contracts/calculation.js';
import type { Lee2026StructuralObservation, NatalStemCombinationCandidate } from
  './lee2026-temporal-structure-observations.js';

export const ZIPING_STEM_QUALIFICATION_VERSION = 'ziping-zhenquan-witness-only-v1' as const;
export const ZIPING_STEM_QUALIFICATION_SOURCE = Object.freeze({
  school: 'ZIPING_ZHENQUAN_SHEN_XIAOZHAN' as const,
  original: 'https://www.donglishuzhai.net/chapter/3718.html',
  originalChapter: '子平真詮·論十干合而不合',
  annotated: 'https://www.ncc.com.tw/fate/paleo/bg/bg_032.htm',
  annotatedChapter: '子平真詮評註·論十干配合性情',
  passageId: 'ZIPING-05-JIA-JI-JIAN-GENG',
  sourceStatus: 'public_classical_transcriptions_not_collated_facsimile' as const,
});

const SLOTS = ['year','month','day','hour'] as const satisfies readonly PillarSlot[];
const witnessPair = (candidate:NatalStemCombinationCandidate) =>
  candidate.participants.some(p=>p.stem==='갑') &&
  candidate.participants.some(p=>p.stem==='기');

/**
 * Negative source example only: 甲 and 己 separated by 庚.
 * This classifies the explicitly documented *obstruction example*, not
 * all schools, not the strength of 通根, and not actual 合化.
 */
export type ZipingBarrierDisposition =
  | 'explicit_ajiaji_intervening_geng_obstruction'
  | 'incomplete_intervening_pillar_evidence'
  | 'no_exact_obstruction_example_observed';

export interface ZipingCandidateQualification {
  participantPillars: readonly [PillarSlot,PillarSlot];
  participantStems: readonly [HeavenlyStem,HeavenlyStem];
  disposition: ZipingBarrierDisposition;
  observedInterveningGengPillars: readonly PillarSlot[];
  /** 甲年 and 己時 is a literary distance example, not generic 合化 failure. */
  sourceDescribedJiaYearJiHourDistance: boolean;
  /** Exact original 甲–庚–己 intervening example only. */
  exactSourceNegativeConditionMatched: boolean;
  /** Fact paths needed to inspect the exact interval. */
  evidencePaths: readonly string[];
  /** Raw hidden membership only, not an effective root test. */
  rawHiddenStemMembershipStatus: 'matched'|'not_found'|'incomplete';
  rootEffectQualified: false;
  transformationQualified: false;
  fortuneOrLifeOutcomeAuthorized: false;
}
export interface ZipingNatalQualification {
  version: typeof ZIPING_STEM_QUALIFICATION_VERSION;
  source: typeof ZIPING_STEM_QUALIFICATION_SOURCE;
  scope: 'school_specific_witness_conditions_only';
  researchOnly: true;
  qualifications: readonly ZipingCandidateQualification[];
  /** This witness does not provide a converse positive 合/化 algorithm. */
  generalizedPositiveCombinationResolverAuthorized: false;
  effectiveRootResolverAuthorized: false;
  crossLayerPriorityAuthorized: false;
  T8T9InterpretationClaimAuthorized: false;
  mayPublish: false;
  maySell: false;
}

export function buildZipingNatalStemQualification(
  snapshot:CanonicalSajuSnapshot,
  structure:Lee2026StructuralObservation,
):ZipingNatalQualification {
  if (!structure.researchOnly || structure.combinationEstablishmentMethodQualified ||
      structure.rootEffectMethodQualified || structure.annualMonthlySemanticAuthority ||
      structure.natalStemCandidates.some(item=>item.transformationEstablished ||
        item.effectiveRootEstablished)) {
    throw new TypeError('Ziping witness cannot ingest promoted 合化 or 通根 results');
  }
  const qualifications=structure.natalStemCandidates.map(candidate=>{
    const [first,second]=candidate.participants;
    for (const participant of [first,second]) {
      const source=snapshot.pillars[participant.pillar];
      if (source.status!=='resolved' || source.value.stem.value!==participant.stem) {
        throw new TypeError('Ziping qualification cannot accept a forged canonical stem witness');
      }
    }
    if (candidate.interveningPillars.join('|') !==
      SLOTS.slice(SLOTS.indexOf(first.pillar)+1,SLOTS.indexOf(second.pillar)).join('|')) {
      throw new TypeError('Ziping intermediate positions must match the canonical natal order');
    }
    const intervening=candidate.interveningPillars;
    const missing=intervening.filter(slot=>snapshot.pillars[slot].status!=='resolved');
    const geng=intervening.filter(slot=>{
      const stem=snapshot.pillars[slot];
      return stem.status==='resolved' && stem.value.stem.value==='경';
    });
    const exact=witnessPair(candidate) && missing.length===0 && geng.length>0;
    const status:ZipingBarrierDisposition=exact ?
      'explicit_ajiaji_intervening_geng_obstruction' :
      witnessPair(candidate) && missing.length>0 ?
        'incomplete_intervening_pillar_evidence' : 'no_exact_obstruction_example_observed';
    const hiddenMissing=structure.hiddenStemUnavailablePillars.length>0;
    const rootStatus:ZipingCandidateQualification['rawHiddenStemMembershipStatus']=
      candidate.hiddenStemMembership.length>0 ? 'matched' :
        hiddenMissing ? 'incomplete' : 'not_found';
    return {
      participantPillars:[first.pillar,second.pillar] as const,
      participantStems:[first.stem,second.stem] as const,
      disposition:status,
      observedInterveningGengPillars:geng,
      sourceDescribedJiaYearJiHourDistance:
        first.pillar==='year' && first.stem==='갑' &&
        second.pillar==='hour' && second.stem==='기',
      exactSourceNegativeConditionMatched:exact,
      evidencePaths:[
        ...candidate.sourceFactPaths,
        ...intervening.map(slot=>'pillars.'+slot+'.value.stem.value'),
      ],
      rawHiddenStemMembershipStatus:rootStatus,
      rootEffectQualified:false as const,
      transformationQualified:false as const,
      fortuneOrLifeOutcomeAuthorized:false as const,
    };
  });
  return {
    version:ZIPING_STEM_QUALIFICATION_VERSION,
    source:ZIPING_STEM_QUALIFICATION_SOURCE,
    scope:'school_specific_witness_conditions_only',
    researchOnly:true,
    qualifications,
    generalizedPositiveCombinationResolverAuthorized:false,
    effectiveRootResolverAuthorized:false,
    crossLayerPriorityAuthorized:false,
    T8T9InterpretationClaimAuthorized:false,
    mayPublish:false,
    maySell:false,
  };
}
