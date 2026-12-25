"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n); };
const root = path.join(__dirname, "..");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const dev = client.includes("wg-dev-supa-session");
const KEY = dev ? "wg-dev-supa-session" : "wg-supa-session";

function loadClient(store, fetchImpl, opts) {
  opts = opts || {};
  global.WGSupabaseConfig = { url: "https://example.supabase.co", publishableKey: "pub" };
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { if (opts.writeFails) throw new Error("QuotaExceededError"); store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  Object.defineProperty(global, "navigator", { value: opts.navigator || {}, configurable: true });
  global.fetch = fetchImpl;
  delete require.cache[require.resolve("../supabase-client.js")];
  return require("../supabase-client.js");
}
const resp = (ok, status, data) => Promise.resolve({
  ok, status, text: () => Promise.resolve(JSON.stringify(data))
});
const oldSession = () => JSON.stringify({
  access_token: "old", refresh_token: "refresh-1",
  expires_at: Date.now() - 1000, user: { id: "u1", email: "a@example.com" }
});

(async () => {
  t("persistent storage requested", client.includes("navigator.storage.persist"));
  t("refresh rotation serialized", client.includes("navigator.locks.request"));
  t("deferred refresh is network message", auth.includes("sessionRefreshDeferred"));

  // Transient iOS wake-up failure must preserve the login for retry.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => Promise.reject(new Error("Load failed")));
    let err = null;
    try { await api.refresh(); } catch (e) { err = e; }
    t("network refresh deferred", !!(err && err.sessionRefreshDeferred));
    t("network refresh keeps session", !!store[KEY] && api.user().id === "u1");
  }
  // Supabase 5xx likewise.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => resp(false, 503, { message: "unavailable" }));
    let err = null;
    try { await api.refresh(); } catch (e) { err = e; }
    t("5xx refresh keeps session", !!(err && err.sessionRefreshDeferred && store[KEY]));
  }
  // Definitive invalid refresh token still signs out.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => resp(false, 400,
      { code: "invalid_grant", message: "Invalid Refresh Token" }));
    let err = null;
    try { await api.refresh(); } catch (e) { err = e; }
    t("invalid refresh signs out", !!(err && err.sessionExpired && !store[KEY] && !api.user()));
  }
  // Full iPhone storage: rotated session stays alive in memory.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => resp(true, 200, {
      access_token: "new", refresh_token: "refresh-2", expires_in: 3600,
      user: { id: "u1", email: "a@example.com" }
    }), { writeFails: true });
    await api.refresh();
    t("storage-full refresh keeps live session", api.session().access_token === "new" &&
      api.session().refresh_token === "refresh-2" && api.user().id === "u1");
  }
  // Another window rotated first: adopt its stored session.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => {
      store[KEY] = JSON.stringify({ access_token: "other-new",
        refresh_token: "refresh-other", expires_at: Date.now() + 3600000,
        user: { id: "u1", email: "a@example.com" } });
      return resp(false, 400, { code: "invalid_grant",
        message: "Invalid Refresh Token: Already Used" });
    });
    const s = await api.refresh();
    t("cross-window rotation adopted", s.access_token === "other-new" && !!store[KEY]);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
