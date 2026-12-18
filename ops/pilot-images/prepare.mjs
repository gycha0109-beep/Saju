import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync as exec} from 'node:child_process';
import {mkdtempSync,mkdirSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const ctx=mkdtempSync(join(tmpdir(),'pilot-image-'));
function snapshot(repo,ref,dir,paths){
 if(exec('git',['rev-parse',ref+'^{commit}'],{cwd:repo,encoding:'utf8'}).trim()!==ref)throw Error('PIN');
 const target=join(ctx,dir);
 mkdirSync(target);
 const tar=exec('git',['archive','--format=tar',ref,'--',...paths],{cwd:repo,maxBuffer:256*1024*1024});
 exec('tar',['-xf','-','-C',target],{input:tar});
}
snapshot('../myeongha-pilot-3460','1916c97dbac81d01f1e82c25ccacb3edcbcedd31','myeongha-pilot-3460',
 ['tsconfig.json','package.json','apps/api/package.json','packages/domain/package.json','apps/api/src','apps/api/assets/reading-pdf','packages/domain/src','scripts/operations/run-production-family-pilot-job-v1.mjs','docs/architecture/saju-editorial-questions-v1']);
snapshot('../saju-native-2831','d4b0c449046cad42d1b4b68688f523efd8fe2719','saju-native-2831',
 ['package.json','package-lock.json','tsconfig.json','tsconfig.build.json','src','scripts/expert-v11-service-*.mjs']);
snapshot('.','d0fc71d18e3e858a3fb5bffb27ea3762ca358dde','adapter',
 ['package.json','package-lock.json','tsconfig.json','tsconfig.build.json','src','scripts/family-pilot-private-source.mjs','scripts/pilot-runtime/package*.json','scripts/pilot-runtime/database.mjs','scripts/pilot-runtime/identity.mjs','scripts/pilot-runtime/main.mjs','scripts/pilot-runtime/signers.mjs']);
mkdirSync(join(ctx,'tools'));
for(const f of ['package.json','package-lock.json'])copyFileSync(resolve('ops/pilot-images',f),join(ctx,'tools',f));
const adapter='scripts/family-pilot-private-source.mjs';
const source=readFileSync(adapter,'utf8').replaceAll('\r\n','\n');
if(createHash('sha256').update(source).digest('hex')!=='40d1b7fb15f4f6ff56f24a34f69a757c6f7a83e61d3f2d16e430b74091cb63a9')throw Error('ADAPTER_PIN');
writeFileSync(join(ctx,'adapter',adapter),source);
console.log(ctx);
