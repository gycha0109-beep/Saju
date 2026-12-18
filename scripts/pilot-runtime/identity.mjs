import {createRemoteJWKSet,jwtVerify} from 'jose';
import {createServer} from 'node:http';
import {requireSafe} from './database.mjs';
const google=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
export function verifier({audience,subject,email},keys=google){
 requireSafe(/^https:\/\/[a-z0-9.-]+\.run\.app$/.test(audience)&&/^\d{15,24}$/.test(subject)&&/^[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com$/.test(email));
 return async req=>{
  try{
   const header=req.headers.get('authorization');
   requireSafe(header?.length<8192&&/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(header));
   const {payload:p}=await jwtVerify(header.slice(7),keys,{issuer:'https://accounts.google.com',audience,subject,
    algorithms:['RS256'],requiredClaims:['iat','exp','email','email_verified'],maxTokenAge:'1h'});
   return p.aud===audience&&p.email===email&&p.email_verified===true&&p.exp-p.iat<=3600;
  }catch{return false}
 };
}
async function bounded(stream,max){
 let n=0;const chunks=[];
 for await(const part of stream){n+=part.length;requireSafe(n<=max);chunks.push(part)}
 return Buffer.concat(chunks);
}
export async function invoke(origin,mode,body){
 requireSafe(/^https:\/\/[a-z0-9.-]+\.run\.app$/.test(origin)&&['native','release'].includes(mode));
 const url=new URL('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity');
 url.searchParams.set('audience',origin);url.searchParams.set('format','full');
 const res=await fetch(url,{headers:{'Metadata-Flavor':'Google'},redirect:'error',signal:AbortSignal.timeout(4000)});
 requireSafe(res.ok&&res.headers.get('metadata-flavor')==='Google');
 const token=(await bounded(res.body,8192)).toString();
 requireSafe(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token));
 const reply=await fetch(origin+'/internal/family-pilot/'+mode+'/v1',{method:'POST',
  headers:{authorization:'Bearer '+token,'content-type':'application/json'},body,redirect:'error',signal:AbortSignal.timeout(145000)});
 requireSafe(reply.status===200);
 return JSON.parse((await bounded(reply.body,16384)).toString());
}
export function signerServer(mode,verify,sign){
 let active=false;
 return createServer({requestTimeout:15000,headersTimeout:10000,maxHeaderSize:16384},async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');res.setHeader('Connection','close');
  if(active||req.method!=='POST'||req.url!=='/internal/family-pilot/'+mode+'/v1'||
   req.headers['content-type']!=='application/json'||req.headers['content-encoding'])return res.writeHead(404).end();
  active=true;
  try{
   requireSafe(await verify({headers:new Headers(req.headers)}));
   const reply=await sign(await bounded(req,mode==='native'?8192:2900000));
   requireSafe(reply);
   res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(reply));
  }catch{res.writeHead(403).end()}finally{active=false}
 });
}
