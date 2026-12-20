"use strict";
/* Header title/version + app language selector. Real data lives in auth.js
   (Supabase). */
var WG_LANG_ORDER = ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
var WG_HEADER = {
  en:{title:"Work Hours Group",version:"Version 2.20"},
  fa:{title:"ساعت کاری گروهی",version:"ورژن 2.20"},
  tr:{title:"Grup Çalışma Saatleri",version:"Versiyon 2.20"}
};
var wgLang = localStorage.getItem("wg-lang") || "en";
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
    localStorage.setItem("wg-lang", wgLang);
    list.hidden = true;
    wgRenderHeader();
    document.dispatchEvent(new Event("wg-lang-change"));
  }; });
};
wgRenderHeader();
