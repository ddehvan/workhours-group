"use strict";
/* ورژن 2.44: members/invitees search+filter (Davoud: «اگر اعضا زیاد
   شوند مثلا ۱۰۰۰ تا پیدا کردنشان سخت و شلوغ میشود»).
   Pure filter over normalized rows {name,email,role,branchId,
   branchNames,inviter}; auth.js renders controls + «نمایش بیشتر». */
var WGMemberSearch = (function () {
  var PAGE = 50;
  function normalize(value) {
    if (typeof WGOrgSearch !== "undefined") return WGOrgSearch.normalize(value);
    return String(value == null ? "" : value).toLowerCase().trim();
  }
  function matches(row, f) {
    f = f || {};
    var q = normalize(f.q);
    if (q) {
      var hay = normalize([row.name, row.email, row.inviter].join(" "));
      if (hay.indexOf(q) < 0) return false;
    }
    if (f.role && row.role !== f.role) return false;
    if (f.branch) {
      var ids = row.branchIds || (row.branchId ? [row.branchId] : []);
      if (ids.indexOf(f.branch) < 0 &&
          !(f.branchName &&
            normalize(row.branchNames).indexOf(normalize(f.branchName)) >= 0))
        return false;
    }
    if (f.inviter && normalize(row.inviter) !== normalize(f.inviter))
      return false;
    return true;
  }
  function filter(rows, f) {
    return (rows || []).filter(function (r) { return matches(r, f); });
  }
  function page(rows, shown) {
    var n = Math.max(PAGE, shown || PAGE);
    return { rows: (rows || []).slice(0, n), total: (rows || []).length,
      hasMore: (rows || []).length > n, next: n + PAGE };
  }
  function inviters(rows) {
    var seen = {}, out = [];
    (rows || []).forEach(function (r) {
      var v = String(r.inviter || "").trim();
      if (v && !seen[normalize(v)]) { seen[normalize(v)] = 1; out.push(v); }
    });
    return out.sort(function (a, b) {
      return normalize(a).localeCompare(normalize(b)); });
  }
  return { PAGE: PAGE, normalize: normalize, matches: matches,
    filter: filter, page: page, inviters: inviters };
})();
if (typeof module !== "undefined") module.exports = WGMemberSearch;
