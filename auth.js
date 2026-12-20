"use strict";
/* Public landing + real email auth + the signed-in user's own spaces.
   No organization or demo data is shown before sign-in. The demo opens only
   from its clearly labelled button after sign-in. */
(function () {
  var host = document.getElementById("authCard");
  if (!host || typeof WGSupa === "undefined") return;
  var STR = {
    en: { welcome: "Welcome to Work Hours Group",
      intro: "Clock in and out, record sales, and calculate pay for your team. Sign up with your email, or sign in if you already have an account.",
      chips: ["Clock in / out", "Sales & commission", "Flexible payroll", "Manager reports"],
      signInTitle: "Sign in / Sign up", checking: "Checking server...",
      connected: "Server connected.", tablesMissing: "Server reachable, but tables are not ready yet.",
      name: "Name", email: "Email", password: "Password", confirmPassword: "Confirm password", showPassword: "Show password", hidePassword: "Hide password", mismatch: "Passwords do not match.", signIn: "Sign in", signUp: "Create account",
      signOut: "Sign out", resend: "Resend confirmation email", resent: "Confirmation email sent again; tap its link, then sign in.", needEmail: "Enter your email first.", confirm: "Confirmation email sent; tap its link, then sign in.",
      mySpaces: "My spaces", personal: "Personal space",
      noOrgs: "You have no organization yet. Create your first organization below, or wait for an invitation from your manager.",
      noOrgsUser: "You have no organization yet. When your manager invites you, it will appear here.",
      createOrg: "Create organization", orgName: "Organization name", currency: "Currency",
      timezone: "Timezone", managerEmail: "Manager invite email (optional)", create: "Create",
      created: "Organization created.", role: "Role",
      demoOpen: "Open demo (sample data)", demoClose: "Close demo",
      demoNote: "Demo uses sample data on this device only; it is not your real data." },
    fa: { welcome: "به ساعت کاری گروهی خوش آمدید",
      intro: "ورود و خروج، ثبت فروش و محاسبه‌ی حقوق تیم شما. با ایمیل خودتان ثبت‌نام کنید، یا اگر حساب دارید وارد شوید.",
      chips: ["ورود و خروج", "فروش و پورسانت", "حقوق انعطاف‌پذیر", "گزارش مدیر"],
      signInTitle: "ورود / ثبت‌نام", checking: "در حال بررسی سرور...",
      connected: "سرور وصل است.", tablesMissing: "سرور در دسترس است، ولی جدول‌ها هنوز آماده نیستند.",
      name: "نام", email: "ایمیل", password: "رمز", confirmPassword: "تکرار رمز", showPassword: "نمایش رمز", hidePassword: "پنهان کردن رمز", mismatch: "رمزها یکی نیستند.", signIn: "ورود", signUp: "ایجاد حساب",
      signOut: "خروج", resend: "ارسال دوباره ایمیل تأیید", resent: "ایمیل تأیید دوباره فرستاده شد؛ روی لینک آن بزنید و بعد وارد شوید.", needEmail: "اول ایمیل خودتان را وارد کنید.", confirm: "ایمیل تأیید برایتان فرستاده شد؛ روی لینک آن بزنید و بعد وارد شوید.",
      mySpaces: "فضاهای من", personal: "فضای شخصی",
      noOrgs: "هنوز مجموعه‌ای ندارید. اولین مجموعه‌ی خود را پایین بسازید، یا منتظر دعوت مدیرتان بمانید.",
      noOrgsUser: "هنوز مجموعه‌ای ندارید. وقتی مدیرتان دعوت کند، اینجا دیده می‌شود.",
      createOrg: "ساخت مجموعه", orgName: "نام مجموعه", currency: "ارز",
      timezone: "منطقه‌ی زمانی", managerEmail: "ایمیل دعوت مدیر (اختیاری)", create: "بساز",
      created: "مجموعه ساخته شد.", role: "نقش",
      demoOpen: "باز کردن نمونه‌ی نمایشی (داده‌ی نمونه)", demoClose: "بستن نمونه‌ی نمایشی",
      demoNote: "نمونه‌ی نمایشی فقط داده‌ی نمونه روی همین دستگاه است و اطلاعات واقعی شما نیست." },
    tr: { welcome: "Grup Çalışma Saatlerine hoş geldiniz",
      intro: "Giriş çıkış, satış kaydı ve ekibiniz için ücret hesaplama. E-postanızla kayıt olun veya hesabınız varsa giriş yapın.",
      chips: ["Giriş / çıkış", "Satış ve komisyon", "Esnek ücret", "Yönetici raporları"],
      signInTitle: "Giriş / Kayıt", checking: "Sunucu kontrol ediliyor...",
      connected: "Sunucu bağlı.", tablesMissing: "Sunucuya ulaşılıyor ama tablolar hazır değil.",
      name: "Ad", email: "E-posta", password: "Şifre", confirmPassword: "Şifreyi tekrar girin", showPassword: "Şifreyi göster", hidePassword: "Şifreyi gizle", mismatch: "Şifreler uyuşmuyor.", signIn: "Giriş yap", signUp: "Hesap oluştur",
      signOut: "Çıkış yap", resend: "Onay e-postasını yeniden gönder", resent: "Onay e-postası yeniden gönderildi; bağlantıya dokunup giriş yapın.", needEmail: "Önce e-postanızı girin.", confirm: "Onay e-postası gönderildi; bağlantıya dokunup giriş yapın.",
      mySpaces: "Alanlarım", personal: "Kişisel alan",
      noOrgs: "Henüz kuruluşunuz yok. İlk kuruluşunuzu aşağıda oluşturun veya yöneticinizin davetini bekleyin.",
      noOrgsUser: "Henüz kuruluşunuz yok. Yöneticiniz davet edince burada görünür.",
      createOrg: "Kuruluş oluştur", orgName: "Kuruluş adı", currency: "Para birimi",
      timezone: "Saat dilimi", managerEmail: "Yönetici davet e-postası (isteğe bağlı)", create: "Oluştur",
      created: "Kuruluş oluşturuldu.", role: "Rol",
      demoOpen: "Demoyu aç (örnek veri)", demoClose: "Demoyu kapat",
      demoNote: "Demo yalnızca bu cihazda örnek veri kullanır; gerçek veriniz değildir." }
  };
  function lang() { return document.documentElement.lang || "en"; }
  function t(k) { return (STR[lang()] && STR[lang()][k]) || STR.en[k] || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var status = "", msg = "", msgErr = false, spaces = null, mode = "in", keep = {name:"",email:""};

  function publicHtml() {
    return '<section class="hero"><h2>' + t("welcome") + "</h2><p>" + t("intro") + "</p><p>" +
      t("chips").map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("") + "</p></section>";
  }
  function spacesHtml() {
    if (!spaces) return '<p class="small">' + t("checking") + "</p>";
    var orgs = spaces.orgs || [];
    var rows = '<div class="spaceRow"><span>' + t("personal") + '</span><span class="chip">' + t("personal") + "</span></div>" +
      orgs.map(function (o) {
        return '<div class="spaceRow"><span>' + esc(o.name) + " (" + esc(o.currency || "CAD") + ')</span>' +
          '<span class="chip">' + t("role") + ": " + esc(o.myRole || "") + "</span></div>"; }).join("");
    var empty = orgs.length ? "" : '<p class="small">' + (spaces.owner ? t("noOrgs") : t("noOrgsUser")) + "</p>";
    var create = spaces.owner ?
      '<h2 style="margin-top:16px">' + t("createOrg") + '</h2>' +
      '<label class="f">' + t("orgName") + '</label><input id="newOrgName" autocomplete="organization">' +
      '<label class="f">' + t("currency") + '</label><select id="newOrgCurrency">' +
      ["CAD", "USD", "EUR", "GBP"].map(function (c) { return "<option" + (c === "CAD" ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" +
      '<label class="f">' + t("timezone") + '</label><select id="newOrgTz">' +
      ["America/Toronto", "America/Vancouver", "America/New_York", "America/Chicago", "America/Los_Angeles", "Europe/London", "Asia/Tehran", "Europe/Istanbul"]
        .map(function (z) { return "<option" + (z === "America/Toronto" ? " selected" : "") + ">" + z + "</option>"; }).join("") + "</select>" +
      '<label class="f">' + t("managerEmail") + '</label><input id="newOrgMgr" type="email" autocomplete="email">' +
      '<button class="bigBtn teal" id="createOrgBtn" type="button">' + t("create") + "</button>" : "";
    return '<section class="card"><h2>' + t("mySpaces") + "</h2>" + rows + empty + create + "</section>";
  }
  var EYE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.2A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 3.9M6.6 6.9A16.9 16.9 0 0 0 2 12s3.5 7 10 7c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function passwordField(id, labelKey, autocomplete) {
    return '<label class="f" for="' + id + '">' + t(labelKey) + '</label>' +
      '<div class="passWrap"><input id="' + id + '" type="password" autocomplete="' + autocomplete + '">' +
      '<button class="passToggle" type="button" data-target="' + id + '" aria-label="' + esc(t("showPassword")) +
      '" title="' + esc(t("showPassword")) + '" aria-pressed="false">' + EYE + "</button></div>";
  }
  function render() {
    var u = WGSupa.user();
    var demoBtn = u ? '<section class="card"><button class="bigBtn light" id="demoToggle" type="button">' +
      (window.WGDemo && WGDemo.isOpen() ? t("demoClose") : t("demoOpen")) + '</button>' +
      '<p class="small">' + t("demoNote") + "</p></section>" : "";
    host.innerHTML = (u ? "" : publicHtml()) +
      '<section class="card"><h2>' + (u ? esc(u.email) : t("signInTitle")) + "</h2>" +
      '<p class="small">' + esc(status) + "</p>" +
      (msg ? '<div class="msg ' + (msgErr ? "err" : "ok") + '">' + esc(msg) + "</div>" : "") +
      (u ? '<button class="bigBtn light" id="supaOut" type="button">' + t("signOut") + "</button>"
         : '<div class="authTabs"><button type="button" id="tabIn" class="' + (mode === "in" ? "sel" : "") + '">' + t("signIn") + "</button>" +
           '<button type="button" id="tabUp" class="' + (mode === "up" ? "sel" : "") + '">' + t("signUp") + "</button></div>" +
           (mode === "up" ? '<label class="f">' + t("name") + '</label><input id="supaName" autocomplete="name" value="' + esc(keep.name) + '">' : "") +
           '<label class="f">' + t("email") + '</label><input id="supaEmail" type="email" autocomplete="email" value="' + esc(keep.email) + '">' +
           passwordField("supaPass", "password", mode === "up" ? "new-password" : "current-password") +
           (mode === "up" ? passwordField("supaPass2", "confirmPassword", "new-password") : "") +
           '<button class="bigBtn teal" id="' + (mode === "up" ? "supaUp" : "supaIn") + '" type="button">' + (mode === "up" ? t("signUp") : t("signIn")) + "</button>" +
           '<button class="bigBtn light" id="supaResend" type="button">' + t("resend") + "</button>") +
      "</section>" + (u ? spacesHtml() + demoBtn : "");
    bind();
  }
  function bind() {
    var b;
    Array.prototype.forEach.call(document.querySelectorAll(".passToggle"), function (btn) {
      btn.onclick = function () {
        var input = document.getElementById(btn.getAttribute("data-target"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = show ? EYE_OFF : EYE;
        btn.setAttribute("aria-pressed", show ? "true" : "false");
        btn.setAttribute("aria-label", t(show ? "hidePassword" : "showPassword"));
        btn.setAttribute("title", t(show ? "hidePassword" : "showPassword"));
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
      };
    });
    if ((b = document.getElementById("supaOut"))) b.onclick = function () {
      if (window.WGDemo) WGDemo.close();
      WGSupa.signOut().then(function () { location.reload(); }); };
    if ((b = document.getElementById("tabIn"))) b.onclick = function () { saveKeep(); mode = "in"; msg = ""; render(); };
    if ((b = document.getElementById("tabUp"))) b.onclick = function () { saveKeep(); mode = "up"; msg = ""; render(); };
    if ((b = document.getElementById("supaIn"))) b.onclick = function () { go(false); };
    if ((b = document.getElementById("supaUp"))) b.onclick = function () { go(true); };
    if ((b = document.getElementById("supaResend"))) b.onclick = function () {
      var email = document.getElementById("supaEmail").value.trim();
      if (!email) { msg = t("needEmail"); msgErr = true; render(); return; }
      WGSupa.resendConfirmation(email).then(function () {
        msg = t("resent"); msgErr = false; render();
      }).catch(function (e) { msg = e.message; msgErr = true; render(); });
    };
    if ((b = document.getElementById("demoToggle"))) b.onclick = function () {
      if (WGDemo.isOpen()) WGDemo.close(); else WGDemo.open(); render(); };
    if ((b = document.getElementById("createOrgBtn"))) b.onclick = createOrg;
  }
  function saveKeep() {
    var e = document.getElementById("supaEmail"), n = document.getElementById("supaName");
    if (e) keep.email = e.value; if (n) keep.name = n.value;
  }
  function go(signup) {
    saveKeep();
    var email = document.getElementById("supaEmail").value.trim();
    var pass = document.getElementById("supaPass").value;
    var nameEl = document.getElementById("supaName");
    var name = nameEl ? nameEl.value.trim() : "";
    if (signup && pass !== document.getElementById("supaPass2").value) {
      msg = t("mismatch"); msgErr = true; render(); return;
    }
    (signup ? WGSupa.signUp(email, pass, name) : WGSupa.signIn(email, pass))
      .then(function (data) {
        if (signup && !data.access_token) { msg = t("confirm"); msgErr = false; render(); return; }
        return WGSupa.ensureProfile(name, lang()).catch(function () {}).then(function () { location.reload(); });
      })
      .catch(function (e) { msg = e.message; msgErr = true; render(); });
  }
  function loadSpaces() {
    var u = WGSupa.user(); if (!u) return Promise.resolve();
    return WGSupa.ensureProfile("", lang()).catch(function () {})
      .then(function () { return Promise.all([WGSupa.myProfile(), WGSupa.myOrganizations()]); })
      .then(function (r) {
        spaces = { owner: !!(r[0] && r[0].platform_owner), orgs: r[1] || [] };
        render();
      })
      .catch(function (e) { spaces = { owner: false, orgs: [] }; msg = e.message; msgErr = true; render(); });
  }
  function createOrg() {
    var name = document.getElementById("newOrgName").value.trim();
    var currency = document.getElementById("newOrgCurrency").value;
    var tz = document.getElementById("newOrgTz").value;
    var mgr = document.getElementById("newOrgMgr").value.trim();
    if (!name) return;
    var u = WGSupa.user();
    WGSupa.createOrganization(name, null, {})
      .then(function (rows) {
        var org = Array.isArray(rows) ? rows[0] : null;
        if (!org || !org.id) throw new Error((rows && (rows.message || rows.msg)) || "Create failed");
        /* Owner joins as manager so the organization is visible under RLS,
           then currency/timezone are set, then the manager invite is sent. */
        return WGSupa.addMembership(org.id, u.id, "manager", "all").then(function () {
          return fetch(WGSupabaseConfig.url + "/rest/v1/organizations?id=eq." + org.id, {
            method: "PATCH",
            headers: { "apikey": WGSupabaseConfig.publishableKey,
              "Authorization": "Bearer " + WGSupa.session().access_token,
              "Content-Type": "application/json", "Prefer": "return=minimal" },
            body: JSON.stringify({ currency: currency, timezone: tz }) });
        }).then(function () {
          if (mgr && mgr.toLowerCase() !== String(u.email).toLowerCase())
            return WGSupa.invite(org.id, mgr, "manager", null);
        });
      })
      .then(function () { msg = t("created"); msgErr = false; return loadSpaces(); })
      .catch(function (e) { msg = e.message; msgErr = true; render(); });
  }
  document.addEventListener("wg-lang-change", render);
  status = t("checking"); render();
  /* Returning from a confirmation-email link signs the user in directly. */
  WGSupa.captureRedirect().then(function (r) {
    if (r && r.error) { msg = r.error; msgErr = true; render(); }
    else if (r && r.signedIn) { render(); loadSpaces(); }
  }).catch(function () {});
  WGSupa.health().then(function () { return WGSupa.tablesReady(); })
    .then(function (ready) {
      status = ready ? t("connected") : t("tablesMissing"); render();
      if (ready) return loadSpaces();
    })
    .catch(function (e) { status = e.message; render(); });
})();
