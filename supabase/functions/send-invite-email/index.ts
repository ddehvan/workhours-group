// Payroll invitation email sender.
// Deploy in Supabase Dashboard > Edge Functions as: send-invite-email
// Secrets (Edge Functions > Secrets), never in the app or in chat:
//   GMAIL_USER          payroll.elda.register@gmail.com
//   GMAIL_APP_PASSWORD  the 16-character Google App Password (no spaces)
//   MAIL_FROM_NAME      Payroll   (optional)
//
// The recipient always comes from the pending invitation row in the
// database, never from the request body. The platform owner (Davoud)
// or an active member whose role may invite in the invitation's organization
// (ورژن 2.40: defined by the organization manager in Settings) can trigger
// a send; assistant_manager/deputy and employees cannot.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function fail(step: string, code: string, message: string, status: number, details?: unknown): Response {
  console.error(JSON.stringify({ step, code, message, status, details: details ?? null }));
  return json({ error: message, code, step, details: details ?? null }, status);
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

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)
  );
}

Deno.serve(async (req: Request) => {
  let step = "start";
  try { return await handle(req, (v: string) => { step = v; }); }
  catch (e) { return fail(step, "SEND_INVITE_UNHANDLED", String((e as Error)?.message || e), 500, (e as { data?: unknown })?.data ?? null); }
});
async function handle(req: Request, setStep: (v: string) => void): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const gmailUser = (Deno.env.get("GMAIL_USER") || "").trim();
  const gmailPass = (Deno.env.get("GMAIL_APP_PASSWORD") || "").replace(
    /\s+/g,
    "",
  );
  const fromName = Deno.env.get("MAIL_FROM_NAME") || "Payroll";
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
  const invitationId = String(body.invitation_id || body.invitationId || "");
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) {
    return fail("request_body", "MISSING_INVITATION", "Missing invitation", 400);
  }
  const subject = String(body.subject || "Payroll invitation")
    .replace(/[\r\n]+/g, " ")
    .slice(0, 160);
  const text = String(body.text || "").slice(0, 8000);
  if (!text.trim()) return fail("request_body", "MISSING_TEXT", "Missing message text", 400);

  setStep("load_invitation");
  const invites = await rest(
    `/invitations?id=eq.${invitationId}&select=*`,
  );
  const invite = Array.isArray(invites) ? invites[0] : null;
  if (
    !invite || invite.status !== "pending" ||
    (invite.expires_at && new Date(invite.expires_at).getTime() <= Date.now())
  ) {
    return fail("load_invitation", "INVITATION_NOT_PENDING", "Invitation is not pending", 404, invite ? { status: invite.status, expires_at: invite.expires_at } : null);
  }

  setStep("permission");
  const profiles = await rest(
    `/profiles?id=eq.${me.id}&select=platform_owner,display_name`,
  );
  const isOwner = !!(profiles?.[0]?.platform_owner);
  let isManager = false;
  if (!isOwner) {
    const memberships = await rest(
      `/memberships?org_id=eq.${invite.org_id}&user_id=eq.${me.id}` +
        `&select=role,status,active,perms`,
    );
    const m = Array.isArray(memberships) ? memberships[0] : null;
    // ورژن 2.40: مدیر مجموعه تعریف می‌کند چه نقش‌هایی امکان دعوت دارند
    // (per-user settings; default مدیر فروش on).
    let roleMayInvite = !!m && m.role === "manager";
    // ورژن 2.43: per-person exception beats the role default.
    if (m && !roleMayInvite &&
        typeof m.perms?.can_invite === "boolean") {
      roleMayInvite = m.perms.can_invite;
    } else if (m && !roleMayInvite) {
      // ورژن 2.51: settings are per user. The مدیر مجموعه's own
      // user_settings copy is the policy for his members; legacy
      // organizations.payroll_rules is only the pre-SQL fallback.
      const managers = await rest(
        `/memberships?org_id=eq.${invite.org_id}&role=eq.manager` +
          `&active=eq.true&select=user_id`,
      );
      let saved: Record<string, unknown> = {};
      const managerId = managers?.[0]?.user_id;
      if (managerId) {
        const rows = await rest(
          `/user_settings?org_id=eq.${invite.org_id}` +
            `&user_id=eq.${managerId}&select=settings`,
        ).catch(() => null);
        saved = rows?.[0]?.settings?.inviteRoles || {};
      }
      if (!Object.keys(saved).length) {
        const orgs = await rest(
          `/organizations?id=eq.${invite.org_id}&select=payroll_rules`,
        );
        saved = orgs?.[0]?.payroll_rules?.inviteRoles || {};
      }
      roleMayInvite = (m.role in saved)
        ? !!saved[m.role]
        : m.role === "sales_manager";
    }
    isManager = !!m && roleMayInvite &&
      m.status !== "blocked" && m.active !== false;
  }
  const isInviter = invite.invited_by === me.id ||
    String(invite.invited_by_email || "").toLowerCase() ===
      String(me.email || "").toLowerCase();
  if (!isOwner && !isManager && !isInviter) {
    return fail("permission", "NOT_ALLOWED", "Not allowed for this invitation", 403,
      { is_owner: isOwner, is_manager: isManager, is_inviter: isInviter });
  }

  setStep("smtp_send");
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
      to: String(invite.email),
      replyTo: gmailUser,
      subject,
      content: text,
      html:
        `<div dir="auto" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#12312b">` +
        text.split(/\n{2,}/).map((p) =>
          `<p>${esc(p).replace(/\n/g, "<br>")}</p>`
        ).join("") +
        `</div>`,
    });
  } catch (e) {
    return fail("smtp_send", "GMAIL_REJECTED",
      `Gmail did not accept the email: ${String((e as Error)?.message || e)}`, 502);
  } finally {
    // denomailer close() returns undefined, not a promise. Never call
    // .catch on it: that throws here and masks the send result as a 500.
    try { await client.close(); } catch { /* already closed */ }
  }
  return json({ ok: true, to: String(invite.email) });
});
