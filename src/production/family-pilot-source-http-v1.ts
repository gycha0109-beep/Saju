import type {FamilyPilotExactLeaseV1} from './family-pilot-prepared-source-proof-v1.js';
import {FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1} from './family-pilot-prepared-source-proof-v1.js';
import {admitFamilyPilotNativeRequestV1,type FamilyPilotNativeRequestV1} from './family-pilot-native-request-v1.js';

const path='/internal/family-pilot/source/v1';
const errors=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const maxWire=8192;
async function privateBytes(request:Request){
  const header=request.headers.get('content-length');
  if(header!==null&&(!/^\d{1,4}$/u.test(header)||Number(header)>maxWire))return null;
  if(request.headers.get('content-type')?.split(';',1)[0]?.trim()!=='application/json')return null;
  const reader=request.body?.getReader();if(!reader)return null;
  const chunks:Uint8Array[]=[];let size=0;
  try{
   for(;;){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>maxWire){await reader.cancel();return null;}chunks.push(next.value);}
   return Buffer.concat(chunks,size);
  }finally{reader.releaseLock();}
}
/** The host must be IAM-private and pass a workload credential verifier. No API
 * key is accepted from public members. The engine, independent release service
 * and database make separate decisions; none are bypassed by a health probe. */
export function createProductionFamilyPilotSourceHandlerV1(ports:Readonly<{
 verifyIssuer(request:Request):Promise<boolean>;
 nowMs():number;
 readAuthorizedBirth(lease:FamilyPilotExactLeaseV1):Promise<unknown>;
 reserveBuild(lease:FamilyPilotExactLeaseV1):Promise<boolean>;
 buildAndProve(q:FamilyPilotNativeRequestV1,wire:Uint8Array):Promise<Readonly<{preparedSourceBytes:Uint8Array;engineProof:unknown}>|null>;
 approveOneRelease(q:Readonly<{lease:FamilyPilotExactLeaseV1;preparedSourceBytes:Uint8Array;engineProof:unknown}>):Promise<unknown>;
}>){
 return async(request:Request):Promise<Response>=>{
  const url=new URL(request.url);
  if(url.pathname!==path||url.search)return errors(404);
  if(request.method!=='POST')return errors(405);
  try{
   if(!await ports.verifyIssuer(request))return errors(401);
   const b=await privateBytes(request);if(!b)return errors(400);
   const input=await admitFamilyPilotNativeRequestV1({bytes:b,nowMs:ports.nowMs(),readAuthorizedBirth:ports.readAuthorizedBirth});
   if(!input)return errors(404);
   if(!await ports.reserveBuild(input.lease))return errors(409);
   const out=await ports.buildAndProve(input,Buffer.from(b));
   if(!out||!(out.preparedSourceBytes instanceof Uint8Array)||!out.preparedSourceBytes.length||
      out.preparedSourceBytes.length>FAMILY_PILOT_PREPARED_SOURCE_MAX_BYTES_V1||!out.engineProof)return errors(503);
   const stable=Buffer.from(out.preparedSourceBytes),releaseProof=await ports.approveOneRelease({
    lease:input.lease,preparedSourceBytes:Buffer.from(stable),engineProof:out.engineProof});
   if(!releaseProof)return errors(404);
   return Response.json({preparedSourceBase64:stable.toString('base64'),engineProof:out.engineProof,releaseProof},
    {headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }catch{return errors(503);}
 };
}
