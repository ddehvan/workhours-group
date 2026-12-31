"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,".."),dev=root.includes("workhours-group-dev");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const auth=read("auth.js"),index=read("index.html"),css=read("styles.css"),sw=read("sw.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(index.includes(dev?"DEV 3.97":"Version 5.90"),"version label bumped");
ok(sw.includes(dev?"workhours-group-dev-v291":"workhours-group-v423"),"cache bumped");
for(const key of ["orgTab","selectedOrgId","selectedSpace","language","theme",
"sectionFoldOpen","memberFoldOpen","detailsOpen","reportDeductionsOpen",
"reportAdditionsOpen","reportDeductionsShown","reportAdditionsShown",
"clockBranchId","clockBranchManual","reportPersonId","editingBranchId",
"editingCustomRoleId","editingSpecialCommissionId","editingFinancialId",
"accessPersonTypeSel","orgSearch","orgListSearch","createOrgOpen",
"inviteNoticeOpen","msg","lastActionAnchor","anchor","scrollBoxes",
"focusSelector","selStart","selEnd"])
  ok(auth.includes(key+":"),"snapshot preserves "+key);
ok(auth.includes('var memberFoldOpen=(updateRestore&&updateRestore.memberFoldOpen)||{}'),
  "member collapsibles initialized from snapshot");
ok(auth.includes("captureUpdateAnchor"),"visual anchor captured");
ok(auth.includes("getBoundingClientRect().top"),"anchor offset restored");
ok(auth.includes("updateRestoreUserMoved"),"user movement stops forced scroll");
ok(auth.includes("requestAnimationFrame"),"restore before reveal frame");
ok(auth.includes("applyDetailsState(updateRestore.detailsOpen)"),
  "every details collapsible restored");
ok(!auth.includes('el.id === "orgSearch" || el.id === "inviteTemplate") return'),
  "search and invitation template fields preserved");
ok(auth.includes('type === "password" || type === "file") return'),
  "passwords and files never snapshotted");
ok(auth.includes("function updateUnsafeToReload()"),"unsafe reload guard");
for(const guard of ["clockPhotoPreview","branchMapPicker","orgPickerOpen",
"inviteNoticeOpen","specialCommissionBusy","mapPickerBusy","backupState.busy",
".msgBoxBackdrop",".clockPhotoViewer",".choiceSheetBackdrop:not([hidden])"])
  ok(auth.includes(guard),"defers during "+guard);
ok(auth.includes("window.__wgCanReloadForUpdate"),"service worker reload gate exposed");
ok(index.includes("__wgCanReloadForUpdate"),"controllerchange respects modal/busy gate");
ok(index.includes("wg-update-restore"),"boot restore class before paint");
ok(css.includes("html.wg-update-restore #globalWalletLoading{display:flex!important}"),
  "coin wallet shown during update refresh");
ok(!css.includes("html.wg-update-restore #globalWalletLoading{display:none"),
  "coin wallet never suppressed on update restore");
ok(auth.includes("var updateWallet = !!(updateRestore && !updateRestoreRevealed)"),
  "wallet active until restore revealed");
ok(auth.includes("updateRestoreRevealed = true;"),"reveal ends wallet");
ok(auth.includes("if (typeof syncGlobalLoading === \"function\") syncGlobalLoading();"),
  "wallet syncs on reveal and reload");
ok(auth.includes("entryTabPending = false; entryFocusPending = false;"),
  "entry logic cannot override restored tab/focus");
ok(auth.includes("shownMsgSeq = msgSeq"),"restored message does not scroll page");
ok(auth.includes("if (updateReloading || serverCheckFailed"),"no repeated reload");
// Simulate anchor restoration at common phone widths. The same section
// must land at the same viewport offset even if content above it grew.
const fn=(auth.match(/function insideClosedFold\(el\) \{[\s\S]*?\n  \}\n  function restoreUpdateState/)||[])[0]
  .replace(/\n  function restoreUpdateState$/,"");
ok(!!fn,"anchor restore function found");
for(const width of [320,360,390,430]){
  let scrolled=null,focused=false,caret=null;
  const anchorEl={getBoundingClientRect:()=>({top:420})};
  const field={focus:()=>{focused=true},setSelectionRange:(a,b)=>{caret=[a,b]}};
  const ctx={
    updateRestore:{anchor:{selector:"#target",offset:-30,section:"card"},
      scrollX:0,scrollY:900,scrollBoxes:[],focusId:"name",focusSelector:"",
      selStart:2,selEnd:5},
    updateRestoreUserMoved:false,
    window:{innerWidth:width,innerHeight:700,scrollY:1000,
      scrollTo:(x,y)=>{scrolled=[x,y]}},
    document:{body:{tagName:"BODY",parentNode:null},activeElement:null,
      querySelector:s=>s==="#target"?anchorEl:null,
      getElementById:id=>id==="name"?field:null}
  };
  vm.runInNewContext(fn+";applyUpdateScrollAndFocus();",ctx);
  const y=Math.max(80,Math.min(700*.38,620));
  assert.deepStrictEqual(scrolled,[0,1000+420-y+30]);n++;
  ok(focused,"focus restored at "+width);
  assert.deepStrictEqual(caret,[2,5]);n++;
}
console.log("seamless-update-refresh tests passed:",n);
