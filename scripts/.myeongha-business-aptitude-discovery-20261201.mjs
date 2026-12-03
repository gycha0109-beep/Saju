import process from "node:process";
import { prepareExpertReading, runExpertReading } from "../dist/reading/expert-reading-registry.js";

const reference = "2026-02-15T03:00:00.000Z";
const period = { startMonth: { year: 2026, month: 2 }, monthCount: 1 };
let seed = 0x4d591201;
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 0x100000000;
};
const signatures = new Set();

for (let i = 0; i < 120 && signatures.size < 84; i++) {
  const year = 1980 + Math.floor(random() * 10);
  const month = 1 + Math.floor(random() * 12);
  const day = 1 + Math.floor(random() * new Date(Date.UTC(year, month, 0)).getUTCDate());
  const birth = {
    calendarType: "solar",
    date: { year, month, day },
    time: { known: true, hour: Math.floor(random() * 24), minute: 30 },
    sexForTraditionalCalculation: i % 2 ? "male" : "female",
  };
  const prepared = prepareExpertReading("corpus", birth, reference, period);
  const signature = Object.values(prepared.person.assessment.scenarios[0].pillars)
    .map((pillar) => (pillar?.stem.value ?? "?") + (pillar?.branch.value ?? "?"))
    .join("/");
  if (signatures.has(signature)) continue;
  signatures.add(signature);

  const result = runExpertReading(prepared, { chapters: ["business.aptitude"] });
  const review = result.meaningReviews.find((item) => item.chapterId === "business.aptitude");
  const finding = review?.findings.find((item) => item.id === "autonomy_production_resource_same_window");
  if (finding?.state !== "local_confirmed") continue;

  const chronology = prepared.person.chronology.scenarios[0];
  const frames = [...chronology.frames, ...chronology.parentFrames];
  const recordRefs = new Set(frames.flatMap((frame) => frame.records.flatMap((record) => record.recordRefs)));
  const claims = new Set(result.evidenceCatalog.map((claim) => claim.claimId));
  const indexes = new Set(result.evidenceIndex.map((entry) => entry.claimId));
  process.stdout.write(JSON.stringify({
    index: i,
    birth,
    signature,
    snapshotId: prepared.person.snapshot.snapshotId,
    finding,
    unresolvedClaims: finding.claimIds.filter((id) => !claims.has(id) || !indexes.has(id)),
    unresolvedRecords: finding.recordRefs.filter((id) => !recordRefs.has(id)),
    axes: review.axes.map((axis) => ({
      id: axis.axis.id,
      state: axis.state,
      records: axis.records.length,
      frames: [...new Set(axis.records.map((record) => record.frameId))],
    })),
  }, null, 2) + "\n");
  process.exit(0);
}

process.stderr.write("No confirmed business.aptitude fixture found in 84 unique charts\n");
process.exit(1);
