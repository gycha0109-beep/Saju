import type {
  CanonicalSajuSnapshot, PillarSlot, TenGod,
} from '../contracts/calculation.js';
import type { AnnualInterpretationFacts } from '../reading/annual-interpretation-facts.js';
import { deriveAnnualStemTenGod } from '../reading/annual-interpretation-facts.js';
import type { MonthlyInterpretationFacts } from '../reading/monthly-interpretation-facts.js';
import { resolveDayunTemporalContext } from '../reading/dayun-temporal-context.js';
import type { TemporalCompositionContext } from './temporal-composition-conditional-context.js';
import type { ZipingMonthCommandPrerequisites } from './ziping-month-command-prerequisites.js';

export const ZIPING_RESCUE_DIRECTION_VERSION = 'ziping-source-scoped-rescue-dayun-v1' as const;
export const ZIPING_RESCUE_DIRECTION_SOURCES = Object.freeze({
  monthCommand:'https://www.donglishuzhai.net/chapter/3721.html',
  successFailureRescue:'https://www.donglishuzhai.net/chapter/3722.html',
  dayunDirection:'https://www.dewy.cn/子平真诠/二十五、论行运',
  textWitness:'public_classical_transcriptions_not_independent_predictive_validation',
});

/** Cases are selected from direct clauses, not derived by a generic Five-Element scoring table. */
export type ZipingRescueCase =
  | 'OFFICER_HURT_SEAL'
  | 'SEAL_WEALTH_ROB'
  | 'WEALTH_ROB_FOOD';
export interface ZipingRescueCandidate {
  caseId: ZipingRescueCase;
  monthContextTenGod: TenGod;
  interferingTenGod: TenGod;
  interferingPillars: readonly PillarSlot[];
  protectingTenGods: readonly TenGod[];
  protectingPillars: readonly PillarSlot[];
  /** Exact topology with at least one protector, not a final pattern result. */
  stage: 'rescue_operands_visible' | 'interference_visible_protection_unresolved';
  classicalClause: string;
  conditionalMeaning: string;
  evidencePaths: readonly string[];
  monthCommandPatternConfirmed: false;
  effectiveProtectionConfirmed: false;
  successFailureSettled: false;
}
export interface ZipingRescuePeriodReview {
  segmentId: string;
  startsAt: string;
  endsAtExclusive: string;
  dayunStatus: 'resolved' | 'unavailable';
  dayunStem: string | null;
  dayunStemTenGod: TenGod | null;
  /** Direction is named by the source for 大運, not necessarily effective in this chart. */
  dayunConditionalCases: readonly {
    caseId: ZipingRescueCase;
    direction: 'source_describes_protective_dayun_if_premises_hold' |
      'source_protective_stem_not_observed' | 'source_requires_natal_protector';
    classicalClause: string;
    factPaths: readonly string[];
    effectiveFortuneAuthorized: false;
  }[];
  annualStemTenGod: TenGod;
  monthlyStemTenGod: TenGod;
  /** Stem analogies to annual/monthly are deliberately not a valid 大運→歲/流月 transfer. */
  annualMonthlyExtensionAuthorized: false;
}
export interface ZipingRescueDirectionReview {
  version: typeof ZIPING_RESCUE_DIRECTION_VERSION;
  source: typeof ZIPING_RESCUE_DIRECTION_SOURCES;
  snapshotId: string;
  calculationHash: string;
  researchOnly: true;
  prerequisiteStatus: ZipingMonthCommandPrerequisites['status'];
  candidates: readonly ZipingRescueCandidate[];
  periods: readonly ZipingRescuePeriodReview[];
  unresolved: readonly string[];
  classicalConditionalReadingAvailable: boolean;
  nominalMonthLabelCannotEstablishPattern: true;
  monthCommandPatternConfirmed: false;
  effectiveProtectionConfirmed: false;
  allChartSuccessFailureResolved: false;
  dayunOutcomePredictionAuthorized: false;
  annualMonthlyExtensionAuthorized: false;
  mayIssueT8T9Claim: false;
  mayPublish: false;
  maySell: false;
}

const VISIBLE = ['year','month','hour'] as const satisfies readonly PillarSlot[];
const CASES: readonly {
  id: ZipingRescueCase;
  monthLabels: readonly TenGod[];
  attacker: readonly TenGod[];
  protector: readonly TenGod[];
  rescueClause: string;
  periodClause: string | null;
  conditionalMeaning: string;
}[] = [
  {
    id:'OFFICER_HURT_SEAL',monthLabels:['정관'],attacker:['상관'],
    protector:['정인','편인'],
    rescueClause:'官逢傷，而透印以解之',
    periodClause:'官用印以制傷，而運助印',
    conditionalMeaning:'정관 월지 맥락에 상관이 드러나고 인성이 투출하면, 고전은 인성이 상관의 손상을 제어하는 구응 경로를 설명합니다.',
  },
  {
    id:'SEAL_WEALTH_ROB',monthLabels:['정인','편인'],
    attacker:['정재','편재'],protector:['겁재'],
    rescueClause:'印逢財，而劫財以解之',
    periodClause:'印帶財以爲忌，而運劫財',
    conditionalMeaning:'인성 월지 맥락에 재성이 나타날 때 고전은 겁재가 인성을 보호하는 대응 경로를 설명합니다.',
  },
  {
    id:'WEALTH_ROB_FOOD',monthLabels:['정재','편재'],
    attacker:['겁재'],protector:['식신'],
    rescueClause:'財逢劫，而透食以化之',
    periodClause:null,
    conditionalMeaning:'재성 월지 맥락에 겁재가 나타날 때 고전은 식신의 투출을 대응 경로로 설명합니다. 운의 방향은 별도 판단이 필요합니다.',
  },
];

function localToMs(value:string):number {
  const parsed=Date.parse(value + ':00+09:00');
  if (!Number.isFinite(parsed)) throw new TypeError('Invalid canonical Dayun interval');
  return parsed;
}

export function buildZipingRescueDirectionReview(
  snapshot:CanonicalSajuSnapshot,
  month:ZipingMonthCommandPrerequisites,
  annual:AnnualInterpretationFacts,
  monthly:MonthlyInterpretationFacts,
  composition:TemporalCompositionContext,
):ZipingRescueDirectionReview {
  if (!month.researchOnly || month.patternEstablished ||
      month.monthCommandUsefulDeityEstablished || month.successFailureRescueEstablished ||
      composition.scope !== 'research_structural_conditions_only' ||
      composition.snapshotId!==snapshot.snapshotId ||
      composition.calculationHash!==snapshot.calculationHash ||
      composition.targetYear!==annual.targetYear ||
      composition.targetYear!==monthly.targetYear ||
      composition.targetMonth!==monthly.targetMonth ||
      composition.interpretationAuthorityGranted ||
      month.monthBranch!==(snapshot.pillars.month.status==='resolved'?
        snapshot.pillars.month.value.branch.value:null) ||
      month.dayStem!==(snapshot.pillars.day.status==='resolved'?
        snapshot.pillars.day.value.stem.value:null) ||
      month.monthBranchTenGod!==(snapshot.derivedFacts.tenGods.status==='resolved' &&
        snapshot.derivedFacts.tenGods.value.month.branch?.status==='resolved'?
        snapshot.derivedFacts.tenGods.value.month.branch.value:null) ||
      annual.targetYear!==monthly.targetYear) {
    throw new TypeError('Ziping source direction requires same-chart canonical research inputs');
  }

  const tenGods=snapshot.derivedFacts.tenGods;
  const day=snapshot.pillars.day;
  const candidates:ZipingRescueCandidate[]=[];
  const unresolved:string[]=[];
  const ready=month.status==='prerequisites_observed' &&
    tenGods.status==='resolved' && day.status==='resolved' &&
    VISIBLE.every(slot=>snapshot.pillars[slot].status==='resolved' &&
      tenGods.value[slot].stem?.status==='resolved');
  if(!ready) unresolved.push('월령 또는 가시 천간·십신의 정본 증거 불충분');
  if (month.status==='canonical_conflict') unresolved.push('정본 월지·지장간 충돌');

  if(ready && tenGods.status==='resolved') {
    const byGod=new Map<TenGod,PillarSlot[]>();
    for(const slot of VISIBLE){
      const state=tenGods.value[slot].stem;
      if(state?.status!=='resolved'||state.value==='일간') continue;
      // The T0 ten-god label must belong to the same resolved stem, not an unbound report.
      const locations=byGod.get(state.value)??[];
      locations.push(slot);byGod.set(state.value,locations);
    }
    for(const spec of CASES){
      if(!spec.monthLabels.includes(month.monthBranchTenGod!)) continue;
      const interfering=spec.attacker.flatMap(god=>byGod.get(god)??[]);
      if(!interfering.length) continue;
      const protectors=spec.protector.flatMap(god=>byGod.get(god)??[]);
      candidates.push({
        caseId:spec.id,monthContextTenGod:month.monthBranchTenGod!,
        interferingTenGod:spec.attacker[0]!,
        interferingPillars:interfering,
        protectingTenGods:spec.protector,
        protectingPillars:protectors,
        stage:protectors.length?'rescue_operands_visible':'interference_visible_protection_unresolved',
        classicalClause:spec.rescueClause,
        conditionalMeaning:spec.conditionalMeaning,
        evidencePaths:[
          'pillars.month.value.branch.value','derivedFacts.tenGods.month.branch',
          ...[...new Set([...interfering,...protectors])].flatMap(slot=>[
            'pillars.'+slot+'.value.stem.value',
            'derivedFacts.tenGods.'+slot+'.stem',
          ]),
        ],
        monthCommandPatternConfirmed:false,
        effectiveProtectionConfirmed:false,successFailureSettled:false,
      });
    }
  }

  const dayun=resolveDayunTemporalContext(snapshot,annual.targetYear);
  if(dayun.status==='unavailable') unresolved.push('정본 대운 구간 미확정: '+dayun.reasonCode);
  if(composition.slices.some(slice=>slice.dayunContextId !==
      (dayun.status==='resolved'?dayun.contextId:null))) {
    throw new TypeError('ZiPing Dayun resolver context must match existing R153 slices');
  }
  const periods=composition.slices.map(slice=>{
    const from=Date.parse(slice.startsAt), to=Date.parse(slice.endsAtExclusive);
    const active=dayun.status==='resolved'?dayun.segments.find(p=>
      localToMs(p.startLocalDateTime)<=from &&
      to<=localToMs(p.endExclusiveLocalDateTime)):undefined;
    if((active!==undefined)!==(slice.dayunStatus==='resolved') ||
       (active?.pillar.branch.value??null)!==slice.dayunBranch){
      throw new TypeError('ZiPing dayun branch must match preexisting temporal composition');
    }
    const god=active && snapshot.derivedFacts.dayMaster.status==='resolved' ?
      deriveAnnualStemTenGod(snapshot.derivedFacts.dayMaster.value,
        active.pillar.stem.value):null;
    const phase=monthly.segments.find(item=>item.segmentId===slice.segmentId);
    if(!phase||Date.parse(phase.startsAt)>from||Date.parse(phase.endsAt)<to){
      throw new TypeError('ZiPing month interval differs from canonical calculation');
    }
    return {
      segmentId:slice.segmentId,startsAt:slice.startsAt,
      endsAtExclusive:slice.endsAtExclusive,
      dayunStatus:slice.dayunStatus,dayunStem:active?.pillar.stem.value??null,
      dayunStemTenGod:god,annualStemTenGod:annual.annualStemTenGod,
      monthlyStemTenGod:phase.monthlyStemTenGod,
      dayunConditionalCases:candidates.filter(c=>c.caseId!=='WEALTH_ROB_FOOD').map(c=>{
        const spec=CASES.find(s=>s.id===c.caseId)!;
        const matching=god!==null && spec.protector.includes(god);
        return {
          caseId:c.caseId,
          // 印帶財以為忌，而運劫財 supplies the protector in 大運 itself;
          // 官用印以制傷，而運助印 assumes an already-used natal 印.
          direction:matching && (c.caseId==='SEAL_WEALTH_ROB' || c.protectingPillars.length>0) ?
            'source_describes_protective_dayun_if_premises_hold' as const :
            matching?'source_requires_natal_protector' as const :
              'source_protective_stem_not_observed' as const,
          classicalClause:spec.periodClause!,
          factPaths:[
            ...c.evidencePaths,'luckCycle.value.pillars',
            'derivedFacts.dayMaster.value',
          ],
          effectiveFortuneAuthorized:false as const,
        };
      }),
      annualMonthlyExtensionAuthorized:false as const,
    };
  });
  return {
    version:ZIPING_RESCUE_DIRECTION_VERSION,source:ZIPING_RESCUE_DIRECTION_SOURCES,
    snapshotId:snapshot.snapshotId,calculationHash:snapshot.calculationHash,
    researchOnly:true,prerequisiteStatus:month.status,candidates,periods,unresolved,
    classicalConditionalReadingAvailable:candidates.some(c=>c.protectingPillars.length>0),
    nominalMonthLabelCannotEstablishPattern:true,
    monthCommandPatternConfirmed:false,effectiveProtectionConfirmed:false,
    allChartSuccessFailureResolved:false,dayunOutcomePredictionAuthorized:false,
    annualMonthlyExtensionAuthorized:false,mayIssueT8T9Claim:false,
    mayPublish:false,maySell:false,
  };
}
