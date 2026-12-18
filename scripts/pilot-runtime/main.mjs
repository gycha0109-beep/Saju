import {createPrivateKey,createPublicKey,createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {productionServer,assertAuthorities,engineCommit,engineVersion} from '../family-pilot-private-source.mjs';
import {database,connect,requireSafe} from './database.mjs';
import {nativeSigner,releaseSigner,releaseBody} from './signers.mjs';
import {invoke,verifier,signerServer} from './identity.mjs';

async function main(){
 const check=process.argv[2]==='--check';
 requireSafe(check||process.argv[2]==='--serve');
 const root='/var/run/pilot/';
 const policy=JSON.parse(readFileSync(root+'policy/config.json','utf8'));
 const {mode,caller,origin,product,subjectDigest,releaseRef,audience,db}=policy;
 requireSafe(['native','source','release'].includes(mode)&&
  ['wealth.base','business.base','romance.base'].includes(product)&&/^[a-f0-9]{64}$/.test(subjectDigest)&&
  process.env.NODE_ENV==='production'&&process.env.K_SERVICE===policy.service&&!!policy.service&&
  policy.engineCommit===engineCommit&&policy.engineVersion===engineVersion&&
  !['local-only','synthetic'].includes(audience)&&releaseRef!=='synthetic');
 const verifyIssuer=verifier({...caller,audience:origin});
 const read=k=>{
  const {pem,issuer,keyId}=policy[k];
  requireSafe(/^-----BEGIN PUBLIC KEY-----[a-zA-Z0-9+/=\s]+-----END PUBLIC KEY-----\s*$/.test(pem));
  const verificationKey=createPublicKey(pem);
  requireSafe(verificationKey.asymmetricKeyType==='ed25519');
  return {issuer,keyId,verificationKey};
 };
 const engine=read('engine'),release=read('release'),native=read('native');
 for(const group of [[engine.issuer,release.issuer,native.issuer],[engine.keyId,release.keyId,native.keyId]]){
  requireSafe(new Set(group).size===3&&[...group,releaseRef,audience].every(v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(v)));
 }
 const trust={engine,release,engineCommit,engineVersion,releaseRef,audience};
 const key=createPrivateKey(readFileSync(root+'signer/signing.pem'));
 const own=mode==='source'?engine:mode==='release'?release:native;
 requireSafe(key.asymmetricKeyType==='ed25519'&&createPublicKey(key).equals(own.verificationKey));
 assertAuthorities({config:{native},trust});
 if(mode!=='release')process.chdir(fileURLToPath(new URL('../../../myeongha-pilot-3460/',import.meta.url)));
 const pool=await connect(mode,{...db,password:readFileSync(root+'database/password','utf8')});
 try{
  const sql=database(pool);
  function authorized(l){
   requireSafe(l.productId===product&&createHash('sha256').update(l.subjectId).digest('hex')===subjectDigest);
  }
  const readAuthorizedBirth=l=>{authorized(l);return sql.readAuthorizedBirth(l)};
  let server;
  if(mode==='source'){
   const origins=[origin,policy.releaseOrigin,policy.nativeOrigin];
   requireSafe(new Set(origins).size===3&&origins.every(o=>/^https:\/\/[a-z0-9.-]+\.run\.app$/.test(o)));
   const config={engineCommit,engineVersion,audience,releaseRef,native,
    engine:{issuer:engine.issuer,keyId:engine.keyId,signingKey:key},appReleaseVerificationKey:release.verificationKey,
    reserveProof:sql.reserveProof};
   server=await productionServer({config,trust,verifyIssuer,readAuthorizedBirth,reserveBuild:sql.reserveBuild,
    attest:(_,wire)=>invoke(policy.nativeOrigin,'native',wire),
    approveOneRelease:input=>invoke(policy.releaseOrigin,'release',releaseBody(input))});
  }else{
   const sign=mode==='native'?await nativeSigner({trust,native,key,readAuthorizedBirth,product}):
    releaseSigner({trust,key,product,consumeApprovedGrant:input=>{authorized(input.lease);return sql.consumeApprovedGrant(input)}});
   server=signerServer(mode,verifyIssuer,sign);
  }
  if(check){await pool.end();console.log('PILOT_LOCAL_CHECK_OK');return}
  server.listen(Number(process.env.PORT||8080),'0.0.0.0');await once(server,'listening');
  process.once('SIGTERM',()=>server.close(()=>void pool.end()));
 }catch{await pool.end();throw Error('NOT_READY')}
}
main().catch(()=>{console.error('PILOT_NOT_READY');process.exitCode=1});
