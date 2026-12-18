import {createHash,createPublicKey,sign,verify,type KeyObject} from 'node:crypto';
import {FAMILY_PILOT_ENGINE_PROOF_V1,FAMILY_PILOT_RELEASE_PROOF_V1,
 FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1,FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1,
 FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1,familyPilotProofDigestV1,
 type FamilyPilotExactLeaseV1,type FamilyPilotSourceTrustV1} from './family-pilot-prepared-source-proof-v1.js';
const purpose='owner-only-zero-krw-pilot';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/u;
const HASH=/^[a-f0-9]{64}$/u;
const token=/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/u;
const products=['wealth.base','business.base','romance.base'];
const keys=['version','purpose','issuer','audience','keyId','releaseRef','bindingHash','issuedAtMs','expiresAtMs','engineCommit','engineVersion','nativeSourceHash','preparedSourceHash'];
const obj=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const matches=(x:unknown,r:RegExp):x is string=>typeof x==='string'&&r.test(x);
const exact=(x:Record<string,unknown>,k:readonly string[])=>Object.keys(x).length===k.length&&k.every(i=>Object.hasOwn(x,i));

/** Run under a release-only identity. The store must atomically match a pre-approved
 * single-member grant to an active lease (owner/product/revision/request), check
 * revocation/expiry and consume that grant once. No mutable browser input qualifies. */
export function createFamilyPilotReleaseAuthorizerV1(input:Readonly<{
 trust:FamilyPilotSourceTrustV1;releaseSigningKey:KeyObject;nowMs?:()=>number;
 consumeApprovedGrant(arg:Readonly<{lease:FamilyPilotExactLeaseV1;releaseRef:string;
  bindingHash:string;engineProofHash:string;proofExpiresAtMs:number;nowMs:number}>):Promise<Readonly<{expiresAtMs:number}>|null>;
}>){
 const t=input.trust,k=input.releaseSigningKey,now=input.nowMs??Date.now;
 if(k.type!=='private'||k.asymmetricKeyType!=='ed25519'||!createPublicKey(k).equals(t.release.verificationKey)||
    t.engine.verificationKey.type!=='public'||t.engine.verificationKey.asymmetricKeyType!=='ed25519'||
    t.engine.verificationKey.equals(t.release.verificationKey)||t.engine.keyId===t.release.keyId||t.engine.issuer===t.release.issuer||
    ![t.audience,t.releaseRef,t.engineVersion,t.engine.keyId,t.engine.issuer,t.release.keyId,t.release.issuer].every(v=>matches(v,token))||
    !matches(t.engineCommit,/^[a-f0-9]{40}$/u)||typeof input.consumeApprovedGrant!=='function')throw Error('PILOT_RELEASE_CONFIG');
 return async (a:Readonly<{lease:FamilyPilotExactLeaseV1;preparedSourceBytes:Uint8Array;engineProof:unknown}>)=>{
  const {subjectId,readingId,attemptId,birthRevisionId,productId,sourceRequestHash}=a.lease;
  if(![subjectId,readingId,attemptId,birthRevisionId].every(x=>matches(x,UUID))||
     !products.includes(productId)||!matches(sourceRequestHash,HASH))return null;
  const bytes=a.preparedSourceBytes;
  if(!(bytes instanceof Uint8Array)||!bytes.byteLength||bytes.byteLength>FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1)return null;
  const preparedHash=createHash('sha256').update(bytes).digest('hex');
  const lease=Object.freeze({subjectId,readingId,attemptId,birthRevisionId,productId,sourceRequestHash});
  const bindingHash=familyPilotProofDigestV1(lease);
  const raw=a.engineProof;
  if(!obj(raw)||!exact(raw,['payload','signature'])||!obj(raw.payload)||!exact(raw.payload,keys)||
     !matches(raw.signature,/^[A-Za-z0-9_-]{86}$/u))return null;
  const p=raw.payload,s=raw.signature,n=now(),i=p.issuedAtMs,e=p.expiresAtMs;
  if(p.version!==FAMILY_PILOT_ENGINE_PROOF_V1||p.purpose!==purpose||p.issuer!==t.engine.issuer||
     p.audience!==t.audience||p.keyId!==t.engine.keyId||p.releaseRef!==t.releaseRef||p.bindingHash!==bindingHash||
     p.engineCommit!==t.engineCommit||p.engineVersion!==t.engineVersion||
     p.preparedSourceHash!==preparedHash||!matches(p.nativeSourceHash,HASH)||
     !Number.isSafeInteger(n)||typeof i!=='number'||!Number.isSafeInteger(i)||i<=0||i>n||
     typeof e!=='number'||!Number.isSafeInteger(e)||n>=e||e<=i||e-i>600000)return null;
  const sig=Buffer.from(s,'base64url'),payloadDigest=familyPilotProofDigestV1(p);
  if(sig.length!==64||sig.toString('base64url')!==s||
     !verify(null,Buffer.from(FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1+payloadDigest),t.engine.verificationKey,sig))return null;
  const engineProofHash=familyPilotProofDigestV1({payloadDigest,signature:s});
  const grant=await input.consumeApprovedGrant(Object.freeze({lease,releaseRef:t.releaseRef,bindingHash,engineProofHash,proofExpiresAtMs:e,nowMs:n}));
  const issuedAtMs=now();
  if(!grant||!Number.isSafeInteger(grant.expiresAtMs)||!Number.isSafeInteger(issuedAtMs)||issuedAtMs<n)return null;
  const expiresAtMs=Math.min(grant.expiresAtMs,e);
  if(issuedAtMs>=expiresAtMs)return null;
  const payload=Object.freeze({version:FAMILY_PILOT_RELEASE_PROOF_V1,purpose,issuer:t.release.issuer,
   audience:t.audience,keyId:t.release.keyId,releaseRef:t.releaseRef,bindingHash,engineProofHash,
   issuedAtMs,expiresAtMs,amountKrw:0,maxRecipients:1,maySell:false,mayPublish:false});
  const signature=sign(null,Buffer.from(FAMILY_PILOT_RELEASE_SIGNING_DOMAIN_V1+familyPilotProofDigestV1(payload)),k).toString('base64url');
  return Object.freeze({payload,signature});
 };
}
