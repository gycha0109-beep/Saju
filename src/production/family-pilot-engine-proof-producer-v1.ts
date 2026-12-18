import { createHash, createPublicKey, sign, verify, type KeyObject } from 'node:crypto';
import {
 FAMILY_PILOT_ENGINE_PROOF_V1, FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1,
 FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1, familyPilotProofDigestV1, type FamilyPilotExactLeaseV1,
} from './family-pilot-prepared-source-proof-v1.js';

/** This attestation must come from a separately reviewed production native
 * producer, after deterministic comparison with the pinned engine graph.
 * It is not emitted by the isolated V3 payload or synthetic probe. */
export const FAMILY_PILOT_NATIVE_ATTESTATION_V1='saju-family-pilot-native-production-attestation-v1' as const;
export const FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1='myeongha/saju/family-pilot/native-production-attestation/v1\0';
const PURPOSE='owner-only-zero-krw-pilot' as const;
const CHAPTERS={
 'wealth.base':['wealth.acquire','wealth.accumulate','wealth.manage','wealth.invest'],
 'business.base':['business.aptitude','business.start','business.manage','business.partner','business.expand'],
 'romance.base':['romance.new','romance.develop'],
} as const;
const token=/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/u;
const hex=/^[a-f0-9]{64}$/u;
const revision=/^[a-f0-9]{40}$/u;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/u;
const validSig=/^[A-Za-z0-9_-]{86}$/u;
const maxLifetime=10*60*1000;
const rawDigest=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const record=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const matches=(x:unknown,re:RegExp):x is string=>typeof x==='string'&&re.test(x);
const exact=(x:Record<string,unknown>,fields:readonly string[])=>Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const edPublic=(k:KeyObject)=>k.type==='public'&&k.asymmetricKeyType==='ed25519';
const edPrivate=(k:KeyObject)=>k.type==='private'&&k.asymmetricKeyType==='ed25519';
const attestationFields=['version','purpose','authority','issuer','audience','keyId','releaseRef','engineCommit','engineVersion',
 'bindingHash','preparedSourceHash','nativeSourceHash','chapterEvidenceHash','issuedAtMs','expiresAtMs'] as const;
type Product=FamilyPilotExactLeaseV1['productId'];
export type FamilyPilotChapterProvenanceV1=Readonly<{chapterId:string;nativeEvidenceHash:string}>;
export interface FamilyPilotEngineProducerConfigV1{
 readonly audience:string;readonly releaseRef:string;readonly engineCommit:string;readonly engineVersion:string;
 readonly engine:Readonly<{issuer:string;keyId:string;signingKey:KeyObject}>;
 readonly native:Readonly<{issuer:string;keyId:string;verificationKey:KeyObject}>;
 readonly appReleaseVerificationKey:KeyObject;
 /** Independent persistence transaction: matches an active unrevoked lease
  * plus expected account/revision/product/request; inserts one proof reservation
  * uniquely by attempt. A consumed or ambiguous reservation never re-signs. */
 reserveProof(input:Readonly<{lease:FamilyPilotExactLeaseV1;bindingHash:string;preparedSourceHash:string;nativeSourceHash:string;expiresAtMs:number}>):Promise<boolean>;
 nowMs?:()=>number;
}

/** Deterministic flat encoding of ordered chapter IDs with native evidence
 * digests. A chapter may share evidence with other chapters but never vanish
 * from the requested product. This only hashes a manifest; it grants nothing. */
export function familyPilotNativeChapterEvidenceDigestV1(product:Product,rows:readonly FamilyPilotChapterProvenanceV1[]):string|null{
 const expected=Object.hasOwn(CHAPTERS,product)?CHAPTERS[product]:null;
 if(!expected||!Array.isArray(rows)||rows.length!==expected.length)return null;
 const flat:Record<string,string>={product};
 for(let i=0;i<expected.length;i++){
  const r:unknown=rows[i];
  if(!record(r)||!exact(r,['chapterId','nativeEvidenceHash'])||r.chapterId!==expected[i]||!matches(r.nativeEvidenceHash,hex))return null;
  flat['chapter_'+i]=r.chapterId as string;
  flat['native_'+i]=r.nativeEvidenceHash;
 }
 return familyPilotProofDigestV1(flat);
}

export function createFamilyPilotEngineProofProducerV1(config:FamilyPilotEngineProducerConfigV1){
 const {audience,releaseRef,engineCommit,engineVersion,engine,native,appReleaseVerificationKey,reserveProof}=config;
 const now=config.nowMs??Date.now;
 const {issuer,keyId,signingKey}=engine;
 const {issuer:nativeIssuer,keyId:nativeKeyId,verificationKey:nativeKey}=native;
 if(![audience,releaseRef,engineVersion,issuer,keyId,nativeIssuer,nativeKeyId].every(x=>matches(x,token))||
    !matches(engineCommit,revision)||issuer===nativeIssuer||keyId===nativeKeyId||typeof reserveProof!=='function'||
    !edPrivate(signingKey)||!edPublic(nativeKey)||!edPublic(appReleaseVerificationKey)||
    nativeKey.equals(appReleaseVerificationKey)||createPublicKey(signingKey).equals(nativeKey)||
    createPublicKey(signingKey).equals(appReleaseVerificationKey))throw new TypeError('FAMILY_PILOT_PRODUCER_CONFIG');

 return async function produce(input:Readonly<{
  lease:FamilyPilotExactLeaseV1;preparedSourceBytes:Uint8Array;
  chapterProvenance:readonly FamilyPilotChapterProvenanceV1[];productionNativeAttestation:unknown;
 }>){
  // Snapshot the exact bound values and bytes before any await. Neither native
  // source bytes nor a signing key are sent to the reservation or audit log.
  const {subjectId,readingId,attemptId,birthRevisionId,productId,sourceRequestHash}=input.lease;
  const lease=Object.freeze({subjectId,readingId,attemptId,birthRevisionId,productId,sourceRequestHash});
  const raw=input.preparedSourceBytes;
  if(![subjectId,readingId,attemptId,birthRevisionId].every(x=>matches(x,uuid))||
     !matches(sourceRequestHash,hex)||!(raw instanceof Uint8Array)||!raw.byteLength||
     raw.byteLength>FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1)return null;
  const chapterEvidenceHash=familyPilotNativeChapterEvidenceDigestV1(productId,input.chapterProvenance);
  if(chapterEvidenceHash===null)return null;
  const bindingHash=familyPilotProofDigestV1(lease),preparedSourceHash=rawDigest(Buffer.from(raw));
  const a=input.productionNativeAttestation;
  if(!record(a)||!exact(a,['payload','signature'])||!record(a.payload)||!matches(a.signature,validSig))return null;
  const p=a.payload;
  const stamped=now(),i=p.issuedAtMs,x=p.expiresAtMs;
  if(!exact(p,attestationFields)||p.version!==FAMILY_PILOT_NATIVE_ATTESTATION_V1||
     p.authority!=='production-reviewed-native-graph'||p.purpose!==PURPOSE||
     p.issuer!==nativeIssuer||p.audience!==audience||p.keyId!==nativeKeyId||p.releaseRef!==releaseRef||
     p.engineCommit!==engineCommit||p.engineVersion!==engineVersion||
     p.bindingHash!==bindingHash||p.preparedSourceHash!==preparedSourceHash||p.chapterEvidenceHash!==chapterEvidenceHash||
     !matches(p.nativeSourceHash,hex)||typeof i!=='number'||!Number.isSafeInteger(i)||i<=0||
     typeof x!=='number'||!Number.isSafeInteger(x)||x<=i||x-i>maxLifetime||!Number.isSafeInteger(stamped)||
     stamped<i||stamped>=x)return null;
  const ns=Buffer.from(a.signature,'base64url');
  if(ns.length!==64||ns.toString('base64url')!==a.signature||
     !verify(null,Buffer.from(FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1+familyPilotProofDigestV1(p)),nativeKey,ns))return null;
  const nativeSourceHash=p.nativeSourceHash;
  const expiresAtMs=x;
  // Reserve only after cryptographic, content and lease verification. An error
  // propagates without signing; ambiguous reservation is never retried here.
  if(!await reserveProof(Object.freeze({lease,bindingHash,preparedSourceHash,nativeSourceHash,expiresAtMs})))return null;
  const issuedAtMs=now();
  if(!Number.isSafeInteger(issuedAtMs)||issuedAtMs<stamped||issuedAtMs>=expiresAtMs)return null;
  const payload=Object.freeze({version:FAMILY_PILOT_ENGINE_PROOF_V1,purpose:PURPOSE,
   issuer,audience,keyId,releaseRef,engineCommit,engineVersion,bindingHash,
   nativeSourceHash,preparedSourceHash,issuedAtMs,expiresAtMs});
  const signature=sign(null,Buffer.from(FAMILY_PILOT_ENGINE_SIGNING_DOMAIN_V1+familyPilotProofDigestV1(payload)),signingKey).toString('base64url');
  return Object.freeze({payload,signature});
 };
}
