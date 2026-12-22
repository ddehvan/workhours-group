const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const manual=auth.slice(auth.indexOf('function manualClockHtml'),auth.indexOf('function saveManualClock'));
 const table=auth.slice(auth.indexOf('function clockTableHtml'),auth.indexOf('function payNum'));
 ok(!manual.includes('manualClockList'),'bottom manual list heading removed');
 ok(!manual.includes('manualClockNone'),'bottom manual empty list removed');
 ok(!manual.includes('var list=(manualClockRows'),'bottom manual rows not rendered');
 ok(manual.includes('manualClockSaveBtn'),'manual entry form kept');
 ok(table.includes('data-edit-manual-clock'),'top cards keep edit');
 ok(table.includes('data-delete-manual-clock'),'top cards keep delete');
 ok(table.includes('clockRecord'),'top clock cards kept');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.63'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v202'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.76'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v77'),'DEV cache');
console.log('report-no-duplicate-manual-list',n,'checks passed');
