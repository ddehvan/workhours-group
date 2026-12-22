"use strict";
/* ورژن 2.95: مدیر برنامه شعبه‌ها را اصلا نمی‌بیند (Davoud Dec 21:
   «پس نباید شعبه ها را هم ببینم»). No محدوده بخش checklist in
   invite/edit forms, no branch names anywhere for him; inviting
   مدیر مجموعه = all branches implicitly. Other roles unchanged. */
const assert = require("assert"), fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const auth = read("auth.js");
let n = 0; function ok(c, m) { assert.ok(c, m); n++; }
ok(read("index.html").includes("Version 2.95"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v134"), "cache v107");
ok(auth.includes("function isProgramManager(){ return !!(spaces&&spaces.owner); }"), "helper");
ok(auth.includes("(isProgramManager()?'':'<label class=\"f\">'+t(\"inviteBranch\")+'</label>'+branchChoice())"),
   "invite form hides branch checklist for owner");
ok(auth.includes("var showBranch=!isProgramManager()&&"), "edit form hides branch scope for owner");
ok(auth.includes("var branches=isProgramManager()?null:readBranchChecklist(\"inviteBranch\");"),
   "owner invite scope is null = all branches");
ok(auth.includes("if(canSeeBranches()) jobs.push(WGSupa.branches(o.id)"),
   "branches not even fetched for owner");
ok(!auth.includes("canSeeBranches()||(spaces&&spaces.owner)"), "old owner branch fetch gone");
ok(auth.includes("(!isProgramManager()&&branchRows.length?sel(\"mf-\"+key+\"-branch\""),
   "member branch filter hidden for owner");
ok(auth.includes("(!isProgramManager()&&m0.branch_names?"), "org member branch names hidden");
ok(auth.includes("(isProgramManager()?'':' · '+esc(branchNamesOf(memberBranchIds(i))))"),
   "pending invite branch names hidden");
ok(auth.includes("var branchName=!isProgramManager()&&d.branches"), "invite text has no branch names for owner");
ok(auth.includes("if(isProgramManager()) backupState.branch=\"\";"), "backup branch cleared for owner");
ok(auth.includes("!WGSupa.isUuid(dest)||isProgramManager()||backupState.branches[dest]"),
   "backup branches not loaded for owner");
/* Other roles keep the checklist. */
ok(auth.includes("function branchChecklistHtml(prefix, selected)"), "checklist still exists");
ok(auth.includes("branchChecklistHtml(\"memberEditBranch\",branchIds)"), "edit checklist for other roles");
/* Org delete cascades to branches and everything related. */
const sql = read("supabase/org-delete-cascade.sql");
["membership_branches","records","rates","invitations","memberships",
 "branches","closed_months","user_settings","invitee_links","audit_log",
 "transfers","organizations"].forEach(function(tbl){
  ok(sql.includes("delete from public."+tbl), "cascade deletes "+tbl); });
ok(sql.includes("Only platform owner can delete organizations"), "owner only");
ok(read("supabase/setup.sql").includes("org-delete-cascade") ||
   read("supabase/setup.sql").includes("delete from public.invitee_links where org_id = p_org"),
   "setup.sql carries cascade");
console.log("owner-no-branches: " + n + " ok");
