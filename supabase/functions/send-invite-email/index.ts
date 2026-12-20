// Payroll invitation email sender via Brevo (free plan).
// Deploy in Supabase Dashboard > Edge Functions as: send-invite-email
// Secrets (Edge Functions > Secrets), never in the app or in chat:
//   BREVO_API_KEY    API key from Brevo > Settings > SMTP & API
//   MAIL_FROM_EMAIL  a verified sender address in Brevo
//   MAIL_FROM_NAME   Davoud Dehvan   (optional)
//
// The recipient always comes from the pending invitation row in the
// database, never from the request body. Only the platform owner
// (Davoud) can trigger a send, and only for invitations he created
// himself (invited_by = him). Organization managers cannot.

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

  const brevoKey = (Deno.env.get("BREVO_API_KEY") || "").trim();
  const fromEmail = (Deno.env.get("MAIL_FROM_EMAIL") || "").trim();
  const fromName = Deno.env.get("MAIL_FROM_NAME") || "Davoud Dehvan";
  if (!SUPABASE_URL || !SECRET_KEY || !brevoKey || !fromEmail) {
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
  const invitationId = String(body.invitation_id || "");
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
  if (!isOwner || invite.invited_by !== me.id) {
    return json({ error: "Not allowed for this invitation" }, 403);
  }

  const html =
    `<div dir="auto" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#12312b">` +
    text.split(/\n{2,}/).map((p) =>
      `<p>${esc(p).replace(/\n/g, "<br>")}</p>`
    ).join("") +
    `</div>`;

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoKey,
      "accept": "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: String(invite.email) }],
      replyTo: { name: fromName, email: fromEmail },
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data?.message || data?.code || res.status;
    return json({ error: `Brevo did not accept the email: ${detail}` }, 502);
  }
  return json({ ok: true, to: String(invite.email) });
});
