import type {
  CanonicalSajuSnapshot, HeavenlyStem, PillarSlot,
} from '../contracts/calculation.js';
import { STEM_FIVE_COMBINATION_CONTROL_DEFINITIONS } from
  '../calculation/stem-interaction-settlement.js';
import { HIDDEN_STEM_MEMBERSHIP_SOURCE } from '../calculation/hidden-stems.js';
import type { CompositionRelation, CompositionBranch } from
  './temporal-composition-conditional-context.js';

/**
 * Evidence status is deliberately weaker than 합화/통근/합충의 우선 작용.
 * Lee (2026), printed pages 230–234, supplies qualitative *preconditions*,
 * not a universal winning interaction or a forecast.
 */
export const LEE2026_STRUCTURE_OBSERVATION_VERSION =
  'lee2026-natal-stem-and-temporal-branch-coexistence-v1' as const;
export const LEE2026_SOURCE = Object.freeze({
  id: 'LEE2026-DAEUN-FULLTEXT-P230-234',
  paper: 'docs/research/annual-lee2026-original-fulltext-conditions-2026-10-27.md',
  hiddenMembership: HIDDEN_STEM_MEMBERSHIP_SOURCE.url,
});

const SLOTS = ['year','month','day','hour'] as const satisfies readonly PillarSlot[];
type StemPosition = { pillar: PillarSlot; stem: HeavenlyStem };
export interface NatalStemCombinationCandidate {
  participants: readonly [StemPosition, StemPosition];
  /** A natal distance is only placement; it does NOT determine 遙合 strength. */
  interveningPillars: readonly PillarSlot[];
  sameStemCompetingPillars: readonly PillarSlot[];
  /** Raw canonical hidden-stem membership, NOT effective 通根 or 祿旺. */
  hiddenStemMembership: readonly {
    stemPillar: PillarSlot;
    branchPillar: PillarSlot;
    hiddenStem: HeavenlyStem;
  }[];
  sourceFactPaths: readonly string[];
  status: 'pair_observed_transformation_unresolved';
  effectiveRootEstablished: false;
  competitionEffectEstablished: false;
  distanceEffectEstablished: false;
  transformationEstablished: false;
}
export interface BranchClashCombinationOverlap {
  participant: CompositionBranch;
  clashWith: readonly CompositionBranch[];
  sixCombinationWith: readonly CompositionBranch[];
  sourceIds: readonly string[];
  /** Even dual co-occurrence cannot select a stronger relation. */
  status: 'both_structurally_observed_no_precedence';
  combinationNeutralizesClashEstablished: false;
  clashCancelsCombinationEstablished: false;
  resultOrEventEstablished: false;
}

export interface Lee2026StructuralObservation {
  version: typeof LEE2026_STRUCTURE_OBSERVATION_VERSION;
  source: typeof LEE2026_SOURCE;
  researchOnly: true;
  natalStemCandidates: readonly NatalStemCombinationCandidate[];
  /** When a natal pillar is unresolved, absence of a candidate is NOT evidence of non-formation. */
  natalUnavailablePillars: readonly PillarSlot[];
  hiddenStemUnavailablePillars: readonly PillarSlot[];
  combinationEstablishmentMethodQualified: false;
  rootEffectMethodQualified: false;
  annualMonthlySemanticAuthority: false;
}

export function buildLee2026NatalStructureObservation(
  snapshot: CanonicalSajuSnapshot,
): Lee2026StructuralObservation {
  const visible = SLOTS.flatMap(pillar => {
    const state = snapshot.pillars[pillar];
    return state.status === 'resolved' ?
      [{pillar, stem:state.value.stem.value}] : [];
  });
  const missing = SLOTS.filter(slot => snapshot.pillars[slot].status !== 'resolved');
  const hidden = snapshot.derivedFacts.hiddenStems;
  const hiddenMissing = SLOTS.filter(slot => hidden?.[slot]?.status !== 'resolved');
  const candidates: NatalStemCombinationCandidate[] = [];
  for (let i=0;i<visible.length;i++) for(let j=i+1;j<visible.length;j++) {
    const first=visible[i]!, second=visible[j]!;
    const paired=first.stem !== second.stem &&
      STEM_FIVE_COMBINATION_CONTROL_DEFINITIONS.some(def =>
      (def.pair as readonly HeavenlyStem[]).includes(first.stem) && (def.pair as readonly HeavenlyStem[]).includes(second.stem));
    if (!paired) continue;
    const roots: NatalStemCombinationCandidate['hiddenStemMembership'][number][] = [];
    for (const participant of [first,second]) {
      for (const branchPillar of SLOTS) {
        const state=hidden?.[branchPillar];
        if (state?.status==='resolved' && state.value.includes(participant.stem)) {
          roots.push({stemPillar:participant.pillar,branchPillar,hiddenStem:participant.stem});
        }
      }
    }
    const competing = visible.filter(v =>
      v.pillar !== first.pillar && v.pillar !== second.pillar &&
      (v.stem===first.stem || v.stem===second.stem) &&
      STEM_FIVE_COMBINATION_CONTROL_DEFINITIONS.some(def =>
        (def.pair as readonly HeavenlyStem[]).includes(v.stem) &&
        (def.pair as readonly HeavenlyStem[]).includes(v.stem===first.stem ? second.stem : first.stem)))
      .map(v => v.pillar);
    const p=SLOTS.indexOf(first.pillar), q=SLOTS.indexOf(second.pillar);
    candidates.push({
      participants:[first,second],
      interveningPillars:SLOTS.slice(p+1,q),
      sameStemCompetingPillars:competing,
      hiddenStemMembership:roots,
      sourceFactPaths:[
        'pillars.'+first.pillar+'.value.stem.value',
        'pillars.'+second.pillar+'.value.stem.value',
        ...roots.map(root=>'derivedFacts.hiddenStems.'+root.branchPillar),
      ],
      status:'pair_observed_transformation_unresolved',
      effectiveRootEstablished:false,
      competitionEffectEstablished:false,
      distanceEffectEstablished:false,
      transformationEstablished:false,
    });
  }
  return {
    version: LEE2026_STRUCTURE_OBSERVATION_VERSION,
    source: LEE2026_SOURCE,
    researchOnly:true,
    natalStemCandidates:candidates,
    natalUnavailablePillars:missing,
    hiddenStemUnavailablePillars:hiddenMissing,
    combinationEstablishmentMethodQualified:false,
    rootEffectMethodQualified:false,
    annualMonthlySemanticAuthority:false,
  };
}

const identity=(part: CompositionBranch) =>
  [part.layer,part.pillar??'',part.branch].join(':');

/** Same participant in BOTH clash and six-combination, no 'first/last match wins'. */
export function findLee2026BranchOverlaps(
  relations: readonly CompositionRelation[],
): readonly BranchClashCombinationOverlap[] {
  const participants = new Map<string,CompositionBranch>();
  for (const rel of relations) {
    if (!rel.structuralMatchOnly || rel.transformationEstablished ||
      rel.relativeStrengthEstablished || rel.eventPredictionAuthorized) {
      throw new TypeError('Lee2026 overlap requires source-only structural relations');
    }
    participants.set(identity(rel.left),rel.left);
    participants.set(identity(rel.right),rel.right);
  }
  const found: BranchClashCombinationOverlap[]=[];
  for (const [id,part] of participants) {
    const against=(kind: CompositionRelation['kind'])=>
      relations.filter(rel=>rel.kind===kind &&
        (identity(rel.left)===id||identity(rel.right)===id))
        .map(rel=>identity(rel.left)===id?rel.right:rel.left);
    const clashWith=against('branch_clash'), sixCombinationWith=against('branch_six_combination');
    if (!clashWith.length||!sixCombinationWith.length) continue;
    found.push({
      participant:part,clashWith,sixCombinationWith,
      sourceIds:[...new Set(relations.filter(rel=>identity(rel.left)===id||
        identity(rel.right)===id).flatMap(rel=>rel.sourceIds))].sort(),
      status:'both_structurally_observed_no_precedence',
      combinationNeutralizesClashEstablished:false,
      clashCancelsCombinationEstablished:false,
      resultOrEventEstablished:false,
    });
  }
  return found.sort((a,b)=>identity(a.participant).localeCompare(identity(b.participant)));
}
