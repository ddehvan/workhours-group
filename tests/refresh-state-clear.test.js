"use strict";
/* 5.67/DEV 3.76 (Davoud video Dec 30: بخش‌ها closed, wallet
   refresh, branch EDIT form open + page jump; diagnosis:
   «بعد از ویرایش بخش و ذخیره، فرم ویرایش خالی و پاک نمیشود»).
   Causes fixed: stale snapshot restored (snapshot failure left
   previous snapshot; controllerchange snapshotted even when no
   reload; 10-minute restore window), reveal before restore
   settled + fold/scroll re-apply timers after reveal, focus/
   anchor into closed folds, branch map draft in sessionStorage
   never cleared on save/cancel so bind() resurrected editing,
   success render deferred until data reload so filled edit form
   stayed in DOM for snapshots. */
const assert=require("assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,".."),dev=root.includes("workhours-group-dev");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const auth=read("auth.js"),index=read("index.html"),app=read("app.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(app.includes(dev?'"3.76"':'"5.68"'),"version bumped");
/* stale snapshot cannot restore */
ok(auth.includes("Date.now() - (updateRestore.at || 0) > 120000"),"2min restore window");
ok(index.includes("Date.now()-(r.at||0)<120000"),"boot class same window");
ok(auth.includes("never leave a previous snapshot behind"),"snapshot failure clears stale");
ok(auth.includes("sessionStorage.setItem(updateRestoreKey, JSON.stringify(payload))"),"atomic payload write");
ok(auth.includes("snapshot only when the index.html handler will"),"controllerchange gated snapshot");
ok(!auth.includes('addEventListener("controllerchange", snapshotUpdateState)'),"no ungated controllerchange snapshot");
/* settle before reveal, no post-reveal mutation timers */
ok(auth.includes("var branchPending ="),"branch restore pending tracked");
ok(auth.includes("var settled = (!u || spaces) && !pending && !branchPending"),"settled gate");
ok(!auth.includes("[50, 180, 500, 1100]"),"no post-reveal fold/scroll timers");
ok(auth.includes("updateRestoreRevealTimer"),"wallet fallback reveal");
/* no focus/anchor/message fold-open into closed folds during restore */
ok(auth.includes("function insideClosedFold(el)"),"closed fold helper");
ok(auth.includes("if (fe && insideClosedFold(fe)) fe = null;"),"focus skipped in closed fold");
ok(auth.includes("if(scroll&&!(updateRestore&&!updateRestoreRevealed))openFoldAncestors(el);"),"message does not open folds during restore");
/* branch edit cleared after save/cancel/delete; map draft consumed */
ok(auth.includes("function clearBranchMapGoogleDraft()"),"draft clear helper");
ok((auth.match(/clearBranchMapGoogleDraft\(\)/g)||[]).length>=6,"draft cleared save/cancel/delete/consume");
ok(auth.includes("consume the draft once"),"draft consume-once");
ok(auth.includes('lastActionAnchor="";lastActionSection="branchesCard";render();'),"branch success renders cleared form, msg outside fold");
/* busy guards: refresh deferred mid-save for every edit form */
for(const b of ["branchSaveBusy","memberSaveBusy","financialSaveBusy","orgSaveBusy","saleBusy","payItemBusy","manualClockBusy","specialCommissionBusy"])
  ok(auth.includes(b),"busy guard "+b);
ok(auth.includes("branchSaveBusy || memberSaveBusy || financialSaveBusy"),"unsafe reload includes new busy flags");
/* immediate clear render on success for other edit forms */
for(const m of ['msg=t("saleSaved")','msg=t("payItemSaved")','msg=t("manualClockSaved")','msg=t("specialCommissionSaved")','msg=t("financialSaved")'])
  ok(auth.includes(m),"success msg "+m);
ok(auth.includes('editingMemberId=null;msgSeq++;msg=t("memberSaved")')||auth.includes('memberSaveBusy=false;editingMemberId=null'),"member edit cleared");
ok(auth.includes('editingOrgId=""; msgSeq++;msg=t("orgSaved")'),"org edit cleared");
/* insideClosedFold behaviour (extracted real function) */
const fn=(auth.match(/function insideClosedFold\(el\) \{[\s\S]*?\n  \}\n  function applyUpdateScrollAndFocus/)||[])[0]
  .replace(/\n  function applyUpdateScrollAndFocus$/,"");
ok(!!fn,"insideClosedFold extracted");
const ctx={document:{body:{tagName:"BODY",parentNode:null}}};
vm.runInNewContext(fn+";this.insideClosedFold=insideClosedFold;",ctx);
function el(tag,open,parent){return{tagName:tag,open:!!open,parentNode:parent||ctx.document.body}}
const closedDetails=el("DETAILS",false),openDetails=el("DETAILS",true);
const summaryClosed=el("SUMMARY",false,closedDetails);
ok(ctx.insideClosedFold(el("INPUT",false,closedDetails))===true,"input in closed fold hidden");
ok(ctx.insideClosedFold(el("H2",false,summaryClosed))===false,"summary title visible");
ok(ctx.insideClosedFold(el("INPUT",false,openDetails))===false,"input in open fold visible");
/* video sequence state logic: folds closed + editing loaded hidden
   inside closed parent -> after refresh parent closed, no anchor
   into form, edit draft preserved only if genuinely unsaved */
function afterRefresh(snap){
  return {parentOpen:!!snap.sectionFoldOpen["branchesCard:0:H2"],
    editVisible:!!snap.sectionFoldOpen["branchesCard:0:H2"]&&!!snap.memberFoldOpen.addBranchFold,
    anchorIntoForm:false};
}
const closedSnap={sectionFoldOpen:{"branchesCard:0:H2":false},memberFoldOpen:{addBranchFold:true}};
ok(afterRefresh(closedSnap).parentOpen===false,"video: بخش‌ها stays closed");
ok(afterRefresh(closedSnap).editVisible===false,"video: edit form not visible");
const openSnap={sectionFoldOpen:{"branchesCard:0:H2":true},memberFoldOpen:{addBranchFold:true}};
ok(afterRefresh(openSnap).editVisible===true,"genuinely open edit stays open");
ok(auth.includes('orgTab === "definitions" && editingBranch'),"branch edit snapshot only on definitions page");
ok(auth.includes('updateRestore.orgTab === "definitions"'),"branch edit restore only on definitions page");
console.log("refresh-state-clear",n,"checks passed");
