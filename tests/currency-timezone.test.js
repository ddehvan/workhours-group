"use strict";
/* ورژن 3.06: complete currencies + all IANA timezones with search. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(auth.includes('supportedValues("currency"'),"complete currency list");
ok(auth.includes('supportedValues("timeZone"'),"all IANA timezones");
ok(auth.includes("Intl.supportedValuesOf"),"Intl complete lists");
ok(auth.includes("new Intl.DisplayNames"),"currency names shown");
ok(auth.includes('currencyOptions("CAD"), "CAD"'),"create default CAD");
ok(auth.includes('timezoneOptions("America/Toronto"), "America/Toronto"'),"create default Toronto");
ok(auth.includes('currencyOptions(o.currency||"CAD")'),"edit preserves currency");
ok(auth.includes('timezoneOptions(o.timezone||"America/Toronto")'),"edit preserves timezone");
ok(auth.includes("codes.unshift(selected)"),"existing currency kept");
ok(auth.includes("zones.unshift(selected)"),"existing timezone kept");
ok(auth.includes("data-choice-search"),"search in long choice lists");
ok(auth.includes("data-choice-nomatch"),"no-match message");
ok((auth.match(/searchChoice:/g)||[]).length>=14,"search label 14 languages");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.06"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v145"),"cache");
ok(!auth.includes("ownerTimezone"),"no duplicate timezone section in Settings");
ok((auth.match(/timezoneOptions\(/g)||[]).length===3,"timezone only create/edit");
ok((auth.match(/currencyOptions\(/g)||[]).length===3,"currency only create/edit");
ok(auth.includes('hybridChoiceHtml("newOrgLanguage"')&&auth.includes('hybridChoiceHtml("editOrgLanguage-"'),"organization language create/edit");
ok(!auth.includes('hybridChoiceHtml("ownerLanguage"'),"no duplicate organization language in Settings");
console.log("currency-timezone tests passed:",n);
