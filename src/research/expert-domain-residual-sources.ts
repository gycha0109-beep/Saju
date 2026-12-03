import type { SourceReference } from '../contracts/interpretation.js';
import type { TenGod, PillarSlot, SexForTraditionalCalculation } from '../contracts/calculation.js';

// Explicit historical witness, not a universal family selector or production rule.
export const KIN_SOURCE:SourceReference={
  sourceId:'SRC-EXPERT-YUANHAI-SIX-KIN-20261201',sourceType:'classical_text',title:'淵海子平',language:'zh-Hant',
  locator:{section:'六親總篇、論父、論母、論兄弟姊妹'},url:'https://zh.wikisource.org/zh-hant/淵海子平',
  accessedAt:'2026-12-01',provenanceTier:'cross_reference',
  notes:'Digital transcription, print edition not independently authenticated. Historical role assignment and structural conditions only; no relative fate or modern relationship prediction.'
};
export const KIN_CORROBORATION:SourceReference={
  sourceId:'SRC-EXPERT-SANMING-SIX-KIN-20261201',sourceType:'classical_text',title:'三命通會',language:'zh-Hant',
  locator:{volume:'7',section:'論六親'},url:'https://zh.wikisource.org/zh-hant/三命通會/卷七',
  accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'Existing R069/R070 witness. Alternate role and palace layers remain distinct.'
};
export const DAYUN_SOURCE:SourceReference={
  sourceId:'SRC-EXPERT-SANMING-DAYUN-20261201',sourceType:'classical_text',title:'三命通會 (四庫全書本)',language:'zh',
  locator:{volume:'07',section:'子平說'},url:'https://zh.wikisource.org/zh/三命通會_(四庫全書本)/卷07',
  accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'Natal excess/deficiency and luck period read together; not event prediction.'
};
export const KIN_COUNTER_SOURCE:SourceReference={
  sourceId:'SRC-EXPERT-DITIAN-SIX-KIN-COUNTER-20261201',sourceType:'classical_text',title:'滴天髓闡微',language:'zh-Hant',
  url:'https://zh.wikisource.org/zh-hant/滴天髓闡微',accessedAt:'2026-12-01',provenanceTier:'cross_reference',
  notes:'Ren commentary explicitly contests the universal wealth-as-father and officer-as-child attribution. Do not merge competing schemes.'
};
export const DOMAIN_RESIDUAL_SOURCES=[KIN_SOURCE,KIN_CORROBORATION,KIN_COUNTER_SOURCE,DAYUN_SOURCE] as const;
export type KinRole='father'|'mother'|'siblings'|'children'|'spouse';
export interface KinRule {role:KinRole;label:string;stars:readonly TenGod[];palaces:readonly PillarSlot[];scope:'male'|'female'|'section_common';meaning:string;boundary:string}
const boundary='이 문헌의 역사적 육친 배정과 본인 명식의 구조만 해석합니다. 가족의 존재·성격·건강·생사나 관계 결과를 추론하지 않습니다.';
export function historicalKinRules(sex:SexForTraditionalCalculation|undefined):readonly KinRule[]{
  const common:KinRule[]=[
    {role:'father',label:'부친 관련',stars:['편재'],palaces:sex==='male'?['year','month']:['month'],scope:'section_common',meaning:'편재를 부친에 관한 관찰 대상으로 삼는 연해자평의 한 육친 계통입니다. 월주는 부모 관련 위치이며 남명 연주 부친 배정은 삼명통회의 별도 궁위 관점입니다. 비겁의 재성 제어 및 식상의 생재가 확인되는 경우 그 재성 경로의 유지와 제한을 구분합니다.',boundary},
    {role:'mother',label:'모친 관련',stars:['정인'],palaces:['month'],scope:'section_common',meaning:'정인을 모친 관련 성으로 읽는 해당 문헌의 배정입니다. 인성의 생조 및 재성에 의한 인성 제어는 그 인성 경로에 대한 조건으로만 읽습니다.',boundary},
    {role:'siblings',label:'형제·자매 관련',stars:['비견','겁재'],palaces:['month'],scope:'section_common',meaning:'비견·겁재를 형제자매와 연결하는 연해자평 및 삼명통회의 관점입니다. 비겁의 부조와 재성에 대한 제어는 동시에 존재할 수 있어 한 방향으로 단정하지 않습니다.',boundary},
  ];
  const children:KinRule={role:'children',label:'자녀 관련',stars:sex==='male'?['편관','정관']:sex==='female'?['식신','상관']:[],palaces:['hour'],scope:sex==='male'||sex==='female'?sex:'section_common',meaning:sex==='male'?'남명에서 관살을 자녀 관련 성으로 관찰하는 역사적 배정입니다.':sex==='female'?'여명에서 일간이 생하는 식상을 자녀 관련 성으로 관찰하는 역사적 배정입니다.':'성별 적용 입력이 미확정이므로 자녀성 배정을 하지 않습니다.',boundary};
  const spouse:KinRule={role:'spouse',label:'배우자 관련',stars:sex==='male'?['정재','편재']:sex==='female'?['정관','편관']:[],palaces:['day'],scope:sex==='male'||sex==='female'?sex:'section_common',meaning:sex==='male'?'남명에서 재성을 배우자 관련 성으로 보는 전통적 관점입니다. 정재와 편재를 구별하되 역사적 처첩 분류를 현대 관계 형태로 해석하지 않습니다.':sex==='female'?'여명에서 관살을 배우자 관련 성으로 보는 전통적 관점입니다. 정관과 편관을 구별하되 상대의 실제 특성을 추정하지 않습니다.':'성별 적용 입력이 미확정이므로 배우자성 배정을 하지 않습니다.',boundary:boundary+' 성적 지향·관계 형태·결혼 사건의 추정도 금지합니다.'};
  return [...common,children,spouse];
}
