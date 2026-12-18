import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
 FAMILY_PILOT_ENGINE_PROOF_V1, FAMILY_PILOT_RELEASE_PROOF_V1,
 FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1, FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1,
 FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1, familyPilotProofDigestV1,
 verifyFamilyPilotPreparedSourceV1, type FamilyPilotExactLeaseV1, type FamilyPilotSourceTrustV1,
} from '../src/production/family-pilot-prepared-source-proof-v1.js';

const sha256=(x:Uint8Array)=>createHash('sha256').update(x).digest('hex');
function fixture(){
 const engine=generateKeyPairSync('ed25519'),release=generateKeyPairSync('ed25519'),other=generateKeyPairSync('ed25519');
 const now=Date.UTC(2026,11,18,14),bytes=Buffer.from('opaque synthetic prepared evidence');
 const lease:FamilyPilotExactLeaseV1={subjectId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),
  birthRevisionId:randomUUID(),productId:'wealth.base',sourceRequestHash:'a'.repeat(64)};
 const trust:FamilyPilotSourceTrustV1={audience:'family-private-writer',releaseRef:'approved-family-once',
  engineCommit:'b'.repeat(40),engineVersion:'expert-v11-product-integration.1',
  engine:{issuer:'production-engine-family-source',keyId:'engine-source-key-1',verificationKey:engine.publicKey},
  release:{issuer:'myeongha-family-release',keyId:'release-key-1',verificationKey:release.publicKey}};
 const base={purpose:'owner-only-zero-krw-pilot',audience:trust.audience,releaseRef:trust.releaseRef,
  bindingHash:familyPilotProofDigestV1(lease),issuedAtMs:now-1000,expiresAtMs:now+60_000};
 const enginePayload={...base,version:FAMILY_PILOT_ENGINE_PROOF_V1,issuer:trust.engine.issuer,keyId:trust.engine.keyId,
  engineCommit:trust.engineCommit,engineVersion:trust.engineVersion,nativeSourceHash:'c'.repeat(64),preparedSourceHash:sha256(bytes)};
 const resign=(engineChanges:Record<string,unknown>={},releaseChanges:Record<string,unknown>={},useWrongSigner=false)=>{
  const ep={...enginePayload,...engineChanges};
  const engineProof={payload:ep,signature:sign(null,Buffer.from(FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1+familyPilotProofDigestV1(ep)),
   useWrongSigner?other.privateKey:engine.privateKey).toString('base64url')};
  const payload={...base,version:FAMILY_PILOT_RELEASE_PROOF_V1,issuer:trust.release.issuer,keyId:trust.release.keyId,
   engineProofHash:familyPilotProofDigestV1({payloadDigest:familyPilotProofDigestV1(ep),signature:engineProof.signature}),
   amountKrw:0,maxRecipients:1,maySell:false,mayPublish:false,...releaseChanges};
  const releaseProof={payload,signature:sign(null,Buffer.from(FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1+familyPilotProofDigestV1(payload)),
   release.privateKey).toString('base64url')};
  return {engineProof,releaseProof};
 };
 const request={trust,lease,nowMs:now,preparedSourceBytes:bytes,...resign()};
 return {request,resign,now};
}
describe('family-only production source acceptance',()=>{
 it('verifies two separately signed authorizations for one job and exact source bytes',()=>{
  const {request}=fixture();
  const result=verifyFamilyPilotPreparedSourceV1(request);
  expect(result).toEqual({bindingHash:familyPilotProofDigestV1(request.lease),preparedSourceHash:sha256(request.preparedSourceBytes),
   nativeSourceHash:'c'.repeat(64),expiresAtMs:request.releaseProof.payload.expiresAtMs,amountKrw:0});
 });
 it('rejects all replay bindings, rewritten body, engine drift, and sandbox proof laundering',()=>{
  const {request,resign}=fixture();
  for(const patch of [{subjectId:randomUUID()},{readingId:randomUUID()},{attemptId:randomUUID()},
   {birthRevisionId:randomUUID()},{productId:'business.base' as const},{sourceRequestHash:'d'.repeat(64)}]){
   expect(verifyFamilyPilotPreparedSourceV1({...request,lease:{...request.lease,...patch}})).toBeNull();
  }
  expect(verifyFamilyPilotPreparedSourceV1({...request,preparedSourceBytes:Buffer.from('rewritten')})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,preparedSourceBytes:Buffer.alloc(FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1+1)})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,...resign({engineCommit:'d'.repeat(40)})})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,...resign({engineVersion:'unknown'})})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,...resign({version:'myeongha-expert-v11-service-delivery-v3',authority:'isolated_test_only'})})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,...resign({}, {}, true)})).toBeNull();
 });
 it('rejects commercial, multiple-recipient, unpinned, forged or stale releases',()=>{
  const {request,resign,now}=fixture();
  for(const patch of [{amountKrw:1},{maySell:true},{mayPublish:true},{maxRecipients:2},{releaseRef:'other'},
    {engineProofHash:'d'.repeat(64)},{expiresAtMs:now+61_000},{issuedAtMs:now-1001},{
    issuedAtMs:now+31_000,expiresAtMs:now+45_000}]){
   expect(verifyFamilyPilotPreparedSourceV1({...request,...resign({},patch)})).toBeNull();
  }
  expect(verifyFamilyPilotPreparedSourceV1({...request,nowMs:now+60_000})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,releaseProof:null})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,releaseProof:{...request.releaseProof,signature:request.engineProof.signature}})).toBeNull();
  expect(verifyFamilyPilotPreparedSourceV1({...request,trust:{...request.trust,release:{...request.trust.release,
   verificationKey:request.trust.engine.verificationKey}}})).toBeNull();
 });
});
