// Review-only build context. Never authenticates to a registry or deploys.
// Use the pinned Dockerfile and build the worker target only. The QA issuer
// from the editorial checkout is not an ordinary-member job.
import {execFileSync as exec} from 'node:child_process';
import {mkdtempSync,mkdirSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const adapter=process.argv[2];
const expectedEngine='d4b0c449046cad42d1b4b68688f523efd8fe2719';
const expectedEditorial='1a85aa8b29df60399a91d2af65160994d55d50bc';
const git=(cwd,args)=>exec('git',args,{cwd,encoding:'utf8'}).trim();
if(!/^[0-9a-f]{40}$/u.test(adapter??'')||git('.',['rev-parse','HEAD'])!==adapter||
   git('.',['status','--porcelain','--untracked-files=normal']))throw Error('CLEAN_PIN_REQUIRED');
const work=mkdtempSync(join(tmpdir(),'member-zero-worker-'));
function snapshot(repo,ref,name,paths){
 if(git(repo,['rev-parse',ref+'^{commit}'])!==ref)throw Error('SOURCE_PIN');
 const dir=join(work,name);mkdirSync(dir);
 const archive=exec('git',['archive','--format=tar',ref,'--',...paths],{cwd:repo,maxBuffer:256*1024*1024});
 exec('tar',['-xf','-','-C',dir],{input:archive});
}
snapshot('.' ,adapter,'adapter',['package.json','package-lock.json','tsconfig.json','tsconfig.build.json','src',
 'scripts/family-pilot-private-source.mjs','scripts/pilot-runtime/package.json','scripts/pilot-runtime/package-lock.json',
 'scripts/pilot-runtime/main.mjs','scripts/pilot-runtime/database.mjs','scripts/pilot-runtime/identity.mjs',
 'scripts/pilot-runtime/signers.mjs','scripts/pilot-runtime/member-zero-authority.mjs']);
snapshot('../saju-native-2831',expectedEngine,'saju-native-2831',['package.json','package-lock.json','tsconfig.json',
 'tsconfig.build.json','src','scripts/expert-v11-service-*.mjs']);
snapshot('../myeongha-pilot-3460',expectedEditorial,'myeongha-pilot-3460',['tsconfig.json','package.json','apps/api/package.json',
 'packages/domain/package.json','apps/api/src','apps/api/assets/reading-pdf','packages/domain/src',
 'scripts/operations/run-production-family-pilot-job-v1.mjs','docs/architecture/saju-editorial-questions-v1']);
mkdirSync(join(work,'tools'));
for(const path of ['package.json','package-lock.json'])copyFileSync(resolve('ops/pilot-images',path),join(work,'tools',path));
console.log(work);
