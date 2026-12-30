const fs=require('fs'),path=require('path');
const here=path.join(__dirname,'..');
const isDev=here.endsWith('workhours-group-dev');
const main=isDev?path.join(here,'..','workhours-group'):here;
const dev=isDev?here:path.join(here,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [main,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 // reportHtml: person selector, then period selector, then clock fold
 const rh=auth.slice(auth.indexOf('function reportHtml(o){'));
 const iPerson=rh.indexOf('reportPersonHtml(o)'),iPeriod=rh.indexOf('reportPeriodHtml(o)'),iClock=rh.indexOf('reportClockFold'),iSales=rh.indexOf('reportSalesFold');
 ok(iPerson>=0&&iPeriod>iPerson,dir+' period under person selector');
 ok(iClock>iPeriod&&iSales>iPeriod,dir+' period above clock and sales folds');
 // clock table in view-only (financial reports) does not render its own selector
 ok(auth.includes('(viewOnly?"":reportPeriodHtml(o))'),dir+' no duplicate selector inside clock fold in reports');
 // single selector implementation: one period bar, one nav pair in source
 ok((auth.match(/clockPeriodBar/g)||[]).length===1,dir+' one period bar in source');
 ok((auth.match(/data-clock-nav=/g)||[]).length===2,dir+' one nav pair in source');
 ok((auth.match(/id="clockRangeFrom"/g)||[]).length===1,dir+' one range-from input');
 // همه mode: no arrows/range inputs (periodNav empty), bar still shown
 ok(auth.includes('var periodNav=clockPeriod==="all"?"":clockPeriod==="range"?'),dir+' all mode hides nav');
 // spacing: 12px under period card, bar flush top
 ok(css.includes('#reportPeriodCard{margin:0 0 12px}'),dir+' period card spacing');
 ok(css.includes('#reportPeriodCard .clockPeriodBar{margin-top:0}'),dir+' period bar flush');
}
console.log('report-period-top',n,'checks passed');
