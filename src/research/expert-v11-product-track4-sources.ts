import type {HeavenlyStem,EarthlyBranch} from '../contracts/calculation.js';

export const TRACK4_SOURCES=[
 {id:'SRC-V11-T4-WUXING-DAYNIGHT',title:'五行精紀 卷十四 三歷會同 주야설',url:'https://www.shidianguji.com/book/NGJ8922621209348/chapter/1lnvyvimrcpov',accessedAt:'2026-12-03',scope:'자오 분기 주야표; 인신·동하지설과 합성하지 않음'},
 {id:'SRC-V11-T4-SANMING-TIANYI',title:'三命通會 四庫全書本 卷三 論天乙貴人',url:'https://wk.100ke.info/zh-hant/三命通會_(四庫全書本)/卷03',accessedAt:'2026-12-03',scope:'通玄經 양음표, 별도 주야설, 三車一覽 및 廣錄의 조건'},
 {id:'SRC-V11-T4-ZIPING-YIN',title:'秘本子平真詮 卷三 論印',url:'https://www.donglishuzhai.net/chapter/3748.html',accessedAt:'2026-12-03',scope:'인수 생신, 관살과 인성, 인왕·재성·식상의 상호 조건; 교감 주석 분리'},
 {id:'SRC-V11-T4-ZIPING-RESCUE',title:'秘本子平真詮 卷一 論用神成敗救應',url:'https://m.donglishuzhai.net/chapter/3722.html',accessedAt:'2026-12-03',scope:'인격 성패, 재성 제약 및 구응의 조건'},
 {id:'SRC-V11-T4-ZIPING-LUCK',title:'秘本子平真詮 卷二 論行運 및 卷三 論印取運',url:'https://www.donglishuzhai.net/chapter/3738.html',accessedAt:'2026-12-03',scope:'원국의 성패에 따라 동일 운이 다르게 작용; 출처 종료와 기능 종료 구분'},
 {id:'SRC-V11-T4-SHENFENG-YIN',title:'神峰通考(命理正宗) 印綬格·陽刃格附比劫建祿格',url:'https://sajumania.com/ebook/to01-08/to01-08-02-04.htm',accessedAt:'2026-12-03',scope:'인성 과다와 허실, 신강약 조건 및 비겁의 조건부 사용'},
 {id:'SRC-V11-T4-YUANHAI',title:'淵海子平 卷一 論玉堂天乙貴人',url:'https://www.chenshupaipan.com/books/4/3590.html',accessedAt:'2026-12-03',scope:'쌍지 구결 비교; 양음 또는 주야 선정에 사용하지 않음'},
 {id:'SRC-V11-T4-SHENFENG-COUNTER',title:'神峰通考 日貴格 비판',url:'https://www.chinese-classics.org/read/shushu/mingli/shen-feng-tong-kao/001',accessedAt:'2026-12-03',scope:'신살 단독으로 재관인성 기능을 대체하지 않음'}
] as const;
export const TIAN_YI_SEASONAL={
 yang:{갑:'미',을:'신',병:'유',정:'해',무:'축',기:'자',경:'축',신:'인',임:'묘',계:'사'},
 yin:{갑:'축',을:'자',병:'해',정:'유',무:'미',기:'신',경:'미',신:'오',임:'사',계:'묘'}
} as const satisfies Record<'yang'|'yin',Record<HeavenlyStem,EarthlyBranch>>;
export const TIAN_YI_DAY={갑:'축',을:'자',병:'해',정:'유',무:'축',기:'신',경:'미',신:'오',임:'사',계:'묘'} as const satisfies Record<HeavenlyStem,EarthlyBranch>;
export const TIAN_YI_SAN_CHE={갑:['미'],을:['신','자'],병:['유','해'],정:['유','해'],무:[],기:['신','자'],경:['축'],신:['인','오'],임:['묘','사'],계:['묘','사']} as const satisfies Record<HeavenlyStem,readonly EarthlyBranch[]>;

export const TIAN_YI_ZI_WU={
 day:{갑:'축',을:'자',병:'해',정:'해',무:'축',기:'자',경:'축',신:'오',임:'사',계:'사'},
 night:{갑:'미',을:'신',병:'유',정:'유',무:'미',기:'신',경:'미',신:'인',임:'묘',계:'묘'}
} as const satisfies Record<'day'|'night',Record<HeavenlyStem,EarthlyBranch>>;