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
  const trialUrl=origin+'/internal/trial/readings';
  const trialBody=JSON.stringify({birth:{calendarType:'solar',date:'1988-04-13',time:'09:20',sex:'male'},reading:{text:'재물운'}});
  expect((await fetch(trialUrl,{method:'POST',headers:{'content-type':'application/json'},body:trialBody})).status).toBe(401);
  const trial=await fetch(trialUrl,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+bearer},body:trialBody});
  expect(trial.status).toBe(200);
  expect(trial.headers.get('x-myeonghwa-reading-lifecycle')).toBe('preview');
  expect(trial.headers.has('x-myeonghwa-production-issue-proof')).toBe(false);
  const result=await trial.json() as {reading:{sections:unknown[]}};
  expect(result.reading.sections.length).toBeGreaterThan(0);
  expect((await fetch(origin+'/health')).status).toBe(200);
  for(const path of ['/api/readings','/api/calculations'])expect((await fetch(origin+path,{method:'POST',body:'{}',headers:{'content-type':'application/json'}})).status).toBe(401);
 }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));}
});

