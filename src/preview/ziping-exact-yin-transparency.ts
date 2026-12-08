import type { CanonicalSajuSnapshot, PillarSlot } from '../contracts/calculation.js';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import {
  GENERAL_NATAL_GEJU_MONTH_ORDER_HIDDEN_STEM_SELECTION_ADMISSION_SOURCE_REFERENCES,
} from '../research/general-natal-geju-month-order-hidden-stem-selection-admission-review.js';

/**
 * 沈/徐's exact 寅 wording (甲爲本主; 不透甲而透丙, 丙可作主).
 * This is an executable source antecedent, not a month Qi-duration selector,
 * universal Gyeokguk predicate, effective Yongshin or fate conclusion.
 */
export const ZIPING_EXACT_YIN_SELECTION_VERSION = 'ziping-exact-yin-transparency-source-antecedent-v1' as const;
const source=GENERAL_NATAL_GEJU_MONTH_ORDER_HIDDEN_STEM_SELECTION_ADMISSION_SOURCE_REFERENCES;
const VISIBLE=['year','month','hour'] as const satisfies readonly PillarSlot[];

export interface ZipingExactYinTransparencyReview {
  version:typeof ZIPING_EXACT_YIN_SELECTION_VERSION;
  sources: {
    primaryId:typeof source.yinPrimaryRole.sourceId;
    substitutionId:typeof source.yinTransparencySubstitution.sourceId;
    primaryAnchor:typeof source.yinPrimaryRole.locator.anchor;
    substitutionAnchor:typeof source.yinTransparencySubstitution.locator.anchor;
  };
  scope:'original_yin_month_only';
  status:
    'not_yin_month'|'canonical_input_incomplete'|'canonical_hidden_conflict'|
    'jia_primary_transparent'|'bing_substitution_antecedent_matched'|
    'source_example_not_reproduced';
  observedVisibleJiaPillars:readonly PillarSlot[];
  observedVisibleBingPillars:readonly PillarSlot[];
  canonicalMonthHiddenMembershipContainsJiaAndBing:boolean;
  /** 甲 primary is a source-specific statement, not an established personal pattern. */
  sourcePrimaryJiaRoleObserved:boolean;
  /** Only a literal source replay (no 甲 투, yes 丙 투). */
  exactBingSubstitutionAntecedentMatched:boolean;
  observedActor:'갑'|'병'|null;
  evidencePaths:readonly string[];
  unresolved:readonly string[];
  researchOnly:true;
  hiddenStorageOrderAsQiStrength:false;
  generalizedMonthSelectorAuthorized:false;
  actualYongshinEstablished:false;
  natalPatternEstablished:false;
  effectiveMonthlyQiSelectionEstablished:false;
  mayIssueT8T9Claim:false;
  mayPublish:false;
  maySell:false;
}

export function buildZipingExactYinTransparencyReview(
  snapshot:CanonicalSajuSnapshot,
):ZipingExactYinTransparencyReview {
  const branch=snapshot.pillars.month.status==='resolved'?
    snapshot.pillars.month.value.branch.value:null;
  const hidden=snapshot.derivedFacts.hiddenStems?.month;
  const hasHidden=hidden?.status==='resolved' &&
    hidden.value.includes('갑') && hidden.value.includes('병');
  const hiddenConflict=branch==='인' && hidden?.status==='resolved' &&
    (hidden.value.length!==getHiddenStemMembership('인').length ||
      getHiddenStemMembership('인').some(s=>!hidden.value.includes(s)));
  const visibleJia=VISIBLE.filter(p=>{
    const state=snapshot.pillars[p];
    return state.status==='resolved' && state.value.stem.value==='갑';
  });
  const visibleBing=VISIBLE.filter(p=>{
    const state=snapshot.pillars[p];
    return state.status==='resolved' && state.value.stem.value==='병';
  });
  const missing=(branch==='인' && (
    snapshot.pillars.day.status!=='resolved' ||
    VISIBLE.some(p=>snapshot.pillars[p].status!=='resolved') ||
    hidden?.status!=='resolved'));
  const ready=branch==='인'&&!hiddenConflict&&!missing&&hasHidden;
  const match=ready&&!visibleJia.length&&visibleBing.length>0;
  const status:ZipingExactYinTransparencyReview['status']=
    branch===null?'canonical_input_incomplete':
      branch!=='인'?'not_yin_month':
        hiddenConflict?'canonical_hidden_conflict':
          !ready?'canonical_input_incomplete':
            visibleJia.length?'jia_primary_transparent':
              match?'bing_substitution_antecedent_matched':
                'source_example_not_reproduced';
  return {
    version:ZIPING_EXACT_YIN_SELECTION_VERSION,
    sources:{
      primaryId:source.yinPrimaryRole.sourceId,
      substitutionId:source.yinTransparencySubstitution.sourceId,
      primaryAnchor:source.yinPrimaryRole.locator.anchor,
      substitutionAnchor:source.yinTransparencySubstitution.locator.anchor,
    },
    scope:'original_yin_month_only',status,
    observedVisibleJiaPillars:visibleJia,
    observedVisibleBingPillars:visibleBing,
    canonicalMonthHiddenMembershipContainsJiaAndBing:hasHidden,
    sourcePrimaryJiaRoleObserved:ready,
    exactBingSubstitutionAntecedentMatched:match,
    observedActor:ready && visibleJia.length?'갑':match?'병':null,
    evidencePaths:[
      'pillars.month.value.branch.value','pillars.day.value.stem.value',
      'derivedFacts.hiddenStems.month',
      ...VISIBLE.map(p=>'pillars.'+p+'.value.stem.value'),
    ],
    unresolved:[
      ...(hiddenConflict?['寅 월지 지장간 정본 충돌']:[]),
      ...(missing?['모든 가시 천간·일간·월지 지장간 미확정']:[]),
      ...(ready?[
        '月令本主 甲 또는 조건부 丙作主의 실제 격국 성립·우선순위 미확정',
        '다른 간지 관계·월령 세력·투출 효력·成敗救應 미확정',
      ]:[]),
    ],
    researchOnly:true,hiddenStorageOrderAsQiStrength:false,
    generalizedMonthSelectorAuthorized:false,actualYongshinEstablished:false,
    natalPatternEstablished:false,effectiveMonthlyQiSelectionEstablished:false,
    mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
  };
}
