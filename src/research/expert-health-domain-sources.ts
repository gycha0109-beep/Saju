export const HEALTH_SOURCES = {
  harmony: { id: 'HEALTH-DTS-HARMONY-V1', work: '滴天髓', witness: 'Wikisource 전자 전사 (인쇄본 미대조)', section: '疾病論', anchor: '全者宜全，缺者宜缺，生者宜生，剋者宜剋', url: 'https://zh.wikisource.org/zh-hant/滴天髓', adoption: '오행 개수의 균등이 아닌 작용의 적합성만 채택. 건강 결과는 미채택.' },
  climate: { id: 'HEALTH-DTS-CLIMATE-V1', work: '滴天髓', witness: 'Wikisource 전자 전사 (인쇄본 미대조)', section: '寒暖論·燥濕論', anchor: '得氣之寒，遇暖而發', url: 'https://zh.wikisource.org/zh-hant/滴天髓/16', adoption: '한난과 조습의 별도 배경 및 기존 조후 판정만 사용.' },
  historical: { id: 'HEALTH-SMTH-HISTORY-V1', work: '三命通會', witness: '四庫全書本 전자 전사', section: '卷07, 殘疾病症 문단', anchor: '先論日干次詳月令然後通年時看之', url: 'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷07', adoption: '일간과 월령을 함께 보는 역사적 관점만 채택. 신체 대응 및 질병 예측은 개인 해석에 미채택.' },
} as const;
export const HEALTH_LIMIT = '전통 명리학의 명식 구조에 관한 연구 설명입니다. 실제 건강 상태나 체질을 판정하지 않으며, 건강 판단과 증상 상담에는 의료 전문가 및 실제 의학 정보가 필요합니다.';

export const HEALTH_DETAIL_SOURCES = {
  strength: {id:'HEALTH-DTS-STRENGTH-V1', work:'滴天髓', witness:'Wikisource 전자 전사', section:'衰旺論·月令論·隱顯論', url:'https://zh.wikisource.org/wiki/滴天髓', anchor:'旺則宜洩宜傷，衰則喜幫喜助', adoption:'기존 신강약·월령·투출·근의 판단에 한정하며 극단 구조의 예외를 보존'},
  flow: {id:'HEALTH-DTS-FLOW-V1',work:'滴天髓',witness:'Wikisource 전자 전사',section:'通隔論',url:'https://zh.wikisource.org/wiki/滴天髓',anchor:'兩意本相通，中間有關隔',adoption:'기존 통관의 양단 연결 및 방해 판정만 재사용'},
  temporal: {id:'HEALTH-SMTH-TIME-V1',work:'三命通會',witness:'四庫全書本 전자 전사',section:'卷07 子平 설명',url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷07',anchor:'先天太過後天減之先天不及後天補之',adoption:'원국과 시간 운의 구조적 조절 관점만 채택. 현대 시점 계산 및 지속성은 기존 명하 내부 계약을 따름'},
  historical: {id:'HEALTH-SMTH-HISTORY-CONCEPT-V1',work:'三命通會',witness:'四庫全書本 전자 전사',section:'卷07 疾病 문단',url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷07',anchor:'内應五臟外屬四肢',adoption:'역사적 상징 대응만 설명; 개인과 연결하지 않음'},
} as const;
export const HEALTH_HISTORICAL_CONCEPT = '전통 문헌의 오행과 신체 대응은 목·간, 화·심, 토·비, 금·폐, 수·신이라는 역사적 상징 분류를 포함합니다. 명하에서는 이를 역사 설명으로만 제공하며 특정 개인의 장기나 체질에 배정하지 않습니다.';
