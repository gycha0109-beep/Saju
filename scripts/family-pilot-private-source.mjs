import {createServer} from 'node:http';
import {memberZeroAudience} from './pilot-runtime/member-zero-authority.mjs';
import {Readable} from 'node:stream';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,mkdtempSync,rmSync,realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createProductionFamilyPilotSourceHandlerV1} from '../dist/production/family-pilot-source-http-v1.js';
import {createFamilyPilotEngineProofProducerV1,familyPilotNativeChapterEvidenceDigestV1} from '../dist/production/family-pilot-engine-proof-producer-v1.js';
import {familyPilotProofDigestV1,verifyFamilyPilotPreparedSourceV1} from '../dist/production/family-pilot-prepared-source-proof-v1.js';

export const engineCommit='d4b0c449046cad42d1b4b68688f523efd8fe2719';
export const editorialCommit='1a85aa8b29df60399a91d2af65160994d55d50bc';
export const engineVersion='expert-v11-product-integration.1';
const sha=b=>createHash('sha256').update(b).digest('hex');
function pinned(root,commit){
 // The immutable Linux image contains only the engine runtime and the
 // question corpus. Check every shipped script and question before import.
 if(root.href==='file:///saju-native-2831/'||root.href==='file:///myeongha-pilot-3460/'){
  const isEngine=commit===engineCommit;
  if(!isEngine&&commit!==editorialCommit)throw Error('IMAGE_PIN');
  const dir=new URL(isEngine?'scripts/':'docs/architecture/saju-editorial-questions-v1/',root);
  const hash=createHash('sha256');
  for(const f of readdirSync(dir).sort())hash.update(f).update(createHash('sha256').update(readFileSync(new URL(f,dir))).digest());
  if(hash.digest('hex')!==(isEngine?'72a443132f960207cfe5a13cfdfa45c584e9c080b3396da9605129a0e26a18e6':'b30ed80296a00fb00483311f276b6927aad137f43ca5912b1df62638ad0cb776'))throw Error('IMAGE_PIN');
  return;
 }
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
 if(git('rev-parse','HEAD')!==commit||git('status','--porcelain','--untracked-files=normal'))throw Error('SOURCE_PIN');
}

// Run from a clean editorial checkout. Build the pinned engine in a fresh
// workspace. Never accept artifact locations, approval or keys over HTTP.
export function localTestServer(ports){
 if(process.env.NODE_TEST_CONTEXT!=='child-v8'||process.env.K_SERVICE||process.env.CLOUD_RUN_JOB||
    process.env.NODE_ENV==='production'||ports.config.audience!=='local-only')throw Error('LOCAL_ONLY');
 return createPrivateSourceServer(ports);
}
async function createPrivateSourceServer(ports){
 const {config,trust,attest,approveOneRelease,verifyIssuer,readAuthorizedBirth,reserveBuild}=ports;
 if(config.engineCommit!==engineCommit||config.engineVersion!==engineVersion||
    trust.engineCommit!==engineCommit||trust.engineVersion!==engineVersion||
    ![attest,approveOneRelease,verifyIssuer,readAuthorizedBirth,reserveBuild].every(x=>typeof x==='function'))
   throw Error('SOURCE_CONFIG');
 const reconstruct=await loadPinnedProjection();
 const readAuthority=ports.readOrderAuthority;
 const prove=readAuthority?null:createFamilyPilotEngineProofProducerV1(config);
 const handle=createProductionFamilyPilotSourceHandlerV1({
  verifyIssuer,readAuthorizedBirth,reserveBuild,nowMs:Date.now,
  async buildAndProve(q,wire){
   const {lease}=q;
   const order=readAuthority?await readAuthority(lease):null;
   if(readAuthority&&!order)return null;
   const proofWriter=order?createFamilyPilotEngineProofProducerV1({...config,releaseRef:order.releaseRef}):prove;
   const {nativeSourceHash,chapterProvenance,chapterEvidenceHash,preparedSourceBytes}=reconstruct(q);
    // Independent authority must independently reconstruct and approve these
    // digests. No native signing key or generic signing API belongs here.
    const productionNativeAttestation=await attest(Object.freeze({engineCommit,editorialCommit,engineVersion,
     bindingHash:familyPilotProofDigestV1(lease),chapterEvidenceHash,nativeSourceHash,
     preparedSourceHash:sha(preparedSourceBytes)}),wire);
    if(productionNativeAttestation?.payload?.nativeSourceHash!==nativeSourceHash)return null;
    if(readAuthority&&(await readAuthority(lease))?.releaseRef!==order?.releaseRef)return null;
    const engineProof=await proofWriter({lease,preparedSourceBytes,chapterProvenance,productionNativeAttestation});
    return engineProof?{engineProof,preparedSourceBytes}:null;

  },
  async approveOneRelease(args){
   const order=readAuthority?await readAuthority(args.lease):null;
   if(readAuthority&&!order)return null;
   const effectiveTrust=order?{...trust,releaseRef:order.releaseRef}:trust;
   const releaseProof=await approveOneRelease({...args,preparedSourceBytes:Buffer.from(args.preparedSourceBytes)});
   return verifyFamilyPilotPreparedSourceV1({...args,trust:effectiveTrust,releaseProof,nowMs:Date.now()})?.amountKrw===0?releaseProof:null;
  }
 });
 let busy=false;
 return createServer({requestTimeout:15000,headersTimeout:10000,maxHeaderSize:16384},async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Connection','close');
  if(busy||req.method!=='POST'||req.url!=='/internal/family-pilot/source/v1'||req.headers['content-encoding']){
   res.writeHead(busy?429:404).end();return;
  }
  busy=true;
  try{
   const reply=await handle(new Request('https://private.invalid'+req.url,{method:'POST',
    headers:req.headers,body:Readable.toWeb(req),duplex:'half'}));
   const data=Buffer.from(await reply.arrayBuffer());
   res.writeHead(reply.status,Object.fromEntries(reply.headers)).end(data);
  }catch{res.writeHead(503).end()}finally{busy=false}
 });
}

// Production composition is deliberately closed until separately reviewed public
// fingerprints exist. Never permit a runtime flag to promote local test keys.
const approved=new Set(['d755d2651be737827effbf778693b94490f4fab2eaae7b5a1ab219bcc1ab4305.d6e1c325ef17c593bcf06fc64f7d99a9a5eca96abf699955170ddea9c6fd19f6.e369927d51f7a0d2b26dd39df8e1c9579b6f546cf2cb8285793d3f5055b5f725']);
// Exact purpose-scoped public fingerprints registered for ordinary member issuance.
const approvedMemberZero=new Set(['be17bc94ffbfc049a84d1853be2f090b9a009a860f7c6bf9c4c7b1b0ad73be86.411e8703ba593ff661145d960f737eb79443d5b5b599feb6d7a2812ca4b5371f.1637a29a1fd8cc45707d2becc100c89b307ec288540dd1f98e4bb9db578bfbca']);
export function assertAuthorities(ports){
 const fingerprint=k=>sha(k.export({format:'der',type:'spki'}));
 const id=[ports.config.native.verificationKey,ports.trust.engine.verificationKey,
  ports.trust.release.verificationKey].map(fingerprint).join('.');
 if(new Set(id.split('.')).size!==3||!(ports.trust.audience===memberZeroAudience?approvedMemberZero:approved).has(id))throw Error('UNAPPROVED_PILOT_AUTHORITIES');
}
export function productionServer(ports){
 assertAuthorities(ports);
 if((ports.trust.audience===memberZeroAudience)!==(typeof ports.readOrderAuthority==='function'))throw Error('SOURCE_SCOPE');
 return createPrivateSourceServer(ports);
}

export async function loadPinnedProjection(){
 const engineRoot=new URL('../../saju-native-2831/',import.meta.url);
 const editor=new URL('../../myeongha-pilot-3460/',import.meta.url);
 pinned(engineRoot,engineCommit);
 pinned(editor,editorialCommit);
 const dist=new URL('dist/',engineRoot);
 const compiled=createHash('sha256');
 const files=readdirSync(dist,{recursive:true}).filter(p=>p.endsWith('.js')).map(p=>p.replaceAll('\\','/')).sort();
 for(const file of files)compiled.update(file).update(createHash('sha256').update(readFileSync(new URL(file,dist))).digest());
 if(compiled.digest('hex')!=='ad39ba727bb45f43d395e6fcd01cad289f0296900ef8f1cae15561581ea36fb0'||
    sha(readFileSync(new URL('../dist/pilot-editorial.mjs',import.meta.url)))!=='57afe9e9bdc28dae181457950fd6f4f746fb88c27d9edef6de1bf357414c39be')
   throw Error('ARTIFACT_PIN');
 if(realpathSync(process.cwd())!==realpathSync(fileURLToPath(editor)))throw Error('EDITORIAL_ROOT');
 const {buildFamilyPilotNativeSourceViewV1:build}=await import(new URL('scripts/expert-v11-service-delivery-v3.mjs',engineRoot));
 const {projectNativeFamilyPilotEditorialV1:project}=await import('../dist/pilot-editorial.mjs');
 return q=>{
   const dir=mkdtempSync(join(tmpdir(),'pilot-'));
   try{
    const {lease,domains,chapters,period}=q;
    const view=build(q,dir);
    const {nativeSourceHash,chapterProvenance}=view;
    const chapterEvidenceHash=familyPilotNativeChapterEvidenceDigestV1(lease.productId,chapterProvenance);
    if(view.engineVersion!==engineVersion||!chapterEvidenceHash||!/^[a-f0-9]{64}$/.test(nativeSourceHash))return null;
    const preparedSourceBytes=Buffer.from(project({lease,scope:{domains,chapters,period},nativeSourceHash,nativeReader:view.reader}));
    return {nativeSourceHash,chapterProvenance,chapterEvidenceHash,preparedSourceBytes};
   }finally{rmSync(dir,{recursive:true,force:true})}
 };
}
