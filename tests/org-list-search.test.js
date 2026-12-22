"use strict";
/* ورژن 3.14: organization search in مجموعه‌ها tab + selector
   (Davoud Dec 21: typed wobd, both organizations stayed 2/2). */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const auth=read("auth.js");
const S=require("../org-search.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
function eq(a,b,m){assert.deepStrictEqual(a,b,m);n++}
const orgs=[{id:"1",name:"Berre Furniture"},{id:"2",name:"Wood Dale Furniture"}];
eq(S.search(orgs,"wood",[],[],"").matches.map(o=>o.name),["Wood Dale Furniture"],"wood -> Wood Dale only");
eq(S.search(orgs,"berre",[],[],"").matches.map(o=>o.name),["Berre Furniture"],"berre -> Berre only");
eq(S.search(orgs,"wobd",[],[],"").matches,[],"wobd -> none");
eq(S.search(orgs,"",[],[],"").matches.length,2,"clear -> all restored");
const list=auth.slice(auth.indexOf("function organizationsHtml()"),auth.indexOf("function ownerSettingsHtml()"));
ok(list.includes("WGOrgSearch.search(orgs,orgListSearch"),"tab uses shared matcher");
ok(list.includes('id="orgListSearchClear"'),"tab clear x");
ok(list.includes('replace("{shown}",filtered.length).replace("{total}",orgs.length)'),"count filtered/total, 0/2 on no match");
ok(list.includes('t("orgListNoMatch")'),"empty message");
ok(auth.includes("orgListSearch=ev.target.value"),"input event reads typed value");
ok(!auth.includes('orgListSearch=b.value'),"shared b closure bug gone");
ok(auth.includes('orgListClear.onclick')&&auth.includes('orgListSearch=""'),"clear restores list");
ok(auth.includes('id="orgSearchClear"')&&auth.includes("orgSearch=input.value"),"selector search + clear");
ok(read("index.html").includes("Version 3.65"),"version");
ok(read("app.js").includes('version:"ورژن 3.65"'),"FA ورژن");
ok(read("sw.js").includes("workhours-group-v204"),"cache");
console.log("org-list-search tests passed:",n);
