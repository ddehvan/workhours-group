"use strict";
/* ورژن 2.93: Davoud approved hybrid selector for ALL combos,
   with reduced closed-field height. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const app=fs.readFileSync(path.join(root,"app.js"),"utf8");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(auth.includes("function hybridChoiceHtml"),"hybrid selector");
ok(auth.includes("return hybridChoiceHtml(id, options, selected"),"choiceHtml delegates to hybrid");
ok(!auth.includes("<select"),"no native select in auth");
ok(!index.includes("<select"),"no native select in index");
ok(!index.includes("comboList"),"header old dropdown gone");
ok(index.includes('id="langSearch"'),"header language search");
ok(app.includes("wgRenderLangSheet"),"header language hybrid sheet");
ok(auth.includes('data-hybrid-sheet="1"'),"bottom sheet");
ok(auth.includes("data-choice-clear"),"clear search");
ok(auth.includes("data-choice-count"),"count");
ok(auth.includes("data-choice-check"),"selected check");
ok(auth.includes("options.length>6"),"search where useful");
for(const id of ["newOrgCurrency","newOrgTz","newOrgLanguage","editOrgCurrency-","editOrgTz-","editOrgLanguage-","ownerTimezone","inviteTemplateLang","photoLangSelect","inviteSendLang","backupDest","backupBranch"])
  ok(auth.includes('hybridChoiceHtml("'+id),id+" hybrid");
for(const id of ["inviteRole","memberEditRole","weekStartSelect","branchKind","inviteOrg"])
  ok(auth.includes('choiceHtml("'+id),id+" hybrid via choiceHtml");
ok(auth.includes("genderChoice"),"gender hybrid via choiceHtml");
ok(auth.includes("data-member-filter"),"member filters hybrid");
ok(auth.includes('data-hybrid-org-choice="1"'),"organization hybrid");
ok(auth.includes("data-pin-org"),"organization pin kept");
ok(auth.includes('id="orgSearch"'),"organization search kept");
ok(css.includes(".hybridChoiceBtn{min-height:58px"),"reduced closed height");
ok(css.includes("min-height:56px"),"reduced mobile height");
ok(!auth.includes("appLangSelect"),"app language only at top");
ok(index.includes("Version 2.93"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v132"),"cache");
console.log("hybrid-selector tests passed:",n);
