"use strict";
/* Header title/version + app language selector. Data lives in auth.js
   (Supabase). */
var WG_LANG_ORDER = ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
var WG_HEADER = {
  en:{title:"Work Hours Group DEV",version:"DEV 1.0"},
  fa:{title:"ساعت کاری گروهی DEV",version:"DEV 1.0"},
  tr:{title:"Grup Çalışma Saatleri DEV",version:"DEV 1.0"}
};
/* ورژن 2.49: language is per signed-in user on a shared device
   (same leak as the pinned organizations). Signed out, the device
   default "wg-dev-lang" is used; signed in, "wg-dev-lang:<user id>" wins
   and falls back to the device default until that user picks one. */
function wgSessionUserId(){
  try { var s=JSON.parse(localStorage.getItem("wg-dev-supa-session")||"null");
    return (s && s.user && s.user.id) || ""; } catch(e){ return ""; }
}
function wgLangKey(){ var uid=wgSessionUserId(); return uid ? "wg-dev-lang:"+uid : "wg-dev-lang"; }
function wgStoredLang(){
  try { return localStorage.getItem(wgLangKey()) ||
    localStorage.getItem("wg-dev-lang") || "en"; } catch(e){ return "en"; }
}
var wgLang = wgStoredLang();
if (WG_LANG_ORDER.indexOf(wgLang) < 0) wgLang = "en";
try { localStorage.removeItem("wg-dev-demo-db"); } catch (e) {}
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
function wgLangName(code){
  return (typeof WGLangNames!=="undefined" && WGLangNames[wgLang] && WGLangNames[wgLang][code]) || code.toUpperCase();
}
function wgCloseLangSheet(){
  document.getElementById("langList").hidden=true;
  document.getElementById("langBtn").setAttribute("aria-expanded","false");
  document.body.style.overflow="";
}
function wgRenderLangSheet(){
  var q=document.getElementById("langSearch").value.trim().toLowerCase();
  var shown=0;
  document.getElementById("langSheetTitle").textContent="🌐 "+wgLangName(wgLang);
  var ph={fa:"جستجو",tr:"Ara",fr:"Rechercher",az:"Axtar",es:"Buscar",ru:"Поиск",ar:"بحث",it:"Cerca",uk:"Пошук"};
  document.getElementById("langSearch").placeholder=ph[wgLang]||"Search";
  document.getElementById("langSearchClear").hidden=!q;
  document.getElementById("langItems").innerHTML = WG_LANG_ORDER.map(function(code){
    var name=wgLangName(code), meta=code.toUpperCase();
    var on=!q || (name+" "+meta).toLowerCase().indexOf(q)>=0;
    if(on)shown++;
    return '<button type="button" class="choiceItem hybridChoiceItem'+(code===wgLang?" sel isSelected":"")+'" role="option" aria-selected="'+(code===wgLang)+'" data-lang="'+code+'"'+(on?"":" hidden")+'><span class="choiceItemText"><strong>'+
      wgEsc(name)+'</strong><span>'+meta+'</span></span><span class="orgCheck" data-choice-check aria-hidden="true">'+(code===wgLang?"✓":"")+'</span></button>';
  }).join("");
  document.getElementById("langCount").textContent=shown+" / "+WG_LANG_ORDER.length;
  document.querySelectorAll("#langItems button").forEach(function(b){ b.onclick = function(){
    wgLang = b.dataset.lang;
    try { localStorage.setItem(wgLangKey(), wgLang); } catch(e) {}
    wgCloseLangSheet();
    wgRenderHeader();
    document.dispatchEvent(new Event("wg-dev-lang-change"));
  }; });
}
document.getElementById("langBtn").onclick = function(){
  var list = document.getElementById("langList");
  list.hidden = !list.hidden;
  this.setAttribute("aria-expanded", list.hidden?"false":"true");
  document.body.style.overflow=list.hidden?"":"hidden";
  if(!list.hidden){ document.getElementById("langSearch").value=""; wgRenderLangSheet();
    setTimeout(function(){document.getElementById("langSearch").focus();},30); }
};
document.getElementById("langSheetClose").onclick=wgCloseLangSheet;
document.getElementById("langList").onclick=function(e){ if(e.target===this)wgCloseLangSheet(); };
document.getElementById("langList").onkeydown=function(e){ if(e.key==="Escape")wgCloseLangSheet(); };
document.getElementById("langSearch").addEventListener("input",wgRenderLangSheet);
document.getElementById("langSearchClear").onclick=function(){
  document.getElementById("langSearch").value=""; wgRenderLangSheet();
  document.getElementById("langSearch").focus();
};
wgRenderHeader();

document.addEventListener("wg-user-change", function(){
  var next = wgStoredLang();
  if (WG_LANG_ORDER.indexOf(next) < 0) next = "en";
  if (next !== wgLang) {
    wgLang = next;
    wgRenderHeader();
    document.dispatchEvent(new Event("wg-dev-lang-change"));
  }
});
