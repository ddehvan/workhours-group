"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const here = path.join(__dirname, "..");
const isDev = fs.readFileSync(path.join(here, "index.html"), "utf8").includes("DEV ");
const root = isDev ? path.join(here, "..", "workhours-group") : here;
const dev = isDev ? here : path.join(root, "..", "workhours-group-dev");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }
for (const dir of [root, dev]) {
  const auth = fs.readFileSync(path.join(dir, "auth.js"), "utf8");
  ok(auth.includes("var identityReadonly=!isProgramManager()&&!!m.user_id"),
     dir + " registered member identity readonly for manager");
  ok((auth.match(/identityReadonly\?' readonly disabled'/g) || []).length === 3,
     dir + " first, last and email readonly");
  ok(auth.includes('t("memberNameEmailReadonly")'), dir + " readonly note");
  ok((auth.match(/(^|[,{ ])memberNameEmailReadonly:/g) || []).length === 14,
     dir + " note in 14 languages");
  ok(auth.includes('choiceHtml("memberEditRole"'), dir + " role still editable");
  ok(auth.includes('branchChecklistHtml("memberEditBranch"'),
     dir + " branch still editable");
  ok(auth.includes('(isProgramManager()?inviteeOrgsHtml(m):"")'),
     dir + " manager edit has no other organizations");
  ok(auth.includes("memberEditPhotoPolicy") &&
     auth.includes("memberEditLocationPolicy") &&
     auth.includes("memberEditGeofencePolicy"),
     dir + " photo location geofence editable");
}
const sql = fs.readFileSync(path.join(
  root, "supabase/manager-cannot-edit-member-name-email.sql"), "utf8");
ok(sql.includes("create or replace function\npublic.update_descendant_member"),
   "descendant update guarded");
ok(sql.includes("create or replace function\npublic.update_my_invitee_link"),
   "invitee update guarded");
ok((sql.match(/if public\.is_owner\(\) then\ninsert into public\.profiles/g) || []).length === 2,
   "profile name only program manager");
ok(sql.includes("email = case when public.is_owner() or l.invitee_id is null"),
   "registered email preserved for manager");
ok(sql.includes("invitee_name = case when public.is_owner() or l.invitee_id is null"),
   "registered name preserved for manager");
ok(sql.includes("update public.memberships\nset role = v_role"),
   "role still saved");
ok(fs.readFileSync(path.join(root, "index.html"), "utf8").includes("Version 4.60"),
   "normal version");
ok(fs.readFileSync(path.join(root, "sw.js"), "utf8").includes("workhours-group-v294"),
   "normal cache");
ok(fs.readFileSync(path.join(dev, "index.html"), "utf8").includes("DEV 2.72"),
   "DEV version");
ok(fs.readFileSync(path.join(dev, "sw.js"), "utf8").includes("workhours-group-dev-v166"),
   "DEV cache");
console.log("manager-cannot-edit-member-name-email", n, "ok");
