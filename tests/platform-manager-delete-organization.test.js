"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert");
const here=path.join(__dirname,"..");
const isDev=fs.readFileSync(path.join(here,"index.html"),"utf8").includes("DEV ");
const root=isDev?path.join(here,"..","workhours-group"):here;
const dev=isDev?here:path.join(root,"..","workhours-group-dev");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,"auth.js"),"utf8");
 ok(!auth.includes("deleteCurrentOrgHtml"),dir+" no manager delete card");
 ok(!auth.includes("canDeleteCurrentOrg"),dir+" no manager delete guard");
 ok(!auth.includes("deleteCurrentOrgCard"),dir+" no definitions delete card");
 ok(auth.includes("if(!o||!(spaces&&spaces.owner))return;"),dir+" platform manager only action");
 ok(auth.includes('data-delete-org="\'+esc(o.id)'),dir+" platform org list button");
 ok(auth.includes("roleBody+removeSelectedMemberHtml(o)"),dir+" remove from org at bottom of member settings");
 ok(!auth.includes('accessPersonHtml(o,"combo")+removeSelectedMemberHtml(o)'),dir+" remove button not under person selector");
 ok(auth.includes('t("removeFromOrg")'),dir+" remove from org label");
}
const sql=fs.readFileSync(path.join(root,"supabase/platform-manager-delete-organization.sql"),"utf8");
ok(sql.includes("if not public.is_owner() then"),"owner only SQL");
ok(!sql.includes("m.role = 'manager'"),"no manager SQL permission");
ok(sql.includes("delete from public.organizations"),"delete org SQL");
for(const f of ["schema.sql","setup.sql","block-organization.sql","org-delete-cascade.sql"]){
 const s=fs.readFileSync(path.join(root,"supabase",f),"utf8");
 ok(!/(^|[^\-])manager-delete-organization\.sql/.test(s),f+" no manager SQL reference");
}
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.75"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v309"),"normal cache");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.87"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v181"),"DEV cache");
console.log("platform-manager-delete-organization",n,"ok");
