"use strict";
/* Supabase data layer for Work Hours Group (fetch only, no CDN).
   Auth: email sign up/in/out + session. Data: profiles, organizations,
   branches, memberships/employees, records/report against supabase/setup.sql.
   Until Davoud pastes setup.sql once, tablesReady() is false and the app
   stays signed out. Personal app v4.7 untouched. */
var WGSupa = (function () {
  var cfg = (typeof WGSupabaseConfig !== "undefined") ? WGSupabaseConfig : {};
  var KEY = "wg-supa-session";
  /* iOS session persistence: Safari/PWA storage can be unavailable or
     full (the iPhone in Dec 2026 also reported no camera storage).
     Keep the live session in memory if localStorage rejects the write;
     a failed write must never look like a logout. Also ask iOS for
     persistent storage so the refresh token is not evicted casually. */
  var memorySession = null, persistRequested = false;
  function requestPersistentStorage() {
    if (persistRequested) return;
    persistRequested = true;
    try {
      if (typeof navigator !== "undefined" && navigator.storage &&
          navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) {}
  }
  function storedSession() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); }
    catch (e) { return null; }
  }
  function session() {
    var s = storedSession();
    if (s && s.access_token) {
      /* A newer in-memory session wins when iOS storage was too full
         to persist its rotated refresh token. */
      if (memorySession && (memorySession.expires_at || 0) > (s.expires_at || 0))
        return memorySession;
      memorySession = s;
      return memorySession;
    }
    return memorySession;
  }
  function saveSession(s) {
    memorySession = s || null;
    try {
      if (s) { localStorage.setItem(KEY, JSON.stringify(s)); requestPersistentStorage(); }
      else localStorage.removeItem(KEY);
    } catch (e) { /* memorySession above keeps this app session alive */ }
  }
  function headers(auth, extra) {
    var h = { "apikey": cfg.publishableKey, "Content-Type": "application/json" };
    var s = session();
    h["Authorization"] = "Bearer " + (auth && s && s.access_token ? s.access_token : cfg.publishableKey);
    return Object.assign(h, extra || {});
  }
  function errorText(data, status) {
    var detail = data && (data.error || data.msg || data.message ||
      data.error_description || data.hint);
    if (detail && typeof detail === "object")
      detail = detail.message || detail.msg || detail.error_description || "";
    return detail || ("HTTP " + status);
  }
  function isAuthExpired(e) {
    if (!e) return false;
    var text = String((e.data && (e.data.code || e.data.message || e.data.msg || e.data.error_description)) || e.message || "");
    return e.status === 401 || /PGRST303|jwt expired|invalid jwt|token.*expired|expired.*token/i.test(text);
  }
  function sessionExpiredError() {
    var err = new Error("SESSION_EXPIRED");
    err.code = "SESSION_EXPIRED"; err.sessionExpired = true; err.status = 401;
    return err;
  }
  /* Davoud Dec 25: every time-consuming foreground operation shows
     coins dropping into the wallet. The 30-second account guard and
     silent session refresh are background work and stay invisible;
     the operation that follows them is tracked normally. */
  var loadingCount = 0, loadingTimer = null, loadingSettleTimer = null, loadingVisible = false;
  function emitLoading() {
    try {
      window.dispatchEvent(new CustomEvent("wg-loading",
        { detail: { active: loadingVisible } }));
    } catch (e) {}
  }
  function loadingStart(path) {
    var p = String(path || "");
    if (p.indexOf("grant_type=refresh_token") >= 0 ||
        p === "/auth/v1/user" ||
        p.indexOf("/rest/v1/rpc/my_blocked") === 0)
      return function () {};
    loadingCount++;
    if (loadingSettleTimer) { clearTimeout(loadingSettleTimer); loadingSettleTimer = null; }
    if (!loadingVisible && !loadingTimer) {
      loadingTimer = setTimeout(function () {
        loadingTimer = null;
        if (loadingCount > 0 && !loadingVisible) {
          loadingVisible = true; emitLoading();
        }
      }, 250);
    }
    var done = false;
    return function () {
      if (done) return; done = true;
      loadingCount = Math.max(0, loadingCount - 1);
      if (!loadingCount) {
        if (loadingTimer) { clearTimeout(loadingTimer); loadingTimer = null; }
        if (loadingVisible && !loadingSettleTimer) {
          loadingSettleTimer = setTimeout(function () {
            loadingSettleTimer = null;
            if (!loadingCount && loadingVisible) { loadingVisible = false; emitLoading(); }
          }, 160);
        }
      }
    };
  }
  function trackLoading(promise, path) {
    var done = loadingStart(path);
    return Promise.resolve(promise).then(function (value) {
      done(); return value;
    }, function (error) { done(); throw error; });
  }
  /* 5.62 queue fix (Davoud: «در صف دیتابیس گیر می‌کند»):
     loadOrgData fires ~17 parallel requests; repeated full
     reloads (focus load, seamless version refresh, main+DEV)
     saturate the browser per-host connection queue, so a user
     save fetch waits behind background reads and never reaches
     the server. Background reads are capped at 4 concurrent;
     user writes (incl. pay-period saves) bypass the queue. */
  var bgActive = 0, bgQueue = [];
  var BG_READ_RPCS = /\/rest\/v1\/rpc\/(pay_periods|pay_item_targets|org_members_below|invite_org_members|member_access_perms|member_photo_policies|member_location_policies|member_geofence_policies|financial_members|list_special_commissions|my_all_invitees|my_invitees|manual_clock_targets|report_people|effective_invite_message_settings)$/;
  function isBackgroundRead(method, path) {
    if (method === "GET" && path.indexOf("/rest/v1/") === 0) return true;
    return method === "POST" && BG_READ_RPCS.test(String(path || ""));
  }
  function rawReq(method, path, body, auth, extraHeaders) {
    if (!isBackgroundRead(method, path))
      return rawReqNow(method, path, body, auth, extraHeaders);
    return new Promise(function (resolve, reject) {
      var run = function () {
        bgActive++;
        var settled = false;
        var release = function () {
          if (settled) return; settled = true;
          bgActive--;
          var next = bgQueue.shift();
          if (next) next();
        };
        /* 5.63: a synchronous throw from rawReqNow/fetch used to
           leak the queue slot forever (bgActive never decremented),
           wedging every later background read. Always release. */
        try {
          rawReqNow(method, path, body, auth, extraHeaders)
            .then(resolve, reject)
            .then(release, release);
        } catch (e) { release(); reject(e); }
      };
      if (bgActive < 4) run(); else bgQueue.push(run);
    });
  }
  function rawReqNow(method, path, body, auth, extraHeaders) {
    /* 4.50: a stalled request used to leave delete buttons disabled
       forever (manualClockBusy never reset). Abort after 15s so the
       promise always settles and the UI can show an error. */
    var ctrl = typeof AbortController !== "undefined" ?
      new AbortController() : null;
    var timeoutMs = path === "/auth/v1/settings" ||
        path.indexOf("/rest/v1/profiles?select=id") === 0 ? 30000 :
        path.indexOf("grant_type=password") >= 0 ? 30000 :
        path.indexOf("grant_type=refresh_token") >= 0 ? 20000 : 15000;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;
    function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }
    return trackLoading(fetch(cfg.url + path, { method: method, headers: headers(auth !== false, extraHeaders),
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
      return r.text().then(function (txt) {
        clearTimer();
        var data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!r.ok) { var err = new Error(errorText(data, r.status));
          err.status = r.status; err.data = data; throw err; }
        return data;
      }, function (e) { clearTimer(); throw e; });
    }, function (e) {
      clearTimer();
      if (e && (e.name === "AbortError" || e.code === 20)) {
        var err = new Error("REQUEST_TIMEOUT");
        err.code = "REQUEST_TIMEOUT"; err.timeout = true; throw err;
      }
      throw e;
    }), path);
  }
  function storeAuth(data) {
    if (data && data.access_token) {
      var old = session();
      saveSession({ access_token: data.access_token,
        refresh_token: data.refresh_token || (old && old.refresh_token) || null,
        expires_at: data.expires_at ? data.expires_at * 1000 :
          Date.now() + (data.expires_in || 3600) * 1000,
        user: data.user || (old && old.user) || null });
    }
    return data;
  }
  var refreshPromise = null;
  var accountCheckCache = null, accountCheckPromise = null;
  /* 2.98: pay_settings SELECT is revoked; never select=* on these tables. */
  var MEMBERSHIP_COLS = "id,org_id,user_id,role,employee_code,scope,supervisor_id,perms,payroll_rules,photo_policy,location_policy,remote_punch,edit_unlocked,delete_unlocked,active,status,invited_by,invited_by_email";
  var INVITATION_COLS = "id,org_id,email,role,branch_id,branch_ids,status,expires_at,invited_by,invited_by_email,invitee_name,language,perms";
  function isDefinitiveRefreshFailure(e) {
    if (!e || e.timeout || !e.status || e.status >= 500 || e.status === 429)
      return false;
    var text = String((e.data && (e.data.code || e.data.error_code ||
      e.data.error || e.data.msg || e.data.message ||
      e.data.error_description)) || e.message || "");
    return /invalid_grant|invalid refresh token|refresh token.*(invalid|not found|already used|revoked)|token.*revoked/i.test(text);
  }
  function refreshOnce(attempt) {
    var s = session();
    if (!s || !s.refresh_token) return Promise.reject(sessionExpiredError());
    var usedToken = s.refresh_token;
    return rawReq("POST", "/auth/v1/token?grant_type=refresh_token",
      { refresh_token: usedToken }, false).then(storeAuth)
      .catch(function (e) {
        /* Another tab/window/app container may have rotated the
           refresh token first. Adopt its stored session instead of
           clearing a healthy login. The other context may save a
           moment after our request fails, so re-check briefly before
           treating an already-used token as a real sign-out. */
        function adopted() {
          var current = storedSession();
          if (!attempt && current && current.refresh_token &&
              current.refresh_token !== usedToken) {
            memorySession = current;
            if (current.access_token && current.expires_at > Date.now() + 60000)
              return current;
            return refreshOnce(1);
          }
          return null;
        }
        var adoptedNow = adopted();
        if (adoptedNow) return adoptedNow;
        /* iOS wake-up/network timeouts and Supabase 5xx are transient.
           Preserve the refresh token; the 30s/focus check will retry.
           Only a definitive invalid/revoked refresh token signs out. */
        if (isDefinitiveRefreshFailure(e)) {
          return new Promise(function (resolve) {
            setTimeout(resolve, 1200);
          }).then(function () {
            var adoptedLater = adopted();
            if (adoptedLater) return adoptedLater;
            /* Do not erase a newer session saved during the wait. */
            var current = storedSession();
            if (!current || current.refresh_token === usedToken)
              saveSession(null);
            throw sessionExpiredError();
          });
        }
        var err = new Error("SESSION_REFRESH_DEFERRED");
        err.code = "SESSION_REFRESH_DEFERRED";
        err.sessionRefreshDeferred = true;
        err.cause = e;
        throw err;
      });
  }
  function refreshSession(force) {
    if (refreshPromise) return refreshPromise;
    var run = function () {
      var s = session();
      if (!force && s && s.access_token && s.expires_at > Date.now() + 60000)
        return Promise.resolve(s);
      return refreshOnce(0);
    };
    /* Serialize refresh-token rotation across tabs/windows where Web
       Locks exist (modern Safari included); harmless fallback elsewhere. */
    try {
      if (typeof navigator !== "undefined" && navigator.locks &&
          navigator.locks.request) {
        /* A frozen other context must not leave startup on the
           server-check screen forever while queued for the refresh
           lock. Abort only the wait; preserve the session and let
           the periodic/focus check retry. */
        var lockCtrl = typeof AbortController !== "undefined" ?
          new AbortController() : null;
        var lockTimer = lockCtrl ? setTimeout(function () {
          lockCtrl.abort();
        }, 20000) : null;
        refreshPromise = navigator.locks.request(KEY + "-refresh",
          lockCtrl ? { signal: lockCtrl.signal } : {}, run)
          .then(function (data) {
            if (lockTimer) clearTimeout(lockTimer);
            return data;
          }, function (e) {
            if (lockTimer) clearTimeout(lockTimer);
            if (e && (e.name === "AbortError" || e.code === 20)) {
              var err = new Error("SESSION_REFRESH_DEFERRED");
              err.code = "SESSION_REFRESH_DEFERRED";
              err.sessionRefreshDeferred = true;
              err.cause = e;
              throw err;
            }
            throw e;
          });
      } else refreshPromise = run();
    } catch (e) { refreshPromise = run(); }
    refreshPromise = refreshPromise.then(function (data) {
      refreshPromise = null; return data;
    }, function (e) { refreshPromise = null; throw e; });
    return refreshPromise;
  }
  function ensureFreshSession(force) {
    var s = session();
    if (!s || !s.access_token) return Promise.resolve(null);
    var expiring = !s.expires_at || s.expires_at <= Date.now() + 60000;
    if (!force && !expiring) return Promise.resolve(s);
    return refreshSession(force);
  }
  /* 2.91/DEV 1.7: never send an empty/invalid UUID to PostgREST.
     Logs showed repeated GET branches?org_id=eq. (22P02), including
     after a member save whose RPCs had already succeeded (204); the
     reload error then replaced the success message in the UI. */
  function isUuid(v) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(v || ""));
  }
  var UUID_COLUMNS = "id|org_id|user_id|branch_id|membership_id|invited_by|inviter_id|invitee_id|manager_id|created_by|supervisor_id|blocked_by";
  function hasEmptyUuidPath(path) {
    var re = new RegExp("(?:^|[?&,(])(?:" + UUID_COLUMNS + ")[=.]eq\\.(?:undefined|null)?(?=&|\\)|,|$)");
    return re.test(String(path || ""));
  }
  function hasEmptyUuidBody(value, key) {
    if (Array.isArray(value))
      return value.some(function (v) { return hasEmptyUuidBody(v, key); });
    if (value && typeof value === "object")
      return Object.keys(value).some(function (k) {
        return hasEmptyUuidBody(value[k], k);
      });
    var uuidKey = new RegExp("^(?:" + UUID_COLUMNS + "|p_org|p_user|p_branch|p_membership|p_link|p_invitation|p_new_manager|p_target_membership)$").test(String(key || ""));
    return uuidKey && typeof value === "string" &&
      /^(?:|undefined|null)$/i.test(value.trim());
  }
  function emptyUuidError() {
    var err = new Error("EMPTY_UUID_QUERY");
    err.code = "EMPTY_UUID_QUERY"; err.emptyUuid = true;
    return err;
  }
  /* 5.62: Supabase logs showed NO set_org_pay_period POST at
     all — the save hung client-side before dispatch, in the
     pre-write checkAccount / session-refresh lock wait. For
     these three RPCs both pre-fetch legs are bypassed entirely
     so the fetch is dispatched promptly; the security-definer
     RPC enforces active role server-side, and a 401 still goes
     through the capped refresh-retry below. Errors carry
     payPeriodStage so DEV names the exact timed-out stage. */
  function isPayPeriodRpc(path) {
    return /\/rest\/v1\/rpc\/set_((org|branch|member)_pay_period|(org|branch)_location)$/
      .test(String(path || ""));
  }
  function raceStage(promise, ms, stage, path) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true;
        if (window.console) console.error(
          "pay-period save stage slow:", stage, path);
        resolve(null);
      }, ms);
      Promise.resolve(promise).then(function (v) {
        if (done) return; done = true;
        clearTimeout(timer); resolve(v);
      }, function (e) {
        if (done) return; done = true;
        clearTimeout(timer);
        if (window.console) console.error(
          "pay-period save stage failed:", stage, path, e);
        resolve(null);
      });
    });
  }
  function req(method, path, body, auth, extraHeaders, retried) {
    if (hasEmptyUuidPath(path) || hasEmptyUuidBody(body)) {
      return method === "GET" ? Promise.resolve([]) :
        Promise.reject(emptyUuidError());
    }
    var useAuth = auth !== false;
    /* ورژن 2.45: before any server write, re-check the account so a
       user blocked/deleted while signed in cannot keep acting until
       logout. Blocked/deleted: notify the portal (wg-account-*),
       hide organizations for blocked, sign out deleted, refuse write. */
    if (method !== "GET" && useAuth && session() && retried !== "account-checked" &&
        !isPayPeriodRpc(path) &&
        path.indexOf("/auth/") !== 0 && path.indexOf("my_blocked") === -1) {
      var accountCheck = api.checkAccount();
      return accountCheck.then(function (r) {
        if (r && (r.blocked || r.deleted)) {
          try { window.dispatchEvent(new CustomEvent(
            r.deleted ? "wg-account-deleted" : "wg-account-blocked")); } catch (e) {}
          var err = new Error(r.deleted ? "ACCOUNT_DELETED" : "ACCOUNT_BLOCKED");
          err.accountDeleted = !!r.deleted; err.accountBlocked = !!r.blocked;
          throw err;
        }
        return req(method, path, body, auth, extraHeaders, "account-checked");
      });
    }
    /* 5.63: pay-period save fetch is dispatched synchronously in
       the tap handler — no promise leg, account check, session
       lock or background queue sits before fetch(). */
    if (isPayPeriodRpc(path)) {
      return rawReq(method, path, body, auth, extraHeaders)
        .catch(function (e) {
          if (e && !e.payPeriodStage) e.payPeriodStage = "rpc-fetch";
          if (e && e.sessionExpired) throw e;
          if (useAuth && !retried && session() && isAuthExpired(e)) {
            return raceStage(ensureFreshSession(true), 6000,
              "session-refresh", path).then(function () {
              return req(method, path, body, auth, extraHeaders, true);
            });
          }
          throw e;
        });
    }
    var before = useAuth && session() ?
      ensureFreshSession(false) : Promise.resolve(null);
    /* 5.90: a deferred refresh (transient network/lock wait,
       SESSION_REFRESH_DEFERRED) must never block sign-in/load
       or surface as "could not reach the server": proceed with
       the existing session and let the periodic/focus check
       retry the refresh. Only a definitive expiry rejects. */
    return before.catch(function (e) {
      if (e && e.sessionRefreshDeferred) return null;
      throw e;
    }).then(function () {
      return rawReq(method, path, body, auth, extraHeaders);
    }).catch(function (e) {
      if (isPayPeriodRpc(path) && e && !e.payPeriodStage)
        e.payPeriodStage = "rpc-fetch";
      if (e && e.sessionExpired) throw e;
      if (useAuth && !retried && session() && isAuthExpired(e)) {
        var refresh = isPayPeriodRpc(path) ?
          raceStage(ensureFreshSession(true), 6000,
            "session-refresh", path) :
          ensureFreshSession(true);
        return refresh.catch(function (e) {
          if (e && e.sessionRefreshDeferred) return null;
          throw e;
        }).then(function () {
          return req(method, path, body, auth, extraHeaders, true);
        });
      }
      throw e;
    });
  }
  function writeRow(method, path, row) {
    function send(body) {
      var p = path.indexOf("/rest/v1/invitations") === 0 && path.indexOf("select=") < 0 ? path + (path.indexOf("?") < 0 ? "?" : "&") + "select=" + INVITATION_COLS : path;
      return req(method, p, body, true, { "Prefer": "return=representation" });
    }
    return send(row).catch(function (e) {
      var text = String((e.data && (e.data.message || e.data.hint || e.data.details)) || e.message || "");
      if (row && Object.prototype.hasOwnProperty.call(row, "address") && /address|column|schema cache/i.test(text)) {
        var copy = Object.assign({}, row); delete copy.address;
        return send(copy).then(function (rows) {
          if (Array.isArray(rows) && rows[0]) rows[0]._addressNotSaved = true;
          return rows;
        });
      }
      throw e;
    });
  }
  /* 5.90 urgent: sign-in must dispatch fetch immediately in the
     tap handler — no background queue, account check, session
     refresh/lock or promise leg before it — with a generous
     30s timeout and one retry on timeout/network/5xx only
     (never on invalid credentials). Errors carry signInStage
     so DEV shows the exact failure. */
  function authPassword(email, password, attempt) {
    var p;
    try {
      p = rawReqNow("POST", "/auth/v1/token?grant_type=password",
        { email: email, password: password }, false);
    } catch (e) { p = Promise.reject(e); }
    return p.catch(function (e) {
      if (e && !e.signInStage) {
        e.signInStage = "password-fetch";
        e.signInAttempt = (attempt || 0) + 1;
      }
      var transient = e && (e.timeout || !e.status || e.status >= 500);
      if (!attempt && transient)
        return new Promise(function (r) { setTimeout(r, 800); })
          .then(function () { return authPassword(email, password, 1); });
      throw e;
    });
  }
  var api = {
    configured: function () { return !!(cfg.url && cfg.publishableKey); },
    isUuid: isUuid,
    session: session,
    user: function () { var s = session(); return s ? s.user : null; },
    /* Reachability + email-auth check, no secrets. */
    health: function () { return req("GET", "/auth/v1/settings", null, false); },
    /* false until setup.sql has been pasted once in SQL Editor. */
    tablesReady: function () {
      return req("GET", "/rest/v1/profiles?select=id&limit=1").then(function () { return true; })
        .catch(function (e) { if (e.status === 404) return false; throw e; });
    },
    /* Where confirmation links should return to: this app's own address.
       Supabase only honours it when the same address is also set as the
       project's Site URL / Redirect URL; otherwise it falls back there. */
    redirectTo: function () {
      if (typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return "";
      return location.origin + location.pathname;
    },
    signUp: function (email, password, profile, redirect) {
      var to = redirect || api.redirectTo();
      var p = (profile && typeof profile === "object") ? profile : {};
      var data = { display_name: [p.first_name, p.last_name].filter(Boolean).join(" ") ||
          (typeof profile === "string" ? profile : ""),
        first_name: p.first_name || "", last_name: p.last_name || "",
        phone: p.phone || "", gender: p.gender || "" };
      return req("POST", "/auth/v1/signup" + (to ? "?redirect_to=" + encodeURIComponent(to) : ""),
        { email: email, password: password, data: data }, false).then(storeAuth);
    },
    /* Confirmation links land back here with tokens (or an error) in the
       URL hash. Store the session, clean the hash, fetch the user.
       Resolves to {signedIn:true}, {error:"..."} or null (nothing there). */
    captureRedirect: function () {
      if (typeof location === "undefined" || !location.hash) return Promise.resolve(null);
      var p = {};
      location.hash.replace(/^#/, "").split("&").forEach(function (kv) {
        var i = kv.indexOf("=");
        if (i > 0) p[decodeURIComponent(kv.slice(0, i))] =
          decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " "));
      });
      if (!p.access_token && !p.error && !p.error_description) return Promise.resolve(null);
      if (typeof history !== "undefined" && history.replaceState)
        history.replaceState(null, "", location.pathname + location.search);
      if (!p.access_token)
        return Promise.resolve({ error: p.error_description || p.error || "Confirmation link failed", type: p.type || "" });
      saveSession({ access_token: p.access_token, refresh_token: p.refresh_token || null,
        expires_at: Date.now() + (parseInt(p.expires_in, 10) || 3600) * 1000, user: null });
      return api.me().then(function (u) {
        var s = session(); if (s) { s.user = u; saveSession(s); }
        return { signedIn: true, user: u, type: p.type || "", recovery: p.type === "recovery" };
      }).catch(function (e) { saveSession(null); return { error: e.message }; });
    },
    /* Anon-safe check of a personal invitation link (invite_link_info RPC):
       returns invited email/org/role only while the invitation is pending. */
    inviteLinkInfo: function (id) {
      return req("POST", "/rest/v1/rpc/invite_link_info", { p_invitation: id }, false);
    },
    /* ورژن 2.49: fresh app (no user at all) -> registration first,
       first user becomes program manager. Anon-safe boolean only. */
    appNeedsBootstrap: function () {
      return req("POST", "/rest/v1/rpc/app_needs_bootstrap", {}, false);
    },
    claimFirstProgramManager: function () {
      return req("POST", "/rest/v1/rpc/claim_first_program_manager", {});
    },
    /* ورژن 2.39: does this email already have an account? (email tick
       in the invitation form; manager/owner only on the server). */
    emailHasAccount: function (email) {
      return req("POST", "/rest/v1/rpc/email_has_account", { p_email: email });
    },
    signIn: function (email, password) {
      return authPassword(email, password, 0).then(storeAuth);
    },
    /* Verify the current password without replacing the recovery
       session. Used when a previous password no longer passes the
       current strength checklist but must remain reusable. */
    verifyPassword: function (email, password) {
      return authPassword(email, password, 0).then(function (data) {
          if (!data || !data.access_token) {
            var err = new Error("invalid_credentials");
            err.code = "invalid_credentials"; throw err;
          }
          return true;
        });
    },
    /* Forgot password: Supabase Auth emails a recovery link. The
       response is intentionally generic, so the UI never reveals
       whether an account exists or is blocked. */
    requestPasswordReset: function (email) {
      var to = api.redirectTo();
      return req("POST", "/auth/v1/recover" +
        (to ? "?redirect_to=" + encodeURIComponent(to) : ""),
        { email: email }, false);
    },
    /* The recovery link signs the user in with type=recovery; this
       updates the password on that authenticated recovery session. */
    resetPassword: function (newPassword) {
      if (!api.user()) return Promise.reject(new Error("not signed in"));
      return req("PUT", "/auth/v1/user", { password: newPassword });
    },
    /* Change password: re-authenticate with the current password first,
       then update it on the server. Wrong current password is flagged. */
    changePassword: function (currentPassword, newPassword) {
      var u = api.user(); if (!u || !u.email) return Promise.reject(new Error("not signed in"));
      return api.signIn(u.email, currentPassword).catch(function (e) {
        e.currentPasswordWrong = true; throw e;
      }).then(function () {
        return req("PUT", "/auth/v1/user", { password: newPassword, current_password: currentPassword });
      });
    },
    signOut: function () {
      /* Local scope only: normal Payroll and Payroll DEV are separate
         sessions for the same person; signing out of one must not
         revoke the other. */
      return rawReq("POST", "/auth/v1/logout?scope=local", {}).catch(function () {})
        .then(function () { saveSession(null); });
    },
    refresh: function () { return refreshSession(); },
    request: function (method, path, body, extraHeaders) {
      return req(method, path, body, true, extraHeaders);
    },
    isSessionExpired: function (e) { return !!(e && (e.sessionExpired || isAuthExpired(e))); },
    me: function () { return req("GET", "/auth/v1/user"); },
    /* Create/refresh my profile + primary email row after sign-in. */
    ensureProfile: function (profile, language) {
      var u = api.user(); if (!u) return Promise.reject(new Error("not signed in"));
      var meta = u.user_metadata || {};
      var p = (profile && typeof profile === "object") ? profile : {};
      var row = { id: u.id, language: language || "en" };
      var displayName = [p.first_name, p.last_name].filter(Boolean).join(" ") ||
        (typeof profile === "string" && profile) || meta.display_name || "";
      if (displayName) row.display_name = displayName;
      /* ورژن 2.9: ensureProfile runs on every load (loadSpaces) with no
         profile argument. It must NEVER overwrite saved fields with
         empty strings: users registered before ورژن 2.7 have no
         phone/gender in auth metadata, so writing "" here wiped the
         phone/gender they had just saved in the profile tab (Davoud
         Dec 20 11:36: success message, nothing persisted). Only
         non-empty values are upserted. If the profile-fields.sql
         columns are not there yet, retry with the base row so sign-in
         never breaks. */
      var full = Object.assign({}, row);
      ["first_name", "last_name", "phone", "gender"].forEach(function (k) {
        var v = p[k] || meta[k] || "";
        if (v) full[k] = v;
      });
      var upsert = function (r) {
        return req("POST", "/rest/v1/profiles?on_conflict=id", r, true,
          { "Prefer": "resolution=merge-duplicates,return=representation" });
      };
      return upsert(full).catch(function (e) {
        if (/first_name|last_name|phone|gender|column|schema cache/i.test(e.message || ""))
          return upsert(row);
        throw e;
      })
        .then(function (rows) {
          return req("POST", "/rest/v1/user_emails?on_conflict=email",
            { user_id: u.id, email: u.email, is_primary: true,
              verified_at: u.email_confirmed_at || null }, true,
            { "Prefer": "resolution=ignore-duplicates" })
            .then(function () { return rows && rows[0]; });
        });
    },
    updateProfile: function (profile) {
      var u = api.user(); if (!u) return Promise.reject(new Error("not signed in"));
      var p = (profile && typeof profile === "object") ? profile : {};
      var row = { display_name: [p.first_name, p.last_name].filter(Boolean).join(" ") ||
          (typeof profile === "string" ? profile.trim() : ""),
        first_name: String(p.first_name || "").trim(),
        last_name: String(p.last_name || "").trim(),
        phone: String(p.phone || "").trim(),
        gender: p.gender || "" };
      return req("PATCH", "/rest/v1/profiles?id=eq." + encodeURIComponent(u.id), row, true,
        { "Prefer": "return=representation" })
        .then(function (rows) {
          /* ورژن 2.9 verify-after-save: a PATCH that matches 0 rows
             (RLS/id mismatch) returns [] with HTTP 200 and used to be
             reported as success. Re-read the row and only succeed if
             phone/gender/name really persisted. */
          if (!rows || !rows[0]) {
            var err0 = new Error("profile not saved");
            err0.profileNotSaved = true; throw err0;
          }
          return api.myProfile().then(function (saved) {
            var ok = saved &&
              String(saved.phone || "").trim() === row.phone &&
              (saved.gender || "") === row.gender &&
              String(saved.first_name || "").trim() === row.first_name &&
              String(saved.last_name || "").trim() === row.last_name;
            if (!ok) {
              var err = new Error("profile not saved");
              err.profileNotSaved = true; throw err;
            }
            return saved;
          });
        })
        .catch(function (e) {
          /* Columns missing: keep display_name saved, flag the one-time
             supabase/profile-fields.sql step for a clear message. */
          if (/first_name|last_name|phone|gender|column|schema cache/i.test(e.message || ""))
            return req("PATCH", "/rest/v1/profiles?id=eq." + encodeURIComponent(u.id),
              { display_name: row.display_name }, true,
              { "Prefer": "return=representation" })
              .then(function () { var err = new Error("profile setup");
                err.profileSetup = true; throw err; });
          throw e;
        });
    },
    myProfile: function () { var u = api.user(); if (!u) return Promise.resolve(null);
      return req("GET", "/rest/v1/profiles?id=eq." + encodeURIComponent(u.id) + "&select=*").then(function (r) { return r[0] || null; }); },
    /* Organizations I belong to: only MY memberships. The user_id filter
       is required because RLS lets the platform owner (and managers with
       scope all) read other members' memberships too; without it the same
       organization appears once per visible member, with their roles
       (Dec 20 2026: Berre twice, معاون مدیر + مدیر). Dedupe by org id as
       a safety net, preferring my own membership. */
    myOrganizations: function () {
      var u = api.user(); if (!u) return Promise.resolve([]);
      return req("GET", "/rest/v1/memberships?select=" + MEMBERSHIP_COLS + ",organizations(*),membership_branches(branch_id)&active=eq.true&user_id=eq." + encodeURIComponent(u.id))
        .then(function (ms) {
          var byOrg = {}, order = [];
          (ms || []).forEach(function (m) {
            var orgId = m.org_id || (m.organizations && m.organizations.id);
            if (!orgId) return;
            var prev = byOrg[orgId];
            if (!prev) { byOrg[orgId] = m; order.push(orgId); }
            else if (prev.user_id !== u.id && m.user_id === u.id) byOrg[orgId] = m;
          });
          return order.map(function (orgId) {
            var m = byOrg[orgId];
            return Object.assign({}, m.organizations, { myRole: m.role, membership: m });
          });
        });
    },
    allOrganizations: function () { return req("GET", "/rest/v1/organizations?select=*&order=name"); },
    createOrganization: function (name, managerId, payrollRules) {
      return req("POST", "/rest/v1/organizations",
        { name: name, manager_id: managerId || null,
          payroll_rules: payrollRules || {}, created_by: api.user() && api.user().id },
        true, { "Prefer": "return=representation" });
    },
    setOrganizationBlocked: function (id, blocked) {
      return req("POST", "/rest/v1/rpc/set_organization_blocked",
        { p_org: id, p_blocked: !!blocked }, true,
        { "Prefer": "return=representation" });
    },
    deleteOrganization: function (id) {
      return req("POST", "/rest/v1/rpc/delete_organization", { p_org: id });
    },
    /* ورژن 2.51: تنظیمات هر کاربر جدا ذخیره می‌شود — one
       user_settings row per user+organization, RLS own-row only,
       so user 2 changing his settings never changes user 1's. */
    myUserSettings: function () {
      var u = api.user(); if (!u) return Promise.resolve([]);
      return req("GET", "/rest/v1/user_settings?user_id=eq." + encodeURIComponent(u.id) +
        "&select=org_id,settings");
    },
    saveUserSettings: function (orgId, settings) {
      var u = api.user(); if (!u) return Promise.reject(new Error("Sign in first"));
      return req("POST", "/rest/v1/user_settings?on_conflict=user_id,org_id",
        { user_id: u.id, org_id: orgId, settings: settings || {} },
        true, { "Prefer": "resolution=merge-duplicates,return=representation" });
    },
    effectiveInviteRoles: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve(null);
      return req("POST", "/rest/v1/rpc/effective_invite_roles",
        { p_org: orgId });
    },
    /* ورژن 2.53: save the ONE governing invite-role policy
       (مدیر مجموعه's copy) whoever of مدیر برنامه/مدیر مجموعه
       unchecked the box, so it applies immediately. */
    setEffectiveInviteRoles: function (orgId, roles) {
      return req("POST", "/rest/v1/rpc/set_effective_invite_roles",
        { p_org: orgId, p_roles: roles || {} });
    },
    effectiveInviteMessageSettings: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve(null);
      return req("POST",
        "/rest/v1/rpc/effective_invite_message_settings",
        { p_org: orgId });
    },
    setInviteMessageSettings: function (orgId, language, templates) {
      return req("POST",
        "/rest/v1/rpc/set_invite_message_settings",
        { p_org: orgId, p_language: language,
          p_templates: templates || {} });
    },
    effectiveRolePermissions: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve(null);
      return req("POST",
        "/rest/v1/rpc/effective_role_permissions",
        { p_org: orgId });
    },
    setRolePermissions: function (orgId, role, perms) {
      return req("POST",
        "/rest/v1/rpc/set_role_permissions",
        { p_org: orgId, p_role: role,
          p_perms: perms || {} });
    },
    updateOrganization: function (id, row) {
      return req("PATCH", "/rest/v1/organizations?id=eq." + encodeURIComponent(id), row,
        true, { "Prefer": "return=representation" });
    },
    addMembership: function (orgId, userId, role, scope) {
      return req("POST", "/rest/v1/memberships?select=" + MEMBERSHIP_COLS,
        { org_id: orgId, user_id: userId, role: role || "employee",
          scope: scope || "self", active: true },
        true, { "Prefer": "return=representation" });
    },
    branches: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("GET", "/rest/v1/branches?org_id=eq." + encodeURIComponent(orgId) + "&select=*&order=name");
    },
    /* ورژن 2.69: نقش‌های اختصاصی هر مجموعه. RLS keeps each
       organization's custom roles inside that organization; only
       its مدیر مجموعه (or مدیر برنامه) can create/edit/delete. */
    organizationRoles: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("GET", "/rest/v1/organization_roles?org_id=eq." + encodeURIComponent(orgId) +
        "&select=*&order=rank_level.asc,name.asc");
    },
    createOrganizationRole: function (row) {
      return writeRow("POST", "/rest/v1/organization_roles", row);
    },
    updateOrganizationRole: function (id, row) {
      return writeRow("PATCH", "/rest/v1/organization_roles?id=eq." + encodeURIComponent(id), row);
    },
    deleteOrganizationRole: function (id) {
      return req("DELETE", "/rest/v1/organization_roles?id=eq." + encodeURIComponent(id), null, true,
        { "Prefer": "return=representation" });
    },
    createBranch: function (row) { return writeRow("POST", "/rest/v1/branches", row); },
    updateBranch: function (id, row) { return writeRow("PATCH", "/rest/v1/branches?id=eq." + encodeURIComponent(id), row); },
    deleteBranch: function (id) { return req("DELETE", "/rest/v1/branches?id=eq." + encodeURIComponent(id)); },
    invitations: function (orgId) {
      /* Only invitations the signed-in user created ever come back:
         the program manager must not see the org manager's invitees
         (e.g. Elina) and vice versa. Null-creator rows match nobody. */
      var me = api.user() && api.user().id;
      if (!me) return Promise.resolve([]);
      /* ورژن 2.61: parent link is email + organization too, so a
         pending invitation whose invited_by was cleared (parent
         deleted/recreated) still shows for the same inviter email. */
      var myEmail = String((api.user() || {}).email || "").toLowerCase();
      var q = "/rest/v1/invitations?or=(invited_by.eq." + encodeURIComponent(me) +
        (myEmail ? ",invited_by_email.eq." + encodeURIComponent(myEmail) : "") +
        ")&select=" + INVITATION_COLS + "&order=expires_at.desc";
      return req("GET", q).catch(function (e) {
        if (/invited_by_email|column|schema cache/i.test(e.message || ""))
          return req("GET", "/rest/v1/invitations?invited_by=eq." + encodeURIComponent(me) + "&select=" + INVITATION_COLS + "&order=expires_at.desc");
        throw e;
      });
    },
    cancelInvitation: function (id) { return writeRow("PATCH", "/rest/v1/invitations?id=eq." + encodeURIComponent(id), { status: "cancelled" }); },
    /* ورژن 2.64: edit/send an invitation draft. */
    updateInvitation: function (id, row) {
      var r = Object.assign({}, row || {});
      if (!r.invited_by) r.invited_by = api.user() && api.user().id;
      if (!r.invited_by_email)
        r.invited_by_email = String((api.user() || {}).email || "").toLowerCase();
      return writeRow("PATCH", "/rest/v1/invitations?id=eq." + encodeURIComponent(id), r);
    },
    myInvitations: function () { return req("POST", "/rest/v1/rpc/my_pending_invitations", {}); },
    acceptInvitation: function (id) { var call=function(){return req("POST", "/rest/v1/rpc/accept_invitation", { p_invitation: id });}; return call().catch(function(){return call();}); },
    /* ورژن 2.17: invitation email for the platform owner and the
       organization manager, from the dedicated Payroll Gmail. The
       Edge Function enforces owner-or-manager server-side. */
    sendInvitationEmail: function (invitationId, subject, text, details) {
      /* 4.72 payload audit: the deployed function has required, in
         sequence, invite_id and then a recipient email. Send one
         complete, explicit contract (with compatibility aliases) so
         no later field can be missing. The canonical function still
         sends only to the pending invitation row's email and rejects
         a supplied recipient that does not match that row. */
      details = details || {};
      var recipientEmail = String(details.email || details.recipient_email ||
        details.recipientEmail || details.recipient || details.to || "")
        .trim().toLowerCase();
      if (!isUuid(invitationId)) {
        var err = new Error("INVALID_INVITE_ID");
        err.code = "INVALID_INVITE_ID"; err.status = 400;
        return Promise.reject(err);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
        var emailErr = new Error("INVALID_RECIPIENT_EMAIL");
        emailErr.code = "INVALID_RECIPIENT_EMAIL"; emailErr.status = 400;
        return Promise.reject(emailErr);
      }
      var orgId = details.org_id || details.organization_id ||
        details.orgId || details.organizationId || null;
      var orgName = details.org_name || details.organization_name ||
        details.organizationName || null;
      var branchIds = details.branch_ids || details.branchIds || null;
      var branchId = details.branch_id || details.branchId ||
        (Array.isArray(branchIds) && branchIds.length ? branchIds[0] : null);
      var inviteeName = details.invitee_name || details.inviteeName ||
        details.recipient_name || details.recipientName || details.name || null;
      var language = details.language || details.lang || details.locale || null;
      var appLink = "https://ddehvan.github.io/workhours-group/";
      var html = "<p>" + String(text || "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\n/g, "<br>") + "</p>";
      return req("POST", "/functions/v1/send-invite-email", {
        mode: "invitation",
        invite_id: invitationId, invitation_id: invitationId,
        invitationId: invitationId,
        email: recipientEmail, recipient_email: recipientEmail,
        recipientEmail: recipientEmail, recipient: recipientEmail,
        to: recipientEmail, to_email: recipientEmail,
        toEmail: recipientEmail, invitee_email: recipientEmail,
        inviteeEmail: recipientEmail,
        org_id: orgId, organization_id: orgId, orgId: orgId,
        organizationId: orgId, org_name: orgName,
        organization_name: orgName, organizationName: orgName,
        role: details.role || null, role_name: details.role || null,
        branch_id: branchId, branchId: branchId,
        branch_ids: branchIds, branchIds: branchIds,
        invitee_name: inviteeName, inviteeName: inviteeName,
        recipient_name: inviteeName, recipientName: inviteeName,
        name: inviteeName, language: language, lang: language,
        locale: language, app_link: appLink, appLink: appLink,
        link: appLink, url: appLink, invitation_link: appLink,
        invitationLink: appLink, subject: subject, title: subject,
        text: text, body: text, message: text, html: html
      });
    },
    /* Duplicate invite (same person/role/org): the Edge Function
       verifies membership server-side and emails ONLY the app link;
       no invitation row is created and nothing needs accepting.
       4.72: same complete recipient/org/branch/message contract. */
    sendAppLinkEmail: function (orgId, email, role, branchIds) {
      var recipientEmail = String(email || "").trim().toLowerCase();
      if (!isUuid(orgId) ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail) || !role) {
        var err = new Error("INVALID_APP_LINK_FIELDS");
        err.code = "INVALID_APP_LINK_FIELDS"; err.status = 400;
        return Promise.reject(err);
      }
      var appLink = "https://ddehvan.github.io/workhours-group/";
      var branchId = Array.isArray(branchIds) && branchIds.length
        ? branchIds[0] : null;
      return req("POST", "/functions/v1/send-invite-email", {
        mode: "app_link_only",
        org_id: orgId, organization_id: orgId, orgId: orgId,
        organizationId: orgId,
        email: recipientEmail, recipient_email: recipientEmail,
        recipientEmail: recipientEmail, recipient: recipientEmail,
        to: recipientEmail, to_email: recipientEmail,
        toEmail: recipientEmail, invitee_email: recipientEmail,
        inviteeEmail: recipientEmail,
        role: role, role_name: role,
        branch_id: branchId, branchId: branchId,
        branch_ids: branchIds || null, branchIds: branchIds || null,
        app_link: appLink, appLink: appLink, link: appLink, url: appLink,
        subject: "Payroll", title: "Payroll",
        text: appLink, body: appLink, message: appLink,
        html: "<p>" + appLink + "</p>"
      });
    },
    transferManager: function (orgId, userId) { return req("POST", "/rest/v1/rpc/transfer_manager", { p_org: orgId, p_new_manager: userId }); },
    /* Members of one organization with profile name/email. The app shows
       the program manager only rows whose invited_by is himself. */
    orgMembers: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      /* Embedded profile/email join can fail on RLS/FK shape; never let
         that empty the list silently, fall back to plain memberships. */
      return req("GET", "/rest/v1/memberships?org_id=eq." + encodeURIComponent(orgId) +
        "&select=" + MEMBERSHIP_COLS + ",profiles(display_name,first_name,last_name,phone,gender,blocked,user_emails(email,is_primary)),membership_branches(branch_id)&order=role")
        .catch(function () {
          /* Before profile-fields.sql the name columns do not exist yet. */
          return req("GET", "/rest/v1/memberships?org_id=eq." + encodeURIComponent(orgId) +
            "&select=" + MEMBERSHIP_COLS + ",profiles(display_name,user_emails(email,is_primary))&order=role");
        })
        .catch(function () {
          return req("GET", "/rest/v1/memberships?org_id=eq." + encodeURIComponent(orgId) +
            "&select=" + MEMBERSHIP_COLS + "&order=role");
        }); },
    /* ورژن 2.19: edit own invitee (name/email + role/بخش; no phone,
       no gender) via security-definer RPC; see
       supabase/edit-my-invitee.sql. */
    updateMyInvitee: function (membershipId, profile, role, branchId) {
      var f = profile || {};
      return req("POST", "/rest/v1/rpc/update_my_invitee", {
        p_membership: membershipId,
        p_first_name: String(f.first_name || "").trim(),
        p_last_name: String(f.last_name || "").trim(),
        p_email: String(f.email || "").trim().toLowerCase(),
        p_role: role || "employee",
        p_branch: branchId || null
      });
    },
    removeMember: function (id) {
      return req("DELETE", "/rest/v1/memberships?id=eq." + encodeURIComponent(id), null, true,
        { "Prefer": "return=representation" }); },
    /* No whole-user deletion: only remove from an organization. */
    setMyInviteeBlocked: function (membershipId, blocked) {
      return req("POST", "/rest/v1/rpc/set_my_invitee_blocked",
        { p_membership: membershipId, p_blocked: !!blocked });
    },
    /* True when my account is blocked. Missing RPC (SQL not run yet)
       must never lock everyone out, so errors resolve to false. */
    myBlocked: function () {
      return req("POST", "/rest/v1/rpc/my_blocked", {})
        .then(function (r) { return r === true; })
        .catch(function () { return false; });
    },
    /* While signed in, the portal re-checks the account. Blocked
       stays signed in with organizations hidden; deleted signs out.
       Deleted user: /auth/v1/user fails (refresh cannot revive a
       deleted account) -> {deleted:true} and the session is cleared.
       Blocked user: my_blocked RPC -> {blocked:true}. Network errors
       reject so the caller can ignore them and retry on the next poll;
       they must never sign a healthy user out. */
    checkAccount: function () {
      if (!api.user()) return Promise.resolve({ signedIn: false });
      /* ورژن 2.62: کندی برنامه (Davoud: حذف ۳ تا ۵ ثانیه طول
         میکشد). This check is two requests and ran before every
         write; cache a healthy result 15s and share one in-flight
         check. The 30s portal poll still forces sign-out. */
      var now = Date.now();
      if (accountCheckCache && accountCheckCache.until > now)
        return Promise.resolve(accountCheckCache.value);
      if (accountCheckPromise) return accountCheckPromise;
      accountCheckPromise = api.me().then(function (u) {
        if (!u || !u.id) { saveSession(null); return { deleted: true }; }
        return api.myBlocked().then(function (blocked) {
          return { signedIn: true, blocked: !!blocked };
        });
      }).catch(function (e) {
        var text = String((e && (e.message || (e.data && (e.data.code || e.data.error_code || e.data.message || e.data.msg || e.data.error_description)))) || "") + " " + String((e && e.data && (e.data.error_code || e.data.code)) || "");
        /* Only an explicit user_not_found proves deletion. A 401 after
           iOS sleep, a deferred refresh, 403/404, or a network failure
           must not sign a healthy user out; caller retries next poll. */
        if (/user_not_found|user not found|user from sub claim in jwt does not exist/i.test(text)) {
          saveSession(null);
          return { deleted: true };
        }
        if (/session_not_found|session from session_id claim in jwt does not exist|bad_jwt/i.test(text)) {
          saveSession(null);
          return { sessionInvalid: true };
        }
        throw e;
      }).then(function (r) {
        accountCheckPromise = null;
        if (r && r.signedIn && !r.blocked)
          accountCheckCache = { until: Date.now() + 15000, value: r };
        else accountCheckCache = null;
        return r;
      }, function (e) { accountCheckPromise = null; throw e; });
      return accountCheckPromise;
    },
    /* ورژن 2.27: every person the signed-in user invited, across
       all organizations and after an organization is deleted.
       Durable invitee_links rows are the anchor, not memberships
       in the currently selected organization. */
    /* ورژن 2.41: members below the signed-in manager, with inviter.
       Server RPC enforces manager=all, sales_manager=below him. */
    orgMembersBelow: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/org_members_below", { p_org: orgId });
    },
    /* Davoud Dec 25: members in Invitations only for a user with
       member-management access; server enforces the same rule. */
    inviteOrgMembers: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/invite_org_members", { p_org: orgId });
    },
    /* ورژن 2.41: ancestor/org-manager/program-manager actions on
       descendants (Maryam invited by Elina). Server RPCs in
       supabase/descendant-actions.sql enforce permission. */
    /* ورژن 2.50: محدوده بخش چندانتخابی است؛ branchIds آرایه است
       (null یعنی همه بخش‌ها) و set_member_branches آن را ذخیره
       می‌کند. RPC قدیمی فقط برای نام/ایمیل/نقش صدا زده می‌شود. */
    updateDescendantMember: function (membershipId, profile, role, branchIds, branchSet, permInvite) {
      var f = profile || {};
      return req("POST", "/rest/v1/rpc/update_descendant_member", {
        p_membership: membershipId,
        p_first_name: String(f.first_name || "").trim(),
        p_last_name: String(f.last_name || "").trim(),
        p_email: String(f.email || "").trim().toLowerCase(),
        p_role: role || "employee",
        p_branch: branchIds && branchIds.length ? branchIds[0] : null,
        p_branch_set: false
      }).then(function (r) {
        if (!branchSet) return r;
        return req("POST", "/rest/v1/rpc/set_member_branches", {
          p_membership: membershipId, p_link: null,
          p_branches: branchIds && branchIds.length ? branchIds : null
        }).then(function () { return r; });
      }).then(function (r) {
        if (permInvite === undefined) return r;
        return req("POST", "/rest/v1/rpc/set_member_can_invite", {
          p_membership: membershipId, p_link: null,
          p_can_invite: permInvite === "true" ? true :
            permInvite === "false" ? false : null
        }).then(function () { return r; });
      });
    },
    memberAccessPerms: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST",
        "/rest/v1/rpc/member_access_perms",
        { p_org: orgId });
    },
    setMemberAccessType: function (membershipId, type, view, access) {
      return req("POST",
        "/rest/v1/rpc/set_member_access_type", {
          p_membership: membershipId,
          p_type: type,
          p_view: !!view,
          p_access: !!access
        });
    },
    memberPhotoPolicies: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST",
        "/rest/v1/rpc/member_photo_policies",
        { p_org: orgId });
    },
    setMemberPhotoPolicy: function (membershipId, policy) {
      return req("POST",
        "/rest/v1/rpc/set_member_photo_policy", {
          p_membership: membershipId,
          p_photo_policy: policy === "off" ? "off" : "required"
        });
    },
    memberLocationPolicies: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST",
        "/rest/v1/rpc/member_location_policies",
        { p_org: orgId });
    },
    setMemberLocationPolicy: function (membershipId, policy) {
      return req("POST",
        "/rest/v1/rpc/set_member_location_policy", {
          p_membership: membershipId,
          p_location_policy: policy === "off" ? "off" : "required"
        });
    },
    memberGeofencePolicies: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST",
        "/rest/v1/rpc/member_geofence_policies",
        { p_org: orgId });
    },
    setMemberGeofencePolicy: function (membershipId, required) {
      return req("POST",
        "/rest/v1/rpc/set_member_geofence_policy", {
          p_membership: membershipId,
          p_geofence_required: !!required
        });
    },
    setOrgWeekStart: function (orgId, weekStart) {
      return req("POST",
        "/rest/v1/rpc/set_org_week_start", {
          p_org: orgId,
          p_week_start: Number(weekStart)
        });
    },
    financialMembers: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/financial_members",
        { p_org: orgId });
    },
    specialCommissions: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/list_special_commissions",
        { p_org: orgId });
    },
    saveSpecialCommission: function (id, orgId, branchId,
                                     startsOn, endsOn, percent) {
      return req("POST", "/rest/v1/rpc/save_special_commission", {
        p_id: id || null, p_org: orgId, p_branch: branchId || null,
        p_starts_on: startsOn, p_ends_on: endsOn,
        p_percent: Number(percent)
      });
    },
    deleteSpecialCommission: function (id) {
      return req("POST", "/rest/v1/rpc/delete_special_commission",
        { p_id: id });
    },
    payPeriods: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/pay_periods", { p_org: orgId });
    },
    setOrgPayPeriod: function (orgId, period) {
      return req("POST", "/rest/v1/rpc/set_org_pay_period",
        { p_org: orgId, p_period: period });
    },
    setBranchPayPeriod: function (branchId, period) {
      return req("POST", "/rest/v1/rpc/set_branch_pay_period",
        { p_branch: branchId, p_period: period });
    },
    setOrgLocation: function (orgId, location) {
      return req("POST", "/rest/v1/rpc/set_org_location",
        { p_org: orgId, p_location: location });
    },
    setBranchLocation: function (branchId, location) {
      return req("POST", "/rest/v1/rpc/set_branch_location",
        { p_branch: branchId, p_location: location });
    },
    setOrgClockRounding: function (orgId, rounding) {
      return req("POST", "/rest/v1/rpc/set_org_clock_rounding",
        { p_org: orgId, p_rounding: rounding || "free" });
    },
    setBranchClockRounding: function (branchId, rounding) {
      return req("POST", "/rest/v1/rpc/set_branch_clock_rounding",
        { p_branch: branchId, p_rounding: rounding });
    },
    overtimeExceptions: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/list_overtime_exceptions",
        { p_org: orgId });
    },
    saveOvertimeException: function (id, orgId, scope, branchId,
                                     members, startsOn, endsOn) {
      return req("POST", "/rest/v1/rpc/save_overtime_exception", {
        p_id: id || null, p_org: orgId, p_scope: scope,
        p_branch: branchId || null, p_members: members || [],
        p_starts_on: startsOn, p_ends_on: endsOn
      });
    },
    deleteOvertimeException: function (id) {
      return req("POST", "/rest/v1/rpc/delete_overtime_exception",
        { p_id: id });
    },
    setBranchTimezone: function (branchId, timezone) {
      return req("POST", "/rest/v1/rpc/set_branch_timezone",
        { p_branch: branchId, p_timezone: timezone });
    },
    setBranchWorkingHours: function (branchId, hours) {
      return req("POST", "/rest/v1/rpc/set_branch_working_hours",
        { p_branch: branchId, p_hours: hours });
    },
    overtimeMembers: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/overtime_members",
        { p_org: orgId });
    },
    setMemberOvertime: function (membershipId, allowed) {
      return req("POST", "/rest/v1/rpc/set_member_overtime",
        { p_membership: membershipId, p_allowed: !!allowed });
    },
    autoClockOutSweep: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/auto_clock_out_sweep",
        { p_org: orgId });
    },
    autoClockOutWarnings: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/auto_clock_out_warnings",
        { p_org: orgId });
    },
    setMemberPayPeriod: function (membershipId, period) {
      return req("POST", "/rest/v1/rpc/set_member_pay_period",
        { p_membership: membershipId, p_period: period });
    },
    setMemberPaySettings: function (membershipId, pay) {
      return req("POST", "/rest/v1/rpc/set_member_pay_settings", {
        p_membership: membershipId, p_link: null, p_pay: pay
      });
    },
    setDescendantBlocked: function (membershipId, blocked) {
      return req("POST", "/rest/v1/rpc/set_descendant_blocked",
        { p_membership: membershipId, p_blocked: !!blocked });
    },
    descendantMemberOrgs: function (membershipId) {
      return req("POST", "/rest/v1/rpc/descendant_member_orgs",
        { p_membership: membershipId });
    },
    removeDescendantOrg: function (membershipId, targetMembershipId) {
      return req("POST", "/rest/v1/rpc/remove_descendant_org",
        { p_membership: membershipId,
          p_target_membership: targetMembershipId });
    },
    myAllInvitees: function () {
      return req("POST", "/rest/v1/rpc/my_all_invitees", {});
    },
    /* ورژن 2.36: child = parent email + organization + child
       email. After delete + re-register with same email into the
       same organization, previous invitees/pending invitations
       of that organization re-link. Best-effort before SQL run. */
    claimMyInviteeLinks: function () {
      return req("POST", "/rest/v1/rpc/claim_my_invitee_links", {})
        .catch(function () { return null; });
    },
    claimMyInvitee: function (email) {
      return req("POST", "/rest/v1/rpc/claim_my_invitee",
        { p_email: String(email || "").trim().toLowerCase() });
    },
    updateMyInviteeLink: function (linkId, profile, role, branchIds, branchSet, permInvite) {
      var f = profile || {};
      return req("POST", "/rest/v1/rpc/update_my_invitee_link", {
        p_link: linkId,
        p_first_name: String(f.first_name || "").trim(),
        p_last_name: String(f.last_name || "").trim(),
        p_email: String(f.email || "").trim().toLowerCase(),
        p_role: role || "employee",
        p_branch: branchIds && branchIds.length ? branchIds[0] : null,
        p_branch_set: false
      }).then(function (r) {
        if (!branchSet) return r;
        return req("POST", "/rest/v1/rpc/set_member_branches", {
          p_membership: null, p_link: linkId,
          p_branches: branchIds && branchIds.length ? branchIds : null
        }).then(function () { return r; });
      }).then(function (r) {
        if (permInvite === undefined) return r;
        return req("POST", "/rest/v1/rpc/set_member_can_invite", {
          p_membership: null, p_link: linkId,
          p_can_invite: permInvite === "true" ? true :
            permInvite === "false" ? false : null
        }).then(function () { return r; });
      });
    },
    removeInviteeLinkCurrentOrg: function (linkId, orgId) {
      return req("POST",
        "/rest/v1/rpc/remove_invitee_link_current_org",
        { p_link: linkId, p_org: orgId });
    },
    setInviteeLinkBlocked: function (linkId, blocked) {
      return req("POST", "/rest/v1/rpc/set_invitee_link_blocked",
        { p_link: linkId, p_blocked: !!blocked });
    },
    myInviteeLinkOrgs: function (linkId) {
      return req("POST", "/rest/v1/rpc/my_invitee_link_orgs",
        { p_link: linkId });
    },
    removeInviteeLinkOrg: function (linkId, targetMembershipId) {
      return req("POST", "/rest/v1/rpc/remove_invitee_link_org",
        { p_link: linkId, p_target_membership: targetMembershipId });
    },
    /* ورژن 2.75 fallback if my_all_invitees RPC fails: pending and
       accepted invitations + memberships + my invitee links.
       A pending invitation whose email already has an account is
       waiting_acceptance, so registered people still show here;
       the pending invitation itself stays in the pending list.
       Accepted memberships show active. */
    myInviteesFallback: function () {
      var me = api.user() && api.user().id;
      var myEmail = String((api.user() || {}).email || "").toLowerCase();
      if (!me) return Promise.resolve([]);
      var inv = req("GET", "/rest/v1/invitations?or=(invited_by.eq." + encodeURIComponent(me) +
        ",invited_by_email.eq." + encodeURIComponent(myEmail) + ")" +
        "&status=in.(pending,accepted)&select=" + INVITATION_COLS + ",organizations(name)&order=expires_at.desc")
        .catch(function () { return []; });
      var mem = req("GET", "/rest/v1/memberships?invited_by=eq." + encodeURIComponent(me) +
        "&select=" + MEMBERSHIP_COLS + ",organizations(name),profiles(display_name,first_name,last_name,blocked,user_emails(email,is_primary)),membership_branches(branch_id)")
        .catch(function () { return []; });
      var links = req("GET", "/rest/v1/invitee_links?inviter_id=eq." + encodeURIComponent(me) +
        "&select=*&order=updated_at.desc")
        .catch(function () { return []; });
      return Promise.all([inv, mem, links]).then(function (all) {
        var byKey = {};
        function rowFor(email, orgId, seed) {
          var em = String(email || "").toLowerCase();
          var key = em + "|" + (orgId || "");
          if (!byKey[key]) {
            var alt = Object.keys(byKey).find(function (k) {
              var r = byKey[k];
              return r.email === em &&
                (!r.membership_org_id || !orgId);
            });
            if (alt) {
              byKey[key] = byKey[alt];
              if (orgId) byKey[key].membership_org_id = orgId;
            }
          }
          return byKey[key] || (byKey[key] = Object.assign({
            id: "", user_id: null, email: String(email || "").toLowerCase(),
            first_name: "", last_name: "", display_name: "",
            invitee_name: "", role: "employee", status: "pending",
            blocked: false, org_names: "", last_org_name: "",
            membership_id: null, membership_org_id: orgId || null,
            branch_id: null, branch_ids: null, perms: null,
            pay_settings: null, pending_count: 0, _orgs: {},
            _hasAccount: false, _synthetic: true, _invitationId: null
          }, seed || {}));
        }
        (all[2] || []).forEach(function (l) {
          if (!l.email || String(l.email).toLowerCase() === myEmail) return;
          if (l.status !== "pending" && l.status !== "accepted" && !l.invitee_id) return;
          var r = rowFor(l.email, l.org_id, { id: l.id });
          r.id = l.id; r._synthetic = false;
          r.user_id = l.invitee_id || r.user_id;
          r.invitee_name = l.invitee_name || r.invitee_name;
          r.role = l.role || r.role;
          if (l.status === "accepted") r.status = "accepted";
          if (l.org_name) { r._orgs[l.org_name] = 1; r.last_org_name = l.org_name; }
        });
        (all[0] || []).forEach(function (i) {
          var email = String(i.email || "").toLowerCase();
          if (!email || email === myEmail) return;
          var r = rowFor(email, i.org_id, { id: "invite:" + i.id });
          if (!r.id) r.id = "invite:" + i.id;
          r.invitee_name = i.invitee_name || r.invitee_name;
          r.role = i.role || r.role;
          r.branch_id = r.branch_id || i.branch_id || null;
          r.branch_ids = r.branch_ids || i.branch_ids || null;
          r.perms = r.perms || i.perms || null;
          if (!("pay_settings" in i)) r._payUnknown = true;
          r.pay_settings = r.pay_settings || i.pay_settings || null;
          if (i.status === "pending") { r.pending_count++; r._invitationId = i.id; }
          if (i.status === "accepted") r.status = "accepted";
          var org = i.organizations && i.organizations.name;
          if (org) { r._orgs[org] = 1; r.last_org_name = org; }
        });
        (all[1] || []).forEach(function (m) {
          var p = m.profiles || {};
          var emails = p.user_emails || [];
          var primary = emails.find(function (e) { return e.is_primary; }) || emails[0] || {};
          var email = String(primary.email || "").toLowerCase();
          var r = rowFor(email || ("user:" + m.user_id), m.org_id,
            { id: "member:" + m.id });
          if (!r.id) r.id = "member:" + m.id;
          if (email) r.email = email;
          r.user_id = m.user_id;
          r.first_name = p.first_name || r.first_name;
          r.last_name = p.last_name || r.last_name;
          r.display_name = p.display_name || r.display_name;
          r.role = m.role || r.role;
          r.status = "accepted";
          r.blocked = !!p.blocked || m.status === "blocked";
          r.membership_id = r.membership_id || m.id;
          if (!("pay_settings" in m)) r._payUnknown = true;
          if (m.pay_settings) r.pay_settings = m.pay_settings;
          r.membership_org_id = r.membership_org_id || m.org_id;
          var mbs = (m.membership_branches || []).map(function (x) { return x.branch_id; }).filter(Boolean);
          if (mbs.length) { r.branch_id = mbs[0]; r.branch_ids = mbs; }
          var org = m.organizations && m.organizations.name;
          if (org) { r._orgs[org] = 1; r.last_org_name = org; }
        });
        var rows = Object.keys(byKey).map(function (k) { return byKey[k]; })
          .filter(function (r, ix, a) { return a.indexOf(r) === ix; });
        var checks = rows.filter(function (r) {
          return r.pending_count > 0 && !r.membership_id && !r.user_id && r.email;
        }).map(function (r) {
          return api.emailHasAccount(r.email).then(function (v) {
            r._hasAccount = v === true || (Array.isArray(v) && v[0] === true) || !!(v && (v.email_has_account || v.has_account || v.exists));
            if (!r._hasAccount && r._invitationId)
              return api.inviteLinkInfo(r._invitationId).then(function (rw) {
                var r2 = Array.isArray(rw) ? rw[0] : rw;
                r._hasAccount = !!(r2 && r2.has_account);
              }).catch(function () {});
          }).catch(function () {
            if (!r._invitationId) return;
            return api.inviteLinkInfo(r._invitationId).then(function (rw) {
              var r2 = Array.isArray(rw) ? rw[0] : rw;
              r._hasAccount = !!(r2 && r2.has_account);
            }).catch(function () { r._hasAccount = false; });
          });
        });
        return Promise.all(checks).then(function () {
          return rows.map(function (r) {
            if (r.pending_count > 0 && !r.membership_id &&
                (r.user_id || r._hasAccount)) {
              r.status = "waiting_acceptance";
              if (!r.user_id) r.user_id = "registered:" + r.email;
            }
            r.org_names = Object.keys(r._orgs).join(", ");
            r.invitation_id = r._invitationId || null;
            delete r._orgs; delete r._hasAccount; delete r._invitationId;
            return r;
          });
        });
      });
    },
    ensureMyInviteeLink: function (invitationId) {
      return req("POST", "/rest/v1/rpc/ensure_my_invitee_link",
        { p_invitation: invitationId });
    },
    myInviteeOrgs: function (membershipId) {
      return req("POST", "/rest/v1/rpc/my_invitee_orgs",
        { p_membership: membershipId });
    },
    removeMyInviteeOrg: function (membershipId, targetMembershipId) {
      return req("POST", "/rest/v1/rpc/remove_my_invitee_org",
        { p_membership: membershipId, p_target_membership: targetMembershipId });
    },
    /* Block = status blocked + active false (RLS everywhere keys on active);
       unblock reverses both. Only this organization's membership. */
    setMemberBlocked: function (id, blocked) {
      return req("PATCH", "/rest/v1/memberships?id=eq." + encodeURIComponent(id) + "&select=" + MEMBERSHIP_COLS,
        { status: blocked ? "blocked" : "active", active: !blocked }, true,
        { "Prefer": "return=representation" }); },
    employees: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("GET", "/rest/v1/memberships?org_id=eq." + encodeURIComponent(orgId) + "&select=" + MEMBERSHIP_COLS + ",profiles(display_name)&order=role"); },
    /* ورژن 2.45: per-person invite-permission exception travels on
       the invitation (perms.can_invite) and lands on the membership
       at accept; "" = organization settings default for the role. */
    invite: function (orgId, email, role, branchIds, permInvite, opts) {
      var ids = branchIds && branchIds.length ? branchIds : null;
      var o = opts || {};
      var row = { org_id: orgId, email: email, role: role || "employee",
        branch_id: ids ? ids[0] : null, branch_ids: ids,
        status: o.status || "pending",
        invitee_name: String(o.name || "").trim(),
        language: String(o.language || "").trim(),
        invited_by: api.user() && api.user().id,
        invited_by_email: String((api.user() || {}).email || "").toLowerCase() };
      if (permInvite === "true" || permInvite === "false")
        row.perms = { can_invite: permInvite === "true" };
      return req("POST", "/rest/v1/invitations?select=" + INVITATION_COLS, row,
        true, { "Prefer": "return=representation" })
        .catch(function (e) {
          /* A draft must never silently become a sent/pending
             invitation before invitation-drafts.sql has run. */
          if (row.status === "draft") throw e;
          /* Before branch-scope.sql only the first بخش is kept. */
          if (/branch_ids|perms|invited_by_email|invitee_name|language|column|schema cache/i.test(e.message || "")) {
            delete row.branch_ids; delete row.perms; delete row.invited_by_email;
            delete row.invitee_name; delete row.language;
            return req("POST", "/rest/v1/invitations?select=" + INVITATION_COLS, row,
              true, { "Prefer": "return=representation" });
          }
          throw e;
        });
    },
    /* Manager report rows; RLS scope decides whose records come back. */
    reportRecords: function (orgId, from, to, branchId, userId) {
      if ((orgId && !isUuid(orgId)) || (branchId && !isUuid(branchId)) ||
          (userId && !isUuid(userId))) return Promise.resolve([]);
      var q = "/rest/v1/records?select=*&record_date=gte." + encodeURIComponent(from) + "&record_date=lte." + encodeURIComponent(to) + "&order=record_date,id";
      q += orgId ? "&org_id=eq." + encodeURIComponent(orgId) : "&org_id=is.null";
      if (branchId) q += "&branch_id=eq." + encodeURIComponent(branchId);
      if (userId) q += "&user_id=eq." + encodeURIComponent(userId);
      /* Page past the PostgREST 1000-row cap (همه all-time report). */
      var allRows = [], PAGE = 1000;
      function nextPage(offset) {
        return req("GET", q + "&limit=" + PAGE + "&offset=" + offset)
          .then(function (rows) {
            rows = rows || [];
            allRows = allRows.concat(rows);
            return rows.length === PAGE ? nextPage(offset + PAGE) : allRows;
          });
      }
      return nextPage(0);
    },
    uploadClockPhoto: function (blob, path) {
      var u = api.user(); if (!u || !blob || !path)
        return Promise.reject(new Error("photo upload unavailable"));
      return ensureFreshSession(false).then(function () {
        return trackLoading(fetch(cfg.url + "/storage/v1/object/clock-photos/" +
          path.split("/").map(encodeURIComponent).join("/"), {
          method: "POST",
          /* Unique timestamp path: no x-upsert. Upsert also needs
             an UPDATE storage policy; insert-only policy rejected it
             and the old caller silently swallowed that error. */
          headers: headers(true, { "Content-Type": "image/jpeg" }),
          body: blob
        }), "/storage/v1/object/clock-photos");
      }).then(function (r) {
        return r.text().then(function (txt) {
          if (!r.ok) {
            var data = null; try { data = txt ? JSON.parse(txt) : null; }
            catch (e) { data = txt; }
            var err = new Error(errorText(data, r.status));
            err.status = r.status; err.data = data; throw err;
          }
          return path;
        });
      });
    },
    clockPhotoUrl: function (path) {
      if (!path) return Promise.reject(new Error("photo unavailable"));
      return ensureFreshSession(false).then(function () {
        return trackLoading(fetch(cfg.url + "/storage/v1/object/sign/clock-photos/" +
          path.split("/").map(encodeURIComponent).join("/"), {
          method: "POST",
          headers: headers(true, { "Content-Type": "application/json" }),
          body: JSON.stringify({ expiresIn: 3600 })
        }), "/storage/v1/object/sign/clock-photos");
      }).then(function (r) {
        return r.text().then(function (txt) {
          var data = null; try { data = txt ? JSON.parse(txt) : null; }
          catch (e) { data = txt; }
          if (!r.ok) {
            var err = new Error(errorText(data, r.status));
            err.status = r.status; err.data = data; throw err;
          }
          var signed = data && (data.signedURL || data.signedUrl);
          if (!signed) throw new Error("photo unavailable");
          return signed.indexOf("http") === 0 ? signed :
            cfg.url + "/storage/v1" + (signed.charAt(0) === "/" ? "" : "/") + signed;
        });
      });
    },
    insertRecord: function (rec) {
      rec.user_id = api.user() && api.user().id;
      return req("POST", "/rest/v1/records", rec, true,
        { "Prefer": "return=representation" });
    },
    openClockRecord: function (orgId, userId) {
      if (!isUuid(orgId) || !isUuid(userId)) return Promise.resolve(null);
      return req("GET", "/rest/v1/records?select=*&org_id=eq." + encodeURIComponent(orgId) +
        "&user_id=eq." + encodeURIComponent(userId) + "&type=eq.shift&clock_out=is.null" +
        "&order=clock_in.desc&limit=1").then(function (rows) {
          return rows && rows.length ? rows[0] : null;
        });
    },
    serverNow: function () { return req("POST", "/rest/v1/rpc/server_now", {}); },
    clockPunch: function (orgId, branchId, action, clientId, punchedAt, lat, lng, timeUnverified) {
      return req("POST", "/rest/v1/rpc/clock_punch", {
        p_org: orgId, p_branch: branchId || null, p_action: action,
        p_client_id: clientId, p_punched_at: punchedAt,
        p_lat: lat == null ? null : lat, p_lng: lng == null ? null : lng,
        p_photo_path: null, p_time_unverified: !!timeUnverified
      });
    },
    attachClockPhoto: function (recordId, action, path) {
      return req("POST", "/rest/v1/rpc/attach_clock_photo", {
        p_record: recordId, p_action: action, p_photo_path: path
      });
    },
    updateOwnSale: function (id, row) {
      var u = api.user(); if (!u || !isUuid(id) || !isUuid(row.org_id))
        return Promise.reject(emptyUuidError());
      var q = "/rest/v1/records?id=eq." + encodeURIComponent(id) + "&user_id=eq." + encodeURIComponent(u.id) +
        "&org_id=eq." + encodeURIComponent(row.org_id) + "&type=eq.sale";
      return req("PATCH", q, row, true,
        { "Prefer": "return=representation" }).then(function (rows) {
          if (!rows || !rows.length) throw new Error("sale not found");
          return rows;
        });
    },
    payItemTargets: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/pay_item_targets",
        { p_org: orgId });
    },
    listPayItems: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/list_pay_items",
        { p_org: orgId });
    },
    listReportPayItems: function (orgId, membershipId) {
      if (!isUuid(orgId) || !isUuid(membershipId))
        return Promise.resolve([]);
      return req("POST",
        "/rest/v1/rpc/list_report_pay_items", {
          p_org: orgId, p_membership: membershipId
        });
    },
    savePayItem: function (id, membershipId, type, title,
                           amount, date, recurring, totalAmount, months) {
      return req("POST", "/rest/v1/rpc/save_pay_item", {
        p_id: id || null, p_membership: membershipId,
        p_type: type, p_title: title, p_amount: amount,
        p_date: date, p_recurring: !!recurring,
        p_total_amount: recurring && totalAmount != null ?
          totalAmount : null,
        p_installment_count: recurring && months ? months : null
      });
    },
    reportPeople: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/report_people",
        { p_org: orgId });
    },
    reportPersonRecords: function (membershipId, from, to) {
      if (!isUuid(membershipId)) return Promise.resolve([]);
      /* Page past the PostgREST 1000-row cap (همه all-time report). */
      var allRows = [], PAGE = 1000;
      function nextPage(offset) {
        return req("POST",
          "/rest/v1/rpc/report_person_records?limit=" + PAGE +
            "&offset=" + offset, {
            p_membership: membershipId,
            p_from: from, p_to: to
          }).then(function (rows) {
            rows = rows || [];
            allRows = allRows.concat(rows);
            return rows.length === PAGE ? nextPage(offset + PAGE) : allRows;
          });
      }
      return nextPage(0).catch(function (e) {
        if (allRows.length) throw e;
        return req("POST", "/rest/v1/rpc/report_person_records", {
          p_membership: membershipId, p_from: from, p_to: to
        });
      });
    },
    saveReportSale: function (id, membershipId, branchId,
                              date, invoice, amount, cash,
                              commissionPct, delivery) {
      return req("POST", "/rest/v1/rpc/save_report_sale", {
        p_id: id || null, p_membership: membershipId,
        p_branch: branchId || null, p_date: date,
        p_invoice: invoice || null, p_amount: amount,
        p_cash: !!cash,
        p_commission_pct: commissionPct == null ? null :
          Number(commissionPct),
        p_delivery: delivery == null ? 0 : Number(delivery)
      });
    },
    deleteReportSale: function (id) {
      return req("POST", "/rest/v1/rpc/delete_report_sale",
        { p_id: id });
    },
    /* 5.91 temporary: platform-owner manual clock edit. */
    ownerClockBranches: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/owner_clock_branches",
        { p_org: orgId });
    },
    ownerSaveClock: function (recordId, orgId, userId, branchId,
        clockIn, clockOut, inLat, inLng, outLat, outLng,
        inPhoto, outPhoto) {
      return req("POST", "/rest/v1/rpc/owner_save_clock", {
        p_record: recordId || null, p_org: orgId, p_user: userId,
        p_branch: branchId || null, p_in: clockIn,
        p_out: clockOut || null, p_in_lat: inLat, p_in_lng: inLng,
        p_out_lat: outLat, p_out_lng: outLng,
        p_in_photo: inPhoto || null, p_out_photo: outPhoto || null
      });
    },
    ownerClockMembers: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/owner_clock_members",
        { p_org: orgId });
    },
    ownerClockRecords: function (orgId, userId) {
      if (!isUuid(orgId) || !isUuid(userId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/owner_clock_records",
        { p_org: orgId, p_user: userId });
    },
    ownerUpdateClockIn: function (recordId, clockInIso, photoPath, lat, lng) {
      return req("POST", "/rest/v1/rpc/owner_update_clock_in", {
        p_record: recordId, p_clock_in: clockInIso,
        p_photo_path: photoPath || null,
        p_lat: lat == null ? null : lat, p_lng: lng == null ? null : lng
      });
    },
    uploadClockPhotoReplace: function (blob, path) {
      var u = api.user(); if (!u || !blob || !path)
        return Promise.reject(new Error("photo upload unavailable"));
      return ensureFreshSession(false).then(function () {
        return trackLoading(fetch(cfg.url + "/storage/v1/object/clock-photos/" +
          path.split("/").map(encodeURIComponent).join("/"), {
          method: "POST",
          headers: headers(true, { "Content-Type": "image/jpeg",
            "x-upsert": "true" }),
          body: blob
        }), "/storage/v1/object/clock-photos");
      }).then(function (r) {
        return r.text().then(function (txt) {
          if (!r.ok) {
            var data = null; try { data = txt ? JSON.parse(txt) : null; }
            catch (e) { data = txt; }
            var err = new Error(errorText(data, r.status));
            err.status = r.status; err.data = data; throw err;
          }
          return path;
        });
      });
    },
    manualClockEmployees: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/manual_clock_employees",
        { p_org: orgId });
    },
    saveManualClock: function (membershipId, branchId,
                               date, clockIn, clockOut) {
      return req("POST", "/rest/v1/rpc/save_manual_clock", {
        p_membership: membershipId, p_branch: branchId || null,
        p_date: date, p_in: clockIn, p_out: clockOut || null
      });
    },
    saveReportManualClock: function (membershipId, branchId,
                                     date, clockIn, clockOut) {
      return req("POST", "/rest/v1/rpc/save_report_manual_clock", {
        p_membership: membershipId, p_branch: branchId || null,
        p_date: date, p_in: clockIn, p_out: clockOut || null
      });
    },
    updateReportManualClock: function (id, membershipId, branchId,
                                       date, clockIn, clockOut) {
      return req("POST", "/rest/v1/rpc/update_report_manual_clock", {
        p_id: id, p_membership: membershipId,
        p_branch: branchId || null, p_date: date,
        p_in: clockIn, p_out: clockOut || null
      });
    },
    listManualClock: function (orgId) {
      if (!isUuid(orgId)) return Promise.resolve([]);
      return req("POST", "/rest/v1/rpc/list_manual_clock",
        { p_org: orgId });
    },
    updateManualClock: function (id, membershipId, branchId,
                                 date, clockIn, clockOut) {
      return req("POST", "/rest/v1/rpc/update_manual_clock", {
        p_id: id, p_membership: membershipId,
        p_branch: branchId || null, p_date: date,
        p_in: clockIn, p_out: clockOut || null
      });
    },
    deleteManualClock: function (id) {
      return req("POST", "/rest/v1/rpc/delete_manual_clock",
        { p_id: id });
    },
    deleteClockPunch: function (id, kind) {
      return req("POST", "/rest/v1/rpc/delete_clock_punch",
        { p_id: id, p_kind: kind });
    },
    deletePayItem: function (id) {
      return req("POST", "/rest/v1/rpc/delete_pay_item",
        { p_id: id });
    },
    deleteOwnSale: function (id, orgId) {
      var u = api.user(); if (!u || !isUuid(id) || !isUuid(orgId))
        return Promise.reject(emptyUuidError());
      var q = "/rest/v1/records?id=eq." + encodeURIComponent(id) + "&user_id=eq." + encodeURIComponent(u.id) +
        "&org_id=eq." + encodeURIComponent(orgId) + "&type=eq.sale";
      return req("DELETE", q, null, true,
        { "Prefer": "return=representation" }).then(function (rows) {
          if (!rows || !rows.length) throw new Error("sale not found");
          return rows;
        });
    },
    /* ورژن 2.35: برگرداندن پشتیبان — batch insert, stable client_id
       duplicates ignored by the server. */
    insertRecords: function (rows) {
      var uid = api.user() && api.user().id;
      rows.forEach(function (r) { r.user_id = uid; });
      return req("POST", "/rest/v1/records?on_conflict=client_id", rows, true,
        { "Prefer": "resolution=ignore-duplicates,return=representation" });
    },
    /* ورژن 2.53: پاکسازی کل دیتا لازم نیست (Davoud) — removed;
       only my own photos can be cleared. */
    myPhotoRecords: function (orgId) {
      var u = api.user(); if (!u || (orgId && !isUuid(orgId))) return Promise.resolve([]);
      var q = "/rest/v1/records?select=id,photo_path&user_id=eq." + encodeURIComponent(u.id) +
        "&photo_path=not.is.null" +
        (orgId ? "&org_id=eq." + encodeURIComponent(orgId) : "&org_id=is.null");
      return req("GET", q);
    },
    clearMyPhotos: function (orgId) {
      var u = api.user(); if (!u) return Promise.reject(new Error("Sign in first"));
      if (orgId && !isUuid(orgId)) return Promise.reject(emptyUuidError());
      var q = "/rest/v1/records?user_id=eq." + encodeURIComponent(u.id) +
        "&photo_path=not.is.null" +
        (orgId ? "&org_id=eq." + encodeURIComponent(orgId) : "&org_id=is.null");
      return req("PATCH", q, { photo_path: null }, true,
        { "Prefer": "return=representation" });
    },
    rates: function (orgId, userId) {
      if (!isUuid(orgId) || !isUuid(userId)) return Promise.resolve([]);
      return req("GET", "/rest/v1/rates?org_id=eq." + encodeURIComponent(orgId) + "&user_id=eq." + encodeURIComponent(userId) + "&select=*&order=effective_from"); }
  };
  return api;
})();
if (typeof module !== "undefined") module.exports = WGSupa;
