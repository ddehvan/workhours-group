"use strict";
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n); };

function loadClient(store, fetchImpl) {
  global.WGSupabaseConfig = { url: "https://example.supabase.co", publishableKey: "pub" };
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  global.fetch = fetchImpl;
  delete require.cache[require.resolve("../supabase-client.js")];
  return require("../supabase-client.js");
}
function resp(ok, status, data) {
  return Promise.resolve({ ok, status, text: () => Promise.resolve(JSON.stringify(data)) });
}
function session(expiresAt) {
  return JSON.stringify({ access_token: "old", refresh_token: "refresh-1",
    expires_at: expiresAt, user: { id: "u1", email: "a@example.com" } });
}

(async () => {
  // 1) Expiring session refreshes before the API call.
  {
    const store = { "wg-supa-session": session(Date.now() + 1000) };
    const calls = [];
    const api = loadClient(store, (url, opts) => {
      calls.push([url, opts.headers.Authorization]);
      if (url.includes("grant_type=refresh_token"))
        return resp(true, 200, { access_token: "new", refresh_token: "refresh-2", expires_in: 3600 });
      return resp(true, 200, [{ id: "org1" }]);
    });
    const rows = await api.myOrganizations();
    t("refresh before expiring API call", calls[0][0].includes("grant_type=refresh_token"));
    t("API call uses refreshed token", calls[1][1] === "Bearer new" && rows.length === 0 || calls[1][1] === "Bearer new");
    t("refreshed session stored", JSON.parse(store["wg-supa-session"]).access_token === "new");
  }
  // 2) 401 / JWT expired refreshes once and retries.
  {
    const store = { "wg-supa-session": session(Date.now() + 3600000) };
    let apiCalls = 0, refreshCalls = 0;
    const api = loadClient(store, (url) => {
      if (url.includes("grant_type=refresh_token")) {
        refreshCalls++;
        return resp(true, 200, { access_token: "new2", refresh_token: "refresh-2", expires_in: 3600 });
      }
      apiCalls++;
      if (apiCalls === 1) return resp(false, 401, { code: "PGRST303", message: "JWT expired" });
      return resp(true, 200, []);
    });
    await api.branches("123e4567-e89b-42d3-a456-426614174000");
    t("401 refreshes once and retries", apiCalls === 2 && refreshCalls === 1);
  }
  // 3) Refresh failure clears session and raises friendly-code error.
  {
    const store = { "wg-supa-session": session(Date.now() - 1000) };
    const api = loadClient(store, () => resp(false, 400, { message: "Invalid Refresh Token" }));
    let err = null;
    try { await api.branches("123e4567-e89b-42d3-a456-426614174000"); } catch (e) { err = e; }
    t("refresh failure is SESSION_EXPIRED", !!(err && err.sessionExpired && err.code === "SESSION_EXPIRED"));
    t("refresh failure clears session", !("wg-supa-session" in store) && api.user() === null);
    t("no raw JWT text in error", !!err && !/jwt/i.test(err.message));
  }
  // 4) myOrganizations: own memberships only, deduped by org.
  // Regression Dec 20 2026: owner RLS returned both accounts' Berre
  // memberships, so Berre showed twice (assistant_manager + manager).
  {
    const store = { "wg-supa-session": session(Date.now() + 3600000) };
    let seenUrl = "";
    const api = loadClient(store, (url) => {
      seenUrl = url;
      return resp(true, 200, [
        { org_id: "berre", user_id: "other", role: "manager",
          organizations: { id: "berre", name: "Berre Furniture" } },
        { org_id: "berre", user_id: "u1", role: "assistant_manager",
          organizations: { id: "berre", name: "Berre Furniture" } },
        { org_id: "wooddale", user_id: "u1", role: "manager",
          organizations: { id: "wooddale", name: "Wood Dale Furniture" } }
      ]);
    });
    const orgs = await api.myOrganizations();
    t("myOrganizations filters by own user_id", seenUrl.includes("user_id=eq.u1"));
    t("duplicate org deduped", orgs.length === 2 &&
      orgs.filter(o => o.id === "berre").length === 1);
    t("own role wins in dedupe",
      orgs.find(o => o.id === "berre").myRole === "assistant_manager");
    t("other org kept", orgs.some(o => o.id === "wooddale" && o.myRole === "manager"));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
