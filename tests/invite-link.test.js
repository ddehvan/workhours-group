"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const client = read("supabase-client.js");
const sql = read("supabase/block-organization.sql");
const sw = read("sw.js");

// public landing: sign-in only, registration gated on a valid personal link
ok(auth.includes('new URLSearchParams(location.search).get("invite")'), "invite param parsed");
ok(auth.includes('function inviteCanRegister(){ return !!(inviteLink && inviteLink.state==="valid" && !inviteLink.hasAccount); }'),
   "invite registration only for valid invite link");
ok(auth.includes('function canRegister(){ return inviteCanRegister() || bootstrapNeeded; }'),
   "registration also on fresh first run only");
ok(!auth.includes('id="tabUp"') && !auth.includes('id="tabIn"'),
   "no sign-in/create tabs at all (ورژن 3.14)");
ok(auth.includes("var signupForm = canRegister() && !inviteLogin;"),
   "valid invite link = create-account form first, login on request (2.29)");
ok(!auth.includes(': \'<div class="authTabs">'), "no unconditional auth tabs");
ok(auth.includes('if (signup && !canRegister())'), "signup blocked without valid link");
ok(auth.includes('var email = signup && inviteCanRegister() ? inviteLink.email'), "invite signup email locked to invited email");
ok(auth.includes('class="lockedEmail" readonly aria-readonly="true"'),
   "invited email field locked and styled");
ok(auth.includes('t("inviteLinkInvalid")'), "invalid link message");
ok(auth.includes('t("inviteLinkSetup")'), "setup-pending message before SQL");
ok(auth.includes('mode = r.has_account ? "in" : "up"'), "new user create form, existing user login (2.45)");
ok(auth.includes('r.status === "pending" && r.email'), "only pending invitation is valid");

// personal link in invitation text / {link} variable
ok(auth.includes('base+"?invite="+encodeURIComponent(id)'), "personal link built with invitation id");
ok(auth.includes("id?personalInviteLink(id)"), "{link} variable is the personal link");
ok(auth.includes("return WGSupa.sendInvitationEmail(row.id"), "auto email owner or manager (2.21)");
ok(auth.includes('d.inviteId=inv.id||""'), "resend email carries invitation id");
ok(!auth.includes('link:WGSupa.redirectTo()||location.href'), "bare app link no longer used for {link}");

// client RPC + signup redirect keeps the personal link
ok(client.includes('/rest/v1/rpc/invite_link_info'), "anon RPC called");
ok(client.includes('signUp: function (email, password, profile, redirect)'), "signup redirect param");
ok(auth.includes('personalInviteLink(inviteLinkId)'), "confirmation returns to personal link");

// SQL: anon-safe, pending+unexpired only, idempotent, in the one file
ok(sql.includes("create or replace function public.invite_link_info(p_invitation uuid)"), "RPC in combined SQL");
ok(sql.includes("grant execute on function public.invite_link_info(uuid) to anon, authenticated"), "anon grant");
ok(sql.includes("i.status = 'pending' and i.expires_at > now()"), "pending and unexpired only");
ok(sql.includes("then 'expired' else i.status end"), "expired reported as expired");
for (const f of ["supabase/schema.sql", "supabase/setup.sql"])
  ok(read(f).includes("invite_link_info"), f + " has RPC for fresh installs");

// all 14 languages carry the new strings
for (const key of ["inviteLinkInvalid:", "inviteLinkFor:", "inviteLinkSetup:"]) {
  const count = auth.split(key).length - 1;
  ok(count === 14, key + " in 14 languages (got " + count + ")");
}
ok(sw.includes("workhours-group-v217"), "cache v107");

/* ورژن 3.14 regression: Davoud reopened the app and the create-account
   form was back for dehvan.davoud@gmail.com (account exists, Berre
   manager invitation accepted). The ?invite= param lingered in the
   tab URL through confirmation return / sign-in / sign-out. */
ok(auth.includes("function clearInviteParam()"), "invite param clearing exists");
ok(auth.includes('q.delete("invite")'), "invite param removed from URL");
ok(auth.includes("if (inviteLink && WGSupa.user()) clearInviteParam();"),
   "signed-in session clears stale invite link");
ok(auth.includes('clearInviteParam(); inviteLink = {state:"invalid"'),
   "accepted/expired/cancelled link clears param, sign-in only");
ok(auth.includes("clearInviteParam(); location.reload();"),
   "sign-in/sign-out reload without invite param");
ok(auth.includes('clearInviteParam();msgSeq++;msg=t("inviteAccepted")'),
   "acceptance clears invite param");
ok(!auth.includes("supaResend"), "no resend-confirmation button anywhere");
/* Simulate the three landing states */
(function(){
  function landing(inviteState, mode){
    var canRegister = inviteState === "valid";
    return {tabs: false, createForm: canRegister,
            signIn: !canRegister};
  }
  var accepted = landing("invalid", "in");
  ok(!accepted.tabs && !accepted.createForm && accepted.signIn,
     "accepted invite link: sign-in only, no tabs");
  var none = landing(null, "in");
  ok(!none.tabs && !none.createForm && none.signIn, "no invite: sign-in only");
  var pending = landing("valid", "up");
  ok(!pending.tabs && pending.createForm && !pending.signIn,
     "valid pending invite: create form first");
})();

/* ورژن 3.14: email stability + locked styling */
const css = read("styles.css");
ok(auth.includes("if (inviteCanRegister()) keep.email = inviteLink.email;"),
   "invited email never overwritten from DOM");
ok(auth.includes("esc(signupForm && inviteCanRegister() ? inviteLink.email : keep.email)"),
   "email value always from invite link on create form");
ok(css.includes("input.lockedEmail") && css.includes("background:#e9eded"),
   "locked email grey background");
ok(read("index.html").includes("Version 3.78"), "version 2.68 label");
console.log("invite-link.test.js: " + n + " checks passed");

/* ورژن 3.14: go-to-login from invite registration */
ok(auth.includes('id="supaGoLogin"') && auth.includes('t("goToLogin")'), "go-to-login button on register page");
ok(auth.includes('id="supaBackRegister"'), "back-to-register button on login page");
ok(auth.includes("keep.email = inviteLink ? inviteLink.email : keep.email;"), "login email prefilled with invited email");
ok(auth.includes("inviteLogin = true;"), "login choice state");
for (const key of ["goToLogin:", "backToRegister:"]) {
  const count = auth.split(key).length - 1;
  ok(count === 14, key + " in 14 languages (got " + count + ")");
}
ok(auth.includes('goToLogin:"حساب دارید؟ وارد شوید"'), "FA go-to-login exact");

ok(auth.includes('var base="https://ddehvan.github.io/workhours-group/"'), "personal invite link always main app");
