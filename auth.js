"use strict";
/* Real email auth card + server status. Demo data below stays labelled DEMO
   until tables exist and the user is signed in. */
(function () {
  var host = document.getElementById("authCard");
  if (!host || typeof WGSupa === "undefined") return;
  function fa() { return document.documentElement.lang === "fa"; }
  function render(status, msg, err) {
    var u = WGSupa.user();
    host.innerHTML = '<section class="card"><h2>' + (fa() ? "ورود واقعی با ایمیل (Supabase)" : "Real email sign-in (Supabase)") + "</h2>" +
      '<p class="small" id="supaStatus">' + status + "</p>" +
      (msg ? '<div class="msg ' + (err ? "err" : "ok") + '">' + msg + "</div>" : "") +
      (u ? '<p><b>' + u.email + '</b></p><button class="bigBtn light" id="supaOut" type="button">' +
            (fa() ? "خروج" : "Sign out") + "</button>"
         : '<label class="f">' + (fa() ? "نام" : "Name") + '</label><input id="supaName" autocomplete="name">' +
           '<label class="f">Email</label><input id="supaEmail" type="email" autocomplete="email">' +
           '<label class="f">' + (fa() ? "رمز" : "Password") + '</label><input id="supaPass" type="password" autocomplete="current-password">' +
           '<button class="bigBtn teal" id="supaIn" type="button">' + (fa() ? "ورود" : "Sign in") + "</button>" +
           '<button class="bigBtn light" id="supaUp" type="button">' + (fa() ? "ثبت‌نام" : "Sign up") + "</button>");
    var b;
    if ((b = document.getElementById("supaOut"))) b.onclick = function () {
      WGSupa.signOut().then(function () { location.reload(); }); };
    if ((b = document.getElementById("supaIn"))) b.onclick = function () { go(false); };
    if ((b = document.getElementById("supaUp"))) b.onclick = function () { go(true); };
  }
  function go(signup) {
    var email = document.getElementById("supaEmail").value.trim();
    var pass = document.getElementById("supaPass").value;
    var name = document.getElementById("supaName").value.trim();
    (signup ? WGSupa.signUp(email, pass, name) : WGSupa.signIn(email, pass))
      .then(function (data) {
        if (signup && !data.access_token)
          return render(window.__wgSupaStatus || "", fa() ?
            "ایمیل تأیید برایتان فرستاده شد؛ روی لینک آن بزنید و بعد وارد شوید." :
            "Confirmation email sent; tap its link, then sign in.", false);
        return WGSupa.tablesReady().then(function (ready) {
          if (ready) return WGSupa.ensureProfile(name, document.documentElement.lang);
        }).then(function () { location.reload(); });
      })
      .catch(function (e) { render(window.__wgSupaStatus || "", e.message, true); });
  }
  render(fa() ? "در حال بررسی سرور..." : "Checking server...");
  WGSupa.health().then(function (h) {
    return WGSupa.tablesReady().then(function (ready) {
      var s = ready
        ? (fa() ? "سرور وصل است و جدول‌ها آماده‌اند." : "Server connected, tables ready.")
        : (fa() ? "سرور وصل است، ولی جدول‌ها هنوز ساخته نشده‌اند: فایل supabase/setup.sql را یک بار در SQL Editor بچسبانید. تا آن وقت داده‌های پایین نمایشی‌اند."
                : "Server reachable, tables not created yet: paste supabase/setup.sql once in the SQL Editor. Data below is DEMO until then.");
      window.__wgSupaStatus = s;
      var banner = document.getElementById("demoBanner");
      if (banner && !ready) banner.textContent = "DEMO — " + s;
      render(s + (h && h.external && h.external.email ? "" : " (email auth off)"));
    });
  }).catch(function (e) { render((fa() ? "سرور در دسترس نیست: " : "Server unreachable: ") + e.message, "", true); });
})();
