"use strict";
/* Strong password policy (Davoud, Dec 20 2026): at least 8 characters with
   a lowercase letter, an uppercase letter, a digit and a special character.
   Used at invite registration and change-password. */
var WGPassword = (function () {
  function checks(pw) {
    pw = String(pw || "");
    return {
      min: pw.length >= 8,
      lower: /[a-z]/.test(pw),
      upper: /[A-Z]/.test(pw),
      digit: /[0-9]/.test(pw),
      special: /[^A-Za-z0-9]/.test(pw)
    };
  }
  function strong(pw) {
    var c = checks(pw);
    return c.min && c.lower && c.upper && c.digit && c.special;
  }
  return { checks: checks, strong: strong };
})();
if (typeof module !== "undefined" && module.exports) module.exports = WGPassword;
