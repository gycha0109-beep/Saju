import {createHash,generateKeyPairSync,randomUUID,sign,verify} from 'node:crypto';
import {describe,expect,it} from 'vitest';
import {
 FAMILY_PILOT_NATIVE_ATTESTATION_V1,FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1,
 createFamilyPilotEngineProofProducerV1,familyPilotNativeChapterEvidenceDigestV1,
 type FamilyPilotEngineProducerConfigV1,
} from '../src/production/family-pilot-engine-proof-producer-v1.js';
import {
 FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1,FAMILY_PILOT_ENGINE_PROOF_V1,familyPilotProofDigestV1,
 FAMILY_PILOT_RELEASE_PROOF_V1,FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1,verifyFamilyPilotPreparedSourceV1,
 type FamilyPilotExactLeaseV1,
} from '../src/production/family-pilot-prepared-source-proof-v1.js';

function setup(){
 const native=generateKeyPairSync('ed25519'),engine=generateKeyPairSync('ed25519'),release=generateKeyPairSync('ed25519');
 const now=Date.UTC(2026,11,18,13),claimed=new Set<string>();
 let clock=now,reserves=0;
 const config:FamilyPilotEngineProducerConfigV1={audience:'private-issuer',releaseRef:'family-1',
  engineCommit:'b'.repeat(40),engineVersion:'expert-v11-product-integration.1',
  engine:{issuer:'saju-engine',keyId:'engine-key',signingKey:engine.privateKey},
  native:{issuer:'saju-native-production',keyId:'native-key',verificationKey:native.publicKey},
  appReleaseVerificationKey:release.publicKey,nowMs:()=>clock,
  async reserveProof({lease}){reserves++;if(claimed.has(lease.attemptId))return false;claimed.add(lease.attemptId);return true;}
 };
 const lease:FamilyPilotExactLeaseV1={subjectId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),
  birthRevisionId:randomUUID(),productId:'wealth.base',sourceRequestHash:'a'.repeat(64)};
 const chapterProvenance=['wealth.acquire','wealth.accumulate','wealth.manage','wealth.invest']
   .map((chapterId,n)=>({chapterId,nativeEvidenceHash:String(n).repeat(64)}));
 const bytes=Buffer.from('synthetic writer fixture with no customer input');
 const signNative=(change:Record<string,unknown>={},wrongKey=false)=>{
  const payload={version:FAMILY_PILOT_NATIVE_ATTESTATION_V1,purpose:'owner-only-zero-krw-pilot',
   authority:'production-reviewed-native-graph',issuer:config.native.issuer,keyId:config.native.keyId,
   audience:config.audience,releaseRef:config.releaseRef,engineCommit:config.engineCommit,engineVersion:config.engineVersion,
   bindingHash:familyPilotProofDigestV1(lease),preparedSourceHash:createHash('sha256').update(bytes).digest('hex'),
   nativeSourceHash:'d'.repeat(64),chapterEvidenceHash:familyPilotNativeChapterEvidenceDigestV1(lease.productId,chapterProvenance),
   issuedAtMs:now-1000,expiresAtMs:now+60_000,...change};
  return {payload,signature:sign(null,Buffer.from(FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1+familyPilotProofDigestV1(payload)),
    wrongKey?release.privateKey:native.privateKey).toString('base64url')};
 };
 const input={lease,preparedSourceBytes:bytes,chapterProvenance,productionNativeAttestation:signNative()};
 return {config,input,signNative,now,readReserveCount:()=>reserves,setClock:(n:number)=>{clock=n;},engine,release};
}

describe('family-pilot production engine proof producer guard',()=>{
 it('signs an immutable exact approved native scope after reserving its one attempt',async()=>{
  const h=setup(),producer=createFamilyPilotEngineProofProducerV1(h.config);
  const [ok,replay]=await Promise.all([producer(h.input),producer(h.input)]);
  expect(ok?.payload.version).toBe(FAMILY_PILOT_ENGINE_PROOF_V1);
  expect(ok?.payload.nativeSourceHash).toBe('d'.repeat(64));
  expect(ok?.payload.preparedSourceHash).toBe(createHash('sha256').update(h.input.preparedSourceBytes).digest('hex'));
  expect(ok&&verify(null,Buffer.from(FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1+familyPilotProofDigestV1(ok.payload)),
     h.engine.publicKey,Buffer.from(ok.signature,'base64url'))).toBe(true);
  expect(replay).toBeNull();
  if(!ok)throw Error('expected signed engine proof');
  const p=ok.payload;
  const release={version:FAMILY_PILOT_RELEASE_PROOF_V1,purpose:p.purpose,issuer:'myeongha-release',keyId:'myeongha-release-1',
   audience:p.audience,releaseRef:p.releaseRef,issuedAtMs:h.now,expiresAtMs:p.expiresAtMs,
   bindingHash:p.bindingHash,engineProofHash:familyPilotProofDigestV1({payloadDigest:familyPilotProofDigestV1(p),signature:ok.signature}),
   amountKrw:0,maxRecipients:1,maySell:false,mayPublish:false};
  const releaseProof={payload:release,signature:sign(null,Buffer.from(FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1+
   familyPilotProofDigestV1(release)),h.release.privateKey).toString('base64url')};
  expect(verifyFamilyPilotPreparedSourceV1({trust:{audience:p.audience,releaseRef:p.releaseRef,engineCommit:p.engineCommit,
   engineVersion:p.engineVersion,engine:{issuer:p.issuer,keyId:p.keyId,verificationKey:h.engine.publicKey},
   release:{issuer:release.issuer,keyId:release.keyId,verificationKey:h.release.publicKey}},
   lease:h.input.lease,preparedSourceBytes:h.input.preparedSourceBytes,nowMs:h.now,engineProof:ok,releaseProof})?.amountKrw).toBe(0);
 });
 it('rejects tampered body/chapters/identity and isolated or wrong issuer before claiming',async()=>{
  const h=setup(),producer=createFamilyPilotEngineProofProducerV1(h.config);
  const {input}=h;
  for(const attempt of [
   {...input,preparedSourceBytes:Buffer.from('changed')},
   {...input,chapterProvenance:input.chapterProvenance.slice(1)},
   {...input,chapterProvenance:[...input.chapterProvenance].reverse()},
   {...input,chapterProvenance:input.chapterProvenance.map((c,i)=>i===0?{...c,nativeEvidenceHash:'e'.repeat(64)}:c)},
   {...input,lease:{...input.lease,attemptId:randomUUID()}},
   {...input,productionNativeAttestation:h.signNative({authority:'isolated_test_only'})},
   {...input,productionNativeAttestation:h.signNative({engineCommit:'e'.repeat(40)})},
   {...input,productionNativeAttestation:h.signNative({releaseRef:'other'})},
   {...input,productionNativeAttestation:h.signNative({},true)},
   {...input,productionNativeAttestation:h.signNative({expiresAtMs:h.now-1})},
  ])expect(await producer(attempt)).toBeNull();
  expect(h.readReserveCount()).toBe(0);
 });
 it('holds if the trust roles overlap or the approval has expired after reserving',async()=>{
  const h=setup();
  expect(()=>createFamilyPilotEngineProofProducerV1({...h.config,appReleaseVerificationKey:h.engine.publicKey}))
   .toThrow('FAMILY_PILOT_PRODUCER_CONFIG');
  const producer=createFamilyPilotEngineProofProducerV1({...h.config,reserveProof:async()=>{h.setClock(h.now+65_000);return true;}});
  expect(await producer(h.input)).toBeNull();
 });
});
