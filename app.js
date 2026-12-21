"use strict";
/* Header title/version + app language selector. Data lives in auth.js
   (Supabase). */
var WG_LANG_ORDER = ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
var WG_HEADER = {
  en:{title:"Work Hours Group",version:"Version 2.69"},
  fa:{title:"ساعت کاری گروهی",version:"ورژن 2.69"},
  tr:{title:"Grup Çalışma Saatleri",version:"Versiyon 2.69"}
};
/* ورژن 2.49: language is per signed-in user on a shared device
   (same leak as the pinned organizations). Signed out, the device
   default "wg-lang" is used; signed in, "wg-lang:<user id>" wins
   and falls back to the device default until that user picks one. */
function wgSessionUserId(){
  try { var s=JSON.parse(localStorage.getItem("wg-supa-session")||"null");
    return (s && s.user && s.user.id) || ""; } catch(e){ return ""; }
}
function wgLangKey(){ var uid=wgSessionUserId(); return uid ? "wg-lang:"+uid : "wg-lang"; }
function wgStoredLang(){
  try { return localStorage.getItem(wgLangKey()) ||
    localStorage.getItem("wg-lang") || "en"; } catch(e){ return "en"; }
}
var wgLang = wgStoredLang();
if (WG_LANG_ORDER.indexOf(wgLang) < 0) wgLang = "en";
try { localStorage.removeItem("wg-demo-db"); } catch (e) {}
function wgEsc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function wgRenderHeader(){
  var h = WG_HEADER[wgLang] || WG_HEADER.en;
  document.documentElement.lang = wgLang;
  document.documentElement.dir = (wgLang==="fa"||wgLang==="ar") ? "rtl" : "ltr";
  document.getElementById("appTitle").textContent = h.title;
  document.getElementById("versionLabel").textContent = h.version;
  document.getElementById("langLabel").textContent =
    (typeof WGLangNames!=="undefined" && WGLangNames[wgLang] && WGLangNames[wgLang][wgLang]) || wgLang.toUpperCase();
}
document.getElementById("langBtn").onclick = function(){
  var list = document.getElementById("langList");
  list.hidden = !list.hidden;
  list.innerHTML = WG_LANG_ORDER.map(function(code){
    var name = (typeof WGLangNames!=="undefined" && WGLangNames[wgLang] && WGLangNames[wgLang][code]) || code.toUpperCase();
    return '<button type="button" class="comboItem'+(code===wgLang?" sel":"")+'" data-lang="'+code+'"><span>'+
      wgEsc(name)+'</span><span>'+(code===wgLang?"✓":"")+'</span></button>';
  }).join("");
  list.querySelectorAll("button").forEach(function(b){ b.onclick = function(){
    wgLang = b.dataset.lang;
    try { localStorage.setItem(wgLangKey(), wgLang); } catch(e) {}
    list.hidden = true;
    wgRenderHeader();
    document.dispatchEvent(new Event("wg-lang-change"));
  }; });
};
wgRenderHeader();

document.addEventListener("wg-user-change", function(){
  var next = wgStoredLang();
  if (WG_LANG_ORDER.indexOf(next) < 0) next = "en";
  if (next !== wgLang) {
    wgLang = next;
    wgRenderHeader();
    document.dispatchEvent(new Event("wg-lang-change"));
  }
});
