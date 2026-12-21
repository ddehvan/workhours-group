/* ورژن 2.45: دسترسی‌ها در فرم دعوت و ویرایش دعوت‌شده؛ پیش‌فرض از
   تنظیمات و نسبت به نقش، با استثنای شخصی. */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),
 client=fs.readFileSync("supabase-client.js","utf8"),
 sql=fs.readFileSync("supabase/member-permissions.sql","utf8"),
 edge=fs.readFileSync("supabase/functions/send-invite-email/index.ts","utf8");
ok(auth.includes('permInviteHtml("invitePermInvite",d.permInvite)'),"invite form perm");
ok(auth.includes('permInviteHtml("memberEditPermInvite",memberPermInvite(m))'),"edit form perm");
ok(auth.includes("myCanInviteOverride"),"override read");
ok(auth.includes("ov!==null?ov:roleCanInvite(o,o.myRole)"),"exception beats default");
ok(auth.includes("permInviteDefault"),"default option");
for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
  ok(new RegExp(lang+":\\{permTitle:").test(auth),"i18n "+lang);
ok(auth.includes("استثنا برای این شخص"),"fa exception");
ok(client.includes("row.perms = { can_invite:"),"invitation carries exception");
ok(client.includes("set_member_can_invite"),"edit saves exception");
ok(sql.includes("can_invite_member"),"server effective permission");
ok(sql.includes("perms.can_invite")||sql.includes("perms -> 'can_invite'"),"sql override");
ok(sql.includes("can_invite_member(org_id, auth.uid())"),"policy uses exception");
ok(sql.includes("inv.perms"),"accept copies exception");
ok(sql.includes("can_invite_override"),"lists return override");
ok(edge.includes("m.perms?.can_invite"),"edge exception");
ok(fs.readFileSync("index.html","utf8").includes("Version 2.46"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v85"),"cache");
console.log("member-permissions",n,"ok");
ok(!auth.includes("memberRows.length) return [[\"invites\""),"no invites tab from invitees alone");
ok(auth.includes("only canInvite shows the tab")||auth.includes("must\n       not show"),"bug note");
