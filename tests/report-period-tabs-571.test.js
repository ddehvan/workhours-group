"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
for(const dir of ["workhours-group","workhours-group-dev"]){
 const root=path.join(process.env.HOME,"workspace",dir);
 const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
 const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
 // Extract and run the real tab helpers with a stub effective period.
 const start=auth.indexOf("function reportPeriodTabForType");
 const end=auth.indexOf("function canSetPayPeriod(o){");
 ok(start>0&&end>start,dir+" helpers present");
 const code=auth.slice(start,end);
 for(const [type,expect] of [
   ["monthly",["range","day","month","all"]],
   ["weekly",["range","day","week","all"]],
   ["biweekly",["range","day","biweekly","all"]],
   ["daily",["range","day","all"]]]){
   let clockPeriod="week",clockOffset=3;
   const effectivePayPeriod=()=>({setting:{type}});
   const selectedReportPerson=()=>({});
   eval(code+";globalThis.__tabs=reportPeriodTabs({}).map(p=>p[0]);"+
        "globalThis.__norm=()=>{normalizeClockPeriod({});return [clockPeriod,clockOffset]};"+
        "globalThis.__set=(p,o)=>{clockPeriod=p;clockOffset=o};");
   assert.deepStrictEqual(globalThis.__tabs,expect,dir+" "+type+" tabs");n++;
   // Disappearing tab falls back to member's own tab, offset reset.
   globalThis.__set("week",3);
   const own={monthly:"month",weekly:"week",biweekly:"biweekly",daily:"day"}[type];
   assert.deepStrictEqual(globalThis.__norm(),
     type==="weekly"?["week",3]:[own,0],dir+" "+type+" fallback");n++;
   // Valid tabs (range/day/all/own) are kept exactly: refresh stable.
   for(const keep of expect){
     globalThis.__set(keep,2);
     assert.deepStrictEqual(globalThis.__norm(),[keep,2],
       dir+" "+type+" keeps "+keep);n++;
   }
 }
 // Wiring: selector uses filtered tabs; person change defaults to own;
 // restored period survives loadReportPeople when still valid.
 ok(auth.includes("var periods=reportPeriodTabs(o);"),dir+" filtered bar");
 ok(!auth.includes('["week","clockWeekly"],["biweekly","clockBiweekly"],["month","clockMonthly"]'),
    dir+" no unfiltered bar");
 ok(auth.includes("clockPeriod=reportPeriodTabForType(effectivePayPeriod(activeOrg(),selectedReportPerson(activeOrg())).setting.type)"),
    dir+" person change default own tab");
 ok(auth.includes("clockPeriodRestored=true"),dir+" restored flag set");
 ok(auth.includes("normalizeClockPeriod(o);clockPeriodRestored=false;"),
    dir+" restored kept/fallback");
 // Placeholder: short in all 14 languages, fa exact, CSS no clip.
 const sales=[...auth.matchAll(/reportSearchSales:"([^"]+)"/g)].map(m=>m[1]);
 ok(sales.length===14,dir+" 14 sales placeholders: "+sales.length);
 for(const s of sales)ok([...s].length<=38,dir+" placeholder fits: "+s);
 ok(sales.includes("فاکتور، تاریخ، مبلغ، بخش"),dir+" fa placeholder");
 ok(css.includes(".reportSearchWrap input{font-size:16px}"),dir+" search font");
 ok(css.includes(".reportSearchWrap input:placeholder-shown{padding-inline-end:14px}"),
    dir+" placeholder padding");
 // Version bumped.
 const ver=JSON.parse(fs.readFileSync(path.join(root,"version.json"),"utf8")).version;
 ok(ver===(dir.endsWith("dev")?"3.89":"5.83"),dir+" version "+ver);
}
console.log("report-period-tabs-571 tests passed:",n);
