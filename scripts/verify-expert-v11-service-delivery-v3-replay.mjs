import assert from 'node:assert/strict';
import {createPublicKey} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import process from 'node:process';
import console from 'node:console';
import {openVerifiedServiceDelivery,openStoredServiceArchive,openStoredServiceDelivery,openServiceDeliveryReader} from 'myeonghwa-saju-engine/expert-v11-service-delivery-v3';
const dir=process.argv[2],read=f=>JSON.parse(readFileSync(join(dir,f),'utf8'));
const stored=process.argv[3]==='stored';
const {request,authorization,trust:wire,receipt,encoding,byteLength,partCount,packetKeys,chapterId}=read(stored?'test-trust.json':'manifest.json');
const trust={...wire,verificationKey:createPublicKey(wire.verificationKey),requestVerificationKey:createPublicKey(wire.requestVerificationKey)};
if(stored){const full=process.argv[4]==='full';const delivery=openStoredServiceDelivery(dir);const r=full?openVerifiedServiceDelivery(delivery.receipt,delivery.packets,openStoredServiceArchive(dir).archive,request,trust,authorization):openServiceDeliveryReader(delivery.receipt,request,trust,authorization,h=>delivery.packets.get(h));assert.equal(r.selectChapter(chapterId).chapterId,chapterId);if(full)assert.equal(r.periodFrames('subject').requestedPeriod.monthCount,request.period.monthCount);console.log('DISK_REPLAY_PASS');}else{
const raw={encoding,byteLength,parts:Array.from({length:partCount},(_,i)=>readFileSync(join(dir,'archive-'+i+'.bin')))};
const archive={raw,readerSource:read('source.json')};
const packets=new Map(packetKeys.map(h=>[h,read('packet-'+h+'.json')]));
const r=openVerifiedServiceDelivery(receipt,packets,archive,request,trust,authorization);
assert.equal(r.selectChapter(chapterId).chapterId,chapterId);
assert.equal(r.periodFrames('subject').requestedPeriod.monthCount,request.period.monthCount);
console.log('DISK_REPLAY_PASS');

}
