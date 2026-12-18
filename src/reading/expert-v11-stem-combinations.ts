import type { CanonicalSajuSnapshot, PillarSlot, PillarFact, HeavenlyStem, EarthlyBranch } from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { deriveStructuralRelationCandidates } from '../calculation/structural-relations.js';
import { deriveStemFiveCombinationJudgments, deriveTemporalStemFiveCombinationChanges, stemFiveCombinationJudgmentMetadata, type StemFiveCombinationPosition } from '../calculation/stem-five-combination-judgment.js';
import type { PreparedExpertReading } from './expert-reading-registry.js';
import type { FlowFrame } from './expert-temporal-flow-series.js';
import { reviewExpertPromotionAndBusinessExpansion } from './expert-promotion-business-expansion.js';

const slots = ['year','month','day','hour'] as const;
const stems: readonly HeavenlyStem[] = ['갑','을','병','정','무','기','경','신','임','계'];
const branches: readonly EarthlyBranch[] = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
const same = (a: readonly string[], b: readonly string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

export function assessV11NatalStemCombinations(snapshot: CanonicalSajuSnapshot) {
  const missing = () => ({status:'withheld' as const, reason:'missing_or_inconsistent_canonical_facts', judgments:[], positions:[], snapshotId:snapshot.snapshotId});
  const pillars = {} as Record<PillarSlot,PillarFact>;
  const hidden = {} as Record<PillarSlot,readonly HeavenlyStem[]>;
  for (const slot of slots) {
    const p = snapshot.pillars[slot], h = snapshot.derivedFacts.hiddenStems?.[slot];
    if (p.status !== 'resolved' || h?.status !== 'resolved' || !same(h.value,getHiddenStemMembership(p.value.branch.value))) return missing();
    pillars[slot] = p.value;
    hidden[slot] = h.value;
  }
  const relations = snapshot.derivedFacts.structuralRelations, dm = snapshot.derivedFacts.dayMaster;
  if (relations?.status !== 'resolved' || dm.status !== 'resolved' || dm.value.value !== pillars.day.stem.value) return missing();
  const expected = deriveStructuralRelationCandidates(pillars);
  if (!same(expected.map(r=>JSON.stringify(r)),relations.value.map(r=>JSON.stringify(r)))) return missing();
  const positions: StemFiveCombinationPosition[] = slots.map(slot=>({
    positionId:'natal:'+slot+':'+pillars[slot].stem.value+pillars[slot].branch.value,
    layer:'natal',pillar:slot,stem:pillars[slot].stem.value,branch:pillars[slot].branch.value,hiddenStems:[...hidden[slot]],
    sourceFactRefs:['pillars.'+slot,'derivedFacts.hiddenStems.'+slot],
  }));
  const judgments=deriveStemFiveCombinationJudgments({pillars,hiddenStems:hidden,structuralRelations:relations.value,dayMaster:dm.value.value});
  return {status:'resolved' as const, snapshotId:snapshot.snapshotId, calculationHash:snapshot.calculationHash, judgments,positions,metadata:stemFiveCombinationJudgmentMetadata};
}

export function reviewV11StemCombinations(prepared: PreparedExpertReading) {
  const {snapshot,assessment,chronology}=prepared.person;
  const natal=assessV11NatalStemCombinations(snapshot);
  const frames=(frame:FlowFrame)=>{
    const unavailable=()=>({frameId:frame.id,status:'withheld' as const,reason:'missing_or_inconsistent_temporal_facts'});
    if(natal.status!=='resolved'||!frame.eligible||frame.start>=frame.endExclusive||!frame.layers.length||frame.layers.some(l=>l.start>frame.start||l.endExclusive<frame.endExclusive))return unavailable();
    const claim=prepared.context.evidenceCatalog.find(c=>c.claimId===frame.finalClaimId&&c.snapshotId===snapshot.snapshotId&&c.state==='active');
    const evidence=prepared.context.evidenceIndex.find(e=>e.claimId===frame.finalClaimId);
    if(!claim||!evidence||!same(claim.factRefs,evidence.factRefs)||!same(claim.sourceRefs,evidence.sourceRefs))return unavailable();
    const temporalPositions:StemFiveCombinationPosition[]=[];
    for(const l of frame.layers){
      const stem=stems.find(s=>s===l.pillar[0]),branch=branches.find(b=>b===l.pillar[1]);
      if(!stem||!branch||l.pillar.length!==2)return unavailable();
      temporalPositions.push({positionId:l.occurrenceKey,layer:l.kind,pillar:'year',stem,branch,hiddenStems:getHiddenStemMembership(branch),sourceFactRefs:claim.factRefs});
    }
    if(new Set(temporalPositions.map(p=>p.positionId)).size!==temporalPositions.length)return unavailable();
    return {frameId:frame.id,start:frame.start,endExclusive:frame.endExclusive,claimId:claim.claimId, ...deriveTemporalStemFiveCombinationChanges({natalPositions:natal.positions,temporalPositions,baseJudgments:natal.judgments})};
  };
  const scenarios=assessment.scenarios.map(s=>{
    const time=chronology?.scenarios.find(c=>c.natalClaimId===s.integratedYongshin.claim.claimId);
    return {scenarioRef:s.scenarioRef,natalClaimId:s.integratedYongshin.claim.claimId,independent:(time?.parentFrames??[]).filter(f=>f.layers.length===1).map(frames),combined:(time?.frames??[]).map(frames)};
  });
  return {natal,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}

export function reviewV11StemAndCompound(prepared: PreparedExpertReading) {
  const stemReview = reviewV11StemCombinations(prepared);
  const previous = reviewExpertPromotionAndBusinessExpansion(prepared);
  const links = previous.sharedCompoundReview.scenarios.flatMap(s=>s.candidates.flatMap(c=>c.nodes.flatMap(node=>{
    const matches = stemReview.natal.judgments.filter(j=>j.participants.some(p=>node.key===p.pillar+':stem:'+p.stem));
    return matches.map(j=>({scenarioRef:s.scenarioRef,chainId:c.id,nodeId:node.id,nodeKey:node.key,judgmentId:j.judgmentId,formation:j.formation.state,transformation:j.transformation.status,removal:j.binding.combinationRemoval,previousConnection:c.connection,previousCapacity:c.capacity,upstreamClaimIds:c.claimIds,factRefs:j.factRefs,sourceIds:j.sourceIds,capacityChangeAuthorized:false as const}));
  })));
  return {stemReview,previous,links,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
