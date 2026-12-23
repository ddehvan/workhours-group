"use strict";
/* ورژن 3.14: پشتیبان‌گیری یک تب جدا است (Davoud Dec 20:
   «پشتیبان گیری باید یک تب جدا باشد»), for every role; the form
   itself stays exactly like the previous app. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
let n=0; const ok=(c,m)=>{assert.ok(c,m);n++;};
const auth=read("auth.js"),index=read("index.html"),sw=read("sw.js");
const R=require("../restore-backup.js");
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
langs.forEach(l=>ok(R.STR[l].backupTab,l+".backupTab"));
ok(R.STR.fa.backupTab==="پشتیبان","FA tab پشتیبان");
const tabs=auth.slice(auth.indexOf("function bottomTabs()"),auth.indexOf("var NAV_ICONS"));
ok(!tabs.includes('["backup",t("backupTab")]'),"backup tab removed for now");
ok(!tabs.includes('["backup"'),"no backup tab in any role branch");
ok(!auth.includes("backup:'<svg"),"no backup nav icon");
ok(!auth.includes('if(orgTab==="backup") return backupCardHtml();'),"no backup panel routing");
const userPanel=auth.slice(auth.indexOf("function userPanelHtml()"),auth.indexOf("function isMyInviteeMember"));
ok(!userPanel.includes("backupCardHtml"),"backup card removed from user tab");
ok(auth.includes('id="backupCard"')&&auth.includes('id="backupBtn"')&&auth.includes('id="importBtn"'),"form unchanged");
ok(index.includes("Version 3.74"),"version 2.68");
ok(sw.includes("workhours-group-v213"),"cache v107");
console.log("backup-tab.test.js: "+n+" passed");
