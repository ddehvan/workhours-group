"use strict";
/* ورژن 2.87: fresh app (no user at all) -> registration form first,
   first registered user becomes program manager; afterwards
   registration is invite-only again. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const client = read("supabase-client.js");
const sql = read("supabase/first-run-bootstrap.sql");

ok(read("index.html").includes("Version 2.87"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v126"), "cache v107");

// detection: anon boolean RPC, only when signed out and no invite link
ok(client.includes('/rest/v1/rpc/app_needs_bootstrap'), "bootstrap RPC called");
ok(client.includes('/rest/v1/rpc/claim_first_program_manager'), "claim RPC called");
ok(auth.includes('else if (!inviteLink && !WGSupa.user())'), "check only signed-out, no invite");
ok(auth.includes('bootstrapNeeded = needed === true;'), "strict true only");
ok(auth.includes('function canRegister(){ return inviteCanRegister() || bootstrapNeeded; }'),
   "registration = invite or fresh first run");
ok(auth.includes('t("firstRunNote")'), "first-run note shown");
ok(auth.split("firstRunNote:").length - 1 === 14, "firstRunNote in 14 languages");
ok(auth.includes('firstRunNote:"این برنامه هنوز کاربری ندارد. اول ثبت‌نام کنید؛ شما مدیر برنامه می‌شوید."'),
   "FA first-run note exact");
// bootstrap email is typed by the user, not locked to an invite
ok(auth.includes('signupForm && inviteCanRegister() ? \' class="lockedEmail"'),
   "email locked only for invite signup");
ok(auth.includes('var email = signup && inviteCanRegister() ? inviteLink.email'),
   "bootstrap signup email from the form");
// claim after signup and on load (fallback), bootstrap closes after signup
ok(auth.includes("WGSupa.claimFirstProgramManager()"), "claim attempted");
ok(auth.includes("bootstrapNeeded = false;"), "bootstrap closed after signup");

// SQL: zero users AND zero profiles, atomic trigger + lock + one owner
ok(sql.includes("not exists (select 1 from auth.users)"), "no auth user");
ok(sql.includes("not exists (select 1 from public.profiles)"), "no profile");
ok(sql.includes("grant execute on function public.app_needs_bootstrap() to anon, authenticated"),
   "anon can ask the boolean");
ok(sql.includes("pg_advisory_xact_lock"), "serialized claim");
ok(sql.includes("after insert on auth.users"), "trigger on first signup");
ok(sql.includes("insert into public.profiles (id, platform_owner)"), "first user profile owner");
ok(sql.includes("create unique index if not exists profiles_one_platform_owner"),
   "at most one program manager");
ok(sql.includes("where platform_owner"), "partial unique index");
ok(sql.includes("guard_platform_owner"), "users cannot self-promote");
ok(sql.includes("current_user in ('anon', 'authenticated')"), "guard covers API roles");
ok(sql.includes("exists (select 1 from auth.users where id <> v_uid)"),
   "claim only for the sole user");
for (const f of ["supabase/schema.sql", "supabase/setup.sql"]) {
  ok(read(f).includes("app_needs_bootstrap"), f + " fresh install has bootstrap");
  ok(read(f).includes("bootstrap_first_user"), f + " fresh install has trigger");
}

/* Simulate landing states */
(function () {
  function landing(bootstrap, inviteValid, signedIn) {
    const canRegister = !signedIn && (inviteValid || bootstrap);
    return { register: canRegister, login: !signedIn && !canRegister };
  }
  ok(landing(true, false, false).register, "fresh app: register first");
  ok(landing(false, false, false).login, "users exist: login only");
  ok(landing(false, true, false).register, "invite link: register");
  ok(!landing(true, false, true).register, "signed in: no register form");
})();

console.log("first-run-bootstrap.test.js: " + n + " checks passed");
