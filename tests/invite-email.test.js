"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const fn = fs.readFileSync(
  path.join(root, "supabase/functions/send-invite-email/index.ts"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
let n = 0;
function has(s, m, src) { assert.ok((src || fn).includes(s), m); n++; }
has('hostname: "smtp.gmail.com"', "Gmail SMTP host");
has("port: 465", "TLS port that Edge Functions allow");
has('Deno.env.get("GMAIL_APP_PASSWORD")', "app password only from secrets");
has("to: String(invite.email)", "recipient comes from invitation row");
has('invite.status !== "pending"', "pending invitations only");
has("platform_owner", "platform owner check");
assert.ok(!fn.includes('role === "manager"'), "no manager send path (2.16)"); n++;
assert.ok(!/body\.to\b/.test(fn), "request body cannot choose recipient"); n++;
assert.ok(!/GMAIL_APP_PASSWORD\s*=\s*"/.test(fn), "no embedded password"); n++;
has("/functions/v1/send-invite-email", "client calls the function", client);
has("canEmail=!!(spaces&&spaces.owner)&&i.invited_by===meId", "button only owner + own invitation", auth);
has("!(spaces&&spaces.owner)||inv.invited_by!==", "handler guards owner + creator", auth);
has("if(spaces&&spaces.owner){", "auto email only for owner", auth);
has("Copy or share", "others copy/share", auth);
has("data-email-invite", "owner can resend email", auth);
has("inviteCopy", "copy message remains", auth);
has("inviteShare", "share message remains", auth);
// Regression Dec 20 2026: denomailer close() returns undefined, so
// client.close().catch(...) threw in finally and masked the result as 500.
assert.ok(!/client\.close\(\)\.catch/.test(fn),
  "close() result must not be treated as a promise"); n++;
has("try { await client.close(); } catch",
  "close is guarded so it cannot mask the send result");
has("data.error", "server JSON error text is surfaced", client);
has("emailSending", "busy label exists", auth);
has('disabled aria-busy="true"', "send button disables while sending", auth);
has("inviteEmailStatus-", "result beside pending invitation", auth);
has("scrollInviteEmailStatus", "result scrolled into view", auth);
// Dec 20 2026 Gmail 535 hardening: stray spaces in the stored secrets
// must not reach SMTP auth.
has('.replace(\n    /\\s+/g,', "all whitespace stripped from app password");
has('Deno.env.get("GMAIL_USER") || "").trim()', "gmail user trimmed");
// Regression Dec 20 2026: an invitation created by one of Davoud's
// accounts could not be emailed from his other (manager) account,
// because permission also required invite.invited_by === me.id. Any
// active manager of the organization may send, matching the app UI
// (canManageOrg: platform owner or manager; assistant_manager cannot
// manage invitations there either).
has("if (!isOwner || invite.invited_by !== me.id) {",
  "platform owner only, own invitations only (2.16)");
has("invite.invited_by !== me.id", "creator must be Davoud himself");
assert.ok(!fn.includes("isManager"), "org managers cannot send (2.16)"); n++;
has('o.myRole==="manager"', "UI gates invitations to owner/manager", auth);
console.log("invite-email tests passed:", n);
