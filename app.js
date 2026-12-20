"use strict";
/* Work Hours Group prototype (DEMO). Local data only; Supabase wiring is separate.
   Personal app v4.7 is a different path and is not touched by this file. */
var STR = {
en:{title:"Work Hours Group",version:"Prototype 1.5",demo:"DEMO: local sample data only, no server yet. Personal app v4.7 is separate and untouched.",user:"Demo user",space:"Space",personal:"Personal space",pending:"record(s) waiting to sync (offline)",syncNow:"Sync now",home:"Home",add:"Add",report:"Report",people:"People",admin:"Admin",clockIn:"Clock In",clockOut:"Clock Out",branch:"Branch / storage",distance:"Your distance from branch (m, demo slider)",offline:"Offline mode (demo)",photoPolicy:"Photo",locationPolicy:"Location",required:"required",optional:"optional",off:"off",remote:"Remote punch",allowed:"allowed",blocked:"blocked",tooFar:"Too far from branch. Clock blocked (remote punch is closed for you).",clockedIn:"Clocked in",clockedOut:"Clocked out",savedOffline:"Saved on phone, waiting to sync.",sale:"Add sale",invoice:"Invoice number",amount:"Amount",cash:"Cash sale, no tax charged",card:"Card sale, tax included",deduction:"Add deduction",addition:"Add addition",titleF:"Title",date:"Date",save:"Save",saved:"Saved.",managerReport:"Manager report (view only)",employee:"Employee",all:"All",from:"From",to:"To",hours:"Hours",base:"Base pay",sales:"Sales",commission:"Commission",deductions:"Deductions",additions:"Additions",net:"Net pay",cashDue:"Cash pay",bankDue:"Cheque/bank",payrollRules:"Payroll rules (flexible, per organization/person)",cashPct:"Cash % of net",fedTax:"Federal tax",onTax:"Ontario tax",mode:"Payroll mode: cash / statutory / mixed",name:"Name",role:"Role",perms:"Permissions",editUnlock:"Edit unlocked",deleteUnlock:"Delete unlocked",scope:"See scope",invite:"Invite by email",email:"Email",sendInvite:"Send invitation (demo)",manager:"Manager",sales_manager:"Sales manager",accountant:"Accountant",store_manager:"Store manager",supervisor:"Supervisor",assistant_manager:"Assistant manager",demoInvite:"Demo invitations (disabled)",demoInviteNote:"This demo section is disabled. Do not use it for the real manager. Close the demo and use the real invitations section above.",invitations:"Invitations",createOrg:"Create organization (Davoud only)",orgName:"Organization name",managerEmail:"Manager email",create:"Create",onlyDavoud:"Only Davoud can create organizations and transfer data.",transfer:"Transfer tool (Davoud only)",transferPreview:"Preview transfer",transferCopy:"Copy to destination",sourceUser:"Source user",destOrg:"Destination organization",emails:"My verified emails",addEmail:"Add email (verification link in real server)",rates:"My rate in this organization",hourly:"Hourly rate",pct:"Commission %",effective:"Effective from",addRate:"Add rate with effective date",closedMonth:"Closed months",myRecords:"My records",locked:"locked",edit:"Edit",del:"Delete",auditNote:"Every change is kept in audit history on the real server.",langNote:"Full UI text: EN/FA/TR in prototype; other languages use English text with localized language names until translated."},
fa:{title:"ساعت کاری گروهی",version:"نمونه 1.5",demo:"نمایشی: فقط داده نمونه روی همین دستگاه، هنوز سرور نیست. برنامه شخصی 4.7 جدا است و دست نخورده.",user:"کاربر نمایشی",space:"فضا",personal:"فضای شخصی",pending:"رکورد در انتظار ارسال (آفلاین)",syncNow:"همگام کن",home:"خانه",add:"افزودن",report:"گزارش",people:"افراد",admin:"مدیریت",clockIn:"ورود",clockOut:"خروج",branch:"شعبه / استوریج",distance:"فاصله شما از شعبه (متر، نمایشی)",offline:"حالت آفلاین (نمایشی)",photoPolicy:"عکس",locationPolicy:"موقعیت",required:"اجباری",optional:"اختیاری",off:"خاموش",remote:"ثبت از راه دور",allowed:"باز",blocked:"بسته",tooFar:"از شعبه دور هستید. ثبت اجازه ندارد (ثبت از راه دور برای شما بسته است).",clockedIn:"ورود ثبت شد",clockedOut:"خروج ثبت شد",savedOffline:"روی گوشی ذخیره شد، در انتظار ارسال.",sale:"افزودن فروش",invoice:"شماره فاکتور",amount:"مبلغ",cash:"فروش نقدی است، تکس گرفته نشده",card:"فروش کارتی، با تکس",deduction:"افزودن کسر",addition:"افزودن اضافه",titleF:"عنوان",date:"تاریخ",save:"ذخیره",saved:"ذخیره شد.",managerReport:"گزارش مدیر (فقط مشاهده)",employee:"کارمند",all:"همه",from:"از تاریخ",to:"تا تاریخ",hours:"ساعت",base:"حقوق پایه",sales:"فروش",commission:"پورسانت",deductions:"کسورات",additions:"اضافات",net:"خالص",cashDue:"پرداخت نقدی",bankDue:"چک/بانک",payrollRules:"قانون محاسبه حقوق (انعطاف‌پذیر، برای هر مجموعه و شخص)",cashPct:"درصد نقدی از خالص",fedTax:"تکس فدرال",onTax:"تکس انتاریو",mode:"حالت حقوق: نقدی / قانونی / ترکیبی",name:"نام",role:"نقش",perms:"دسترسی‌ها",editUnlock:"ویرایش باز",deleteUnlock:"حذف باز",scope:"محدوده دید",invite:"دعوت با ایمیل",email:"ایمیل",sendInvite:"ارسال دعوت (نمایشی)",manager:"مدیر",sales_manager:"مدیر فروش",accountant:"حسابدار",store_manager:"مدیر فروشگاه",supervisor:"سرپرست",assistant_manager:"معاون مدیر",demoInvite:"دعوت‌های نمایشی (غیرفعال)",demoInviteNote:"این بخش نمایشی غیرفعال است. برای مدیر واقعی از اینجا استفاده نکنید. نمونه را ببندید و از بخش دعوت‌های واقعی بالا استفاده کنید.",invitations:"دعوت‌ها",createOrg:"ساخت مجموعه (فقط داوود)",orgName:"نام مجموعه",managerEmail:"ایمیل مدیر",create:"بساز",onlyDavoud:"فقط داوود مجموعه می‌سازد و اطلاعات منتقل می‌کند.",transfer:"ابزار انتقال (فقط داوود)",transferPreview:"پیش‌نمایش انتقال",transferCopy:"کپی به مقصد",sourceUser:"کاربر مبدأ",destOrg:"مجموعه مقصد",emails:"ایمیل‌های تأییدشده من",addEmail:"افزودن ایمیل (در سرور واقعی لینک تأیید می‌آید)",rates:"نرخ من در این مجموعه",hourly:"نرخ ساعتی",pct:"درصد پورسانت",effective:"تاریخ اعمال",addRate:"ثبت نرخ با تاریخ اعمال",closedMonth:"ماه‌های بسته",myRecords:"رکوردهای من",locked:"قفل",edit:"ویرایش",del:"حذف",auditNote:"در سرور واقعی هر تغییر در سابقه می‌ماند.",langNote:"متن کامل نمونه: انگلیسی، فارسی، ترکی؛ بقیه زبان‌ها فعلاً متن انگلیسی با نام زبان ترجمه‌شده دارند."},
tr:{title:"Grup Çalışma Saatleri",version:"Prototip 1.5",demo:"DEMO: yalnızca yerel örnek veri, sunucu yok. Kişisel uygulama 4.7 ayrıdır.",user:"Demo kullanıcı",space:"Alan",personal:"Kişisel alan",pending:"kayıt senkron bekliyor (çevrimdışı)",syncNow:"Şimdi senkronize et",home:"Ana",add:"Ekle",report:"Rapor",people:"Kişiler",admin:"Yönetim",clockIn:"Giriş",clockOut:"Çıkış",branch:"Şube / depo",distance:"Şubeye uzaklığınız (m, demo)",offline:"Çevrimdışı modu (demo)",photoPolicy:"Fotoğraf",locationPolicy:"Konum",required:"zorunlu",optional:"isteğe bağlı",off:"kapalı",remote:"Uzaktan kayıt",allowed:"açık",blocked:"kapalı",tooFar:"Şubeden uzaksınız. Kayıt engellendi.",clockedIn:"Giriş kaydedildi",clockedOut:"Çıkış kaydedildi",savedOffline:"Telefonda saklandı, senkron bekliyor.",sale:"Satış ekle",invoice:"Fatura no",amount:"Tutar",cash:"Nakit satış, vergi yok",card:"Kart satışı, vergi dahil",deduction:"Kesinti ekle",addition:"Ek ödeme ekle",titleF:"Başlık",date:"Tarih",save:"Kaydet",saved:"Kaydedildi.",managerReport:"Yönetici raporu (yalnız görüntüleme)",employee:"Çalışan",all:"Tümü",from:"Başlangıç",to:"Bitiş",hours:"Saat",base:"Temel ücret",sales:"Satış",commission:"Komisyon",deductions:"Kesintiler",additions:"Ekler",net:"Net",cashDue:"Nakit ödeme",bankDue:"Çek/banka",payrollRules:"Ücret kuralları (esnek)",cashPct:"Netin nakit %",name:"Ad",role:"Rol",perms:"Yetkiler",editUnlock:"Düzenleme açık",deleteUnlock:"Silme açık",scope:"Görme kapsamı",invite:"E-posta ile davet",email:"E-posta",sendInvite:"Davet gönder (demo)",manager:"Yönetici",sales_manager:"Satış yöneticisi",accountant:"Muhasebeci",store_manager:"Mağaza yöneticisi",supervisor:"Süpervizör",assistant_manager:"Yönetici yardımcısı",demoInvite:"Demo davetler (devre dışı)",demoInviteNote:"Bu demo bölüm devre dışıdır. Gerçek yönetici için kullanmayın. Demoyu kapatıp yukarıdaki gerçek davetler bölümünü kullanın.",invitations:"Davetler",createOrg:"Kuruluş oluştur (yalnız Davoud)",orgName:"Kuruluş adı",managerEmail:"Yönetici e-postası",create:"Oluştur",onlyDavoud:"Yalnız Davoud kuruluş oluşturur ve veri aktarır.",transfer:"Aktarım aracı (yalnız Davoud)",transferPreview:"Aktarımı önizle",transferCopy:"Hedefe kopyala",sourceUser:"Kaynak kullanıcı",destOrg:"Hedef kuruluş",emails:"Doğrulanmış e-postalarım",addEmail:"E-posta ekle",rates:"Bu kuruluştaki ücretim",hourly:"Saat ücreti",pct:"Komisyon %",effective:"Geçerlilik tarihi",addRate:"Tarihli ücret ekle",closedMonth:"Kapalı aylar",myRecords:"Kayıtlarım",locked:"kilitli",edit:"Düzenle",del:"Sil",auditNote:"Gerçek sunucuda her değişiklik geçmişte kalır.",langNote:"Prototipte tam metin: EN/FA/TR."}
};
var APP_LANG_NOTES = {
en:"App language: menus and buttons only. Invitation message language is separate, in the organization Settings tab. Language can be changed from the Settings section.",
fr:"Langue de l’application : menus et boutons seulement. La langue du message d’invitation est séparée, dans l’onglet Paramètres de l’organisation. La langue peut être changée dans la section Paramètres.",
tr:"Uygulama dili: yalnızca menüler ve düğmeler. Davet mesajı dili ayrıdır, kuruluşun Ayarlar sekmesindedir. Dil, Ayarlar bölümünden değiştirilebilir.",
fa:"زبان برنامه: فقط منوها و دکمه‌ها. زبان متن دعوت جداست و در زبانه‌ی تنظیمات مجموعه تغییر می‌کند. زبان از بخش تنظیمات قابل تغییر است.",
az:"Tətbiq dili: yalnız menyular və düymələr. Dəvət mesajının dili ayrıdır, təşkilatın Parametrlər bölməsindədir. Dil Parametrlər bölməsindən dəyişdirilə bilər.",
es:"Idioma de la aplicación: solo menús y botones. El idioma del mensaje de invitación es independiente y está en la pestaña Configuración de la organización. El idioma se puede cambiar desde la sección Configuración.",
ru:"Язык приложения: только меню и кнопки. Язык текста приглашения отдельный, во вкладке настроек организации. Язык можно изменить в разделе настроек.",
ar:"لغة التطبيق: القوائم والأزرار فقط. لغة رسالة الدعوة منفصلة وتوجد في تبويب إعدادات المؤسسة. يمكن تغيير اللغة من قسم الإعدادات.",
pa:"ਐਪ ਭਾਸ਼ਾ: ਸਿਰਫ਼ ਮੇਨੂ ਅਤੇ ਬਟਨ। ਸੱਦਾ ਸੁਨੇਹੇ ਦੀ ਭਾਸ਼ਾ ਵੱਖਰੀ ਹੈ ਅਤੇ ਸੰਸਥਾ ਦੀ ਸੈਟਿੰਗਜ਼ ਟੈਬ ਵਿੱਚ ਹੈ। ਭਾਸ਼ਾ ਸੈਟਿੰਗਜ਼ ਭਾਗ ਤੋਂ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ।",
hi:"ऐप भाषा: केवल मेनू और बटन। निमंत्रण संदेश की भाषा अलग है और संगठन की सेटिंग्स टैब में है। भाषा सेटिंग्स अनुभाग से बदली जा सकती है।",
zh:"应用语言：仅控制菜单和按钮。邀请消息语言是独立的，在组织的“设置”选项卡中更改。 语言可以在“设置”部分更改。",
it:"Lingua dell’app: solo menu e pulsanti. La lingua del messaggio di invito è separata, nella scheda Impostazioni dell’organizzazione. La lingua può essere cambiata dalla sezione Impostazioni.",
tl:"Wika ng app: mga menu at button lang. Hiwalay ang wika ng mensahe ng imbitasyon, nasa Settings tab ng organisasyon. Maaaring baguhin ang wika mula sa Settings section.",
uk:"Мова застосунку: лише меню та кнопки. Мова тексту запрошення окрема, у вкладці налаштувань організації. Мову можна змінити в розділі налаштувань."
};
var L = WGLogic;
var db;
try { db = JSON.parse(localStorage.getItem("wg-demo-db")) || null; } catch(e){ db = null; }
if (!db) db = JSON.parse(JSON.stringify(WGSeed));
var state = { lang: localStorage.getItem("wg-lang") || "en", userId:"elina", orgId:"berre", tab:"home", demoOpen:false,
  openShift:null, pending:[], msg:"", msgErr:false, report:{branch:"",emp:"",from:"2026-12-01",to:"2026-12-31"} };
function t(k){ return (STR[state.lang] && STR[state.lang][k]) || STR.en[k] || k; }
function $(id){ return document.getElementById(id); }
function save(){ try{ localStorage.setItem("wg-demo-db", JSON.stringify(db)); }catch(e){} }
function user(){ return db.users.find(function(u){return u.id===state.userId;}); }
function org(){ return db.orgs.find(function(o){return o.id===state.orgId;}) || null; }
function member(){ return L.membership(db, state.userId, state.orgId); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
function money(n){ return "$"+Number(n).toFixed(2); }

function renderHeader(){
  document.documentElement.lang = state.lang;
  document.documentElement.dir = (state.lang==="fa"||state.lang==="ar") ? "rtl" : "ltr";
  $("appTitle").textContent = t("title");
  $("versionLabel").textContent = t("version");
  $("demoControls").hidden = !state.demoOpen;
  $("tabs").hidden = !state.demoOpen;
  $("main").hidden = !state.demoOpen;
  if (!state.demoOpen) {
    $("demoBanner").textContent = ""; $("userSelect").innerHTML = "";
    $("orgSelect").innerHTML = ""; $("orgNowLabel").textContent = "";
    $("langLabel").textContent = WGLangNames[state.lang][state.lang];
    $("langNote").textContent = APP_LANG_NOTES[state.lang] || APP_LANG_NOTES.en;
    $("langBtn").title = APP_LANG_NOTES[state.lang] || APP_LANG_NOTES.en;
    return;
  }
  $("demoBanner").textContent = t("demo");
  $("userLabel").textContent = t("user");
  $("spaceLabel").textContent = t("space");
  $("langLabel").textContent = WGLangNames[state.lang][state.lang];
  $("langNote").textContent = APP_LANG_NOTES[state.lang] || APP_LANG_NOTES.en;
  $("langBtn").title = APP_LANG_NOTES[state.lang] || APP_LANG_NOTES.en;
  var us = $("userSelect"); us.innerHTML = db.users.map(function(u){
    return '<option value="'+u.id+'"'+(u.id===state.userId?" selected":"")+'>'+esc(u.name)+" — "+esc(u.emails[0])+"</option>";}).join("");
  var orgs = L.visibleOrgs(db, user());
  if (state.orgId!=="personal" && !orgs.find(function(o){return o.id===state.orgId;})) state.orgId = orgs.length?orgs[0].id:"personal";
  $("orgSelect").innerHTML = '<option value="personal"'+(state.orgId==="personal"?" selected":"")+">"+t("personal")+"</option>"+
    orgs.map(function(o){return '<option value="'+o.id+'"'+(o.id===state.orgId?" selected":"")+">"+esc(o.name)+" ("+o.currency+")</option>";}).join("");
  $("orgNowLabel").textContent = state.orgId==="personal" ? t("personal") : org().name;
  var pb = $("pendingBar");
  if (state.pending.length){ pb.hidden=false; pb.innerHTML = state.pending.length+" "+t("pending")+
    ' <button id="syncBtn" type="button">'+t("syncNow")+"</button>";
    $("syncBtn").onclick=function(){ state.pending.forEach(function(r){r.synced=true;db.records.push(r);}); state.pending=[]; save(); render(); };
  } else pb.hidden=true;
  var tabs={home:t("home"),add:t("add"),report:t("report"),people:t("people"),admin:t("admin")};
  document.querySelectorAll("#tabs button").forEach(function(b){
    b.textContent=tabs[b.dataset.tab]; b.className = b.dataset.tab===state.tab?"sel":"";
    b.onclick=function(){state.tab=b.dataset.tab;state.msg="";render();};
  });
}
function msgHtml(){ return state.msg?'<div class="msg '+(state.msgErr?"err":"ok")+'">'+esc(state.msg)+"</div>":""; }
function branchOptions(sel){ if(!org())return "";
  return org().branches.map(function(b){return '<option value="'+b.id+'"'+(b.id===sel?" selected":"")+">"+esc(b.name)+" ("+b.type+", "+b.radiusM+"m)</option>";}).join(""); }

function viewHome(){
  var m = member();
  var policy = state.orgId==="personal" ? "" :
    '<p><span class="chip">'+t("photoPolicy")+": "+t(m?m.photoPolicy:"optional")+'</span>'+
    '<span class="chip">'+t("locationPolicy")+": "+t(m?m.locationPolicy:"optional")+'</span>'+
    '<span class="chip">'+t("remote")+": "+(m&&m.remotePunch?t("allowed"):t("blocked"))+"</span></p>";
  var mine = db.records.filter(function(r){return r.userId===state.userId&&r.orgId===state.orgId;}).slice(-8).reverse();
  return msgHtml()+'<section class="card"><h2>'+esc(state.orgId==="personal"?t("personal"):org().name)+"</h2>"+policy+
    (state.orgId!=="personal"?'<label class="f">'+t("branch")+'</label><select id="branchSel">'+branchOptions()+'</select>'+
    '<label class="f">'+t("distance")+': <span id="distVal">100</span>m</label><input id="dist" type="range" min="0" max="2000" step="50" value="100">':"")+
    '<label class="switchRow"><span>'+t("offline")+'</span><input id="offline" type="checkbox"></label>'+
    (state.openShift?'<button class="bigBtn red" id="clockBtn">'+t("clockOut")+" ("+state.openShift.in+")</button>"
                    :'<button class="bigBtn green" id="clockBtn">'+t("clockIn")+"</button>")+
    '<p class="small">'+t("langNote")+"</p></section>"+
    '<section class="card"><h2>'+t("myRecords")+"</h2>"+recordTable(mine)+"</section>"+
    '<section class="card"><h2>'+t("emails")+"</h2>"+user().emails.map(function(e){return '<span class="chip">'+esc(e)+" ✓</span>";}).join("")+
    '<label class="f">'+t("email")+'</label><input id="newEmail" type="email"><button class="bigBtn light" id="addEmailBtn">'+t("addEmail")+"</button></section>";
}
function recordTable(rows){
  if(!rows.length) return '<p class="small">—</p>';
  return "<table><tr><th>"+t("date")+"</th><th>"+t("role")+"</th><th>"+t("amount")+"/"+t("hours")+"</th><th></th></tr>"+
   rows.map(function(r){
     var canE = state.orgId!=="personal" && L.canEdit(db,user(),state.orgId,r);
     var canD = state.orgId!=="personal" && L.canDelete(db,user(),state.orgId,r);
     return "<tr><td>"+r.date+"</td><td>"+r.type+(r.invoice?" "+esc(r.invoice):"")+(r.title?" "+esc(r.title):"")+
      (r.photo?" 📷":"")+(r.location?" 📍":"")+"</td><td>"+(r.type==="shift"?r.hours+"h":money(r.amount))+"</td><td>"+
      (canE?t("edit"):"")+(canD?" "+t("del"):"")+(!canE&&!canD&&state.orgId!=="personal"?"🔒 "+t("locked"):"")+"</td></tr>";
   }).join("")+"</table>";
}
function viewAdd(){
  var today="2026-12-19";
  return msgHtml()+
  '<section class="card"><h2>'+t("sale")+'</h2><label class="f">'+t("branch")+'</label><select id="sBranch">'+branchOptions()+'</select>'+
  '<label class="f">'+t("date")+'</label><input id="sDate" type="date" value="'+today+'">'+
  '<label class="f">'+t("invoice")+'</label><input id="sInv"><label class="f">'+t("amount")+'</label><input id="sAmt" type="number" min="0" step="0.01">'+
  '<label class="switchRow"><span>'+t("cash")+'</span><input id="sCash" type="checkbox"></label>'+
  '<p class="small">'+t("card")+" · HST 13%</p>"+'<button class="bigBtn teal" id="saveSale">'+t("save")+"</button></section>"+
  '<section class="card"><h2>'+t("deduction")+" / "+t("addition")+'</h2><label class="f">'+t("titleF")+'</label><input id="mTitle">'+
  '<label class="f">'+t("amount")+'</label><input id="mAmt" type="number" min="0" step="0.01">'+
  '<label class="f">'+t("date")+'</label><input id="mDate" type="date" value="'+today+'">'+
  '<button class="bigBtn light" id="saveDed">'+t("deduction")+'</button><button class="bigBtn light" id="saveAdd">'+t("addition")+"</button></section>";
}
function viewReport(){
  if(state.orgId==="personal"){
    var mine=db.records.filter(function(r){return r.userId===state.userId&&r.orgId==="personal";});
    return msgHtml()+'<section class="card"><h2>'+t("personal")+"</h2>"+recordTable(mine)+"</section>";
  }
  var vis=L.visibleEmployees(db,user(),state.orgId), perms=L.permsFor(db,user(),state.orgId);
  var rep=L.report(db,user(),state.orgId,state.report.branch,state.report.emp,state.report.from,state.report.to);
  var cols=[["hours",t("hours")],["base",t("base")],["sales",t("sales")],["commission",t("commission")],
            ["additions",t("additions")],["deductions",t("deductions")],["net",t("net")],["federalTax",t("fedTax")],["ontarioTax",t("onTax")],["cpp","CPP"],["ei","EI"],["cashDue",t("cashDue")],["bankDue",t("bankDue")]]
    .filter(function(c){ return ["base","cashDue","bankDue","federalTax","ontarioTax","cpp","ei"].indexOf(c[0])>=0 ? perms.indexOf("net")>=0 : perms.indexOf(c[0])>=0; });
  var head="<tr><th>"+t("name")+"</th>"+cols.map(function(c){return "<th>"+c[1]+"</th>";}).join("")+"</tr>";
  var body=rep.byUser.map(function(u){
    var nm=(db.users.find(function(x){return x.id===u.userId;})||{}).name||u.userId;
    return "<tr><td>"+esc(nm)+"</td>"+cols.map(function(c){
      return "<td>"+(c[0]==="hours"?u.hours:money(u[c[0]]))+"</td>";}).join("")+"</tr>";}).join("");
  return msgHtml()+'<section class="card"><h2>'+t("managerReport")+" — "+esc(org().name)+"</h2>"+
   '<label class="f">'+t("branch")+'</label><select id="rBranch"><option value="">'+t("all")+"</option>"+branchOptions(state.report.branch)+"</select>"+
   '<label class="f">'+t("employee")+'</label><select id="rEmp"><option value="">'+t("all")+"</option>"+
     vis.map(function(id){var u=db.users.find(function(x){return x.id===id;});
       return '<option value="'+id+'"'+(id===state.report.emp?" selected":"")+">"+esc(u?u.name:id)+"</option>";}).join("")+"</select>"+
   '<label class="f">'+t("from")+'</label><input id="rFrom" type="date" value="'+state.report.from+'">'+
   '<label class="f">'+t("to")+'</label><input id="rTo" type="date" value="'+state.report.to+'">'+
   "<table>"+head+body+"</table><p class=\"small\">"+t("perms")+": "+perms.join(", ")+"</p></section>"+
   '<section class="card"><h2>'+t("myRecords")+"</h2>"+recordTable(rep.rows.slice().reverse())+"</section>";
}
function viewPeople(){
  if(state.orgId==="personal") return msgHtml()+'<section class="card"><h2>'+t("personal")+"</h2><p>"+t("onlyDavoud")+"</p></section>";
  var me=member(), canManage=user().platformOwner||(me&&me.role==="manager");
  var rows=db.memberships.filter(function(m){return m.orgId===state.orgId;}).map(function(m){
    var u=db.users.find(function(x){return x.id===m.userId;});
    var dis=canManage?"":" disabled";
    function sw(field,label){return '<label class="switchRow"><span>'+label+'</span><input type="checkbox" data-m="'+m.userId+'" data-f="'+field+'"'+(m[field]?" checked":"")+dis+"></label>";}
    return '<div class="card"><h2>'+esc(u.name)+' <span class="chip">'+m.role+"</span> <span class=\"chip\">"+esc(m.code)+"</span></h2>"+
      '<p class="small">'+u.emails.map(esc).join(", ")+" · "+t("scope")+": "+m.scope+" · "+t("photoPolicy")+": "+m.photoPolicy+" · "+t("locationPolicy")+": "+m.locationPolicy+"</p>"+
      sw("editUnlocked",t("editUnlock"))+sw("deleteUnlocked",t("deleteUnlock"))+sw("remotePunch",t("remote"))+"</div>";
  }).join("");
  var inv=db.invitations.filter(function(i){return i.orgId===state.orgId;});
  return msgHtml()+rows+'<section class="card demoInviteCard"><h2>'+t("demoInvite")+'</h2><div class="demo">'+t("demoInviteNote")+'</div>'+
   '<button class="bigBtn light" type="button" disabled>'+t("sendInvite")+"</button>"+
   "<h2>"+t("invitations")+"</h2>"+inv.map(function(i){return '<p><span class="chip">'+esc(i.email)+"</span> "+esc(t(i.role)||i.role)+" · "+esc(i.status)+" · "+esc(i.expires)+"</p>";}).join("")+"</section>";
}
function viewAdmin(){
  var owner=user().platformOwner;
  var rates=db.rates.filter(function(r){return r.userId===state.userId&&r.orgId===state.orgId;});
  return msgHtml()+
  '<section class="card"><h2>'+t("createOrg")+"</h2>"+(owner?
    '<label class="f">'+t("orgName")+'</label><input id="newOrg"><label class="f">'+t("managerEmail")+'</label><input id="newMgr" type="email">'+
    '<button class="bigBtn teal" id="createOrgBtn">'+t("create")+"</button>":"<p>"+t("onlyDavoud")+"</p>")+"</section>"+
  '<section class="card"><h2>'+t("transfer")+"</h2>"+(owner?
    '<label class="f">'+t("sourceUser")+'</label><select id="trUser">'+db.users.map(function(u){return '<option value="'+u.id+'"'+(u.id==="elina"?" selected":"")+">"+esc(u.name)+"</option>";}).join("")+"</select>"+
    '<label class="f">'+t("destOrg")+'</label><select id="trOrg">'+db.orgs.map(function(o){return '<option value="'+o.id+'">'+esc(o.name)+"</option>";}).join("")+"</select>"+
    '<button class="bigBtn light" id="trPreview">'+t("transferPreview")+'</button><div id="trOut"></div>'+
    '<button class="bigBtn teal" id="trCopy">'+t("transferCopy")+"</button>"+
    db.transfers.map(function(x){return '<p class="small">'+esc(x.at)+" "+esc(x.userId)+" → "+esc(x.orgId)+": "+x.copied+"</p>";}).join("")
    :"<p>"+t("onlyDavoud")+"</p>")+"</section>"+
  (state.orgId!=="personal"?'<section class="card"><h2>'+t("rates")+"</h2>"+
    rates.map(function(r){return '<p><span class="chip">'+r.effectiveFrom+"</span> "+money(r.hourly)+"/h · "+r.commissionPct+"% · "+esc(r.changedBy)+"</p>";}).join("")+
    '<label class="f">'+t("hourly")+'</label><input id="rateH" type="number" step="0.01"><label class="f">'+t("pct")+'</label><input id="rateP" type="number" step="0.1">'+
    '<label class="f">'+t("effective")+'</label><input id="rateD" type="date" value="2026-12-20">'+
    '<button class="bigBtn light" id="addRateBtn">'+t("addRate")+"</button>"+
    '<p class="small">'+t("closedMonth")+": "+db.closedMonths.filter(function(c){return c.indexOf(state.orgId+":")===0;}).join(", ")+"</p></section>":"")+
  (state.orgId!=="personal"?'<section class="card"><h2>'+t("payrollRules")+"</h2><p>"+
    Object.keys(L.rulesFor(db,state.orgId,state.userId)).map(function(k){
      return '<span class="chip">'+k+": "+L.rulesFor(db,state.orgId,state.userId)[k]+"</span>";}).join("")+
    '</p><label class="f">'+t("cashPct")+'</label><input id="cashPct" type="number" min="0" max="100" value="'+
    (org().payrollRules?org().payrollRules.cashPayPercent||0:0)+'">'+
    '<label class="f">'+t("mode")+'</label><select id="payMode">'+
    ["cash","statutory","mixed"].map(function(m){return '<option value="'+m+'"'+((org().payrollRules&&org().payrollRules.payrollMode)===m?" selected":"")+">"+m+"</option>";}).join("")+"</select>"+
    '<button class="bigBtn light" id="saveRulesBtn">'+t("save")+"</button></section>":"")+
  '<p class="small">'+t("auditNote")+"</p>";
}
function bind(){
  var d=$("dist"); if(d) d.oninput=function(){$("distVal").textContent=d.value;};
  var cb=$("clockBtn"); if(cb) cb.onclick=function(){
    var branch=org()?org().branches.find(function(b){return b.id===$("branchSel").value;}):null;
    if(branch){ var chk=L.canClock(Number($("dist").value),branch,member());
      if(!chk.ok){state.msg=t("tooFar");state.msgErr=true;render();return;} }
    var now=new Date(), hh=("0"+now.getHours()).slice(-2)+":"+("0"+now.getMinutes()).slice(-2);
    var offline=$("offline").checked;
    if(!state.openShift){ state.openShift={in:hh,branchId:branch?branch.id:""}; state.msg=t("clockedIn")+" "+hh; }
    else{
      var rec={id:"r"+Date.now(),type:"shift",orgId:state.orgId,userId:state.userId,branchId:state.openShift.branchId,
        date:now.toISOString().slice(0,10),hours:8,in:state.openShift.in,out:hh,photo:true,location:"demo",synced:!offline,serverReceivedAt:offline?"":now.toISOString()};
      if(offline) state.pending.push(rec); else db.records.push(rec);
      state.openShift=null; state.msg=offline?t("savedOffline"):t("clockedOut")+" "+hh;
    }
    state.msgErr=false; save(); render();
  };
  var ae=$("addEmailBtn"); if(ae) ae.onclick=function(){ var v=$("newEmail").value.trim();
    if(v){user().emails.push(v);state.msg=t("saved");state.msgErr=false;save();render();} };
  function addRec(rec){ db.records.push(rec); state.msg=t("saved"); state.msgErr=false; save(); render(); }
  var ss=$("saveSale"); if(ss) ss.onclick=function(){ addRec({id:"r"+Date.now(),type:"sale",orgId:state.orgId,userId:state.userId,
    branchId:$("sBranch").value,date:$("sDate").value,amount:Number($("sAmt").value)||0,cash:$("sCash").checked,invoice:$("sInv").value,synced:true}); };
  var sd=$("saveDed"); if(sd) sd.onclick=function(){ addRec({id:"r"+Date.now(),type:"deduction",orgId:state.orgId,userId:state.userId,
    branchId:"",date:$("mDate").value,amount:Number($("mAmt").value)||0,title:$("mTitle").value,synced:true}); };
  var sa=$("saveAdd"); if(sa) sa.onclick=function(){ addRec({id:"r"+Date.now(),type:"addition",orgId:state.orgId,userId:state.userId,
    branchId:"",date:$("mDate").value,amount:Number($("mAmt").value)||0,title:$("mTitle").value,synced:true}); };
  ["rBranch","rEmp","rFrom","rTo"].forEach(function(id){ var el=$(id); if(el) el.onchange=function(){
    state.report={branch:$("rBranch").value,emp:$("rEmp").value,from:$("rFrom").value,to:$("rTo").value}; render(); }; });
  document.querySelectorAll("input[data-m]").forEach(function(inp){ inp.onchange=function(){
    var m=db.memberships.find(function(x){return x.userId===inp.dataset.m&&x.orgId===state.orgId;});
    if(m){m[inp.dataset.f]=inp.checked;db.audit.push({at:new Date().toISOString(),by:state.userId,what:inp.dataset.f+"="+inp.checked+" for "+inp.dataset.m});save();} }; });
  var co=$("createOrgBtn"); if(co) co.onclick=function(){ var name=$("newOrg").value.trim(), em=$("newMgr").value.trim(); if(!name||!em)return;
    var mgr=db.users.find(function(u){return u.emails.indexOf(em)>=0;});
    if(!mgr){mgr={id:"u"+Date.now(),name:em,emails:[em]};db.users.push(mgr);}
    var id=name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
    db.orgs.push({id:id,name:name,currency:"CAD",timezone:"America/Toronto",managerId:mgr.id,
      branches:[{id:id+"-main",name:name+" Main",type:"branch",radiusM:300}]});
    db.memberships.push({userId:mgr.id,orgId:id,role:"manager",code:"M-001",branchIds:[id+"-main"],scope:"all",
      photoPolicy:"optional",locationPolicy:"optional",remotePunch:true,editUnlocked:true,deleteUnlocked:false});
    state.msg=t("saved");state.msgErr=false;save();render(); };
  var tp=$("trPreview"); if(tp) tp.onclick=function(){
    var pv=L.transferPreview(db,$("trUser").value,$("trOrg").value);
    $("trOut").innerHTML='<p><span class="chip">'+pv.total+"</span> total · "+pv.duplicates+" duplicates · "+pv.toCopy+
      " to copy · "+pv.hours+"h · "+money(pv.sales)+"</p>"; };
  var tc=$("trCopy"); if(tc) tc.onclick=function(){
    var uid=$("trUser").value, dest=$("trOrg").value, pv=L.transferPreview(db,uid,dest), copied=0;
    db.records.filter(function(r){return r.userId===uid&&r.orgId==="personal";}).forEach(function(r){
      var c=JSON.parse(JSON.stringify(r)); c.id="tr"+Date.now()+copied; c.orgId=dest; c.transferredFrom="personal";
      db.records.push(c); copied++; });
    db.transfers.push({at:new Date().toISOString().slice(0,10),userId:uid,orgId:dest,copied:copied});
    state.msg=t("saved")+" ("+copied+")"; state.msgErr=false; save(); render(); };
  var sr=$("saveRulesBtn"); if(sr) sr.onclick=function(){
    org().payrollRules=org().payrollRules||{}; org().payrollRules.cashPayPercent=Number($("cashPct").value)||0; org().payrollRules.payrollMode=$("payMode").value;
    state.msg=t("saved");state.msgErr=false;save();render(); };
  var ar=$("addRateBtn"); if(ar) ar.onclick=function(){
    db.rates.push({userId:state.userId,orgId:state.orgId,hourly:Number($("rateH").value)||0,
      commissionPct:Number($("rateP").value)||0,effectiveFrom:$("rateD").value,changedBy:state.userId});
    state.msg=t("saved");state.msgErr=false;save();render(); };
}
function render(){
  renderHeader();
  if (!state.demoOpen) { $("main").innerHTML = ""; return; }
  $("main").innerHTML = state.tab==="home"?viewHome():state.tab==="add"?viewAdd():
    state.tab==="report"?viewReport():state.tab==="people"?viewPeople():viewAdmin();
  bind();
}
/* language combo: names in selected language + English code */
$("langBtn").onclick=function(){
  var list=$("langList"); list.hidden=!list.hidden;
  list.innerHTML=L.LANG_ORDER.map(function(code){
    return '<button type="button" class="comboItem'+(code===state.lang?" sel":"")+'" data-lang="'+code+'"><span>'+
      esc(WGLangNames[state.lang][code])+"</span><span>"+(code===state.lang?"✓":"")+"</span></button>";}).join("");
  list.querySelectorAll("button").forEach(function(b){ b.onclick=function(){
    state.lang=b.dataset.lang; localStorage.setItem("wg-lang",state.lang); list.hidden=true; render(); document.dispatchEvent(new Event("wg-lang-change")); }; });
};
$("userSelect").onchange=function(){ state.userId=this.value; state.openShift=null; state.msg=""; render(); };
$("orgSelect").onchange=function(){ state.orgId=this.value; state.openShift=null; state.msg=""; render(); };
render();

/* Demo is opened only by an explicit, clearly labelled entry after sign-in. */
window.WGDemo = {
  isOpen: function(){ return state.demoOpen; },
  open: function(){ state.demoOpen = true; render();
    $("demoControls").scrollIntoView({behavior:"smooth", block:"start"}); },
  close: function(){ state.demoOpen = false; render(); window.scrollTo({top:0, behavior:"smooth"}); }
};
