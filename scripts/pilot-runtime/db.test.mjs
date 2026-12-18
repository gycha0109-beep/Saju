import {fixture} from './fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,preflight} from './database.mjs';
import {familyPilotProofDigestV1 as digest} from '../../dist/production/family-pilot-prepared-source-proof-v1.js';
test('isolated SQL reservations and release enforce exact expiry and single use',async()=>{
 const l={subjectId:randomUUID(),birthRevisionId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),productId:'wealth.base',sourceRequestHash:'b'.repeat(64)};
 const db=await fixture(l),p=database(db);
 try{
 await assert.rejects(preflight(db,'source','postgres'));
 await db.exec(`create role local_source;
 grant execute on function public.internal_saju_family_pilot_birth_for_lease_v1(uuid,uuid,uuid,uuid,text),
 public.internal_saju_family_pilot_reserve_source_v1(uuid,uuid,uuid,uuid,text,text),
 public.internal_saju_family_pilot_reserve_engine_proof_v1(uuid,uuid,uuid,uuid,text,text,text,text,timestamptz) to local_source;
 set role local_source;`);
 await preflight(db,'source','local_source');
 await assert.rejects(preflight(db,'release','local_source'));
 const wrong={...l,subjectId:randomUUID()};
 assert.equal(await p.readAuthorizedBirth(wrong),null);
 assert.equal(await p.reserveBuild(wrong),false);
 assert.equal((await p.readAuthorizedBirth(l)).timeKnown,true);
 assert.deepEqual(await Promise.all([p.reserveBuild(l),p.reserveBuild(l)]),[true,false]);
 const proof={lease:l,bindingHash:digest(l),nativeSourceHash:'c'.repeat(64),preparedSourceHash:'d'.repeat(64),expiresAtMs:Date.now()+60123};
 assert.equal(await p.reserveProof({...proof,expiresAtMs:Date.now()+700000}),false);
 assert.equal(await p.reserveProof(proof),true);
 assert.equal(await p.reserveProof(proof),false);
 await db.exec(`reset role;create role local_release;
 grant execute on function public.internal_saju_family_pilot_consume_release_v1(uuid,uuid,uuid,uuid,text,text,text,timestamptz) to local_release;
 set role local_release;`);
 await preflight(db,'release','local_release');
 await assert.rejects(p.reserveBuild(l));
 const grant={lease:l,bindingHash:digest(l),engineProofHash:'e'.repeat(64),releaseRef:'synthetic',proofExpiresAtMs:proof.expiresAtMs};
 assert.equal(await p.consumeApprovedGrant({...grant,lease:wrong,bindingHash:digest(wrong)}),null);
 assert.equal(await p.consumeApprovedGrant({...grant,proofExpiresAtMs:proof.expiresAtMs+1}),null);
 await db.exec("reset role;update saju_family_pilot_private.invites set revoked_at=now();set role local_release;");
 assert.equal(await p.consumeApprovedGrant(grant),null);
 await db.exec("reset role;update saju_family_pilot_private.invites set revoked_at=null;set role local_release;");
 assert.deepEqual(await p.consumeApprovedGrant(grant),{expiresAtMs:proof.expiresAtMs});
 assert.equal(await p.consumeApprovedGrant(grant),null);
 }finally{await db.close()}
});
