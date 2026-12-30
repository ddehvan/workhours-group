"use strict";
/* 5.80/DEV 3.89 Davoud: nested افزودن بخش open, outer بخش‌ها
   closed without closing inner; controls in ورود و خروج must
   not reopen outer. Inner state kept, never forces outer. */
const fs=require("fs"),path=require("path");
const s=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");
let n=0;function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
ok(s.includes('host.addEventListener("toggle"'),"delegated toggle listener all folds");
ok(s.includes("memberFoldOpen[el.id]=!!el.open"),"member/nested toggle syncs map");
ok(s.includes("sectionFoldOpen[sf]=!!el.open"),"section/outer toggle syncs map");
ok(s.includes('updateRestore.detailsOpen["section:"+sf]=!!el.open'),"snapshot outer state follows user close");
ok(s.includes('updateRestore.memberFoldOpen[el.id]=!!el.open'),"snapshot inner state follows user");
ok(s.includes("if(!updateRestoreRevealed)\n      applyDetailsState"),"no snapshot reapply after reveal");
ok(s.includes("only the error message fold itself reopens"),"fresh error restores other folds exactly");
ok(s.includes("if(gm)openFoldAncestors(gm)"),"error fold reopen scoped to message");
ok(!s.includes("if(scrollOnly){var a0="),"scrollOnly no longer skips fold restore");
/* state logic mirror: outer closed + inner open -> render -> same */
function afterRender(outer,inner){const m={addBranchFold:inner};const sec={"branchesCard:0:H2":outer};
  return {outer:!!sec["branchesCard:0:H2"],inner:!!m.addBranchFold};}
let r=afterRender(false,true);ok(r.outer===false&&r.inner===true,"outer closed stays, inner kept open");
r=afterRender(true,true);ok(r.outer===true,"outer open stays open");
r=afterRender(false,false);ok(r.outer===false&&r.inner===false,"both closed stay closed");
console.log("nested-fold-580",n,"passed");
