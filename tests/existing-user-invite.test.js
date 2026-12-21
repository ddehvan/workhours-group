"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const WGInvite = require("../invite-template.js");
let n = 0;
function ok(c, m) { n++; if (!c) throw new Error("FAIL: " + m); }
// existing-user default in all 14 languages, variables kept, no register wording fa/tr/en
WGInvite.LANGUAGES.forEach(function (code) {
  const text = WGInvite.defaultTemplate(code, true);
  ok(text && text !== WGInvite.defaultTemplate(code), code + " existing template differs");
  WGInvite.VARIABLES.forEach(function (v) { ok(text.includes("{{" + v + "}}"), code + " {{" + v + "}}"); });
});
ok(WGInvite.defaultTemplate("fa", true).includes("وارد شوید و دعوت را قبول کنید"), "fa sign in and accept");
ok(WGInvite.defaultTemplate("fa", true).includes("نیازی به ثبت‌نام دوباره نیست"), "fa no re-register");
ok(WGInvite.defaultTemplate("tr", true).includes("giriş yapın ve daveti kabul edin"), "tr sign in and accept");
ok(WGInvite.defaultTemplate("en", true).includes("sign in"), "en sign in");
const auth = read("auth.js");
ok(auth.includes("!inviteLink.hasAccount"), "registration blocked for existing account");
ok(auth.includes("inviteLogin = !!r.has_account"), "invite link lands on login for existing user");
ok(auth.includes("inviteLinkExisting"), "existing notice text");
ok((auth.match(/inviteLinkExisting:/g) || []).length >= 14, "notice in 14 languages");
ok(auth.includes("knownExistingEmail"), "known invitee detection for preview");
const sql = read("supabase/existing-user-invite.sql");
ok(sql.includes("has_account") && sql.includes("auth.users") && sql.includes("user_emails"), "sql has_account detection");
ok(sql.includes("public.memberships") && !sql.includes("group_members"), "sql uses memberships table");
ok(read("index.html").includes("2.78"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v117"), "cache v107");
console.log("existing-user-invite tests passed:", n);
