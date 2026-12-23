const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(a.includes('var actions=person.can_manage&&'),'selected person actions');
 ok(a.includes('(!person.is_self||canReportOthers(o)||canManualClock(o))'),'manager self actions');
 ok(a.includes('saleFormHtml(o,true)+manualClockHtml(o,true)'),'sale and manual in report');
 ok(!a.includes('var actions=!person.is_self&&person.can_manage'),'self not excluded');
 ok(a.includes('if(orgTab!=="report"&&selectedReportPerson(activeOrg()).is_self)'),'edit sale stays in report');
 ok(a.includes('if(reportMode&&!person.can_manage)return "";'),'manual permission kept');
 ok(a.includes('if(!canManualClock(o)||!manualClockTargets.length)return "";'),'manual authorization kept');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'),'normal version');
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 3.75'),'normal header');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v217'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'),'DEV version');
ok(fs.readFileSync(path.join(dev,'app.js'),'utf8').includes('DEV 1.91'),'DEV header');
ok(fs.readFileSync(path.join(dev,'auth.js'),'utf8').includes('[DEV 1.91 ERROR]'),'DEV diagnostic');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v92'),'DEV cache');
console.log('report-manual-sale-selected',n,'checks passed');
