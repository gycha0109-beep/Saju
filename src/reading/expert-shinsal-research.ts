import type {CanonicalSajuSnapshot,EarthlyBranch,PillarSlot} from '../contracts/calculation.js';
import type {SourceReference} from '../contracts/interpretation.js';
import type {ExpertNatalResearchAssessment} from '../interpretation/expert-natal-research-assessment.js';
import type {ExpertTemporalChronology} from './expert-temporal-chronology.js';
import {sortedUnique} from './expert-temporal-final-relations.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Chronology=ExpertTemporalChronology['scenarios'][number];
export const SHINSAL_SOURCES=[
 {sourceId:'SRC-EXPERT-SANMING-SIKU-03-MA',sourceType:'classical_text',title:'三命通會（四庫全書本）',locator:{volume:'03',section:'論驛馬'},url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷03',language:'zh-Hant',provenanceTier:'cross_reference',accessedAt:'2026-12-01'},
 {sourceId:'SRC-EXPERT-SANMING-SIKU-02-HUAGAI',sourceType:'classical_text',title:'三命通會（四庫全書本）',locator:{volume:'02',section:'論將星華蓋'},url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷02',language:'zh-Hant',provenanceTier:'cross_reference',accessedAt:'2026-12-01'},
 {sourceId:'SRC-EXPERT-SANMING-SIKU-02-XIANCHI',sourceType:'classical_text',title:'三命通會（四庫全書本）',locator:{volume:'02',section:'論咸池（按語 포함）'},url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷02',language:'zh-Hant',provenanceTier:'cross_reference',accessedAt:'2026-12-01'},
 {sourceId:'SRC-EXPERT-SANMING-SIKU-02-HE',sourceType:'classical_text',title:'三命通會（四庫全書本）',locator:{volume:'02',section:'論支元六合 / 論支元三合'},url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷02',language:'zh-Hant',provenanceTier:'cross_reference',accessedAt:'2026-12-01'}
] as const satisfies readonly SourceReference[];
const GROUPS=[
 {members:['인','오','술'],horse:'신',canopy:'술',peach:'묘'},
 {members:['신','자','진'],horse:'인',canopy:'진',peach:'유'},
 {members:['사','유','축'],horse:'해',canopy:'축',peach:'오'},
 {members:['해','묘','미'],horse:'사',canopy:'미',peach:'자'}
] as const;
export const SHINSAL_CATALOG=[
 {id:'horse',label:'역마(驛馬)',source:SHINSAL_SOURCES[0].sourceId,scope:'year_branch_to_other_pillars',passageAnchor:'寅午戌生人馬在申',exceptions:['空亡','破敗','祿','生旺'],domain:'career',temporal:'bounded_occurrence',meaning:'역마는 전통 문헌에서 변동·왕래의 관찰 표지입니다. 생왕·공망·파패·록 등의 조건에 따라 달리 논합니다.'},
 {id:'canopy',label:'화개(華蓋)',source:SHINSAL_SOURCES[1].sourceId,scope:'year_branch_to_other_pillars',passageAnchor:'三合底處得庫謂之華葢',exceptions:['正印','庫墓','破與衝'],domain:'career',temporal:'unverified',meaning:'화개는 삼합의 묘고 위치를 쓰며 문헌에서 술예(術藝)의 관점과 인성·묘고·충파 등의 조건을 함께 논합니다.'},
 {id:'peach',label:'함지(咸池·도화살)',source:SHINSAL_SOURCES[2].sourceId,scope:'year_branch_to_other_pillars_candidate',passageAnchor:'五行沐浴之地名咸池',exceptions:['天干納音於地同類','生旺死絶'],domain:'romance',temporal:'candidate_only',meaning:'함지는 삼합의 목욕 위치를 쓰는 역사적 관계·욕구 관련 관찰 표지입니다. 사고전서본 주석은 천간 납음의 동류 조건도 요구합니다.'}
] as const;
const SLOTS=['month','day','hour'] as const;
const KO:Record<PillarSlot,string>={year:'연주',month:'월주',day:'일주',hour:'시주'};
export function shinsalTarget(id:typeof SHINSAL_CATALOG[number]['id'],branch:EarthlyBranch):EarthlyBranch|undefined{
 return GROUPS.find(g=>(g.members as readonly string[]).includes(branch))?.[id];
}
export function evaluateResearchShinsal(snapshot:CanonicalSajuSnapshot,n?:Scenario,c?:Chronology){
 const year=snapshot.pillars.year;
 const rules=SHINSAL_CATALOG.map(rule=>{
  const target=year.status==='resolved'?shinsalTarget(rule.id,year.value.branch.value):undefined;
  const hits=SLOTS.flatMap(slot=>{
   const pillar=snapshot.pillars[slot];
   if(!target||pillar.status!=='resolved'||pillar.value.branch.value!==target)return [];
   const rootPaths=n?.bingyakUse.paths.filter(p=>p.rootPositions.includes(slot)&&p.channel==='visible_stem')??[];
   const contact=snapshot.derivedFacts.structuralRelations;
   const contacts=contact?.status==='resolved'?contact.value.filter(r=>r.participants.some(p=>p.pillar===slot&&p.component==='branch')):[];
   const restrictions=rootPaths.filter(p=>p.state==='damaged'||p.state==='conditional');
   const effective=rootPaths.filter(p=>p.state==='effective');
   // This is only a structural qualifier of the host, not proof of the star's efficacy.
   const context=!n||rootPaths.length===0?'unsettled':restrictions.length?'restricted_host':effective.length?'working_host':'unsettled';
   const meaning=rule.id==='peach'?'지지 일치 후보이며 납음 조건 및 현대 연애 의미는 미확정입니다.':rule.id==='horse'?
     context==='working_host'?'변동·왕래 표지가 있는 자리에 유효 통근 경로도 관찰됩니다. 실제 이동·직업 변화의 성립 조건은 별도입니다.':context==='restricted_host'?'변동 표지의 자리와 결속된 통근 경로에 제약 또는 조건부 근거가 있어 원활한 변동으로 읽지 않습니다.':'변동 표지는 관찰되나 그 자리의 실제 기능과 전통 예외 조건은 미확정입니다.':
     context==='working_host'?'술예 관련 역사적 보조 표지와 유효한 근 경로가 공존합니다. 실제 기술이나 직업 적성을 확정하지 않습니다.':context==='restricted_host'?'술예 관련 표지와 근의 제한이 함께 관찰되어 단독 긍정 해석을 하지 않습니다.':'술예 관련 표지만 확인되며 실제 기능을 확정하지 않습니다.';
   return [{slot,target,context,meaning,rootPaths:rootPaths.map(p=>({id:p.id,state:p.state,stem:p.stem,role:p.role})),contactIds:contacts.map(r=>r.relationId),factRefs:['pillars.year','pillars.'+slot,'derivedFacts.hiddenStems.'+slot,'derivedFacts.structuralRelations'],upstreamIds:rootPaths.length&&n?[n.bingyakUse.claim.claimId]:[]}];
  });
  const temporal=target&&c&&rule.temporal!=='unverified'?c.periodSummaries.filter(p=>p.pillar.slice(1)===target).map(p=>({kind:p.kind,pillar:p.pillar,occurrenceKey:p.occurrenceKey,intervals:p.observedIntervals,claimIds:p.independentClaimIds,meaning:rule.id==='horse'?'원문 행년 역마의 지지 일치 관찰. 운의 실제 기능은 별도 판정.':'함지 목욕 위치 일치 후보. 납음·실효 미확정.'})):[];
  const incomplete=year.status!=='resolved'||SLOTS.some(slot=>snapshot.pillars[slot].status!=='resolved');
  return {rule,target,hits,temporal,calculationState:hits.length?rule.id==='peach'?'candidate_match':'branch_match':incomplete?'incomplete':'not_observed',meaningState:hits.length&&rule.id!=='peach'?'conditional_context':'calculation_only',factRefs:sortedUnique(['pillars.year',...SLOTS.map(s=>'pillars.'+s),...hits.flatMap(h=>h.factRefs)]),upstreamIds:sortedUnique([...hits.flatMap(h=>h.upstreamIds),...temporal.flatMap(t=>t.claimIds),...(temporal.length&&c?[c.claim.claimId]:[])])};
 });
 const paragraphs=rules.flatMap(r=>[r.rule.label+': '+(r.target??'미확정')+' 대상 · '+(r.hits.length?r.hits.map(h=>KO[h.slot]+' '+h.target).join('·'):r.calculationState==='incomplete'?'미확정 기둥 있음':'관찰된 일치 없음')+'. '+r.rule.meaning,...r.hits.map(h=>KO[h.slot]+' — '+h.meaning),...r.temporal.map(t=>t.kind+' '+t.pillar+' '+t.intervals.map(i=>i.start+'~'+i.endExclusive).join(', ')+' '+t.meaning)]);
 return {rules,paragraphs:[...paragraphs,'연지 기준 문헌 한정 후보입니다. 일지 기준 확장, 납음·공망·신살 간 전체 예외 결산은 미완료이며 기존 용신·격국이나 현실 길흉을 변경하지 않습니다.'],researchOnly:true as const,productReleaseAuthorized:false as const};
}

/** Witness scope is separate from the earlier calculation candidate and its Claim. */
export const XIANCHI_BASE_WITNESS={
 sourceId:'SRC-EXPERT-SANMING-02-XIANCHI-BASE',sourceType:'classical_text',title:'三命通會 卷二',locator:{volume:'2',section:'論咸池'},url:'https://zh.wikisource.org/wiki/三命通會/卷二',language:'zh-Hant',provenanceTier:'cross_reference',accessedAt:'2026-12-01'
} as const satisfies SourceReference;
export function compareXianchiWitnesses(result:ReturnType<typeof evaluateResearchShinsal>){
 const peach=result.rules.find(r=>r.rule.id==='peach')!;
 return {baseWitness:XIANCHI_BASE_WITNESS.sourceId,annotatedWitness:SHINSAL_SOURCES[2].sourceId,
   branchMatches:peach.hits.map(h=>({slot:h.slot,target:h.target})),baseState:peach.hits.length?'branch_match':peach.calculationState,
   sikuAdditionalCondition:'nayin_same_element_unresolved' as const,universalNayinRequired:false as const,modernRomanceAuthority:false as const,
   paragraphs:['삼명통회 일반 전사본 권2 논함지는 삼합 목욕 위치의 지지 대응을 기록합니다. 사고전서본 권02의 별도 안어는 납음 동류 조건을 명시합니다. 두 문헌 층위를 하나의 보편 필수 조건으로 합치지 않습니다.',
     peach.hits.length?'기본 지지 일치는 관찰됐으나 사고전서본 추가 납음 적용은 미확정입니다.':'관찰된 지지 일치가 없거나 미확정 기둥이 있습니다.',
     '함지의 역사적 표현은 현대 연애의 성사·재회·외도·상대방의 행동 예측으로 전환하지 않습니다.']};
}