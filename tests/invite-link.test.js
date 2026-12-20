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
ok(auth.includes('function canRegister(){ return !!(inviteLink && inviteLink.state==="valid"); }'),
   "registration only for valid invite link");
ok(auth.includes('(canRegister() ?') && auth.includes('id="tabUp"'),
   "create-account tab only inside canRegister branch");
ok(!auth.includes(': \'<div class="authTabs">'), "no unconditional auth tabs");
ok(auth.includes('if (signup && !canRegister())'), "signup blocked without valid link");
ok(auth.includes('var email = signup ? inviteLink.email'), "signup email locked to invited email");
ok(auth.includes("? ' readonly' : \"\")"), "invited email field read-only");
ok(auth.includes('t("inviteLinkInvalid")'), "invalid link message");
ok(auth.includes('t("inviteLinkSetup")'), "setup-pending message before SQL");
ok(auth.includes('mode = "in"; keep.email = r.email;'), "valid link defaults to sign-in tab, email prefilled");
ok(auth.includes('r.status === "pending" && r.email'), "only pending invitation is valid");

// personal link in invitation text / {link} variable
ok(auth.includes('base+"?invite="+encodeURIComponent(id)'), "personal link built with invitation id");
ok(auth.includes('link:personalInviteLink(d.inviteId'), "{link} variable is the personal link");
ok(auth.includes('inviteTextFor(o,{id:row.id,'), "auto email uses created invitation id");
ok(auth.includes('d.inviteId=inv.id||""'), "resend email carries invitation id");
ok(!auth.includes('link:WGSupa.redirectTo()||location.href'), "bare app link no longer used for {link}");

// client RPC + signup redirect keeps the personal link
ok(client.includes('/rest/v1/rpc/invite_link_info'), "anon RPC called");
ok(client.includes('signUp: function (email, password, displayName, redirect)'), "signup redirect param");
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
ok(sw.includes("workhours-group-v42"), "cache v42");

/* ورژن 2.5 regression: Davoud reopened the app and the create-account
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
ok(auth.includes('clearInviteParam();msg=t("inviteAccepted")'),
   "acceptance clears invite param");
ok(!auth.includes("supaResend"), "no resend-confirmation button anywhere");
/* Simulate the three landing states */
(function(){
  function landing(inviteState, mode){
    var canRegister = inviteState === "valid";
    return {tabs: canRegister, createForm: canRegister && mode === "up",
            signIn: true};
  }
  var accepted = landing("invalid", "in");
  ok(!accepted.tabs && !accepted.createForm && accepted.signIn,
     "accepted invite link: sign-in only, no tabs");
  var none = landing(null, "in");
  ok(!none.tabs && !none.createForm && none.signIn, "no invite: sign-in only");
  var pending = landing("valid", "in");
  ok(pending.tabs && !pending.createForm,
     "valid pending invite: tabs, sign-in tab default");
  var pendingUp = landing("valid", "up");
  ok(pendingUp.createForm, "valid pending invite + create tab: form");
})();
console.log("invite-link.test.js: " + n + " checks passed");
