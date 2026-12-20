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
console.log("invite-template tests passed:", n);
