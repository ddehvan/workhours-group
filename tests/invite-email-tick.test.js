"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
const sql = fs.readFileSync(path.join(root, "supabase/email-has-account.sql"), "utf8");
let n = 0;
function has(s, m, src) { assert.ok((src || auth).includes(s), m); n++; }

// ورژن 3.14 (Davoud): «در دعوتنامه یک تیک ارسال ایمیل میخواهم که اگر
// ایمیل عضو باشد فعال شود و پیشفرض آنچک شود و اگر ایمیل عضو نباشد،
// چک و غیر فعال شود».
has('id="inviteEmailTick"', "email tick in invitation form");
has("function inviteEmailTickState(d)", "tick state helper");
has("var checked=member ? (d.emailTickFor===email ? !!d.emailTick : false) : true;",
  "member unchecked by default, new email checked");
has("return {member:member,checked:checked,disabled:!member};",
  "new email tick disabled, member tick enabled");
has("knownExistingEmail(email)", "local member detection");
has("checkInviteEmailMember()", "checks as email is typed/filled");
has("WGSupa.emailHasAccount(email)", "server account check");
has('"/rest/v1/rpc/email_has_account"', "client calls RPC", client);
has("public.email_has_account(p_email text)", "SQL function", sql);
has("m.role = 'manager'", "manager/owner only on server", sql);
has("grant execute on function public.email_has_account(text) to authenticated;",
  "authenticated only", sql);
has("var wantEmail=emailChanged||(!wasPending&&(!tickEl||tickEl.checked));", "send respects tick for normal and draft invites; pending edit emails only if email changed");
has('if(!wantEmail){msgSeq++;msg=t(wasPending?"inviteEdited":"inviteSaved");msgErr=false;return null;}',
  "unchecked member: invitation created without email");
has("d.emailMember=true;d.emailTick=false;",
  "member resend button leaves email unticked for existing member");
has('(st.checked?" checked":"")+(st.disabled?" disabled":"")',
  "draft for existing account is not forced checked or disabled");
// all 14 languages carry the tick strings
["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"]
  .forEach(function (code) {
    const re = new RegExp("\\b" + code + ":{appLinkOnlyNotSent:");
    assert.ok(re.test(auth), code + " tick strings"); n++;
  });
has("ارسال ایمیل", "Persian tick label");
has("if(dupTick&&!dupTick.checked)", "duplicate tick off does not invoke email");
console.log("invite-email-tick tests passed:", n);
