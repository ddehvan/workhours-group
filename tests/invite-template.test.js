"use strict";
const assert = require("assert");
const WGInvite = require("../invite-template.js");
let n = 0;
function eq(a, b, m) { assert.strictEqual(a, b, m); n++; }
eq(WGInvite.renderTemplate("Merhaba {{name}}, {{organization}} {{role}} {{branch}} {{link}} {{inviter}} {{email}}",
  {name:"Selçuk",organization:"Berre",role:"Yönetici",branch:"Tüm şubeler",link:"https://x/",inviter:"Davoud",email:"s@x.com"}),
  "Merhaba Selçuk, Berre Yönetici Tüm şubeler https://x/ Davoud s@x.com", "all variables");
eq(WGInvite.renderTemplate("{{ unknown }} {{name}}", {name:"A"}), "{{ unknown }} A", "unknown kept");
assert.ok(WGInvite.defaultTemplate("tr").includes("{{organization}}")); n++;
assert.ok(WGInvite.defaultTemplate("fa").includes("{{link}}")); n++;
assert.ok(WGInvite.defaultTemplate("zz").includes("Hello")); n++;
console.log("invite-template tests passed:", n);
