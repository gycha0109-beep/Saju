import type { FiveElement, PillarSlot } from '../contracts/calculation.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { IntegratedYongshinMethod, IntegratedYongshinRelationship } from '../interpretation/expert-natal-integrated-yongshin.js';
import { connectedExpertTongguanPaths, type TongguanPath } from '../interpretation/expert-natal-tongguan-use.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';
import type { ExpertTemporalPillarLayerV1, ExpertTemporalStemSettlementOverlayResultV1 } from './expert-temporal-integrated-yongshin.js';
import type { TemporalPatternEffects } from './expert-temporal-pattern-effects.js';
import type { TemporalFuyiEffects } from './expert-temporal-fuyi-effects.js';
import type { TemporalTiaohouEffects } from './expert-temporal-tiaohou-effects.js';
import type { TemporalBingyakEffects } from './expert-temporal-bingyak-effects.js';

type Scenario=ExpertNatalResearchAssessment['scenarios'][number];
type OtherMethod=Exclude<IntegratedYongshinMethod,'tongguan'>;
type Path=TemporalActualEffects['methods'][number]['paths'][number];
type Sign='increase'|'decrease';
const methods:readonly OtherMethod[]=['geju','fuyi','tiaohou','bingyak','jonggyeok'];
const unique=<T>(v:readonly T[])=>[...new Set(v)];
const generates:Record<FiveElement,FiveElement>={목:'화',화:'토',토:'금',금:'수',수:'목'};
const controls:Record<FiveElement,FiveElement>={목:'토',화:'금',토:'수',금:'목',수:'화'};
const sameScope=(a:readonly string[],b:readonly string[])=>a.length===b.length&&a.every(id=>b.includes(id));
const shares=(a:readonly string[],b:readonly string[])=>a.some(id=>b.includes(id));
const functionOrder={lost:0,impaired:1,constrained:2,preserved:3} as const;
const sign=(state:string):Sign|undefined=>['strengthened','partially_strengthened','rescued','reinforced'].includes(state)?'increase':
  ['weakened','limited','damaged','lost','countered'].includes(state)?'decrease':undefined;
const keyFor=(p:{slot:PillarSlot;channel:string;stem:string})=>p.slot+':'+(p.channel==='visible_stem'||p.channel==='stem'?'stem':'branch')+':'+p.stem;

export interface TongguanMethodInputs {
  pattern:TemporalPatternEffects|null;
  fuyi:TemporalFuyiEffects|null;
  tiaohou:TemporalTiaohouEffects|null;
  bingyak:TemporalBingyakEffects|null;
}
export interface TongguanComparisonRoute {
  oppositionId:string;
  pathId:string;
  key:string;
  element:FiveElement;
  projectedPath:TongguanPath;
  endpointKeys:readonly string[];
  endpointPathIds:readonly string[];
  rootIds:readonly string[];
  settlementIds:readonly string[];
  supportLayerIds:readonly string[];
  state:string;
  certainty:'local_path_evidence'|'conditional';
  sign:Sign;
  evidence:readonly string[];
}
export interface DomainRecord {
  key:string;
  state:string;
  rootIds:readonly string[];
  settlementIds:readonly string[];
  confirmed:boolean;
  direction:'favorable'|'unfavorable'|'counterevidence';
  role:string;
  evidence:readonly string[];
}
const related=(p:Path,r:DomainRecord)=>p.key===r.key&&sign(p.state)===sign(r.state)&&sign(p.state)!==undefined&&
  (shares(p.rootIds,r.rootIds)||shares(p.settlementIds,r.settlementIds));
export function collectDomainRecords(method:OtherMethod,input:TongguanMethodInputs,ids:readonly string[],actual:TemporalActualEffects) {
  const domain=method==='geju'||method==='jonggyeok'?input.pattern:method==='fuyi'?input.fuyi:method==='tiaohou'?input.tiaohou:input.bingyak;
  const valid=domain!==null&&sameScope(domain.layerIds,ids);
  const records:DomainRecord[]=[];
  if(!valid||!domain)return {records,valid:false,sourceRefs:[] as string[],factRefs:[] as string[],claimRefs:[] as string[],temporalClaimId:undefined};
  const add=(r:Omit<DomainRecord,'settlementIds'> & {settlementIds?:readonly string[]})=>records.push({...r,settlementIds:r.settlementIds??[]});
  if(method==='geju'&&input.pattern){
    const g=input.pattern.geju;
    const resolved=['established','rescued','changed','damaged','broken'].includes(g.baseline.status);
    for(const p of g.coreChanges)add({key:p.key,state:p.state,rootIds:p.rootIds,confirmed:resolved&&p.baselineActive,direction:'favorable',role:'geju_core',evidence:[g.baseline.status,g.state,p.role]});
    for(const r of g.routes){
      for(const p of [r.helper,...r.supporting])add({key:p.key,state:p.state,rootIds:p.rootIds,confirmed:resolved&&r.completed&&!r.balancePending&&p.baselineActive&&['reinforced','limited','working'].includes(r.state),direction:'favorable',role:'geju_rescue',evidence:[r.basis,r.action,r.state]});
      for(const p of r.opposing)add({key:p.key,state:p.state,rootIds:p.rootIds,confirmed:resolved&&r.completed&&!r.balancePending&&p.baselineActive,direction:'unfavorable',role:'geju_rescue_blocker',evidence:[r.basis,r.action,r.state]});
    }
  } else if(method==='fuyi'&&input.fuyi){
    for(const p of input.fuyi.pathChanges){
      const direction=p.function==='cause'?'unfavorable':p.function==='regulation'?'favorable':'counterevidence';
      add({key:p.key,state:p.state,rootIds:p.rootIds,settlementIds:p.settlementIds,confirmed:p.certainty==='confirmed'&&['toward_balance','away_from_balance'].includes(p.balanceEffect),direction,role:'fuyi_'+p.function,evidence:[p.balanceEffect,p.role,...p.kinds]});
    }
  } else if(method==='tiaohou'&&input.tiaohou){
    for(const p of input.tiaohou.pathChanges)add({key:p.key,state:p.state,rootIds:p.rootIds,settlementIds:p.settlementIds,
      confirmed:p.certainty==='confirmed'&&['toward_need','away_from_need'].includes(p.effect),direction:p.kind==='blocker'?'unfavorable':p.kind==='day_master_contribution'?'counterevidence':'favorable',role:'tiaohou_'+p.kind,evidence:[p.need,p.effect,...p.notes]});
  } else if(method==='bingyak'&&input.bingyak){
    for(const d of input.bingyak.diseaseEffects)for(const p of [...d.sourcePathEffects,...d.blockerPathEffects])add({key:keyFor(p),state:p.state,rootIds:p.rootIds,
      confirmed:d.baselineState==='confirmed'&&p.baselineState==='effective'&&['strengthened','weakened','limited'].includes(d.state),direction:'unfavorable',role:'bingyak_disease:'+d.diseaseId,evidence:d.evidence});
    for(const m of input.bingyak.medicineEffects)for(const p of m.pathEffects)add({key:keyFor(p),state:p.state,rootIds:p.rootIds,
      confirmed:m.baselineState==='effective'&&p.baselineState==='effective'&&['strengthened','limited','damaged','weakened','lost'].includes(m.state),direction:'favorable',role:'bingyak_medicine:'+m.medicineId,evidence:m.evidence});
  } else if(method==='jonggyeok'&&input.pattern){
    const j=input.pattern.jonggyeok;
    const candidates=actual.methods.find(m=>m.method==='jonggyeok')?.paths??[];
    for(const p of j.pathChanges)for(const c of candidates.filter(c=>c.key.startsWith(p.slot+':'+p.channel+':')&&c.element===p.element&&shares(c.rootIds,p.rootIds)))add({
      key:c.key,state:p.state,rootIds:p.rootIds,confirmed:j.baseline.status==='established'&&p.baselineState==='effective'&&j.targetRoles.includes(p.role),direction:'favorable',role:'jonggyeok_target:'+p.role,evidence:[j.targetForceState,j.purityState,p.role]});
  }
  return {records,valid,sourceRefs:domain.sourceRefs,factRefs:domain.factRefs,claimRefs:domain.baselineClaimIds,...(method==='bingyak'&&input.bingyak?{temporalClaimId:input.bingyak.claim.claimId}:{})};
}

export function assessTongguanInteractions(scenario:Scenario,layers:readonly ExpertTemporalPillarLayerV1[],actual:TemporalActualEffects,
  settlement:ExpertTemporalStemSettlementOverlayResultV1,routes:readonly TongguanComparisonRoute[],inputs:TongguanMethodInputs|undefined,intervalEligible:boolean) {
  const ids=layers.map(l=>l.layerId);
  const scopeValid=intervalEligible&&sameScope(ids,actual.layerIds)&&actual.complete;
  const baseline=scenario.tongguanUse;
  const pathByKey=new Map(baseline.paths.filter(p=>p.stem!==undefined).map(p=>[keyFor({slot:p.slot,channel:p.channel,stem:p.stem!}),p]));
  const domains=new Map(methods.map(m=>[m,inputs?collectDomainRecords(m,inputs,ids,actual):undefined]));
  const comparisons=methods.map(other=>{
    const baselineRelationship=scenario.integratedYongshin.relationships.find(r=>r.left==='tongguan'&&r.right===other||r.right==='tongguan'&&r.left===other);
    const m=actual.methods.find(m=>m.method===other);
    const domain=domains.get(other);
    const claims=scenario.integratedYongshin.methods.find(m=>m.method===other);
    const paths=m?.paths??[];
    const comparisons=(scopeValid?routes:[]).flatMap(route=>paths.flatMap(p=>{
      const target=pathByKey.get(p.key);
      const otherSign=sign(p.state);
      const rootIds=route.rootIds.filter(id=>p.rootIds.includes(id)&&actual.roots.some(r=>r.id===id&&sign(r.state)===route.sign));
      const settlementIds=route.settlementIds.filter(id=>p.settlementIds.includes(id)&&settlement.observations.some(o=>o.baseSettlementId===id&&[o.controller,o.controlled].some(x=>x.changed&&functionOrder[x.after]!==functionOrder[x.before]&&(functionOrder[x.after]>functionOrder[x.before]?'increase':'decrease')===route.sign&&route.key===x.pillar+':stem:'+x.stem&&p.key===route.key)));
      const rootSupport=actual.roots.filter(r=>p.rootIds.includes(r.id)&&sign(r.state)===otherSign).flatMap(r=>r.supportLayerIds);
      const supportLayerIds=route.supportLayerIds.filter(id=>rootSupport.includes(id));
      const exact=route.key===p.key;
      const sharedFunction=(exact||rootIds.length>0)&&rootIds.length+settlementIds.length>0&&route.sign===otherSign;
      const endpointLinked=route.endpointKeys.includes(p.key)&&target!==undefined&&
        connectedExpertTongguanPaths(route.projectedPath,target,[])&&(supportLayerIds.length>0||settlementIds.length>0)&&otherSign!==undefined;
      const domainMatches=domain?.records.filter(r=>related(p,r)&&r.direction===p.direction)??[];
      const domainConfirmed=domainMatches.some(r=>r.confirmed&&(shares(r.rootIds,rootIds)||shares(r.settlementIds,settlementIds)||endpointLinked&&shares(r.rootIds,p.rootIds)));
      const matched=sharedFunction||endpointLinked;
      if(!matched&&!exact&&!(rootIds.length>0&&otherSign!==undefined))return [];
      const confirmed=scopeValid&&domain?.valid===true&&domain.sourceRefs.length>0&&domain.factRefs.length>0&&domainConfirmed&&route.certainty==='local_path_evidence'&&
        p.certainty==='confirmed'&&!p.unresolved&&p.baselineState==='effective'&&otherSign!==undefined&&p.direction!=='counterevidence'&&matched;
      const favorableOther=(p.direction==='favorable'&&otherSign==='increase')||(p.direction==='unfavorable'&&otherSign==='decrease');
      const favorableTongguan=route.sign==='increase';
      let relation:IntegratedYongshinRelationship='conditional_coexistence';
      if(confirmed&&sharedFunction&&favorableOther!==favorableTongguan)relation='actual_opposition';
      else if(confirmed&&favorableOther&&favorableTongguan&&(endpointLinked||(!exact&&sharedFunction)))relation='complementary';
      else if(confirmed&&sharedFunction&&favorableOther===favorableTongguan)relation='common_direction';
      return [{oppositionId:route.oppositionId,tongguanPathId:route.pathId,pathKey:p.key,otherMethod:other,relation,rootIds,settlementIds,supportLayerIds,
        matched,independentEvidenceConfirmed:confirmed,certainty:confirmed&&relation!=='conditional_coexistence'?'confirmed' as const:'conditional' as const,
        tongguanDirection:route.sign,otherDirection:p.direction,otherState:p.state,otherRole:p.role,
        tongguanEvidence:route.evidence,otherEvidence:domainMatches,otherMethodClaimId:m?.baselineClaimId,
        domainSourceRefs:domain?.sourceRefs??[],domainFactRefs:domain?.factRefs??[],domainClaimRefs:domain?.claimRefs??[],
        ...(domain?.temporalClaimId?{otherTemporalClaimId:domain.temporalClaimId}:{}),layerIds:ids,
        evidence:['같은 구간의 동일 기능 근거 또는 대립 양단과 공유된 지원 경로를 확인합니다.',confirmed?'양쪽 독립 방법론의 기능 근거 확인':'실제 연결 또는 독립 판정의 확정 근거 부족']}];
    }));
    const linkedTemporalEffects=(scopeValid&&domain?.valid?routes:[]).filter(r=>r.sign==='increase').flatMap(route=>{
      const incoming=actual.newRootRoutes.filter(r=>route.supportLayerIds.includes(r.layerId)&&r.element===route.element&&r.stem===route.projectedPath.stem);
      const candidates:{layerId:string;role:string;direction:'support'|'constraint';confirmed:boolean;evidence:readonly string[]}[]=[];
      for(const r of incoming){
        if(other==='tiaohou'&&inputs?.tiaohou){
          for(const n of inputs.tiaohou.newRoutes??[])if(n.layerId===r.layerId&&n.stem===r.stem&&n.element===r.element)
            candidates.push({layerId:r.layerId,role:'tiaohou_'+n.kind+':'+n.need,direction:'support',confirmed:n.state==='formed'&&n.certainty==='confirmed'&&n.effect==='toward_need',
              evidence:[n.need,n.kind,n.state,'독립 조후 보완 경로의 동일 시간 천간과 통근 확인']});
        } else if(other==='fuyi'&&inputs?.fuyi){
          for(const n of inputs.fuyi.newActions??[])if(n.layerId===r.layerId&&n.stem===r.stem&&['toward_balance','away_from_balance'].includes(n.balanceEffect))
            candidates.push({layerId:r.layerId,role:n.kind,direction:n.balanceEffect==='toward_balance'?'support':'constraint',confirmed:false,evidence:[n.balanceEffect,n.note]});
        } else if(other==='jonggyeok'&&inputs?.pattern){
          const j=inputs.pattern.jonggyeok;
          for(const n of j.targetSupportRoutes??[])if(n.layerId===r.layerId&&n.stem===r.stem&&j.baseline.status==='established')
            candidates.push({layerId:r.layerId,role:'jonggyeok_target:'+n.role,direction:'support',confirmed:(j.pathChanges??[]).some(p=>
              r.natalStemSlots.includes(p.slot)&&j.targetRoles.includes(p.role)&&p.baselineState==='effective'&&sign(p.state)==='increase'&&
              p.rootIds.some(id=>actual.roots.some(root=>root.id===id&&root.supportLayerIds.includes(r.layerId)&&sign(root.state)==='increase'))),
              evidence:[j.targetForceState,n.role,'종격 목표 기세의 독립 국소 지원']});
          for(const n of j.counterRoutes??[])if(n.layerId===r.layerId&&n.stem===r.stem)
            candidates.push({layerId:r.layerId,role:'jonggyeok_counter:'+n.role,direction:'constraint',confirmed:false,evidence:[j.purityState,n.role,'종격의 반대 기세 후보']});
        } else if(other==='bingyak'&&inputs?.bingyak){
          const b=inputs.bingyak;
          const pathIds=(b.temporalPaths??[]).filter(p=>p.layerId===r.layerId&&p.stem===r.stem&&p.channel==='visible_stem').map(p=>p.id);
          for(const n of b.newMedicineCandidates??[])if(shares(n.temporalPathIds,pathIds)&&n.connectedNatalSlots.some(slot=>route.projectedPath.rootPositions.includes(slot)||r.natalStemSlots.includes(slot)))
            candidates.push({layerId:r.layerId,role:'bingyak_medicine:'+n.id,direction:'support',confirmed:false,evidence:n.evidence});
          for(const m of b.medicineEffects??[])if(shares(m.temporalConstraintPathIds,pathIds)&&m.pathEffects.some(p=>route.endpointKeys.includes(keyFor(p))||
            connectedExpertTongguanPaths(route.projectedPath, pathByKey.get(keyFor(p))??route.projectedPath,[])&&pathByKey.has(keyFor(p))))
            candidates.push({layerId:r.layerId,role:'bingyak_medicine_constraint:'+m.medicineId,direction:'constraint',confirmed:false,evidence:m.evidence});
        }
      }
      return candidates.map(c=>{
        const confirmed=c.confirmed&&route.certainty==='local_path_evidence'&&domain!==undefined&&domain.sourceRefs.length>0&&domain.factRefs.length>0;
        return {...c,oppositionId:route.oppositionId,tongguanPathId:route.pathId,layerIds:ids,certainty:confirmed?'confirmed' as const:'conditional' as const,
          relation:confirmed&&c.direction==='support'?'complementary' as const:'conditional_coexistence' as const,
          evidence:[...route.evidence,...c.evidence],domainSourceRefs:domain?.sourceRefs??[],domainFactRefs:domain?.factRefs??[],domainClaimRefs:domain?.claimRefs??[]};
      });
    });
    const actualOppositions=comparisons.filter(c=>c.relation==='actual_opposition');
    const relation:IntegratedYongshinRelationship=actualOppositions.length?'actual_opposition':(comparisons.some(c=>c.relation==='complementary')||linkedTemporalEffects.some(c=>c.relation==='complementary'))?'complementary':
      comparisons.some(c=>c.relation==='common_direction')?'common_direction':comparisons.length||linkedTemporalEffects.length?'conditional_coexistence':'withheld';
    return {left:'tongguan' as const,right:other,baselineRelation:baselineRelationship?.relation??'withheld',relation,
      pathKey:unique(comparisons.map(c=>c.pathKey)).join(' / '),leftClaimId:baseline.claim.claimId,rightClaimId:claims?.claimId,
      matchedEffects:comparisons,linkedTemporalEffects,actualOppositions,evidence:[baselineRelationship?.rationale??'원국 관계 근거 미확인','같은 오행만으로 상반·보완을 확정하지 않습니다.'],
      sourceRefs:unique([...(claims?.sourceRefs??[]),...(domain?.sourceRefs??[])]),factRefs:unique([...(claims?.factRefs??[]),...(domain?.factRefs??[])]),
      ...(domain?.temporalClaimId?{otherTemporalClaimId:domain.temporalClaimId}:{})};
  });
  const sideEffects=(scopeValid?routes:[]).filter(r=>r.sign==='increase').flatMap(route=>{
    const targets=baseline.paths.filter(p=>p.channel!=='branch_element'&&p.state!=='damaged'&&p.id!==route.pathId&&p.stem!==undefined&&
      connectedExpertTongguanPaths(route.projectedPath,p,[]));
    return targets.flatMap(target=>{
      const key=keyFor({slot:target.slot,channel:target.channel,stem:target.stem!});
      const influence=controls[route.element]===target.element?'control_pressure':
        generates[route.element]===target.element?'generation_support':generates[target.element]===route.element?'drain_candidate':null;
      if(influence===null)return [];
      const matchedMethods=actual.methods.filter(m=>m.method!=='tongguan').flatMap(m=>m.paths.filter(p=>p.key===key).map(p=>({method:m.method,claimId:m.baselineClaimId,path:p})));
      const exactSettlements=settlement.observations.filter(o=>o.temporalInfluences.some(i=>route.supportLayerIds.some(id=>{
        const l=layers.find(x=>x.layerId===id);
        const participant=i.targetRole==='controller'?o.controller:o.controlled;
        return l!==undefined&&i.sourceLayer===l.layer&&i.sourcePeriodKey===l.periodKey&&i.sourceStem===l.pillar.stem.value&&i.sourceElement===route.element&&l.pillar.stem.element===route.element&&
          participant.pillar===target.slot&&participant.stem===target.stem&&target.channel==='visible_stem'&&participant.changed&&
          (i.kind==='control'&&influence==='control_pressure'&&functionOrder[participant.after]<functionOrder[participant.before]||i.kind==='support'&&influence==='generation_support'&&functionOrder[participant.after]>functionOrder[participant.before]);
      })));
      const linkedOppositions=baseline.oppositions.filter(o=>o.id!==route.oppositionId&&baseline.candidates.some(c=>c.oppositionId===o.id&&c.pathId===target.id));
      const affected=matchedMethods.flatMap(m=>{
        const expected:Sign=influence==='generation_support'?'increase':'decrease';
        const harmful=(m.path.direction==='favorable'&&expected==='decrease')||(m.path.direction==='unfavorable'&&expected==='increase');
        if(!harmful)return [];
        const observed=scopeValid&&target.state==='effective'&&route.certainty==='local_path_evidence'&&m.path.certainty==='confirmed'&&!m.path.unresolved&&sign(m.path.state)===expected&&
          exactSettlements.some(s=>m.path.settlementIds.includes(s.baseSettlementId));
        const domain=m.method==='tongguan'?undefined:domains.get(m.method);
        const independentEvidence=domain?.records.filter(r=>r.direction===m.path.direction&&related(m.path,r))??[];
        return [{method:m.method,claimId:m.claimId,role:m.path.role,pathKey:key,observedLocalChange:observed&&independentEvidence.some(r=>r.confirmed),independentEvidence,
          sourceRefs:domain?.sourceRefs??[],factRefs:domain?.factRefs??[],otherEvidence:m.path}];
      });
      const bingyak=inputs?.bingyak;
      const linkedBingyakDiseaseIds=bingyak&&sameScope(bingyak.layerIds,ids)?bingyak.newDiseaseCandidates.filter(d=>
        route.supportLayerIds.includes(d.sourceLayerId)&&d.sourceElement===route.element&&influence==='control_pressure'&&
        scenario.bingyakUse.paths.some(p=>p.id===d.targetPathId&&keyFor(p)===key)).map(d=>d.id):[];
      const linkedBingyakMedicineIds=bingyak&&sameScope(bingyak.layerIds,ids)?bingyak.medicineEffects.filter(m=>
        influence==='control_pressure'&&m.pathEffects.some(p=>keyFor(p)===key)&&m.temporalConstraintPathIds.some(id=>
          bingyak.temporalPaths.some(p=>p.id===id&&p.channel==='visible_stem'&&p.element===route.element&&route.supportLayerIds.includes(p.layerId)))).map(m=>m.medicineId):[];
      const otherTongguan=linkedOppositions.length>0&&influence!=='generation_support';
      const primaryTarget=route.endpointPathIds.includes(target.id);
      if((primaryTarget||target.channel==='hidden_stem')&&affected.length===0&&!otherTongguan&&linkedBingyakDiseaseIds.length===0&&linkedBingyakMedicineIds.length===0)return [];
      return [{oppositionId:route.oppositionId,mediatorPathId:route.pathId,targetPathId:target.id,targetKey:key,influence,
        state:affected.some(m=>m.observedLocalChange)?'local_constraint_observed' as const:influence==='control_pressure'||affected.length>0||otherTongguan||linkedBingyakDiseaseIds.length>0||linkedBingyakMedicineIds.length>0?'side_effect_candidate' as const:'secondary_influence_candidate' as const,
        certainty:'conditional' as const,affectedMethods:affected,linkedBingyakDiseaseIds,linkedBingyakMedicineIds,otherTongguanOppositionIds:linkedOppositions.map(o=>o.id),settlementIds:exactSettlements.map(s=>s.baseSettlementId),
        evidence:[...route.evidence,'중간 오행과 다른 실제 위치의 생조·극제·설기 연결 후보',...(primaryTarget?['본래 통관 대상에 대한 별도 방법론 영향']:[]),'통관의 국소 작용과 다른 구조에 대한 인과·전체 유불리는 구분합니다.']}];
    });
  });
  const concentration=(scopeValid?routes:[]).filter(r=>r.sign==='increase').filter(r=>baseline.excessivePathIds.includes(r.pathId)||
    unique(routes.filter(q=>q.sign==='increase'&&q.element===r.element&&q.pathId===r.pathId).map(q=>q.oppositionId)).length>1)
    .map(r=>({oppositionId:r.oppositionId,mediatorPathId:r.pathId,state:'overconcentration_candidate' as const,certainty:'conditional' as const,
      evidence:[...r.evidence,'기존 과집중 조건 또는 동일 중간 경로의 복수 대립 연결이 확인되었습니다. 과잉이나 부작용 자체는 확정하지 않습니다.']}));
  return {methodRelationships:comparisons,newSideEffects:sideEffects,concentration,scopeValid,
    sourceRefs:unique(comparisons.flatMap(c=>c.sourceRefs)),factRefs:unique(comparisons.flatMap(c=>c.factRefs)),
    temporalClaimRefs:unique(comparisons.flatMap(c=>c.otherTemporalClaimId?[c.otherTemporalClaimId]:[]))};
}
