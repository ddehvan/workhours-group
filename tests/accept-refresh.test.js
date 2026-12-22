/* ورژن 3.14: after accepting an invitation the page refreshes into the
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
ok(auth.includes('orgTab=(inv.role&&inv.role!=="employee")?"invites":"branches"'), "tab matches new role menus");
ok(auth.includes("return loadSpaces();}).then(function(){renderInPlaceMessage();})"),
   "state reloads and success message shows in place in accepted org section");
ok(read("index.html").includes("Version 3.63"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v202"), "cache v107");
console.log("accept-refresh tests passed:", n);
