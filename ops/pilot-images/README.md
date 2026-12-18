# Offline pilot image checks

Use the repository root, with sibling checkouts named saju-native-2831
and myeongha-pilot-3460 as described in docs/family-pilot-private-source.md.
Fetch the exact commits listed in prepare.mjs first. The adapter base is
d0fc71d18e3e858a3fb5bffb27ea3762ca358dde plus a hash-checked loader that
verifies immutable Linux runtime files without shipping .git. The build
uses Git archives and dedicated npm lockfiles. No home-directory build
context, credentials or test fixtures enter the images.

```powershell
$ctx = node ops/pilot-images/prepare.mjs
if ($LASTEXITCODE) {throw 'snapshot failed'}
foreach ($t in 'issuer','worker') {
  docker build --platform linux/amd64 --provenance=false -f ops/pilot-images/Dockerfile --target $t -t "local/family-pilot-${t}:candidate" $ctx
  if ($LASTEXITCODE) {throw 'build failed'}
}
$ctx = node ops/pilot-images/prepare.mjs
if ($LASTEXITCODE) {throw 'snapshot failed'}
foreach ($t in 'issuer','worker') {
  docker buildx build --platform linux/amd64 --provenance=false --no-cache-filter editor,engine,compile --load -f ops/pilot-images/Dockerfile --target $t -t "local/family-pilot-${t}:recheck" $ctx
  if ($LASTEXITCODE) {throw 'rebuild failed'}
}
node ops/pilot-images/staging.mjs
Get-Content -Raw ops/pilot-images/offline-graph.mjs | docker run --rm -i --read-only --network none --tmpfs /tmp:rw,noexec,size=2500m --memory 5g --cpus 2 --entrypoint node local/family-pilot-worker:candidate --max-old-space-size=3072 --input-type=module
npm ci --prefix scripts/pilot-runtime --ignore-scripts
node --test ops/pilot-images/rollback.test.mjs
```

The second build recompiles code. Font extraction can use the build cache.
Debian package availability may change. Both the font and license have
mandatory SHA-256 checks. Compare image IDs locally and verify registry
digests separately before any deployment. No build command pushes images.
The plan is an offline inventory only. It never applies IAM or starts a job.

## Initial production inventory

The read-only catalog check found 4 prerequisite roles and 18 expected
subject/profile columns. The private schema, pilot functions and dedicated
pilot roles were absent. No production grants or migrations were applied.

| Identity | Required pilot function scope |
|---|---|
| Existing API executor | redeem, read, artifact and available only |
| Wake control | reserve_wake only |
| myeongha_family_pilot_issuer_v1 | claim, birth_for_lease, hold and finish |
| Source | birth_for_lease, reserve_source and reserve_engine_proof |
| Native | birth_for_lease |
| Release | consume_release |

Use distinct nonprivileged DB identities with no direct private schema
access. The source, native and release settings and role-specific mounts
are described in docs/family-pilot-private-source.md. The issuer requires
NODE_ENV=production and MYEONGHA_FAMILY_PILOT_ISSUER_MODE=private-single-claim-v1.
Under the MYEONGHA_PILOT_ prefix it reads SOURCE_URL, SOURCE_AUDIENCE,
RELEASE_REF, ENGINE_COMMIT, ENGINE_VERSION, ENGINE_ISSUER, ENGINE_KEY_ID,
ENGINE_PUBLIC_KEY, RELEASE_ISSUER, RELEASE_KEY_ID, RELEASE_PUBLIC_KEY,
PROVIDER_BUDGET, ARTIFACT_KEY, ARTIFACT_KEY_ID, MODEL_KEY, DB_HOST, DB_NAME
and DB_PASSWORD. Supply secrets only by protected runtime injection.
Use the CA mount in staging.mjs. Never log a policy or environment dump.

## Stop and recovery

Keep admission and wake disabled until the three independent authorities,
DB controls, invocation restrictions, release reference and single eligible
QA subject are verified. No existing service is a rollout target. Keep any
new service private. A new service's own URL must not be treated as a
zero-traffic revision of the existing service. Do not execute on deployment.
If a request is uncertain, freeze new admissions and wake, inspect the exact
attempt, and hold only that generating lease. Never repeat a model call or
requeue the attempt. Retain previous reports, audit records and reservations.
The isolated rollback test verifies hold, stale finish rejection, no reclaim
and preservation of an earlier artifact. No deployed rollback was exercised.
