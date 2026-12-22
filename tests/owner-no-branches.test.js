"use strict";
/* ورژن 3.10: مدیر برنامه شعبه‌ها را اصلا نمی‌بیند (Davoud Dec 21:
   «پس نباید شعبه ها را هم ببینم»). No محدوده بخش checklist in
   invite/edit forms, no branch names anywhere for him; inviting
   مدیر مجموعه = all branches implicitly. Other roles unchanged. */
const assert = require("assert"), fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const auth = read("auth.js");
let n = 0; function ok(c, m) { assert.ok(c, m); n++; }
ok(read("index.html").includes("Version 3.10"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v149"), "cache v107");
ok(auth.includes("function isProgramManager(){ return !!(spaces&&spaces.owner); }"), "helper");
ok(auth.includes("(!canSeeBranches()?'':'<label class=\"f\">'+t(\"inviteBranch\")+'</label>'+branchChoice())"),
   "invite form hides branch checklist without branches permission");
ok(auth.includes("var showBranch=canSeeBranches()&&"), "edit form hides branch scope without branches permission");
ok(auth.includes("var branches=!canSeeBranches()?null:readBranchChecklist(\"inviteBranch\");"),
   "no branches permission invite scope is null = all branches");
ok(auth.includes("if(!isProgramManager()) jobs.push(WGSupa.branches(o.id)"),
   "branches fetched for clock scope but not program manager");
ok(!auth.includes("canSeeBranches()||(spaces&&spaces.owner)"), "old owner branch fetch gone");
ok(auth.includes("(canSeeBranches()&&branchRows.length?sel(\"mf-\"+key+\"-branch\""),
   "member branch filter hidden without branches permission");
ok(auth.includes("(canSeeBranches()&&m0.branch_names?"), "org member branch names permission-gated");
ok(auth.includes("(!canSeeBranches()?'':' · '+esc(branchNamesOf(memberBranchIds(i))))"),
   "pending invite branch names permission-gated");
ok(auth.includes("var branchName=canSeeBranches()&&d.branches"), "invite text branch names permission-gated");
ok(auth.includes("if(!canSeeBranches(orgById(backupState.dest))) backupState.branch=\"\";"), "backup branch cleared without branches permission");
ok(auth.includes("!WGSupa.isUuid(dest)||!canSeeBranches(orgById(dest))||backupState.branches[dest]"),
   "backup branches not loaded without branches permission");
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
