import test from 'node:test';
import assert from 'node:assert/strict';
import {admitFamilyPilotNativeRequestV1} from '../dist/production/family-pilot-native-request-v1.js';
const uuid=n=>'20000000-0000-4000-8000-'+String(n).padStart(12,'0');
const ref=Date.parse('2026-12-18T23:31:00.000Z');
const birth={calendarType:'solar',birthDate:'1978-03-02',birthTime:null,timeKnown:false,isLeapMonth:false,sex:'unspecified'};
const lease={subjectId:uuid(1),readingId:uuid(2),attemptId:uuid(3),birthRevisionId:uuid(4),productId:'wealth.base'};
const wire=l=>Buffer.from(JSON.stringify({version:'family-pilot-source-request-v1',lease:l,birth,referenceAt:new Date(ref).toISOString(),period:{startMonth:{year:2026,month:12},monthCount:12}}));
test('normal source stays at 60s, authenticated native hop accepts 75s only for the same active birth',async()=>{
 const admit=(age,trusted,row=birth,l=lease)=>admitFamilyPilotNativeRequestV1({bytes:wire(l),nowMs:ref+age,
  ...(trusted?{authenticatedNativeHop:true}:{}),readAuthorizedBirth:async j=>j.subjectId===lease.subjectId?row:null});
 assert.ok(await admit(20000,false));assert.equal(await admit(75000,false),null);
 assert.ok(await admit(75000,true));assert.equal(await admit(180001,true),null);
 assert.equal(await admit(-10001,true),null);assert.equal(await admit(75000,true,null),null);
 assert.equal(await admit(75000,true,birth,{...lease,subjectId:uuid(9)}),null);
 assert.equal(await admit(75000,true,{...birth,birthDate:'1978-03-03'}),null);
});
