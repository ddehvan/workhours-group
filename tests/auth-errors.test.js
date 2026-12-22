"use strict";
/* ورژن 3.14: auth errors translated in 14 languages (kept in 2.19) */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
let n=0; const ok=(c,m)=>{assert.ok(c,m);n++;};
ok(index.includes("Version 3.61"),"version 2.68");
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
const block=auth.slice(auth.indexOf("var AUTH_ERR_STR"),auth.indexOf("function lang()"));
for(const l of langs){ ok(new RegExp("\\b"+l+":\\{errEmailNotConfirmed:").test(block),"AUTH_ERR_STR "+l); }
for(const k of ["errEmailNotConfirmed","errInvalidCredentials","errUserExists","errWeakPassword","errInvalidEmail","errRateLimit","errSignupsDisabled","errNetwork","errAuthGeneric"]){
  assert.strictEqual(block.split(k+":").length-1,14,k+" in 14 languages"); n++;
}
ok(block.includes("ایمیل تأیید نشده است"),"FA email not confirmed");
ok(auth.includes("/email_not_confirmed|email not confirmed"),"maps Email not confirmed");
ok(auth.includes("invalid_credentials"),"maps invalid credentials");
ok(auth.includes("user_already_exists"),"maps user exists");
ok(auth.includes("errRateLimit"),"maps rate limit");
ok(auth.includes("var canEmail=inviteManage;"),"email button owner or org manager (2.19)");
ok(auth.includes("return WGSupa.sendInvitationEmail(row.id"),"auto email on creation (2.19)");
ok(auth.includes("!canInvite()||(inviteEmailState"),"handler owner-or-manager guard");
ok(fs.readFileSync(path.join(root,"supabase/functions/send-invite-email/index.ts"),"utf8").includes("if (!isOwner && !isManager && !isInviter)"),"server owner-or-manager");
console.log("auth-errors tests passed:",n);
