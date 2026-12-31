"use strict";
/* Header title/version + app language selector. Data lives in auth.js
   (Supabase). */
var WG_APP_VERSION = "5.86";
var WG_LANG_ORDER = ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
var WG_HEADER = {
  "en": {
    "title": "Work Hours Group",
    "version": "Version {version}",
    "search": "Search",
    "close": "Close",
    "clear": "Clear",
    "install": "Install Payroll"
  },
  "fr": {
    "title": "Heures de travail de groupe",
    "version": "Version {version}",
    "search": "Rechercher",
    "close": "Fermer",
    "clear": "Effacer",
    "install": "Installer Payroll"
  },
  "tr": {
    "title": "Grup Çalışma Saatleri",
    "version": "Versiyon {version}",
    "search": "Ara",
    "close": "Kapat",
    "clear": "Temizle",
    "install": "Payroll’u yükle"
  },
  "fa": {
    "title": "ساعت کاری گروهی",
    "version": "ورژن {version}",
    "search": "جستجو",
    "close": "بستن",
    "clear": "پاک کردن",
    "install": "نصب Payroll"
  },
  "az": {
    "title": "Qrup iş saatları",
    "version": "Versiya {version}",
    "search": "Axtar",
    "close": "Bağla",
    "clear": "Təmizlə",
    "install": "Payroll-u quraşdır"
  },
  "es": {
    "title": "Horas de trabajo en grupo",
    "version": "Versión {version}",
    "search": "Buscar",
    "close": "Cerrar",
    "clear": "Borrar",
    "install": "Instalar Payroll"
  },
  "ru": {
    "title": "Групповые рабочие часы",
    "version": "Версия {version}",
    "search": "Поиск",
    "close": "Закрыть",
    "clear": "Очистить",
    "install": "Установить Payroll"
  },
  "ar": {
    "title": "ساعات العمل الجماعية",
    "version": "الإصدار {version}",
    "search": "بحث",
    "close": "إغلاق",
    "clear": "مسح",
    "install": "تثبيت Payroll"
  },
  "pa": {
    "title": "ਸਮੂਹ ਕੰਮ ਦੇ ਘੰਟੇ",
    "version": "ਸੰਸਕਰਣ {version}",
    "search": "ਖੋਜੋ",
    "close": "ਬੰਦ ਕਰੋ",
    "clear": "ਸਾਫ਼ ਕਰੋ",
    "install": "Payroll ਸਥਾਪਤ ਕਰੋ"
  },
  "hi": {
    "title": "समूह कार्य घंटे",
    "version": "संस्करण {version}",
    "search": "खोजें",
    "close": "बंद करें",
    "clear": "साफ़ करें",
    "install": "Payroll इंस्टॉल करें"
  },
  "zh": {
    "title": "团队工作时间",
    "version": "版本 {version}",
    "search": "搜索",
    "close": "关闭",
    "clear": "清除",
    "install": "安装 Payroll"
  },
  "it": {
    "title": "Ore di lavoro di gruppo",
    "version": "Versione {version}",
    "search": "Cerca",
    "close": "Chiudi",
    "clear": "Cancella",
    "install": "Installa Payroll"
  },
  "tl": {
    "title": "Oras ng trabaho ng grupo",
    "version": "Bersyon {version}",
    "search": "Maghanap",
    "close": "Isara",
    "clear": "I-clear",
    "install": "I-install ang Payroll"
  },
  "uk": {
    "title": "Групові робочі години",
    "version": "Версія {version}",
    "search": "Пошук",
    "close": "Закрити",
    "clear": "Очистити",
    "install": "Встановити Payroll"
  }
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
  document.getElementById("versionLabel").textContent = h.version.replace("{version}", WG_APP_VERSION);
  document.getElementById("installBtn").textContent = h.install;
  document.getElementById("langSheetClose").setAttribute("aria-label",h.close);
  document.getElementById("langSearchClear").setAttribute("aria-label",h.clear);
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
  document.getElementById("langSearch").placeholder=(WG_HEADER[wgLang]||WG_HEADER.en).search;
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
    document.dispatchEvent(new Event("wg-lang-change"));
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
    document.dispatchEvent(new Event("wg-lang-change"));
  }
});
