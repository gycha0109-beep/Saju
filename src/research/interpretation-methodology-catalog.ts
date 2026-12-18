import type { MethodologyDefinition, SourceReference } from '../contracts/interpretation.js';

export const INTERPRETATION_METHODOLOGY_CATALOG_VERSION = 'myeonghwa-methodology-catalog-v1';

export type ResearchMethodologySemanticId =
  | 'M-GEJU-MONTH-ORDER'
  | 'M-STRENGTH-FUYI'
  | 'M-CLIMATE-TIAOHOU'
  | 'M-BINGYAK-STRUCTURAL'
  | 'M-FLOW-TONGGUAN'
  | 'M-SPECIAL-FOLLOW'
  | 'M-YONGSHIN-INTEGRATION';

export interface ResearchMethodologySemanticDefinition extends MethodologyDefinition {
  methodologyId: ResearchMethodologySemanticId;
  semanticQuestion: string;
  allowedClaimTypes: readonly string[];
  forbiddenClaimTypes: readonly string[];
  sourceLayerNotes: readonly string[];
}

export const INTERPRETATION_METHODOLOGY_SOURCES = Object.freeze({
  zipingZhenquanCommented: {
    sourceId: 'SRC-METHOD-ZIPING-ZHENQUAN-COMMENTED-CTEXT',
    sourceType: 'classical_text',
    title: '子平真詮評注',
    language: 'zh-Hant',
    locator: {
      section: '論用神 / 論用神成敗救應及取用法評注',
    },
    url: 'https://ctext.org/wiki.pl?chapter=974137&if=gb',
    accessedAt: '2026-08-19',
    provenanceTier: 'cross_reference',
    rights: {
      copyrightStatus: 'unknown',
      reusePolicy: 'metadata_only',
    },
    notes:
      'Research transcription containing base-work text and later commentary. Myeonghwa does not collapse the base month-order/geju use semantics with the commentary synthesis of 扶抑、病藥、調候、專旺、通關.',
  } satisfies SourceReference,
  ditianSuiChanwei: {
    sourceId: 'SRC-METHOD-DITIANSUI-CHANWEI-WIKISOURCE',
    sourceType: 'classical_text',
    title: '滴天髓闡微',
    language: 'zh-Hant',
    locator: {
      section: '十八、中和 / 月令 / 衰旺 / 源流 / 通關',
    },
    url: 'https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93%E9%97%A1%E5%BE%AE',
    accessedAt: '2026-08-19',
    provenanceTier: 'cross_reference',
    rights: {
      copyrightStatus: 'public_domain',
      reusePolicy: 'metadata_only',
    },
    notes:
      'Research transcription. The 有病方為貴 line is located in 原注 under 十八、中和, not in a standalone 病藥 chapter. 任氏曰 immediately qualifies the maxim with 此論仍乃失之偏 and returns to 中和 as the governing principle. The transcription is not treated as a critical edition.',
  } satisfies SourceReference,
  ditianSuiZhongheTranscript: {
    sourceId: 'SRC-METHOD-DITIANSUI-CHANWEI-MODERN-READING',
    sourceType: 'web',
    title: '滴天髓闡微·中和',
    language: 'zh-Hant',
    locator: { section: '十八、中和；原注與任氏曰' },
    url: 'https://guoxue3000.com/tw/books/378/chapters/21',
    accessedAt: '2026-11-28',
    provenanceTier: 'cross_reference',
    rights: { copyrightStatus: 'unknown', reusePolicy: 'metadata_only' },
    notes: 'Modern web transcription used to cross-check the wording and attribution of 原注 and 任氏曰. It is not an independent historical witness or a critical edition.',
  } satisfies SourceReference,
  ditianSuiCollatedEdition: {
    sourceId: 'SRC-METHOD-DITIANSUI-COLLATED-EDITION-2020',
    sourceType: 'modern_book',
    title: '滴天髓箋訂（彙集十一種版本）',
    author: '京圖原著；李鏘濤、莊圓校訂',
    publisher: '香港星易圖書',
    publicationYear: 2020,
    language: 'zh-Hant',
    locator: { section: '校訂序；十一種版本彙校' },
    url: 'https://www.lunming.net/xinming/147-songjing-tu-yuan-zhe-di-tian-sui-jian-ding-ping-zhuang-shang-zhong-xia-hui-ji-shi-yi-zhong-di-tian-sui-ban-ben.html',
    accessedAt: '2026-11-28',
    provenanceTier: 'cross_reference',
    rights: { copyrightStatus: 'copyrighted', reusePolicy: 'metadata_only' },
    notes: 'Bibliographic and variant-awareness reference. Its publisher page reports differences and omissions among five early witnesses and later commentarial editions; exact collation of the 中和 passage has not yet been performed, so no variant is silently adopted.',
  } satisfies SourceReference,
  qiongtongBaojian: {
    sourceId: 'SRC-METHOD-QIONGTONG-BAOJIAN-WIKISOURCE',
    sourceType: 'classical_text',
    title: '窮通寶鑑',
    language: 'zh-Hant',
    locator: {
      section: 'ten stems by seasonal month, including 三冬甲木',
    },
    url: 'https://zh.wikisource.org/zh-hant/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4',
    accessedAt: '2026-11-28',
    provenanceTier: 'cross_reference',
    rights: {
      copyrightStatus: 'public_domain',
      reusePolicy: 'metadata_only',
    },
    notes:
      'Research transcription for season/climate-oriented selection semantics. Not treated as a synonym for day-master strength balancing. Ten-stem by twelve solar-month source clauses are indexed separately; source order is preserved before Myeongha climate-role mapping.',
  } satisfies SourceReference,
  yuanhaiZiping: {
    sourceId: 'SRC-METHOD-YUANHAI-ZIPING-WIKISOURCE',
    sourceType: 'classical_text',
    title: '淵海子平',
    language: 'zh-Hant',
    locator: {
      section: '論日為主 / 論月令',
    },
    url: 'https://zh.wikisource.org/wiki/%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3%E5%A4%A7%E5%85%A8',
    accessedAt: '2026-08-19',
    provenanceTier: 'cross_reference',
    rights: {
      copyrightStatus: 'public_domain',
      reusePolicy: 'metadata_only',
    },
    notes:
      'Research transcription supporting day-stem-centered analysis with month-order as a major organizing context while requiring whole-chart inspection.',
  } satisfies SourceReference,
});

const COMMON_FORBIDDEN_CLAIMS = [
  'YONGSHIN',
  'GLOBAL_GOOD_ELEMENT',
  'GLOBAL_BAD_ELEMENT',
  'LIFE_SUCCESS_SCORE',
  'PREDICTION_ACCURACY_SCORE',
] as const;

export const RESEARCH_INTERPRETATION_METHODOLOGIES: readonly ResearchMethodologySemanticDefinition[] = Object.freeze([
  {
    methodologyId: 'M-GEJU-MONTH-ORDER',
    version: '0.1.0-research',
    family: 'gyeokguk',
    name: 'Month-order / Gyeokguk structural use',
    description:
      'Research namespace for month-order-centered structural pattern formation, transformation, success/failure, and functional use. It does not share a global yongshin result with balancing or climate methods.',
    semanticQuestion:
      'Given the month-order structure and the full chart, what structural pattern is formed and what functional element/role completes or rescues that pattern?',
    assumptions: [
      'Month-order is a primary structural organizer rather than the sole input.',
      'Visible stems, branch combinations, transformations, damage, rescue, and the rest of the chart can alter the structural result.',
      'A pattern candidate and an established pattern are different states.',
    ],
    requiredFactTypes: ['pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour', 'derivedFacts.tenGods'],
    optionalFactTypes: ['stem_branch_relations', 'hidden_stems', 'month_command'],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.yuanhaiZiping.sourceId,
    ],
    allowedClaimTypes: [
      'GEJU_CANDIDATE',
      'GEJU_ESTABLISHMENT_STATE',
      'GEJU_TRANSFORMATION_STATE',
      'GEJU_FUNCTIONAL_USE',
    ],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      '子平真詮 base-work month-order/geju semantics must not be conflated with later commentary that groups several distinct selection methods under 用神.',
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-STRENGTH-FUYI',
    version: '0.1.0-research',
    family: 'day_master_strength',
    name: 'Whole-chart strength / Fuyi balancing',
    description:
      'Research namespace for determining day-master strength from month-order, roots, support, control, leakage, and whole-chart structure before any balancing-use claim is emitted.',
    semanticQuestion:
      'Considering season, roots, support, control, leakage, and the whole chart, what is the day-master strength state and what balancing relation follows within this methodology?',
    assumptions: [
      'Month-order matters but cannot by itself determine final strength.',
      'Roots and the remaining pillars can reverse a naive seasonal classification.',
      'No numeric pseudo-confidence score is implied by a categorical strength result.',
    ],
    requiredFactTypes: [
      'pillars.year',
      'pillars.month',
      'pillars.day',
      'pillars.hour',
      'derivedFacts.dayMaster',
      'derivedFacts.tenGods',
    ],
    optionalFactTypes: ['hidden_stems', 'root_strength', 'stem_branch_relations'],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.yuanhaiZiping.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
    ],
    allowedClaimTypes: ['DAY_MASTER_STRENGTH_CLASSIFICATION', 'FUYI_BALANCING_USE'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      'The 滴天髓闡微 strength commentary explicitly warns against treating seasonal command alone as a final strong/weak classification.',
      'The 扶抑 five-method summary in 子平真詮評注 is treated as commentary-layer synthesis rather than silently projected onto every base-work use of 用神.',
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-CLIMATE-TIAOHOU',
    version: '0.1.0-research',
    family: 'yongshin',
    name: 'Seasonal climate / Tiaohou',
    description:
      'Research namespace for cold/heat/dryness/moisture-oriented seasonal needs. Its output is climate-qualified and is not a synonym for day-master strength.',
    semanticQuestion:
      'What seasonal climate imbalance or requirement is identified for this day stem and month context, and what climate-balancing relation is called for?',
    assumptions: [
      'Season and day-stem identity are central inputs.',
      'Climate balancing can disagree with a strength-balancing selection without being a logical contradiction.',
      'Historical text predictions attached to element selection are not automatically authorized as modern user-life claims.',
    ],
    requiredFactTypes: ['pillars.month', 'pillars.day', 'derivedFacts.dayMaster'],
    optionalFactTypes: ['pillars.year', 'pillars.hour', 'hidden_stems', 'five_element_distribution'],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.qiongtongBaojian.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
    ],
    allowedClaimTypes: ['CLIMATE_BALANCE_NEED', 'TIAOHOU_CLIMATE_USE'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      '窮通寶鑑 is used for climate-selection structure only; status/wealth/health statements embedded in historical examples are not automatically imported.',
      'The source-order index is 10 day stems by 12 solar months. Source candidates, climate functions, and actual effectiveness are separate layers.',
      'Upper/lower-month variants are resolved from the solar-term context; where the term split is not verified, the engine withholds the variant.'
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-BINGYAK-STRUCTURAL',
    version: '0.1.0-research',
    family: 'yongshin',
    name: 'Structural disease and medicine / Bingyak',
    description:
      'Independent research namespace for identifying operative structural defects, locating their source and affected paths, and testing whether candidate medicine paths actually remove or mitigate them without creating new damage.',
    semanticQuestion:
      'Which operative relationship is causing a structural defect, where does it act, and which present and functioning chart path can remove, reduce, or mediate that defect without unacceptable side effects?',
    assumptions: [
      'A five-element count or absence alone does not establish a disease.',
      'A disease requires an observable source path, affected path, and a supported control, blockage, or damage relationship.',
      'Medicine presence is separate from medicine effectiveness; exposure, rooting, seasonal force, combination, clash, and counteraction are examined.',
      'Multiple diseases and medicines remain separate when one remedy does not solve every defect.',
      'This method does not consume strength, gyeokguk, fuyi, or tiaohou conclusions when identifying its primary diseases.',
      'A resolved disease does not authorize a global good-chart, favorable-element, or final-yongshin conclusion.',
    ],
    requiredFactTypes: ['pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour'],
    optionalFactTypes: ['hidden_stems', 'stem_branch_relations', 'stem_interaction_settlements', 'clash_root_effects'],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiZhongheTranscript.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiCollatedEdition.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
    ],
    allowedClaimTypes: ['BINGYAK_STRUCTURAL_JUDGMENT', 'BINGYAK_METHOD_COMPARISON'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      '有病方為貴、無傷不是奇 is transcribed in 原注 under 滴天髓闡微·十八、中和; it is not attributed to a separate 病藥篇.',
      '任氏曰 quotes 有病有藥、無病無藥 and explicitly cautions 此論仍乃失之偏; 中和 remains the governing qualification.',
      'The engine operationalizes source-target path tracing as Myeonghwa research logic; it does not claim every executable predicate is a direct classical rule.',
      'The 2020 eleven-version collation reference establishes a need for edition comparison, not a verified variant reading for this passage.',
      '子平真詮評注 is a later method-synthesis cross-reference; it is not merged into the 滴天髓 original annotation layer.',
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-FLOW-TONGGUAN',
    version: '0.1.0-research',
    family: 'yongshin',
    name: 'Elemental flow / Tongguan mediation',
    description:
      'Independent research namespace for detecting operative control opposition, tracing a generating mediator through rooted and exposed paths, and testing whether both generating links remain functional after combinations, clashes, seasonal weakness, and side effects.',
    semanticQuestion:
      'Are two operative chart paths actually opposing one another, and does a visible, rooted, seasonally supported intermediate element generate a functioning path from the source element to the controlled element without creating a separate damaging relation?',
    assumptions: [
      'A five-element control pairing is only a candidate relation; actual opposition requires observable chart paths and positional or branch-clash linkage.',
      'Element co-presence, a hidden stem, or a branch-element match alone does not establish a need for mediation or a functioning mediator.',
      'The mediator must have an exposed stem path, same-stem rooting, and a viable seasonal phase; hidden-only and unrooted paths remain candidates or conditional evidence.',
      'The two generating links are evaluated separately. One working link is partial mediation, not completed 通關.',
      'Stem combinations use their existing settlement evidence; branch clashes use local root-effect evidence; branch six/three combinations do not automatically establish transformation.',
      'The mediator can create a separate control pressure, become over-concentrated, or conflict with another method without changing the independent primary judgment.',
      'Tongguan results are method-scoped and never overwrite gyeokguk, fuyi, tiaohou, bingyak, or global yongshin assignments.',
    ],
    requiredFactTypes: [
      'pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour',
      'derivedFacts.hiddenStems', 'derivedFacts.structuralRelations',
    ],
    optionalFactTypes: [
      'derivedFacts.stemInteractionSettlements', 'derivedFacts.branchClashContexts',
      'five_element_distribution', 'stem_branch_relations',
    ],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
    ],
    allowedClaimTypes: ['FLOW_BLOCKAGE', 'FLOW_MEDIATOR', 'TONGGUAN_MEDIATOR_USE', 'TONGGUAN_METHOD_COMPARISON'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      '滴天髓闡微·源流 and 通關-related discussions are treated as a method-scoped conceptual basis; this engine does not claim its executable path predicates are verbatim classical rules.',
      '子平真詮評注 is a later method-synthesis cross-reference. Its 通關 discussion is not collapsed into month-order/geju use or a global five-element preference.',
      'The five mediation paths are derived from the 生我/我生 chain between the five classical 克 relationships. Each chain is a testable structural hypothesis, not an automatic selection.',
      'Historical examples and later practitioner summaries are not treated as independent validation. External domain review remains separate from technical test coverage.',
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-SPECIAL-FOLLOW',
    version: '0.1.0-research',
    family: 'yongshin',
    name: 'Special follow / transform structure',
    description:
      'Research namespace for charts whose dominant structure may require following or transformation logic instead of ordinary balancing assumptions. V1 separately classifies follow-wealth, follow-officer/kill, follow-output, follow-strong, follow-prosperous, and pure-prosperous structures.',
    semanticQuestion:
      'Does the chart satisfy a narrowly defined follow/transform special structure, and if so what use follows from that specific structure?',
    assumptions: [
      'Special-pattern classification requires stricter preconditions than ordinary strength balancing.',
      'A candidate signal is not establishment; day-master roots, independent support, target force, continuity, relations, and ordinary month-use availability are checked separately.',
      'Follow wealth, officer/kill, and output require the bounded day-master Lin-Jue and day/month relationship preconditions; Lin-Jue alone never establishes a follow pattern.',
      'Jonggang, jongwang, and jeonwang remain separate Myeongha V1 categories; their definitions are an explicit research convention rather than a universal cross-school taxonomy.',
      'Failure of the special-pattern gate returns to other methodologies rather than forcing a special result.',
    ],
    requiredFactTypes: ['pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour'],
    optionalFactTypes: ['hidden_stems', 'root_strength', 'stem_branch_relations'],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
    ],
    allowedClaimTypes: ['SPECIAL_PATTERN_CANDIDATE', 'SPECIAL_PATTERN_STATE', 'SPECIAL_PATTERN_USE'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      '專旺/從/化 logic is not treated as a fallback label for every strongly imbalanced chart.',
    ],
    status: 'research',
  },
  {
    methodologyId: 'M-YONGSHIN-INTEGRATION',
    version: '1.0.0-research',
    family: 'domain_synthesis',
    name: 'Six-method Yongshin integration',
    description:
      'A role-preserving synthesis layer that reads the six independent yongshin judgments without recalculating, overwriting, voting, or assigning an unsupported global priority.',
    semanticQuestion:
      'How do the six independent methods coexist, complement one another, or produce a demonstrable same-path opposition, and which role-specific actions remain supported or unresolved?',
    assumptions: [
      'Geju, Fuyi, Tiaohou, Bingyak, Tongguan, and Jonggyeok solve different questions and retain their own judgment boundaries.',
      'Different elements or different roles do not constitute a conflict by themselves.',
      'A same-path appearance is not a conflict unless a specific action-level contradiction is supported by effective path evidence.',
      'A confirmed Bingyak medicine path opposed by another method’s confirmed unfavorable judgment on the same effective path is retained as a local unresolved opposition, never resolved by voting.',
      'No numeric score, method count, or element frequency is used to assign a global yongshin.',
      'Temporal and domain-specific conclusions require their own source-bound evidence and cannot be inferred from natal element overlap alone.',
    ],
    requiredFactTypes: ['pillars.year', 'pillars.month', 'pillars.day', 'pillars.hour'],
    optionalFactTypes: [
      'derivedFacts.hiddenStems',
      'derivedFacts.structuralRelations',
      'derivedFacts.stemInteractionSettlements',
      'interpretation_claims.six_yongshin_methods',
    ],
    sourceIds: [
      INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.qiongtongBaojian.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.yuanhaiZiping.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiZhongheTranscript.sourceId,
      INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiCollatedEdition.sourceId,
    ],
    allowedClaimTypes: ['YONGSHIN_INTEGRATED_SYNTHESIS'],
    forbiddenClaimTypes: COMMON_FORBIDDEN_CLAIMS,
    sourceLayerNotes: [
      'This is an internal synthesis methodology, not a seventh independent method for selecting a yongshin.',
      'Method-specific source provenance remains attached to each upstream claim; the integration claim references those upstream claims without merging their source authority.',
      'The 194-case method-conflict review is a regression benchmark, not evidence that all schools or charts have been exhaustively validated.',
    ],
    status: 'research',
  },
]);

export function getResearchInterpretationMethodology(
  methodologyId: ResearchMethodologySemanticId,
): ResearchMethodologySemanticDefinition {
  const methodology = RESEARCH_INTERPRETATION_METHODOLOGIES.find(
    (candidate) => candidate.methodologyId === methodologyId,
  );
  if (methodology === undefined) {
    throw new Error(`Unknown research methodology: ${methodologyId}`);
  }
  return methodology;
}
