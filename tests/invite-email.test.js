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
has('rows?.[0]?.role === "manager"', "manager check");
assert.ok(!/body\.to\b/.test(fn), "request body cannot choose recipient"); n++;
assert.ok(!/GMAIL_APP_PASSWORD\s*=\s*"/.test(fn), "no embedded password"); n++;
has("/functions/v1/send-invite-email", "client calls the function", client);
has("sendInvitationEmail(row.id", "new invitation emails automatically", auth);
has('data-email-invite', "pending invitation can resend email", auth);
has("inviteEmailFailed", "failure keeps copy/share fallback", auth);
// Regression Dec 20 2026: denomailer close() returns undefined, so
// client.close().catch(...) threw in finally and masked the result as 500.
assert.ok(!/client\.close\(\)\.catch/.test(fn),
  "close() result must not be treated as a promise"); n++;
has("try { await client.close(); } catch",
  "close is guarded so it cannot mask the send result");
has("data.error", "server JSON error text is surfaced", client);
has("emailSending", "busy label exists", auth);
has('disabled aria-busy="true"', "send button disables while sending", auth);
has("inviteEmailStatus-", "result shows beside the pending invitation", auth);
has("scrollInviteEmailStatus", "result is scrolled into view", auth);
for (const key of ["emailSending", "emailSentTo", "emailSendFailed"]) {
  assert.strictEqual(auth.split(key + ":").length - 1, 3,
    key + " translated in EN/FA/TR"); n++;
}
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
has("if (!isOwner && !isManager) {",
  "owner or any active org manager may send");
assert.ok(!/invited_by/.test(fn),
  "sender need not be the invitation creator"); n++;
has("&active=eq.true&select=role",
  "manager membership must be active");
has('o.myRole==="manager"', "UI gates invitations to owner/manager", auth);
console.log("invite-email tests passed:", n);
