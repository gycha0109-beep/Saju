import { describe, expect, it } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import type { CanonicalSajuSnapshot } from '../src/contracts/calculation.js';
import type { ReadingRequest } from '../src/contracts/reading.js';
import { runInterpretation } from '../src/interpretation/interpretation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildMonthlyInterpretationFacts } from '../src/reading/monthly-interpretation-facts.js';
import { buildTemporalReadingContext } from '../src/reading/temporal-reading-context.js';
import { createGeneralMonthlyReadingCandidateRegistry } from '../src/research/general-monthly-reading-candidate.js';
import {
  buildGeneralMonthlyExplorationReport,
  renderGeneralMonthlyExplorationHtml,
} from '../src/preview/general-monthly-exploration-report.js';

const NOW = new Date('2026-09-03T13:00:00.000Z');

function snapshot(day = 9, timeKnown = true): CanonicalSajuSnapshot {
  return calculateCanonicalSajuSnapshot(
    {
      calendarType: 'solar',
      date: { year: 1996, month: 1, day },
      time: timeKnown ? { known: true, hour: 9, minute: 30 } : { known: false },
      sexForTraditionalCalculation: 'unspecified',
    },
    PRODUCTION_DEFAULT_CALCULATION_POLICY, { now: NOW },
  );
}

function run(month: number, natal: CanonicalSajuSnapshot = snapshot(), referenceDateTime = NOW.toISOString()) {
  const request: ReadingRequest = {
    requestId: `monthly-research-preview-${month}`,
    intent: { domain: 'general', temporalScope: 'monthly' },
    targetPeriod: {
      scope: 'monthly', year: 2026, month, timeZone: 'Asia/Seoul',
      referenceDateTime, resolution: 'relative_current',
    },
  };
  const context = buildTemporalReadingContext(request);
  if (!context || context.scope !== 'monthly') throw new Error('expected monthly context');
  const facts = buildMonthlyInterpretationFacts(natal, context);
  const registry = createGeneralMonthlyReadingCandidateRegistry(NOW.toISOString());
  const execution = runInterpretation(natal, registry, {
    requestId: request.requestId, temporalFacts: { ...facts }, now: NOW,
  });
  const report = buildGeneralMonthlyExplorationReport(natal, facts, execution, registry, request);
  return { natal, facts, execution, registry, request, report };
}

describe('real-calculated monthly Korean research consumer preview', () => {
  it('shows actual distinct before/after jeol T9 meanings and their source-bound intervals in one HTML', () => {
    const { natal, facts, report, execution } = run(9);
    expect(report.headline).toContain('9월');
    expect(report.snapshotId).toBe(natal.snapshotId);
    expect(report.calculationHash).toBe(natal.calculationHash);
    expect(report.jeolBoundary.at).toBe(facts.jeolBoundary.at);
    expect(report.coverage).toBe('complete');
    expect(report.referenceReading.state).toBe('in_period');
    expect(report.referenceReading.segmentId).toBe('before_jeol');
    expect(report.referenceReading.theme?.claimId).toBe(
      report.sections.find(section => section.kind === 'theme' &&
        section.segmentId === 'before_jeol')?.claimId,
    );
    const themes = report.sections.filter(x => x.kind === 'theme');
    expect(themes.map(x => x.segmentId)).toEqual(['before_jeol', 'after_jeol']);
    expect(themes.map(x => x.tenGod)).toEqual(
      facts.segments.map(segment => segment.monthlyStemTenGod));
    for (const section of report.sections) {
      expect(section.title).toMatch(/[가-힣]/u);
      expect(section.text.length).toBeGreaterThan(30);
      expect(section.text).toContain('특정 사건이나 결과를 확정하지 않습니다');
      expect(section.sourceIds.length).toBeGreaterThan(0);
      expect(section.ruleIds.length).toBeGreaterThan(0);
      const emitted = execution.claims.find(claim => claim.claimId === section.claimId);
      expect(section.ruleVersions).toEqual(emitted?.ruleRefs.map(ref => ref.version));
      expect(section.methodologyVersion).toBe(emitted?.methodologyRef.version);
      expect(section.factPaths.length).toBeGreaterThanOrEqual(3);
      expect(execution.claims.some(claim => claim.claimId === section.claimId &&
        claim.sourceRefs.some(id => section.sourceIds.includes(id)))).toBe(true);
      expect(section.calculatedInterval).toEqual({
        startsAt: facts.segmentsById[section.segmentId].startsAt,
        endsAt: facts.segmentsById[section.segmentId].endsAt,
      });
    }
    const html = renderGeneralMonthlyExplorationHtml(report);
    expect(html).toContain('<html lang="ko">');
    expect(html).toContain('절입 전');
    expect(html).toContain('절입 이후');
    expect(html).toContain('근거와 출처');
    themes.forEach(section => {
      expect(html).toContain(section.title);
      expect(html).toContain(section.text);
    });
    expect(html).toContain('공식 해석이나 판매 가능한 결과가 아닙니다');
  });

  it('shows the actually applicable Korean theme just before and at Jeol while keeping preview HOLD', () => {
    const jeol = run(9).facts.jeolBoundary.at;
    const before = run(9, snapshot(), new Date(Date.parse(jeol) - 1).toISOString());
    const after = run(9, snapshot(), jeol);
    expect(before.report.referenceReading.segmentId).toBe('before_jeol');
    expect(after.report.referenceReading.segmentId).toBe('after_jeol');
    expect(before.report.referenceReading.theme?.claimId)
      .not.toBe(after.report.referenceReading.theme?.claimId);
    const html = renderGeneralMonthlyExplorationHtml(after.report);
    expect(html).toContain('id="reference-month-reading"');
    expect(html).toContain(after.report.referenceReading.theme!.text);
    expect(html).toContain(after.report.referenceReading.theme!.sourceIds[0]!);
    expect(after.report.mayPublish).toBe(false);
    expect(after.report.maySell).toBe(false);
  });

  it('does not claim an active monthly theme when the reference instant belongs to another month', () => {
    const { report } = run(10);
    expect(report.referenceReading).toEqual({
      state: 'outside_target_month', referenceDateTime: NOW.toISOString(),
    });
    const html = renderGeneralMonthlyExplorationHtml(report);
    expect(html).toContain('선택한 달 밖에 있습니다');
    expect(html).toContain('절입 전');
    expect(html).toContain('절입 이후');
  });

  it('fails closed at the standalone HTML boundary for a forged active Claim or reference interval', () => {
    const { report } = run(9);
    expect(report.referenceReading.state).toBe('in_period');
    const otherPhase = report.sections.find(section =>
      section.kind === 'theme' && section.segmentId !== report.referenceReading.segmentId);
    expect(otherPhase).toBeDefined();
    if (!otherPhase) throw new Error('Expected two separate source-owned intervals');
    expect(() => renderGeneralMonthlyExplorationHtml({
      ...report,
      referenceReading: { ...report.referenceReading, theme: otherPhase },
    })).toThrow('HTML cannot display a foreign current monthly T9 Claim');
    expect(() => renderGeneralMonthlyExplorationHtml({
      ...report,
      referenceReading: {
        ...report.referenceReading,
        theme: { ...report.referenceReading.theme!, claimId: 'forged-T9-claim' },
      },
    })).toThrow('HTML cannot display a foreign current monthly T9 Claim');
    expect(() => renderGeneralMonthlyExplorationHtml({
      ...report,
      referenceReading: {
        ...report.referenceReading,
        referenceDateTime: new Date(Date.parse(report.jeolBoundary.at) + 400 * 86400000).toISOString(),
      },
    })).toThrow('HTML cannot display a foreign current monthly T9 Claim');
    expect(() => renderGeneralMonthlyExplorationHtml({
      ...report,
      referenceReading: {
        referenceDateTime: report.referenceReading.referenceDateTime,
        state: 'outside_target_month',
      },
    })).toThrow('HTML cannot display a foreign current monthly T9 Claim');
  });

  it('changes source-linked Korean phase interpretations across different actual months and is deterministic for the same month', () => {
    const september = run(9);
    const again = run(9);
    const october = run(10);
    const themes = (x: ReturnType<typeof run>) =>
      x.report.sections.filter(section => section.kind === 'theme');
    expect(themes(september).map(x => x.title)).toEqual(themes(again).map(x => x.title));
    expect(themes(september).map(x => x.claimId)).toEqual(themes(again).map(x => x.claimId));
    expect(themes(october).map(x => x.title)).not.toEqual(themes(september).map(x => x.title));
    expect(october.report.jeolBoundary.at).not.toBe(september.report.jeolBoundary.at);
    expect(october.report.snapshotId).toBe(september.report.snapshotId);
  });

  it('keeps genuine two-phase themes with unknown birth hour but never invents an hour tension', () => {
    const { report } = run(9, snapshot(9, false));
    expect(report.sections.filter(section => section.kind === 'theme')).toHaveLength(2);
    expect(report.sections.some(section => section.relatedPillar === 'hour')).toBe(false);
    expect(report.missing.join(' ')).toContain('시주');
    expect(report.researchOnly).toBe(true);
    expect(report.usefulComplete).toBe(false);
    expect(report.mayPublish).toBe(false);
    expect(report.maySell).toBe(false);
    expect(report.status).toBe('not_official_reading');
  });

  it('rejects fabricated monthly clash facts even when a real T9 claim remains selected', () => {
    const natal = calculateCanonicalSajuSnapshot({
      calendarType: 'solar',
      date: { year: 1998, month: 3, day: 28 },
      time: { known: true, hour: 22, minute: 19 },
      sexForTraditionalCalculation: 'male',
    }, PRODUCTION_DEFAULT_CALCULATION_POLICY, { now: NOW });
    const x = run(10, natal);
    const tension = x.report.sections.find(s => s.kind === 'tension');
    expect(tension?.relatedPillar).toBeDefined();
    if (!tension?.relatedPillar) throw new Error('Expected 2026-10 T9 tension fixture');
    const id = tension.segmentId;
    const slot = tension.relatedPillar;
    const original = x.facts.segmentsById[id].monthlyBranchRelations[slot];
    if (original.status !== 'resolved') throw new Error('Expected resolved natal branch');
    const tampered = {
      ...x.facts,
      segmentsById: {
        ...x.facts.segmentsById,
        [id]: {
          ...x.facts.segmentsById[id],
          monthlyBranchRelations: {
            ...x.facts.segmentsById[id].monthlyBranchRelations,
            [slot]: {
              status: 'resolved' as const,
              value: {
                ...original.value,
                natalBranch: original.value.natalBranch === '자' ? '축' as const : '자' as const,
              },
            },
          },
        },
      },
    };
    expect(() => buildGeneralMonthlyExplorationReport(
      natal, tampered, x.execution, x.registry, x.request,
    )).toThrow('unresolved or foreign monthly tension');
  });

  it('rejects a tampered selected T9 semantic value, registered source or matched evaluation', () => {
    const fixture = run(9);
    const selected = fixture.execution.claims.find(claim =>
      claim.claimId === fixture.report.referenceReading.theme?.claimId);
    expect(selected).toBeDefined();
    if (!selected) throw new Error('Expected one selected source-owned T9 Claim');
    const mutated = [
      { ...selected, value: { ...(selected.value as Record<string, unknown>),
        semanticKey: 'UNREGISTERED_MONTHLY_SEMANTIC' } },
      { ...selected, methodologyRef: { ...selected.methodologyRef, id: 'forged-monthly-method' } },
      { ...selected, sourceRefs: ['FORGED-MONTHLY-SOURCE'] },
      { ...selected, factRefs: selected.factRefs.filter(path => path !== 'temporal.jeolBoundary.at') },
      { ...selected, ruleRefs: selected.ruleRefs.map(ref => ({ ...ref, evaluationId: 'forged-evaluation' })) },
    ];
    for (const replacement of mutated) {
      const claims = fixture.execution.claims.map(claim =>
        claim.claimId === selected.claimId ? replacement : claim);
      expect(() => buildGeneralMonthlyExplorationReport(
        fixture.natal, fixture.facts,
        { ...fixture.execution, claims },
        fixture.registry, fixture.request,
      )).toThrow();
    }
    const evaluation = fixture.execution.evaluations.find(item =>
      item.emittedClaimIds.includes(selected.claimId));
    expect(evaluation?.status).toBe('matched');
    expect(() => buildGeneralMonthlyExplorationReport(
      fixture.natal, fixture.facts,
      { ...fixture.execution, evaluations: fixture.execution.evaluations.map(item =>
        item.evaluationId === evaluation?.evaluationId
          ? { ...item, status: 'not_matched' as const } : item) },
      fixture.registry, fixture.request,
    )).toThrow('monthly selected T9 Claim must match');
  });

  it('refuses a different person or a different target month instead of reusing foreign T9 copy', () => {
    const x = run(9);
    expect(() => buildGeneralMonthlyExplorationReport(
      snapshot(10), x.facts, x.execution, x.registry, x.request,
    )).toThrow();
    const wrongPeriod: ReadingRequest = {
      ...x.request,
      targetPeriod: {
        scope: 'monthly', year: 2026, month: 10,
        timeZone: 'Asia/Seoul', referenceDateTime: NOW.toISOString(),
        resolution: 'relative_current',
      },
    };
    expect(() => buildGeneralMonthlyExplorationReport(
      x.natal, x.facts, x.execution, x.registry, wrongPeriod,
    )).toThrow();
  });
});
