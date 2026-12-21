"use strict";
/* ورژن 2.66: محدوده بخش چک‌لیست چندانتخابی است، نه کومبوباکس
   تک‌انتخابی، و «(اختیاری)» از عنوان حذف شد (Davoud Dec 20:
   «امکان انتخاب داشته باشد مانند چک کومبو باکس یا چک لیست،
   اون اختیاری رو هم از عنوان حذف کن»). */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }
const auth = read("auth.js");
const client = read("supabase-client.js");
const sql = read("supabase/branch-scope.sql");

ok(auth.includes("function branchLabel(b)"), "branch label helper");
ok(auth.includes('return b.name+(k?" · "+k:"")'), "label is name + type");
ok(auth.includes("function branchChecklistHtml(prefix, selected)"), "checklist helper");
ok(auth.includes('data-branch-all="'), "all-departments checkbox");
ok(auth.includes('data-branch-check="'), "each بخش a checkbox");
ok(auth.includes('branchChecklistHtml("inviteBranch", inviteDraft.branches)'), "invite form checklist");
ok(auth.includes('branchChecklistHtml("memberEditBranch",branchIds)'), "invitee edit checklist");
ok(!auth.includes('choiceHtml("inviteBranch"'), "no invite combobox");
ok(!auth.includes('choiceHtml("memberEditBranch"'), "no edit combobox");
ok(auth.includes('inviteBranch:"محدوده بخش"'), "title without optional");
ok(!/inviteBranch:"[^"]*[（(]/.test(auth), "no optional in any language title");
ok(auth.includes("function readBranchChecklist(prefix)"), "read checked ids");
ok(auth.includes("function memberBranchIds(m)"), "member branch ids");
ok(auth.includes("branchNamesOf(memberBranchIds(i))"), "pending list shows بخش‌ها");
ok(auth.includes('var branches=isProgramManager()?null:readBranchChecklist("inviteBranch");'), "selected branches read on send, owner scope null");
ok(auth.includes("WGSupa.invite(o.id,email,role,branches,"), "branches passed to invite");
ok(client.includes("branch_ids: ids"), "branch_ids saved on invitation");
ok(client.includes("branch_id: ids ? ids[0] : null"), "first branch kept for compat");
ok(client.includes("set_member_branches"), "edit saves several branches");
ok(sql.includes("add column if not exists branch_ids uuid[]"), "sql branch_ids column");
ok(sql.includes("create or replace function public.set_member_branches"), "sql save function");
ok(sql.includes("unnest(branch_ids)"), "policy checks every ticked branch");
ok(sql.includes("select mid, x from unnest(v_ids) x"), "accept lands every branch");
ok((auth.match(/allBranches:"/g) || []).length === 14, "all-departments in 14 languages");
ok((auth.match(/inviteBranch:"/g) || []).length === 14, "scope label in 14 languages");
ok((auth.match(/branchPickOne:"/g) || []).length === 14, "pick-one in 14 languages");
ok((auth.match(/branchScopeSetup:"/g) || []).length === 14, "setup note in 14 languages");
ok(read("index.html").includes("Version 2.66"), "version 2.66");
ok(read("sw.js").includes("workhours-group-v105"), "cache v105");
console.log("invite-branch-choice.test.js: " + n + " checks passed");
