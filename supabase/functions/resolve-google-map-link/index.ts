// Resolve a Google Maps short share link to coordinates.
// Deploy in Supabase Dashboard > Edge Functions as:
//   resolve-google-map-link
// Keep JWT verification ON. No secrets are needed.
// SSRF guard: only Google short-link hosts may be requested, every
// redirect target must stay on a Google Maps host, and only parsed
// lat/lng/address are returned (never the fetched page).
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
function validPoint(lat: unknown, lng: unknown) {
  const la = Number(lat), ln = Number(lng);
  return Number.isFinite(la) && Number.isFinite(ln) &&
      la >= -90 && la <= 90 && ln >= -180 && ln <= 180
    ? { lat: la, lng: ln }
    : null;
}
function pair(text: string) {
  const m = String(text || "").trim().match(
    /^(-?\d{1,2}(?:\.\d+)?)\s*(?:,|;|\s)\s*(-?\d{1,3}(?:\.\d+)?)$/,
  );
  return m ? validPoint(m[1], m[2]) : null;
}
function pointFromUrl(raw: string) {
  let decoded = raw;
  try { decoded = decodeURIComponent(raw); } catch { /* keep raw */ }
  let m = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/i);
  if (m) return validPoint(m[1], m[2]);
  m = decoded.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,|\/|$)/);
  if (m) return validPoint(m[1], m[2]);
  try {
    const u = new URL(raw);
    for (const name of ["q", "query", "ll", "center", "destination", "daddr"]) {
      const p = pair(u.searchParams.get(name) || "");
      if (p) return p;
    }
  } catch { /* invalid URL */ }
  return null;
}
function addressFromUrl(raw: string): string {
  try {
    const u = new URL(raw);
    const place = u.pathname.match(/\/maps\/place\/([^/]+)/);
    if (place) return decodeURIComponent(place[1]).replace(/\+/g, " ").trim();
    const q = String(u.searchParams.get("q") ||
      u.searchParams.get("query") || "").trim();
    return pair(q) ? "" : q;
  } catch {
    return "";
  }
}
function isShortHost(host: string): boolean {
  return host === "maps.app.goo.gl" || host === "goo.gl";
}
function isGoogleMapsHost(host: string): boolean {
  return isShortHost(host) || host === "maps.google.com" ||
    host === "www.google.com" || host === "google.com" ||
    /^www\.google\.[a-z.]+$/.test(host) ||
    /^google\.[a-z.]+$/.test(host);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: { url?: unknown };
  try { body = await req.json(); } catch {
    return json({ error: "invalid json" }, 400);
  }
  let current: URL;
  try { current = new URL(String(body.url || "")); } catch {
    return json({ error: "invalid url" }, 400);
  }
  if (current.protocol !== "https:" ||
    !isShortHost(current.hostname.toLowerCase())) {
    return json({ error: "only Google Maps short links are allowed" }, 400);
  }
  for (let hop = 0; hop < 6; hop++) {
    const point = pointFromUrl(current.toString());
    if (point && hop > 0) {
      return json({ ...point, address: addressFromUrl(current.toString()) });
    }
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "Payroll link resolver" },
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return json({ error: "short link could not be opened" }, 502);
    }
    const location = res.headers.get("location") || "";
    // Drain/cancel the body; page content is never returned or scraped.
    try { await res.body?.cancel(); } catch { /* already closed */ }
    if (!location) {
      const finalPoint = pointFromUrl(res.url || current.toString());
      if (finalPoint) {
        return json({
          ...finalPoint,
          address: addressFromUrl(res.url || current.toString()),
        });
      }
      const address = addressFromUrl(res.url || current.toString());
      if (address) return json({ address });
      return json({ error: "no coordinates in short link" }, 422);
    }
    let next: URL;
    try { next = new URL(location, current); } catch {
      return json({ error: "invalid redirect" }, 502);
    }
    if (next.protocol !== "https:" ||
      !isGoogleMapsHost(next.hostname.toLowerCase())) {
      return json({ error: "redirect left Google Maps" }, 400);
    }
    current = next;
  }
  const point = pointFromUrl(current.toString());
  if (point) return json({ ...point, address: addressFromUrl(current.toString()) });
  const address = addressFromUrl(current.toString());
  if (address) return json({ address });
  return json({ error: "too many redirects" }, 422);
});
