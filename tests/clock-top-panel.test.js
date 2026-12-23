const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('id="clockCard" data-no-fold="1"'),'clock panel not collapsible');
 ok(auth.includes('if(orgTab==="clock") return orgPanelsHtml() + myInvitesHtml() + nav;'),'clock panel first on main page');
 ok(auth.includes('item.card.getAttribute("data-no-fold")'),'fold builder skips no-fold cards');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.77'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v216'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.90'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v91'),'DEV cache');
console.log('clock-top-panel',n,'checks passed');
