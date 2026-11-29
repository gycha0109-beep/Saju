import type { FiveElement, PillarFact, PillarSlot } from '../contracts/calculation.js';
import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { RolePath, synthesizeExpertNatalStrength } from './expert-natal-strength-judgment.js';
import type { judgeExpertNatalGejuUse } from './expert-natal-geju-use.js';
import { deterministicContentHash } from './rule-registry.js';
import { INTERPRETATION_METHODOLOGY_SOURCES } from '../research/interpretation-methodology-catalog.js';

type Strength = ReturnType<typeof synthesizeExpertNatalStrength>;
type Geju = ReturnType<typeof judgeExpertNatalGejuUse>;
type Pillars = Readonly<Record<PillarSlot, PillarFact | undefined>>;
type Role = RolePath['role'];
type State = 'confirmed' | 'conditional' | 'withheld';
type Cause = 'resource_excess' | 'peer_excess' | 'officer_pressure' | 'output_leakage' | 'wealth_expenditure';
export interface FuyiPath {
  slot: PillarSlot;
  channel: RolePath['channel'];
  role: Role;
  stem: string;
  element: FiveElement;
  evidence: RolePath;
}
export interface FuyiRoute {
  cause: Cause;
  action: string;
  role: Role;
  path: FuyiPath;
  targets: readonly FuyiPath[];
  status: State;
  conditions: readonly string[];
  risks: readonly string[];
  source: string;
}
const SLOTS = ['year','month','day','hour'] as const;
const SOURCE = 'https://zh.wikisource.org/zh-hant/滴天髓闡微#十七、衰旺';
const COMMENTARY = 'https://www.ncc.com.tw/fate/paleo/bg/bg_032.htm';
const METHODS = {
  resource_excess: [
    {role:'wealth', action:'재성으로 과한 인성을 제어하고 일간의 기운을 소모', risk:'재성이 근을 얻지 못하거나 필요한 인성까지 손상하면 부적합'},
    {role:'output', action:'일간과 인성의 생조가 왕한 구조에서 식상으로 설기', risk:'인성이 식상을 제어하거나 일간이 실제로 감당하지 못하면 부적합'},
  ],
  peer_excess: [
    {role:'officer', action:'관살로 과한 비겁을 극제', risk:'관살의 근과 제어력 부족, 식상의 제관 또는 과도한 관살 극제'},
    {role:'output', action:'식상으로 비겁과 일간의 왕한 기운을 설기', risk:'인성의 식상 제어 또는 필요한 관성의 손상'},
    {role:'wealth', action:'재성으로 일간의 기운을 소모', risk:'비겁이 재성을 극탈하거나 재가 과도하게 관살을 생하면 부적합'},
  ],
  officer_pressure: [
    {role:'resource', action:'인성으로 관살의 기운을 받아 일간을 생조', risk:'재성이 인성을 손상하거나 관살에서 인성으로 이어지는 경로가 막히면 부적합'},
  ],
  output_leakage: [
    {role:'resource', action:'인성으로 과한 식상을 제어하며 일간을 생조', risk:'재성이 인성을 손상하거나 인성이 과해져 필요한 설기를 막으면 부적합'},
    {role:'peer', action:'비겁으로 일간을 부조하여 설기에 대한 감당 기반을 확보', risk:'비겁이 식상을 더 생할 수 있으므로 설기 제어와 별도로 감당 여부 확인'},
  ],
  wealth_expenditure: [
    {role:'peer', action:'비겁으로 일간을 부조하고 과한 재성의 소모를 제어', risk:'재성이 필요한 다른 구조에서 쟁재를 만들거나 관살에 제압되면 부적합'},
  ],
} as const;
const CAUSES: Record<Role,Cause> = {resource:'resource_excess',peer:'peer_excess',officer:'officer_pressure',output:'output_leakage',wealth:'wealth_expenditure'};
const GENERATES: Record<FiveElement,FiveElement> = {목:'화',화:'토',토:'금',금:'수',수:'목'};
const CONTROLS: Record<FiveElement,FiveElement> = {목:'토',화:'금',토:'수',금:'목',수:'화'};
const live = (p: RolePath) => p.state === 'effective' && p.counterPositions.length === 0 && p.origin.length > 0 && p.blockingRelationIds.length === 0;
const near = (a: PillarSlot,b: PillarSlot) => Math.abs(SLOTS.indexOf(a)-SLOTS.indexOf(b)) <= 1;
const linked = (a: RolePath,b: RolePath) => near(a.slot,b.slot) || a.origin.includes(b.slot) || b.origin.includes(a.slot);
const key = (p:FuyiPath) => p.slot+':'+p.channel+':'+p.stem;
const unique = (paths:readonly FuyiPath[]) => [...new Map(paths.map(p=>[key(p),p])).values()];

export function judgeExpertNatalFuyiUse(input: {snapshotId:string;scenarioRef:string|undefined; pillars:Pillars; strength:Strength}) {
  const {strength:j,pillars} = input;
  const paths = j.paths.flatMap((p):FuyiPath[] => {
    const pillar = pillars[p.slot];
    if (!pillar) return [];
    const fact = p.channel === 'stem' ? pillar.stem : pillar.branch;
    return [{slot:p.slot,channel:p.channel,role:p.role,stem:fact.value,element:fact.element,evidence:p}];
  });
  const actual = paths.filter(p=>live(p.evidence));
  const blocked = j.verdict === 'special_structure_review_required' ||
    j.specialReview.some(s=>s.state !== 'ordinary_path_plausible' && s.state !== 'insufficient_information');
  const complete = SLOTS.every(s=>pillars[s] !== undefined);
  const holds:string[] = [];
  let direction:'strong'|'weak'|undefined = j.verdict === 'strong' || j.verdict === 'weak' ? j.verdict : undefined;
  let tentative = false;
  let causePaths:FuyiPath[] = [];
  const working = j.roots.filter(r=>r.state==='working');
  const monthActive = actual.find(p=>p.slot==='month'&&p.channel==='branch');
  const pressure = actual.filter(p=>['officer','wealth','output'].includes(p.role));
  const pending = paths.filter(p=>p.evidence.state==='withheld');
  if (complete && !blocked && j.verdict==='withheld' && monthActive) {
    // Local, directional hypothesis only. Do not resolve unknown whole-chart strength.
    const rootedMonthStem = actual.find(p=>p.channel==='stem'&&p.role===monthActive.role&&near(p.slot,'day'));
    if ((monthActive.role==='peer'||monthActive.role==='resource') &&
      working.some(r=>r.position==='day') && rootedMonthStem &&
      pressure.every(p=>p.role==='output') && !pending.some(p=>['officer','wealth','output'].includes(p.role))) {
      direction='strong'; tentative=true;
    } else if (['officer','wealth','output'].includes(monthActive.role) && rootedMonthStem &&
      working.length===0 && !j.roots.some(r=>['withheld','limited','partially_weakened'].includes(r.state)) &&
      !actual.some(p=>p.role==='peer' && p.channel==='branch') &&
      !pending.some(p=>p.role==='peer'||p.role==='resource')) {
      direction='weak'; tentative=true;
    }
  }
  if (direction && complete && !blocked) {
    const roles:Role[] = direction==='strong' ? ['resource','peer'] : ['officer','output','wealth'];
    const decisive = actual.filter(p=>roles.includes(p.role)&&j.decisivePaths.some(d=>d.slot===p.slot&&d.channel===p.channel));
    // Month command is an anchor, not a vote. Select actual paths in the same
    // causal family; retain other decisive mechanisms rather than count stems.
    causePaths = unique([...decisive, ...actual.filter(p=>roles.includes(p.role)&&
      (p.role===monthActive?.role || (direction==='strong'&&p.role==='peer'&&working.some(r=>r.position===p.slot))))]);
    if (tentative && monthActive) causePaths = actual.filter(p=>p.role===monthActive.role);
  }
  const routes:FuyiRoute[] = [];
  if (!blocked && complete && direction) {
    for (const cause of [...new Set(causePaths.map(p=>CAUSES[p.role]))]) {
      const targets = causePaths.filter(p=>CAUSES[p.role]===cause);
      for(const method of METHODS[cause]) {
        for(const path of paths.filter(p=>p.role===method.role)) {
          const p = path.evidence;
          const relevant = near(path.slot,'day') && targets.some(t=>linked(p,t.evidence));
          const rooted = p.origin.length>0;
          if(!relevant || !rooted || p.state==='restricted') continue;
          // Branch main qi is a local observation; confirmation requires a
          // demonstrably working, exposed route (or a separate exact source).
          const isLive = live(p);
          const rivals = actual.filter(other=>other.role!==path.role && other.element!==path.element &&
            linked(other.evidence,p) && CONTROLS[other.element]===path.element);
          const pendingRivals = pending.filter(other=>linked(other.evidence,p)&&CONTROLS[other.element]===path.element);
          const wealthRisk = path.role==='wealth'&&actual.some(other=>other.role==='peer'&&linked(other.evidence,p));
          const officerRisk = path.role==='officer'&&actual.some(other=>other.role==='resource'&&linked(other.evidence,p));
          const outputRisk = path.role==='output'&&actual.some(other=>other.role==='officer'&&linked(other.evidence,p));
          const peerRisk = direction==='weak'&&path.role==='peer'&&cause!=='wealth_expenditure';
          const conditions = ['작용 대상과 위치를 대조함', '통근과 합충 후 작용 유지 및 과부족 확인'];
          if(tentative) conditions.push(direction==='strong'?'전체 검토에서 해당 생조가 실제로 과한 경우에만 적용':'전체 검토에서 해당 극설 부담이 실제로 과한 경우에만 적용');
          if(!isLive) conditions.push('현재 작용력 미확정: 통근·계절 또는 합충 제약을 해결해야 함');
          if(rivals.length||pendingRivals.length) conditions.push('해당 경로를 제어하는 반대 작용의 효력 확인');
          if(wealthRisk||officerRisk||outputRisk||peerRisk) conditions.push('부작용과 다른 경로의 감당 조건 확인');
          // Only a uniquely documented existing rooted outlet is admitted as
          // confirmed here. General control/support magnitudes remain open.
          const outletProven = direction==='strong' && j.rule==='month_lu_and_independent_root_with_grounded_outlet' &&
            path.role==='output' && path.channel==='stem' && path.slot==='hour' && p.origin.includes('hour') &&
            j.decisivePaths.some(d=>d.slot===p.slot&&d.channel===p.channel);
          const status:State = !tentative && outletProven && isLive && !rivals.length && !pendingRivals.length &&
            !wealthRisk && !officerRisk && !outputRisk && !peerRisk ? 'confirmed' : 'conditional';
          routes.push({cause,action:method.action,role:method.role,path,targets,status,conditions,
            risks:[method.risk,...rivals.map(r=>r.slot+' '+r.stem+'의 실제 제어 경로'),...pendingRivals.map(r=>r.slot+' '+r.stem+'의 제어 효력 미확정')],source:SOURCE});
        }
      }
    }
  }
  // Exact commentary example: no generalization of its adjudication.
  const signature=SLOTS.map(s=>pillars[s]?pillars[s]!.stem.hanja+pillars[s]!.branch.hanja:'').join(' ');
  if(!blocked && complete && signature==='丁巳 壬子 辛巳 丁酉') {
    const peer=paths.find(p=>p.slot==='hour'&&p.channel==='branch'&&p.role==='peer');
    if(peer) {
      direction='weak'; tentative=true;
      routes.push({cause:'output_leakage',action:'평주의 명식 일치 사례: 유금으로 일간 부조',role:'peer',path:peer,
        targets:paths.filter(p=>p.role==='output'&&p.slot==='month'),status:'conditional',
        conditions:['고전의 네 기둥 일치 사례에 한정','현재 엔진의 통근·합충 효과 및 신강약은 미확정'],
        risks:['조후의 화 필요와 별도로 보존'],source:COMMENTARY});
    }
  }
  const confirmed = routes.filter(r=>r.status==='confirmed');
  const conditional = routes.filter(r=>r.status==='conditional');
  const status:State = confirmed.length?'confirmed':conditional.length?'conditional':'withheld';
  if (!complete) holds.push('네 기둥이 확정되지 않았습니다.');
  else if(blocked) holds.push('종격·전왕·합화 등 특수 구조의 취사가 미확정이므로 일반 억부를 적용하지 않습니다.');
  else if(j.verdict==='balanced') holds.push('중화 판정에서 추가 생조·극설의 필요를 확인하지 못했습니다.');
  else if(!direction) holds.push('전체 강약과 실제 편중 원인을 확정할 근거가 부족합니다.');
  else if(tentative) holds.push('전체 신강약은 확정하지 않고 확인 가능한 원인과 작용만 조건부로 제시합니다.');
  if(direction&&routes.length===0&&!blocked) holds.push('편중 방향은 확인했으나 실제로 필요한 위치에 통근한 조절 경로를 확인하지 못했습니다. 부재하는 용신을 강제 지정하지 않습니다.');
  if(conditional.length) holds.push('조건부 후보 사이의 우선순위와 전체 감당 여부는 미확정입니다.');
  const favorable = unique(confirmed.flatMap(r=>actual.filter(p=>p.role==='wealth'&&r.role==='output'&&linked(p.evidence,r.path.evidence)&&
    GENERATES[r.path.element]===p.element && !actual.some(q=>q.role==='peer'&&linked(q.evidence,p.evidence)&&CONTROLS[q.element]===p.element))));
  const conditionalFavorable = unique(conditional.flatMap(r=>actual.filter(p=>
    ((p.role==='resource'&&r.role==='peer'&&direction==='weak') || (p.role==='wealth'&&r.role==='officer'&&direction==='strong')) &&
    linked(p.evidence,r.path.evidence)&&GENERATES[p.element]===r.path.element &&
    !actual.some(q=>linked(q.evidence,p.evidence)&&CONTROLS[q.element]===p.element))));
  // Local counterevidence only: the actual pressure on a weak day or
  // direct counter to a selected route, not a globally bad element.
  const unfavorable = unique(direction==='weak'&&!blocked&&!tentative ? causePaths.filter(p=>pressure.includes(p)) : []);
  const conditionalUnfavorable = unique(conditional.flatMap(r=>actual.filter(p=>linked(p.evidence,r.path.evidence)&&CONTROLS[p.element]===r.path.element)));
  const requirements = [...new Set(causePaths.map(p=>CAUSES[p.role]))].flatMap(cause=>METHODS[cause].map(m=>({cause,role:m.role,action:m.action,risk:m.risk})));
  const result = {status,direction,tentative,strengthVerdict:j.verdict, causes:unique(causePaths).map(path=>({cause:CAUSES[path.role],path})), requirements,
    routes,functionalUse:confirmed,conditionalUse:conditional,favorable,conditionalFavorable,unfavorable,conditionalUnfavorable,holds,
    globalAssignmentAuthorized:false as const,researchOnly:true as const};
  const hash=deterministicContentHash({snapshotId:input.snapshotId,scenarioRef:input.scenarioRef,result}).slice(0,24);
  const methodologyRef={id:'M-STRENGTH-FUYI',version:'0.1.0-research'};
  const sourceRefs=[...new Set([INTERPRETATION_METHODOLOGY_SOURCES.ditianSuiChanwei.sourceId,
    INTERPRETATION_METHODOLOGY_SOURCES.zipingZhenquanCommented.sourceId,SOURCE,COMMENTARY,...routes.map(r=>r.source)])];
  const factRefs=j.claim?.factRefs??SLOTS.map(s=>'pillars.'+s);
  const upstreamClaimRefs=j.claim?[j.claim.claimId]:[];
  const ruleRefs=[{ruleId:'expert-natal-fuyi-use.'+status,version:'1.0.0-research',evaluationId:'expert_fuyi_eval_'+hash}];
  const claim:InterpretationClaim={claimId:'expert_fuyi_'+hash,schemaVersion:'1.0.0',snapshotId:input.snapshotId,
    ...(input.scenarioRef?{scenarioRef:input.scenarioRef}:{}),taxonomy:{tier:'T4',category:'yongshin'},
    claimType:'FUYI_BALANCING_USE',subject:'day_master_balance',predicate:'bounded_research_judgment',value:result,
    methodologyRef,sourceRefs,factRefs,upstreamClaimRefs,ruleRefs,state:'active'};
  const index:EvidenceIndexEntry={claimId:claim.claimId,methodologyRef,sourceRefs,factRefs,upstreamClaimRefs,ruleRefs:ruleRefs.map(r=>({id:r.ruleId,version:r.version}))};
  return {...result,claim,index};
}

export function compareExpertNatalFuyiGeju(fuyi:ReturnType<typeof judgeExpertNatalFuyiUse>, geju:Geju) {
  const gejuPaths=[...geju.functionalUse,...geju.conditionalUse].map(r=>r.path);
  const fuyiRoutes=[...fuyi.functionalUse,...fuyi.conditionalUse];
  const roleFor=(r:string):Role|undefined=>({'비견':'peer','겁재':'peer','정인':'resource','편인':'resource','정관':'officer','편관':'officer','식신':'output','상관':'output','정재':'wealth','편재':'wealth'} as Record<string,Role>)[r];
  const conflicts=gejuPaths.flatMap(g=>fuyi.unfavorable.filter(f=>f.slot===g.position&&f.channel===g.component&&f.role===roleFor(g.role)).map(f=>({geju:g,fuyi:f,reason:'동일 위치의 작용을 격국은 필요로 하고 억부는 실제 극설·소모 부담으로 확인'})));
  const risks=gejuPaths.flatMap(g=>fuyi.conditionalUnfavorable.filter(f=>f.slot===g.position&&f.channel===g.component&&f.role===roleFor(g.role)).map(f=>({geju:g,fuyi:f,reason:'격국에 필요한 위치가 조건부 억부 경로를 제어할 가능성'})));
  for (const g of geju.unfavorable) for (const route of fuyiRoutes) {
    const f=route.path;
    if(f.slot!==g.position||f.channel!==g.component||f.role!==roleFor(g.role)) continue;
    const item={geju:g,fuyi:f,reason:'동일 위치의 작용을 억부는 필요로 하지만 격국에서는 국소 손상으로 확인'};
    if(route.status==='confirmed') conflicts.push(item); else risks.push(item);
  }
  return {status:conflicts.length?'local_conflict_unresolved':risks.length?'conditional_conflict':gejuPaths.length&&fuyiRoutes.length?'parallel_methods':'insufficient_evidence',
    conflicts,risks,gejuClaimId:geju.claim.claimId,fuyiClaimId:fuyi.claim.claimId,forceSingleWinner:false as const};
}
