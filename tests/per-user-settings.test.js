"use strict";
/* ورژن 3.07: همه تنظیمات مختص کاربر است و جدا ذخیره می‌شود.
   User 2 changing his settings must not change user 1's;
   permissions/settings are not shown to everyone; ورژن 3.07: همه تنظیمات و پشتیبان دارند. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js"),
 sql=read("supabase/per-user-settings.sql"),
 edge=read("supabase/functions/send-invite-email/index.ts");
let n=0;function ok(c,m){assert.ok(c,m);n++}

/* Stored per user + organization, own row only. */
ok(sql.includes("create table if not exists public.user_settings"),"table");
ok(sql.includes("primary key (user_id, org_id)"),"one row per user+org");
ok(sql.includes("using (user_id = auth.uid())"),"RLS own read");
ok(sql.includes("with check (user_id = auth.uid())"),"RLS own write");
ok(client.includes('"/rest/v1/user_settings?user_id=eq." + u.id'),"load only mine");
ok(client.includes("on_conflict=user_id,org_id"),"upsert my row");
ok(client.includes("{ user_id: u.id, org_id: orgId, settings: settings || {} }"),"save as me");

/* Saves never touch the shared organization row. */
ok(auth.includes("setRolePermissions(o.id,role,perms)"),"role defaults governing copy");
ok(auth.includes("saveMySettings(o,{inviteTemplates:templates,inviteTemplateLang:d.settingsLang})"),"template saved for this organization");
ok(!auth.includes("updateOrganization(o.id,{payroll_rules")&&auth.includes("setOrgWeekStart(o.id,values.weekStart)"),"only manager week-start org policy write");
ok(sql.includes("create policy orgs_owner_update"),"org row owner only");
ok(sql.includes("drop policy if exists orgs_manager_update"),"manager cannot edit shared row");

/* Settings UI shows my own copy; policy is the manager's copy. */
ok(auth.includes("rolePermsOf(o,accessRoleSel)"),"settings = governing copy");
ok(auth.includes("function inviteRolesOf(o)"),"effective roles");
ok(auth.includes("o.effectiveInviteRoles"),"effective loaded");
ok(sql.includes("m.role = 'manager' and m.active"),"manager copy governs members");
ok(sql.includes("public.effective_invite_roles(p_org) ->> p_role"),"server enforcement");
ok(edge.includes("user_settings?org_id="),"email enforcement");

/* Seeded personal copies so nobody loses current settings. */
ok(sql.includes("where p.platform_owner"),"seed program manager copy");
ok(sql.includes("where m.role = 'manager' and m.active"),"seed manager copy");
ok(sql.includes("on conflict (user_id, org_id) do nothing"),"seed idempotent");

/* ورژن 3.07: همه تنظیمات و پشتیبان دارند; content personalized,
   org permissions only manager/owner, no template note for sales. */
const tabs=auth.slice(auth.indexOf("function bottomTabs()"),auth.indexOf("var NAV_ICONS"));
ok(tabs.includes('var settings=["settings",t("settings")]'),"settings tab for all");
ok(tabs.includes('tabs.push(settings,backup,["user",t("userTab")])'),"settings+backup every role");
ok(auth.includes('if(!o||!canManageOrg()) return personal;'),"sales personal only");
ok(auth.includes("(manage?'<p class=\"small\">'+t(\"templateInSettings\")"),"no settings note for sales");
ok(auth.includes('id="openTemplateSettings"'),"settings button still for manager/owner");

/* Previous user's in-memory state does not leak on switch. */
ok(auth.includes("inviteDraft={orgId:\"\",name:\"\""),"draft reset on user change");
ok(auth.includes("backupState={dest:\"\""),"backup form reset");
ok(auth.includes("memberFilters={invitees:"),"filters reset");

ok(read("index.html").includes("Version 3.07"),"version");
ok(read("sw.js").includes("workhours-group-v146"),"cache");
console.log("per-user-settings tests passed:",n);
