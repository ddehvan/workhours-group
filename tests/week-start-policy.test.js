"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js"),sql=read("supabase/week-start-policy.sql");
let n=0;function ok(c,m){assert.ok(c,m);n++}
const panel=auth.slice(auth.indexOf("function personalSettingsHtml()"),auth.indexOf("function readPersonalSettingsForm()"));
ok(panel.includes('var manager=!!(o&&spaces&&!spaces.owner&&o.myRole==="manager")'),"org manager only, not program manager");
ok(panel.includes("(manager?'<label"),"week start hidden for ordinary user");
ok(auth.includes("o.payroll_rules&&o.payroll_rules.weekStart"),"value from organization policy");
ok(auth.includes('document.getElementById("weekStartSelect")?Number(val("weekStartSelect")):cur.weekStart'),"ordinary save keeps policy");
ok(auth.includes("WGSupa.setOrgWeekStart(o.id,values.weekStart)"),"manager saves organization policy");
ok(client.includes('"/rest/v1/rpc/set_org_week_start"'),"client RPC");
ok(sql.includes("public.my_role(p_org)<>'manager'"),"server manager gate");
ok(sql.includes("update public.organizations"),"organization row");
ok(read("index.html").includes("Version 3.73"),"version");
ok(read("sw.js").includes("workhours-group-v212"),"cache");
console.log("week-start-policy tests passed:",n);
