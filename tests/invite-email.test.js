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
console.log("invite-email tests passed:", n);
