import type { EvidenceIndexEntry, InterpretationClaim } from '../contracts/interpretation.js';
import type { ExpertNatalPatternJudgment } from './expert-natal-geju-judgment.js';
import { deterministicContentHash } from './rule-registry.js';

type Route = NonNullable<ExpertNatalPatternJudgment['routes']>[number];
type Path = Route['helper'];
type State = 'confirmed' | 'conditional' | 'withheld';
type UseRoute = Omit<Route, 'basis'> & { basis: Route['basis'] | 'conditional_source_route'; source?: string };
const KILL_SOURCE = 'https://donglishuzhai.net/chapter/3752.html';
const SUCCESS_SOURCE = 'https://www.ncc.com.tw/fate/paleo/bg/bg_033.htm';
const ASSISTANT_SOURCE = 'https://www.donglishuzhai.net/chapter/3728.html';

const REQUIREMENTS: Record<NonNullable<ExpertNatalPatternJudgment['selected']>['family'], string> = {
  정관: '정관을 보호하고 재생관 또는 관인 연결을 유지',
  편관: '칠살을 제어하거나 인성으로 연결하며 실제 감당 여부 확인',
  정재: '재성을 유지하며 식신의 생재 또는 관의 보호 작용 확인',
  편재: '재성을 유지하며 식신의 생재 또는 관의 보호 작용 확인',
  정인: '인성의 생조를 보존하거나 과한 생조를 식상으로 연결',
  편인: '인성의 생조를 보존하거나 과한 생조를 식상으로 연결',
  식신: '식신을 보존하고 생재 또는 제살의 실제 경로 확인',
  상관: '상관생재 또는 상관패인의 작용과 제어 조건 확인',
  건록: '월령 밖의 재관 또는 유효한 설기 경로를 선택',
  양인: '관살의 제인과 재인 보조 조건 확인',
  월겁: '월령 밖의 재관과 식상 또는 제살 경로 확인',
};

function operative(path: Path) {
  return path.activeRoots.length > 0 && path.limitations.length === 0;
}
function pathKey(path: Path) {
  return [path.position, path.component, path.stem].join(':');
}
function unique(paths: readonly Path[]) {
  return [...new Map(paths.map((p) => [pathKey(p), p])).values()];
}

function alternativeRoutes(pattern: ExpertNatalPatternJudgment): UseRoute[] {
  const paths = pattern.functionalPaths ?? [];
  const family = pattern.selected?.family;
  const live = paths.filter(operative);
  const resource = (p: Path) => p.role === '정인' || p.role === '편인';
  const wealth = (p: Path) => p.role === '정재' || p.role === '편재';
  const slots = ['year', 'month', 'day', 'hour'];
  const connected = (a: Path, b: Path) => Math.abs(slots.indexOf(a.position) - slots.indexOf(b.position)) <= 1 ||
    a.activeRoots.includes(b.position) || b.activeRoots.includes(a.position) ||
    a.activeRoots.some((root) => b.activeRoots.includes(root));
  const make = (helper: Path, action: string, supporting: Path[], opposing: Path[], source: string): UseRoute => ({
    basis: 'conditional_source_route', helper, action, active: true,
    completed: false, balancePending: true, supporting, opposing, source,
  });
  if (family === '편관') {
    if (pattern.routes?.some((r) => r.action === '식신이 칠살을 제어함' && r.active && r.completed && !r.opposing.length)) return [];
    return live.filter(resource).map((helper) => make(helper,
      '칠살이 인성으로 이어지는 살인상생 후보: 제살 대신 인성을 취할 조건 검토',
      [], paths.filter((p) => wealth(p) || p.role === '식신'), KILL_SOURCE));
  }
  if (family !== '식신' || paths.some(wealth)) return [];
  return live.filter((p) => p.role === '편관').flatMap((kill) =>
    live.filter((p) => resource(p) && connected(p, kill)).map((helper) =>
      make(helper, '식신격의 살인 전환 후보: 식신의 제살과 인성의 생조가 충돌하는지 검토', [kill], [], SUCCESS_SOURCE)));
}

export function judgeExpertNatalGejuUse(pattern: ExpertNatalPatternJudgment) {
  const selected = pattern.selected;
  const routes: UseRoute[] = [...(pattern.routes ?? []), ...alternativeRoutes(pattern)];
  const exceptional = selected && ['건록', '양인', '월겁'].includes(selected.family);
  const monthUse = selected && !exceptional ? selected : undefined;
  const clearMonth = (pattern.monthLimits?.length ?? 0) === 0;
  const wholeConflict = pattern.special.some((s) => s.state === 'ordinary_conflict');
  const formed = pattern.formation === 'formed' &&
    (pattern.status === 'established' || pattern.status === 'changed' ||
      (pattern.status === 'rescued' && pattern.rescue?.completesPattern === true));
  const assessedRoutes = routes.map((route) => {
    const clean = route.active && operative(route.helper) && route.completed &&
      !route.balancePending && route.opposing.length === 0;
    const state: State = !selected || !clearMonth || pattern.status === 'withheld' || route.helper.roots.length === 0
      ? 'withheld'
      : formed && clean && !wholeConflict ? 'confirmed'
      : 'conditional';
    return { ...route, state };
  });
  const confirmed = assessedRoutes.filter((r) => r.state === 'confirmed');
  const conditional = assessedRoutes.filter((r) => r.state === 'conditional');
  const rescue = pattern.rescue;
  const status: State = confirmed.length > 0 ? 'confirmed'
    : selected && clearMonth && pattern.status !== 'withheld' &&
      (conditional.length > 0 || rescue !== undefined)
      ? 'conditional' : 'withheld';
  const favorable = unique(confirmed.flatMap((r) => r.supporting.filter(operative)));
  const conditionalFavorable = unique(conditional.flatMap((r) => r.supporting.filter(operative)));
  const unfavorable = pattern.injury && operative(pattern.injury)
    ? [pattern.injury] : [];
  const holds = [...pattern.holds];
  if (status !== 'confirmed' && holds.length === 0) holds.push('격 전체의 성패와 유효한 상신 경로를 함께 확정할 근거가 부족합니다.');
  if (status === 'confirmed' && favorable.length === 0) holds.push('상신을 별도로 돕는 희신의 실제 경로는 미확정입니다.');
  const result = {
    status,
    patternStatus: pattern.status,
    selected,
    monthUse,
    monthUseState: (monthUse ? (formed && clearMonth && !wholeConflict ? 'confirmed' : pattern.status === 'withheld' ? 'withheld' : 'conditional') : 'withheld') as State,
    externalUseRequired: Boolean(exceptional),
    requirement: selected ? REQUIREMENTS[selected.family] : undefined,
    routes: assessedRoutes,
    functionalUse: confirmed.map((r) => ({ action: r.action, path: r.helper })),
    conditionalUse: conditional.map((r) => ({ action: r.action, path: r.helper })),
    assistants: assessedRoutes.flatMap((r) => (exceptional ? r.supporting : [r.helper]).map((path) => ({ path, state: r.state, action: r.action }))),
    favorable,
    conditionalFavorable,
    unfavorable,
    repairRequirements: pattern.injury ? (pattern.injury.role === '상관' ? '상관을 제어하거나 합으로 묶어 정관을 보존하는 작용' : '편인의 식신 제어를 풀고 식신을 보존하거나 살인 경로로 전환하는 작용') : undefined,
    rescue,
    injury: pattern.injury,
    counter: pattern.counter ?? [],
    holds,
    researchOnly: true as const,
    globalAssignmentAuthorized: false as const,
  };
  const key = deterministicContentHash({ upstream: pattern.claim.claimId, result }).slice(0, 24);
  const ruleRefs = [{ ruleId: 'expert-natal-geju-use.' + status, version: '1.0.0-research', evaluationId: 'expert_geju_use_eval_' + key }];
  const factRefs = pattern.claim.factRefs;
  const sourceRefs = [...new Set([...pattern.sourceRefs, ASSISTANT_SOURCE, ...routes.flatMap((r) => r.source ? [r.source] : [])])];
  const methodologyRef = pattern.methodologyRef;
  const upstreamClaimRefs = [pattern.claim.claimId];
  const claim: InterpretationClaim = {
    claimId: 'expert_geju_use_' + key,
    schemaVersion: '1.0.0',
    snapshotId: pattern.claim.snapshotId,
    ...(pattern.claim.scenarioRef ? { scenarioRef: pattern.claim.scenarioRef } : {}),
    taxonomy: { tier: 'T4', category: 'yongshin' },
    claimType: 'GEJU_FUNCTIONAL_USE',
    subject: 'pattern_functional_use',
    predicate: 'bounded_research_judgment',
    value: result,
    methodologyRef, ruleRefs, sourceRefs, factRefs, upstreamClaimRefs,
    state: 'active',
  };
  const index: EvidenceIndexEntry = {
    claimId: claim.claimId, factRefs, sourceRefs, methodologyRef, upstreamClaimRefs,
    ruleRefs: ruleRefs.map(({ ruleId, version }) => ({ id: ruleId, version })),
  };
  return { ...result, claim, index };
}
