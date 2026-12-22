"use strict";
const assert = require("assert");
const WGInvite = require("../invite-template.js");
const fs = require("fs");
const WGLangNames = eval(fs.readFileSync(__dirname + "/../langnames.js", "utf8") + "; WGLangNames");
let n = 0;
function eq(a, b, m) { assert.strictEqual(a, b, m); n++; }
eq(WGInvite.renderTemplate("Merhaba {{name}}, {{organization}} {{role}} {{branch}} {{link}} {{inviter}} {{email}}",
  {name:"Selçuk",organization:"Berre",role:"Yönetici",branch:"Tüm şubeler",link:"https://x/",inviter:"Davoud",email:"s@x.com"}),
  "Merhaba Selçuk, Berre Yönetici Tüm şubeler https://x/ Davoud s@x.com", "all variables");
eq(WGInvite.renderTemplate("{{ unknown }} {{name}}", {name:"A"}), "{{ unknown }} A", "unknown kept");
assert.ok(WGInvite.defaultTemplate("tr").includes("{{organization}}")); n++;
assert.ok(WGInvite.defaultTemplate("fa").includes("{{link}}")); n++;
assert.ok(WGInvite.defaultTemplate("zz").includes("Hello")); n++;
eq(WGInvite.languageLabel("fa", "tr", WGLangNames), "ترکی (TR)", "Persian UI Turkish label");
eq(WGInvite.languageLabel("fa", "en", WGLangNames), "انگلیسی (EN)", "Persian UI English label");
eq(WGInvite.languageLabel("fa", "fa", WGLangNames), "فارسی (FA)", "Persian UI Persian label");
eq(WGInvite.languageLabel("en", "tr", WGLangNames), "Turkish (TR)", "English UI Turkish label");
eq(WGInvite.languageLabel("tr", "fa", WGLangNames), "Farsça (FA)", "Turkish UI Persian label");
eq(WGInvite.languageLabel("tr", "en", WGLangNames), "İngilizce (EN)", "Turkish UI English label");
eq(WGInvite.LANGUAGES.join(","), "en,fr,tr,fa,az,es,ru,ar,pa,hi,zh,it,tl,uk", "all app languages in order");
WGInvite.LANGUAGES.forEach(function(code){
  const text = WGInvite.defaultTemplate(code);
  assert.ok(text && text !== WGInvite.defaultTemplate("zz") || code === "en", code + " translated default"); n++;
  WGInvite.VARIABLES.forEach(function(v){
    assert.ok(text.includes("{{" + v + "}}"), code + " has {{" + v + "}}"); n++;
  });
  ["fa","en","tr"].forEach(function(appLang){
    const label = WGInvite.languageLabel(appLang, code, WGLangNames);
    assert.ok(label.endsWith("(" + code.toUpperCase() + ")"), appLang + " UI label for " + code); n++;
  });
  assert.ok(WGInvite.roleLabel(code, "manager"), code + " manager label"); n++;
  assert.ok(WGInvite.allBranchesLabel(code), code + " all branches label"); n++;
});
eq(WGInvite.languageLabel("fa", "fr", WGLangNames), "فرانسه (FR)", "Persian UI French label");
eq(WGInvite.languageLabel("fa", "uk", WGLangNames), "اوکراینی (UK)", "Persian UI Ukrainian label");
console.log("invite-template tests passed:", n);

/* ورژن 2.94: send-invite section shows invite-text language + live preview */
const authJs = fs.readFileSync(__dirname + "/../auth.js", "utf8");
assert.ok(authJs.includes('hybridChoiceHtml("inviteSendLang",inviteLangOptions(),d.lang'), "send section language selector synced to draft"); n++;
assert.ok(authJs.includes('id="inviteSendPreview"'), "send section preview box"); n++;
assert.ok(authJs.includes('id==="inviteTemplateLang"'), "settings selector changes this org language"); n++;
assert.ok(authJs.includes('id==="inviteSendLang"'), "send selector changes draft language"); n++;
assert.ok(authJs.includes('"invitePreview","inviteSendPreview"'), "preview updates in both places"); n++;
assert.ok(authJs.includes('"?invite=..."'), "link placeholder before invitation exists"); n++;
console.log("invite send-section preview tests passed:", n);
