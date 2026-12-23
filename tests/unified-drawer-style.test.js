const fs=require('fs'),path=require('path');let n=0;const ok=(c,m)=>{if(!c)throw Error(m);n++};
for(const d of ['workhours-group','workhours-group-dev']){const css=fs.readFileSync(path.join(__dirname,'..','..',d,'styles.css'),'utf8');
ok(css.includes('.card,.hero,details.sectionFold,details.reportFold'),d+' unified selector');
ok(css.includes('border:2.5px solid #2fb98a;border-radius:18px;padding:14px 16px'),d+' same border/radius/padding');
ok(css.includes('min-height:54px'),d+' same height');
ok(css.includes('font-size:20px;font-weight:800;line-height:1.35;color:#064e5a;margin:0'),d+' same font');}
console.log('unified-drawer-style',n,'checks passed');
