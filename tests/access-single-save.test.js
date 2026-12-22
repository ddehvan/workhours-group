"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const dev = path.join(root, "..", "workhours-group-dev");
const read = (base, f) => fs.readFileSync(path.join(base, f), "utf8");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }

for (const [name, base] of [["normal", root], ["DEV", dev]]) {
  const auth = read(base, "auth.js");
  const renderStart = auth.indexOf("function accessPersonHtml(o)");
  const renderEnd = auth.indexOf("function accessHtml(o)", renderStart);
  const render = auth.slice(renderStart, renderEnd);
  ok(renderStart >= 0 && renderEnd > renderStart, name + " access person render found");
  ok((render.match(/data-save-access-card/g) || []).length === 1,
    name + " exactly one access-card save button");
  ok(!render.includes("data-save-user-perms") &&
     !render.includes("data-save-photo-policy") &&
     !render.includes("data-save-location-policy"),
    name + " duplicate save buttons removed");
  ok(render.indexOf("accessPhotoPolicyTick") <
     render.indexOf("accessLocationPolicyTick") &&
     render.indexOf("accessLocationPolicyTick") <
     render.indexOf("data-save-access-card"),
    name + " one save after photo and location");
  ok(render.includes("canSaveAccessType||canSavePhoto||canSaveLocation"),
    name + " save shown only when something is editable");
  ok(render.includes("canSaveAccessType=!fixedAccess&&!grantLocked"),
    name + " locked manager access type is not saved");

  const handlerStart = auth.indexOf('[data-save-access-card]');
  const handlerEnd = auth.indexOf('[data-edit-financial]', handlerStart);
  const handler = auth.slice(handlerStart, handlerEnd);
  ok(handlerStart >= 0 && handlerEnd > handlerStart,
    name + " combined handler found");
  ok(handler.includes("setMemberPhotoPolicy") &&
     handler.includes("setMemberLocationPolicy") &&
     handler.includes("setMemberAccessType"),
    name + " one handler saves photo, location and access type");
  ok(handler.indexOf("setMemberPhotoPolicy") <
     handler.indexOf("setMemberLocationPolicy") &&
     handler.indexOf("setMemberLocationPolicy") <
     handler.indexOf("setMemberAccessType"),
    name + " access type saved last");
  ok(handler.includes("canSetPhotoPolicy(m)") &&
     handler.includes("canSetLocationPolicy(m)") &&
     handler.includes("if(!grantLocked)"),
    name + " permission guards kept");
  ok(!auth.includes("[data-save-user-perms]") &&
     !auth.includes("[data-save-photo-policy]") &&
     !auth.includes("[data-save-location-policy]"),
    name + " old separate handlers removed");
}

ok(read(root, "index.html").includes("Version 3.69"), "normal version");
ok(read(root, "app.js").includes("ورژن 3.69"), "normal Persian version");
ok(read(root, "sw.js").includes("workhours-group-v208"), "normal cache");
ok(read(dev, "index.html").includes("DEV 1.82"), "DEV version");
ok(read(dev, "app.js").includes("DEV 1.82"), "DEV app version");
ok(read(dev, "sw.js").includes("workhours-group-dev-v83"), "DEV cache");
console.log("access-single-save: " + n + " ok");
