const fs=require('fs');
const root='scripts/saju-10000-eight-menu-audit.mjs';
const src=fs.readFileSync(root,'utf8');
const seeds=['0x5a1a2026','0x2ca1b923','0x7e3a6c11','0x19f58a42'];
for(let i=0;i<4;i++){
 let s=src.replace(/let seed = 0x5a1a2026;/,`let seed = ${seeds[i]};`).replace(/seed = 0x5a1a2026;/,`seed = ${seeds[i]};`);
 s=s.replace(/count !== 10000\)/g,'count !== 10000 && count !== 2500)');
 s=s.replace(/saju-\(\?:500\|10000\)-eight-menu-audit\\\.mjs\$/g,`saju-10000-eight-menu-audit-${i+1}\\.mjs$`);
 fs.writeFileSync(`scripts/saju-10000-eight-menu-audit-${i+1}.mjs`,s,'utf8');
}
