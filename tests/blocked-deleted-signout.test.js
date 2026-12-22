"use strict";
/* ورژن 3.14: «اگر کاربری بلاک یا حذف شود باید از پرتال خارج شود» */
const fs = require("fs");
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n); };
const auth = fs.readFileSync("auth.js", "utf8");
const client = fs.readFileSync("supabase-client.js", "utf8");
t("version 2.68", fs.readFileSync("index.html", "utf8").includes("Version 3.69"));
t("cache v107", fs.readFileSync("sw.js", "utf8").includes("workhours-group-v208"));
t("poll every 30s", auth.includes("setInterval(function () { checkAccountGuard(); checkAppVersion(); }, 30000)"));
t("check on visibility", auth.includes('addEventListener("visibilitychange"'));
t("check on focus", auth.includes('addEventListener("focus", function(){ checkAccountGuard();'));
t("check on pageshow", auth.includes('addEventListener("pageshow", function(){ checkAccountGuard(); checkAppVersion(); })'));
t("load check via checkAccount", auth.includes("WGSupa.checkAccount()"));
t("force sign out blocked msg", auth.includes('"blockedLoginMsg"'));
t("force sign out deleted msg", auth.includes('"deletedLoginMsg"'));
t("deleted msg 14 languages", (auth.match(/deletedLoginMsg:/g) || []).length === 14);
t("blocked msg 14 languages", (auth.match(/blockedLoginMsg:/g) || []).length === 14);
t("client checkAccount exists", client.includes("checkAccount: function"));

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
const resp = (ok, status, data) =>
  Promise.resolve({ ok, status, text: () => Promise.resolve(JSON.stringify(data)) });
const sess = () => JSON.stringify({ access_token: "tok", refresh_token: "ref",
  expires_at: Date.now() + 3600000, user: { id: "u1", email: "a@example.com" } });

(async () => {
  // Healthy, not blocked
  {
    const store = { "wg-supa-session": sess() };
    const api = loadClient(store, url =>
      url.includes("/auth/v1/user") ? resp(true, 200, { id: "u1" }) : resp(true, 200, false));
    const r = await api.checkAccount();
    t("healthy stays signed in", r.signedIn === true && !r.blocked && !r.deleted);
  }
  // Blocked while signed in
  {
    const store = { "wg-supa-session": sess() };
    const api = loadClient(store, url =>
      url.includes("/auth/v1/user") ? resp(true, 200, { id: "u1" }) : resp(true, 200, true));
    const r = await api.checkAccount();
    t("blocked detected", r.blocked === true);
  }
  // Deleted while signed in: /auth/v1/user 401, refresh also fails
  {
    const store = { "wg-supa-session": sess() };
    const api = loadClient(store, url =>
      url.includes("grant_type=refresh_token")
        ? resp(false, 400, { message: "Invalid Refresh Token" })
        : resp(false, 401, { code: "user_not_found", message: "User not found" }));
    const r = await api.checkAccount();
    t("deleted detected", r.deleted === true);
    t("deleted clears session", !("wg-supa-session" in store) && api.user() === null);
  }
  // Network error must not sign out
  {
    const store = { "wg-supa-session": sess() };
    const api = loadClient(store, () => Promise.reject(new Error("Failed to fetch")));
    let threw = false;
    try { await api.checkAccount(); } catch (e) { threw = true; }
    t("network error rejects, session kept", threw && "wg-supa-session" in store);
  }
  // Server write refused when blocked while signed in
  {
    const store = { "wg-supa-session": sess() };
    let wrote = false;
    global.window = { dispatchEvent: () => true };
    global.CustomEvent = class { constructor(type) { this.type = type; } };
    const api = loadClient(store, (url, opts) => {
      if (url.includes("/auth/v1/user")) return resp(true, 200, { id: "u1" });
      if (url.includes("my_blocked")) return resp(true, 200, true);
      wrote = true; return resp(true, 200, []);
    });
    let err = null;
    try { await api.request("POST", "/rest/v1/records", { x: 1 }); } catch (e) { err = e; }
    t("write refused when blocked", !!(err && err.accountBlocked) && !wrote);
  }
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
