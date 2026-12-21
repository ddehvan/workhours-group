"use strict";
/* ورژن 2.77: after profile save, move to top to show message
   (Davoud Dec 20 11:46: «بعد از ذخیره تغییرات پروفایل با بالای صفحه
   منتقل شود برای نمایش پیغام»). Same for change-password result. */
const assert = require("assert");
const fs = require("fs");
let n = 0;
const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
const sw = fs.readFileSync(__dirname + "/../sw.js", "utf8");

assert.ok(auth.includes("function renderTopMessage()"), "helper exists"); n++;
assert.ok(auth.includes('window.scrollTo({top:0,behavior:"smooth"})'), "smooth scroll to top"); n++;
assert.ok(auth.includes("requestAnimationFrame"), "scroll after render layout"); n++;
/* Profile: validation errors, success and save error all go to top. */
assert.ok(auth.includes('msg=t("fieldsRequired"); msgErr=true; renderTopMessage()'), "profile required error to top"); n++;
assert.ok(auth.includes('msg=t("phoneInvalid"); msgErr=true; renderTopMessage()'), "profile phone error to top"); n++;
assert.ok(auth.includes('msg=t("profileSaved"); msgErr=false; renderTopMessage()'), "profile success to top"); n++;
assert.ok(auth.includes('t("profileNotSaved"):friendly(e); msgErr=true; renderTopMessage()'), "profile save error to top"); n++;
/* Change password: validation, success and error all go to top. */
assert.ok(auth.includes('msg=t("pwWeak"); msgErr=true; renderTopMessage()'), "pw weak to top"); n++;
assert.ok(auth.includes('msg=t("mismatch"); msgErr=true; renderTopMessage()'), "pw mismatch to top"); n++;
assert.ok(auth.includes('msg=t("pwSame"); msgErr=true; renderTopMessage()'), "pw same to top"); n++;
assert.ok(auth.includes('msg=t("pwChanged"); msgErr=false; renderTopMessage()'), "pw success to top"); n++;
assert.ok((auth.match(/renderTopMessage\(\)/g) || []).length >= 10, "helper used for all results"); n++;
assert.ok(index.includes("Version 2.77"), "version 2.68"); n++;
assert.ok(app.includes('version:"ورژن 2.77"'), "FA ورژن 2.77"); n++;
assert.ok(sw.includes("workhours-group-v116"), "cache v107"); n++;

console.log("profile-scroll.test.js: " + n + " checks passed");
