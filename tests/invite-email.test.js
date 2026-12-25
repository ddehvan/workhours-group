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
has("RECIPIENT_EMAIL_MISMATCH", "supplied recipient must match invitation row");
has("String(invite.email)", "actual recipient still comes from invitation row");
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
has("invite_id: invitationId, invitation_id: invitationId,",
  "client sends exact invite_id plus aliases (4.72)", client);
has("body.invite_id || body.invitation_id || body.invitationId",
  "function accepts exact invite_id plus aliases (4.72)");
has("WGSupa.sendInvitationEmail(inv.id",
  "resend passes pending invitation id (2.21)", auth);
console.log("invite-email 2.21 regression ok");
has('FUNCTION_VERSION = "2026-12-25-main-app-invite-link"', "deployed function marker");
has("profiles?.[0]?.platform_owner === true", "platform manager explicitly allowed");
assert.ok(!fn.includes("Only admins can send invites"), "stale admin-only error absent"); n++;
console.log("platform-manager invite regression ok:", n);

has("INVALID_INVITE_ID", "valid invite_id required", client);
has("A valid invite_id is required", "function rejects invalid invite_id");
console.log("invite-id payload regression ok:", n);

// 4.72 full payload audit: deployed function next required a valid
// recipient email after invite_id. Both send paths now carry every
// field/alias, and both call sites pass the invitation details.
for (const field of [
  "invite_id: invitationId", "invitation_id: invitationId",
  "invitationId: invitationId", "email: recipientEmail",
  "recipient_email: recipientEmail", "recipientEmail: recipientEmail",
  "recipient: recipientEmail", "to: recipientEmail",
  "to_email: recipientEmail", "toEmail: recipientEmail",
  "invitee_email: recipientEmail", "inviteeEmail: recipientEmail",
  "org_id: orgId", "organization_id: orgId", "orgId: orgId",
  "organizationId: orgId", "org_name: orgName",
  "organization_name: orgName", "role: details.role",
  "branch_id: branchId", "branch_ids: branchIds",
  "branchIds: branchIds", "invitee_name: inviteeName",
  "recipient_name: inviteeName", "language: language",
  "app_link: appLink", "invitation_link: appLink",
  "subject: subject", "title: subject", "text: text",
  "body: text", "message: text", "html: html",
  "INVALID_RECIPIENT_EMAIL",
]) has(field, "complete invitation payload field " + field, client);
has("inviteTextFor(o,inv,existing),inv)",
  "resend passes recipient/org/role details", auth);
has("org_name:targetOrg.name,email:email,role:role",
  "create/send passes recipient/org/role details", auth);
has('mode: "app_link_only"', "duplicate mode retained", client);
has("subject: \"Payroll\"", "app-link subject supplied", client);
has("text: appLink", "app-link text supplied", client);
has("function suppliedRecipient", "function audits recipient aliases");
has("A valid recipient email is required",
  "function recipient error is explicit");
has("ORGANIZATION_MISMATCH", "function audits organization field");
has("ROLE_MISMATCH", "function audits role field");
has('firstField(body, ["text", "body", "message"])',
  "function accepts message aliases");
console.log("recipient-email payload audit ok:", n);

// Live schema audit: memberships has no branch_id. Branch scope is
// membership_branches.branch_id; invitations.branch_id is separate.
has("&select=id,status,active,scope", "membership query uses live columns");
assert.ok(!fn.includes("BRANCH_SCOPE_DIFFERS"),
  "duplicate ignores branch scope"); n++;
assert.ok(!fn.includes("active,branch_id"),
  "memberships.branch_id must not be selected"); n++;
assert.ok(!fn.includes("member.branch_id"),
  "memberships.branch_id must not be read"); n++;
console.log("membership branch live-schema audit ok:", n);

// Email tick off: duplicate app-link path must not invoke email.
has('var dupTick=document.getElementById("inviteEmailTick")',
  "duplicate path reads email tick", auth);
has('if(dupTick&&!dupTick.checked)',
  "duplicate path stops when email tick is off", auth);
has('msg=t("appLinkOnlyNotSent")',
  "duplicate tick-off message shown", auth);
assert.ok(auth.indexOf('if(dupTick&&!dupTick.checked)') <
  auth.indexOf('WGSupa.sendAppLinkEmail(targetOrg.id,email,role,branches)'),
  "tick-off return happens before app-link email invoke"); n++;
console.log("email tick-off no-invoke audit ok:", n);

has("status=in.(pending,draft)", "invite-not-found recovery finds pending/draft row");
has("restWrite(\"/invitations?select=*\", \"POST\"", "missing invitation recreated for allowed inviter");
has('invite.status === "draft"', "draft invitation activated before email");
console.log("invite-not-found recovery ok:", n);

// 2026-12-25 deployed-function regression: Supabase answered from a
// wrong-table build ("public.employee_invites" does not exist) even
// though it carried the previous marker. The live table is
// public.invitations; every REST table in this function must be one
// of the verified live-schema tables.
assert.ok(!fn.includes("employee_invites"),
  "invented employee_invites table absent"); n++;
assert.ok(!fn.includes("organization_invites"),
  "invented organization_invites table absent"); n++;
has("/invitations?id=eq.${invitationId}&select=*",
  "invite loads from live public.invitations");
{
  const tables = [...fn.matchAll(/rest(?:Write)?\(\s*[`"]\/([a-z_]+)/g)]
    .map((m) => m[1]);
  const allowed = new Set(["profiles", "memberships", "user_settings",
    "organizations", "user_emails", "invitations"]);
  assert.ok(tables.length > 0, "REST tables found"); n++;
  for (const t of new Set(tables)) {
    assert.ok(allowed.has(t), "live-schema table only: " + t); n++;
  }
}
console.log("invitations live-table regression ok:", n);

has("function mainAppLinks", "invite email links normalized to main app");
has("workhours-group-dev/", "DEV invite links rewritten before email");
has("mainAppLinks(String(firstField", "supplied invite text normalized server-side");
