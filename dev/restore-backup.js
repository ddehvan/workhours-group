"use strict";
/* ورژن 2.35: پشتیبان‌گیری و برگرداندن پشتیبان عین برنامه‌ی قبلی
   (Davoud Dec 20: «نه برگردان پشتیبان», «پشتیبان گیری میخواهیم عین
   برنامه قبلی», «عین فرم پشتیبان برنامه قبلی باشد»).
   The user herself restores her personal WorkHours backup file into
   her own account (personal space or an organization/بخش she belongs
   to), and can take a backup of her records in the same file format.
   Personal backup format (workhours-mobile): {app:"workhours-payroll",
   version:3, exportedAt, data:{shifts:[{id,in,out,inLoc,outLoc}],
   sales:[{id,date,invoice,amountTaxIncl,cash}],
   deductions/additions:[{id,month,title,amount,recurring}], settings}}.
   Photos are not in the backup file Davoud described and are never
   restored or exported here. */
var WGRestore = (function () {
  var STR = {
    en:{backupTitle:"Backup",backupTab:"Backup",backupHint:"All hours, sales, deductions and additions of the selected space are saved in one file, and you choose where to save it. Restoring adds the records from a backup file to the selected space; records already there are skipped. Photos are not in the backup file and are not restored.",backupBtn:"Take backup",importBtn:"Restore backup",emailBackupTick:"Also send by email",backupEmail:"Email",emailBackupBtn:"Send by email",enterEmail:"Enter a valid email address",backupDest:"Space",backupBranch:"Department (optional)",allBranchesRestore:"All departments",restorePreview:"{n} records, from {from} to {to}. Restore them into {dest}? Records already there will be skipped.",restoreConfirm:"Restore",restoreCancel:"Cancel",restoreDone:"Backup restored: {n} records added, {d} already there and skipped.",restoreBad:"This is not a Work Hours backup file; choose the workhours-backup file. Nothing was restored.",restoreEmpty:"This backup file has no records.",backupSaved:"Backup saved:",lastBackup:"Last backup:",neverBackup:"No backup taken yet",restoring:"Restoring...",backingUp:"Preparing backup..."},
    fa:{backupTitle:"پشتیبان‌گیری",backupTab:"پشتیبان",backupHint:"همه‌ی ساعت‌ها، فروش‌ها، کسورات و اضافات فضای انتخاب‌شده در یک فایل ذخیره می‌شود و محل ذخیره را خودتان انتخاب می‌کنید. برگرداندن پشتیبان رکوردهای فایل پشتیبان را به فضای انتخاب‌شده اضافه می‌کند؛ رکوردهایی که از قبل هستند رد می‌شوند. عکس‌ها در فایل پشتیبان نیستند و برگردانده نمی‌شوند.",backupBtn:"گرفتن پشتیبان",importBtn:"برگرداندن پشتیبان",emailBackupTick:"ارسال با ایمیل هم انجام شود",backupEmail:"ایمیل",emailBackupBtn:"ارسال با ایمیل",enterEmail:"ایمیل را درست وارد کنید",backupDest:"فضا",backupBranch:"بخش (اختیاری)",allBranchesRestore:"همه بخش‌ها",restorePreview:"{n} رکورد، از {from} تا {to}. در {dest} برگردانده شود؟ رکوردهایی که از قبل هستند رد می‌شوند.",restoreConfirm:"برگرداندن",restoreCancel:"لغو",restoreDone:"پشتیبان برگردانده شد: {n} رکورد اضافه شد، {d} رکورد از قبل بود و رد شد.",restoreBad:"این فایل، فایل پشتیبان ساعت کاری نیست؛ فایل workhours-backup را انتخاب کنید. چیزی برگردانده نشد.",restoreEmpty:"این فایل پشتیبان رکوردی ندارد.",backupSaved:"پشتیبان ذخیره شد:",lastBackup:"آخرین پشتیبان:",neverBackup:"هنوز پشتیبانی گرفته نشده",restoring:"در حال برگرداندن...",backingUp:"در حال آماده‌کردن پشتیبان..."},
    tr:{backupTitle:"Yedekleme",backupTab:"Yedek",backupHint:"Seçili alanın tüm saatleri, satışları, kesintileri ve ekleri tek dosyada saklanır ve nereye kaydedeceğinizi siz seçersiniz. Geri yükleme, yedek dosyasındaki kayıtları seçili alana ekler; zaten orada olan kayıtlar atlanır. Fotoğraflar yedek dosyasında yoktur ve geri yüklenmez.",backupBtn:"Yedek al",importBtn:"Yedeği geri yükle",emailBackupTick:"E-postayla da gönder",backupEmail:"E-posta",emailBackupBtn:"E-postayla gönder",enterEmail:"Geçerli bir e-posta adresi girin",backupDest:"Alan",backupBranch:"Bölüm (isteğe bağlı)",allBranchesRestore:"Tüm bölümler",restorePreview:"{n} kayıt, {from} ile {to} arası. {dest} alanına geri yüklensin mi? Zaten orada olan kayıtlar atlanır.",restoreConfirm:"Geri yükle",restoreCancel:"Vazgeç",restoreDone:"Yedek geri yüklendi: {n} kayıt eklendi, {d} kayıt zaten vardı ve atlandı.",restoreBad:"Bu bir Çalışma Saatleri yedek dosyası değil; workhours-backup dosyasını seçin. Hiçbir şey geri yüklenmedi.",restoreEmpty:"Bu yedek dosyasında kayıt yok.",backupSaved:"Yedek kaydedildi:",lastBackup:"Son yedek:",neverBackup:"Henüz yedek alınmadı",restoring:"Geri yükleniyor...",backingUp:"Yedek hazırlanıyor..."},
    fr:{backupTitle:"Sauvegarde",backupTab:"Sauvegarde",backupHint:"Toutes les heures, ventes, déductions et adjonctions de l'espace choisi sont enregistrées dans un seul fichier, et vous choisissez où l'enregistrer. La restauration ajoute les enregistrements d'un fichier de sauvegarde à l'espace choisi; ceux déjà présents sont ignorés. Les photos ne sont pas dans le fichier de sauvegarde et ne sont pas restaurées.",backupBtn:"Faire une sauvegarde",importBtn:"Restaurer la sauvegarde",emailBackupTick:"Envoyer aussi par courriel",backupEmail:"Courriel",emailBackupBtn:"Envoyer par courriel",enterEmail:"Entrez une adresse courriel valide",backupDest:"Espace",backupBranch:"Département (facultatif)",allBranchesRestore:"Tous les départements",restorePreview:"{n} enregistrements, du {from} au {to}. Les restaurer dans {dest}? Ceux déjà présents seront ignorés.",restoreConfirm:"Restaurer",restoreCancel:"Annuler",restoreDone:"Sauvegarde restaurée : {n} enregistrements ajoutés, {d} déjà présents et ignorés.",restoreBad:"Ce n'est pas un fichier de sauvegarde Heures de travail; choisissez le fichier workhours-backup. Rien n'a été restauré.",restoreEmpty:"Ce fichier de sauvegarde n'a aucun enregistrement.",backupSaved:"Sauvegarde enregistrée :",lastBackup:"Dernière sauvegarde :",neverBackup:"Aucune sauvegarde pour le moment",restoring:"Restauration...",backingUp:"Préparation de la sauvegarde..."},
    az:{backupTitle:"Ehtiyat nüsxə",backupTab:"Ehtiyat",backupHint:"Seçilmiş məkanın bütün saatları, satışları, çıxılmaları və əlavələri bir faylda saxlanılır və harada saxlayacağınızı siz seçirsiniz. Bərpa, ehtiyat fayldakı qeydləri seçilmiş məkana əlavə edir; artıq orada olan qeydlər ötürülür. Fotolar ehtiyat faylda yoxdur və bərpa olunmur.",backupBtn:"Ehtiyat nüsxə al",importBtn:"Ehtiyat nüsxəni bərpa et",emailBackupTick:"E-poçtla da göndər",backupEmail:"E-poçt",emailBackupBtn:"E-poçtla göndər",enterEmail:"Düzgün e-poçt ünvanı yazın",backupDest:"Məkan",backupBranch:"Bölmə (istəyə bağlı)",allBranchesRestore:"Bütün bölmələr",restorePreview:"{n} qeyd, {from} tarixindən {to} tarixinə qədər. {dest} məkanına bərpa olunsun? Artıq orada olan qeydlər ötürüləcək.",restoreConfirm:"Bərpa et",restoreCancel:"Ləğv et",restoreDone:"Ehtiyat nüsxə bərpa olundu: {n} qeyd əlavə olundu, {d} qeyd artıq var idi və ötürüldü.",restoreBad:"Bu, İş Saatları ehtiyat nüsxə faylı deyil; workhours-backup faylını seçin. Heç nə bərpa olunmadı.",restoreEmpty:"Bu ehtiyat faylda qeyd yoxdur.",backupSaved:"Ehtiyat nüsxə saxlanıldı:",lastBackup:"Son ehtiyat nüsxə:",neverBackup:"Hələ ehtiyat nüsxə alınmayıb",restoring:"Bərpa olunur...",backingUp:"Ehtiyat nüsxə hazırlanır..."},
    es:{backupTitle:"Respaldo",backupTab:"Respaldo",backupHint:"Todas las horas, ventas, deducciones y adiciones del espacio elegido se guardan en un solo archivo, y tú eliges dónde guardarlo. Restaurar agrega los registros de un archivo de respaldo al espacio elegido; los que ya están se omiten. Las fotos no están en el archivo de respaldo y no se restauran.",backupBtn:"Hacer respaldo",importBtn:"Restaurar respaldo",emailBackupTick:"Enviar también por correo",backupEmail:"Correo",emailBackupBtn:"Enviar por correo",enterEmail:"Escribe un correo válido",backupDest:"Espacio",backupBranch:"Departamento (opcional)",allBranchesRestore:"Todos los departamentos",restorePreview:"{n} registros, del {from} al {to}. ¿Restaurarlos en {dest}? Los que ya están se omitirán.",restoreConfirm:"Restaurar",restoreCancel:"Cancelar",restoreDone:"Respaldo restaurado: {n} registros agregados, {d} ya estaban y se omitieron.",restoreBad:"Este no es un archivo de respaldo de Horas de trabajo; elige el archivo workhours-backup. Nada fue restaurado.",restoreEmpty:"Este archivo de respaldo no tiene registros.",backupSaved:"Respaldo guardado:",lastBackup:"Último respaldo:",neverBackup:"Aún no hay respaldo",restoring:"Restaurando...",backingUp:"Preparando respaldo..."},
    ru:{backupTitle:"Резервная копия",backupTab:"Резерв",backupHint:"Все часы, продажи, вычеты и доплаты выбранного пространства сохраняются в одном файле, а вы выбираете, куда его сохранить. Восстановление добавляет записи из файла резервной копии в выбранное пространство; уже имеющиеся записи пропускаются. Фото в файле резервной копии нет, и они не восстанавливаются.",backupBtn:"Создать резервную копию",importBtn:"Восстановить резервную копию",emailBackupTick:"Также отправить по электронной почте",backupEmail:"Электронная почта",emailBackupBtn:"Отправить по электронной почте",enterEmail:"Введите правильный адрес электронной почты",backupDest:"Пространство",backupBranch:"Отдел (необязательно)",allBranchesRestore:"Все отделы",restorePreview:"{n} записей, с {from} по {to}. Восстановить их в {dest}? Уже имеющиеся записи будут пропущены.",restoreConfirm:"Восстановить",restoreCancel:"Отмена",restoreDone:"Резервная копия восстановлена: добавлено записей: {n}, уже было и пропущено: {d}.",restoreBad:"Это не файл резервной копии «Рабочие часы»; выберите файл workhours-backup. Ничего не восстановлено.",restoreEmpty:"В этом файле резервной копии нет записей.",backupSaved:"Резервная копия сохранена:",lastBackup:"Последняя резервная копия:",neverBackup:"Резервная копия ещё не создавалась",restoring:"Восстановление...",backingUp:"Подготовка резервной копии..."},
    ar:{backupTitle:"النسخ الاحتياطي",backupTab:"النسخ الاحتياطي",backupHint:"تُحفظ كل الساعات والمبيعات والخصومات والإضافات للمساحة المختارة في ملف واحد، وأنت تختار مكان حفظه. الاستعادة تضيف سجلات ملف النسخ الاحتياطي إلى المساحة المختارة؛ والسجلات الموجودة أصلاً تُتخطى. الصور ليست في ملف النسخ الاحتياطي ولا تُستعاد.",backupBtn:"أخذ نسخة احتياطية",importBtn:"استعادة النسخة الاحتياطية",emailBackupTick:"الإرسال بالبريد الإلكتروني أيضاً",backupEmail:"البريد الإلكتروني",emailBackupBtn:"إرسال بالبريد الإلكتروني",enterEmail:"أدخل بريداً إلكترونياً صحيحاً",backupDest:"المساحة",backupBranch:"القسم (اختياري)",allBranchesRestore:"كل الأقسام",restorePreview:"{n} سجلاً، من {from} إلى {to}. هل تُستعاد في {dest}؟ السجلات الموجودة أصلاً ستُتخطى.",restoreConfirm:"استعادة",restoreCancel:"إلغاء",restoreDone:"تمت استعادة النسخة الاحتياطية: أُضيف {n} سجلاً، وكان {d} موجوداً أصلاً وتُخطي.",restoreBad:"هذا ليس ملف نسخة احتياطية لساعات العمل؛ اختر ملف workhours-backup. لم يُستعد شيء.",restoreEmpty:"لا توجد سجلات في ملف النسخ الاحتياطي هذا.",backupSaved:"حُفظت النسخة الاحتياطية:",lastBackup:"آخر نسخة احتياطية:",neverBackup:"لم تُؤخذ نسخة احتياطية بعد",restoring:"جارٍ الاستعادة...",backingUp:"جارٍ تجهيز النسخة الاحتياطية..."},
    pa:{backupTitle:"ਬੈਕਅੱਪ",backupTab:"ਬੈਕਅੱਪ",backupHint:"ਚੁਣੀ ਥਾਂ ਦੇ ਸਾਰੇ ਘੰਟੇ, ਵਿਕਰੀ, ਕਟੌਤੀਆਂ ਅਤੇ ਵਾਧੇ ਇੱਕ ਫਾਈਲ ਵਿੱਚ ਸੰਭਾਲੇ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ ਕਿ ਕਿੱਥੇ ਸੰਭਾਲਣਾ ਹੈ। ਬਹਾਲ ਕਰਨ ਨਾਲ ਬੈਕਅੱਪ ਫਾਈਲ ਦੇ ਰਿਕਾਰਡ ਚੁਣੀ ਥਾਂ ਵਿੱਚ ਜੁੜਦੇ ਹਨ; ਜੋ ਪਹਿਲਾਂ ਤੋਂ ਹਨ ਉਹ ਛੱਡ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ। ਫੋਟੋਆਂ ਬੈਕਅੱਪ ਫਾਈਲ ਵਿੱਚ ਨਹੀਂ ਹਨ ਅਤੇ ਬਹਾਲ ਨਹੀਂ ਹੁੰਦੀਆਂ।",backupBtn:"ਬੈਕਅੱਪ ਲਓ",importBtn:"ਬੈਕਅੱਪ ਬਹਾਲ ਕਰੋ",emailBackupTick:"ਈਮੇਲ ਨਾਲ ਵੀ ਭੇਜੋ",backupEmail:"ਈਮੇਲ",emailBackupBtn:"ਈਮੇਲ ਨਾਲ ਭੇਜੋ",enterEmail:"ਸਹੀ ਈਮੇਲ ਲਿਖੋ",backupDest:"ਥਾਂ",backupBranch:"ਵਿਭਾਗ (ਵਿਕਲਪਿਕ)",allBranchesRestore:"ਸਾਰੇ ਵਿਭਾਗ",restorePreview:"{n} ਰਿਕਾਰਡ, {from} ਤੋਂ {to} ਤੱਕ। ਕੀ ਇਹ {dest} ਵਿੱਚ ਬਹਾਲ ਕੀਤੇ ਜਾਣ? ਜੋ ਪਹਿਲਾਂ ਤੋਂ ਹਨ ਉਹ ਛੱਡ ਦਿੱਤੇ ਜਾਣਗੇ।",restoreConfirm:"ਬਹਾਲ ਕਰੋ",restoreCancel:"ਰੱਦ ਕਰੋ",restoreDone:"ਬੈਕਅੱਪ ਬਹਾਲ ਹੋਇਆ: {n} ਰਿਕਾਰਡ ਜੁੜੇ, {d} ਪਹਿਲਾਂ ਤੋਂ ਸਨ ਅਤੇ ਛੱਡ ਦਿੱਤੇ ਗਏ।",restoreBad:"ਇਹ ਕੰਮ ਦੇ ਘੰਟਿਆਂ ਦੀ ਬੈਕਅੱਪ ਫਾਈਲ ਨਹੀਂ ਹੈ; workhours-backup ਫਾਈਲ ਚੁਣੋ। ਕੁਝ ਵੀ ਬਹਾਲ ਨਹੀਂ ਹੋਇਆ।",restoreEmpty:"ਇਸ ਬੈਕਅੱਪ ਫਾਈਲ ਵਿੱਚ ਕੋਈ ਰਿਕਾਰਡ ਨਹੀਂ ਹੈ।",backupSaved:"ਬੈਕਅੱਪ ਸੰਭਾਲਿਆ ਗਿਆ:",lastBackup:"ਆਖਰੀ ਬੈਕਅੱਪ:",neverBackup:"ਅਜੇ ਕੋਈ ਬੈਕਅੱਪ ਨਹੀਂ ਲਿਆ ਗਿਆ",restoring:"ਬਹਾਲ ਹੋ ਰਿਹਾ ਹੈ...",backingUp:"ਬੈਕਅੱਪ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ..."},
    hi:{backupTitle:"बैकअप",backupTab:"बैकअप",backupHint:"चुनी हुई जगह के सभी घंटे, बिक्री, कटौतियाँ और जोड़ एक फ़ाइल में सहेजे जाते हैं, और आप चुनते हैं कि कहाँ सहेजना है। बहाल करने से बैकअप फ़ाइल के रिकॉर्ड चुनी हुई जगह में जुड़ते हैं; जो पहले से हैं वे छोड़ दिए जाते हैं। फ़ोटो बैकअप फ़ाइल में नहीं हैं और बहाल नहीं होतीं।",backupBtn:"बैकअप लें",importBtn:"बैकअप बहाल करें",emailBackupTick:"ईमेल से भी भेजें",backupEmail:"ईमेल",emailBackupBtn:"ईमेल से भेजें",enterEmail:"सही ईमेल लिखें",backupDest:"जगह",backupBranch:"विभाग (वैकल्पिक)",allBranchesRestore:"सभी विभाग",restorePreview:"{n} रिकॉर्ड, {from} से {to} तक। क्या इन्हें {dest} में बहाल करें? जो पहले से हैं वे छोड़ दिए जाएँगे।",restoreConfirm:"बहाल करें",restoreCancel:"रद्द करें",restoreDone:"बैकअप बहाल हुआ: {n} रिकॉर्ड जुड़े, {d} पहले से थे और छोड़ दिए गए।",restoreBad:"यह काम के घंटों की बैकअप फ़ाइल नहीं है; workhours-backup फ़ाइल चुनें। कुछ भी बहाल नहीं हुआ।",restoreEmpty:"इस बैकअप फ़ाइल में कोई रिकॉर्ड नहीं है।",backupSaved:"बैकअप सहेजा गया:",lastBackup:"आखिरी बैकअप:",neverBackup:"अभी कोई बैकअप नहीं लिया गया",restoring:"बहाल हो रहा है...",backingUp:"बैकअप तैयार हो रहा है..."},
    zh:{backupTitle:"备份",backupTab:"备份",backupHint:"所选空间的所有工时、销售、扣除和附加项都保存在一个文件中，由您选择保存位置。恢复会把备份文件中的记录添加到所选空间；已有的记录会被跳过。照片不在备份文件中，也不会恢复。",backupBtn:"创建备份",importBtn:"恢复备份",emailBackupTick:"也通过电子邮件发送",backupEmail:"电子邮件",emailBackupBtn:"通过电子邮件发送",enterEmail:"请输入有效的电子邮件",backupDest:"空间",backupBranch:"部门（可选）",allBranchesRestore:"所有部门",restorePreview:"{n} 条记录，从 {from} 到 {to}。要恢复到 {dest} 吗？已有的记录会被跳过。",restoreConfirm:"恢复",restoreCancel:"取消",restoreDone:"备份已恢复：添加了 {n} 条记录，{d} 条已存在并被跳过。",restoreBad:"这不是工时备份文件；请选择 workhours-backup 文件。未恢复任何内容。",restoreEmpty:"此备份文件中没有记录。",backupSaved:"备份已保存：",lastBackup:"上次备份：",neverBackup:"尚未创建备份",restoring:"正在恢复...",backingUp:"正在准备备份..."},
    it:{backupTitle:"Backup",backupTab:"Backup",backupHint:"Tutte le ore, le vendite, le detrazioni e le aggiunte dello spazio scelto vengono salvate in un unico file, e scegli tu dove salvarlo. Il ripristino aggiunge i record di un file di backup allo spazio scelto; quelli già presenti vengono saltati. Le foto non sono nel file di backup e non vengono ripristinate.",backupBtn:"Crea backup",importBtn:"Ripristina backup",emailBackupTick:"Invia anche via e-mail",backupEmail:"E-mail",emailBackupBtn:"Invia via e-mail",enterEmail:"Inserisci un'e-mail valida",backupDest:"Spazio",backupBranch:"Reparto (facoltativo)",allBranchesRestore:"Tutti i reparti",restorePreview:"{n} record, dal {from} al {to}. Ripristinarli in {dest}? Quelli già presenti verranno saltati.",restoreConfirm:"Ripristina",restoreCancel:"Annulla",restoreDone:"Backup ripristinato: {n} record aggiunti, {d} già presenti e saltati.",restoreBad:"Questo non è un file di backup di Ore di Lavoro; scegli il file workhours-backup. Niente è stato ripristinato.",restoreEmpty:"Questo file di backup non ha record.",backupSaved:"Backup salvato:",lastBackup:"Ultimo backup:",neverBackup:"Nessun backup ancora",restoring:"Ripristino...",backingUp:"Preparazione del backup..."},
    tl:{backupTitle:"Backup",backupTab:"Backup",backupHint:"Lahat ng oras, benta, bawas at dagdag ng napiling espasyo ay naka-save sa isang file, at ikaw ang pipili kung saan ito ise-save. Ang pag-restore ay nagdadagdag ng mga record mula sa backup file sa napiling espasyo; ang mga naroon na ay nilalaktawan. Wala ang mga larawan sa backup file at hindi nire-restore.",backupBtn:"Gumawa ng backup",importBtn:"I-restore ang backup",emailBackupTick:"Ipadala rin sa email",backupEmail:"Email",emailBackupBtn:"Ipadala sa email",enterEmail:"Maglagay ng tamang email",backupDest:"Espasyo",backupBranch:"Departamento (opsyonal)",allBranchesRestore:"Lahat ng departamento",restorePreview:"{n} record, mula {from} hanggang {to}. I-restore ba ang mga ito sa {dest}? Lalaktawan ang mga naroon na.",restoreConfirm:"I-restore",restoreCancel:"Kanselahin",restoreDone:"Na-restore ang backup: {n} record ang naidagdag, {d} ang naroon na at nilaktawan.",restoreBad:"Hindi ito backup file ng Oras ng Trabaho; piliin ang workhours-backup file. Walang na-restore.",restoreEmpty:"Walang record ang backup file na ito.",backupSaved:"Na-save ang backup:",lastBackup:"Huling backup:",neverBackup:"Wala pang backup",restoring:"Nire-restore...",backingUp:"Inihahanda ang backup..."},
    uk:{backupTitle:"Резервна копія",backupTab:"Резерв",backupHint:"Усі години, продажі, відрахування та доплати вибраного простору зберігаються в одному файлі, а ви вибираєте, куди його зберегти. Відновлення додає записи з файлу резервної копії до вибраного простору; уже наявні записи пропускаються. Фото у файлі резервної копії немає, і вони не відновлюються.",backupBtn:"Створити резервну копію",importBtn:"Відновити резервну копію",emailBackupTick:"Також надіслати електронною поштою",backupEmail:"Електронна пошта",emailBackupBtn:"Надіслати електронною поштою",enterEmail:"Введіть правильну адресу електронної пошти",backupDest:"Простір",backupBranch:"Відділ (необов'язково)",allBranchesRestore:"Усі відділи",restorePreview:"{n} записів, з {from} до {to}. Відновити їх у {dest}? Уже наявні записи буде пропущено.",restoreConfirm:"Відновити",restoreCancel:"Скасувати",restoreDone:"Резервну копію відновлено: додано записів: {n}, уже було й пропущено: {d}.",restoreBad:"Це не файл резервної копії «Робочі години»; виберіть файл workhours-backup. Нічого не відновлено.",restoreEmpty:"У цьому файлі резервної копії немає записів.",backupSaved:"Резервну копію збережено:",lastBackup:"Остання резервна копія:",neverBackup:"Резервну копію ще не створювали",restoring:"Відновлення...",backingUp:"Підготовка резервної копії..."}
  };
  function num(v){ var n=parseFloat(v); return isFinite(n)?n:0; }
  function pad(n){ return (n<10?"0":"")+n; }
  function dateStr(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
  function validDate(s){ return /^\d{4}-\d{2}-\d{2}$/.test(String(s||"")); }
  function validMonth(s){ return /^\d{4}-\d{2}$/.test(String(s||"")); }
  function monthAdd(m, k){ var y=+m.slice(0,4), mo=+m.slice(5,7)-1+k;
    y+=Math.floor(mo/12); mo=((mo%12)+12)%12; return y+"-"+pad(mo+1); }
  /* Parse a personal-app backup (wrapped or old raw state). Returns
     normalized records ready to map, or null when it is not a backup. */
  function parseBackup(obj){
    var data = obj && obj.data && obj.app==="workhours-payroll" ? obj.data : obj;
    if(!data || !Array.isArray(data.shifts)) return null;
    var shifts=data.shifts.filter(function(s){return s&&isFinite(s.in);}).map(function(s){
      return {id:String(s.id||("s"+s.in)), in:+s.in, out:isFinite(s.out)?+s.out:null,
        inLoc:(s.inLoc&&isFinite(s.inLoc.lat)&&isFinite(s.inLoc.lng))?{lat:+s.inLoc.lat,lng:+s.inLoc.lng}:null};
    });
    var sales=(Array.isArray(data.sales)?data.sales:[]).filter(function(x){
      return x&&validDate(x.date);}).map(function(x){
      return {id:String(x.id||("sale-"+x.date+"-"+x.amountTaxIncl)),date:x.date,
        invoice:String(x.invoice||""),amountTaxIncl:num(x.amountTaxIncl),cash:!!x.cash};});
    function items(list){ return (Array.isArray(list)?list:[]).filter(function(x){
      return x&&validMonth(x.month);}).map(function(x){
      return {id:String(x.id||(x.month+"-"+x.title)),month:x.month,
        title:String(x.title||""),amount:num(x.amount),recurring:!!x.recurring};}); }
    return {shifts:shifts,sales:sales,deductions:items(data.deductions),
      additions:items(data.additions),settings:data.settings||{}};
  }
  /* Map parsed backup to public.records rows for one destination.
     Recurring deductions/additions expand month by month up to
     throughMonth (the later of the backup's last month and today),
     because records have no recurring flag. client_id is stable per
     destination+source record, so restoring twice inserts nothing. */
  function toRows(parsed, dest, throughMonth){
    var orgId=dest&&dest.orgId?dest.orgId:null, branchId=dest&&dest.branchId?dest.branchId:null;
    var scope=orgId||"personal";
    var rows=[];
    parsed.shifts.forEach(function(s){
      var d=new Date(s.in);
      rows.push({client_id:"restore:"+scope+":shift:"+s.id,org_id:orgId,branch_id:branchId,
        type:"shift",record_date:dateStr(d),
        hours:s.out?Math.round((s.out-s.in)/36000)/100:null,
        clock_in:new Date(s.in).toISOString(),
        clock_out:s.out?new Date(s.out).toISOString():null,
        lat:s.inLoc?s.inLoc.lat:null,lng:s.inLoc?s.inLoc.lng:null,
        transferred_from:"backup-restore"});
    });
    parsed.sales.forEach(function(x){
      rows.push({client_id:"restore:"+scope+":sale:"+x.id,org_id:orgId,branch_id:branchId,
        type:"sale",record_date:x.date,amount:x.amountTaxIncl,cash:x.cash,
        invoice:x.invoice||null,transferred_from:"backup-restore"});
    });
    [["deduction",parsed.deductions],["addition",parsed.additions]].forEach(function(pair){
      pair[1].forEach(function(x){
        var months=[x.month];
        if(x.recurring&&throughMonth&&throughMonth>x.month){
          months=[]; var m=x.month, guard=0;
          while(m<=throughMonth&&guard++<240){ months.push(m); m=monthAdd(m,1); }
        }
        months.forEach(function(m){
          rows.push({client_id:"restore:"+scope+":"+pair[0]+":"+x.id+":"+m,
            org_id:orgId,branch_id:branchId,type:pair[0],record_date:m+"-01",
            amount:x.amount,title:x.title||null,transferred_from:"backup-restore"});
        });
      });
    });
    rows.sort(function(a,b){return a.record_date<b.record_date?-1:a.record_date>b.record_date?1:0;});
    return rows;
  }
  function preview(rows){
    if(!rows.length) return {count:0,from:"",to:""};
    return {count:rows.length,from:rows[0].record_date,to:rows[rows.length-1].record_date};
  }
  /* Dedupe key for records already on the server (same date/time and
     values), so a manually entered copy is not duplicated either. */
  function dedupeKey(r){
    return [r.type,r.record_date,
      r.clock_in?new Date(r.clock_in).getTime():"",
      r.clock_out?new Date(r.clock_out).getTime():"",
      r.amount==null?"":num(r.amount),r.title||"",r.invoice||""].join("|");
  }
  /* Records (server rows) -> personal-app backup object, same format
     the previous app writes, so the file restores in either app. */
  function makeBackup(records, exportedAt){
    var shifts=[],sales=[],deductions=[],additions=[];
    (records||[]).forEach(function(r){
      if(r.type==="shift"&&r.clock_in) shifts.push({id:r.client_id||r.id,
        in:new Date(r.clock_in).getTime(),
        out:r.clock_out?new Date(r.clock_out).getTime():null,
        inLoc:(r.lat!=null&&r.lng!=null)?{lat:+r.lat,lng:+r.lng}:null});
      else if(r.type==="sale") sales.push({id:r.client_id||r.id,date:r.record_date,
        invoice:r.invoice||"",amountTaxIncl:num(r.amount),cash:!!r.cash});
      else if(r.type==="deduction"||r.type==="addition")
        (r.type==="deduction"?deductions:additions).push({id:r.client_id||r.id,
          month:String(r.record_date).slice(0,7),title:r.title||"",
          amount:num(r.amount),recurring:false});
    });
    shifts.forEach(function(s){ if(!s.inLoc) delete s.inLoc; });
    return {app:"workhours-payroll",version:3,exportedAt:exportedAt,
      data:{shifts:shifts,sales:sales,deductions:deductions,additions:additions,
        settings:{},meta:{}}};
  }
  /* workhours-backup-YYYY-MM-DD-HHMM-v2.35.json, like the old app. */
  function backupFileName(d, version){
    return "workhours-backup-"+dateStr(d)+"-"+pad(d.getHours())+pad(d.getMinutes())+
      "-v"+version+".json";
  }
  return {STR:STR,parseBackup:parseBackup,toRows:toRows,preview:preview,
    dedupeKey:dedupeKey,makeBackup:makeBackup,backupFileName:backupFileName,
    dateStr:dateStr};
})();
if (typeof module !== "undefined" && module.exports) module.exports = WGRestore;
