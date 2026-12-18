import {describeRealityTiming,projectRealityEventTiming,selectRealityHighlights} from './expert-reality-event-timing.js';
export {classifyRealityContact,projectRealityEventTiming,selectRealityHighlights} from './expert-reality-event-timing.js';
import type {ChapterMeaningReview} from './expert-chapter-meaning.js';
import type {ExpertReadingPanel,PreparedExpertReading} from './expert-reading-registry.js';
type Mode='timed'|'structured'|'thread';
type Mood='support'|'pressure'|'mixed'|'baseline';
type Rule=[support:string,pressure:string,baseline:string,action:string,caution:string];
const rules:Record<string,Rule>={
 wealth:['일이나 결과물에서 새 수입원을 찾는 쪽이 유리합니다.','돈을 불리는 것보다 새는 비용을 막는 게 먼저입니다.','돈의 기회와 실제로 손에 남는 돈을 따로 보세요.','들어올 돈, 확정 지출, 남는 돈을 나눠 적으세요.','수익률이나 매매 시점은 이 풀이로 정하지 마세요.'],
 career:['직함보다 결과물을 보여줄 수 있는 역할에서 강점이 드러납니다.','역할을 넓히기보다 책임과 권한을 먼저 맞추는 게 우선입니다.','직업 이름보다 어떤 결과를 만들어 어디에 쓰는지를 기준으로 보세요.','잘한 작업 하나를 결과·기여·근거로 정리하세요.','채용이나 승진이 정해졌다는 뜻은 아닙니다.'],
 business:['규모를 늘리기보다 이미 만든 결과를 매출로 연결하는 쪽이 유리합니다.','일을 더 받기 전에 비용과 납품 부담부터 줄이는 게 우선입니다.','만들 수 있는 것과 돈을 받을 수 있는 일을 구분하세요.','작은 단위로 가격·원가·납품 조건을 적어 확인하세요.','매출이나 계약 성사를 보장하지 않습니다.'],
 romance:['만남의 속도보다 대화와 약속이 꾸준히 이어지는 관계에 힘을 주는 쪽입니다.','친밀해지는 속도보다 서로 불편한 점을 말하고 조율하는 일이 먼저입니다.','새로운 자극만으로 관계를 밀기보다 서로에게 기대하는 것과 약속을 맞추는 쪽입니다.','다음 만남이나 연락에서 원하는 속도를 한 가지씩 서로 말해 보세요.','상대 마음이나 특정 만남·이별 날짜까지 뜻하지는 않습니다.'],
 marriage:['관계를 오래 끌고 가는 힘은 실제 생활 약속을 맞추는 데서 나옵니다.','결혼 날짜보다 돈·시간·역할에서 어긋나는 부분을 먼저 맞추세요.','결혼할 나이보다 두 사람이 합의할 수 있는 생활 방식이 기준입니다.','거주·돈·가사 중 가장 부담되는 주제를 구체적으로 이야기하세요.','혼인 성사나 배우자 행동을 정해 주는 풀이가 아닙니다.'],
 interpersonal:['사람을 넓게 만나기보다 일을 끝까지 같이 맞춰주는 사람에게 힘을 주는 쪽입니다.','친분에 기대기보다 도움의 범위와 결정권을 먼저 정하는 게 유리합니다.','관계의 수보다 누구와 어떤 역할을 주고받는지가 중요합니다.','공동 작업 전에 담당자와 마지막 결정을 내릴 사람을 정하세요.','구설이나 상대의 실제 행동을 예고하는 말은 아닙니다.'],
 academic:['공부한 내용을 꺼내 설명하고 써먹을 때 실력이 드러납니다.','분량을 늘리는 것보다 틀리는 유형을 고쳐 반복하는 게 먼저입니다.','학습량보다 배운 걸 적용할 수 있는지를 기준으로 잡으세요.','한 주제를 정해 직접 문제를 풀고 틀린 이유를 적으세요.','합격이나 객관적 능력을 예측하는 문장은 아닙니다.'],
 health:['생활 리듬을 일정하게 유지하는 쪽에 무게를 둡니다.','무리한 일정부터 덜어내고 회복 시간을 고정하는 게 우선입니다.','이 해설은 건강 예측 대신 생활 리듬을 점검하는 데 쓰세요.','수면과 휴식 시간이 얼마나 달라지는지 기록하세요.','건강 상태·진단·치료의 근거로 사용하지 마세요.'],
 family:['가족과 협의해서 역할을 나눌 때 각자 부담을 덜기 쉽습니다.','가족이라도 시간과 비용을 어디까지 맡을지 먼저 합의하세요.','가족의 마음을 단정하기보다 실제로 나눌 수 있는 역할부터 보세요.','이번 주에 서로 맡아야 할 일 하나씩을 정하세요.','가족의 의도나 실제 사건을 판정하지 않습니다.'],
};
const focus:Record<string,[string,string]>={
 'wealth.invest':['들어오는 돈보다 남는 돈을 먼저 챙기는 쪽입니다.','손실 한도와 현금 여유를 먼저 적고, 종목·매매 판단은 별도의 자료로 하세요.'],
 'romance.develop':['관계를 앞당기기보다 연락 빈도나 만남 간격을 맞추는 쪽입니다.','다음 연락이나 만남을 어느 정도로 원하는지 먼저 서로 말해 보세요.'],
 'romance.new':['첫 만남의 강한 인상보다 다음 약속이 자연스럽게 이어지는 데 무게를 두세요.','괜찮은 만남이라면 기다리기보다 부담 없는 다음 약속 한 번을 제안해 보세요.'],
};
const roleText:Record<string,string>={
 비견:'자기 기준과 주도권',겁재:'권한·자원을 나누는 문제',식신:'꾸준히 만들어 내는 결과',상관:'표현과 개선',편재:'외부에서 들어오는 기회와 자원',정재:'쌓고 관리하는 자원',정관:'서로 기대하는 약속과 역할',편관:'압박에 대응하고 경계를 정하는 일',정인:'준비와 안정감',편인:'독립적으로 해석하고 준비하는 방식',
};
const upward=new Set(['formed','strengthened','recovered']);
const downward=new Set(['limited','damaged','weakened','ended']);
const koreanMonth=(s:string)=>{const d=new Date(Date.parse(s)+9*3600000);return d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월';};
const resultTags=['결론','왜','시기','행동','주의'] as const;
/** Output-only projection. Rule meanings are traditional applications, not observed human events. */
export function projectExpertReality(prepared:PreparedExpertReading,p:ExpertReadingPanel,review?:ChapterMeaningReview,mode:'singleChart'|'pair'='singleChart'):ExpertReadingPanel{
 const domain=p.id.split('.')[0]!,rule=rules[domain];
 if(!rule||mode==='pair'||!['partial','bounded','clear'].includes(p.coverage)||!review||review.coverage==='withheld'||!p.claimIds.length)return p;
 const allowed=new Set(review?.claim.upstreamClaimRefs??p.claimIds);
 const paths=(review?.axes??[]).flatMap(a=>a.paths).filter(x=>x.claimIds.some(id=>allowed.has(id)));
 const c=prepared.person.chronology;
 const frameIds=new Set(c?.scenarios.flatMap(x=>x.frames.map(f=>f.id))??[]);
 const changes=(review?.axes??[]).flatMap(a=>a.changes).filter(x=>frameIds.has(x.afterId)&&x.change.claimIds.some(id=>allowed.has(id))&&(upward.has(x.change.state)||downward.has(x.change.state)));
 const hasUp=changes.some(x=>upward.has(x.change.state))||paths.some(x=>x.active);
 const hasDown=changes.some(x=>downward.has(x.change.state))||paths.some(x=>x.restricted);
 const mood:Mood=hasUp&&hasDown?'mixed':hasUp?'support':hasDown?'pressure':'baseline';
 const uncertain=!prepared.person.birth.time.known||prepared.person.assessment.scenarios.length!==1;
 const linkedTime=review?.axes.some(a=>a.records.some(x=>frameIds.has(x.frameId)&&x.record.claimIds.some(id=>allowed.has(id))))??false;
 const timingPicks=selectRealityHighlights(projectRealityEventTiming(prepared,domain,review));
 const grade:Mode=uncertain||!(linkedTime||changes.length||timingPicks.length)?'thread':changes.length||timingPicks.length?'timed':'structured';
 const evidence=[...new Set(paths.flatMap(x=>roleText[x.tenGod]?[roleText[x.tenGod]!]:[]))].slice(0,3);
 if(!paths.some(x=>x.active||x.restricted)&&!changes.length&&!timingPicks.length)return p;
 const selected=focus[p.id];
 const conclusion=selected?.[0]??(mood==='support'?rule[0]:mood==='pressure'||mood==='mixed'?rule[1]:rule[2]);
 const moments=[...new Set(changes.map(x=>x.at).sort().map(koreanMonth))];
 const references=(review?.axes??[]).flatMap(a=>a.pendingRecords).filter(x=>frameIds.has(x.frameId)&&x.record.certainty==='conditional'&&x.record.kind==='constraint'&&x.record.claimIds.some(id=>allowed.has(id)));
 const watch=[...new Set(references.map(x=>x.start).sort().map(koreanMonth))];
 const timing=timingPicks.length?timingPicks.map(describeRealityTiming).join(' '):moments.length?moments.join('·')+'에 이 주제에 연결되는 작용이 바뀝니다.':watch.length?(prepared.person.period?.monthCount===watch.length?'요청한 기간 내내':watch.join('·')+'에는')+' 같은 제약을 점검할 단서가 있습니다.':c?'이 해에는 위 기준을 기간 전체에 적용하세요.':'특정 달보다 타고난 구조를 기준으로 봅니다.';
 const investOpposition=p.id==='wealth.invest'&&review?.edges.some(e=>e.confirmedPressure.length);
 const why=investOpposition?'돈을 굴릴 기회와 그만큼 준비해 둘 여유가 같은 방향으로 움직이지 않습니다. 들어오는 기회가 커도 감당할 자금까지 늘었다는 뜻은 아닙니다.':evidence.length?'이 명식에서는 '+evidence.join(', ')+'을 함께 보는 주제입니다.':p.id==='romance.develop'?'배우자와 관련해 보는 요소와 본인의 친밀한 관계 자리를 상대방의 마음과 별개로 풉니다.':'명식에서 직접 연결되는 부분만 쓰고 상황이 필요한 판단은 행동 제안으로 분리했습니다.';
 const text=[(grade==='thread'?'이 풀이에서는 ':'')+conclusion,why,timing+(uncertain?' 출생 시간에 따라 시기가 달라질 수 있습니다.':''),selected?.[1]??rule[3],rule[4]];
 return {...p,paragraphs:text.map((s,i)=>'['+resultTags[i]+'] '+s)};
}

/** Monthly view keeps the full requested civil calendar and does not promote expired sources to events. */
export function projectExpertRealityMonths(prepared:PreparedExpertReading,reviews:readonly ChapterMeaningReview[]){
 const period=prepared.person.period;
 const c=prepared.person.chronology;
 if(!period||!c)return [];
 const events=reviews.filter(r=>r.coverage!=='withheld').flatMap(r=>projectRealityEventTiming(prepared,r.chapterId.split('.')[0]!,r));
 const timing=selectRealityHighlights(events);
 return Array.from({length:period.monthCount},(_,i)=>{
  const d=new Date(Date.UTC(period.startMonth.year,period.startMonth.month-1+i,15));
  const date=d.toISOString().slice(0,7);
  const month=koreanMonth(date+'-15T00:00:00Z');
  const start=new Date(Date.parse(date+'-01T00:00:00+09:00')).toISOString();
  const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-9*3600000).toISOString();
  const candidates=events.filter(x=>x.from<end&&x.untilExclusive>start);
  const distinct=[...new Map([...candidates.filter(x=>x.code!=='contact')].reverse().map(x=>[x.code+'|'+x.pillar,x])).values()].sort((a,b)=>b.rank-a.rank||a.from.localeCompare(b.from));
  const selected=distinct.filter(e=>e.cycle==='monthly').slice(0,3);
  const raw=[...new Map(candidates.filter(x=>x.code==='contact'&&x.cycle==='monthly').map(x=>[x.occurrence+'|'+x.reason+'|'+x.from,x])).values()];
  const rows=[...selected,...raw];
  const annualTiming=distinct.filter(e=>e.cycle!=='monthly').slice(0,2);
  return {month,timing:rows,annualTiming,highlight:timing.some(x=>x.month===date&&x.from<end&&x.untilExclusive>start),
   paragraphs:selected.length?selected.map(describeRealityTiming):['이 달에는 별도 사건으로 옮길 새 조합이 없어, 앞서 정한 연간 기준을 유지합니다.']};
 });
}
