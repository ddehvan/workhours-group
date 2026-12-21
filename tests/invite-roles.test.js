/* ورژن 2.80: مدیر مجموعه تعریف می‌کند چه نقش‌هایی امکان دعوت دارند */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),
 sql=fs.readFileSync("supabase/invite-roles.sql","utf8"),
 edge=fs.readFileSync("supabase/functions/send-invite-email/index.ts","utf8");
ok(auth.includes('INVITE_ROLE_KEYS=["assistant_manager","sales_manager","store_manager","supervisor","accountant","salesperson","warehouse_worker","driver","installer","employee"]'),"checkbox roles");
ok(auth.includes('r==="sales_manager"'),"default sales on");
ok(auth.includes("function inviteRolesOf(o)"),"roles of org");
ok(auth.includes("var roles=inviteRolesOf(o);"),"settings show governing copy");
ok(auth.includes("setEffectiveInviteRoles(o.id,roles)"),"saved to governing copy");
ok(auth.includes("roleCanInvite(o,o.myRole)"),"canInvite uses setting");
ok(auth.includes('data-invite-role="'),"checkboxes in settings");
ok(auth.includes("inviteRolesHtml(o)"),"settings card");
ok(auth.includes("function saveInviteRoles()"),"save handler");
ok(auth.includes("canManageOrg())return"),"manager/owner saves");
ok(auth.includes("function inviteTargetRoles(org)"),"below own role");
ok(!auth.includes('r!=="accountant"'),"accountant below supervisor, invitable by higher roles");
ok(auth.includes("ROLE_RANK={manager:0,assistant_manager:1,sales_manager:2,store_manager:3,supervisor:4,accountant:5,salesperson:6,warehouse_worker:7,driver:8,installer:9,employee:10}"),"hierarchy rank");
ok(auth.includes('ROLES=["manager","assistant_manager","sales_manager","store_manager","supervisor","accountant","salesperson","warehouse_worker","driver","installer","employee"]'),"hierarchy order");
ok(sql.includes("when 'assistant_manager' then 1"),"sql deputy rank 1");
ok(sql.includes("when 'accountant' then 5"),"sql accountant rank 5");
for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
  ok(new RegExp(lang+":\\{inviteRolesTitle:").test(auth),"i18n "+lang);
ok(auth.includes("امکان دعوت دارد"),"fa label");
ok(sql.includes("can_invite_role"),"sql helper");
ok(fs.readFileSync("supabase/per-user-settings.sql","utf8").includes("effective_invite_roles"),"sql reads manager personal copy");
ok(sql.includes("p_role = 'sales_manager'"),"sql default sales");
ok(sql.includes("role_rank(role) > public.role_rank(public.my_role(org_id))"),"sql below own");
ok(fs.readFileSync("supabase/per-user-settings.sql","utf8").includes("orgs_owner_update"),"org row owner only");
ok(sql.includes("can_invite_role(m.org_id, m.role)"),"email check any inviter");
ok(edge.includes("user_settings?org_id="),"edge reads manager personal copy");
ok(edge.includes('m.role === "sales_manager"'),"edge default sales");
ok(fs.readFileSync("index.html","utf8").includes("Version 2.80"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v119"),"cache");
ok(auth.includes("function canSeeOrgMembers()"),"higher manager sees below");
ok(auth.includes("orgMembersHtml()"),"members list");
ok(auth.includes('t("invitedByLabel")'),"inviter shown");
ok(fs.readFileSync("supabase-client.js","utf8").includes("org_members_below"),"client rpc");
ok(sql.includes("create or replace function public.org_members_below"),"sql rpc");
ok(sql.includes("with recursive"),"descendants recursive");
ok(sql.includes("m.invited_by = me.uid"),"own invitees root");
ok(sql.includes("c.invited_by = v.user_id"),"children of invitees");
ok(sql.includes("me.my_role = 'manager'"),"manager sees all");
ok(sql.includes("inviter_email"),"inviter email");
for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
  ok(new RegExp(lang+":\\{orgMembersTitle:").test(auth),"members i18n "+lang);
/* ورژن 2.80 bug: unchecking مدیر فروش must apply immediately. */
const govern=fs.readFileSync("supabase/invite-roles-govern.sql","utf8");
ok(govern.includes("set_effective_invite_roles"),"govern rpc");
ok(govern.includes("m.role = 'manager' and m.active"),"manager copy governs");
ok(govern.includes("jsonb_typeof(m.perms -> 'can_invite') = 'boolean'"),"exception only if explicit");
ok(auth.includes("return !!rolePermsOf(o,role).can_invite;"),"default from governing policy");
ok(fs.readFileSync("supabase-client.js","utf8").includes("set_effective_invite_roles"),"client govern rpc");
console.log("invite-roles",n,"ok");
