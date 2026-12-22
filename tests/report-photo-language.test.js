"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(auth.includes("function canSelectReportPhotoLanguage()"),"permission helper");
ok(auth.includes('if(o.myRole==="manager") return true;'),"manager can select");
ok(auth.includes("perms.view_reports||perms.export_payroll"),"report-permitted can select");
ok(auth.includes("spaces.owner||isOrgBlocked(o)) return false"),"program manager/blocked excluded");
ok(auth.includes("var showReportLang=canSelectReportPhotoLanguage();"),"settings uses permission");
ok(auth.includes('(showReportLang?\'<label class="f">\'+esc(ps("photoLang"))'),"selector hidden for ordinary user");
ok(auth.includes('photoLang:document.getElementById("photoLangSelect")?val("photoLangSelect"):cur.photoLang'),"hidden selector preserves language");
ok(auth.includes("if(!canSelectReportPhotoLanguage()) resetValues.photoLang=personalSettings().photoLang;"),"ordinary reset preserves language");
ok(read("index.html").includes("Version 3.65"),"version");
ok(read("sw.js").includes("workhours-group-v204"),"cache");
console.log("report-photo-language tests passed:",n);
