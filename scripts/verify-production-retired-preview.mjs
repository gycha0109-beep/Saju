import process from 'node:process';
import {Buffer} from 'node:buffer';
import {URL} from 'node:url';
const raw=process.env.SAJU_SMOKE_BASE_URL;
const bearer=process.env.SAJU_SMOKE_BEARER;
const timeout=Number(process.env.SAJU_SMOKE_TIMEOUT_MS??30000);
if(!raw||!bearer||!Number.isSafeInteger(timeout)||timeout<1||timeout>120000)throw Error('Missing production smoke configuration');
const base=new URL(raw);
if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Invalid smoke origin');
const retired=['/api/preview/readings','/api/preview/natal-five-domains','/api/preview/compatibility-charts','/api/preview/compatibility-evidence'];
async function verify(path,method,auth,expected){
 const r=await globalThis.fetch(new URL(path,base),{method,redirect:'error',signal:globalThis.AbortSignal.timeout(timeout),
  headers:{...(auth?{authorization:'Bearer '+bearer}:{}),...(method==='POST'?{'content-type':'application/json'}:{})},
  ...(method==='POST'?{body:'{}'}:{})});
 if(r.status!==expected||!r.headers.get('cache-control')?.includes('no-store'))throw Error(path+' expected '+expected+' received '+r.status);
 const body=await r.text();
 if(Buffer.byteLength(body)>16384||body.includes(bearer))throw Error('Invalid response');
}
try{
 for(const path of retired)for(const auth of [false,true])await verify(path,'POST',auth,404);
 await verify('/internal/member-zero/v1/offers','GET',false,404);
 await verify('/internal/member-zero/v1/wake','POST',false,404);
 await verify('/api/readings','POST',false,401);
 process.stdout.write('Production retired preview and authorization smoke: PASS\n');
}catch(error){process.stderr.write('Production smoke: FAIL '+(error instanceof Error?error.message:'unknown')+'\n');process.exitCode=1;}

