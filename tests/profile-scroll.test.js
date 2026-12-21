"use strict";
/* ورژن 2.84: profile/password messages show in place under their form
   (Davoud Dec 20 11:46: «بعد از ذخیره تغییرات پروفایل با بالای صفحه
   منتقل شود برای نمایش پیغام»). Same for change-password result. */
const assert = require("assert");
const fs = require("fs");
let n = 0;
const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
const sw = fs.readFileSync(__dirname + "/../sw.js", "utf8");

assert.ok(auth.includes("function renderInPlaceMessage()"), "helper exists"); n++;
assert.ok(!auth.includes("scrollToTopSoon"), "no top banner scroll"); n++;
assert.ok(auth.includes('window.scrollTo({top:0,behavior:"smooth"})'), "smooth scroll in place"); n++;
assert.ok(auth.includes("r.top<70||r.bottom>vh-90"), "scroll only when off-screen"); n++;
/* Profile: validation errors, success and save error all go in place. */
assert.ok(auth.includes('msg=t("fieldsRequired"); msgErr=true; renderInPlaceMessage()'), "profile required error in place"); n++;
assert.ok(auth.includes('msg=t("phoneInvalid"); msgErr=true; renderInPlaceMessage()'), "profile phone error in place"); n++;
assert.ok(auth.includes('msg=t("profileSaved"); msgErr=false; renderInPlaceMessage()'), "profile success in place"); n++;
assert.ok(auth.includes('t("profileNotSaved"):friendly(e); msgErr=true; renderInPlaceMessage()'), "profile save error in place"); n++;
/* Change password: validation, success and error all go in place. */
assert.ok(auth.includes('msg=t("pwWeak"); msgErr=true; renderInPlaceMessage()'), "pw weak in place"); n++;
assert.ok(auth.includes('msg=t("mismatch"); msgErr=true; renderInPlaceMessage()'), "pw mismatch in place"); n++;
assert.ok(auth.includes('msg=t("pwSame"); msgErr=true; renderInPlaceMessage()'), "pw same in place"); n++;
assert.ok(auth.includes('msg=t("pwChanged"); msgErr=false; renderInPlaceMessage()'), "pw success in place"); n++;
assert.ok((auth.match(/renderInPlaceMessage\(\)/g) || []).length >= 10, "helper used for all results"); n++;
assert.ok(index.includes("Version 2.84"), "version 2.68"); n++;
assert.ok(app.includes('version:"ورژن 2.84"'), "FA ورژن 2.84"); n++;
assert.ok(sw.includes("workhours-group-v123"), "cache v107"); n++;

console.log("profile-scroll.test.js: " + n + " checks passed");
