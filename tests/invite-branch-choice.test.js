"use strict";
/* ورژن 2.40: بخش‌ها در فرم دعوت قابل انتخاب‌اند (Davoud Dec 20:
   «بنظرم بخش ها برای دعوت قابل انتخاب شدن باشند»). */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }
const auth = read("auth.js");
const client = read("supabase-client.js");

ok(auth.includes("function branchLabel(b)"), "branch label helper");
ok(auth.includes('return b.name+(k?" · "+k:"")'), "label is name + type");
ok(auth.includes("function branchOptions()"), "branch options helper");
ok(auth.includes('label:t("allBranches")'), "all-departments option");
ok(auth.includes("label:branchLabel(b)"), "each بخش by name and type");
ok(auth.includes('choiceHtml("inviteBranch", branchOptions()'), "invite form selector");
ok(auth.includes('choiceHtml("memberEditBranch",branchOptions()'), "invitee edit selector same options");
ok(auth.includes('inviteDraft.branch=opts.length?opts[0].value:""'), "stale بخش selection cleared");
ok(auth.includes('t("noBranches")'), "empty بخش list explained");
ok(auth.includes("branchLabel(branchRows.find"), "invite text/pending use label");
ok(auth.includes('i.branch_id?branchLabel'), "pending list shows selected بخش");
ok(auth.includes('var branch=document.getElementById("inviteBranch").value||null;'), "selected branch read on send");
ok(auth.includes("WGSupa.invite(o.id,email,role,branch)"), "branch passed to invite");
ok(client.includes("branch_id: branchId || null"), "branch_id saved on invitation");
ok((auth.match(/allBranches:"/g) || []).length === 14, "all-departments in 14 languages");
ok((auth.match(/inviteBranch:"/g) || []).length === 14, "scope label in 14 languages");
ok(read("index.html").includes("Version 2.40"), "version 2.40");
ok(read("sw.js").includes("workhours-group-v79"), "cache v72");
console.log("invite-branch-choice.test.js: " + n + " checks passed");
