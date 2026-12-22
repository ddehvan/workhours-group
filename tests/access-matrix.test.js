const fs=require("fs"),assert=require("assert");
const auth=fs.readFileSync("auth.js","utf8");
const client=fs.readFileSync("supabase-client.js","utf8");
const sql=fs.readFileSync("supabase/access-matrix.sql","utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(auth.includes('accessType:"نوع دسترسی"'),"type label");
ok(auth.includes('accessRole:"نقش"'),"role label");
ok(auth.includes('accessView:"مشاهده"'),"view label");
ok(auth.includes('accessAccess:"دسترسی"'),"access label");
ok(auth.indexOf('accessTypeChoice')<auth.indexOf('accessRoleChoice'),"combo order");
ok(auth.includes("(!editable||accessOn)"),"view locked when access");
ok(auth.includes("perms[type.view]=perms[type.access]"),"save access implies view");
ok(auth.includes("selected?'<button"),"delete only custom selected");
ok(client.includes("set_role_permissions"),"client rpc");
ok(sql.includes("set_role_permissions"),"sql rpc");
ok(sql.includes("rolePermissions"),"common role policy");
ok(sql.includes("update public.organization_roles"),"custom role save");
ok(Math.max(...sql.split("\n").map(x=>x.length))<=38,"short sql");
ok(!sql.includes("--"),"comment free sql");
for(const f of fs.readdirSync("supabase").filter(x=>x.endsWith(".sql"))){
 const s=fs.readFileSync("supabase/"+f,"utf8");
 if(s.includes("role_perms_org"))ok(s.includes("set_role_permissions"),f+" canonical");
}
ok(auth.includes("پیش‌فرض نقش برای کاربران جدید"),"role defaults new users");
ok(client.includes("perms: null"),"new invite inherits defaults");
ok(auth.includes("memberPermOverride"),"explicit overrides preserved");
ok(fs.readFileSync("index.html","utf8").includes("Version 3.02"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v141"),"cache");
console.log("access-matrix",n,"ok");
