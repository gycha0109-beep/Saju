import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID,generateKeyPairSync,sign} from 'node:crypto';
import {once} from 'node:events';
import {localTestServer,productionServer,engineCommit,engineVersion} from '../scripts/family-pilot-private-source.mjs';
import {createFamilyPilotReleaseAuthorizerV1} from '../dist/production/family-pilot-release-authorizer-v1.js';
import {familyPilotProofDigestV1 as digest} from '../dist/production/family-pilot-prepared-source-proof-v1.js';
import {FAMILY_PILOT_NATIVE_ATTESTATION_V1 as version,FAMILY_PILOT_NATIVE_ATTESTATION_DOMAIN_V1 as domain} from '../dist/production/family-pilot-engine-proof-producer-v1.js';
if(process.env.K_SERVICE||process.env.CLOUD_RUN_JOB||process.env.NODE_ENV==='production')throw Error('LOCAL_ONLY');
process.chdir(new URL('../../myeongha-pilot-3460/',import.meta.url).pathname.replace(/^\/([A-Z]:)/i,'$1'));
for(const productId of ['romance.base','wealth.base','business.base'])test(productId,async()=>{
 const pair=()=>generateKeyPairSync('ed25519'),native=pair(),engine=pair(),release=pair();
 const common={engineCommit,engineVersion,audience:'local-only',releaseRef:'synthetic'};
 const trust={...common,engine:{issuer:'test-engine',keyId:'e',verificationKey:engine.publicKey},
 release:{issuer:'test-release',keyId:'r',verificationKey:release.publicKey}};
 const birth={calendarType:'solar',birthDate:'1990-01-01',timeKnown:true,birthTime:'12:00:00',isLeapMonth:null,sex:'male'};
 let builds=0,proofs=0,releases=0;
 const config={...common,engine:{issuer:'test-engine',keyId:'e',signingKey:engine.privateKey},
 native:{issuer:'test-native',keyId:'n',verificationKey:native.publicKey},appReleaseVerificationKey:release.publicKey,
 reserveProof:async()=>++proofs===1};
 const ports={config,trust,readAuthorizedBirth:async()=>birth,verifyIssuer:async r=>r.headers.get('x-local')==='yes',
 reserveBuild:async()=>++builds===1,
 attest:async({editorialCommit,...hashes})=>{
  const payload={...common,...hashes,version,purpose:'owner-only-zero-krw-pilot',authority:'production-reviewed-native-graph',
  issuer:'test-native',keyId:'n',issuedAtMs:Date.now(),expiresAtMs:Date.now()+60000};
  return {payload,signature:sign(null,Buffer.from(domain+digest(payload)),native.privateKey).toString('base64url')};
 },
 approveOneRelease:createFamilyPilotReleaseAuthorizerV1({trust,releaseSigningKey:release.privateKey,
 consumeApprovedGrant:async()=>++releases===1?{expiresAtMs:Date.now()+30000}:null})};
 assert.throws(()=>productionServer(ports),/UNAPPROVED/);
 const server=await localTestServer(ports);
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
 const lease={subjectId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),birthRevisionId:randomUUID(),productId};
 let wire;
 const post=(auth,b=birth)=>{
 const now=new Date(),date=new Date(+now+9*3600000);
 return fetch('http://127.0.0.1:'+server.address().port+'/internal/family-pilot/source/v1',{method:'POST',
 headers:{'content-type':'application/json','x-local':auth},body:wire=JSON.stringify({version:'family-pilot-source-request-v1',
 lease,birth:b,referenceAt:now.toISOString(),period:{startMonth:{year:date.getUTCFullYear(),month:date.getUTCMonth()+1},monthCount:12}})})};
 assert.equal((await post('no')).status,401);
 assert.equal((await post('yes',{...birth,sex:'female'})).status,404);
 const reply=await post('yes');assert.equal(reply.status,200);
 const result=await reply.json();
 const {verifyFamilyPilotPreparedSourceV1:verify}=await import('../dist/pilot-verifier.mjs');
 const sourceRequestHash=createHash('sha256').update(wire).digest('hex');
 const validation={...result,trust,lease:{...lease,sourceRequestHash},nowMs:Date.now(),
  preparedSourceBytes:Buffer.from(result.preparedSourceBase64,'base64')};
 assert.equal(verify(validation)?.amountKrw,0);
 assert.equal(verify({...validation,preparedSourceBytes:Buffer.from('changed')}),null);
 assert.equal(JSON.parse(Buffer.from(result.preparedSourceBase64,'base64')).productId,productId);
 assert.equal((await post('yes')).status,409);
 assert.equal(proofs,1);assert.equal(releases,1);
 }finally{server.close()}
});
