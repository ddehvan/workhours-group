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

t("canonical version", (app.match(/WG_APP_VERSION = "([0-9.]+)"/) || [])[1] === expected);
const labels = [...app.matchAll(/"version": "[^"]*?([0-9]+\.[0-9]+)"/g)].map(m => m[1]);
t("all 14 localized labels match", labels.length === 14 && labels.every(v => v === expected));
t("index version matches", index.includes(expected));
t("cache bumped", sw.includes(dev ? "workhours-group-dev-v236" : "workhours-group-v366"));
t("forgot button on sign-in", auth.includes('id="supaForgot"') && auth.includes('t("forgotPassword")'));
t("forgot email form", auth.includes('id="supaResetSend"') && auth.includes('t("resetPasswordNote")'));
t("recovery new-password form", auth.includes('passwordField("resetPass"') &&
  auth.includes('passwordField("resetPass2"') && auth.includes('id="supaResetSave"'));
t("reset strings 14 languages",
  (auth.match(/"forgotPassword":/g) || []).length >= 14 &&
  (auth.match(/"resetLinkSent":/g) || []).length >= 14);
t("generic sent message", auth.includes('t("resetLinkSent").replace("{email}", email)'));
t("previous password kept message 14 languages",
  (auth.match(/"passwordKeptDone":/g) || []).length === 14 &&
  auth.includes("این همان رمز قبلی است و همچنان معتبر است"));
t("same password is not misread as weak",
  auth.indexOf('same_password|new password should be different') >= 0 &&
  auth.indexOf('same_password|new password should be different') <
    auth.indexOf('weak_password|password.*(weak'));
t("recovery keeps current password as success",
  auth.includes('if (isSamePasswordError(e)) return true;') &&
  auth.includes('keptPrevious ? "passwordKeptDone" : "passwordResetDone"'));
t("weak previous password verified with server",
  auth.includes('WGSupa.verifyPassword(email, nw)') &&
  client.includes('verifyPassword: function'));
t("different weak password still rejected",
  auth.includes('var weak = new Error("weak_password")'));
t("client recover endpoint", client.includes('"/auth/v1/recover"'));
t("client reset update endpoint", client.includes("resetPassword: function") &&
  client.includes('req("PUT", "/auth/v1/user", { password: newPassword })'));
t("capture detects recovery", client.includes('recovery: p.type === "recovery"') &&
  auth.includes("r.signedIn && r.recovery"));
t("periodic guard every 30s",
  auth.includes("setInterval(function () {") && auth.includes("checkAccountGuard(); checkAppVersion();") && auth.includes("}, 30000);"));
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
    const beforeVerify = store[KEY];
    global.fetch = (url, opts) => {
      seen = { url, opts };
      return resp(true, 200, { access_token: "verify-token", user: { id: "u1" } });
    };
    t("verify previous password succeeds",
      await api.verifyPassword("a@example.com", "oldpass") === true &&
      seen.url.includes("/auth/v1/token?grant_type=password") &&
      JSON.parse(seen.opts.body).password === "oldpass");
    t("verify does not replace recovery session", store[KEY] === beforeVerify);
    global.fetch = () => resp(false, 400, {
      error_code: "invalid_credentials", message: "Invalid login credentials"
    });
    let verifyRejected = false;
    try { await api.verifyPassword("a@example.com", "wrong"); }
    catch (e) { verifyRejected = e.data && e.data.error_code === "invalid_credentials"; }
    t("verify rejects a different password", verifyRejected);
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
