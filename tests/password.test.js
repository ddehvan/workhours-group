"use strict";
const assert = require("assert");
const fs = require("fs");
const WGPassword = require("../password-policy.js");
let n = 0;
function eq(a,b,m){ assert.strictEqual(a,b,m); n++; }
eq(WGPassword.strong("Abcdef1!"), true, "strong accepted");
eq(WGPassword.strong("abcdef1!"), false, "no uppercase");
eq(WGPassword.strong("ABCDEF1!"), false, "no lowercase");
eq(WGPassword.strong("Abcdefg!"), false, "no digit");
eq(WGPassword.strong("Abcdef12"), false, "no special");
eq(WGPassword.strong("Ab1!xyz"), false, "too short");
eq(WGPassword.checks("Ab1!").min, false, "min check");
const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
const client = fs.readFileSync(__dirname + "/../supabase-client.js", "utf8");
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function(code){
  assert.ok(auth.includes(code + ":{changePassword:"), code + " password strings"); n++;
});
assert.ok(auth.includes('id="pwChangeBtn"'), "change password button in user section"); n++;
assert.ok(auth.includes("pwChecklistHtml"), "live requirements checklist"); n++;
assert.ok(auth.includes("WGPassword.strong(pass)"), "signup blocked when weak"); n++;
assert.ok(client.includes("changePassword: function"), "client changePassword"); n++;
assert.ok(client.includes('"/auth/v1/user"'), "supabase update user password"); n++;
assert.ok(index.includes("password-policy.js"), "policy script loaded"); n++;
console.log("password tests passed:", n);
