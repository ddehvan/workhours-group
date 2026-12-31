"use strict";
var CACHE = "workhours-group-v428";
var SHELL = ["./", "index.html", "styles.css", "langnames.js", "app.js", "supabase-config.js", "supabase-client.js",
  "auth.js", "restore-backup.js", "password-policy.js", "profile-fields.js", "invite-template.js", "org-search.js", "member-search.js", "personal-settings.js", "manifest.webmanifest", "wallet-loading-mint.json", "wallet-loading-sky.json", "wallet-loading-sunny.json", "wallet-loading-lavender.json", "wallet-loading-rose.json", "wallet-loading-turquoise.json", "wallet-loading-purple.json", "wallet-loading-sunset.json", "wallet-loading-pink.json", "wallet-loading-gold.json", "wallet-loading-forest.json", "wallet-loading-ocean.json", "wallet-loading-gray.json", "wallet-loading-night.json", "icon.svg", "icon-maskable.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
function fetchWithTimeout(request, ms) {
  /* iOS standalone launch: a hanging network-first fetch must not
     strand the installed app; fall back to the cached shell. */
  return Promise.race([
    fetch(request, { cache: "no-store" }),
    new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error("SW_FETCH_TIMEOUT")); }, ms);
    })
  ]);
}
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* One failed asset must not block the whole update forever. */
    return Promise.all(SHELL.map(function (path) {
      /* 5.85: c.add() may precache the stale GitHub Pages HTTP
         copy; always fetch the shell no-store. */
      return fetch(path + (path.indexOf("?")<0?"?wg-v=5.90":"&wg-v=5.90"), { cache: "no-store" }).then(function (r) {
        if (r && r.ok) return c.put(path, r);
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("workhours-group-v") === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    /* 5.85: old page JS could drop controllerchange reload
       (60s guard/busy) and strand phone on old version.
       New worker navigates clients itself, once per version. */
    return self.clients.matchAll({ type: "window" }).then(function (cs) {
      return Promise.all(cs.map(function (c) {
        if (c.url.indexOf("wg-updated=5.90") >= 0) return null;
        var u = new URL(c.url); u.searchParams.set("wg-updated", "5.90");
        return c.navigate(u.href).catch(function () {});
      }));
    });
  }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  // Never cache Supabase API/auth traffic.
  if (url.origin !== self.location.origin || e.request.method !== "GET") return;
  if (/\/version\.json$/.test(url.pathname)) {
    /* Never intercept the tiny update marker: the page fetch is
       cache:"no-store" with a unique query, so it goes straight to
       the network. Routing it through a cold-started worker on
       resume only added delay, and it can never be served stale
       from the app-shell cache this way. */
    return;
  }
  if (e.request.mode === "navigate") {
    e.respondWith(fetchWithTimeout(e.request, 15000).then(function (r) {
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
    e.respondWith(fetchWithTimeout(e.request, 15000).then(function (r) {
      if (r && r.ok) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      if (r && !r.ok) return caches.match(e.request).then(function (hit) { return hit || r; });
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
