import { createHash } from 'node:crypto';

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value === null || typeof value !== 'object') return value;
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(record).sort().filter((key) => record[key] !== undefined)
      .map((key) => [key, canonicalize(record[key])]),
  );
}

export const STEM_FIVE_COMBINATION_SOURCE_VERSION = 'myeongha-stem-five-combination-sources-v1' as const;

export interface StemFiveCombinationSource {
  sourceId: string;
  work: string;
  section: string;
  witness: string;
  layer: 'original_text' | 'later_commentary' | 'transcription';
  locator: string;
  ruleScope: readonly string[];
  limitation: string;
}

export const STEM_FIVE_COMBINATION_SOURCES: readonly StemFiveCombinationSource[] = Object.freeze([
  {
    sourceId: 'ZIPING_ZHENQUAN_VOL1_CH4_PAIR_AND_FUNCTION',
    work: '子平真詮',
    section: '卷一 四、論十干配合性情',
    witness: '秘本子平真詮 online transcription; editorial corrections are explicitly marked',
    layer: 'original_text',
    locator: 'https://www.donglishuzhai.net/chapter/3717.html',
    ruleScope: ['five_pair_transform_families', 'a_useful_ten_god_can_be_combined_away_by_another_visible_stem'],
    limitation: 'The transcription records textual corrections and an editor note that identifies an internal interpretive tension; it does not provide a universal numeric strength threshold.',
  },
  {
    sourceId: 'ZIPING_ZHENQUAN_VOL1_CH5_COMBINE_OR_NOT',
    work: '子平真詮',
    section: '卷一 五、論十干合而不合',
    witness: '秘本子平真詮 online transcription; 校記 distinguishes the base text from editorial corrections',
    layer: 'original_text',
    locator: 'https://www.donglishuzhai.net/chapter/3718.html',
    ruleScope: ['intervening_stem_can_block_pair_contact', 'remote_year_hour_pair_is_partial', 'day_master_own_pair_is_not_combined_away', 'external_pair_can_intercept_day_master_counterpart', 'competing_pairs_remain_nonexclusive'],
    limitation: 'The text gives qualitative examples, not a universal binary threshold for every position or a rule that chooses one winner among all competing candidates.',
  },
  {
    sourceId: 'SANMING_TONGHUI_VOL2_CH17_STEM_COMBINATION',
    work: '三命通會',
    section: '卷二 十七、論十干合',
    witness: '維基文庫 卷二 transcription',
    layer: 'original_text',
    locator: 'https://zh.wikisource.org/wiki/三命通會/卷二',
    ruleScope: ['five_pair_identity', 'combination_as_yin_yang_pairing', 'balanced_and_unbalanced_repeated_counterparts'],
    limitation: 'The section also contains historical personality and fortune claims that are not used as executable rules.',
  },
  {
    sourceId: 'SANMING_TONGHUI_VOL2_CH19_STEM_HUAQI',
    work: '三命通會',
    section: '卷二 十九、論十干化氣',
    witness: '維基文庫 卷二 transcription',
    layer: 'original_text',
    locator: 'https://zh.wikisource.org/wiki/三命通會/卷二',
    ruleScope: ['day_stem_huaqi_scope', 'month_command_and_time_support', 'pair_specific_months', 'intervening_competitor_can_prevent_huaqi'],
    limitation: 'Its month rules and secondary months are source-specific; they are not merged into one universal seasonal score.',
  },  {
    sourceId: 'DITIAN_SUI_CHANWEI_LOWER13_HUAXIANG_ORIGINAL_NOTE',
    work: '滴天髓闡微',
    section: '下篇 十三、化象 原注',
    witness: 'Taiji Shuguan transcription with original note distinguished from Ren Shi commentary',
    layer: 'original_text',
    locator: 'https://www.8bei8.com/book/ditiansui_49.html',
    ruleScope: ['day_master_huaqi_scope', 'transformation_element_season', 'single_pair_and_dragon_branch_support', 'post_transformation_element_preference_is_separate'],
    limitation: 'The phrase around 壬癸甲乙戊 has a transcription/segmentation ambiguity; it is not used as a hard blocker without a verified critical edition.',
  },
  {
    sourceId: 'DITIAN_SUI_CHANWEI_LOWER13_HUAXIANG_REN_SHI',
    work: '滴天髓闡微',
    section: '下篇 十三、化象 任氏曰',
    witness: 'Ren Tieqiao commentary, separately labeled after 原注',
    layer: 'later_commentary',
    locator: 'https://www.8bei8.com/book/ditiansui_49.html',
    ruleScope: ['five_transformation_stem_branch_witnesses', 'huaqi_strength_and_deficiency_are_separate_from_pair_identity'],
    limitation: 'The 五辰 explanation is a later commentary model, not silently attributed to the base text.',
  },
  {
    sourceId: 'YUANHAI_ZIPING_SHENQU_BAFA_HUAXIANG',
    work: '淵海子平',
    section: '神趣八法、化象者',
    witness: 'Chinese Classics online transcription; exact printed witness edition not established',
    layer: 'transcription',
    locator: 'https://www.chinese-classics.org/read/shushu/mingli/yuan-hai-zi-ping/001',
    ruleScope: ['jia_day_hua_tu_example', 'one_jia_ji_pair', 'repeated_jia_or_visible_yi_is_a_competing_condition'],
    limitation: 'The online transcription does not identify a verified printed edition or complete textual stemma.',
  },
  {
    sourceId: 'QIONGTONG_BAOJIAN_JIAMU_WULIUYUE_HUAHE',
    work: '窮通寶鑑（造化元鑰）',
    section: '卷一、甲木五六月; 徐樂吾評注',
    witness: 'Online transcription of 徐樂吾 commentary; exact printed edition not independently established',
    layer: 'later_commentary',
    locator: 'https://www.vr-d.com/pdf-file/%E5%91%BD%E7%90%86%2F%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%91%91%E8%AF%84%E6%B3%A8.pdf#page=47',
    ruleScope: ['jia_day_in_fifth_or_sixth_month_specific_case', 'chen_branch_requirement_in_xu_commentary', 'two_ji_or_extra_jia_yi_competition'],
    limitation: 'The 辰 requirement is recorded in a Xu LeWu commentary for this 甲木 seasonal passage; it is not generalized to all five combinations.',
  },
]);

export const STEM_FIVE_COMBINATION_SOURCE_CONTENT_HASH = createHash('sha256')
  .update(JSON.stringify(canonicalize(STEM_FIVE_COMBINATION_SOURCES)))
  .digest('hex');
