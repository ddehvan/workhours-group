/* ورژن 3.14: سلسله‌مراتب نقش‌ها + مدیر برنامه در همه مجموعه‌ها فقط مدیر برنامه */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),
 sql=fs.readFileSync("supabase/role-hierarchy.sql","utf8"),
 inviteSql=fs.readFileSync("supabase/invite-roles.sql","utf8"),
 permSql=fs.readFileSync("supabase/member-permissions.sql","utf8");
ok(auth.includes("ROLE_RANK={manager:0,assistant_manager:1,sales_manager:2,store_manager:3,supervisor:4,accountant:5,hr:6,salesperson:7,warehouse_worker:8,driver:9,installer:10,employee:11}"),"rank order");
ok(auth.includes('ROLES=["manager","assistant_manager","sales_manager","store_manager","supervisor","accountant","hr","salesperson","warehouse_worker","driver","installer","employee"]'),"roles order");
ok(auth.includes('INVITE_ROLE_KEYS=["assistant_manager","sales_manager","store_manager","supervisor","accountant","hr","salesperson","warehouse_worker","driver","installer","employee"]'),"settings order deputy first");
ok(!auth.includes('r!=="accountant"'),"accountant invitable by higher roles");
ok(auth.includes("roleRankOf(o,r)>mine"),"invite below own only");
for(const [role,rank] of [["manager",0],["assistant_manager",1],["sales_manager",2],["store_manager",3],["supervisor",4],["accountant",5],["employee",6]]){
  ok(sql.includes(`when '${role}' then ${rank}`),"sql rank "+role);
  ok(inviteSql.includes(`when '${role}' then ${rank}`),"invite-roles sql rank "+role);
}
ok(!sql.includes("role not in ('manager', 'accountant')"),"sql no accountant exception");
ok(!permSql.includes("role not in ('manager', 'accountant')"),"member-permissions no accountant exception");
ok(sql.includes("role_rank(role) > public.role_rank(public.my_role(org_id))"),"sql invite below own");
/* مدیر برنامه is not مدیر مجموعه/معاون */
ok(auth.includes("function myRoleLabel(o)"),"role label helper");
ok(auth.includes('return t("platformManager");'),"program manager only, no org role shown");
ok(!auth.includes("roleInOrg"),"no role-in-org label anywhere");
ok(auth.includes("esc(myRoleLabel(o))"),"selector uses separated label");
ok(auth.includes('" · " + myRoleLabel(o)'),"current space meta separated label");
ok(auth.includes("roleLabelFor(o,o.myRole)"),"membership/custom role label for non-owner");
ok(auth.includes("orgMemberRows.filter(function(m0){return m0.user_id!==meId&&!m0.platform_owner;})"),"owner hidden from members list");
ok(auth.includes('function canSeeBranches(org){ var o=org||activeOrg(); return !!(spaces&&o&&!spaces.owner'),"no بخش‌ها for program manager");
ok(fs.readFileSync("index.html","utf8").includes("Version 3.76"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v215"),"cache");
console.log("role-hierarchy",n,"ok");
