const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const products=new Set(['wealth.base','business.base','romance.base']);
const sha=/^[0-9a-f]{64}$/u;
export const memberZeroAudience='myeongha-member-zero-live-v1';
export const memberZeroRoles=Object.freeze({
 source:'myeongha_family_pilot_source_v1',
 native:'myeongha_family_pilot_native_v1',
 release:'myeongha_family_pilot_release_v1',
});
export const memberZeroScope='explicit-member-zero-order-v1';

export function validMemberZeroLease(l){
 return !!l&&[l.subjectId,l.readingId,l.attemptId,l.birthRevisionId].every(x=>typeof x==='string'&&uuid.test(x))&&
  products.has(l.productId)&&typeof l.sourceRequestHash==='string'&&sha.test(l.sourceRequestHash);
}
/** The locked production order is the only identity, deadline and grant source.
 * All of those checks live in the narrowly granted SQL routine. Never construct
 * a release from an arbitrary UUID or accept a wire-supplied budget/reference. */
export function memberZeroAuthority(db){
 return async lease=>{
  if(!validMemberZeroLease(lease))return null;
  const {rows}=await db.query('select * from public.internal_saju_member_zero_authority_v1($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::text)',
   [lease.subjectId,lease.readingId,lease.attemptId,lease.birthRevisionId,lease.productId]);
  const row=rows[0];
  if(rows.length!==1||!row||row.release_ref!=='member-zero-v1:'+lease.readingId||
     !Number.isSafeInteger(row.provider_budget_micro_usd)||row.provider_budget_micro_usd<1||row.provider_budget_micro_usd>250000)return null;
  return Object.freeze({releaseRef:row.release_ref,providerBudgetMicroUsd:row.provider_budget_micro_usd});
 };
}
export function constrainMemberZeroPorts(db,sql){
 const lookup=memberZeroAuthority(db);
 return {
  lookup,
  async readAuthorizedBirth(lease){return await lookup(lease)?sql.readAuthorizedBirth(lease):null;},
  async reserveBuild(lease){return !!await lookup(lease)&&await sql.reserveBuild(lease);},
  async reserveProof(input){return !!await lookup(input.lease)&&await sql.reserveProof(input);},
  async consumeApprovedGrant(input){
   const exact=await lookup(input.lease);
   return exact&&exact.releaseRef===input.releaseRef?sql.consumeApprovedGrant(input):null;
  },
 };
}
