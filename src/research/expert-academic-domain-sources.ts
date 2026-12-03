import type { SourceReference } from '../contracts/interpretation.js';
import { GENERAL_NATAL_USEFUL_READING_SOURCE } from './general-natal-useful-reading-candidate.js';

export const ACADEMIC_CLASSICS = [
  {sourceId:'SRC-EXPERT-ACADEMIC-SANMING-20261201',sourceType:'classical_text',title:'三命通會 (四庫全書本)',language:'zh-Hant',locator:{volume:'03',section:'論學堂詞館（魁星科名附）'},url:'https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷03',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'전자 전사본. 학업 정전과 문장, 식·관·인과의 조건부 결속. 학당 자체의 계산이나 과거 급제 예측은 채택하지 않음.'},
  {sourceId:'SRC-EXPERT-ACADEMIC-ZIPING-20261201',sourceType:'classical_text',title:'子平真詮',language:'zh-Hant',locator:{section:'論印、論印取運'},url:'https://libokang.com/zh-hant/classics/bazi/子平真詮原文/',accessedAt:'2026-12-01',provenanceTier:'cross_reference',notes:'Libo 전자 원문 제35·36절과 동리서재 검색 발췌 대조. 동리서재 본문 재접속 실패. 인의 생조, 관과 인 및 과다한 인과 식상의 조건. 독립 인쇄판 미대조; 현대 시험의 직접 근거 아님.'},
] as const satisfies readonly SourceReference[];
export const ACADEMIC_RULES=[
  {id:'learning-support',sourceIds:[GENERAL_NATAL_USEFUL_READING_SOURCE.sourceId,ACADEMIC_CLASSICS[1].sourceId],basis:'인수의 생신과 기존 T5 학습·수용 의미',condition:'정인·편인의 정확한 위치와 기존 실제 기능',counterexample:'인성의 존재만 확인되거나 근·계절·제어 조건이 제한됨',application:'교육 자료를 받아들이고 이해하는 구조적 관점'},
  {id:'learning-expression',sourceIds:[GENERAL_NATAL_USEFUL_READING_SOURCE.sourceId,ACADEMIC_CLASSICS[0].sourceId],basis:'기존 T5 식상 표현 의미와 학당회식·문장 문맥',condition:'식신·상관의 실제 경로 및 인성·식상의 연결 여부',counterexample:'식상의 등장만으로 문장·학습 능력을 판정할 수 없음',application:'배운 내용을 설명·정리·표현하는 탐색 관점'},
  {id:'assessment-context',sourceIds:[ACADEMIC_CLASSICS[0].sourceId,ACADEMIC_CLASSICS[1].sourceId],basis:'과거·한림이라는 역사적 평가 맥락 및 관인·인식의 조건',condition:'기존 관인 관련 격국 경로의 정확한 성립 상태',counterexample:'관성의 존재나 국소 연결 후보만으로 격 전체를 확정할 수 없음',application:'현대 평가 요구와 준비의 연결 관점'},
] as const;
export const ACADEMIC_SOURCES=[GENERAL_NATAL_USEFUL_READING_SOURCE,...ACADEMIC_CLASSICS] as const;
export const ACADEMIC_LIMIT='전통적 구조의 연구용 해석이며 합격·불합격, 성적, 지능, 재능, 학교 입학이나 전공 성공을 예측하지 않습니다. 실제 관심·성취·능력·교육 여건이 학업 선택의 직접 근거입니다.';
export const ACADEMIC_CHAPTERS=['학습 성향','시험','진학','전공 탐색'] as const;
