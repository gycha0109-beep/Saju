// Offline only. No Google API client, identity retrieval, push or apply.
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const inspect=(name,tag)=>JSON.parse(execFileSync('docker',['image','inspect','local/family-pilot-'+name+':'+tag],{encoding:'utf8'}))[0];
function checked(name){
 const image=inspect(name,'candidate');
 assert.equal(image.Id,inspect(name,'recheck').Id,'rebuild mismatch');
 assert.equal(image.Os,'linux');assert.equal(image.Architecture,'amd64');
 assert.equal(image.Config.User,'node');
 assert.ok(image.Config.Env.every(v=>/^(PATH|NODE_VERSION|YARN_VERSION|NODE_ENV)=/.test(v)));
 return image.Id;
}
const worker=checked('worker'),issuer=checked('issuer');
const modes=['source','native','release'];
const plan={
 apply:false,region:'asia-southeast1',existingTrafficChanges:[],enableInvocations:false,
 services:modes.map(mode=>({
  name:'myeongha-family-pilot-'+mode,mode,localDigest:worker,allowUnauthenticated:false,
  minInstances:0,maxInstances:1,concurrency:1,timeoutSeconds:mode==='source'?330:150,
  memory:mode==='release'?'512Mi':'8Gi',cpu:mode==='release'?1:2,
  intendedCaller:mode==='source'?'issuer':'source',
  mounts:['/var/run/pilot/policy.json','/var/run/pilot/db-password','/var/run/pilot/signing.pem']
 })),
 job:{name:'myeongha-family-pilot-issuer',localDigest:issuer,taskCount:1,parallelism:1,maxRetries:0,
  timeoutSeconds:570,execute:false,scheduled:false,providerBudgetMicroUsd:250000,modelDispatchLimit:1,
  caMount:'/var/run/secrets/myeongha-db-ca/ca.pem'},
 blockers:['NO_PRODUCTION_AUTHORITIES','NO_DEDICATED_DB_ROLES','NO_SCHEMA',
 'UNVERIFIED_SERVICE_IDENTITIES','NO_REGISTRY_DIGEST_OR_PRIVATE_INVOKER_CHECK']
};
console.log(JSON.stringify(plan,null,2));
