# V1.1 service delivery v3 resource-efficiency handoff

Date: 2026-12-04 KST. Technical delivery only. Official issuance and sale HOLD.

## Scope and implementation

- Prior handoff: 366b72388133925dacb94133e0a333970bd4bf51.
- Measured runtime: 8325bc1be0d8e5a867b118d24aaa84bef7a8710e.
- Branch: codex/saju-expert-v11-delivery-technical-20261203.
- Worktree: C:/Users/M/Documents/Saju-Expert-V11-Delivery-Technical-20261203.
- The wire contract remains myeongha-expert-v11-service-delivery-v3. No new interpretation rules, chapter definitions or product authorization. Existing synthetic v2 and in-memory v3 APIs remain.
- The storage adapter writes native archive and reader-source graph in bounded gzip parts, retains exact object identity, property order and canonical SHA-256, and writes content-addressed physical packets as they are produced. Full verification regenerates and compares packet identities without keeping a second complete packet map. Native field reads use bounded paged access and reuse the verified graph. Large field proofs can be written directly to disk.
- The original calculation graph and an individually decoded field still use memory. This is not a fully streaming calculation engine or a guaranteed constant-memory runtime.
- Protected checkout heads: pinned f60bc9b43cef4bae609bce3f5f0d4dc25c06d800; original 659c2d0517a12bea53c6c2edbd7d5c09662c1c26; MyeongHa 66cb4af9cda11a2554660e0e897febdd537c676e. No edits to protected checkouts or src/test in this branch.

## Measured bottleneck and 12-month comparison

Same PC, known birth, wealth.invest selected single fixture. Baseline profile commit 7c2c64d5c105d065dfcd5a539930b5f37fbcb950; initial stored implementation ed65cd317a3061b6561915b9751997e6e937ccfb. The profile-only baseline preserves earlier wire output.

| Path | Generation s | Full verification s | Peak RSS GiB | Highest sampled stage heap GiB |
|---|---:|---:|---:|---:|
| Old in-memory | 109.34 | 53.80 | 8.36 | 6.54 |
| First stored | 113.94 | 44.32 | 2.87 | 1.46 |
| Final stored | 123.37 | 46.68 | 1.99 | 1.27 |

Baseline preparation RSS 0.97 GiB, interpretation 1.26, graph construction 2.42, archive serialization 3.15, decode 4.40, receipt signing 5.05, repeated full verification/decode for field extraction 7.60-8.18. The main growth is delivery serialization and duplicate verification/decode, not a reason to alter interpretation semantics. Preparation includes natal and period calculation; stage heap maxima are observed samples rather than continuous peaks. The final peak RSS reduction is 76.15%. Baseline and first stored runs were sequential; some final runs overlap regression and other stress jobs. Times are not isolated throughput benchmarks or a production SLA.

Raw native archive 920,004,639 bytes, gzip 62,218,511 bytes; final separate source archive 521,603,224 bytes raw, 36,469,321 bytes gzip. The native archive has 879 parts, source archive 498. Physical packet bytes total 101,861,311, 1,592 packets, maximum 131,064 bytes. These numbers exclude filesystem overhead. Storage estimates must include all packet/source/receipt manifests and backups, not just native gzip size. Cold selected read increased from 5.37 to 45.05 ms on this PC; selected proof and lazy child-process replay were 91.68 ms and 626.25 ms respectively. No claim of an isolated before/after proof latency measurement.

## Compatibility and integrity

- Old v2 versus pinned engine: 19 existing chapter outputs and original/source/directory/packet identities identical.
- Old v3 versus final runtime: both single and pair fixtures compared across all 34 chapters, 63 domain sections, 8 bounded approvals, metadata and period projections. Native graph/source/directory/index hashes and every physical packet value match. Old receipts and old field proofs replay through the new reader; full stored archive reopens and verifies. 3,497 single and 3,771 pair packets, max 131,070 bytes.
- Three storage codec tests passed: Unicode and exact native graph structure (including sparse arrays/shared references/cycles/dates/negative zero), canonical hashing, property order, physical packet/field parity, tamper/missing/oversize rejection.
- Early stored source reopen exposed property order drift in compressed packets; corrected before final parity run. Early 36-month generation finished but subsequent duplicate request assertion observed a concurrent HEAD change and failed closed. Not counted as a pass; final runtime stayed frozen for the repeat.
- Full verification in the stress process plus selected lazy replay in a separate process are distinct. Do not infer separate-process full archive restoration at every stress duration from lazy replay.

## Service adapter

Use the same exported module and declared types in scripts/expert-v11-service-delivery-v3.d.mts. For generation use generateStoredServiceDelivery(q, trust, authorization, signingKey, reserveAttempt, privateDirectory). Persist the trusted request, authorization, receipt and exact archive/source/packet store together. For normal read use openStoredServiceDelivery(directory) and openServiceDeliveryReader with receipt-scoped packet lookup. For complete verification use openStoredServiceArchive then openVerifiedServiceDelivery. For large proofs use verifiedReader.createStoredFieldDelivery and openStoredServiceFieldDelivery; validate via readServiceField against the parent receipt. Do not expose arbitrary packet hash lookup. Old in-memory methods remain supported. Do not overwrite a completed directory or treat a partial write as a successful issuance.

The service must supply durable transactional request/attempt reservation, bounded worker concurrency, private encrypted storage, access control, trusted key handling, crash recovery, quota/retention and audit. Local gzip storage is not encryption; temporary directories and local mode bits are not a production ACL. Local stress guards are not production capacity approvals. Actual service-pinned engine and production adapter remain unchanged.

## Reproduction

Use a separate clean technical checkout of the measured runtime commit. Node 24 and locked npm dependencies. Do not run stress tests in protected checkouts. Example:

```powershell
npm ci --ignore-scripts
npm run build
npm run typecheck
node --test scripts/verify-expert-v11-service-storage.node-check.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/verify-expert-v11-service-resource-limit.ps1 -Months 12 -Pair single
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/verify-expert-v11-service-resource-limit.ps1 -Months 36 -Pair pair -HeapMiB 9000 -MaxRssMiB 10240 -MinFreeMiB 4096
node --max-old-space-size=8192 scripts/verify-expert-v11-v3-storage-parity.mjs <baseline-366b7238-checkout> single
node --max-old-space-size=8192 scripts/verify-expert-v11-v3-storage-parity.mjs <baseline-366b7238-checkout> pair
node scripts/verify-expert-v11-v2-parity.mjs <pinned-checkout>
node node_modules/vitest/vitest.mjs run --maxWorkers=2 --testTimeout=120000 --reporter=json --outputFile=regression.json
```

Build the separate baseline checkout at 366b7238 with its own locked dependencies before parity. For period matrix substitute 1,3,6,12,36,60,120 for single and 12,36,60,120 for pair. Pair stress period begins December 2026, after both fixture births. Corrected selected marriage context is married_couple. Short full-chapter pair parity uses the pre-existing one-month fixture. These are synthetic known-birth fixtures, not customer charts. Stress guard checks process working set, machine free physical memory and drive free space; Node heap ceiling is separate. The test runner asserts successful receipt verification, exact packet count/size, full period projection, field proof, duplicate request rejection and independent-process selected replay. The first 1/3/6 wrapper runs lost the PowerShell exit code (null) despite PASS and empty stderr; corrected wrapper retains the process handle and checks PASS marker. The final full engine regression explicitly allows 120 seconds per test to avoid the earlier 5-second timeout under concurrency; that is not a production performance fix.

## Period measurements and status


| Months | Scope | Status | Gen s | Verify s | Peak RSS GiB | Sampled heap GiB | Raw MB | Gzip MB | Packets | Max packet bytes | Field proof | Child selected replay | Sampled temp MB |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---:|
| 1 | Single | PASS | 12.53 | 4.91 | 0.69 | 0.44 | 88.89 | 6.55 | 283 | 131070 | 99 / 1.07s | 669ms | not sampled |
| 3 | Single | PASS | 28.57 | 10.24 | 0.77 | 0.57 | 189.03 | 13.37 | 468 | 131063 | 5 / 0.12s | 738ms | not sampled |
| 6 | Single | PASS | 63.43 | 24.07 | 1.12 | 0.65 | 433.41 | 29.66 | 850 | 131063 | 5 / 0.09s | 610ms | not sampled |
| 12 | Single | PASS | 123.37 | 46.68 | 1.99 | 1.27 | 920.00 | 62.22 | 1592 | 131064 | 5 / 0.09s | 626ms | not sampled |
| 36 | Single | PASS | 227.13 | 85.54 | 2.46 | 1.27 | 1438.29 | 101.17 | 3328 | 131064 | 267 / 22.94s | 697ms | not sampled |
| 60 | Single | PASS | 333.50 | 110.74 | 2.60 | 1.68 | 1883.76 | 134.84 | 5000 | 131064 | 377 / 34.78s | 704ms | not sampled |
| 120 | Single | PASS | 853.47 | 212.64 | 4.54 | 3.41 | 3172.96 | 230.58 | 9386 | 131064 | 663 / 94.61s | 879ms | not sampled |
| 1 | Pair (married) | PASS | 7.49 | 2.26 | 0.44 | 0.24 | 35.58 | 3.47 | 443 | 131024 | 5 / 0.10s | 870ms | not sampled |
| 12 | Pair | PASS married | 70.28 | 26.66 | 1.10 | 0.51 | 468.37 | 39.58 | 2609 | 131057 | 5 / 0.25s | 899ms | 125.40 |
| 36 | Pair | PASS married | 180.01 | 64.75 | 1.97 | 1.19 | 1224.92 | 106.46 | 7142 | 131066 | 5 / 0.44s | 1102ms | 312.21 |
| 60 | Pair | PASS married | 294.52 | 107.19 | 2.20 | 1.90 | 1939.03 | 176.00 | 11604 | 131066 | 5 / 0.66s | 1436ms | 490.76 |
| 120 | Pair | PASS married | 725.95 | 285.58 | 4.74 | 3.67 | 4348.63 | 412.03 | 22750 | 131066 | 5 / 0.97s | 1989ms | 1085.37 |


## Final closure addendum — 2026-12-04 KST

This section supersedes the remaining-items and period table from 2026-12-03. The measured runtime commit is 8325bc1be0d8e5a867b118d24aaa84bef7a8710e. No runtime source has changed since that commit. This handoff adds verification tooling, a pre-existing synthetic test fixture, evidence and documentation only; use the exact actual checkout SHA in the trust registry, and retain the original SHA in historic receipts. Do not rewrite the trusted engineCommit on an old receipt.

### Long known-birth verification and measurement limits

Known time and traditional-calculation sex are explicit on both input persons. Single selected chapter: wealth.invest, civil month February 1986 onward. Pair selected chapter: marriage.conjugal, December 2026 onward (both births earlier). Both use the same fixture definitions as the measured runner, with the final pair relationship context corrected to married_couple. The one-month all-chapter single/pair parity fixture proves contract coverage, not a separate post-birth pair duration benchmark.

Single 120 months: exit 0, fullCoverage=true, 241 primary and 505 parent frames; prepare 163.02 s, interpretation 258.82 s, archive 98.44 s, remaining delivery 333.19 s, full verify 212.64 s. Native archive 3,172,964,953 bytes, gzip 230,583,904 bytes, 9,386 packets / 341,904,930 bytes, max packet 131,064. Observed peak RSS 4.54 GiB, highest sampled stage heap 3.41 GiB (not a continuous heap peak). Selected read 71.96 ms / 52 accessed hashes; time review-field proof 663 packets, max 122,908 bytes, 94.61 s including verification and equality assertion. Separate child process selected replay 878.92 ms. Full native integrity was verified in the parent process; child replay was selected-packet replay, not independent full raw/source graph restore. Guard exit 0, no resource trip; normal finally cleanup and no residual root observed. Exact historical maximum temporary directory bytes were not sampled; native gzip plus physical packet bytes alone total 572,488,834 bytes, excluding source, proofs, manifests and filesystem overhead.

First 120-month pair run failed closed at host free-memory 4,069 MiB (4,096 MiB floor; process RSS 4,123 MiB at guard trip, sampled peak 5,022 MiB). It overlapped the single stress/full regression. A duplicate later pair run was explicitly stopped to end contention, not treated as a failure of the engine contract. The two identified orphan test directories were removed (856,245,214 bytes from the earlier run; later directory was empty). No protected checkout or production data touched.

The revised local resource-limit script rejects a concurrent engine stress/full regression, checks free RAM and the actual temporary-storage drive, creates a unique child-only temp directory, measures sampled temporary file bytes/working set and free-resource minima, checks the process exit code plus PASS marker, and confirms normal runner/wrapper cleanup. Its local resource thresholds are not service capacity approval. Actual OS disk exhaustion was not induced; deterministic injected ENOSPC/EIO tests cover the write-failure behavior. Sampling every three seconds plus directory enumeration means maxima are observed samples.

### Safety checks

Additional isolated node:test cases in scripts/verify-expert-v11-service-storage-safety.node-check.mjs exercise actual stored API calls with small synthetic fixtures: injected ENOSPC and partial EIO, absent receipt and failed reopen, attempt replay rejection after a failed write, process interruption leaving partial files, owner cleanup, two different signed request fixtures, invalid reference, field proof/parent mismatch, missing/tampered on-disk directory packet, corrupted compressed archive, restoration of original files, and collision with an existing request directory. Three tests passed; combined with the existing three storage codec tests, six passed, zero failures/skips. The fixture for cross-request substitution must have different actual data: identical content-addressed bytes are allowed to be identical across signed requests, but request/attempt/authorization identities and access rights must still bind separately. New test ESLint passed. The serial guard correctly refused startup while the full regression process was active.

The receipt is written last, but a partial directory must never be treated as committed. Service must create an isolated private directory per attempt, keep job state incomplete until DB publication is atomic, and perform cleanup even when generation throws. If cleanup is itself denied or a supervisor is killed, mark orphan/quarantine for a privileged age/lease-based sweeper and keep the job failed/held; do not silently return ready. Do not remove another request's directory. No real OS quota exhaustion, hostile filesystem access or privileged sweeper production deployment is claimed. No new optimization or interpretation changes.

### Actual MyeongHa adapter delta (read-only inspection)

- apps/api/src/saju-expert-v11-service-adapter.ts currently loads the v2 entry and requires one month; keep v2 historical path separate, use v3 ServiceRequest/ServiceTrust/ServiceAuthorization types and separate request-authority and engine public keys. Build requestId, attemptId, requesterRef, current birth revision, domains and chapters from authoritative DB grant/consent/binding, not client input. Keep the existing stricter relationship-context and purchase policy. The engine's acceptance of 1–120 months is not a product release.
- apps/api/src/saju-expert-v11-consumption.ts currently expects receipt.directory and v2 synthetic mode and uses async DB packet retrieval. V3 receipt signs directoryRoot/indexRoot; reader verifies roots and only selects authorized chapters. Use bounded local decrypted packet spooling or a retryable missing-hash adapter around a synchronous receipt-scoped reader; initialization can itself need packets, so wrap reader creation as well as selections. Never supply a Promise where ReadPacket requires a synchronous packet result. Preserve role/claim/state/limits, exact revision/identity binding, all 34 products and no reunion.
- apps/api/src/saju-expert-v11-foundation-archive.ts currently uses Buffer.concat/gunzip of the complete raw archive, rawCap 256 MiB, a packet-count cap of 8,192, and accumulated encrypted arrays. These are incompatible with verified 120-month size/count. Do not simply lift caps and continue concatenation. Version archive schema by contract/storage kind; persist native gzip parts, source gzip parts, ordered manifests and receipt plus each physical packet as independently encrypted records (job_id + part ordinal/hash). Validate bytes, digests, counts and order per request and commit only a fully verified manifest. Bound per-part memory, batch size, aggregate storage, quota and DB transaction/publication policies separately. Existing v2 reader and encrypted historical records remain available. Do not change 131072 physical packet-byte bound.
- apps/api/src/saju-expert-v11-foundation-worker.ts currently generates synchronously and claims a 180,000 ms lease by default; long generation exceeds this. Run engine in bounded isolated child worker and renew/fence durable job lease from supervisor while synchronous engine work executes. Reserve both request and attempt atomically before execution; no automatic redispatch on ambiguous partial state. Recheck grant, consent, birth revision, lease and manifest before atomic publication and AI dispatch. Existing worker checkpoints (archive-partial, archive-committed, before/during-dispatch, artifact-committed, cost-settled, ready) should retain their recovery semantics. Keep encryption keys out of archives and stdout; delete local plaintext spool after completion or failed attempt. No production keys, paid dispatch, issue or sale authorization.

### Consumer example (isolated test only)

Use Node 24, locked package/build, clean isolated runtime checkout. The actual package entry and type declarations are myeonghwa-saju-engine/expert-v11-service-delivery-v3 and scripts/expert-v11-service-delivery-v3.d.mts. This example uses explicit synthetic fixture identities and ephemeral signing keys; replace the in-memory reservation with durable transactional reservation in the service. The directory is newly created by the engine; its parent is private, exists, and belongs to the current job.

```js
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {
  SERVICE_REQUEST_VERSION,authorizeServiceRequest,generateStoredServiceDelivery,
  openStoredServiceDelivery,openServiceDeliveryReader,openStoredServiceArchive,
  openVerifiedServiceDelivery,openStoredServiceFieldDelivery,readServiceField
} from 'myeonghwa-saju-engine/expert-v11-service-delivery-v3';
const engine=generateKeyPairSync('ed25519');
const authority=generateKeyPairSync('ed25519');
const trust={
 mode:'isolated_test_only',issuer:'engine-test',audience:'service-test',
 keyId:'delivery-test',requestAuthorityId:'service-request-test',requestKeyId:'request-key-test',
 engineCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
 engineVersion:'expert-v11-product-integration.1',
 verificationKey:engine.publicKey,requestVerificationKey:authority.publicKey
};
const single={
 version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',
 requestId:randomUUID(),attemptId:randomUUID(),requesterRef:'fixture-member',
 referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:1986,month:2},monthCount:12},
 subject:{personRef:'fixture-a',birthRevisionId:'revision-a',birth:{calendarType:'solar',
 date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'}},
 domains:['wealth'],chapters:['wealth.invest']
};
const pair={
 ...single,requestId:randomUUID(),attemptId:randomUUID(),
 period:{startMonth:{year:2026,month:12},monthCount:12},
 target:{personRef:'fixture-b',birthRevisionId:'revision-b',relationshipContext:'married_couple',
 birth:{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'}},
 domains:['marriage'],chapters:['marriage.conjugal']
};
const q=single; // or pair, subject to service consent/purchase policy
const a=authorizeServiceRequest(q,trust,authority.privateKey);
const requests=new Set(),attempts=new Set();
const reserve=({requestId,attemptId})=>{
 if(requests.has(requestId)||attempts.has(attemptId))return false;
 requests.add(requestId);attempts.add(attemptId);return true;
};
const root=mkdtempSync(join(tmpdir(),'myeongha-v3-fixture-'));
try{
 const dir=join(root,'delivery');
 const {archive,delivery}=await generateStoredServiceDelivery(q,trust,a,engine.privateKey,reserve,dir);
 const verified=openVerifiedServiceDelivery(delivery.receipt,delivery.packets,archive,q,trust,a);
 const id=q.chapters[0];
 const selected=verified.selectChapter(id);
 // Persist these files in independently encrypted chunks, not a concatenated Buffer:
 // dir/archive/archive.json + part-*.gz, dir/source/archive.json + part-*.gz,
 // dir/packets/packets.json + <hash>.json, dir/receipt.json.
 // Bind manifest, receipt, q, a and public trust key IDs to the durable job.
 // In a separate normal-read process, use only the receipt and packet store:
 const reopened=openStoredServiceDelivery(dir);
 const lazy=openServiceDeliveryReader(reopened.receipt,q,trust,a,h=>reopened.packets.get(h));
 console.log(lazy.selectChapter(id).chapterId);
 // Privileged audit/field worker only:
 const ref=selected.panel.claimRefs[0]??selected.sections.flatMap(s=>s.sourceFields)[0];
 if(ref){
  const fieldDir=join(root,'field');
  verified.createStoredFieldDelivery(engine.privateKey,id,ref,fieldDir);
  const proof=openStoredServiceFieldDelivery(fieldDir);
  const result=readServiceField(proof.receipt,h=>proof.packets.get(h),
    reopened.receipt,q,trust,a,h=>reopened.packets.get(h),id,ref);
  console.log(result.metadata.claimId);
 }
 // Full replay uses openStoredServiceArchive(dir), then openVerifiedServiceDelivery
 // with its returned receipt/packets/archive. This loads readerSource as an object;
 // do not use it on the routine customer-read path.
}finally{rmSync(root,{recursive:true,force:true,maxRetries:3,retryDelay:100})}

```

The sample never publishes, sells or issues an official result. The only supported trust mode is isolated_test_only. The native graph, receipt and physical packet hashes remain v3-compatible. Historical v2 and v3 must be opened under their own signed trust/commit context.


### Relationship context correction

Earlier 12/36/60 known pair runs used romantic_partner with marriage.conjugal. The transport and two-person chronology checks passed, but the marriage-specific engine branch correctly withheld the mismatched declaration. They cannot establish married-couple product coverage. The verification fixture now uses married_couple for the selected marriage product; the engine remains unchanged. Corrected one-month known pair passed (443 packets, 35.58 MB native archive, 3.47 MB gzip, 0.44 GiB RSS, two subject and two target native claim links, one pair_period_coexistence finding with withheld state, 5-packet proof with exact original value). The verification-only code checks all delivered pair claim metadata and actual temporal coexistence references, preserving holds.

The local serial driver checks that the prior regression has exited before any 120-month corrected pair stress. It attempts 120 months first, then the corrected 12/36/60 rows if the resource guard allows. Previous context evidence is preserved separately. Do not treat launch/wait status as a PASS.

### Matched married-couple final results

All four corrected pair runs finished serially after the original full regression process exited. No host protection floor was removed. Both charts cover the entire requested interval; each pair coexistence proof remains withheld (not a confirmed relationship effect). The field proof for each pair is one exact temporal finding in the long archive, not a full multi-gigabyte field. The single 120-month 663-packet field proves large-field paging separately. Full integrity verification occurs in the parent; child replay is selected packet replay.

| Married pair months | Subject / target primary frames | Subject / target claim links | Withheld coexistence | Temp peak MB | Min free RAM MiB | Exit / cleanup |
|---:|---|---|---:|---:|---:|---|
| 12 | 24 / 24 | 32 / 32 | 16 | 125.40 | 12682 | 0 / both clean |
| 36 | 72 / 72 | 68 / 68 | 34 | 312.21 | 11804 | 0 / both clean |
| 60 | 120 / 121 | 110 / 110 | 55 | 490.76 | 11572 | 0 / both clean |
| 120 | 241 / 241 | 160 / 160 | 80 | 1085.37 | 9014 | 0 / both clean |

### Regression and release status

| Run | Actual files | Tests | Passed | Failed | Skipped | Timeout failures | Exit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original full regression | 1720 | 13567 | 13558 | 7 | 2 | 0 | 1 |
| Targeted retry | 5 | 22 | 22 | 0 | 0 | 0 | 0 |
| Reconciled coverage (no double counting) | 1720 | 13567 | 13567 | 0 | 0 | 0 | not a process |

The original 7 failures were ENOENT: five writes to the missing .cache/track1-20261203 directory, one read of the original synthetic stem-depth fixture and one write to .cache/track5-20261203. Two Track 4 corpus tests are opt-in environment flags. No interpretation assertion or timeout failure occurred in the original full run. The 44-row fixture is copied byte-for-byte from the prior research checkout, not fabricated: SHA-256 11441287ceec6f37fe94ce72f0b97058e0dfdc5b84f89e4ae469caf1ab8dcbd2. For a clean checkout it is included at the exact expected repository-root path. All original test code and runtime implementation files match 8325bc1be0d8e5a867b118d24aaa84bef7a8710e. The retry runs complete files for all three affected and both skipped files and replaces assertion results only after exact identity equality. All 9 originally failed/skipped identities recovered. All 13,567 unique tests across 1,720 files now pass across the full run and targeted rerun; this is not a single all-green process.

Reproduce with Node 24 and locked dependencies, from the technical checkout (not a protected checkout):

```powershell
npm ci --ignore-scripts
npm run build
New-Item -ItemType Directory -Force .cache/track1-20261203,.cache/track5-20261203 | Out-Null
$env:TRACK4_CORPUS="1"
$env:TRACK4_RECOVERY_CORPUS="1"
node node_modules/vitest/vitest.mjs run --maxWorkers=2 --testTimeout=120000 --reporter=json --outputFile=regression.json
node --test scripts/verify-expert-v11-service-storage.node-check.mjs scripts/verify-expert-v11-service-storage-safety.node-check.mjs
```

TypeScript, build, public declaration check, affected-runtime ESLint, package dry-run and Git diff passed at the measured runtime. Storage codec/safety 6/6 passed separately. Only test tooling, fixture, evidence and documentation change in this handoff commit; no production runtime or original Vitest tests changed. Runtime SHA 8325bc1be0d8e5a867b118d24aaa84bef7a8710e; the final handoff SHA is the commit containing this document (git rev-parse HEAD). Use the actual pinned SHA for new isolated signatures and preserve previous SHA for historic receipts. No production issue or sale authorization.

### Period policy and operational acceptance

Engine accepts 1?120 months. Verified representative single wealth.invest at 1/3/6/12/36/60/120 and married marriage.conjugal at 1/12/36/60/120, not every chapter/period or every chart. Other durations, pair contexts and all product-duration combinations are not independently load-certified. Service allowlist must admit only explicitly approved product/duration/context combinations after isolated DB, worker, quota and capacity validation; block all unapproved combinations. Packet count of 22,750 and 4.35 GB native archive on one long pair make old 8,192 packet / 256 MiB raw limits inadequate. Encrypted storage, lease renewal, quotas, partial-publication fencing, plaintext spool cleanup and real operating approval remain service responsibilities. No production capacity SLA; no additional research required by this handoff.

### Git and evidence

Existing PR #2828 remains open draft at f60bc9b43cef4bae609bce3f5f0d4dc25c06d800. Technical branch remains local; do not push or merge without approval. Original independent checkout, pinned engine and MyeongHa remain untouched. Evidence: docs/research/evidence/expert-v11-service-delivery-v3-efficiency-20261204.json. Raw large archives, ephemeral private keys and generated audit artifacts are excluded from the commit. Final technical validation status: PASS (verified scope; production HOLD).
