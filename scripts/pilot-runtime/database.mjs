import {memberZeroRoles} from './member-zero-authority.mjs';
import {Pool} from 'pg';
import {familyPilotProofDigestV1 as digest} from '../../dist/production/family-pilot-prepared-source-proof-v1.js';

export function requireSafe(ok){if(!ok)throw Error('PILOT_DENIED')}
const args=l=>[l.readingId,l.attemptId,l.subjectId,l.birthRevisionId,l.productId];
const iso=n=>{requireSafe(Number.isSafeInteger(n)&&n>Date.now());return new Date(n).toISOString()};
export function database(db){
 async function one(sql,params){
  const {rows}=await db.query(sql,params);
  requireSafe(rows.length===1);
  return rows[0];
 }
 return {
  async readAuthorizedBirth(l){
   const {rows}=await db.query('select * from public.internal_saju_family_pilot_birth_for_lease_v1($1,$2,$3,$4,$5)',args(l));
   if(rows.length!==1)return null;
   const r=rows[0];
   return {calendarType:r.calendar_type,birthDate:r.birth_date,birthTime:r.birth_time,timeKnown:r.time_known,isLeapMonth:r.is_leap_month,sex:r.sex};
  },
  async reserveBuild(l){
   return (await one('select public.internal_saju_family_pilot_reserve_source_v1($1,$2,$3,$4,$5,$6) as ok',
    [...args(l),l.sourceRequestHash])).ok===true;
  },
  async reserveProof({lease:l,bindingHash,preparedSourceHash,nativeSourceHash,expiresAtMs}){
   requireSafe(bindingHash===digest(l));
   return (await one('select public.internal_saju_family_pilot_reserve_engine_proof_v1($1,$2,$3,$4,$5,$6,$7,$8,$9::timestamptz) as ok',
    [...args(l),l.sourceRequestHash,preparedSourceHash,nativeSourceHash,iso(expiresAtMs)])).ok===true;
  },
  async consumeApprovedGrant({lease:l,releaseRef,bindingHash,engineProofHash,proofExpiresAtMs}){
   requireSafe(bindingHash===digest(l));
   const {expires}=await one('select public.internal_saju_family_pilot_consume_release_v1($1,$2,$3,$4,$5,$6,$7,$8::timestamptz) as expires',
    [l.subjectId,l.readingId,l.attemptId,l.birthRevisionId,l.productId,releaseRef,engineProofHash,iso(proofExpiresAtMs)]);
   if(!expires)return null;
   const n=new Date(expires).getTime();
   requireSafe(Number.isSafeInteger(n)&&n>Date.now()&&n<=proofExpiresAtMs);
   return {expiresAtMs:n};
  }
 };
}
const allowed={
 source:['birth_for_lease','reserve_source','reserve_engine_proof'],
 native:['birth_for_lease'],release:['consume_release']
};
export async function preflight(db,mode,role,memberOrder=false){
 const expected=allowed[mode]?.map(x=>'internal_saju_family_pilot_'+x+'_v1');
 requireSafe(expected&&(!memberOrder||role===memberZeroRoles[mode]));
 if(memberOrder)expected.push('internal_saju_member_zero_authority_v1');
 const {rows}=await db.query(`select current_user as principal, r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb as elevated,
 has_schema_privilege(current_user,'saju_family_pilot_private','USAGE') as direct,
 p.proname as name, p.prosecdef as definer, has_function_privilege(current_user,p.oid,'EXECUTE') as executable
 from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
 join pg_catalog.pg_roles r on r.rolname=current_user
 where n.nspname='public' and (p.proname like '%saju_family_pilot%' or p.proname like 'internal_saju_member_zero_%')`);
 requireSafe(rows.length>0&&rows.every(r=>r.principal===role&&!r.elevated&&!r.direct));
 const usable=rows.filter(r=>r.executable);
 requireSafe(usable.length===expected.length&&expected.every(x=>usable.some(r=>r.definer&&r.name===x)));
}
export async function connect(mode,{host,user,password,database:name},memberOrder=false){
 requireSafe(/^[a-z0-9.-]+\.[a-z]+$/.test(host)&&/^[a-z][a-z0-9_]+$/.test(user)&&name&&password);
 const pooled=host==='aws-0-ap-southeast-1.pooler.supabase.com';
 if(host.endsWith('.pooler.supabase.com'))requireSafe(pooled);
 const loginUser=pooled?user+'.cnsfpcdiyofqvhpcegfc':user;
 const db=new Pool({host,user:loginUser,database:name,password,port:5432,ssl:{rejectUnauthorized:true},max:1,
  connectionTimeoutMillis:5000,statement_timeout:5000,query_timeout:7000,application_name:'pilot-'+mode});
 db.on('error',()=>{process.exitCode=1});
 try{await preflight(db,mode,user,memberOrder);return db}catch{await db.end();throw Error('DATABASE_NOT_READY')}
}
