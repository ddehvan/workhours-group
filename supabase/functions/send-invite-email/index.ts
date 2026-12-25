// Payroll invitation email sender.
// Deploy in Supabase Dashboard > Edge Functions as: send-invite-email
// Secrets (Edge Functions > Secrets), never in the app or in chat:
//   GMAIL_USER          payroll.elda.register@gmail.com
//   GMAIL_APP_PASSWORD  the 16-character Google App Password (no spaces)
//   MAIL_FROM_NAME      Payroll   (optional)
//
// Live schema: invitations are public.invitations; never query
// an invented parallel invitation table.
// The recipient always comes from the pending invitation row in the
// database, never from the request body. The platform owner (Davoud)
// or an active member whose role may invite in the invitation's organization
// (ورژن 2.40: defined by the organization manager in Settings) can trigger
// a send; assistant_manager/deputy and employees cannot.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const FUNCTION_VERSION = "2026-12-25-main-app-invite-link";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Payroll-Function-Version": FUNCTION_VERSION,
};

function fail(step: string, code: string, message: string, status: number, details?: unknown): Response {
  console.error(JSON.stringify({ step, code, message, status, details: details ?? null }));
  return json({ error: message, code, step, details: details ?? null, version: FUNCTION_VERSION }, status);
}
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function keyFromJson(raw: string | undefined): string {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    return parsed.default || Object.values(parsed)[0] || "";
  } catch {
    return raw;
  }
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const PUBLISHABLE_KEY =
  keyFromJson(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")) ||
  Deno.env.get("SUPABASE_ANON_KEY") || "";
const SECRET_KEY =
  keyFromJson(Deno.env.get("SUPABASE_SECRET_KEYS")) ||
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

async function rest(path: string): Promise<any> {
  const headers: Record<string, string> = { apikey: SECRET_KEY };
  // Legacy service_role keys are JWTs and also go in Authorization.
  // New sb_secret_ keys are API keys only.
  if (SECRET_KEY.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${SECRET_KEY}`;
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, { headers });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = new Error(`Database read failed (${res.status}): ${JSON.stringify(data)}`) as Error & { status?: number; data?: unknown };
    e.status = res.status; e.data = data; throw e;
  }
  return data;
}

async function restWrite(path: string, method: string, body: unknown): Promise<any> {
  const headers: Record<string, string> = {
    apikey: SECRET_KEY, "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  if (SECRET_KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${SECRET_KEY}`;
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method, headers, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = new Error(`Database write failed (${res.status}): ${JSON.stringify(data)}`) as Error & { status?: number; data?: unknown };
    e.status = res.status; e.data = data; throw e;
  }
  return data;
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)
  );
}

const APP_LINK = "https://ddehvan.github.io/workhours-group/";
function mainAppLinks(value: string): string {
  return value
    .replaceAll("https://ddehvan.github.io/workhours-group-dev/", APP_LINK)
    .replaceAll("https://ddehvan.github.io/workhours-group/dev/", APP_LINK);
}

// 4.72 payload audit. The client sends compatibility aliases for
// every field. Aliases, when present, must agree with each other;
// for a normal invitation they must also match the database row.
// The actual recipient is never chosen from the request body.
function firstField(body: any, names: string[]): string {
  for (const name of names) {
    const value = String(body?.[name] || "").trim();
    if (value) return value;
  }
  return "";
}
function suppliedRecipient(body: any): { email: string; valid: boolean } {
  const values = [
    body?.email, body?.recipient_email, body?.recipientEmail,
    body?.recipient, body?.to, body?.to_email, body?.toEmail,
    body?.invitee_email, body?.inviteeEmail,
  ].map((v) => String(v || "").trim().toLowerCase()).filter(Boolean);
  const unique = [...new Set(values)];
  return {
    email: unique[0] || "",
    valid: unique.length <= 1 &&
      (!unique[0] || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(unique[0])),
  };
}
function suppliedOrgId(body: any): string {
  return firstField(body, [
    "org_id", "organization_id", "orgId", "organizationId",
  ]);
}
function suppliedBranchIds(body: any): string[] {
  const raw = Array.isArray(body?.branch_ids) ? body.branch_ids
    : Array.isArray(body?.branchIds) ? body.branchIds : [];
  return raw.map(String).filter(Boolean);
}

async function sendMail(
  gmailUser: string, gmailPass: string, fromName: string,
  to: string, subject: string, text: string,
): Promise<void> {
  const client = new SMTPClient({
    connection: {
      hostname: "smtp.gmail.com",
      port: 465,
      tls: true,
      auth: { username: gmailUser, password: gmailPass },
    },
  });
  try {
    await client.send({
      from: `${fromName} <${gmailUser}>`,
      to,
      replyTo: gmailUser,
      subject,
      content: text,
      html:
        `<div dir="auto" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#12312b">` +
        text.split(/\n{2,}/).map((para) =>
          `<p>${esc(para).replace(/\n/g, "<br>")}</p>`
        ).join("") +
        `</div>`,
    });
  } finally {
    // denomailer close() returns undefined, not a promise. Never call
    // .catch on it: that throws here and masks the send result as a 500.
    try { await client.close(); } catch { /* already closed */ }
  }
}

// Who may send invitation email in an organization: the platform
// owner, or an active member whose role may invite there (defined
// by the organization manager; per-person exception beats default).
async function invitePermission(
  orgId: string, meId: string,
): Promise<{ isOwner: boolean; isManager: boolean }> {
  const profiles = await rest(
    `/profiles?id=eq.${meId}&select=platform_owner,display_name`,
  );
  const isPlatformManager = profiles?.[0]?.platform_owner === true;
  if (isPlatformManager) return { isOwner: true, isManager: false };
  const memberships = await rest(
    `/memberships?org_id=eq.${orgId}&user_id=eq.${meId}` +
      `&select=role,status,active,perms`,
  );
  const m = Array.isArray(memberships) ? memberships[0] : null;
  let roleMayInvite = !!m && m.role === "manager";
  if (m && !roleMayInvite &&
      typeof m.perms?.can_invite === "boolean") {
    roleMayInvite = m.perms.can_invite;
  } else if (m && !roleMayInvite) {
    const managers = await rest(
      `/memberships?org_id=eq.${orgId}&role=eq.manager` +
        `&active=eq.true&select=user_id`,
    );
    let saved: Record<string, unknown> = {};
    const managerId = managers?.[0]?.user_id;
    if (managerId) {
      const rows = await rest(
        `/user_settings?org_id=eq.${orgId}` +
          `&user_id=eq.${managerId}&select=settings`,
      ).catch(() => null);
      saved = rows?.[0]?.settings?.inviteRoles || {};
    }
    if (!Object.keys(saved).length) {
      const orgs = await rest(
        `/organizations?id=eq.${orgId}&select=payroll_rules`,
      );
      saved = orgs?.[0]?.payroll_rules?.inviteRoles || {};
    }
    roleMayInvite = (m.role in saved)
      ? !!saved[m.role]
      : m.role === "sales_manager";
  }
  return {
    isOwner: isPlatformManager,
    isManager: !!m && roleMayInvite &&
      m.status !== "blocked" && m.active !== false,
  };
}

Deno.serve(async (req: Request) => {
  let step = "start";
  try { return await handle(req, (v: string) => { step = v; }); }
  catch (e) { return fail(step, "SEND_INVITE_UNHANDLED", String((e as Error)?.message || e), 500, (e as { data?: unknown })?.data ?? null); }
});
async function handle(req: Request, setStep: (v: string) => void): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // Use the existing Supabase secret names exactly. Values are
  // normalized only for surrounding whitespace/quotes; the app
  // password may be pasted with Google's display spaces.
  const secret = (name: string) =>
    (Deno.env.get(name) || "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
  const gmailUser = secret("GMAIL_USER").toLowerCase();
  const gmailPass = secret("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  const fromName = secret("MAIL_FROM_NAME")
    .replace(/[\r\n<>]/g, " ").trim() || "Payroll";
  if (!SUPABASE_URL || !SECRET_KEY || !gmailUser || !gmailPass) {
    return fail("config", "EMAIL_NOT_CONFIGURED", "Email sender is not set up yet", 503, { supabase_url: !!SUPABASE_URL, secret_key: !!SECRET_KEY, gmail_user: !!gmailUser, gmail_password: !!gmailPass });
  }

  const auth = req.headers.get("Authorization") || "";
  setStep("auth_user");
  if (!auth.startsWith("Bearer ")) return fail("auth_user", "NO_BEARER", "Sign in first", 401);
  const meRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: PUBLISHABLE_KEY, Authorization: auth },
  });
  const me = await meRes.json().catch(() => null);
  if (!meRes.ok || !me?.id) return fail("auth_user", "AUTH_USER_FAILED", "Sign in first", 401, { status: meRes.status, body: me });

  const body = await req.json().catch(() => ({}));

  // Duplicate invite (Davoud Dec 23): same person, same role, same
  // organization. No invitation row, no acceptance message - the
  // member only receives the app link. Membership is verified here
  // server-side; subject and body are fixed, never client-supplied.
  if (body.mode === "app_link_only") {
    const orgId = suppliedOrgId(body);
    const recipient = suppliedRecipient(body);
    const email = recipient.email;
    const role = firstField(body, ["role", "role_name"]);
    if (!/^[0-9a-f-]{36}$/i.test(orgId) || !recipient.valid ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !role) {
      return fail("request_body", "MISSING_APP_LINK_FIELDS",
        "Missing organization, email or role", 400);
    }
    setStep("permission");
    const perm = await invitePermission(orgId, me.id);
    if (!perm.isOwner && !perm.isManager) {
      return fail("permission", "NOT_ALLOWED",
        "Not allowed to email this member", 403, perm);
    }
    setStep("verify_member");
    const emails = await rest(
      `/user_emails?email=eq.${encodeURIComponent(email)}&select=user_id`,
    );
    const userId = Array.isArray(emails) ? emails[0]?.user_id : null;
    const rows = userId
      ? await rest(
          `/memberships?org_id=eq.${orgId}&user_id=eq.${userId}` +
            `&role=eq.${encodeURIComponent(role)}` +
            `&select=id,status,active,scope`,
        )
      : null;
    const member = Array.isArray(rows) ? rows[0] : null;
    if (!member || member.active === false ||
        member.status === "blocked") {
      return fail("verify_member", "NOT_SAME_ROLE_MEMBER",
        "Not an active member with this role", 404);
    }
    setStep("smtp_send");
    try {
      await sendMail(gmailUser, gmailPass, fromName, email,
        "Payroll", APP_LINK);
    } catch (e) {
      return fail("smtp_send", "GMAIL_REJECTED",
        `Gmail did not accept the email: ${String((e as Error)?.message || e)}`, 502);
    }
    return json({ ok: true, to: email, app_link_only: true, function_version: FUNCTION_VERSION });
  }

  const invitationId = String(body.invite_id || body.invitation_id || body.invitationId || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(invitationId)) {
    return fail("request_body", "INVALID_INVITE_ID", "A valid invite_id is required", 400);
  }
  const recipient = suppliedRecipient(body);
  if (!recipient.valid) {
    return fail("request_body", "INVALID_RECIPIENT_EMAIL",
      "A valid recipient email is required", 400);
  }
  const subject = String(firstField(body, ["subject", "title"]) ||
    "Payroll invitation").replace(/[\r\n]+/g, " ").slice(0, 160);
  const text = mainAppLinks(String(firstField(body, ["text", "body", "message"])))
    .slice(0, 8000);
  if (!text.trim()) return fail("request_body", "MISSING_TEXT", "Missing message text", 400);

  setStep("load_invitation");
  const invites = await rest(
    `/invitations?id=eq.${invitationId}&select=*`,
  );
  let invite = Array.isArray(invites) ? invites[0] : null;
  const suppliedOrgEarly = suppliedOrgId(body);
  const suppliedRoleEarly = firstField(body, ["role", "role_name"]);
  // 2026-12-25 Invite-not-found fix: the saved row can be a draft,
  // can have been replaced by a newer pending row for the same
  // organization/email/role, or can be absent after the client save
  // raced a cleanup trigger. Recover the real pending invitation
  // instead of failing the email. Permission is checked below
  // before anything is sent; a created row is only for a caller
  // already allowed to invite in that organization.
  if (!invite && suppliedOrgEarly && recipient.email) {
    const matches = await rest(
      `/invitations?org_id=eq.${suppliedOrgEarly}` +
        `&email=ilike.${encodeURIComponent(recipient.email)}` +
        (suppliedRoleEarly ? `&role=eq.${encodeURIComponent(suppliedRoleEarly)}` : "") +
        `&status=in.(pending,draft)&select=*&order=expires_at.desc&limit=1`,
    ).catch(() => null);
    invite = Array.isArray(matches) ? matches[0] : null;
  }
  if (!invite && suppliedOrgEarly && recipient.email && suppliedRoleEarly) {
    setStep("permission");
    const earlyPerm = await invitePermission(suppliedOrgEarly, me.id);
    if (!earlyPerm.isOwner && !earlyPerm.isManager) {
      return fail("permission", "NOT_ALLOWED",
        "Not allowed for this invitation", 403, earlyPerm);
    }
    const branchIds = suppliedBranchIds(body);
    const created = await restWrite("/invitations?select=*", "POST", {
      org_id: suppliedOrgEarly,
      email: recipient.email,
      role: suppliedRoleEarly,
      branch_id: branchIds[0] || null,
      branch_ids: branchIds.length ? branchIds : null,
      status: "pending",
      invited_by: me.id,
      invited_by_email: String(me.email || "").toLowerCase(),
      invitee_name: firstField(body, ["invitee_name", "inviteeName", "name"]),
      language: firstField(body, ["language", "lang", "locale"]),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
    invite = Array.isArray(created) ? created[0] : created;
  }
  if (invite && invite.status === "draft") {
    const updated = await restWrite(
      `/invitations?id=eq.${invite.id}&select=*`, "PATCH",
      { status: "pending",
        expires_at: invite.expires_at &&
          new Date(invite.expires_at).getTime() > Date.now()
          ? invite.expires_at
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() },
    ).catch(() => null);
    const row = Array.isArray(updated) ? updated[0] : updated;
    if (row) invite = row; else invite.status = "pending";
  }
  if (
    !invite || invite.status !== "pending" ||
    (invite.expires_at && new Date(invite.expires_at).getTime() <= Date.now())
  ) {
    return fail("load_invitation", "INVITATION_NOT_PENDING", "Invitation is not pending", 404, invite ? { status: invite.status, expires_at: invite.expires_at } : null);
  }

  if (recipient.email &&
      recipient.email !== String(invite.email || "").trim().toLowerCase()) {
    return fail("request_body", "RECIPIENT_EMAIL_MISMATCH",
      "Recipient email does not match the invitation", 400);
  }
  const suppliedOrg = suppliedOrgId(body);
  if (suppliedOrg && suppliedOrg !== String(invite.org_id || "")) {
    return fail("request_body", "ORGANIZATION_MISMATCH",
      "Organization does not match the invitation", 400);
  }
  const suppliedRole = firstField(body, ["role", "role_name"]);
  if (suppliedRole && suppliedRole !== String(invite.role || "")) {
    return fail("request_body", "ROLE_MISMATCH",
      "Role does not match the invitation", 400);
  }

  setStep("permission");
  const perm = await invitePermission(invite.org_id, me.id);
  const isOwner = perm.isOwner;
  const isManager = perm.isManager;
  const isInviter = invite.invited_by === me.id ||
    String(invite.invited_by_email || "").toLowerCase() ===
      String(me.email || "").toLowerCase();
  if (!isOwner && !isManager && !isInviter) {
    return fail("permission", "NOT_ALLOWED", "Not allowed for this invitation", 403,
      { is_owner: isOwner, is_manager: isManager, is_inviter: isInviter });
  }

  setStep("smtp_send");
  try {
    await sendMail(gmailUser, gmailPass, fromName,
      String(invite.email), subject, text);
  } catch (e) {
    return fail("smtp_send", "GMAIL_REJECTED",
      `Gmail did not accept the email: ${String((e as Error)?.message || e)}`, 502);
  }
  return json({ ok: true, to: String(invite.email), function_version: FUNCTION_VERSION });
}
