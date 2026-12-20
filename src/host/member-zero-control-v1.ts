import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const prefix = '/internal/member-zero/v1/';
const contract = 'myeongha-member-zero-issuer-v1';
const products = new Set(['wealth.base','business.base','romance.base']);
const host = 'aws-0-ap-southeast-1.pooler.supabase.com';
const role = 'myeongha_family_pilot_control_v1';
const job = 'https://run.googleapis.com/v2/projects/myeongha/locations/asia-southeast1/jobs/myeongha-family-pilot-issuer:run';
const metadata = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';
type Offer = {product_id: string; ready_until: Date | string};
type Ports = { offers(): Promise<Offer[]>; reserve(): Promise<string | null>; execute(): Promise<void> };
export type MemberZeroControlHandlerV1 = (request: IncomingMessage, response: ServerResponse, authorized: boolean) => Promise<void>;
const headers = {'cache-control':'private, no-store','x-content-type-options':'nosniff'};
export function createMemberZeroControlHandlerV1(ports: Ports, now=Date.now): MemberZeroControlHandlerV1 {
 return async (request,response,authorized)=>{
  const path=request.url;
  const isOffer=path===prefix+'offers' && request.method==='GET';
  const isWake=path===prefix+'wake' && request.method==='POST';
  if(!authorized || !(isOffer||isWake) || request.headers.cookie!==undefined ||
    request.headers['transfer-encoding']!==undefined ||
    (request.headers['content-length']!==undefined&&request.headers['content-length']!=='0')) {
    response.writeHead(404,headers);response.end();return;
  }
  try {
    if(isOffer){
      const rows=await ports.offers();
      const t=now(), until=Math.min(...rows.map(row=>new Date(row.ready_until).getTime()));
      const ids=[...new Set(rows.map(row=>row.product_id))];
      if(!rows.length||rows.length>products.size||ids.length!==rows.length||
         !ids.every(id=>products.has(id))||!rows.every(row=>{const end=new Date(row.ready_until).getTime();return end>t+1000&&end<=t+300000;}))throw Error();
      response.writeHead(200,{...headers,'content-type':'application/json','x-myeongha-issuer-contract':contract,
       'x-myeongha-ready-until':new Date(until).toUTCString()});
      response.end(JSON.stringify(ids));return;
    }
    const state=await ports.reserve();
    if(state==='reserved')await ports.execute();
    else if(state!=='empty')throw Error();
    response.writeHead(202,{...headers,'x-myeongha-issuer-contract':contract});response.end();
  }catch{
    response.writeHead(503,headers);response.end();
  }
 };
}
export function createConfiguredMemberZeroControlV1(env: Readonly<Record<string,string|undefined>>, transport=fetch): MemberZeroControlHandlerV1|undefined{
 if(env.SAJU_MEMBER_ZERO_CONTROL_MODE===undefined)return undefined;
 if(env.SAJU_MEMBER_ZERO_CONTROL_MODE!==contract||env.K_SERVICE!=='saju-production'||
   env.NODE_ENV!=='production'||!env.SAJU_MEMBER_ZERO_CONTROL_DB_PASSWORD)throw Error('Member zero control configuration invalid');
 const password=env.SAJU_MEMBER_ZERO_CONTROL_DB_PASSWORD;
 async function query(sql:string){
   const c=new pg.Client({host,port:5432,database:'postgres',user:role+'.cnsfpcdiyofqvhpcegfc',password,
     ssl:{ca:await readFile('/var/run/secrets/myeongha-control-db-ca/ca.pem','utf8'),rejectUnauthorized:true},
     connectionTimeoutMillis:3000,statement_timeout:2000,query_timeout:2500});
   try{
     await c.connect();
     const check=await c.query("select current_user as name, (rolsuper or rolcreaterole or rolcreatedb or rolbypassrls) as elevated from pg_roles where rolname=current_user");
     if(check.rows.length!==1||check.rows[0].name!==role||check.rows[0].elevated!==false)throw Error();
     return (await c.query(sql)).rows;
   }finally{await c.end().catch(()=>{});}
 }
 return createMemberZeroControlHandlerV1({
   offers:async()=>await query('select * from public.qry_saju_member_zero_offers_v1()'),
   reserve:async()=>{const rows=await query('select public.internal_saju_member_zero_reserve_wake_v1() as state');return rows.length===1?rows[0].state:null;},
   execute:async()=>{
      const r=await transport(metadata,{headers:{'Metadata-Flavor':'Google'},redirect:'error',signal:AbortSignal.timeout(1500)});
      if(!r.ok||r.headers.get('metadata-flavor')!=='Google')throw Error();
      const result=await r.json() as {access_token?:unknown};
      if(typeof result.access_token!=='string'||!/^[A-Za-z0-9_.~+/=-]{24,8192}$/.test(result.access_token))throw Error();
      const x=await transport(job,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+result.access_token},
       body:'{}',redirect:'error',signal:AbortSignal.timeout(3500)});
      const ok=x.ok;await x.body?.cancel();if(!ok)throw Error();
   }
 });
}

