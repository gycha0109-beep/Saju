import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {SignJWT} from 'jose';
import {verifier,signerServer} from './identity.mjs';
import {once} from 'node:events';
test('private signer verifies exact Google audience, service account and JWT before signing',async()=>{
 const keys=generateKeyPairSync('rsa',{modulusLength:2048});
 const audience='https://local-only.run.app',subject='123456789012345678901',email='fake@example.iam.gserviceaccount.com';
 const check=verifier({audience,subject,email},keys.publicKey);
 const now=Math.floor(Date.now()/1000);
 const token=(overrides)=>new SignJWT({iss:'https://accounts.google.com',aud:audience,sub:subject,email,email_verified:true,iat:now,exp:now+120,...overrides}).setProtectedHeader({alg:'RS256'}).sign(keys.privateKey);
 let calls=0;
 const server=signerServer('release',check,async()=>{calls++;return {ok:true}});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const send=async jwt=>(await fetch('http://127.0.0.1:'+server.address().port+'/internal/family-pilot/release/v1',{
   method:'POST',headers:{authorization:'Bearer '+jwt,'content-type':'application/json'},body:'{}'})).status;
  for(const bad of [{iss:'untrusted'},{aud:'other'},{sub:'other'},{email:'other'},{email_verified:false},{exp:now-10}])
   assert.equal(await send(await token(bad)),403);
  assert.equal(await send('invalid'),403);
  assert.equal(await send(await token({})),200);
  assert.equal(calls,1);
 }finally{server.close()}
});
