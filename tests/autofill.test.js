"use strict";
/* ورژن 2.96: Android offered saved username/password credentials on the
   profile phone field (Davoud Dec 20 11:40). Profile and password fields
   must be separate forms with correct autocomplete semantics everywhere. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
let n = 0;
function has(s, m) { assert.ok(auth.includes(s), m); n++; }
function hasnt(s, m) { assert.ok(!auth.includes(s), m); n++; }

/* Profile fields: exact semantics, shared by registration and profile tab. */
has('name="given-name" type="text" autocomplete="given-name"', "first name semantics");
has('name="family-name" type="text" autocomplete="family-name"', "last name semantics");
has('name="tel" type="tel" autocomplete="tel" inputmode="tel"', "phone semantics, never username");
has("'name=\"sex\" autocomplete=\"sex\"'", "gender semantics");
hasnt('autocomplete="given-name" value=', "old nameless first-name field gone");

/* Profile form is separate from password form; no password inside it. */
has('<form id="profileForm" autocomplete="off"', "profile form autocomplete off");
has('<form id="passwordForm" autocomplete="off"', "password form separate");
const userPanel = auth.slice(auth.indexOf("function userPanelHtml()"),
  auth.indexOf("/* People the program manager"));
const profileForm = userPanel.slice(userPanel.indexOf('id="profileForm"'),
  userPanel.indexOf("</form>"));
assert.ok(!profileForm.includes('type="password"'),
  "no password field inside profile form"); n++;
assert.ok(profileForm.includes('profileFieldsHtml("profile", f)'),
  "profile fields inside profile form"); n++;
const passwordForm = userPanel.slice(userPanel.indexOf('id="passwordForm"'));
assert.ok(passwordForm.includes('passwordField("pwCurrent","currentPassword","current-password")'),
  "current password in password form"); n++;
assert.ok(passwordForm.includes('passwordField("pwNew","newPassword","new-password")'),
  "new password in password form"); n++;
assert.ok(passwordForm.includes('name="username" autocomplete="username"'),
  "hidden username anchors password form"); n++;

/* Password fields carry semantic names. */
has('name="\' + autocomplete + \'" type="password" autocomplete="\' + autocomplete + \'"',
  "password name matches autocomplete token");

/* Sign-in vs registration email semantics. */
has('<form id="authForm" autocomplete="on"', "auth form opts in to credential saving");
has('name="username" type="email" inputmode="email" autocomplete="username"',
  "email is the username in sign-in AND registration");
hasnt('autocomplete="email"', "no field marked plain email (phone was picked as username)");
has("saveEmailCredential(email, pass, profile)", "signup stores credential id=email");
has("saveEmailCredential(email, pass, null)", "login stores credential id=email");
has("id: email, name: name || email, password: pass", "credential id is email, not phone");
has('passwordField("supaPass", "password", signupForm ? "new-password" : "current-password")',
  "sign-in current / registration new password");
has('passwordField("supaPass2", "confirmPassword", "new-password")',
  "confirm is new-password");

/* Other people's emails must not pull the user's own autofill. */
has('id="inviteEmail" name="invite-email" type="email" inputmode="email" autocomplete="off"',
  "invitee email no autofill");
has('id="newOrgMgr" name="manager-email" type="email" inputmode="email" autocomplete="off"',
  "manager email no autofill");
has('id="inviteName" name="invite-name" autocomplete="off"', "invitee name no autofill");

/* Version + cache bump. */
assert.ok(index.includes("Version 2.96"), "index version 2.68"); n++;
assert.ok(app.includes('version:"ورژن 2.96"'), "FA ورژن 2.96"); n++;
assert.ok(sw.includes("workhours-group-v135"), "cache v107"); n++;

console.log("autofill tests passed:", n);
