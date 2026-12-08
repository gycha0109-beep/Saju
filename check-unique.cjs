const seeds=[0x5a1a2026,0x2ca1b923,0x7e3a6c11,0x19f58a42];
const globalSeen=new Set(),duplicates=[];const ranges=[];
for(const base of seeds){let seed=base;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};const number=(a,b)=>a+Math.floor(rand()*(b-a+1));const used=new Set();let local=0;
for(let i=0;i<2500;i++){for(;;){const y=number(1950,2005),m=number(1,12),d=number(1,new Date(Date.UTC(y,m,0)).getUTCDate()),hour=number(0,23),minute=number(0,59);const stamp=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')} ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;if(used.has(stamp))continue;used.add(stamp);rand(); // sex choice
if(globalSeen.has(stamp))duplicates.push({seed:base,stamp});globalSeen.add(stamp);local++;break;}}
ranges.push({seed:base,local});}
console.log(JSON.stringify({attempted:10000,uniqueAcrossShards:globalSeen.size,crossShardDuplicates:duplicates.slice(0,20),ranges}));

