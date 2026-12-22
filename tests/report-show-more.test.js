const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('REPORT_PAGE=10'),'page size 10');
 ok(auth.includes('clockRowsAll.forEach(function(r){var h=clockDuration(r);if(h!=null)total+=h;})'),'clock total all period');
 ok(auth.includes('clockRowsAll.slice(0,clockShown)'),'clock limited');
 ok(auth.includes('reportMoreHtml("clock",clockShown,clockRowsAll.length)'),'clock show more');
 ok(auth.includes('salesTotal+=payNum(r.amount)'),'sales total all period');
 ok(auth.includes('sales.slice(0,salesShown)'),'sales limited');
 ok(auth.includes('reportMoreHtml("sales",salesShown,sales.length)'),'sales show more');
 ok(auth.includes('data-report-more')&&auth.includes('reportClockShown+=REPORT_PAGE')&&auth.includes('reportSalesShown+=REPORT_PAGE'),'more adds page');
 ok((auth.match(/resetReportShown\(\)/g)||[]).length>=5,'reset on period/person/range');
 ok(auth.includes('reportClockOpen=false, reportSalesOpen=false'),'folds closed by default');
 ok(auth.includes('id="reportClockDetails"')&&auth.includes('id="reportSalesDetails"'),'hours and sales collapsible');
 ok(auth.includes('reportClockOpen=el.open')&&auth.includes('reportSalesOpen=el.open'),'fold state kept on rerender');
 ok(fs.readFileSync(path.join(dir,'styles.css'),'utf8').includes('.reportFold>summary'),'fold styling');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.64'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v203'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.77'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v78'),'DEV cache');
console.log('report-show-more',n,'checks passed');
