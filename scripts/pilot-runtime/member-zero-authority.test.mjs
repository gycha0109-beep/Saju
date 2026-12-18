import test from 'node:test';
import assert from 'node:assert/strict';
import {constrainMemberZeroPorts,memberZeroAuthority} from './member-zero-authority.mjs';
const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const lease={subjectId:id(1),readingId:id(2),attemptId:id(3),birthRevisionId:id(4),productId:'wealth.base',sourceRequestHash:'b'.repeat(64)};
const canonical={release_ref:'member-zero-v1:'+lease.readingId,provider_budget_micro_usd:200000};
const params=[lease.subjectId,lease.readingId,lease.attemptId,lease.birthRevisionId,lease.productId];
function fixture(row=canonical){
 let active=true;const calls=[];
 const db={async query(sql,args){
  assert.match(sql,/public\.internal_saju_member_zero_authority_v1\(/u);
  calls.push(args);
  return {rows:active&&JSON.stringify(args)===JSON.stringify(params)?[row]:[]};
 }};
 const used=[];
 const sql=Object.fromEntries(['readAuthorizedBirth','reserveBuild','reserveProof','consumeApprovedGrant'].map(k=>[k,async()=>{
  used.push(k);return true;
 }]));
 return {db,sql,calls,used,expire(){active=false;}};
}
test('uses exact member, reading, attempt, birth and product and accepts only the DB grant',async()=>{
 const f=fixture(),a=memberZeroAuthority(f.db);
 assert.deepEqual(await a(lease),{releaseRef:canonical.release_ref,providerBudgetMicroUsd:200000});
 for(const key of ['subjectId','readingId','attemptId','birthRevisionId','productId'])
  assert.equal(await a({...lease,[key]:key==='productId'?'business.base':id(9)}),null);
 assert.deepEqual(f.calls[0],params);
});
test('never asks DB about malformed or unrelated input',async()=>{
 const f=fixture(),a=memberZeroAuthority(f.db);
 for(const value of [null,{...lease,sourceRequestHash:'wrong'},{...lease,subjectId:null},{...lease,productId:'unrelated'}])assert.equal(await a(value),null);
 assert.equal(f.calls.length,0);
});
test('expired or revoked lease does not open birth, signature or release operations',async()=>{
 const f=fixture(),p=constrainMemberZeroPorts(f.db,f.sql);
 assert.equal(await p.readAuthorizedBirth(lease),true);
 f.expire();
 assert.equal(await p.readAuthorizedBirth(lease),null);
 assert.equal(await p.reserveBuild(lease),false);
 assert.equal(await p.reserveProof({lease}),false);
 assert.equal(await p.consumeApprovedGrant({lease,releaseRef:canonical.release_ref}),null);
 assert.deepEqual(f.used,['readAuthorizedBirth']);
});
test('never substitutes QA keys or grants and rejects budget drift',async()=>{
 const t=await Promise.all([
  memberZeroAuthority(fixture({...canonical,release_ref:'qa-fixture'}).db)(lease),
  memberZeroAuthority(fixture({...canonical,provider_budget_micro_usd:250001}).db)(lease),
 ]);
 assert.deepEqual(t,[null,null]);
 const f=fixture(),p=constrainMemberZeroPorts(f.db,f.sql);
 assert.equal(await p.consumeApprovedGrant({lease,releaseRef:'wrong'}),null);
 assert.equal(await p.consumeApprovedGrant({lease,releaseRef:canonical.release_ref}),true);
 assert.deepEqual(f.used,['consumeApprovedGrant']);
});
