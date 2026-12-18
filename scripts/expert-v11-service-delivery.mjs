import {createHash,createPublicKey,generateKeyPairSync,sign,verify} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {isDeepStrictEqual} from 'node:util';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import process from 'node:process';
import console from 'node:console';
import {executeSyntheticHandoff,verifySyntheticHandoff,sampleRequest} from './expert-v11-service-handoff.mjs';

export const DELIVERY_VERSION='myeongha-expert-v11-service-delivery-v2';
export const MAX_DELIVERY_BYTES=128*1024;
const DOMAIN='myeongha/saju/expert-v11/service-delivery/v2\0';
const SECTION_IDS=['domain-judgment','natal-structure','strengths-constraints','interactions','dayun-changes','period-flows','practical-guidance'];
const canonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const digest=v=>createHash('sha256').update(canonical(v)).digest('hex');
const rawDigest=v=>createHash('sha256').update(v).digest('hex');
const bytes=v=>Buffer.byteLength(JSON.stringify(v));
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const uniqueObjects=a=>[...new Map(a.map(x=>[canonical(x),x])).values()];

export function readNativeGraph(raw){
 return openNativeGraph(JSON.parse(raw.toString('utf8')));
}
export function openNativeGraph(graph){
 check(graph.version==='native-object-graph-v1'&&(Array.isArray(graph.nodes)||typeof graph.getNode==='function'),'Invalid native graph');
 const node=t=>t?.[0]==='ref'?(graph.getNode?graph.getNode(t[1]):graph.nodes[t[1]]):t;
 const child=(t,k)=>{const n=node(t);return n?.[0]==='object'?n[1].find(x=>x[0]===k)?.[1]:n?.[0]==='array'&&Number.isInteger(k)?n[1][k]:undefined;};
 const at=(t,path)=>path.reduce((x,k)=>child(x,k),t);
 const list=t=>node(t)?.[0]==='array'?node(t)[1]:[];
 const scalar=t=>t?.[0]==='scalar'?t[1]:t?.[0]==='number'?Number(t[1]):undefined;
 const present=t=>{const n=node(t);return !!n&&!['undefined','hole'].includes(n[0])&&(n[0]==='array'||n[0]==='object'?n[1].length>0:n[0]!=='scalar'||n[1]!==null&&n[1]!=='');};
 const response=child(graph.root,'response');
 const reviews=list(at(response,['product','reviews']));
 const catalogs={
  subject:list(child(response,'evidenceCatalog')),
  target:list(at(response,['product','partnerEvidence','evidenceCatalog']))
 };
 const maps=Object.fromEntries(Object.entries(catalogs).map(([role,rows])=>[role,new Map(rows.map((t,i)=>[scalar(child(t,'claimId')),{token:t,index:i}]))]));
 function claim(role,id){return maps[role]?.get(id);}
 function field(role,id,path){const c=claim(role,id);return c?at(c.token,['value',...path]):undefined;}
 function decode(t,memo=new Map()){
  if(!t)return undefined;
  if(t[0]==='scalar')return t[1];
  if(t[0]==='number')return Number(t[1]);
  if(t[0]==='undefined'||t[0]==='hole')return undefined;
  check(t[0]==='ref','Invalid node reference');
  const i=t[1],n=node(t);
  if(memo.has(i))return memo.get(i);
  if(n[0]==='date')return new Date(n[1]);
  const out=n[0]==='array'?[]:Object.create(null);memo.set(i,out);
  if(n[0]==='array'){for(const [j,v] of n[1].entries())if(v[0]!=='hole')out[j]=decode(v,memo);out.length=n[1].length;}
  else if(n[0]==='object')for(const [k,v] of n[1])out[k]=decode(v,memo);
  else throw Error('Invalid graph node');
  return out;
 }
 const review=(chapterId)=>{const i=reviews.findIndex(t=>scalar(at(t,['result','chapterId']))===chapterId);return i<0?null:{index:i,token:child(reviews[i],'result')};};
 const responseField=path=>at(response,path);
 return {node,child,at,list,scalar,present,claim,field,review,decode,responseField,rootField:path=>at(graph.root,path)};
}

export function buildPacketSet(readerSource,raw,{logical=false,nativeGraph,archiveDigest,packetSink}={}){
 const graph=nativeGraph??readNativeGraph(raw);
 const byRole={subject:new Map(readerSource.evidence.subject.map(x=>[x.claimId,x])),target:new Map(readerSource.evidence.target.map(x=>[x.claimId,x]))};
 const archiveHash=archiveDigest??rawDigest(raw);
 const packets=packetSink??new Map(),metadataHashes=new Map();
 function put(packet){
  const hash=digest(packet);check(logical||bytes(packet)<=MAX_DELIVERY_BYTES,'Delivery packet exceeds 128KiB: '+packet.kind);
  packets.set(hash,packet);return hash;
 }
 function sourceRef(role,claimId,path=[]){
  const row=byRole[role].get(claimId),native=graph.claim(role,claimId),token=graph.field(role,claimId,path);
  check(row&&native&&row.nativeClaimIndex===native.index&&row.indexVerified&&!row.unresolvedUpstreamClaimRefs.length&&token,'Unresolved claim field: '+claimId);
  const key=role+':'+claimId;
  if(!metadataHashes.has(key)){
   const {sourceRefs,factRefs,upstreamClaimRefs,ruleRefs,...rest}=row;
   metadataHashes.set(key,put({kind:'claim-metadata',role,...rest,sourceRefs:putList(sourceRefs,'source-refs'),factRefs:putList(factRefs,'fact-refs'),upstreamClaimRefs:putList(upstreamClaimRefs,'upstream-claim-ids'),ruleRefs:putList(ruleRefs,'rule-refs')}));
  }
  return {role,claimId,path,nativeClaimIndex:native.index,tokenHash:digest(token),metadataHash:metadataHashes.get(key)};
 }
 function bind(ref){
  const role=readerSource.charts[0].personRef===ref.personRef?'subject':'target';
  check(byRole[role].get(ref.claimId)?.snapshotId===ref.snapshotId,'Wrong claim subject');
  return sourceRef(role,ref.claimId);
 }
 function panelRefs(panel){return uniqueObjects([...panel.claimRefs.map(bind),...panel.pairEvidence.flatMap(p=>p.claimRefs.map(bind)),...panel.children.flatMap(panelRefs)]);}
 function putList(items,listKind){
  const pages=[];let page=[],size=bytes({kind:'list',listKind,items:[]});
  const overhead=size;
  for(const item of items){
   const added=bytes(item)+(page.length?1:0);
   if(size+added>MAX_DELIVERY_BYTES){
    if(page.length){pages.push(put({kind:'list',listKind,items:page}));page=[];size=overhead;}else check(logical,'Single list item exceeds limit: '+listKind);
   }
   check(logical||size+bytes(item)+(page.length?1:0)<=MAX_DELIVERY_BYTES,'Single list item exceeds limit: '+listKind);
   size+=bytes(item)+(page.length?1:0);page.push(item);
  }
  if(page.length)pages.push(put({kind:'list',listKind,items:page}));
  return {count:items.length,pages};
 }
 function panelPacket(panel,path){
  const native=graph.responseField(path);
  check(native&&graph.scalar(graph.child(native,'id'))===panel.id,'Native panel binding mismatch');
  const paragraphRefs=panel.paragraphs.map(text=>put({kind:'paragraph',text}));
  const pairEvidence=panel.pairEvidence.map(p=>({personRef:p.personRef,snapshotId:p.snapshotId,factPaths:putList(p.factPaths,'fact-paths'),claimRefs:putList(p.claimRefs.map(bind),'claim-refs'),unresolvedClaimRefs:p.unresolvedClaimRefs}));
  return put({kind:'panel',panel:{id:panel.id,title:panel.title,coverage:panel.coverage,state:panel.state,meaningState:panel.meaningState??null,nativePanelRef:{path,tokenHash:digest(native)},sourceRefs:putList(panel.sourceRefs,'source-refs'),claimRefs:putList(panel.claimRefs.map(bind),'claim-refs'),unresolvedClaimRefs:panel.unresolvedClaimRefs,pairEvidence,paragraphRefs:putList(paragraphRefs,'paragraph-refs'),children:panel.children.map((p,i)=>panelPacket(p,[...path,'detail',i]))}});
 }
 function selector(role,id,path){const t=graph.field(role,id,path);return graph.present(t)?sourceRef(role,id,path):null;}
 function sectionFields(domainPanel,selected){
  const out=Object.fromEntries(SECTION_IDS.map(id=>[id,[]]));
  const push=(s,role,id,path)=>{const x=selector(role,id,path);if(x)out[s].push(x);};
  for(const ref of domainPanel.claimRefs){
   const {claimId:id}=ref,role='subject',v=graph.field(role,id,[]);
   const wrapped=graph.child(v,'value'),base=wrapped?['value']:[];
   const at=path=>graph.field(role,id,[...base,...path]);
   const stage=graph.scalar(graph.child(v,'stage'));
   out['domain-judgment'].push(sourceRef(role,id));
   for(const k of ['occurrences','stars','palaceOccurrences','rule','structures','pattern','functions','palaceFunctions'])push('natal-structure',role,id,[...base,k]);
   for(const k of ['functions','palaceFunctions','supportiveLocalPaths','limitedLocalPaths','relevantMethods','diseases','medicines','pressure','pressures','patternState'])push('strengths-constraints',role,id,[...base,k]);
   for(const k of ['routes','interactionPairs','localOppositions','regulating','settlements','foodKill','officerResource','peerWealth','effects','contacts','confirmedContactEffects','medicines','pressure','pressures'])push('interactions',role,id,[...base,k]);
   for(const k of ['scope','holds','unresolvedUpstreamIds'])push('practical-guidance',role,id,[...base,k]);
   // A relationship contact evaluator may produce an explicit empty result. Bind its
   // actual checked arrays and associated caution, not a fictitious interaction.
   if(domainPanel.id==='romance'){
    for(const k of ['effects','confirmedContactEffects']){
     const token=at([k]);if(graph.node(token)?.[0]==='array'&&!graph.present(token)){
      out.interactions.push({...sourceRef(role,id,[...base,k]),observation:'evaluated_empty'});
      const text=at(['paragraphs']);if(graph.present(text))out.interactions.push({...sourceRef(role,id,[...base,'paragraphs']),observation:'withheld_context'});
     }
    }
   }
   // Source-native health stage distinctions, not medical assertions.
   if(stage==='core'||stage==='evidence')push('natal-structure',role,id,['text']);
   if(stage==='balance'||stage==='evidence')push('strengths-constraints',role,id,['text']);
   if(stage==='balance'&&graph.list(graph.field(role,id,['recordRefs'])).length)push('interactions',role,id,['recordRefs']);
   if(stage==='limit')push('practical-guidance',role,id,['text']);
   if(stage==='time')push('period-flows',role,id,['text']);
   for(const k of ['temporal','starTemporal','palaceTemporal']){
    const t=at([k]);if(!graph.present(t))continue;
    push('period-flows',role,id,[...base,k]);
    const periods=graph.list(graph.child(t,'periods'));
    periods.forEach((p,i)=>{if(graph.scalar(graph.child(p,'kind'))==='dayun'){
     const independent=graph.child(p,'independent');
     if(graph.present(independent))push('dayun-changes',role,id,[...base,k,'periods',i,'independent']);
    }});
   }
   push('dayun-changes',role,id,[...base,'independentDayunRecords']);
   push('period-flows',role,id,[...base,'timeChanges']);
   if(graph.present(at(['researchEvidence']))){
    for(const k of ['natalFacts','methodEvidence'])push('natal-structure',role,id,[...base,'researchEvidence',k]);
    for(const k of ['methodEvidence','resourcePressure','wealthResource','fuyi'])push('strengths-constraints',role,id,[...base,'researchEvidence',k]);
    for(const k of ['chains','resourcePressure','wealthResource','fuyi'])push('interactions',role,id,[...base,'researchEvidence',k]);
    push('period-flows',role,id,[...base,'researchEvidence','temporal']);
    // Academic time records retain their exact scope; no dayun inference from a monthly row.
    const frames=graph.list(at(['researchEvidence','temporal','frames']));
    frames.forEach((f,i)=>{const scope=graph.scalar(graph.child(f,'scope'));const kind=graph.scalar(graph.child(f,'kind'));const layers=graph.list(graph.child(f,'layers')).map(graph.scalar);if((scope==='dayun'||kind==='dayun'||layers.length>0&&layers.every(l=>typeof l==='string'&&l.startsWith('occurrence/dayun/')))&&graph.list(graph.child(f,'records')).length)push('dayun-changes',role,id,[...base,'researchEvidence','temporal','frames',i]);});
   }
  }
  // Each independent review is bound to its own integration claim and original graph location.
  // Empty *evaluated* relation arrays mean no confirmed observation, never a positive result.
  const addReview=(section,chapter,path,{evaluated=false}={})=>{
   const review=graph.review(chapter.id),claimId=chapter.claimRefs.find(ref=>byRole.subject.get(ref.claimId)?.claimType==='EXPERT_V11_PRODUCT_INTEGRATION')?.claimId;
   if(!review||!claimId)return;
   check(graph.scalar(graph.child(review.token,'snapshotId'))===readerSource.charts[0].snapshotId&&graph.scalar(graph.child(review.token,'personRef'))===readerSource.charts[0].personRef,'Review subject mismatch');
   const token=graph.at(review.token,path),n=graph.node(token);
   if(!graph.present(token)&&!(evaluated&&n?.[0]==='array'))return;
   out[section].push({...sourceRef('subject',claimId),kind:'review-field',chapterId:chapter.id,reviewIndex:review.index,path,tokenHash:digest(token),observation:!graph.present(token)?'evaluated_empty':graph.scalar(graph.child(token,'state'))==='withheld'?'evaluated_withheld':'source_value'});
  };
  for(const chapter of selected){
   const review=graph.review(chapter.id);
   if(!review)continue;
   const field=(k)=>graph.child(review.token,k);
   const add=(section,k,options)=>addReview(section,chapter,[k],options);
   if(field('paths')&&field('connections')){
    add('natal-structure','paths');add('strengths-constraints','paths');add('strengths-constraints','findings');
    add('interactions','connections',{evaluated:true});add('interactions','controls',{evaluated:true});
    add('period-flows','time');add('practical-guidance','conditions');add('practical-guidance','requiredInputs');
   }
   if(field('pathRows')&&field('independentPairs')){
    add('natal-structure','pathRows');add('strengths-constraints','functions');
    add('interactions','independentPairs',{evaluated:true});add('period-flows','temporalFunctions');
    add('practical-guidance','requiredContext');add('practical-guidance','contextStatus');
   }
   if(field('findings')&&field('relationshipEffect')){
    const findings=graph.list(field('findings'));
    findings.forEach((f,i)=>{
     const id=graph.scalar(graph.child(f,'id'));
     if(typeof id!=='string')return;
     if(/(?:constraint|condition|root_working|direction|star_palace|personal_)/u.test(id))addReview('strengths-constraints',chapter,['findings',i]);
     if(/(?:direction|star_palace_link|pair_period_coexistence|business_pair_boundary)/u.test(id))addReview('interactions',chapter,['findings',i]);
     if(/(?:formation|exposure|existing_|long_local_change|period_coexistence)/u.test(id))addReview('period-flows',chapter,['findings',i]);
    });
    add('practical-guidance','requiredInputs');add('practical-guidance','relationshipEffect');
   }
   if(field('resource')&&field('officerRoutes')){
    add('strengths-constraints','resource');add('strengths-constraints','peer');
    for(const k of ['officerRoutes','pairs','diseases','medicines','rescues','regulation'])add('interactions',k,{evaluated:true});
    add('period-flows','times');add('practical-guidance','holds');
   }
   if(field('activities')&&field('bridges')){
    add('natal-structure','axes');add('strengths-constraints','activities');
    for(const k of ['bridges','oppositions','chainReviews'])add('interactions',k,{evaluated:true});
    add('period-flows','temporal');add('practical-guidance','neededInputs');add('practical-guidance','taskContext');add('practical-guidance','contextState');
   }
  }
  // Health-specific time claims already bind native records. Include only exact independent dayun matches.
  if(domainPanel.id==='health'){
   const healthTime=readerSource.chapters.find(c=>c.id==='health.time');
   const timeIds=healthTime?panelRefs(healthTime).filter(x=>x.role==='subject').map(x=>x.claimId):[];
   for(const id of [...new Set(timeIds)]){
    const v=graph.field('subject',id,[]),stage=graph.scalar(graph.child(v,'stage')),text=graph.scalar(graph.child(v,'text'));
    const recordIds=new Set(graph.list(graph.child(v,'recordRefs')).map(graph.scalar));
    const upstream=new Set(byRole.subject.get(id)?.upstreamClaimRefs??[]);
    const independentFrames=readerSource.periods.find(p=>p.personRef===readerSource.charts[0].personRef)?.scenarios.flatMap(s=>s.frames.filter(f=>f.layers.length===1&&f.layers[0].kind==='dayun'&&f.dayunKnown))??[];
    const exact=independentFrames.some(f=>f.records.some(r=>r.recordRefs.some(x=>recordIds.has(x))&&r.claimIds.some(x=>upstream.has(x))));
    if(stage==='time'&&typeof text==='string'&&text.startsWith('대운 ')&&exact){
     push('dayun-changes','subject',id,['text']);push('dayun-changes','subject',id,['recordRefs']);
    }
   }
  }
  return out;
 }
 const domainPackets=[],chapterPackets=[];
 const natalHash=readerSource.natal?panelPacket(readerSource.natal,['natal']):null;
 const natalRefs=readerSource.natal?panelRefs(readerSource.natal):[];
 const approved=readerSource.registry;
 for(const domain of readerSource.domains){
  const selected=readerSource.chapters.filter(c=>approved.find(a=>a.id===c.id)?.domain===domain.id);
  if(!selected.length)continue;
  const own=sectionFields(domain,selected),domainPanel=panelPacket(domain,['domains',readerSource.domains.indexOf(domain)]);
  const selectedPanels=selected.map(c=>({id:c.id,hash:panelPacket(c,['chapters',readerSource.chapters.indexOf(c)]),approval:c.approval}));
  const sections=SECTION_IDS.map(id=>{
   const fields=uniqueObjects(own[id]);
   const contextRefs=id==='natal-structure'?natalRefs:[];
   const limits=id==='practical-guidance'?selected.map(c=>({chapterId:c.id,limit:c.approval.limit,panelHash:selectedPanels.find(x=>x.id===c.id).hash,claimRefs:putList(c.claimRefs.map(bind),'claim-refs')})):[];
   const unitRefs=id==='domain-judgment'?[domainPanel]:id==='natal-structure'&&natalHash?[natalHash]:[];
   const substantive=fields.length>0||contextRefs.length>0||limits.length>0;
   // Data presence is distinct from a positive verdict. Explicit native hold remains.
   const onlyEmpty=fields.length>0&&fields.every(f=>['evaluated_empty','evaluated_withheld','withheld_context'].includes(f.observation));
   const state=!substantive||onlyEmpty?'withheld':id==='practical-guidance'?'bounded_application_only':domain.coverage==='withheld'?'withheld':'source_linked_conditional';
   const result={kind:'section',domainId:domain.id,sectionId:id,state,sourceFields:putList(fields,'source-fields'),contextRefs:putList(contextRefs,'context-refs'),unitRefs,limits,reason:!substantive?'No domain-specific native field supporting this section; do not infer':onlyEmpty?'Native evaluator recorded no confirmed relation; preserve withheld':null,officialSupport:'unapproved'};
   return {id,state,linked:substantive,hash:put(result)};
  });
  const header={kind:'domain',domainId:domain.id,sections,panelHash:domainPanel,chapters:selectedPanels.map(x=>x.id)};
  const domainHash=put(header);domainPackets.push({id:domain.id,hash:domainHash,sections});
  for(const c of selectedPanels)chapterPackets.push({id:c.id,hash:put({kind:'chapter',chapterId:c.id,domainId:domain.id,approval:c.approval,panelHash:c.hash,sections:sections.map(({id,hash})=>({id,hash}))})});
 }
 // Compare exact original panel text, direction, and evidence rather than duplicating either catalog.
 const originalPanels=graph.list(graph.responseField(['panels']));
 const compatibility=readerSource.compatibility.map(p=>panelPacket(p,['panels',originalPanels.findIndex(t=>graph.scalar(graph.child(t,'id'))===p.id)]));
 const periodRefs=readerSource.periods.map(p=>({personRef:p.personRef,snapshotId:p.snapshotId,requestedPeriod:p.requestedPeriod,scenarios:p.scenarios.map(s=>({scenarioRef:s.scenarioRef,chronologyClaimId:s.chronologyClaimId,frames:s.frames.map(f=>({frameId:f.frameId,start:f.start,endExclusive:f.endExclusive,layers:f.layers,eligible:f.eligible,dayunKnown:f.dayunKnown,finalClaimId:f.finalClaimId,holdReasons:f.holdReasons,recordCount:f.records.length}))}))}));
 // Preserve each person's period data in the original signed archive, with independently addressable frames.
 const legacyPeriods=logical?[]:periodRefs.map(p=>({personRef:p.personRef,snapshotId:p.snapshotId,requestedPeriod:p.requestedPeriod,scenarios:p.scenarios.map(s=>({scenarioRef:s.scenarioRef,chronologyClaimId:s.chronologyClaimId,frameHashes:s.frames.map(f=>put({kind:'frame',personRef:p.personRef,snapshotId:p.snapshotId,...f}))}))}));
 const periods=logical?readerSource.periods.map(p=>({personRef:p.personRef,snapshotId:p.snapshotId,requestedPeriod:p.requestedPeriod,requestedInterval:p.requestedInterval,scenarios:p.scenarios.map(s=>({scenarioRef:s.scenarioRef,chronologyClaimId:s.chronologyClaimId,primaryCount:s.primaryCount,seriesHash:put({kind:'period-series',personRef:p.personRef,snapshotId:p.snapshotId,series:Object.fromEntries(Object.entries(s.series).map(([k,v])=>[k,Array.isArray(v)?{kind:'list',value:putList(v,'period-series-'+k)}:{kind:'scalar',value:v}]))}),frameHashes:s.frames.map((f,i)=>put({kind:'frame',personRef:p.personRef,snapshotId:p.snapshotId,frameRole:i<s.primaryCount?'primary':'parent',...f,records:putList(f.records,'period-records')}))}))})):legacyPeriods;
 const directory={version:DELIVERY_VERSION,archiveHash,engineVersion:readerSource.engineVersion,authorityHash:readerSource.authorityHash,charts:readerSource.charts,relationshipContext:readerSource.relationshipContext,domains:domainPackets.map(({id,hash})=>({id,hash})),chapters:chapterPackets,compatibility,periods,constraints:readerSource.constraints};
 check(logical||bytes(directory)<=MAX_DELIVERY_BYTES,'Delivery directory exceeds 128KiB');
 return {directory,packets,domainPackets,chapterPackets};
}

export function createDelivery(archive,request,trust,signingKey){
 check(verifySyntheticHandoff(archive.envelope,archive.raw,request,trust),'Source archive verification failed');
 check(signingKey?.type==='private'&&signingKey.asymmetricKeyType==='ed25519','Synthetic Ed25519 key required');
 const {directory,packets,domainPackets,chapterPackets}=buildPacketSet(archive.envelope.readerSource,archive.raw);
 const payload={version:DELIVERY_VERSION,issuer:trust.issuer,audience:trust.audience,keyId:trust.keyId,engineCommit:trust.engineCommit,requestHash:digest(request),nativeGraphHash:rawDigest(archive.raw),sourceReceiptHash:digest(archive.envelope),directoryHash:digest(directory),officialIssueAuthorized:false,maySell:false};
 const signature=sign(null,Buffer.from(DOMAIN+digest(payload)),signingKey).toString('base64url');
 const receipt={payload,signature,directory};
 check(bytes(receipt)<=MAX_DELIVERY_BYTES,'Signed delivery exceeds 128KiB');
 return {receipt,packets,domainPackets,chapterPackets};
}
export function generateSyntheticDelivery(request,trust,signingKey){
 const archive=executeSyntheticHandoff(request,{...trust,signingKey});
 return {archive,delivery:createDelivery(archive,request,trust,signingKey)};
}
export function verifyDelivery(receipt,packets,archive,request,trust){
 try{
  if(!verifyDeliveryReceipt(receipt,request,trust)||!verifySyntheticHandoff(archive.envelope,archive.raw,request,trust))return false;
  const {payload,signature,directory}=receipt;
  if(bytes(receipt)>MAX_DELIVERY_BYTES||payload.version!==DELIVERY_VERSION||payload.issuer!==trust.issuer||payload.audience!==trust.audience||payload.keyId!==trust.keyId||payload.engineCommit!==trust.engineCommit||payload.requestHash!==digest(request)||payload.nativeGraphHash!==rawDigest(archive.raw)||payload.sourceReceiptHash!==digest(archive.envelope)||payload.directoryHash!==digest(directory)||payload.officialIssueAuthorized!==false||payload.maySell!==false||!verify(null,Buffer.from(DOMAIN+digest(payload)),trust.verificationKey,Buffer.from(signature,'base64url')))return false;
  const expected=buildPacketSet(archive.envelope.readerSource,archive.raw);
  if(digest(expected.directory)!==digest(directory)||expected.packets.size!==packets.size)return false;
  for(const [hash,packet] of expected.packets){if(!packets.has(hash)||digest(packets.get(hash))!==hash||digest(packet)!==hash||bytes(packets.get(hash))>MAX_DELIVERY_BYTES)return false;}
  return true;
 }catch{return false;}
}
export function graphFieldToken(graph,ref){
 const claim=graph.claim(ref.role,ref.claimId);
 let token;
 if(ref.kind==='review-field'){
  const review=graph.review(ref.chapterId);
  check(review&&review.index===ref.reviewIndex&&graph.scalar(graph.child(claim?.token,'subject'))===ref.chapterId,'Review claim mismatch');
  token=graph.at(review.token,ref.path);
 }else token=graph.field(ref.role,ref.claimId,ref.path);
 check(claim&&claim.index===ref.nativeClaimIndex&&token&&digest(token)===ref.tokenHash,'Invalid native field');
 return token;
}
function resolveGraphField(graph,ref){return graph.decode(graphFieldToken(graph,ref));}
export function resolveField(raw,ref,expectedArchiveHash){
 check(rawDigest(raw)===expectedArchiveHash,'Native archive hash mismatch');
 return resolveGraphField(readNativeGraph(raw),ref);
}
export function readPacket(receipt,packets,hash){
 check(typeof hash==='string'&&/^[a-f0-9]{64}$/.test(hash),'Invalid content reference');
 const packet=packets.get(hash);
 check(packet&&digest(packet)===hash&&bytes(packet)<=MAX_DELIVERY_BYTES,'Invalid content packet');
 // Caller must verify full receipt/archive first; only traverse signed directory and packet references.
 check(receipt.directory.version===DELIVERY_VERSION,'Wrong version');return packet;
}

export function verifyDeliveryReceipt(receipt,request,trust){
 try{
  const {payload,signature,directory}=receipt;
  const c=directory.constraints,expectedCharts=[request.subject,...(request.target?[request.target]:[])];
  if(bytes(receipt)>MAX_DELIVERY_BYTES||payload.version!==DELIVERY_VERSION||directory.version!==DELIVERY_VERSION||payload.issuer!==trust.issuer||payload.audience!==trust.audience||payload.keyId!==trust.keyId||payload.engineCommit!==trust.engineCommit||payload.requestHash!==digest(request)||payload.directoryHash!==digest(directory)||payload.nativeGraphHash!==directory.archiveHash||payload.officialIssueAuthorized!==false||payload.maySell!==false||c.researchOnly!==true||c.officialIssueAuthorized!==false||c.productReleaseAuthorized!==false||c.maySell!==false||c.mayGenerateNewMeaning!==false||directory.charts.length!==expectedCharts.length||directory.chapters.length!==request.chapters.length||new Set(directory.chapters.map(x=>x.id)).size!==request.chapters.length||directory.chapters.some(x=>!request.chapters.includes(x.id)||x.id==='romance.reunion')||directory.charts.some((x,i)=>x.personRef!==expectedCharts[i].personRef||x.birthRevisionId!==expectedCharts[i].birthRevisionId||x.role!==(i===0?'subject':'target'))||trust.verificationKey.type!=='public'||trust.verificationKey.asymmetricKeyType!=='ed25519')return false;
  return verify(null,Buffer.from(DOMAIN+digest(payload)),trust.verificationKey,Buffer.from(signature,'base64url'));
 }catch{return false;}
}
export function openDeliveryReader(receipt,request,trust,readPacketByHash){
 check(verifyDeliveryReceipt(receipt,request,trust),'Unverified delivery receipt');
 const packet=hash=>{check(typeof hash==='string'&&/^[a-f0-9]{64}$/.test(hash),'Invalid packet hash');const p=readPacketByHash(hash);check(p&&digest(p)===hash&&bytes(p)<=MAX_DELIVERY_BYTES,'Invalid content packet');return p;};
 return createPacketReader(receipt.directory,packet);
}
export function createPacketReader(directory,packet){
 const list=descriptor=>{
  const items=descriptor.pages.flatMap(hash=>{const p=packet(hash);check(p.kind==='list','Wrong list packet');return p.items;});
  check(items.length===descriptor.count,'List length mismatch');return items;
 };
 const panel=hash=>{
  const p=packet(hash);check(p.kind==='panel','Wrong panel packet');const v=p.panel;
  return {...v,paragraphs:list(v.paragraphRefs).map(h=>{const x=packet(h);check(x.kind==='paragraph','Wrong paragraph packet');return x.text;}),sourceRefs:list(v.sourceRefs),claimRefs:list(v.claimRefs),pairEvidence:v.pairEvidence.map(x=>({...x,factPaths:list(x.factPaths),claimRefs:list(x.claimRefs)})),children:v.children.map(panel)};
 };
 function selectChapter(id){
  const entry=directory.chapters.find(c=>c.id===id);check(entry,'Unselected or unsupported chapter');
  const item=packet(entry.hash);check(item.kind==='chapter'&&item.chapterId===id,'Chapter identity mismatch');
  const sections=item.sections.map(s=>{const p=packet(s.hash);check(p.kind==='section'&&p.sectionId===s.id&&p.domainId===item.domainId,'Section identity mismatch');return {...p,sourceFields:list(p.sourceFields),contextRefs:list(p.contextRefs),limits:p.limits.filter(l=>l.chapterId===id).map(l=>({...l,claimRefs:list(l.claimRefs)}))};});
  return {...item,panel:panel(item.panelHash),sections};
 }
 function resolveMetadata(ref){
  const row=packet(ref.metadataHash);
  check(row.kind==='claim-metadata'&&row.role===ref.role&&row.claimId===ref.claimId&&row.nativeClaimIndex===ref.nativeClaimIndex&&row.indexVerified===true,'Claim metadata identity mismatch');
  return {...row,sourceRefs:list(row.sourceRefs),factRefs:list(row.factRefs),upstreamClaimRefs:list(row.upstreamClaimRefs),ruleRefs:list(row.ruleRefs)};
 }
 return {selectChapter,resolveMetadata,panel,list,packet};
}
export function openVerifiedDelivery(receipt,packets,archive,request,trust){
 check(verifyDelivery(receipt,packets,archive,request,trust),'Unverified delivery archive');
 const reader=openDeliveryReader(receipt,request,trust,hash=>packets.get(hash)),graph=readNativeGraph(archive.raw);
 function resolve(ref){return {metadata:reader.resolveMetadata(ref),value:resolveGraphField(graph,ref)};}
 function resolvePanelSource(ref){const token=graph.responseField(ref.path);check(token&&digest(token)===ref.tokenHash,'Native panel ref mismatch');return graph.decode(token);}
 return {...reader,resolve,resolvePanelSource};
}
const FIELD_VERSION='myeongha-expert-v11-field-delivery-v1';
const FIELD_DOMAIN='myeongha/saju/expert-v11/field-delivery/v1\0';
export function selectedRefs(reader,chapterId){
 const c=reader.selectChapter(chapterId);
 const panelRefs=p=>[...p.claimRefs,...p.pairEvidence.flatMap(x=>x.claimRefs),...p.children.flatMap(panelRefs)];
 return [...panelRefs(c.panel),...c.sections.flatMap(s=>[...s.sourceFields,...s.contextRefs,...s.limits.flatMap(l=>l.claimRefs)])];
}
function pageNativeField(graph,root){
 const packets=new Map();
 function put(p){check(bytes(p)<=MAX_DELIVERY_BYTES,'Field packet over limit');const h=digest(p);packets.set(h,p);return h;}
 function list(items,listKind){
  const pages=[];let page=[],size=bytes({kind:'list',listKind,items:[]});const overhead=size;
  for(const x of items){
   const add=bytes(x)+(page.length?1:0);
   if(size+add>MAX_DELIVERY_BYTES){check(page.length,'Native field item exceeds limit');pages.push(put({kind:'list',listKind,items:page}));page=[];size=overhead;}
   check(size+bytes(x)+(page.length?1:0)<=MAX_DELIVERY_BYTES,'Native field item exceeds limit');
   size+=bytes(x)+(page.length?1:0);page.push(x);
  }
  if(page.length)pages.push(put({kind:'list',listKind,items:page}));return {count:items.length,pages};
 }
 const rows=[],seen=new Set(),pending=[root];
 while(pending.length){
  const t=pending.pop();if(t?.[0]!=='ref'||seen.has(t[1]))continue;
  const id=t[1],n=graph.node(t);check(n&&['object','array','date'].includes(n[0]),'Invalid native field node');
  seen.add(id);
  const [type,value]=n;
  if(type==='object'||type==='array'){
   for(const x of value)pending.push(type==='object'?x[1]:x);
   const row={id,type,value};
   rows.push(bytes(row)<MAX_DELIVERY_BYTES/2?row:{id,type,entries:list(value,'node-members')});
  }else rows.push({id,type,value});
 }
 rows.sort((a,b)=>a.id-b.id);
 return {nodes:list(rows,'native-field-nodes'),packets};
}
export function createFieldDelivery(archive,delivery,request,trust,signingKey,chapterId,ref){
 const consumer=openVerifiedDelivery(delivery.receipt,delivery.packets,archive,request,trust);
 check(selectedRefs(consumer,chapterId).some(r=>digest(r)===digest(ref)),'Field outside selected chapter');
 const graph=readNativeGraph(archive.raw),root=graphFieldToken(graph,ref),{nodes,packets}=pageNativeField(graph,root);
 const payload={version:FIELD_VERSION,issuer:trust.issuer,audience:trust.audience,keyId:trust.keyId,engineCommit:trust.engineCommit,parentReceiptHash:digest(delivery.receipt),nativeGraphHash:delivery.receipt.directory.archiveHash,chapterId,ref,root,nodes,officialIssueAuthorized:false};
 const signature=sign(null,Buffer.from(FIELD_DOMAIN+digest(payload)),signingKey).toString('base64url'),receipt={payload,signature};
 check(bytes(receipt)<=MAX_DELIVERY_BYTES,'Field receipt over limit');
 return {receipt,packets};
}
export function readVerifiedField(fieldReceipt,readFieldPacket,parentReceipt,readParentPacket,request,trust,chapterId,ref){
 const consumer=openDeliveryReader(parentReceipt,request,trust,readParentPacket);
 check(selectedRefs(consumer,chapterId).some(r=>digest(r)===digest(ref)),'Field outside selected chapter');
 const {payload,signature}=fieldReceipt;
 check(bytes(fieldReceipt)<=MAX_DELIVERY_BYTES&&payload.version===FIELD_VERSION&&payload.issuer===trust.issuer&&payload.audience===trust.audience&&payload.keyId===trust.keyId&&payload.engineCommit===trust.engineCommit&&payload.parentReceiptHash===digest(parentReceipt)&&payload.nativeGraphHash===parentReceipt.directory.archiveHash&&payload.chapterId===chapterId&&digest(payload.ref)===digest(ref)&&digest(payload.root)===ref.tokenHash&&payload.officialIssueAuthorized===false&&verify(null,Buffer.from(FIELD_DOMAIN+digest(payload)),trust.verificationKey,Buffer.from(signature,'base64url')),'Invalid field receipt');
 function list(descriptor,kind){
  const items=descriptor.pages.flatMap(h=>{const p=readFieldPacket(h);check(p&&p.kind==='list'&&p.listKind===kind&&digest(p)===h&&bytes(p)<=MAX_DELIVERY_BYTES,'Invalid field packet');return p.items;});
  check(items.length===descriptor.count,'Field list count mismatch');return items;
 }
 const nodes=new Map();
 for(const row of list(payload.nodes,'native-field-nodes')){
  check(Number.isInteger(row.id)&&!nodes.has(row.id)&&['array','object','date'].includes(row.type),'Invalid field node');
  nodes.set(row.id,{type:row.type,value:row.entries?list(row.entries,'node-members'):row.value});
 }
 const memo=new Map(),visited=new Set();
 function decode(t){
  check(Array.isArray(t),'Invalid field token');
  if(t[0]==='scalar')return t[1];if(t[0]==='number')return Number(t[1]);if(t[0]==='undefined'||t[0]==='hole')return undefined;
  check(t[0]==='ref'&&nodes.has(t[1]),'Dangling field node');
  const id=t[1],n=nodes.get(id);visited.add(id);
  if(memo.has(id))return memo.get(id);
  if(n.type==='date')return new Date(n.value);
  const out=n.type==='array'?[]:Object.create(null);memo.set(id,out);
  if(n.type==='array'){for(const [i,x] of n.value.entries())if(x[0]!=='hole')out[i]=decode(x);out.length=n.value.length;}
  else for(const [k,x] of n.value)out[k]=decode(x);
  return out;
 }
 const result=decode(payload.root);check(visited.size===nodes.size,'Unreachable field nodes');
 return {metadata:consumer.resolveMetadata(ref),value:result};
}
function verifyPanelRoundtrip(original,projected){
 const comparable=p=>({id:p.id,title:p.title,coverage:p.coverage,state:p.state,meaningState:p.meaningState??null,sourceRefs:p.sourceRefs,paragraphs:p.paragraphs,claimIds:p.claimRefs.map(x=>x.claimId),pair:p.pairEvidence.map(x=>({personRef:x.personRef,snapshotId:x.snapshotId,factPaths:x.factPaths,claimIds:x.claimRefs.map(y=>y.claimId),unresolvedClaimRefs:x.unresolvedClaimRefs})),unresolvedClaimRefs:p.unresolvedClaimRefs,children:p.children.map(comparable)});
 return digest(comparable(original))===digest(comparable(projected));
}
function persist(dir,archive,request,trust,delivery,summary,field,fieldChapter,fieldRef){
 mkdirSync(dir,{recursive:true});mkdirSync(dir+'/packets',{recursive:true});
 writeFileSync(dir+'/request.json',JSON.stringify(request));
 writeFileSync(dir+'/source-envelope.json',JSON.stringify(archive.envelope));
 writeFileSync(dir+'/native-graph.json',archive.raw);
 writeFileSync(dir+'/receipt.json',JSON.stringify(delivery.receipt));
 const {verificationKey,...trustFields}=trust;
 writeFileSync(dir+'/trust.json',JSON.stringify(trustFields));
 writeFileSync(dir+'/verification-public.pem',verificationKey.export({type:'spki',format:'pem'}));
 for(const [id,packet] of delivery.packets)writeFileSync(dir+'/packets/'+id+'.json',JSON.stringify(packet));
 writeFileSync(dir+'/packet-index.json',JSON.stringify([...delivery.packets.keys()]));
 mkdirSync(dir+'/field-packets',{recursive:true});
 writeFileSync(dir+'/field-receipt.json',JSON.stringify(field.receipt));
 writeFileSync(dir+'/field-selection.json',JSON.stringify({chapterId:fieldChapter,ref:fieldRef}));
 for(const [id,p] of field.packets)writeFileSync(dir+'/field-packets/'+id+'.json',JSON.stringify(p));
 writeFileSync(dir+'/field-index.json',JSON.stringify([...field.packets.keys()]));
 writeFileSync(dir+'/summary.json',JSON.stringify(summary,null,2));
}
function replay(dir){
 const read=name=>JSON.parse(readFileSync(dir+'/'+name,'utf8'));
 const request=read('request.json'),archive={envelope:read('source-envelope.json'),raw:readFileSync(dir+'/native-graph.json')};
 const trust={...read('trust.json'),verificationKey:createPublicKey(readFileSync(dir+'/verification-public.pem'))};
 const receipt=read('receipt.json'),packets=new Map(read('packet-index.json').map(id=>[id,read('packets/'+id+'.json')]));
 const consumer=openVerifiedDelivery(receipt,packets,archive,request,trust);
 const fieldReceipt=read('field-receipt.json'),selection=read('field-selection.json'),fieldPackets=new Map(read('field-index.json').map(id=>[id,read('field-packets/'+id+'.json')]));
 const field=readVerifiedField(fieldReceipt,h=>fieldPackets.get(h),receipt,h=>packets.get(h),request,trust,selection.chapterId,selection.ref);
 check(isDeepStrictEqual(field.value,consumer.resolve(selection.ref).value),'Field archive replay failed');return {receipt,packets,archive,request,trust};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode='generate',out='.cache/product-integration-20261203/delivery-v2',commit='',pairArg='pair']=process.argv.slice(2);
 if(mode==='replay'){replay(out);console.log('DELIVERY ARCHIVE REPLAY PASS');}
 else{
  const pair=pairArg==='pair',request=sampleRequest(pair);
  if(process.argv[6])request.chapters=process.argv[6].split(',');
  const keys=generateKeyPairSync('ed25519'),trust={issuer:'saju-engine-synthetic',audience:'myeongha-adapter-synthetic',keyId:'synthetic-delivery-v2',engineCommit:commit,verificationKey:keys.publicKey};
  const archive=executeSyntheticHandoff(request,{...trust,signingKey:keys.privateKey}),delivery=createDelivery(archive,request,trust,keys.privateKey);
  const {receipt,packets}=delivery;
  const consumer=openVerifiedDelivery(receipt,packets,archive,request,trust);
  const valid=true;
  const accessed=new Set();const live=openDeliveryReader(receipt,request,trust,h=>{accessed.add(h);return packets.get(h);});const liveSelected=live.selectChapter(request.chapters[0]);const liveRef=liveSelected.sections.find(s=>s.sourceFields.length).sourceFields[0];check(live.resolveMetadata(liveRef).claimId===liveRef.claimId&&accessed.size<packets.size,'Selected packet reader fetched full archive or lost metadata');
  const selectedChecks=request.chapters.map(id=>{const c=consumer.selectChapter(id),source=archive.envelope.readerSource.chapters.find(p=>p.id===id);return verifyPanelRoundtrip(source,c.panel)&&consumer.resolvePanelSource(c.panel.nativePanelRef).id===id&&c.sections.length===7&&c.sections.every(s=>s.officialSupport==='unapproved'&&s.limits.every(l=>l.chapterId===id));});
  check(selectedChecks.every(Boolean),'Selected chapter roundtrip mismatch');
  const sectionFieldChecks=delivery.domainPackets.flatMap(d=>d.sections.map(s=>{const p=consumer.packet(s.hash),refs=consumer.list(p.sourceFields);return refs.every(ref=>{const row=archive.envelope.readerSource.evidence[ref.role].find(c=>c.claimId===ref.claimId);return !!row&&row.indexVerified;});}));
  check(sectionFieldChecks.every(Boolean),'Section field metadata missing');
  const sampleField=consumer.selectChapter(request.chapters[0]).sections.find(s=>s.sourceFields.length).sourceFields[0];
  check(consumer.resolve(sampleField).metadata.claimId===sampleField.claimId,'Native field resolution failed');
  const fieldChapter=request.chapters.includes('career.aptitude')?'career.aptitude':request.chapters[0],fieldSection=consumer.selectChapter(fieldChapter).sections.find(s=>s.sectionId==='period-flows');
  const fieldRef=fieldSection.sourceFields.find(x=>x.path.at(-1)==='temporal')??fieldSection.sourceFields[0]??sampleField;
  const field=createFieldDelivery(archive,delivery,request,trust,keys.privateKey,fieldChapter,fieldRef);
  const fetchField=h=>field.packets.get(h),fetchParent=h=>packets.get(h);
  const reconstructed=readVerifiedField(field.receipt,fetchField,receipt,fetchParent,request,trust,fieldChapter,fieldRef);
  const fieldExact=isDeepStrictEqual(reconstructed.value,consumer.resolve(fieldRef).value);
  let fieldTamper=false;
  try{readVerifiedField(field.receipt,h=>({...fetchField(h),tampered:true}),receipt,fetchParent,request,trust,fieldChapter,fieldRef);}catch{fieldTamper=true;}
  check(fieldExact&&fieldTamper,'Paged field reconstruction or tamper check failed');
  const fieldSummary={exact:fieldExact,tamperRejected:fieldTamper,packetCount:field.packets.size,receiptBytes:bytes(field.receipt),maxPacketBytes:Math.max(0,...[...field.packets.values()].map(bytes))};
  let reunionRejected=false;try{consumer.selectChapter('romance.reunion');}catch{reunionRejected=true;}check(reunionRejected,'Reunion selection admitted');
  const first=packets.keys().next().value,modified=new Map(packets),removed=new Map(packets);
  modified.set(first,{...modified.get(first),changed:true});removed.delete(first);
  const tamperChecks={valid,wrongKey:!verifyDelivery(receipt,packets,archive,request,{...trust,verificationKey:generateKeyPairSync('ed25519').publicKey}),wrongIssuer:!verifyDelivery(receipt,packets,archive,request,{...trust,issuer:'wrong'}),wrongAudience:!verifyDelivery(receipt,packets,archive,request,{...trust,audience:'wrong'}),wrongKeyId:!verifyDelivery(receipt,packets,archive,request,{...trust,keyId:'wrong'}),wrongCommit:!verifyDelivery(receipt,packets,archive,request,{...trust,engineCommit:'0'.repeat(40)}),changedRequest:!verifyDelivery(receipt,packets,archive,{...request,requestId:'synthetic-other'},trust),changedSignature:!verifyDelivery({...receipt,signature:'A'.repeat(86)},packets,archive,request,trust),changedDirectory:!verifyDelivery({...receipt,directory:{...receipt.directory,chapters:[]}},packets,archive,request,trust),changedPacket:!verifyDelivery(receipt,modified,archive,request,trust),missingPacket:!verifyDelivery(receipt,removed,archive,request,trust),changedNative:!verifyDelivery(receipt,packets,{...archive,raw:Buffer.concat([archive.raw,Buffer.from(' ')])},request,trust),wrongRevision:!verifyDelivery(receipt,packets,archive,{...request,subject:{...request.subject,birthRevisionId:'synthetic-other'}},trust),wrongPeriod:!verifyDelivery(receipt,packets,archive,{...request,period:{...request.period,startMonth:{year:1987,month:2}}},trust),...(request.target?{swappedPersons:!verifyDelivery(receipt,packets,archive,{...request,subject:request.target,target:{...request.subject,relationshipContext:request.target.relationshipContext}},trust)}:{})};
  check(Object.values(tamperChecks).every(Boolean),'Delivery tamper check failed');
  const sectionStatus=delivery.domainPackets.map(d=>({domainId:d.id,sections:d.sections.map(({id,state,linked})=>({id,state,linked}))}));
  const bySection=SECTION_IDS.map(id=>({id,linked:sectionStatus.filter(d=>d.sections.find(s=>s.id===id)?.linked).length,total:sectionStatus.length}));
  const summary={engineCommit:commit,pair,domains:delivery.domainPackets.length,chapters:delivery.chapterPackets.length,sectionStatus,bySection,receiptBytes:bytes(receipt),maxPacketBytes:Math.max(...[...packets.values()].map(bytes)),packetCount:packets.size,archiveBytes:archive.raw.length,limitBytes:MAX_DELIVERY_BYTES,tamperChecks,fieldSummary,selectedPacketReadCount:accessed.size,selectedPacketReadBytes:[...accessed].reduce((n,h)=>n+bytes(packets.get(h)),0),totalPacketBytes:[...packets.values()].reduce((n,p)=>n+bytes(p),0),selectedChapterRoundtrip:selectedChecks.filter(Boolean).length,sectionMetadataChecks:sectionFieldChecks.filter(Boolean).length,reunionRejected,officialIssueAuthorized:false,maySell:false};
  check(summary.chapters===request.chapters.length&&summary.domains===new Set(request.chapters.map(id=>id.split('.')[0])).size,'Product scope incomplete');
  if(request.chapters.length===34)check(bySection.every(s=>s.linked===9),'Full product fixture contains an unlinked section');
  persist(out,archive,request,trust,delivery,summary,field,fieldChapter,fieldRef);
  console.log(JSON.stringify(summary));
 }
}
