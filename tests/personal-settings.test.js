"use strict";
/* ورژن 3.03: همه تنظیمات و پشتیبان دارند + منوی تنظیمات برنامه
   قبلی عینا اینجا است, personalized per user. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js");
const P=require("../personal-settings.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
const keys=["settingsTitle","hourlyRate","commissionPercent","taxRate","anchor","weekStart","photoOnPunch","locationOnPunch","savePhotoToGallery","savePhotoInApp","appLanguage","photoLang","punchCaptureHint","saveSettings","deleteAllPhotos","dangerHint","resetSettings"];
langs.forEach(l=>keys.forEach(k=>ok(P.STR[l][k],l+"."+k)));
ok(P.str("fa","settingsTitle")==="تنظیمات","FA title");
ok(P.str("fa","hourlyRate")==="نرخ ساعتی (دلار)","FA rate exact");
const d=P.defaults("en");
ok(d.rate===0&&d.percent===0&&d.taxRate===13&&d.weekStart===1,"defaults");
ok(d.photoOnPunch&&d.locationOnPunch&&d.savePhotoToGallery&&!d.savePhotoInApp,"photo defaults");
const v=P.normalize({rate:25,percent:5,taxRate:13,anchor:"2026-12-21",weekStart:6,appLang:"fa",photoLang:"tr"},"en");
ok(v.rate===25&&v.weekStart===6&&v.appLang==="fa"&&v.photoLang==="tr","normalize");
/* Exact previous-app field ids/order in the settings panel. */
const panel=auth.slice(auth.indexOf("function personalSettingsHtml()"),auth.indexOf("function readPersonalSettingsForm()"));
const ids=["settingsCard","rateInput","percentInput","taxRateInput","anchorInput","weekStartSelect","photoOnPunchInput","locationOnPunchInput","savePhotoToGalleryInput","savePhotoInAppInput","photoLangSelect","punchCaptureHint","settingsUnsaved","saveSettingsBtn","photoStorageLabel","deleteAllPhotosBtn","resetSettingsCard","resetSettingsBtn"];
let pos=-1; ids.forEach(id=>{const i=panel.indexOf(id); ok(i>pos,"order "+id); pos=i;});
/* All roles: settings + backup tabs; org settings manager/owner only. */
const tabs=auth.slice(auth.indexOf("function bottomTabs()"),auth.indexOf("var NAV_ICONS"));
ok(tabs.includes('tabs.push(settings,backup,["user",t("userTab")])'),"all roles tabs");
ok(auth.includes('if(orgTab==="settings")'),"settings routing");
ok(auth.includes('if(!o||!canManageOrg()) return personal;'),"sales/employee personal only");
ok(!auth.includes("appLangSelect"),"app language removed from settings");
ok(auth.includes('hybridChoiceHtml("photoLangSelect"'),"report/photo language kept");
ok(auth.includes("accessHtml(o)"),"access controls in access tab");
ok(auth.includes('if(spaces&&spaces.owner) return ownerSettingsHtml();'),"owner slim settings");
/* Personalized storage. */
ok(auth.includes("personalSettings:values"),"per-user org copy");
ok(auth.includes('prefKey("personal-settings")'),"per-user personal copy");
ok(client.includes("clearMyPhotos"),"delete own photos");
ok(!auth.includes("dangerZone")&&!auth.includes("dangerCard")&&!auth.includes("dangerTitle"),"no danger title/card in settings");
langs.forEach(l=>ok(!P.STR[l].dangerZone,l+".no dangerZone"));
ok(!auth.includes("clearAllDataBtn")&&!client.includes("deleteMyRecords"),"clear all data removed");
langs.forEach(l=>ok(!P.STR[l].clearAllData,l+".no clearAllData"));
ok(read("index.html").includes("personal-settings.js"),"script loaded");
ok(read("index.html").includes("Version 3.03"),"version");
ok(read("sw.js").includes("workhours-group-v142"),"cache");
ok(read("sw.js").includes("personal-settings.js"),"sw shell");
console.log("personal-settings tests passed:",n);
