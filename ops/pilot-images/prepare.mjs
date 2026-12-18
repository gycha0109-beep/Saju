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
snapshot('../myeongha-pilot-3460','1a85aa8b29df60399a91d2af65160994d55d50bc','myeongha-pilot-3460',
 ['tsconfig.json','package.json','apps/api/package.json','packages/domain/package.json','apps/api/src','apps/api/assets/reading-pdf','packages/domain/src','scripts/operations/run-production-family-pilot-job-v1.mjs','docs/architecture/saju-editorial-questions-v1']);
snapshot('../saju-native-2831','d4b0c449046cad42d1b4b68688f523efd8fe2719','saju-native-2831',
 ['package.json','package-lock.json','tsconfig.json','tsconfig.build.json','src','scripts/expert-v11-service-*.mjs']);
snapshot('.','d0fc71d18e3e858a3fb5bffb27ea3762ca358dde','adapter',
 ['package.json','package-lock.json','tsconfig.json','tsconfig.build.json','src','scripts/family-pilot-private-source.mjs','scripts/pilot-runtime/package*.json','scripts/pilot-runtime/database.mjs','scripts/pilot-runtime/identity.mjs','scripts/pilot-runtime/main.mjs','scripts/pilot-runtime/signers.mjs']);
mkdirSync(join(ctx,'tools'));
for(const f of ['package.json','package-lock.json'])copyFileSync(resolve('ops/pilot-images',f),join(ctx,'tools',f));
const adapter='scripts/family-pilot-private-source.mjs';
const source=readFileSync(adapter,'utf8').replaceAll('\r\n','\n');
if(createHash('sha256').update(source).digest('hex')!=='f3ea659fea0fe644dc498f29842928690cfd8274179c887fed723e7fadd6f38a')throw Error('ADAPTER_PIN');
writeFileSync(join(ctx,'adapter',adapter),source);
const db='scripts/pilot-runtime/database.mjs';
const dbSource=readFileSync(db,'utf8').replaceAll('\r\n','\n');
if(createHash('sha256').update(dbSource).digest('hex')!=='2a98269c686f2ef07147d9720bcadc95331ae1ac5996099f6d1a568c84903aa1')throw Error('DB_ADAPTER_PIN');
writeFileSync(join(ctx,'adapter',db),dbSource);
const main='scripts/pilot-runtime/main.mjs';
const mainSource=readFileSync(main,'utf8').replaceAll('\r\n','\n');
if(createHash('sha256').update(mainSource).digest('hex')!=='cca27b4e3e94d49308654d8a2b752e1e930d1b5dd4e340745ad501deb4aa2c0c')throw Error('CLOUD_RUN_MOUNT_ADAPTER_PIN');
writeFileSync(join(ctx,'adapter',main),mainSource);
console.log(ctx);
