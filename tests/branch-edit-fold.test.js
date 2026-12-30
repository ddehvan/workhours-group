"use strict";
/* 5.64/DEV 3.72 (Davoud: «بخش چرا باز میشه؟»): the branch edit
   fold must open only on the ویرایش tap (or genuine map/geofence
   navigation). Rendering — including the render after an org
   pay-period save — must never force it open, and a closed,
   cancelled or completed edit must not reopen on refresh. */
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
let n = 0; function ok(c, m) { assert.ok(c, m); n++; }

/* The exact bug: branchesPanelHtml forced the fold open on every
   render whenever editingBranch was set. */
ok(!auth.includes("if(editingBranch)memberFoldOpen.addBranchFold=true;"),
  "panel render never forces branch edit fold open");
const panel = auth.slice(auth.indexOf("function branchesPanelHtml"),
  auth.indexOf("function orgPanelsHtml"));
ok(!panel.includes("memberFoldOpen.addBranchFold=true"),
  "branches panel does not open edit fold by itself");

/* Org pay-period save does not touch the branch fold. */
const save = auth.slice(auth.indexOf("function handlePayPeriodSave"),
  auth.indexOf("function savePayPeriodRpc"));
const orgBranch = save.slice(save.indexOf('if(kind==="org")'),
  save.indexOf('}else if(kind==="branch")'));
ok(orgBranch.includes("memberFoldOpen.payPeriodFold=true"),
  "org save keeps its own fold open");
ok(!orgBranch.includes("addBranchFold"),
  "org save does not open branch edit or scroll to it");
ok(!save.includes('scrollToEditSelector("#addBranchFold")'),
  "pay-period save never scrolls into branch edit");

/* Edit tap is what opens it, and scrolls to the form top. */
ok(auth.includes('memberFoldOpen.addBranchFold=!!editingBranch;render();' +
  'if(editingBranch)scrollToEditSelector("#addBranchFold")'),
  "branch edit opens only on ویرایش tap");

/* Cancel / save / delete close it for good. */
ok(auth.includes('editingBranch=null;memberFoldOpen.addBranchFold=false;clearBranchMapGoogleDraft();render();};\n    if((b=document.getElementById("branchMapPick"))'),
  "cancel edit closes fold");
ok(auth.includes("editingBranch=null;memberFoldOpen.addBranchFold=false;lastActionAnchor=") && auth.includes("clearBranchMapGoogleDraft();"),
  "branch save closes fold");
ok(auth.includes("editingBranch=null;memberFoldOpen.addBranchFold=false;clearBranchMapGoogleDraft();render();WGSupa.deleteBranch(bid)"),
  "branch delete closes fold");

/* Seamless refresh: restore only a genuinely open unsaved edit. */
ok(auth.includes("updateRestore.memberFoldOpen.addBranchFold"),
  "restore checks snapshot fold state");
ok(!/editingBranchId[\s\S]{0,400}memberFoldOpen\.addBranchFold = true/.test(auth),
  "restore never forces branch edit open");

/* Genuine navigation still opens it: map draft return + geofence. */
ok(auth.includes("editingBranch=row;memberFoldOpen.addBranchFold=true;render();return;"),
  "map draft return reopens edit");
ok(auth.includes("memberFoldOpen.addBranchFold=!!branch;"),
  "geofence manager navigation opens edit");

console.log("branch-edit-fold", n, "checks passed");

/* 5.64 merged save: one «به‌روزرسانی بخش» button only. */
ok(!auth.includes('id="branchPayPeriodSave"'),
  "separate branch pay-period save button removed");
ok(auth.includes('id="branchSave"'), "single branch update button");
const saveBranch = auth.slice(auth.indexOf("function saveBranch()"),
  auth.indexOf("function copyInviteMessage"));
ok(saveBranch.includes('readPayPeriodEditor("branchPayPeriod",true)'),
  "update reads branch pay period");
ok(saveBranch.includes("WGSupa.updateBranch(branchId,row)"),
  "update saves branch fields");
ok(saveBranch.includes('savePayPeriodRpc("set_branch_pay_period"'),
  "update saves branch pay period with retry/verify");
ok(saveBranch.includes("payPeriodEqual(landed,period)"),
  "success only when pay period landed");
ok(saveBranch.includes('t("branchPeriodSaveFailed")'),
  "partial failure names pay period");
ok(saveBranch.includes('t("branchSaveFailedPeriodNotSaved")'),
  "branch failure names both unsaved");
ok((auth.match(/branchPeriodSaveFailed:"/g) || []).length === 14,
  "partial-failure message in 14 languages");
ok(auth.includes('id="orgPayPeriodSave"'), "org save button kept");
ok(auth.includes("data-save-pay-period"), "person save button kept");
console.log("branch merged-save checks passed");
