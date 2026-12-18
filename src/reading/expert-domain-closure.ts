
import type {ExpertNatalResearchAssessment} from '../interpretation/expert-natal-research-assessment.js';
import type {FlowFrame,FlowRecord} from './expert-temporal-flow-series.js';
import {compareFlowFrames} from './expert-temporal-flow-series.js';
import {sortedUnique} from './expert-temporal-final-relations.js';
type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type Route=Scenario['gejuUse']['routes'][number];
export function reviewCareerRoutes(routes:readonly Route[],pattern:Pick<Scenario['patternJudgment'],'status'|'formation'|'monthLimits'>){
 return routes.filter(r=>/정관이 인성|칠살이 인성|식신이 칠살/.test(r.action)).map(r=>{
  const conditions={rooted:r.helper.activeRoots.length>0&&r.helper.limitations.length===0,connected:r.active&&r.completed,balanceResolved:!r.balancePending,noOpposing:r.opposing.length===0,monthClear:!(pattern.monthLimits?.length),patternFormed:pattern.formation==='formed'&&['established','rescued','changed'].includes(pattern.status)};
  const confirmed=r.state==='confirmed'&&Object.values(conditions).every(Boolean);
  return {kind:r.action.includes('식신이 칠살')?'food_kill':'officer_resource',action:r.action,helper:r.helper,conditions,state:confirmed?'confirmed':r.state==='withheld'?'withheld':'conditional',upstreamState:r.state,holds:Object.entries(conditions).filter(([,ok])=>!ok).map(([k])=>k)};
 });
}
export type DomainTarget={domain:string;keys:readonly string[]};
const valid=(r:FlowRecord)=>r.certainty==='confirmed'&&r.claimIds.length>0&&r.recordRefs.length>0&&r.evidence.length>0;
const exact=(a:readonly string[],b:readonly string[])=>JSON.stringify(sortedUnique(a))===JSON.stringify(sortedUnique(b));
const parentKeys=(f:FlowFrame)=>f.layers.filter(l=>l.kind!=='monthly').map(l=>l.occurrenceKey);
const negative=(r:FlowRecord)=>['limited','damaged','weakened','lost','countered'].includes(r.state);
const restored=(r:FlowRecord)=>['rescued','strengthened','partially_strengthened','reinforced','maintained','working','preserved','available'].includes(r.state);
const targetDomains=(key:string,targets:readonly DomainTarget[])=>sortedUnique(targets.filter(t=>t.keys.includes(key)).map(t=>t.domain));
export function reviewMonthlySupport(frames:readonly FlowFrame[],parents:readonly FlowFrame[],targets:readonly DomainTarget[]){
 const ordered=[...frames].sort((a,b)=>a.start.localeCompare(b.start));
 const results=[];
 for(const f of ordered){
  const m=f.layers.find(l=>l.kind==='monthly');
  if(!m||m.start!==f.start||!f.eligible||!f.dayunKnown||!f.layers.some(l=>l.kind==='annual')||!f.layers.some(l=>l.kind==='dayun'))continue;
  const window=ordered.filter(x=>x.start>=m.start&&x.endExclusive<=m.endExclusive&&x.layers.some(l=>l.occurrenceKey===m.occurrenceKey));
  if(!window.length||window.at(-1)?.endExclusive!==m.endExclusive||window.some((x,i)=>!x.eligible||!x.dayunKnown||!exact(parentKeys(x),parentKeys(f))||i>0&&window[i-1]?.endExclusive!==x.start))continue;
  const next=ordered.find(x=>x.start===m.endExclusive&&x.eligible&&x.dayunKnown&&exact(parentKeys(x),parentKeys(f))&&x.layers.some(l=>l.kind==='monthly'&&l.occurrenceKey!==m.occurrenceKey));
  if(!next)continue;
  for(const r of f.records.filter(r=>valid(r)&&r.kind!=='climate'&&restored(r)&&r.sourceOccurrences.includes(m.occurrenceKey))){
   const domains=targetDomains(r.target,targets);
   if(!domains.length)continue;
   const prior=parents.filter(p=>p.eligible&&p.dayunKnown&&p.layers.length===2&&exact(parentKeys(p),parentKeys(f))&&p.start<=m.start&&p.endExclusive>=m.endExclusive);
   const parent=prior.find(p=>p.records.filter(x=>x.key===r.key).length===1&&p.records.some(x=>x.key===r.key&&valid(x)&&negative(x)&&exact(x.routeKeys,r.routeKeys)));
   if(!parent)continue;
   const enter=compareFlowFrames(parent,f,'overlay').changes.find(x=>x.key===r.key&&x.certainty==='confirmed'&&['recovered','strengthened'].includes(x.state));
   if(!enter)continue;
   const inside=window.map(x=>x.records.filter(z=>z.key===r.key));
   if(inside.some(rs=>rs.length!==1||!rs[0]||!valid(rs[0])||!restored(rs[0])||!exact(rs[0].routeKeys,r.routeKeys)||!rs[0].sourceOccurrences.includes(m.occurrenceKey)))continue;
   const end=compareFlowFrames(window.at(-1)!,next).changes.find(x=>x.key===r.key&&x.certainty==='confirmed'&&['limited','damaged','weakened','ended'].includes(x.state));
   if(!end)continue;
   results.push({domains,target:r.target,month:m.occurrenceKey,start:m.start,endExclusive:m.endExclusive,parentFrameId:parent.id,frameIds:window.map(x=>x.id),nextFrameId:next.id,enter,end,claimIds:sortedUnique([...enter.claimIds,...end.claimIds,...inside.flatMap(rs=>rs.flatMap(z=>z.claimIds))]),annualExtensionAuthorized:false as const});
  }
 }
 return results;
}
export function reviewDomainRelations(frames:readonly FlowFrame[],targets:readonly DomainTarget[]){
 return [...frames].filter(f=>f.eligible).sort((a,b)=>a.start.localeCompare(b.start)).flatMap(f=>{
  const actions=f.records.filter(r=>r.kind==='action'&&valid(r));
  const relations=f.records.filter(r=>r.kind==='relation'&&r.role==='direct_method_relation'&&['complementary','actual_opposition','conditional_coexistence'].includes(r.state)&&r.claimIds.length>0&&r.evidence.length>0).flatMap(r=>{
   const members=r.target.split(' / ').flatMap(s=>{try{const p:unknown=JSON.parse(s);if(!Array.isArray(p)||p.length!==3||!p.every(v=>typeof v==='string'))return [];return [{method:p[0] as string,target:p[1] as string,role:p[2] as string}];}catch{return [];}});
   if(members.length!==2)return [];
   const mapped=members.map(m=>({...m,domains:targetDomains(m.target,targets),confirmed:actions.some(a=>a.method===m.method&&a.target===m.target&&a.role===m.role&&a.claimIds.some(id=>r.claimIds.includes(id))&&a.recordRefs.some(id=>r.recordRefs.includes(id)))}));
   if(mapped.some(m=>!m.domains.length)||!mapped[0]!.domains.some(d=>mapped[1]!.domains.some(e=>d!==e)))return [];
   const state=valid(r)&&mapped.every(m=>m.confirmed)?r.state:r.state==='conditional_coexistence'?'conditional_coexistence':'withheld';
   return [{state,upstreamState:r.state,members:mapped,recordKey:r.key,claimIds:r.claimIds,evidence:r.evidence,recordRefs:r.recordRefs}];
  });
  const scoped=actions.flatMap(a=>{const purposes=a.conditions.filter(c=>c==='목적:supports'||c==='목적:constrains');const domains=targetDomains(a.target,targets);return purposes.length===1&&domains.length?[{domains,target:a.target,method:a.method,purpose:purposes[0]==='목적:supports'?'supports':'constrains',recordKey:a.key,claimIds:a.claimIds,evidence:a.evidence}]:[];});
  const differences=scoped.flatMap(a=>scoped.filter(b=>a.target!==b.target&&a.purpose!==b.purpose&&a.domains.includes('wealth')&&b.domains.includes('career')).map(b=>({wealth:a,career:b,oppositionInferred:false as const})));
  return relations.length||differences.length?[{frameId:f.id,start:f.start,endExclusive:f.endExclusive,relations,differences,coexistence:relations.some(r=>r.state==='complementary')&&relations.some(r=>r.state==='actual_opposition'),nettingAuthorized:false as const,claimIds:sortedUnique([f.finalClaimId,...relations.flatMap(r=>r.claimIds),...differences.flatMap(d=>[...d.wealth.claimIds,...d.career.claimIds])])}]:[];
 });
}

export function reviewNatalDomainDirections(n:Scenario,targets:readonly DomainTarget[]){
 const candidates=n.integratedYongshin.methods.flatMap(m=>m.candidates.filter(c=>c.certainty==='confirmed'&&(c.direction==='favorable'||c.direction==='unfavorable')).flatMap(c=>c.paths.flatMap(p=>{
   const domains=targetDomains(p.key,targets);
   return domains.length&&m.claimId&&m.sourceRefs.length&&m.factRefs.length?[{domains,key:p.key,method:m.method,direction:c.direction,action:c.action,conditions:c.conditions,risks:c.risks,claimId:m.claimId}]:[];
 })));
 return candidates.flatMap(a=>candidates.filter(b=>a.key!==b.key&&a.direction!==b.direction&&a.domains.includes('wealth')&&b.domains.includes('career')).map(b=>({wealth:a,career:b,oppositionInferred:false as const,claimIds:sortedUnique([a.claimId,b.claimId,n.integratedYongshin.claim.claimId])})));
}