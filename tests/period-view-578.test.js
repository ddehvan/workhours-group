"use strict";
/* 5.78/DEV 3.86 Davoud: «وقتی بازه ورود و خروج عضو تغییر داده
   میشود میپرد روی بخش ها و بخش باز میشود» — period/range change
   keeps scroll + folds exactly, never opens branch fold. */
const fs=require("fs"),path=require("path");
const s=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");
let n=0;function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
ok(s.includes("function keepPeriodView()"),"keep helper");
ok(s.includes("function restorePeriodView(k,scrollOnly)"),"restore helper");
ok(s.includes("function renderKeepingPeriodView(k)"),"render helper");
ok(s.includes('document.getElementById("reportPeriodCard")'),"anchor period card");
ok(s.includes("member:Object.assign({},memberFoldOpen)"),"capture member folds");
ok(s.includes("section:Object.assign({},sectionFoldOpen)"),"capture section folds");
ok(s.includes("if(el.id&&el.id in k.member)el.open=!!k.member[el.id]"),"restore member folds incl addBranchFold");
ok(s.includes("if(key in k.section)el.open=!!k.section[key]"),"restore section folds");
ok(s.includes("if(branchMapPicker||periodViewKeep||branchDraftRestoreDone)return;"),"branch draft cannot reopen fold in period render");
ok((s.match(/renderKeepingPeriodView\(keep\)/g)||[]).length===3,"period+nav+range all keep view");
ok(!/data-clock-period[\s\S]{0,220}loadClockRows\(\)\.then\(render\)/.test(s),"period handler no bare render");
ok(!/data-clock-nav[\s\S]{0,220}loadClockRows\(\)\.then\(render\)/.test(s),"nav handler no bare render");
ok(s.includes('scrollToEditSelector("#addBranchFold")'),"explicit branch edit still scrolls to form");
ok(s.includes("lastRenderTab===orgTab"),"every same-tab render keeps view");
ok(s.includes("restorePeriodView(viewKeep,freshMsg&&msgErr)"),"render restores scroll+folds");
ok(s.includes("branchDraftRestoreDone"),"branch draft restore once, not every button");
ok(!s.includes('editingManualClockId="";render();if(orgTab==="report")scrollToEditSelector'),"manual cancel stays in place");
console.log("period-view-578",n,"passed");
