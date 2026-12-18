import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixture} from '../../scripts/pilot-runtime/fixture.mjs';
import {database} from '../../scripts/pilot-runtime/database.mjs';
test('hold preserves issued artifacts and prevents late writes or another claim',async()=>{
 const l={subjectId:randomUUID(),readingId:randomUUID(),birthRevisionId:randomUUID(),attemptId:randomUUID(),
 productId:'wealth.base',sourceRequestHash:'f'.repeat(64)};
 const db=await fixture(l);
 try{
 const sql=database(db);
 const previous=randomUUID();
 await db.query(`insert into saju_family_pilot_private.invites(invite_hash,subject_id,product_id,redeem_until,claimed_at,reading_id,birth_revision_id,phase,attempt_id,attempt_at,source_hash,ciphertext)
 values(repeat('b',64),$1,$2,now()+interval '1 hour',now(),$3,$4,'ready',$5,now(),repeat('c',64),'prior')`,
 [l.subjectId,l.productId,previous,l.birthRevisionId,randomUUID()]);
 assert.equal(await sql.reserveBuild(l),true);
 const hold=async id=>(await db.query('select public.internal_saju_family_pilot_hold_v1($1,$2) as ok',[l.readingId,id])).rows[0].ok;
 assert.equal(await hold(randomUUID()),false);
 assert.equal(await hold(l.attemptId),true);
 assert.equal(await hold(l.attemptId),false);
 assert.equal(await sql.readAuthorizedBirth(l),null);
 assert.equal(await sql.reserveBuild(l),false);
 assert.equal((await db.query('select * from public.internal_saju_family_pilot_claim_v1()')).rows.length,0);
 assert.equal((await db.query("select public.internal_saju_family_pilot_finish_v1($1,$2,repeat('e',64),'late') as ok",[l.readingId,l.attemptId])).rows[0].ok,false);
 assert.equal((await db.query("select count(*)::int as n from saju_family_pilot_private.invites where reading_id=$1 and phase='ready' and ciphertext='prior'",[previous])).rows[0].n,1);
 }finally{await db.close()}
});
