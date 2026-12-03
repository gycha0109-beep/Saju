export const TRACK3_SOURCES = {
  kin: { id: 'SRC-V11-T3-SANMING-KIN', title: '三命通會 卷七 論六親', edition: '中國哲學書電子化計劃 전사본', url: 'https://ctext.org/wiki.pl?chapter=548506&if=gb&remap=gb', anchor: '我尅者為財為妻', scope: '전통 재성·관성 배우자성 및 일주 구분; 편정/음양 배정 이설', exception: '역사적 성별 배정을 현대 배우자 정체나 관계 역할에 적용하지 않음' },
  palace: { id: 'SRC-V11-T3-YUANHAI-PALACE', title: '淵海子平 詳解定真論', edition: '東里書齋 전사 주석본', url: 'https://www.donglishuzhai.net/chapter/12821.html', anchor: '日下支爲妻', scope: '일지 궁위의 별도 관찰', exception: '형충의 존재를 혼인 사건으로 단정하지 않음' },
  spouse: { id: 'SRC-V11-T3-DITIANSUI-SPOUSE', title: '滴天髓闡微 六親論 夫妻', edition: '維基文庫 전사본 원주', url: 'https://zh.wikisource.org/zh-hant/滴天髓闡微', anchor: '然看財神，又須活法', scope: '재성의 왕쇠와 지원/제약을 함께 판단', exception: '재왕신약에는 비겁이 보완일 수 있으므로 비겁 일률 흉단 금지' },
  female: { id: 'SRC-V11-T3-DITIANSUI-FEMALE', title: '滴天髓闡微 女命', edition: '維基文庫 전사본 任注', url: 'https://zh.wikisource.org/zh-hant/滴天髓闡微', anchor: '先觀夫星之盛衰', scope: '관성의 강약과 전체 조건; 역사적 배우자성 배정', exception: '관성이 과하거나 부족할 때 다른 작용을 검토하는 학설; 현대 성역할 판단 제외' },
  luck: { id: 'SRC-V11-T3-ZIPING-LUCK', title: '子平真詮 卷二 論行運', edition: '東里書齋 秘本 교감본', url: 'https://donglishuzhai.net/chapter/3738.html', anchor: '配命中八字而統觀之', scope: '운의 간지와 원국을 함께 살피며 기존 조건과 실제 변화 구분', exception: '합 때문에 지원이 제약되거나 회합 때문에 충 효력이 약할 수 있음' },
  peach: { id: 'SRC-V11-T3-SANMING-XIANCHI', title: '三命通會 四庫全書本 卷02 論咸池', edition: '維基文庫 사고전서본 전사, 본문/안어 분리', url: 'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷02', anchor: '寅午戍卯巳酉丑午申子辰酉亥卯未子', scope: '삼합 목욕 지지 대응과 연지 기준 후보 관찰', exception: '안어의 납음 동류 별도; 본문도 생왕사절 조건을 논함. 만남·성격·외도 예측 제외' },
  peach3: { id: 'SRC-V11-T3-SANMING-XIANCHI-3', title: '三命通會 四庫全書本 卷03', edition: '維基文庫 사고전서본 전사', url: 'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷03', anchor: '倒插桃花', scope: '역방향 배치와 추가 조건의 별도 문헌', exception: '권02 논함지와 권03의 별도 전승을 합치지 않음' },
  exposed: {id:'SRC-V11-T3-ZIPING-EXPOSED',title:'子平真詮 卷二 論支中喜忌逢運透清',edition:'東里書齋 秘本 교감본',url:'https://m.donglishuzhai.net/chapter/3741.html',anchor:'逢運透清，則靜而待用者，正得其用',scope:'원국 지장간이 운에 정확히 투출하는 국소 경로; 일지 포함 위치별 구분',exception:'운 투출만으로 전체 희기·성격·혼인 성립을 판단하지 않음'},
  marriage: {id:'SRC-V11-T3-ZIPING-SPOUSE',title:'子平真詮 卷二 論妻子',edition:'東里書齋 秘本 교감본',url:'https://donglishuzhai.net/chapter/3737.html',anchor:'既看妻宮，又看妻星',scope:'궁위와 배우자성의 별도 성립·파격·형충 및 월령 희기 비교',exception:'역사적 남성 중심 처성 논의이며 현대 관계 성별·실제 혼인 성패로 확대하지 않음'},

  business: { id: 'SRC-V11-T3-ZIPING-USE', title: '子平真詮 卷一 論用神', edition: '東里書齋 秘本 교감본', url: 'https://donglishuzhai.net/chapter/3721.html', anchor: '財喜食神以相生，生官以護財', scope: '식상생재·재생관·월겁용재 및 관제겁의 원국 내 조건', exception: '두 사람 사이의 직접 효력이나 현대 동업 결과를 규정한 원문은 아님' }
} as const;
export const TRACK3_SOURCE_CHECK_DATE = '2026-12-03';
export const TRACK3_MODERN_MODEL = 'historical_individual_functions_to_declared_relationship_context_only' as const;
