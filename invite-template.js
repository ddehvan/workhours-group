"use strict";
/* Editable invitation message templates with automatic variables. */
var WGInvite = (function () {
  var VARIABLES = ["name", "organization", "role", "branch", "link", "inviter", "email"];
  var DEFAULTS = {
    en: "Hello {{name}},\n\nI invite you to join {{organization}} on the Payroll app as {{role}} ({{branch}}). Please open this link, create your account with this same email address ({{email}}), and accept the invitation:\n{{link}}\n\nThank you,\n{{inviter}}",
    fa: "سلام {{name}}،\n\nشما را به مجموعه‌ی {{organization}} در برنامه‌ی Payroll با نقش {{role}} ({{branch}}) دعوت می‌کنم. لطفاً این لینک را باز کنید، با همین ایمیل ({{email}}) حساب بسازید و دعوت را بپذیرید:\n{{link}}\n\nبا سپاس،\n{{inviter}}",
    tr: "Merhaba {{name}},\n\n{{organization}} için hazırladığımız Payroll uygulamasında {{role}} olarak sizi davet ediyorum ({{branch}}). Lütfen bu bağlantıyı açın, aynı e-posta adresinizle ({{email}}) hesap oluşturun ve daveti kabul edin:\n{{link}}\n\nTeşekkürler,\n{{inviter}}"
  };
  function defaultTemplate(lang) { return DEFAULTS[lang] || DEFAULTS.en; }
  function languageLabel(appLang, code, names) {
    names = names || {};
    return (names[appLang] && names[appLang][code]) ||
      (names.en && names.en[code]) || String(code || "").toUpperCase();
  }
  function renderTemplate(text, vars) {
    vars = vars || {};
    return String(text == null ? "" : text).replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key] == null ? "" : vars[key]) : m;
    });
  }
  return { VARIABLES: VARIABLES, DEFAULTS: DEFAULTS,
    defaultTemplate: defaultTemplate, renderTemplate: renderTemplate, languageLabel: languageLabel };
})();
if (typeof module !== "undefined") module.exports = WGInvite;
