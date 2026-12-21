"use strict";
const assert = require("assert");
const fs = require("fs");
const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
let n = 0;
function ok(cond, msg) { assert.ok(cond, msg); n++; }
ok(auth.includes('["settings",t("settings")]'), "settings tab exists");
ok(auth.includes('data-org-tab'), "org tab buttons bound");
ok(auth.includes('id="openTemplateSettings"'), "compact invite button to settings");
ok(auth.includes('id="inviteTemplateSettings"'), "template editor in settings panel");
ok((auth.match(/inviteMessageHtml\(o\)/g) || []).length === 3, "template editor defined once, rendered in owner and manager settings");
ok(auth.includes('if(orgTab==="settings")'), "settings panel selection");
ok(auth.includes('settings:"تنظیمات"'), "Persian settings label");
ok(auth.includes('settings:"Ayarlar"'), "Turkish settings label");
console.log("org-settings-tab tests passed:", n);
