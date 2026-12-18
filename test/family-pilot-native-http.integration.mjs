import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID,generateKeyPairSync} from 'node:crypto';
import {once} from 'node:events';
import {localTestServer,productionServer,engineCommit,engineVersion} from '../scripts/family-pilot-private-source.mjs';
if(process.env.K_SERVICE||process.env.CLOUD_RUN_JOB||process.env.NODE_ENV==='production')throw Error('LOCAL_ONLY');
process.chdir(new URL('../../myeongha-pilot-3460/',import.meta.url).pathname.replace(/^\/([A-Z]:)/i,'$1'));
for(const productId of ['romance.base','wealth.base','business.base'])test(productId,async()=>{
 const pair=()=>generateKeyPairSync('ed25519'),native=pair(),engine=pair(),release=pair();
 const common={engineCommit,engineVersion,audience:'local-only',releaseRef:'synthetic'};
 const trust={...common,engine:{issuer:'test-engine',keyId:'e',verificationKey:engine.publicKey},
 release:{issuer:'test-release',keyId:'r',verificationKey:release.publicKey}};
 const birth={calendarType:'solar',birthDate:'1990-01-01',timeKnown:true,birthTime:'12:00:00',isLeapMonth:null,sex:'male'};
 let proofs=0,releases=0;
 const config={...common,engine:{issuer:'test-engine',keyId:'e',signingKey:engine.privateKey},
 native:{issuer:'test-native',keyId:'n',verificationKey:native.publicKey},appReleaseVerificationKey:release.publicKey,
 };
 const ports={config,trust,verifyIssuer:async r=>r.headers.get('x-local')==='yes'};
 assert.throws(()=>productionServer(ports),/UNAPPROVED/);
 const lease={subjectId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),birthRevisionId:randomUUID(),productId};
 const {fixture}=await import('../scripts/pilot-runtime/fixture.mjs');
 const {database}=await import('../scripts/pilot-runtime/database.mjs');
 const {nativeSigner,releaseSigner,releaseBody}=await import('../scripts/pilot-runtime/signers.mjs');
 const db=await fixture(lease),sql=database(db);
 const stamp=await nativeSigner({trust,native:config.native,key:native.privateKey,readAuthorizedBirth:sql.readAuthorizedBirth,product:productId});
 const authorize=releaseSigner({trust,key:release.privateKey,consumeApprovedGrant:sql.consumeApprovedGrant,product:productId});
 ports.readAuthorizedBirth=sql.readAuthorizedBirth;
 ports.reserveBuild=sql.reserveBuild;
 ports.attest=(_,bytes)=>stamp(bytes);
 config.reserveProof=async input=>{proofs++;return sql.reserveProof(input)};
 ports.approveOneRelease=async input=>{releases++;return authorize(releaseBody(input))};
 const server=await localTestServer(ports);
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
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
 }finally{server.close();await db.close()}
});
