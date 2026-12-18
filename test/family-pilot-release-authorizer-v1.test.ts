import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,createHash,sign} from 'node:crypto';
import {createFamilyPilotReleaseAuthorizerV1} from '../src/production/family-pilot-release-authorizer-v1.js';
import {FAMILY_PILOT_ENGINE_PROOF_V1,FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1,
 verifyFamilyPilotPreparedSourceV1,familyPilotProofDigestV1 as digest} from '../src/production/family-pilot-prepared-source-proof-v1.js';
function harness(){
 const engine=generateKeyPairSync('ed25519'),release=generateKeyPairSync('ed25519');
 const trust={audience:'myeongha',releaseRef:'one',engineVersion:'v1',engineCommit:'c'.repeat(40),
   engine:{issuer:'engine',keyId:'e',verificationKey:engine.publicKey},release:{issuer:'release',keyId:'r',verificationKey:release.publicKey}};
 const u=(i:number)=>'827563ce-5b8b-410c-8466-a38468086b2'+i;
 const lease={subjectId:u(1),readingId:u(2),attemptId:u(3),birthRevisionId:u(4),productId:'wealth.base' as const,sourceRequestHash:'e'.repeat(64)};
 const bytes=Buffer.from('canonical source');
 const now=Date.now();
 const payload={version:FAMILY_PILOT_ENGINE_PROOF_V1,purpose:'owner-only-zero-krw-pilot',issuer:'engine',audience:'myeongha',keyId:'e',releaseRef:'one',
 bindingHash:digest(lease),issuedAtMs:now-1000,expiresAtMs:now+30000,engineCommit:trust.engineCommit,engineVersion:'v1',
 nativeSourceHash:'f'.repeat(64),preparedSourceHash:createHash('sha256').update(bytes).digest('hex')};
 const engineProof={payload,signature:sign(null,Buffer.from(FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1+digest(payload)),engine.privateKey).toString('base64url')};
 let n=now, calls=0, permit=true;
 const releaseOp=createFamilyPilotReleaseAuthorizerV1({trust,releaseSigningKey:release.privateKey,nowMs:()=>n,consumeApprovedGrant:async arg=>{
  assert.equal(arg.lease.subjectId,lease.subjectId);calls++;
  if(!permit)return null;permit=false;return {expiresAtMs:now+5000};
 }});
 return {trust,lease,preparedSourceBytes:bytes,engineProof,releaseOp,get calls(){return calls;},now,setTime:(v:number)=>{n=v},revoke:()=>{permit=false}};
}
test('produces a verified one-member 0-KRW release at most once under a concurrent retry',async()=>{
 const x=harness(), releases=(await Promise.all([x.releaseOp(x),x.releaseOp(x)])).filter(Boolean);
 assert.equal(releases.length,1);assert.equal(releases[0]?.payload.expiresAtMs,x.now+5000);
 assert.equal(verifyFamilyPilotPreparedSourceV1({...x,nowMs:x.now,releaseProof:releases[0]})?.amountKrw,0);
});
test('rejects changed source, product, member, fake signature and expiry before consuming approval',async()=>{
 const x=harness();
 for(const y of [{preparedSourceBytes:Buffer.from('changed')},{lease:{...x.lease,productId:'business.base' as const}},
 {lease:{...x.lease,subjectId:x.lease.readingId}},{engineProof:{...x.engineProof,signature:'x'.repeat(86)}}])
 assert.equal(await x.releaseOp({...x,...y}),null);
 x.setTime(x.now+31000);assert.equal(await x.releaseOp(x),null);assert.equal(x.calls,0);
});
test('never releases against a revoked or absent permit',async()=>{
 const x=harness();x.revoke();assert.equal(await x.releaseOp(x),null);assert.equal(x.calls,1);
});
