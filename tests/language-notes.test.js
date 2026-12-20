"use strict";
const assert = require("assert");
const fs = require("fs");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }
ok(index.includes('id="langNote"'), "app language note element");
["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function(code){
  ok(new RegExp("\\n" + code + ':"').test(app), "app language note " + code);
});
ok(app.includes("Invitation message language is separate"), "app note explains separate invite language");
ok(auth.includes("templateLangNote"), "template language note key");
ok(auth.includes('t("templateLangNote")'), "template language note rendered");
ok(auth.includes("فقط زبان ایمیل و متن دعوت"), "Persian template note");
ok(auth.includes("yalnızca bu kuruluşun davet"), "Turkish template note");
ok(!/reportLang|photoLang|exportLang/.test(app + auth), "no report/photo/export language selector in group app");
ok(app.includes("Language can be changed from the Settings section"), "exact settings note at app selector");
ok(auth.includes("Language can be changed from the Settings section"), "exact settings note at template selector");
ok(app.includes("زبان از بخش تنظیمات قابل تغییر است"), "Persian exact note app");
ok(auth.includes("زبان از بخش تنظیمات قابل تغییر است"), "Persian exact note template");
ok(app.includes("Dil, Ayarlar bölümünden değiştirilebilir"), "Turkish exact note app");
ok(auth.includes("Dil, Ayarlar bölümünden değiştirilebilir"), "Turkish exact note template");
console.log("language-notes tests passed:", n);
