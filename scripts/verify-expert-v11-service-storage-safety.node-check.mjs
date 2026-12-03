import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {mkdtempSync,rmSync,existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import process from 'node:process';
import {Buffer} from 'node:buffer';
import {URL} from 'node:url';
import {SERVICE_REQUEST_VERSION,authorizeServiceRequest,generateStoredServiceDelivery,openStoredServiceArchive,openStoredServiceDelivery,openServiceDeliveryReader,openVerifiedServiceDelivery,verifyServiceArchive,readServiceField} from './expert-v11-service-delivery-v3.mjs';
const engine=generateKeyPairSync('ed25519'),authority=generateKeyPairSync('ed25519');
const trust={mode:'isolated_test_only',issuer:'engine-test',audience:'service-test',keyId:'delivery-test',requestAuthorityId:'service-request-test',requestKeyId:'request-key-test',engineCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),engineVersion:'expert-v11-product-integration.1',verificationKey:engine.publicKey,requestVerificationKey:authority.publicKey};
function fixture(day=14){
 const q={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:'request-'+randomUUID(),attemptId:'attempt-'+randomUUID(),requesterRef:'member-'+randomUUID(),referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:2026,month:12},monthCount:1},subject:{personRef:'fixture-a',birthRevisionId:'fixture-revision',birth:{calendarType:'solar',date:{year:1992,month:7,day},time:{known:false},sexForTraditionalCalculation:'unspecified'}},domains:['wealth'],chapters:['wealth.invest']};
 const a=authorizeServiceRequest(q,trust,authority.privateKey);let reserved=false;
 return {q,a,reserve:()=>{if(reserved)return false;reserved=true;return true}};
}
function withDir(t){const root=mkdtempSync(join(tmpdir(),'expert-final-fault-'));t.after(()=>{rmSync(root,{recursive:true,force:true,maxRetries:3,retryDelay:100});assert(!existsSync(root))});return root}
test('ENOSPC and partial write fail closed, never expose a receipt; retry is not implicit',async t=>{
 for(const code of ['ENOSPC','EIO']){
  const root=withDir(t),dir=join(root,'delivery'),{q,a,reserve}=fixture(),original=fs.writeFileSync;
  fs.writeFileSync=function(file,data,options){if(String(file).endsWith('part-0.gz')){original.call(fs,file,Buffer.from('partial'),options);throw Object.assign(Error(code),{code})}return original.call(fs,file,data,options)};
  syncBuiltinESMExports();
  try{await assert.rejects(generateStoredServiceDelivery(q,trust,a,engine.privateKey,reserve,dir),{code})}
  finally{fs.writeFileSync=original;syncBuiltinESMExports()}
  assert(existsSync(join(dir,'archive','part-0.gz')));
  assert(!existsSync(join(dir,'receipt.json')));
  assert.throws(()=>openStoredServiceDelivery(dir));
  assert.throws(()=>openStoredServiceArchive(dir));
  await assert.rejects(generateStoredServiceDelivery(q,trust,a,engine.privateKey,reserve,dir),/ATTEMPT_REPLAY/);
 }
});
test('terminated process leaves unsealed files that cannot be replayed; owner removes orphan',t=>{
 const root=withDir(t),dir=join(root,'delivery');mkdirSync(dir);
 const moduleUrl=new URL('./expert-v11-service-storage.mjs',import.meta.url).href;
 const result=spawnSync(process.execPath,['--input-type=module','-e','import {encodeStoredArchive} from '+JSON.stringify(moduleUrl)+';encodeStoredArchive({text:"x".repeat(2200000),other:"y"},'+JSON.stringify(join(dir,'archive'))+',stage=>{if(stage==="stored-first-part")process.exit(91)});process.exit(92)'],{encoding:'utf8'});
 assert.equal(result.status,91);assert(existsSync(join(dir,'archive','part-0.gz')));assert(!existsSync(join(dir,'receipt.json')));assert.throws(()=>openStoredServiceDelivery(dir));rmSync(dir,{recursive:true,force:true});assert(!existsSync(dir));
});
test('request-specific directories, wrong receipt, field reference, mixed packet and corrupt archive reject',async t=>{
 const root=withDir(t),x=fixture(),y=fixture(15);const aDir=join(root,'a'),bDir=join(root,'b');
 const first=await generateStoredServiceDelivery(x.q,trust,x.a,engine.privateKey,x.reserve,aDir);
 const second=await generateStoredServiceDelivery(y.q,trust,y.a,engine.privateKey,y.reserve,bDir);
 const {receipt,packets}=first.delivery,other=second.delivery;
 assert.notEqual(receipt.signature,other.receipt.signature);
 assert.throws(()=>openServiceDeliveryReader(receipt,y.q,trust,y.a,h=>packets.get(h)));
 assert(!verifyServiceArchive(receipt,other.packets,second.archive,x.q,trust,x.a));
 const reader=openVerifiedServiceDelivery(receipt,packets,first.archive,x.q,trust,x.a),c=reader.selectChapter('wealth.invest'),ref=c.panel.claimRefs[0]??c.sections.flatMap(s=>s.sourceFields)[0];
 assert(ref);assert.throws(()=>reader.resolve('wealth.invest',{...ref,claimId:'forged-reference'}));
 const fdir=join(root,'field');const field=reader.createStoredFieldDelivery(engine.privateKey,'wealth.invest',ref,fdir);
 assert.throws(()=>readServiceField(field.receipt,h=>field.packets.get(h),other.receipt,y.q,trust,y.a,h=>other.packets.get(h),'wealth.invest',ref));
 const packet=join(aDir,'packets',receipt.payload.directoryRoot+'.json'),saved=readFileSync(packet);rmSync(packet);
 assert.throws(()=>openServiceDeliveryReader(receipt,x.q,trust,x.a,h=>packets.get(h)));
 writeFileSync(packet,JSON.stringify({forged:true}));
 assert.throws(()=>openServiceDeliveryReader(receipt,x.q,trust,x.a,h=>packets.get(h)));
 writeFileSync(packet,saved);
 const raw=join(aDir,'archive','part-0.gz'),rawSaved=readFileSync(raw);const altered=Buffer.from(rawSaved);altered[altered.length-1]^=1;writeFileSync(raw,altered);
 assert(!verifyServiceArchive(receipt,packets,first.archive,x.q,trust,x.a));writeFileSync(raw,rawSaved);
 assert(verifyServiceArchive(receipt,packets,first.archive,x.q,trust,x.a));
 const collision=fixture();await assert.rejects(generateStoredServiceDelivery(collision.q,trust,collision.a,engine.privateKey,collision.reserve,aDir),{code:'EEXIST'});
 assert.equal(openStoredServiceDelivery(aDir).receipt.signature,receipt.signature);
});
