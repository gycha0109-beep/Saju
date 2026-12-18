import type {SourceReference} from '../contracts/interpretation.js';
import type {HeavenlyStem,EarthlyBranch} from '../contracts/calculation.js';

export const ACADEMIC_FINAL_SOURCES=[
 {sourceId:'SRC-ACADEMIC-ZIPING-YIN-35',sourceType:'classical_text',title:'子平真詮 卷三 論印',locator:{section:'35 論印'},url:'https://www.donglishuzhai.net/chapter/3748.html',language:'zh-Hant',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'電子校訂本文; 印旺身強、傷食洩身、印重用財與根深條件。印의 생조와 과다 제어를 구분. 현대 능력이나 시험 직접 근거 아님.'},
 {sourceId:'SRC-ACADEMIC-SANMING-WENCHANG',sourceType:'classical_text',title:'三命通會 四庫本 論太極貴',locator:{volume:'03',section:'論太極貴 文昌貴'},url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1ktkuwj016kui',language:'zh-Hant',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'원문 전사: 甲人蛇口乙猪頭 / 丙狗丁龍戊向猴 / 己午庚寅辛未 / 壬卯癸丑. 文譽貴·文星貴·天印貴는 별도. 기준 주 명시 불충분.'},
 {sourceId:'SRC-ACADEMIC-GUJIN-WENCHANG',sourceType:'classical_text',title:'古今圖書集成 藝術典 文昌',locator:{volume:'568',section:'文昌此星入垣主大貴'},url:'https://www.shidianguji.com/zh/book/GJTS17/chapter/1lpfcu0bj1rfm',language:'zh-Hant',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'천간 생조 인원 설명과 辛戌 예외를 확인. 星平會海 論文昌詩 전사본과 대조; 甲巳乙午丙戊申丁己酉庚亥辛戌壬寅癸卯. 文昌貴와 혼합하지 않음.'},
 {sourceId:'SRC-ACADEMIC-SANMING-SCHOOL',sourceType:'classical_text',title:'三命通會 四庫本 論學堂詞館',locator:{volume:'03',section:'論學堂詞館'},url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1ktkuwj016xhm',language:'zh-Hant',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'長生乃學堂之正位; 金命辛巳 및 납음 동류. 子平云 甲見亥乙見午或月時一位; 형충극파, 천을·덕수, 재인식 등 별도 조건. 다른 학당 체계와 합치지 않음.'},
 {sourceId:'SRC-ACADEMIC-ZIWEI-WENQU',sourceType:'classical_text',title:'紫微斗數全書 卷一',locator:{volume:'1',section:'問文昌星及問文曲星'},url:'https://zh.wikisource.org/zh-hant/紫微斗數全書/卷一',language:'zh-Hant',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'문창·문곡이 별도 성으로 논의됨. 사주 문창 대응표에 이식하지 않음.'}
] as const satisfies readonly SourceReference[];
export const WENCHANG_WITNESSES=[
 {id:'sanming_wenchang_gui',sourceId:ACADEMIC_FINAL_SOURCES[1].sourceId,table:{갑:'사',을:'해',병:'술',정:'진',무:'신',기:'오',경:'인',신:'미',임:'묘',계:'축'}},
 {id:'gujin_wenchang',sourceId:ACADEMIC_FINAL_SOURCES[2].sourceId,table:{갑:'사',을:'오',병:'신',정:'유',무:'신',기:'유',경:'해',신:'술',임:'인',계:'묘'}}
] as const satisfies readonly {id:string;sourceId:string;table:Record<HeavenlyStem,EarthlyBranch>}[];
// Only the explicitly witnessed Ziping examples. Other stems, Nayin school, official star school, and full qualifications remain withheld.
export const SCHOOL_EXAMPLES:Partial<Record<HeavenlyStem,EarthlyBranch>>={갑:'해',을:'오'};
export const ACADEMIC_CHAPTER_CONTRACTS={
 basic:{title:'기본 학업 종합 통변',purpose:'원국의 학업 구조와 시간 작용의 종합',rules:['structure','learning-support','learning-expression','assessment-context','temporal']},
 learning:{title:'학습 성향',purpose:'수용·탐구·표현 및 학습 환경의 구조적 조건',rules:['learning-support','learning-expression','resource-balance','exploration']},
 exam:{title:'시험',purpose:'평가 요구와 준비·표현, 지정 기간의 조건',rules:['assessment-context','officer-resource','kill-resource','temporal','uncertainty']},
 admission:{title:'진학',purpose:'학습 지속과 교육 환경 변화의 조건부 관점',rules:['learning-support','long-period','continuity','uncertainty']},
 major:{title:'전공 적성 탐색',purpose:'격국과 실제 학습·탐구·표현 경로를 바탕으로 탐색 관점 제공',rules:['structure','learning-expression','exploration','resource-balance']}
} as const;
