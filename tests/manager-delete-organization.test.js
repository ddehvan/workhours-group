"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert");
const here=path.join(__dirname,"..");
const isDev=fs.readFileSync(path.join(here,"index.html"),"utf8").includes("DEV ");
const root=isDev?path.join(here,"..","workhours-group"):here;
const dev=isDev?here:path.join(root,"..","workhours-group-dev");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,"auth.js"),"utf8");
 ok(auth.includes('o.myRole==="manager"'),dir+" manager only");
 ok(auth.includes("deleteCurrentOrgHtml(o)"),dir+" definitions button");
 ok(auth.includes('data-delete-org="\'+esc(o.id)'),dir+" same org id");
 ok(auth.includes("spaces.owner||canDeleteCurrentOrg(o)"),dir+" action guard");
 ok(!auth.includes('o.myRole==="assistant_manager") return "";\n    return \'<section class="card" id="deleteCurrentOrgCard"'),dir+" deputy excluded");
}
const sql=fs.readFileSync(path.join(root,"supabase/manager-delete-organization.sql"),"utf8");
ok(sql.includes("m.org_id = p_org"),"same org SQL");
ok(sql.includes("m.user_id = auth.uid()"),"own membership SQL");
ok(sql.includes("m.role = 'manager'"),"manager role SQL");
ok(sql.includes("not coalesce(o.blocked, false)"),"blocked org SQL");
ok(sql.includes("delete from public.organizations"),"delete org SQL");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.60"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v294"),"normal cache");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.72"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v166"),"DEV cache");
console.log("manager-delete-organization",n,"ok");
