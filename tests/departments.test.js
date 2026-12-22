"use strict";
/* بخش‌ها (departments): general term, store/warehouse/custom types, and the
   program manager must not see or manage an organization's departments. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const sql = fs.readFileSync(path.join(root, "supabase/block-organization.sql"), "utf8");
const setup = fs.readFileSync(path.join(root, "supabase/setup.sql"), "utf8");
const invite = require(path.join(root, "invite-template.js"));
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }
function has(s, m) { ok(auth.includes(s), m); }
function lacks(s, m) { ok(!auth.includes(s), m); }

/* Program manager (platform owner) gating */
has('function canManageBranches(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&(o.myRole==="manager"||myPermsOf(o).manage_branches)); }',
  "org manager or designated manage-branches person manages departments, owner excluded");
has('function canSeeBranches(org){ var o=org||activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole&&(o.myRole==="manager"||myPermsOf(o).view_branches||myPermsOf(o).manage_branches)); }',
  "ordinary user without branches view/access cannot see departments");
has('if(canSeeBranches()) tabs.push(["branches",t("branches")]);',
  "departments tab only when visible");
has('if(!tabs.some(function(tab){return tab[0]===orgTab;})) orgTab=tabs[0][0];',
  "stored branches tab falls back for program manager");
has('if(!isProgramManager()) jobs.push(WGSupa.branches(o.id)',
  "branch rows load for clock scope, UI info still permission-gated");
has('var branchesPanel=showBranches?', "no departments panel for program manager");
lacks('function canManageBranches(){ return canManageOrg(); }', "old owner-inclusive gating gone");

/* General term بخش‌ها / Departments / Bölümler */
has('branches:"بخش‌ها"', "FA general term");
has('branches:"Departments"', "EN general term");
has('branches:"Bölümler"', "TR general term");
lacks("شعبه‌ها و انبارها", "old FA title gone");
lacks("Branches & storage", "old EN title gone");
lacks("Şubeler ve depolar", "old TR title gone");

/* Built-in types: existing kind=branch displays مغازه, storage انبار */
has('branch:"مغازه", storage:"انبار"', "FA store/warehouse");
has('branch:"Store", storage:"Warehouse"', "EN store/warehouse");
has('branch:"Mağaza", storage:"Depo"', "TR store/warehouse");
has('if(b.kind==="branch") return t("branch"); if(b.kind==="storage") return t("storage"); return b.kind||"";',
  "existing branch row labelled store, custom kind shown as entered");

/* Custom type defined by org manager */
has('{value:"custom",label:t("otherType")}', "other-type option");
has('id="branchCustomKind"', "custom type name input");
has('otherType:"نوع دیگر", customType:"نام نوع دلخواه"', "FA custom type strings");
has('if(!kind){fieldError("branchCustomKind",t("customTypeRequired"));return;} kind=kind.slice(0,60);',
  "custom type name required and stored as kind");
has('branches_kind_check|check constraint', "pre-migration save explains SQL step");

/* All 14 languages carry departments/store/warehouse/custom strings */
["fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function (code) {
  ok(auth.includes(code + ':{') && auth.includes('userTab:"') && auth.includes(',branches:"') && auth.includes(',otherType:"') && auth.includes(',customType:"'), "department strings " + code);
});
invite.LANGUAGES.forEach(function (code) {
  ok(invite.allBranchesLabel(code) && !/branch|succursale|şube|شعبه|filial|филиал|فروع|ਸ਼ਾਖਾ|शाखा|门店|sedi|філі/i.test(invite.allBranchesLabel(code)),
    "all-departments label " + code + ": " + invite.allBranchesLabel(code));
});

/* SQL migration merged into block-organization.sql, idempotent */
ok(sql.includes("drop constraint if exists branches_kind_check"), "SQL drops old kind check");
ok(sql.includes("check (char_length(btrim(kind)) between 1 and 60)"), "SQL allows custom kind");
ok((sql.match(/create policy branches_insert/g) || []).length >= 2, "SQL recreates branch policies");
const mig = sql.slice(sql.indexOf("Departments (بخش‌ها)"), sql.indexOf("Personal invitation link check"));
ok(mig.includes("public.my_role(org_id) = 'manager'"), "SQL department write manager only");
ok(!mig.includes("public.is_owner()"), "SQL department write excludes program manager");
ok(setup.includes("char_length(btrim(kind)) between 1 and 60"), "fresh setup allows custom kind");

/* Bottom navigation like the personal app, no top tab row */
has('<nav class="orgTabs bottomNav" role="tablist"', "org tabs are a bottom nav element");
ok(css.includes(".orgTabs{position:fixed;left:0;right:0;bottom:0"), "bottom nav fixed to bottom");
ok(css.includes(".orgTabs button.on,.orgTabs button.sel{background:#e2f2f4;color:#0b5560}"), "active bottom tab like Work Hours");
ok(css.includes("padding-bottom:calc(104px + env(safe-area-inset-bottom"), "content padded above bottom nav");
ok(!css.includes(".orgTabs{position:sticky"), "no sticky top tab row");
["fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function (code) {
  ok(auth.includes(code + ':{') && auth.includes('userTab:"') && auth.includes(',invites:"') && auth.includes(',settings:"'), "bottom nav labels " + code);
});

/* User section in bottom nav; top shows name only */
has('["user",t("userTab")]', "user tab in bottom nav");
has('userTab:"کاربر", editProfile:"ویرایش پروفایل"', "FA user/edit profile");
has('profileFieldsHtml("profile"', "edit profile fields");
has('WGSupa.updateProfile(f)', "profile saved to profiles");
ok((auth.match(/id="supaOut"/g)||[]).length===1, "sign out only in user section, no duplicate");
has("headerUserName", "top corner shows small user name");
has("headerUserEmail", "email under name in top corner");
["fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function (code) {
  ok(auth.includes(code + ':{') && auth.includes('userTab:"') && auth.includes(',editProfile:"') && auth.includes(',signOut:"'),
    "user section labels " + code);
});

/* Registered without invitation: clear notice, no org/department access */
has('noOrgNotice:"هنوز عضو هیچ مجموعه‌ای نیستید.', "FA no-organization notice");
has('t("noOrgNotice").replace("{email}"', "notice names the invited email");
["fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function (code) {
  ok(auth.includes(code + ':{noOrgNotice:"') || auth.includes('noOrgNotice:"'), "no-organization notice " + code);
});
ok((auth.match(/noOrgNotice:/g)||[]).length===14, "notice in all 14 languages");

console.log("departments tests passed:", n);
