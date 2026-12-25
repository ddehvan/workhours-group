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
const expected = dev ? "3.12" : "5.02";

t("canonical version", (app.match(/WG_APP_VERSION = "([0-9.]+)"/) || [])[1] === expected);
const labels = [...app.matchAll(/"version": "[^"]*?([0-9]+\.[0-9]+)"/g)].map(m => m[1]);
t("all 14 localized labels match", labels.length === 14 && labels.every(v => v === expected));
t("index version matches", index.includes(expected));
t("cache bumped", sw.includes(dev ? "workhours-group-dev-v206" : "workhours-group-v336"));
t("forgot button on sign-in", auth.includes('id="supaForgot"') && auth.includes('t("forgotPassword")'));
t("forgot email form", auth.includes('id="supaResetSend"') && auth.includes('t("resetPasswordNote")'));
t("recovery new-password form", auth.includes('passwordField("resetPass"') &&
  auth.includes('passwordField("resetPass2"') && auth.includes('id="supaResetSave"'));
t("reset strings 14 languages",
  (auth.match(/"forgotPassword":/g) || []).length >= 14 &&
  (auth.match(/"resetLinkSent":/g) || []).length >= 14);
t("generic sent message", auth.includes('t("resetLinkSent").replace("{email}", email)'));
t("client recover endpoint", client.includes('"/auth/v1/recover"'));
t("client reset update endpoint", client.includes("resetPassword: function") &&
  client.includes('req("PUT", "/auth/v1/user", { password: newPassword })'));
t("capture detects recovery", client.includes('recovery: p.type === "recovery"') &&
  auth.includes("r.signedIn && r.recovery"));
t("periodic guard every 30s",
  auth.includes("setInterval(function () { checkAccountGuard(); checkAppVersion(); }, 30000)"));
t("guard checks focus/visibility/pageshow",
  auth.includes('addEventListener("visibilitychange"') &&
  auth.includes('addEventListener("focus", function(){ checkAccountGuard();') &&
  auth.includes('addEventListener("pageshow", function(){ checkAccountGuard();'));
t("recovery immediate account check", auth.includes("checkAccountGuard();\n    }"));
t("reset save checks blocked/deleted first",
  auth.includes("WGSupa.checkAccount().then(function (r)") &&
  auth.includes("enterBlockedAccount(); return;") &&
  !auth.includes('forceSignOut("blocked")'));
t("blocked stays signed in, no organizations",
  auth.includes("spaces = { owner: false, profile: profile || null, orgs: [], blocked: true }") &&
  auth.includes('if (accountBlocked || spaces.blocked)') &&
  auth.includes("selectedOrgId = \"\"; selectedSpace = \"\";"));
t("no whole-user deletion in client",
  !client.includes("deleteMyInvitee") &&
  !client.includes("delete_my_invitee"));
const mig = fs.readFileSync(path.join(root, "supabase/no-user-delete.sql"), "utf8");
t("no-user-delete migration drops whole-user RPCs",
  mig.includes("drop function if exists public.delete_my_invitee(uuid)") &&
  mig.includes("drop function if exists public.delete_user_account(uuid)"));
t("blocked/deleted messages", auth.includes('"blockedLoginMsg"') &&
  auth.includes('"deletedLoginMsg"'));
t("deleted sub-claim detected",
  client.includes("user from sub claim in jwt does not exist"));
t("session-not-found detected", client.includes("session_not_found"));

function loadClient(store, fetchImpl) {
  global.WGSupabaseConfig = { url: "https://example.supabase.co", publishableKey: "pub" };
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  Object.defineProperty(global, "navigator", { value: {}, configurable: true });
  global.location = { protocol: "https:", origin: "https://ddehvan.github.io",
    pathname: dev ? "/workhours-group-dev/" : "/workhours-group/", hash: "", search: "" };
  global.history = { replaceState: () => {} };
  global.fetch = fetchImpl;
  delete require.cache[require.resolve("../supabase-client.js")];
  return require("../supabase-client.js");
}
const resp = (ok, status, data) => Promise.resolve({
  ok, status, text: () => Promise.resolve(data == null ? "" : JSON.stringify(data))
});
const sess = () => JSON.stringify({
  access_token: "a", refresh_token: "r", expires_at: Date.now() + 3600000,
  user: { id: "u1", email: "a@example.com" }
});

(async () => {
  {
    let seen = null;
    const api = loadClient({}, (url, opts) => {
      seen = { url, opts }; return resp(true, 200, {});
    });
    await api.requestPasswordReset("a@example.com");
    t("recover request email + redirect",
      seen.url.includes("/auth/v1/recover?redirect_to=") &&
      JSON.parse(seen.opts.body).email === "a@example.com");
  }
  {
    const store = {};
    const api = loadClient(store, url =>
      url.includes("/auth/v1/user")
        ? resp(true, 200, { id: "u1", email: "a@example.com" })
        : resp(true, 200, {}));
    global.location.hash = "#access_token=tok&refresh_token=ref&expires_in=3600&type=recovery";
    const r = await api.captureRedirect();
    t("recovery link captured", r.signedIn === true && r.recovery === true);
    let seen = null;
    global.fetch = (url, opts) => { seen = { url, opts }; return resp(true, 200, { id: "u1" }); };
    await api.resetPassword("NewPass1!");
    t("reset password request", seen.url.endsWith("/auth/v1/user") &&
      seen.opts.method === "PUT" &&
      JSON.parse(seen.opts.body).password === "NewPass1!");
    global.location.hash = "";
  }
  {
    const store = { [KEY]: sess() };
    const api = loadClient(store, url =>
      url.includes("/auth/v1/user") ? resp(true, 200, { id: "u1" }) : resp(true, 200, true));
    const r = await api.checkAccount();
    t("blocked account detected", r.blocked === true && !r.deleted);
  }
  {
    const store = { [KEY]: sess() };
    const api = loadClient(store, () => resp(false, 403, {
      error_code: "user_not_found",
      message: "User from sub claim in JWT does not exist"
    }));
    const r = await api.checkAccount();
    t("deleted account detected and session cleared",
      r.deleted === true && !store[KEY] && api.user() === null);
  }
  {
    const store = { [KEY]: sess() };
    const api = loadClient(store, () => Promise.reject(new Error("Failed to fetch")));
    let threw = false;
    try { await api.checkAccount(); } catch (e) { threw = true; }
    t("network error does not sign out", threw && !!store[KEY]);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
