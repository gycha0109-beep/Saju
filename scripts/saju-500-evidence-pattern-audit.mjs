import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  throw new Error('Usage: node scripts/saju-500-evidence-pattern-audit.mjs audit.json output.json');
}
const audit = JSON.parse(readFileSync(inputPath, 'utf8'));
if (audit.seed !== '0x5a1a2026' || audit.count !== 500 || audit.failedCases !== 0) {
  throw new Error('Only the fixed, successful 500-case experiment can be compared.');
}
const normalizedSourceMeaning = (menu,e) => {
  if (Array.isArray(e)) return e.map(section => [
    section.claimType.replace(/_(VISIBLE_STEMS|BRANCHES)$/u, ''),
    section.pattern, section.axis,
    section.methodologyId, section.methodologyVersion,
    section.ruleId.replace(/_(VISIBLE_STEMS|BRANCHES)$/u, ''), section.ruleVersion,
    Object.fromEntries(Object.entries(section.meaningValue??{})
      .filter(([key])=>key!=='channel')
      .sort(([a],[b])=>a.localeCompare(b))),
    [...section.sourceIds].sort(),
  ]).sort((left,right)=>JSON.stringify(left).localeCompare(JSON.stringify(right)));
  if (menu === '이번 달' && Array.isArray(e?.sections)) return [
    ['CURRENT_REFERENCE', e.referenceState, e.referenceSegment],
    ...e.sections.map(section => [
    section.kind, section.segmentId, section.tenGod,
    section.methodologyId, section.methodologyVersion,
    section.relatedPillar ?? null,
    [...section.ruleVersions].sort(),
    [...section.ruleIds].sort(),
    [...section.sourceIds].sort(),
  ]).sort((left,right)=>JSON.stringify(left).localeCompare(JSON.stringify(right)))];
  return [];
};
const eligible = [];
for (const [menu, rows] of Object.entries(audit.caseResults ?? {})) {
  for (const row of rows) {
    if (!row.text || !row.selectedEvidenceSignature) continue;
    const e = row.selectedEvidence;
    const natal = Array.isArray(e) && e.some(s =>
      s.claimType && s.ruleId && s.sourceIds?.length > 0 && s.factPaths?.length > 0);
    const monthly = menu === '이번 달' && Array.isArray(e?.sections) &&
      e.sections.some(s => s.ruleIds?.length > 0 && s.sourceIds?.length > 0 &&
        s.factPaths?.length > 0);
    // The Annual policy contains an internal projected profile, not
    // an executed source-authorized T9 Claim; exclude it from this census.
    if (!natal && !monthly) continue;
    const sourceMeaning = normalizedSourceMeaning(menu, e);
    if(sourceMeaning.length === 0) throw new Error('No admitted existing Claim meaning components');
    eligible.push({ menu, birth: row.birth,
      sourceMeaning,
      // Dates, IDs, chart hash, and changing observed positions cannot create a new meaning.
      normalizedMeaningKey: JSON.stringify(sourceMeaning),
      calculationHash: row.calculationHash,
      meaningSignature: row.meaningSignature,
      selectedEvidenceSignature: row.selectedEvidenceSignature,
      selectedEvidence: e,
      exactTextHash: row.exactTextHash,
      koreanText: row.text,
      researchOnly: true,
    });
  }
}
const byEvidence = new Map();
const byMeaning = new Map();
for (const row of eligible) {
  const ek = row.menu + '/' + row.selectedEvidenceSignature;
  const mk = row.menu + '/' + row.meaningSignature;
  if (!byEvidence.has(ek)) byEvidence.set(ek, []);
  if (!byMeaning.has(mk)) byMeaning.set(mk, []);
  byEvidence.get(ek).push(row);
  byMeaning.get(mk).push(row);
}
const patterns = [...byEvidence.entries()].map(([key, rows]) => ({
  key,
  menu: rows[0].menu,
  selectedEvidenceSignature: rows[0].selectedEvidenceSignature,
  caseCount: rows.length,
  birthExample: rows[0].birth,
  selectedEvidence: rows[0].selectedEvidence,
}));
patterns.sort((a,b) => a.menu.localeCompare(b.menu, 'ko') ||
  a.selectedEvidenceSignature.localeCompare(b.selectedEvidenceSignature));
const menuNames = [...new Set(patterns.map(row => row.menu))].sort((a,b) => a.localeCompare(b, 'ko'));
const grouped = new Map(menuNames.map(name => [name, patterns.filter(row => row.menu === name)]));
const inspectedPatterns = [];
for (let offset = 0; inspectedPatterns.length < 100; offset++) {
  let collected = false;
  for (const name of menuNames) {
    const row = grouped.get(name)?.[offset];
    if (!row) continue;
    inspectedPatterns.push(row);
    collected = true;
    if (inspectedPatterns.length === 100) break;
  }
  if (!collected) break;
}
const sameEvidenceDifferentText = [...byEvidence.values()]
  .filter(rows => new Set(rows.map(x => x.exactTextHash)).size > 1)
  .map(rows => ({
    menu: rows[0].menu,
    signatures: [rows[0].selectedEvidenceSignature],
    births: rows.slice(0,3).map(x => x.birth),
    meaningSignatures: [...new Set(rows.map(x => x.meaningSignature))],
    textVariants: new Set(rows.map(x => x.exactTextHash)).size,
  }));
const sameCoarseMeaningDifferentEvidence = [...byMeaning.values()]
  .filter(rows => new Set(rows.map(x => x.selectedEvidenceSignature)).size > 1)
  .map(rows => ({
    menu: rows[0].menu,
    meaningSignature: rows[0].meaningSignature,
    evidenceVariants: new Set(rows.map(x => x.selectedEvidenceSignature)).size,
    birthExamples: rows.slice(0,3).map(x => x.birth),
  }));
const eligiblePairs = [];
for (const rows of byMeaning.values()) {
  const firstByEvidence = new Map();
  for (const row of rows) {
    if (!firstByEvidence.has(row.selectedEvidenceSignature)) {
      firstByEvidence.set(row.selectedEvidenceSignature, row);
    }
  }
  const witnesses = [...firstByEvidence.values()];
  if (witnesses.length < 2) continue;
  const first = witnesses[0];
  const second = witnesses.find(row => row.selectedEvidenceSignature !==
    first.selectedEvidenceSignature && row.normalizedMeaningKey === first.normalizedMeaningKey);
  // Same coarse profile alone is not sufficient: identical registered Claim meaning is required.
  if (!second) continue;
  eligiblePairs.push({
    menu: first.menu,
    sharedCoarseMeaningSignature: first.meaningSignature,
    sharedNormalizedClaimMeaning: first.sourceMeaning,
    secondNormalizedClaimMeaning: second.sourceMeaning,
    first: {
      birth: first.birth,
      selectedEvidenceSignature: first.selectedEvidenceSignature,
      sourceBoundEvidence: first.selectedEvidence,
      koreanTextHash: first.exactTextHash,
      koreanText: first.koreanText,
    },
    second: {
      birth: second.birth,
      selectedEvidenceSignature: second.selectedEvidenceSignature,
      sourceBoundEvidence: second.selectedEvidence,
      koreanTextHash: second.exactTextHash,
      koreanText: second.koreanText,
    },
    meaningDifferenceEstablished: false,
    exactRegisteredClaimMeaningPreserved: true,
    evidenceDifferenceEstablished: true,
  });
}
const pairMenus = new Map(menuNames.map(name => [name, eligiblePairs.filter(pair => pair.menu === name)]));
const controlledPairs = [];
for (let offset = 0; controlledPairs.length < 100; offset++) {
  let found = false;
  for (const name of menuNames) {
    const pair = pairMenus.get(name)?.[offset];
    if (!pair) continue;
    controlledPairs.push(pair);
    found = true;
    if (controlledPairs.length === 100) break;
  }
  if (!found) break;
}
const distinctMeaningGroups = new Map();
for (const row of eligible) {
  const key = row.menu + '/' + row.normalizedMeaningKey;
  if (!distinctMeaningGroups.has(key)) distinctMeaningGroups.set(key, row);
}
const sourceMeaningCandidates = new Map(menuNames.map(name => [name,
  [...distinctMeaningGroups.values()].filter(row => row.menu === name)]));
const verifiedMeaningPairs = [];
for (let offset = 0; verifiedMeaningPairs.length < 100; offset++) {
  let found = false;
  for (const name of menuNames) {
    const rows = sourceMeaningCandidates.get(name) ?? [];
    if (rows.length <= offset+1) continue;
    const a=rows[offset], b=rows[offset+1];
    if(a.calculationHash === b.calculationHash ||
       a.normalizedMeaningKey === b.normalizedMeaningKey ||
       !a.koreanText || !b.koreanText || a.koreanText === b.koreanText) continue;
    verifiedMeaningPairs.push({
      menu:name,
      first:{birth:a.birth, meaningBasis:a.sourceMeaning,
        sourceBoundEvidence:a.selectedEvidence, koreanText:a.koreanText},
      second:{birth:b.birth, meaningBasis:b.sourceMeaning,
        sourceBoundEvidence:b.selectedEvidence, koreanText:b.koreanText},
      distinctSelectedClaimMeaning:true,
      futureOutcomeValidationEstablished:false,
    });
    found=true;
    if(verifiedMeaningPairs.length === 100) break;
  }
  if(!found) break;
}
const report = {
  scope: 'Research-only source-qualified selected evidence, not 100 authorized distinct fortunes',
  count: audit.count, seed: audit.seed, reference: '2026-10-25T00:00:00.000Z',
  distinctSourceBoundEvidencePatterns: patterns.length,
  atLeast100Observed: patterns.length >= 100,
  inspectedPatterns,
  sampledMenus: Object.fromEntries(menuNames.map(name => [name,
    inspectedPatterns.filter(row => row.menu === name).length])),
  controlledPairs,
  verifiedMeaningPairs,
  has100VerifiedMeaningPairs:verifiedMeaningPairs.length >= 100,
  normalizedClaimMeaningProfiles:distinctMeaningGroups.size,
  atLeast100ControlledPairs: controlledPairs.length >= 100,
  controlledPairMenus: Object.fromEntries(menuNames.map(name => [name,
    controlledPairs.filter(pair => pair.menu === name).length])),
  sameEvidenceConsistentText: sameEvidenceDifferentText.length === 0,
  sameEvidenceDifferentText,
  sameCoarseMeaningDifferentEvidence,
  meaningGateNotes:'Verified difference in registered research Claim semantic profiles, not observed future outcomes. Raw fact paths and birthdays never enter normalized Claim meaning.',
  exclusions: {
    annual: 'Internal policy profile; not an executed official T9 Claim',
    lifeStage: 'Dayun period computation; not independent period interpretation',
    missingInterpretation: 'Coverage explanation is not an invented T8 meaning',
  },
};
writeFileSync(outputPath, JSON.stringify(report,null,2)+'\n','utf8');
console.log('SAJU500_EVIDENCE_PATTERNS ' + JSON.stringify({
  distinct: patterns.length,
  sampled: report.inspectedPatterns.length,
  sameEvidenceDifferentTextGroups: sameEvidenceDifferentText.length,
  sameCoarseMeaningDifferentEvidenceGroups: sameCoarseMeaningDifferentEvidence.length,
  atLeast100Observed: report.atLeast100Observed,
  distinctSelectedClaimMeanings:report.normalizedClaimMeaningProfiles,
  verifiedMeaningPairs:report.verifiedMeaningPairs.length,
}));
if (!report.atLeast100Observed) process.exitCode = 1;
