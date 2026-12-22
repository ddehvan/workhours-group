/* ورژن 3.02: دسترسی‌ها در فرم دعوت و ویرایش دعوت‌شده؛ پیش‌فرض از
   تنظیمات و نسبت به نقش، با استثنای شخصی. */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),
 client=fs.readFileSync("supabase-client.js","utf8"),
 sql=fs.readFileSync("supabase/member-permissions.sql","utf8"),
 edge=fs.readFileSync("supabase/functions/send-invite-email/index.ts","utf8");
ok(!auth.includes("invitePermInvite")&&!auth.includes("memberEditPermInvite"),"no perm controls in invite/edit forms");
ok(auth.includes("accessPersonHtml(o)")&&auth.includes("data-save-user-perms"),"user perms in access tab");
ok(auth.includes("myCanInviteOverride"),"override read");
ok(auth.includes("ov!==null?ov:roleCanInvite(o,o.myRole)"),"exception beats default");
ok(auth.includes('type="checkbox" id="'),"checkbox not combobox");
ok(!auth.includes("permInviteOptions")&&!auth.includes("permInviteDefault"),"no perm combobox");
ok(auth.includes("permInviteValue"),"exception clears at default");
ok(auth.includes("checked===defaultRoleCanInvite(o,role)?\"\"")||auth.includes('checked===defaultRoleCanInvite(o,role)?""'),"back to default clears");
ok(auth.includes("canManageAccess()")&&auth.includes('["access",t("accessTab")]'),"access tab permission-gated");
ok(auth.includes("memberPermChecked"),"edit default from role settings");
for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
  ok(new RegExp(lang+":\\{permTitle:").test(auth),"i18n "+lang);
ok(auth.includes("امکان دعوت دارد"),"fa checkbox label");
ok(client.includes("row.perms = { can_invite:"),"invitation carries exception");
ok(client.includes("set_member_permissions"),"access tab saves exceptions");
ok(sql.includes("can_invite_member"),"server effective permission");
ok(sql.includes("perms.can_invite")||sql.includes("perms -> 'can_invite'"),"sql override");
ok(sql.includes("can_invite_member(org_id, auth.uid())"),"policy uses exception");
ok(sql.includes("inv.perms"),"accept copies exception");
ok(sql.includes("can_invite_override"),"lists return override");
ok(edge.includes("m.perms?.can_invite"),"edge exception");
ok(fs.readFileSync("index.html","utf8").includes("Version 3.02"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v141"),"cache");
console.log("member-permissions",n,"ok");
ok(!auth.includes("memberRows.length) return [[\"invites\""),"no invites tab from invitees alone");
ok(auth.includes("دعوت‌ها still only with invite permission"),"bug note");
