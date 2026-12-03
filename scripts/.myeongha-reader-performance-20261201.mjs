import { Buffer } from "node:buffer";
import { writeFileSync } from "node:fs";
import process from "node:process";
import { performance } from "node:perf_hooks";
import {
  EXPERT_CHAPTER_REGISTRY,
  EXPERT_DOMAIN_REGISTRY,
  prepareExpertReading,
  runExpertReading,
} from "../dist/reading/expert-reading-registry.js";
import {
  describeExpertIntegratedReading,
  renderExpertIntegratedResearchHtml,
} from "../dist/preview/natal-five-domain-multifactor-reader.js";

const reportPath = ".myeongha-reader-performance-20261201.json";
const htmlPath = ".myeongha-final-120m-reader-20261201.html";
const cliPath = ".myeongha-final-120m-reader-20261201.txt";
const referenceDateTime = "2026-12-01T00:00:00.000Z";
const birth = {
  calendarType: "solar",
  date: { year: 1974, month: 2, day: 6 },
  time: { known: true, hour: 4, minute: 30 },
  sexForTraditionalCalculation: "male",
};
const domains = EXPERT_DOMAIN_REGISTRY.map((item) => item.id);
const chapters = EXPERT_CHAPTER_REGISTRY.map((item) => item.id);
const allPanels = (panel) => [panel, ...(panel.detail ?? []).flatMap(allPanels)];
const report = {
  startedAt: new Date().toISOString(),
  node: process.version,
  scenario: { referenceDateTime, birth, startMonth: { year: 2026, month: 12 }, domains: domains.length, chapters: chapters.length },
  cases: [],
};

writeFileSync(reportPath, JSON.stringify(report, null, 2));

for (const monthCount of [12, 24, 60, 120]) {
  process.stdout.write(`CASE_START months=${monthCount}\n`);
  const totalStart = performance.now();
  const before = process.memoryUsage();
  const prepared = prepareExpertReading("subject", birth, referenceDateTime, {
    startMonth: { year: 2026, month: 12 },
    monthCount,
  });
  const preparedAt = performance.now();
  const chronology = prepared.person.chronology.scenarios[0];
  const result = runExpertReading(prepared, {
    domains,
    chapters,
    includeNatal: true,
    includeShinsal: true,
  });
  const readerAt = performance.now();
  const html = renderExpertIntegratedResearchHtml(result);
  const htmlAt = performance.now();
  const cli = describeExpertIntegratedReading(result);
  const end = performance.now();

  const panels = result.panels.flatMap(allPanels);
  const catalog = new Map(result.evidenceCatalog.map((claim) => [claim.claimId, claim]));
  const index = new Map(result.evidenceIndex.map((entry) => [entry.claimId, entry]));
  const panelClaimRefs = panels.flatMap((panel) => panel.claimIds);
  const missingPanelRefs = [...new Set(panelClaimRefs)].filter((id) => !catalog.has(id) || !index.has(id));
  const missingUpstreamRefs = result.evidenceCatalog.flatMap((claim) =>
    claim.upstreamClaimRefs.filter((id) => !catalog.has(id) || !index.has(id))
  );
  const indexMismatches = result.evidenceCatalog.filter((claim) => {
    const entry = index.get(claim.claimId);
    return !entry || JSON.stringify(entry.upstreamClaimRefs) !== JSON.stringify(claim.upstreamClaimRefs);
  }).length;
  const reviewUnresolved = result.meaningReviews.reduce((count, review) => count + review.unresolved.length, 0);
  const chronologyCatalog = new Set(chronology.upstreamClaims.map((claim) => claim.claimId));
  const chronologyIndex = new Set(chronology.upstreamEvidence.map((entry) => entry.claimId));
  const chronologyUnresolved = chronology.upstreamClaimIds.filter((id) => !chronologyCatalog.has(id) || !chronologyIndex.has(id));
  const htmlPanels = [...html.matchAll(/data-panel="([^"]+)"/g)].map((match) => match[1]);

  const row = {
    monthCount,
    prepareMs: Math.round(preparedAt - totalStart),
    readerMs: Math.round(readerAt - preparedAt),
    htmlRenderMs: Math.round(htmlAt - readerAt),
    cliRenderMs: Math.round(end - htmlAt),
    totalMs: Math.round(end - totalStart),
    rssBeforeBytes: before.rss,
    rssAfterBytes: process.memoryUsage().rss,
    heapUsedBeforeBytes: before.heapUsed,
    heapUsedAfterBytes: process.memoryUsage().heapUsed,
    domains: result.domains.length,
    chapters: result.chapters.length,
    panels: panels.length,
    claims: result.evidenceCatalog.length,
    evidence: result.evidenceIndex.length,
    panelClaimReferences: panelClaimRefs.length,
    missingPanelReferences: missingPanelRefs.length,
    missingUpstreamReferences: missingUpstreamRefs.length,
    evidenceIndexMismatches: indexMismatches,
    unresolvedMeaningReferences: reviewUnresolved,
    frames: chronology.frames.length,
    parentFrames: chronology.parentFrames.length,
    transitions: chronology.transitions.length,
    episodes: chronology.episodes?.length ?? 0,
    chronologyClaims: chronology.upstreamClaims.length,
    chronologyEvidence: chronology.upstreamEvidence.length,
    chronologyUnresolvedReferences: chronologyUnresolved.length,
    htmlBytes: Buffer.byteLength(html),
    cliBytes: Buffer.byteLength(cli),
    htmlHasKorean: /[\uac00-\ud7a3]/.test(html),
    cliHasKorean: /[\uac00-\ud7a3]/.test(cli),
    htmlHasAllPanels: htmlPanels.length >= 44 && [...domains, ...chapters].every((id) => htmlPanels.includes(id)),
    productReleaseHold: html.includes("상품 발급 및 판매 HOLD") && result.maySell === false,
  };

  if (monthCount === 120) {
    writeFileSync(htmlPath, html);
    writeFileSync(cliPath, cli);
    row.htmlFile = htmlPath;
    row.cliFile = cliPath;
  }

  report.cases.push(row);
  report.updatedAt = new Date().toISOString();
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  process.stdout.write(`CASE_DONE ${JSON.stringify(row)}\n`);

  if (globalThis.gc) globalThis.gc();
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportPath, JSON.stringify(report, null, 2));
process.stdout.write(`BENCHMARK_DONE ${reportPath}\n`);
