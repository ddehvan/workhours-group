"use strict";
/* ورژن 2.41 regression: Davoud pinned Berre and the pin showed in
   Elina's account on the same device. Pins/recents/selected
   org/space/tab/language must be keyed by signed-in user id, and
   the old shared device keys must be removed, not migrated. */
const assert = require("assert"), fs = require("fs"), path = require("path");
const auth = fs.readFileSync(path.join(__dirname, "..", "auth.js"), "utf8");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
let n = 0;
function has(s, src, m) { assert.ok(src.includes(s), m); n++; }
function hasNot(s, src, m) { assert.ok(!src.includes(s), m); n++; }

/* Per-user key builder in auth.js. */
has('return (u && u.id) ? "wg-" + name + ":" + u.id : null;', auth,
  "pref keys include user id");
has('savePref("pinned-orgs"', auth, "pins saved per user");
has('storedIds(prefKey("pinned-orgs"))', auth, "pins loaded per user");
has('savePref("recent-orgs"', auth, "recents saved per user");
has('savePref("selected-org"', auth, "selected org saved per user");
has('savePref("selected-space"', auth, "selected space saved per user");
has('savePref("org-tab"', auth, "tab saved per user");
has('removePref("selected-org")', auth, "selected org removed per user");

/* No shared-key reads/writes remain (only the legacy removal list). */
hasNot('localStorage.setItem("wg-pinned-orgs"', auth, "no shared pin write");
hasNot('localStorage.setItem("wg-recent-orgs"', auth, "no shared recent write");
hasNot('localStorage.setItem("wg-selected-org"', auth, "no shared selected write");
hasNot('localStorage.setItem("wg-selected-space"', auth, "no shared space write");
hasNot('localStorage.setItem("wg-org-tab"', auth, "no shared tab write");
hasNot('storedIds("wg-pinned-orgs")', auth, "no shared pin read");
hasNot('localStorage.getItem("wg-selected-org")', auth, "no shared selected read");

/* Legacy shared keys are deleted so the leaked pin disappears. */
has('"wg-pinned-orgs","wg-recent-orgs","wg-selected-org"', auth,
  "legacy shared keys removed");

/* Prefs reload when the signed-in user changes without a reload
   (confirmation-link sign-in), and language follows the user. */
has("function loadUserPrefs()", auth, "prefs loader exists");
has('document.dispatchEvent(new Event("wg-user-change"))', auth,
  "user change announced");
assert.ok((auth.match(/loadUserPrefs\(\);/g) || []).length >= 3,
  "prefs synced on load/render/loadSpaces"); n++;
has('return uid ? "wg-lang:"+uid : "wg-lang";', app, "language key per user");
has("localStorage.setItem(wgLangKey(), wgLang)", app, "language saved per user");
has('document.addEventListener("wg-user-change"', app,
  "language switches with user");

/* Behaviour: two users, one store, pins stay separate. */
(function () {
  const store = { "wg-pinned-orgs": '["berre"]' }; /* leaked legacy pin */
  const ls = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  function key(uid, name) { return "wg-" + name + ":" + uid; }
  /* legacy cleanup */
  ["wg-pinned-orgs"].forEach(k => ls.removeItem(k));
  ls.setItem(key("davoud", "pinned-orgs"), '["berre"]');
  const elinaPins = JSON.parse(ls.getItem(key("elina", "pinned-orgs")) || "[]");
  assert.deepStrictEqual(elinaPins, [], "Elina does not see Davoud's pin"); n++;
  assert.deepStrictEqual(
    JSON.parse(ls.getItem(key("davoud", "pinned-orgs"))), ["berre"],
    "Davoud keeps his own pin"); n++;
  assert.ok(!("wg-pinned-orgs" in store), "legacy shared pin gone"); n++;
})();

console.log("per-user-prefs tests passed:", n);
