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

// Prototype 1.9: public landing is sign-in only in wording too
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

ok(index.includes("Prototype 1.9"), "version 1.9");
ok(sw.includes("workhours-group-v34"), "cache v34");
console.log("landing.test.js: " + n + " checks passed");
