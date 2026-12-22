const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
  const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
  const c=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
  ok(a.includes('["range","clockRange"],["week","clockWeekly"]'),'range period first');
  ok(a.includes('clockRange:"از تاریخ تا تاریخ"'),'Persian range label');
  ok(a.includes('id="clockRangeFrom"')&&a.includes('id="clockRangeTo"'),'from and to inputs');
  ok(a.includes('clockPeriod==="range"')&&a.includes('{from:clockRangeFrom,to:clockRangeTo}'),'selected range used');
  ok(a.includes('reportRecords(o.id,range.from,range.to,null,uid)'),'clock and pay rows use range');
  ok(a.includes('from>to')&&a.includes('fieldError("clockRangeTo"'),'reversed range rejected in place');
  ok(c.includes('.clockRangeFields{display:grid'),'range fields styled');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.71'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v210'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.84'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v85'),'DEV cache');
console.log('date-range-report',n,'checks passed');
