import type { CanonicalSajuSnapshot, PillarSlot, TenGod, HeavenlyStem } from '../contracts/calculation.js';
import { deriveAnnualStemTenGod } from '../reading/annual-interpretation-facts.js';
import { buildZipingSealKillWealthChainReview, type ZipingSealKillWealthChainReview } from './ziping-seal-kill-wealth-chain.js';
import {
  R024_SEAL_PATTERN_PROPOSITIONS,
  type R024SealPatternProposition,
} from '../research/general-natal-seal-pattern-conditions.js';

export const ZIPING_SEAL_CLAUSE_REPLAY_VERSION = 'ziping-r024-seal-chengbai-literal-antecedents-v1' as const;
export const ZIPING_SEAL_CLAUSE_SOURCE = Object.freeze({
  chapter:'https://www.donglishuzhai.net/chapter/3722.html',
  governedCorpus:'src/research/general-natal-seal-pattern-conditions.ts',
  scope:'original_R024_SEAL_positive_negative_contamination_antecedents_only',
} as const);
const VISIBLE=['year','month','hour'] as const satisfies readonly PillarSlot[];
const ALL=['year','month','day','hour'] as const satisfies readonly PillarSlot[];
type TestState='observed'|'literal_transparency_absent'|'not_observed_but_other_sources_possible'|'missing'|'needs_method';
type Key='seal_month_context'|'exposed_wealth'|'wealth_encounter'|'kill_encounter'|
  'exposed_kill'|'visible_officer'|'visible_food'|
  'seal_light'|'seal_heavy'|'daymaster_strong'|
  'effective_kill_generates_seal'|'effective_wealth_destroys_seal'|
  'effective_output_leakage'|
  'officer_seal_mutual_completion';

export interface ZipingLiteralClauseOperand {
  key:Key;
  state:TestState;
  actorPillars:readonly PillarSlot[];
  evidencePaths:readonly string[];
  meaning:string;
}
export interface ZipingSealFormationClauseReplay {
  sourceId:string;
  sourcePhrase:string;
  sourceRole:R024SealPatternProposition['role'];
  /** Only literal observable necessary conditions; not a 成/敗 verdict. */
  state:'literal_required_transparency_absent'|'observable_conditions_present_effect_unresolved'|
    'observable_conditions_incomplete'|'other_necessary_conditions_not_proven';
  observedOperands:readonly ZipingLiteralClauseOperand[];
  unverifiedConditions:readonly string[];
  canAssertThisSourceClauseAsActualFormationOrFailure:false;
  ruleAuthority:'original_R024_research_only';
}
export interface ZipingSealFormationClauseReview {
  version:typeof ZIPING_SEAL_CLAUSE_REPLAY_VERSION;
  source:typeof ZIPING_SEAL_CLAUSE_SOURCE;
  snapshotId:string;
  calculationHash:string;
  monthBranch:string|null;
  monthContextTenGod:TenGod|null;
  status:'seal_context_observed'|'not_seal_month_context'|'incomplete'|'canonical_contradiction';
  clauses:readonly ZipingSealFormationClauseReplay[];
  /** Exact R049 elemental graph, independent of effective 印格/救應/行運 results. */
  structuralKillSealWealthChain:ZipingSealKillWealthChainReview;
  canonicalDaymasterHiddenMembership:readonly {
    pillar:PillarSlot; hiddenStems:readonly HeavenlyStem[];
    daymasterStemIncluded:boolean; effectiveRootEstablished:false;
  }[];
  patternEstablished:false;
  formationOrFailureEstablished:false;
  sourceClauseAsDirectFateClaimAuthorized:false;
  mayIssueT8T9Claim:false;
  mayPublish:false;
  maySell:false;
}

const CLAUSE_SPEC:readonly {
  id:string; operands:readonly Key[];
}[]=[
  {id:'light-seal-meets-kill',operands:['seal_month_context','kill_encounter','seal_light']},
  {id:'officer-and-seal-complete',operands:['seal_month_context','visible_officer','officer_seal_mutual_completion']},
  {id:'light-seal-meets-wealth',operands:['seal_month_context','wealth_encounter','seal_light']},
  {id:'strong-body-heavy-seal-exposes-kill',operands:[
    'seal_month_context','daymaster_strong','seal_heavy','exposed_kill',
  ]},
  {id:'kill-generates-seal-then-wealth-breaks-seal',operands:[
    'seal_month_context','exposed_kill','exposed_wealth',
    'effective_kill_generates_seal','effective_wealth_destroys_seal',
  ]},
  {id:'seal-output-leakage-then-wealth-exposed',operands:[
    'seal_month_context','visible_food','exposed_wealth','effective_output_leakage',
  ]},
];

export function buildZipingSealFormationClauseReview(
  snapshot:CanonicalSajuSnapshot,
):ZipingSealFormationClauseReview {
  const tenGods=snapshot.derivedFacts.tenGods;
  const monthGod=tenGods.status==='resolved' && tenGods.value.month.branch?.status==='resolved' ?
    tenGods.value.month.branch.value : null;
  const monthBranch=snapshot.pillars.month.status==='resolved'?
    snapshot.pillars.month.value.branch.value:null;
  const complete=tenGods.status==='resolved' &&
    snapshot.derivedFacts.dayMaster.status==='resolved' &&
    VISIBLE.every(slot=>snapshot.pillars[slot].status==='resolved' &&
      tenGods.value[slot].stem?.status==='resolved');
  const conflicts:string[]=[];
  const roles=new Map<TenGod,PillarSlot[]>();
  if(complete && tenGods.status==='resolved' &&
    snapshot.derivedFacts.dayMaster.status==='resolved') {
    for(const pillar of VISIBLE){
      const state=snapshot.pillars[pillar];
      const god=tenGods.value[pillar].stem;
      if(state.status!=='resolved'||god?.status!=='resolved')continue;
      const calculated=deriveAnnualStemTenGod(snapshot.derivedFacts.dayMaster.value,
        state.value.stem.value);
      if(calculated!==god.value)conflicts.push(pillar);
      if(god.value==='일간') continue;
      roles.set(god.value,[...(roles.get(god.value)??[]),pillar]);
    }
  }
  const status:ZipingSealFormationClauseReview['status']=
    conflicts.length?'canonical_contradiction':
      monthBranch===null||monthGod===null||!complete?'incomplete':
      monthGod==='정인'||monthGod==='편인'?'seal_context_observed':'not_seal_month_context';
  const sourcePaths=['pillars.month.value.branch.value','derivedFacts.tenGods.month.branch'];
  const visible=(gods:readonly TenGod[]):readonly PillarSlot[] =>
    gods.flatMap(god=>roles.get(god)??[]);
  const make=(key:Key):ZipingLiteralClauseOperand=>{
    const pathFor=(slots:readonly PillarSlot[])=>slots.flatMap(slot=>[
      'pillars.'+slot+'.value.stem.value','derivedFacts.tenGods.'+slot+'.stem',
    ]);
    const isMethod=key==='seal_light'||key==='seal_heavy'||
      key==='daymaster_strong'||key==='effective_output_leakage'||
      key==='effective_kill_generates_seal'||
      key==='effective_wealth_destroys_seal'||key==='officer_seal_mutual_completion';
    if(isMethod)return {
      key,state:'needs_method',actorPillars:[],evidencePaths:[],
      meaning:key==='seal_light'?'印輕 성립 강약 판정 미확정':
        key==='seal_heavy'?'印重 강약 판정 미확정':
        key==='daymaster_strong'?'身強 판정 미확정':
        key==='effective_output_leakage'?'食神洩氣의 실제 효과 미확정':
        key==='effective_kill_generates_seal'?'七煞生印의 실제 효과 미확정':
        key==='effective_wealth_destroys_seal'?'財去印存煞의 실제 효과 미확정':
        '官印雙全의 실제 완비/효력 미확정',
    };
    if(key==='seal_month_context')return {
      key,state:status==='seal_context_observed'?'observed':
        status==='incomplete'||status==='canonical_contradiction'?'missing':
        'not_observed_but_other_sources_possible',
      actorPillars:['month'],evidencePaths:sourcePaths,
      meaning:'월지의 정인/편인 십신 맥락(인격 성립 판정은 아님)',
    };
    const selected:keyof typeof keys=key as keyof typeof keys;
    const keys={
      exposed_wealth:['정재','편재'],wealth_encounter:['정재','편재'],
      kill_encounter:['편관'],exposed_kill:['편관'],visible_officer:['정관'],
      visible_food:['식신'],
    } as const satisfies Partial<Record<Key,readonly TenGod[]>>;
    const positions=complete?visible(keys[selected]):[];
    const literalRequired=key==='exposed_kill'||key==='exposed_wealth';
    return {
      key,state:!complete?'missing':positions.length?'observed':
        literalRequired?'literal_transparency_absent':'not_observed_but_other_sources_possible',
      actorPillars:positions,
      evidencePaths:positions.length?pathFor(positions):
        VISIBLE.flatMap(slot=>['pillars.'+slot+'.value.stem.value',
          'derivedFacts.tenGods.'+slot+'.stem']),
      meaning:key==='exposed_kill'?'七煞의 원국 천간 투출':
        key==='exposed_wealth'?'財의 원국 천간 투출':
        key==='kill_encounter'?'七煞를 만남(투간 관측만으로 범위 한정)':
        key==='wealth_encounter'?'財를 만남(투간 관측만으로 범위 한정)':
        key==='visible_officer'?'正官의 가시 투출(전체 官印雙全 효력과 별개)':
        '食神 가시 투출',
    };
  };
  const clauses=status==='seal_context_observed' ? CLAUSE_SPEC.map(spec=>{
    const registered=R024_SEAL_PATTERN_PROPOSITIONS.find(x=>x.id===spec.id);
    if(!registered||registered.executable) {
      throw new TypeError('R024 source clause not registered as research-only');
    }
    const observedOperands=spec.operands.map(make);
    const transparencyMissing=observedOperands.some(p=>
      p.state==='literal_transparency_absent');
    const inputMissing=observedOperands.some(p=>p.state==='missing');
    return {
      sourceId:'R024:'+registered.id,
      sourcePhrase:registered.sourcePhrase,
      sourceRole:registered.role,
      state:transparencyMissing?'literal_required_transparency_absent' as const :
        inputMissing?'observable_conditions_incomplete' as const:
          observedOperands.some(p=>p.state==='not_observed_but_other_sources_possible')?
            'other_necessary_conditions_not_proven' as const :
            'observable_conditions_present_effect_unresolved' as const,
      observedOperands,
      unverifiedConditions:observedOperands.filter(p=>p.state!=='observed')
        .map(p=>p.meaning),
      canAssertThisSourceClauseAsActualFormationOrFailure:false as const,
      ruleAuthority:'original_R024_research_only' as const,
    };
  }):[];
  const master=snapshot.derivedFacts.dayMaster;
  const membership=master.status==='resolved'?ALL.flatMap(pillar=>{
    const hidden=snapshot.derivedFacts.hiddenStems?.[pillar];
    if(hidden?.status!=='resolved')return [];
    return [{
      pillar,hiddenStems:hidden.value,
      daymasterStemIncluded:hidden.value.includes(master.value.value),
      effectiveRootEstablished:false as const,
    }];
  }):[];
  return {
    version:ZIPING_SEAL_CLAUSE_REPLAY_VERSION,source:ZIPING_SEAL_CLAUSE_SOURCE,
    snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,
    monthBranch,monthContextTenGod:monthGod,status,clauses,
    structuralKillSealWealthChain:buildZipingSealKillWealthChainReview(snapshot),
    canonicalDaymasterHiddenMembership:membership,
    patternEstablished:false,formationOrFailureEstablished:false,
    sourceClauseAsDirectFateClaimAuthorized:false,
    mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
  };
}
