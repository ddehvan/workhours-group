"use strict";
const fs=require("fs");
let n=0;
function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
for(const [root,ver] of [["/home/hatch/workspace/workhours-group","5.76"],
  ["/home/hatch/workspace/workhours-group-dev","3.84"]]){
  const auth=fs.readFileSync(root+"/auth.js","utf8");
  const client=fs.readFileSync(root+"/supabase-client.js","utf8");
  const sql=fs.readFileSync(root+"/supabase/branch-timezone.sql","utf8");
  ok(JSON.parse(fs.readFileSync(root+"/version.json","utf8")).version===ver,root+" version");
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
    ok(new RegExp("\\n    "+lang+":\\{workingHoursTitle:[^\\n]*branchTimezone:").test(auth),root+" STR tz "+lang);
  ok(auth.includes('branchTimezone:"منطقه زمانی بخش"'),root+" fa branch tz");
  ok(auth.includes('overtimeExceptionTitle:"مجوز اضافه‌کاری روزهای خاص"'),root+" fa exception");
  ok(auth.includes("branchTimezoneEditorHtml(branchTimezoneRaw(editingBranch)"),root+" editor in branch form");
  ok(auth.includes("orgTimezone(o),t(\"payPeriodInheritOrg\")"),root+" inherit org tz");
  ok(auth.includes("setBranchTimezone(branchId,branchTz)"),root+" single branch save tz");
  ok(auth.includes('e.branchPart="timezone"'),root+" partial failure named");
  ok(auth.includes("effectiveBranchTimezone(o,branch)"),root+" rounding branch tz");
  ok(auth.includes("overtimeExceptionHtml(o)"),root+" exception UI definitions");
  ok(auth.includes('data-overtime-exception-member'),root+" several members");
  ok(auth.includes('value:"branch",label:t("overtimeExceptionBranch")'),root+" branch scope");
  ok(auth.includes('value:"all",label:t("overtimeExceptionAll")'),root+" all scope");
  ok(auth.includes('lastActionAnchor="#overtimeExceptionSave"'),root+" feedback under button");
  for(const rpc of ["set_branch_timezone","list_overtime_exceptions",
    "save_overtime_exception","delete_overtime_exception"])
    ok(client.includes("/rest/v1/rpc/"+rpc),root+" client "+rpc);
  ok(sql.includes("add column if not exists timezone text"),root+" sql tz col");
  ok(sql.includes("create table if not exists public.overtime_exceptions"),root+" sql exception table");
  ok(sql.includes("can_set_pay_period"),root+" sql role guard");
  ok(sql.includes("b.timezone"),root+" sweep branch tz");
  ok(sql.includes("x.scope = 'members'"),root+" sweep members exception");
  ok(sql.includes("interval '3 hours'"),root+" sweep 3h rule");
  const helpers=auth.slice(auth.indexOf("var overtimeRows=[]"),
    auth.indexOf("function workingHoursEditorHtml"));
  const fn=new Function("t","esc","choiceHtml","hybridChoiceHtml","timezoneOptions","weekdayLabel","clockParseKey","clockDateKey","activeOrg","branchRows",
    helpers+";return {effectiveBranchTimezone,branchTimezoneRaw,autoClockDecision,roundedClockTime,tzWallToInstant};");
  const h=fn(k=>k,s=>String(s),()=>"",()=>"",()=>[],d=>String(d),
    k=>{const a=String(k).split("-");return new Date(+a[0],+a[1]-1,+a[2]);},
    d=>d.toISOString().slice(0,10),()=>null,[]);
  const org={timezone:"America/Toronto"};
  ok(h.effectiveBranchTimezone(org,{timezone:null})==="America/Toronto",root+" tz inherit");
  ok(h.effectiveBranchTimezone(org,{timezone:"Asia/Tehran"})==="Asia/Tehran",root+" tz override");
  ok(h.effectiveBranchTimezone(org,{timezone:"Bogus/Zone"})==="America/Toronto",root+" tz invalid falls back");
  const hours={days:{"0":null,"1":{start:"09:00",end:"17:00"},
    "2":{start:"09:00",end:"17:00"},"3":{start:"09:00",end:"17:00"},
    "4":{start:"09:00",end:"17:00"},"5":{start:"09:00",end:"17:00"},"6":null}};
  // Mon 2026-12-28 11:00 Vancouver (permanent DST, UTC-7) = 18:00 UTC; end 17:00 = Tue 00:00 UTC.
  let d=h.autoClockDecision(hours,new Date("2026-12-28T18:00:00Z"),
    new Date("2026-12-28T23:59:00Z"),false,"America/Vancouver");
  ok(!d.due,root+" vancouver before branch end");
  d=h.autoClockDecision(hours,new Date("2026-12-28T18:00:00Z"),
    new Date("2026-12-29T00:00:00Z"),false,"America/Vancouver");
  ok(d.due&&d.end.toISOString()==="2026-12-29T00:00:00.000Z",root+" vancouver end stamped branch tz");
  // Overtime/exception wait: Tue 09:00 Vancouver minus 3h = Tue 13:00 UTC.
  d=h.autoClockDecision(hours,new Date("2026-12-28T18:00:00Z"),
    new Date("2026-12-29T12:59:00Z"),true,"America/Vancouver");
  ok(!d.due&&d.deadline.toISOString()==="2026-12-29T13:00:00.000Z",root+" overtime deadline branch tz");
  // Tehran rounding: 09:12 Tehran = 05:42 UTC -> calc 09:15 = 05:45 UTC.
  const r=h.roundedClockTime({days:{"1":{start:"09:00",end:"18:00"}}},
    "2026-12-28",new Date("2026-12-28T05:42:00Z"),"Asia/Tehran");
  ok(r.toISOString()==="2026-12-28T05:45:00.000Z",root+" tehran rounding "+r.toISOString());
}
console.log("branch-timezone-575 ok",n);
