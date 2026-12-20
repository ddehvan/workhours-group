"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const index = read("index.html");
const sw = read("sw.js");

// Prototype 1.9/2.0: public landing is sign-in only in wording too
ok(auth.includes('signInTitle: "ورود"'), "FA title is sign-in only");
ok(auth.includes('signInTitle: "Giriş"'), "TR title is sign-in only");
ok(auth.includes('signInTitle: "Sign in"'), "EN title is sign-in only");
ok(!auth.includes("ورود / ثبت‌نام"), "no FA sign-up wording in title");
ok(!auth.includes("Giriş / Kayıt"), "no TR sign-up wording in title");
ok(!auth.includes("با ایمیل خودتان ثبت‌نام کنید"), "FA intro has no open registration");
ok(!auth.includes("E-postanızla kayıt olun"), "TR intro has no open registration");

// resend-confirmation only inside the invite-link registration flow
ok(auth.includes('(canRegister() ? \'<button class="bigBtn light" id="supaResend"'),
   "resend button gated on canRegister");
ok(!auth.includes('"</button>" +\n           \'<button class="bigBtn light" id="supaResend"'),
   "resend button not unconditional");

// resend handler preserves the typed/autofilled email before re-render
const handler = auth.slice(auth.indexOf('getElementById("supaResend")'));
ok(handler.startsWith('getElementById("supaResend"))) b.onclick = function () {\n      saveKeep();'),
   "resend handler saves email first");
ok(handler.includes('var email = (keep.email || (canRegister() ? inviteLink.email : "")).trim();'),
   "resend falls back to kept/invite email");

ok(index.includes("Version 2.1"), "version 2.1");
ok(sw.includes("workhours-group-v38"), "cache v38");
// Prototype 2.0: no button-like chips on the welcome card
ok(!auth.includes("chips:"), "no chips strings in any language");
ok(!auth.includes('t("chips")'), "welcome card does not render chips");
ok(!auth.includes("ورود و خروج\", \"فروش و پورسانت"), "FA chips gone");
ok(auth.includes('t("welcome")') && auth.includes('t("intro")'), "welcome title and intro kept");
// version label says ورژن/Version, never نمونه/Prototype
const appJs = read("app.js");
ok(appJs.includes('version:"ورژن 2.1"'), "FA version label ورژن 2.1");
ok(appJs.includes('version:"Version 2.1"'), "EN version label Version 2.1");
ok(appJs.includes('version:"Versiyon 2.1"'), "TR version label Versiyon 2.1");
ok(!appJs.includes('version:"نمونه') && !appJs.includes('version:"Prototype') && !appJs.includes('version:"Prototip'), "no prototype word in version label");
console.log("landing.test.js: " + n + " checks passed");

/* ورژن 2.1: name tap -> profile; bottom nav like Work Hours */
ok(auth.includes('id="userNameBtn"'), "user name at top is tappable");
ok(auth.includes('orgTab="user"'), "name tap opens user/profile section");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");
ok(styles.includes("max-width:640px") && styles.includes("background:#e2f2f4;color:#0b5560"),
  "bottom nav matches Work Hours bar and active pill");
ok(auth.includes("NAV_ICONS") && auth.includes('"on sel"'), "bottom nav has icons above labels");
