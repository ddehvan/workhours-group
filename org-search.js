"use strict";
/* Organization search: forgiving name matching plus pinned/recent ordering. */
var WGOrgSearch = (function () {
  function normalize(value) {
    return String(value == null ? "" : value)
      .replace(/İ/g, "i").replace(/I/g, "i").replace(/ı/g, "i")
      .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه")
      .replace(/[\u200c\u200d]/g, "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/\s+/g, " ").trim();
  }
  function squeeze(value) {
    return String(value == null ? "" : value).replace(/(.)\1+/g, "$1");
  }
  function rank(org, query) {
    var name = normalize(org && org.name);
    if (!query) return 0;
    if (name === query) return 0;
    if (name.indexOf(query) === 0) return 1;
    if (name.split(" ").some(function (w) { return w.indexOf(query) === 0; })) return 2;
    if (name.indexOf(query) >= 0) return 3;
    /* Forgive a repeated or missing doubled letter, e.g. "berrre" or
       "bere" still finds "Berre", without bringing in other names. */
    return squeeze(name).indexOf(squeeze(query)) >= 0 ? 4 : -1;
  }
  function search(orgs, query, pinnedIds, recentIds, selectedId) {
    var q = normalize(query);
    var pinned = pinnedIds || [], recent = recentIds || [];
    var matches = (orgs || []).map(function (org, index) {
      return { org: org, index: index, rank: rank(org, q),
        pin: pinned.indexOf(org.id), recent: recent.indexOf(org.id) };
    }).filter(function (x) { return x.rank >= 0; });
    matches.sort(function (a, b) {
      if (q && a.rank !== b.rank) return a.rank - b.rank;
      var ap = a.pin >= 0, bp = b.pin >= 0;
      if (ap !== bp) return ap ? -1 : 1;
      if (ap && a.pin !== b.pin) return a.pin - b.pin;
      var ar = a.recent >= 0 ? a.recent : 9999;
      var br = b.recent >= 0 ? b.recent : 9999;
      if (ar !== br) return ar - br;
      var byName = normalize(a.org.name).localeCompare(normalize(b.org.name));
      return byName || a.index - b.index;
    });
    var selected = (orgs || []).find(function (o) { return o.id === selectedId; }) || null;
    var selectedVisible = !!selected && matches.some(function (x) { return x.org.id === selectedId; });
    return { matches: matches.map(function (x) { return x.org; }),
      selected: selected, selectedVisible: selectedVisible };
  }
  function togglePinned(pinnedIds, id) {
    var list = (pinnedIds || []).slice();
    var at = list.indexOf(id);
    if (at >= 0) list.splice(at, 1); else list.unshift(id);
    return list;
  }
  function touchRecent(recentIds, id, limit) {
    var list = (recentIds || []).filter(function (x) { return x !== id; });
    list.unshift(id);
    return list.slice(0, limit || 8);
  }
  return { normalize: normalize, squeeze: squeeze, search: search,
    togglePinned: togglePinned, touchRecent: touchRecent };
})();
if (typeof module !== "undefined") module.exports = WGOrgSearch;
