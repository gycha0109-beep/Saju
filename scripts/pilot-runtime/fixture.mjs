import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
export async function fixture(l){
 const db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;create role myeongha_api_executor;
 create table subjects(id uuid primary key,kind text,status text,merged_into_subject_id uuid);
 create table birth_profiles(id uuid primary key,subject_id uuid,profile_kind text,current_revision_id uuid,archived_at timestamptz);
 create table birth_profile_revisions(id uuid primary key,subject_id uuid,birth_profile_id uuid,calendar_type text,birth_date date,birth_time time,time_known boolean,is_leap_month boolean,sex text);`);
 for(const suffix of ['','_native_reservation','_release'])await db.exec(readFileSync(new URL('../../../myeongha-pilot-3460/docs/operations/candidates/saju_family_pilot'+suffix+'_v1.sql',import.meta.url),'utf8'));
 await db.query("insert into subjects values($1,'member','active',null)",[l.subjectId]);
 await db.query("insert into birth_profiles values($1,$2,'self',$1,null)",[l.birthRevisionId,l.subjectId]);
 await db.query("insert into birth_profile_revisions values($1,$2,$1,'solar','1990-01-01','12:00:00',true,null,'male')",[l.birthRevisionId,l.subjectId]);
 await db.query(`insert into saju_family_pilot_private.invites(invite_hash,subject_id,product_id,redeem_until,claimed_at,reading_id,birth_revision_id,phase,attempt_id,attempt_at,release_ref)
 values(repeat('a',64),$1,$2,now()+interval '1 hour',now(),$3,$4,'generating',$5,now(),'synthetic')`,[l.subjectId,l.productId,l.readingId,l.birthRevisionId,l.attemptId]);
 return db;
}
