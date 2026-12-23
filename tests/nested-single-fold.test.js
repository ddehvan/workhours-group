const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('if(item.h.getAttribute&&item.h.getAttribute("data-no-fold"))return;'),'inner heading is not folded');
 ok(auth.includes('<h3 data-no-fold="1">\'+esc(t(editing?"payItemEdit":"payItemAdd"))'),'pay items add heading stays inside the single outer fold');
 ok(auth.includes('t("manualClock"),reportMode&&!person.is_self?reportPersonName(o):"")+\'<h3 data-no-fold="1">\''),'manual clock inner heading stays inside the single outer fold');
 ok(!auth.includes('<h3>\'+esc(t(editing?"payItemEdit":"payItemAdd"))'),'no nested pay-items fold heading');
 ok(!auth.includes('reportPersonName(o):"")+\'<h3>\''),'no nested manual-clock fold heading');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.77'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.90'),'DEV version');
console.log('nested-single-fold',n,'checks passed');
