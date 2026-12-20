import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createConfiguredMemberZeroControlV1, createMemberZeroControlHandlerV1 } from '../src/host/member-zero-control-v1.js';
import { createMyeonghwaProductionServiceBearerAuthorizer } from '../src/host/production-service-bearer-auth.js';
const now=Date.UTC(2026,11,20);
const servers: Server[]=[];
const bearer='fixture-control-bearer';
async function setup(overrides: Partial<Parameters<typeof createMemberZeroControlHandlerV1>[0]>={}){
 const ports={
  offers:vi.fn(async()=>[{product_id:'wealth.base',ready_until:new Date(now+60000)}]),
  reserve:vi.fn(async()=> 'reserved'),execute:vi.fn(async()=>{}),...overrides
 };
 const authorize=createMyeonghwaProductionServiceBearerAuthorizer({activeBearer:bearer,previousBearer:undefined});
 const handler=createMemberZeroControlHandlerV1(ports,()=>now);
 const server=createServer((req,res)=>void handler(req,res,authorize(req)));
 servers.push(server);await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+(server.address() as AddressInfo).port+'/internal/member-zero/v1/';
 const request=(path:string,options:RequestInit={})=>fetch(base+path,{...options,headers:{authorization:'Bearer '+bearer,...options.headers}});
 return {request,ports};
}
afterEach(async()=>{await Promise.all(servers.splice(0).map(s=>new Promise<void>(resolve=>s.close(()=>resolve()))));});
describe('Google Cloud member zero control',()=>{
 it('defaults closed and rejects unexpected runtime configuration',()=>{
   expect(createConfiguredMemberZeroControlV1({})).toBeUndefined();
   expect(()=>createConfiguredMemberZeroControlV1({SAJU_MEMBER_ZERO_CONTROL_MODE:'wrong'})).toThrow();
 });
 it('returns only fresh supported offers using the existing server authorization',async()=>{
   const {request,ports}=await setup();
   const r=await request('offers');expect(r.status).toBe(200);
   expect(await r.json()).toEqual(['wealth.base']);expect(r.headers.get('x-myeongha-issuer-contract')).toBe('myeongha-member-zero-issuer-v1');expect(ports.offers).toHaveBeenCalledTimes(1);
   for(const path of ['offers?productId=wealth.base','wake?target=other'])expect((await request(path)).status).toBe(404);
   expect((await request('offers',{headers:{authorization:'Bearer wrong'}})).status).toBe(404);
   expect(ports.offers).toHaveBeenCalledTimes(1);expect(ports.reserve).not.toHaveBeenCalled();
 });
 it('rejects expired and unsupported offers',async()=>{
  const {request}=await setup({offers:async()=>[{product_id:'unknown',ready_until:new Date(now-1)}]});
  expect((await request('offers')).status).toBe(503);
 });
 it('rejects customer payload and cookies before reservation, dispatches only a reserved wake',async()=>{
  const {request,ports}=await setup();
  expect((await request('wake',{method:'POST',body:'{}'})).status).toBe(404);
  expect((await request('wake',{method:'POST',headers:{cookie:'session=fixture'}})).status).toBe(404);
  expect(ports.reserve).not.toHaveBeenCalled();
  expect((await request('wake',{method:'POST'})).status).toBe(202);expect(ports.execute).toHaveBeenCalledTimes(1);
 });
 it('does not execute for an empty queue or repeat an ambiguous dispatch',async()=>{
  let reserved=false;
  const execute=vi.fn(async()=>{throw Error('ambiguous')});
  const {request}=await setup({reserve:async()=>{if(reserved)return 'empty';reserved=true;return 'reserved'},execute});
  expect((await request('wake',{method:'POST'})).status).toBe(503);
  expect((await request('wake',{method:'POST'})).status).toBe(202);
  expect(execute).toHaveBeenCalledTimes(1);
 });
});

