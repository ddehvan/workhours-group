/* ورژن 2.79: نقش‌های عمومی + نقش اختصاصی هر مجموعه */
const fs=require("fs");let n=0;
function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8");
const client=fs.readFileSync("supabase-client.js","utf8");
const tpl=fs.readFileSync("invite-template.js","utf8");
const sql=fs.readFileSync("supabase/custom-roles.sql","utf8");
const setup=fs.readFileSync("supabase/setup.sql","utf8");
for(const role of ["manager","assistant_manager","sales_manager","store_manager","supervisor","accountant","salesperson","warehouse_worker","driver","installer","employee"]){
  ok(auth.includes(role+":"),"common rank "+role);
  ok(sql.includes("'"+role+"'"),"sql common role "+role);
}
for(const fa of ["مدیر مجموعه","معاون مدیر","مدیر فروش","مدیر فروشگاه","سرپرست","حسابدار","فروشنده","انباردار","راننده","نصاب","کارمند"])
  ok(auth.includes(fa)||tpl.includes(fa),"fa role "+fa);
ok(auth.includes("COMMON_ROLE_PERMS"),"common default permissions");
ok(auth.includes("customRolesHtml(o)"),"custom role settings");
ok(auth.includes("data-custom-role-perm"),"permission checkboxes");
ok(auth.includes("customRoleLevel"),"hierarchy level field");
ok(auth.includes("allRolesOf(o)"),"invite roles include custom");
ok(auth.includes("roleLabelFor(memberOrg(m),m.role)"),"member edit/list custom label");
ok(auth.includes("customRolesOf(o).map"),"invite permission settings include custom");
ok(client.includes("/rest/v1/organization_roles?org_id=eq."),"load only org custom roles");
ok(client.includes("createOrganizationRole"),"create custom role");
ok(client.includes("updateOrganizationRole"),"edit custom role");
ok(client.includes("deleteOrganizationRole"),"delete custom role");
ok(sql.includes("create table if not exists\npublic.organization_roles"),"custom roles table");
ok(sql.includes("public.my_role(org_id) = 'manager'"),"org manager writes own org");
ok(sql.includes("public.is_member(org_id)"),"members read own org roles");
ok(sql.includes("valid_org_role"),"role validation");
ok(sql.includes("role_rank_org"),"custom hierarchy server");
ok(sql.includes("custom_role_in_use"),"delete in-use guard");
ok(sql.includes("guard_membership_role"),"membership role guard");
ok(sql.includes("guard_invitation_role"),"invitation role guard");
ok(setup.includes("public.organization_roles"),"fresh setup includes custom roles");
ok(fs.readFileSync("index.html","utf8").includes("Version 2.79"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v118"),"cache");
console.log("custom-roles",n,"ok");
