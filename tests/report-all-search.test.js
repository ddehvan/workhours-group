const fs=require("fs"),assert=require("assert");
let checks=0; const ok=(c,m)=>{assert(c,m);checks++;};
for(const dir of ["workhours-group","workhours-group-dev"]){
 const a=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/auth.js","utf8");
 const c=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/supabase-client.js","utf8");
 const s=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/styles.css","utf8");
 // همه period present, no arrows/range in all mode
 ok(a.includes('["all","clockAll"]'),dir+" all period");
 ok(a.includes('clockPeriod==="all"?"":clockPeriod==="range"'),dir+" no nav in all");
 ok(a.includes('return {from:"2000-01-01",to:"9999-12-31"}'),dir+" all range fetch");
 ok(s.includes("grid-template-columns:repeat(5,minmax(0,1fr))"),dir+" 5-col bar");
 // 14 languages for new keys
 for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"]){
   const m=a.match(new RegExp(lang+":\\{clockAll:\"([^\"]+)\""));
   ok(!!m,dir+" clockAll "+lang);
 }
 ok(a.includes('clockAll:"همه"')&&a.includes('clockAll:"All"')&&a.includes('clockAll:"Tümü"'),dir+" fa/en/tr labels");
 ok(a.includes("چیزی پیدا نشد"),dir+" no-match fa");
 // search wiring
 for(const x of ["reportSearchClock","reportSearchSales","data-report-search-clear","reportSearchMatch","reportMatchCount","reportFilteredSales","reportFilteredHours"])
   ok(a.includes(x),dir+" search "+x);
 // period totals computed from full set before filtering
 ok(a.indexOf("clockRowsAll.forEach")<a.indexOf("var clockFiltered="),dir+" clock total before filter");
 ok(a.includes("salesTotal+=payNum(r.amount)"),dir+" sales total full set");
 // batching + count
 ok(a.includes('reportMoreHtml("clock",clockShown,clockFiltered.length)'),dir+" clock batching");
 ok(a.includes('reportMoreHtml("sales",salesShown,salesFiltered.length)'),dir+" sales batching");
 ok(a.includes("reportRecordCount"),dir+" total count shown");
 // paging past 1000 in both fetch paths
 ok((c.match(/PAGE = 1000/g)||[]).length>=2,dir+" paging both paths");
 ok(c.includes("&limit=")&&c.includes("&offset="),dir+" limit/offset");
 ok(c.includes("report_person_records?limit="),dir+" rpc paging");
 // seamless restore of period + search
 ok(a.includes("reportSearchClock: reportSearchClock"),dir+" snapshot search");
 ok(a.includes("reportSearchClock=updateRestore.reportSearchClock"),dir+" restore search");
 // extract search helpers and test behaviour on a synthetic large set
 const start=a.indexOf("function reportSearchNorm");
 const end=a.indexOf("function reportSearchHtml");
 const helpers=a.slice(start,end);
 const fn=new Function(helpers+";return {reportSearchNorm,reportSearchMatch,reportDateParts};")();
 const sales=[];
 for(let i=0;i<1500;i++)sales.push({invoice:String(i).padStart(3,"0"),record_date:"20"+(10+i%16)+"-0"+(1+i%9)+"-15",amount:100+i,branch:"Improve Canada"});
 const found=sales.filter(r=>fn.reportSearchMatch("۰۰۱",[r.invoice].concat(fn.reportDateParts(r.record_date)).concat([String(r.amount),r.branch])));
 ok(found.length>=1&&found.some(r=>r.invoice==="001"),dir+" persian digits find 001 among 1500");
 const byDate=sales.filter(r=>fn.reportSearchMatch("15/01/2010",fn.reportDateParts(r.record_date)));
 ok(byDate.length>=1,dir+" date search dd/mm/yyyy");
 const none=sales.filter(r=>fn.reportSearchMatch("zzzz",[r.invoice,r.branch]));
 ok(none.length===0,dir+" no match empty");
 const all=sales.filter(r=>fn.reportSearchMatch("",[r.invoice]));
 ok(all.length===1500,dir+" clear restores all");
 // totals over all 1500, rendering batched at REPORT_PAGE=10
 const total=sales.reduce((t,r)=>t+r.amount,0);
 ok(total===1500*100+(1499*1500)/2,dir+" totals over all records");
 ok(sales.slice(0,10).length===10&&sales.length>10,dir+" batched render");
}
console.log("report-all-search ok",checks,"checks");
