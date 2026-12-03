import { seasonalElementPhase, type SeasonalElementPhase } from '../research/i20-relative-force-evidence.js';
import { describeTiaohouMonthClimate } from '../interpretation/expert-natal-tiaohou-use.js';
import type { ExpertNatalResearchAssessment } from '../interpretation/expert-natal-research-assessment.js';
import type { ExpertTemporalPillarLayerV1 } from './expert-temporal-integrated-yongshin.js';
import type { TemporalActualEffects } from './expert-temporal-actual-effects.js';

type Scenario = ExpertNatalResearchAssessment['scenarios'][number];
type TiaohouUse = Scenario['tiaohouUse'];
type TiaohouRoute = TiaohouUse['routes'][number];
type TiaohouNeed = TiaohouUse['needs'][number]['need'];
type ClimateProfile = ReturnType<typeof describeTiaohouMonthClimate>;
type ClimatePathState =
  | 'unchanged'
  | 'maintained'
  | 'strengthened'
  | 'partially_strengthened'
  | 'weakened'
  | 'limited'
  | 'damaged'
  | 'lost'
  | 'rescued'
  | 'opposed'
  | 'withheld';
type ClimateRouteKind = 'direct' | 'supporting' | 'blocker' | 'day_master_contribution';
type ClimateRouteEffect =
  | 'toward_need'
  | 'away_from_need'
  | 'mixed'
  | 'no_confirmed_change'
  | 'conditional'
  | 'withheld'
  | 'context_only';
type SeasonalNeedAlignment = 'toward_need' | 'away_from_need' | 'mixed' | 'unchanged' | 'conditional' | 'withheld';
type ClimateAxisChange = 'strengthened' | 'weakened' | 'unchanged' | 'withheld';
type ClimateAxisLevel = 'low' | 'moderate' | 'high' | 'withheld';
type TemporalClimateState =
  | 'maintained'
  | 'improved'
  | 'worsened'
  | 'partially_improved'
  | 'partially_worsened'
  | 'mixed'
  | 'conditional'
  | 'withheld';

const POSITIVE = new Set<ClimatePathState>(['strengthened', 'partially_strengthened', 'rescued']);
const NEGATIVE = new Set<ClimatePathState>(['weakened', 'limited', 'damaged', 'lost']);
const SEASONAL_PHASES = new Set<SeasonalElementPhase>(['旺', '相']);
const WITHHELD_CLIMATE_AXIS_LEVELS = {
  coldness: 'withheld',
  warmth: 'withheld',
  dryness: 'withheld',
  dampness: 'withheld',
} as const;

function pathKey(position: string, component: string, stem: string): string {
  return [position, component, stem].join(':');
}

function summarizePathStates(states: readonly ClimatePathState[]): ClimatePathState {
  if (!states.length) return 'unchanged';
  const positive = states.some((state) => POSITIVE.has(state));
  const negative = states.some((state) => NEGATIVE.has(state));
  if (positive && negative || states.includes('opposed')) return 'opposed';
  if (states.includes('withheld')) return 'withheld';
  for (const state of ['lost', 'damaged', 'limited', 'weakened', 'rescued', 'strengthened', 'partially_strengthened'] as const) {
    if (states.includes(state)) return state;
  }
  if (states.includes('maintained')) return 'maintained';
  return 'unchanged';
}

function effectForRoute(kind: ClimateRouteKind, state: ClimatePathState): ClimateRouteEffect {
  if (kind === 'day_master_contribution') return 'context_only';
  if (state === 'withheld' || state === 'opposed') return state === 'opposed' ? 'mixed' : 'withheld';
  if (state === 'unchanged' || state === 'maintained') return 'no_confirmed_change';
  const favorableRoute = kind === 'direct' || kind === 'supporting';
  if (POSITIVE.has(state)) return favorableRoute ? 'toward_need' : 'away_from_need';
  if (NEGATIVE.has(state)) return favorableRoute ? 'away_from_need' : 'toward_need';
  return 'conditional';
}

function summarizeEffects(effects: readonly ClimateRouteEffect[]): ClimateRouteEffect {
  const toward = effects.includes('toward_need');
  const away = effects.includes('away_from_need');
  if (toward && away || effects.includes('mixed')) return 'mixed';
  if (effects.includes('withheld')) return 'withheld';
  if (effects.includes('conditional')) return 'conditional';
  if (toward) return 'toward_need';
  if (away) return 'away_from_need';
  return 'no_confirmed_change';
}

function routeDescriptors(use: TiaohouUse): readonly {
  route: TiaohouRoute;
  kind: ClimateRouteKind;
}[] {
  return [
    ...use.routes.map((route) => ({ route, kind: 'direct' as const })),
    ...use.supporting.map((route) => ({ route, kind: 'supporting' as const })),
    ...use.blockers.map((route) => ({ route, kind: 'blocker' as const })),
    ...use.dayMasterContributions.map((route) => ({ route, kind: 'day_master_contribution' as const })),
  ];
}

function rootsForPath(
  route: TiaohouRoute,
  path: TiaohouRoute['paths'][number],
  actual: TemporalActualEffects,
) {
  return actual.roots.filter((root) => path.component === 'stem'
    ? root.stem === route.stem && root.exposedSlots.includes(path.position)
    : root.slot === path.position && root.stem === route.stem);
}

function pathChange(
  route: TiaohouRoute,
  kind: ClimateRouteKind,
  path: TiaohouRoute['paths'][number],
  actual: TemporalActualEffects,
) {
  const key = pathKey(path.position, path.component, route.stem);
  const method = actual.methods.find((item) => item.method === 'tiaohou');
  const methodPath = method?.paths.find((item) => item.key === key);
  const roots = rootsForPath(route, path, actual);
  const rootIds = [...new Set([
    ...(methodPath?.rootIds ?? []),
    ...roots.map((root) => root.id),
  ])];
  const state = methodPath?.state !== undefined
    ? methodPath.state as ClimatePathState
    : roots.length > 0
      ? summarizePathStates(roots.map((root) => root.state as ClimatePathState))
      : 'withheld';
  const effect = effectForRoute(kind, state);
  const certainty = methodPath?.certainty === 'confirmed' ? 'confirmed' as const : 'conditional' as const;
  return {
    key,
    need: route.need,
    kind,
    stem: route.stem,
    element: route.element,
    position: path.position,
    component: path.component,
    baselineState: path.state,
    state,
    effect,
    certainty,
    rootIds,
    relationIds: [...new Set([
      ...path.relationIds,
      ...roots.flatMap((root) => root.relationIds),
    ])],
    settlementIds: [...new Set([
      ...(methodPath?.settlementIds ?? []),
      ...roots.flatMap((root) => root.settlementIds),
    ])],
    sourceRefs: [...new Set(roots.flatMap((root) => root.sourceRefs))],
    notes: [...new Set([
      ...path.notes,
      ...(methodPath === undefined ? ['시간별 조후 방법론 경로의 직접 결산을 찾지 못해 확정하지 않았습니다.'] : []),
    ])],
  };
}

function temperatureShift(
  baseline: ClimateProfile['temperature'],
  current: ClimateProfile['temperature'],
): 'warmer' | 'colder' | 'unchanged' {
  const order = ['cold', 'cool', 'mild', 'warm', 'hot'] as const;
  const before = order.indexOf(baseline);
  const after = order.indexOf(current);
  return after > before ? 'warmer' : after < before ? 'colder' : 'unchanged';
}

function moistureShift(
  baseline: ClimateProfile['moisture'],
  current: ClimateProfile['moisture'],
): 'drier' | 'damper' | 'unchanged' {
  const order = ['damp', 'balanced', 'dry'] as const;
  const before = order.indexOf(baseline);
  const after = order.indexOf(current);
  return after > before ? 'drier' : after < before ? 'damper' : 'unchanged';
}

function climateAxisLevels(climate: ClimateProfile) {
  return {
    coldness: climate.temperature === 'cold'
      ? 'high' as const
      : climate.temperature === 'cool'
        ? 'moderate' as const
        : 'low' as const,
    warmth: climate.temperature === 'hot'
      ? 'high' as const
      : climate.temperature === 'warm'
        ? 'moderate' as const
        : 'low' as const,
    dryness: climate.moisture === 'dry' ? 'high' as const : 'low' as const,
    dampness: climate.moisture === 'damp' ? 'high' as const : 'low' as const,
  };
}

function climateAxisChanges(baseline: ClimateProfile, current: ClimateProfile) {
  const before = climateAxisLevels(baseline);
  const after = climateAxisLevels(current);
  const order: readonly ClimateAxisLevel[] = ['low', 'moderate', 'high'];
  const change = (axis: keyof typeof before): ClimateAxisChange => {
    const baselineLevel = order.indexOf(before[axis]);
    const temporalLevel = order.indexOf(after[axis]);
    return temporalLevel > baselineLevel
      ? 'strengthened'
      : temporalLevel < baselineLevel
        ? 'weakened'
        : 'unchanged';
  };
  return {
    baseline: before,
    temporal: after,
    changes: {
      coldness: change('coldness'),
      warmth: change('warmth'),
      dryness: change('dryness'),
      dampness: change('dampness'),
    },
  };
}

function alignNeed(
  need: TiaohouNeed,
  temperature: 'warmer' | 'colder' | 'unchanged',
  moisture: 'drier' | 'damper' | 'unchanged',
  current: ClimateProfile,
): SeasonalNeedAlignment {
  if (need === 'warmth') {
    if (temperature === 'unchanged') return 'unchanged';
    if (temperature === 'colder') return 'away_from_need';
    return current.temperature === 'hot' ? 'conditional' : 'toward_need';
  }
  if (need === 'cooling') {
    if (temperature === 'unchanged') return 'unchanged';
    if (temperature === 'warmer') return 'away_from_need';
    return current.temperature === 'cold' ? 'conditional' : 'toward_need';
  }
  if (need === 'moisture') {
    if (moisture === 'unchanged') return 'unchanged';
    if (moisture === 'drier') return 'away_from_need';
    return current.moisture === 'damp' ? 'conditional' : 'toward_need';
  }
  if (need === 'drying') {
    if (moisture === 'unchanged') return 'unchanged';
    if (moisture === 'damper') return 'away_from_need';
    return current.moisture === 'dry' ? 'conditional' : 'toward_need';
  }
  if (current.moisture === 'balanced') return 'toward_need';
  return moisture === 'unchanged' ? 'unchanged' : 'conditional';
}

function summarizeAlignment(values: readonly SeasonalNeedAlignment[]): SeasonalNeedAlignment {
  const toward = values.includes('toward_need');
  const away = values.includes('away_from_need');
  if (toward && away || values.includes('mixed')) return 'mixed';
  if (values.includes('withheld')) return 'withheld';
  if (values.includes('conditional')) return 'conditional';
  if (toward) return 'toward_need';
  if (away) return 'away_from_need';
  return 'unchanged';
}

function seasonalBackground(
  scenario: Scenario,
  seasonalLayer: ExpertTemporalPillarLayerV1 | undefined,
) {
  const use = scenario.tiaohouUse;
  const baselineBranch = use.monthBranch;
  const baselineClimate = use.monthClimate;
  if (seasonalLayer === undefined || baselineBranch === undefined || baselineClimate === undefined) {
    return {
      status: 'unavailable' as const,
      baseline: baselineBranch === undefined || baselineClimate === undefined
        ? undefined
        : { monthBranch: baselineBranch, climate: baselineClimate },
      temporal: seasonalLayer === undefined ? undefined : {
        monthBranch: seasonalLayer.pillar.branch.value,
        startLocalDateTime: seasonalLayer.startLocalDateTime,
        endExclusiveLocalDateTime: seasonalLayer.endExclusiveLocalDateTime,
        activeAtReference: seasonalLayer.activeAtReference ?? false,
      },
      temperatureShift: 'withheld' as const,
      moistureShift: 'withheld' as const,
      axisLevels: { baseline: WITHHELD_CLIMATE_AXIS_LEVELS, temporal: WITHHELD_CLIMATE_AXIS_LEVELS },
      axisChanges: { coldness: 'withheld', warmth: 'withheld', dryness: 'withheld', dampness: 'withheld' } as const,
      needAlignment: 'withheld' as const,
      needDetails: [],
      note: '현재 절기 월령을 제공하지 않아 계절 배경 변화는 비교하지 않았습니다. 대운·세운의 국소 경로 변화는 별도로 판정합니다.',
    };
  }
  const current = describeTiaohouMonthClimate(seasonalLayer.pillar.branch.value);
  const temperature = temperatureShift(baselineClimate.temperature, current.temperature);
  const moisture = moistureShift(baselineClimate.moisture, current.moisture);
  const axisComparison = climateAxisChanges(baselineClimate, current);
  const needDetails = (use.requirement?.needs ?? []).map((need) => ({
    need,
    baselineState: use.needs.find((item) => item.need === need)?.state ?? 'withheld',
    alignment: alignNeed(need, temperature, moisture, current),
  }));
  return {
    status: 'compared' as const,
    baseline: { monthBranch: baselineBranch, climate: baselineClimate },
    temporal: {
      monthBranch: seasonalLayer.pillar.branch.value,
      climate: current,
      startLocalDateTime: seasonalLayer.startLocalDateTime,
      endExclusiveLocalDateTime: seasonalLayer.endExclusiveLocalDateTime,
      activeAtReference: seasonalLayer.activeAtReference ?? false,
      segmentId: seasonalLayer.periodKey,
      sourceFactRefs: seasonalLayer.sourceFactRefs,
    },
    temperatureShift: temperature,
    moistureShift: moisture,
    axisLevels: { baseline: axisComparison.baseline, temporal: axisComparison.temporal },
    axisChanges: axisComparison.changes,
    needAlignment: summarizeAlignment(needDetails.map((item) => item.alignment)),
    needDetails,
    note: '계절 배경은 기존 원국 월령과 시간 구간의 절기 월령을 비교한 관찰입니다. 이 변화만으로 실제 조후 보완이나 원국 조후용신의 재선정을 확정하지 않습니다.',
  };
}

function newClimateRoutes(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  actual: TemporalActualEffects,
  seasonalLayer: ExpertTemporalPillarLayerV1 | undefined,
) {
  const needs = scenario.tiaohouUse.needs;
  const routes = [];
  for (const layer of layers) {
    const matches = needs.flatMap((need) => [
      ...(need.candidates.includes(layer.pillar.stem.value)
        ? [{ need: need.need, kind: 'direct' as const }]
        : []),
      ...(need.supportingCandidates.includes(layer.pillar.stem.value)
        ? [{ need: need.need, kind: 'supporting' as const }]
        : []),
    ]);
    if (!matches.length) continue;
    const contactRefs = actual.contacts.filter((contact) => contact.nodes.includes(layer.layerId));
    const independent = contactRefs.length === 0;
    const existingNewRoute = actual.newRootRoutes.find((route) => route.layerId === layer.layerId);
    const phase = seasonalLayer === undefined
      ? existingNewRoute?.seasonalPhase
      : seasonalElementPhase(seasonalLayer.pillar.branch.element, layer.pillar.stem.element);
    const seasonalSupport = phase !== undefined && SEASONAL_PHASES.has(phase);
    const rooted = layer.temporalStemRootedInOwnBranch;
    const state = rooted && independent && seasonalSupport ? 'formed' as const : 'conditional' as const;
    const reason = !rooted
      ? '시간 천간이 자체 지지에 통근하지 않아 새 독립 경로로 확정하지 않았습니다.'
      : !independent
        ? '시간 운의 실제 접촉 관계가 있어 독립 보완 경로로 확정하지 않았습니다.'
        : !seasonalSupport
          ? '해당 기간의 계절 지원이 왕·상으로 확인되지 않아 후보로만 보존합니다.'
          : '자체 통근, 관계 비접촉, 계절 지원이 확인된 새 시간 경로입니다.';
    for (const match of matches) {
      routes.push({
        layerId: layer.layerId,
        stem: layer.pillar.stem.value,
        element: layer.pillar.stem.element,
        need: match.need,
        kind: match.kind,
        state,
        effect: state === 'formed' ? 'toward_need' as const : 'conditional' as const,
        certainty: state === 'formed' ? 'confirmed' as const : 'conditional' as const,
        seasonalPhase: phase,
        rooted,
        independent,
        contactIds: contactRefs.map((contact) => contact.id),
        sourceRefs: [...new Set([
          ...layer.sourceFactRefs,
          ...contactRefs.flatMap((contact) => contact.sources),
        ])],
        reason,
      });
    }
  }
  return routes;
}

function methodDifferences(actual: TemporalActualEffects) {
  const climate = actual.methods.find((method) => method.method === 'tiaohou');
  if (!climate) return [];
  const output: {
    left: string;
    right: string;
    key: string;
    rootId: string;
    leftDirection: string;
    rightDirection: string;
    state: string;
  }[] = [];
  for (const other of actual.methods.filter((method) => method.method !== 'tiaohou')) {
    for (const left of climate.paths) {
      for (const right of other.paths) {
        if (left.key !== right.key || left.certainty !== 'confirmed' || right.certainty !== 'confirmed') continue;
        if (left.state !== right.state || (left.state !== 'strengthened' && left.state !== 'limited')) continue;
        if (left.direction === right.direction || left.direction === 'counterevidence' || right.direction === 'counterevidence') continue;
        for (const rootId of left.rootIds.filter((id) => right.rootIds.includes(id))) {
          output.push({
            left: 'tiaohou',
            right: other.method,
            key: left.key,
            rootId,
            leftDirection: left.direction,
            rightDirection: right.direction,
            state: left.state,
          });
        }
      }
    }
  }
  return output;
}

function overallState(
  baselineStatus: string,
  routeEffect: ClimateRouteEffect,
  seasonalEffect: SeasonalNeedAlignment,
): TemporalClimateState {
  if (baselineStatus === 'withheld') return 'withheld';
  const positive = routeEffect === 'toward_need' || seasonalEffect === 'toward_need';
  const negative = routeEffect === 'away_from_need' || seasonalEffect === 'away_from_need';
  if (positive && negative || routeEffect === 'mixed' || seasonalEffect === 'mixed') return 'mixed';
  if (routeEffect === 'withheld' || routeEffect === 'conditional' ||
      seasonalEffect === 'withheld' || seasonalEffect === 'conditional') return 'conditional';
  if (positive) {
    return routeEffect === 'toward_need' && seasonalEffect === 'toward_need'
      ? 'improved'
      : 'partially_improved';
  }
  if (negative) {
    return routeEffect === 'away_from_need' && seasonalEffect === 'away_from_need'
      ? 'worsened'
      : 'partially_worsened';
  }
  return 'maintained';
}

export function assessTemporalTiaohouEffects(
  scenario: Scenario,
  layers: readonly ExpertTemporalPillarLayerV1[],
  actual: TemporalActualEffects,
  seasonalLayer?: ExpertTemporalPillarLayerV1,
) {
  const use = scenario.tiaohouUse;
  const pathChanges = routeDescriptors(use).flatMap(({ route, kind }) =>
    route.paths.map((path) => pathChange(route, kind, path, actual)),
  );
  const routeEffect = summarizeEffects(pathChanges
    .filter((path) => path.kind !== 'day_master_contribution')
    .map((path) => path.effect));
  const seasonal = seasonalBackground(scenario, seasonalLayer);
  const seasonalEffect = seasonal.needAlignment;
  const newRoutes = newClimateRoutes(scenario, layers, actual, seasonalLayer);
  const newRouteEffect = summarizeEffects(newRoutes.map((route) => route.effect));
  const combinedRouteEffect = summarizeEffects([routeEffect, newRouteEffect]);
  const state = overallState(use.status, combinedRouteEffect, seasonalEffect);
  const existingUseEffects = pathChanges.filter((path) => path.kind !== 'day_master_contribution');
  const directChanges = existingUseEffects.filter((path) => path.kind === 'direct' || path.kind === 'supporting');
  const blockerChanges = existingUseEffects.filter((path) => path.kind === 'blocker');
  const supportPathDamage = directChanges.filter((path) =>
    (path.kind === 'direct' || path.kind === 'supporting') && NEGATIVE.has(path.state),
  );
  const existingPositive = directChanges.some((path) => POSITIVE.has(path.state)) ||
    blockerChanges.some((path) => NEGATIVE.has(path.state));
  const existingNegative = directChanges.some((path) => NEGATIVE.has(path.state)) ||
    blockerChanges.some((path) => POSITIVE.has(path.state));
  const existingOpposed = existingUseEffects.some((path) => path.state === 'opposed');
  const existingYongshinEffect = existingOpposed || existingPositive && existingNegative
    ? 'mixed' as const
    : existingPositive
      ? 'strengthened' as const
      : existingNegative
        ? 'limited' as const
        : existingUseEffects.some((path) => path.state === 'withheld')
          ? 'withheld' as const
          : 'maintained' as const;
  const differences = methodDifferences(actual);
  const relevantRootIds = new Set(pathChanges.flatMap((path) => path.rootIds));
  const sourceRefs = [...new Set([
    ...use.index.sourceRefs,
    ...pathChanges.flatMap((path) => path.sourceRefs),
    ...newRoutes.flatMap((route) => route.sourceRefs),
    ...actual.contacts.filter((contact) => contact.nodes.some((node) =>
      layers.some((layer) => layer.layerId === node),
    )).flatMap((contact) => contact.sources),
  ])];
  const factRefs = [...new Set([
    ...use.index.factRefs,
    ...layers.flatMap((layer) => layer.sourceFactRefs),
    ...(seasonalLayer?.sourceFactRefs ?? []),
    ...[...relevantRootIds].map((id) => 'derivedFacts.hiddenStems.' + id.replace(/^natal:/u, '')),
    'derivedFacts.structuralRelations',
    'derivedFacts.stemInteractionSettlements',
    'solarTermContext.previous',
    'monthlyFacts.segments',
    'luckCycle',
  ])];
  const baselineClaimIds = [...new Set([use.needClaim.claimId, use.claim.claimId])];
  const holds = [...new Set([
    ...use.holds,
    ...(seasonal.status === 'unavailable' ? [seasonal.note] : [seasonal.note]),
    ...(pathChanges.some((path) => path.state === 'withheld')
      ? ['일부 원국 조후 경로의 시간별 실제 결산을 확인하지 못해 해당 경로는 유보했습니다.']
      : []),
    ...(newRoutes.some((route) => route.state === 'conditional')
      ? ['새 조후 보완 후보 중 통근·독립성·계절 지원이 모두 확인되지 않은 경로가 있습니다.']
      : []),
    ...(differences.length > 0
      ? ['동일한 실제 근 경로에서 다른 방법론과 방향이 상반되어 방법론별 결과를 별도로 보존합니다.']
      : []),
    '원국 조후 요구·우선순위·용신 Claim은 시간 운으로 재작성하지 않았습니다.',
    '한난조습의 계절 배경 변화와 실제 통근·투출 보완 경로는 서로 다른 결과로 보존했습니다.',
  ])];
  return {
    policy: 'temporal-tiaohou-climate-effects-v1-research',
    layerIds: layers.map((layer) => layer.layerId),
    periods: layers.map((layer) => ({
      layerId: layer.layerId,
      layer: layer.layer,
      periodKey: layer.periodKey,
      startLocalDateTime: layer.startLocalDateTime,
      endExclusiveLocalDateTime: layer.endExclusiveLocalDateTime,
      activeAtReference: layer.activeAtReference ?? false,
    })),
    baseline: {
      status: use.status,
      monthBranch: use.monthBranch,
      dayStem: use.dayStem,
      needs: use.requirement?.needs ?? [],
      requirementSourceCoverage: use.requirement?.sourceCoverage,
      requirementTermPhase: use.requirement?.termPhase,
      claimId: use.claim.claimId,
      needClaimId: use.needClaim.claimId,
    },
    state,
    existingYongshinEffect,
    routeEffect,
    seasonalNeedAlignment: seasonalEffect,
    seasonalBackground: seasonal,
    pathChanges,
    supportPathDamage,
    newRoutes,
    newRouteEffect,
    methodDifferences: differences,
    sameElementAloneIsNotConflict: true as const,
    requirementRecomputed: false as const,
    yongshinReselected: false as const,
    natalMutationAuthorized: false as const,
    productReleaseAuthorized: false as const,
    baselineClaimIds,
    baselineEvidenceClaimIds: [use.needIndex.claimId, use.index.claimId],
    sourceRefs,
    factRefs,
    holds,
  };
}

export type TemporalTiaohouEffects = ReturnType<typeof assessTemporalTiaohouEffects>;
