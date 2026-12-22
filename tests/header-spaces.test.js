const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const index=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const header=index.slice(index.indexOf('<header>'),index.indexOf('</header>'));
 ok(header.includes('id="headerSpaces"'),'spaces selector placeholder is in header');
 ok(auth.includes('function syncHeaderSpaces(u)'),'header spaces sync');
 ok(auth.includes('syncHeaderSpaces(u);\n    host.innerHTML'),'header spaces rendered with page');
 ok(auth.includes("t(\"mySpaces\") + '</label>'"),'my spaces label on selector');
 ok(!auth.includes('id="spacesCard"'),'no spaces card in page body');
 ok(!auth.includes("'<h2>' + t(\"mySpaces\")"),'no collapsible my spaces heading');
 ok(auth.includes('id="reportPersonCard" data-no-fold="1"'),'report person selector marked no-fold');
 ok(auth.includes('item.card.getAttribute("data-no-fold")'),'fold builder skips no-fold cards');
 ok(css.includes('.headerSpaces .orgPicker{'),'compact header selector layout');
 ok(css.includes('header{')&&css.includes('z-index:90'),'header sheet above bottom nav');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.68'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v207'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.81'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v82'),'DEV cache');
console.log('header-spaces',n,'checks passed');
