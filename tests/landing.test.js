"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(cond, label) { n++; if (!cond) throw new Error("FAIL: " + label); }

const auth = read("auth.js");
const index = read("index.html");
const sw = read("sw.js");
const css = read("styles.css");

// Prototype 1.9/2.0: public landing is sign-in only in wording too
ok(auth.includes('signInTitle: "ورود"'), "FA title is sign-in only");
ok(auth.includes('signInTitle: "Giriş"'), "TR title is sign-in only");
ok(auth.includes('signInTitle: "Sign in"'), "EN title is sign-in only");
ok(!auth.includes("ورود / ثبت‌نام"), "no FA sign-up wording in title");
ok(!auth.includes("Giriş / Kayıt"), "no TR sign-up wording in title");
ok(!auth.includes("با ایمیل خودتان ثبت‌نام کنید"), "FA intro has no open registration");
ok(!auth.includes("E-postanızla kayıt olun"), "TR intro has no open registration");

// ورژن 2.78: no resend-confirmation button anywhere (Davoud: user does not need it)
ok(!auth.includes("supaResend"), "no resend-confirmation button");
ok(!auth.includes('t("resend")'), "no resend label rendered");

ok(index.includes("Version 2.78"), "version 2.68");
ok(sw.includes("workhours-group-v117"), "cache v107");
// Prototype 2.0: no button-like chips on the welcome card
ok(!auth.includes("chips:"), "no chips strings in any language");
ok(!auth.includes('t("chips")'), "welcome card does not render chips");
ok(!auth.includes("ورود و خروج\", \"فروش و پورسانت"), "FA chips gone");
ok(auth.includes('t("welcome")') && auth.includes('t("intro")'), "welcome title and intro kept");
// version label says ورژن/Version, never نمونه/Prototype
const appJs = read("app.js");
ok(appJs.includes('version:"ورژن 2.78"'), "FA version label ورژن 2.78");
ok(appJs.includes('version:"Version 2.78"'), "EN version label Version 2.78");
ok(appJs.includes('version:"Versiyon 2.78"'), "TR version label Versiyon 2.78");
ok(!appJs.includes('version:"نمونه') && !appJs.includes('version:"Prototype') && !appJs.includes('version:"Prototip'), "no prototype word in version label");
console.log("landing.test.js: " + n + " checks passed");

/* ورژن 2.78: name tap -> profile; bottom nav like Work Hours */
ok(index.includes('id="headerUser"'), "header user corner present");
ok(auth.includes('document.getElementById("headerUser")'), "header user tap -> profile");
ok(!auth.includes("userNameBtn"), "no big name button in card");
ok(css.includes(".headerUser{") && css.includes("background:none;border:0"), "header user plain, no button styling");
ok(css.includes("#headerUserName{font-size:12px") && css.includes("#headerUserEmail{font-size:10.5px"), "name small, email smaller under it");
ok(auth.includes('orgTab="user"'), "name tap opens user/profile section");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");
ok(styles.includes("max-width:640px") && styles.includes("background:#e2f2f4;color:#0b5560"),
  "bottom nav matches Work Hours bar and active pill");
ok(auth.includes("NAV_ICONS") && auth.includes('"on sel"'), "bottom nav has icons above labels");

/* ورژن 2.78: demo removed entirely (Davoud) */
const fs2 = require("fs");
ok(!index.includes("demoControls") && !index.includes("seed.js") && !index.includes("logic.js"), "no demo controls/scripts in index");
ok(!auth.includes("demoToggle") && !auth.includes("WGDemo") && !auth.includes("demoOpen"), "no demo entry in auth");
ok(!appJs.includes("WGDemo") && !appJs.includes("WGSeed"), "app.js is header/language only");
ok(!fs2.existsSync(__dirname + "/../seed.js") && !fs2.existsSync(__dirname + "/../logic.js"), "demo data/logic files deleted");
console.log("no-demo tests passed");
