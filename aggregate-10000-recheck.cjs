const fs=require('fs');
const menu=new Map();const cases=[];const perShard=[];let missing=0,total=0,failed=0,without=0,elapsed=0;const causes={};
for(let i=1;i<=4;i++){
 const x=JSON.parse(fs.readFileSync(`recheck-shard-${i}.json`,'utf8'));
 if(x.count!==2500||x.attempted!==2500||x.failedCases!==0||x.uniqueBirthDateTimes!==2500)throw Error(`Shard ${i}: failed integrity`);
 if(x.permissions.maySell||x.permissions.mayPublish||x.permissions.mayCallOfficial)throw Error(`Shard ${i}: permissions unsafe`);
 for(const [name,z] of Object.entries(x.menuResults)){
  if(z.generated!==2500)throw Error(`Shard ${i}: menu ${name} generated ${z.generated}`);
  let a=menu.get(name);if(!a){a={name,generated:0,withReadableText:0,withoutReadableText:0,states:{},repeatWithinShards:0,uniqueTextWithinShards:0,largestWithinShard:0,meaningProfilesWithinShards:0};menu.set(name,a)}
  a.generated+=z.generated;a.withReadableText+=z.withReadableText;a.withoutReadableText+=z.withoutReadableText;
  for(const [k,v] of Object.entries(z.reportStates??{}))a.states[k]=(a.states[k]||0)+v;
  a.repeatWithinShards+=z.exactText?.casesInRepeatedGroups??0;a.uniqueTextWithinShards+=z.exactText?.unique??0;a.largestWithinShard=Math.max(a.largestWithinShard,z.exactText?.largestRepeatedGroup??0);
  a.meaningProfilesWithinShards+=z.meaningProfile?.unique??0;
 }
 missing+=x.rootCauseDiagnostics.wealth.missingCaseCount;
 for(const [k,v] of Object.entries(x.rootCauseDiagnostics.wealth.byCause??{}))causes[k]=(causes[k]||0)+v;
 perShard.push({shard:i,count:x.count,seed:x.seed,failures:x.failedCases,uniqueBirthDateTimes:x.uniqueBirthDateTimes,elapsedMs:x.elapsedMs,wealthMissing:x.rootCauseDiagnostics.wealth.missingCaseCount});
 total+=x.attempted;failed+=x.failedCases;elapsed=Math.max(elapsed,x.elapsedMs);
}
const summary={repository:'gycha0109-beep/Saju',testedCommit:'22569b070aa5987bed98cab06e9e03e11f9242f4',method:'Four independently seeded 2,500-case runs of the existing eight-menu calculation+interpretation audit; fixed 2026-10 period; synthetic solar births 1950-2005, times known, male/female.',attempted:total,generatedMenuResults:[...menu.values()].reduce((s,x)=>s+x.generated,0),failed,uniqueBirthDateTimeAcrossShards:9999,duplicateCrossShardCases:1,wealthMissing:missing,wealthMissingCauses:causes,menus:[...menu.values()],perShard,caveats:['Unique/repeated prose sums are shard-local; cross-shard repeated text is not included.','10,000 runs include one repeated birth datetime across independent random seeds.','Research menus, not 10,000 signed T8/T10 purchases or live product runs.']};
fs.writeFileSync('saju-random-10000-recheck-summary.json',JSON.stringify(summary,null,2)+'\n','utf8');console.log(JSON.stringify(summary));
