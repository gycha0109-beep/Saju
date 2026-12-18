# Private pilot source integration

Use Node 24.14.0 with clean sibling checkouts named saju-native-2831
(Saju d4b0c449046cad42d1b4b68688f523efd8fe2719) and myeongha-pilot-3460
(MyeongHa 1916c97dbac81d01f1e82c25ccacb3edcbcedd31). Keep apps/api,
packages and docs in the latter. Run npm ci --ignore-scripts and npm run build
in the engine and this adapter checkout. Use esbuild 0.25.12 in this checkout.
From the adapter root run

```sh
esbuild ../myeongha-pilot-3460/apps/api/src/saju-family-pilot-native-editorial-projection-v1.ts --bundle --platform=node --format=esm --outfile=dist/pilot-editorial.mjs
esbuild ../myeongha-pilot-3460/apps/api/src/saju-family-pilot-prepared-proof-v1.ts --bundle --platform=node --format=esm --outfile=dist/pilot-verifier.mjs
npm ci --ignore-scripts --prefix scripts/pilot-runtime
node --max-old-space-size=6144 --test test/family-pilot-native-http.integration.mjs scripts/pilot-runtime/*.test.mjs
```

The engine checkout supplies buildFamilyPilotNativeSourceViewV1, absent in
the adapter base. No main branch engine is replaced. Checkouts and generated
JS are pinned separately. A build mismatch requires review. The editorial
checkout is the working directory for question loading. The loopback tests
generate ephemeral keys and a disposable PGlite PostgreSQL database per synthetic product.
They exercise native graph generation, editorial projection, source signing,
independent release verification and the MyeongHa consumer verifier.
They never contact the model, production database or Cloud Run.

Production is closed. Do not permit the synthetic authority, deploy the
test harness or publish graph files. The production factory requires reviewed
public key fingerprints, authenticated workload verification, transactional
account and birth checks, unique build and proof reservations, independent
native attestation and a separate single-grant release service. Attestation
must be computed from independently authorized evidence. Neither a digest
request alone nor a passing test grants permission to sign. Run a single
request at a time in a private, disposable workspace with sufficient memory
for native packets. Restart after an interrupted build with the reservation
held for review. Do not retry the claim automatically.

## Runtime boundaries

The entry point is scripts/pilot-runtime/main.mjs. Use separate private
Cloud Run services with distinct identities for source, native and release.
Require authenticated invocation. Only the issuer job calls source. Only
source calls native and release. The source service checks the Google ID
token in Authorization and forwards the exact original request only to the
native service, which independently checks the current lease and recomputes
the graph and projection. Release receives only the lease, prepared bytes
and engine proof. The release verifier consumes the database grant with
the signed engine expiry in UTC to the millisecond. A shorter grant can
reduce the final release validity. An uncertain response never permits a
retry. The operator must hold a failed attempt even after grant consumption.

Use a protected read-only mount at /var/run/pilot/ in each service. Supply
only its own Ed25519 signing.pem, db-password and policy.json. Keep all
three files outside Git, build context, logs and test fixtures. The policy
is managed by the deployer. It contains mode, service (K_SERVICE), origin
(the service HTTPS origin), caller (Google service account subject and
email), db (host, database, user), product, subjectDigest (SHA-256 of the
authorized subject UUID), releaseRef, audience, engineCommit, engineVersion,
and native, engine and release objects with issuer, keyId and public pem.
Source also needs nativeOrigin and releaseOrigin. Use a reviewed identity
and destination allowlist. Do not derive any of these settings from a request.

The public fingerprint set in family-pilot-private-source.mjs is intentionally
empty pending verified production authorities. A reviewed entry must bind
the three distinct SHA-256 SPKI fingerprints in native, engine, release
order. There is no temporary environment override. Never provision production
keys from the synthetic suite. Exclude tests, fixture.mjs and development
dependencies from runtime images. Build from immutable checked-out trees
and retain the source pin metadata for the startup checks.

Run the entry point with --check before --serve for each mode. A failed
check exits nonzero and emits only PILOT_NOT_READY. A successful local
check loads the role key and configured trust, checks the TLS connection,
database role and accessible pilot routines, and verifies pinned builds in
the computing services. It does not issue, claim, send a model request or
change privileges. The check does not certify external IAM reachability,
schema body integrity, approved account scope, or provider budget. Verify
those separately before enabling claims. Validate the three reviewed SQL
files in base, native reservation, release order against an isolated copy
first. Do not run migrations from the services.

The production member smoke authorization covers nonpersistent calculation.
It does not by itself authorize a persistent pilot reading. Do not copy
credentials from a smoke workflow. Require explicit scoped approval and a
single-invite release reference before attempting a live run.
