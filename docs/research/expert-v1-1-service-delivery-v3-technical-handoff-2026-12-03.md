# V1.1 service delivery v3 technical handoff

2026-12-03. Technical delivery only; official issuance and sale HOLD.

## Integration

- Baseline: f60bc9b43cef4bae609bce3f5f0d4dc25c06d800, draft PR #2828 unchanged.
- Verified runtime: 97f1d7dcdb1ccb3aaa00318513711cfbc3988c7d.
- Local branch: codex/saju-expert-v11-delivery-technical-20261203.
- Checkout: C:/Users/M/Documents/Saju-Expert-V11-Delivery-Technical-20261203.
- Local only; publish/review separately before remote service consumption. No merge, no changes to original research, pinned engine or MyeongHa.
- Export: myeonghwa-saju-engine/expert-v11-service-delivery-v3. Types: scripts/expert-v11-service-delivery-v3.d.mts. Existing synthetic v2 remains unchanged in behavior, including its one-month restriction.

## Contract

The new request version is myeongha-expert-v11-service-request-v1, mode isolated_service_delivery. It binds requester, request and attempt IDs, subject and optional target person/revision, birth data, declared relationship context, reference timestamp, civil month interval, exact domains and selected chapters. The chronology engine already accepts 1-120 civil months; the previous restriction was the synthetic input validator. Service monthly/yearly products prioritize 1/12 months; no new sale durations are approved. Adapter birth years currently 1900-2100, birthplace not accepted. Unknown time and unspecified sex remain unknown.

Separate Ed25519 request authorization and delivery keys bind request hash, issuer/audience/key IDs, engine version and actual verified Git commit. Generation requires clean relevant sources and caller-supplied atomic reservation of request/attempt identities. Duplicate requests/attempts reject. Fixture sets are not a durable production reservation store. Ownership, consent, purchase rights and official issuance remain service responsibilities.

Delivery v3 signs the request/authorization, archive, reader source and directory/index roots. Physical packets are content-addressed and verified against signed roots, never exposed by arbitrary customer hash lookup. Lossless splitting/compression enforces 131072 UTF-8 bytes per packet. Native archive uses native-object-graph-ndjson-v1 framed Buffer parts with incremental SHA-256 and exact node identities; a previous 12-month monolithic serialization failed with RangeError: Invalid string length. Private archive parts are not public delivery packets. No source deletion or truncation.

Primary/parent frames, subject/target, KST civil boundaries, original records, transitions, episodes, summaries and trajectories are preserved and verified against the native graph. No aggregation of independent monthly judgments. Selected chapter path retains common domain panels and original chronology; full archive/packet map still reside in memory. No cross-request cache or interpretation rule changes.

Persist request, authorization, trusted public keys, receipt, readerSource, raw archive encoding/byteLength/ordered parts and exact packet map together. Do not store signing private keys with the archive. openVerifiedServiceDelivery verifies complete archive; openServiceDeliveryReader reads selected content using receipt-scoped synchronous lookup. createServiceFieldDelivery/readServiceField bind parent receipt, request, chapter and exact native field reference. Replay does not recompute interpretation. All authority and product flags remain false and trust is isolated_test_only.

## Isolated consumer example

From a clean checkout of verified runtime commit; Node 24. Use ephemeral fixture keys only.

```js
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {SERVICE_REQUEST_VERSION,authorizeServiceRequest,generateServiceDelivery,openVerifiedServiceDelivery,openServiceDeliveryReader} from 'myeonghwa-saju-engine/expert-v11-service-delivery-v3';
const engine=generateKeyPairSync('ed25519'), authority=generateKeyPairSync('ed25519');
const trust={mode:'isolated_test_only',issuer:'engine-test',audience:'service-test',keyId:'delivery-test',requestAuthorityId:'service-request-test',requestKeyId:'request-key-test',engineCommit:'97f1d7dcdb1ccb3aaa00318513711cfbc3988c7d',engineVersion:'expert-v11-product-integration.1',verificationKey:engine.publicKey,requestVerificationKey:authority.publicKey};
const single={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:randomUUID(),attemptId:randomUUID(),requesterRef:'fixture-member',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:1986,month:2},monthCount:1},subject:{personRef:'fixture-a',birthRevisionId:'fixture-revision-a',birth:{calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'}},domains:['wealth'],chapters:['wealth.invest']};
const pair={...single,requestId:randomUUID(),attemptId:randomUUID(),target:{personRef:'fixture-b',birthRevisionId:'fixture-revision-b',relationshipContext:'romantic_partner',birth:{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'}},domains:['marriage'],chapters:['marriage.conjugal']};
const requests=new Set(),attempts=new Set();
const reserve=({requestId,attemptId})=>{if(requests.has(requestId)||attempts.has(attemptId))return false;requests.add(requestId);attempts.add(attemptId);return true};
const q=single; // or pair
const a=authorizeServiceRequest(q,trust,authority.privateKey);
const {archive,delivery}=await generateServiceDelivery(q,trust,a,engine.privateKey,reserve);
const verified=openVerifiedServiceDelivery(delivery.receipt,delivery.packets,archive,q,trust,a);
const reader=openServiceDeliveryReader(delivery.receipt,q,trust,a,h=>delivery.packets.get(h));
console.log(reader.selectChapter(q.chapters[0]).chapterId,verified.periodFrames('subject').requestedPeriod);
if(q.target)console.log(verified.periodFrames('target').requestedPeriod);
```

## Reproduce

Use a separate checkout of the verified runtime commit, not the pinned service checkout.

```powershell
npm ci --ignore-scripts
npm run build
npm run typecheck
node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs 1 all single known
node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs 1 all pair known
node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs 1 selected single known
foreach ($n in 3,6,12) { node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs $n selected single known; if ($LASTEXITCODE -ne 0) { throw "failed: $n" } }
foreach ($n in 36,60,120) { node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs $n selected single unknown; if ($LASTEXITCODE -ne 0) { throw "failed: $n" } }
foreach ($n in 3,6,12,120) { node --max-old-space-size=12288 scripts/verify-expert-v11-service-delivery-v3.mjs $n selected pair unknown; if ($LASTEXITCODE -ne 0) { throw "failed: $n" } }
node scripts/verify-expert-v11-v2-parity.mjs
```

Run heavy measurements sequentially. Some recorded runs overlapped; not production latency guarantees.

## Actual verification

- v2 native archive, source, directory, packet keys and 19 existing chapter hashes identical to pinned baseline. No src or interpretation-test modifications; original research 35, product 34, existing 19, new 15, bounds 8 retained. Reunion excluded from new products.
- v3 1-month complete known single and pair: 34/34 chapters, 63/63 linked sections each; 8 bounds each. Unknown input may reduce linked sections without technical failure.
- All measured fixtures: full archive verification, requester/revision/period/attempt/commit/key/signature mismatch, duplicate requests/attempts, missing/tampered directory root, altered native archive, invalid 121-month request and reunion rejection. Same-person pair rejection. One-month complete packet-removal rejection. On-demand field proofs tested 1-12 months; selected large field 99 packets, max 122908 bytes. Long Korean/emoji value round trip. Separate process disk replay passed for one-month selected known fixture.
- Focused existing tests: 54 passed initially, 2 default 5-second timeouts under concurrent stress; both targeted reruns passed with 120-second timeout. No clean single default-timeout run claimed. Historic 13567-test full suite not rerun. TypeScript, build, declaration typecheck, affected scripts ESLint, package dry run and Git diff check passed.
- Evidence JSON: docs/research/evidence/expert-v11-service-delivery-v3-20261203.json. Only measurements and parity hashes, no raw personal data or keys.

## Measurements

All rows refer to verified runtime commit. Gen includes prepare, interpretation, archive and delivery; verify is full archive verification. MB decimal; GiB binary. Additional full period projection means v3 packet totals are not directly comparable with v2.

| Months | Scope | Input | Primary frames | Gen s | Verify s | Raw MB | Gzip MB | Packets | Packet MB | Max bytes | Peak GiB | Selected reads | Replay ms |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | all single | known | 2 | 17.89 | 6.70 | 128.03 | 9.21 | 3497 | 14.35 | 131070 | 1.72 | 43 | 11.62 |
| 1 | selected single | known | 2 | 8.33 | 4.37 | 88.89 | 6.55 | 283 | 11.80 | 131070 | 1.53 | 33 | 2.40 |
| 1 | all pair | known | 2+2 | 33.10 | 11.14 | 138.24 | 10.42 | 3771 | 15.94 | 131070 | 1.85 | 44 | 36.71 |
| 3 | selected single | known | 6 | 28.30 | 14.51 | 189.03 | 13.37 | 468 | 21.53 | 131063 | 2.09 | 35 | 4.33 |
| 3 | selected pair | unknown | 6+6 | 8.78 | 0.76 | 9.26 | 1.13 | 310 | 2.15 | 128148 | 0.41 | 25 | 6.83 |
| 6 | selected single | known | 12 | 85.10 | 36.77 | 433.41 | 29.66 | 850 | 48.79 | 131063 | 4.22 | 35 | 4.45 |
| 6 | selected pair | unknown | 12+12 | 16.46 | 1.87 | 17.21 | 2.01 | 460 | 3.15 | 130566 | 0.55 | 25 | 2.92 |
| 12 | selected single | known | 24 | 136.41 | 57.22 | 920.00 | 62.22 | 1592 | 101.86 | 131064 | 8.36 | 37 | 4.85 |
| 12 | selected pair | unknown | 24+24 | 29.53 | 2.92 | 34.13 | 3.99 | 722 | 6.31 | 130739 | 1.03 | 26 | 3.49 |
| 36 | selected single | unknown | 72 | 20.31 | 2.71 | 52.49 | 5.49 | 442 | 8.54 | 130710 | 0.82 | 34 | 3.06 |
| 60 | selected single | unknown | 120 | 40.10 | 5.52 | 86.98 | 8.99 | 672 | 14.17 | 129432 | 1.19 | 35 | 4.08 |
| 120 | selected single | unknown | 240 | 129.97 | 14.84 | 173.25 | 17.47 | 1244 | 28.28 | 130871 | 1.52 | 37 | 34.02 |
| 120 | selected pair | unknown | 240+240 | 179.23 | 29.48 | 446.85 | 63.45 | 5490 | 62.17 | 131064 | 2.82 | 45 | 41.70 |

## Remaining / HOLD

All seven single duration candidates passed. Pair 1/3/6/12/120 passed; 36/60 pair not run. Known inputs verified through 12 months; 36/60/120 known-input load remains unverified. Long tests use unknown time and unspecified sex, not confirmed dayun coverage; native holds preserved. Long detailed field proofs beyond 12 months not measured. 12-month known archive ~920 MB and peak RSS ~8.36 GiB; use bounded background workers, durable archive storage/recovery, streaming verification and production authorization/key management before deployment. No production key or issue/sale activation. MyeongHa adapter integration remains follow-up.
