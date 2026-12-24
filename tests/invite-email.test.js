"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const fn = fs.readFileSync(
  path.join(root, "supabase/functions/send-invite-email/index.ts"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
let n = 0;
function has(s, m, src) { assert.ok((src || fn).includes(s), m); n++; }
has('hostname: "smtp.gmail.com"', "sends from Gmail itself (Dec 20 decision)");
has('secret("GMAIL_USER")', "existing GMAIL_USER secret name");
has('secret("GMAIL_APP_PASSWORD")', "existing GMAIL_APP_PASSWORD secret name");
has('secret("MAIL_FROM_NAME")', "existing MAIL_FROM_NAME secret name");
has("payroll.elda.register@gmail.com", "dedicated Payroll gmail is the sender");
has("to: String(invite.email)", "recipient comes from invitation row");
assert.ok(!fn.includes("api.brevo.com"), "no Brevo anymore"); n++;
assert.ok(!fn.includes("BREVO_"), "no Brevo secrets anymore"); n++;
has('invite.status !== "pending"', "pending invitations only");
has("platform_owner", "platform owner check");
has('m.role === "manager"', "manager send path restored (2.21)");
assert.ok(!/body\.to\b/.test(fn), "request body cannot choose recipient"); n++;
assert.ok(!/GMAIL_APP_PASSWORD\s*=\s*"/.test(fn), "no embedded app password"); n++;
has("/functions/v1/send-invite-email", "client calls the function", client);
has("var canEmail=inviteManage;", "button for owner or org manager", auth);
has("!canInvite()||(inviteEmailState", "handler guards owner-or-manager", auth);
has("return WGSupa.sendInvitationEmail(row.id", "auto email on creation for owner/manager", auth);
has("Copy or share", "others copy/share", auth);
has("data-email-invite", "owner/manager can resend email", auth);
has("inviteCopy", "copy message remains", auth);
has("inviteShare", "share message remains", auth);
has("data.error", "server JSON error text is surfaced", client);
has("emailSending", "busy label exists", auth);
has('disabled aria-busy="true"', "send button disables while sending", auth);
has("inviteEmailStatus-", "result beside pending invitation", auth);
has("scrollInviteEmailStatus", "result scrolled into view", auth);
has("(Deno.env.get(name) || \"\").trim()", "secret values trimmed");
has('|| "Payroll"', "sender name defaults to Payroll");
// ورژن 3.14: Davoud reverted the 2.16 owner-only restriction once
// the dedicated Payroll Gmail was set up. Platform owner OR active
// manager of the invitation's organization may send (pre-2.16
// behavior); assistant_manager/deputy cannot, matching canManageOrg.
has("if (!isOwner && !isManager && !isInviter) {",
  "platform owner or org manager (2.21)");
has("m.status !== \"blocked\" && m.active !== false",
  "blocked/inactive manager cannot send");
assert.ok(!fn.includes("invite.invited_by !== me.id"),
  "creator restriction reverted (2.21)"); n++;
has('o.myRole==="manager"', "UI gates invitations to owner/manager", auth);
console.log("invite-email tests passed:", n);

// ورژن 3.14 regression: deployed function expected body.invitationId
// while client sent invitation_id, so auto-send failed with
// "invitationId required". Client now sends both names and the
// function accepts both; resend uses the same sendInvitationEmail.
has("{ invite_id: invitationId, invitation_id: invitationId,",
  "client sends exact invite_id plus aliases (4.70)", client);
has("body.invite_id || body.invitation_id || body.invitationId",
  "function accepts exact invite_id plus aliases (4.70)");
has("WGSupa.sendInvitationEmail(inv.id",
  "resend passes pending invitation id (2.21)", auth);
console.log("invite-email 2.21 regression ok");
has('FUNCTION_VERSION = "2026-12-24-invite-id-payload"', "deployed function marker");
has("profiles?.[0]?.platform_owner === true", "platform manager explicitly allowed");
assert.ok(!fn.includes("Only admins can send invites"), "stale admin-only error absent"); n++;
console.log("platform-manager invite regression ok:", n);

has("INVALID_INVITE_ID", "valid invite_id required", client);
has("A valid invite_id is required", "function rejects invalid invite_id");
console.log("invite-id payload regression ok:", n);
