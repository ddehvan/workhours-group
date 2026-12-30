"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
for(const dir of ["workhours-group","workhours-group-dev"]){
 const root=path.join(process.env.HOME,"workspace",dir);
 const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
 const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
 // Exact cause chain present: flex-column list + capped inner scroll
 // + overflow:hidden card (zero automatic minimum height).
 ok(css.includes(".clockRecords{display:flex;flex-direction:column"),dir+" flex column list");
 ok(css.includes(".reportListScroll{max-height:min(55vh,520px);overflow-y:auto"),dir+" capped inner scroll");
 ok(/\.clockRecord\{min-width:0;overflow:hidden\}/.test(css),dir+" card overflow hidden");
 // Fix: rows never shrink; they overflow into the scroll area.
 ok(css.includes(".reportListScroll>*{flex:0 0 auto}"),dir+" rows flex none");
 ok(css.includes(".clockRecords>.clockRecord{flex:0 0 auto;min-height:min-content}"),dir+" clock card full height");
 ok(!/\.clockRecord\{[^}]*height\s*:/.test(css.replace(/min-height:min-content/g,"")),dir+" no fixed card height");
 // All six period tabs render through the same clock list.
 for(const p of ["range","day","week","biweekly","month","all"])
   ok(auth.includes('"'+p+'"'),dir+" period "+p);
 ok(auth.includes('class="reportListScroll clockRecords" id="reportClockScroll"'),dir+" clock list container");
 ok(auth.includes('class="clockRecord"')&&auth.includes("clockRecordHead")&&auth.includes("clockRecordPunches"),dir+" full card markup");
 // Show-more / search / totals intact.
 ok(auth.includes('reportMoreHtml("clock",clockShown,clockFiltered.length)'),dir+" show more");
 ok(auth.includes('reportSearchHtml("reportSearchClock"'),dir+" search");
 ok(auth.includes("clockRecordTotal"),dir+" total");
 // Refresh stability + feedback + edit-scroll markers intact.
 ok(auth.includes("snapshotUpdateState()"),dir+" snapshot state");
 ok(auth.includes("reportClockScroll")||auth.includes("innerScroll"),dir+" scroll state");
}
console.log("report-row-height-570 tests passed:",n);
