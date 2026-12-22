const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
const auth=read("auth.js"),client=read("supabase-client.js");
const sql=read("supabase/financial-settings-access.sql");
ok(auth.includes('edit_financial_settings:true'),"manager financial default");
ok(auth.includes('accessPersonTypeChoice'),"financial in person type combo");
ok(auth.includes('accessPersonHtml'),"financial section");
ok(auth.includes('canSeeAccessTab'),"financial-only access tab");
ok(auth.includes('canEditOwnFinancial'),"own settings editable");
ok(!auth.includes("memberPayHtml(m)"),"no financial fields in member edit");
ok(auth.includes('memberPayHtml(m,"financialEdit")'),"financial only access selected person");
ok(client.includes('/rpc/financial_members'),"financial RPC client");
ok(client.includes('/rpc/set_member_access_type'),"grant RPC client");
ok(sql.includes('can_edit_financial_member'),"server rule");
ok(sql.includes('is_ancestor_of'),"invitee condition preserved");
ok(sql.includes("role_rank_org(\ntarget.org_id, target.role) <"),"higher rank denied");
ok(sql.includes('revoke select on public.%I'),"direct pay select revoked");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
ok(!sql.includes("--"),"comment-free SQL");
for(const f of ["access-tab-permission.sql","member-pay-settings.sql","schema.sql","setup.sql"]){
  ok(read("supabase/"+f).includes("public.\nfinancial_members")||read("supabase/"+f).includes("public.financial_members"),f+" canonical");
}
ok(read("index.html").includes("Version 3.60"),"version");
ok(read("sw.js").includes("workhours-group-v199"),"cache");
console.log("financial-settings-access:",n,"passed");
