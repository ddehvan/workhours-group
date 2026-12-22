"use strict";
/* ورژن 2.56: deleted user2 must not look like an existing account.
   Davoud Dec 21: «کاربر ۲ را حذف کرده ام چرا دعوت با ایمیل تیک ندارد؟»
   Preserved invitee-link + old accepted invitation survive delete;
   knownExistingEmail counts only live user_id rows, server counts
   only emails backed by a live auth.users row. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),sql=read("supabase/deleted-user-email.sql");
let n=0;function ok(c,m){assert.ok(c,m);n++}
const fn=auth.slice(auth.indexOf("function knownExistingEmail"),auth.indexOf("function inviteEmailTickState"));
ok(fn.includes("if(!m||!m.user_id) return false;"),"deleted link row (no user_id) not existing");
ok(!fn.includes("inviteRows"),"accepted invitation leftover not existing");
ok(!fn.includes('"accepted"'),"no accepted-status detection");
ok(auth.includes("var checked=member ? (d.emailTickFor===email ? !!d.emailTick : false) : true;"),"non-member tick checked");
ok(auth.includes("return {member:member,checked:checked,disabled:!member};"),"non-member tick disabled");
ok(sql.includes("join auth.users u on u.id = e.user_id"),"server: user_emails needs live auth user");
ok(!sql.includes("exists (select 1 from public.user_emails e where"),"server: no orphan user_emails count");
ok(sql.includes("delete from public.user_emails e"),"orphan user_emails cleaned");
ok(sql.includes("delete from public.profiles p"),"orphan profiles cleaned");
ok(sql.includes("public.email_has_account(p_email text)"),"email_has_account redefined");
ok(sql.includes("public.invite_link_info(p_invitation uuid)"),"invite_link_info redefined");
ok(read("supabase/member-permissions.sql").includes("join auth.users u on u.id = e.user_id"),"member-permissions copy fixed");
ok(read("supabase/existing-user-invite.sql").includes("join auth.users u on u.id = e.user_id"),"existing-user copy fixed");
ok(read("supabase/setup.sql").includes("ورژن 2.56: a deleted user"),"setup.sql carries fix");
ok(read("supabase/schema.sql").includes("ورژن 2.56: a deleted user"),"schema.sql carries fix");
ok(read("index.html").includes("Version 3.66"),"version");
ok(read("sw.js").includes("workhours-group-v205"),"cache");
console.log("deleted-user-email tests passed:",n);
