import type {AddressInfo} from 'node:net';
import {expect,it} from 'vitest';
import {createMyeonghwaProductionCalculationProcessV1} from '../src/production-calculation-process.js';
it('removes all production preview endpoints while preserving calculation and official authentication',async()=>{
 const bearer='fixture-server-bearer';
 const {server}=createMyeonghwaProductionCalculationProcessV1({SAJU_PRODUCTION_SERVICE_BEARER:bearer});
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
 try{
  for(const path of ['/api/preview/readings','/api/preview/natal-five-domains','/api/preview/compatibility-charts','/api/preview/compatibility-evidence']){
   for(const auth of [false,true]){
    const response=await fetch(origin+path,{method:'POST',headers:{'content-type':'application/json',...(auth?{authorization:'Bearer '+bearer}:{})},body:'{}'});
    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toContain('no-store');
   }
  }
  expect((await fetch(origin+'/health')).status).toBe(200);
  for(const path of ['/api/readings','/api/calculations'])expect((await fetch(origin+path,{method:'POST',body:'{}',headers:{'content-type':'application/json'}})).status).toBe(401);
 }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));}
});

