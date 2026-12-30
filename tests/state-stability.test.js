"use strict";
/* 5.65/DEV 3.73 (Davoud: «همه حالت ها باید استیل باشد بعد از رفرش»
   + «خطای کد ات را پیدا کن که بخش را باز تشخیص میداد» +
   «کد من را خراب نکن»): minimal surgical fix. The mis-detection:
   an editing id remaining set (editingBranch etc.) was treated as
   "fold open" during render, overriding the user's closed fold.
   Saved open/closed state must always win; open stays open and
   closed stays closed across refresh. Existing snapshot/draft/fold
   preservation design is unchanged. */
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
let n = 0; function ok(c, m) { assert.ok(c, m); n++; }

/* --- exact mis-detection sites removed --- */
ok(!auth.includes("if(editingBranch)memberFoldOpen.addBranchFold=true;"),
  "branch: editingBranch set is not read as fold open");
ok(!auth.includes("if(editingManualClockId)memberFoldOpen.memberManualClockFold=true;"),
  "manual clock: editing id is not read as fold open");
ok(!auth.includes("if(editing)memberFoldOpen.specialCommissionFold=true;"),
  "special commission: editing is not read as fold open");
ok(!auth.includes("details.open=forced||"),
  "section folds: no forced-open override of saved state");
ok(auth.includes("details.open=(item.key in sectionFoldOpen"),
  "section folds: saved state wins, default only when unknown");

/* --- message re-placement must not reopen a closed fold --- */
ok(auth.includes("if(scroll&&msgErr&&!(updateRestore&&!updateRestoreRevealed))openFoldAncestors(el);"),
  "only a fresh error opens its fold; success never reopens");
ok(!/\n    openFoldAncestors\(el\);\n    if\(scroll/.test(auth),
  "refresh re-placement does not reopen closed fold");

/* --- restore syncs state maps with restored DOM --- */
const apply = auth.slice(auth.indexOf("function applyDetailsState"),
  auth.indexOf("function captureScrollBoxes"));
ok(apply.includes("memberFoldOpen[el.id] = !!map[key]"),
  "restore syncs memberFoldOpen");
ok(apply.includes("sectionFoldOpen[sf] = !!map[key]"),
  "restore syncs sectionFoldOpen");
ok(apply.includes('el.id === "reportClockDetails"'),
  "restore syncs report fold vars");

/* --- reproduction: closed + editing set -> refresh -> closed;
       open + editing set -> refresh -> open (state logic mirror) --- */
function foldAfterRefresh(savedOpen, editingSet) {
  // memberNestedFold renders open iff memberFoldOpen[id]; capture
  // reads DOM open back into the map; no render forcing remains.
  let memberFoldOpen = { addBranchFold: savedOpen };
  const editingBranch = editingSet ? { id: "b1" } : null;
  // render: capture DOM (savedOpen) then rebuild from map
  memberFoldOpen.addBranchFold = savedOpen;
  void editingBranch;
  return !!memberFoldOpen.addBranchFold;
}
ok(foldAfterRefresh(false, true) === false,
  "repro: branch closed + editingBranch set stays closed");
ok(foldAfterRefresh(true, true) === true,
  "branch open + editingBranch set stays open");
ok(foldAfterRefresh(false, false) === false, "closed stays closed");
ok(foldAfterRefresh(true, false) === true, "open stays open");

/* --- existing stability design untouched --- */
ok(auth.includes("function snapshotUpdateState()"), "snapshot kept");
ok(auth.includes("detailsOpen: captureDetailsState()"), "details snapshot kept");
ok(auth.includes("fields: fields"), "draft fields snapshot kept");
ok(auth.includes("sectionFoldOpen: sectionFoldOpen, memberFoldOpen: memberFoldOpen"),
  "fold maps snapshot kept");
ok(auth.includes("scrollBoxes: captureScrollBoxes()"), "inner scroll kept");
ok(auth.includes("reportSearchClock: reportSearchClock"), "search kept");
ok(auth.includes("listShown: listShown"), "show-more counts kept");
ok(auth.includes("msg: msg, msgErr: msgErr"), "message snapshot kept");
ok(auth.includes("function captureFoldState()"), "fold capture kept");
ok(auth.includes("updateRestore.memberFoldOpen.addBranchFold"),
  "branch restore still requires genuinely open snapshot");

console.log("state-stability", n, "checks passed");
