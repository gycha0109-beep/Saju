import type { FiveElement } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import { seasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { intersectTemporalLayers, type TemporalActualEffects } from './expert-temporal-actual-effects.js';
import type { ExpertTemporalPillarLayerV1 } from './expert-temporal-integrated-yongshin.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
const controls:Record<FiveElement,FiveElement>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const unique=<T>(v:readonly T[])=>[...new Set(v)];
export type TongguanRootState='available'|'strengthened'|'weakened'|'limited'|'damaged'|'withheld';
const usable=(s:TongguanRootState)=>s==='available'||s==='strengthened';

export function assessTongguanRootLinks(scenario:Scenario,layers:readonly ExpertTemporalPillarLayerV1[],actual:TemporalActualEffects) {
  const activeInterval=intersectTemporalLayers(layers);
  const sameScope=layers.length===actual.layerIds.length&&layers.every(l=>actual.layerIds.includes(l.layerId));
  const jointEligible=layers.length===1||activeInterval.status==='overlap';
  const command=scenario.pillars.month?.branch.element;
  const allVisible=[...Object.values(scenario.pillars).flatMap(p=>p?[p.stem]:[]),...layers.map(l=>l.pillar.stem)];
  const links=layers.flatMap(l=>{
    const stem=l.pillar.stem.value,element=l.pillar.stem.element;
    const phase=command===undefined?null:seasonalElementPhase(command,element);
    const pathId=l.layerId+':stem:'+stem;
    const sourceContacts=actual.contacts.filter(c=>c.nodes.includes(l.layerId));
    const controlled=allVisible.some(p=>controls[p.element]===element);
    const seasonSupported=phase==='旺'||phase==='相';
    const canUse=actual.complete&&sameScope&&jointEligible&&seasonSupported&&!controlled&&sourceContacts.length===0;
    const own=actual.newRootRoutes.some(r=>r.layerId===l.layerId&&r.stem===stem);
    const natal=actual.roots.filter(r=>r.stem===stem).map(r=>{
      const original=scenario.tongguanUse.paths.find(p=>p.slot===r.slot&&p.channel==='hidden_stem'&&p.stem===stem);
      const relationIds=unique([...sourceContacts.map(c=>c.id),...r.relationIds,...(original?.relationIds??[])]);
      let state:TongguanRootState='withheld';
      if(r.state==='weakened')state='weakened';
      else if(r.state==='limited'||r.baseline==='limited')state='limited';
      else if(r.baseline==='lost'||original?.state==='damaged')state='damaged';
      else if(canUse&&original?.state==='hidden_only'&&relationIds.length===0&&r.baseline==='membership'){
        if(r.state==='maintained')state='available';
        else if(['strengthened','partially_strengthened','rescued'].includes(r.state))state='strengthened';
      }
      return {pathId,stem,element,stemLayerId:l.layerId,stemPeriodKey:l.periodKey,rootId:r.id,rootScope:'natal' as const,rootSlot:r.slot,
        rootLayerId:undefined,rootPeriodKey:undefined,state,phase,relationIds,sourceRefs:r.sourceRefs,
        evidence:['원국 동일 글자 지장간',r.reason,...(!canUse?['계절·극제·합 또는 기간 조건의 독립 작용 미확정']:[])]};
    });
    const incoming=layers.filter(r=>r.hiddenStems.includes(stem)).map(r=>{
      const branchContacts=actual.contacts.filter(c=>c.component==='branch'&&c.nodes.includes(r.layerId));
      const ownBranch=r.layerId===l.layerId;
      const relationIds=unique([...sourceContacts,...branchContacts].map(c=>c.id));
      // Same-stem membership, the existing independent-route gate and exact
      // common interval are all required. Contact alone has no injury authority.
      const state:TongguanRootState=ownBranch&&own&&sameScope&&jointEligible?'available':
        !ownBranch&&canUse&&relationIds.length===0?'available':'withheld';
      return {pathId,stem,element,stemLayerId:l.layerId,stemPeriodKey:l.periodKey,rootId:r.layerId+':hidden:'+stem,
        rootScope:ownBranch?'own_temporal' as const:'cross_temporal' as const,rootSlot:undefined,rootLayerId:r.layerId,rootPeriodKey:r.periodKey,state,phase,relationIds,
        sourceRefs:unique([...sourceContacts,...branchContacts].flatMap(c=>c.sources)),
        evidence:[ownBranch?'같은 운의 동일 글자 통근':'서로 다른 운의 동일 글자 통근 후보',state==='available'?'독립 통근 조건 및 공통 기간 확인 (국소 근 작용만 인정)':'합충·극제·계절·기간 중 하나 이상의 기능 조건 미확정']};
    });
    const roots=[...natal,...incoming];
    const available=roots.filter(r=>usable(r.state));
    const negative=roots.filter(r=>['weakened','limited','damaged'].includes(r.state));
    const cross=available.filter(r=>r.rootScope==='cross_temporal');
    const state=available.length>0&&negative.length>0?'parallel_compensation' as const:
      cross.length>0&&available.some(r=>r.rootScope!=='cross_temporal')?'strengthened' as const:
      available.some(r=>r.state==='strengthened')?'strengthened' as const:
      available.length>0?'available' as const:negative.length>0?'limited' as const:roots.length>0?'withheld' as const:'no_root' as const;
    return [{pathId,stemLayerId:l.layerId,stemPeriodKey:l.periodKey,stem,element,state,roots,
      availableRootIds:available.map(r=>r.rootId),crossRootIds:cross.map(r=>r.rootId),
      crossSupported:cross.length>0,ownSupported:own&&sameScope&&jointEligible,
      parallelCompensation:available.length>0&&negative.length>0,
      actualChainEstablished:false as const,settlementOverrideAuthorized:false as const}];
  });
  return {activeInterval,sameScope,jointEligible,links,sourceRefs:unique(links.flatMap(l=>l.roots.flatMap(r=>r.sourceRefs)))};
}
export type TongguanRootLinks=ReturnType<typeof assessTongguanRootLinks>;
