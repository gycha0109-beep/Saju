import {createHash,createPublicKey,sign} from 'node:crypto';
import {engineCommit,engineVersion,loadPinnedProjection} from '../family-pilot-private-source.mjs';
import {admitFamilyPilotNativeRequestV1} from '../../dist/production/family-pilot-native-request-v1.js';
import {FAMILY_PILOT_NATIVE_ATTESTATION_V1 as version,FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1 as domain} from '../../dist/production/family-pilot-engine-proof-producer-v1.js';
import {familyPilotProofDigestV1 as digest} from '../../dist/production/family-pilot-prepared-source-proof-v1.js';
import {createFamilyPilotReleaseAuthorizerV1} from '../../dist/production/family-pilot-release-authorizer-v1.js';
import {requireSafe} from './database.mjs';

export async function nativeSigner({trust,native,key,readAuthorizedBirth,product}){
 requireSafe(key.asymmetricKeyType==='ed25519'&&createPublicKey(key).equals(native.verificationKey)&&
  !native.verificationKey.equals(trust.engine.verificationKey)&&!native.verificationKey.equals(trust.release.verificationKey)&&
  trust.engineCommit===engineCommit&&trust.engineVersion===engineVersion);
 const reconstruct=await loadPinnedProjection();
 return async bytes=>{
  const q=await admitFamilyPilotNativeRequestV1({bytes,nowMs:Date.now(),readAuthorizedBirth});
  requireSafe(q&&q.lease.productId===product);
  const {preparedSourceBytes,nativeSourceHash,chapterEvidenceHash}=reconstruct(q);
  requireSafe(await readAuthorizedBirth(q.lease));
  const issuedAtMs=Date.now();
  const payload={version,authority:'production-reviewed-native-graph',purpose:'owner-only-zero-krw-pilot',
   issuer:native.issuer,keyId:native.keyId,audience:trust.audience,releaseRef:trust.releaseRef,
   engineCommit,engineVersion,bindingHash:digest(q.lease),nativeSourceHash,chapterEvidenceHash,
   preparedSourceHash:createHash('sha256').update(preparedSourceBytes).digest('hex'),
   issuedAtMs,expiresAtMs:issuedAtMs+120000};
  return {payload,signature:sign(null,Buffer.from(domain+digest(payload)),key).toString('base64url')};
 };
}
export function releaseSigner({trust,key,consumeApprovedGrant,product}){
 const approve=createFamilyPilotReleaseAuthorizerV1({trust,releaseSigningKey:key,consumeApprovedGrant});
 return async bytes=>{
  const {lease,engineProof,preparedSourceBase64:b}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  requireSafe(lease.productId===product&&typeof b==='string');
  const preparedSourceBytes=Buffer.from(b,'base64');
  requireSafe(preparedSourceBytes.toString('base64')===b);
  return approve({lease,engineProof,preparedSourceBytes});
 };
}
export const releaseBody=({lease,engineProof,preparedSourceBytes})=>Buffer.from(JSON.stringify({
 lease,engineProof,preparedSourceBase64:Buffer.from(preparedSourceBytes).toString('base64')
}));
