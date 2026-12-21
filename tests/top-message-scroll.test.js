"use strict";
/* ورژن 2.83: messages in place under their section + org delete
   actually works. Davoud Dec 21: «موقعی که مجموعه پاک میشود یا هر
   جایی که در بالای صفحه پیغامی نمایش داده میشود صفحه باید به بالا
   انتقال یابد و پیغام نمایش داده شود» and «حذف نمیشود» (typed-name
   mismatch). Berre is NOT duplicated («برره دو بار نیامده»). */
const assert = require("assert"), fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const auth = read("auth.js");
let n = 0; function ok(c, m) { assert.ok(c, m); n++; }

/* Central mechanism: every msg assignment bumps msgSeq; render()
   places the message under its action/section (ورژن 2.83, Davoud:
   «همه پیغام ها باید اینجوری باشد» like email-sent under the
   invitation), never in a top banner. */
ok(auth.includes("var msgSeq = 0, shownMsgSeq = 0;"), "msg counters");
ok(!auth.includes("function scrollToTopSoon(){"), "no top scroll helper");
ok(auth.includes("function placeMessage(scroll){"), "in-place placement");
ok(auth.includes("placeMessage(freshMsg)"), "render places fresh message");
const assigns = [...auth.matchAll(/(?<![\w$.])msg\s*=(?!=)/g)]
  .filter(m => !auth.slice(Math.max(0, m.index - 20), m.index).includes('var status = "", ') && !auth.slice(m.index, m.index + 9).startsWith('msg=""'));
ok(assigns.length >= 80, "many message sites covered: " + assigns.length);
assigns.forEach(m => ok(auth.slice(m.index - 9, m.index) === "msgSeq++;",
  "assignment at " + m.index + " bumps msgSeq"));
/* Org deleted / blocked / saved messages go through it. */
ok(auth.includes('msgSeq++;msg=t("orgDeleted")'), "org deleted message in organizations section");
ok(auth.includes('msgSeq++;msg=t("deleteOrgMismatch")') === false, "no mismatch message");
ok(!auth.includes("deleteOrgMismatch"), "mismatch string removed");
ok(auth.includes('el.scrollIntoView({block:"center",behavior:"smooth"})'),
   "off-screen in-place message scrolled into view");

/* Delete flow: clear confirmation with the org name, no typing. */
const del = auth.slice(auth.indexOf("function deleteOrg(id){"),
                       auth.indexOf("function forceSignOut"));
ok(del.includes('if(!confirm(t("confirmDeleteOrg").replace("{name}",o.name)))return;'),
   "confirm shows org name");
ok(!del.includes("prompt("), "no typed-name prompt");
ok(del.includes("WGSupa.deleteOrganization(o.id)"), "delete RPC called");
ok(del.includes('msgSeq++;msg=t("orgDeleted")'), "deleted message set");
ok(del.includes("return loadSpaces();"), "list reloads after delete");
ok(auth.includes('confirmDeleteOrg:"مجموعه‌ی {name} برای همیشه حذف شود؟'), "FA confirm");
ok(auth.includes('confirmDeleteOrg:"Delete {name} permanently?'), "EN confirm");

/* Organizations list: one row per id, count from same list. */
ok(auth.includes("function dedupeOrgs(list){"), "dedupe helper");
ok(auth.includes("var key=o.id;"), "dedupe by id only, not name");
ok(auth.includes("var orgs=dedupeOrgs(spaces.orgs||[]);"), "list deduped");
ok(auth.includes("mine = dedupeOrgs(mine);"), "load deduped");

ok(read("index.html").includes("Version 2.83"), "version");
ok(read("app.js").includes('version:"ورژن 2.83"'), "FA ورژن");
ok(read("sw.js").includes("workhours-group-v122"), "cache");
console.log("top-message-scroll tests passed:", n);
