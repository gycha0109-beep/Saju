import type { CanonicalSajuSnapshot } from '../contracts/calculation.js';
import type { AnnualInterpretationFacts } from '../reading/annual-interpretation-facts.js';

export const ZIPING_ANNUAL_DIRECTION_WITNESS_VERSION =
  'ziping-xingyun-source-owned-conditional-direction-v1' as const;
export const ZIPING_ANNUAL_DIRECTION_SOURCE = Object.freeze({
  original: 'https://www.dewy.cn/子平真诠/二十五、论行运',
  comparison: 'https://www.whzj1688.cn/read/zipingzhenquanpingzhu/zhangjie25',
  originalChapter: '子平真詮·論行運',
  annotation: '徐樂吾評註',
  sourceStatus: 'public_transcriptions_not_facsimile_collated',
});

/**
 * A traditional text's *direction for an exact worked condition*, not a
 * prediction that a real person's year will be good or bad.
 */
export type ZipingClassicalDirection =
  | 'stem_assists_day_master_in_original_example'
  | 'stem_combines_natal_official_in_original_example'
  | 'apparently_supportive_stem_combines_natal_resource';

export interface ZipingAnnualDirectionWitness {
  sourceCaseId: 'ZIPING-XINGYUN-DING-HAI-REN-BING-DING' |
    'ZIPING-XU-NOTE-JIA-XINYOU-WUCHEN-GUI';
  direction: ZipingClassicalDirection;
  sourceLayer: 'original' | 'xu_annotated_example';
  targetAnnualStem: string;
  natalFactPaths: readonly string[];
  annualFactPath: 'annualPillar.stem';
  conditionalExplanation: string;
  /** Direct original does not make an objectively validated outcome. */
  classicalInterpretationOnly: true;
  scientificallyValidatedEventPrediction: false;
  mayIssueT8T9Claim: false;
  mayPublish: false;
  maySell: false;
}

export interface ZipingAnnualDirectionReview {
  version: typeof ZIPING_ANNUAL_DIRECTION_WITNESS_VERSION;
  source: typeof ZIPING_ANNUAL_DIRECTION_SOURCE;
  researchOnly: true;
  observationStatus: 'matched_classical_example' |
    'natal_prerequisite_incomplete' | 'no_exact_classical_example';
  witnesses: readonly ZipingAnnualDirectionWitness[];
  unresolvedNatalSlots: readonly ('year'|'month'|'day'|'hour')[];
  missingFullNativityAndMethodChecks: true;
  generalizedDirectionAuthorized: false;
  eventsOrOutcomesAuthorized: false;
  mayIssueT8T9Claim: false;
  mayPublish: false;
  maySell: false;
}

export function buildZipingAnnualDirectionReview(
  chart: CanonicalSajuSnapshot,
  annual: AnnualInterpretationFacts,
): ZipingAnnualDirectionReview {
  const year=chart.pillars.year;
  const month=chart.pillars.month;
  const day=chart.pillars.day;
  const stem=annual.annualPillar.stem;
  const unresolvedNatalSlots=(['year','month','day','hour'] as const)
    .filter(slot=>chart.pillars[slot].status!=='resolved');
  const witnesses: ZipingAnnualDirectionWitness[]=[];
  const dingHaiRen=year.status==='resolved' && month.status==='resolved' &&
    day.status==='resolved' && year.value.stem.value==='임' &&
    month.value.branch.value==='해' && day.value.stem.value==='정';
  if (dingHaiRen && (stem==='병'||stem==='정')) {
    witnesses.push({
      sourceCaseId:'ZIPING-XINGYUN-DING-HAI-REN-BING-DING',
      sourceLayer:'original',
      direction: stem==='병'?'stem_assists_day_master_in_original_example':
        'stem_combines_natal_official_in_original_example',
      targetAnnualStem:stem,
      natalFactPaths:[
        'pillars.day.value.stem.value',
        'pillars.month.value.branch.value',
        'pillars.year.value.stem.value',
      ],
      annualFactPath:'annualPillar.stem',
      conditionalExplanation:stem==='병'?
        '『자평진전』 논행운의 丁日·亥月·壬年 예시에서 丙운은 일간을 돕는다고 설명합니다. 이 고전의 조건부 방향 비교이지 실제 연간 운세 예측은 아닙니다.':
        '『자평진전』 논행운의 丁日·亥月·壬年 예시에서 丁운은 원국 壬 정관과 합한다고 설명합니다. 이 간섭은 고전의 경계 사례이며 실제 연간 흉운 판정은 아닙니다.',
      classicalInterpretationOnly:true,scientificallyValidatedEventPrediction:false,
      mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
    });
  }
  const xuJia=year.status==='resolved' && month.status==='resolved' &&
    day.status==='resolved' && day.value.stem.value==='갑' &&
    year.value.stem.value==='무' && year.value.branch.value==='진' &&
    month.value.stem.value==='신' && month.value.branch.value==='유';
  if (xuJia && stem==='계') {
    witnesses.push({
      sourceCaseId:'ZIPING-XU-NOTE-JIA-XINYOU-WUCHEN-GUI',
      sourceLayer:'xu_annotated_example',
      direction:'apparently_supportive_stem_combines_natal_resource',
      targetAnnualStem:stem,
      natalFactPaths:[
        'pillars.day.value.stem.value','pillars.month.value.stem.value',
        'pillars.month.value.branch.value','pillars.year.value.stem.value',
        'pillars.year.value.branch.value',
      ],
      annualFactPath:'annualPillar.stem',
      conditionalExplanation:
        '서낙오의 『자평진전평주』 예시에서는 甲일간·辛酉월·戊辰년의 癸운이 원국 戊와 합하여, 겉으로 이로운 인성운이 정관을 돕지 못하는 역전 조건으로 설명됩니다. 역사적 주석 예시이며 실제 개인의 길흉·사건 예측은 아닙니다.',
      classicalInterpretationOnly:true,scientificallyValidatedEventPrediction:false,
      mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
    });
  }
  return {
    version:ZIPING_ANNUAL_DIRECTION_WITNESS_VERSION,
    source:ZIPING_ANNUAL_DIRECTION_SOURCE,
    researchOnly:true,
    observationStatus:witnesses.length?'matched_classical_example':
      unresolvedNatalSlots.some(slot=>slot!=='hour')?
        'natal_prerequisite_incomplete':'no_exact_classical_example',
    witnesses,
    unresolvedNatalSlots,
    missingFullNativityAndMethodChecks:true,
    generalizedDirectionAuthorized:false,eventsOrOutcomesAuthorized:false,
    mayIssueT8T9Claim:false,mayPublish:false,maySell:false,
  };
}
