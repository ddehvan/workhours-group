"use strict";
const fs=require("fs");
let n=0;
function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
for(const [root,ver] of [["/home/hatch/workspace/workhours-group","5.76"],
  ["/home/hatch/workspace/workhours-group-dev","3.84"]]){
  const auth=fs.readFileSync(root+"/auth.js","utf8");
  const client=fs.readFileSync(root+"/supabase-client.js","utf8");
  const sql=fs.readFileSync(root+"/supabase/branch-independent-hours.sql","utf8");
  ok(JSON.parse(fs.readFileSync(root+"/version.json","utf8")).version===ver,root+" version");
  // Org working-hours editor gone; org rounding stays in تعاریف fold.
  ok(!auth.includes('workingHoursEditorHtml("orgWorkingHours"'),root+" no org hours editor");
  ok(!auth.includes('t("workingHoursOrgDefault")'),root+" no org default heading");
  ok(auth.includes('choiceHtml("orgClockRounding"'),root+" org rounding stays");
  ok(auth.includes("setOrgClockRounding(o.id,rounding)"),root+" org rounding save");
  ok(!client.includes("set_org_working_hours"),root+" client no org hours rpc");
  ok(client.includes("/rest/v1/rpc/set_org_clock_rounding"),root+" client org rounding rpc");
  ok(client.includes("/rest/v1/rpc/set_branch_clock_rounding"),root+" client branch rounding rpc");
  // Branch hours independent: unset/custom only, no inherit option.
  ok(auth.includes('{value:"unset",label:t("workingHoursNotSet")}'),root+" unset option");
  ok(auth.includes('modeEl.value==="unset")return null'),root+" unset saves null");
  ok(auth.includes("branchClockRoundingEditorHtml(o,editingBranch)"),root+" branch rounding editor");
  ok(auth.includes("setBranchClockRounding(branchId,branchRounding)"),root+" single branch save rounding");
  ok(auth.includes('e.branchPart="clockRounding"'),root+" partial failure named");
  ok(auth.includes("effectiveBranchClockRounding(o,branch)"),root+" calc branch rounding");
  // SQL: materialize, remove org copy, branch-only sweep.
  ok(sql.includes("set working_hours = o.payroll_rules -> 'workingHours'"),root+" sql materialize");
  ok(sql.includes("payroll_rules = payroll_rules - 'workingHours'"),root+" sql remove org hours");
  ok(sql.includes("b.working_hours as hours"),root+" sql branch hours only");
  ok(!sql.includes("coalesce(b.working_hours"),root+" sql no org fallback");
  ok(sql.includes("add column if not exists clock_rounding text"),root+" sql branch rounding col");
  ok(sql.includes("set_branch_clock_rounding"),root+" sql branch rounding rpc");
  ok(sql.includes("set_org_clock_rounding"),root+" sql org rounding rpc");
  ok(sql.includes("can_set_pay_period"),root+" sql role guard");
  // Pure helpers.
  const helpers=auth.slice(auth.indexOf("var overtimeRows=[]"),
    auth.indexOf("function workingHoursEditorHtml"));
  const fn=new Function("lang","t","esc","choiceHtml","weekdayLabel","clockParseKey","clockDateKey","activeOrg","branchRows",
    helpers+";return {normalizeWorkingHours,effectiveBranchWorkingHours,orgClockRounding,branchClockRoundingRaw,effectiveBranchClockRounding,autoClockDecision,earlyClockCalcStart,lateClockCalcEnd};");
  const h=fn(()=>"en",k=>k,s=>String(s),()=>"",d=>String(d),k=>{const a=String(k).split("-");return new Date(+a[0],+a[1]-1,+a[2]);},d=>d.toISOString().slice(0,10),()=>null,[]);
  const hours={days:{"1":{start:"09:00",end:"17:00"}}};
  ok(h.effectiveBranchWorkingHours({payroll_rules:{}},{working_hours:null})===null,root+" no hours not set");
  ok(h.autoClockDecision(null,new Date(2026,11,28,10),new Date(2026,11,28,20),false)===null,root+" no hours no auto");
  const orgI={payroll_rules:{clockRounding:"interval15"}};
  const orgF={payroll_rules:{}};
  ok(h.effectiveBranchClockRounding(orgI,{})==="interval15",root+" inherit org interval");
  ok(h.effectiveBranchClockRounding(orgI,{clock_rounding:"free"})==="free",root+" branch override free");
  ok(h.effectiveBranchClockRounding(orgF,{clock_rounding:"interval15"})==="interval15",root+" branch override interval");
  ok(h.effectiveBranchClockRounding(orgF,{clock_rounding:null})==="free",root+" inherit org free");
  ok(h.branchClockRoundingRaw({clock_rounding:"bogus"})===null,root+" bad rounding inherits");
  const fmt=x=>x.getHours()+":"+String(x.getMinutes()).padStart(2,"0");
  ok(fmt(h.earlyClockCalcStart(hours,"2026-12-28",new Date(2026,11,28,8,30),null,false))==="9:00",root+" early no overtime calc at start");
  ok(fmt(h.earlyClockCalcStart(hours,"2026-12-28",new Date(2026,11,28,8,30),null,true))==="8:30",root+" early with overtime counts");
  ok(fmt(h.earlyClockCalcStart(hours,"2026-12-28",new Date(2026,11,28,9,12),null,false))==="9:12",root+" after start unchanged");
  ok(auth.includes("calcClockTime(r,r.clock_in,true)"),root+" duration uses early clamp");
  const lh={days:{"1":{start:"09:00",end:"17:00"}}};
  ok(fmt(h.lateClockCalcEnd(lh,"2026-12-28",new Date(2026,11,28,18,30),null,false))==="17:00",root+" late no overtime calc at end");
  ok(fmt(h.lateClockCalcEnd(lh,"2026-12-28",new Date(2026,11,28,18,30),null,true))==="18:30",root+" late with overtime counts");
  ok(fmt(h.lateClockCalcEnd(lh,"2026-12-28",new Date(2026,11,28,16,12),null,false))==="16:12",root+" before end unchanged");
}
console.log("branch-independent-hours-576: "+n+" checks passed");
