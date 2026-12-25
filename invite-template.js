"use strict";
/* Editable invitation message templates with automatic variables. */
var WGInvite = (function () {
  var LANGUAGES = ["en", "fr", "tr", "fa", "az", "es", "ru", "ar", "pa", "hi", "zh", "it", "tl", "uk"];
  var VARIABLES = ["name", "organization", "role", "branch", "link", "inviter", "email"];
  var DEFAULTS = {
    en: "Hello {{name}},\n\nI invite you to join {{organization}} on the Payroll app as {{role}} ({{branch}}). Please open this link, create your account with this same email address ({{email}}), and accept the invitation:\n{{link}}\n\nThank you,\n{{inviter}}",
    fr: "Bonjour {{name}},\n\nJe vous invite à rejoindre {{organization}} dans l’application Payroll à titre de {{role}} ({{branch}}). Veuillez ouvrir ce lien, créer votre compte avec cette même adresse courriel ({{email}}) et accepter l’invitation :\n{{link}}\n\nMerci,\n{{inviter}}",
    tr: "Merhaba {{name}},\n\n{{organization}} için hazırladığımız Payroll uygulamasında {{role}} olarak sizi davet ediyorum ({{branch}}). Lütfen bu bağlantıyı açın, aynı e-posta adresinizle ({{email}}) hesap oluşturun ve daveti kabul edin:\n{{link}}\n\nTeşekkürler,\n{{inviter}}",
    fa: "سلام {{name}}،\n\nشما را به مجموعه‌ی {{organization}} در برنامه‌ی Payroll با نقش {{role}} ({{branch}}) دعوت می‌کنم. لطفاً این لینک را باز کنید، با همین ایمیل ({{email}}) حساب بسازید و دعوت را بپذیرید:\n{{link}}\n\nبا سپاس،\n{{inviter}}",
    az: "Salam {{name}},\n\nSizi Payroll tətbiqində {{organization}} təşkilatına {{role}} kimi dəvət edirəm ({{branch}}). Zəhmət olmasa bu keçidi açın, eyni e-poçt ünvanı ilə ({{email}}) hesab yaradın və dəvəti qəbul edin:\n{{link}}\n\nTəşəkkürlər,\n{{inviter}}",
    es: "Hola {{name}}:\n\nLe invito a unirse a {{organization}} en la aplicación Payroll como {{role}} ({{branch}}). Abra este enlace, cree su cuenta con esta misma dirección de correo electrónico ({{email}}) y acepte la invitación:\n{{link}}\n\nGracias,\n{{inviter}}",
    ru: "Здравствуйте, {{name}}!\n\nПриглашаю вас присоединиться к {{organization}} в приложении Payroll в роли {{role}} ({{branch}}). Откройте эту ссылку, создайте учётную запись с этим же адресом электронной почты ({{email}}) и примите приглашение:\n{{link}}\n\nСпасибо,\n{{inviter}}",
    ar: "مرحباً {{name}}،\n\nأدعوك للانضمام إلى {{organization}} في تطبيق Payroll بصفة {{role}} ({{branch}}). يُرجى فتح هذا الرابط وإنشاء حسابك باستخدام عنوان البريد الإلكتروني نفسه ({{email}}) وقبول الدعوة:\n{{link}}\n\nشكراً،\n{{inviter}}",
    pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {{name}},\n\nਮੈਂ ਤੁਹਾਨੂੰ Payroll ਐਪ ਵਿੱਚ {{organization}} ਨਾਲ {{role}} ਵਜੋਂ ਜੁੜਨ ਲਈ ਸੱਦਾ ਦਿੰਦਾ ਹਾਂ ({{branch}})। ਕਿਰਪਾ ਕਰਕੇ ਇਹ ਲਿੰਕ ਖੋਲ੍ਹੋ, ਇਸੇ ਈਮੇਲ ਪਤੇ ({{email}}) ਨਾਲ ਆਪਣਾ ਖਾਤਾ ਬਣਾਓ ਅਤੇ ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ:\n{{link}}\n\nਧੰਨਵਾਦ,\n{{inviter}}",
    hi: "नमस्ते {{name}},\n\nमैं आपको Payroll ऐप में {{organization}} से {{role}} के रूप में जुड़ने के लिए आमंत्रित करता हूँ ({{branch}})। कृपया यह लिंक खोलें, इसी ईमेल पते ({{email}}) से अपना खाता बनाएँ और निमंत्रण स्वीकार करें:\n{{link}}\n\nधन्यवाद,\n{{inviter}}",
    zh: "您好，{{name}}：\n\n我邀请您以{{role}}的身份加入 Payroll 应用中的 {{organization}}（{{branch}}）。请打开此链接，使用同一电子邮件地址（{{email}}）创建账户，并接受邀请：\n{{link}}\n\n谢谢，\n{{inviter}}",
    it: "Ciao {{name}},\n\nti invito a unirti a {{organization}} nell’app Payroll come {{role}} ({{branch}}). Apri questo link, crea il tuo account con lo stesso indirizzo e-mail ({{email}}) e accetta l’invito:\n{{link}}\n\nGrazie,\n{{inviter}}",
    tl: "Kumusta {{name}},\n\nInaanyayahan kitang sumali sa {{organization}} sa Payroll app bilang {{role}} ({{branch}}). Pakibuksan ang link na ito, gumawa ng account gamit ang parehong email address ({{email}}), at tanggapin ang imbitasyon:\n{{link}}\n\nSalamat,\n{{inviter}}",
    uk: "Вітаю, {{name}}!\n\nЗапрошую вас приєднатися до {{organization}} у застосунку Payroll у ролі {{role}} ({{branch}}). Відкрийте це посилання, створіть обліковий запис із цією самою адресою електронної пошти ({{email}}) та прийміть запрошення:\n{{link}}\n\nДякую,\n{{inviter}}"
  };
  var EXISTING_DEFAULTS = {
    en: "Hello {{name}},\n\nI invite you to join {{organization}} on the Payroll app as {{role}} ({{branch}}). You already have an account, so please open this link, sign in with this same email address ({{email}}), and accept the invitation. No need to register again:\n{{link}}\n\nThank you,\n{{inviter}}",
    fr: "Bonjour {{name}},\n\nJe vous invite à rejoindre {{organization}} dans l’application Payroll à titre de {{role}} ({{branch}}). Vous avez déjà un compte : veuillez ouvrir ce lien, vous connecter avec cette même adresse courriel ({{email}}) et accepter l’invitation. Pas besoin de vous réinscrire :\n{{link}}\n\nMerci,\n{{inviter}}",
    tr: "Merhaba {{name}},\n\n{{organization}} için hazırladığımız Payroll uygulamasında {{role}} olarak sizi davet ediyorum ({{branch}}). Zaten bir hesabınız var; lütfen bu bağlantıyı açın, aynı e-posta adresinizle ({{email}}) giriş yapın ve daveti kabul edin. Yeniden kayıt olmanıza gerek yok:\n{{link}}\n\nTeşekkürler,\n{{inviter}}",
    fa: "سلام {{name}}،\n\nشما را به مجموعه‌ی {{organization}} در برنامه‌ی Payroll با نقش {{role}} ({{branch}}) دعوت می‌کنم. شما از قبل حساب دارید؛ لطفاً این لینک را باز کنید، با همین ایمیل ({{email}}) وارد شوید و دعوت را قبول کنید. نیازی به ثبت‌نام دوباره نیست:\n{{link}}\n\nبا سپاس،\n{{inviter}}",
    az: "Salam {{name}},\n\nSizi Payroll tətbiqində {{organization}} təşkilatına {{role}} kimi dəvət edirəm ({{branch}}). Artıq hesabınız var; zəhmət olmasa bu keçidi açın, eyni e-poçt ünvanı ilə ({{email}}) daxil olun və dəvəti qəbul edin. Yenidən qeydiyyata ehtiyac yoxdur:\n{{link}}\n\nTəşəkkürlər,\n{{inviter}}",
    es: "Hola {{name}}:\n\nLe invito a unirse a {{organization}} en la aplicación Payroll como {{role}} ({{branch}}). Ya tiene una cuenta: abra este enlace, inicie sesión con esta misma dirección de correo electrónico ({{email}}) y acepte la invitación. No necesita registrarse de nuevo:\n{{link}}\n\nGracias,\n{{inviter}}",
    ru: "Здравствуйте, {{name}}!\n\nПриглашаю вас присоединиться к {{organization}} в приложении Payroll в роли {{role}} ({{branch}}). У вас уже есть учётная запись: откройте эту ссылку, войдите с этим же адресом электронной почты ({{email}}) и примите приглашение. Регистрироваться заново не нужно:\n{{link}}\n\nСпасибо,\n{{inviter}}",
    ar: "مرحباً {{name}}،\n\nأدعوك للانضمام إلى {{organization}} في تطبيق Payroll بصفة {{role}} ({{branch}}). لديك حساب بالفعل؛ يُرجى فتح هذا الرابط وتسجيل الدخول باستخدام عنوان البريد الإلكتروني نفسه ({{email}}) وقبول الدعوة. لا حاجة للتسجيل مرة أخرى:\n{{link}}\n\nشكراً،\n{{inviter}}",
    pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {{name}},\n\nਮੈਂ ਤੁਹਾਨੂੰ Payroll ਐਪ ਵਿੱਚ {{organization}} ਨਾਲ {{role}} ਵਜੋਂ ਜੁੜਨ ਲਈ ਸੱਦਾ ਦਿੰਦਾ ਹਾਂ ({{branch}})। ਤੁਹਾਡਾ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ; ਕਿਰਪਾ ਕਰਕੇ ਇਹ ਲਿੰਕ ਖੋਲ੍ਹੋ, ਇਸੇ ਈਮੇਲ ਪਤੇ ({{email}}) ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ ਅਤੇ ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ। ਦੁਬਾਰਾ ਰਜਿਸਟਰ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ:\n{{link}}\n\nਧੰਨਵਾਦ,\n{{inviter}}",
    hi: "नमस्ते {{name}},\n\nमैं आपको Payroll ऐप में {{organization}} से {{role}} के रूप में जुड़ने के लिए आमंत्रित करता हूँ ({{branch}})। आपका खाता पहले से है; कृपया यह लिंक खोलें, इसी ईमेल पते ({{email}}) से साइन इन करें और निमंत्रण स्वीकार करें। फिर से पंजीकरण की आवश्यकता नहीं है:\n{{link}}\n\nधन्यवाद,\n{{inviter}}",
    zh: "您好，{{name}}：\n\n我邀请您以{{role}}的身份加入 Payroll 应用中的 {{organization}}（{{branch}}）。您已经有账户；请打开此链接，使用同一电子邮件地址（{{email}}）登录并接受邀请。无需重新注册：\n{{link}}\n\n谢谢，\n{{inviter}}",
    it: "Ciao {{name}},\n\nti invito a unirti a {{organization}} nell’app Payroll come {{role}} ({{branch}}). Hai già un account: apri questo link, accedi con lo stesso indirizzo e-mail ({{email}}) e accetta l’invito. Non serve registrarsi di nuovo:\n{{link}}\n\nGrazie,\n{{inviter}}",
    tl: "Kumusta {{name}},\n\nInaanyayahan kitang sumali sa {{organization}} sa Payroll app bilang {{role}} ({{branch}}). May account ka na; pakibuksan ang link na ito, mag-sign in gamit ang parehong email address ({{email}}), at tanggapin ang imbitasyon. Hindi na kailangang magrehistro ulit:\n{{link}}\n\nSalamat,\n{{inviter}}",
    uk: "Вітаю, {{name}}!\n\nЗапрошую вас приєднатися до {{organization}} у застосунку Payroll у ролі {{role}} ({{branch}}). У вас уже є обліковий запис: відкрийте це посилання, увійдіть із цією самою адресою електронної пошти ({{email}}) та прийміть запрошення. Реєструватися знову не потрібно:\n{{link}}\n\nДякую,\n{{inviter}}"
  };
  var PENDING_PREFIXES = {
    en:"You were invited before and have not accepted yet.\n\n", fr:"Vous avez déjà été invité et vous n’avez pas encore accepté.\n\n",
    tr:"Daha önce davet edildiniz ve henüz kabul etmediniz.\n\n", fa:"قبلاً دعوت شده‌اید و هنوز دعوت را قبول نکرده‌اید.\n\n",
    az:"Əvvəllər dəvət olunmusunuz və hələ qəbul etməmisiniz.\n\n", es:"Ya fue invitado antes y aún no ha aceptado.\n\n",
    ru:"Вас уже приглашали, но вы ещё не приняли приглашение.\n\n", ar:"لقد تمت دعوتك من قبل ولم تقبل الدعوة بعد.\n\n",
    pa:"ਤੁਹਾਨੂੰ ਪਹਿਲਾਂ ਸੱਦਾ ਦਿੱਤਾ ਗਿਆ ਸੀ ਅਤੇ ਤੁਸੀਂ ਅਜੇ ਸਵੀਕਾਰ ਨਹੀਂ ਕੀਤਾ।\n\n", hi:"आपको पहले आमंत्रित किया गया था और आपने अभी तक स्वीकार नहीं किया है।\n\n",
    zh:"您之前已收到邀请，但尚未接受。\n\n", it:"Sei già stato invitato e non hai ancora accettato.\n\n",
    tl:"Naanyayahan ka na dati at hindi mo pa tinatanggap.\n\n", uk:"Вас уже запрошували, але ви ще не прийняли запрошення.\n\n"
  };
  var ROLE_LABELS = {
    en: {manager:"Manager",sales_manager:"Sales manager",accountant:"Accountant",store_manager:"Store manager",supervisor:"Supervisor",assistant_manager:"Assistant manager",employee:"Employee",salesperson:"Salesperson",warehouse_worker:"Warehouse worker",driver:"Driver",installer:"Installer"},
    fr: {manager:"Directeur",sales_manager:"Directeur des ventes",accountant:"Comptable",store_manager:"Directeur de magasin",supervisor:"Superviseur",assistant_manager:"Directeur adjoint",employee:"Employé",salesperson:"Vendeur",warehouse_worker:"Magasinier",driver:"Chauffeur",installer:"Installateur"},
    tr: {manager:"Yönetici",sales_manager:"Satış yöneticisi",accountant:"Muhasebeci",store_manager:"Mağaza yöneticisi",supervisor:"Süpervizör",assistant_manager:"Yönetici yardımcısı",employee:"Çalışan",salesperson:"Satış elemanı",warehouse_worker:"Depo görevlisi",driver:"Şoför",installer:"Montajcı"},
    fa: {manager:"مدیر",sales_manager:"مدیر فروش",accountant:"حسابدار",store_manager:"مدیر فروشگاه",supervisor:"سرپرست",assistant_manager:"معاون مدیر",employee:"کارمند",salesperson:"فروشنده",warehouse_worker:"انباردار",driver:"راننده",installer:"نصاب"},
    az: {manager:"Menecer",sales_manager:"Satış meneceri",accountant:"Mühasib",store_manager:"Mağaza meneceri",supervisor:"Supervayzer",assistant_manager:"Menecer köməkçisi",employee:"Əməkdaş",salesperson:"Satıcı",warehouse_worker:"Anbardar",driver:"Sürücü",installer:"Quraşdırıcı"},
    es: {manager:"Gerente",sales_manager:"Gerente de ventas",accountant:"Contador",store_manager:"Gerente de tienda",supervisor:"Supervisor",assistant_manager:"Subgerente",employee:"Empleado",salesperson:"Vendedor",warehouse_worker:"Almacenero",driver:"Conductor",installer:"Instalador"},
    ru: {manager:"Руководитель",sales_manager:"Руководитель продаж",accountant:"Бухгалтер",store_manager:"Директор магазина",supervisor:"Супервайзер",assistant_manager:"Заместитель руководителя",employee:"Сотрудник",salesperson:"Продавец",warehouse_worker:"Кладовщик",driver:"Водитель",installer:"Монтажник"},
    ar: {manager:"المدير",sales_manager:"مدير المبيعات",accountant:"المحاسب",store_manager:"مدير المتجر",supervisor:"المشرف",assistant_manager:"مساعد المدير",employee:"الموظف",salesperson:"مندوب مبيعات",warehouse_worker:"أمين مخزن",driver:"سائق",installer:"فني تركيب"},
    pa: {manager:"ਮੈਨੇਜਰ",sales_manager:"ਸੇਲਜ਼ ਮੈਨੇਜਰ",accountant:"ਅਕਾਊਂਟੈਂਟ",store_manager:"ਸਟੋਰ ਮੈਨੇਜਰ",supervisor:"ਸੁਪਰਵਾਈਜ਼ਰ",assistant_manager:"ਸਹਾਇਕ ਮੈਨੇਜਰ",employee:"ਕਰਮਚਾਰੀ",salesperson:"ਸੇਲਜ਼ਪਰਸਨ",warehouse_worker:"ਗੋਦਾਮ ਕਰਮਚਾਰੀ",driver:"ਡਰਾਈਵਰ",installer:"ਇੰਸਟਾਲਰ"},
    hi: {manager:"प्रबंधक",sales_manager:"बिक्री प्रबंधक",accountant:"लेखाकार",store_manager:"स्टोर प्रबंधक",supervisor:"पर्यवेक्षक",assistant_manager:"सहायक प्रबंधक",employee:"कर्मचारी",salesperson:"विक्रेता",warehouse_worker:"गोदाम कर्मचारी",driver:"चालक",installer:"इंस्टॉलर"},
    zh: {manager:"经理",sales_manager:"销售经理",accountant:"会计",store_manager:"门店经理",supervisor:"主管",assistant_manager:"副经理",employee:"员工",salesperson:"销售员",warehouse_worker:"仓库员",driver:"司机",installer:"安装工"},
    it: {manager:"Responsabile",sales_manager:"Responsabile vendite",accountant:"Contabile",store_manager:"Responsabile del negozio",supervisor:"Supervisore",assistant_manager:"Vice responsabile",employee:"Dipendente",salesperson:"Venditore",warehouse_worker:"Magazziniere",driver:"Autista",installer:"Installatore"},
    tl: {manager:"Manager",sales_manager:"Sales manager",accountant:"Accountant",store_manager:"Store manager",supervisor:"Supervisor",assistant_manager:"Assistant manager",employee:"Empleyado",salesperson:"Salesperson",warehouse_worker:"Warehouse worker",driver:"Driver",installer:"Installer"},
    uk: {manager:"Керівник",sales_manager:"Керівник продажів",accountant:"Бухгалтер",store_manager:"Директор магазину",supervisor:"Супервайзер",assistant_manager:"Заступник керівника",employee:"Працівник",salesperson:"Продавець",warehouse_worker:"Комірник",driver:"Водій",installer:"Монтажник"}
  };
  var ALL_BRANCHES = {
    en:"All departments", fr:"Tous les départements", tr:"Tüm bölümler", fa:"همه بخش‌ها",
    az:"Bütün bölmələr", es:"Todos los departamentos", ru:"Все отделы", ar:"جميع الأقسام",
    pa:"ਸਾਰੇ ਵਿਭਾਗ", hi:"सभी विभाग", zh:"所有部门", it:"Tutti i reparti",
    tl:"Lahat ng departamento", uk:"Усі відділи"
  };
  function defaultTemplate(lang, existing, state) { var d=existing?EXISTING_DEFAULTS:DEFAULTS; var text=d[lang] || d.en; return state==="pending" ? (PENDING_PREFIXES[lang]||PENDING_PREFIXES.en)+text : text; }
  function roleLabel(lang, role) {
    return (ROLE_LABELS[lang] && ROLE_LABELS[lang][role]) || ROLE_LABELS.en[role] || role;
  }
  function allBranchesLabel(lang) { return ALL_BRANCHES[lang] || ALL_BRANCHES.en; }
  function languageLabel(appLang, code, names) {
    names = names || {};
    return (names[appLang] && names[appLang][code]) ||
      (names.en && names.en[code]) || String(code || "").toUpperCase();
  }
  function renderTemplate(text, vars) {
    vars = vars || {};
    return String(text == null ? "" : text).replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key] == null ? "" : vars[key]) : m;
    });
  }
  return { LANGUAGES: LANGUAGES, VARIABLES: VARIABLES, DEFAULTS: DEFAULTS, EXISTING_DEFAULTS: EXISTING_DEFAULTS, PENDING_PREFIXES: PENDING_PREFIXES,
    ROLE_LABELS: ROLE_LABELS, ALL_BRANCHES: ALL_BRANCHES,
    defaultTemplate: defaultTemplate, renderTemplate: renderTemplate,
    languageLabel: languageLabel, roleLabel: roleLabel, allBranchesLabel: allBranchesLabel };
})();
if (typeof module !== "undefined") module.exports = WGInvite;
