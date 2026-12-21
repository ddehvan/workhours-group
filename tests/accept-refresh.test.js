/* ورژن 2.39: after accepting an invitation the page refreshes into the
   accepted organization so new role menus appear without reopening. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(c, m) { if (!c) { console.error("FAIL:", m); process.exit(1); } n++; }
const auth = read("auth.js");
ok(auth.includes('selectedSpace=inv.org_id'), "accept switches out of personal space into accepted org");
ok(auth.includes('savePref("selected-space",inv.org_id)'), "accepted org persisted");
ok(auth.includes('orgTab=(inv.role==="manager"||inv.role==="sales_manager")?"invites":"branches"'), "tab matches new role menus");
ok(auth.includes("return loadSpaces();}).then(function(){renderTopMessage();})"),
   "state reloads and success message stays visible at top");
ok(read("index.html").includes("Version 2.39"), "version 2.39");
ok(read("sw.js").includes("workhours-group-v78"), "cache v68");
console.log("accept-refresh tests passed:", n);
