"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n); };
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const dev = client.includes("wg-dev-supa-session");
const KEY = dev ? "wg-dev-supa-session" : "wg-supa-session";
const expected = dev ? "3.42" : "5.32";

const canonical = (app.match(/WG_APP_VERSION = "([0-9.]+)"/) || [])[1];
t("canonical version", canonical === expected);
const labels = [...app.matchAll(/"version": "[^"]*?([0-9]+\.[0-9]+)"/g)].map(m => m[1]);
t("all 14 localized labels match canonical",
  labels.length === 14 && labels.every(v => v === expected));
t("index version matches", index.includes(expected));
t("cache bumped", sw.includes(dev ? "workhours-group-dev-v236" : "workhours-group-v366"));
t("version check uses canonical and newer-only",
  auth.includes("WG_APP_VERSION") && auth.includes("versionIsNewer(m[1], currentAppVersion())"));
t("signed-in loading is wallet, failure is small inline retry only",
  !auth.includes('id="serverCheckCard"') && auth.includes("walletLoading") &&
  auth.includes("serverRetryInline") && auth.includes('id="retryLoadBtn"'));
t("server failure retries indefinitely in background, no cap",
  auth.includes("function scheduleServerRetry()") &&
  !auth.includes("serverRetryAttempt >= 5") &&
  auth.includes("[2000, 5000, 10000, 20000, 30000, 60000]") &&
  auth.includes("checkServerAndLoad({background:true})") &&
  auth.includes("serverCheckBusy"));
t("signed-in startup skips slow health/tables gates",
  auth.includes("Signed-in startup goes straight to the real data load") &&
  auth.indexOf("WGSupa.user() && !passwordRecovery") < auth.indexOf("WGSupa.health()"));
t("initial failure keeps signed-in shell, never blank",
  auth.includes('id="serverRetryShell"') && auth.includes("retrySignOutBtn") &&
  auth.includes("serverRetryHtml()"));
t("existing/newly loaded content preserved on failure",
  auth.includes("!hadSpaces && !spaces") &&
  auth.includes("retryBanner") &&
  !auth.includes("spaces = null; serverCheckFailed = true"));
t("return from background resumes retry",
  auth.includes("function resumeServerRetry()") &&
  auth.includes('addEventListener("pageshow"') &&
  auth.includes("resumeServerRetry(); }") &&
  auth.includes('addEventListener("online", resumeServerRetry)'));
t("version check cannot reload into failed startup",
  auth.includes("serverCheckFailed || (WGSupa.user() && !spaces)") &&
  index.includes("wg-sw-reload"));
t("standalone PWA launch cannot hang on SW fetch",
  sw.includes("SW_FETCH_TIMEOUT") && sw.includes("fetchWithTimeout(e.request, 4000)") &&
  sw.includes("c.add(path).catch") && index.includes('addEventListener("pageshow"'));
t("slow health/refresh get longer timeouts",
  client.includes("30000") && client.includes("6000"));
t("logout is local scope only", client.includes("/auth/v1/logout?scope=local"));
t("refresh lock wait is bounded", client.includes("lockCtrl.abort()") && client.includes("6000"));

function loadClient(store, fetchImpl) {
  global.WGSupabaseConfig = { url: "https://example.supabase.co", publishableKey: "pub" };
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  Object.defineProperty(global, "navigator", { value: {}, configurable: true });
  global.fetch = fetchImpl;
  delete require.cache[require.resolve("../supabase-client.js")];
  return require("../supabase-client.js");
}
const resp = (ok, status, data) => Promise.resolve({
  ok, status, text: () => Promise.resolve(JSON.stringify(data))
});
const oldSession = () => JSON.stringify({
  access_token: "old", refresh_token: "old-refresh",
  expires_at: Date.now() - 1000, user: { id: "u1", email: "a@example.com" }
});

(async () => {
  // Another context saves its rotated session shortly after our
  // already-used-token failure: adopt it instead of logging out.
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => {
      setTimeout(() => {
        store[KEY] = JSON.stringify({
          access_token: "rotated", refresh_token: "rotated-refresh",
          expires_at: Date.now() + 3600000,
          user: { id: "u1", email: "a@example.com" }
        });
      }, 100);
      return resp(false, 400, { code: "invalid_grant",
        message: "Invalid Refresh Token: Already Used" });
    });
    const s = await api.refresh();
    t("delayed cross-context rotation adopted",
      s.access_token === "rotated" && api.user().id === "u1");
  }
  // Sign-out asks Supabase for local scope, preserving the other app.
  {
    const store = { [KEY]: oldSession() };
    let seen = "";
    const api = loadClient(store, url => { seen = url; return resp(true, 204, null); });
    await api.signOut();
    t("sign-out request is local", seen.includes("/auth/v1/logout?scope=local"));
    t("local session cleared", !store[KEY] && !api.user());
  }
  // Simulated iPhone startup failures: offline, 500 and slow health
  // must reject as transient errors and preserve the stored session.
  for (const [name, impl] of [
    ["offline", () => Promise.reject(new TypeError("Load failed"))],
    ["500", () => resp(false, 500, { message: "server error" })],
    ["slow", () => new Promise(r => setTimeout(() =>
      r({ ok: true, status: 200, text: () => Promise.resolve("{}") }), 50))]
  ]) {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, impl);
    let outcome = "ok";
    try { await api.health(); } catch (e) { outcome = e.message || "error"; }
    t("simulated " + name + " health handled", name === "slow" ? outcome === "ok" : outcome !== "ok");
    t("simulated " + name + " keeps session", !!store[KEY] && !!api.user());
  }
  {
    const store = { [KEY]: oldSession() };
    const api = loadClient(store, () => Promise.reject(new TypeError("Load failed")));
    let deferred = false;
    try { await api.refresh(); } catch (e) { deferred = !!e.sessionRefreshDeferred; }
    t("offline refresh deferred, not logout", deferred && !!store[KEY] && !!api.user());
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
