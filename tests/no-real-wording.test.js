"use strict";
/* ورژن 3.14: demo is gone, so no "real" wording either (Davoud Dec 20:
   «نمایشی حذف شد»). Invite section title is plain «دعوت‌ها · org» in
   every language via the existing invites key, green note box removed. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const css = read("styles.css");
ok(!auth.includes("realInvites") && !auth.includes("realInviteNote"), "no real-invite strings");
ok(!auth.includes("realNote") && !css.includes(".realNote"), "green note box removed");
ok(!css.includes(".realInvite"), "real invite card style removed");
ok(auth.includes('id="inviteFormSection"><h2>\' + t("invites")') ||
   auth.includes("id=\"inviteFormSection\"><h2>'+t(\"invites\")"), "title uses plain invites key");
ok((auth.match(/invites:"/g) || []).length >= 14, "invites title exists in all 14 languages");
ok(read("index.html").includes("Version 3.70"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v209"), "cache v107");
console.log("no-real-wording.test.js: " + n + " checks passed");
