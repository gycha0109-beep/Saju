import {getHeavenlyStemElement} from 'manseryeok';
import type {EarthlyBranch,FiveElement,PillarSlot,HeavenlyStem} from '../contracts/calculation.js';
import type {InterpretationClaim,EvidenceIndexEntry} from '../contracts/interpretation.js';
import {seasonalElementPhase} from '../research/i20-relative-force-evidence.js';
import {getHiddenStemMembership} from '../calculation/hidden-stems.js';
import {reviewV11MonthRootEffects} from './expert-v11-month-root-effects.js';
import {contentId,sortedUnique} from './expert-temporal-final-relations.js';
import type {PreparedExpertReading} from './expert-reading-registry.js';
const METHOD={id:'M-EXPERT-V11-ROOT-COMPETING',version:'1.0.0-research'} as const;
export const COMPETING_ROOT_SOURCES=[
 {id:'SRC-V11-XU-CENTERED-HALF-BUREAU',url:'https://www.mastervt.com/books/zipingzhenquanpingzhu/juan-1/chapter-009',section:'子平真詮評注 論刑沖會合解法 徐注',scope:'centered half-bureau and birth-storage pair with visible output; position and opposing clash matter'},
 {id:'SRC-V11-REN-YIN-HAI-GENERATION',url:'https://guoxue3000.com/tw/books/378/chapters/57',section:'滴天髓闡微 合局 任氏注',scope:'Yin month Hai water generating Yin wood with visible rooted wood; resource route not automatic water transformation'},
 {id:'SRC-V11-ZIPING-LOCAL-RELIEF-COMPETITION',url:'https://www.donglishuzhai.net/chapter/3720.html',section:'子平真詮 七 論刑沖會合解法',scope:'specific month relief and duplicate punishment reactivation; not global precedence'}
] as const;
const slots=['year','month','day','hour'] as const;
const groups:readonly {branches:readonly [EarthlyBranch,EarthlyBranch,EarthlyBranch];element:FiveElement}[]=[
 {branches:['해','묘','미'],element:'목'},{branches:['인','오','술'],element:'화'},{branches:['사','유','축'],element:'금'},{branches:['신','자','진'],element:'수'}
];
const controller:Record<FiveElement,FiveElement>={목:'금',화:'수',토:'목',금:'화',수:'토'};
const soft=new Set(['scoped_break','disputed_break','branch_break','general_break_disputed']);
const principal:Record<EarthlyBranch,HeavenlyStem>={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
type Node={slot:PillarSlot;branch:EarthlyBranch;stem:HeavenlyStem};
type Contact={id:string;kind:string;positions:readonly PillarSlot[]};
type Finding={id:string;kind:string;element?:FiveElement;members:PillarSlot[];state:'supported'|'blocked'|'structural_only';conditions:string[];contactIds:string[];counterIds:string[];exposureSlots:PillarSlot[]};
const clash=(c:Contact)=>c.kind==='branch_clash';
const punishment=(c:Contact)=>['punishment','punishment_contact'].includes(c.kind);
const pair=(a:PillarSlot,b:PillarSlot,c:Contact)=>c.positions.length===2&&c.positions.includes(a)&&c.positions.includes(b);
const adjacent=(a:PillarSlot,b:PillarSlot)=>Math.abs(slots.indexOf(a)-slots.indexOf(b))===1;
const elem=getHeavenlyStemElement;
function analyze(nodes:Node[],contacts:Contact[],free:(s:PillarSlot)=>boolean,command:FiveElement,roots:readonly {slot:PillarSlot;stem:HeavenlyStem;element:FiveElement;monthLocalState:string}[]){
 const out:Finding[]=[];
 const active=contacts.filter(c=>!soft.has(c.kind));
 for(const g of groups){
  const present=g.branches.map(b=>nodes.filter(n=>n.branch===b));
  if(present.every(p=>p.length))continue;
  for(const [x,y] of [[0,1],[1,2],[0,2]] as const)for(const a of present[x]!)for(const b of present[y]!){
   const members=[a.slot,b.slot],arch=x===0&&y===2;
   const hits=active.filter(c=>c.positions.some(q=>members.includes(q)));
   const shallow=hits.filter(c=>['six_harm','harm','punishment_contact','punishment','self_punishment_contact'].includes(c.kind)&&c.positions.every(q=>{const n=nodes.find(n=>n.slot===q);return !!n&&!getHiddenStemMembership(n.branch).some(h=>elem(h)===controller[g.element]);})&&!roots.some(r=>members.includes(r.slot)&&r.element===g.element&&['lost','damaged','limited'].includes(r.monthLocalState)));
   const competing=hits.filter(c=>!shallow.includes(c));
   const exposed=nodes.filter(n=>free(n.slot)&&elem(n.stem)===g.element&&roots.some(r=>members.includes(r.slot)&&r.stem===n.stem&&!['lost','damaged','limited'].includes(r.monthLocalState)));
   const counter=nodes.filter(n=>free(n.slot)&&elem(n.stem)===controller[g.element]&&roots.some(r=>r.stem===n.stem&&['working','light'].includes(r.monthLocalState)));
   const season=['旺','相'].includes(seasonalElementPhase(command,g.element));
   const state=adjacent(a.slot,b.slot)&&season&&exposed.length>0&&!competing.length&&!counter.length?'supported':competing.length||counter.length?'blocked':'structural_only';
   out.push({id:(arch?'xu_arch:':'xu_half:')+a.slot+'|'+b.slot,kind:arch?'xu_birth_storage_visible_center':'xu_centered_half_bureau',element:g.element,members,state,conditions:[arch?'birth_storage_with_visible_output':'center_and_birth_or_storage','not_literal_complete_bureau','adjacent_positions','seasonal_support','free_exact_output_exposure','no_competing_contact_or_rooted_visible_controller','shallow_harm_punishment_only_when_no_output_controller_or_confirmed_damage'],contactIds:hits.map(c=>c.id),counterIds:[...competing.map(c=>c.id),...counter.map(n=>'natal:'+n.slot)],exposureSlots:exposed.map(n=>n.slot)});
  }
 }
 const m=nodes.find(n=>n.slot==='month');
 if(m)for(const attacker of nodes.filter(n=>n.slot!=='month'&&n.branch==='묘')){
  const original=active.filter(c=>pair(m.slot,attacker.slot,c)&&(m.branch==='자'?punishment(c):m.branch==='유'?clash(c):false));
  const alternate=active.filter(c=>c.positions.includes(attacker.slot)&&!c.positions.includes('month')&&c.positions.length===2&&(m.branch==='자'?clash(c)&&nodes.some(n=>c.positions.includes(n.slot)&&n.branch==='유'):m.branch==='유'?punishment(c)&&nodes.some(n=>c.positions.includes(n.slot)&&n.branch==='자'):false));
  if(original.length!==1||alternate.length!==1)continue;
  const union=sortedUnique([...original[0]!.positions,...alternate[0]!.positions]) as PillarSlot[];
  const others=active.filter(c=>c.positions.some(q=>union.includes(q))&&c.id!==original[0]!.id&&c.id!==alternate[0]!.id);
  const exposed=nodes.filter(n=>n.stem===principal[m.branch]&&free(n.slot));
  const state=others.length===0&&exposed.length>0?'supported':others.length?'blocked':'structural_only';
  out.push({id:'ziping_month_relief:'+original[0]!.id,kind:'ziping_month_relief_by_other_contact',element:elem(principal[m.branch]),members:['month'],state,conditions:['exact_zi_mao_you_source_configuration','month_contact_and_other_contact_distinct','no_additional_operating_contact','exact_exposed_month_principal'],contactIds:[original[0]!.id,alternate[0]!.id],counterIds:others.map(c=>c.id),exposureSlots:exposed.map(n=>n.slot)});
 }
 // Ren's early-spring Yin-Hai example: water is a generating route, not erased.
 const yin=nodes.find(n=>n.slot==='month'&&n.branch==='인');
 if(yin)for(const hai of nodes.filter(n=>n.branch==='해'&&adjacent(n.slot,yin.slot))){
  const members=[yin.slot,hai.slot],bindings=active.filter(c=>c.kind==='branch_six_combination'&&pair(yin.slot,hai.slot,c));
  if(bindings.length!==1)continue;
  const other=active.filter(c=>c.id!==bindings[0]!.id&&c.positions.some(q=>members.includes(q)));
  const metal=nodes.filter(n=>elem(n.stem)==='금'&&roots.some(r=>r.element==='금'&&r.stem===n.stem&&!['lost','damaged','limited'].includes(r.monthLocalState)));
  const water=nodes.filter(n=>!members.includes(n.slot)&&['자','해'].includes(n.branch)&&!active.some(c=>c.positions.includes(n.slot)&&c.positions.some(q=>members.includes(q))));
  const day=nodes.find(n=>n.slot==='day'),hour=nodes.find(n=>n.slot==='hour');
  // The cited Ren example has a remote Geng-Yi pair separated by Bing:
  // the author explicitly retains rooted Yi. Do not equate this with
  // a general ruling that every nonadjacent stem combination is ineffective.
  const renRemoteWood=hai.slot==='year'&&hai.stem==='신'&&yin.stem==='경'&&day?.stem==='병'&&day.branch==='자'&&hour?.stem==='을'&&hour.branch==='미'&&roots.some(r=>r.slot==='hour'&&r.stem==='을'&&!['lost','damaged','limited'].includes(r.monthLocalState))&&!metal.length;
  const wood=nodes.filter(n=>elem(n.stem)==='목'&&((free(n.slot)&&roots.some(r=>r.stem===n.stem&&!['lost','damaged','limited'].includes(r.monthLocalState)&&(members.includes(r.slot)||['working','light'].includes(r.monthLocalState))))||(renRemoteWood&&n.slot==='hour'&&n.stem==='을')));

  const blockedRoot=roots.filter(r=>members.includes(r.slot)&&r.element==='목'&&['lost','damaged','limited'].includes(r.monthLocalState));
  const state=command==='목'&&wood.length>0&&water.length>0&&!other.length&&!metal.length&&!blockedRoot.length?'supported':other.length||metal.length||blockedRoot.length?'blocked':'structural_only';
  out.push({id:'ren_yin_hai:'+yin.slot+'|'+hai.slot,kind:'ren_yin_hai_water_generates_wood',element:'목',members,state,conditions:['yin_month_and_adjacent_hai','exact_six_combination','independent_water_principal','free_exact_rooted_wood_exposure','no_operating_competition_or_rooted_metal_control','no_water_root_conversion_inferred',...(renRemoteWood?['ren_source_remote_geng_yi_with_intervening_bing_and_rooted_yi']:[])],contactIds:bindings.map(c=>c.id),counterIds:[...other.map(c=>c.id),...metal.map(n=>'natal:'+n.slot),...blockedRoot.map(r=>'natal:'+r.slot+':'+r.stem)],exposureSlots:wood.map(n=>n.slot)});
  if(state==='supported'&&renRemoteWood)out.push({id:'ren_yin_hai:hour_storage',kind:'ren_yin_hai_separate_yi_storage_root',element:'목',members:['hour'],state:'supported',conditions:['same_source_yin_hai_generation','exact_rooted_yi_in_wei','remote_geng_yi_with_intervening_bing','source_specific_local_support_only'],contactIds:bindings.map(c=>c.id),counterIds:[],exposureSlots:['hour']});
 }
 const zi=nodes.filter(n=>n.branch==='자'),mao=nodes.filter(n=>n.branch==='묘'),xu=nodes.filter(n=>n.branch==='술');
 if(zi.length===1&&mao.length===2&&xu.length===1&&adjacent(mao[0]!.slot,mao[1]!.slot)){
  const z=zi[0]!,x=xu[0]!;
  const bindings=active.filter(c=>c.kind==='branch_six_combination'&&c.positions.includes(x.slot)&&mao.some(n=>c.positions.includes(n.slot)));
  const nearest=mao.filter(n=>adjacent(n.slot,x.slot)&&bindings.some(c=>pair(n.slot,x.slot,c)));
  const unbound=nearest.length===1?mao.find(n=>n.slot!==nearest[0]!.slot):undefined;
  const reactivated=unbound?active.filter(c=>punishment(c)&&pair(z.slot,unbound.slot,c)):[];
  out.push({id:'ziping_duplicate_mao:'+z.slot,kind:'ziping_duplicate_punishment_reactivated',members:unbound?[z.slot,unbound.slot]:[z.slot,...mao.map(n=>n.slot)],state:unbound&&reactivated.length===1?'supported':'structural_only',conditions:['one_zi_two_adjacent_mao_one_xu','unique_adjacent_mao_xu_binding','remaining_mao_zi_punishment_exact','contact_reactivation_not_root_destruction'],contactIds:[...bindings.map(c=>c.id),...reactivated.map(c=>c.id)],counterIds:[],exposureSlots:[]});
 }
 return out;
}
export function reviewV11CompetingRootEffects(p:PreparedExpertReading){
 const previous=reviewV11MonthRootEffects(p),snap=p.person.snapshot;
 const scenarios=previous.scenarios.map((s,i)=>{
  const base=previous.previous.previous.previous.previous.scenarios[i]!,original=p.person.assessment.scenarios[i]!,relations=snap.derivedFacts.structuralRelations;
  const nodes:Node[]=slots.flatMap(slot=>{const q=snap.pillars[slot];return q.status==='resolved'?[{slot,branch:q.value.branch.value,stem:q.value.stem.value}]:[];});
  const free=(slot:PillarSlot)=>relations?.status==='resolved'&&!relations.value.some(r=>r.participants.some(q=>q.pillar===slot&&q.component==='stem'));
  const valid=s.status==='resolved'&&nodes.length===4&&relations?.status==='resolved'&&s.command.status==='resolved';
  const command=original.pillars.month?.branch.element;
  const findings=valid&&command?analyze(nodes,base.contacts,free,command,s.roots):[];
  const roots=s.roots.map(r=>{
   const eligible=findings.filter(f=>f.state==='supported'&&f.members.includes(r.slot)&&f.element===r.element&&f.kind!=='ziping_duplicate_punishment_reactivated'&&(f.kind!=='ziping_month_relief_by_other_contact'||r.slot==='month'&&r.stem===principal[r.branch]));
   const sourceScoped=eligible.filter(f=>f.kind==='ren_yin_hai_water_generates_wood'||f.kind==='ren_yin_hai_separate_yi_storage_root').flatMap(f=>f.exposureSlots);
   const usable=(n:Node)=>free(n.slot)||sourceScoped.includes(n.slot);
   const exact=nodes.filter(n=>usable(n)&&n.stem===r.stem),element=nodes.filter(n=>usable(n)&&n.stem!==r.stem&&elem(n.stem)===r.element);
   const heavy=['main','middle_birth_element'].includes(r.quality.sourceClass),light=['middle_storage_element','residual_element'].includes(r.quality.sourceClass);
   let competingLocalState=r.monthLocalState;
   let competingRule='previous_local_state';
   if(valid&&competingLocalState==='withheld'&&eligible.length===1&&(exact.length||element.length)&&(heavy||light)){
    competingLocalState=heavy?'working':'light';competingRule=eligible[0]!.kind;
   }
   return {...r,competingLocalState,competingRule,competingFindingIds:eligible.map(f=>f.id),competingContactIds:eligible.flatMap(f=>f.contactIds),competingExposureSlots:exact.map(n=>n.slot),competingOtherPolaritySlots:element.map(n=>n.slot),wholeStemFunction:'withheld' as const};
  });
  const paths=s.paths.map(q=>({...q,competingExactRootIds:roots.filter(r=>r.stem===q.stem&&['working','light'].includes(r.competingLocalState)).map(r=>r.id),competingOtherPolarityRootIds:roots.filter(r=>r.stem!==q.stem&&r.element===q.element&&['working','light'].includes(r.competingLocalState)).map(r=>r.id),competingRestrictedRootIds:roots.filter(r=>r.stem===q.stem&&['limited','damaged','lost'].includes(r.competingLocalState)).map(r=>r.id)}));
  const stemDependencies=s.stemDependencies.map(d=>({...d,competingIndependentRoots:d.monthIndependentRoots.flatMap(q=>paths.filter(x=>x.id===q.id).map(x=>({id:x.id,exact:x.competingExactRootIds,otherPolarity:x.competingOtherPolarityRootIds}))),wholeTransformation:'withheld' as const}));
  const value={status:valid?'resolved':'withheld',roots,paths,findings,stemDependencies,priorClaimId:s.claim.claimId,wholeReassessmentAuthorized:false as const};
  const upstreamClaimRefs=s.claim.upstreamClaimRefs,sourceRefs=sortedUnique([...s.claim.sourceRefs,...COMPETING_ROOT_SOURCES.map(x=>x.id)]),factRefs=s.claim.factRefs;
  const claimId=contentId('v11_competing_root_effects',{snapshotId:snap.snapshotId,scenarioRef:original.scenarioRef,value,upstreamClaimRefs});
  const claim:InterpretationClaim={claimId,schemaVersion:'1.0.0',snapshotId:snap.snapshotId,...(original.scenarioRef===undefined?{}:{scenarioRef:original.scenarioRef}),taxonomy:{tier:'T2',category:'day_master_strength',subcategory:'competing_root_effects'},claimType:'V11_COMPETING_ROOT_EFFECTS',subject:'exact_hidden_root_occurrence',predicate:'source_scoped_half_bureau_and_competing_contact',value,methodologyRef:METHOD,ruleRefs:[{ruleId:'v11-competing-root-effects',version:METHOD.version,evaluationId:claimId}],factRefs,sourceRefs,upstreamClaimRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId,factRefs,sourceRefs,upstreamClaimRefs,methodologyRef:METHOD,ruleRefs:[{id:'v11-competing-root-effects',version:METHOD.version}]};
  return {...value,claim,index};
 });
 return {previous,scenarios,researchOnly:true as const,productReleaseAuthorized:false as const,maySell:false as const};
}
