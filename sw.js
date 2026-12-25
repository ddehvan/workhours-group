"use strict";
var CACHE = "workhours-group-v363";
var SHELL = ["./", "index.html", "styles.css", "langnames.js", "app.js", "supabase-config.js", "supabase-client.js",
  "auth.js", "restore-backup.js", "password-policy.js", "profile-fields.js", "invite-template.js", "org-search.js", "member-search.js", "personal-settings.js", "manifest.webmanifest", "wallet-loading-mint.json", "wallet-loading-sky.json", "wallet-loading-sunny.json", "wallet-loading-lavender.json", "wallet-loading-rose.json", "icon.svg", "icon-maskable.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  // Never cache Supabase API/auth traffic.
  if (url.origin !== self.location.origin || e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request, { cache: "no-store" }).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put("index.html", copy); });
      return r;
    }).catch(function () { return caches.match("index.html"); }));
    return;
  }
  /* Code/styles/manifest: network first, cache only as offline fallback.
     Stale-while-revalidate mixed versions on the phone (new version label
     with old auth.js), which hid fixes like the pending-invite scoping. */
  if (/\.(js|css|html|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(e.request, { cache: "no-store" }).then(function (r) {
      if (r && r.ok) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return r;
    }).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    var net = fetch(e.request).then(function (r) {
      if (r && r.ok) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return r;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
