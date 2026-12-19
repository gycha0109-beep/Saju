# Saju: source authority for ordinary 0 KRW orders

The updated runtime reuses the existing Cloud Run services and their existing
DB logins. It checks a signed-in member's exact database order instead of
using a fixed QA-user policy for this path. The new audience is `myeongha-member-zero-live-v1`. Source,
native verifier and release roles must independently query the active
reservation with the same subject, reading, attempt, birth revision and
product. Only the database's release reference is trusted; each request's
wire hash is covered by the source attempt proof. The exact grant remains
single-use and read-only work never triggers the model.

The 60 s entrance limit is unchanged. Only the authenticated source-to-native
hop can accept a 180 s age; the exact lease and birth are rechecked before
signing. Its 240 s proof lifetime remains below the 10 min database lease and
above the issuer's 150 s generation floor. QA behavior is staging-only.

Build from reviewed immutable commits using
`node ops/pilot-images/prepare-member-zero.mjs <exact-adapter-commit>`. The
worker target is the only target promoted from this context; the previous QA
issuer image does not process ordinary orders. This build generates no keys,
registers no image and deploys nothing.

Live starts remain refused. Add the independently reviewed production public
fingerprints for this audience, give each existing DB principal only its mode's expected routines, retain its
existing workload identity, and verify TLS, identity, expired/mismatched attempts and no
duplicate release. Production app checkout, funding and paid dispatch are
outside this engine candidate. See the corresponding MyeongHa checkout PR.
