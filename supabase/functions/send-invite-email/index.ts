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
  if (!res.ok) throw new Error(`Database read failed (${res.status})`);
  return data;
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const gmailUser = (Deno.env.get("GMAIL_USER") || "").trim();
  const gmailPass = (Deno.env.get("GMAIL_APP_PASSWORD") || "").replace(
    /\s+/g,
    "",
  );
  const fromName = Deno.env.get("MAIL_FROM_NAME") || "Payroll";
  if (!SUPABASE_URL || !SECRET_KEY || !gmailUser || !gmailPass) {
    return json({ error: "Email sender is not set up yet" }, 503);
  }

  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sign in first" }, 401);
  const meRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: PUBLISHABLE_KEY, Authorization: auth },
  });
  const me = await meRes.json().catch(() => null);
  if (!meRes.ok || !me?.id) return json({ error: "Sign in first" }, 401);

  const body = await req.json().catch(() => ({}));
  const invitationId = String(body.invitation_id || body.invitationId || "");
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) {
    return json({ error: "Missing invitation" }, 400);
  }
  const subject = String(body.subject || "Payroll invitation")
    .replace(/[\r\n]+/g, " ")
    .slice(0, 160);
  const text = String(body.text || "").slice(0, 8000);
  if (!text.trim()) return json({ error: "Missing message text" }, 400);

  const invites = await rest(
    `/invitations?id=eq.${invitationId}&select=*`,
  );
  const invite = Array.isArray(invites) ? invites[0] : null;
  if (
    !invite || invite.status !== "pending" ||
    new Date(invite.expires_at).getTime() <= Date.now()
  ) {
    return json({ error: "Invitation is not pending" }, 404);
  }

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
  if (!isOwner && !isManager) {
    return json({ error: "Not allowed for this invitation" }, 403);
  }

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
    return json(
      { error: `Gmail did not accept the email: ${String(e?.message || e)}` },
      502,
    );
  } finally {
    // denomailer close() returns undefined, not a promise. Never call
    // .catch on it: that throws here and masks the send result as a 500.
    try { await client.close(); } catch { /* already closed */ }
  }
  return json({ ok: true, to: String(invite.email) });
});
