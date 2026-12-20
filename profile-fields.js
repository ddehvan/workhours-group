"use strict";
/* User profile fields (Davoud, Dec 20 2026): first name, last name,
   phone number and gender are recorded for every user. Required at
   invite registration; existing users complete them in the profile. */
var WGProfile = (function () {
  var GENDERS = ["female", "male", "prefer_not_to_say"];
  /* Basic phone check: optional leading +, digits with spaces, dashes,
     dots or parentheses allowed; 7 to 15 digits. Stored as entered. */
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
    if (!validPhone(f.phone)) out.push("phone");
    if (!validGender(f.gender)) out.push("gender");
    return out;
  }
  function complete(fields) {
    fields = fields || {};
    return !!(String(fields.first_name || "").trim() &&
      String(fields.last_name || "").trim() &&
      validPhone(fields.phone) && validGender(fields.gender));
  }
  return { GENDERS: GENDERS, validPhone: validPhone, composeName: composeName,
    splitName: splitName, validGender: validGender, fieldsOf: fieldsOf,
    missing: missing, complete: complete };
})();
if (typeof module !== "undefined" && module.exports) module.exports = WGProfile;
