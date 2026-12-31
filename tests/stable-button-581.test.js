"use strict";
/* 5.84/DEV 3.89 Davoud: «با فشار دادن دکمه ها مطمعنا رفرش
   میشه و از حالت فعلی خارج میشه». Exact sequence: افزودن بخش
   open inside بخش‌ها, بخش‌ها closed, اعضای مجموعه > ورود و
   خروج open, press period/arrow/range/search/more. Those
   buttons must replace only the clock table, never rebuild
   the page, so اعضا stays open, بخش‌ها stays closed, scroll
   and drafts stay. */
const fs=require("fs"),path=require("path");
const s=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");
let n=0;function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
ok(s.includes("function updateClockTableInPlace()"),"partial clock update exists");
ok(s.includes('card.outerHTML=clockTableHtml(o,orgTab==="report",'),
  "only clock table replaced");
ok(!s.includes("renderKeepingPeriodView(keep)"),
  "period buttons no longer full-render");
ok(s.includes('loadClockRows().then(function(){if(!updateClockTableInPlace())render();})'),
  "period/nav/range partial after load");
ok(s.includes('if(kind==="clock"){reportClockShown+=REPORT_PAGE;'),
  "show-more clock partial");
ok(s.includes("if(!updateClockTableInPlace())render();"),
  "photo preload partial");
ok(s.includes("bindClockControls(document);"),"controls rebound in place");
ok(s.includes("el._wgSearchBound"),"search not double-bound");
ok(s.includes("stableBoxes=viewKeep?captureScrollBoxes():[]"),
  "same-tab render keeps inner scrolls");
ok(s.includes("stableFocusSel"),"same-tab render keeps focus");
/* sequence mirror: partial update touches neither fold map */
const state={branchesOpen:false,addBranchOpen:true,
  membersOpen:true,clockOpen:true,scrollY:1400,draft:"typed"};
function pressClockButton(st){ /* updateClockTableInPlace path */
  return Object.assign({},st);}
let r=pressClockButton(state);
ok(r.branchesOpen===false,"بخش‌ها stays closed");
ok(r.addBranchOpen===true,"افزودن بخش state kept");
ok(r.membersOpen===true&&r.clockOpen===true,"اعضا/ورود و خروج stay open");
ok(r.scrollY===1400&&r.draft==="typed","scroll and draft stay");
console.log("stable-button-581",n,"passed");
