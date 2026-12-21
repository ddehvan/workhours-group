"use strict";
/* User profile fields (Davoud, Dec 20 2026): first/last name required
   at invite registration (ورژن 2.21: no phone, no gender there —
   «جنسیت لازم نیست و ایمیل لازم است نه شماره تلفن»). Phone/gender
   remain optional in the profile; existing values are kept. */
var WGProfile = (function () {
  var GENDERS = ["female", "male", "prefer_not_to_say"];
  /* Basic phone check: optional leading +, digits with spaces, dashes,
     dots or parentheses allowed; 7 to 15 digits. Stored formatted (ورژن 2.11). */
  function validPhone(phone) {
    var s = String(phone || "").trim();
    if (!/^\+?[0-9\s().-]+$/.test(s)) return false;
    var digits = s.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }
  function composeName(first, last) {
    return [String(first || "").trim(), String(last || "").trim()]
      .filter(Boolean).join(" ");
  }
  /* Split an old single display name into first/last for the form. */
  function splitName(displayName) {
    var parts = String(displayName || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return { first: "", last: "" };
    return { first: parts[0], last: parts.slice(1).join(" ") };
  }
  function validGender(g) { return GENDERS.indexOf(g) >= 0; }
  /* ورژن 2.11 live phone formatting (Davoud Dec 20 11:43: «چرا فرمت
     شماره تلفن نمی آید؟»). North American numbers format as
     +1 XXX-XXX-XXXX while typing/pasting/autofilling; other
     international numbers keep their + and are grouped, not mangled. */
  var COUNTRY_CODES = ["971","966","994","995","380","420","374","375","964","972","852","886","353","358","351","420","421","385","386","381","382","389","355","370","371","372","98","90","44","49","33","91","92","86","81","82","61","55","52","34","39","31","46","47","45","41","43","32","48","20","93","94","95","62","63","64","65","66","84","27","54","56","57","51","58","7"];
  function groupRest(d) {
    var out = [];
    while (d.length > 4) { out.push(d.slice(0, 3)); d = d.slice(3); }
    if (d) out.push(d);
    return out.join(" ");
  }
  function formatPhone(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    var plus = raw.charAt(0) === "+" || raw.indexOf("00") === 0;
    var digits = raw.replace(/\D/g, "");
    if (raw.indexOf("00") === 0) digits = digits.slice(2);
    if (!digits) return plus ? "+" : "";
    /* North American: +1 / 1 followed by 10 digits, or a bare
       10-digit (or partially typed) number not starting with 0. */
    var na = null;
    if (digits.charAt(0) === "1" && digits.length <= 11) na = digits.slice(1);
    else if (!plus && digits.charAt(0) !== "0" && digits.length <= 10) na = digits;
    if (na !== null) {
      if (!na) return "+1";
      var out = "+1 " + na.slice(0, 3);
      if (na.length > 3) out += "-" + na.slice(3, 6);
      if (na.length > 6) out += "-" + na.slice(6, 10);
      return out;
    }
    if (plus) {
      for (var i = 0; i < COUNTRY_CODES.length; i++) {
        var cc = COUNTRY_CODES[i];
        if (digits.indexOf(cc) === 0 && digits.length > cc.length) {
          return "+" + cc + " " + groupRest(digits.slice(cc.length));
        }
      }
      return "+" + groupRest(digits);
    }
    return groupRest(digits);
  }
  /* Apply one edit (typing, paste, autofill, backspace) and return the
     formatted value plus cursor position, keeping the cursor after the
     same digit it was after. Backspacing over a separator deletes the
     digit before it instead of getting stuck re-inserting it. */
  function applyPhoneEdit(prevValue, newValue, cursor, inputType) {
    var prev = String(prevValue || ""), next = String(newValue || "");
    var pos = cursor == null ? next.length : cursor;
    var digitsBefore = next.slice(0, pos).replace(/\D/g, "").length;
    var prevDigits = prev.replace(/\D/g, "");
    var nextDigits = next.replace(/\D/g, "");
    if (inputType === "deleteContentBackward" && nextDigits === prevDigits &&
        digitsBefore > 0 && next.length < prev.length) {
      /* Only a separator was deleted: remove the digit before cursor. */
      var cut = 0, seen = 0;
      for (var i = 0; i < next.length; i++) {
        if (/\d/.test(next.charAt(i))) { seen++; if (seen === digitsBefore) { cut = i; break; } }
      }
      next = next.slice(0, cut) + next.slice(cut + 1);
      digitsBefore--;
    }
    var formatted = formatPhone(next);
    /* Bare NA numbers gain a leading +1 digit when formatted. */
    var rawDigits = next.replace(/\D/g, "");
    if (formatted.indexOf("+1") === 0 && rawDigits.charAt(0) !== "1" &&
        next.trim().charAt(0) !== "+") digitsBefore++;
    var outPos = formatted.length, count = 0;
    if (digitsBefore <= 0) outPos = 0;
    else {
      for (var j = 0; j < formatted.length; j++) {
        if (/\d/.test(formatted.charAt(j))) { count++; if (count === digitsBefore) { outPos = j + 1; break; } }
      }
    }
    return { value: formatted, cursor: outPos };
  }
  /* Fields still missing, reading profile columns first and the auth
     user_metadata (filled at registration) as fallback, so the app
     works before the profile-fields SQL update is run. */
  function fieldsOf(profile, meta) {
    profile = profile || {}; meta = meta || {};
    var split = splitName(profile.display_name || meta.display_name || "");
    return {
      first_name: profile.first_name || meta.first_name || split.first,
      last_name: profile.last_name || meta.last_name || split.last,
      phone: profile.phone || meta.phone || "",
      gender: profile.gender || meta.gender || ""
    };
  }
  function missing(profile, meta) {
    var f = fieldsOf(profile, meta), out = [];
    if (!f.first_name) out.push("first_name");
    if (!f.last_name) out.push("last_name");
    /* Inside the account these are completed in ویرایش پروفایل
       (Davoud Dec 20: «داخل اکانت که رفت اینها را کامل میکند»);
       prompt only, never blocks registration or sign-in. */
    if (!validPhone(f.phone)) out.push("phone");
    if (!validGender(f.gender)) out.push("gender");
    return out;
  }
  function complete(fields) {
    fields = fields || {};
    return !!(String(fields.first_name || "").trim() &&
      String(fields.last_name || "").trim());
  }
  return { GENDERS: GENDERS, validPhone: validPhone, formatPhone: formatPhone,
    applyPhoneEdit: applyPhoneEdit, composeName: composeName,
    splitName: splitName, validGender: validGender, fieldsOf: fieldsOf,
    missing: missing, complete: complete };
})();
if (typeof module !== "undefined" && module.exports) module.exports = WGProfile;
