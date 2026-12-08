import { getHeavenlyStemElement } from 'manseryeok';
import type {
  CanonicalSajuSnapshot, FiveElement, HeavenlyStem, PillarSlot, TenGod,
} from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { deriveAnnualStemTenGod } from '../reading/annual-interpretation-facts.js';
import {
  R049_SEAL_KILL_VARIANTS, R049_AUTHORITY,
} from '../research/general-natal-seal-kill-relation-variants.js';

/**
 * The quoted R024/R049 double relation contains a competition:
 * 透煞以生印，而又透財，以去印存煞.
 * We decide the exact *elemental topology* (not who wins), using
 * the canonical month-hidden membership WITHOUT falsely promoting it
 * to a transparent 印, a strong root, or effective 格局.
 */
export const ZIPING_SEAL_KILL_WEALTH_CHAIN_VERSION =
  'ziping-r024-r049-three-direction-structural-replay-v1' as const;
export const ZIPING_SEAL_KILL_WEALTH_SOURCES = Object.freeze({
  successFailureRescue: 'https://donglishuzhai.net/chapter/3722.html',
  sealSpecific: 'https://donglishuzhai.net/chapter/3748.html',
  sealDayun: 'https://donglishuzhai.net/chapter/3749.html',
  pureMixed: 'https://donglishuzhai.net/chapter/3724.html',
  localCorpus: 'R049:kill-generates-seal-wealth-removes-seal',
  exactClause: '透煞以生印，而又透財，以去印存煞',
  /** Source explicitly mentions two directions; 財生煞 is canonical 五行 topology. */
  thirdDirectionAuthority: 'canonical_five_element_structure_not_source_effect',
} as const);

const VISIBLE = ['year','month','hour'] as const satisfies readonly PillarSlot[];
const GENERATES: Readonly<Record<FiveElement, FiveElement>> = {
  목:'화',화:'토',토:'금',금:'수',수:'목',
};
const CONTROLS: Readonly<Record<FiveElement, FiveElement>> = {
  목:'토',화:'금',토:'수',금:'목',수:'화',
};

interface Actor {
  pillar: PillarSlot;
  stem: HeavenlyStem;
  tenGod: TenGod;
  element: FiveElement;
  evidencePaths: readonly string[];
}
export interface ZipingSealKillWealthElementRelation {
  relation:
    | 'kill_generates_month_hidden_seal'
    | 'wealth_controls_month_hidden_seal'
    | 'wealth_generates_visible_kill';
  from: {pillar: PillarSlot; stem: HeavenlyStem; tenGod: TenGod; element: FiveElement};
  to: {
    pillar: PillarSlot; stem: HeavenlyStem; tenGod: TenGod; element: FiveElement;
    hiddenMembershipOnly: boolean;
  };
  sourceFactPaths: readonly string[];
  originalSourceScope: 'r024_r049_clause' | 'canonical_five_element_only';
  effectiveActionEstablished: false;
}

export interface ZipingSealKillWealthChainReview {
  version: typeof ZIPING_SEAL_KILL_WEALTH_CHAIN_VERSION;
  source: typeof ZIPING_SEAL_KILL_WEALTH_SOURCES;
  snapshotId:string;
  calculationHash:string;
  status:
    | 'literal_three_direction_topology_observed'
    | 'required_kill_stem_not_exposed'
    | 'required_wealth_stem_not_exposed'
    | 'both_required_stems_not_exposed'
    | 'not_seal_month_context'
    | 'canonical_input_incomplete'
    | 'canonical_source_conflict';
  killActors:readonly Actor[];
  wealthActors:readonly Actor[];
  monthHiddenSealActors:readonly {
    pillar:'month';stem:HeavenlyStem;tenGod:'정인'|'편인';
    element:FiveElement; effectiveMonthCommandOrRootEstablished:false;
  }[];
  relations:readonly ZipingSealKillWealthElementRelation[];
  exposedKillNecessaryConditionSatisfied:boolean;
  exposedWealthNecessaryConditionSatisfied:boolean;
  sourceAntecedentVisibleCorrespondenceEstablished:boolean;
  /** Non-match excludes only this literal 透煞...透財 clause. */
  literalClauseRouteExcludedByMissingVisibleStem:boolean;
  opposingElementDirectionsSimultaneouslyObserved:boolean;
  actualGenerationOrDestructionEffectEstablished:false;
  actualSealPatternOrSuccessFailureEstablished:false;
  canonicalRootStrengthEstablished:false;
  annualMonthlyFortuneAuthorized:false;
  mayIssueT8T9Claim:false;
  mayPublish:false;
  maySell:false;
}

function actor(snapshot:CanonicalSajuSnapshot,slot:PillarSlot):Actor {
  const state=snapshot.pillars[slot];
  const god=snapshot.derivedFacts.tenGods;
  if(state.status!=='resolved'||god.status!=='resolved'||
    god.value[slot].stem?.status!=='resolved'||god.value[slot].stem.value==='일간'){
    throw new TypeError('ZiPing relation actor needs a resolved original stem and ten-god');
  }
  const stem=state.value.stem.value;
  const expected=deriveAnnualStemTenGod(snapshot.derivedFacts.dayMaster.status==='resolved'?
    snapshot.derivedFacts.dayMaster.value: (()=>{throw new TypeError('Missing day master');})(),
    stem);
  if(god.value[slot].stem.value!==expected ||
    state.value.stem.element!==getHeavenlyStemElement(stem)){
    throw new TypeError('ZiPing visible actor contradicts canonical stem/ten-god/element');
  }
  return {
    pillar:slot,stem,tenGod:expected,element:state.value.stem.element,
    evidencePaths:[
      'pillars.'+slot+'.value.stem.value',
      'pillars.'+slot+'.value.stem.element',
      'derivedFacts.tenGods.'+slot+'.stem',
    ],
  };
}

function edge(
  relation:ZipingSealKillWealthElementRelation['relation'],
  from:Actor,
  to:{pillar:PillarSlot;stem:HeavenlyStem;tenGod:TenGod;element:FiveElement},
  hiddenMembershipOnly:boolean,
):ZipingSealKillWealthElementRelation {
  const controlled=relation==='wealth_controls_month_hidden_seal';
  const direction=controlled?CONTROLS[from.element]:GENERATES[from.element];
  if(direction!==to.element){
    throw new TypeError('ZiPing relation is not a true directional canonical Five-Element edge');
  }
  return {
    relation,
    from:{pillar:from.pillar,stem:from.stem,tenGod:from.tenGod,element:from.element},
    to:{...to,hiddenMembershipOnly},
    sourceFactPaths:[
      ...from.evidencePaths,
      ...(hiddenMembershipOnly?
        ['derivedFacts.hiddenStems.month','derivedFacts.dayMaster']:
        ['pillars.'+to.pillar+'.value.stem.value',
          'derivedFacts.tenGods.'+to.pillar+'.stem']),
    ],
    originalSourceScope:relation==='wealth_generates_visible_kill'?
      'canonical_five_element_only':'r024_r049_clause',
    effectiveActionEstablished:false,
  };
}

export function buildZipingSealKillWealthChainReview(
  snapshot:CanonicalSajuSnapshot,
):ZipingSealKillWealthChainReview {
  const original=R049_SEAL_KILL_VARIANTS.find(
    entry=>entry.id==='kill-generates-seal-wealth-removes-seal');
  if(original?.sourcePhrase!==ZIPING_SEAL_KILL_WEALTH_SOURCES.exactClause ||
    original.executable!==false || R049_AUTHORITY.executableRelationResolverAuthorized ||
    R049_AUTHORITY.productionAuthorityPromoted){
    throw new TypeError('Missing unchanged R049 direct source or its research-only authority');
  }
  const month=snapshot.pillars.month;
  const gods=snapshot.derivedFacts.tenGods;
  const dayMaster=snapshot.derivedFacts.dayMaster;
  const monthGod=gods.status==='resolved'&&gods.value.month.branch?.status==='resolved'?
    gods.value.month.branch.value:null;
  const monthHidden=snapshot.derivedFacts.hiddenStems?.month;
  const complete=month.status==='resolved'&&dayMaster.status==='resolved'&&
    monthHidden?.status==='resolved'&&monthGod!==null&&
    VISIBLE.every(slot=>snapshot.pillars[slot].status==='resolved'&&
      gods.status==='resolved'&&gods.value[slot].stem?.status==='resolved');
  const conflict=month.status==='resolved'&&monthHidden?.status==='resolved'&&
    (monthHidden.value.length!==getHiddenStemMembership(month.value.branch.value).length||
      getHiddenStemMembership(month.value.branch.value).some(stem=>!monthHidden.value.includes(stem)));
  const visibleContradiction=complete && dayMaster.status==='resolved' &&
    gods.status==='resolved' && VISIBLE.some(slot=>{
      const state=snapshot.pillars[slot];
      const god=gods.value[slot].stem;
      return state.status!=='resolved' || god?.status!=='resolved' ||
        god.value==='일간' ||
        deriveAnnualStemTenGod(dayMaster.value,state.value.stem.value)!==god.value ||
        getHeavenlyStemElement(state.value.stem.value)!==state.value.stem.element;
    });
  const baseStatus=conflict||visibleContradiction?'canonical_source_conflict' as const:
    !complete?'canonical_input_incomplete' as const:
      monthGod!=='정인'&&monthGod!=='편인'?'not_seal_month_context' as const:null;
  let killers:Actor[]=[];
  let wealth:Actor[]=[];
  let seals:ZipingSealKillWealthChainReview['monthHiddenSealActors'][number][]=[];
  if(baseStatus===null) {
    const actors=VISIBLE.map(slot=>actor(snapshot,slot));
    killers=actors.filter(x=>x.tenGod==='편관');
    wealth=actors.filter(x=>x.tenGod==='정재'||x.tenGod==='편재');
    if(monthHidden?.status==='resolved'&&dayMaster.status==='resolved'){
      seals=monthHidden.value.flatMap(stem=>{
        const god=deriveAnnualStemTenGod(dayMaster.value,stem);
        return god==='정인'||god==='편인'?[{
          pillar:'month' as const,stem,tenGod:god,
          element:getHeavenlyStemElement(stem),
          effectiveMonthCommandOrRootEstablished:false as const,
        }]:[];
      });
    }
  }
  // The source's 月令-印 fact and month-hidden membership MUST agree.
  if(baseStatus===null&&!seals.length){
    throw new TypeError('ZiPing R024 month seal context has no canonical hidden-seal member');
  }
  const edges:ZipingSealKillWealthElementRelation[]=[];
  for(const killer of killers)for(const seal of seals){
    edges.push(edge('kill_generates_month_hidden_seal',killer,seal,true));
  }
  for(const money of wealth)for(const seal of seals){
    edges.push(edge('wealth_controls_month_hidden_seal',money,seal,true));
  }
  for(const money of wealth)for(const killer of killers){
    edges.push(edge('wealth_generates_visible_kill',money,killer,false));
  }
  const status:ZipingSealKillWealthChainReview['status']=baseStatus??
    (!killers.length&&!wealth.length?'both_required_stems_not_exposed':
      !killers.length?'required_kill_stem_not_exposed':
        !wealth.length?'required_wealth_stem_not_exposed':
          'literal_three_direction_topology_observed');
  const correspondence=status==='literal_three_direction_topology_observed' &&
    edges.some(e=>e.relation==='kill_generates_month_hidden_seal')&&
    edges.some(e=>e.relation==='wealth_controls_month_hidden_seal')&&
    edges.some(e=>e.relation==='wealth_generates_visible_kill');
  return {
    version:ZIPING_SEAL_KILL_WEALTH_CHAIN_VERSION,
    source:ZIPING_SEAL_KILL_WEALTH_SOURCES,
    snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,
    status,killActors:killers,wealthActors:wealth,
    monthHiddenSealActors:seals,relations:edges,
    exposedKillNecessaryConditionSatisfied:killers.length>0,
    exposedWealthNecessaryConditionSatisfied:wealth.length>0,
    sourceAntecedentVisibleCorrespondenceEstablished:correspondence,
    literalClauseRouteExcludedByMissingVisibleStem:
      status==='required_kill_stem_not_exposed'||
      status==='required_wealth_stem_not_exposed'||
      status==='both_required_stems_not_exposed',
    opposingElementDirectionsSimultaneouslyObserved:correspondence,
    actualGenerationOrDestructionEffectEstablished:false,
    actualSealPatternOrSuccessFailureEstablished:false,
    canonicalRootStrengthEstablished:false,annualMonthlyFortuneAuthorized:false,
    mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
  };
}
