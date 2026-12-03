import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {Buffer} from 'node:buffer';
import process from 'node:process';
import console from 'node:console';
import {expertProductChapterRegistry} from 'myeonghwa-saju-engine/expert-v11-product';
import {SERVICE_REQUEST_VERSION,authorizeServiceRequest,generateStoredServiceDelivery,openVerifiedServiceDelivery,openStoredServiceArchive,openServiceDeliveryReader,readServiceField} from 'myeonghwa-saju-engine/expert-v11-service-delivery-v3';
const baseline=resolve(process.argv[2]),pair=process.argv[3]==='pair';
const old=await import(pathToFileURL(join(baseline,'scripts','expert-v11-service-delivery-v3.mjs')).href);
const git=dir=>execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const keys=generateKeyPairSync('ed25519'),requestKeys=generateKeyPairSync('ed25519');
const trust={mode:'isolated_test_only',issuer:'engine-test',audience:'service-test',keyId:'delivery-test',requestAuthorityId:'service-request-test',requestKeyId:'request-key-test',engineCommit:git('.'),engineVersion:'expert-v11-product-integration.1',verificationKey:keys.publicKey,requestVerificationKey:requestKeys.publicKey};
const oldTrust={...trust,engineCommit:git(baseline)};
assert.equal(oldTrust.engineCommit,'366b72388133925dacb94133e0a333970bd4bf51');
const ids=expertProductChapterRegistry().map(x=>x.id);
const q={version:SERVICE_REQUEST_VERSION,mode:'isolated_service_delivery',requestId:'parity-request-'+(pair?'pair':'single'),attemptId:'parity-attempt-'+(pair?'pair':'single'),requesterRef:'fixture-member',referenceDateTime:'2026-12-01T00:00:00.000Z',period:{startMonth:{year:1986,month:2},monthCount:1},subject:{personRef:'fixture-person-a',birthRevisionId:'fixture-revision-a',birth:{calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'}},...(pair?{target:{personRef:'fixture-person-b',birthRevisionId:'fixture-revision-b',relationshipContext:'romantic_partner',birth:{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'}}}:{}),domains:[...new Set(ids.map(x=>x.split('.')[0]))],chapters:ids};
const auth=authorizeServiceRequest(q,trust,requestKeys.privateKey),oldAuth=old.authorizeServiceRequest(q,oldTrust,requestKeys.privateKey);
const reserve=()=>{let used=false;return ()=>{if(used)return false;used=true;return true}};
const root=mkdtempSync(join(tmpdir(),'expert-v3-parity-'));
try{
 const before=await old.generateServiceDelivery(q,oldTrust,oldAuth,keys.privateKey,reserve());
 const after=await generateStoredServiceDelivery(q,trust,auth,keys.privateKey,reserve(),join(root,'delivery'));
 const a=before.delivery.receipt.payload,b=after.delivery.receipt.payload;
 for(const k of ['nativeGraphHash','readerSourceHash','directoryRoot','indexRoot'])assert.equal(a[k],b[k],k);
 assert.deepEqual([...before.delivery.packets.keys()].sort(),[...after.delivery.packets.keys()].sort());
 for(const [h,v] of after.delivery.packets)assert.deepEqual(v,before.delivery.packets.get(h),h);
 const prior=old.openServiceDeliveryReader(before.delivery.receipt,q,oldTrust,oldAuth,h=>before.delivery.packets.get(h));
 const currentOld=openVerifiedServiceDelivery(before.delivery.receipt,before.delivery.packets,before.archive,q,oldTrust,oldAuth);
 const reopened=openStoredServiceArchive(join(root,'delivery'));
 const current=openVerifiedServiceDelivery(reopened.delivery.receipt,reopened.delivery.packets,reopened.archive,q,trust,auth);
 const lazy=openServiceDeliveryReader(after.delivery.receipt,q,trust,auth,h=>after.delivery.packets.get(h));
 const sections=new Set();let limits=0;
 for(const id of ids){
  const p=prior.selectChapter(id),c=current.selectChapter(id);assert.deepEqual(p,c);assert.deepEqual(currentOld.selectChapter(id),c);assert.deepEqual(lazy.selectChapter(id),c);
  if(c.approval.approval==='bounded')limits++;
  for(const s of c.sections){if(s.sourceFields.length||s.contextRefs.length||s.limits.length)sections.add(s.domainId+':'+s.sectionId);for(const ref of [...s.sourceFields,...s.contextRefs,...s.limits.flatMap(l=>l.claimRefs)])assert.deepEqual(current.resolveMetadata(id,ref),currentOld.resolveMetadata(id,ref))}
 }
 assert.equal(sections.size,63);assert.equal(limits,8);
 for(const role of ['subject',...(pair?['target']:[])])assert.deepEqual(current.periodFrames(role),prior.periodFrames(role));
 const id=pair?'marriage.conjugal':'wealth.invest',c=prior.selectChapter(id),ref=c.panel.claimRefs[0];
 const oldField=old.createServiceFieldDelivery(before.archive,before.delivery,q,oldTrust,oldAuth,keys.privateKey,id,ref);
 const newField=current.createStoredFieldDelivery(keys.privateKey,id,ref,join(root,'field'));
 const oldValue=readServiceField(oldField.receipt,h=>oldField.packets.get(h),before.delivery.receipt,q,oldTrust,oldAuth,h=>before.delivery.packets.get(h),id,ref);
 const newValue=readServiceField(newField.receipt,h=>newField.packets.get(h),after.delivery.receipt,q,trust,auth,h=>after.delivery.packets.get(h),id,ref);
 assert.deepEqual(oldValue,newValue);assert.equal(oldField.receipt.payload.fieldGraphHash,newField.receipt.payload.fieldGraphHash);assert.equal(oldField.receipt.payload.root,newField.receipt.payload.root);
 console.log('V3_STORAGE_PARITY_PASS',JSON.stringify({pair,baseline:oldTrust.engineCommit,commit:trust.engineCommit,chapters:ids.length,sections:sections.size,limits,archiveHash:a.nativeGraphHash,readerSourceHash:a.readerSourceHash,directoryRoot:a.directoryRoot,indexRoot:a.indexRoot,packets:after.delivery.packets.size,maxPacketBytes:Math.max(...[...after.delivery.packets.values()].map(x=>Buffer.byteLength(JSON.stringify(x)))),oldFieldReplay:true}));
}finally{rmSync(root,{recursive:true,force:true})}
