"use strict";
/* ورژن 3.03: live phone formatting (Davoud Dec 20 11:43 screenshots:
   typed plain digits, keyboard suggested +1 xxx-xxx-xxxx,
   «چرا فرمت شماره تلفن نمی آید؟»). */
const assert = require("assert");
const fs = require("fs");
const WGProfile = require("../profile-fields.js");
let n = 0;
function eq(a, b, m) { assert.strictEqual(a, b, m); n++; }

/* Typing a bare 10-digit North American number, digit by digit. */
let value = "";
"4374410330".split("").forEach(function (d) {
  const next = value + d;
  const r = WGProfile.applyPhoneEdit(value, next, next.length, "insertText");
  value = r.value;
  eq(r.cursor, value.length, "cursor stays at end while typing " + value);
});
eq(value, "+1 437-441-0330", "typed NA number formatted");

/* Typing with leading 1. */
value = "";
"14374410330".split("").forEach(function (d) {
  const next = value + d;
  value = WGProfile.applyPhoneEdit(value, next, next.length, "insertText").value;
});
eq(value, "+1 437-441-0330", "typed 1-prefixed NA number formatted");

/* Paste / autofill shapes. */
eq(WGProfile.formatPhone("14374410330"), "+1 437-441-0330", "paste 11 digits");
eq(WGProfile.formatPhone("4374410330"), "+1 437-441-0330", "paste 10 digits");
eq(WGProfile.formatPhone("+1 437-441-0330"), "+1 437-441-0330", "autofill formatted");
eq(WGProfile.formatPhone("+14374410330"), "+1 437-441-0330", "autofill +1 digits");
eq(WGProfile.formatPhone("(437) 441-0330"), "+1 437-441-0330", "paste parentheses");
eq(WGProfile.formatPhone("437.441.0330"), "+1 437-441-0330", "paste dots");
eq(WGProfile.applyPhoneEdit("", "+1 437-441-0330", 15, "insertFromPaste").value,
  "+1 437-441-0330", "paste event formatted");

/* Partial typing shows the format growing. */
eq(WGProfile.formatPhone("4"), "+1 4", "partial 1");
eq(WGProfile.formatPhone("4374"), "+1 437-4", "partial 4");
eq(WGProfile.formatPhone("4374410"), "+1 437-441-0", "partial 7");
eq(WGProfile.formatPhone(""), "", "empty stays empty");
eq(WGProfile.formatPhone("+"), "+", "bare plus kept");

/* Other international numbers keep + and group, not mangled to +1. */
eq(WGProfile.formatPhone("+989123456789"), "+98 912 345 6789", "Iran grouped");
eq(WGProfile.formatPhone("+90 532 123 45 67"), "+90 532 123 4567", "Türkiye grouped");
eq(WGProfile.formatPhone("00989123456789"), "+98 912 345 6789", "00 prefix");
eq(WGProfile.formatPhone("09123456789"), "091 234 567 89", "leading zero not forced +1");

/* Backspace: deleting a digit, and backspacing over a separator. */
let r = WGProfile.applyPhoneEdit("+1 437-441-0330", "+1 437-441-033",
  14, "deleteContentBackward");
eq(r.value, "+1 437-441-033", "backspace digit");
r = WGProfile.applyPhoneEdit("+1 437-441-0330", "+1 437441-0330",
  6, "deleteContentBackward");
eq(r.value, "+1 434-410-330", "backspace over separator deletes digit before it");
eq(r.cursor, 5, "cursor after remaining digit");

/* Mid-number edit keeps cursor after the same digit. */
r = WGProfile.applyPhoneEdit("+1 437-441-033", "+1 4379-441-033",
  7, "insertText");
eq(r.value, "+1 437-944-1033", "mid-number insert reformats");
eq(r.cursor, 8, "cursor follows inserted digit");

/* Formatted value still passes validation and is what gets stored. */
eq(WGProfile.validPhone(WGProfile.formatPhone("4374410330")), true, "formatted valid");

const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
assert.ok(auth.includes('placeholder="+1 416-555-0123"'), "placeholder shows format"); n++;
assert.ok(auth.includes('"profilePhone","supaPhone"'), "profile + registration both bound"); n++;
assert.ok(auth.includes('el.addEventListener("input", fmt)'), "live on typing/paste"); n++;
assert.ok(auth.includes('el.addEventListener("change", fmt)'), "autofill change covered"); n++;
assert.ok(auth.includes("phone:WGProfile.formatPhone"), "stored formatted"); n++;
assert.ok(auth.includes("WGProfile.formatPhone(f.phone"), "existing value shown formatted"); n++;
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
assert.ok(index.includes("Version 3.03"), "version 2.68"); n++;
const sw = fs.readFileSync(__dirname + "/../sw.js", "utf8");
assert.ok(sw.includes("workhours-group-v142"), "cache v107"); n++;

console.log("phone-format.test.js: " + n + " checks passed");
