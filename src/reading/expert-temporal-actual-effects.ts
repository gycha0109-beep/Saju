import { getHeavenlyStemElement } from 'manseryeok';
import { getHiddenStemMembership } from '../calculation/hidden-stems.js';
import { matchStructuralPillarPair, deriveStructuralRelationCandidates } from '../calculation/structural-relations.js';
import type { FiveElement, PillarFact, PillarSlot } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { resolveWoodBureauWaterRootFunction } from '../interpretation/natal-clash-root-effect.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { R054_DIRECTIONAL_FAMILIES } from '../research/general-natal-directional-fang-completeness.js';
import { deriveGeneralNatalSourceScopedBranchBreakCandidates } from '../research/general-natal-source-scoped-branch-break.js';
import {
  classicalDirectedPunishmentDirection, isClassicalSixHarmBranchPair, isForeignBreakBranchPair,
  T10_CLASSICAL_SIX_HARM_SOURCE, T10_CLASSICAL_THREE_PUNISHMENTS_SOURCE,
  T10_FOREIGN_BREAK_SOURCE, T10_BAZI_BREAK_CRITIQUE_SOURCE,
} from '../research/compatibility-t10-direct-day-comparison.js';
import type { ExpertTemporalPillarLayerV1, ExpertTemporalStemSettlementOverlayResultV1 } from './expert-temporal-integrated-yongshin.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type Node = { id: string; slot?: PillarSlot; pillar: PillarFact; temporal: boolean };
type Contact = { id: string; kind: string; nodes: readonly string[]; sources: readonly string[]; component: 'branch' | 'stem'; direction?: string };
type State = 'maintained' | 'strengthened' | 'partially_strengthened' | 'weakened' | 'limited' | 'damaged' | 'lost' | 'rescued' | 'withheld';
const SLOTS = ['year','month','day','hour'] as const;
const RESOURCE: Record<FiveElement, FiveElement> = { 목:'수', 화:'목', 토:'화', 금:'토', 수:'금' };
const CONTROLLER: Record<FiveElement, FiveElement> = { 목:'금', 화:'수', 토:'목', 금:'화', 수:'토' };
const favorable = (command: FiveElement, element: FiveElement) => ['旺','相'].includes(seasonalElementPhase(command,element));
const hidden = (n: Node) => getHiddenStemMembership(n.pillar.branch.value);
const FUNCTION_ORDER = {lost:0,impaired:1,constrained:2,preserved:3} as const;
const worsens = (p: {before:keyof typeof FUNCTION_ORDER;after:keyof typeof FUNCTION_ORDER}) => FUNCTION_ORDER[p.after]<FUNCTION_ORDER[p.before];
const improves = (p: {before:keyof typeof FUNCTION_ORDER;after:keyof typeof FUNCTION_ORDER}) => FUNCTION_ORDER[p.after]>FUNCTION_ORDER[p.before];
const hasElement = (n: Node, e: FiveElement) => hidden(n).some(s => getHeavenlyStemElement(s) === e);

function contacts(nodes: readonly Node[]): Contact[] {
  const out: Contact[] = [];
  const add = (kind: string, participants: readonly Node[], sources: readonly string[], component: Contact['component']='branch', direction?: string) => {
    const ids = participants.map(n => n.id);
    out.push({id:kind+':'+ids.join('|'),kind,nodes:ids,sources,component,...(direction===undefined?{}:{direction})});
  };
  for (let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){
    const a=nodes[i]!,b=nodes[j]!;
    for(const m of matchStructuralPillarPair(a.pillar,b.pillar)) add(m.kind,[a,b],m.sourceIds,m.component);
    const x=a.pillar.branch.value,y=b.pillar.branch.value;
    const punishment=classicalDirectedPunishmentDirection(x,y);
    if(punishment!==null) add('punishment',[a,b],[T10_CLASSICAL_THREE_PUNISHMENTS_SOURCE.sourceId],'branch',punishment);
    if(x===y && ['진','오','유','해'].includes(x)) add('self_punishment_contact',[a,b],[T10_CLASSICAL_THREE_PUNISHMENTS_SOURCE.sourceId]);
    if(isClassicalSixHarmBranchPair(x,y)) add('harm',[a,b],[T10_CLASSICAL_SIX_HARM_SOURCE.sourceId]);
    const scoped=deriveGeneralNatalSourceScopedBranchBreakCandidates({year:{branch:{value:x}},month:{branch:{value:y}}});
    for(const m of scoped) add('scoped_break',[a,b],m.sourceIds);
    if(isForeignBreakBranchPair(x,y) && scoped.length===0) add('general_break_disputed',[a,b],[T10_FOREIGN_BREAK_SOURCE.sourceId,T10_BAZI_BREAK_CRITIQUE_SOURCE.sourceId]);
    for(let k=j+1;k<nodes.length;k++){
      const c=nodes[k]!;
      for(const m of deriveStructuralRelationCandidates({year:a.pillar,month:b.pillar,day:c.pillar}).filter(r=>r.kind==='branch_three_combination')) add(m.kind,[a,b,c],m.sourceIds);
      for(const family of R054_DIRECTIONAL_FAMILIES) if(family.members.every(v=>[a,b,c].some(n=>n.pillar.branch.hanja===v))) add('directional_group',[a,b,c],[family.id]);
    }
  }
  return out;
}

export function assessTemporalActualEffects(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  settlement: ExpertTemporalStemSettlementOverlayResultV1,
) {
  const natal: Node[] = SLOTS.flatMap(slot => {
    const pillar=scenario.pillars[slot];
    return pillar===undefined?[]:[{id:'natal:'+slot,slot,pillar,temporal:false}];
  });
  const incoming: Node[] = layers.map(l=>({id:l.layerId,pillar:l.pillar,temporal:true}));
  const all=[...natal,...incoming];
  const graph=contacts(all);
  const temporalIds=new Set(incoming.map(n=>n.id));
  const touched=(n:Node, component?:Contact['component'])=>graph.filter(c=>c.nodes.includes(n.id)&&(component===undefined||c.component===component));
  const newContacts=(n:Node, component?:Contact['component'])=>touched(n,component).filter(c=>c.nodes.some(id=>temporalIds.has(id)));
  const month=scenario.pillars.month;
  const complete=natal.length===4 && month!==undefined;
  const command=month?.branch.element;
  const stemChanges=settlement.observations.flatMap(o=>[o.controller,o.controlled].filter(p=>p.changed).map(p=>({...p,settlementId:o.baseSettlementId})));
  // An independent source is both rooted and free of tracked branch/stem contacts.
  // Seasonal support is natal command, not an invented replacement month command.
  const independent=(n:Node)=>touched(n).length===0 && (n.temporal || !stemChanges.some(p=>p.pillar===n.slot && p.after!=='preserved'));
  const supportFor=(e:FiveElement)=>incoming.filter(n=>complete && command!==undefined && independent(n) &&
    hidden(n).includes(n.pillar.stem.value) && favorable(command,n.pillar.stem.element) &&
    (n.pillar.stem.element===e||n.pillar.stem.element===RESOURCE[e]) &&
    !all.some(other=>other.id!==n.id && other.pillar.stem.element===CONTROLLER[n.pillar.stem.element]));
  const roots=natal.flatMap(target=>hidden(target).map(stem=>{
    const element=getHeavenlyStemElement(stem);
    const exposed=natal.filter(n=>n.pillar.stem.value===stem);
    const relations=newContacts(target,'branch');
    const changes=stemChanges.filter(p=>exposed.some(n=>n.slot===p.pillar) &&
      (p.pillar===target.slot || natal.every(n=>n.id===target.id||!hidden(n).includes(stem))));
    const support=supportFor(element);
    const alternatives=natal.filter(n=>n.id!==target.id&&independent(n)&&hasElement(n,element)&&command!==undefined&&favorable(command,element));
    const independentResources=natal.filter(n=>independent(n)&&command!==undefined&&
      (hasElement(n,RESOURCE[element])||n.pillar.stem.element===RESOURCE[element]&&hidden(n).includes(n.pillar.stem.value))&&favorable(command,RESOURCE[element]));
    const baseEffects=scenario.clashRootEffects?.effects.filter(e=>e.root===target.slot&&e.rootStems.includes(stem))??[];
    const memberEffects=scenario.clashRootEffects?.memberRootFunctions.filter(e=>e.root===target.slot && element===scenario.pillars.day?.stem.element)??[];
    const baseline=baseEffects.some(e=>e.supportFunction==='lost')?'lost':
      memberEffects.length>0?'limited':baseEffects.some(e=>e.supportFunction==='withheld')?'withheld':'membership';
    const negative=changes.some(worsens);
    const recovery=changes.some(improves);
    // An isolated clash with a seasonally supported rooted controller
    // supplies a local counter-path, not authority to erase a hidden stem.
    const opposing = relations.length===1 && relations[0]!.kind==='branch_clash'
      ? incoming.find(n=>relations[0]!.nodes.includes(n.id)) : undefined;
    const clashPressure = complete && command!==undefined && baseline==='membership' &&
      exposed.length>0 && opposing!==undefined &&
      opposing.pillar.stem.element===CONTROLLER[element] &&
      hidden(opposing).includes(opposing.pillar.stem.value) &&
      favorable(command,opposing.pillar.stem.element) &&
      !favorable(command,element) &&
      touched(target,'branch').length===1 &&
      touched(opposing).every(c=>c.id===relations[0]!.id) &&
      exposed.every(n=>touched(n,'stem').length===0) &&
      !all.some(n=>n.id!==opposing.id && n.pillar.stem.element===CONTROLLER[opposing.pillar.stem.element]) &&
      // Even a not-yet-confirmed simultaneous peer/resource route prevents
      // an isolated pressure verdict. It is counterevidence, not confirmed rescue.
      !incoming.some(n=>n.id!==opposing.id &&
        (n.pillar.stem.element===element || n.pillar.stem.element===RESOURCE[element] ||
          hasElement(n,element) || hasElement(n,RESOURCE[element]))) &&
      alternatives.length===0 && independentResources.length===0 && support.length===0;
    // Reuse the natal source-specific wood-bureau diversion rule, after
    // verifying a newly completed, season-supported and uncontested group.
    const woodGroup = relations.find(r=>r.kind==='branch_three_combination' &&
      r.nodes.map(id=>all.find(n=>n.id===id)!.pillar.branch.value).sort().join('|')===['해','묘','미'].sort().join('|'));
    const woodMembers=woodGroup?.nodes.map(id=>all.find(n=>n.id===id)!)??[];
    const equivalentWoodGroups=graph.filter(c=>c.kind==='branch_three_combination' &&
      c.nodes.map(id=>all.find(n=>n.id===id)!.pillar.branch.value).sort().join('|')==='묘|미|해'.split('|').sort().join('|'));
    const equivalentWoodIds=new Set(equivalentWoodGroups.map(c=>c.id));
    const woodLead=all.filter(n=>n.pillar.stem.element==='목' && woodMembers.some(member=>hidden(member).includes(n.pillar.stem.value)) &&
      touched(n,'stem').length===0);
    const woodDiversion=complete && command!==undefined && baseline==='membership' && woodGroup!==undefined &&
      element==='수' && target.pillar.branch.value==='해' && scenario.pillars.day?.stem.value==='계' &&
      favorable(command,'목') && woodLead.length>0 &&
      !all.some(n=>n.pillar.stem.element==='금') &&
      !equivalentWoodGroups.some(c=>c.nodes.every(id=>!temporalIds.has(id))) &&
      woodMembers.every(n=>touched(n,'branch').every(c=>equivalentWoodIds.has(c.id))) &&
      month!==undefined
      ? resolveWoodBureauWaterRootFunction({
          monthBranch:month.branch.value,
          onlyWaterRoot:all.every(n=>n.id===target.id||!hasElement(n,'수')),
          competingWaterStems:all.some(n=>n.slot!=='day' && n.pillar.stem.element==='수'),
        }) : undefined;
    let state:State='maintained';
    let reason='no_new_local_interference';
    // Restrict actual local root-function changes to exposed stem settlements;
    // branch membership alone never establishes injury or transformation.
    if(!complete){state='withheld';reason='incomplete_natal_positions';}
    else if(negative && recovery){state='withheld';reason='opposed_stem_function_changes';}
    else if(negative){state='limited';reason='exact_exposed_stem_function_limited';}
    else if(woodDiversion){state=woodDiversion.supportFunction==='partially_weakened'?'weakened':'limited';reason=woodDiversion.basis;}
    else if(clashPressure){state='weakened';reason='isolated_clash_with_rooted_seasonal_controller';}
    else if(relations.length>0){state='withheld';reason='branch_contact_effect_unsettled';}
    else if(baseline==='lost'||baseline==='limited'||baseline==='withheld'){
      state='withheld';reason='baseline_root_function_unsettled_or_limited';
    }
    else if(recovery){state='rescued';reason='exact_exposed_stem_function_restored';}
    else if(support.some(n=>n.pillar.stem.value===stem)&&exposed.length>0){state='strengthened';reason='independent_rooted_peer_route';}
    else if(support.length>0&&exposed.length>0){state='partially_strengthened';reason=support.some(n=>n.pillar.stem.element===element)?'independent_same_element_peer_route':'independent_rooted_resource_route';}
    // A parallel route can compensate local limitation, not undo damage.
    return {id:target.id+':'+stem,slot:target.slot!,branch:target.pillar.branch.value,stem,element,baseline,state,reason,
      seasonalPhase:command===undefined?null:seasonalElementPhase(command,element),
      exposedSlots:exposed.map(n=>n.slot!),relationIds:relations.map(r=>r.id),
      settlementIds:changes.map(p=>p.settlementId),exposedFunctionChanges:changes,
      sourceRefs:[...new Set([...relations.flatMap(r=>r.sources),...(woodDiversion?.sources??[])])],
      supportLayerIds:support.map(n=>n.id),
      independentRootSlots:alternatives.map(n=>n.slot!),independentResourceSlots:independentResources.map(n=>n.slot!),
      compensation:(state==='limited'||state==='weakened')&&(support.length>0||alternatives.length>0||independentResources.length>0)
        ?'parallel_support_not_local_repair':'not_confirmed',
      intrinsicRootMembershipChanged:false as const};
  }));
  const newRootRoutes=incoming.flatMap(n=>{
    const e=n.pillar.stem.element;
    if(!supportFor(e).some(s=>s.id===n.id))return [];
    return [{layerId:n.id,stem:n.pillar.stem.value,element:e,seasonalPhase:seasonalElementPhase(command!,e),
      natalStemSlots:natal.filter(s=>s.pillar.stem.element===e||RESOURCE[s.pillar.stem.element]===e).map(s=>s.slot!)}];
  });
  const methods=scenario.integratedYongshin.methods.map(m=>{
    const paths=m.candidates.flatMap(c=>c.paths.map(p=>{
      const rootPaths=p.component==='branch'
        ?roots.filter(r=>r.slot===p.slot && (r.stem===p.stem||r.branch===p.stem) && r.element===p.element)
        :roots.filter(r=>r.stem===p.stem && r.exposedSlots.includes(p.slot) && r.element===p.element);
      const changes=p.component==='stem'?stemChanges.filter(s=>s.pillar===p.slot&&s.stem===p.stem):[];
      const positive=rootPaths.some(r=>['strengthened','partially_strengthened','rescued'].includes(r.state)) || changes.some(improves);
      const negative=rootPaths.some(r=>['limited','weakened','damaged','lost'].includes(r.state)) || changes.some(worsens);
      const position=natal.find(n=>n.slot===p.slot);
      const unresolved=rootPaths.some(r=>r.state==='withheld') || (p.component==='branch' && position!==undefined && newContacts(position,'branch').length>0 && rootPaths.length===0);
      const parallelSupport=rootPaths.some(r=>r.compensation==='parallel_support_not_local_repair') ||
        (p.component==='stem' && rootPaths.some(r=>r.state==='maintained' && r.independentRootSlots.length>0));
      const state=positive&&negative?'opposed':negative?'limited':positive?'strengthened':unresolved?'withheld':'unchanged';
      return {key:p.key,role:c.role,direction:c.direction,certainty:c.certainty,element:p.element,baselineState:p.state,state,rootIds:rootPaths.map(r=>r.id),settlementIds:changes.map(s=>s.settlementId),conditions:c.conditions,risks:c.risks,unresolved,parallelSupport,action:c.action};
    }));
    const active=paths.filter(p=>p.state==='strengthened'||p.state==='limited'||p.state==='opposed');
    const confirmed=active.filter(p=>p.certainty==='confirmed' && !p.unresolved);
    const confirmedFavorable=confirmed.filter(p=>p.direction==='favorable');
    const favorableStrengthened=confirmedFavorable.filter(p=>p.state==='strengthened').map(p=>p.key);
    const favorableLimited=confirmedFavorable.filter(p=>p.state==='limited').map(p=>p.key);
    const opposingStrengthened=confirmed.filter(p=>p.direction!=='favorable'&&p.state==='strengthened').map(p=>p.key);
    const opposingLimited=confirmed.filter(p=>p.direction!=='favorable'&&p.state==='limited').map(p=>p.key);
    return {method:m.method,baselineClaimId:m.claimId,baselineStatus:m.status,paths,
      state:active.some(p=>p.state==='opposed')||active.some(p=>p.state==='strengthened')&&active.some(p=>p.state==='limited')?'mixed':active.length>0?'path_changed':paths.some(p=>p.state==='withheld')?'withheld':'no_confirmed_change',
      favorableStrengthened:[...new Set(favorableStrengthened)],favorableLimited:[...new Set(favorableLimited)],
      opposingStrengthened:[...new Set(opposingStrengthened)],opposingLimited:[...new Set(opposingLimited)],
      domainConclusion:'not_recomputed' as const};
  });
  const opposition=methods.flatMap((a,i)=>methods.slice(i+1).flatMap(b=>a.paths.flatMap(p=>b.paths.filter(q=>q.key===p.key && q.state===p.state && (p.state==='strengthened'||p.state==='limited') && p.certainty==='confirmed'&&q.certainty==='confirmed'&&p.direction!==q.direction&&p.direction!=='counterevidence'&&q.direction!=='counterevidence').map(q=>({left:a.method,right:b.method,pathKey:p.key,leftDirection:p.direction,rightDirection:q.direction,state:p.state})))));
  const dayElement=scenario.pillars.day?.stem.element;
  const dayMasterRoutes=dayElement===undefined?[]:newRootRoutes.map(r=>({...r,
    role:r.element===dayElement?'peer':r.element===RESOURCE[dayElement]?'resource':
      r.element===CONTROLLER[dayElement]?'officer':'other'}));
  const followElement=scenario.jonggyeokUse.targetElement;
  const followSupport=followElement===undefined?[]:newRootRoutes.filter(r=>r.element===followElement);
  const followCounter=followElement===undefined||followElement===dayElement?[]:dayMasterRoutes.filter(r=>r.role==='peer'||r.role==='resource');
  const climateNeeds=scenario.tiaohouUse.needs.map(need=>({
    need:need.need,baselineState:need.state,
    directRoutes:newRootRoutes.filter(r=>need.candidates.includes(r.stem)),
    supportingRoutes:newRootRoutes.filter(r=>need.supportingCandidates.includes(r.stem)),
  }));
  const diseaseChanges=scenario.bingyakUse.diseases.map(disease=>({
    diseaseId:disease.id,kind:disease.kind,baselineState:disease.state,
    sourceChanges:methods.find(m=>m.method==='bingyak')?.paths.filter(p=>p.role==='disease_source:'+disease.kind&&disease.sourcePathIds.some(id=>scenario.bingyakUse.paths.some(source=>source.id===id&&source.slot+':'+(source.channel==='visible_stem'?'stem':'branch')+':'+source.stem===p.key)))??[],
    medicineRoutes:scenario.bingyakUse.medicines.filter(m=>m.diseaseIds.includes(disease.id)).map(m=>({
      medicineId:m.id,action:m.action,baselineState:m.state,rootedCandidates:newRootRoutes.filter(r=>r.element===m.element),
    })),
  }));
  const mediationRoutes=scenario.tongguanUse.oppositions.map(o=>({
    oppositionId:o.id,baselineState:o.state,sourceElement:o.sourceElement,targetElement:o.targetElement,
    mediatorElement:o.mediatorElement,rootedCandidates:newRootRoutes.filter(r=>r.element===o.mediatorElement),
  }));
  return {climateNeeds,diseaseChanges,mediationRoutes,dayMasterRoutes,followSupport,followCounter,policy:'temporal-local-path-effects-v1-research',layerIds:layers.map(l=>l.layerId),complete,
    contacts:graph.filter(c=>c.nodes.some(id=>temporalIds.has(id))).map(c=>({...c,effect:'not_established' as const})),
    roots,newRootRoutes,methods,opposition,natalMutationAuthorized:false as const,productReleaseAuthorized:false as const};
}

export type TemporalActualEffects = ReturnType<typeof assessTemporalActualEffects>;

export function intersectTemporalLayers(layers: readonly ExpertTemporalPillarLayerV1[]) {
  const instant=(s:string)=>Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/u.test(s)?s:s+'+09:00');
  const starts=layers.map(l=>l.startLocalDateTime===undefined?NaN:instant(l.startLocalDateTime));
  const ends=layers.map(l=>l.endExclusiveLocalDateTime===undefined?NaN:instant(l.endExclusiveLocalDateTime));
  const start=Math.max(...starts),end=Math.min(...ends);
  if(!Number.isFinite(start)||!Number.isFinite(end))return {status:'unavailable' as const};
  if(start>=end)return {status:'disjoint' as const};
  return {status:'overlap' as const,start:new Date(start).toISOString(),endExclusive:new Date(end).toISOString()};
}
