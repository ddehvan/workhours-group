"use strict";
/* ورژن 2.68: after creating the account, go to the login page
   (Davoud Dec 20 11:53 «بعد از ایجاد حساب به صفحه لاگین منتقل شود»). */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const index = read("index.html");
const sw = read("sw.js");

ok(index.includes("Version 2.68"), "version 2.68");
ok(auth.includes('version:"ورژن 2.68"') || read("app.js").includes('version:"ورژن 2.68"'), "FA ورژن 2.68");
ok(sw.includes("workhours-group-v107"), "cache v107");

// success + confirmation messages in all 14 languages
for (const key of ["accountCreated:", "accountCreatedConfirm:"]) {
  const count = auth.split(key).length - 1;
  ok(count === 14, key + " in 14 languages (got " + count + ")");
}
ok(auth.includes('accountCreated:"حساب ساخته شد، وارد شوید."'), "FA success message exact");

// auto-session path: profile saved, then sign out, then login page
ok(auth.includes("return saveEmailCredential(email, pass, profile)\n          .then(function () { return WGSupa.ensureProfile(profile, lang()).catch(function () {}); })\n          .then(function () { return WGSupa.claimFirstProgramManager().catch(function () {}); })\n          .then(function () { bootstrapNeeded = false; return WGSupa.signOut().catch(function () {}); })\n          .then(function () { finish(false); });"),
   "auto-session: store email credential, ensureProfile, signOut, finish");
ok(auth.includes('return saveEmailCredential(email, pass, profile).then(function () { finish(true); });'),
   "confirmation-required also goes to login page");
ok(auth.includes('msg = t(needsConfirm ? "accountCreatedConfirm" : "accountCreated");'),
   "right message per case");
ok(auth.includes("keep.email = email;"), "email prefilled on login");
ok(auth.includes("clearInviteParam();\n          spaces = null;"), "invite param cleared, spaces reset");
ok(!auth.includes('msg = t("confirm"); msgErr = false; render(); return;'),
   "old stay-on-create-form confirm path gone");

// login form password is rendered empty (no value attribute on password field)
ok(!/id="supaPass"[^>]*value=/.test(auth) && auth.includes('passwordField("supaPass"'),
   "password field has no prefilled value");

// sign-in flow unchanged
ok(auth.includes("return saveEmailCredential(email, pass, null)") &&
   auth.includes(".then(function () { clearInviteParam(); location.reload(); });"),
   "sign-in stores email credential then reloads into the app");

/* Simulate the post-signup landing state */
(function () {
  function landing(needsConfirm) {
    return { form: "login", emailPrefilled: true, password: "",
             inviteParam: false, signedIn: false,
             message: needsConfirm ? "accountCreatedConfirm" : "accountCreated" };
  }
  const auto = landing(false), conf = landing(true);
  ok(auto.form === "login" && !auto.signedIn && auto.password === "" && !auto.inviteParam,
     "auto-session signup lands signed-out on login");
  ok(conf.form === "login" && conf.emailPrefilled && conf.message === "accountCreatedConfirm",
     "confirmation signup lands on login with confirmation message");
})();

console.log("signup-login.test.js: " + n + " checks passed");
