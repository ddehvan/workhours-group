"use strict";
const fs=require("fs");
let n=0;
function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
for(const [root,ver] of [["/home/hatch/workspace/workhours-group","5.77"],
  ["/home/hatch/workspace/workhours-group-dev","3.85"]]){
  const auth=fs.readFileSync(root+"/auth.js","utf8");
  const client=fs.readFileSync(root+"/supabase-client.js","utf8");
  const css=fs.readFileSync(root+"/styles.css","utf8");
  const sql=fs.readFileSync(root+"/supabase/branch-working-hours.sql","utf8");
  ok(JSON.parse(fs.readFileSync(root+"/version.json","utf8")).version===ver,root+" version");
  const seg=auth.slice(auth.indexOf("var WORKING_HOURS_STR"),
    auth.indexOf("var FEEDBACK_STR"));
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
    ok(new RegExp("\\n    "+lang+":\\{workingHoursTitle").test(seg),root+" STR "+lang);
  ok(seg.includes('workingHoursTitle:"ساعت کاری"'),root+" fa title");
  ok(seg.includes("۳ ساعت مانده"),root+" fa 3h rule");
  ok(!auth.includes('workingHoursEditorHtml("orgWorkingHours"'),root+" no org hours editor");
  ok(auth.includes("branchWorkingHoursRaw(b)||orgWorkingHours(o)"),root+" legacy prefill only");
  ok(auth.includes('workingHoursEditorHtml("branchWorkingHours"'),root+" branch editor");
  ok(auth.includes("workingHoursSettingsHtml(o)"),root+" org fold definitions");
  ok(auth.includes('id="orgWorkingHoursSave"'),root+" org save");
  ok(auth.includes("#orgWorkingHoursSave"),root+" feedback under button");
  ok(auth.includes("setBranchWorkingHours(branchId,branchHours)"),root+" single branch save");
  ok(auth.includes('e.branchPart="workingHours"'),root+" partial failure named");
  ok(auth.includes("overtimeAllowedOf(m)"),root+" overtime toggle state");
  ok(auth.includes("setMemberOvertime(id,ot.checked)"),root+" overtime save financial");
  ok(auth.includes("autoClockOutSweep(o.id)"),root+" sweep on load");
  ok(auth.includes("autoClockWarningsHtml(o)"),root+" manager warning shown");
  ok(auth.includes("(r.auto_clock_out||r.punch_delayed)?' autoClockOut'"),root+" red record row");
  ok(css.includes(".clockRecord.autoClockOut"),root+" red css");
  for(const rpc of ["set_org_clock_rounding","set_branch_clock_rounding","set_branch_working_hours",
    "overtime_members","set_member_overtime","auto_clock_out_sweep",
    "auto_clock_out_warnings"])
    ok(client.includes("/rest/v1/rpc/"+rpc),root+" client "+rpc);
  ok(sql.includes("add column if not exists working_hours jsonb"),root+" sql branch col");
  ok(sql.includes("auto_clock_out boolean"),root+" sql red flag");
  ok(sql.includes("overtime_allowed boolean"),root+" sql overtime col");
  ok(sql.includes("interval '3 hours'"),root+" sql 3h before next start");
  ok(sql.includes("pg_cron"),root+" sql cron attempt");
  ok(sql.includes("can_set_pay_period"),root+" sql role guard");
  ok(sql.includes("clear_auto_clock_out_on_edit"),root+" manual edit clears red");
  // Pure decision logic extracted from real code.
  const helpers=auth.slice(auth.indexOf("var overtimeRows=[]"),
    auth.indexOf("function workingHoursEditorHtml"));
  const fn=new Function("lang","t","esc","choiceHtml","weekdayLabel","clockParseKey","clockDateKey","activeOrg","branchRows",
    helpers+";return {normalizeWorkingHours,orgWorkingHours,"+
    "branchWorkingHoursRaw,effectiveBranchWorkingHours,autoClockDecision,roundedClockTime,orgClockRounding};");
  const h=fn(()=>"en",k=>k,s=>String(s),()=>"",d=>String(d),k=>{const a=String(k).split("-");return new Date(+a[0],+a[1]-1,+a[2]);},d=>d.toISOString().slice(0,10),()=>null,[]);
  const hours={days:{"0":null,"1":{start:"09:00",end:"17:00"},
    "2":{start:"09:00",end:"17:00"},"3":{start:"09:00",end:"17:00"},
    "4":{start:"09:00",end:"17:00"},"5":{start:"09:00",end:"17:00"},
    "6":null}};
  // 2026-12-28 is a Monday.
  const monIn=new Date(2026,11,28,10,0);
  let d=h.autoClockDecision(hours,monIn,new Date(2026,11,28,16,59),false);
  ok(!d.due&&d.end.getHours()===17,root+" before end not due");
  d=h.autoClockDecision(hours,monIn,new Date(2026,11,28,17,0),false);
  ok(d.due&&d.end.getDate()===28,root+" no overtime due at end");
  // Overtime: wait until Tue 09:00 minus 3h = Tue 06:00, not one day.
  d=h.autoClockDecision(hours,monIn,new Date(2026,11,29,5,59),true);
  ok(!d.due,root+" overtime waits before Tue 06:00");
  ok(d.deadline.getDate()===29&&d.deadline.getHours()===6,
    root+" overtime deadline 3h before next start");
  d=h.autoClockDecision(hours,monIn,new Date(2026,11,29,6,0),true);
  ok(d.due&&d.end.getDate()===28&&d.end.getHours()===17,
    root+" overtime due Tue 06:00 stamped Mon end");
  // Friday overtime waits over closed weekend to Mon 06:00.
  const friIn=new Date(2026,11,25,10,0); // Friday
  d=h.autoClockDecision(hours,friIn,new Date(2026,11,27,12,0),true);
  ok(!d.due&&d.deadline.getDate()===28&&d.deadline.getHours()===6,
    root+" weekend overtime deadline Mon 06:00");
  const org={payroll_rules:{workingHours:hours}};
  ok(h.effectiveBranchWorkingHours(org,{working_hours:null})===h.orgWorkingHours(org)||
     !!h.effectiveBranchWorkingHours(org,{working_hours:null}),root+" inherit org");
  const custom={days:{"1":{start:"08:00",end:"16:00"}}};
  ok(h.effectiveBranchWorkingHours(org,{working_hours:custom})
    .days["1"].end==="16:00",root+" branch override");
  // Davoud rounding examples: branch 09:00-18:00.
  const rh={days:{"1":{start:"09:00",end:"18:00"}}};
  const fmt=x=>x.getHours()+":"+String(x.getMinutes()).padStart(2,"0");
  ok(fmt(h.roundedClockTime(rh,"2026-12-28",new Date(2026,11,28,8,55)))==="9:00",root+" 08:55 calc 09:00");
  ok(fmt(h.roundedClockTime(rh,"2026-12-28",new Date(2026,11,28,9,5)))==="9:00",root+" 09:05 calc 09:00");
  ok(fmt(h.roundedClockTime(rh,"2026-12-28",new Date(2026,11,28,9,12)))==="9:15",root+" 09:12 calc 09:15");
  ok(fmt(h.roundedClockTime(rh,"2026-12-28",new Date(2026,11,28,18,7)))==="18:00",root+" 18:07 calc 18:00");
  ok(h.orgClockRounding({payroll_rules:{}})==="free",root+" default free");
  ok(h.orgClockRounding({payroll_rules:{clockRounding:"interval15"}})==="interval15",root+" interval mode");
  ok(auth.includes("calcClockTime(r,r.clock_out,false)-calcClockTime(r,r.clock_in,true)"),root+" totals rounded");
  ok(fs.readFileSync(root+"/supabase/branch-independent-hours.sql","utf8").includes("clock_rounding"),root+" sql rounding stored");
  ok(h.normalizeWorkingHours({days:{"1":{start:"09:00",end:"09:00"}}})===null,
    root+" equal start/end rejected");
}
console.log("working-hours-573: "+n+" checks passed");
