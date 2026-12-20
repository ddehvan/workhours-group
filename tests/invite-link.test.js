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
ok(auth.includes('mode = "up"; keep.email = r.email;'), "valid link opens create-account prefilled");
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
ok(sw.includes("workhours-group-v33"), "cache v33");
console.log("invite-link.test.js: " + n + " checks passed");
