# Private pilot source integration

Use Node 24.14.0 with clean sibling checkouts named saju-native-2831
(Saju d4b0c449046cad42d1b4b68688f523efd8fe2719) and myeongha-pilot-3460
(MyeongHa b63ad8fe7d64df577ab1bfe0f2f53433f71f85af). Keep apps/api,
packages and docs in the latter. Run npm ci --ignore-scripts and npm run build
in the engine and this adapter checkout. Use esbuild 0.25.12 in this checkout.
From the adapter root run

```sh
esbuild ../myeongha-pilot-3460/apps/api/src/saju-family-pilot-native-editorial-projection-v1.ts --bundle --platform=node --format=esm --outfile=dist/pilot-editorial.mjs
esbuild ../myeongha-pilot-3460/apps/api/src/saju-family-pilot-prepared-proof-v1.ts --bundle --platform=node --format=esm --outfile=dist/pilot-verifier.mjs
node --max-old-space-size=6144 --test test/family-pilot-native-http.integration.mjs
```

The engine checkout supplies buildFamilyPilotNativeSourceViewV1, absent in
the adapter base. No main branch engine is replaced. Checkouts and generated
JS are pinned separately. A build mismatch requires review. The editorial
checkout is the working directory for question loading. The loopback tests
generate ephemeral keys and an in-memory reservation per synthetic product.
They exercise native graph generation, editorial projection, source signing,
independent release verification and the MyeongHa consumer verifier.
They never call the model, database or Cloud Run.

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
