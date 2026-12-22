"use strict";
/* Public landing + email auth + the signed-in user's own spaces.
   No organization data is shown before sign-in. */
(function () {
  var host = document.getElementById("authCard");
  if (!host || typeof WGSupa === "undefined") return;
  var STR = {
    en: { welcome: "Welcome to Work Hours Group",
      intro: "Clock in and out, record sales, and calculate pay for your team. Sign in with your email. New team members join with their personal invitation link.",
      signInTitle: "Sign in", checking: "Checking server...",
      connected: "Server connected.", sessionExpired: "Your session expired. Please sign in again.", tablesMissing: "Server reachable, but tables are not ready yet.",
      name: "Name", email: "Email", password: "Password", confirmPassword: "Confirm password", showPassword: "Show password", hidePassword: "Hide password", mismatch: "Passwords do not match.", signIn: "Sign in", signUp: "Create account",
      signOut: "Sign out", userTab:"User", editProfile:"Edit profile", displayName:"Display name", saveProfile:"Save profile", profileSaved:"Profile saved.", needEmail: "Enter your email first.", confirm: "Confirmation email sent; tap its link, then sign in.",
      mySpaces: "My spaces", personal: "Personal space", searchOrg:"Search organizations by name", clearSearch:"Clear search", noOrgMatch:"No organization matches your search.", pinOrg:"Pin organization", unpinOrg:"Unpin organization", pinned:"Pinned", selectedOrg:"Selected organization", orgCount:"organizations", currentSpace:"Current space", chooseSpace:"Choose space", organizations:"Organizations", showCreateOrg:"＋ Create organization",  allOrganizations:"All organizations",
      noOrgs: "You have no organization yet. Create your first organization below, or wait for an invitation from your manager.",
      noOrgsUser: "You have no organization yet. When your manager invites you, it will appear here.", inviteLinkInvalid:"This invitation link is not valid anymore. Sign in if you already have an account, or ask for a new invitation.", inviteLinkFor:"You are invited to {org}. Create your account with this email:", inviteLinkExisting:"You are invited to {org}. You already have an account: sign in with this email and accept the invitation. No need to register again.", inviteLinkSetup:"The invitation link check is not set up on the server yet. Please ask the person who invited you to finish the setup, then open this link again.", noOrgNotice:"You are not a member of any organization yet. Please wait for an invitation sent to this email: {email}. When it arrives, it will appear here under \"Invitations for me\".",
      createOrg: "Create organization", orgName: "Organization name", currency: "Currency",
      timezone: "Timezone", managerEmail: "Manager invite email (optional)", create: "Create",
      created: "Organization created.", role: "Role",
      branches:"Departments", selectOrg:"Select", selected:"Selected", addBranch:"Add department", editBranch:"Edit", branchName:"Name", branchType:"Type", branch:"Store", storage:"Warehouse", otherType:"Other type", customType:"Custom type name", customTypeRequired:"Enter the custom type name.", deptSetup:"Custom department types need the one-time database update in supabase/block-organization.sql. Run that file once in Supabase SQL Editor, then save again.", address:"Address (optional)", latitude:"Latitude (optional)", longitude:"Longitude (optional)", radius:"Allowed radius (metres)", useLocation:"Use my current location", saveBranch:"Save department", updateBranch:"Update department", cancelEdit:"Cancel edit", deleteBranch:"Delete", noBranches:"No departments yet. Add the first department below.", branchSaved:"Department saved.", branchUpdated:"Department updated.", branchDeleted:"Department deleted.", confirmDeleteBranch:"Delete this department?", branchNameRequired:"Enter a name.", badCoords:"Enter both latitude and longitude, or leave both empty.", badRadius:"Radius must be a positive number.", addressNotSaved:"Department saved, but address needs the one-time database update in supabase/invitations.sql.", locationFailed:"Location could not be read.", invites:"Invitations", inviteEmail:"Invite by email", inviteRole:"Role", inviteBranch:"Department scope", allBranches:"All departments", sendInvite:"Send invitation", inviteSaved:"Invitation saved. Copy or share the invitation message below so the person can open their link.", inviteEmailSent:"Invitation saved and emailed to {email}.", inviteEmailFailed:"Invitation saved, but the email was not sent. Copy or share the message, or finish the email setup.", emailInvite:"Send email", emailSending:"Sending email...", emailSentTo:"Email sent to {email}.", emailSendFailed:"Email was not sent. Copy or share the message instead.", pendingInvites:"Pending invitations", noPending:"No pending invitations.", cancelInvite:"Cancel invitation", inviteCancelled:"Invitation cancelled.", myInvites:"Invitations for me", acceptInvite:"Accept invitation", inviteAccepted:"Invitation accepted.", manager:"Organization manager", platformManager:"Platform manager", deleteOrg:"Delete organization", confirmDeleteOrg:"Delete {name} permanently? All its departments, memberships, invitations and records will be deleted. This cannot be undone.",  orgDeleted:"Organization deleted.", deleteSetup:"Deleting needs the one-time database update in supabase/block-organization.sql.", sales_manager:"Sales manager", accountant:"Accountant", store_manager:"Store manager", supervisor:"Supervisor", assistant_manager:"Assistant manager", employee:"Employee", inviteSetup:"Invitation acceptance needs the one-time database update in supabase/invitations.sql.", transferNote:"The invited person becomes the organization manager. The platform manager remains platform manager; no management transfer is needed.", editOrg:"Edit organization", saveOrg:"Save organization", orgSaved:"Organization saved.", orgNameRequired:"Enter the organization name.", inviteName:"Invitee name", inviteMsg:"Invitation message", templateLang:"Message language", templateText:"Message template (editable)", variables:"Automatic variables (tap to insert):", preview:"Preview", copyMsg:"Copy message", shareMsg:"Share message", saveTemplate:"Save template for this organization", resetTemplate:"Reset to default", templateSaved:"Template saved for this organization.", templateReset:"Template reset to default.", copied:"Message copied.", copyFailed:"Copy failed; select the preview text and copy it manually.", sendNote:"The invitation is emailed automatically. You can also copy or share this message.", settings:"Settings", templateLangNote:"Message language: controls only the invitation email/message for this organization, not the app menus. App language can be changed at the top of the page.", editTemplateSettings:"Edit invitation message in Settings", templateInSettings:"The invitation message template is in the Settings tab.", myInvitees:"People I invited", noMyInvitees:"You have not invited anyone to this organization yet.", memberActive:"Active", memberBlocked:"Blocked", removeMember:"Remove", blockMember:"Block", unblockMember:"Unblock", confirmRemoveMember:"Remove {name} from {org}? Only this organization membership is deleted; their account and other organizations stay.",confirmDeleteUser:"Delete {name} completely? Their whole account, all organization memberships and records are deleted and they can no longer sign in. This cannot be undone.",userDeleted:"{name} and their whole account were deleted.",blockedLoginMsg:"Your account is blocked. You cannot sign in. Please contact the program manager.",inviteeOrgs:"Their organizations",removeFromOrg:"Remove organization",confirmRemoveFromOrg:"Remove {name} from {org} only? Their account and other organizations stay.",memberAccountSetup:"This needs the one-time database update in supabase/delete-block-user.sql. Run that file once in Supabase SQL Editor, then try again.", confirmRemoveManager:" {name} is the organization manager. After removal the organization has no manager until you invite a new one.", confirmBlockMember:"Block {name}? Their whole account is blocked and they cannot sign in. You can unblock them later.", memberRemoved:"{name} was removed from {org}.", memberBlockedMsg:"{name} is blocked in {org}.", memberUnblockedMsg:"{name} is unblocked in {org}.", cannotRemoveSelf:"You cannot remove or block yourself.", editMember:"Edit", saveMember:"Save", memberSaved:"{name} was updated.", memberEditSetup:"Editing needs the one-time database update in supabase/edit-my-invitee.sql. Run that file once in Supabase SQL Editor, then save again.", memberSetup:"This needs the one-time database update in supabase/block-organization.sql. Run that file once in Supabase SQL Editor, then try again.",
      blockedOrg:"Blocked", blockOrg:"Block organization", unblockOrg:"Unblock organization", confirmBlockOrg:"Block this organization? Members and its manager will lose access until you unblock it. Data is preserved.", confirmUnblockOrg:"Unblock this organization and restore access?", orgBlockedMsg:"This organization is blocked by the platform owner. Access is closed; data is preserved.", orgNowBlocked:"Organization blocked. Members and its manager cannot access it; data is preserved.", orgUnblocked:"Organization unblocked. Access is restored.", blockSetup:"Blocking needs the one-time database update in supabase/block-organization.sql.", ownerOnlyOrg:"Only the platform owner can create or block organizations.", branchOwnerOnly:"The organization manager can create, edit and delete departments in this organization." },
    fa: { welcome: "به ساعت کاری گروهی خوش آمدید",
      intro: "ورود و خروج، ثبت فروش و محاسبه‌ی حقوق تیم شما. با ایمیل خودتان وارد شوید. اعضای جدید با لینک دعوت مخصوص خودشان می‌آیند.",
      signInTitle: "ورود", checking: "در حال بررسی سرور...",
      connected: "سرور وصل است.", sessionExpired: "نشست شما تمام شده است. لطفاً دوباره وارد شوید.", tablesMissing: "سرور در دسترس است، ولی جدول‌ها هنوز آماده نیستند.",
      name: "نام", email: "ایمیل", password: "رمز", confirmPassword: "تکرار رمز", showPassword: "نمایش رمز", hidePassword: "پنهان کردن رمز", mismatch: "رمزها مطابقت ندارند.", signIn: "ورود", signUp: "ایجاد حساب",
      signOut: "خروج", userTab:"کاربر", editProfile:"ویرایش پروفایل", displayName:"نام نمایشی", saveProfile:"ذخیره پروفایل", profileSaved:"پروفایل ذخیره شد.", needEmail: "اول ایمیل خودتان را وارد کنید.", confirm: "ایمیل تأیید برایتان فرستاده شد؛ روی لینک آن بزنید و بعد وارد شوید.",
      mySpaces: "فضاهای من", personal: "فضای شخصی", searchOrg:"جستجوی مجموعه با نام", clearSearch:"پاک کردن جستجو", noOrgMatch:"مجموعه‌ای با این جستجو پیدا نشد.", pinOrg:"سنجاق کردن مجموعه", unpinOrg:"برداشتن سنجاق مجموعه", pinned:"سنجاق‌شده", selectedOrg:"مجموعه‌ی انتخاب‌شده", orgCount:"مجموعه", currentSpace:"فضای فعلی", chooseSpace:"انتخاب فضا", organizations:"مجموعه‌ها", showCreateOrg:"＋ ساخت مجموعه",  allOrganizations:"همه مجموعه‌ها",
      noOrgs: "هنوز مجموعه‌ای ندارید. اولین مجموعه‌ی خود را پایین بسازید، یا منتظر دعوت مدیرتان بمانید.",
      noOrgsUser: "هنوز مجموعه‌ای ندارید. وقتی مدیرتان دعوت کند، اینجا دیده می‌شود.", inviteLinkInvalid:"این لینک دعوت دیگر معتبر نیست. اگر حساب دارید وارد شوید، یا دعوت تازه بخواهید.", inviteLinkFor:"شما به {org} دعوت شده‌اید. حساب خود را با این ایمیل بسازید:", inviteLinkExisting:"شما به {org} دعوت شده‌اید. از قبل حساب دارید: با این ایمیل وارد شوید و دعوت را قبول کنید. نیازی به ثبت‌نام دوباره نیست.", inviteLinkSetup:"بررسی لینک دعوت هنوز روی سرور راه‌اندازی نشده است. از کسی که شما را دعوت کرده بخواهید راه‌اندازی را تمام کند، بعد این لینک را دوباره باز کنید.", noOrgNotice:"هنوز عضو هیچ مجموعه‌ای نیستید. منتظر دعوتی بمانید که به این ایمیل فرستاده می‌شود: {email}. وقتی دعوت برسد، اینجا در بخش «دعوت‌های من» دیده می‌شود.",
      createOrg: "ساخت مجموعه", orgName: "نام مجموعه", currency: "ارز",
      timezone: "منطقه‌ی زمانی", managerEmail: "ایمیل دعوت مدیر (اختیاری)", create: "بساز",
      created: "مجموعه ساخته شد.", role: "نقش",
      branches:"بخش‌ها", selectOrg:"انتخاب", selected:"انتخاب‌شده", addBranch:"افزودن بخش", editBranch:"ویرایش", branchName:"نام", branchType:"نوع", branch:"مغازه", storage:"انبار", otherType:"نوع دیگر", customType:"نام نوع دلخواه", customTypeRequired:"نام نوع دلخواه را وارد کنید.", deptSetup:"نوع دلخواه بخش به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.", address:"آدرس (اختیاری)", latitude:"عرض جغرافیایی (اختیاری)", longitude:"طول جغرافیایی (اختیاری)", radius:"شعاع مجاز (متر)", useLocation:"استفاده از موقعیت فعلی من", saveBranch:"ذخیره بخش", updateBranch:"به‌روزرسانی بخش", cancelEdit:"لغو ویرایش", deleteBranch:"حذف", noBranches:"هنوز بخشی نیست. اولین بخش را پایین اضافه کنید.", branchSaved:"بخش ذخیره شد.", branchUpdated:"بخش به‌روزرسانی شد.", branchDeleted:"بخش حذف شد.", confirmDeleteBranch:"این بخش حذف شود؟", branchNameRequired:"نام را وارد کنید.", badCoords:"هر دو مختصات را وارد کنید یا هر دو را خالی بگذارید.", badRadius:"شعاع باید عدد مثبت باشد.", addressNotSaved:"بخش ذخیره شد، ولی آدرس به به‌روزرسانی یک‌باره دیتابیس در supabase/invitations.sql نیاز دارد.", locationFailed:"موقعیت خوانده نشد.", invites:"دعوت‌ها", inviteEmail:"دعوت با ایمیل", inviteRole:"نقش", inviteBranch:"محدوده بخش", allBranches:"همه بخش‌ها", sendInvite:"ارسال دعوت", inviteSaved:"دعوت ذخیره شد. متن دعوت را کپی یا اشتراک‌گذاری کنید تا شخص لینک خودش را باز کند.", inviteEmailSent:"دعوت ذخیره و به {email} ایمیل شد.", inviteEmailFailed:"دعوت ذخیره شد، ولی ایمیل فرستاده نشد. متن را کپی یا اشتراک‌گذاری کنید، یا راه‌اندازی ایمیل را کامل کنید.", emailInvite:"ارسال ایمیل", emailSending:"در حال ارسال ایمیل...", emailSentTo:"ایمیل به {email} فرستاده شد.", emailSendFailed:"ایمیل فرستاده نشد. متن را کپی یا اشتراک‌گذاری کنید.", pendingInvites:"دعوت‌های در انتظار", noPending:"دعوت در انتظاری نیست.", cancelInvite:"لغو دعوت", inviteCancelled:"دعوت لغو شد.", myInvites:"دعوت‌های من", acceptInvite:"پذیرفتن دعوت", inviteAccepted:"دعوت پذیرفته شد.", manager:"مدیر مجموعه", platformManager:"مدیر برنامه", deleteOrg:"حذف مجموعه", confirmDeleteOrg:"مجموعه‌ی {name} برای همیشه حذف شود؟ همه بخش‌ها، عضویت‌ها، دعوت‌ها و رکوردهایش حذف می‌شود و برگشت ندارد.",  orgDeleted:"مجموعه حذف شد.", deleteSetup:"حذف مجموعه به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد.", sales_manager:"مدیر فروش", accountant:"حسابدار", store_manager:"مدیر فروشگاه", supervisor:"سرپرست", assistant_manager:"معاون مدیر", employee:"کارمند", inviteSetup:"پذیرش دعوت به به‌روزرسانی یک‌باره دیتابیس در supabase/invitations.sql نیاز دارد.", transferNote:"شخص دعوت‌شده مدیر مجموعه می‌شود. مدیر برنامه همان مدیر برنامه می‌ماند و انتقال مدیریت لازم نیست.", editOrg:"ویرایش مجموعه", saveOrg:"ذخیره مجموعه", orgSaved:"مجموعه ذخیره شد.", orgNameRequired:"نام مجموعه را وارد کنید.", inviteName:"نام شخص دعوت‌شده", inviteMsg:"متن دعوت", templateLang:"زبان متن", templateText:"قالب متن (قابل ویرایش)", variables:"متغیرهای خودکار (برای درج بزنید):", preview:"پیش‌نمایش", copyMsg:"کپی متن", shareMsg:"اشتراک‌گذاری متن", saveTemplate:"ذخیره قالب برای این مجموعه", resetTemplate:"برگرداندن به حالت پیش‌فرض", templateSaved:"قالب برای این مجموعه ذخیره شد.", templateReset:"قالب به حالت پیش‌فرض برگشت.", copied:"متن کپی شد.", copyFailed:"کپی نشد؛ متن پیش‌نمایش را انتخاب و دستی کپی کنید.", sendNote:"دعوت خودکار ایمیل می‌شود. این متن را هم می‌توانید کپی یا اشتراک‌گذاری کنید.", settings:"تنظیمات", templateLangNote:"زبان متن: فقط زبان ایمیل و متن دعوت این مجموعه را تغییر می‌دهد، نه منوهای برنامه را. زبان برنامه از بالای صفحه قابل تغییر است.", editTemplateSettings:"ویرایش متن دعوت در تنظیمات", templateInSettings:"قالب متن دعوت در زبانه‌ی تنظیمات است.", myInvitees:"کسانی که من دعوت کرده‌ام", noMyInvitees:"هنوز کسی را به این مجموعه دعوت نکرده‌اید.", memberActive:"فعال", memberBlocked:"بلاک‌شده", removeMember:"حذف", blockMember:"بلاک", unblockMember:"رفع بلاک", confirmRemoveMember:"{name} از {org} حذف شود؟ فقط عضویتش در همین مجموعه حذف می‌شود؛ حسابش و مجموعه‌های دیگرش می‌ماند.",confirmDeleteUser:"{name} به‌طور کامل حذف شود؟ کل حسابش، عضویتش در همه‌ی مجموعه‌ها و رکوردهایش حذف می‌شود و دیگر نمی‌تواند وارد شود. این کار برگشت ندارد.",userDeleted:"{name} و کل حسابش حذف شد.",blockedLoginMsg:"حساب شما بلاک شده است و نمی‌توانید وارد شوید. با مدیر برنامه تماس بگیرید.",inviteeOrgs:"مجموعه‌های او",removeFromOrg:"حذف مجموعه",confirmRemoveFromOrg:"{name} فقط از {org} حذف شود؟ حسابش و مجموعه‌های دیگرش می‌ماند.",memberAccountSetup:"این کار به به‌روزرسانی یک‌باره دیتابیس در supabase/delete-block-user.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.", confirmRemoveManager:" {name} مدیر این مجموعه است. بعد از حذف، مجموعه مدیر ندارد تا وقتی مدیر جدید دعوت کنید.", confirmBlockMember:"{name} بلاک شود؟ کل حسابش بلاک می‌شود و نمی‌تواند وارد شود. بعداً می‌توانید رفع بلاک کنید.", memberRemoved:"{name} از {org} حذف شد.", memberBlockedMsg:"{name} در {org} بلاک شد.", memberUnblockedMsg:"بلاک {name} در {org} برداشته شد.", cannotRemoveSelf:"نمی‌توانید خودتان را حذف یا بلاک کنید.", editMember:"ویرایش", saveMember:"ذخیره", memberSaved:"{name} به‌روز شد.", memberEditSetup:"ویرایش به به‌روزرسانی یک‌باره دیتابیس در supabase/edit-my-invitee.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.", memberSetup:"این کار به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.",
      blockedOrg:"بلاک‌شده", blockOrg:"بلاک کردن مجموعه", unblockOrg:"رفع بلاک مجموعه", confirmBlockOrg:"این مجموعه بلاک شود؟ اعضا و مدیرش تا رفع بلاک دسترسی ندارند. اطلاعات حفظ می‌شود.", confirmUnblockOrg:"بلاک این مجموعه برداشته و دسترسی برگردد؟", orgBlockedMsg:"این مجموعه توسط مدیر اصلی برنامه بلاک شده است. دسترسی بسته است و اطلاعات حفظ شده.", orgNowBlocked:"مجموعه بلاک شد. اعضا و مدیرش دسترسی ندارند و اطلاعات حفظ شده است.", orgUnblocked:"بلاک مجموعه برداشته شد و دسترسی برگشت.", blockSetup:"بلاک مجموعه به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد.", ownerOnlyOrg:"ساخت و بلاک مجموعه فقط برای مدیر اصلی برنامه است.", branchOwnerOnly:"مدیر مجموعه می‌تواند بخش‌های این مجموعه را بسازد، ویرایش و حذف کند." },
    tr: { welcome: "Grup Çalışma Saatlerine hoş geldiniz",
      intro: "Giriş çıkış, satış kaydı ve ekibiniz için ücret hesaplama. E-postanızla giriş yapın. Yeni üyeler kendi davet bağlantılarıyla katılır.",
      signInTitle: "Giriş", checking: "Sunucu kontrol ediliyor...",
      connected: "Sunucu bağlı.", sessionExpired: "Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.", tablesMissing: "Sunucuya ulaşılıyor ama tablolar hazır değil.",
      name: "Ad", email: "E-posta", password: "Şifre", confirmPassword: "Şifreyi tekrar girin", showPassword: "Şifreyi göster", hidePassword: "Şifreyi gizle", mismatch: "Şifreler uyuşmuyor.", signIn: "Giriş yap", signUp: "Hesap oluştur",
      signOut: "Çıkış yap", userTab:"Kullanıcı", editProfile:"Profili düzenle", displayName:"Görünen ad", saveProfile:"Profili kaydet", profileSaved:"Profil kaydedildi.", needEmail: "Önce e-postanızı girin.", confirm: "Onay e-postası gönderildi; bağlantıya dokunup giriş yapın.",
      mySpaces: "Alanlarım", personal: "Kişisel alan", searchOrg:"Kuruluşları ada göre ara", clearSearch:"Aramayı temizle", noOrgMatch:"Aramanızla eşleşen kuruluş yok.", pinOrg:"Kuruluşu sabitle", unpinOrg:"Sabitlemeyi kaldır", pinned:"Sabitlendi", selectedOrg:"Seçili kuruluş", orgCount:"kuruluş", currentSpace:"Geçerli alan", chooseSpace:"Alan seç", organizations:"Kuruluşlar", showCreateOrg:"＋ Kuruluş oluştur",  allOrganizations:"Tüm kuruluşlar",
      noOrgs: "Henüz kuruluşunuz yok. İlk kuruluşunuzu aşağıda oluşturun veya yöneticinizin davetini bekleyin.",
      noOrgsUser: "Henüz kuruluşunuz yok. Yöneticiniz davet edince burada görünür.", inviteLinkInvalid:"Bu davet bağlantısı artık geçerli değil. Hesabınız varsa giriş yapın veya yeni davet isteyin.", inviteLinkFor:"{org} davetlisiniz. Hesabınızı bu e-posta ile oluşturun:", inviteLinkExisting:"{org} davetiniz var. Zaten hesabınız var: bu e-posta ile giriş yapın ve daveti kabul edin. Yeniden kayıt gerekmez.", inviteLinkSetup:"Davet bağlantısı denetimi sunucuda henüz kurulmadı. Sizi davet eden kişiden kurulumu bitirmesini isteyin, sonra bu bağlantıyı tekrar açın.", noOrgNotice:"Henüz hiçbir kuruluşun üyesi değilsiniz. Bu e-postaya gönderilecek daveti bekleyin: {email}. Davet geldiğinde burada \"Bana gelen davetler\" bölümünde görünür.",
      createOrg: "Kuruluş oluştur", orgName: "Kuruluş adı", currency: "Para birimi",
      timezone: "Saat dilimi", managerEmail: "Yönetici davet e-postası (isteğe bağlı)", create: "Oluştur",
      created: "Kuruluş oluşturuldu.", role: "Rol",
      branches:"Bölümler", selectOrg:"Seç", selected:"Seçili", addBranch:"Bölüm ekle", editBranch:"Düzenle", branchName:"Ad", branchType:"Tür", branch:"Mağaza", storage:"Depo", otherType:"Diğer tür", customType:"Özel tür adı", customTypeRequired:"Özel tür adını girin.", deptSetup:"Özel bölüm türleri için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar kaydedin.", address:"Adres (isteğe bağlı)", latitude:"Enlem (isteğe bağlı)", longitude:"Boylam (isteğe bağlı)", radius:"İzin verilen yarıçap (metre)", useLocation:"Mevcut konumumu kullan", saveBranch:"Bölümü kaydet", updateBranch:"Bölümü güncelle", cancelEdit:"Düzenlemeyi iptal et", deleteBranch:"Sil", noBranches:"Henüz bölüm yok. İlk bölümü aşağıdan ekleyin.", branchSaved:"Bölüm kaydedildi.", branchUpdated:"Bölüm güncellendi.", branchDeleted:"Bölüm silindi.", confirmDeleteBranch:"Bu bölüm silinsin mi?", branchNameRequired:"Bir ad girin.", badCoords:"Enlem ve boylamın ikisini de girin veya ikisini de boş bırakın.", badRadius:"Yarıçap pozitif bir sayı olmalı.", addressNotSaved:"Bölüm kaydedildi ama adres için supabase/invitations.sql tek seferlik veritabanı güncellemesi gerekir.", locationFailed:"Konum okunamadı.", invites:"Davetler", inviteEmail:"E-posta ile davet et", inviteRole:"Rol", inviteBranch:"Bölüm kapsamı", allBranches:"Tüm bölümler", sendInvite:"Davet gönder", inviteSaved:"Davet kaydedildi. Kişinin kendi bağlantısını açması için davet mesajını kopyalayın veya paylaşın.", inviteEmailSent:"Davet kaydedildi ve {email} adresine e-posta gönderildi.", inviteEmailFailed:"Davet kaydedildi ama e-posta gönderilemedi. Mesajı kopyalayın veya paylaşın ya da e-posta kurulumunu tamamlayın.", emailInvite:"E-posta gönder", emailSending:"E-posta gönderiliyor...", emailSentTo:"E-posta {email} adresine gönderildi.", emailSendFailed:"E-posta gönderilemedi. Mesajı kopyalayın veya paylaşın.", pendingInvites:"Bekleyen davetler", noPending:"Bekleyen davet yok.", cancelInvite:"Daveti iptal et", inviteCancelled:"Davet iptal edildi.", myInvites:"Bana gelen davetler", acceptInvite:"Daveti kabul et", inviteAccepted:"Davet kabul edildi.", manager:"Kuruluş yöneticisi", platformManager:"Platform yöneticisi", deleteOrg:"Kuruluşu sil", confirmDeleteOrg:"{name} kalıcı olarak silinsin mi? Tüm bölümler, üyelikler, davetler ve kayıtlar silinir. Geri alınamaz.",  orgDeleted:"Kuruluş silindi.", deleteSetup:"Silme için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir.", sales_manager:"Satış yöneticisi", accountant:"Muhasebeci", store_manager:"Mağaza yöneticisi", supervisor:"Süpervizör", assistant_manager:"Yönetici yardımcısı", employee:"Çalışan", inviteSetup:"Davet kabulü için supabase/invitations.sql tek seferlik veritabanı güncellemesi gerekir.", transferNote:"Davet edilen kişi kuruluş yöneticisi olur. Platform yöneticisi platform yöneticisi olarak kalır; yönetim aktarımı gerekmez.", editOrg:"Kuruluşu düzenle", saveOrg:"Kuruluşu kaydet", orgSaved:"Kuruluş kaydedildi.", orgNameRequired:"Kuruluş adını girin.", inviteName:"Davet edilenin adı", inviteMsg:"Davet mesajı", templateLang:"Mesaj dili", templateText:"Mesaj şablonu (düzenlenebilir)", variables:"Otomatik değişkenler (eklemek için dokunun):", preview:"Önizleme", copyMsg:"Mesajı kopyala", shareMsg:"Mesajı paylaş", saveTemplate:"Şablonu bu kuruluş için kaydet", resetTemplate:"Varsayılana döndür", templateSaved:"Şablon bu kuruluş için kaydedildi.", templateReset:"Şablon varsayılana döndürüldü.", copied:"Mesaj kopyalandı.", copyFailed:"Kopyalanamadı; önizleme metnini seçip elle kopyalayın.", sendNote:"Davet otomatik e-posta ile gönderilir. Bu mesajı kopyalayıp paylaşabilirsiniz de.", settings:"Ayarlar", templateLangNote:"Mesaj dili: yalnızca bu kuruluşun davet e-postasını/mesajını değiştirir, uygulama menülerini değiştirmez. Uygulama dili sayfanın üstünden değiştirilebilir.", editTemplateSettings:"Davet mesajını Ayarlar’da düzenle", templateInSettings:"Davet mesajı şablonu Ayarlar sekmesindedir.", myInvitees:"Davet ettiklerim", noMyInvitees:"Bu kuruluşa henüz kimseyi davet etmediniz.", memberActive:"Aktif", memberBlocked:"Engelli", removeMember:"Kaldır", blockMember:"Engelle", unblockMember:"Engeli kaldır", confirmRemoveMember:"{name}, {org} kuruluşundan kaldırılsın mı? Yalnızca bu üyelik silinir; hesabı ve diğer kuruluşları kalır.",confirmDeleteUser:"{name} tamamen silinsin mi? Hesabının tamamı, tüm kuruluş üyelikleri ve kayıtları silinir, artık giriş yapamaz. Bu geri alınamaz.",userDeleted:"{name} ve hesabının tamamı silindi.",blockedLoginMsg:"Hesabınız engellendi. Giriş yapamazsınız. Lütfen program yöneticisiyle iletişime geçin.",inviteeOrgs:"Kuruluşları",removeFromOrg:"Kuruluşu kaldır",confirmRemoveFromOrg:"{name} yalnızca {org} kuruluşundan kaldırılsın mı? Hesabı ve diğer kuruluşları kalır.",memberAccountSetup:"Bu işlem için supabase/delete-block-user.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar deneyin.", confirmRemoveManager:" {name} bu kuruluşun yöneticisi. Kaldırdıktan sonra yeni yönetici davet edene kadar kuruluş yöneticisiz kalır.", confirmBlockMember:"{name} engellensin mi? Hesabının tamamı engellenir ve giriş yapamaz. Sonra engeli kaldırabilirsiniz.", memberRemoved:"{name}, {org} kuruluşundan kaldırıldı.", memberBlockedMsg:"{name}, {org} içinde engellendi.", memberUnblockedMsg:"{name} için {org} engeli kaldırıldı.", cannotRemoveSelf:"Kendinizi kaldıramaz veya engelleyemezsiniz.", editMember:"Düzenle", saveMember:"Kaydet", memberSaved:"{name} güncellendi.", memberEditSetup:"Düzenleme için supabase/edit-my-invitee.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar kaydedin.", memberSetup:"Bu işlem için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar deneyin.",
      blockedOrg:"Engellendi", blockOrg:"Kuruluşu engelle", unblockOrg:"Kuruluş engelini kaldır", confirmBlockOrg:"Bu kuruluş engellensin mi? Üyeler ve yöneticisi engel kaldırılana kadar erişemez. Veriler korunur.", confirmUnblockOrg:"Kuruluş engeli kaldırılıp erişim geri gelsin mi?", orgBlockedMsg:"Bu kuruluş platform sahibi tarafından engellendi. Erişim kapalı; veriler korunuyor.", orgNowBlocked:"Kuruluş engellendi. Üyeler ve yöneticisi erişemez; veriler korunuyor.", orgUnblocked:"Kuruluş engeli kaldırıldı. Erişim geri geldi.", blockSetup:"Engelleme için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir.", ownerOnlyOrg:"Kuruluş oluşturma ve engelleme yalnızca platform sahibine aittir.", branchOwnerOnly:"Kuruluş yöneticisi bu kuruluşun bölümlerini oluşturabilir, düzenleyebilir ve silebilir." }
  };

  /* Department strings for the other 11 app languages (EN/FA/TR live in STR). */
  var DEPT_STR = {
    fr:{inviteLinkExisting:"Vous êtes invité à {org}. Vous avez déjà un compte : connectez-vous avec ce courriel et acceptez l’invitation.",myInvitees:"Personnes que j’ai invitées", noMyInvitees:"Vous n’avez encore invité personne dans cette organisation.", memberActive:"Actif", memberBlocked:"Bloqué", removeMember:"Retirer", blockMember:"Bloquer", unblockMember:"Débloquer", confirmRemoveMember:"Retirer {name} de {org} ? Seule cette adhésion est supprimée ; son compte et ses autres organisations restent.",confirmDeleteUser:"Supprimer complètement {name} ? Tout son compte, ses adhésions à toutes les organisations et ses enregistrements sont supprimés et il ne pourra plus se connecter. Irréversible.",userDeleted:"{name} et tout son compte ont été supprimés.",blockedLoginMsg:"Votre compte est bloqué. Vous ne pouvez pas vous connecter. Contactez le responsable du programme.",inviteeOrgs:"Ses organisations",removeFromOrg:"Retirer l'organisation",confirmRemoveFromOrg:"Retirer {name} de {org} seulement ? Son compte et ses autres organisations restent.",memberAccountSetup:"Ceci nécessite la mise à jour unique de la base dans supabase/delete-block-user.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis réessayez.", confirmRemoveManager:" {name} est le responsable de l’organisation. Après le retrait, elle n’aura plus de responsable jusqu’à une nouvelle invitation.", confirmBlockMember:"Bloquer {name} ? Tout son compte est bloqué et il ne pourra pas se connecter. Vous pourrez le débloquer plus tard.", memberRemoved:"{name} a été retiré de {org}.", memberBlockedMsg:"{name} est bloqué dans {org}.", memberUnblockedMsg:"{name} est débloqué dans {org}.", cannotRemoveSelf:"Vous ne pouvez pas vous retirer ni vous bloquer.", editMember:"Modifier", saveMember:"Enregistrer", memberSaved:"{name} a été mis à jour.", memberEditSetup:"La modification demande la mise à jour unique de la base dans supabase/edit-my-invitee.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez à nouveau.", memberSetup:"Il faut la mise à jour unique de la base dans supabase/block-organization.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis réessayez.", inviteLinkInvalid:"Ce lien d’invitation n’est plus valable. Connectez-vous si vous avez déjà un compte ou demandez une nouvelle invitation.", inviteLinkFor:"Vous êtes invité à {org}. Créez votre compte avec cet e-mail :", inviteLinkSetup:"La vérification du lien d’invitation n’est pas encore configurée sur le serveur. Demandez à la personne qui vous a invité de terminer la configuration, puis rouvrez ce lien.", noOrgNotice:"Vous n’êtes encore membre d’aucune organisation. Veuillez attendre une invitation envoyée à ce courriel : {email}. Lorsqu’elle arrivera, elle apparaîtra ici sous « Invitations pour moi ».",userTab:"Utilisateur",editProfile:"Modifier le profil",displayName:"Nom affiché",saveProfile:"Enregistrer le profil",profileSaved:"Profil enregistré.",signOut:"Se déconnecter",invites:"Invitations",settings:"Paramètres",branches:"Départements",branch:"Magasin",storage:"Entrepôt",otherType:"Autre type",customType:"Nom du type personnalisé",customTypeRequired:"Entrez le nom du type personnalisé.",addBranch:"Ajouter un département",saveBranch:"Enregistrer le département",updateBranch:"Mettre à jour le département",noBranches:"Aucun département pour le moment. Ajoutez le premier ci-dessous.",inviteBranch:"Portée du département",allBranches:"Tous les départements"},
    az:{inviteLinkExisting:"{org} təşkilatına dəvət olunmusunuz. Artıq hesabınız var: bu e-poçtla daxil olun və dəvəti qəbul edin.",myInvitees:"Dəvət etdiklərim", noMyInvitees:"Bu təşkilata hələ heç kimi dəvət etməmisiniz.", memberActive:"Aktiv", memberBlocked:"Bloklanıb", removeMember:"Sil", blockMember:"Blokla", unblockMember:"Bloku aç", confirmRemoveMember:"{name} {org} təşkilatından silinsin? Yalnız bu üzvlük silinir; hesabı və digər təşkilatları qalır.",confirmDeleteUser:"{name} tamamilə silinsin? Bütün hesabı, bütün təşkilat üzvlükləri və qeydləri silinir, artıq daxil ola bilməz. Bu geri qaytarıla bilməz.",userDeleted:"{name} və bütün hesabı silindi.",blockedLoginMsg:"Hesabınız bloklanıb. Daxil ola bilməzsiniz. Proqram meneceri ilə əlaqə saxlayın.",inviteeOrgs:"Təşkilatları",removeFromOrg:"Təşkilatı sil",confirmRemoveFromOrg:"{name} yalnız {org} təşkilatından silinsin? Hesabı və digər təşkilatları qalır.",memberAccountSetup:"Bu, supabase/delete-block-user.sql birdəfəlik verilənlər bazası yeniləməsini tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən cəhd edin.", confirmRemoveManager:" {name} bu təşkilatın meneceridir. Silindikdən sonra yeni menecer dəvət edənə qədər təşkilat menecersiz qalacaq.", confirmBlockMember:"{name} bloklansın? Bütün hesabı bloklanır və daxil ola bilməz. Sonra bloku aça bilərsiniz.", memberRemoved:"{name} {org} təşkilatından silindi.", memberBlockedMsg:"{name} {org} içində bloklandı.", memberUnblockedMsg:"{name} üçün {org} bloku açıldı.", cannotRemoveSelf:"Özünüzü silə və ya bloklaya bilməzsiniz.", editMember:"Düzəliş et", saveMember:"Yadda saxla", memberSaved:"{name} yeniləndi.", memberEditSetup:"Düzəliş üçün supabase/edit-my-invitee.sql birdəfəlik verilənlər bazası yeniləməsi lazımdır. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən yadda saxlayın.", memberSetup:"Bu iş üçün supabase/block-organization.sql birdəfəlik verilənlər bazası yeniləməsi lazımdır. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən cəhd edin.", inviteLinkInvalid:"Bu dəvət linki artıq keçərli deyil. Hesabınız varsa daxil olun və ya yeni dəvət istəyin.", inviteLinkFor:"{org} dəvətlisiniz. Hesabınızı bu e-poçtla yaradın:", inviteLinkSetup:"Dəvət linki yoxlaması serverdə hələ qurulmayıb. Sizi dəvət edən şəxsdən qurulumu bitirməsini istəyin, sonra bu linki yenidən açın.", noOrgNotice:"Hələ heç bir təşkilatın üzvü deyilsiniz. Bu e-poçta göndəriləcək dəvəti gözləyin: {email}. Dəvət gələndə burada «Mənə gələn dəvətlər» bölməsində görünəcək.",userTab:"İstifadəçi",editProfile:"Profili redaktə et",displayName:"Göstərilən ad",saveProfile:"Profili yadda saxla",profileSaved:"Profil yadda saxlanıldı.",signOut:"Çıxış",invites:"Dəvətlər",settings:"Parametrlər",branches:"Bölmələr",branch:"Mağaza",storage:"Anbar",otherType:"Digər növ",customType:"Xüsusi növ adı",customTypeRequired:"Xüsusi növ adını daxil edin.",addBranch:"Bölmə əlavə et",saveBranch:"Bölməni yadda saxla",updateBranch:"Bölməni yenilə",noBranches:"Hələ bölmə yoxdur. Birinci bölməni aşağıdan əlavə edin.",inviteBranch:"Bölmə əhatəsi",allBranches:"Bütün bölmələr"},
    es:{inviteLinkExisting:"Le han invitado a {org}. Ya tiene una cuenta: inicie sesión con este correo y acepte la invitación.",myInvitees:"Personas que invité", noMyInvitees:"Aún no has invitado a nadie a esta organización.", memberActive:"Activo", memberBlocked:"Bloqueado", removeMember:"Quitar", blockMember:"Bloquear", unblockMember:"Desbloquear", confirmRemoveMember:"¿Quitar a {name} de {org}? Solo se borra esta membresía; su cuenta y otras organizaciones quedan.",confirmDeleteUser:"¿Eliminar por completo a {name}? Se borran toda su cuenta, sus membresías en todas las organizaciones y sus registros, y ya no podrá iniciar sesión. No se puede deshacer.",userDeleted:"Se eliminaron {name} y toda su cuenta.",blockedLoginMsg:"Su cuenta está bloqueada. No puede iniciar sesión. Contacte al administrador del programa.",inviteeOrgs:"Sus organizaciones",removeFromOrg:"Quitar organización",confirmRemoveFromOrg:"¿Quitar a {name} solo de {org}? Su cuenta y otras organizaciones quedan.",memberAccountSetup:"Esto necesita la actualización única de la base en supabase/delete-block-user.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a intentarlo.", confirmRemoveManager:" {name} es el gerente de la organización. Tras quitarlo, no habrá gerente hasta que invites a uno nuevo.", confirmBlockMember:"¿Bloquear a {name}? Toda su cuenta queda bloqueada y no podrá iniciar sesión. Podrá desbloquearla después.", memberRemoved:"{name} fue quitado de {org}.", memberBlockedMsg:"{name} está bloqueado en {org}.", memberUnblockedMsg:"{name} fue desbloqueado en {org}.", cannotRemoveSelf:"No puedes quitarte ni bloquearte.", editMember:"Editar", saveMember:"Guardar", memberSaved:"{name} se actualizó.", memberEditSetup:"Editar necesita la actualización única de la base en supabase/edit-my-invitee.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a guardar.", memberSetup:"Esto necesita la actualización única de la base en supabase/block-organization.sql. Ejecuta ese archivo una vez en Supabase SQL Editor y vuelve a intentarlo.", inviteLinkInvalid:"Este enlace de invitación ya no es válido. Inicia sesión si ya tienes una cuenta o pide una nueva invitación.", inviteLinkFor:"Estás invitado a {org}. Crea tu cuenta con este correo:", inviteLinkSetup:"La comprobación del enlace de invitación aún no está configurada en el servidor. Pide a quien te invitó que termine la configuración y vuelve a abrir este enlace.", noOrgNotice:"Aún no es miembro de ninguna organización. Espere una invitación enviada a este correo: {email}. Cuando llegue, aparecerá aquí en «Invitaciones para mí».",userTab:"Usuario",editProfile:"Editar perfil",displayName:"Nombre para mostrar",saveProfile:"Guardar perfil",profileSaved:"Perfil guardado.",signOut:"Cerrar sesión",invites:"Invitaciones",settings:"Configuración",branches:"Departamentos",branch:"Tienda",storage:"Almacén",otherType:"Otro tipo",customType:"Nombre del tipo personalizado",customTypeRequired:"Ingrese el nombre del tipo personalizado.",addBranch:"Agregar departamento",saveBranch:"Guardar departamento",updateBranch:"Actualizar departamento",noBranches:"Aún no hay departamentos. Agregue el primero abajo.",inviteBranch:"Alcance del departamento",allBranches:"Todos los departamentos"},
    ru:{inviteLinkExisting:"Вас пригласили в {org}. У вас уже есть учётная запись: войдите с этой почтой и примите приглашение.",myInvitees:"Кого я пригласил", noMyInvitees:"Вы ещё никого не приглашали в эту организацию.", memberActive:"Активен", memberBlocked:"Заблокирован", removeMember:"Удалить", blockMember:"Заблокировать", unblockMember:"Разблокировать", confirmRemoveMember:"Удалить {name} из {org}? Удаляется только это членство; аккаунт и другие организации остаются.",confirmDeleteUser:"Полностью удалить {name}? Весь аккаунт, членства во всех организациях и записи будут удалены, войти больше нельзя. Это нельзя отменить.",userDeleted:"{name} и весь аккаунт удалены.",blockedLoginMsg:"Ваш аккаунт заблокирован. Войти нельзя. Свяжитесь с менеджером программы.",inviteeOrgs:"Его организации",removeFromOrg:"Убрать организацию",confirmRemoveFromOrg:"Убрать {name} только из {org}? Аккаунт и другие организации останутся.",memberAccountSetup:"Нужна одноразовая обновление базы в supabase/delete-block-user.sql. Выполните файл один раз в Supabase SQL Editor и попробуйте снова.", confirmRemoveManager:" {name} — менеджер организации. После удаления менеджера не будет, пока вы не пригласите нового.", confirmBlockMember:"Заблокировать {name}? Весь аккаунт будет заблокирован, войти нельзя. Позже можно разблокировать.", memberRemoved:"{name} удалён из {org}.", memberBlockedMsg:"{name} заблокирован в {org}.", memberUnblockedMsg:"{name} разблокирован в {org}.", cannotRemoveSelf:"Нельзя удалить или заблокировать себя.", editMember:"Изменить", saveMember:"Сохранить", memberSaved:"{name} обновлён.", memberEditSetup:"Для изменения нужно одноразовое обновление базы в supabase/edit-my-invitee.sql. Выполните файл один раз в Supabase SQL Editor и сохраните снова.", memberSetup:"Нужна одноразовая обновление базы в supabase/block-organization.sql. Выполните файл один раз в Supabase SQL Editor и попробуйте снова.", inviteLinkInvalid:"Эта ссылка-приглашение больше не действительна. Войдите, если у вас уже есть аккаунт, или попросите новое приглашение.", inviteLinkFor:"Вы приглашены в {org}. Создайте аккаунт с этой почтой:", inviteLinkSetup:"Проверка ссылки-приглашения ещё не настроена на сервере. Попросите пригласившего завершить настройку и откройте ссылку снова.", noOrgNotice:"Вы пока не состоите ни в одной организации. Дождитесь приглашения на этот адрес: {email}. Когда оно придёт, оно появится здесь в разделе «Приглашения для меня».",userTab:"Пользователь",editProfile:"Редактировать профиль",displayName:"Отображаемое имя",saveProfile:"Сохранить профиль",profileSaved:"Профиль сохранён.",signOut:"Выйти",invites:"Приглашения",settings:"Настройки",branches:"Отделы",branch:"Магазин",storage:"Склад",otherType:"Другой тип",customType:"Название своего типа",customTypeRequired:"Введите название своего типа.",addBranch:"Добавить отдел",saveBranch:"Сохранить отдел",updateBranch:"Обновить отдел",noBranches:"Отделов пока нет. Добавьте первый отдел ниже.",inviteBranch:"Отдел",allBranches:"Все отделы"},
    ar:{inviteLinkExisting:"تمت دعوتك إلى {org}. لديك حساب بالفعل: سجّل الدخول بهذا البريد واقبل الدعوة.",myInvitees:"من دعوتهم", noMyInvitees:"لم تدعُ أحدا إلى هذه المنظمة بعد.", memberActive:"نشط", memberBlocked:"محظور", removeMember:"حذف", blockMember:"حظر", unblockMember:"رفع الحظر", confirmRemoveMember:"حذف {name} من {org}؟ تحذف هذه العضوية فقط؛ يبقى حسابه ومنظماته الأخرى.",confirmDeleteUser:"حذف {name} بالكامل؟ سيحذف حسابه كله وعضوياته في كل المنظمات وسجلاته ولن يستطيع تسجيل الدخول. لا يمكن التراجع.",userDeleted:"تم حذف {name} وحسابه بالكامل.",blockedLoginMsg:"حسابك محظور. لا يمكنك تسجيل الدخول. تواصل مع مدير البرنامج.",inviteeOrgs:"منظماته",removeFromOrg:"إزالة المنظمة",confirmRemoveFromOrg:"إزالة {name} من {org} فقط؟ يبقى حسابه ومنظماته الأخرى.",memberAccountSetup:"يحتاج هذا إلى تحديث قاعدة البيانات لمرة واحدة في supabase/delete-block-user.sql. شغّل الملف مرة في Supabase SQL Editor ثم حاول مجددا.", confirmRemoveManager:" {name} هو مدير المنظمة. بعد الحذف لن يكون لها مدير حتى تدعو مديرا جديدا.", confirmBlockMember:"حظر {name}؟ سيحظر حسابه بالكامل ولن يستطيع تسجيل الدخول. يمكنك إلغاء الحظر لاحقا.", memberRemoved:"حذف {name} من {org}.", memberBlockedMsg:"حظر {name} في {org}.", memberUnblockedMsg:"رفع حظر {name} في {org}.", cannotRemoveSelf:"لا يمكنك حذف أو حظر نفسك.", editMember:"تعديل", saveMember:"حفظ", memberSaved:"تم تحديث {name}.", memberEditSetup:"التعديل يحتاج إلى تحديث قاعدة البيانات مرة واحدة في supabase/edit-my-invitee.sql. شغل الملف مرة في Supabase SQL Editor ثم احفظ مجددا.", memberSetup:"يحتاج هذا إلى تحديث قاعدة البيانات مرة واحدة في supabase/block-organization.sql. شغل الملف مرة في Supabase SQL Editor ثم حاول مجددا.", inviteLinkInvalid:"رابط الدعوة هذا لم يعد صالحا. سجل الدخول إذا كان لديك حساب أو اطلب دعوة جديدة.", inviteLinkFor:"أنت مدعو إلى {org}. أنشئ حسابك بهذا البريد:", inviteLinkSetup:"فحص رابط الدعوة غير معد بعد على الخادم. اطلب ممن دعاك إكمال الإعداد ثم افتح هذا الرابط مجددا.", noOrgNotice:"لست عضواً في أي منظمة بعد. يُرجى انتظار دعوة تُرسل إلى هذا البريد: {email}. عند وصولها ستظهر هنا في قسم «الدعوات الموجّهة إليّ».",userTab:"المستخدم",editProfile:"تعديل الملف الشخصي",displayName:"الاسم المعروض",saveProfile:"حفظ الملف الشخصي",profileSaved:"تم حفظ الملف الشخصي.",signOut:"تسجيل الخروج",invites:"الدعوات",settings:"الإعدادات",branches:"الأقسام",branch:"متجر",storage:"مستودع",otherType:"نوع آخر",customType:"اسم النوع المخصص",customTypeRequired:"أدخل اسم النوع المخصص.",addBranch:"إضافة قسم",saveBranch:"حفظ القسم",updateBranch:"تحديث القسم",noBranches:"لا توجد أقسام بعد. أضف القسم الأول أدناه.",inviteBranch:"نطاق القسم",allBranches:"جميع الأقسام"},
    pa:{inviteLinkExisting:"ਤੁਹਾਨੂੰ {org} ਵਿੱਚ ਸੱਦਾ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਤੁਹਾਡਾ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ: ਇਸ ਈਮੇਲ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ ਅਤੇ ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ।",myInvitees:"ਜਿਨ੍ਹਾਂ ਨੂੰ ਮੈਂ ਸੱਦਿਆ", noMyInvitees:"ਤੁਸੀਂ ਇਸ ਸੰਸਥਾ ਵਿੱਚ ਅਜੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਸੱਦਿਆ।", memberActive:"ਸਰਗਰਮ", memberBlocked:"ਬਲੌਕ", removeMember:"ਹਟਾਓ", blockMember:"ਬਲੌਕ ਕਰੋ", unblockMember:"ਬਲੌਕ ਹਟਾਓ", confirmRemoveMember:"{name} ਨੂੰ {org} ਤੋਂ ਹਟਾਈਏ? ਸਿਰਫ਼ ਇਹ ਮੈਂਬਰਸ਼ਿਪ ਮਿਟੇਗੀ; ਖਾਤਾ ਅਤੇ ਹੋਰ ਸੰਸਥਾਵਾਂ ਰਹਿਣਗੀਆਂ।",confirmDeleteUser:"{name} ਨੂੰ ਪੂਰੀ ਤਰ੍ਹਾਂ ਮਿਟਾਈਏ? ਉਸਦਾ ਪੂਰਾ ਖਾਤਾ, ਸਾਰੀਆਂ ਸੰਸਥਾਵਾਂ ਦੀ ਮੈਂਬਰਸ਼ਿਪ ਅਤੇ ਰਿਕਾਰਡ ਮਿਟ ਜਾਣਗੇ ਅਤੇ ਉਹ ਲਾਗਇਨ ਨਹੀਂ ਕਰ ਸਕੇਗਾ। ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ।",userDeleted:"{name} ਅਤੇ ਉਸਦਾ ਪੂਰਾ ਖਾਤਾ ਮਿਟ ਗਿਆ।",blockedLoginMsg:"ਤੁਹਾਡਾ ਖਾਤਾ ਬਲਾਕ ਹੈ। ਤੁਸੀਂ ਲਾਗਇਨ ਨਹੀਂ ਕਰ ਸਕਦੇ। ਪ੍ਰੋਗਰਾਮ ਮੈਨੇਜਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",inviteeOrgs:"ਉਸਦੀਆਂ ਸੰਸਥਾਵਾਂ",removeFromOrg:"ਸੰਸਥਾ ਹਟਾਓ",confirmRemoveFromOrg:"{name} ਨੂੰ ਸਿਰਫ਼ {org} ਤੋਂ ਹਟਾਈਏ? ਖਾਤਾ ਅਤੇ ਹੋਰ ਸੰਸਥਾਵਾਂ ਰਹਿਣਗੀਆਂ।",memberAccountSetup:"ਇਸ ਲਈ supabase/delete-block-user.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।", confirmRemoveManager:" {name} ਇਸ ਸੰਸਥਾ ਦਾ ਮੈਨੇਜਰ ਹੈ। ਹਟਾਉਣ ਤੋਂ ਬਾਅਦ ਨਵਾਂ ਮੈਨੇਜਰ ਸੱਦਣ ਤੱਕ ਸੰਸਥਾ ਬਿਨਾਂ ਮੈਨੇਜਰ ਰਹੇਗੀ।", confirmBlockMember:"{name} ਨੂੰ ਬਲਾਕ ਕਰੀਏ? ਪੂਰਾ ਖਾਤਾ ਬਲਾਕ ਹੋ ਜਾਵੇਗਾ ਅਤੇ ਉਹ ਲਾਗਇਨ ਨਹੀਂ ਕਰ ਸਕੇਗਾ। ਬਾਅਦ ਵਿੱਚ ਅਨਬਲਾਕ ਕਰ ਸਕਦੇ ਹੋ।", memberRemoved:"{name} ਨੂੰ {org} ਤੋਂ ਹਟਾਇਆ ਗਿਆ।", memberBlockedMsg:"{name} {org} ਵਿੱਚ ਬਲੌਕ ਹੈ।", memberUnblockedMsg:"{name} ਦਾ {org} ਵਿੱਚ ਬਲੌਕ ਹਟਾਇਆ ਗਿਆ।", cannotRemoveSelf:"ਤੁਸੀਂ ਆਪਣੇ ਆਪ ਨੂੰ ਹਟਾ ਜਾਂ ਬਲੌਕ ਨਹੀਂ ਕਰ ਸਕਦੇ।", editMember:"ਬਦਲੋ", saveMember:"ਸੰਭਾਲੋ", memberSaved:"{name} ਅੱਪਡੇਟ ਹੋ ਗਿਆ।", memberEditSetup:"ਬਦਲਣ ਲਈ supabase/edit-my-invitee.sql ਇੱਕ ਵਾਰ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਸੰਭਾਲੋ।", memberSetup:"ਇਸ ਲਈ supabase/block-organization.sql ਇੱਕ ਵਾਰ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।", inviteLinkInvalid:"ਇਹ ਸੱਦਾ ਲਿੰਕ ਹੁਣ ਠੀਕ ਨਹੀਂ ਹੈ। ਜੇ ਖਾਤਾ ਹੈ ਤਾਂ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਨਵਾਂ ਸੱਦਾ ਮੰਗੋ।", inviteLinkFor:"ਤੁਹਾਨੂੰ {org} ਵਿੱਚ ਸੱਦਿਆ ਗਿਆ ਹੈ। ਇਸ ਈਮੇਲ ਨਾਲ ਖਾਤਾ ਬਣਾਓ:", inviteLinkSetup:"ਸੱਦਾ ਲਿੰਕ ਜਾਂਚ ਅਜੇ ਸਰਵਰ ਉੱਤੇ ਨਹੀਂ ਲੱਗੀ। ਸੱਦਣ ਵਾਲੇ ਨੂੰ ਸੈੱਟਅੱਪ ਪੂਰਾ ਕਰਨ ਲਈ ਕਹੋ, ਫਿਰ ਲਿੰਕ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।", noOrgNotice:"ਤੁਸੀਂ ਅਜੇ ਕਿਸੇ ਸੰਸਥਾ ਦੇ ਮੈਂਬਰ ਨਹੀਂ ਹੋ। ਇਸ ਈਮੇਲ ’ਤੇ ਭੇਜੇ ਜਾਣ ਵਾਲੇ ਸੱਦੇ ਦੀ ਉਡੀਕ ਕਰੋ: {email}। ਜਦੋਂ ਸੱਦਾ ਆਵੇਗਾ, ਇਹ ਇੱਥੇ «ਮੇਰੇ ਲਈ ਸੱਦੇ» ਵਿੱਚ ਦਿਖੇਗਾ।",userTab:"ਉਪਭੋਗਤਾ",editProfile:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੋਧੋ",displayName:"ਦਿਖਾਇਆ ਜਾਣ ਵਾਲਾ ਨਾਮ",saveProfile:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੰਭਾਲੋ",profileSaved:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੰਭਾਲੀ ਗਈ।",signOut:"ਸਾਈਨ ਆਉਟ",invites:"ਸੱਦੇ",settings:"ਸੈਟਿੰਗਾਂ",branches:"ਵਿਭਾਗ",branch:"ਦੁਕਾਨ",storage:"ਗੋਦਾਮ",otherType:"ਹੋਰ ਕਿਸਮ",customType:"ਕਸਟਮ ਕਿਸਮ ਦਾ ਨਾਮ",customTypeRequired:"ਕਸਟਮ ਕਿਸਮ ਦਾ ਨਾਮ ਦਰਜ ਕਰੋ।",addBranch:"ਵਿਭਾਗ ਸ਼ਾਮਲ ਕਰੋ",saveBranch:"ਵਿਭਾਗ ਸੰਭਾਲੋ",updateBranch:"ਵਿਭਾਗ ਅਪਡੇਟ ਕਰੋ",noBranches:"ਅਜੇ ਕੋਈ ਵਿਭਾਗ ਨਹੀਂ। ਪਹਿਲਾ ਵਿਭਾਗ ਹੇਠਾਂ ਸ਼ਾਮਲ ਕਰੋ।",inviteBranch:"ਵਿਭਾਗ ਦਾ ਦਾਇਰਾ",allBranches:"ਸਾਰੇ ਵਿਭਾਗ"},
    hi:{inviteLinkExisting:"आपको {org} में आमंत्रित किया गया है। आपका खाता पहले से है: इस ईमेल से साइन इन करें और निमंत्रण स्वीकार करें।",myInvitees:"जिन्हें मैंने बुलाया", noMyInvitees:"आपने इस संगठन में अभी किसी को नहीं बुलाया।", memberActive:"सक्रिय", memberBlocked:"ब्लॉक", removeMember:"हटाएँ", blockMember:"ब्लॉक करें", unblockMember:"ब्लॉक हटाएँ", confirmRemoveMember:"{name} को {org} से हटाएँ? केवल यह सदस्यता मिटेगी; खाता और अन्य संगठन रहेंगे।",confirmDeleteUser:"{name} को पूरी तरह मिटाएँ? उसका पूरा खाता, सभी संगठनों की सदस्यता और रिकॉर्ड मिट जाएँगे और वह लॉगिन नहीं कर पाएगा। यह वापस नहीं हो सकता।",userDeleted:"{name} और उसका पूरा खाता मिट गया।",blockedLoginMsg:"आपका खाता ब्लॉक है। आप लॉगिन नहीं कर सकते। कार्यक्रम प्रबंधक से संपर्क करें।",inviteeOrgs:"उसके संगठन",removeFromOrg:"संगठन हटाएँ",confirmRemoveFromOrg:"{name} को केवल {org} से हटाएँ? खाता और अन्य संगठन रहेंगे।",memberAccountSetup:"इसके लिए supabase/delete-block-user.sql में एक बार का डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ, फिर दोबारा कोशिश करें।", confirmRemoveManager:" {name} इस संगठन का प्रबंधक है। हटाने के बाद नया प्रबंधक बुलाने तक संगठन बिना प्रबंधक रहेगा।", confirmBlockMember:"{name} को ब्लॉक करें? पूरा खाता ब्लॉक होगा और वह लॉगिन नहीं कर पाएगा। बाद में अनब्लॉक कर सकते हैं।", memberRemoved:"{name} को {org} से हटाया गया।", memberBlockedMsg:"{name} {org} में ब्लॉक है।", memberUnblockedMsg:"{name} का {org} में ब्लॉक हटाया गया।", cannotRemoveSelf:"आप खुद को हटा या ब्लॉक नहीं कर सकते।", editMember:"बदलें", saveMember:"सहेजें", memberSaved:"{name} अपडेट हो गया।", memberEditSetup:"बदलने के लिए supabase/edit-my-invitee.sql एक बार डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर सहेजें।", memberSetup:"इसके लिए supabase/block-organization.sql एक बार डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर कोशिश करें।", inviteLinkInvalid:"यह निमंत्रण लिंक अब मान्य नहीं है। खाता है तो लॉगिन करें या नया निमंत्रण मांगें।", inviteLinkFor:"आपको {org} में आमंत्रित किया गया है। इस ईमेल से खाता बनाएं:", inviteLinkSetup:"निमंत्रण लिंक जांच अभी सर्वर पर तैयार नहीं है। आमंत्रित करने वाले से सेटअप पूरा करने को कहें, फिर लिंक फिर खोलें।", noOrgNotice:"आप अभी किसी संगठन के सदस्य नहीं हैं। इस ईमेल पर भेजे जाने वाले निमंत्रण की प्रतीक्षा करें: {email}। जब निमंत्रण आएगा, तो वह यहाँ «मेरे लिए निमंत्रण» में दिखेगा।",userTab:"उपयोगकर्ता",editProfile:"प्रोफ़ाइल संपादित करें",displayName:"प्रदर्शित नाम",saveProfile:"प्रोफ़ाइल सहेजें",profileSaved:"प्रोफ़ाइल सहेजी गई।",signOut:"साइन आउट",invites:"निमंत्रण",settings:"सेटिंग्स",branches:"विभाग",branch:"दुकान",storage:"गोदाम",otherType:"अन्य प्रकार",customType:"कस्टम प्रकार का नाम",customTypeRequired:"कस्टम प्रकार का नाम दर्ज करें।",addBranch:"विभाग जोड़ें",saveBranch:"विभाग सहेजें",updateBranch:"विभाग अपडेट करें",noBranches:"अभी कोई विभाग नहीं है। पहला विभाग नीचे जोड़ें।",inviteBranch:"विभाग का दायरा",allBranches:"सभी विभाग"},
    zh:{inviteLinkExisting:"您受邀加入 {org}。您已经有账户：使用此电子邮件登录并接受邀请。",myInvitees:"我邀请的人", noMyInvitees:"您还没有邀请任何人加入此组织。", memberActive:"活跃", memberBlocked:"已屏蔽", removeMember:"移除", blockMember:"屏蔽", unblockMember:"解除屏蔽", confirmRemoveMember:"将 {name} 从 {org} 移除？只删除此成员资格；其帐户和其他组织保留。",confirmDeleteUser:"完全删除 {name}？其整个帐户、在所有组织的成员资格和记录都会被删除，且无法再登录。此操作无法撤销。",userDeleted:"{name} 及其整个帐户已删除。",blockedLoginMsg:"您的帐户已被封锁，无法登录。请联系程序管理员。",inviteeOrgs:"其组织",removeFromOrg:"移除组织",confirmRemoveFromOrg:"仅将 {name} 从 {org} 移除？其帐户和其他组织保留。",memberAccountSetup:"这需要 supabase/delete-block-user.sql 中的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重试。", confirmRemoveManager:" {name} 是该组织的管理者。移除后，在您邀请新管理者之前该组织没有管理者。", confirmBlockMember:"封锁 {name}？其整个帐户将被封锁且无法登录。之后可以解除封锁。", memberRemoved:"{name} 已从 {org} 移除。", memberBlockedMsg:"{name} 已在 {org} 中被屏蔽。", memberUnblockedMsg:"{name} 已在 {org} 中解除屏蔽。", cannotRemoveSelf:"您不能移除或屏蔽自己。", editMember:"编辑", saveMember:"保存", memberSaved:"{name} 已更新。", memberEditSetup:"编辑需要 supabase/edit-my-invitee.sql 的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重新保存。", memberSetup:"这需要 supabase/block-organization.sql 的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重试。", inviteLinkInvalid:"此邀请链接已失效。如已有帐户请登录，或索取新邀请。", inviteLinkFor:"您被邀请加入 {org}。请用此邮箱创建帐户：", inviteLinkSetup:"服务器尚未设置邀请链接验证。请让邀请您的人完成设置，然后重新打开此链接。", noOrgNotice:"您尚不是任何组织的成员。请等待发送到此邮箱的邀请：{email}。邀请到达后，会显示在这里的「给我的邀请」中。",userTab:"用户",editProfile:"编辑个人资料",displayName:"显示名称",saveProfile:"保存个人资料",profileSaved:"个人资料已保存。",signOut:"退出登录",invites:"邀请",settings:"设置",branches:"部门",branch:"商店",storage:"仓库",otherType:"其他类型",customType:"自定义类型名称",customTypeRequired:"请输入自定义类型名称。",addBranch:"添加部门",saveBranch:"保存部门",updateBranch:"更新部门",noBranches:"尚无部门。请在下方添加第一个部门。",inviteBranch:"部门范围",allBranches:"所有部门"},
    it:{inviteLinkExisting:"Sei stato invitato in {org}. Hai già un account: accedi con questa e-mail e accetta l’invito.",myInvitees:"Persone che ho invitato", noMyInvitees:"Non hai ancora invitato nessuno in questa organizzazione.", memberActive:"Attivo", memberBlocked:"Bloccato", removeMember:"Rimuovi", blockMember:"Blocca", unblockMember:"Sblocca", confirmRemoveMember:"Rimuovere {name} da {org}? Viene cancellata solo questa iscrizione; account e altre organizzazioni restano.",confirmDeleteUser:"Eliminare completamente {name}? L'intero account, le iscrizioni a tutte le organizzazioni e i record vengono eliminati e non potrà più accedere. Irreversibile.",userDeleted:"{name} e l'intero account sono stati eliminati.",blockedLoginMsg:"Il tuo account è bloccato. Non puoi accedere. Contatta il responsabile del programma.",inviteeOrgs:"Le sue organizzazioni",removeFromOrg:"Rimuovi organizzazione",confirmRemoveFromOrg:"Rimuovere {name} solo da {org}? Account e altre organizzazioni restano.",memberAccountSetup:"Serve l'aggiornamento unico del database in supabase/delete-block-user.sql. Esegui il file una volta in Supabase SQL Editor e riprova.", confirmRemoveManager:" {name} è il responsabile dell’organizzazione. Dopo la rimozione non ci sarà un responsabile finché non ne inviti uno nuovo.", confirmBlockMember:"Bloccare {name}? L'intero account viene bloccato e non potrà accedere. Potrai sbloccarlo in seguito.", memberRemoved:"{name} è stato rimosso da {org}.", memberBlockedMsg:"{name} è bloccato in {org}.", memberUnblockedMsg:"{name} è sbloccato in {org}.", cannotRemoveSelf:"Non puoi rimuovere o bloccare te stesso.", editMember:"Modifica", saveMember:"Salva", memberSaved:"{name} è stato aggiornato.", memberEditSetup:"La modifica richiede l’aggiornamento unico del database in supabase/edit-my-invitee.sql. Esegui il file una volta in Supabase SQL Editor e salva di nuovo.", memberSetup:"Serve l’aggiornamento unico del database in supabase/block-organization.sql. Esegui il file una volta in Supabase SQL Editor e riprova.", inviteLinkInvalid:"Questo link di invito non è più valido. Accedi se hai già un account o chiedi un nuovo invito.", inviteLinkFor:"Sei invitato a {org}. Crea il tuo account con questa e-mail:", inviteLinkSetup:"Il controllo del link di invito non è ancora configurato sul server. Chiedi a chi ti ha invitato di completare la configurazione e riapri il link.", noOrgNotice:"Non sei ancora membro di nessuna organizzazione. Attendi un invito inviato a questa e-mail: {email}. Quando arriverà, apparirà qui in «Inviti per me».",userTab:"Utente",editProfile:"Modifica profilo",displayName:"Nome visualizzato",saveProfile:"Salva profilo",profileSaved:"Profilo salvato.",signOut:"Esci",invites:"Inviti",settings:"Impostazioni",branches:"Reparti",branch:"Negozio",storage:"Magazzino",otherType:"Altro tipo",customType:"Nome del tipo personalizzato",customTypeRequired:"Inserisci il nome del tipo personalizzato.",addBranch:"Aggiungi reparto",saveBranch:"Salva reparto",updateBranch:"Aggiorna reparto",noBranches:"Nessun reparto ancora. Aggiungi il primo reparto qui sotto.",inviteBranch:"Ambito reparto",allBranches:"Tutti i reparti"},
    tl:{inviteLinkExisting:"Inaanyayahan ka sa {org}. May account ka na: mag-sign in gamit ang email na ito at tanggapin ang imbitasyon.",myInvitees:"Mga inimbitahan ko", noMyInvitees:"Wala ka pang inimbitahan sa organisasyong ito.", memberActive:"Aktibo", memberBlocked:"Naka-block", removeMember:"Alisin", blockMember:"I-block", unblockMember:"I-unblock", confirmRemoveMember:"Alisin si {name} sa {org}? Ang membership lang na ito ang mabubura; mananatili ang account at ibang organisasyon niya.",confirmDeleteUser:"Burahin nang tuluyan si {name}? Mabubura ang buong account, membership sa lahat ng organisasyon at records niya at hindi na siya makakapag-sign in. Hindi ito maibabalik.",userDeleted:"Nabura si {name} at ang buong account niya.",blockedLoginMsg:"Naka-block ang account mo. Hindi ka makakapag-sign in. Makipag-ugnayan sa program manager.",inviteeOrgs:"Mga organisasyon niya",removeFromOrg:"Alisin ang organisasyon",confirmRemoveFromOrg:"Alisin si {name} sa {org} lang? Mananatili ang account at ibang organisasyon niya.",memberAccountSetup:"Kailangan nito ang one-time database update sa supabase/delete-block-user.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos subukan ulit.", confirmRemoveManager:" Si {name} ang manager ng organisasyon. Pagkatapos alisin, walang manager hanggang mag-imbita ka ng bago.", confirmBlockMember:"I-block si {name}? Maba-block ang buong account niya at hindi siya makakapag-sign in. Maaari mong i-unblock mamaya.", memberRemoved:"Inalis si {name} sa {org}.", memberBlockedMsg:"Naka-block si {name} sa {org}.", memberUnblockedMsg:"Na-unblock si {name} sa {org}.", cannotRemoveSelf:"Hindi mo maaaring alisin o i-block ang sarili mo.", editMember:"I-edit", saveMember:"I-save", memberSaved:"Na-update si {name}.", memberEditSetup:"Kailangan ng pag-edit ang one-time database update sa supabase/edit-my-invitee.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos i-save ulit.", memberSetup:"Kailangan nito ang one-time database update sa supabase/block-organization.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos subukan ulit.", inviteLinkInvalid:"Hindi na balido ang link ng imbitasyong ito. Mag-sign in kung may account ka na, o humingi ng bagong imbitasyon.", inviteLinkFor:"Inimbitahan ka sa {org}. Gawin ang account mo gamit ang email na ito:", inviteLinkSetup:"Hindi pa naka-setup sa server ang pagsuri ng link ng imbitasyon. Pakisabi sa nag-imbita na tapusin ang setup, tapos buksan ulit ang link.", noOrgNotice:"Hindi ka pa miyembro ng anumang organisasyon. Mangyaring hintayin ang imbitasyong ipapadala sa email na ito: {email}. Kapag dumating ito, lalabas ito rito sa «Mga imbitasyon para sa akin».",userTab:"User",editProfile:"I-edit ang profile",displayName:"Display name",saveProfile:"I-save ang profile",profileSaved:"Na-save ang profile.",signOut:"Mag-sign out",invites:"Mga imbitasyon",settings:"Mga setting",branches:"Mga departamento",branch:"Tindahan",storage:"Bodega",otherType:"Ibang uri",customType:"Pangalan ng custom na uri",customTypeRequired:"Ilagay ang pangalan ng custom na uri.",addBranch:"Magdagdag ng departamento",saveBranch:"I-save ang departamento",updateBranch:"I-update ang departamento",noBranches:"Wala pang departamento. Idagdag ang una sa ibaba.",inviteBranch:"Saklaw ng departamento",allBranches:"Lahat ng departamento"},
    uk:{inviteLinkExisting:"Вас запросили до {org}. У вас уже є обліковий запис: увійдіть із цією поштою та прийміть запрошення.",myInvitees:"Кого я запросив", noMyInvitees:"Ви ще нікого не запрошували до цієї організації.", memberActive:"Активний", memberBlocked:"Заблокований", removeMember:"Видалити", blockMember:"Заблокувати", unblockMember:"Розблокувати", confirmRemoveMember:"Видалити {name} з {org}? Видаляється лише це членство; акаунт та інші організації залишаються.",confirmDeleteUser:"Повністю видалити {name}? Весь акаунт, членства в усіх організаціях і записи буде видалено, увійти більше не можна. Це не можна скасувати.",userDeleted:"{name} і весь акаунт видалено.",blockedLoginMsg:"Ваш акаунт заблоковано. Увійти не можна. Зв'яжіться з менеджером програми.",inviteeOrgs:"Його організації",removeFromOrg:"Прибрати організацію",confirmRemoveFromOrg:"Прибрати {name} лише з {org}? Акаунт та інші організації залишаться.",memberAccountSetup:"Потрібне одноразове оновлення бази в supabase/delete-block-user.sql. Виконайте файл один раз у Supabase SQL Editor і спробуйте знову.", confirmRemoveManager:" {name} — менеджер організації. Після видалення менеджера не буде, доки ви не запросите нового.", confirmBlockMember:"Заблокувати {name}? Весь акаунт буде заблоковано, увійти не можна. Пізніше можна розблокувати.", memberRemoved:"{name} видалено з {org}.", memberBlockedMsg:"{name} заблоковано в {org}.", memberUnblockedMsg:"{name} розблоковано в {org}.", cannotRemoveSelf:"Не можна видалити або заблокувати себе.", editMember:"Змінити", saveMember:"Зберегти", memberSaved:"{name} оновлено.", memberEditSetup:"Для зміни потрібне одноразове оновлення бази в supabase/edit-my-invitee.sql. Виконайте файл один раз у Supabase SQL Editor і збережіть знову.", memberSetup:"Потрібне одноразове оновлення бази в supabase/block-organization.sql. Виконайте файл один раз у Supabase SQL Editor і спробуйте знову.", inviteLinkInvalid:"Це посилання-запрошення більше не дійсне. Увійдіть, якщо вже маєте акаунт, або попросіть нове запрошення.", inviteLinkFor:"Вас запрошено до {org}. Створіть акаунт із цією поштою:", inviteLinkSetup:"Перевірку посилання-запрошення ще не налаштовано на сервері. Попросіть того, хто запросив, завершити налаштування і відкрийте посилання знову.", noOrgNotice:"Ви ще не є учасником жодної організації. Дочекайтеся запрошення на цю адресу: {email}. Коли воно надійде, воно з’явиться тут у розділі «Запрошення для мене».",userTab:"Користувач",editProfile:"Редагувати профіль",displayName:"Ім’я для показу",saveProfile:"Зберегти профіль",profileSaved:"Профіль збережено.",signOut:"Вийти",invites:"Запрошення",settings:"Налаштування",branches:"Відділи",branch:"Магазин",storage:"Склад",otherType:"Інший тип",customType:"Назва власного типу",customTypeRequired:"Введіть назву власного типу.",addBranch:"Додати відділ",saveBranch:"Зберегти відділ",updateBranch:"Оновити відділ",noBranches:"Відділів ще немає. Додайте перший відділ нижче.",inviteBranch:"Відділ",allBranches:"Усі відділи"}
  };
  /* Password strings, all 14 app languages. */
  var MEMBER_EMAIL_STR = {
    en:{memberEmail:"Email"}, fa:{memberEmail:"ایمیل"}, tr:{memberEmail:"E-posta"},
    fr:{memberEmail:"E-mail"}, az:{memberEmail:"E-poçt"}, es:{memberEmail:"Correo electrónico"},
    ru:{memberEmail:"Почта"}, ar:{memberEmail:"البريد الإلكتروني"}, pa:{memberEmail:"ਈਮੇਲ"},
    hi:{memberEmail:"ईमेल"}, zh:{memberEmail:"邮箱"}, it:{memberEmail:"E-mail"},
    tl:{memberEmail:"Email"}, uk:{memberEmail:"Пошта"}
  };
  var SEND_INVITATION_STR = {
    en:{sendInvitationBtn:"Send invitation"},
    fa:{sendInvitationBtn:"ارسال دعوتنامه"},
    tr:{sendInvitationBtn:"Davetiye gönder"},
    fr:{sendInvitationBtn:"Envoyer l'invitation"},
    az:{sendInvitationBtn:"Dəvətnamə göndər"},
    es:{sendInvitationBtn:"Enviar invitación"},
    ru:{sendInvitationBtn:"Отправить приглашение"},
    ar:{sendInvitationBtn:"إرسال الدعوة"},
    pa:{sendInvitationBtn:"ਸੱਦਾ ਭੇਜੋ"},
    hi:{sendInvitationBtn:"आमंत्रण भेजें"},
    zh:{sendInvitationBtn:"发送邀请"},
    it:{sendInvitationBtn:"Invia invito"},
    tl:{sendInvitationBtn:"Magpadala ng imbitasyon"},
    uk:{sendInvitationBtn:"Надіслати запрошення"}
  };
  var PW_STR = {
    en:{pwMismatch:"Passwords do not match.",changePassword:"Change password",currentPassword:"Current password",newPassword:"New password",confirmNewPassword:"Repeat new password",pwMin:"At least 8 characters",pwLower:"A lowercase letter (a-z)",pwUpper:"An uppercase letter (A-Z)",pwDigit:"A number (0-9)",pwSpecial:"A special character (like ! @ # $)",pwWeak:"Password is not strong enough. It needs at least 8 characters with a lowercase letter, an uppercase letter, a number and a special character.",pwChanged:"Password changed.",pwCurrentWrong:"Current password is wrong.",pwSame:"New password must be different from the current one."},
    fr:{pwMismatch:"Les mots de passe ne correspondent pas.",changePassword:"Changer le mot de passe",currentPassword:"Mot de passe actuel",newPassword:"Nouveau mot de passe",confirmNewPassword:"Répéter le nouveau mot de passe",pwMin:"Au moins 8 caractères",pwLower:"Une minuscule (a-z)",pwUpper:"Une majuscule (A-Z)",pwDigit:"Un chiffre (0-9)",pwSpecial:"Un caractère spécial (comme ! @ # $)",pwWeak:"Le mot de passe n’est pas assez fort : au moins 8 caractères avec minuscule, majuscule, chiffre et caractère spécial.",pwChanged:"Mot de passe changé.",pwCurrentWrong:"Le mot de passe actuel est incorrect.",pwSame:"Le nouveau mot de passe doit différer de l’actuel."},
    tr:{pwMismatch:"Şifreler uyuşmuyor.",changePassword:"Şifreyi değiştir",currentPassword:"Mevcut şifre",newPassword:"Yeni şifre",confirmNewPassword:"Yeni şifreyi tekrarla",pwMin:"En az 8 karakter",pwLower:"Bir küçük harf (a-z)",pwUpper:"Bir büyük harf (A-Z)",pwDigit:"Bir rakam (0-9)",pwSpecial:"Bir özel karakter (! @ # $ gibi)",pwWeak:"Şifre yeterince güçlü değil: en az 8 karakter, küçük harf, büyük harf, rakam ve özel karakter gerekir.",pwChanged:"Şifre değiştirildi.",pwCurrentWrong:"Mevcut şifre yanlış.",pwSame:"Yeni şifre mevcut şifreden farklı olmalı."},
    fa:{pwMismatch:"رمزها مطابقت ندارند.",changePassword:"تغییر رمز",currentPassword:"رمز فعلی",newPassword:"رمز جدید",confirmNewPassword:"تکرار رمز جدید",pwMin:"حداقل ۸ کاراکتر",pwLower:"یک حرف کوچک انگلیسی (a-z)",pwUpper:"یک حرف بزرگ انگلیسی (A-Z)",pwDigit:"یک عدد (0-9)",pwSpecial:"یک کاراکتر خاص (مثل ! @ # $)",pwWeak:"رمز قوی نیست. باید حداقل ۸ کاراکتر باشد و حرف کوچک، حرف بزرگ، عدد و کاراکتر خاص داشته باشد.",pwChanged:"رمز تغییر کرد.",pwCurrentWrong:"رمز فعلی اشتباه است.",pwSame:"رمز جدید باید با رمز فعلی فرق داشته باشد."},
    az:{pwMismatch:"Şifrələr uyğun gəlmir.",changePassword:"Şifrəni dəyiş",currentPassword:"Cari şifrə",newPassword:"Yeni şifrə",confirmNewPassword:"Yeni şifrəni təkrarla",pwMin:"Ən azı 8 simvol",pwLower:"Bir kiçik hərf (a-z)",pwUpper:"Bir böyük hərf (A-Z)",pwDigit:"Bir rəqəm (0-9)",pwSpecial:"Bir xüsusi simvol (! @ # $ kimi)",pwWeak:"Şifrə kifayət qədər güclü deyil: ən azı 8 simvol, kiçik hərf, böyük hərf, rəqəm və xüsusi simvol lazımdır.",pwChanged:"Şifrə dəyişdirildi.",pwCurrentWrong:"Cari şifrə yanlışdır.",pwSame:"Yeni şifrə cari şifrədən fərqli olmalıdır."},
    es:{pwMismatch:"Las contraseñas no coinciden.",changePassword:"Cambiar contraseña",currentPassword:"Contraseña actual",newPassword:"Nueva contraseña",confirmNewPassword:"Repetir nueva contraseña",pwMin:"Al menos 8 caracteres",pwLower:"Una minúscula (a-z)",pwUpper:"Una mayúscula (A-Z)",pwDigit:"Un número (0-9)",pwSpecial:"Un carácter especial (como ! @ # $)",pwWeak:"La contraseña no es suficientemente fuerte: al menos 8 caracteres con minúscula, mayúscula, número y carácter especial.",pwChanged:"Contraseña cambiada.",pwCurrentWrong:"La contraseña actual es incorrecta.",pwSame:"La nueva contraseña debe ser distinta de la actual."},
    ru:{pwMismatch:"Пароли не совпадают.",changePassword:"Изменить пароль",currentPassword:"Текущий пароль",newPassword:"Новый пароль",confirmNewPassword:"Повторите новый пароль",pwMin:"Минимум 8 символов",pwLower:"Строчная буква (a-z)",pwUpper:"Заглавная буква (A-Z)",pwDigit:"Цифра (0-9)",pwSpecial:"Специальный символ (например ! @ # $)",pwWeak:"Пароль недостаточно надёжный: минимум 8 символов со строчной и заглавной буквой, цифрой и специальным символом.",pwChanged:"Пароль изменён.",pwCurrentWrong:"Текущий пароль неверный.",pwSame:"Новый пароль должен отличаться от текущего."},
    ar:{pwMismatch:"كلمتا المرور غير متطابقتين.",changePassword:"تغيير كلمة المرور",currentPassword:"كلمة المرور الحالية",newPassword:"كلمة المرور الجديدة",confirmNewPassword:"تكرار كلمة المرور الجديدة",pwMin:"٨ أحرف على الأقل",pwLower:"حرف صغير (a-z)",pwUpper:"حرف كبير (A-Z)",pwDigit:"رقم (0-9)",pwSpecial:"رمز خاص (مثل ! @ # $)",pwWeak:"كلمة المرور ليست قوية بما يكفي: ٨ أحرف على الأقل مع حرف صغير وكبير ورقم ورمز خاص.",pwChanged:"تم تغيير كلمة المرور.",pwCurrentWrong:"كلمة المرور الحالية خاطئة.",pwSame:"يجب أن تختلف كلمة المرور الجديدة عن الحالية."},
    pa:{pwMismatch:"ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।",changePassword:"ਪਾਸਵਰਡ ਬਦਲੋ",currentPassword:"ਮੌਜੂਦਾ ਪਾਸਵਰਡ",newPassword:"ਨਵਾਂ ਪਾਸਵਰਡ",confirmNewPassword:"ਨਵਾਂ ਪਾਸਵਰਡ ਦੁਹਰਾਓ",pwMin:"ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ",pwLower:"ਇੱਕ ਛੋਟਾ ਅੱਖਰ (a-z)",pwUpper:"ਇੱਕ ਵੱਡਾ ਅੱਖਰ (A-Z)",pwDigit:"ਇੱਕ ਅੰਕ (0-9)",pwSpecial:"ਇੱਕ ਖਾਸ ਅੱਖਰ (! @ # $ ਵਰਗਾ)",pwWeak:"ਪਾਸਵਰਡ ਮਜ਼ਬੂਤ ਨਹੀਂ ਹੈ: ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ, ਛੋਟਾ ਅੱਖਰ, ਵੱਡਾ ਅੱਖਰ, ਅੰਕ ਅਤੇ ਖਾਸ ਅੱਖਰ ਚਾਹੀਦਾ ਹੈ।",pwChanged:"ਪਾਸਵਰਡ ਬਦਲ ਗਿਆ।",pwCurrentWrong:"ਮੌਜੂਦਾ ਪਾਸਵਰਡ ਗਲਤ ਹੈ।",pwSame:"ਨਵਾਂ ਪਾਸਵਰਡ ਮੌਜੂਦਾ ਤੋਂ ਵੱਖਰਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।"},
    hi:{pwMismatch:"पासवर्ड मेल नहीं खाते।",changePassword:"पासवर्ड बदलें",currentPassword:"वर्तमान पासवर्ड",newPassword:"नया पासवर्ड",confirmNewPassword:"नया पासवर्ड दोहराएँ",pwMin:"कम से कम 8 अक्षर",pwLower:"एक छोटा अक्षर (a-z)",pwUpper:"एक बड़ा अक्षर (A-Z)",pwDigit:"एक अंक (0-9)",pwSpecial:"एक विशेष चिह्न (! @ # $ जैसा)",pwWeak:"पासवर्ड पर्याप्त मज़बूत नहीं है: कम से कम 8 अक्षर, छोटा अक्षर, बड़ा अक्षर, अंक और विशेष चिह्न चाहिए।",pwChanged:"पासवर्ड बदल गया।",pwCurrentWrong:"वर्तमान पासवर्ड गलत है।",pwSame:"नया पासवर्ड वर्तमान से अलग होना चाहिए।"},
    zh:{pwMismatch:"两次输入的密码不一致。",changePassword:"更改密码",currentPassword:"当前密码",newPassword:"新密码",confirmNewPassword:"重复新密码",pwMin:"至少 8 个字符",pwLower:"一个小写字母 (a-z)",pwUpper:"一个大写字母 (A-Z)",pwDigit:"一个数字 (0-9)",pwSpecial:"一个特殊字符（如 ! @ # $）",pwWeak:"密码不够强：至少 8 个字符，并包含小写字母、大写字母、数字和特殊字符。",pwChanged:"密码已更改。",pwCurrentWrong:"当前密码不正确。",pwSame:"新密码必须与当前密码不同。"},
    it:{pwMismatch:"Le password non coincidono.",changePassword:"Cambia password",currentPassword:"Password attuale",newPassword:"Nuova password",confirmNewPassword:"Ripeti la nuova password",pwMin:"Almeno 8 caratteri",pwLower:"Una minuscola (a-z)",pwUpper:"Una maiuscola (A-Z)",pwDigit:"Un numero (0-9)",pwSpecial:"Un carattere speciale (come ! @ # $)",pwWeak:"La password non è abbastanza forte: almeno 8 caratteri con minuscola, maiuscola, numero e carattere speciale.",pwChanged:"Password cambiata.",pwCurrentWrong:"La password attuale è errata.",pwSame:"La nuova password deve essere diversa da quella attuale."},
    tl:{pwMismatch:"Hindi magkatugma ang mga password.",changePassword:"Palitan ang password",currentPassword:"Kasalukuyang password",newPassword:"Bagong password",confirmNewPassword:"Ulitin ang bagong password",pwMin:"Hindi bababa sa 8 character",pwLower:"Isang maliit na letra (a-z)",pwUpper:"Isang malaking letra (A-Z)",pwDigit:"Isang numero (0-9)",pwSpecial:"Isang special character (tulad ng ! @ # $)",pwWeak:"Hindi sapat ang lakas ng password: hindi bababa sa 8 character na may maliit na letra, malaking letra, numero at special character.",pwChanged:"Napalitan ang password.",pwCurrentWrong:"Mali ang kasalukuyang password.",pwSame:"Dapat iba ang bagong password sa kasalukuyan."},
    uk:{pwMismatch:"Паролі не збігаються.",changePassword:"Змінити пароль",currentPassword:"Поточний пароль",newPassword:"Новий пароль",confirmNewPassword:"Повторіть новий пароль",pwMin:"Щонайменше 8 символів",pwLower:"Мала літера (a-z)",pwUpper:"Велика літера (A-Z)",pwDigit:"Цифра (0-9)",pwSpecial:"Спеціальний символ (наприклад ! @ # $)",pwWeak:"Пароль недостатньо надійний: щонайменше 8 символів із малою та великою літерою, цифрою і спеціальним символом.",pwChanged:"Пароль змінено.",pwCurrentWrong:"Поточний пароль неправильний.",pwSame:"Новий пароль має відрізнятися від поточного."}
  };

  /* ورژن 2.15: after creating the account, go to the login page
     (Davoud Dec 20 11:53). Success + confirmation messages, 14 languages. */
  var SIGNUP_STR = {
    en:{accountCreated:"Account created. Please sign in.",accountCreatedConfirm:"Account created. Tap the confirmation link in your email, then sign in."},
    fr:{accountCreated:"Compte créé. Veuillez vous connecter.",accountCreatedConfirm:"Compte créé. Touchez le lien de confirmation dans votre e-mail, puis connectez-vous."},
    tr:{accountCreated:"Hesap oluşturuldu. Lütfen giriş yapın.",accountCreatedConfirm:"Hesap oluşturuldu. E-postanızdaki onay bağlantısına dokunup giriş yapın."},
    fa:{accountCreated:"حساب ساخته شد، وارد شوید.",accountCreatedConfirm:"حساب ساخته شد. روی لینک تأیید در ایمیل‌تان بزنید، بعد وارد شوید."},
    az:{accountCreated:"Hesab yaradıldı. Daxil olun.",accountCreatedConfirm:"Hesab yaradıldı. E-poçtunuzdakı təsdiq linkinə toxunun, sonra daxil olun."},
    es:{accountCreated:"Cuenta creada. Inicie sesión.",accountCreatedConfirm:"Cuenta creada. Toque el enlace de confirmación en su correo y luego inicie sesión."},
    ru:{accountCreated:"Аккаунт создан. Войдите.",accountCreatedConfirm:"Аккаунт создан. Нажмите ссылку подтверждения в письме, затем войдите."},
    ar:{accountCreated:"تم إنشاء الحساب. سجل الدخول.",accountCreatedConfirm:"تم إنشاء الحساب. اضغط رابط التأكيد في بريدك ثم سجل الدخول."},
    pa:{accountCreated:"ਖਾਤਾ ਬਣ ਗਿਆ। ਲਾਗਇਨ ਕਰੋ।",accountCreatedConfirm:"ਖਾਤਾ ਬਣ ਗਿਆ। ਆਪਣੀ ਈਮੇਲ ਵਿੱਚ ਪੁਸ਼ਟੀ ਲਿੰਕ ’ਤੇ ਟੈਪ ਕਰੋ, ਫਿਰ ਲਾਗਇਨ ਕਰੋ।"},
    hi:{accountCreated:"खाता बन गया। लॉगिन करें।",accountCreatedConfirm:"खाता बन गया। अपने ईमेल में पुष्टि लिंक पर टैप करें, फिर लॉगिन करें।"},
    zh:{accountCreated:"账户已创建，请登录。",accountCreatedConfirm:"账户已创建。请点击电子邮件中的确认链接，然后登录。"},
    it:{accountCreated:"Account creato. Accedi.",accountCreatedConfirm:"Account creato. Tocca il link di conferma nella tua e-mail, poi accedi."},
    tl:{accountCreated:"Nagawa na ang account. Mag-sign in.",accountCreatedConfirm:"Nagawa na ang account. I-tap ang confirmation link sa email mo, tapos mag-sign in."},
    uk:{accountCreated:"Обліковий запис створено. Увійдіть.",accountCreatedConfirm:"Обліковий запис створено. Натисніть посилання підтвердження в листі, потім увійдіть."}
  };

  /* ورژن 2.24: from invite registration, go to login (Davoud Dec 20
     «اینجا بشود به صفحه لاگین منتقل شد»), 14 languages. */
  var LOGIN_LINK_STR = {
    en:{goToLogin:"Already have an account? Sign in",backToRegister:"Back to create account"},
    fr:{goToLogin:"Vous avez déjà un compte ? Se connecter",backToRegister:"Retour à la création de compte"},
    tr:{goToLogin:"Zaten hesabınız var mı? Giriş yapın",backToRegister:"Hesap oluşturmaya dön"},
    fa:{goToLogin:"حساب دارید؟ وارد شوید",backToRegister:"بازگشت به ایجاد حساب"},
    az:{goToLogin:"Artıq hesabınız var? Daxil olun",backToRegister:"Hesab yaratmağa qayıt"},
    es:{goToLogin:"¿Ya tiene una cuenta? Inicie sesión",backToRegister:"Volver a crear cuenta"},
    ru:{goToLogin:"Уже есть аккаунт? Войдите",backToRegister:"Назад к созданию аккаунта"},
    ar:{goToLogin:"لديك حساب؟ سجل الدخول",backToRegister:"العودة إلى إنشاء الحساب"},
    pa:{goToLogin:"ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਹੈ? ਲਾਗਇਨ ਕਰੋ",backToRegister:"ਖਾਤਾ ਬਣਾਉਣ ’ਤੇ ਵਾਪਸ ਜਾਓ"},
    hi:{goToLogin:"पहले से खाता है? लॉगिन करें",backToRegister:"खाता बनाने पर वापस जाएँ"},
    zh:{goToLogin:"已有账户？登录",backToRegister:"返回创建账户"},
    it:{goToLogin:"Hai già un account? Accedi",backToRegister:"Torna a crea account"},
    tl:{goToLogin:"May account na? Mag-sign in",backToRegister:"Bumalik sa paggawa ng account"},
    uk:{goToLogin:"Вже маєте обліковий запис? Увійдіть",backToRegister:"Назад до створення облікового запису"}
  };
  /* Profile field strings, all 14 app languages (ورژن 2.7). */
  var PF_STR = {
    en:{firstName:"First name",lastName:"Last name",phone:"Phone number",gender:"Gender",genderFemale:"Female",genderMale:"Male",genderSkip:"Prefer not to say",selectGender:"Select",profileIncomplete:"Please complete your profile: first name, last name, phone number and gender.",profileSetup:"Profile fields need the one-time database update in supabase/profile-fields.sql. Run that file once in Supabase SQL Editor, then save again.",profileNotSaved:"Saving failed: the profile was not stored on the server. Please try again.",phoneInvalid:"Enter a valid phone number (with country code if you like, for example +1 416 555 0123).",fieldsRequired:"First name and last name are required."},
    fr:{firstName:"Prénom",lastName:"Nom de famille",phone:"Numéro de téléphone",gender:"Genre",genderFemale:"Femme",genderMale:"Homme",genderSkip:"Je préfère ne pas le dire",selectGender:"Choisir",profileIncomplete:"Veuillez compléter votre profil : prénom, nom de famille, téléphone et genre.",profileSetup:"Les champs du profil demandent la mise à jour unique de la base dans supabase/profile-fields.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez à nouveau.",profileNotSaved:"Échec de l'enregistrement : le profil n'a pas été stocké sur le serveur. Réessayez.",phoneInvalid:"Entrez un numéro de téléphone valide (avec indicatif si vous voulez, par exemple +1 416 555 0123).",fieldsRequired:"Prénom et nom de famille sont requis."},
    tr:{firstName:"Ad",lastName:"Soyad",phone:"Telefon numarası",gender:"Cinsiyet",genderFemale:"Kadın",genderMale:"Erkek",genderSkip:"Belirtmek istemiyorum",selectGender:"Seçin",profileIncomplete:"Lütfen profilinizi tamamlayın: ad, soyad, telefon ve cinsiyet.",profileSetup:"Profil alanları için supabase/profile-fields.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar kaydedin.",profileNotSaved:"Kaydetme başarısız: profil sunucuya kaydedilmedi. Lütfen tekrar deneyin.",phoneInvalid:"Geçerli bir telefon numarası girin (isterseniz ülke koduyla, örneğin +1 416 555 0123).",fieldsRequired:"Ad ve soyad zorunludur."},
    fa:{firstName:"نام",lastName:"نام خانوادگی",phone:"شماره تلفن",gender:"جنسیت",genderFemale:"زن",genderMale:"مرد",genderSkip:"ترجیح می‌دهم نگویم",selectGender:"انتخاب کنید",profileIncomplete:"لطفاً پروفایل خود را کامل کنید: نام، نام خانوادگی، شماره تلفن و جنسیت.",profileSetup:"فیلدهای پروفایل به به‌روزرسانی یک‌باره دیتابیس در supabase/profile-fields.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.",profileNotSaved:"ذخیره نشد: پروفایل روی سرور ثبت نشد. دوباره تلاش کنید.",phoneInvalid:"شماره تلفن معتبر وارد کنید (با کد کشور هم می‌شود، مثلاً +1 416 555 0123).",fieldsRequired:"نام و نام خانوادگی لازم است."},
    az:{firstName:"Ad",lastName:"Soyad",phone:"Telefon nömrəsi",gender:"Cins",genderFemale:"Qadın",genderMale:"Kişi",genderSkip:"Demək istəmirəm",selectGender:"Seçin",profileIncomplete:"Zəhmət olmasa profilinizi tamamlayın: ad, soyad, telefon və cins.",profileSetup:"Profil sahələri üçün supabase/profile-fields.sql birdəfəlik verilənlər bazası yeniləməsi lazımdır. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən yadda saxlayın.",profileNotSaved:"Yadda saxlanmadı: profil serverdə qeyd olunmadı. Yenidən cəhd edin.",phoneInvalid:"Düzgün telefon nömrəsi daxil edin (istəsəniz ölkə kodu ilə, məsələn +1 416 555 0123).",fieldsRequired:"Ad və soyad tələb olunur."},
    es:{firstName:"Nombre",lastName:"Apellido",phone:"Número de teléfono",gender:"Género",genderFemale:"Mujer",genderMale:"Hombre",genderSkip:"Prefiero no decirlo",selectGender:"Seleccionar",profileIncomplete:"Complete su perfil: nombre, apellido, teléfono y género.",profileSetup:"Los campos del perfil necesitan la actualización única de la base en supabase/profile-fields.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a guardar.",profileNotSaved:"No se guardó: el perfil no quedó en el servidor. Inténtelo de nuevo.",phoneInvalid:"Ingrese un número de teléfono válido (con código de país si quiere, por ejemplo +1 416 555 0123).",fieldsRequired:"Nombre y apellido son obligatorios."},
    ru:{firstName:"Имя",lastName:"Фамилия",phone:"Номер телефона",gender:"Пол",genderFemale:"Женский",genderMale:"Мужской",genderSkip:"Предпочитаю не указывать",selectGender:"Выбрать",profileIncomplete:"Пожалуйста, заполните профиль: имя, фамилию, телефон и пол.",profileSetup:"Для полей профиля нужно одноразовое обновление базы в supabase/profile-fields.sql. Выполните файл один раз в Supabase SQL Editor и сохраните снова.",profileNotSaved:"Не сохранено: профиль не записан на сервере. Попробуйте ещё раз.",phoneInvalid:"Введите правильный номер телефона (можно с кодом страны, например +1 416 555 0123).",fieldsRequired:"Имя и фамилия обязательны."},
    ar:{firstName:"الاسم الأول",lastName:"اسم العائلة",phone:"رقم الهاتف",gender:"الجنس",genderFemale:"أنثى",genderMale:"ذكر",genderSkip:"أفضل عدم القول",selectGender:"اختر",profileIncomplete:"يرجى إكمال ملفك الشخصي: الاسم الأول واسم العائلة ورقم الهاتف والجنس.",profileSetup:"حقول الملف الشخصي تحتاج إلى تحديث قاعدة البيانات مرة واحدة في supabase/profile-fields.sql. شغل الملف مرة في Supabase SQL Editor ثم احفظ مجددا.",profileNotSaved:"لم يتم الحفظ: لم يُسجل الملف على الخادم. حاول مرة أخرى.",phoneInvalid:"أدخل رقم هاتف صحيحا (مع رمز الدولة إن أردت، مثلا +1 416 555 0123).",fieldsRequired:"الاسم الأول واسم العائلة مطلوبان."},
    pa:{firstName:"ਪਹਿਲਾ ਨਾਮ",lastName:"ਆਖਰੀ ਨਾਮ",phone:"ਫ਼ੋਨ ਨੰਬਰ",gender:"ਲਿੰਗ",genderFemale:"ਔਰਤ",genderMale:"ਮਰਦ",genderSkip:"ਨਹੀਂ ਦੱਸਣਾ ਚਾਹੁੰਦਾ/ਚਾਹੁੰਦੀ",selectGender:"ਚੁਣੋ",profileIncomplete:"ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਪ੍ਰੋਫ਼ਾਈਲ ਪੂਰੀ ਕਰੋ: ਪਹਿਲਾ ਨਾਮ, ਆਖਰੀ ਨਾਮ, ਫ਼ੋਨ ਅਤੇ ਲਿੰਗ।",profileSetup:"ਪ੍ਰੋਫ਼ਾਈਲ ਫੀਲਡਾਂ ਲਈ supabase/profile-fields.sql ਇੱਕ ਵਾਰ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਸੰਭਾਲੋ।",profileNotSaved:"ਸੰਭਾਲਿਆ ਨਹੀਂ ਗਿਆ: ਪ੍ਰੋਫ਼ਾਈਲ ਸਰਵਰ ਉੱਤੇ ਦਰਜ ਨਹੀਂ ਹੋਈ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",phoneInvalid:"ਸਹੀ ਫ਼ੋਨ ਨੰਬਰ ਦਰਜ ਕਰੋ (ਚਾਹੋ ਤਾਂ ਦੇਸ਼ ਕੋਡ ਨਾਲ, ਉਦਾਹਰਨ +1 416 555 0123)।",fieldsRequired:"ਪਹਿਲਾ ਨਾਮ ਅਤੇ ਆਖਰੀ ਨਾਮ ਜ਼ਰੂਰੀ ਹਨ।"},
    hi:{firstName:"पहला नाम",lastName:"अंतिम नाम",phone:"फ़ोन नंबर",gender:"लिंग",genderFemale:"महिला",genderMale:"पुरुष",genderSkip:"बताना नहीं चाहता/चाहती",selectGender:"चुनें",profileIncomplete:"कृपया अपनी प्रोफ़ाइल पूरी करें: पहला नाम, अंतिम नाम, फ़ोन और लिंग।",profileSetup:"प्रोफ़ाइल फ़ील्ड के लिए supabase/profile-fields.sql एक बार डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर सहेजें।",profileNotSaved:"सहेजा नहीं गया: प्रोफ़ाइल सर्वर पर दर्ज नहीं हुई। फिर कोशिश करें।",phoneInvalid:"सही फ़ोन नंबर दर्ज करें (चाहें तो देश कोड के साथ, उदाहरण +1 416 555 0123)।",fieldsRequired:"पहला नाम और अंतिम नाम आवश्यक हैं।"},
    zh:{firstName:"名",lastName:"姓",phone:"电话号码",gender:"性别",genderFemale:"女",genderMale:"男",genderSkip:"不愿透露",selectGender:"请选择",profileIncomplete:"请完善您的个人资料：名、姓、电话号码和性别。",profileSetup:"个人资料字段需要 supabase/profile-fields.sql 的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重新保存。",profileNotSaved:"保存失败：个人资料未存入服务器。请重试。",phoneInvalid:"请输入有效的电话号码（可带国家代码，例如 +1 416 555 0123）。",fieldsRequired:"名和姓为必填项。"},
    it:{firstName:"Nome",lastName:"Cognome",phone:"Numero di telefono",gender:"Genere",genderFemale:"Donna",genderMale:"Uomo",genderSkip:"Preferisco non dirlo",selectGender:"Seleziona",profileIncomplete:"Completa il tuo profilo: nome, cognome, telefono e genere.",profileSetup:"I campi del profilo richiedono l’aggiornamento unico del database in supabase/profile-fields.sql. Esegui il file una volta in Supabase SQL Editor e salva di nuovo.",profileNotSaved:"Salvataggio non riuscito: il profilo non è stato salvato sul server. Riprova.",phoneInvalid:"Inserisci un numero di telefono valido (con prefisso internazionale se vuoi, ad esempio +1 416 555 0123).",fieldsRequired:"Nome e cognome sono obbligatori."},
    tl:{firstName:"Pangalan",lastName:"Apelyido",phone:"Numero ng telepono",gender:"Kasarian",genderFemale:"Babae",genderMale:"Lalaki",genderSkip:"Ayaw kong sabihin",selectGender:"Pumili",profileIncomplete:"Pakikumpleto ang profile mo: pangalan, apelyido, telepono at kasarian.",profileSetup:"Kailangan ng profile fields ang one-time database update sa supabase/profile-fields.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos i-save ulit.",profileNotSaved:"Hindi na-save: hindi naitala ang profile sa server. Subukan ulit.",phoneInvalid:"Maglagay ng wastong numero ng telepono (may country code kung gusto, halimbawa +1 416 555 0123).",fieldsRequired:"Kinakailangan ang pangalan at apelyido."},
    uk:{firstName:"Ім’я",lastName:"Прізвище",phone:"Номер телефону",gender:"Стать",genderFemale:"Жінка",genderMale:"Чоловік",genderSkip:"Не хочу вказувати",selectGender:"Вибрати",profileIncomplete:"Будь ласка, заповніть профіль: ім’я, прізвище, телефон і стать.",profileSetup:"Для полів профілю потрібне одноразове оновлення бази в supabase/profile-fields.sql. Виконайте файл один раз у Supabase SQL Editor і збережіть знову.",profileNotSaved:"Не збережено: профіль не записано на сервері. Спробуйте ще раз.",phoneInvalid:"Введіть правильний номер телефону (можна з кодом країни, наприклад +1 416 555 0123).",fieldsRequired:"Ім’я та прізвище обов’язкові."}
  };

  /* Auth error strings, all 14 app languages (ورژن 2.16). Supabase
     returns English messages/codes; friendly() maps them here. */
  var AUTH_ERR_STR = {
    en:{errEmailNotConfirmed:"Email not confirmed. Please confirm your email first, then sign in.",errInvalidCredentials:"Email or password is incorrect.",errUserExists:"An account with this email already exists. Please sign in.",errWeakPassword:"Password is not strong enough.",errInvalidEmail:"Enter a valid email address.",errRateLimit:"Too many attempts. Please wait a little and try again.",errSignupsDisabled:"New sign-ups are currently disabled.",errNetwork:"Could not reach the server. Check your connection and try again.",errAuthGeneric:"Something went wrong. Please try again."},
    fr:{errEmailNotConfirmed:"E-mail non confirmé. Confirmez d'abord votre e-mail, puis connectez-vous.",errInvalidCredentials:"E-mail ou mot de passe incorrect.",errUserExists:"Un compte avec cet e-mail existe déjà. Veuillez vous connecter.",errWeakPassword:"Le mot de passe n'est pas assez fort.",errInvalidEmail:"Entrez une adresse e-mail valide.",errRateLimit:"Trop de tentatives. Attendez un peu et réessayez.",errSignupsDisabled:"Les nouvelles inscriptions sont désactivées.",errNetwork:"Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.",errAuthGeneric:"Une erreur s'est produite. Réessayez."},
    tr:{errEmailNotConfirmed:"E-posta onaylanmadı. Önce e-postanızı onaylayıp giriş yapın.",errInvalidCredentials:"E-posta veya şifre yanlış.",errUserExists:"Bu e-posta ile zaten bir hesap var. Lütfen giriş yapın.",errWeakPassword:"Şifre yeterince güçlü değil.",errInvalidEmail:"Geçerli bir e-posta adresi girin.",errRateLimit:"Çok fazla deneme. Biraz bekleyip tekrar deneyin.",errSignupsDisabled:"Yeni kayıtlar şu anda kapalı.",errNetwork:"Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.",errAuthGeneric:"Bir şeyler ters gitti. Lütfen tekrar deneyin."},
    fa:{errEmailNotConfirmed:"ایمیل تأیید نشده است. اول ایمیل‌تان را تأیید کنید، بعد وارد شوید.",errInvalidCredentials:"ایمیل یا رمز اشتباه است.",errUserExists:"با این ایمیل قبلاً حساب ساخته شده است. وارد شوید.",errWeakPassword:"رمز قوی نیست.",errInvalidEmail:"ایمیل معتبر وارد کنید.",errRateLimit:"تلاش‌ها زیاد شد. کمی صبر کنید و دوباره تلاش کنید.",errSignupsDisabled:"ثبت‌نام جدید فعلاً بسته است.",errNetwork:"به سرور وصل نشد. اینترنت را بررسی کنید و دوباره تلاش کنید.",errAuthGeneric:"مشکلی پیش آمد. دوباره تلاش کنید."},
    az:{errEmailNotConfirmed:"E-poçt təsdiqlənməyib. Əvvəl e-poçtunuzu təsdiqləyin, sonra daxil olun.",errInvalidCredentials:"E-poçt və ya şifrə yanlışdır.",errUserExists:"Bu e-poçtla artıq hesab var. Daxil olun.",errWeakPassword:"Şifrə kifayət qədər güclü deyil.",errInvalidEmail:"Düzgün e-poçt ünvanı daxil edin.",errRateLimit:"Cəhdlər çox oldu. Bir az gözləyib yenidən cəhd edin.",errSignupsDisabled:"Yeni qeydiyyat hazırda bağlıdır.",errNetwork:"Serverə qoşulmaq olmadı. İnterneti yoxlayıb yenidən cəhd edin.",errAuthGeneric:"Problem yarandı. Yenidən cəhd edin."},
    es:{errEmailNotConfirmed:"Correo no confirmado. Confirme primero su correo y luego inicie sesión.",errInvalidCredentials:"Correo o contraseña incorrectos.",errUserExists:"Ya existe una cuenta con este correo. Inicie sesión.",errWeakPassword:"La contraseña no es suficientemente fuerte.",errInvalidEmail:"Ingrese un correo válido.",errRateLimit:"Demasiados intentos. Espere un poco e inténtelo de nuevo.",errSignupsDisabled:"Los registros nuevos están desactivados.",errNetwork:"No se pudo conectar con el servidor. Revise su conexión e inténtelo de nuevo.",errAuthGeneric:"Algo salió mal. Inténtelo de nuevo."},
    ru:{errEmailNotConfirmed:"Почта не подтверждена. Сначала подтвердите почту, затем войдите.",errInvalidCredentials:"Неверная почта или пароль.",errUserExists:"Аккаунт с этой почтой уже существует. Войдите.",errWeakPassword:"Пароль недостаточно надёжный.",errInvalidEmail:"Введите правильную почту.",errRateLimit:"Слишком много попыток. Подождите немного и попробуйте снова.",errSignupsDisabled:"Новые регистрации сейчас отключены.",errNetwork:"Не удалось связаться с сервером. Проверьте соединение и попробуйте снова.",errAuthGeneric:"Что-то пошло не так. Попробуйте снова."},
    ar:{errEmailNotConfirmed:"البريد غير مؤكد. أكد بريدك أولا ثم سجل الدخول.",errInvalidCredentials:"البريد أو كلمة المرور غير صحيحة.",errUserExists:"يوجد حساب بهذا البريد من قبل. سجل الدخول.",errWeakPassword:"كلمة المرور ليست قوية بما يكفي.",errInvalidEmail:"أدخل بريدا صحيحا.",errRateLimit:"محاولات كثيرة. انتظر قليلا وحاول مرة أخرى.",errSignupsDisabled:"التسجيل الجديد مغلق حاليا.",errNetwork:"تعذر الوصول إلى الخادم. تحقق من الاتصال وحاول مرة أخرى.",errAuthGeneric:"حدث خطأ. حاول مرة أخرى."},
    pa:{errEmailNotConfirmed:"ਈਮੇਲ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ। ਪਹਿਲਾਂ ਈਮੇਲ ਪੁਸ਼ਟੀ ਕਰੋ, ਫਿਰ ਲਾਗਇਨ ਕਰੋ।",errInvalidCredentials:"ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਗਲਤ ਹੈ।",errUserExists:"ਇਸ ਈਮੇਲ ਨਾਲ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ। ਲਾਗਇਨ ਕਰੋ।",errWeakPassword:"ਪਾਸਵਰਡ ਮਜ਼ਬੂਤ ਨਹੀਂ ਹੈ।",errInvalidEmail:"ਸਹੀ ਈਮੇਲ ਦਰਜ ਕਰੋ।",errRateLimit:"ਬਹੁਤ ਕੋਸ਼ਿਸ਼ਾਂ ਹੋ ਗਈਆਂ। ਥੋੜ੍ਹਾ ਰੁਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",errSignupsDisabled:"ਨਵੀਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਫਿਲਹਾਲ ਬੰਦ ਹੈ।",errNetwork:"ਸਰਵਰ ਨਾਲ ਸੰਪਰਕ ਨਹੀਂ ਹੋਇਆ। ਇੰਟਰਨੈੱਟ ਜਾਂਚ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",errAuthGeneric:"ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।"},
    hi:{errEmailNotConfirmed:"ईमेल पुष्टि नहीं हुई। पहले ईमेल की पुष्टि करें, फिर लॉगिन करें।",errInvalidCredentials:"ईमेल या पासवर्ड गलत है।",errUserExists:"इस ईमेल से खाता पहले से है। लॉगिन करें।",errWeakPassword:"पासवर्ड मज़बूत नहीं है।",errInvalidEmail:"सही ईमेल दर्ज करें।",errRateLimit:"बहुत कोशिशें हो गईं। थोड़ा रुककर फिर कोशिश करें।",errSignupsDisabled:"नया पंजीकरण फिलहाल बंद है।",errNetwork:"सर्वर से संपर्क नहीं हुआ। इंटरनेट जांचकर फिर कोशिश करें।",errAuthGeneric:"कुछ गलत हो गया। फिर कोशिश करें।"},
    zh:{errEmailNotConfirmed:"邮箱尚未确认。请先确认邮箱，然后登录。",errInvalidCredentials:"邮箱或密码不正确。",errUserExists:"该邮箱已有账户，请登录。",errWeakPassword:"密码不够强。",errInvalidEmail:"请输入有效的邮箱地址。",errRateLimit:"尝试次数过多。请稍等片刻再试。",errSignupsDisabled:"目前已关闭新注册。",errNetwork:"无法连接服务器。请检查网络后重试。",errAuthGeneric:"出现问题，请重试。"},
    it:{errEmailNotConfirmed:"E-mail non confermata. Conferma prima la tua e-mail, poi accedi.",errInvalidCredentials:"E-mail o password errata.",errUserExists:"Esiste già un account con questa e-mail. Accedi.",errWeakPassword:"La password non è abbastanza forte.",errInvalidEmail:"Inserisci un indirizzo e-mail valido.",errRateLimit:"Troppi tentativi. Aspetta un po' e riprova.",errSignupsDisabled:"Le nuove registrazioni sono disattivate.",errNetwork:"Impossibile raggiungere il server. Controlla la connessione e riprova.",errAuthGeneric:"Qualcosa è andato storto. Riprova."},
    tl:{errEmailNotConfirmed:"Hindi pa kumpirmado ang email. Kumpirmahin muna ang email mo, tapos mag-sign in.",errInvalidCredentials:"Mali ang email o password.",errUserExists:"May account na sa email na ito. Mag-sign in.",errWeakPassword:"Hindi sapat ang lakas ng password.",errInvalidEmail:"Maglagay ng wastong email.",errRateLimit:"Masyadong maraming subok. Maghintay sandali at subukan ulit.",errSignupsDisabled:"Sarado muna ang bagong registration.",errNetwork:"Hindi maabot ang server. Suriin ang connection at subukan ulit.",errAuthGeneric:"May nangyaring mali. Subukan ulit."},
    uk:{errEmailNotConfirmed:"Пошту не підтверджено. Спочатку підтвердьте пошту, потім увійдіть.",errInvalidCredentials:"Неправильна пошта або пароль.",errUserExists:"Обліковий запис із цією поштою вже існує. Увійдіть.",errWeakPassword:"Пароль недостатньо надійний.",errInvalidEmail:"Введіть правильну пошту.",errRateLimit:"Забагато спроб. Зачекайте трохи і спробуйте ще раз.",errSignupsDisabled:"Нову реєстрацію зараз вимкнено.",errNetwork:"Не вдалося зв’язатися з сервером. Перевірте з’єднання і спробуйте ще раз.",errAuthGeneric:"Щось пішло не так. Спробуйте ще раз."}
  };
  /* ورژن 2.39: «ارسال ایمیل» tick in the invitation form (Davoud):
     member email -> tick enabled, unchecked by default; new email ->
     tick checked and disabled, the email is always sent. */
  var EMAIL_TICK_STR = {
    en:{inviteEmailTick:"Send email",inviteEmailTickMember:"This email already has an account. Tick to email the invitation too.",inviteEmailTickNew:"New email: the invitation email is always sent."},
    fa:{inviteEmailTick:"ارسال ایمیل",inviteEmailTickMember:"این ایمیل از قبل حساب دارد. اگر می‌خواهید دعوتنامه ایمیل هم شود، تیک بزنید.",inviteEmailTickNew:"ایمیل جدید است؛ دعوتنامه حتما ایمیل می‌شود."},
    tr:{inviteEmailTick:"E-posta gönder",inviteEmailTickMember:"Bu e-postanın zaten hesabı var. Davetin e-postayla da gitmesi için işaretleyin.",inviteEmailTickNew:"Yeni e-posta: davet e-postası her zaman gönderilir."},
    fr:{inviteEmailTick:"Envoyer un e-mail",inviteEmailTickMember:"Cet e-mail a déjà un compte. Cochez pour envoyer aussi l’invitation par e-mail.",inviteEmailTickNew:"Nouvel e-mail : l’invitation est toujours envoyée par e-mail."},
    az:{inviteEmailTick:"E-poçt göndər",inviteEmailTickMember:"Bu e-poçtun artıq hesabı var. Dəvətin e-poçtla da getməsi üçün işarələyin.",inviteEmailTickNew:"Yeni e-poçt: dəvət e-poçtu həmişə göndərilir."},
    es:{inviteEmailTick:"Enviar correo",inviteEmailTickMember:"Este correo ya tiene una cuenta. Marque para enviar también la invitación por correo.",inviteEmailTickNew:"Correo nuevo: la invitación siempre se envía por correo."},
    ru:{inviteEmailTick:"Отправить письмо",inviteEmailTickMember:"У этой почты уже есть аккаунт. Отметьте, чтобы приглашение пришло и по почте.",inviteEmailTickNew:"Новая почта: письмо с приглашением отправляется всегда."},
    ar:{inviteEmailTick:"إرسال بريد",inviteEmailTickMember:"هذا البريد لديه حساب بالفعل. ضع علامة لإرسال الدعوة بالبريد أيضا.",inviteEmailTickNew:"بريد جديد: رسالة الدعوة ترسل دائما."},
    pa:{inviteEmailTick:"ਈਮੇਲ ਭੇਜੋ",inviteEmailTickMember:"ਇਸ ਈਮੇਲ ਦਾ ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਹੈ। ਸੱਦਾ ਈਮੇਲ ਨਾਲ ਵੀ ਭੇਜਣ ਲਈ ਨਿਸ਼ਾਨ ਲਗਾਓ।",inviteEmailTickNew:"ਨਵੀਂ ਈਮੇਲ: ਸੱਦੇ ਦੀ ਈਮੇਲ ਹਮੇਸ਼ਾ ਭੇਜੀ ਜਾਂਦੀ ਹੈ।"},
    hi:{inviteEmailTick:"ईमेल भेजें",inviteEmailTickMember:"इस ईमेल का पहले से खाता है। निमंत्रण ईमेल से भी भेजने के लिए टिक करें।",inviteEmailTickNew:"नया ईमेल: निमंत्रण ईमेल हमेशा भेजा जाता है।"},
    zh:{inviteEmailTick:"发送邮件",inviteEmailTickMember:"此邮箱已有账户。勾选后邀请也会通过邮件发送。",inviteEmailTickNew:"新邮箱：邀请邮件一定会发送。"},
    it:{inviteEmailTick:"Invia e-mail",inviteEmailTickMember:"Questa e-mail ha già un account. Seleziona per inviare l’invito anche via e-mail.",inviteEmailTickNew:"Nuova e-mail: l’invito viene sempre inviato via e-mail."},
    tl:{inviteEmailTick:"Magpadala ng email",inviteEmailTickMember:"May account na ang email na ito. Lagyan ng tsek para ma-email din ang imbitasyon.",inviteEmailTickNew:"Bagong email: laging ipinapadala ang email ng imbitasyon."},
    uk:{inviteEmailTick:"Надіслати лист",inviteEmailTickMember:"Ця пошта вже має обліковий запис. Позначте, щоб запрошення надійшло і поштою.",inviteEmailTickNew:"Нова пошта: лист із запрошенням надсилається завжди."}
  };
  /* ورژن 2.41: مدیر مجموعه تعریف می‌کند چه نقش‌هایی امکان دعوت دارند
     (Davoud Dec 20: «چه کسی تعریف میکند که چه کسانی امکان دعوت دارند؟»
     «بله همین را میخواهم»). */
  var INVITE_ROLES_STR = {
    en:{inviteRolesTitle:"Who can invite",inviteRolesNote:"Tick the roles that may invite people to this organization. The organization manager can always invite. Everyone can only invite roles below their own.",canInviteRole:"can invite",saveInviteRoles:"Save who can invite",inviteRolesSaved:"Who can invite was saved for this organization."},
    fa:{inviteRolesTitle:"چه کسانی امکان دعوت دارند",inviteRolesNote:"نقش‌هایی را تیک بزنید که می‌توانند به این مجموعه دعوت کنند. مدیر مجموعه همیشه امکان دعوت دارد. هر کس فقط نقش‌های پایین‌تر از خودش را می‌تواند دعوت کند.",canInviteRole:"امکان دعوت دارد",saveInviteRoles:"ذخیره‌ی امکان دعوت",inviteRolesSaved:"امکان دعوت نقش‌ها برای این مجموعه ذخیره شد."},
    tr:{inviteRolesTitle:"Kimler davet edebilir",inviteRolesNote:"Bu kuruluşa davet edebilecek rolleri işaretleyin. Kuruluş yöneticisi her zaman davet edebilir. Herkes yalnızca kendi rolünün altındaki rolleri davet edebilir.",canInviteRole:"davet edebilir",saveInviteRoles:"Davet edebilenleri kaydet",inviteRolesSaved:"Kimlerin davet edebileceği bu kuruluş için kaydedildi."},
    fr:{inviteRolesTitle:"Qui peut inviter",inviteRolesNote:"Cochez les rôles qui peuvent inviter dans cette organisation. Le responsable de l’organisation peut toujours inviter. Chacun ne peut inviter que des rôles inférieurs au sien.",canInviteRole:"peut inviter",saveInviteRoles:"Enregistrer qui peut inviter",inviteRolesSaved:"Qui peut inviter a été enregistré pour cette organisation."},
    az:{inviteRolesTitle:"Kimlər dəvət edə bilər",inviteRolesNote:"Bu təşkilata dəvət edə bilən rolları işarələyin. Təşkilat rəhbəri həmişə dəvət edə bilər. Hər kəs yalnız öz rolundan aşağı rolları dəvət edə bilər.",canInviteRole:"dəvət edə bilər",saveInviteRoles:"Dəvət edə bilənləri yadda saxla",inviteRolesSaved:"Kimlərin dəvət edə biləcəyi bu təşkilat üçün yadda saxlanıldı."},
    es:{inviteRolesTitle:"Quién puede invitar",inviteRolesNote:"Marque los roles que pueden invitar a esta organización. El gerente de la organización siempre puede invitar. Cada persona solo puede invitar roles inferiores al suyo.",canInviteRole:"puede invitar",saveInviteRoles:"Guardar quién puede invitar",inviteRolesSaved:"Quién puede invitar se guardó para esta organización."},
    ru:{inviteRolesTitle:"Кто может приглашать",inviteRolesNote:"Отметьте роли, которые могут приглашать в эту организацию. Руководитель организации всегда может приглашать. Каждый может приглашать только роли ниже своей.",canInviteRole:"может приглашать",saveInviteRoles:"Сохранить, кто может приглашать",inviteRolesSaved:"Кто может приглашать, сохранено для этой организации."},
    ar:{inviteRolesTitle:"من يمكنه الدعوة",inviteRolesNote:"ضع علامة على الأدوار التي يمكنها الدعوة إلى هذه المنظمة. مدير المنظمة يمكنه الدعوة دائما. كل شخص يمكنه دعوة الأدوار الأدنى من دوره فقط.",canInviteRole:"يمكنه الدعوة",saveInviteRoles:"حفظ من يمكنه الدعوة",inviteRolesSaved:"تم حفظ من يمكنه الدعوة لهذه المنظمة."},
    pa:{inviteRolesTitle:"ਕੌਣ ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ",inviteRolesNote:"ਉਹ ਭੂਮਿਕਾਵਾਂ ਚੁਣੋ ਜੋ ਇਸ ਸੰਸਥਾ ਵਿੱਚ ਸੱਦਾ ਦੇ ਸਕਦੀਆਂ ਹਨ। ਸੰਸਥਾ ਮੈਨੇਜਰ ਹਮੇਸ਼ਾ ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ। ਹਰ ਕੋਈ ਸਿਰਫ਼ ਆਪਣੀ ਭੂਮਿਕਾ ਤੋਂ ਹੇਠਲੀਆਂ ਭੂਮਿਕਾਵਾਂ ਨੂੰ ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ।",canInviteRole:"ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ",saveInviteRoles:"ਸੰਭਾਲੋ ਕੌਣ ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ",inviteRolesSaved:"ਕੌਣ ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ, ਇਸ ਸੰਸਥਾ ਲਈ ਸੰਭਾਲਿਆ ਗਿਆ।"},
    hi:{inviteRolesTitle:"कौन आमंत्रित कर सकता है",inviteRolesNote:"वे भूमिकाएँ टिक करें जो इस संगठन में आमंत्रित कर सकती हैं। संगठन प्रबंधक हमेशा आमंत्रित कर सकता है। हर कोई केवल अपनी भूमिका से नीचे की भूमिकाओं को आमंत्रित कर सकता है।",canInviteRole:"आमंत्रित कर सकता है",saveInviteRoles:"सहेजें कौन आमंत्रित कर सकता है",inviteRolesSaved:"कौन आमंत्रित कर सकता है, इस संगठन के लिए सहेजा गया।"},
    zh:{inviteRolesTitle:"谁可以邀请",inviteRolesNote:"勾选可以邀请他人加入此组织的角色。组织经理始终可以邀请。每个人只能邀请低于自己角色的人。",canInviteRole:"可以邀请",saveInviteRoles:"保存谁可以邀请",inviteRolesSaved:"谁可以邀请已为此组织保存。"},
    it:{inviteRolesTitle:"Chi può invitare",inviteRolesNote:"Seleziona i ruoli che possono invitare in questa organizzazione. Il responsabile dell’organizzazione può sempre invitare. Ognuno può invitare solo ruoli inferiori al proprio.",canInviteRole:"può invitare",saveInviteRoles:"Salva chi può invitare",inviteRolesSaved:"Chi può invitare è stato salvato per questa organizzazione."},
    tl:{inviteRolesTitle:"Sino ang maaaring mag-imbita",inviteRolesNote:"Lagyan ng tsek ang mga role na maaaring mag-imbita sa organisasyong ito. Laging maaaring mag-imbita ang manager ng organisasyon. Ang bawat isa ay maaari lamang mag-imbita ng mga role na mas mababa sa kanya.",canInviteRole:"maaaring mag-imbita",saveInviteRoles:"I-save kung sino ang maaaring mag-imbita",inviteRolesSaved:"Na-save para sa organisasyong ito kung sino ang maaaring mag-imbita."},
    uk:{inviteRolesTitle:"Хто може запрошувати",inviteRolesNote:"Позначте ролі, які можуть запрошувати до цієї організації. Керівник організації завжди може запрошувати. Кожен може запрошувати лише ролі, нижчі за свою.",canInviteRole:"може запрошувати",saveInviteRoles:"Зберегти, хто може запрошувати",inviteRolesSaved:"Хто може запрошувати, збережено для цієї організації."}
  };
  /* ورژن 2.45: دسترسی‌ها در فرم دعوت و ویرایش دعوت‌شده هم هستند؛
     پیش‌فرض از تنظیمات مجموعه و نسبت به نقش، با استثنای شخصی. */
  var PERM_STR = {
    en:{permTitle:"This person's permissions",permInviteCheck:"Can invite",permNote:"The checkbox default comes from the organization settings for this role. Changing it sets an exception for this person only; returning it to the default clears the exception.",permManageAccess:"Manage access",permEditFinancial:"Edit financial settings",financialSettingsTitle:"Financial settings",financialSettingsNote:"The organization manager can see and edit their own and every member’s financial settings. A person with this permission can see and edit only their own, lower-ranked people, and their own invitees; never higher-ranked people.",financialSelf:"You",editFinancial:"Edit financial settings",saveFinancial:"Save financial settings",financialSaved:"Financial settings saved.",userPermsTitle:"User permissions",userPermsNote:"Set each person’s permissions here. Only the organization manager can grant access management.",saveUserPerms:"Save permissions",userPermsSaved:"Permissions saved.",noAccessUsers:"No user yet."},
    fa:{permTitle:"دسترسی‌های این شخص",permInviteCheck:"امکان دعوت دارد",permNote:"تیک پیش‌فرض از تنظیمات مجموعه و نسبت به نقش برداشته می‌شود؛ تغییر آن برای این شخص استثنا می‌گذارد و برگرداندن به پیش‌فرض استثنا را پاک می‌کند.",permManageAccess:"مدیریت دسترسی‌ها",permEditFinancial:"تغییر تنظیمات مالی",financialSettingsTitle:"تنظیمات مالی",financialSettingsNote:"مدیر مجموعه اطلاعات مالی خودش و همه اعضا را می‌بیند و تغییر می‌دهد. شخص دارای این دسترسی فقط اطلاعات مالی خودش، افراد پایین‌تر و دعوت‌شده‌های خودش را می‌بیند و تغییر می‌دهد؛ افراد بالاتر را نمی‌بیند.",financialSelf:"خودتان",editFinancial:"ویرایش تنظیمات مالی",saveFinancial:"ذخیره تنظیمات مالی",financialSaved:"تنظیمات مالی ذخیره شد.",userPermsTitle:"دسترسی‌های کاربران",userPermsNote:"دسترسی هر شخص را اینجا تنظیم کنید. فقط مدیر مجموعه می‌تواند مدیریت دسترسی‌ها را بدهد.",saveUserPerms:"ذخیره دسترسی‌ها",userPermsSaved:"دسترسی‌ها ذخیره شد.",noAccessUsers:"هنوز کاربری نیست."},
    tr:{permTitle:"Bu kişinin yetkileri",permInviteCheck:"Davet edebilir",permNote:"Onay kutusunun varsayılanı bu rol için kuruluş ayarlarından gelir. Değiştirmek yalnızca bu kişi için istisna koyar; varsayılana döndürmek istisnayı kaldırır.",permManageAccess:"İzinleri yönetme",permEditFinancial:"Mali ayarları düzenleme",financialSettingsTitle:"Mali ayarlar",financialSettingsNote:"Kuruluş yöneticisi kendi ve tüm üyelerin mali ayarlarını görebilir ve düzenleyebilir. Bu izne sahip kişi yalnızca kendisinin, altındakilerin ve kendi davetlilerinin ayarlarını görebilir ve düzenleyebilir; üsttekileri göremez.",financialSelf:"Siz",editFinancial:"Mali ayarları düzenle",saveFinancial:"Mali ayarları kaydet",financialSaved:"Mali ayarlar kaydedildi.",userPermsTitle:"Kullanıcı izinleri",userPermsNote:"Her kişinin izinlerini burada ayarlayın. İzin yönetimini yalnızca kuruluş yöneticisi verebilir.",saveUserPerms:"İzinleri kaydet",userPermsSaved:"İzinler kaydedildi.",noAccessUsers:"Henüz kullanıcı yok."},
    fr:{permTitle:"Autorisations de cette personne",permInviteCheck:"Peut inviter",permNote:"La case par défaut vient des réglages de l’organisation pour ce rôle. La changer met une exception pour cette personne seulement ; revenir au défaut efface l’exception.",permManageAccess:"Gérer les autorisations",permEditFinancial:"Modifier les réglages financiers",financialSettingsTitle:"Réglages financiers",financialSettingsNote:"Le responsable de l’organisation peut voir et modifier ses réglages financiers et ceux de tous les membres. Une personne autorisée ne peut voir et modifier que les siens, ceux des personnes de rang inférieur et de ses invités ; jamais ceux des rangs supérieurs.",financialSelf:"Vous",editFinancial:"Modifier les réglages financiers",saveFinancial:"Enregistrer les réglages financiers",financialSaved:"Réglages financiers enregistrés.",userPermsTitle:"Autorisations des utilisateurs",userPermsNote:"Réglez ici les autorisations de chaque personne. Seul le responsable de l’organisation peut accorder la gestion des autorisations.",saveUserPerms:"Enregistrer les autorisations",userPermsSaved:"Autorisations enregistrées.",noAccessUsers:"Aucun utilisateur pour le moment."},
    az:{permTitle:"Bu şəxsin icazələri",permInviteCheck:"Dəvət edə bilər",permNote:"İşarənin standartı bu rol üçün təşkilat ayarlarından gəlir. Dəyişmək yalnız bu şəxs üçün istisna qoyur; standarta qaytarmaq istisnanı silir.",permManageAccess:"İcazələri idarə etmək",permEditFinancial:"Maliyyə parametrlərini dəyişmək",financialSettingsTitle:"Maliyyə parametrləri",financialSettingsNote:"Təşkilat rəhbəri özünün və bütün üzvlərin maliyyə parametrlərini görə və dəyişə bilər. Bu icazəsi olan şəxs yalnız özünün, aşağı vəzifəlilərin və öz dəvətlilərinin parametrlərini görə və dəyişə bilər; yuxarı vəzifəliləri görə bilməz.",financialSelf:"Siz",editFinancial:"Maliyyə parametrlərini dəyiş",saveFinancial:"Maliyyə parametrlərini yadda saxla",financialSaved:"Maliyyə parametrləri yadda saxlanıldı.",userPermsTitle:"İstifadəçi icazələri",userPermsNote:"Hər şəxsin icazələrini burada təyin edin. İcazə idarəetməsini yalnız təşkilat rəhbəri verə bilər.",saveUserPerms:"İcazələri yadda saxla",userPermsSaved:"İcazələr yadda saxlanıldı.",noAccessUsers:"Hələ istifadəçi yoxdur."},
    es:{permTitle:"Permisos de esta persona",permInviteCheck:"Puede invitar",permNote:"La casilla por defecto viene de los ajustes de la organización para este rol. Cambiarla pone una excepción solo para esta persona; volver al defecto borra la excepción.",permManageAccess:"Gestionar permisos",permEditFinancial:"Editar ajustes financieros",financialSettingsTitle:"Ajustes financieros",financialSettingsNote:"El gerente de la organización puede ver y editar sus ajustes financieros y los de todos los miembros. Una persona con este permiso solo puede ver y editar los suyos, los de personas de rango inferior y los de sus invitados; nunca los de rangos superiores.",financialSelf:"Usted",editFinancial:"Editar ajustes financieros",saveFinancial:"Guardar ajustes financieros",financialSaved:"Ajustes financieros guardados.",userPermsTitle:"Permisos de usuarios",userPermsNote:"Ajuste aquí los permisos de cada persona. Solo el gerente de la organización puede conceder la gestión de permisos.",saveUserPerms:"Guardar permisos",userPermsSaved:"Permisos guardados.",noAccessUsers:"Aún no hay usuarios."},
    ru:{permTitle:"Права этого человека",permInviteCheck:"Может приглашать",permNote:"Галочка по умолчанию берётся из настроек организации для этой роли. Изменение делает исключение только для этого человека; возврат к значению по умолчанию убирает исключение.",permManageAccess:"Управление доступами",permEditFinancial:"Изменение финансовых настроек",financialSettingsTitle:"Финансовые настройки",financialSettingsNote:"Руководитель организации может видеть и изменять свои финансовые настройки и настройки всех участников. Человек с этим разрешением может видеть и изменять только свои, людей ниже по иерархии и своих приглашённых; людей выше он не видит.",financialSelf:"Вы",editFinancial:"Изменить финансовые настройки",saveFinancial:"Сохранить финансовые настройки",financialSaved:"Финансовые настройки сохранены.",userPermsTitle:"Права пользователей",userPermsNote:"Настраивайте права каждого человека здесь. Управление доступами может дать только руководитель организации.",saveUserPerms:"Сохранить права",userPermsSaved:"Права сохранены.",noAccessUsers:"Пользователей пока нет."},
    ar:{permTitle:"صلاحيات هذا الشخص",permInviteCheck:"يمكنه الدعوة",permNote:"علامة الاختيار الافتراضية تأتي من إعدادات المنظمة لهذا الدور. تغييرها يضع استثناء لهذا الشخص فقط؛ وإعادتها إلى الافتراضي تمسح الاستثناء.",permManageAccess:"إدارة الصلاحيات",permEditFinancial:"تعديل الإعدادات المالية",financialSettingsTitle:"الإعدادات المالية",financialSettingsNote:"يمكن لمدير المنظمة رؤية وتعديل إعداداته المالية وإعدادات جميع الأعضاء. ويمكن للشخص صاحب هذه الصلاحية رؤية وتعديل إعداداته وإعدادات من هم أدنى منه ومدعويه فقط؛ ولا يرى من هم أعلى منه.",financialSelf:"أنت",editFinancial:"تعديل الإعدادات المالية",saveFinancial:"حفظ الإعدادات المالية",financialSaved:"تم حفظ الإعدادات المالية.",userPermsTitle:"صلاحيات المستخدمين",userPermsNote:"اضبط صلاحيات كل شخص هنا. لا يمكن منح إدارة الصلاحيات إلا لمدير المنظمة.",saveUserPerms:"حفظ الصلاحيات",userPermsSaved:"تم حفظ الصلاحيات.",noAccessUsers:"لا يوجد مستخدم بعد."},
    pa:{permTitle:"ਇਸ ਵਿਅਕਤੀ ਦੀਆਂ ਇਜਾਜ਼ਤਾਂ",permInviteCheck:"ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ",permNote:"ਚੈੱਕ ਦਾ ਡਿਫਾਲਟ ਇਸ ਭੂਮਿਕਾ ਲਈ ਸੰਸਥਾ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਤੋਂ ਆਉਂਦਾ ਹੈ। ਬਦਲਣ ਨਾਲ ਸਿਰਫ਼ ਇਸ ਵਿਅਕਤੀ ਲਈ ਛੋਟ ਲੱਗਦੀ ਹੈ; ਡਿਫਾਲਟ ਤੇ ਵਾਪਸ ਕਰਨ ਨਾਲ ਛੋਟ ਮਿਟ ਜਾਂਦੀ ਹੈ।",permManageAccess:"ਇਜਾਜ਼ਤਾਂ ਦਾ ਪ੍ਰਬੰਧ",permEditFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਬਦਲਣਾ",financialSettingsTitle:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ",financialSettingsNote:"ਸੰਸਥਾ ਮੈਨੇਜਰ ਆਪਣੀਆਂ ਅਤੇ ਸਾਰੇ ਮੈਂਬਰਾਂ ਦੀਆਂ ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ। ਇਸ ਇਜਾਜ਼ਤ ਵਾਲਾ ਵਿਅਕਤੀ ਸਿਰਫ਼ ਆਪਣੀਆਂ, ਹੇਠਲੇ ਦਰਜੇ ਵਾਲਿਆਂ ਅਤੇ ਆਪਣੇ ਸੱਦੇ ਹੋਇਆਂ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ; ਉੱਪਰਲੇ ਦਰਜੇ ਵਾਲਿਆਂ ਨੂੰ ਨਹੀਂ ਦੇਖ ਸਕਦਾ।",financialSelf:"ਤੁਸੀਂ",editFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਬਦਲੋ",saveFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੋ",financialSaved:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ।",userPermsTitle:"ਵਰਤੋਂਕਾਰ ਇਜਾਜ਼ਤਾਂ",userPermsNote:"ਹਰ ਵਿਅਕਤੀ ਦੀਆਂ ਇਜਾਜ਼ਤਾਂ ਇੱਥੇ ਤੈਅ ਕਰੋ। ਇਜਾਜ਼ਤ ਪ੍ਰਬੰਧ ਸਿਰਫ਼ ਸੰਸਥਾ ਮੈਨੇਜਰ ਦੇ ਸਕਦਾ ਹੈ।",saveUserPerms:"ਇਜਾਜ਼ਤਾਂ ਸੰਭਾਲੋ",userPermsSaved:"ਇਜਾਜ਼ਤਾਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ।",noAccessUsers:"ਅਜੇ ਕੋਈ ਵਰਤੋਂਕਾਰ ਨਹੀਂ।"},
    hi:{permTitle:"इस व्यक्ति की अनुमतियाँ",permInviteCheck:"आमंत्रित कर सकता है",permNote:"चेक का डिफ़ॉल्ट इस भूमिका के लिए संगठन की सेटिंग से आता है। बदलने से केवल इस व्यक्ति के लिए अपवाद लगता है; डिफ़ॉल्ट पर लौटाने से अपवाद मिट जाता है।",permManageAccess:"अनुमतियाँ प्रबंधित करें",permEditFinancial:"वित्तीय सेटिंग बदलना",financialSettingsTitle:"वित्तीय सेटिंग",financialSettingsNote:"संगठन प्रबंधक अपनी और सभी सदस्यों की वित्तीय सेटिंग देख और बदल सकता है। इस अनुमति वाला व्यक्ति केवल अपनी, निम्न श्रेणी के लोगों और अपने आमंत्रितों की सेटिंग देख और बदल सकता है; उच्च श्रेणी के लोगों को नहीं देख सकता।",financialSelf:"आप",editFinancial:"वित्तीय सेटिंग बदलें",saveFinancial:"वित्तीय सेटिंग सहेजें",financialSaved:"वित्तीय सेटिंग सहेजी गई।",userPermsTitle:"उपयोगकर्ता अनुमतियाँ",userPermsNote:"हर व्यक्ति की अनुमतियाँ यहाँ तय करें। अनुमति प्रबंधन केवल संगठन प्रबंधक दे सकता है।",saveUserPerms:"अनुमतियाँ सहेजें",userPermsSaved:"अनुमतियाँ सहेजी गईं।",noAccessUsers:"अभी कोई उपयोगकर्ता नहीं है।"},
    zh:{permTitle:"此人的权限",permInviteCheck:"可以邀请",permNote:"勾选默认值来自组织对该角色的设置。更改只为此人设置例外；恢复默认会清除例外。",permManageAccess:"管理权限",permEditFinancial:"编辑财务设置",financialSettingsTitle:"财务设置",financialSettingsNote:"组织经理可以查看和编辑自己及所有成员的财务设置。拥有此权限的人只能查看和编辑自己、级别较低者及其邀请者的设置；不能查看级别较高者。",financialSelf:"您",editFinancial:"编辑财务设置",saveFinancial:"保存财务设置",financialSaved:"财务设置已保存。",userPermsTitle:"用户权限",userPermsNote:"在此设置每个人的权限。只有组织经理可以授予权限管理。",saveUserPerms:"保存权限",userPermsSaved:"权限已保存。",noAccessUsers:"尚无用户。"},
    it:{permTitle:"Autorizzazioni di questa persona",permInviteCheck:"Può invitare",permNote:"La spunta predefinita viene dalle impostazioni dell’organizzazione per questo ruolo. Cambiarla mette un’eccezione solo per questa persona; tornare al predefinito cancella l’eccezione.",permManageAccess:"Gestisci permessi",permEditFinancial:"Modifica impostazioni finanziarie",financialSettingsTitle:"Impostazioni finanziarie",financialSettingsNote:"Il responsabile dell’organizzazione può vedere e modificare le proprie impostazioni finanziarie e quelle di tutti i membri. Chi ha questo permesso può vedere e modificare solo le proprie, quelle delle persone di rango inferiore e dei propri invitati; mai quelle dei ranghi superiori.",financialSelf:"Tu",editFinancial:"Modifica impostazioni finanziarie",saveFinancial:"Salva impostazioni finanziarie",financialSaved:"Impostazioni finanziarie salvate.",userPermsTitle:"Permessi utenti",userPermsNote:"Imposta qui i permessi di ogni persona. Solo il responsabile dell’organizzazione può concedere la gestione dei permessi.",saveUserPerms:"Salva permessi",userPermsSaved:"Permessi salvati.",noAccessUsers:"Nessun utente per ora."},
    tl:{permTitle:"Mga pahintulot ng taong ito",permInviteCheck:"Maaaring mag-imbita",permNote:"Ang default ng check ay galing sa settings ng organisasyon para sa role na ito. Ang pagbabago ay exception para sa taong ito lang; ang pagbabalik sa default ay nagbubura ng exception.",permManageAccess:"Pamahalaan ang mga pahintulot",permEditFinancial:"I-edit ang mga setting ng pananalapi",financialSettingsTitle:"Mga setting ng pananalapi",financialSettingsNote:"Maaaring makita at i-edit ng manager ng organisasyon ang sarili niyang mga setting ng pananalapi at ng lahat ng miyembro. Ang taong may pahintulot na ito ay maaari lamang makita at i-edit ang sa sarili, sa mas mababang ranggo, at sa sarili niyang mga inimbita; hindi kailanman ang mas mataas na ranggo.",financialSelf:"Ikaw",editFinancial:"I-edit ang mga setting ng pananalapi",saveFinancial:"I-save ang mga setting ng pananalapi",financialSaved:"Na-save ang mga setting ng pananalapi.",userPermsTitle:"Mga pahintulot ng user",userPermsNote:"Itakda dito ang pahintulot ng bawat tao. Tanging manager ng organisasyon ang maaaring magbigay ng pamamahala ng pahintulot.",saveUserPerms:"I-save ang mga pahintulot",userPermsSaved:"Na-save ang mga pahintulot.",noAccessUsers:"Wala pang user."},
    uk:{permTitle:"Дозволи цієї людини",permInviteCheck:"Може запрошувати",permNote:"Позначка за замовчуванням береться з налаштувань організації для цієї ролі. Зміна робить виняток лише для цієї людини; повернення до значення за замовчуванням прибирає виняток.",permManageAccess:"Керування доступами",permEditFinancial:"Зміна фінансових налаштувань",financialSettingsTitle:"Фінансові налаштування",financialSettingsNote:"Керівник організації може бачити й змінювати свої фінансові налаштування та налаштування всіх учасників. Особа з цим дозволом може бачити й змінювати лише свої, людей нижчого рангу та своїх запрошених; людей вищого рангу вона не бачить.",financialSelf:"Ви",editFinancial:"Змінити фінансові налаштування",saveFinancial:"Зберегти фінансові налаштування",financialSaved:"Фінансові налаштування збережено.",userPermsTitle:"Дозволи користувачів",userPermsNote:"Налаштовуйте дозволи кожної людини тут. Керування доступами може надати лише керівник організації.",saveUserPerms:"Зберегти дозволи",userPermsSaved:"Дозволи збережено.",noAccessUsers:"Користувачів ще немає."}
  };
  /* ورژن 2.41: مدیر بالایی افراد زیری را با دعوت‌کننده‌شان می‌بیند
     (Davoud: «مدیر بالایی امکان مشاهده هم افراد زیری به همراه اینکه
     عضو را چه کسی دعوت کرده را ببیند»). */
  var ORG_MEMBERS_STR = {
    en:{orgMembersTitle:"Organization members",invitedByLabel:"Invited by",noOrgMembers:"No members below you yet."},
    fa:{orgMembersTitle:"اعضای مجموعه",invitedByLabel:"دعوت‌کننده",noOrgMembers:"هنوز عضوی زیر شما نیست."},
    tr:{orgMembersTitle:"Kuruluş üyeleri",invitedByLabel:"Davet eden",noOrgMembers:"Henüz altınızda üye yok."},
    fr:{orgMembersTitle:"Membres de l’organisation",invitedByLabel:"Invité par",noOrgMembers:"Aucun membre sous vous pour le moment."},
    az:{orgMembersTitle:"Təşkilat üzvləri",invitedByLabel:"Dəvət edən",noOrgMembers:"Hələ altınızda üzv yoxdur."},
    es:{orgMembersTitle:"Miembros de la organización",invitedByLabel:"Invitado por",noOrgMembers:"Aún no hay miembros debajo de usted."},
    ru:{orgMembersTitle:"Участники организации",invitedByLabel:"Пригласил",noOrgMembers:"Под вами пока нет участников."},
    ar:{orgMembersTitle:"أعضاء المنظمة",invitedByLabel:"دعاه",noOrgMembers:"لا يوجد أعضاء تحتك بعد."},
    pa:{orgMembersTitle:"ਸੰਸਥਾ ਦੇ ਮੈਂਬਰ",invitedByLabel:"ਸੱਦਾ ਦੇਣ ਵਾਲਾ",noOrgMembers:"ਹਾਲੇ ਤੁਹਾਡੇ ਹੇਠ ਕੋਈ ਮੈਂਬਰ ਨਹੀਂ।"},
    hi:{orgMembersTitle:"संगठन के सदस्य",invitedByLabel:"आमंत्रित करने वाला",noOrgMembers:"अभी आपके नीचे कोई सदस्य नहीं है।"},
    zh:{orgMembersTitle:"组织成员",invitedByLabel:"邀请人",noOrgMembers:"您下面还没有成员。"},
    it:{orgMembersTitle:"Membri dell’organizzazione",invitedByLabel:"Invitato da",noOrgMembers:"Nessun membro sotto di te per ora."},
    tl:{orgMembersTitle:"Mga miyembro ng organisasyon",invitedByLabel:"Nag-imbita",noOrgMembers:"Wala pang miyembro sa ilalim mo."},
    uk:{orgMembersTitle:"Учасники організації",invitedByLabel:"Запросив",noOrgMembers:"Під вами ще немає учасників."}
  };

  /* ورژن 2.61: دعوت مدیر هنگام ساخت مجموعه در تب دعوت‌ها دیده شود
     (Davoud Dec 21: «مجموعه را ایجاد کردم ولی در تب دعوت ها چیزی
     نشان نمیدهد»). */
  var CREATE_ORG_INVITE_STR = {
    en:{managerInviteSelf:"The manager invite email is your own email. Enter the organization manager's email, or leave it empty.",managerInviteSaved:"Organization created. The manager invitation for {email} is in the Invitations tab, pending."},
    fa:{managerInviteSelf:"ایمیل دعوت مدیر، ایمیل خودتان است. ایمیل مدیر مجموعه را بنویسید یا خالی بگذارید.",managerInviteSaved:"مجموعه ساخته شد. دعوتنامه‌ی مدیر برای {email} در تب دعوت‌ها در انتظار است."},
    tr:{managerInviteSelf:"Yönetici davet e-postası kendi e-postanız. Kuruluş yöneticisinin e-postasını yazın veya boş bırakın.",managerInviteSaved:"Kuruluş oluşturuldu. {email} için yönetici daveti Davetler sekmesinde bekliyor."},
    fr:{managerInviteSelf:"L’e-mail d’invitation du responsable est le vôtre. Entrez l’e-mail du responsable de l’organisation ou laissez vide.",managerInviteSaved:"Organisation créée. L’invitation du responsable pour {email} est en attente dans l’onglet Invitations."},
    az:{managerInviteSelf:"Rəhbər dəvət e-poçtu öz e-poçtunuzdur. Təşkilat rəhbərinin e-poçtunu yazın və ya boş saxlayın.",managerInviteSaved:"Təşkilat yaradıldı. {email} üçün rəhbər dəvəti Dəvətlər bölməsində gözləyir."},
    es:{managerInviteSelf:"El correo de invitación del gerente es el suyo. Escriba el correo del gerente de la organización o déjelo vacío.",managerInviteSaved:"Organización creada. La invitación de gerente para {email} está pendiente en la pestaña Invitaciones."},
    ru:{managerInviteSelf:"Почта приглашения руководителя — ваша собственная. Введите почту руководителя организации или оставьте пустым.",managerInviteSaved:"Организация создана. Приглашение руководителя для {email} ожидает во вкладке «Приглашения»."},
    ar:{managerInviteSelf:"بريد دعوة المدير هو بريدك. اكتب بريد مدير المنظمة أو اتركه فارغا.",managerInviteSaved:"تم إنشاء المنظمة. دعوة المدير إلى {email} في انتظارها في تبويب الدعوات."},
    pa:{managerInviteSelf:"ਮੈਨੇਜਰ ਸੱਦਾ ਈਮੇਲ ਤੁਹਾਡੀ ਆਪਣੀ ਈਮੇਲ ਹੈ। ਸੰਸਥਾ ਮੈਨੇਜਰ ਦੀ ਈਮੇਲ ਲਿਖੋ ਜਾਂ ਖਾਲੀ ਛੱਡੋ।",managerInviteSaved:"ਸੰਸਥਾ ਬਣ ਗਈ। {email} ਲਈ ਮੈਨੇਜਰ ਸੱਦਾ ਸੱਦਿਆਂ ਵਾਲੇ ਟੈਬ ਵਿੱਚ ਉਡੀਕ ਵਿੱਚ ਹੈ।"},
    hi:{managerInviteSelf:"प्रबंधक निमंत्रण ईमेल आपका अपना ईमेल है। संगठन प्रबंधक का ईमेल लिखें या खाली छोड़ें।",managerInviteSaved:"संगठन बन गया। {email} के लिए प्रबंधक निमंत्रण निमंत्रण टैब में प्रतीक्षा में है।"},
    zh:{managerInviteSelf:"经理邀请邮箱是您自己的邮箱。请输入组织经理的邮箱，或留空。",managerInviteSaved:"组织已创建。{email} 的经理邀请在“邀请”标签中等待。"},
    it:{managerInviteSelf:"L’e-mail di invito del responsabile è la tua. Scrivi l’e-mail del responsabile dell’organizzazione o lascia vuoto.",managerInviteSaved:"Organizzazione creata. L’invito del responsabile per {email} è in attesa nella scheda Inviti."},
    tl:{managerInviteSelf:"Ang email ng imbitasyon ng manager ay sarili mong email. Ilagay ang email ng manager ng organisasyon o iwanang blangko.",managerInviteSaved:"Nagawa ang organisasyon. Ang imbitasyon ng manager para sa {email} ay naghihintay sa tab na Mga imbitasyon."},
    uk:{managerInviteSelf:"Пошта запрошення керівника — ваша власна. Введіть пошту керівника організації або залиште порожнім.",managerInviteSaved:"Організацію створено. Запрошення керівника для {email} очікує у вкладці «Запрошення»."}
  };

  /* ورژن 2.64: پیش‌نویس دعوتنامه (Davoud Dec 21: «قبل از ارسال
     باید فیلد ها پر شوند و منتظر ویرایش من و بعد ارسال باشند»). */
  var DRAFT_STR = {
    en:{draftInvites:"Invitation drafts",waitingAcceptance:"Waiting for acceptance",noDraftInvites:"No invitation drafts.",draftInviteNote:"This invitation has not been sent yet. Check and edit the fields, then tap Send.",editDraft:"Edit draft",cancelDraft:"Cancel draft",sendDraft:"Send invitation",draftSaved:"A draft invitation for {email} was created and has not been sent yet. Edit it in the Invitations tab, then tap Send.",draftCancelled:"Draft cancelled.",managerName:"Manager name (optional)",managerDraftNote:"The manager email only creates a draft invitation; nothing is sent. Then edit the name, email, role, organization and language in the Invitations tab and tap Send.",inviteLangDefaultNote:"The default language comes from this organization's invitation-template language. If none is saved for the organization, the current app language is used. You can change the language here before sending.",inviteesRegisteredNote:"Only people who have created an account appear here.",pendingSentNote:"Sent invitations that have not been registered or accepted yet.",draftSetup:"Invitation drafts need the one-time database update in supabase/invitation-drafts.sql. Run that file once in Supabase SQL Editor, then try again.",managerInviteSaved:"Organization created. A draft manager invitation for {email} is ready in the Invitations tab and has not been sent yet.",editPending:"Edit",pendingEditNote:"Editing a pending invitation. Save the changes; if the email changes, the invitation is emailed to the new address.",saveInviteEdit:"Save changes",inviteEdited:"Invitation changes saved.",inviteEditedEmailSent:"Invitation changes saved and emailed to {email}."},
    fa:{draftInvites:"پیش‌نویس دعوتنامه‌ها",waitingAcceptance:"در انتظار تایید",noDraftInvites:"پیش‌نویس دعوتنامه‌ای نیست.",draftInviteNote:"این دعوتنامه هنوز ارسال نشده است. فیلدها را بررسی و ویرایش کنید، بعد ارسال را بزنید.",editDraft:"ویرایش پیش‌نویس",cancelDraft:"لغو پیش‌نویس",sendDraft:"ارسال دعوتنامه",draftSaved:"پیش‌نویس دعوتنامه برای {email} ساخته شد و هنوز ارسال نشده است. در تب دعوت‌ها ویرایشش کنید و بعد ارسال را بزنید.",draftCancelled:"پیش‌نویس لغو شد.",managerName:"نام مدیر (اختیاری)",managerDraftNote:"ایمیل مدیر فقط پیش‌نویس دعوتنامه می‌سازد و چیزی ارسال نمی‌شود. بعد در تب دعوت‌ها نام، ایمیل، نقش، مجموعه و زبان را ویرایش کنید و ارسال را بزنید.",inviteLangDefaultNote:"زبان پیش‌فرض از زبان متن دعوت همین مجموعه می‌آید. اگر برای مجموعه زبانی ذخیره نشده باشد، زبان فعلی برنامه است. پیش از ارسال می‌توانید زبان را اینجا عوض کنید.",inviteesRegisteredNote:"فقط کسانی که حساب ساخته‌اند اینجا دیده می‌شوند.",pendingSentNote:"دعوتنامه‌های ارسال‌شده‌ای که هنوز ثبت‌نام یا پذیرش نشده‌اند.",draftSetup:"پیش‌نویس دعوتنامه به به‌روزرسانی یک‌باره‌ی دیتابیس در supabase/invitation-drafts.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.",managerInviteSaved:"مجموعه ساخته شد. پیش‌نویس دعوتنامه‌ی مدیر برای {email} در تب دعوت‌ها آماده است و هنوز ارسال نشده است.",editPending:"ویرایش",pendingEditNote:"در حال ویرایش دعوت در انتظار هستید. تغییرات را ذخیره کنید؛ اگر ایمیل عوض شود، دعوتنامه به ایمیل جدید ارسال می‌شود.",saveInviteEdit:"ذخیره تغییرات",inviteEdited:"تغییرات دعوتنامه ذخیره شد.",inviteEditedEmailSent:"تغییرات دعوتنامه ذخیره و به {email} ارسال شد."},
    tr:{draftInvites:"Davet taslakları",waitingAcceptance:"Kabul bekleniyor",noDraftInvites:"Davet taslağı yok.",draftInviteNote:"Bu davet henüz gönderilmedi. Alanları kontrol edip düzenleyin, sonra Gönder'e basın.",editDraft:"Taslağı düzenle",cancelDraft:"Taslağı iptal et",sendDraft:"Daveti gönder",draftSaved:"{email} için davet taslağı oluşturuldu ve henüz gönderilmedi. Davetler sekmesinde düzenleyip Gönder'e basın.",draftCancelled:"Taslak iptal edildi.",managerName:"Yönetici adı (isteğe bağlı)",managerDraftNote:"Yönetici e-postası yalnızca davet taslağı oluşturur; hiçbir şey gönderilmez. Sonra Davetler sekmesinde adı, e-postayı, rolü, kuruluşu ve dili düzenleyip Gönder'e basın.",inviteLangDefaultNote:"Varsayılan dil, bu kuruluşun davet metni dilinden gelir. Kuruluş için dil kaydedilmemişse geçerli uygulama dili kullanılır. Göndermeden önce dili burada değiştirebilirsiniz.",inviteesRegisteredNote:"Burada yalnızca hesap oluşturmuş kişiler görünür.",pendingSentNote:"Gönderilmiş ancak henüz kayıt veya kabul edilmemiş davetler.",draftSetup:"Davet taslakları, supabase/invitation-drafts.sql dosyasındaki tek seferlik veritabanı güncellemesini gerektirir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar deneyin.",managerInviteSaved:"Kuruluş oluşturuldu. {email} için yönetici davet taslağı Davetler sekmesinde hazır ve henüz gönderilmedi.",editPending:"Düzenle",pendingEditNote:"Bekleyen daveti düzenliyorsunuz. Değişiklikleri kaydedin; e-posta değişirse davet yeni adrese gönderilir.",saveInviteEdit:"Değişiklikleri kaydet",inviteEdited:"Davet değişiklikleri kaydedildi.",inviteEditedEmailSent:"Davet değişiklikleri kaydedildi ve {email} adresine gönderildi."},
    fr:{draftInvites:"Brouillons d’invitation",waitingAcceptance:"En attente d’acceptation",noDraftInvites:"Aucun brouillon d’invitation.",draftInviteNote:"Cette invitation n’a pas encore été envoyée. Vérifiez et modifiez les champs, puis touchez Envoyer.",editDraft:"Modifier le brouillon",cancelDraft:"Annuler le brouillon",sendDraft:"Envoyer l’invitation",draftSaved:"Un brouillon d’invitation pour {email} a été créé et n’a pas encore été envoyé. Modifiez-le dans l’onglet Invitations, puis touchez Envoyer.",draftCancelled:"Brouillon annulé.",managerName:"Nom du responsable (facultatif)",managerDraftNote:"L’e-mail du responsable crée seulement un brouillon; rien n’est envoyé. Modifiez ensuite le nom, l’e-mail, le rôle, l’organisation et la langue dans l’onglet Invitations, puis touchez Envoyer.",inviteLangDefaultNote:"La langue par défaut vient de la langue du modèle d’invitation de cette organisation. Si aucune n’est enregistrée, la langue actuelle de l’application est utilisée. Vous pouvez changer la langue ici avant l’envoi.",inviteesRegisteredNote:"Seules les personnes ayant créé un compte apparaissent ici.",pendingSentNote:"Invitations envoyées pas encore enregistrées ou acceptées.",draftSetup:"Les brouillons demandent la mise à jour unique de supabase/invitation-drafts.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis réessayez.",managerInviteSaved:"Organisation créée. Un brouillon d’invitation du responsable pour {email} est prêt dans l’onglet Invitations et n’a pas encore été envoyé.",editPending:"Modifier",pendingEditNote:"Modification d’une invitation en attente. Enregistrez les changements; si l’e-mail change, l’invitation est envoyée à la nouvelle adresse.",saveInviteEdit:"Enregistrer les changements",inviteEdited:"Changements de l’invitation enregistrés.",inviteEditedEmailSent:"Changements enregistrés et invitation envoyée à {email}."},
    az:{draftInvites:"Dəvət qaralamaları",waitingAcceptance:"Qəbul gözlənilir",noDraftInvites:"Dəvət qaralaması yoxdur.",draftInviteNote:"Bu dəvət hələ göndərilməyib. Sahələri yoxlayıb redaktə edin, sonra Göndər düyməsini basın.",editDraft:"Qaralamanı redaktə et",cancelDraft:"Qaralamanı ləğv et",sendDraft:"Dəvəti göndər",draftSaved:"{email} üçün dəvət qaralaması yaradıldı və hələ göndərilməyib. Dəvətlər bölməsində redaktə edib Göndər düyməsini basın.",draftCancelled:"Qaralama ləğv edildi.",managerName:"Rəhbərin adı (istəyə bağlı)",managerDraftNote:"Rəhbər e-poçtu yalnız dəvət qaralaması yaradır; heç nə göndərilmir. Sonra Dəvətlər bölməsində adı, e-poçtu, rolu, təşkilatı və dili redaktə edib Göndər düyməsini basın.",inviteLangDefaultNote:"Standart dil bu təşkilatın dəvət mətni dilindən gəlir. Təşkilat üçün dil saxlanmayıbsa, cari proqram dili istifadə olunur. Göndərməzdən əvvəl dili burada dəyişə bilərsiniz.",inviteesRegisteredNote:"Burada yalnız hesab yaratmış şəxslər görünür.",pendingSentNote:"Göndərilmiş, lakin hələ qeydiyyatdan keçməmiş və ya qəbul edilməmiş dəvətlər.",draftSetup:"Dəvət qaralamaları supabase/invitation-drafts.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən cəhd edin.",managerInviteSaved:"Təşkilat yaradıldı. {email} üçün rəhbər dəvət qaralaması Dəvətlər bölməsində hazırdır və hələ göndərilməyib.",editPending:"Redaktə et",pendingEditNote:"Gözləyən dəvəti redaktə edirsiniz. Dəyişiklikləri saxlayın; e-poçt dəyişsə, dəvət yeni ünvana göndərilir.",saveInviteEdit:"Dəyişiklikləri saxla",inviteEdited:"Dəvət dəyişiklikləri saxlanıldı.",inviteEditedEmailSent:"Dəvət dəyişiklikləri saxlanıldı və {email} ünvanına göndərildi."},
    es:{draftInvites:"Borradores de invitación",waitingAcceptance:"Esperando aceptación",noDraftInvites:"No hay borradores de invitación.",draftInviteNote:"Esta invitación aún no se ha enviado. Revise y edite los campos y luego toque Enviar.",editDraft:"Editar borrador",cancelDraft:"Cancelar borrador",sendDraft:"Enviar invitación",draftSaved:"Se creó un borrador de invitación para {email} y aún no se ha enviado. Edítelo en la pestaña Invitaciones y luego toque Enviar.",draftCancelled:"Borrador cancelado.",managerName:"Nombre del gerente (opcional)",managerDraftNote:"El correo del gerente solo crea un borrador; no se envía nada. Luego edite el nombre, correo, rol, organización e idioma en la pestaña Invitaciones y toque Enviar.",inviteLangDefaultNote:"El idioma predeterminado viene del idioma de la plantilla de invitación de esta organización. Si no hay ninguno guardado, se usa el idioma actual de la aplicación. Puede cambiar el idioma aquí antes de enviar.",inviteesRegisteredNote:"Aquí solo aparecen las personas que han creado una cuenta.",pendingSentNote:"Invitaciones enviadas que aún no se han registrado ni aceptado.",draftSetup:"Los borradores necesitan la actualización única de supabase/invitation-drafts.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a intentarlo.",managerInviteSaved:"Organización creada. Un borrador de invitación de gerente para {email} está listo en la pestaña Invitaciones y aún no se ha enviado.",editPending:"Editar",pendingEditNote:"Editando una invitación pendiente. Guarde los cambios; si cambia el correo, la invitación se enviará a la nueva dirección.",saveInviteEdit:"Guardar cambios",inviteEdited:"Cambios de la invitación guardados.",inviteEditedEmailSent:"Cambios guardados e invitación enviada a {email}."},
    ru:{draftInvites:"Черновики приглашений",waitingAcceptance:"Ожидает принятия",noDraftInvites:"Черновиков приглашений нет.",draftInviteNote:"Это приглашение ещё не отправлено. Проверьте и измените поля, затем нажмите «Отправить».",editDraft:"Изменить черновик",cancelDraft:"Отменить черновик",sendDraft:"Отправить приглашение",draftSaved:"Черновик приглашения для {email} создан и ещё не отправлен. Измените его во вкладке «Приглашения», затем нажмите «Отправить».",draftCancelled:"Черновик отменён.",managerName:"Имя руководителя (необязательно)",managerDraftNote:"Почта руководителя создаёт только черновик; ничего не отправляется. Затем измените имя, почту, роль, организацию и язык во вкладке «Приглашения» и нажмите «Отправить».",inviteLangDefaultNote:"Язык по умолчанию берётся из языка шаблона приглашения этой организации. Если язык не сохранён, используется текущий язык приложения. Перед отправкой язык можно изменить здесь.",inviteesRegisteredNote:"Здесь видны только люди, создавшие учётную запись.",pendingSentNote:"Отправленные приглашения, ещё не зарегистрированные и не принятые.",draftSetup:"Черновикам нужно разовое обновление базы из supabase/invitation-drafts.sql. Выполните файл один раз в Supabase SQL Editor и попробуйте снова.",managerInviteSaved:"Организация создана. Черновик приглашения руководителя для {email} готов во вкладке «Приглашения» и ещё не отправлен.",editPending:"Изменить",pendingEditNote:"Редактирование ожидающего приглашения. Сохраните изменения; если адрес изменится, приглашение будет отправлено на новый адрес.",saveInviteEdit:"Сохранить изменения",inviteEdited:"Изменения приглашения сохранены.",inviteEditedEmailSent:"Изменения сохранены, приглашение отправлено на {email}."},
    ar:{draftInvites:"مسودات الدعوات",waitingAcceptance:"بانتظار القبول",noDraftInvites:"لا توجد مسودات دعوات.",draftInviteNote:"لم ترسل هذه الدعوة بعد. راجع الحقول وعدلها ثم اضغط إرسال.",editDraft:"تعديل المسودة",cancelDraft:"إلغاء المسودة",sendDraft:"إرسال الدعوة",draftSaved:"تم إنشاء مسودة دعوة إلى {email} ولم ترسل بعد. عدلها في تبويب الدعوات ثم اضغط إرسال.",draftCancelled:"تم إلغاء المسودة.",managerName:"اسم المدير (اختياري)",managerDraftNote:"بريد المدير ينشئ مسودة دعوة فقط ولا يرسل شيئا. بعد ذلك عدل الاسم والبريد والدور والمنظمة واللغة في تبويب الدعوات واضغط إرسال.",inviteLangDefaultNote:"اللغة الافتراضية تأتي من لغة قالب دعوة هذه المنظمة. إذا لم تحفظ لغة للمنظمة، تستخدم لغة التطبيق الحالية. يمكنك تغيير اللغة هنا قبل الإرسال.",inviteesRegisteredNote:"يظهر هنا فقط من أنشأوا حسابا.",pendingSentNote:"الدعوات المرسلة التي لم تسجل أو تقبل بعد.",draftSetup:"تحتاج المسودات إلى تحديث قاعدة البيانات لمرة واحدة في supabase/invitation-drafts.sql. شغل الملف مرة في Supabase SQL Editor ثم حاول مجددا.",managerInviteSaved:"تم إنشاء المنظمة. مسودة دعوة المدير إلى {email} جاهزة في تبويب الدعوات ولم ترسل بعد.",editPending:"تعديل",pendingEditNote:"أنت تعدل دعوة قيد الانتظار. احفظ التغييرات؛ إذا تغير البريد، سترسل الدعوة إلى العنوان الجديد.",saveInviteEdit:"حفظ التغييرات",inviteEdited:"تم حفظ تغييرات الدعوة.",inviteEditedEmailSent:"تم حفظ التغييرات وإرسال الدعوة إلى {email}."},
    pa:{draftInvites:"ਸੱਦਾ ਡਰਾਫਟ",waitingAcceptance:"ਸਵੀਕਾਰ ਦੀ ਉਡੀਕ",noDraftInvites:"ਕੋਈ ਸੱਦਾ ਡਰਾਫਟ ਨਹੀਂ।",draftInviteNote:"ਇਹ ਸੱਦਾ ਹਾਲੇ ਭੇਜਿਆ ਨਹੀਂ ਗਿਆ। ਖੇਤਰ ਜਾਂਚੋ ਅਤੇ ਬਦਲੋ, ਫਿਰ ਭੇਜੋ ਦਬਾਓ।",editDraft:"ਡਰਾਫਟ ਬਦਲੋ",cancelDraft:"ਡਰਾਫਟ ਰੱਦ ਕਰੋ",sendDraft:"ਸੱਦਾ ਭੇਜੋ",draftSaved:"{email} ਲਈ ਸੱਦਾ ਡਰਾਫਟ ਬਣ ਗਿਆ ਹੈ ਅਤੇ ਹਾਲੇ ਭੇਜਿਆ ਨਹੀਂ ਗਿਆ। ਸੱਦਿਆਂ ਵਾਲੇ ਟੈਬ ਵਿੱਚ ਬਦਲ ਕੇ ਭੇਜੋ ਦਬਾਓ।",draftCancelled:"ਡਰਾਫਟ ਰੱਦ ਹੋ ਗਿਆ।",managerName:"ਮੈਨੇਜਰ ਦਾ ਨਾਂ (ਵਿਕਲਪਿਕ)",managerDraftNote:"ਮੈਨੇਜਰ ਈਮੇਲ ਸਿਰਫ਼ ਸੱਦਾ ਡਰਾਫਟ ਬਣਾਉਂਦੀ ਹੈ; ਕੁਝ ਭੇਜਿਆ ਨਹੀਂ ਜਾਂਦਾ। ਫਿਰ ਸੱਦਿਆਂ ਵਾਲੇ ਟੈਬ ਵਿੱਚ ਨਾਂ, ਈਮੇਲ, ਰੋਲ, ਸੰਸਥਾ ਅਤੇ ਭਾਸ਼ਾ ਬਦਲ ਕੇ ਭੇਜੋ ਦਬਾਓ।",inviteLangDefaultNote:"ਮੂਲ ਭਾਸ਼ਾ ਇਸ ਸੰਸਥਾ ਦੇ ਸੱਦਾ ਟੈਂਪਲੇਟ ਦੀ ਭਾਸ਼ਾ ਤੋਂ ਆਉਂਦੀ ਹੈ। ਜੇ ਸੰਸਥਾ ਲਈ ਭਾਸ਼ਾ ਸੰਭਾਲੀ ਨਹੀਂ, ਮੌਜੂਦਾ ਐਪ ਭਾਸ਼ਾ ਵਰਤੀ ਜਾਂਦੀ ਹੈ। ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਭਾਸ਼ਾ ਇੱਥੇ ਬਦਲ ਸਕਦੇ ਹੋ।",inviteesRegisteredNote:"ਇੱਥੇ ਸਿਰਫ਼ ਖਾਤਾ ਬਣਾਉਣ ਵਾਲੇ ਲੋਕ ਦਿਖਦੇ ਹਨ।",pendingSentNote:"ਭੇਜੇ ਸੱਦੇ ਜੋ ਹਾਲੇ ਰਜਿਸਟਰ ਜਾਂ ਸਵੀਕਾਰ ਨਹੀਂ ਹੋਏ।",draftSetup:"ਡਰਾਫਟਾਂ ਲਈ supabase/invitation-drafts.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",managerInviteSaved:"ਸੰਸਥਾ ਬਣ ਗਈ। {email} ਲਈ ਮੈਨੇਜਰ ਸੱਦਾ ਡਰਾਫਟ ਸੱਦਿਆਂ ਵਾਲੇ ਟੈਬ ਵਿੱਚ ਤਿਆਰ ਹੈ ਅਤੇ ਹਾਲੇ ਭੇਜਿਆ ਨਹੀਂ ਗਿਆ।",editPending:"ਬਦਲੋ",pendingEditNote:"ਉਡੀਕ ਵਾਲਾ ਸੱਦਾ ਬਦਲ ਰਹੇ ਹੋ। ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੋ; ਜੇ ਈਮੇਲ ਬਦਲੇ, ਸੱਦਾ ਨਵੇਂ ਪਤੇ ਉੱਤੇ ਭੇਜਿਆ ਜਾਵੇਗਾ।",saveInviteEdit:"ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੋ",inviteEdited:"ਸੱਦੇ ਦੀਆਂ ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ।",inviteEditedEmailSent:"ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ ਅਤੇ ਸੱਦਾ {email} ਉੱਤੇ ਭੇਜਿਆ ਗਿਆ।"},
    hi:{draftInvites:"निमंत्रण ड्राफ्ट",waitingAcceptance:"स्वीकृति की प्रतीक्षा",noDraftInvites:"कोई निमंत्रण ड्राफ्ट नहीं।",draftInviteNote:"यह निमंत्रण अभी भेजा नहीं गया है। फ़ील्ड जांचें और बदलें, फिर भेजें दबाएं।",editDraft:"ड्राफ्ट बदलें",cancelDraft:"ड्राफ्ट रद्द करें",sendDraft:"निमंत्रण भेजें",draftSaved:"{email} के लिए निमंत्रण ड्राफ्ट बन गया है और अभी भेजा नहीं गया है। निमंत्रण टैब में बदलकर भेजें दबाएं।",draftCancelled:"ड्राफ्ट रद्द हो गया।",managerName:"प्रबंधक का नाम (वैकल्पिक)",managerDraftNote:"प्रबंधक ईमेल केवल निमंत्रण ड्राफ्ट बनाता है; कुछ भेजा नहीं जाता। फिर निमंत्रण टैब में नाम, ईमेल, भूमिका, संगठन और भाषा बदलकर भेजें दबाएं।",inviteLangDefaultNote:"डिफ़ॉल्ट भाषा इस संगठन के निमंत्रण टेम्पलेट की भाषा से आती है। यदि संगठन के लिए भाषा सहेजी नहीं है, वर्तमान ऐप भाषा उपयोग होती है। भेजने से पहले भाषा यहां बदल सकते हैं।",inviteesRegisteredNote:"यहां केवल खाता बनाने वाले लोग दिखते हैं।",pendingSentNote:"भेजे गए निमंत्रण जो अभी पंजीकृत या स्वीकृत नहीं हुए।",draftSetup:"ड्राफ्ट के लिए supabase/invitation-drafts.sql में एक बार का डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाकर फिर प्रयास करें।",managerInviteSaved:"संगठन बन गया। {email} के लिए प्रबंधक निमंत्रण ड्राफ्ट निमंत्रण टैब में तैयार है और अभी भेजा नहीं गया है।",editPending:"बदलें",pendingEditNote:"लंबित निमंत्रण बदल रहे हैं। बदलाव सहेजें; ईमेल बदले तो निमंत्रण नए पते पर भेजा जाएगा।",saveInviteEdit:"बदलाव सहेजें",inviteEdited:"निमंत्रण के बदलाव सहेजे गए।",inviteEditedEmailSent:"बदलाव सहेजे गए और निमंत्रण {email} पर भेजा गया।"},
    zh:{draftInvites:"邀请草稿",waitingAcceptance:"等待接受",noDraftInvites:"没有邀请草稿。",draftInviteNote:"此邀请尚未发送。请检查并修改字段，然后点发送。",editDraft:"编辑草稿",cancelDraft:"取消草稿",sendDraft:"发送邀请",draftSaved:"已为 {email} 创建邀请草稿，尚未发送。请在“邀请”标签中编辑，然后点发送。",draftCancelled:"草稿已取消。",managerName:"经理姓名（可选）",managerDraftNote:"经理邮箱只会创建邀请草稿，不会发送任何内容。然后在“邀请”标签中修改姓名、邮箱、角色、组织和语言，再点发送。",inviteLangDefaultNote:"默认语言来自此组织的邀请模板语言。如果组织未保存语言，使用当前应用语言。发送前可在此更改语言。",inviteesRegisteredNote:"这里只显示已创建账户的人。",pendingSentNote:"已发送但尚未注册或接受的邀请。",draftSetup:"草稿需要 supabase/invitation-drafts.sql 中的一次性数据库更新。请在 Supabase SQL Editor 中运行一次，然后重试。",managerInviteSaved:"组织已创建。{email} 的经理邀请草稿已在“邀请”标签中准备好，尚未发送。",editPending:"编辑",pendingEditNote:"正在编辑待处理邀请。保存更改；如果邮箱改变，邀请会发送到新地址。",saveInviteEdit:"保存更改",inviteEdited:"邀请更改已保存。",inviteEditedEmailSent:"更改已保存，邀请已发送到 {email}。"},
    it:{draftInvites:"Bozze di invito",waitingAcceptance:"In attesa di accettazione",noDraftInvites:"Nessuna bozza di invito.",draftInviteNote:"Questo invito non è ancora stato inviato. Controlla e modifica i campi, poi tocca Invia.",editDraft:"Modifica bozza",cancelDraft:"Annulla bozza",sendDraft:"Invia invito",draftSaved:"È stata creata una bozza di invito per {email} e non è ancora stata inviata. Modificala nella scheda Inviti, poi tocca Invia.",draftCancelled:"Bozza annullata.",managerName:"Nome del responsabile (facoltativo)",managerDraftNote:"L’e-mail del responsabile crea solo una bozza; non viene inviato nulla. Poi modifica nome, e-mail, ruolo, organizzazione e lingua nella scheda Inviti e tocca Invia.",inviteLangDefaultNote:"La lingua predefinita viene dalla lingua del modello di invito di questa organizzazione. Se non è salvata, si usa la lingua attuale dell’app. Puoi cambiare lingua qui prima dell’invio.",inviteesRegisteredNote:"Qui compaiono solo le persone che hanno creato un account.",pendingSentNote:"Inviti inviati non ancora registrati o accettati.",draftSetup:"Le bozze richiedono l’aggiornamento unico di supabase/invitation-drafts.sql. Esegui il file una volta in Supabase SQL Editor, poi riprova.",managerInviteSaved:"Organizzazione creata. Una bozza di invito del responsabile per {email} è pronta nella scheda Inviti e non è ancora stata inviata.",editPending:"Modifica",pendingEditNote:"Modifica di un invito in attesa. Salva le modifiche; se l’e-mail cambia, l’invito viene inviato al nuovo indirizzo.",saveInviteEdit:"Salva modifiche",inviteEdited:"Modifiche all’invito salvate.",inviteEditedEmailSent:"Modifiche salvate e invito inviato a {email}."},
    tl:{draftInvites:"Mga draft ng imbitasyon",waitingAcceptance:"Naghihintay ng pagtanggap",noDraftInvites:"Walang draft ng imbitasyon.",draftInviteNote:"Hindi pa naipapadala ang imbitasyong ito. Suriin at i-edit ang mga field, tapos pindutin ang Ipadala.",editDraft:"I-edit ang draft",cancelDraft:"Kanselahin ang draft",sendDraft:"Ipadala ang imbitasyon",draftSaved:"Ginawa ang draft ng imbitasyon para sa {email} at hindi pa naipapadala. I-edit ito sa tab na Mga imbitasyon, tapos pindutin ang Ipadala.",draftCancelled:"Kinansela ang draft.",managerName:"Pangalan ng manager (opsyonal)",managerDraftNote:"Gumagawa lang ng draft ang email ng manager; walang ipinapadala. Pagkatapos i-edit ang pangalan, email, role, organisasyon at wika sa tab na Mga imbitasyon at pindutin ang Ipadala.",inviteLangDefaultNote:"Ang default na wika ay mula sa wika ng template ng imbitasyon ng organisasyong ito. Kung walang naka-save, kasalukuyang wika ng app ang ginagamit. Maaari mong baguhin ang wika dito bago ipadala.",inviteesRegisteredNote:"Mga taong gumawa ng account lang ang lumalabas dito.",pendingSentNote:"Mga naipadalang imbitasyon na hindi pa narehistro o natanggap.",draftSetup:"Kailangan ng draft ang isang beses na database update sa supabase/invitation-drafts.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos subukan ulit.",managerInviteSaved:"Nagawa ang organisasyon. Handa na sa tab na Mga imbitasyon ang draft ng imbitasyon ng manager para sa {email} at hindi pa naipapadala.",editPending:"I-edit",pendingEditNote:"Ine-edit ang nakabinbing imbitasyon. I-save ang mga pagbabago; kung magbago ang email, ipapadala ang imbitasyon sa bagong address.",saveInviteEdit:"I-save ang mga pagbabago",inviteEdited:"Na-save ang mga pagbabago sa imbitasyon.",inviteEditedEmailSent:"Na-save ang mga pagbabago at naipadala ang imbitasyon sa {email}."},
    uk:{draftInvites:"Чернетки запрошень",waitingAcceptance:"Очікує прийняття",noDraftInvites:"Чернеток запрошень немає.",draftInviteNote:"Це запрошення ще не надіслано. Перевірте й змініть поля, потім натисніть «Надіслати».",editDraft:"Змінити чернетку",cancelDraft:"Скасувати чернетку",sendDraft:"Надіслати запрошення",draftSaved:"Чернетку запрошення для {email} створено, її ще не надіслано. Змініть її у вкладці «Запрошення», потім натисніть «Надіслати».",draftCancelled:"Чернетку скасовано.",managerName:"Ім’я керівника (необов’язково)",managerDraftNote:"Пошта керівника створює лише чернетку; нічого не надсилається. Потім змініть ім’я, пошту, роль, організацію й мову у вкладці «Запрошення» та натисніть «Надіслати».",inviteLangDefaultNote:"Мова за замовчуванням береться з мови шаблону запрошення цієї організації. Якщо мову не збережено, використовується поточна мова програми. Перед надсиланням мову можна змінити тут.",inviteesRegisteredNote:"Тут видно лише людей, які створили обліковий запис.",pendingSentNote:"Надіслані запрошення, ще не зареєстровані й не прийняті.",draftSetup:"Чернеткам потрібне разове оновлення бази з supabase/invitation-drafts.sql. Виконайте файл один раз у Supabase SQL Editor і спробуйте знову.",managerInviteSaved:"Організацію створено. Чернетка запрошення керівника для {email} готова у вкладці «Запрошення» й ще не надіслана.",editPending:"Змінити",pendingEditNote:"Редагування запрошення в очікуванні. Збережіть зміни; якщо адреса зміниться, запрошення буде надіслано на нову адресу.",saveInviteEdit:"Зберегти зміни",inviteEdited:"Зміни запрошення збережено.",inviteEditedEmailSent:"Зміни збережено, запрошення надіслано на {email}."}
  };
  /* ورژن 2.45: members/invitees search, filters, counts, show more. */
  var MEMBER_SEARCH_STR = {
    en:{memberSearch:"Search by name or email",filterRole:"All roles",filterBranch:"All departments",filterInviter:"All inviters",showMore:"Show more",memberCount:"{shown} of {total}",noMemberMatch:"No one matches this search."},
    fa:{memberSearch:"جستجو با نام یا ایمیل",filterRole:"همه نقش‌ها",filterBranch:"همه بخش‌ها",filterInviter:"همه دعوت‌کننده‌ها",showMore:"نمایش بیشتر",memberCount:"{shown} از {total}",noMemberMatch:"کسی با این جستجو پیدا نشد."},
    tr:{memberSearch:"Ad veya e-posta ile ara",filterRole:"Tüm roller",filterBranch:"Tüm bölümler",filterInviter:"Tüm davet edenler",showMore:"Daha fazla göster",memberCount:"{total} kişiden {shown}",noMemberMatch:"Bu aramaya uyan kimse yok."},
    fr:{memberSearch:"Rechercher par nom ou courriel",filterRole:"Tous les rôles",filterBranch:"Tous les départements",filterInviter:"Tous les inviteurs",showMore:"Afficher plus",memberCount:"{shown} sur {total}",noMemberMatch:"Personne ne correspond à cette recherche."},
    az:{memberSearch:"Ad və ya e-poçtla axtar",filterRole:"Bütün rollar",filterBranch:"Bütün bölmələr",filterInviter:"Bütün dəvət edənlər",showMore:"Daha çox göstər",memberCount:"{total} nəfərdən {shown}",noMemberMatch:"Bu axtarışa uyğun heç kim yoxdur."},
    es:{memberSearch:"Buscar por nombre o correo",filterRole:"Todos los roles",filterBranch:"Todos los departamentos",filterInviter:"Todos los invitantes",showMore:"Mostrar más",memberCount:"{shown} de {total}",noMemberMatch:"Nadie coincide con esta búsqueda."},
    ru:{memberSearch:"Поиск по имени или почте",filterRole:"Все роли",filterBranch:"Все отделы",filterInviter:"Все пригласившие",showMore:"Показать ещё",memberCount:"{shown} из {total}",noMemberMatch:"Никто не подходит под этот поиск."},
    ar:{memberSearch:"البحث بالاسم أو البريد",filterRole:"كل الأدوار",filterBranch:"كل الأقسام",filterInviter:"كل الداعين",showMore:"عرض المزيد",memberCount:"{shown} من {total}",noMemberMatch:"لا أحد يطابق هذا البحث."},
    pa:{memberSearch:"ਨਾਂ ਜਾਂ ਈਮੇਲ ਨਾਲ ਖੋਜੋ",filterRole:"ਸਾਰੇ ਰੋਲ",filterBranch:"ਸਾਰੇ ਵਿਭਾਗ",filterInviter:"ਸਾਰੇ ਸੱਦਾ ਦੇਣ ਵਾਲੇ",showMore:"ਹੋਰ ਵੇਖੋ",memberCount:"{total} ਵਿੱਚੋਂ {shown}",noMemberMatch:"ਇਸ ਖੋਜ ਨਾਲ ਕੋਈ ਨਹੀਂ ਮਿਲਿਆ।"},
    hi:{memberSearch:"नाम या ईमेल से खोजें",filterRole:"सभी भूमिकाएँ",filterBranch:"सभी विभाग",filterInviter:"सभी आमंत्रित करने वाले",showMore:"और दिखाएँ",memberCount:"{total} में से {shown}",noMemberMatch:"इस खोज से कोई नहीं मिला।"},
    zh:{memberSearch:"按姓名或邮箱搜索",filterRole:"全部角色",filterBranch:"全部部门",filterInviter:"全部邀请人",showMore:"显示更多",memberCount:"{shown} / {total}",noMemberMatch:"没有符合此搜索的人。"},
    it:{memberSearch:"Cerca per nome o e-mail",filterRole:"Tutti i ruoli",filterBranch:"Tutti i reparti",filterInviter:"Tutti gli invitanti",showMore:"Mostra altro",memberCount:"{shown} di {total}",noMemberMatch:"Nessuno corrisponde a questa ricerca."},
    tl:{memberSearch:"Maghanap ayon sa pangalan o email",filterRole:"Lahat ng role",filterBranch:"Lahat ng departamento",filterInviter:"Lahat ng nag-imbita",showMore:"Magpakita pa",memberCount:"{shown} sa {total}",noMemberMatch:"Walang tumutugma sa paghahanap na ito."},
    uk:{memberSearch:"Пошук за ім'ям або поштою",filterRole:"Усі ролі",filterBranch:"Усі відділи",filterInviter:"Усі, хто запросив",showMore:"Показати ще",memberCount:"{shown} з {total}",noMemberMatch:"Ніхто не відповідає цьому пошуку."}
  };
  /* ورژن 2.45: blocked/deleted while signed in -> sign out of portal. */
  var DELETED_STR = {
    en:{deletedLoginMsg:"Your account was deleted. You have been signed out. Please contact the program manager."},
    fa:{deletedLoginMsg:"حساب شما حذف شده است و از پرتال خارج شدید. با مدیر برنامه تماس بگیرید."},
    tr:{deletedLoginMsg:"Hesabınız silindi. Portaldan çıkışınız yapıldı. Lütfen program yöneticisiyle iletişime geçin."},
    fr:{deletedLoginMsg:"Votre compte a été supprimé. Vous avez été déconnecté. Contactez le responsable du programme."},
    az:{deletedLoginMsg:"Hesabınız silindi. Portaldan çıxarıldınız. Proqram meneceri ilə əlaqə saxlayın."},
    es:{deletedLoginMsg:"Su cuenta fue eliminada. Se cerró su sesión. Contacte al administrador del programa."},
    ru:{deletedLoginMsg:"Ваш аккаунт удалён. Вы вышли из портала. Свяжитесь с менеджером программы."},
    ar:{deletedLoginMsg:"تم حذف حسابك وتم تسجيل خروجك من البوابة. تواصل مع مدير البرنامج."},
    pa:{deletedLoginMsg:"ਤੁਹਾਡਾ ਖਾਤਾ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ ਹੈ ਅਤੇ ਤੁਹਾਨੂੰ ਪੋਰਟਲ ਤੋਂ ਬਾਹਰ ਕਰ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਪ੍ਰੋਗਰਾਮ ਮੈਨੇਜਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।"},
    hi:{deletedLoginMsg:"आपका खाता हटा दिया गया है और आपको पोर्टल से बाहर कर दिया गया है। कार्यक्रम प्रबंधक से संपर्क करें।"},
    zh:{deletedLoginMsg:"您的帐户已被删除，您已退出门户。请联系程序管理员。"},
    it:{deletedLoginMsg:"Il tuo account è stato eliminato e sei stato disconnesso dal portale. Contatta il responsabile del programma."},
    tl:{deletedLoginMsg:"Na-delete ang account mo at na-sign out ka sa portal. Makipag-ugnayan sa program manager."},
    uk:{deletedLoginMsg:"Ваш акаунт видалено, вас вийшло з порталу. Зв'яжіться з менеджером програми."}
  };
  /* ورژن 2.49: first run on a fresh app: registration opens first
     and the first registered user becomes program manager. */
  var FIRST_RUN_STR = {
    en:{firstRunNote:"This program has no user yet. Register first; you will become the program manager."},
    fa:{firstRunNote:"این برنامه هنوز کاربری ندارد. اول ثبت‌نام کنید؛ شما مدیر برنامه می‌شوید."},
    tr:{firstRunNote:"Bu programın henüz kullanıcısı yok. Önce kayıt olun; program yöneticisi olacaksınız."},
    fr:{firstRunNote:"Ce programme n’a encore aucun utilisateur. Inscrivez-vous d’abord ; vous deviendrez responsable du programme."},
    az:{firstRunNote:"Bu proqramın hələ istifadəçisi yoxdur. Əvvəl qeydiyyatdan keçin; proqram meneceri olacaqsınız."},
    es:{firstRunNote:"Este programa aún no tiene usuarios. Regístrese primero; será el administrador del programa."},
    ru:{firstRunNote:"У этой программы пока нет пользователей. Сначала зарегистрируйтесь; вы станете менеджером программы."},
    ar:{firstRunNote:"هذا البرنامج ليس له مستخدم بعد. سجل أولا؛ وستصبح مدير البرنامج."},
    pa:{firstRunNote:"ਇਸ ਪ੍ਰੋਗਰਾਮ ਦਾ ਹਾਲੇ ਕੋਈ ਵਰਤੋਂਕਾਰ ਨਹੀਂ ਹੈ। ਪਹਿਲਾਂ ਰਜਿਸਟਰ ਕਰੋ; ਤੁਸੀਂ ਪ੍ਰੋਗਰਾਮ ਮੈਨੇਜਰ ਬਣੋਗੇ।"},
    hi:{firstRunNote:"इस प्रोग्राम का अभी कोई उपयोगकर्ता नहीं है। पहले पंजीकरण करें; आप प्रोग्राम प्रबंधक बनेंगे।"},
    zh:{firstRunNote:"此程序尚无用户。请先注册；您将成为程序管理员。"},
    it:{firstRunNote:"Questo programma non ha ancora utenti. Registrati prima; diventerai responsabile del programma."},
    tl:{firstRunNote:"Wala pang user ang program na ito. Magrehistro muna; ikaw ang magiging program manager."},
    uk:{firstRunNote:"Ця програма ще не має користувачів. Спочатку зареєструйтеся; ви станете менеджером програми."}
  };
  var INVITEE_ALL_STR = {
    en:{inviteePending:"Pending",inviteeNoOrg:"No organization now",inviteeAllNote:"People you invited to the selected organization.",inviteeLoadRetry:"Your invitees could not be loaded. Please try again.",inviteeRetry:"Try again"},
    fa:{inviteePending:"در انتظار",inviteeNoOrg:"فعلاً مجموعه‌ای ندارد",inviteeAllNote:"کسانی که به همین مجموعه‌ی انتخاب‌شده دعوت کرده‌اید.",inviteeLoadRetry:"دعوت‌شده‌های شما بارگذاری نشدند. لطفا دوباره تلاش کنید.",inviteeRetry:"تلاش دوباره"},
    tr:{inviteePending:"Bekliyor",inviteeNoOrg:"Şu anda kuruluşu yok",inviteeAllNote:"Seçili kuruluşa davet ettiğiniz kişiler.",inviteeLoadRetry:"Davetlileriniz yüklenemedi. Lütfen tekrar deneyin.",inviteeRetry:"Tekrar dene"},
    fr:{inviteeLoadRetry:"Vos invités n’ont pas pu être chargés. Veuillez réessayer.",inviteeRetry:"Réessayer"},
    az:{inviteeLoadRetry:"Dəvət etdikləriniz yüklənmədi. Yenidən cəhd edin.",inviteeRetry:"Yenidən cəhd et"},
    es:{inviteeLoadRetry:"No se pudieron cargar sus invitados. Inténtelo de nuevo.",inviteeRetry:"Intentar de nuevo"},
    ru:{inviteeLoadRetry:"Не удалось загрузить ваших приглашённых. Попробуйте ещё раз.",inviteeRetry:"Попробовать ещё раз"},
    ar:{inviteeLoadRetry:"تعذر تحميل المدعوين. حاول مرة أخرى.",inviteeRetry:"حاول مرة أخرى"},
    pa:{inviteeLoadRetry:"ਤੁਹਾਡੇ ਸੱਦੇ ਹੋਏ ਲੋਕ ਲੋਡ ਨਹੀਂ ਹੋਏ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",inviteeRetry:"ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ"},
    hi:{inviteeLoadRetry:"आपके आमंत्रित लोग लोड नहीं हुए। फिर प्रयास करें।",inviteeRetry:"फिर प्रयास करें"},
    zh:{inviteeLoadRetry:"无法加载您邀请的人。请重试。",inviteeRetry:"重试"},
    it:{inviteeLoadRetry:"Impossibile caricare i tuoi invitati. Riprova.",inviteeRetry:"Riprova"},
    tl:{inviteeLoadRetry:"Hindi ma-load ang mga inimbitahan mo. Subukan ulit.",inviteeRetry:"Subukan ulit"},
    uk:{inviteeLoadRetry:"Не вдалося завантажити ваших запрошених. Спробуйте ще раз.",inviteeRetry:"Спробувати ще раз"}
  };
  /* ورژن 2.47: مدیر برنامه در همه‌ی مجموعه‌ها فقط مدیر برنامه است
     (Davoud Dec 20: «فعلا نقشم در همه آنها مدیر برنامه است»).
     نقش در این مجموعه برای او نمایش داده نمی‌شود. */
  function lang() { return document.documentElement.lang || "en"; }
  /* ورژن 2.50: محدوده بخش چک‌لیست چندانتخابی است (Davoud Dec 20:
     «امکان انتخاب داشته باشد مانند چک کومبو باکس یا چک لیست،
     اون اختیاری رو هم از عنوان حذف کن»). */
  var BRANCH_SCOPE_STR = {
    en:{branchPickOne:"Tick at least one department.",branchScopeSetup:"Saving several departments needs the one-time database update in supabase/branch-scope.sql. Run that file once in Supabase SQL Editor, then save again."},
    fa:{branchPickOne:"دست‌کم یک بخش را تیک بزنید.",branchScopeSetup:"ذخیره‌ی چند بخش به به‌روزرسانی یک‌باره‌ی دیتابیس در supabase/branch-scope.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید."},
    tr:{branchPickOne:"En az bir bölüm işaretleyin.",branchScopeSetup:"Birden çok bölüm kaydetmek, supabase/branch-scope.sql dosyasındaki tek seferlik veritabanı güncellemesini gerektirir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp yeniden kaydedin."},
    fr:{branchPickOne:"Cochez au moins un département.",branchScopeSetup:"Enregistrer plusieurs départements demande la mise à jour unique de la base dans supabase/branch-scope.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez de nouveau."},
    az:{branchPickOne:"Ən azı bir bölmə işarələyin.",branchScopeSetup:"Bir neçə bölmə saxlamaq supabase/branch-scope.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən saxlayın."},
    es:{branchPickOne:"Marque al menos un departamento.",branchScopeSetup:"Guardar varios departamentos necesita la actualización única de la base de datos en supabase/branch-scope.sql. Ejecute ese archivo una vez en Supabase SQL Editor y guarde de nuevo."},
    ru:{branchPickOne:"Отметьте хотя бы один отдел.",branchScopeSetup:"Сохранение нескольких отделов требует разового обновления базы данных из supabase/branch-scope.sql. Выполните этот файл один раз в Supabase SQL Editor и сохраните снова."},
    ar:{branchPickOne:"ضع علامة على قسم واحد على الأقل.",branchScopeSetup:"حفظ عدة أقسام يحتاج إلى تحديث قاعدة البيانات لمرة واحدة في supabase/branch-scope.sql. شغل هذا الملف مرة واحدة في Supabase SQL Editor ثم احفظ من جديد."},
    pa:{branchPickOne:"ਘੱਟੋ-ਘੱਟ ਇੱਕ ਵਿਭਾਗ ਚੁਣੋ।",branchScopeSetup:"ਕਈ ਵਿਭਾਗ ਸੰਭਾਲਣ ਲਈ supabase/branch-scope.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਉਹ ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਸੰਭਾਲੋ।"},
    hi:{branchPickOne:"कम से कम एक विभाग टिक करें।",branchScopeSetup:"कई विभाग सहेजने के लिए supabase/branch-scope.sql में एक बार का डेटाबेस अपडेट चाहिए। वह फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर सहेजें।"},
    zh:{branchPickOne:"请至少勾选一个部门。",branchScopeSetup:"保存多个部门需要 supabase/branch-scope.sql 中的一次性数据库更新。请在 Supabase SQL Editor 中运行该文件一次，然后重新保存。"},
    it:{branchPickOne:"Seleziona almeno un reparto.",branchScopeSetup:"Salvare più reparti richiede l’aggiornamento unico del database in supabase/branch-scope.sql. Esegui quel file una volta in Supabase SQL Editor, poi salva di nuovo."},
    tl:{branchPickOne:"Lagyan ng tsek ang kahit isang departamento.",branchScopeSetup:"Ang pag-save ng ilang departamento ay nangangailangan ng isang beses na database update sa supabase/branch-scope.sql. Patakbuhin ang file na iyon nang isang beses sa Supabase SQL Editor, tapos i-save ulit."},
    uk:{branchPickOne:"Позначте хоча б один відділ.",branchScopeSetup:"Збереження кількох відділів потребує разового оновлення бази даних із supabase/branch-scope.sql. Виконайте цей файл один раз у Supabase SQL Editor і збережіть знову."}
  };
  var SETTINGS_STR={
    en:{settingsSetup:"Saving your personal settings needs the one-time database update in supabase/per-user-settings.sql and supabase/invite-roles-govern.sql. Run those files once in Supabase SQL Editor, then save again."},
    fa:{settingsSetup:"ذخیره تنظیمات شخصی شما به به‌روزرسانی یک‌باره دیتابیس در supabase/per-user-settings.sql و supabase/invite-roles-govern.sql نیاز دارد. آن فایل‌ها را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید."},
    tr:{settingsSetup:"Kişisel ayarlarınızı kaydetmek için supabase/per-user-settings.sql ve supabase/invite-roles-govern.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar kaydedin."}
  };
  /* ورژن 2.55: مجموعه‌ها برای مدیر برنامه (Davoud Dec 20:
     «مجموعه ها را نشان دهد و حذف ویرایش و بلاک داشته باشد»). */
  var ORG_LIST_STR={
    en:{accessTab:"Permissions",orgsTab:"Organizations",orgListSearch:"Search organizations by name",orgListNoMatch:"No organization matches your search.",orgName:"Organization name",currency:"Currency",timezone:"Timezone",editOrg:"Edit organization",saveOrg:"Save organization",orgDelete:"Delete",orgBlock:"Block",orgUnblock:"Unblock",orgBlockedChip:"Blocked",closeSheet:"Close"},
    fa:{accessTab:"دسترسی‌ها",orgsTab:"مجموعه‌ها",orgListSearch:"جستجوی مجموعه با نام",orgListNoMatch:"مجموعه‌ای با این جستجو پیدا نشد.",orgName:"نام مجموعه",currency:"ارز",timezone:"منطقه‌ی زمانی",editOrg:"ویرایش مجموعه",saveOrg:"ذخیره مجموعه",orgDelete:"حذف",orgBlock:"بلاک",orgUnblock:"رفع بلاک",orgBlockedChip:"بلاک‌شده",closeSheet:"بستن"},
    tr:{accessTab:"İzinler",orgsTab:"Kuruluşlar",orgListSearch:"Kuruluşları ada göre ara",orgListNoMatch:"Aramanızla eşleşen kuruluş yok.",orgName:"Kuruluş adı",currency:"Para birimi",timezone:"Saat dilimi",editOrg:"Kuruluşu düzenle",saveOrg:"Kuruluşu kaydet",orgDelete:"Sil",orgBlock:"Engelle",orgUnblock:"Engeli kaldır",orgBlockedChip:"Engellendi",closeSheet:"Kapat"},
    fr:{accessTab:"Autorisations",orgsTab:"Organisations",orgListSearch:"Rechercher une organisation par nom",orgListNoMatch:"Aucune organisation ne correspond.",orgName:"Nom de l’organisation",currency:"Devise",timezone:"Fuseau horaire",editOrg:"Modifier l’organisation",saveOrg:"Enregistrer l’organisation",orgDelete:"Supprimer",orgBlock:"Bloquer",orgUnblock:"Débloquer",orgBlockedChip:"Bloquée",closeSheet:"Fermer"},
    az:{accessTab:"İcazələr",orgsTab:"Təşkilatlar",orgListSearch:"Təşkilatı ada görə axtar",orgListNoMatch:"Axtarışa uyğun təşkilat yoxdur.",orgName:"Təşkilat adı",currency:"Valyuta",timezone:"Saat qurşağı",editOrg:"Təşkilatı redaktə et",saveOrg:"Təşkilatı yadda saxla",orgDelete:"Sil",orgBlock:"Blokla",orgUnblock:"Bloku aç",orgBlockedChip:"Bloklanıb",closeSheet:"Bağla"},
    es:{accessTab:"Permisos",orgsTab:"Organizaciones",orgListSearch:"Buscar organizaciones por nombre",orgListNoMatch:"Ninguna organización coincide.",orgName:"Nombre de la organización",currency:"Moneda",timezone:"Zona horaria",editOrg:"Editar organización",saveOrg:"Guardar organización",orgDelete:"Eliminar",orgBlock:"Bloquear",orgUnblock:"Desbloquear",orgBlockedChip:"Bloqueada",closeSheet:"Cerrar"},
    ru:{accessTab:"Разрешения",orgsTab:"Организации",orgListSearch:"Поиск организации по названию",orgListNoMatch:"Организация не найдена.",orgName:"Название организации",currency:"Валюта",timezone:"Часовой пояс",editOrg:"Изменить организацию",saveOrg:"Сохранить организацию",orgDelete:"Удалить",orgBlock:"Заблокировать",orgUnblock:"Разблокировать",orgBlockedChip:"Заблокирована",closeSheet:"Закрыть"},
    ar:{accessTab:"الصلاحيات",orgsTab:"المنظمات",orgListSearch:"ابحث عن منظمة بالاسم",orgListNoMatch:"لا توجد منظمة مطابقة.",orgName:"اسم المنظمة",currency:"العملة",timezone:"المنطقة الزمنية",editOrg:"تعديل المنظمة",saveOrg:"حفظ المنظمة",orgDelete:"حذف",orgBlock:"حظر",orgUnblock:"إلغاء الحظر",orgBlockedChip:"محظورة",closeSheet:"إغلاق"},
    pa:{accessTab:"ਇਜਾਜ਼ਤਾਂ",orgsTab:"ਸੰਸਥਾਵਾਂ",orgListSearch:"ਨਾਂ ਨਾਲ ਸੰਸਥਾ ਲੱਭੋ",orgListNoMatch:"ਕੋਈ ਸੰਸਥਾ ਮੇਲ ਨਹੀਂ ਖਾਂਦੀ।",orgName:"ਸੰਸਥਾ ਦਾ ਨਾਂ",currency:"ਮੁਦਰਾ",timezone:"ਸਮਾਂ ਖੇਤਰ",editOrg:"ਸੰਸਥਾ ਬਦਲੋ",saveOrg:"ਸੰਸਥਾ ਸੰਭਾਲੋ",orgDelete:"ਮਿਟਾਓ",orgBlock:"ਬਲਾਕ",orgUnblock:"ਬਲਾਕ ਹਟਾਓ",orgBlockedChip:"ਬਲਾਕ ਕੀਤੀ",closeSheet:"ਬੰਦ ਕਰੋ"},
    hi:{accessTab:"अनुमतियाँ",orgsTab:"संगठन",orgListSearch:"नाम से संगठन खोजें",orgListNoMatch:"कोई संगठन मेल नहीं खाता।",orgName:"संगठन का नाम",currency:"मुद्रा",timezone:"समय क्षेत्र",editOrg:"संगठन बदलें",saveOrg:"संगठन सहेजें",orgDelete:"हटाएँ",orgBlock:"ब्लॉक",orgUnblock:"ब्लॉक हटाएँ",orgBlockedChip:"ब्लॉक किया गया",closeSheet:"बंद करें"},
    zh:{accessTab:"权限",orgsTab:"组织",orgListSearch:"按名称搜索组织",orgListNoMatch:"没有符合的组织。",orgName:"组织名称",currency:"货币",timezone:"时区",editOrg:"编辑组织",saveOrg:"保存组织",orgDelete:"删除",orgBlock:"封锁",orgUnblock:"解除封锁",orgBlockedChip:"已封锁",closeSheet:"关闭"},
    it:{accessTab:"Permessi",orgsTab:"Organizzazioni",orgListSearch:"Cerca organizzazioni per nome",orgListNoMatch:"Nessuna organizzazione corrisponde.",orgName:"Nome organizzazione",currency:"Valuta",timezone:"Fuso orario",editOrg:"Modifica organizzazione",saveOrg:"Salva organizzazione",orgDelete:"Elimina",orgBlock:"Blocca",orgUnblock:"Sblocca",orgBlockedChip:"Bloccata",closeSheet:"Chiudi"},
    tl:{accessTab:"Pahintulot",orgsTab:"Mga organisasyon",orgListSearch:"Maghanap ng organisasyon ayon sa pangalan",orgListNoMatch:"Walang organisasyong tumutugma.",orgName:"Pangalan ng organisasyon",currency:"Pera",timezone:"Time zone",editOrg:"I-edit ang organisasyon",saveOrg:"I-save ang organisasyon",orgDelete:"Tanggalin",orgBlock:"I-block",orgUnblock:"Alisin ang block",orgBlockedChip:"Naka-block",closeSheet:"Isara"},
    uk:{accessTab:"Дозволи",orgsTab:"Організації",orgListSearch:"Пошук організації за назвою",orgListNoMatch:"Організацію не знайдено.",orgName:"Назва організації",currency:"Валюта",timezone:"Часовий пояс",editOrg:"Редагувати організацію",saveOrg:"Зберегти організацію",orgDelete:"Видалити",orgBlock:"Заблокувати",orgUnblock:"Розблокувати",orgBlockedChip:"Заблоковано",closeSheet:"Закрити"}
  };
  /* ورژن 2.69: نقش‌های عمومی و اختصاصی مجموعه‌ها (Davoud Dec 21:
     «نقش های عمومی و همگانی را که در مجموعه ها وجود دارد وارد کن
     درضمن امکان ایجاد نقش های اختصاصی برای مدیران مجموعه ها را
     هم فراهم کن»). مدیر برنامه fixed/separate, never an org role. */
  /* ورژن 2.71: زبان مجموعه در فرم ساخت/ویرایش (Davoud Dec 21:
     «زبان را اینجا اضافه کنی میشود زبان مجموعه»). */
  var ORG_LANG_STR={
    en:{orgLanguage:"Organization language",orgLanguageNote:"Invitation language starts with the organization language. You can still change it before sending.",inviteLangDefaultNote:"The default language is this organization's language. You can change it here before sending."},
    fa:{orgLanguage:"زبان مجموعه",orgLanguageNote:"زبان دعوتنامه با زبان مجموعه شروع می‌شود. پیش از ارسال هنوز می‌توانید آن را عوض کنید.",inviteLangDefaultNote:"زبان پیش‌فرض، زبان همین مجموعه است. پیش از ارسال می‌توانید اینجا عوضش کنید."},
    tr:{orgLanguage:"Kuruluş dili",orgLanguageNote:"Davet dili, kuruluş diliyle başlar. Göndermeden önce yine değiştirebilirsiniz.",inviteLangDefaultNote:"Varsayılan dil, bu kuruluşun dilidir. Göndermeden önce burada değiştirebilirsiniz."},
    fr:{orgLanguage:"Langue de l’organisation",orgLanguageNote:"La langue de l’invitation commence par celle de l’organisation. Vous pouvez encore la changer avant l’envoi.",inviteLangDefaultNote:"La langue par défaut est celle de cette organisation. Vous pouvez la changer ici avant l’envoi."},
    az:{orgLanguage:"Təşkilat dili",orgLanguageNote:"Dəvət dili təşkilat dili ilə başlayır. Göndərməzdən əvvəl yenə dəyişə bilərsiniz.",inviteLangDefaultNote:"Standart dil bu təşkilatın dilidir. Göndərməzdən əvvəl burada dəyişə bilərsiniz."},
    es:{orgLanguage:"Idioma de la organización",orgLanguageNote:"El idioma de la invitación empieza con el de la organización. Aún puede cambiarlo antes de enviar.",inviteLangDefaultNote:"El idioma predeterminado es el de esta organización. Puede cambiarlo aquí antes de enviar."},
    ru:{orgLanguage:"Язык организации",orgLanguageNote:"Язык приглашения начинается с языка организации. Перед отправкой его всё ещё можно изменить.",inviteLangDefaultNote:"Язык по умолчанию — язык этой организации. Перед отправкой его можно изменить здесь."},
    ar:{orgLanguage:"لغة المنظمة",orgLanguageNote:"تبدأ لغة الدعوة بلغة المنظمة. ما زال بإمكانك تغييرها قبل الإرسال.",inviteLangDefaultNote:"اللغة الافتراضية هي لغة هذه المنظمة. يمكنك تغييرها هنا قبل الإرسال."},
    pa:{orgLanguage:"ਸੰਸਥਾ ਦੀ ਭਾਸ਼ਾ",orgLanguageNote:"ਸੱਦੇ ਦੀ ਭਾਸ਼ਾ ਸੰਸਥਾ ਦੀ ਭਾਸ਼ਾ ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਇਸਨੂੰ ਫਿਰ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।",inviteLangDefaultNote:"ਮੂਲ ਭਾਸ਼ਾ ਇਸ ਸੰਸਥਾ ਦੀ ਭਾਸ਼ਾ ਹੈ। ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਇਸਨੂੰ ਇੱਥੇ ਬਦਲ ਸਕਦੇ ਹੋ।"},
    hi:{orgLanguage:"संगठन की भाषा",orgLanguageNote:"निमंत्रण की भाषा संगठन की भाषा से शुरू होती है। भेजने से पहले आप इसे फिर भी बदल सकते हैं।",inviteLangDefaultNote:"डिफ़ॉल्ट भाषा इस संगठन की भाषा है। भेजने से पहले आप इसे यहाँ बदल सकते हैं।"},
    zh:{orgLanguage:"组织语言",orgLanguageNote:"邀请语言从组织语言开始。发送前仍可更改。",inviteLangDefaultNote:"默认语言是此组织的语言。发送前可在此更改。"},
    it:{orgLanguage:"Lingua dell’organizzazione",orgLanguageNote:"La lingua dell’invito inizia con quella dell’organizzazione. Puoi ancora cambiarla prima dell’invio.",inviteLangDefaultNote:"La lingua predefinita è quella di questa organizzazione. Puoi cambiarla qui prima dell’invio."},
    tl:{orgLanguage:"Wika ng organisasyon",orgLanguageNote:"Nagsisimula ang wika ng imbitasyon sa wika ng organisasyon. Maaari mo pa rin itong baguhin bago ipadala.",inviteLangDefaultNote:"Ang default na wika ay wika ng organisasyong ito. Maaari mo itong baguhin dito bago ipadala."},
    uk:{orgLanguage:"Мова організації",orgLanguageNote:"Мова запрошення починається з мови організації. Перед надсиланням її все ще можна змінити.",inviteLangDefaultNote:"Мова за замовчуванням — мова цієї організації. Перед надсиланням її можна змінити тут."}
  };
  var CHOICE_SEARCH_STR={
    en:{searchChoice:"Search...",noChoiceMatch:"No match found."},
    fa:{searchChoice:"جستجو...",noChoiceMatch:"موردی پیدا نشد."},
    tr:{searchChoice:"Ara...",noChoiceMatch:"Eşleşme bulunamadı."},
    fr:{searchChoice:"Rechercher...",noChoiceMatch:"Aucun résultat."},
    az:{searchChoice:"Axtar...",noChoiceMatch:"Uyğun nəticə tapılmadı."},
    es:{searchChoice:"Buscar...",noChoiceMatch:"No se encontró ninguna coincidencia."},
    ru:{searchChoice:"Поиск...",noChoiceMatch:"Совпадений не найдено."},
    ar:{searchChoice:"ابحث...",noChoiceMatch:"لم يتم العثور على نتيجة."},
    pa:{searchChoice:"ਲੱਭੋ...",noChoiceMatch:"ਕੋਈ ਮੇਲ ਨਹੀਂ ਮਿਲਿਆ।"},
    hi:{searchChoice:"खोजें...",noChoiceMatch:"कोई मेल नहीं मिला।"},
    zh:{searchChoice:"搜索...",noChoiceMatch:"未找到匹配项。"},
    it:{searchChoice:"Cerca...",noChoiceMatch:"Nessuna corrispondenza."},
    tl:{searchChoice:"Maghanap...",noChoiceMatch:"Walang tumugma."},
    uk:{searchChoice:"Пошук...",noChoiceMatch:"Збігів не знайдено."}
  };
  var CLOCK_STR={
    en:{clockTab:"Main",clockTitle:"Clock in / out",clockIn:"Clock in",clockOut:"Clock out",todayStatus:"Today",notClockedIn:"Not clocked in",workingSince:"Working since {time}",clockedOutAt:"Clocked out at {time}",todayTotal:"Today total {time}",pendingSync:"Pending sync: {n}",clockBranch:"Department",clockSaved:"Clock time saved.",clockPending:"Saved on this phone; it will sync when online.",photoRequired:"Photo is required.",locationRequired:"Location is required.",outsideRadius:"You are outside the department radius.",noOpenShift:"No open shift to clock out.",clockSetup:"Clock needs the one-time database update. Please tell the manager.",clockBusy:"Please wait...",selectBranch:"Select department",employeePhoto:"Photo on clock in/out",employeeLocation:"Location on clock in/out",employeeClockPolicyNote:"Set by the organization manager or a person allowed to edit users. Photo is always saved inside the app; camera failure never blocks clocking.",clockTable:"My clock times",clockWeekly:"Weekly",clockBiweekly:"Biweekly",clockMonthly:"Monthly",clockDate:"Date",clockDuration:"Duration",clockTotal:"Total",clockPrevious:"Previous",clockNext:"Next",clockCurrentPeriod:"Current period",clockNoRows:"No clock times in this period.",myPayReport:"My pay & sales",payRange:"Date range",payFrom:"From date",payTo:"To date",payApply:"Show",payHours:"Hours",payBase:"Base pay",paySales:"Sales",payCommission:"Commission",payAdditions:"Additions",payDeductions:"Deductions",payNet:"Net pay",payCash:"Cash",payCard:"Card",payInvoice:"Invoice",payAmount:"Amount",payTitle:"Title",payRecurring:"Repeat monthly",payManageItems:"Manage deductions / additions",payEmployee:"Employee",paySaveItem:"Save item",payNoSales:"No sales in this period.",payNoItems:"No deductions or additions.",hr:"HR",manualClock:"Manual clock entry",manualSave:"Save manual time",addSale:"Add sale",saleSave:"Save sale",saleCash:"Cash sale, no tax charged",dualPhoto:"Rear photo with front selfie"},
    fa:{clockTab:"اصلی",clockTitle:"ورود و خروج",clockIn:"ورود",clockOut:"خروج",todayStatus:"امروز",notClockedIn:"وارد نشده‌اید",workingSince:"از ساعت {time} در حال کار هستید",clockedOutAt:"خروج در ساعت {time}",todayTotal:"مجموع امروز {time}",pendingSync:"در انتظار ارسال: {n}",clockBranch:"بخش",clockSaved:"ساعت ثبت شد.",clockPending:"روی گوشی ذخیره شد؛ وقتی اینترنت وصل شود ارسال می‌شود.",photoRequired:"عکس لازم است.",locationRequired:"موقعیت لازم است.",outsideRadius:"خارج از شعاع مجاز بخش هستید.",noOpenShift:"ورود بازی برای خروج نیست.",clockSetup:"ثبت ساعت به به‌روزرسانی دیتابیس نیاز دارد. به مدیر بگویید.",clockBusy:"لطفا صبر کنید...",selectBranch:"بخش را انتخاب کنید",employeePhoto:"عکس هنگام ورود و خروج",employeeLocation:"موقعیت هنگام ورود و خروج",employeeClockPolicyNote:"مدیر مجموعه یا شخص دارای دسترسی ویرایش کاربر تعیین می‌کند. عکس همیشه داخل برنامه ذخیره می‌شود و خطای دوربین مانع ثبت ساعت نمی‌شود.",clockTable:"ساعت‌های ورود و خروج من",clockWeekly:"هفتگی",clockBiweekly:"دو هفته‌ای",clockMonthly:"ماهانه",clockDate:"تاریخ",clockDuration:"مدت",clockTotal:"مجموع",clockPrevious:"قبلی",clockNext:"بعدی",clockCurrentPeriod:"دوره فعلی",clockNoRows:"در این دوره ساعتی ثبت نشده است.",myPayReport:"حقوق و فروش من",payRange:"بازه تاریخ",payFrom:"از تاریخ",payTo:"تا تاریخ",payApply:"نمایش",payHours:"ساعت کار",payBase:"حقوق پایه",paySales:"فروش‌ها",payCommission:"پورسانت",payAdditions:"اضافات",payDeductions:"کسورات",payNet:"حقوق خالص",payCash:"نقدی",payCard:"کارتی",payInvoice:"شماره فاکتور",payAmount:"مبلغ",payTitle:"عنوان",payRecurring:"تکرار ماهانه",payManageItems:"مدیریت کسورات و اضافات",payEmployee:"کارمند",paySaveItem:"ذخیره مورد",payNoSales:"در این دوره فروشی ثبت نشده است.",payNoItems:"کسورات یا اضافاتی نیست.",hr:"منابع انسانی (HR)",manualClock:"ثبت دستی ساعت",manualSave:"ذخیره ساعت دستی",addSale:"افزودن فروش",saleSave:"ذخیره فروش",saleCash:"فروش نقدی است، تکس گرفته نشده",dualPhoto:"عکس عقب با سلفی جلو"},
    tr:{clockTab:"Ana",clockTitle:"Giriş / çıkış",clockIn:"Giriş",clockOut:"Çıkış",todayStatus:"Bugün",notClockedIn:"Giriş yapılmadı",workingSince:"{time} saatinden beri çalışıyorsunuz",clockedOutAt:"Çıkış saati {time}",todayTotal:"Bugünkü toplam {time}",pendingSync:"Gönderim bekliyor: {n}",clockBranch:"Bölüm",clockSaved:"Saat kaydedildi.",clockPending:"Telefona kaydedildi; çevrimiçi olunca gönderilecek.",photoRequired:"Fotoğraf gerekli.",locationRequired:"Konum gerekli.",outsideRadius:"Bölüm yarıçapı dışındasınız.",noOpenShift:"Çıkış için açık vardiya yok.",clockSetup:"Saat kaydı veritabanı güncellemesi gerektiriyor. Yöneticiye söyleyin.",clockBusy:"Lütfen bekleyin...",selectBranch:"Bölüm seçin",employeePhoto:"Giriş/çıkışta fotoğraf",employeeLocation:"Giriş/çıkışta konum",employeeClockPolicyNote:"Kuruluş yöneticisi veya kullanıcı düzenleme yetkisi olan kişi belirler. Fotoğraf her zaman uygulama içinde kaydedilir; kamera hatası saat kaydını engellemez.",clockTable:"Giriş/çıkış saatlerim",clockWeekly:"Haftalık",clockBiweekly:"İki haftalık",clockMonthly:"Aylık",clockDate:"Tarih",clockDuration:"Süre",clockTotal:"Toplam",clockPrevious:"Önceki",clockNext:"Sonraki",clockCurrentPeriod:"Geçerli dönem",clockNoRows:"Bu dönemde saat kaydı yok.",myPayReport:"Ücret ve satışlarım",payRange:"Tarih aralığı",payFrom:"Başlangıç",payTo:"Bitiş",payApply:"Göster",payHours:"Saat",payBase:"Temel ücret",paySales:"Satışlar",payCommission:"Komisyon",payAdditions:"Ekler",payDeductions:"Kesintiler",payNet:"Net ücret",payCash:"Nakit",payCard:"Kart",payInvoice:"Fatura",payAmount:"Tutar",payTitle:"Başlık",payRecurring:"Her ay tekrarla",payManageItems:"Kesinti / ek yönetimi",payEmployee:"Çalışan",paySaveItem:"Kaydet",payNoSales:"Bu dönemde satış yok.",payNoItems:"Kesinti veya ek yok.",hr:"İnsan kaynakları (HR)",manualClock:"Manuel saat girişi",manualSave:"Manuel saati kaydet",addSale:"Satış ekle",saleSave:"Satışı kaydet",saleCash:"Nakit satış, vergi alınmadı",dualPhoto:"Arka fotoğraf ve ön selfie"},
    fr:{clockTab:"Accueil",clockTitle:"Entrée / sortie",clockIn:"Entrée",clockOut:"Sortie",todayStatus:"Aujourd'hui",notClockedIn:"Pas encore entré",workingSince:"Au travail depuis {time}",clockedOutAt:"Sorti à {time}",todayTotal:"Total du jour {time}",pendingSync:"En attente d'envoi : {n}",clockBranch:"Département",clockSaved:"Heure enregistrée.",clockPending:"Enregistré sur le téléphone; envoi dès la connexion.",photoRequired:"Photo requise.",locationRequired:"Position requise.",outsideRadius:"Hors du rayon du département.",noOpenShift:"Aucun quart ouvert.",clockSetup:"Mise à jour de la base requise. Prévenez le gestionnaire.",clockBusy:"Veuillez patienter...",selectBranch:"Choisir le département",employeePhoto:"Photo à l'entrée/sortie",employeeLocation:"Position à l'entrée/sortie",employeeClockPolicyNote:"Défini par le gestionnaire ou une personne autorisée à modifier les utilisateurs. La photo est toujours enregistrée dans l’application; un échec de caméra ne bloque jamais le pointage.",clockTable:"Mes heures d’entrée/sortie",clockWeekly:"Hebdomadaire",clockBiweekly:"Aux deux semaines",clockMonthly:"Mensuel",clockDate:"Date",clockDuration:"Durée",clockTotal:"Total",clockPrevious:"Précédent",clockNext:"Suivant",clockCurrentPeriod:"Période actuelle",clockNoRows:"Aucune heure dans cette période.",dualPhoto:"Photo arrière et selfie"},
    az:{clockTab:"Əsas",clockTitle:"Giriş / çıxış",clockIn:"Giriş",clockOut:"Çıxış",todayStatus:"Bu gün",notClockedIn:"Giriş edilməyib",workingSince:"{time} vaxtından işləyirsiniz",clockedOutAt:"Çıxış vaxtı {time}",todayTotal:"Bu gün cəmi {time}",pendingSync:"Göndərilmə gözləyir: {n}",clockBranch:"Bölmə",clockSaved:"Vaxt qeyd olundu.",clockPending:"Telefonda saxlandı; internet olanda göndəriləcək.",photoRequired:"Foto lazımdır.",locationRequired:"Məkan lazımdır.",outsideRadius:"Bölmə radiusundan kənardasınız.",noOpenShift:"Açıq növbə yoxdur.",clockSetup:"Verilənlər bazası yenilənməlidir. Menecerə deyin.",clockBusy:"Gözləyin...",selectBranch:"Bölmə seçin",employeePhoto:"Giriş/çıxışda foto",employeeLocation:"Giriş/çıxışda məkan",employeeClockPolicyNote:"Təşkilat meneceri və ya istifadəçi redaktəsinə icazəsi olan şəxs müəyyən edir. Foto həmişə proqram daxilində saxlanır; kamera xətası vaxt qeydini dayandırmır.",clockTable:"Giriş/çıxış vaxtlarım",clockWeekly:"Həftəlik",clockBiweekly:"İki həftəlik",clockMonthly:"Aylıq",clockDate:"Tarix",clockDuration:"Müddət",clockTotal:"Cəmi",clockPrevious:"Əvvəlki",clockNext:"Növbəti",clockCurrentPeriod:"Cari dövr",clockNoRows:"Bu dövrdə vaxt qeydi yoxdur.",dualPhoto:"Arxa foto və ön selfi"},
    es:{clockTab:"Inicio",clockTitle:"Entrada / salida",clockIn:"Entrada",clockOut:"Salida",todayStatus:"Hoy",notClockedIn:"Sin entrada",workingSince:"Trabajando desde {time}",clockedOutAt:"Salida a las {time}",todayTotal:"Total de hoy {time}",pendingSync:"Pendiente de envío: {n}",clockBranch:"Departamento",clockSaved:"Hora guardada.",clockPending:"Guardado en el teléfono; se enviará al conectarse.",photoRequired:"Foto requerida.",locationRequired:"Ubicación requerida.",outsideRadius:"Fuera del radio del departamento.",noOpenShift:"No hay turno abierto.",clockSetup:"Se requiere actualizar la base de datos. Avise al gerente.",clockBusy:"Espere...",selectBranch:"Seleccione departamento",employeePhoto:"Foto al marcar entrada/salida",employeeLocation:"Ubicación al marcar entrada/salida",employeeClockPolicyNote:"Lo define el gerente o una persona autorizada a editar usuarios. La foto siempre se guarda dentro de la aplicación; un fallo de cámara nunca bloquea el registro.",clockTable:"Mis horas de entrada/salida",clockWeekly:"Semanal",clockBiweekly:"Quincenal",clockMonthly:"Mensual",clockDate:"Fecha",clockDuration:"Duración",clockTotal:"Total",clockPrevious:"Anterior",clockNext:"Siguiente",clockCurrentPeriod:"Período actual",clockNoRows:"No hay horas en este período.",dualPhoto:"Foto trasera y selfie"},
    ru:{clockTab:"Главная",clockTitle:"Приход / уход",clockIn:"Приход",clockOut:"Уход",todayStatus:"Сегодня",notClockedIn:"Приход не отмечен",workingSince:"Работаете с {time}",clockedOutAt:"Уход в {time}",todayTotal:"Итого сегодня {time}",pendingSync:"Ожидает отправки: {n}",clockBranch:"Отдел",clockSaved:"Время сохранено.",clockPending:"Сохранено на телефоне; отправится при связи.",photoRequired:"Нужно фото.",locationRequired:"Нужно местоположение.",outsideRadius:"Вы вне радиуса отдела.",noOpenShift:"Нет открытой смены.",clockSetup:"Нужно обновление базы данных. Сообщите менеджеру.",clockBusy:"Подождите...",selectBranch:"Выберите отдел",employeePhoto:"Фото при приходе/уходе",employeeLocation:"Местоположение при приходе/уходе",employeeClockPolicyNote:"Определяет менеджер организации или лицо с правом редактирования пользователей. Фото всегда сохраняется внутри приложения; сбой камеры не блокирует отметку.",clockTable:"Мои часы прихода/ухода",clockWeekly:"Неделя",clockBiweekly:"Две недели",clockMonthly:"Месяц",clockDate:"Дата",clockDuration:"Длительность",clockTotal:"Итого",clockPrevious:"Назад",clockNext:"Вперёд",clockCurrentPeriod:"Текущий период",clockNoRows:"В этом периоде нет отметок.",dualPhoto:"Заднее фото и селфи"},
    ar:{clockTab:"الرئيسية",clockTitle:"الدخول / الخروج",clockIn:"دخول",clockOut:"خروج",todayStatus:"اليوم",notClockedIn:"لم تسجل الدخول",workingSince:"تعمل منذ {time}",clockedOutAt:"الخروج في {time}",todayTotal:"مجموع اليوم {time}",pendingSync:"بانتظار الإرسال: {n}",clockBranch:"القسم",clockSaved:"تم حفظ الوقت.",clockPending:"حفظ على الهاتف وسيُرسل عند الاتصال.",photoRequired:"الصورة مطلوبة.",locationRequired:"الموقع مطلوب.",outsideRadius:"أنت خارج نطاق القسم.",noOpenShift:"لا توجد وردية مفتوحة.",clockSetup:"يلزم تحديث قاعدة البيانات. أخبر المدير.",clockBusy:"انتظر...",selectBranch:"اختر القسم",employeePhoto:"صورة عند الدخول/الخروج",employeeLocation:"الموقع عند الدخول/الخروج",employeeClockPolicyNote:"يحدده مدير المنظمة أو شخص مخول بتعديل المستخدمين. تحفظ الصورة دائما داخل التطبيق؛ فشل الكاميرا لا يمنع تسجيل الوقت.",clockTable:"أوقات دخولي وخروجي",clockWeekly:"أسبوعي",clockBiweekly:"كل أسبوعين",clockMonthly:"شهري",clockDate:"التاريخ",clockDuration:"المدة",clockTotal:"المجموع",clockPrevious:"السابق",clockNext:"التالي",clockCurrentPeriod:"الفترة الحالية",clockNoRows:"لا توجد أوقات في هذه الفترة.",dualPhoto:"صورة خلفية وسيلفي"},
    pa:{clockTab:"ਮੁੱਖ",clockTitle:"ਇਨ / ਆਊਟ",clockIn:"ਇਨ",clockOut:"ਆਊਟ",todayStatus:"ਅੱਜ",notClockedIn:"ਇਨ ਨਹੀਂ ਕੀਤਾ",workingSince:"{time} ਤੋਂ ਕੰਮ ਕਰ ਰਹੇ ਹੋ",clockedOutAt:"ਆਊਟ ਸਮਾਂ {time}",todayTotal:"ਅੱਜ ਕੁੱਲ {time}",pendingSync:"ਭੇਜਣਾ ਬਾਕੀ: {n}",clockBranch:"ਵਿਭਾਗ",clockSaved:"ਸਮਾਂ ਸੇਵ ਹੋਇਆ।",clockPending:"ਫੋਨ ਵਿੱਚ ਸੇਵ ਹੈ; ਔਨਲਾਈਨ ਹੋਣ ਤੇ ਭੇਜਿਆ ਜਾਵੇਗਾ।",photoRequired:"ਫੋਟੋ ਲਾਜ਼ਮੀ ਹੈ।",locationRequired:"ਸਥਾਨ ਲਾਜ਼ਮੀ ਹੈ।",outsideRadius:"ਤੁਸੀਂ ਵਿਭਾਗ ਦੇ ਘੇਰੇ ਤੋਂ ਬਾਹਰ ਹੋ।",noOpenShift:"ਖੁੱਲ੍ਹੀ ਸ਼ਿਫਟ ਨਹੀਂ ਹੈ।",clockSetup:"ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਮੈਨੇਜਰ ਨੂੰ ਦੱਸੋ।",clockBusy:"ਉਡੀਕ ਕਰੋ...",selectBranch:"ਵਿਭਾਗ ਚੁਣੋ",employeePhoto:"ਇਨ/ਆਊਟ ’ਤੇ ਫੋਟੋ",employeeLocation:"ਇਨ/ਆਊਟ ’ਤੇ ਸਥਾਨ",employeeClockPolicyNote:"ਸੰਸਥਾ ਮੈਨੇਜਰ ਜਾਂ ਵਰਤੋਂਕਾਰ ਸੋਧਣ ਦੀ ਇਜਾਜ਼ਤ ਵਾਲਾ ਵਿਅਕਤੀ ਤੈਅ ਕਰਦਾ ਹੈ। ਫੋਟੋ ਹਮੇਸ਼ਾ ਐਪ ਦੇ ਅੰਦਰ ਸੰਭਾਲੀ ਜਾਂਦੀ ਹੈ; ਕੈਮਰਾ ਫੇਲ੍ਹ ਹੋਣ ਨਾਲ ਸਮਾਂ ਨਹੀਂ ਰੁਕਦਾ।",clockTable:"ਮੇਰੇ ਇਨ/ਆਊਟ ਸਮੇਂ",clockWeekly:"ਹਫ਼ਤਾਵਾਰੀ",clockBiweekly:"ਦੋ ਹਫ਼ਤੇ",clockMonthly:"ਮਹੀਨਾਵਾਰੀ",clockDate:"ਮਿਤੀ",clockDuration:"ਮਿਆਦ",clockTotal:"ਕੁੱਲ",clockPrevious:"ਪਿਛਲਾ",clockNext:"ਅਗਲਾ",clockCurrentPeriod:"ਮੌਜੂਦਾ ਸਮਾਂ",clockNoRows:"ਇਸ ਸਮੇਂ ਵਿੱਚ ਕੋਈ ਸਮਾਂ ਦਰਜ ਨਹੀਂ।",dualPhoto:"ਪਿਛਲੀ ਫੋਟੋ ਅਤੇ ਸੈਲਫੀ"},
    hi:{clockTab:"मुख्य",clockTitle:"इन / आउट",clockIn:"इन",clockOut:"आउट",todayStatus:"आज",notClockedIn:"इन नहीं किया",workingSince:"{time} से काम कर रहे हैं",clockedOutAt:"आउट समय {time}",todayTotal:"आज कुल {time}",pendingSync:"भेजना बाकी: {n}",clockBranch:"विभाग",clockSaved:"समय सेव हुआ।",clockPending:"फ़ोन में सेव है; ऑनलाइन होने पर भेजा जाएगा।",photoRequired:"फ़ोटो आवश्यक है।",locationRequired:"स्थान आवश्यक है।",outsideRadius:"आप विभाग की सीमा से बाहर हैं।",noOpenShift:"खुली शिफ्ट नहीं है।",clockSetup:"डेटाबेस अपडेट चाहिए। मैनेजर को बताएं।",clockBusy:"प्रतीक्षा करें...",selectBranch:"विभाग चुनें",employeePhoto:"इन/आउट पर फ़ोटो",employeeLocation:"इन/आउट पर स्थान",employeeClockPolicyNote:"संगठन प्रबंधक या उपयोगकर्ता संपादन अनुमति वाला व्यक्ति तय करता है। फ़ोटो हमेशा ऐप के अंदर सहेजी जाती है; कैमरा विफलता समय दर्ज करना नहीं रोकती।",clockTable:"मेरे इन/आउट समय",clockWeekly:"साप्ताहिक",clockBiweekly:"दो सप्ताह",clockMonthly:"मासिक",clockDate:"तारीख",clockDuration:"अवधि",clockTotal:"कुल",clockPrevious:"पिछला",clockNext:"अगला",clockCurrentPeriod:"वर्तमान अवधि",clockNoRows:"इस अवधि में कोई समय दर्ज नहीं है।",dualPhoto:"पीछे की फ़ोटो और सेल्फी"},
    zh:{clockTab:"主页",clockTitle:"上班 / 下班",clockIn:"上班",clockOut:"下班",todayStatus:"今天",notClockedIn:"尚未上班打卡",workingSince:"自 {time} 工作中",clockedOutAt:"下班时间 {time}",todayTotal:"今天总计 {time}",pendingSync:"待发送：{n}",clockBranch:"部门",clockSaved:"时间已保存。",clockPending:"已保存在手机；联网后发送。",photoRequired:"需要照片。",locationRequired:"需要位置。",outsideRadius:"您在部门范围外。",noOpenShift:"没有未结束的班次。",clockSetup:"需要更新数据库，请告诉经理。",clockBusy:"请稍候...",selectBranch:"选择部门",employeePhoto:"上班/下班打卡照片",employeeLocation:"上班/下班打卡位置",employeeClockPolicyNote:"由组织经理或有权编辑用户的人设定。照片始终保存在应用内；相机失败不会阻止打卡。",clockTable:"我的上下班时间",clockWeekly:"每周",clockBiweekly:"每两周",clockMonthly:"每月",clockDate:"日期",clockDuration:"时长",clockTotal:"总计",clockPrevious:"上一期",clockNext:"下一期",clockCurrentPeriod:"本期",clockNoRows:"本期没有打卡记录。",dualPhoto:"后置照片和自拍"},
    it:{clockTab:"Home",clockTitle:"Entrata / uscita",clockIn:"Entrata",clockOut:"Uscita",todayStatus:"Oggi",notClockedIn:"Entrata non registrata",workingSince:"Al lavoro dalle {time}",clockedOutAt:"Uscita alle {time}",todayTotal:"Totale oggi {time}",pendingSync:"In attesa di invio: {n}",clockBranch:"Reparto",clockSaved:"Ora salvata.",clockPending:"Salvato sul telefono; invio appena online.",photoRequired:"Foto richiesta.",locationRequired:"Posizione richiesta.",outsideRadius:"Fuori dal raggio del reparto.",noOpenShift:"Nessun turno aperto.",clockSetup:"Aggiornamento database richiesto. Avvisa il manager.",clockBusy:"Attendere...",selectBranch:"Seleziona reparto",employeePhoto:"Foto all'entrata/uscita",employeeLocation:"Posizione all'entrata/uscita",employeeClockPolicyNote:"Definito dal manager o da una persona autorizzata a modificare gli utenti. La foto è sempre salvata nell’app; un errore della fotocamera non blocca mai la timbratura.",clockTable:"I miei orari di entrata/uscita",clockWeekly:"Settimanale",clockBiweekly:"Ogni due settimane",clockMonthly:"Mensile",clockDate:"Data",clockDuration:"Durata",clockTotal:"Totale",clockPrevious:"Precedente",clockNext:"Successivo",clockCurrentPeriod:"Periodo attuale",clockNoRows:"Nessun orario in questo periodo.",dualPhoto:"Foto posteriore e selfie"},
    tl:{clockTab:"Home",clockTitle:"Time in / out",clockIn:"Time in",clockOut:"Time out",todayStatus:"Ngayon",notClockedIn:"Hindi pa naka-time in",workingSince:"Nagtatrabaho mula {time}",clockedOutAt:"Time out {time}",todayTotal:"Kabuuan ngayon {time}",pendingSync:"Naghihintay ipadala: {n}",clockBranch:"Departamento",clockSaved:"Na-save ang oras.",clockPending:"Na-save sa telepono; ipapadala kapag online.",photoRequired:"Kailangan ang litrato.",locationRequired:"Kailangan ang lokasyon.",outsideRadius:"Nasa labas ka ng radius ng departamento.",noOpenShift:"Walang bukas na shift.",clockSetup:"Kailangan i-update ang database. Sabihin sa manager.",clockBusy:"Maghintay...",selectBranch:"Piliin ang departamento",employeePhoto:"Litrato sa time in/out",employeeLocation:"Lokasyon sa time in/out",employeeClockPolicyNote:"Itinatakda ng manager o ng taong pinapayagang mag-edit ng users. Laging naka-save ang litrato sa loob ng app; hindi hinaharang ng camera failure ang time in/out.",clockTable:"Aking time in/out",clockWeekly:"Lingguhan",clockBiweekly:"Dalawang linggo",clockMonthly:"Buwanan",clockDate:"Petsa",clockDuration:"Tagal",clockTotal:"Kabuuan",clockPrevious:"Nakaraan",clockNext:"Susunod",clockCurrentPeriod:"Kasalukuyang panahon",clockNoRows:"Walang oras sa panahong ito.",dualPhoto:"Likod na litrato at selfie"},
    uk:{clockTab:"Головна",clockTitle:"Прихід / відхід",clockIn:"Прихід",clockOut:"Відхід",todayStatus:"Сьогодні",notClockedIn:"Прихід не відмічено",workingSince:"Працюєте з {time}",clockedOutAt:"Відхід о {time}",todayTotal:"Разом сьогодні {time}",pendingSync:"Очікує надсилання: {n}",clockBranch:"Відділ",clockSaved:"Час збережено.",clockPending:"Збережено на телефоні; надішлеться за наявності зв'язку.",photoRequired:"Потрібне фото.",locationRequired:"Потрібне місцезнаходження.",outsideRadius:"Ви поза радіусом відділу.",noOpenShift:"Немає відкритої зміни.",clockSetup:"Потрібне оновлення бази даних. Повідомте менеджера.",clockBusy:"Зачекайте...",selectBranch:"Оберіть відділ",employeePhoto:"Фото на початку/кінці роботи",employeeLocation:"Місцезнаходження на початку/кінці роботи",employeeClockPolicyNote:"Визнач��є менеджер організації або особа з правом редагування користувачів. Фото завжди зберігається всередині застосунку; збій камери не блокує відмітку.",clockTable:"Мої години приходу/відходу",clockWeekly:"Тиждень",clockBiweekly:"Два тижні",clockMonthly:"Місяць",clockDate:"Дата",clockDuration:"Тривалість",clockTotal:"Разом",clockPrevious:"Попередній",clockNext:"Наступний",clockCurrentPeriod:"Поточний період",clockNoRows:"У цьому періоді немає відміток.",dualPhoto:"Заднє фото і селфі"}
  };
  var COMMON_ROLE_STR={
    en:{salesperson:"Salesperson",warehouse_worker:"Warehouse worker",driver:"Driver",installer:"Installer",commonRolesTitle:"Common roles",commonRolesNote:"These roles exist in every organization. The program manager is separate and is not an organization role.",customRolesTitle:"Custom roles for this organization",customRolesNote:"Only this organization sees these roles. Its manager can create, edit and delete them.",customRoleName:"Custom role name",customRoleLevel:"Hierarchy level (1 is highest below the organization manager)",customRolePerms:"Permissions",permViewMembers:"View members",permViewReports:"View reports",permEditRecords:"Edit records",permDeleteRecords:"Delete records",permManageBranches:"Manage departments",permExportPayroll:"Export payroll",addCustomRole:"Add custom role",saveCustomRole:"Save custom role",customRoleSaved:"Custom role saved.",customRoleDeleted:"Custom role deleted.",confirmDeleteCustomRole:"Delete custom role {name}?",customRoleNameRequired:"Enter the custom role name.",customRoleSetup:"Custom roles need the one-time database update in supabase/custom-roles.sql. Run that file once in Supabase SQL Editor, then try again.",customRoleInUse:"This custom role is still used by a member or invitation. Change their role first, then delete it.",noCustomRoles:"No custom role yet.",roleLevel:"Level {level}",accessType:"Access type",accessRole:"Role",accessPerson:"Person",accessView:"View",accessAccess:"Access",accessSave:"Save access",accessSaved:"Access saved.",accessNote:"Choose an access type and a role. Access automatically includes view. These are role defaults for new users; personal exceptions stay.",accessManagerFixed:"The organization manager always has view and access.",accessCommonRole:"Common role",accessCustomRole:"Custom role",accessInvite:"Invitations",accessMembers:"Members",accessReports:"Reports and payroll export",accessRecords:"Records",accessDeleteRecords:"Delete records",accessBranches:"Departments",accessFinancial:"Financial settings",accessManage:"Access management",accessOnlyManagerGrant:"Only the organization manager can grant this access."},
    fa:{salesperson:"فروشنده",warehouse_worker:"انباردار",driver:"راننده",installer:"نصاب",commonRolesTitle:"نقش‌های عمومی",commonRolesNote:"این نقش‌ها در همه‌ی مجموعه‌ها هستند. مدیر برنامه جدا است و نقش مجموعه نیست.",customRolesTitle:"نقش‌های اختصاصی این مجموعه",customRolesNote:"فقط همین مجموعه این نقش‌ها را می‌بیند. مدیر همین مجموعه می‌تواند آن‌ها را بسازد، ویرایش و حذف کند.",customRoleName:"نام نقش اختصاصی",customRoleLevel:"سطح سلسله‌مراتب (۱ بالاترین سطح زیر مدیر مجموعه است)",customRolePerms:"دسترسی‌ها",permViewMembers:"دیدن اعضا",permViewReports:"دیدن گزارش‌ها",permEditRecords:"ویرایش رکوردها",permDeleteRecords:"حذف رکوردها",permManageBranches:"مدیریت بخش‌ها",permExportPayroll:"خروجی حقوق",addCustomRole:"افزودن نقش اختصاصی",saveCustomRole:"ذخیره نقش اختصاصی",customRoleSaved:"نقش اختصاصی ذخیره شد.",customRoleDeleted:"نقش اختصاصی حذف شد.",confirmDeleteCustomRole:"نقش اختصاصی {name} حذف شود؟",customRoleNameRequired:"نام نقش اختصاصی را وارد کنید.",customRoleSetup:"نقش‌های اختصاصی به به‌روزرسانی یک‌باره دیتابیس در supabase/custom-roles.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.",customRoleInUse:"این نقش اختصاصی هنوز برای یک عضو یا دعوتنامه استفاده می‌شود. اول نقش او را عوض کنید، بعد حذف کنید.",noCustomRoles:"هنوز نقش اختصاصی نیست.",roleLevel:"سطح {level}",accessType:"نوع دسترسی",accessRole:"نقش",accessPerson:"شخص",accessView:"مشاهده",accessAccess:"دسترسی",accessSave:"ذخیره دسترسی",accessSaved:"دسترسی ذخیره شد.",accessNote:"نوع دسترسی و نقش را انتخاب کنید. دسترسی، مشاهده را خودکار شامل می‌شود. این‌ها پیش‌فرض نقش برای کاربران جدید است و استثنای شخصی می‌ماند.",accessManagerFixed:"مدیر مجموعه همیشه مشاهده و دسترسی دارد.",accessCommonRole:"نقش عمومی",accessCustomRole:"نقش اختصاصی",accessInvite:"دعوت‌ها",accessMembers:"اعضا",accessReports:"گزارش‌ها و خروجی حقوق",accessRecords:"رکوردها",accessDeleteRecords:"حذف رکوردها",accessBranches:"بخش‌ها",accessFinancial:"تنظیمات مالی",accessManage:"مدیریت دسترسی‌ها",accessOnlyManagerGrant:"فقط مدیر مجموعه می‌تواند این دسترسی را بدهد."},
    tr:{salesperson:"Satış elemanı",warehouse_worker:"Depo görevlisi",driver:"Şoför",installer:"Montajcı",commonRolesTitle:"Genel roller",commonRolesNote:"Bu roller her kuruluşta vardır. Program yöneticisi ayrıdır ve kuruluş rolü değildir.",customRolesTitle:"Bu kuruluşa özel roller",customRolesNote:"Bu rolleri yalnızca bu kuruluş görür. Yöneticisi oluşturabilir, düzenleyebilir ve silebilir.",customRoleName:"Özel rol adı",customRoleLevel:"Hiyerarşi seviyesi (1, kuruluş yöneticisinin altındaki en yüksek seviyedir)",customRolePerms:"İzinler",permViewMembers:"Üyeleri görme",permViewReports:"Raporları görme",permEditRecords:"Kayıtları düzenleme",permDeleteRecords:"Kayıtları silme",permManageBranches:"Bölümleri yönetme",permExportPayroll:"Ücret çıktısı",addCustomRole:"Özel rol ekle",saveCustomRole:"Özel rolü kaydet",customRoleSaved:"Özel rol kaydedildi.",customRoleDeleted:"Özel rol silindi.",confirmDeleteCustomRole:"{name} özel rolü silinsin mi?",customRoleNameRequired:"Özel rol adını girin.",customRoleSetup:"Özel roller için supabase/custom-roles.sql dosyasındaki tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar deneyin.",customRoleInUse:"Bu özel rol hâlâ bir üye veya davette kullanılıyor. Önce rolünü değiştirin, sonra silin.",noCustomRoles:"Henüz özel rol yok.",roleLevel:"Seviye {level}"}
  };
  function t(k) { return (CLOCK_STR[lang()] && CLOCK_STR[lang()][k]) || (CHOICE_SEARCH_STR[lang()] && CHOICE_SEARCH_STR[lang()][k]) || (ORG_LANG_STR[lang()] && ORG_LANG_STR[lang()][k]) || (COMMON_ROLE_STR[lang()] && COMMON_ROLE_STR[lang()][k]) || (typeof WGRestore!=="undefined" && WGRestore.STR[lang()] && WGRestore.STR[lang()][k]) || (AUTH_ERR_STR[lang()] && AUTH_ERR_STR[lang()][k]) || (LOGIN_LINK_STR[lang()] && LOGIN_LINK_STR[lang()][k]) || (SIGNUP_STR[lang()] && SIGNUP_STR[lang()][k]) || (PF_STR[lang()] && PF_STR[lang()][k]) || (DRAFT_STR[lang()] && DRAFT_STR[lang()][k]) || (CREATE_ORG_INVITE_STR[lang()] && CREATE_ORG_INVITE_STR[lang()][k]) || (MEMBER_SEARCH_STR[lang()] && MEMBER_SEARCH_STR[lang()][k]) || (ORG_MEMBERS_STR[lang()] && ORG_MEMBERS_STR[lang()][k]) || (PERM_STR[lang()] && PERM_STR[lang()][k]) || (INVITE_ROLES_STR[lang()] && INVITE_ROLES_STR[lang()][k]) || (SETTINGS_STR[lang()] && SETTINGS_STR[lang()][k]) || (ORG_LIST_STR[lang()] && ORG_LIST_STR[lang()][k]) || (BRANCH_SCOPE_STR[lang()] && BRANCH_SCOPE_STR[lang()][k]) || (FIRST_RUN_STR[lang()] && FIRST_RUN_STR[lang()][k]) || (DELETED_STR[lang()] && DELETED_STR[lang()][k]) || (EMAIL_TICK_STR[lang()] && EMAIL_TICK_STR[lang()][k]) || (INVITEE_ALL_STR[lang()] && INVITEE_ALL_STR[lang()][k]) || (SEND_INVITATION_STR[lang()] && SEND_INVITATION_STR[lang()][k]) || (MEMBER_EMAIL_STR[lang()] && MEMBER_EMAIL_STR[lang()][k]) || (PW_STR[lang()] && PW_STR[lang()][k]) || (STR[lang()] && STR[lang()][k]) || (DEPT_STR[lang()] && DEPT_STR[lang()][k]) || CLOCK_STR.en[k] || COMMON_ROLE_STR.en[k] || (typeof WGRestore!=="undefined" && WGRestore.STR.en[k]) || AUTH_ERR_STR.en[k] || DRAFT_STR.en[k] || CREATE_ORG_INVITE_STR.en[k] || MEMBER_SEARCH_STR.en[k] || ORG_MEMBERS_STR.en[k] || PERM_STR.en[k] || INVITE_ROLES_STR.en[k] || SETTINGS_STR.en[k] || ORG_LIST_STR.en[k] || BRANCH_SCOPE_STR.en[k] || FIRST_RUN_STR.en[k] || DELETED_STR.en[k] || EMAIL_TICK_STR.en[k] || INVITEE_ALL_STR.en[k] || SIGNUP_STR.en[k] || PF_STR.en[k] || SEND_INVITATION_STR.en[k] || MEMBER_EMAIL_STR.en[k] || PW_STR.en[k] || STR.en[k] || k; }
  function friendly(e) {
    var raw = String((e && e.message) || e || "");
    var code = String((e && (e.code || (e.data && (e.data.code || e.data.error_code)))) || "");
    var hay = (code + " " + raw).toLowerCase();
    if (e && (e.sessionExpired || e.code === "SESSION_EXPIRED" ||
        (typeof WGSupa.isSessionExpired === "function" && WGSupa.isSessionExpired(e)) ||
        /jwt expired|invalid jwt|token.*expired|expired.*token/.test(hay)))
      return t("sessionExpired");
    if (/email_not_confirmed|email not confirmed|confirm your email/.test(hay)) return t("errEmailNotConfirmed");
    if (/invalid_credentials|invalid login credentials|invalid grant/.test(hay)) return t("errInvalidCredentials");
    if (/invitee_links|duplicate key value violates unique constraint/.test(hay)) return t("inviteeLoadRetry");
    if (/user_already_exists|email_exists|already registered|already exists|user already/.test(hay)) return t("errUserExists");
    if (/weak_password|password.*(weak|too short|at least|should be)/.test(hay)) return t("errWeakPassword");
    if (/email_address_invalid|invalid email|unable to validate email|invalid format/.test(hay)) return t("errInvalidEmail");
    if (/rate_limit|too many requests|over_email_send_rate_limit|over_request_rate_limit/.test(hay) || (e && e.status === 429)) return t("errRateLimit");
    if (/signup_disabled|signups not allowed|signup.*disabled/.test(hay)) return t("errSignupsDisabled");
    if (/failed to fetch|networkerror|load failed|network request failed/.test(hay)) return t("errNetwork");
    return t("errAuthGeneric");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var status = "", msg = "", msgErr = false, spaces = null, mode = "in", keep = {first:"",last:"",phone:"",gender:"",email:""};
  /* ورژن 2.82: Davoud liked the email-sent message under its
     invitation and said every message should be like that, not in a
     top banner. Remember the clicked action and its section; after
     each render the green/red message is inserted under that action
     (or at the end of its section if the row is gone) and scrolled
     into view only when it is off-screen. msgSeq bumps on each msg
     assignment so re-renders of the same message do not yank. */
  var msgSeq = 0, shownMsgSeq = 0;
  var lastActionAnchor = "", lastActionSection = "";
  function cssEsc(v){ return window.CSS&&CSS.escape?CSS.escape(v):String(v).replace(/["\\]/g,"\\$&"); }
  host.addEventListener("input",function(ev){
    var el=ev.target;
    if(el&&el.classList&&el.classList.contains("fieldInvalid")&&
       String(el.value||"").trim()){
      el.classList.remove("fieldInvalid");el.removeAttribute("aria-invalid");
      var tip=document.getElementById("globalMsg");
      if(tip&&tip.classList.contains("fieldTip")&&tip.parentNode)
        tip.parentNode.removeChild(tip);
    }
  },true);
  host.addEventListener("click",function(ev){
    var el=ev.target&&ev.target.closest?ev.target.closest("button,a,input,select,textarea,[data-org-tab]"):null;
    if(!el)return;
    /* 2.91/DEV 1.7: a new action clears stale messages first, so an
       old deleted/sent note never sits beside the new result. The
       handler for this click then sets only its own message. */
    msg=""; msgErr=false; inviteEmailState={};
    if(el.hasAttribute&&el.hasAttribute("data-org-tab")){ lastActionAnchor=""; lastActionSection=""; return; }
    var sec=el.closest?el.closest("section[id],.card[id],form[id]"):null;
    if(sec)lastActionSection=sec.id;
    if(el.id){ lastActionAnchor="#"+cssEsc(el.id); return; }
    var attrs=el.attributes||[];
    for(var i=0;i<attrs.length;i++){
      var n=attrs[i].name;
      if(n.indexOf("data-")===0&&attrs[i].value){
        lastActionAnchor="["+n+'="'+cssEsc(attrs[i].value)+'"]'; return;
      }
    }
    lastActionAnchor="";
  },true);
  var branchRows = [], inviteRows = [], myInviteRows = [], memberRows = [], orgMemberRows = [], financialRows = [], financialLoadFailed = false, editingFinancialId = null, editingBranch = null, editingMemberId = null, editingCustomRoleId = null, accessTypeSel = "invite", accessRoleSel = "employee", accessPersonSel = "", accessPersonTypeSel = "invite", memberAccessPermRows = [], memberClockPolicyRows = [], inviteSetupNeeded = false, inviteeOrgRows = {}, inviteeLoadFailed = false;
  var inviteEmailState = {};
  /* ورژن 2.35: پشتیبان‌گیری / برگرداندن پشتیبان (restore-backup.js) */
  var backupState = {dest:"",branch:"",branches:{},parsed:null,fileName:"",
    busy:false,status:"",statusErr:false,emailTick:false,email:""};
  var orgSearch = "";
  var orgListSearch="", orgListShown=50, editingOrgId="";
  var memberFilters = {invitees:{q:"",role:"",branch:"",inviter:"",shown:50},orgMembers:{q:"",role:"",branch:"",inviter:"",shown:50}};
  var orgPickerOpen = false, createOrgOpen = false;
  /* ورژن 2.34: per-user preferences (Davoud Dec 20 19:43: he pinned
     Berre and the pin showed in Elina's account on the same device).
     Pins/recents/selected org/space/tab were stored under shared
     device keys, so every account on the phone shared them. They are
     now keyed by the signed-in user id; the old shared keys are
     removed (not migrated: whose pin it was is unknown, and giving
     it to whoever loads first would keep the leak). Language is
     handled the same way in app.js. */
  var selectedOrgId = "", selectedSpace = "", orgTab = "clock";
  /* ورژن 2.68: فضای شخصی موقتا حذف شد (Davoud Dec 21: «فضای
     شخصی را موقتا حذف کن»). UI/selection/recording are hidden and
     organizations only are used; the personal data model/code stays
     intact behind this flag so restoring it later is one change. */
  var PERSONAL_SPACE_ENABLED = false;
  function normalizeSelectedSpace(orgs){
    orgs=orgs||((spaces&&spaces.orgs)||[]);
    if(!orgs.some(function(o){return o.id===selectedOrgId;}))
      selectedOrgId=orgs.length?orgs[0].id:"";
    if(!PERSONAL_SPACE_ENABLED){
      selectedSpace=selectedOrgId||"";
      if(selectedSpace) savePref("selected-space",selectedSpace);
      else removePref("selected-space");
      if(selectedOrgId) savePref("selected-org",selectedOrgId);
      else removePref("selected-org");
    } else if(selectedSpace!=="personal"&&selectedOrgId){
      selectedSpace=selectedOrgId;
    } else if(!orgs.length){
      selectedSpace="personal";
    }
  }
  var pinnedOrgIds = [], recentOrgIds = [], prefsUserId = null;
  function storedIds(key){ try { var v=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(v)?v:[]; } catch(e){ return []; } }
  function prefKey(name){ var u=WGSupa.user(); return (u && u.id) ? "wg-" + name + ":" + u.id : null; }
  function savePref(name, value){ var k=prefKey(name); if(!k) return;
    try { localStorage.setItem(k, value); } catch(e) {} }
  function removePref(name){ var k=prefKey(name); if(!k) return;
    try { localStorage.removeItem(k); } catch(e) {} }
  function loadUserPrefs(){
    var u=WGSupa.user(), uid=(u && u.id) || "";
    if(uid===prefsUserId) return;
    prefsUserId=uid;
    try { ["wg-pinned-orgs","wg-recent-orgs","wg-selected-org",
      "wg-selected-space","wg-org-tab"].forEach(function(k){
        localStorage.removeItem(k); }); } catch(e) {}
    selectedOrgId=""; selectedSpace=""; orgTab="clock";
    pinnedOrgIds=[]; recentOrgIds=[];
    /* ورژن 2.51: همه تنظیمات مختص کاربر است و جدا ذخیره می‌شود
       (Davoud Dec 20: «کاربر ۲ تنظیمات را دستکاری میکند تنظیمات
       کاربر ۱ به هم میخورد»). Nothing of the previous signed-in
       user may leak into the next account on the same device:
       invite draft/template, filters, backup form, editing rows. */
    inviteDraft={orgId:"",name:"",email:"",role:"manager",branches:null,lang:"",texts:{},settingsLang:"",settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",orgChoiceId:"",emailMember:false,emailTick:false,emailTickFor:""};
    memberFilters={invitees:{q:"",role:"",branch:"",inviter:"",shown:50},orgMembers:{q:"",role:"",branch:"",inviter:"",shown:50}};
    backupState={dest:"",branch:"",branches:{},parsed:null,fileName:"",busy:false,status:"",statusErr:false,emailTick:false,email:""};
    orgSearch=""; orgPickerOpen=false; createOrgOpen=false;
    orgListSearch=""; orgListShown=50; editingOrgId="";
    editingBranch=null; editingMemberId=null; editingCustomRoleId=null; accessTypeSel="invite"; accessRoleSel="employee"; inviteeOrgRows={};
    inviteEmailState={}; branchRows=[]; inviteRows=[]; orgMemberRows=[];
    personalPhotoCount=null; personalPhotoKey="";
    if(uid){
      try { selectedOrgId=localStorage.getItem(prefKey("selected-org"))||"";
        selectedSpace=localStorage.getItem(prefKey("selected-space"))||"";
        if(!PERSONAL_SPACE_ENABLED&&selectedSpace==="personal") selectedSpace="";
        orgTab=localStorage.getItem(prefKey("org-tab"))||"clock"; } catch(e) {}
      if(["clock","invites","branches","orgs","access","settings","backup","user"].indexOf(orgTab)<0) orgTab="clock";
      pinnedOrgIds=storedIds(prefKey("pinned-orgs"));
      recentOrgIds=storedIds(prefKey("recent-orgs"));
    }
    try { document.dispatchEvent(new Event("wg-user-change")); } catch(e) {}
  }
  function saveOrgPrefs(){
    savePref("pinned-orgs", JSON.stringify(pinnedOrgIds));
    savePref("recent-orgs", JSON.stringify(recentOrgIds));
  }
  loadUserPrefs();
  try{window.addEventListener("online",function(){syncClockQueue().then(loadClockRows).then(render);});}catch(e){}
  var inviteDraft = {orgId:"",name:"",email:"",role:"manager",branches:null,lang:"",texts:{},settingsLang:"",settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",orgChoiceId:"",emailMember:false,emailTick:false,emailTickFor:""};
  /* Personal invitation link (?invite=<uuid>): registration shows only for
     a valid pending invitation; public landing is sign-in only. */
  var inviteLinkId=""; try{ inviteLinkId=new URLSearchParams(location.search).get("invite")||""; }catch(e){}
  var inviteLink = inviteLinkId ? {state:"checking",email:"",org:""} : null;
  var inviteLogin = false; /* 2.24: chose login from invite registration; invite param stays, so reopening the link shows registration again */
  var bootstrapNeeded = false; /* ورژن 2.49: fresh app, no user at all */
  function inviteCanRegister(){ return !!(inviteLink && inviteLink.state==="valid" && !inviteLink.hasAccount); }
  function canRegister(){ return inviteCanRegister() || bootstrapNeeded; }
  /* ورژن 2.4: the ?invite= link must not linger in the address bar/tab.
     It survived confirmation return, sign-in and sign-out, so reopening
     the tab showed the create-account form again for an existing account.
     Clear it once the link is used, invalid, or a session exists. */
  function clearInviteParam(){
    inviteLinkId=""; inviteLink=null; inviteLogin=false; mode="in";
    try{
      var q=new URLSearchParams(location.search);
      if(q.has("invite")){ q.delete("invite");
        history.replaceState(null,"",location.pathname+(q.toString()?"?"+q.toString():"")); }
    }catch(e){}
  }
  function personalInviteLink(id){
    var base=WGSupa.redirectTo()||location.href.split("?")[0];
    return id ? base+"?invite="+encodeURIComponent(id) : base;
  }

  function publicHtml() {
    return '<section class="hero"><h2>' + t("welcome") + "</h2><p>" + t("intro") + "</p></section>";
  }
  /* ورژن 2.47: فعلا نقش مدیر برنامه در همه‌ی مجموعه‌ها فقط
     مدیر برنامه است (Davoud Dec 20: «فعلا نقشم در همه آنها
     مدیر برنامه است»). Even if a membership role exists, it is
     never shown for the program manager in selector/header. */
  function myRoleLabel(o){
    if(spaces&&spaces.owner){
      return t("platformManager");
    }
    return t("role")+": "+roleLabelFor(o,o.myRole);
  }
  function orgItemHtml(o) {
    var pinned = pinnedOrgIds.indexOf(o.id) >= 0;
    var sel = o.id === selectedOrgId && (PERSONAL_SPACE_ENABLED ? selectedSpace !== "personal" : true);
    return '<div class="orgItem' + (sel ? ' isSelected' : '') + '" role="option" aria-selected="' + sel + '">' +
      '<button class="orgItemMain" type="button" data-select-org="' + esc(o.id) + '">' +
      '<span class="orgItemText"><strong>' + esc(o.name) + '</strong>' +
      '<span class="orgItemMeta">' + esc(o.currency || "CAD") + ' · ' + esc(myRoleLabel(o)) + (o.blocked ? ' · ' + esc(t("blockedOrg")) : '') + (pinned ? ' · ' + esc(t("pinned")) : '') + '</span></span>' +
      '<span class="orgCheck" aria-hidden="true">' + (sel ? '✓' : '') + '</span></button>' +
      '<button class="pinBtn" type="button" data-pin-org="' + esc(o.id) + '" aria-pressed="' + pinned +
      '" aria-label="' + esc(t(pinned ? "unpinOrg" : "pinOrg")) + '" title="' +
      esc(t(pinned ? "unpinOrg" : "pinOrg")) + '">' + (pinned ? "★" : "☆") + "</button></div>";
  }
  function orgItemsHtml() {
    var orgs = (spaces && spaces.orgs) || [];
    var result = WGOrgSearch.search(orgs, orgSearch, pinnedOrgIds, recentOrgIds, selectedOrgId);
    var pinned = result.matches.filter(function(o){ return pinnedOrgIds.indexOf(o.id) >= 0; });
    var rest = result.matches.filter(function(o){ return pinnedOrgIds.indexOf(o.id) < 0; });
    var html = "";
    if (pinned.length)
      html += '<p class="orgGroupLabel pinnedLabel">★ ' + t("pinned") + '</p>' +
        pinned.map(orgItemHtml).join("");
    if (rest.length)
      html += '<p class="orgGroupLabel">' + t(pinned.length ? "allOrganizations" : "organizations") + '</p>' +
        rest.map(orgItemHtml).join("");
    if (orgs.length && !result.matches.length)
      html += '<p class="small orgNoMatch">' + t("noOrgMatch") + "</p>";
    return html;
  }
  function currentSpaceLabel() {
    var o = selectedOrg();
    if (!o) return t("organizations");
    if (PERSONAL_SPACE_ENABLED && selectedSpace === "personal") return t("personal");
    return o.name;
  }
  function currentSpaceMeta() {
    var o = selectedOrg();
    if (!o) return t("noOrgsUser");
    if (PERSONAL_SPACE_ENABLED && selectedSpace === "personal") return t("personal");
    return (o.blocked ? t("blockedOrg") + " · " : "") + (pinnedOrgIds.indexOf(o.id) >= 0 ? "★ " + t("pinned") + " · " : "") + (o.currency || "CAD") + " · " + myRoleLabel(o);
  }
  function personalMatchesSearch() {
    var q = WGOrgSearch.normalize(orgSearch);
    if (!q) return true;
    return [STR.en.personal, STR.fa.personal, STR.tr.personal].some(function (label) {
      var name = WGOrgSearch.normalize(label);
      return name.indexOf(q) >= 0 ||
        WGOrgSearch.squeeze(name).indexOf(WGOrgSearch.squeeze(q)) >= 0;
    });
  }
  /* ورژن 2.55: کومبوی فضاهای من موقع پایین کشیدن گیر می‌کرد
     (Davoud Dec 20: «کومبو فضاهای من را دوست ندارم موقع پایین
     کشیدن گیر میکند» + «یک فکر دیگر بکن»). It is now a bottom
     sheet: tap فضاهای من, sheet rises with search, فضای شخصی +
     organizations, star pin, selected check, close button and
     smooth touch scroll. No stuck dropdown overlay. */
  function orgPickerHtml(orgs) {
    var personalSel = PERSONAL_SPACE_ENABLED && (selectedSpace === "personal" || !orgs.length);
    var sheet = !orgPickerOpen ? "" :
      '<div class="orgSheetBackdrop hybridSheetBackdrop" id="orgPickerPanel" data-hybrid-org-sheet="1" role="dialog" aria-modal="true" aria-label="' + esc(t("chooseSpace")) + '">' +
      '<div class="orgSheet hybridSheet" role="listbox" aria-label="' + esc(t("chooseSpace")) + '">' +
      '<div class="orgSheetHead"><strong>' + t("mySpaces") + '</strong>' +
      '<button class="orgSheetClose" id="orgSheetClose" type="button" aria-label="' + esc(t("closeSheet")) + '" title="' + esc(t("closeSheet")) + '">×</button></div>' +
      '<div class="orgSearchWrap"><span class="orgSearchIcon" aria-hidden="true">⌕</span>' +
      '<input id="orgSearch" name="org-search" type="search" autocomplete="off" value="' + esc(orgSearch) +
      '" placeholder="' + esc(t("searchOrg")) + '" aria-label="' + esc(t("searchOrg")) + '">' +
      '<button class="orgSearchClear" id="orgSearchClear" type="button" aria-label="' + esc(t("clearSearch")) +
      '" title="' + esc(t("clearSearch")) + '"' + (orgSearch ? "" : " hidden") + '>×</button></div>' +
      '<p class="small orgCount" id="orgCount"></p>' +
      '<div class="orgSheetList">' +
      (PERSONAL_SPACE_ENABLED ?
      '<div class="orgItem personalItem' + (personalSel ? ' isSelected' : '') + '" id="personalSpaceItem" role="option" aria-selected="' + personalSel + '"' + (personalMatchesSearch() ? '' : ' hidden') + '>' +
      '<button class="orgItemMain" type="button" data-select-personal="1">' +
      '<span class="orgItemText"><strong>' + t("personal") + '</strong>' +
      '<span class="orgItemMeta">' + t("personal") + '</span></span>' +
      '<span class="orgCheck" aria-hidden="true">' + (personalSel ? '✓' : '') + '</span></button></div>' : '') +
      '<div class="orgItems" id="orgRows">' + orgItemsHtml() + '</div>' +
      '</div></div></div>';
    return '<div class="orgPicker hybridChoice" id="orgPicker" data-hybrid-org-choice="1">' +
      '<label class="f" for="orgPickerBtn">' + t("currentSpace") + '</label>' +
      '<button class="orgPickerBtn hybridChoiceBtn" id="orgPickerBtn" data-hybrid-choice="1" type="button" aria-haspopup="dialog" aria-expanded="' + orgPickerOpen + '">' +
      '<span class="orgPickerText"><strong>' + esc(currentSpaceLabel()) + '</strong>' +
      '<span>' + esc(currentSpaceMeta()) + '</span></span>' +
      '<span class="orgPickerChevron" aria-hidden="true">▾</span></button>' + sheet + '</div>';
  }
  function spacesHtml() {
    if (!spaces) return '<p class="small">' + t("checking") + "</p>";
    var orgs = spaces.orgs || [];
    normalizeSelectedSpace(orgs);
    var empty = orgs.length ? "" : (spaces.owner
      ? '<p class="small">' + t("noOrgs") + "</p>"
      : '<div class="msg ok" role="status">' + esc(t("noOrgNotice").replace("{email}", (WGSupa.user()||{}).email || "")) + "</div>");
    var nav=bottomNavHtml();
    /* ورژن 2.60: ساخت مجموعه داخل تب مجموعه‌ها است، نه در کارت
       فضاهای من که بالای همه‌ی تب‌ها (از جمله تنظیمات) دیده می‌شد
       (Davoud Dec 21: «این نباید در قسمت ساخت مجموعه ها باشد؟»). */
    return '<section class="card" id="spacesCard"><h2>' + t("mySpaces") + "</h2>" + orgPickerHtml(orgs) + empty + "</section>" + myInvitesHtml() + orgPanelsHtml() + (orgTab==="invites"?myInviteesHtml()+orgMembersHtml():"") + nav;
  }

  function selectedOrg(){ return spaces && (spaces.orgs||[]).find(function(o){return o.id===selectedOrgId;}); }
  function activeOrg(){ return (PERSONAL_SPACE_ENABLED&&selectedSpace==="personal") ? null : selectedOrg(); }
  function isOrgBlocked(o){ return !!(o && o.blocked); }
  function canManageOrg(){ var o=activeOrg(); return !!(spaces && o && (spaces.owner || (!isOrgBlocked(o) && o.myRole==="manager"))); }
  /* ورژن 2.39: مدیر فروش هم امکان دعوت دارد (Davoud Dec 20:
     «مدیر فروش امکان دعوت ندارد؟») within his organization/بخش
     scope. معاون مدیر و حسابدار دعوت ندارند. */
  /* ورژن 2.41: which roles may invite is defined per organization by
     its manager (Settings checkboxes, stored in
     organizations.payroll_rules.inviteRoles). Default: مدیر فروش on,
     others off. مدیر مجموعه and مدیر برنامه always can invite. */
  var INVITE_ROLE_KEYS=["assistant_manager","sales_manager","store_manager","supervisor","accountant","hr","salesperson","warehouse_worker","driver","installer","employee"];
  /* ورژن 2.69: نقش‌های عمومی همه‌ی مجموعه‌ها. مدیر برنامه جدا و
     ثابت است؛ مدیر مجموعه بالاترین نقش داخل مجموعه است. */
  var ROLE_RANK={manager:0,assistant_manager:1,sales_manager:2,store_manager:3,supervisor:4,accountant:5,hr:6,salesperson:7,warehouse_worker:8,driver:9,installer:10,employee:11};
  var ROLE_PERM_KEYS=["can_invite","manage_access","edit_financial_settings","view_members","view_reports","edit_records","delete_records","manage_branches","export_payroll","view_invitees","manage_members","view_records","view_branches","view_financial_settings","view_access"];
  var ACCESS_TYPES=[
    {id:"invite",label:"accessInvite",view:"view_invitees",access:"can_invite"},
    {id:"members",label:"accessMembers",view:"view_members",access:"manage_members"},
    {id:"reports",label:"accessReports",view:"view_reports",access:"export_payroll"},
    {id:"records",label:"accessRecords",view:"view_records",access:"edit_records"},
    {id:"delete_records",label:"accessDeleteRecords",view:"view_records",access:"delete_records"},
    {id:"branches",label:"accessBranches",view:"view_branches",access:"manage_branches"},
    {id:"financial",label:"accessFinancial",view:"view_financial_settings",access:"edit_financial_settings",managerGrant:true},
    {id:"access",label:"accessManage",view:"view_access",access:"manage_access",managerGrant:true}
  ];
  var COMMON_ROLE_PERMS={
    manager:{can_invite:true,manage_access:true,edit_financial_settings:true,view_members:true,view_reports:true,edit_records:true,delete_records:true,manage_branches:true,export_payroll:true},
    assistant_manager:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    sales_manager:{can_invite:true,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    store_manager:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    supervisor:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    accountant:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:false,delete_records:false,manage_branches:false,export_payroll:true},
    hr:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    salesperson:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:false,view_reports:false,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    warehouse_worker:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:false,view_reports:false,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    driver:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:false,view_reports:false,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    installer:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:false,view_reports:false,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    employee:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:false,view_reports:false,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false}
  };
  function customRolesOf(o){ return (o&&o.customRoles)||[]; }
  function customRoleOf(o,role){
    return customRolesOf(o).find(function(r){return r.role_key===role;})||null;
  }
  function isCustomRole(role){ return String(role||"").indexOf("custom:")===0; }
  function roleRankOf(o,role){
    var c=customRoleOf(o,role);
    if(c) return Number(c.rank_level)||10;
    return ROLE_RANK[role]==null?99:ROLE_RANK[role];
  }
  function rolePermsOf(o,role){
    var c=customRoleOf(o,role);
    var base=c?Object.assign({},c.perms||{},{can_invite:!!c.can_invite}):
      Object.assign({},COMMON_ROLE_PERMS[role]||{});
    var policy=(o&&o.effectiveRolePermissions)||
      ((o&&o.mySettings&&o.mySettings.rolePermissions)||{});
    if(policy&&policy[role]) Object.assign(base,policy[role]);
    if(o&&role!=="manager"){
      var inv=inviteRolesOf(o);
      if(role in inv) base.can_invite=!!inv[role];
    }
    ACCESS_TYPES.forEach(function(x){
      if(base[x.access]) base[x.view]=true;
    });
    if(role==="manager") ROLE_PERM_KEYS.forEach(function(k){base[k]=true;});
    return base;
  }
  function accessTypeOf(id){
    return ACCESS_TYPES.find(function(x){return x.id===id;})||ACCESS_TYPES[0];
  }
  function memberPermsOf(o,m){
    var perms=Object.assign({},rolePermsOf(o,m&&m.role));
    var over=Object.assign({},(m&&m.perms)||{});
    if(typeof (m&&m.can_invite_override)==="boolean")
      over.can_invite=m.can_invite_override;
    if(typeof (m&&m.manage_access_override)==="boolean")
      over.manage_access=m.manage_access_override;
    if(typeof (m&&m.edit_financial_override)==="boolean")
      over.edit_financial_settings=m.edit_financial_override;
    ACCESS_TYPES.forEach(function(x){
      [x.view,x.access].forEach(function(k){
        if(typeof over[k]==="boolean")perms[k]=over[k];
      });
      if(perms[x.access])perms[x.view]=true;
    });
    if(m&&m.role==="manager")ACCESS_TYPES.forEach(function(x){
      perms[x.view]=true;perms[x.access]=true;
    });
    return perms;
  }
  function myPermsOf(o){
    return memberPermsOf(o,{role:o&&o.myRole,
      perms:o&&o.membership&&o.membership.perms});
  }
  function roleLabelFor(o,role){
    var c=customRoleOf(o,role);
    if(c) return c.name;
    return t(role)||role||"";
  }
  function allRolesOf(o){
    var roles=ROLES.slice();
    customRolesOf(o).forEach(function(r){
      if(roles.indexOf(r.role_key)<0) roles.push(r.role_key);
    });
    return roles.sort(function(a,b){
      return roleRankOf(o,a)-roleRankOf(o,b) ||
        roleLabelFor(o,a).localeCompare(roleLabelFor(o,b));
    });
  }
  /* ورژن 2.51: تنظیمات هر کاربر جدا ذخیره می‌شود
     (public.user_settings, one row per user+organization, RLS:
     only the owner of the row can read/write it). User 2 changing
     his settings can no longer change user 1's. The مدیر مجموعه's
     own copy is the policy for his members (server
     can_invite_role reads the manager's row); the مدیر برنامه's
     copy is his personal default. Legacy organizations.
     payroll_rules is only the pre-SQL fallback/seed. */
  function rolesFrom(saved){
    saved=saved||{}; var out={};
    INVITE_ROLE_KEYS.forEach(function(r){ out[r]=(r in saved)?!!saved[r]:(r==="sales_manager"); });
    Object.keys(saved).forEach(function(r){
      if(isCustomRole(r)) out[r]=!!saved[r];
    });
    return out;
  }
  function mySettingsOf(o){ return (o&&o.mySettings)||{}; }
  function ownInviteRolesOf(o){
    var mine=mySettingsOf(o).inviteRoles;
    if(mine) return rolesFrom(mine);
    return rolesFrom(o&&o.payroll_rules&&o.payroll_rules.inviteRoles);
  }
  function inviteRolesOf(o){
    if(o&&o.effectiveInviteRoles) return rolesFrom(o.effectiveInviteRoles);
    if(o&&o.myRole==="manager") return ownInviteRolesOf(o);
    return rolesFrom(o&&o.payroll_rules&&o.payroll_rules.inviteRoles);
  }
  function defaultRoleCanInvite(o,role){
    if(role==="manager") return true;
    /* ورژن 2.53: default always from the governing policy;
       using a personal copy here saved accidental explicit
       exceptions that defeated the manager's uncheck. */
    var saved=inviteRolesOf(o);
    if(role in saved) return !!saved[role];
    return !!rolePermsOf(o,role).can_invite;
  }
  function roleCanInvite(o,role){
    if(role==="manager") return true;
    var saved=inviteRolesOf(o);
    if(role in saved) return !!saved[role];
    return !!rolePermsOf(o,role).can_invite;
  }
  /* ورژن 2.45: per-person exception overrides the role default:
     membership.perms.can_invite true/false; absent = settings. */
  function myCanInviteOverride(o){
    var perms=o&&o.membership&&o.membership.perms;
    return perms&&typeof perms.can_invite==="boolean"?perms.can_invite:null;
  }
  function canInvite(){ var o=activeOrg(); if(!(spaces&&o)) return false;
    if(spaces.owner) return true;
    if(isOrgBlocked(o)) return false;
    if(o.myRole==="manager") return true;
    var ov=myCanInviteOverride(o);
    return ov!==null?ov:roleCanInvite(o,o.myRole); }
  function myManageAccessOverride(o){
    var perms=o&&o.membership&&o.membership.perms;
    return perms&&typeof perms.manage_access==="boolean"?perms.manage_access:null;
  }
  function canManageAccess(){ var o=activeOrg();
    /* مدیر برنامه دسترسی‌ها، نقش‌های اختصاصی و اعضای مجموعه را
       نمی‌بیند؛ فقط مدیر مجموعه یا شخص تعیین‌شده‌ی او. */
    if(!(spaces&&o)||spaces.owner) return false;
    if(isOrgBlocked(o)) return false;
    if(o.myRole==="manager") return true;
    var ov=myManageAccessOverride(o);
    return !!myPermsOf(o).manage_access; }
  function canDesignateAccess(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole==="manager"); }
  function canEditUsers(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&(o.myRole==="manager"||myPermsOf(o).manage_members)); }
  function canSeeReports(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&(o.myRole==="manager"||myPermsOf(o).view_reports||myPermsOf(o).export_payroll)); }
  function canManagePayItems(){
    var o=activeOrg(), p=o?myPermsOf(o):{};
    return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&
      (o.myRole==="manager"||o.myRole==="accountant"||
       p.edit_financial_settings||p.edit_records||p.manage_members));
  }
  function canManualClock(){
    var o=activeOrg(), p=o?myPermsOf(o):{};
    return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&
      (["manager","assistant_manager","accountant","hr","store_manager"]
        .indexOf(o.myRole)>=0||p.edit_records||p.manage_members));
  }
  function clockPolicyOf(m){
    var id=m&&(m.membership_id||m.id);
    var row=(memberClockPolicyRows||[]).find(function(x){return x.membership_id===id;});
    return {photo_policy:(row&&row.photo_policy)||(m&&m.photo_policy)||"required",
      location_policy:(row&&row.location_policy)||(m&&m.location_policy)||"required"};
  }
  function clockPolicyHtml(m,prefix){
    if(!m||!(m.membership_id||m.fromOrgMembers)) return "";
    var pol=clockPolicyOf(m);
    return '<label class="checkRow"><input type="checkbox" id="'+prefix+'PhotoPolicy"'+
      (pol.photo_policy!=="off"?" checked":"")+'><span>'+esc(t("employeePhoto"))+'</span></label>'+
      '<label class="checkRow"><input type="checkbox" id="'+prefix+'LocationPolicy"'+
      (pol.location_policy!=="off"?" checked":"")+'><span>'+esc(t("employeeLocation"))+'</span></label>'+
      '<p class="small">'+esc(t("employeeClockPolicyNote"))+'</p>';
  }
  function myFinancialOverride(o){
    var perms=o&&o.membership&&o.membership.perms;
    return perms&&typeof perms.edit_financial_settings==="boolean"?perms.edit_financial_settings:null;
  }
  function hasFinancialPermission(o){
    o=o||activeOrg();
    if(!(spaces&&o)||spaces.owner||isOrgBlocked(o)) return false;
    if(o.myRole==="manager") return true;
    var ov=myFinancialOverride(o);
    return !!myPermsOf(o).edit_financial_settings;
  }
  function canViewAccess(){ var o=activeOrg();
    if(!(spaces&&o)||spaces.owner||isOrgBlocked(o)) return false;
    return canManageAccess()||!!myPermsOf(o).view_access; }
  function hasFinancialView(o){ o=o||activeOrg();
    if(!(spaces&&o)||spaces.owner||isOrgBlocked(o)) return false;
    return hasFinancialPermission(o)||
      !!myPermsOf(o).view_financial_settings; }
  function canSeeAccessTab(){
    return canViewAccess()||hasFinancialView(); }
  function canEditOwnFinancial(){ var o=activeOrg(); return !!(o&&!spaces.owner&&(o.myRole==="manager"||hasFinancialPermission(o))); }
  function memberFinancialOverride(m){
    if(m&&typeof m.edit_financial_override==="boolean") return m.edit_financial_override;
    var perms=m&&m.perms;
    return perms&&typeof perms.edit_financial_settings==="boolean"?perms.edit_financial_settings:null;
  }
  function memberFinancialChecked(m){
    if(m&&m.role==="manager") return true;
    var ov=memberFinancialOverride(m);
    return ov!==null?ov:!!rolePermsOf(memberOrg(m),m&&m.role).edit_financial_settings;
  }
  function permFinancialValue(checked,o,role){
    if(role==="manager") return "";
    return checked===!!rolePermsOf(o,role).edit_financial_settings?"":String(!!checked);
  }
  function canEditFinancialMember(m){
    var o=activeOrg(); if(!(spaces&&o&&m)||spaces.owner||isOrgBlocked(o)) return false;
    if(typeof m.can_edit_financial==="boolean") return m.can_edit_financial;
    var me=(WGSupa.user()||{}), myRank=roleRankOf(o,o.myRole), rank=roleRankOf(o,m.role);
    if(m.user_id&&m.user_id===me.id) return canEditOwnFinancial();
    if(o.myRole==="manager") return true;
    if(rank<myRank) return false;
    var myEmail=String(me.email||"").toLowerCase();
    var directInvitee=!m.fromOrgMembers||(myEmail&&String(m.inviter_email||"").toLowerCase()===myEmail);
    if(directInvitee) return true;
    return hasFinancialPermission(o)&&rank>myRank;
  }
  /* ورژن 2.49: دسترسی‌های شخصی با چک‌باکس تنظیم می‌شوند نه
     کومبوباکس (Davoud Dec 20). تیک پیش‌فرض از تنظیمات مجموعه و
     نسبت به نقش است؛ تغییر آن استثنای شخصی می‌گذارد و برگرداندن
     به پیش‌فرض استثنا را پاک می‌کند. */
  function permInviteValue(checked,o,role){
    return checked===defaultRoleCanInvite(o,role)?"":String(!!checked);
  }
  function memberPermOverride(m){
    if(m&&typeof m.can_invite_override==="boolean") return m.can_invite_override;
    var perms=m&&m.perms;
    return perms&&typeof perms.can_invite==="boolean"?perms.can_invite:null;
  }
  function memberOrg(m){
    var orgs=(spaces&&spaces.orgs)||[];
    return orgs.find(function(o){return o.id===(m&&(m.membership_org_id||m.org_id));})||selectedOrg();
  }
  function memberPermChecked(m){
    var ov=memberPermOverride(m);
    return ov!==null?ov:defaultRoleCanInvite(memberOrg(m),m&&m.role);
  }
  function memberAccessOverride(m){
    if(m&&typeof m.manage_access_override==="boolean")
      return m.manage_access_override;
    var perms=m&&m.perms;
    return perms&&typeof perms.manage_access==="boolean"
      ?perms.manage_access:null;
  }
  function memberAccessChecked(m){
    if(m&&m.role==="manager") return true;
    var ov=memberAccessOverride(m);
    return ov!==null?ov:!!rolePermsOf(memberOrg(m),m&&m.role).manage_access;
  }
  function permAccessValue(checked,o,role){
    if(role==="manager") return "";
    return checked===!!rolePermsOf(o,role).manage_access
      ?"":String(!!checked);
  }
  /* ورژن 2.41: each inviter views own invitees + descendants
     recursively, with inviter shown; peers do not see each
     other's children. مدیر مجموعه/مدیر برنامه see everyone.
     Server RPC enforces the rows. */
  function canSeeOrgMembers(){ var o=activeOrg();
    return !!(spaces && o && !spaces.owner && (canInvite() || canManageAccess())); }
  /* Only roles below one's own in the hierarchy above. Employee
     may invite employee. */
  function inviteTargetRoles(org){
    var o=org||activeOrg();
    if(spaces&&spaces.owner) return ["manager"];
    if(!o) return ["employee"];
    if(o.myRole==="manager")
      return allRolesOf(o).filter(function(r){return r!=="manager";});
    var mine=roleRankOf(o,o.myRole);
    var roles=allRolesOf(o).filter(function(r){
      return r!=="manager" && roleRankOf(o,r)>mine;
    });
    return roles.length?roles:["employee"];
  }
  function myBranchScope(){ var o=activeOrg(); if(!o||spaces.owner||o.myRole==="manager") return null;
    var m=o.membership||{}; if(m.scope!=="branch") return null;
    return (m.membership_branches||[]).map(function(x){return x.branch_id;}); }
  /* Departments belong to the organization manager. The program manager
     (platform owner) never sees or manages them, even with a deputy
     membership in the organization. */
  function canManageBranches(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&(o.myRole==="manager"||myPermsOf(o).manage_branches)); }
  function canSeeBranches(org){ var o=org||activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole&&(o.myRole==="manager"||myPermsOf(o).view_branches||myPermsOf(o).manage_branches)); }
  /* ورژن 2.58: مدیر برنامه شعبه‌ها را اصلا نمی‌بیند (Davoud Dec 21:
     «پس نباید شعبه ها را هم ببینم») — no محدوده بخش checklist in
     invite/edit forms, no branch names anywhere for him; inviting
     مدیر مجموعه means all branches implicitly (null scope). */
  function isProgramManager(){ return !!(spaces&&spaces.owner); }
  function canCreateBranch(){ return canManageBranches(); }
  function canCreateStorage(){ return canManageBranches(); }
  function canWriteBranchRow(b){ return canManageBranches(); }

  var clockRows=[], clockTableRows=[], payReportRows=[], payItemRows=[], reportView="range", reportOffset=0, reportFrom="", reportTo="", payItemEmployeeSel="", editingPayItemId=null, manualEmployeeSel="", manualClockRows=[], editingSaleId=null, clockView="weekly", clockPeriodOffset=0, clockBusy=false, clockBranchSel="", clockSyncBusy=false;
  function canClock(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole); }
  function clockAllowedBranches(o){
    o=o||activeOrg(); if(!o) return [];
    var scope=myBranchScope();
    return scope?branchRows.filter(function(b){return scope.indexOf(b.id)>=0;}):branchRows.slice();
  }
  function orgDateKey(date,o){
    try{ return new Intl.DateTimeFormat("en-CA",{timeZone:(o&&o.timezone)||"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).format(date); }
    catch(e){ return date.toISOString().slice(0,10); }
  }
  function orgTimeText(value,o){
    if(!value) return "";
    try{ return new Intl.DateTimeFormat(lang(),{timeZone:(o&&o.timezone)||"America/Toronto",hour:"2-digit",minute:"2-digit"}).format(new Date(value)); }
    catch(e){ return new Date(value).toLocaleTimeString(); }
  }
  function clockQueue(){
    try{ var q=JSON.parse(localStorage.getItem(prefKey("clock-queue")||"")||"[]");
      return Array.isArray(q)?q:[]; }catch(e){ return []; }
  }
  function saveClockQueue(q){
    try{ localStorage.setItem(prefKey("clock-queue"),JSON.stringify(q)); return true; }
    catch(e){
      var slim=(q||[]).map(function(x){
        var y=Object.assign({},x); delete y.photo_data; return y;
      });
      try{ localStorage.setItem(prefKey("clock-queue"),JSON.stringify(slim)); return true; }
      catch(e2){ return false; }
    }
  }
  function clockPendingFor(o){
    return clockQueue().filter(function(x){return x.org_id===(o&&o.id);});
  }
  function clockOpenShift(o){
    var pending=clockPendingFor(o), open=null;
    (clockRows||[]).forEach(function(r){
      if(r.clock_in&&!r.clock_out&&(!open||r.clock_in>open.clock_in))open=r;
    });
    pending.forEach(function(x){
      if(x.action==="in"&&!open)
        open={clock_in:x.punched_at,branch_id:x.branch_id,pending:true};
      else if(x.action==="out"&&open)open=null;
    });
    return open;
  }
  function clockTodayRows(o){
    var today=orgDateKey(new Date(),o);
    return (clockRows||[]).filter(function(r){return r.record_date===today;});
  }
  function clockDurationText(ms){
    var mins=Math.max(0,Math.round(ms/60000));
    return Math.floor(mins/60)+":"+String(mins%60).padStart(2,"0");
  }

  function clockDateParse(key){
    var p=String(key||"").split("-").map(Number);
    return new Date(Date.UTC(p[0],(p[1]||1)-1,p[2]||1));
  }
  function clockDateAdd(key,days){
    var d=clockDateParse(key); d.setUTCDate(d.getUTCDate()+days);
    return d.toISOString().slice(0,10);
  }
  function periodForView(o,view,offset){
    var savedView=clockView,savedOffset=clockPeriodOffset;
    clockView=view;clockPeriodOffset=offset;
    var period=clockPeriod(o);
    clockView=savedView;clockPeriodOffset=savedOffset;
    return period;
  }
  function clockPeriod(o){
    var today=orgDateKey(new Date(),o), settings=personalSettings();
    if(clockView==="monthly"){
      var p=today.split("-").map(Number);
      var first=new Date(Date.UTC(p[0],p[1]-1+clockPeriodOffset,1));
      var last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0));
      return {from:first.toISOString().slice(0,10),to:last.toISOString().slice(0,10)};
    }
    if(clockView==="biweekly"){
      var anchor=/^\d{4}-\d{2}-\d{2}$/.test(settings.anchor||"")?settings.anchor:today;
      var diff=Math.floor((clockDateParse(today)-clockDateParse(anchor))/86400000);
      var start=clockDateAdd(anchor,Math.floor(diff/14)*14+clockPeriodOffset*14);
      return {from:start,to:clockDateAdd(start,13)};
    }
    var dow=clockDateParse(today).getUTCDay();
    var back=(dow-Number(settings.weekStart)+7)%7;
    var weekStart=clockDateAdd(today,-back+clockPeriodOffset*7);
    return {from:weekStart,to:clockDateAdd(weekStart,6)};
  }
  function clockTableDisplayRows(o,period){
    var rows=(clockTableRows||[]).map(function(r){
      return Object.assign({},r);
    });
    clockPendingFor(o).forEach(function(x){
      var date=orgDateKey(new Date(x.punched_at),o);
      if(date<period.from||date>period.to)return;
      if(x.action==="in"){
        rows.push({record_date:date,branch_id:x.branch_id,
          clock_in:x.punched_at,clock_out:null,pending:true});
      }else{
        var open=null;
        rows.forEach(function(r){
          if(r.clock_in&&!r.clock_out&&(!open||r.clock_in>open.clock_in))open=r;
        });
        if(open){open.clock_out=x.punched_at;open.pending=true;}
      }
    });
    return rows.sort(function(a,b){
      return String(a.clock_in||"").localeCompare(String(b.clock_in||""));
    });
  }
  function clockTableHtml(o){
    var period=clockPeriod(o), rows=clockTableDisplayRows(o,period), total=0;
    var body=rows.map(function(r){
      var ms=r.clock_in&&r.clock_out?
        new Date(r.clock_out)-new Date(r.clock_in):
        r.clock_in?Date.now()-new Date(r.clock_in):0;
      if(ms>0)total+=ms;
      var branch=branchRows.find(function(b){return b.id===r.branch_id;});
      return '<tr><td dir="ltr">'+esc(r.record_date||orgDateKey(new Date(r.clock_in),o))+'</td>'+
        '<td>'+esc(branch?branch.name:"")+'</td>'+
        '<td dir="ltr">'+esc(orgTimeText(r.clock_in,o))+'</td>'+
        '<td dir="ltr">'+esc(r.clock_out?orgTimeText(r.clock_out,o):"—")+'</td>'+
        '<td dir="ltr">'+esc(clockDurationText(ms))+(r.pending?" •":"")+'</td></tr>';
    }).join("");
    var views=[["weekly","clockWeekly"],["biweekly","clockBiweekly"],["monthly","clockMonthly"]];
    return '<h3>'+esc(t("clockTable"))+'</h3>'+
      '<div class="clockViewTabs" role="tablist">'+views.map(function(v){
        return '<button type="button" class="smallBtn'+(clockView===v[0]?" sel":"")+
          '" data-clock-view="'+v[0]+'">'+esc(t(v[1]))+'</button>';
      }).join("")+'</div>'+
      '<div class="clockPeriodNav"><button type="button" class="smallBtn" data-clock-period="-1">'+
      esc(t("clockPrevious"))+'</button><strong dir="ltr">'+esc(period.from)+' – '+esc(period.to)+
      '</strong><button type="button" class="smallBtn" data-clock-period="1">'+
      esc(t("clockNext"))+'</button>'+
      (clockPeriodOffset?'<button type="button" class="smallBtn" data-clock-period="0">'+
        esc(t("clockCurrentPeriod"))+'</button>':"")+'</div>'+
      (rows.length?'<div class="clockTableWrap"><table class="clockTable"><thead><tr><th>'+
        esc(t("clockDate"))+'</th><th>'+esc(t("clockBranch"))+'</th><th>'+esc(t("clockIn"))+
        '</th><th>'+esc(t("clockOut"))+'</th><th>'+esc(t("clockDuration"))+
        '</th></tr></thead><tbody>'+body+'</tbody><tfoot><tr><th colspan="4">'+
        esc(t("clockTotal"))+'</th><th dir="ltr">'+esc(clockDurationText(total))+
        '</th></tr></tfoot></table></div>':
        '<p class="small">'+esc(t("clockNoRows"))+'</p>');
  }

  function reportPeriod(o){
    if(reportView==="range"){
      var today=orgDateKey(new Date(),o);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(reportFrom))
        reportFrom=today.slice(0,8)+"01";
      if(!/^\d{4}-\d{2}-\d{2}$/.test(reportTo))reportTo=today;
      return {from:reportFrom<=reportTo?reportFrom:reportTo,
        to:reportFrom<=reportTo?reportTo:reportFrom};
    }
    return periodForView(o,reportView,reportOffset);
  }
  function loadPayReport(){
    var o=activeOrg(); if(!o||!canClock())return Promise.resolve();
    var period=reportPeriod(o);
    var jobs=[WGSupa.myPayRecords(o.id,period.from,period.to)
      .then(function(r){payReportRows=r||[];})
      .catch(function(){payReportRows=payReportRows||[];})];
    if(canManagePayItems())jobs.push(WGSupa.payItems(o.id)
      .then(function(r){payItemRows=r||[];})
      .catch(function(){payItemRows=[];}));
    return Promise.all(jobs);
  }
  function moneyText(v){
    var o=activeOrg();
    try{return new Intl.NumberFormat(lang(),{style:"currency",
      currency:(o&&o.currency)||"CAD"}).format(Number(v)||0);}
    catch(e){return "$"+(Number(v)||0).toFixed(2);}
  }
  function payItemCountInPeriod(r,period){
    if(!r.recurring)
      return r.record_date>=period.from&&r.record_date<=period.to?1:0;
    var start=r.record_date.slice(0,7), count=0;
    var y=Number(period.from.slice(0,4)),m=Number(period.from.slice(5,7));
    var endY=Number(period.to.slice(0,4)),endM=Number(period.to.slice(5,7));
    while(y<endY||(y===endY&&m<=endM)){
      var key=y+"-"+String(m).padStart(2,"0");
      if(key>=start)count++;
      m++;if(m>12){m=1;y++;}
    }
    return count;
  }
  function payReportHtml(o){
    var period=reportPeriod(o), settings=personalSettings();
    var shifts=payReportRows.filter(function(r){return r.type==="shift";});
    var sales=payReportRows.filter(function(r){return r.type==="sale";});
    var hours=0;
    shifts.forEach(function(r){
      if(r.clock_in&&r.clock_out)
        hours+=(new Date(r.clock_out)-new Date(r.clock_in))/3600000;
      else if(r.hours!=null)hours+=Number(r.hours)||0;
      else if(r.clock_in&&r.record_date===orgDateKey(new Date(),o))
        hours+=(Date.now()-new Date(r.clock_in))/3600000;
    });
    var base=hours*(Number(settings.rate)||0);
    var salesTotal=0,commission=0;
    sales.forEach(function(r){
      var amount=Number(r.amount)||0; salesTotal+=amount;
      var preTax=r.cash?amount:amount/(1+(Number(settings.taxRate)||0)/100);
      commission+=preTax*(Number(settings.percent)||0)/100;
    });
    var additions=0,deductions=0,itemRows=[];
    payReportRows.filter(function(r){
      return r.type==="addition"||r.type==="deduction";
    }).forEach(function(r){
      var count=payItemCountInPeriod(r,period);
      if(!count)return;
      var amount=(Number(r.amount)||0)*count;
      if(r.type==="addition")additions+=amount;else deductions+=amount;
      itemRows.push({r:r,amount:amount,count:count});
    });
    var net=base+commission+additions-deductions;
    var views=[["range","payRange"],["weekly","clockWeekly"],
      ["biweekly","clockBiweekly"],["monthly","clockMonthly"]];
    var html='<section class="card" id="payReportCard"><h2>'+
      esc(t("myPayReport"))+' · '+esc(o.name)+'</h2>'+
      '<div class="clockViewTabs" role="tablist">'+views.map(function(v){
        return '<button type="button" class="smallBtn'+
          (reportView===v[0]?" sel":"")+'" data-report-view="'+v[0]+'">'+
          esc(t(v[1]))+'</button>';
      }).join("")+'</div>';
    if(reportView==="range"){
      html+='<label class="f" for="reportFrom">'+esc(t("payFrom"))+'</label>'+
        '<input id="reportFrom" type="text" inputmode="numeric" dir="ltr" value="'+esc(period.from)+'">'+
        '<label class="f" for="reportTo">'+esc(t("payTo"))+'</label>'+
        '<input id="reportTo" type="text" inputmode="numeric" dir="ltr" value="'+esc(period.to)+'">'+
        '<button type="button" class="bigBtn teal" id="reportApply">'+esc(t("payApply"))+'</button>';
    }else{
      html+='<div class="clockPeriodNav"><button type="button" class="smallBtn" data-report-period="-1">'+
        esc(t("clockPrevious"))+'</button><strong dir="ltr">'+esc(period.from)+' – '+esc(period.to)+
        '</strong><button type="button" class="smallBtn" data-report-period="1">'+
        esc(t("clockNext"))+'</button>'+
        (reportOffset?'<button type="button" class="smallBtn" data-report-period="0">'+
          esc(t("clockCurrentPeriod"))+'</button>':"")+'</div>';
    }
    function row(label,value){
      return '<div class="branchRow"><span>'+esc(label)+'</span><strong dir="ltr">'+
        esc(value)+'</strong></div>';
    }
    html+=row(t("payHours"),clockDurationText(hours*3600000))+
      row(t("payBase"),moneyText(base))+
      row(t("paySales"),moneyText(salesTotal))+
      row(t("payCommission"),moneyText(commission))+
      row(t("payAdditions"),moneyText(additions))+
      row(t("payDeductions"),moneyText(deductions))+
      row(t("payNet"),moneyText(net))+
      '<h3>'+esc(t("paySales"))+'</h3>'+
      (sales.length?'<div class="clockTableWrap"><table class="clockTable"><thead><tr><th>'+
        esc(t("clockDate"))+'</th><th>'+esc(t("payInvoice"))+'</th><th>'+
        esc(t("payCash"))+' / '+esc(t("payCard"))+'</th><th>'+esc(t("payAmount"))+
        '</th></tr></thead><tbody>'+sales.map(function(r){
          return '<tr><td dir="ltr">'+esc(r.record_date)+'</td><td dir="ltr">'+
            esc(r.invoice||"")+'</td><td>'+esc(t(r.cash?"payCash":"payCard"))+
            '</td><td dir="ltr">'+esc(moneyText(r.amount))+' <button type="button" class="smallBtn" data-edit-sale="'+esc(r.id)+'">'+esc(t("editMember"))+'</button> <button type="button" class="smallBtn danger" data-delete-sale="'+esc(r.id)+'">'+esc(t("deleteBranch"))+'</button></td></tr>';
        }).join("")+'</tbody></table></div>':
        '<p class="small">'+esc(t("payNoSales"))+'</p>')+
      addSaleHtml(o)+
      '<h3>'+esc(t("payDeductions"))+' / '+esc(t("payAdditions"))+'</h3>'+
      (itemRows.length?itemRows.map(function(x){
        return '<div class="branchRow"><span>'+esc(x.r.title||"")+' · '+
          esc(t(x.r.type==="addition"?"payAdditions":"payDeductions"))+
          (x.count>1?' × '+x.count:"")+'</span><strong dir="ltr">'+
          esc(moneyText(x.amount))+'</strong></div>';
      }).join(""):'<p class="small">'+esc(t("payNoItems"))+'</p>');
    if(canManagePayItems())html+=payItemsManageHtml(o);
    return html+'</section>';
  }
  function payItemsManageHtml(o){
    var people=accessPeople(o);
    if((manualClockRows||[]).length)people=manualClockRows;
    if(!people.length)people=(orgMemberRows||[]).map(function(m){
      return {membership_id:m.membership_id,name:m.name,email:m.email,role:m.role};
    });
    if(!people.length)return "";
    var ids=people.map(function(m){return m.membership_id||m.id;});
    if(ids.indexOf(payItemEmployeeSel)<0)payItemEmployeeSel=ids[0];
    var editing=(payItemRows||[]).find(function(r){return r.id===editingPayItemId;});
    var opts=people.map(function(m){
      var name=m.name||m.email||"";
      return {value:m.membership_id||m.id,label:name,primary:name,
        meta:(m.email||"")+" · "+roleLabelFor(o,m.role)};
    });
    var mine=(payItemRows||[]).filter(function(r){
      return r.membership_id===payItemEmployeeSel;
    });
    return '<h3>'+esc(t("payManageItems"))+'</h3>'+
      '<label class="f">'+esc(t("payEmployee"))+'</label>'+
      hybridChoiceHtml("payItemEmployee",opts,payItemEmployeeSel,t("payEmployee"),null,true)+
      '<label class="f">'+esc(t("payDeductions"))+' / '+esc(t("payAdditions"))+'</label>'+
      hybridChoiceHtml("payItemType",[
        {value:"deduction",label:t("payDeductions"),primary:t("payDeductions")},
        {value:"addition",label:t("payAdditions"),primary:t("payAdditions")}
      ],editing?editing.type:"deduction",t("payManageItems"))+
      '<label class="f" for="payItemTitle">'+esc(t("payTitle"))+'</label>'+
      '<input id="payItemTitle" autocomplete="off" value="'+esc(editing?editing.title||"":"")+'">'+
      '<label class="f" for="payItemAmount">'+esc(t("payAmount"))+'</label>'+
      '<input id="payItemAmount" type="number" min="0" step="0.01" inputmode="decimal" dir="ltr" value="'+
      esc(editing?editing.amount:"")+'">'+
      '<label class="f" for="payItemDate">'+esc(t("clockDate"))+'</label>'+
      '<input id="payItemDate" type="text" inputmode="numeric" dir="ltr" value="'+
      esc(editing?editing.record_date:orgDateKey(new Date(),o))+'">'+
      '<label class="checkRow"><input type="checkbox" id="payItemRecurring"'+
      (editing&&editing.recurring?" checked":"")+'><span>'+esc(t("payRecurring"))+'</span></label>'+
      '<button type="button" class="bigBtn teal" id="payItemSave">'+esc(t("paySaveItem"))+'</button>'+
      (editing?'<button type="button" class="bigBtn light" id="payItemCancel">'+
        esc(t("cancelEdit"))+'</button>':"")+
      (mine.length?mine.map(function(r){
        return '<div class="branchRow"><span>'+esc(r.record_date)+' · '+
          esc(r.title||"")+' · '+esc(t(r.type==="addition"?"payAdditions":"payDeductions"))+
          (r.recurring?' · '+esc(t("payRecurring")):"")+'</span><span><strong dir="ltr">'+
          esc(moneyText(r.amount))+'</strong> '+
          '<button type="button" class="smallBtn" data-edit-pay-item="'+esc(r.id)+'">'+
          esc(t("editMember"))+'</button> '+
          '<button type="button" class="smallBtn danger" data-delete-pay-item="'+esc(r.id)+'">'+
          esc(t("deleteBranch"))+'</button></span></div>';
      }).join(""):'<p class="small">'+esc(t("payNoItems"))+'</p>');
  }

  function manualClockHtml(o){
    if(!canManualClock())return "";
    var people=(manualClockRows||[]).slice();
    if(!people.length&&o.membership)people=[{membership_id:o.membership.id,
      user_id:(WGSupa.user()||{}).id,name:inviterName(),
      email:(WGSupa.user()||{}).email||"",role:o.myRole}];
    var ids=people.map(function(m){return m.membership_id;});
    if(ids.indexOf(manualEmployeeSel)<0)manualEmployeeSel=ids[0]||"";
    var opts=people.map(function(m){
      var name=m.name||m.email||"";
      return {value:m.membership_id,label:name,primary:name,
        meta:(m.email||"")+" · "+roleLabelFor(o,m.role)};
    });
    var branchOpts=[{value:"",label:t("allBranches"),primary:t("allBranches")}]
      .concat(branchRows.map(function(b){
        return {value:b.id,label:branchLabel(b),primary:b.name,meta:branchKindLabel(b)};
      }));
    return '<h3>'+esc(t("manualClock"))+'</h3>'+
      '<label class="f">'+esc(t("payEmployee"))+'</label>'+
      hybridChoiceHtml("manualEmployee",opts,manualEmployeeSel,t("payEmployee"),null,true)+
      '<label class="f" for="manualDate">'+esc(t("clockDate"))+'</label>'+
      '<input id="manualDate" type="text" inputmode="numeric" dir="ltr" value="'+
      esc(orgDateKey(new Date(),o))+'">'+
      '<label class="f" for="manualIn">'+esc(t("clockIn"))+'</label>'+
      '<input id="manualIn" type="text" inputmode="numeric" dir="ltr" placeholder="09:00">'+
      '<label class="f" for="manualOut">'+esc(t("clockOut"))+'</label>'+
      '<input id="manualOut" type="text" inputmode="numeric" dir="ltr" placeholder="17:00">'+
      (branchRows.length?'<label class="f">'+esc(t("clockBranch"))+'</label>'+
        hybridChoiceHtml("manualBranch",branchOpts,"",t("clockBranch")):"")+
      '<button type="button" class="bigBtn teal" id="manualClockSave">'+
      esc(t("manualSave"))+'</button>';
  }
  function addSaleHtml(o){
    var editing=(payReportRows||[]).find(function(r){return r.id===editingSaleId;});
    var branchOpts=[{value:"",label:t("allBranches"),primary:t("allBranches")}]
      .concat(clockAllowedBranches(o).map(function(b){
        return {value:b.id,label:branchLabel(b),primary:b.name,meta:branchKindLabel(b)};
      }));
    return '<h3>'+esc(t("addSale"))+'</h3>'+
      '<label class="f" for="saleDate">'+esc(t("clockDate"))+'</label>'+
      '<input id="saleDate" type="text" inputmode="numeric" dir="ltr" value="'+
      esc(editing?editing.record_date:orgDateKey(new Date(),o))+'">'+
      '<label class="f" for="saleInvoice">'+esc(t("payInvoice"))+'</label>'+
      '<input id="saleInvoice" autocomplete="off" dir="ltr" value="'+
      esc(editing?editing.invoice||"":"")+'">'+
      '<label class="f" for="saleAmount">'+esc(t("payAmount"))+'</label>'+
      '<input id="saleAmount" type="number" min="0" step="0.01" inputmode="decimal" dir="ltr" value="'+
      esc(editing?editing.amount:"")+'">'+
      '<label class="checkRow"><input type="checkbox" id="saleCash"'+
      (editing&&editing.cash?" checked":"")+'><span>'+esc(t("saleCash"))+'</span></label>'+
      (clockAllowedBranches(o).length?'<label class="f">'+esc(t("clockBranch"))+'</label>'+
        hybridChoiceHtml("saleBranch",branchOpts,editing?editing.branch_id||"":"",t("clockBranch")):"")+
      '<button type="button" class="bigBtn teal" id="saleSave">'+esc(t("saleSave"))+'</button>'+
      (editing?'<button type="button" class="bigBtn light" id="saleCancel">'+
        esc(t("cancelEdit"))+'</button>':"");
  }
  function clockHtml(o){
    if(!o||!canClock()) return "";
    var rows=clockAllowedBranches(o), open=clockOpenShift(o);
    if(!rows.some(function(b){return b.id===clockBranchSel;}))
      clockBranchSel=open&&open.branch_id?open.branch_id:(rows[0]?rows[0].id:"");
    var today=clockTodayRows(o), total=0, lastOut="";
    today.forEach(function(r){
      if(r.clock_in&&r.clock_out){
        total+=new Date(r.clock_out)-new Date(r.clock_in);
        if(r.clock_out>lastOut)lastOut=r.clock_out;
      }
    });
    if(open)total+=Date.now()-new Date(open.clock_in);
    var status=open?t("workingSince").replace("{time}",orgTimeText(open.clock_in,o)):
      (lastOut?t("clockedOutAt").replace("{time}",orgTimeText(lastOut,o)):t("notClockedIn"));
    var branchHtml=rows.length>1?
      '<label class="f">'+t("clockBranch")+'</label>'+
      hybridChoiceHtml("clockBranch",rows.map(function(b){
        return {value:b.id,label:branchLabel(b),primary:b.name,meta:branchKindLabel(b)};
      }),clockBranchSel,t("clockBranch")):
      (rows.length?'<p class="small">'+esc(branchLabel(rows[0]))+'</p>':"");
    var pending=clockPendingFor(o).length;
    return '<section class="card" id="clockCard"><h2>'+t("clockTitle")+' · '+esc(o.name)+'</h2>'+
      '<p class="small">'+t("todayStatus")+' · '+esc(orgDateKey(new Date(),o))+'</p>'+
      '<div class="clockStatus">'+esc(status)+'</div>'+
      '<p class="small">'+esc(t("todayTotal").replace("{time}",clockDurationText(total)))+'</p>'+
      branchHtml+
      '<button class="bigBtn '+(open?"danger":"teal")+'" id="clockPunchBtn" type="button"'+(clockBusy?" disabled":"")+'>'+
      esc(clockBusy?t("clockBusy"):t(open?"clockOut":"clockIn"))+'</button>'+
      '<input type="file" id="clockPhotoInput" accept="image/*" capture="environment" hidden>'+
      (pending?'<p class="small">'+esc(t("pendingSync").replace("{n}",pending))+'</p>':"")+
      clockTableHtml(o)+manualClockHtml(o)+
      '</section>';
  }
  function captureClockLocation(required){
    return new Promise(function(resolve){
      if(!navigator.geolocation){resolve(null);return;}
      navigator.geolocation.getCurrentPosition(function(pos){
        resolve({lat:pos.coords.latitude,lng:pos.coords.longitude});
      },function(){resolve(null);},
      {enableHighAccuracy:true,timeout:required?10000:6000,maximumAge:30000});
    });
  }
  function stopStream(stream){
    if(stream)stream.getTracks().forEach(function(x){x.stop();});
  }
  function grabVideoFrame(stream){
    return new Promise(function(resolve){
      var video=document.createElement("video");
      video.muted=true;video.playsInline=true;video.srcObject=stream;
      var done=false;
      function finish(){
        if(done)return;done=true;
        try{
          var w=video.videoWidth||640,h=video.videoHeight||480;
          var c=document.createElement("canvas");c.width=w;c.height=h;
          c.getContext("2d").drawImage(video,0,0,w,h);resolve(c);
        }catch(e){resolve(null);}
      }
      video.onloadedmetadata=function(){
        video.play().then(function(){setTimeout(finish,250);}).catch(finish);
      };
      setTimeout(finish,3000);
    });
  }
  function cameraStream(facing){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)
      return Promise.reject(new Error("camera unavailable"));
    return navigator.mediaDevices.getUserMedia({
      video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:960}},
      audio:false});
  }
  function captureDualPhoto(){
    var rear=null,front=null;
    return cameraStream("environment").then(function(stream){
      rear=stream;
      return cameraStream("user").then(function(stream2){
        front=stream2;
        return Promise.all([grabVideoFrame(rear),grabVideoFrame(front)]);
      }).catch(function(){
        return grabVideoFrame(rear).then(function(rearCanvas){
          stopStream(rear);rear=null;
          return cameraStream("user").then(function(stream2){
            front=stream2;return grabVideoFrame(front);
          }).then(function(frontCanvas){
            return [rearCanvas,frontCanvas];
          }).catch(function(){return [rearCanvas,null];});
        });
      });
    }).catch(function(){
      return cameraStream("user").then(function(stream){
        front=stream;return grabVideoFrame(front);
      }).then(function(frontCanvas){return [null,frontCanvas];})
      .catch(function(){return [null,null];});
    }).then(function(frames){
      stopStream(rear);stopStream(front);return frames;
    });
  }
  function compositeClockPhoto(frames,action,when,o,branch,loc){
    var rear=frames&&frames[0],front=frames&&frames[1];
    var main=rear||front;if(!main)return null;
    var scale=Math.min(1,1280/main.width);
    var w=Math.round(main.width*scale),h=Math.round(main.height*scale);
    var c=document.createElement("canvas");c.width=w;c.height=h;
    var ctx=c.getContext("2d");ctx.drawImage(main,0,0,w,h);
    if(rear&&front){
      var iw=Math.round(w*0.28),ih=Math.round(iw*front.height/front.width);
      var ix=w-iw-16,iy=h-ih-58;
      ctx.fillStyle="#fff";ctx.fillRect(ix-5,iy-5,iw+10,ih+10);
      ctx.drawImage(front,ix,iy,iw,ih);
    }
    ctx.fillStyle="rgba(0,0,0,.72)";ctx.fillRect(0,h-42,w,42);
    ctx.fillStyle="#fff";ctx.font="700 20px sans-serif";
    var stamp=orgDateKey(when,o)+" "+orgTimeText(when,o)+" · "+
      t(action==="in"?"clockIn":"clockOut")+" · "+o.name+
      (branch?" · "+branch.name:"")+
      (loc?" · "+loc.lat.toFixed(5)+","+loc.lng.toFixed(5):"");
    ctx.fillText(stamp,14,h-14,w-28);
    return c.toDataURL("image/jpeg",0.82);
  }
  function clockErrorText(e){
    var text=String((e&&e.message)||e||"");
    if(/location_required/.test(text))return t("locationRequired");
    if(/outside_branch_radius/.test(text))return t("outsideRadius");
    if(/no_open_shift/.test(text))return t("noOpenShift");
    if(/clock_punch|schema cache|function.*does not exist|404/.test(text))
      return t("clockSetup");
    return friendly(e);
  }
  function syncClockQueue(){
    if(clockSyncBusy||!WGSupa.user())return Promise.resolve();
    var q=clockQueue();if(!q.length)return Promise.resolve();
    clockSyncBusy=true;
    var item=q[0];
    var send=function(photoPath){
      return WGSupa.clockPunch(item.org_id,item.branch_id,item.action,
        item.client_id,item.punched_at,item.lat,item.lng,photoPath);
    };
    var job=item.photo_data&&!item.photo_path?
      WGSupa.uploadClockPhoto(item.org_id,item.client_id,item.photo_data)
        .then(function(path){item.photo_path=path;return send(path);})
      :send(item.photo_path||null);
    return job.then(function(){
      saveClockQueue(clockQueue().filter(function(x){
        return x.client_id!==item.client_id;
      }));
      clockSyncBusy=false;
      return syncClockQueue();
    }).catch(function(e){
      clockSyncBusy=false;
      if(/failed to fetch|network/i.test(String(e&&e.message||e)))
        return;
      item.last_error=String(e&&e.message||e);
      saveClockQueue(clockQueue().map(function(x){
        return x.client_id===item.client_id?item:x;
      }));
    });
  }
  function loadClockRows(){
    var o=activeOrg();
    if(!o||!canClock()){clockRows=[];return Promise.resolve();}
    return syncClockQueue().then(function(){
      var period=clockPeriod(o);
      return Promise.all([
        WGSupa.myClockRecords(o.id),
        WGSupa.myClockTable(o.id,period.from,period.to)
      ]);
    }).then(function(all){
      clockRows=all[0]||[]; clockTableRows=all[1]||[];
    })
    .catch(function(){clockRows=clockRows||[];});
  }
  function doClockPunch(){
    var o=activeOrg();if(!o||!canClock()||clockBusy)return;
    var open=clockOpenShift(o),action=open?"out":"in";
    var rows=clockAllowedBranches(o);
    var branchId=(document.getElementById("clockBranch")||{}).value||
      clockBranchSel||(open&&open.branch_id)||(rows[0]&&rows[0].id)||null;
    if(branchRows.length&&!branchId){
      msgSeq++;msg=t("selectBranch");msgErr=true;render();return;
    }
    var branch=branchRows.find(function(b){return b.id===branchId;})||null;
    var when=new Date();
    var m=o.membership||{};
    var wantPhoto=m.photo_policy!=="off";
    var wantLoc=m.location_policy!=="off";
    clockBusy=true;render();
    var locJob=wantLoc?captureClockLocation(
      wantLoc):Promise.resolve(null);
    var photoJob=wantPhoto?captureDualPhoto():Promise.resolve([null,null]);
    Promise.all([locJob,photoJob]).then(function(parts){
      var loc=parts[0];
      if(wantLoc&&!loc)
        throw new Error("location_required");
      var photoData=null;
      try{photoData=compositeClockPhoto(parts[1],action,when,o,branch,loc);}
      catch(e){photoData=null;}
      var clientId="clock:"+(WGSupa.user()||{}).id+":"+when.getTime()+":"+
        Math.random().toString(36).slice(2,10);
      var item={org_id:o.id,branch_id:branchId,action:action,
        client_id:clientId,punched_at:when.toISOString(),
        lat:loc?loc.lat:null,lng:loc?loc.lng:null,
        photo_data:photoData,photo_path:null};
      var upload=photoData?
        WGSupa.uploadClockPhoto(o.id,clientId,photoData)
          .then(function(path){item.photo_path=path;return path;})
          .catch(function(){return null;})
        :Promise.resolve(null);
      return upload.then(function(path){
        return WGSupa.clockPunch(o.id,branchId,action,clientId,
          item.punched_at,item.lat,item.lng,path)
          .then(function(){return false;})
          .catch(function(e){
            if(/failed to fetch|network/i.test(
              String(e&&e.message||e))){
              saveClockQueue(clockQueue().concat([item]));
              return true;
            }
            throw e;
          });
      });
    }).then(function(pending){
      clockBusy=false;
      msgSeq++;msg=t(pending?"clockPending":"clockSaved");msgErr=false;
      return loadClockRows();
    }).then(render).catch(function(e){
      clockBusy=false;msgSeq++;msg=clockErrorText(e);msgErr=true;
      lastActionSection="clockCard";render();
    });
  }
  function branchKindLabel(b){ if(!b) return ""; if(b.kind==="branch") return t("branch"); if(b.kind==="storage") return t("storage"); return b.kind||""; }
  /* ورژن 2.74: همه ارزهای رایج و همه منطقه‌های زمانی IANA
     با جستجو (Davoud Dec 21). Intl gives the complete lists;
     fallbacks keep older browsers working. Existing saved
     values are always kept in the list. */
  function supportedValues(kind,fallback){
    try{
      if(typeof Intl!=="undefined"&&Intl.supportedValuesOf){
        var values=Intl.supportedValuesOf(kind);
        if(values&&values.length)return values.slice();
      }
    }catch(e){}
    return fallback.slice();
  }
  var CURRENCIES=supportedValues("currency",
    ["CAD","USD","EUR","GBP","TRY","IRR","AED","AUD","CHF","CNY","INR","JPY"]);
  var TIMEZONES=supportedValues("timeZone",
    ["America/Toronto","America/Vancouver","America/New_York","America/Chicago","America/Los_Angeles","Europe/London","Asia/Tehran","Europe/Istanbul","UTC"]);
  function currencyOptions(selected){
    var codes=CURRENCIES.slice();
    if(selected&&codes.indexOf(selected)<0)codes.unshift(selected);
    var names=null;
    try{names=new Intl.DisplayNames([lang()||"en"],{type:"currency"});}catch(e){}
    return codes.map(function(c){
      var name="";
      try{name=names?names.of(c):"";}catch(e){}
      return {value:c,label:name&&name!==c?c+" — "+name:c,primary:name&&name!==c?name:c,meta:c};
    });
  }
  function timezoneOptions(selected){
    var zones=TIMEZONES.slice();
    if(selected&&zones.indexOf(selected)<0)zones.unshift(selected);
    return zones.map(function(z){var parts=z.split("/");return {value:z,label:z.replace(/_/g," "),primary:(parts[parts.length-1]||z).replace(/_/g," "),meta:z.replace(/_/g," ")};});
  }
  var ROLES=["manager","assistant_manager","sales_manager","store_manager","supervisor","accountant","hr","salesperson","warehouse_worker","driver","installer","employee"];
  function choiceHtml(id, options, selected, fieldAttrs, title){
    return hybridChoiceHtml(id, options, selected, title || id, fieldAttrs);
  }
  /* ورژن 2.74: Davoud approved the hybrid selector («همه را تغییر
     بده عالی شد») — every combo uses it now: beautiful compact
     closed field, bottom sheet, search where useful, clear, count
     and selected check. Closed height reduced at his request. */
  function hybridChoiceHtml(id, options, selected, title, fieldAttrs, forceSearch){
    options=Array.isArray(options)?options:[];
    var cur=options.find(function(o){return o.value===selected;})||options[0]||{value:"",label:title||"",primary:title||""};
    var searchable=!!forceSearch||options.length>6;
    var count=t("memberCount").replace("{shown}",options.length).replace("{total}",options.length);
    return             '<div class="choiceWrap hybridChoice"><input type="hidden" id="'+id+'" '+(fieldAttrs||('name="'+esc(id)+'" autocomplete="off"'))+' value="'+esc(cur.value)+'">'+
      '<button class="choiceBtn hybridChoiceBtn orgPickerBtn" type="button" data-choice-btn="'+id+'" data-hybrid-choice="1" aria-haspopup="dialog" aria-expanded="false" aria-label="'+esc(title)+'">'+
      '<span class="orgPickerText"><strong data-choice-primary="'+id+'">'+esc(cur.primary||cur.label)+'</strong>'+
                  (cur.meta?'<span data-choice-meta="'+id+'">'+esc(cur.meta)+'</span>':'<span data-choice-meta="'+id+'" hidden></span>')+'</span>'+
      '<span class="orgPickerChevron" aria-hidden="true">▾</span></button>'+
      '<div class="choiceSheetBackdrop orgSheetBackdrop" data-choice-list="'+id+'" data-hybrid-sheet="1" role="dialog" aria-modal="true" aria-label="'+esc(title)+'" hidden>'+
      '<div class="choiceSheet orgSheet">'+
      '<div class="orgSheetHead"><strong>'+esc(title)+'</strong>'+
      '<button class="orgSheetClose" type="button" data-choice-close="'+id+'" aria-label="'+esc(t("closeSheet"))+'" title="'+esc(t("closeSheet"))+'">×</button></div>'+
      (searchable?'<div class="orgSearchWrap"><span class="orgSearchIcon" aria-hidden="true">⌕</span>'+
      '<input class="choiceSearch" type="search" autocomplete="off" data-choice-search="'+id+'" placeholder="'+esc(t("searchChoice"))+'" aria-label="'+esc(t("searchChoice"))+'">'+
      '<button class="orgSearchClear" type="button" data-choice-clear="'+id+'" aria-label="'+esc(t("clearSearch"))+'" title="'+esc(t("clearSearch"))+'" hidden>×</button></div>'+
      '<p class="small orgCount" data-choice-count="'+id+'" data-choice-total="'+options.length+'">'+esc(count)+'</p>':'')+
      '<div class="choiceSheetList orgSheetList" role="listbox" aria-label="'+esc(title)+'">'+
      options.map(function(o){
        var sel=o.value===cur.value;
        return '<button class="choiceItem hybridChoiceItem'+(sel?' sel isSelected':'')+'" type="button" role="option" aria-selected="'+sel+'" data-choice-id="'+id+'" data-choice-value="'+esc(o.value)+'" data-choice-text="'+esc(o.label)+'" data-choice-primary-text="'+esc(o.primary||o.label)+'" data-choice-meta-text="'+esc(o.meta||'')+'">'+
                    '<span class="choiceItemText"><strong>'+esc(o.primary||o.label)+'</strong>'+(o.meta?'<span>'+esc(o.meta)+'</span>':'')+'</span>'+
          '<span class="orgCheck" data-choice-check aria-hidden="true">'+(sel?'✓':'')+'</span></button>';
      }).join("")+
      '<p class="small choiceNoMatch" data-choice-nomatch="'+id+'" hidden>'+esc(t("noChoiceMatch"))+'</p>'+
      '</div></div></div></div>';
  }
  function roleChoice(sel,org){ var o=org||activeOrg();
    var roles=inviteTargetRoles(o);
    var cur=roles.indexOf(sel)>=0?sel:"employee";
    return choiceHtml("inviteRole", roles.map(function(r){return {value:r,label:roleLabelFor(o,r)};}), cur, null, t("inviteRole")); }
  /* ورژن 2.33: بخش‌ها در فرم دعوت قابل انتخاب‌اند (Davoud Dec 20:
     «بنظرم بخش ها برای دعوت قابل انتخاب شدن باشند»): همه بخش‌ها یا
     یک بخش مشخص با نام و نوع (مغازه/انبار/نوع دلخواه). */
  function branchLabel(b){ if(!b) return ""; var k=branchKindLabel(b); return b.name+(k?" · "+k:""); }
  /* ورژن 2.50: محدوده بخش چک‌لیست است، نه کومبوباکس تک‌انتخابی:
     «همه بخش‌ها» یا چند بخش با هم. null یعنی همه بخش‌ها؛ آرایه
     یعنی فقط همان بخش‌ها. دعوت‌کننده‌ی محدود به بخش، «همه» ندارد
     و فقط بخش‌های خودش را تیک می‌زند. */
  function branchScopeRows(){ var scope=myBranchScope();
    return scope?branchRows.filter(function(b){return scope.indexOf(b.id)>=0;}):branchRows; }
  function branchChecklistHtml(prefix, selected){
    var scope=myBranchScope(), rows=branchScopeRows();
    var all=!scope&&(!selected||!selected.length);
    var sel=selected&&selected.length?selected:(scope?rows.map(function(b){return b.id;}):[]);
    var html='<div class="branchChecklist" id="'+prefix+'List">';
    if(!scope) html+='<label class="checkRow"><input type="checkbox" id="'+prefix+'All" data-branch-all="'+prefix+'"'+(all?" checked":"")+'><span>'+esc(t("allBranches"))+'</span></label>';
    html+=rows.map(function(b){
      return '<label class="checkRow"><input type="checkbox" data-branch-check="'+prefix+'" value="'+esc(b.id)+'"'+(!all&&sel.indexOf(b.id)>=0?" checked":"")+'><span>'+esc(branchLabel(b))+'</span></label>';
    }).join("");
    return html+"</div>"+(branchRows.length?"":'<p class="small">'+t("noBranches")+"</p>");
  }
  function readBranchChecklist(prefix){
    var allEl=document.getElementById(prefix+"All");
    if(allEl&&allEl.checked) return null;
    var ids=[];
    Array.prototype.forEach.call(document.querySelectorAll('[data-branch-check="'+prefix+'"]'),function(el){
      if(el.checked) ids.push(el.value); });
    return ids;
  }
  function memberBranchIds(m){
    if(m&&Array.isArray(m.branch_ids)&&m.branch_ids.length) return m.branch_ids.slice();
    var ids=((m&&m.membership_branches)||[]).map(function(x){return x.branch_id;}).filter(Boolean);
    if(ids.length) return ids;
    return m&&m.branch_id?[m.branch_id]:null;
  }
  function branchNamesOf(ids){
    if(!ids||!ids.length) return t("allBranches");
    var names=ids.map(function(id){return branchLabel(branchRows.find(function(b){return b.id===id;}));}).filter(Boolean);
    return names.length?names.join("، "):t("inviteBranch");
  }
  function branchChoice(){
    var rows=branchScopeRows();
    if(inviteDraft.branches) inviteDraft.branches=inviteDraft.branches.filter(function(id){
      return rows.some(function(b){return b.id===id;}); });
    if(inviteDraft.branches&&!inviteDraft.branches.length) inviteDraft.branches=null;
    return branchChecklistHtml("inviteBranch", inviteDraft.branches);
  }

  /* ورژن 2.70: زبان و متن دعوت برای هر مجموعه جداست
     (Davoud Dec 21: «برای هر مجموعه جداگانه»). No organization
     name forces a language: a new organization starts with the
     current app language, then keeps its own saved language and
     templates (user_settings row for that organization, seeded
     by organizations.payroll_rules at creation). Changing one
     organization never changes another. */
  function savedTemplates(o){
    return Object.assign({},
      (o && o.payroll_rules && o.payroll_rules.inviteTemplates) || {},
      mySettingsOf(o).inviteTemplates || {});
  }
  function orgLanguage(o){
    var saved=o && o.payroll_rules &&
      (o.payroll_rules.organizationLanguage || o.payroll_rules.inviteTemplateLang);
    return saved && WGInvite.LANGUAGES.indexOf(saved)>=0 ? saved : "";
  }
  function defaultInviteLang(o){
    var saved=orgLanguage(o) || mySettingsOf(o).inviteTemplateLang;
    if(saved && WGInvite.LANGUAGES.indexOf(saved)>=0) return saved;
    return WGInvite.LANGUAGES.indexOf(lang())>=0 ? lang() : "en";
  }
  function inviteTemplateFor(o,code){
    return savedTemplates(o)[code] || WGInvite.defaultTemplate(code);
  }
  function applyOrgInviteLang(d,o,override){
    d.lang=(override && WGInvite.LANGUAGES.indexOf(override)>=0)
      ? override : defaultInviteLang(o);
    d.texts={};
    d.texts[d.lang]=inviteTemplateFor(o,d.lang);
    return d;
  }
  function ensureInviteDraft(o){
    if(!o) return inviteDraft;
    if(inviteDraft.orgId!==o.id){
      inviteDraft={orgId:o.id,name:"",email:"",role:"manager",branches:null,lang:defaultInviteLang(o),texts:{},settingsLang:defaultInviteLang(o),settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",orgChoiceId:o.id,emailMember:false,emailTick:false,emailTickFor:""};
    }
    if(!inviteDraft.orgChoiceId) inviteDraft.orgChoiceId=o.id;
    if(!inviteDraft.lang) applyOrgInviteLang(inviteDraft,orgById(inviteDraft.orgChoiceId)||o);
    if(inviteDraft.texts[inviteDraft.lang]==null)
      inviteDraft.texts[inviteDraft.lang]=inviteTemplateFor(orgById(inviteDraft.orgChoiceId)||o,inviteDraft.lang);
    if(!inviteDraft.settingsLang) inviteDraft.settingsLang=defaultInviteLang(o);
    if(inviteDraft.settingsTexts[inviteDraft.settingsLang]==null)
      inviteDraft.settingsTexts[inviteDraft.settingsLang]=inviteTemplateFor(o,inviteDraft.settingsLang);
    return inviteDraft;
  }
  /* ورژن 2.7 profile fields: first/last name, phone, gender. */
  function myProfileFields(){
    var u=WGSupa.user()||{};
    return WGProfile.fieldsOf(spaces&&spaces.profile, u.user_metadata);
  }
  function profileMissing(){
    var u=WGSupa.user()||{};
    return WGProfile.missing(spaces&&spaces.profile, u.user_metadata);
  }
  function genderChoice(id, selected){
    return choiceHtml(id, [{value:"",label:t("selectGender")},
      {value:"female",label:t("genderFemale")},
      {value:"male",label:t("genderMale")},
      {value:"prefer_not_to_say",label:t("genderSkip")}], selected||"", 'name="sex" autocomplete="sex"', t("gender"));
  }
  /* ورژن 2.22: Davoud Dec 20 — «ولی برای ثبت نام پسورد و ایمیل کافی
     است»: invite registration is ONLY locked email + password.
     Name/phone/gender are completed inside the account in
     ویرایش پروفایل («داخل اکانت که رفت اینها را کامل میکند»);
     existing values kept, prompt stays until complete. */
  function profileFieldsHtml(prefix, f){
    return '<label class="f" for="'+prefix+'First">'+t("firstName")+'</label>'+
      '<input id="'+prefix+'First" name="given-name" type="text" autocomplete="given-name" autocapitalize="words" value="'+esc(f.first_name||"")+'">'+
      '<label class="f" for="'+prefix+'Last">'+t("lastName")+'</label>'+
      '<input id="'+prefix+'Last" name="family-name" type="text" autocomplete="family-name" autocapitalize="words" value="'+esc(f.last_name||"")+'">'+
      '<label class="f" for="'+prefix+'Phone">'+t("phone")+'</label>'+
      '<input id="'+prefix+'Phone" name="tel" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="+1 416-555-0123" value="'+esc(WGProfile.formatPhone(f.phone||""))+'">'+
      '<label class="f" for="'+prefix+'Gender">'+t("gender")+'</label>'+genderChoice(prefix+"Gender", f.gender||"");
  }
  function readProfileFields(prefix){
    function v(id){ var el=document.getElementById(id); return el?el.value.trim():""; }
    return { first_name:v(prefix+"First"), last_name:v(prefix+"Last"),
      phone:WGProfile.formatPhone(v(prefix+"Phone")), gender:v(prefix+"Gender") };
  }
  function inviterName(){
    var u=WGSupa.user()||{};
    var f=myProfileFields();
    return WGProfile.composeName(f.first_name, f.last_name) ||
      (spaces && spaces.profile && spaces.profile.display_name) ||
      (u.user_metadata && u.user_metadata.display_name) ||
      String(u.email||"").split("@")[0] || "";
  }
  function inviteVars(o,langOverride,orgOverride){
    var d=ensureInviteDraft(o), L=langOverride||d.lang;
    o=orgOverride||(d.orgChoiceId&&orgById(d.orgChoiceId))||o;
    var branchName=canSeeBranches()&&d.branches&&d.branches.length ? branchNamesOf(d.branches) : "";
    return { name:d.name||"", organization:o?o.name:"", role:isCustomRole(d.role)?roleLabelFor(o,d.role):WGInvite.roleLabel(L,d.role),
      branch:branchName||WGInvite.allBranchesLabel(L),
      link:(function(){var id=d.inviteId||((inviteRows.find(function(x){return x.status==="pending"&&String(x.email).toLowerCase()===String(d.email||"").toLowerCase();})||{}).id);return id?personalInviteLink(id):personalInviteLink("")+"?invite=...";})(),
      inviter:inviterName(), email:d.email||"" };
  }
  /* ورژن 2.56: deleted user is NOT an existing account. The invitee
     link row and the old accepted invitation survive whole-user
     delete on purpose (parent email + org), so they must not count
     here; only a member row with a live user_id counts. Davoud
     Dec 21: «کاربر ۲ را حذف کرده ام چرا دعوت با ایمیل تیک ندارد؟»
     A deleted email is a non-member: ارسال ایمیل ticked + disabled. */
  function knownExistingEmail(email){
    email=String(email||"").trim().toLowerCase(); if(!email) return false;
    return (memberRows||[]).some(function(m){
      if(!m||!m.user_id) return false;
      var emails=((m.profiles&&m.profiles.user_emails)||[]).map(function(e){return String(e.email||"").toLowerCase();});
      return emails.indexOf(email)>=0 || String(m.email||"").toLowerCase()===email;
    });
  }
  /* ورژن 2.39: email tick state. Member (existing account) -> enabled,
     unchecked by default; new email -> checked and disabled. */
  function inviteEmailTickState(d){
    var email=String(d.email||"").trim().toLowerCase();
    var member=!!d.emailMember || knownExistingEmail(email);
    var checked=member ? (d.emailTickFor===email ? !!d.emailTick : false) : true;
    return {member:member,checked:checked,disabled:!member};
  }
  var inviteEmailCheckTimer=null, inviteEmailCheckFor="";
  function refreshInviteEmailTick(){
    var o=selectedOrg(); if(!o) return;
    var d=ensureInviteDraft(o), st=inviteEmailTickState(d);
    var box=document.getElementById("inviteEmailTick");
    if(box){ box.checked=st.checked; box.disabled=st.disabled; }
    var note=document.getElementById("inviteEmailTickNote");
    if(note) note.textContent=t(st.member?"inviteEmailTickMember":"inviteEmailTickNew");
  }
  function checkInviteEmailMember(){
    var o=selectedOrg(); if(!o) return;
    var d=ensureInviteDraft(o);
    var email=String(d.email||"").trim().toLowerCase();
    if(knownExistingEmail(email)){ d.emailMember=true; refreshInviteEmailTick(); return; }
    d.emailMember=false; refreshInviteEmailTick();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
    if(inviteEmailCheckTimer) clearTimeout(inviteEmailCheckTimer);
    inviteEmailCheckFor=email;
    inviteEmailCheckTimer=setTimeout(function(){
      if(!WGSupa.emailHasAccount) return;
      WGSupa.emailHasAccount(email).then(function(r){
        var member=(r===true)||(Array.isArray(r)&&r[0]===true)||!!(r&&r.email_has_account);
        if(inviteEmailCheckFor!==email) return;
        var d2=ensureInviteDraft(selectedOrg());
        if(String(d2.email||"").trim().toLowerCase()!==email) return;
        d2.emailMember=member; refreshInviteEmailTick();
      }).catch(function(){/* SQL not run yet: local detection only */});
    },400);
  }
  function invitePreviewText(o, existing, langOverride, textOverride){
    var d=ensureInviteDraft(o);
    var useLang=langOverride||d.lang;
    var text=textOverride!=null?textOverride:(d.texts[useLang]||"");
    /* ورژن 2.31: existing account -> sign in and accept, no re-register.
       Only the untouched default swaps; a custom saved template stays. */
    if(existing==null) existing=knownExistingEmail(d.email);
    if(existing && text===WGInvite.defaultTemplate(useLang)) text=WGInvite.defaultTemplate(useLang,true);
    return WGInvite.renderTemplate(text, inviteVars(o,useLang,langOverride?o:null));
  }
  function syncInviteDraftFromDom(){
    var o=selectedOrg(); if(!o) return;
    var d=ensureInviteDraft(o), el;
    if((el=document.getElementById("inviteName"))) d.name=el.value;
    if((el=document.getElementById("inviteEmail"))) d.email=el.value;
    if((el=document.getElementById("inviteRole"))) d.role=el.value;
    if(document.getElementById("inviteBranchList")){ var ids=readBranchChecklist("inviteBranch"); d.branches=ids&&ids.length?ids:null; }
    if((el=document.getElementById("inviteTemplate"))) d.settingsTexts[d.settingsLang]=el.value;
    if((el=document.getElementById("inviteEmailTick"))&&!el.disabled){
      d.emailTick=el.checked; d.emailTickFor=String(d.email||"").trim().toLowerCase(); }
  }
  function updateInvitePreview(){
    syncInviteDraftFromDom();
    var o=selectedOrg(); if(!o) return;
    var text=invitePreviewText(o);
    ["invitePreview","inviteSendPreview"].forEach(function(id){
      var el=document.getElementById(id); if(el) el.textContent=text;
    });
  }
  /* ورژن 2.55: ویرایش مجموعه داخل مجموعه‌ها است، نه تنظیمات
     (Davoud Dec 20: «ویرایش مجموعه باید داخل مجموعه ها باشد»). */
  function orgEditHtml(o){
    if(!(spaces&&spaces.owner)) return "";
    var id=esc(o.id);
    return '<div class="orgEditForm"><h2>'+t("editOrg")+' · '+esc(o.name)+'</h2>'+
      '<label class="f" for="editOrgName-'+id+'">'+t("orgName")+'</label><input id="editOrgName-'+id+'" name="organization" value="'+esc(o.name||"")+'" autocomplete="organization">'+
      '<label class="f">'+t("currency")+'</label>'+hybridChoiceHtml("editOrgCurrency-"+id,currencyOptions(o.currency||"CAD"),o.currency||"CAD",t("currency"))+
      '<label class="f">'+t("timezone")+'</label>'+hybridChoiceHtml("editOrgTz-"+id,timezoneOptions(o.timezone||"America/Toronto"),o.timezone||"America/Toronto",t("timezone"))+
      '<label class="f">'+t("orgLanguage")+'</label><p class="small langHelp">'+t("orgLanguageNote")+'</p>'+hybridChoiceHtml("editOrgLanguage-"+id,inviteLangOptions(),orgLanguage(o)||defaultInviteLang(o),t("orgLanguage"))+
      '<button class="bigBtn teal" type="button" data-save-org="'+id+'">'+t("saveOrg")+'</button></div>';
  }
  /* ورژن 2.58: one row per organization id in the list and the
     count (Davoud Dec 21 confirmed Berre is not duplicated:
     «برره دو بار نیامده», the list is 2 organizations, correct). */
  function dedupeOrgs(list){
    var seen={}, out=[];
    (list||[]).forEach(function(o){
      if(!o||!o.id) return;
      var key=o.id;
      var prev=seen[key];
      if(!prev){ seen[key]=o; out.push(o); return; }
      var score=function(x){ return (x.id===selectedOrgId?4:0)+(x.membership?2:0)+(x.myRole?1:0); };
      if(score(o)>score(prev)){ out[out.indexOf(prev)]=o; seen[key]=o; }
    });
    return out;
  }
  /* ورژن 2.60: فرم ساخت مجموعه (نام، ارز، منطقه زمانی، ایمیل
     دعوت مدیر) فقط در تب مجموعه‌ها و فقط برای مدیر برنامه.
     دکمه‌ی بستن فرم نیست (Davoud: «فکر کنم لازم نیست»):
     «＋ ساخت مجموعه» فرم را باز می‌کند و بعد از ساخت موفق، فرم
     خودکار بسته می‌شود. */
  function createOrgHtml(){
    if(!(spaces&&spaces.owner)) return "";
    var orgs=spaces.orgs||[];
    var open=createOrgOpen||!orgs.length;
    return (open ? '' :
      '<button class="bigBtn light createOrgToggle" id="createOrgToggle" type="button" aria-expanded="false">' +
      t("showCreateOrg") + "</button>") +
      '<div id="createOrgForm"' + (open ? '' : ' hidden') + '>' +
      '<label class="f">' + t("orgName") + '</label><input id="newOrgName" name="organization" autocomplete="organization">' +
      '<label class="f">' + t("currency") + '</label>' + hybridChoiceHtml("newOrgCurrency", currencyOptions("CAD"), "CAD", t("currency")) +
      '<label class="f">' + t("timezone") + '</label>' + hybridChoiceHtml("newOrgTz", timezoneOptions("America/Toronto"), "America/Toronto", t("timezone")) +
      '<label class="f">' + t("orgLanguage") + '</label><p class="small langHelp">' + t("orgLanguageNote") + '</p>' + hybridChoiceHtml("newOrgLanguage", inviteLangOptions(), WGInvite.LANGUAGES.indexOf(lang())>=0?lang():"en", t("orgLanguage")) +
      '<label class="f">' + t("managerName") + '</label><input id="newOrgMgrName" name="manager-name" autocomplete="off">' +
      '<label class="f">' + t("managerEmail") + '</label><input id="newOrgMgr" name="manager-email" type="email" inputmode="email" autocomplete="off">' +
      '<p class="small">' + t("managerDraftNote") + '</p>' +
      '<button class="bigBtn teal" id="createOrgBtn" type="button">' + t("create") + "</button></div>";
  }
  /* ورژن 2.64: جستجوی تب مجموعه‌ها هنگام تایپ فیلتر می‌کند
     (Davoud Dec 21: «جستجو کار نمیکند», wobd showed both).
     Same matcher as the space selector. */
  function organizationsHtml(){
    if(!(spaces&&spaces.owner)) return "";
    var orgs=dedupeOrgs(spaces.orgs||[]);
    var filtered=WGOrgSearch.search(orgs,orgListSearch,pinnedOrgIds,recentOrgIds,selectedOrgId).matches;
    var pg=WGMemberSearch.page(filtered,orgListShown);
    var rows=pg.rows.length?pg.rows.map(function(o){
      return '<div class="branchRow"><div><strong>'+esc(o.name)+'</strong>'+
        (o.blocked?' <span class="chip">'+t("orgBlockedChip")+'</span>':'')+
        '<div class="small">'+esc(o.currency||"CAD")+' · '+esc(o.timezone||"America/Toronto")+' · '+esc(WGInvite.languageLabel(lang(),defaultInviteLang(o),typeof WGLangNames!=="undefined"?WGLangNames:null))+'</div></div>'+
        '<span><button class="smallBtn" type="button" data-edit-org="'+esc(o.id)+'">'+t("editMember")+'</button> '+
        '<button class="smallBtn" type="button" data-block-org="'+esc(o.id)+'">'+t(o.blocked?"orgUnblock":"orgBlock")+'</button> '+
        '<button class="smallBtn danger" type="button" data-delete-org="'+esc(o.id)+'">'+t("orgDelete")+'</button></span></div>'+
        (editingOrgId===o.id?orgEditHtml(o):'');
    }).join(""):'<p class="small">'+t("orgListNoMatch")+'</p>';
    return '<section class="card" id="organizationsCard"><h2>'+t("orgsTab")+'</h2>'+createOrgHtml()+
      '<label class="f" for="orgListSearch">'+t("orgListSearch")+'</label>'+
      '<div class="orgSearchWrap"><span class="orgSearchIcon" aria-hidden="true">⌕</span>'+
      '<input id="orgListSearch" name="org-list-search" type="search" autocomplete="off" value="'+esc(orgListSearch)+'" placeholder="'+esc(t("orgListSearch"))+'" aria-label="'+esc(t("orgListSearch"))+'">'+
      '<button class="orgSearchClear" id="orgListSearchClear" type="button" aria-label="'+esc(t("clearSearch"))+'" title="'+esc(t("clearSearch"))+'"'+(orgListSearch?"":" hidden")+'>×</button></div>'+
      rows+
      '<p class="small">'+t("memberCount").replace("{shown}",filtered.length).replace("{total}",orgs.length)+'</p>'+
      (pg.hasMore?'<button class="bigBtn light" type="button" id="orgListMore">'+t("showMore")+'</button>':'')+
      '</section>';
  }
  /* ورژن 2.97/DEV 1.11: timezone, currency and organization language
     live only in organization create/edit (Davoud Dec 21). */
  function ownerSettingsHtml(){
    var o=selectedOrg();
    var dev='<section class="card" id="developerCard"><h2>Developer</h2>'+
      '<p class="small">'+(lang()==="fa"?"نسخه دولوپر جدا است و خطاها را به زبان برنامه‌نویسی نشان می‌دهد.":"Separate developer build with programming-language errors.")+'</p>'+
      '<a class="bigBtn light" href="https://ddehvan.github.io/workhours-group-dev/">'+(lang()==="fa"?"باز کردن نسخه دولوپر":"Open developer build")+'</a></section>';
    var reset='<section class="card" id="resetSettingsCard">'+
      '<p class="small">'+esc(ps("dangerHint"))+'</p>'+
      '<button type="button" class="bigBtn light" id="resetSettingsBtn">'+esc(ps("resetSettings"))+'</button></section>';
    if(!o) return reset+dev;
    return '<section class="card" id="inviteTemplateSettings">'+inviteMessageHtml(o)+'</section>'+reset+dev;
  }
  function accessMatrixHtml(o){
    if(!o||!canViewAccess()) return "";
    var type=accessTypeOf(accessTypeSel);
    var roles=allRolesOf(o);
    if(roles.indexOf(accessRoleSel)<0) accessRoleSel="employee";
    var perms=rolePermsOf(o,accessRoleSel);
    var accessOn=!!perms[type.access];
    var viewOn=accessOn||!!perms[type.view];
    var editable=canManageAccess()&&accessRoleSel!=="manager";
    var grantLocked=!!type.managerGrant&&!canDesignateAccess();
    var typeOpts=ACCESS_TYPES.map(function(x){
      return {value:x.id,label:t(x.label),primary:t(x.label)};
    });
    var roleOpts=roles.map(function(r){
      var custom=isCustomRole(r);
      return {value:r,label:roleLabelFor(o,r),
        primary:roleLabelFor(o,r),
        meta:t(custom?"accessCustomRole":"accessCommonRole")};
    });
    return '<div id="accessMatrixSettings">'+
      '<p class="small">'+t("accessNote")+'</p>'+
      '<label class="f">1. '+t("accessType")+'</label>'+
      hybridChoiceHtml("accessTypeChoice",typeOpts,type.id,t("accessType"))+
      '<label class="f">2. '+t("accessRole")+'</label>'+
      hybridChoiceHtml("accessRoleChoice",roleOpts,accessRoleSel,t("accessRole"))+
      '<label class="checkRow"><input type="checkbox" id="accessViewTick"'+
      (viewOn?" checked":"")+((!editable||accessOn)?" disabled":"")+
      '><span>'+t("accessView")+'</span></label>'+
      '<label class="checkRow"><input type="checkbox" id="accessAccessTick"'+
      (accessOn?" checked":"")+((!editable||grantLocked)?" disabled":"")+
      '><span>'+t("accessAccess")+'</span></label>'+
      (accessRoleSel==="manager"?'<p class="small">'+
        t("accessManagerFixed")+'</p>':"")+
      (grantLocked&&editable?'<p class="small">'+
        t("accessOnlyManagerGrant")+'</p>':"")+
      '<button class="bigBtn teal" id="accessMatrixSave" type="button"'+
      (editable?"":" disabled")+'>'+t("accessSave")+'</button></div>';
  }
  function customRolesHtml(o){
    if(!o||!canManageAccess()) return "";
    var selected=customRoleOf(o,accessRoleSel);
    var editing=selected||customRolesOf(o).find(function(r){
      return r.id===editingCustomRoleId;})||null;
    return '<div id="customRolesSettings"><h3>'+
      t("customRolesTitle")+'</h3>'+
      '<p class="small">'+t("customRolesNote")+'</p>'+
      '<label class="f" for="customRoleName">'+t("customRoleName")+'</label>'+
      '<input id="customRoleName" name="custom-role-name" autocomplete="off" maxlength="80" value="'+
      esc(editing?editing.name:"")+'">'+
      '<label class="f" for="customRoleLevel">'+t("customRoleLevel")+'</label>'+
      '<input id="customRoleLevel" name="custom-role-level" type="number" min="1" max="20" step="1" inputmode="numeric" value="'+
      esc(editing?editing.rank_level:9)+'">'+
      '<button class="bigBtn teal" id="customRoleSave" type="button">'+
      t(editing?"saveCustomRole":"addCustomRole")+'</button>'+
      (selected?'<button class="bigBtn light danger" type="button" data-delete-custom-role="'+
        esc(selected.id)+'">'+t("deleteBranch")+'</button>':"")+
      '</div>';
  }
  function accessPeople(o){
    var byId={}, order=[];
    function add(m){
      if(!m||m.membership_org_id!==o.id) return;
      var id=m.membership_id||m.id; if(!id) return;
      if(!byId[id]){ byId[id]={}; order.push(id); }
      var old=byId[id];
      byId[id]=Object.assign({},old,m);
      if(old.name&&!m.name)byId[id].name=old.name;
      if(old.email&&!m.email)byId[id].email=old.email;
      if(old.role&&!m.role)byId[id].role=old.role;
      if(old.pay_settings&&!m.pay_settings)
        byId[id].pay_settings=old.pay_settings;
      if(old.perms&&!m.perms)byId[id].perms=old.perms;
      if(old.is_self)byId[id].is_self=true;
    }
    if(canManageAccess())
      (orgMemberRows||[]).forEach(add);
    (financialRows||[]).forEach(add);
    if(!order.length&&o.membership&&hasFinancialView(o)){
      var me=WGSupa.user()||{};
      add({membership_id:o.membership.id,user_id:me.id,
        name:inviterName(),email:me.email||"",role:o.myRole,
        membership_org_id:o.id,
        pay_settings:o.membership.pay_settings||null,is_self:true,
        can_edit_financial:canEditOwnFinancial()});
      (orgMemberRows||[]).forEach(function(m){
        if(canEditFinancialMember(m))add(m);});
    }
    (memberAccessPermRows||[]).forEach(function(r){
      var id=r.membership_id||r.id;
      if(byId[id])byId[id].perms=r.perms||{};
    });
    (memberClockPolicyRows||[]).forEach(function(r){
      if(byId[r.membership_id]){
        byId[r.membership_id].photo_policy=r.photo_policy;
        byId[r.membership_id].location_policy=r.location_policy;
      }
    });
    return order.map(function(id){return byId[id];})
      .sort(function(a,b){
        if(!!a.is_self!==!!b.is_self)return a.is_self?-1:1;
        return String(a.name||a.email||"")
          .localeCompare(String(b.name||b.email||""));});
  }
  function accessPersonHtml(o){
    var people=accessPeople(o);
    if(!people.length)
      return '<p class="small">'+t("noAccessUsers")+'</p>';
    var ids=people.map(function(m){return m.membership_id||m.id;});
    if(ids.indexOf(accessPersonSel)<0)accessPersonSel=ids[0];
    var m=people[ids.indexOf(accessPersonSel)];
    var id=m.membership_id||m.id;
    var opts=people.map(function(x){
      var name=x.name||x.email||"";
      var meta=(x.email||"")+(x.email?' · ':'')+
        roleLabelFor(o,x.role)+(x.is_self?' · '+t("financialSelf"):'');
      return {value:x.membership_id||x.id,
        label:name+' '+meta,primary:name,meta:meta};
    });
    var html='<div id="accessPersonSettings"><h3>'+
      t("userPermsTitle")+'</h3>'+
      '<label class="f">3. '+t("accessPerson")+'</label>'+
      hybridChoiceHtml("accessPersonChoice",opts,id,
        t("accessPerson"),null,true);
    if(canManageAccess()){
      var type=accessTypeOf(accessPersonTypeSel);
      var perms=memberPermsOf(o,m);
      var fixedAccess=m.role==="manager";
      var accessOn=fixedAccess||!!perms[type.access];
      var viewOn=accessOn||!!perms[type.view];
      var grantLocked=fixedAccess||
        (!!type.managerGrant&&!canDesignateAccess());
      var typeOpts=ACCESS_TYPES.map(function(x){
        return {value:x.id,label:t(x.label),primary:t(x.label)};
      });
      html+='<p class="small">'+t("userPermsNote")+'</p>'+
        '<label class="f">'+t("accessType")+'</label>'+
        hybridChoiceHtml("accessPersonTypeChoice",typeOpts,type.id,
          t("accessType"))+
        '<label class="checkRow"><input type="checkbox" '+
        'id="accessPersonViewTick"'+(viewOn?" checked":"")+
        ((grantLocked||accessOn)?" disabled":"")+'><span>'+
        t("accessView")+'</span></label>'+
        '<label class="checkRow"><input type="checkbox" '+
        'id="accessPersonAccessTick"'+(accessOn?" checked":"")+
        (grantLocked?" disabled":"")+'><span>'+
        t("accessAccess")+'</span></label>'+
        (fixedAccess?'<p class="small">'+
          t("accessManagerFixed")+'</p>':
          grantLocked?'<p class="small">'+
          t("accessOnlyManagerGrant")+'</p>':"")+
        (fixedAccess?"":'<button class="bigBtn teal" type="button" '+
        'data-save-user-perms="'+esc(id)+'">'+
        t("saveUserPerms")+'</button>');
    }
    if(canManageAccess()||canEditUsers()){
      html+='<h3>'+esc(t("employeePhoto"))+'</h3>'+clockPolicyHtml(m,"access")+
        '<button class="bigBtn teal" type="button" data-save-clock-policy="'+esc(id)+'">'+
        t("saveUserPerms")+'</button>';
    }
    var finIds=(financialRows||[]).map(function(x){
      return x.membership_id||x.id;});
    var canFin=finIds.indexOf(id)>=0||canEditFinancialMember(m)||
      (m.is_self&&canEditOwnFinancial());
    if(canFin){
      html+='<h3>'+t("financialSettingsTitle")+'</h3>'+
        '<p class="small">'+t("financialSettingsNote")+'</p>'+
        '<button class="bigBtn light" type="button" '+
        'data-edit-financial="'+esc(id)+'">'+
        t("editFinancial")+'</button>'+
        (editingFinancialId===id?
          '<div class="memberEditForm">'+
          memberPayHtml(m,"financialEdit")+
          '<button class="bigBtn teal" type="button" '+
          'data-save-financial="'+esc(id)+'">'+
          t("saveFinancial")+'</button>'+
          '<button class="bigBtn light" type="button" '+
          'data-cancel-financial="1">'+t("cancelEdit")+
          '</button></div>':'');
    }
    return html+'</div>';
  }
  function accessHtml(o){
    if(!o||!canSeeAccessTab()) return "";
    return '<section class="card" id="accessSettings"><h2>'+
      t("accessTab")+' · '+esc(o.name)+'</h2>'+
      accessMatrixHtml(o)+
      (canManageAccess()?customRolesHtml(o):"")+
      accessPersonHtml(o)+'</section>';
  }
  function inviteLangOptions(){
    return WGInvite.LANGUAGES.map(function(code){
      var label=WGInvite.languageLabel(lang(),code,typeof WGLangNames!=="undefined"?WGLangNames:null);
      return {value:code,label:label,primary:label.replace(/\s*\([A-Z]{2}\)\s*$/,""),meta:code.toUpperCase()};
    });
  }
  function inviteMessageHtml(o){
    var d=ensureInviteDraft(o);
    var langOpts=inviteLangOptions();
    var vars=WGInvite.VARIABLES.map(function(v){
      return '<button class="chip varChip" type="button" data-insert-var="'+v+'">{{'+v+'}}</button>';}).join("");
    return '<h2 style="margin-top:18px">'+t("inviteMsg")+'</h2><p class="small">'+t("sendNote")+'</p>'+
      '<label class="f">'+t("templateLang")+'</label><p class="small langHelp">'+t("templateLangNote")+'</p>'+hybridChoiceHtml("inviteTemplateLang",langOpts,d.settingsLang,t("templateLang"))+
      '<label class="f" for="inviteTemplate">'+t("templateText")+'</label>'+
      '<textarea id="inviteTemplate" name="invite-template" autocomplete="off" rows="9" dir="auto">'+esc(d.settingsTexts[d.settingsLang])+'</textarea>'+
      '<p class="small">'+t("variables")+'</p><p>'+vars+'</p>'+
      '<label class="f">'+t("preview")+'</label><div id="invitePreview" class="previewBox" dir="auto">'+esc(invitePreviewText(o,null,d.settingsLang,d.settingsTexts[d.settingsLang]))+'</div>'+
      '<button class="bigBtn teal" id="inviteCopy" type="button">'+t("copyMsg")+'</button>'+
      '<button class="bigBtn light" id="inviteShare" type="button">'+t("shareMsg")+'</button>'+
      (canManageOrg()?'<button class="bigBtn light" id="inviteTemplateSave" type="button">'+t("saveTemplate")+'</button>'+
      '<button class="bigBtn light" id="inviteTemplateReset" type="button">'+t("resetTemplate")+'</button>':'');
  }
  function myInvitesHtml(){
    if(!myInviteRows.length && !inviteSetupNeeded) return "";
    var rows=myInviteRows.map(function(inv){return '<div class="spaceRow"><span>'+esc(inv.org_name||"")+' · '+esc(roleLabelFor(orgById(inv.org_id)||selectedOrg(),inv.role))+'</span><button class="smallBtn" type="button" data-accept-invite="'+esc(inv.id)+'">'+t("acceptInvite")+'</button></div>';}).join("");
    return '<section class="card" id="myInvitesCard"><h2>'+t("myInvites")+'</h2>'+rows+(inviteSetupNeeded?'<div class="msg err" role="status">'+esc(t("errAuthGeneric"))+'</div>':'')+'</section>';
  }
  function bottomTabs(){
    /* ورژن 2.53 (Davoud Dec 20): «همه باید تنظیمات و پشتیبانگیری
       داشته باشند» — every user/role has تنظیمات and پشتیبان tabs.
       Settings content is personalized: مدیر فروش and others see
       only their own personal settings (previous app menu, عینا);
       مدیر مجموعه/مدیر برنامه also see their own organization
       settings. دعوت‌ها still only with invite permission. */
    var backup=["backup",t("backupTab")];
    var settings=["settings",t("settings")];
    if(!spaces) return [settings,backup,["user",t("userTab")]];
    var tabs=[];
    if(canClock()) tabs.push(["clock",t("clockTab")],["report",t("myPayReport")]);
    if(canManageOrg()||canInvite()) tabs.push(["invites",t("invites")]);
    if(spaces.owner) tabs.push(["orgs",t("orgsTab")]);
    if(canSeeBranches()) tabs.push(["branches",t("branches")]);
    if(canSeeAccessTab()) tabs.push(["access",t("accessTab")]);
    tabs.push(settings,backup,["user",t("userTab")]);
    return tabs;
  }
  var NAV_ICONS={
    clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    invites:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v11H4z"/><path d="m4 7 8 6 8-6"/></svg>',
    branches:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 5.5 4h13L20 10.5"/><path d="M4 10.5a2.8 2.8 0 0 0 5.3 0 2.8 2.8 0 0 0 5.4 0 2.8 2.8 0 0 0 5.3 0"/><path d="M5.5 14v6h13v-6"/><path d="M9.5 20v-4h5v4"/></svg>',
    orgs:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10"/><path d="M2 21h20"/><path d="M8 7h4M8 11h4M8 15h4"/></svg>',
    report:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    access:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/></svg>',
    backup:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v4H4z"/><path d="M5.5 9.5v9h13v-9"/><path d="M12 12v6"/><path d="m9 15.5 3 3 3-3"/></svg>',
    user:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/></svg>'
  };
  function bottomNavHtml(){
    var tabs=bottomTabs();
    if(!tabs.some(function(tab){return tab[0]===orgTab;})) orgTab=tabs[0][0];
    return '<nav class="orgTabs bottomNav" role="tablist" aria-label="'+esc(t("userTab"))+'">'+tabs.map(function(tab){
      return '<button type="button" role="tab" aria-selected="'+(orgTab===tab[0])+'" class="'+(orgTab===tab[0]?"on sel":"")+'" data-org-tab="'+tab[0]+'">'+(NAV_ICONS[tab[0]]||"")+'<span>'+esc(tab[1])+'</span></button>';
    }).join("")+'</nav>';
  }

  /* ورژن 2.35: فرم پشتیبان عین برنامه‌ی قبلی (Davoud: «عین فرم
     پشتیبان برنامه قبلی باشد»): عنوان، توضیح، گرفتن پشتیبان،
     برگرداندن پشتیبان، ارسال با ایمیل، وضعیت، آخرین پشتیبان.
     تنها اضافه: انتخاب فضا/بخش مقصد. */
  function backupDestOptions(){
    var orgs=(spaces&&spaces.orgs)||[];
    var orgOpts=orgs.map(function(o){return {value:o.id,label:o.name};});
    return PERSONAL_SPACE_ENABLED ?
      [{value:"personal",label:t("personal")}].concat(orgOpts) : orgOpts;
  }
  function backupDestLabel(){
    var o=backupDestOptions().find(function(x){return x.value===backupState.dest;});
    var label=o?o.label:(PERSONAL_SPACE_ENABLED?t("personal"):t("organizations"));
    if(backupState.dest!=="personal"&&canSeeBranches(orgById(backupState.dest))&&backupState.branch){
      var b=(backupState.branches[backupState.dest]||[]).find(function(x){return x.id===backupState.branch;});
      if(b) label+=" · "+branchLabel(b);
    }
    return label;
  }
  function backupRows(){
    if(!backupState.parsed) return [];
    var today=new Date(), through=today.getFullYear()+"-"+
      (today.getMonth()<9?"0":"")+(today.getMonth()+1);
    return WGRestore.toRows(backupState.parsed,
      {orgId:backupState.dest==="personal"?null:backupState.dest,
       branchId:backupState.dest==="personal"?null:(backupState.branch||null)},through);
  }
  function lastBackupText(){
    var u=WGSupa.user()||{}; var v="";
    try{ v=localStorage.getItem("wg-last-backup:"+u.id+":"+backupState.dest)||""; }catch(e){}
    return v ? t("lastBackup")+" "+v : t("neverBackup");
  }
  function backupCardHtml(){
    if(typeof WGRestore==="undefined") return "";
    var opts=backupDestOptions();
    if(!opts.some(function(o){return o.value===backupState.dest;}))
      backupState.dest=selectedOrgId||(PERSONAL_SPACE_ENABLED?"personal":"");
    if(!canSeeBranches(orgById(backupState.dest))) backupState.branch="";
    var branches=backupState.dest==="personal"||!canSeeBranches(orgById(backupState.dest))?[]:(backupState.branches[backupState.dest]||[]);
    var preview="";
    if(backupState.parsed){
      var rows=backupRows(), p=WGRestore.preview(rows);
      preview='<div class="backupStatus ok" role="status">'+esc(
        t("restorePreview").replace("{n}",p.count).replace("{from}",p.from)
          .replace("{to}",p.to).replace("{dest}",backupDestLabel()))+'</div>'+
        '<button type="button" class="btn" id="restoreConfirmBtn"'+(backupState.busy?" disabled":"")+'>'+t("restoreConfirm")+'</button>'+
        '<button type="button" class="btn alt" id="restoreCancelBtn">'+t("restoreCancel")+'</button>';
    }
    return '<div class="card" id="backupCard">'+
      '<h2 id="backupTitle">'+t("backupTitle")+'</h2>'+
      '<div class="hint" id="backupHint">'+esc(t("backupHint"))+'</div>'+
      '<label class="f">'+t("backupDest")+'</label>'+
      hybridChoiceHtml("backupDest",opts,backupState.dest,t("backupDest"))+
      (backupState.dest!=="personal"&&branches.length?
        '<label class="f">'+t("backupBranch")+'</label>'+
        hybridChoiceHtml("backupBranch",[{value:"",label:t("allBranchesRestore")}].concat(branches.map(function(b){return {value:b.id,label:b.name,meta:branchKindLabel(b)};})),backupState.branch,t("backupBranch")):"")+
      '<button type="button" class="btn" id="backupBtn"'+((backupState.busy||!backupState.dest)?" disabled":"")+'>'+t("backupBtn")+'</button>'+
      '<button type="button" class="btn alt" id="importBtn"'+((backupState.busy||!backupState.dest)?" disabled":"")+'>'+t("importBtn")+'</button>'+
      '<label class="checkRow"><input type="checkbox" id="emailBackupTick"'+
        (backupState.emailTick?" checked":"")+'><span id="lblEmailBackup">'+t("emailBackupTick")+'</span></label>'+
      '<div id="emailBackupBox"'+(backupState.emailTick?"":' style="display:none"')+'>'+
        '<label class="f" for="backupEmail">'+t("backupEmail")+'</label>'+
        '<input type="email" id="backupEmail" dir="ltr" placeholder="name@example.com" value="'+esc(backupState.email)+'">'+
        '<button type="button" class="btn alt" id="emailBackupBtn">'+t("emailBackupBtn")+'</button></div>'+
      preview+
      '<div class="backupStatus'+(backupState.status?(backupState.statusErr?" err":" ok"):"")+
        '" id="backupStatus" role="status">'+esc(backupState.status)+'</div>'+
      '<input type="file" id="importFile" accept=".json,.txt,application/json" style="display:none">'+
      '<div class="hint" id="lastBackupLabel" style="margin-top:8px">'+esc(lastBackupText())+'</div>'+
      '</div>';
  }
  function loadBackupBranches(){
    var dest=backupState.dest;
    /* Only a real organization UUID may fetch branches; an empty
       destination previously produced branches?org_id=eq. repeatedly. */
    if(!WGSupa.isUuid(dest)||!canSeeBranches(orgById(dest))||backupState.branches[dest]) return;
    WGSupa.branches(dest).then(function(rows){
      backupState.branches[dest]=rows||[]; render();
    }).catch(function(){ backupState.branches[dest]=[]; });
  }
  function backupStatus(text,err){ backupState.status=cleanMsgText(text); backupState.statusErr=!!err; render();
    var el=document.getElementById("backupStatus");
    if(el&&el.getBoundingClientRect){var r=el.getBoundingClientRect(),vh=window.innerHeight||600;
      if((r.top<70||r.bottom>vh-90)&&el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"});} }
  function fetchMyRecords(orgId){
    var u=WGSupa.user()||{};
    return WGSupa.reportRecords(orgId,"2000-01-01","2100-12-31",null,u.id);
  }
  function makeBackupFile(){
    var orgId=backupState.dest==="personal"?null:backupState.dest;
    return fetchMyRecords(orgId).then(function(records){
      var mine=(records||[]).filter(function(r){
        return !backupState.branch||r.branch_id===backupState.branch;});
      var now=new Date();
      var obj=WGRestore.makeBackup(mine,now.toISOString());
      return {name:WGRestore.backupFileName(now,"2.60"),
        text:JSON.stringify(obj,null,2),count:mine.length};
    });
  }
  function saveBackupFile(f){
    var blob=new Blob([f.text],{type:"application/json"});
    var file=null;
    try{ file=new File([blob],f.name,{type:"application/json"}); }catch(e){}
    if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      return navigator.share({files:[file],title:f.name}).then(function(){return true;},
        function(e){ if(e&&e.name==="AbortError") return false; throw e; });
    }
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob); a.download=f.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
    return Promise.resolve(true);
  }
  function markBackupTaken(){
    var u=WGSupa.user()||{}, now=new Date();
    try{ localStorage.setItem("wg-last-backup:"+u.id+":"+backupState.dest,
      WGRestore.dateStr(now)+" "+now.toTimeString().slice(0,5)); }catch(e){}
  }
  function takeBackup(byEmail){
    if(!backupState.dest){ backupStatus(t("noOrgsUser"),true); return; }
    if(byEmail){
      var em=(document.getElementById("backupEmail")||{}).value||"";
      backupState.email=em.trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(backupState.email)){
        backupStatus(t("enterEmail"),true); return; }
    }
    backupState.busy=true; backupStatus(t("backingUp"),false);
    makeBackupFile().then(function(f){
      return saveBackupFile(f).then(function(saved){
        backupState.busy=false;
        if(saved){ markBackupTaken();
          backupStatus(t("backupSaved")+" "+f.name,false); }
        else render();
      });
    }).catch(function(e){ backupState.busy=false; backupStatus(friendly(e),true); });
  }
  function restoreBackup(){
    if(!backupState.dest){ backupStatus(t("noOrgsUser"),true); return; }
    var rows=backupRows();
    if(!rows.length){ backupStatus(t("restoreEmpty"),true); return; }
    var orgId=backupState.dest==="personal"?null:backupState.dest;
    backupState.busy=true; backupStatus(t("restoring"),false);
    fetchMyRecords(orgId).then(function(existing){
      var seen={};
      (existing||[]).forEach(function(r){ seen[WGRestore.dedupeKey(r)]=1;
        if(r.client_id) seen["cid:"+r.client_id]=1; });
      var fresh=rows.filter(function(r){
        return !seen[WGRestore.dedupeKey(r)]&&!seen["cid:"+r.client_id];});
      var skipped=rows.length-fresh.length, added=0;
      var chain=Promise.resolve();
      for(var i=0;i<fresh.length;i+=200){
        (function(chunk){ chain=chain.then(function(){
          return WGSupa.insertRecords(chunk).then(function(res){
            added+=Array.isArray(res)?res.length:chunk.length; }); }); })(fresh.slice(i,i+200));
      }
      return chain.then(function(){
        backupState.busy=false; backupState.parsed=null; backupState.fileName="";
        backupStatus(t("restoreDone").replace("{n}",added)
          .replace("{d}",skipped+(fresh.length-added)),false);
      });
    }).catch(function(e){ backupState.busy=false; backupStatus(friendly(e),true); });
  }
  function userPanelHtml(){
    var u=WGSupa.user()||{};
    var f=myProfileFields();
    return '<section class="card" id="userCard"><h2>'+t("userTab")+'</h2>'+
      '<p class="small">'+esc(u.email||"")+'</p>'+
      (profileMissing().length?'<div class="msg err" role="status">'+esc(t("profileIncomplete"))+'</div>':'')+
      '<h2 style="margin-top:16px">'+t("editProfile")+'</h2>'+
      /* ورژن 2.10: profile fields live in their own autocomplete=off
         form, separate from the password fields below. Sharing one
         non-form section made Android offer saved username/password
         credentials on the phone field (Davoud Dec 20 11:40). */
      '<form id="profileForm" autocomplete="off" novalidate onsubmit="return false">'+
      profileFieldsHtml("profile", f)+
      '<button class="bigBtn teal" id="profileSave" type="button">'+t("saveProfile")+'</button></form>'+
      '<h2 style="margin-top:16px">'+t("changePassword")+'</h2>'+
      '<form id="passwordForm" autocomplete="off" novalidate onsubmit="return false">'+
      '<input type="hidden" name="username" autocomplete="username" value="'+esc(u.email||"")+'">'+
      passwordField("pwCurrent","currentPassword","current-password")+
      passwordField("pwNew","newPassword","new-password")+
      pwChecklistHtml("pwRules")+
      passwordField("pwNew2","confirmNewPassword","new-password")+pwMismatchHtml("pwMismatchMsg")+
      '<button class="bigBtn teal" id="pwChangeBtn" type="button" disabled>'+t("changePassword")+'</button></form>'+
      '</section>'+
      '<section class="card"><button class="bigBtn light" id="supaOut" type="button">'+t("signOut")+'</button></section>';
  }

  /* People the program manager himself invited into this organization:
     pending invitations he created (invited_by = him) and members whose
     membership came from his invitation. People the organization manager
     invited never appear here and cannot be removed/blocked by him. */
  function isMyInviteeMember(m){
    var u=WGSupa.user()||{};
    return !!(m&&m.user_id!==u.id);
  }
  function memberName(m){
    var p=m.profiles||{};
    var emails=p.user_emails||[];
    var primary=emails.find(function(e){return e.is_primary;})||emails[0]||{};
    return WGProfile.composeName(m.first_name||p.first_name,m.last_name||p.last_name)||m.display_name||p.display_name||m.invitee_name||primary.email||m.email||"";
  }
  function memberEmail(m){
    if(m.email) return m.email;
    var emails=(m.profiles&&m.profiles.user_emails)||[];
    var primary=emails.find(function(e){return e.is_primary;})||emails[0]||{};
    return primary.email||"";
  }
  function memberBlocked(m){ return !!m.blocked||m.status==="blocked"||m.active===false||!!(m.profiles&&m.profiles.blocked); }
  /* ورژن 2.41 (Davoud): higher manager sees ALL descendants
     (Maryam invited by Elina) and can ویرایش/حذف/بلاک/ارسال
     دعوتنامه on them, not only direct invitees. Org-member rows
     are mapped to the invitee row shape; server RPCs in
     supabase/descendant-actions.sql enforce ancestor +
     org-manager + program-manager permission. */
  function orgMemberAsMember(m){
    var o=activeOrg();
    return {id:"org:"+m.membership_id, fromOrgMembers:true,
      membership_id:m.membership_id,
      membership_org_id:m.membership_org_id||(o&&o.id),
      user_id:m.user_id, email:m.email||"",
      first_name:m.first_name||"", last_name:m.last_name||"",
      display_name:m.name||"", invitee_name:m.name||"",
      role:m.role||"employee", status:m.status||"active",
      blocked:!!m.blocked, branch_id:m.branch_id||"", branch_ids:m.branch_ids||null,
      org_names:o?o.name:"", inviter_name:m.inviter_name||"",
      inviter_email:m.inviter_email||"",
      can_invite_override:(typeof m.can_invite_override==="boolean"?m.can_invite_override:null), edit_financial_override:(typeof m.edit_financial_override==="boolean"?m.edit_financial_override:null), can_edit_financial:(typeof m.can_edit_financial==="boolean"?m.can_edit_financial:null), perms:m.perms||null, pay_settings:m.pay_settings||null};
  }
  function ensureMemberLink(m){
    if(!m||!m._synthetic||!m.invitation_id)
      return Promise.resolve(m);
    return WGSupa.ensureMyInviteeLink(m.invitation_id)
      .then(function(id){
        var linkId=Array.isArray(id)?id[0]:id;
        if(linkId&&typeof linkId==="object")
          linkId=linkId.ensure_my_invitee_link||linkId.id;
        if(!linkId) throw new Error(t("inviteeLoadRetry"));
        m.id=linkId; m._synthetic=false; return m;
      });
  }
  function findMemberRow(id){
    return memberRows.find(function(x){return x.id===id;}) ||
      orgMemberRows.map(orgMemberAsMember)
        .find(function(x){return x.id===id;});
  }
  /* ورژن 2.23: the invitee's organizations, each removable on its own
     (حذف مجموعه) without deleting the whole user. Loaded when the edit
     form opens; see supabase/delete-block-user.sql. */
  function inviteeOrgsHtml(m){
    var rows=inviteeOrgRows[m.id];
    if(!rows) return "";
    var name=memberName(m)||memberEmail(m);
    var list=rows.length?rows.map(function(r){
      return '<div class="branchRow"><div><strong>'+esc(r.org_name)+'</strong> <span class="chip">'+esc(t(r.status==="blocked"?"memberBlocked":"memberActive"))+'</span>'+
        '<div class="small">'+esc(roleLabelFor(selectedOrg(),r.role))+'</div></div>'+
        '<button class="smallBtn danger" type="button" data-remove-org-member="'+esc(r.membership_id)+'" data-anchor-member="'+esc(m.id)+'" data-member-name="'+esc(name)+'" data-org-name="'+esc(r.org_name)+'">'+t("removeFromOrg")+'</button></div>';
    }).join(""):'<p class="small">'+t("inviteeNoOrg")+'</p>';
    return '<label class="f">'+t("inviteeOrgs")+'</label>'+list;
  }
  function loadInviteeOrgs(m){
    return (m.fromOrgMembers?WGSupa.descendantMemberOrgs(m.membership_id)
      :String(m.id).indexOf(":")>=0?Promise.resolve([])
      :WGSupa.myInviteeLinkOrgs(m.id)).then(function(r){
      inviteeOrgRows[m.id]=r||[]; render();
    }).catch(function(){ inviteeOrgRows[m.id]=[]; });
  }
  /* تنظیمات مالی فقط در تب دسترسی‌ها برای شخص انتخاب‌شده
     ویرایش می‌شود؛ در فرم ویرایش دعوت‌شده/عضو نیست. */
  function memberPay(m){
    return WGPersonalSettings.normalizePay(m&&m.pay_settings,lang());
  }
  function memberPayHtml(m,prefix){
    prefix=prefix||"memberEdit";
    var v=memberPay(m);
    return '<label class="f">'+esc(ps("paySettings"))+'</label>'+
      '<label class="f" for="'+prefix+'Rate">'+esc(ps("hourlyRate"))+'</label>'+
      '<input type="number" id="'+prefix+'Rate" min="0" step="0.01" inputmode="decimal" placeholder="25" value="'+esc(v.rate||"")+'">'+
      '<label class="f" for="'+prefix+'Percent">'+esc(ps("commissionPercent"))+'</label>'+
      '<input type="number" id="'+prefix+'Percent" min="0" step="0.01" inputmode="decimal" placeholder="5" value="'+esc(v.percent||"")+'">'+
      '<label class="f" for="'+prefix+'TaxRate">'+esc(ps("taxRate"))+'</label>'+
      '<input type="number" id="'+prefix+'TaxRate" min="0" step="0.01" inputmode="decimal" placeholder="13" value="'+esc(v.taxRate)+'">'+
      '<label class="f" for="'+prefix+'Anchor">'+esc(ps("anchor"))+'</label>'+
      '<input type="text" id="'+prefix+'Anchor" inputmode="numeric" placeholder="YYYY-MM-DD" dir="ltr" autocomplete="off" value="'+esc(v.anchor)+'">';
  }
  function readMemberPay(prefix){
    prefix=prefix||"memberEdit";
    var val=function(id){var el=document.getElementById(id);return el?el.value:"";};
    var rate=Number(val(prefix+"Rate")||0),percent=Number(val(prefix+"Percent")||0),tax=Number(val(prefix+"TaxRate")||0);
    if(!isFinite(rate)||rate<0) throw new Error(ps("enterRate"));
    if(!isFinite(percent)||percent<0) throw new Error(ps("enterPercent"));
    if(!isFinite(tax)||tax<0) throw new Error(ps("enterTaxRate"));
    return WGPersonalSettings.normalizePay({rate:rate,percent:percent,taxRate:tax,anchor:val(prefix+"Anchor")},lang());
  }
  function memberEditFormHtml(m){
    var p=m.profiles||{};
    var branchIds=memberBranchIds(m); var nameParts=String(m.invitee_name||"").trim().split(/\s+/); var first=m.first_name||p.first_name||nameParts[0]||""; var last=m.last_name||p.last_name||nameParts.slice(1).join(" "); var showBranch=canSeeBranches()&&!!(selectedOrg()&&m.membership_org_id===selectedOrg().id&&(m.membership_id||m.pending_count||m.status==="pending"));
    /* ورژن 2.19: Davoud Dec 20 — no gender, no phone in invitee edit;
       email instead (prefilled, required). Name/role/بخش stay. */
    return '<div class="memberEditForm">'+
      '<label class="f" for="memberEditFirst">'+t("firstName")+'</label>'+
      '<input id="memberEditFirst" name="given-name" type="text" autocomplete="given-name" autocapitalize="words" value="'+esc(first)+'">'+
      '<label class="f" for="memberEditLast">'+t("lastName")+'</label>'+
      '<input id="memberEditLast" name="family-name" type="text" autocomplete="family-name" autocapitalize="words" value="'+esc(last)+'">'+
      '<label class="f" for="memberEditEmail">'+t("memberEmail")+'</label>'+
      '<input id="memberEditEmail" name="member-email" type="email" inputmode="email" autocomplete="off" dir="ltr" required value="'+esc(memberEmail(m))+'">'+
      '<label class="f">'+t("inviteRole")+'</label>'+
      choiceHtml("memberEditRole",(function(){var mo=memberOrg(m);var rs=isProgramManager()?["manager"]:allRolesOf(mo);if(!isProgramManager()&&m.role&&rs.indexOf(m.role)<0)rs.push(m.role);return rs.map(function(r){return {value:r,label:roleLabelFor(mo,r)};});})(),m.role,null,t("inviteRole"))+
      (showBranch?'<label class="f">'+t("inviteBranch")+'</label>'+
      branchChecklistHtml("memberEditBranch",branchIds):'')+
      (!isProgramManager()?clockPolicyHtml(m,"memberEdit"):"")+
      inviteeOrgsHtml(m)+
      '<button class="bigBtn teal" type="button" data-save-member="'+esc(m.id)+'">'+t("saveMember")+'</button>'+
      '<button class="bigBtn light" type="button" data-cancel-member-edit="1">'+t("cancelEdit")+'</button></div>';
  }

  /* ورژن 2.45: search/filter/count/show-more for large member and
     invitee lists (1000 members must stay findable, not cluttered).
     Initial render is capped; «نمایش بیشتر» adds the next page. */
  function memberFilterControls(key, normRows){
    var f=memberFilters[key];
    var roles=allRolesOf(selectedOrg()).filter(function(r){return normRows.some(function(x){return x.role===r;});});normRows.forEach(function(x){if(x.role&&roles.indexOf(x.role)<0)roles.push(x.role);});
    var invs=WGMemberSearch.inviters(normRows);
    function sel(id,label,opts,val){
      return '<label class="f">'+label+'</label>'+
        hybridChoiceHtml(id,opts,val,label,'name="'+esc(id)+'" autocomplete="off" data-member-filter="'+key+':'+id.split("-")[1]+'"');
    }
    return '<div class="memberFilters">'+
      '<input type="search" id="mf-'+key+'-q" data-member-filter="'+key+':q" autocomplete="off" placeholder="'+esc(t("memberSearch"))+'" aria-label="'+esc(t("memberSearch"))+'" value="'+esc(f.q)+'">'+
      sel("mf-"+key+"-role",t("inviteRole"),[{value:"",label:t("filterRole")}].concat(roles.map(function(r){return {value:r,label:roleLabelFor(selectedOrg(),r)};})),f.role)+
      (canSeeBranches()&&branchRows.length?sel("mf-"+key+"-branch",t("inviteBranch"),[{value:"",label:t("filterBranch")}].concat(branchRows.map(function(b){return {value:b.id,label:branchLabel(b)};})),f.branch):"")+
      (invs.length>1?sel("mf-"+key+"-inviter",t("invitedByLabel"),[{value:"",label:t("filterInviter")}].concat(invs.map(function(v){return {value:v,label:v};})),f.inviter):"")+
      '</div>';
  }
  function memberListPage(key, normRows){
    var f=memberFilters[key];
    var b=!canSeeBranches()?null:branchRows.find(function(x){return x.id===f.branch;});
    var filtered=WGMemberSearch.filter(normRows,
      {q:f.q,role:f.role,branch:!canSeeBranches()?"":f.branch,branchName:b?b.name:"",inviter:f.inviter});
    var pg=WGMemberSearch.page(filtered,f.shown);
    var footer='<p class="small">'+t("memberCount").replace("{shown}",pg.rows.length).replace("{total}",pg.total)+'</p>'+
      (pg.hasMore?'<button class="bigBtn light" type="button" data-member-more="'+key+'">'+t("showMore")+'</button>':"");
    return {rows:pg.rows,total:pg.total,footer:footer,
      controls:memberFilterControls(key,normRows)};
  }
  function myInviteesHtml(){
    if(!(spaces&&(spaces.owner||canInvite()))) return "";
    var u=WGSupa.user()||{};
    /* ورژن 2.37 (Davoud): «کسانی که من دعوت کرده‌ام» is scoped to
       the organization selected at the top. Switching the selected
       organization hides the other organization's invitees (Elina
       in Berre must not show under another organization), for the
       organization manager and the program manager alike.
       Deleted-organization links (no org) show only in personal
       space, where no organization is selected. */
    var selOrg=activeOrg();
    /* ورژن 2.66: registered-but-not-accepted people appear here
       as در انتظار تایید; draft/unregistered stay in draft/pending
       lists. After acceptance pending invitation disappears. */
    var mine=memberRows.filter(isMyInviteeMember).filter(function(m){return !!m.user_id&&(!isProgramManager()||m.role==="manager");}).filter(function(m){
      var waiting=m.status==="waiting_acceptance" ||
        (!m.membership_id && Number(m.pending_count||0)>0);
      return waiting || (selOrg ? m.membership_org_id===selOrg.id
                    : !m.membership_org_id);
    });
    var norm=mine.map(function(m){return {src:m,name:memberName(m),email:memberEmail(m),
      role:m.role||"",branchId:m.branch_id||((m.membership_branches||[])[0]||{}).branch_id||"",
      branchIds:memberBranchIds(m)||[],
      branchNames:m.branch_names||"",inviter:[m.inviter_name,m.inviter_email].filter(Boolean).join(" · ")};});
    var page=memberListPage("invitees",norm);
    var rows=page.rows.length?page.rows.map(function(x){var m=x.src;
      var name=memberName(m), email=memberEmail(m), blocked=memberBlocked(m), pending=m.status==="waiting_acceptance"||(!m.membership_id&&Number(m.pending_count||0)>0);
      var shown=name||email;
      var orgs=m.org_names||"";
      return '<div class="branchRow"><div><strong>'+esc(shown)+'</strong> <span class="chip">'+t(pending?"waitingAcceptance":blocked?"memberBlocked":"memberActive")+'</span>'+
        '<div class="small">'+esc(email)+(email?' · ':'')+esc(roleLabelFor(memberOrg(m),m.role))+'</div>'+
        '<div class="small">'+esc(orgs||t("inviteeNoOrg"))+'</div></div>'+
        '<span>'+(selectedOrg()&&canInvite()?'<button class="smallBtn" type="button" data-invite-member="'+esc(m.id)+'">'+t("sendInvitationBtn")+'</button> ':'')+'<button class="smallBtn" type="button" data-edit-member="'+esc(m.id)+'">'+t("editMember")+'</button> '+('<button class="smallBtn" type="button" data-block-member="'+esc(m.id)+'">'+t(blocked?"unblockMember":"blockMember")+'</button> ')+'<button class="smallBtn danger" type="button" data-remove-member="'+esc(m.id)+'">'+t("removeMember")+'</button>'+'</span></div>'+
        (editingMemberId===m.id?memberEditFormHtml(m):'');
    }).join(""):'<p class="small">'+t("noMyInvitees")+'</p>';
    return '<section class="card" id="myInviteesCard"><h2>'+t("myInvitees")+'</h2><p class="small">'+t("inviteeAllNote")+' '+t("inviteesRegisteredNote")+'</p>'+(inviteeLoadFailed&&!mine.length?'<div class="msg err" role="status">'+esc(t("inviteeLoadRetry"))+'</div>'+'<button class="bigBtn light" type="button" data-retry-invitees>'+t("inviteeRetry")+'</button>':'')+(mine.length?page.controls:"")+rows+(mine.length?page.footer:"")+'</section>';
  }
  function orgMembersHtml(){
    if(!canSeeOrgMembers()) return "";
    var o=activeOrg();
    var meId=(WGSupa.user()||{}).id;
    var visibleRows=orgMemberRows.filter(function(m0){return m0.user_id!==meId&&!m0.platform_owner;});
    var norm=visibleRows.map(function(m0){var mm=orgMemberAsMember(m0);
      return {src:m0,name:mm.display_name||"",email:mm.email||"",role:mm.role||"",
      branchId:mm.branch_id||"",branchIds:memberBranchIds(mm)||[],
      branchNames:m0.branch_names||"",
      inviter:[mm.inviter_name,mm.inviter_email].filter(Boolean).join(" · ")};});
    var page=memberListPage("orgMembers",norm);
    var rows=page.rows.length?page.rows.map(function(x){var m0=x.src;
      var m=orgMemberAsMember(m0);
      var inviter=[m.inviter_name,m.inviter_email].filter(Boolean).join(" · ");
      var blocked=memberBlocked(m);
      return '<div class="branchRow"><div><strong>'+esc(m.display_name||m.email||"")+'</strong> <span class="chip">'+t(blocked?"memberBlocked":"memberActive")+'</span>'+
        '<div class="small">'+esc(m.email||"")+(m.email?' · ':'')+esc(roleLabelFor(memberOrg(m),m.role))+
        (canSeeBranches()&&m0.branch_names?' · '+esc(m0.branch_names):'')+'</div>'+
        (inviter?'<div class="small">'+t("invitedByLabel")+': '+esc(inviter)+'</div>':'')+
        '</div>'+
        '<span>'+(canInvite()?'<button class="smallBtn" type="button" data-invite-member="'+esc(m.id)+'">'+t("sendInvitationBtn")+'</button> ':'')+'<button class="smallBtn" type="button" data-edit-member="'+esc(m.id)+'">'+t("editMember")+'</button> '+'<button class="smallBtn" type="button" data-block-member="'+esc(m.id)+'">'+t(blocked?"unblockMember":"blockMember")+'</button> '+'<button class="smallBtn danger" type="button" data-remove-member="'+esc(m.id)+'">'+t("removeMember")+'</button></span></div>'+
        (editingMemberId===m.id?memberEditFormHtml(m):'');
    }).join(""):'<p class="small">'+t(visibleRows.length?"noMemberMatch":"noOrgMembers")+'</p>';
    return '<section class="card" id="orgMembersCard"><h2>'+t("orgMembersTitle")+' · '+esc(o.name)+'</h2>'+(visibleRows.length?page.controls:"")+rows+(visibleRows.length?page.footer:"")+'</section>';
  }

  /* ورژن 2.53: منوی تنظیمات برنامه قبلی عینا اینجا است — same
     fields/order/texts as workhours-mobile, for all users,
     personalized per user. In an organization values live in my
     own user_settings.personalSettings; in فضای شخصی they live in
     a per-user local copy. User 2 never changes user 1's. */
  function ps(key){ return WGPersonalSettings.str(lang(),key); }
  function personalSettingsSaved(){
    var o=activeOrg();
    if(o) return mySettingsOf(o).personalSettings||null;
    try{ return JSON.parse(localStorage.getItem(prefKey("personal-settings")||"")||"null"); }
    catch(e){ return null; }
  }
  function payReadOnly(){
    /* مدیر مجموعه و شخص دارای دسترسی مالی تنظیمات خودش را تغییر
       می‌دهد؛ بقیه در مجموعه فقط خواندنی می‌بینند. */
    return !!(activeOrg()&&!(spaces&&spaces.owner)&&
      (!canEditOwnFinancial()||financialLoadFailed));
  }
  function personalSettings(){
    var v=WGPersonalSettings.normalize(personalSettingsSaved(),lang());
    if(!personalSettingsSaved()) v.appLang=lang();
    var o=activeOrg();
    var selfRow=o&&(financialRows||[]).find(function(m){return m.membership_org_id===o.id&&m.is_self;});
    var pay=(selfRow&&selfRow.pay_settings)||(o&&o.membership&&o.membership.pay_settings);
    if(pay) Object.assign(v,WGPersonalSettings.normalizePay(pay,lang()));
    if(o&&o.payroll_rules&&[0,1,6].indexOf(Number(o.payroll_rules.weekStart))>=0)
      v.weekStart=Number(o.payroll_rules.weekStart);
    return v;
  }
  function savePersonalSettings(values){
    var o=activeOrg();
    var done=function(){
      if(values.appLang&&values.appLang!==lang()){
        try{ localStorage.setItem(prefKey("lang")||"wg-lang",values.appLang); }catch(e){}
        if(typeof wgLang!=="undefined"){ wgLang=values.appLang; }
        if(typeof wgRenderHeader==="function") wgRenderHeader();
      }
    };
    if(o){
      var job=saveMySettings(o,{personalSettings:values});
      if(o.myRole==="manager"&&!spaces.owner){
        job=job.then(function(){
          var rules=Object.assign({},o.payroll_rules||{},{weekStart:values.weekStart});
          return WGSupa.setOrgWeekStart(o.id,values.weekStart).then(function(){
            o.payroll_rules=rules;
          });
        });
      }
      return job.then(done);
    }
    try{ localStorage.setItem(prefKey("personal-settings"),JSON.stringify(values)); }catch(e){}
    done(); return Promise.resolve(values);
  }
  function personalSettingsHtml(){
    var v=personalSettings(), o=activeOrg();
    var manager=!!(o&&!spaces.owner&&o.myRole==="manager");
    var showReport=canSeeReports();
    var langOpts=WGPersonalSettings.LANGS.map(function(code){
      var label=(typeof WGLangNames!=="undefined"&&WGLangNames[lang()]&&WGLangNames[lang()][code])||code.toUpperCase();
      return {value:code,label:label,primary:label.replace(/\s*\([A-Z]{2}\)\s*$/,""),meta:code.toUpperCase()};});
    return '<section class="card" id="settingsCard"><h2 id="settingsTitle">'+esc(ps("settingsTitle"))+'</h2>'+
      (manager?'<label class="f">'+esc(ps("weekStart"))+'</label>'+
      choiceHtml("weekStartSelect",[{value:"6",label:ps("saturday")},{value:"0",label:ps("sunday")},{value:"1",label:ps("monday")}],String(v.weekStart),null,ps("weekStart")):"")+
      (showReport?'<label class="f">'+esc(ps("photoLang"))+'</label>'+hybridChoiceHtml("photoLangSelect",langOpts,v.photoLang,ps("photoLang")):"")+
      '<div class="hint" id="punchCaptureHint">'+esc(ps("punchCaptureHint"))+'</div>'+
      '<div class="unsavedWarning" id="settingsUnsaved" role="status"></div>'+
      ((manager||showReport)?'<button type="button" class="btn" id="saveSettingsBtn">'+esc(ps("saveSettings"))+'</button>':"")+
      '</section>'+
      '<section class="card" id="resetSettingsCard">'+
      '<p class="small">'+esc(ps("dangerHint"))+'</p>'+
      '<button type="button" class="bigBtn light" id="resetSettingsBtn">'+esc(ps("resetSettings"))+'</button></section>';
  }
  function readPersonalSettingsForm(){
    var val=function(id){ var el=document.getElementById(id); return el?el.value:""; };
    var chk=function(id){ var el=document.getElementById(id); return !!(el&&el.checked); };
    var cur=personalSettings();
    var weekEl=document.getElementById("weekStartSelect");
    var photoLangEl=document.getElementById("photoLangSelect");
    return WGPersonalSettings.normalize({rate:cur.rate,percent:cur.percent,taxRate:cur.taxRate,
      anchor:cur.anchor,weekStart:weekEl?Number(weekEl.value):cur.weekStart,
      appLang:lang(),photoLang:photoLangEl?photoLangEl.value:cur.photoLang},lang());
  }
  function loadDraftIntoForm(inv){
    var o=selectedOrg(); if(!o||!inv)return;
    var d=ensureInviteDraft(o);
    d.draftId=inv.id; d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt="";
    d.inviteId=inv.id; d.orgChoiceId=inv.org_id||o.id;
    d.name=inv.invitee_name||""; d.email=inv.email||""; d.role=inv.role||"employee";
    d.branches=memberBranchIds(inv);
    applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
    d.emailMember=knownExistingEmail(d.email); d.emailTick=false; d.emailTickFor="";
    d.permInviteChecked=(inv.perms&&typeof inv.perms.can_invite==="boolean")?inv.perms.can_invite:null;
    orgTab="invites"; savePref("org-tab",orgTab); render();
    var sec=document.getElementById("inviteFormSection");
    if(sec&&sec.scrollIntoView)sec.scrollIntoView({block:"start",behavior:"smooth"});
    checkInviteEmailMember();
  }
  function loadPendingIntoForm(inv){
    var o=selectedOrg(); if(!o||!inv||inv.status!=="pending")return;
    var d=ensureInviteDraft(o);
    d.draftId=""; d.pendingEditId=inv.id;
    d.pendingOriginalEmail=String(inv.email||"").trim().toLowerCase();
    d.pendingExpiresAt=inv.expires_at||"";
    d.inviteId=inv.id; d.orgChoiceId=inv.org_id||o.id;
    d.name=inv.invitee_name||""; d.email=inv.email||""; d.role=inv.role||"employee";
    d.branches=memberBranchIds(inv);
    applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
    d.emailMember=knownExistingEmail(d.email); d.emailTick=false; d.emailTickFor="";
    d.permInviteChecked=(inv.perms&&typeof inv.perms.can_invite==="boolean")?inv.perms.can_invite:null;
    orgTab="invites"; savePref("org-tab",orgTab); render();
    var sec=document.getElementById("inviteFormSection");
    if(sec&&sec.scrollIntoView)sec.scrollIntoView({block:"start",behavior:"smooth"});
    checkInviteEmailMember();
  }
  function cancelPendingEdit(){
    var o=selectedOrg(); if(!o)return;
    var d=ensureInviteDraft(o);
    d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt="";
    d.inviteId=""; d.name=""; d.email=""; d.role="manager"; d.branches=null;
    d.orgChoiceId=o.id; d.emailMember=false; d.emailTick=false; d.emailTickFor="";
    applyOrgInviteLang(d,o); render();
  }
  function cancelDraftById(id){
    var inv=inviteRows.find(function(x){return x.id===id;});
    if(!inv||inv.status!=="draft")return;
    inviteRows=inviteRows.filter(function(x){return x.id!==id;});
    var d=ensureInviteDraft(selectedOrg());
    if(d.draftId===id){d.draftId="";d.inviteId="";d.pendingEditId="";d.pendingOriginalEmail="";d.pendingExpiresAt="";}
    render();
    WGSupa.cancelInvitation(id).then(function(){
      msgSeq++;msg=t("draftCancelled");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=/draft|status|check constraint|column|schema cache/i.test(e.message||"")?t("draftSetup"):friendly(e);
      msgErr=true;return loadOrgData().then(render);
    });
  }
  function orgPanelsHtml(){
    if(orgTab==="backup") return backupCardHtml();
    if(orgTab==="user") return userPanelHtml();
    var o=activeOrg();
    if(orgTab==="orgs") return organizationsHtml();
    if(orgTab==="access"&&o&&canSeeAccessTab())
      return accessHtml(o);
    if(orgTab==="access") orgTab="settings";
    if(orgTab==="report"&&o&&canClock()) return payReportHtml(o);
    if(orgTab==="clock"&&o&&canClock()) return clockHtml(o);
    if(orgTab==="clock"||orgTab==="branches"&&!canSeeBranches()) orgTab="settings";
    if(orgTab==="settings"){
      if(spaces&&spaces.owner) return ownerSettingsHtml();
      if(!o&&!PERSONAL_SPACE_ENABLED)
        return '<section class="card" id="settingsCard"><h2>'+t("settings")+'</h2><div class="msg err" role="status">'+esc(t("noOrgsUser"))+'</div></section>';
      var personal=personalSettingsHtml();
      if(!o||!canManageOrg()) return personal;
      return personal+
        '<section class="card" id="inviteTemplateSettings">'+inviteMessageHtml(o)+'</section>';
    }
    if(!o) return "";
    if(isOrgBlocked(o) && !(spaces&&spaces.owner))
      return '<section class="card blockedOrg" id="blockedOrgCard"><h2>'+esc(o.name)+' · '+t("blockedOrg")+'</h2><p>'+t("orgBlockedMsg")+'</p></section>';
    var manage=canManageOrg(); var inviteManage=canInvite();
    var showBranches=canSeeBranches();
    var list=branchRows.length?branchRows.map(function(b){
      return '<div class="branchRow"><div><strong>'+esc(b.name)+'</strong> <span class="chip">'+esc(branchKindLabel(b))+'</span><div class="small">'+esc(b.address||"")+(b.lat!=null&&b.lng!=null?' '+esc(b.lat)+', '+esc(b.lng):'')+' · '+esc(b.radius_m||300)+' m</div></div>'+
      (canWriteBranchRow(b)?'<span><button class="smallBtn" type="button" data-edit-branch="'+esc(b.id)+'">'+t("editBranch")+'</button> <button class="smallBtn danger" type="button" data-delete-branch="'+esc(b.id)+'">'+t("deleteBranch")+'</button></span>':'')+'</div>';
    }).join(""):'<p class="small">'+t("noBranches")+'</p>';
    var e=editingBranch||{};
    var kindOptions=[{value:"branch",label:t("branch")},{value:"storage",label:t("storage")},{value:"custom",label:t("otherType")}];
    var kindSel=(e.kind==="branch"||e.kind==="storage")?e.kind:(e.kind?"custom":"branch");
    var form=(canManageBranches()&&(!editingBranch||canWriteBranchRow(editingBranch)))?'<h2 style="margin-top:16px">'+(editingBranch?t("editBranch"):t("addBranch"))+'</h2><p class="small">'+t("branchOwnerOnly")+'</p>'+
      '<label class="f">'+t("branchName")+'</label><input id="branchName" name="branch-name" autocomplete="off" value="'+esc(e.name||"")+'">'+
      '<label class="f">'+t("branchType")+'</label>'+choiceHtml("branchKind",kindOptions,kindSel,null,t("branchType"))+
      '<div id="branchCustomWrap"'+(kindSel==="custom"?'':' hidden')+'><label class="f" for="branchCustomKind">'+t("customType")+'</label><input id="branchCustomKind" name="branch-type" autocomplete="off" maxlength="60" value="'+esc(kindSel==="custom"?e.kind:"")+'"></div>'+
      '<label class="f">'+t("address")+'</label><input id="branchAddress" name="branch-address" autocomplete="off" value="'+esc(e.address||"")+'">'+
      '<label class="f">'+t("latitude")+'</label><input id="branchLat" name="latitude" autocomplete="off" inputmode="decimal" value="'+esc(e.lat==null?"":e.lat)+'">'+
      '<label class="f">'+t("longitude")+'</label><input id="branchLng" name="longitude" autocomplete="off" inputmode="decimal" value="'+esc(e.lng==null?"":e.lng)+'">'+
      '<button class="bigBtn light" id="branchLocate" type="button">'+t("useLocation")+'</button>'+
      '<label class="f">'+t("radius")+'</label><input id="branchRadius" name="radius" autocomplete="off" type="number" min="1" step="1" value="'+esc(e.radius_m||300)+'">'+
      '<button class="bigBtn teal" id="branchSave" type="button">'+(editingBranch?t("updateBranch"):t("saveBranch"))+'</button>'+
      (editingBranch?'<button class="bigBtn light" id="branchCancelEdit" type="button">'+t("cancelEdit")+'</button>':''):'';
    var meId=(WGSupa.user()||{}).id;
    /* Pending list is scoped to invitations the signed-in user created:
       the program manager does not see the org manager's invitees (e.g.
       Elina, invited by the second account), and vice versa. */
    var meEmail=String((WGSupa.user()||{}).email||"").toLowerCase();
    var mineInvite=function(i){return (!!meId&&i.invited_by===meId)||(!!meEmail&&String(i.invited_by_email||"").toLowerCase()===meEmail);};
    var drafts=inviteRows.filter(function(i){return i.status==="draft"&&mineInvite(i)&&(!isProgramManager()||i.role==="manager");});
    var draftList=drafts.length?drafts.map(function(i){
      var langLabel=WGInvite.languageLabel(lang(),i.language||defaultInviteLang(o),typeof WGLangNames!=="undefined"?WGLangNames:null);
      return '<div class="branchRow"><div><strong>'+esc(i.invitee_name||i.email)+'</strong> <span class="chip">'+t("draftInvites")+'</span>'+
      '<div class="small">'+esc(i.email)+' · '+esc(roleLabelFor(o,i.role))+' · '+esc(o.name)+' · '+esc(langLabel)+'</div></div>'+
      '<span><button class="smallBtn" type="button" data-edit-draft="'+esc(i.id)+'">'+t("editDraft")+'</button> '+
      '<button class="smallBtn danger" type="button" data-cancel-draft="'+esc(i.id)+'">'+t("cancelDraft")+'</button></span></div>';
    }).join(""):'<p class="small">'+t("noDraftInvites")+'</p>';
    var pending=inviteRows.filter(function(i){return i.status==="pending"&&mineInvite(i)&&(!isProgramManager()||i.role==="manager");});
    var invList=pending.length?pending.map(function(i){var st=inviteEmailState[i.id]||{};var busy=!!st.busy;var canEmail=inviteManage;return '<div class="branchRow"><div><strong>'+esc(i.invitee_name||i.email)+'</strong><div class="small">'+esc(i.email)+' · '+esc(roleLabelFor(o,i.role))+(!canSeeBranches()?'':' · '+esc(branchNamesOf(memberBranchIds(i))))+'</div></div><span><button class="smallBtn" type="button" data-edit-pending="'+esc(i.id)+'"'+(busy?' disabled':'')+'>'+t("editPending")+'</button> '+(canEmail?'<button class="smallBtn" type="button" data-email-invite="'+esc(i.id)+'"'+(busy?' disabled aria-busy="true"':'')+'>'+t(busy?"emailSending":"emailInvite")+'</button> ':'')+'<button class="smallBtn danger" type="button" data-cancel-invite="'+esc(i.id)+'"'+(busy?' disabled':'')+'>'+t("cancelInvite")+'</button></span></div>'+(canEmail&&st.msg?'<div id="inviteEmailStatus-'+esc(i.id)+'" class="msg '+(st.err?"err":"ok")+'" role="status">'+esc(st.msg)+'</div>':"");}).join(""):'<p class="small">'+t("noPending")+'</p>';
    var d=ensureInviteDraft(o);
    var inviteForm=inviteManage?'<section class="card" id="inviteFormSection"><h2>'+t("invites")+' · '+esc(o.name)+'</h2>'+((spaces&&spaces.owner)?'<p class="small">'+t("transferNote")+'</p>':'')+(d.draftId?'<p class="small"><strong>'+t("draftInvites")+'</strong> · '+t("draftInviteNote")+'</p>':'')+(d.pendingEditId?'<p class="small"><strong>'+t("pendingInvites")+'</strong> · '+t("pendingEditNote")+'</p>':'')+
      '<label class="f" for="inviteName">'+t("inviteName")+'</label><input id="inviteName" name="invite-name" autocomplete="off" value="'+esc(d.name)+'">'+
      '<label class="f" for="inviteEmail">'+t("inviteEmail")+'</label><input id="inviteEmail" name="invite-email" type="email" inputmode="email" autocomplete="off" value="'+esc(d.email)+'">'+
      ((d.draftId||d.pendingEditId)?'<label class="f">'+t("orgName")+'</label>'+choiceHtml("inviteOrg",dedupeOrgs(spaces.orgs||[]).map(function(x){return {value:x.id,label:x.name,meta:x.currency||""};}),d.orgChoiceId||o.id,null,t("orgName")):'')+
      '<label class="f">'+t("inviteRole")+'</label>'+roleChoice(d.role,orgById(d.orgChoiceId)||o)+
      (!canSeeBranches()?'':'<label class="f">'+t("inviteBranch")+'</label>'+branchChoice())+
      '<label class="f">'+t("templateLang")+'</label><p class="small langHelp">'+t("inviteLangDefaultNote")+'</p>'+hybridChoiceHtml("inviteSendLang",inviteLangOptions(),d.lang,t("templateLang"))+
      (d.pendingEditId?'':(function(){var st=inviteEmailTickState(d);return '<label class="checkRow"><input type="checkbox" id="inviteEmailTick"'+((st.checked||d.draftId)?" checked":"")+((st.disabled||d.draftId)?" disabled":"")+'><span>'+t("inviteEmailTick")+'</span></label><p class="small" id="inviteEmailTickNote">'+t(st.member?"inviteEmailTickMember":"inviteEmailTickNew")+'</p>';})())+
      '<label class="f">'+t("preview")+'</label><div id="inviteSendPreview" class="previewBox" dir="auto">'+esc(invitePreviewText(o))+'</div>'+
      '<button class="bigBtn teal" id="inviteSend" type="button">'+t(d.pendingEditId?"saveInviteEdit":d.draftId?"sendDraft":"sendInvite")+'</button>'+
      (d.draftId?'<button class="bigBtn light" id="inviteDraftCancel" type="button">'+t("cancelDraft")+'</button>':'')+(d.pendingEditId?'<button class="bigBtn light" id="invitePendingEditCancel" type="button">'+t("cancelEdit")+'</button>':'')+
      (manage?'<p class="small">'+t("templateInSettings")+'</p>'+
      '<button class="bigBtn light" id="openTemplateSettings" type="button">'+t("editTemplateSettings")+'</button>':'')+
      '<h2 style="margin-top:16px">'+t("draftInvites")+'</h2><p class="small">'+t("draftInviteNote")+'</p>'+draftList+
      '<h2 style="margin-top:16px">'+t("pendingInvites")+'</h2><p class="small">'+t("pendingSentNote")+'</p>'+invList+'</section>':'';
    var branchesPanel=showBranches?'<section class="card" id="branchesCard"><h2>'+t("branches")+' · '+esc(o.name)+'</h2>'+list+form+'</section>':"";
    if(orgTab==="branches") return branchesPanel;
    return inviteManage?inviteForm:branchesPanel;
  }
  var EYE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.2A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 3.9M6.6 6.9A16.9 16.9 0 0 0 2 12s3.5 7 10 7c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function passwordField(id, labelKey, autocomplete) {
    return '<label class="f" for="' + id + '">' + t(labelKey) + '</label>' +
      '<div class="passWrap"><input id="' + id + '" name="' + autocomplete + '" type="password" autocomplete="' + autocomplete + '">' +
      '<button class="passToggle" type="button" data-target="' + id + '" aria-label="' + esc(t("showPassword")) +
      '" title="' + esc(t("showPassword")) + '" aria-pressed="false">' + EYE + "</button></div>";
  }
  function pwChecklistHtml(listId){
    var rules=[["min","pwMin"],["lower","pwLower"],["upper","pwUpper"],["digit","pwDigit"],["special","pwSpecial"]];
    return '<ul class="pwRules" id="'+listId+'">'+rules.map(function(r){
      return '<li data-pw-rule="'+r[0]+'">'+esc(t(r[1]))+'</li>';}).join("")+'</ul>';
  }
  function updatePwChecklist(inputId,listId){
    var input=document.getElementById(inputId), list=document.getElementById(listId);
    if(!input||!list||typeof WGPassword==="undefined") return false;
    var c=WGPassword.checks(input.value);
    Array.prototype.forEach.call(list.querySelectorAll("[data-pw-rule]"),function(li){
      li.classList.toggle("ok", !!c[li.getAttribute("data-pw-rule")]);
    });
    return WGPassword.strong(input.value);
  }
  /* ورژن 2.13: live red warning when the repeated password differs
     (Davoud Dec 20 11:50). */
  function pwMismatchHtml(id){
    return '<p class="pwMismatch msg err" id="'+id+'" role="status" hidden>⚠ '+esc(t("pwMismatch"))+'</p>';
  }
  function markPwMismatch(passId, repeatId, warnId){
    var p=document.getElementById(passId), r=document.getElementById(repeatId),
        w=document.getElementById(warnId);
    var bad=!!(p&&r&&r.value&&p.value!==r.value);
    [p,r].forEach(function(el){
      if(!el) return;
      el.classList.toggle("pwBad",bad);
      if(el.parentElement) el.parentElement.classList.toggle("pwBad",bad);
      if(bad) el.setAttribute("aria-invalid","true"); else el.removeAttribute("aria-invalid");
    });
    if(w) w.hidden=!bad;
    return bad;
  }
  function updatePwState(){
    var up=document.getElementById("supaUp");
    markPwMismatch("supaPass","supaPass2","supaPwMismatch");
    markPwMismatch("pwNew","pwNew2","pwMismatchMsg");
    if(up){
      var strong=updatePwChecklist("supaPass","supaPwRules");
      var p2=document.getElementById("supaPass2");
      up.disabled=!(strong && p2 && document.getElementById("supaPass").value===p2.value);
    }
    var btn=document.getElementById("pwChangeBtn");
    if(btn){
      var ok=updatePwChecklist("pwNew","pwRules");
      var cur=document.getElementById("pwCurrent"), nw=document.getElementById("pwNew"), nw2=document.getElementById("pwNew2");
      btn.disabled=!(ok && cur && cur.value && nw && nw2 && nw.value===nw2.value && nw.value!==cur.value);
    }
  }
  /* ورژن 2.82: in-place message placement (see msgSeq note). */
  function cleanMsgText(text){
    var v=String(text||"");
    if(v.indexOf("تشخیص موقت خطا")===0)return v;
    if(/supabase\/|SQL Editor|schema cache|duplicate key|violates|constraint|PGRST|relation .* does not exist|function .* does not exist|column .* does not exist/i.test(v))
      return t("errAuthGeneric");
    return v;
  }
  function msgFallbackSection(){
    var ids={clock:["clockCard"],invites:["inviteFormSection","myInviteesCard","orgMembersCard","myInvitesCard"],
      orgs:["organizationsCard"],branches:["branchesCard"],
      access:["accessSettings"],
      settings:["settingsCard","inviteTemplateSettings","resetSettingsCard"],
      backup:["backupCard"],user:["userCard"]};
    var list=(typeof orgTab!=="undefined"&&ids[orgTab])||[];
    for(var i=0;i<list.length;i++){var el=document.getElementById(list[i]);if(el)return el;}
    return document.getElementById("authForm")||document.getElementById("spacesCard")||
      host.querySelector("section.card")||host;
  }
  function placeMessage(scroll){
    if(!msg)return;
    var el=document.createElement("div");
    el.id="globalMsg";
    el.className="msg inlineMsg "+(msgErr?"err":"ok");
    el.setAttribute("role","status");
    el.textContent=cleanMsgText(msg);
    var target=null;
    try{target=lastActionAnchor?document.querySelector(lastActionAnchor):null;}catch(e){}
    if(target&&target.closest&&target.closest(".choiceSheetBackdrop,.orgSheetBackdrop,#tabs"))target=null;
    var row=target&&target.closest?target.closest(".branchRow,.spaceRow,.orgItem"):null;
    if(row&&row.parentNode)row.parentNode.insertBefore(el,row.nextSibling);
    else if(target&&target.parentNode){var anchor=(target.parentNode.classList&&target.parentNode.classList.contains("passWrap"))?target.parentNode:target;anchor.parentNode.insertBefore(el,anchor.nextSibling);}
    else{
      var sec=(lastActionSection&&document.getElementById(lastActionSection))||msgFallbackSection();
      if(sec)sec.appendChild(el); else host.appendChild(el);
    }
    if(scroll&&el.getBoundingClientRect){
      var r=el.getBoundingClientRect(),vh=window.innerHeight||600;
      if((r.top<70||r.bottom>vh-90)&&el.scrollIntoView)
        el.scrollIntoView({block:"center",behavior:"smooth"});
    }
  }
  function renderInPlaceMessage(){ render(); }
  /* Required-field validation: red message in place under the
     field, field marked invalid and focused. No re-render, so
     other typed values in the form are never lost. Never silent. */
  function fieldError(id,text){
    msgSeq++;msg=text;msgErr=true;shownMsgSeq=msgSeq;
    lastActionAnchor="#"+cssEsc(id);
    var f=document.getElementById(id);
    var sec=f&&f.closest?f.closest("section[id],.card[id],form[id]"):null;
    if(sec)lastActionSection=sec.id;
    var old=document.getElementById("globalMsg");
    if(old&&old.parentNode)old.parentNode.removeChild(old);
    if(f&&f.parentNode){
      var el=document.createElement("div");
      el.id="globalMsg";el.className="msg inlineMsg err fieldTip";
      el.setAttribute("role","alert");el.textContent=cleanMsgText(text);
      var anchor=(f.parentNode.classList&&
        f.parentNode.classList.contains("passWrap"))?f.parentNode:f;
      anchor.parentNode.insertBefore(el,anchor.nextSibling);
      f.setAttribute("aria-invalid","true");
      if(f.classList)f.classList.add("fieldInvalid");
      if(f.focus)try{f.focus({preventScroll:true});}catch(e){f.focus();}
      if(el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"});
    }
  }
  function syncHeaderUser(u){
    var el=document.getElementById("headerUser"); if(!el)return;
    el.hidden=!u;
    if(u){ document.getElementById("headerUserName").textContent=inviterName();
      document.getElementById("headerUserEmail").textContent=u.email||""; }
  }
  function render() {
    try { renderInner(); }
    catch (e) {
      /* Never a blank page: a render error shows an in-page
         message with a reload button instead of empty space. */
      try { host.innerHTML = '<section class="card" id="renderErrorCard"><div class="msg err" role="status">' + esc(friendly(e)) + '</div><button class="bigBtn teal" type="button" onclick="location.reload()">' + esc(t("signIn")) + '</button></section>'; }
      catch (e2) { host.textContent = "Something went wrong. Please try again."; }
    }
  }
  function renderInner() {
    loadUserPrefs();
    saveKeep();
    var u = WGSupa.user();
    var signupForm = canRegister() && !inviteLogin;
    syncHeaderUser(u);
    host.innerHTML = (u ? "" : publicHtml()) +
      (u ? "" : '<section class="card" id="authSection"><h2>' + t(signupForm ? "signUp" : "signInTitle") + "</h2>") +
      (u ? "" : '<p class="small">' + esc(status) + "</p>") +
      (u ? ""
         : (inviteLink && inviteLink.state==="invalid" ? '<p class="small">' + t("inviteLinkInvalid") + "</p>" : "") +
           (inviteLink && inviteLink.state==="setup" ? '<p class="small">' + t("inviteLinkSetup") + "</p>" : "") +
           /* ورژن 2.24: valid invite opens create-account first, with a
              clear go-to-login button (Davoud Dec 20). */
           (signupForm && inviteCanRegister() ? '<p class="small">' + esc(t("inviteLinkFor").replace("{org}", inviteLink.org||"")) + "</p>" : "") +
           (signupForm && bootstrapNeeded && !inviteCanRegister() ? '<p class="small">' + esc(t("firstRunNote")) + "</p>" : "") +
           (inviteLink && inviteLink.state==="valid" && inviteLink.hasAccount ? '<p class="small">' + esc(t("inviteLinkExisting").replace("{org}", inviteLink.org||"")) + "</p>" : "") +
           '<form id="authForm" autocomplete="on" novalidate onsubmit="return false">' +
           '<label class="f" for="supaEmail">' + t("email") + '</label><input id="supaEmail" name="username" type="email" inputmode="email" autocomplete="username" value="' +
             esc(signupForm && inviteCanRegister() ? inviteLink.email : keep.email) + '"' +
             (signupForm && inviteCanRegister() ? ' class="lockedEmail" readonly aria-readonly="true"' : "") + '>' +
           passwordField("supaPass", "password", signupForm ? "new-password" : "current-password") +
           (signupForm ? passwordField("supaPass2", "confirmPassword", "new-password") + pwMismatchHtml("supaPwMismatch") + pwChecklistHtml("supaPwRules") : "") +
           '<button class="bigBtn teal" id="' + (signupForm ? "supaUp" : "supaIn") + '" type="button">' + (signupForm ? t("signUp") : t("signIn")) + "</button>" +
           (signupForm ? '<button class="bigBtn" id="supaGoLogin" type="button">' + t("goToLogin") + "</button>"
                       : (canRegister() ? '<button class="bigBtn" id="supaBackRegister" type="button">' + t("backToRegister") + "</button>" : "")) +
           "</form>") +
      (u ? "" : "</section>") + (u ? spacesHtml() : "");
    bind();
    /* ورژن 2.82: message under its action/section, never on top. */
    var freshMsg=msgSeq!==shownMsgSeq;
    shownMsgSeq=msgSeq;
    placeMessage(freshMsg);
  }
  function bind() {
    var b;
    Array.prototype.forEach.call(document.querySelectorAll(".passToggle"), function (btn) {
      btn.onclick = function () {
        var input = document.getElementById(btn.getAttribute("data-target"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = show ? EYE_OFF : EYE;
        btn.setAttribute("aria-pressed", show ? "true" : "false");
        btn.setAttribute("aria-label", t(show ? "hidePassword" : "showPassword"));
        btn.setAttribute("title", t(show ? "hidePassword" : "showPassword"));
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
      };
    });
    if ((b = document.getElementById("supaOut"))) b.onclick = function () {
      WGSupa.signOut().then(function () { clearInviteParam(); location.reload(); }); };
    if ((b = document.getElementById("backupDest"))) b.onchange = function () {
      backupState.dest=b.value; backupState.branch=""; backupState.status="";
      loadBackupBranches(); render(); };
    if ((b = document.getElementById("backupBranch"))) b.onchange = function () {
      backupState.branch=b.value; render(); };
    if ((b = document.getElementById("backupBtn"))) b.onclick = function () { takeBackup(false); };
    if ((b = document.getElementById("emailBackupBtn"))) b.onclick = function () { takeBackup(true); };
    if ((b = document.getElementById("emailBackupTick"))) b.onchange = function () {
      backupState.emailTick=b.checked; render(); };
    if ((b = document.getElementById("importBtn"))) b.onclick = function () {
      var f=document.getElementById("importFile"); if(f) f.click(); };
    if ((b = document.getElementById("importFile"))) b.onchange = function () {
      var file=b.files&&b.files[0]; if(!file) return;
      file.text().then(function(text){
        var parsed=null;
        try{ parsed=WGRestore.parseBackup(JSON.parse(text)); }catch(e){}
        if(!parsed){ backupState.parsed=null; backupStatus(t("restoreBad"),true); return; }
        backupState.parsed=parsed; backupState.fileName=file.name; backupState.status="";
        if(!backupRows().length){ backupState.parsed=null; backupStatus(t("restoreEmpty"),true); return; }
        render();
      }).catch(function(){ backupStatus(t("restoreBad"),true); });
    };
    if ((b = document.getElementById("restoreConfirmBtn"))) b.onclick = restoreBackup;
    if ((b = document.getElementById("restoreCancelBtn"))) b.onclick = function () {
      backupState.parsed=null; backupState.fileName=""; render(); };
    loadBackupBranches();
    if ((b = document.getElementById("profileSave"))) b.onclick = function () {
      var f=readProfileFields("profile");
      if(!f.first_name||!f.last_name){ fieldError(!f.first_name?"profileFirst":"profileLast",t("fieldsRequired")); return; }
      if(f.phone&&!WGProfile.validPhone(f.phone)){ fieldError("profilePhone",t("phoneInvalid")); return; }
      WGSupa.updateProfile(f).then(function(row){
        if(spaces) spaces.profile=Object.assign({},spaces.profile||{},row||f,
          {display_name:WGProfile.composeName(f.first_name,f.last_name)});
        msgSeq++;msg=t("profileSaved"); msgErr=false; renderInPlaceMessage();
      }).catch(function(e){
        msgSeq++;msg=(e&&e.profileSetup)?t("profileSetup"):(e&&e.profileNotSaved)?t("profileNotSaved"):friendly(e); msgErr=true; renderInPlaceMessage(); }); };
    if ((b = document.getElementById("supaIn"))) b.onclick = function () { go(false); };
    if ((b = document.getElementById("supaUp"))) b.onclick = function () { go(true); };
    if ((b = document.getElementById("supaGoLogin"))) b.onclick = function () {
      keep.email = inviteLink ? inviteLink.email : keep.email;
      inviteLogin = true; msgSeq++;msg = ""; msgErr = false; render(); };
    if ((b = document.getElementById("supaBackRegister"))) b.onclick = function () {
      inviteLogin = false; msgSeq++;msg = ""; msgErr = false; render(); };
    ["supaPass","supaPass2","pwCurrent","pwNew","pwNew2","supaFirst","supaLast","supaPhone","supaGender"].forEach(function(id){
      var el=document.getElementById(id);
      if(el){ el.addEventListener("input", updatePwState); el.addEventListener("change", updatePwState); }
    });
    if ((b = document.getElementById("pwChangeBtn"))) b.onclick = function(){
      var cur=document.getElementById("pwCurrent").value;
      var nw=document.getElementById("pwNew").value;
      if(typeof WGPassword==="undefined" || !WGPassword.strong(nw)){ fieldError("pwNew",t("pwWeak")); return; }
      if(nw!==document.getElementById("pwNew2").value){ fieldError("pwNew2",t("mismatch")); return; }
      if(nw===cur){ fieldError("pwNew",t("pwSame")); return; }
      WGSupa.changePassword(cur,nw).then(function(){
        msgSeq++;msg=t("pwChanged"); msgErr=false; renderInPlaceMessage();
      }).catch(function(e){
        msgSeq++;msg=(e && e.currentPasswordWrong) ? t("pwCurrentWrong") : friendly(e);
        msgErr=true; renderInPlaceMessage();
      });
    };
    /* ورژن 2.11: live phone formatting in profile + invite
       registration, on typing, paste and autofill. */
    ["profilePhone","supaPhone"].forEach(function(id){
      var el=document.getElementById(id);
      if(!el || el.dataset.phoneFormat) return;
      el.dataset.phoneFormat="1";
      var prev=el.value;
      function fmt(e){
        var r=WGProfile.applyPhoneEdit(prev, el.value,
          el.selectionStart, e && e.inputType);
        el.value=r.value; prev=r.value;
        try{ el.setSelectionRange(r.cursor, r.cursor); }catch(err){}
      }
      el.addEventListener("input", fmt);
      el.addEventListener("change", fmt);
    });
    updatePwState();
    if ((b = document.getElementById("createOrgBtn"))) b.onclick = createOrg;
    if ((b = document.getElementById("createOrgToggle"))) b.onclick = function(){ createOrgOpen=true; render(); };
    Array.prototype.forEach.call(document.querySelectorAll("[data-org-tab]"),function(btn){btn.onclick=function(){
      syncInviteDraftFromDom(); orgTab=btn.getAttribute("data-org-tab");
      savePref("org-tab",orgTab);
      render(); window.scrollTo({top:0,behavior:"smooth"});
    };});
    if((b=document.getElementById("headerUser")))b.onclick=function(){
      orgTab="user"; savePref("org-tab",orgTab);
      render(); window.scrollTo({top:0,behavior:"smooth"});
    };
    if((b=document.getElementById("openTemplateSettings")))b.onclick=function(){
      syncInviteDraftFromDom(); orgTab="settings";
      savePref("org-tab",orgTab);
      render();
      var el=document.getElementById("inviteTemplateSettings");
      if(el&&el.scrollIntoView)el.scrollIntoView({block:"start",behavior:"smooth"});
    };

    bindOrgRows(); bindOrgSearch();
    if((b=document.getElementById("clockPunchBtn")))b.onclick=doClockPunch;
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-branch]"),function(btn){btn.onclick=function(){editingBranch=branchRows.find(function(x){return x.id===btn.getAttribute("data-edit-branch");})||null;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-branch]"),function(btn){btn.onclick=function(){var row=branchRows.find(function(x){return x.id===btn.getAttribute("data-delete-branch");});if(!canWriteBranchRow(row)){msgSeq++;msg=t("branchOwnerOnly");msgErr=true;render();return;}if(!confirm(t("confirmDeleteBranch")))return;var bid=btn.getAttribute("data-delete-branch");branchRows=branchRows.filter(function(x){return x.id!==bid;});editingBranch=null;render();WGSupa.deleteBranch(bid).then(function(){msgSeq++;msg=t("branchDeleted");msgErr=false;render();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-invite]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-cancel-invite");});if(!inv||(inv.invited_by!==(WGSupa.user()||{}).id&&String(inv.invited_by_email||"").toLowerCase()!==String((WGSupa.user()||{}).email||"").toLowerCase()))return;var iid=btn.getAttribute("data-cancel-invite");inviteRows=inviteRows.filter(function(x){return x.id!==iid;});render();WGSupa.cancelInvitation(iid).then(function(){msgSeq++;msg=t("inviteCancelled");msgErr=false;render();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-draft]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-edit-draft");});loadDraftIntoForm(inv);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-pending]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-edit-pending");});loadPendingIntoForm(inv);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-draft]"),function(btn){btn.onclick=function(){cancelDraftById(btn.getAttribute("data-cancel-draft"));};});
    if((b=document.getElementById("inviteDraftCancel")))b.onclick=function(){var d=ensureInviteDraft(selectedOrg());if(d.draftId)cancelDraftById(d.draftId);};
    if((b=document.getElementById("invitePendingEditCancel")))b.onclick=cancelPendingEdit;
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove-member]"),function(btn){btn.onclick=function(){var m=findMemberRow(btn.getAttribute("data-remove-member"));if(!m||!isMyInviteeMember(m))return;var name=memberName(m)||memberEmail(m);var pending=m.status==="pending"||!m.user_id;var text=pending?t("confirmRemoveMember").replace("{name}",name).replace("{org}",m.org_names||m.last_org_name||""):t("confirmDeleteUser").replace("{name}",name);if(!pending&&m.role==="manager")text+=t("confirmRemoveManager").replace("{name}",name);if(!confirm(text))return;memberRows=memberRows.filter(function(x){return x!==m&&x.id!==m.id;});orgMemberRows=orgMemberRows.filter(function(x){return x!==m&&x.membership_id!==m.membership_id;});editingMemberId=null;render();ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.deleteDescendantUser(m.membership_id):WGSupa.deleteMyInviteeLink(m.id);}).then(function(){msgSeq++;msg=t("userDeleted").replace("{name}",name);msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=/delete_my_invitee_link|delete_descendant_user|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove-org-member]"),function(btn){btn.onclick=function(){var anchor=findMemberRow(btn.getAttribute("data-anchor-member"));if(!anchor||!isMyInviteeMember(anchor))return;var name=btn.getAttribute("data-member-name")||"";var org=btn.getAttribute("data-org-name")||"";if(!confirm(t("confirmRemoveFromOrg").replace("{name}",name).replace("{org}",org)))return;(anchor.fromOrgMembers?WGSupa.removeDescendantOrg(anchor.membership_id,btn.getAttribute("data-remove-org-member")):WGSupa.removeInviteeLinkOrg(anchor.id,btn.getAttribute("data-remove-org-member"))).then(function(){msgSeq++;msg=t("memberRemoved").replace("{name}",name).replace("{org}",org);msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(function(){var m2=findMemberRow(anchor.id);if(m2)return loadInviteeOrgs(m2);editingMemberId=null;render();}).catch(function(e){msgSeq++;msg=/remove_invitee_link_org|remove_descendant_org|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-block-member]"),function(btn){btn.onclick=function(){var m=findMemberRow(btn.getAttribute("data-block-member"));if(!m||!isMyInviteeMember(m)||!m.user_id)return;var name=memberName(m)||memberEmail(m);var blocked=!memberBlocked(m);if(blocked&&!confirm(t("confirmBlockMember").replace("{name}",name)))return;m.blocked=blocked;m.status=blocked?"blocked":"active";m.active=!blocked;render();ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.setDescendantBlocked(m.membership_id,blocked):WGSupa.setInviteeLinkBlocked(m.id,blocked);}).then(function(){msgSeq++;msg=t(blocked?"memberBlockedMsg":"memberUnblockedMsg").replace("{name}",name).replace("{org}",m.org_names||"");msgErr=false;render();}).catch(function(e){msgSeq++;msg=/set_invitee_link_blocked|set_descendant_blocked|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-invite-member]"),function(btn){btn.onclick=function(){var m=findMemberRow(btn.getAttribute("data-invite-member"));var o=selectedOrg();if(!m||!isMyInviteeMember(m)||!o||!canInvite())return;/* ورژن 2.30: send-invitation beside invitee auto-fills form, scrolls to it, waits for ارسال; never auto-sends. */var d=ensureInviteDraft(o);d.name=memberName(m)||"";d.email=memberEmail(m)||"";d.role=m.role||"employee";d.branches=(m.membership_org_id===o.id?memberBranchIds(m):null);d.inviteId="";d.draftId="";d.pendingEditId="";d.pendingOriginalEmail="";d.pendingExpiresAt="";d.orgChoiceId=o.id;d.emailMember=knownExistingEmail(d.email);d.emailTick=false;d.emailTickFor="";d.permInviteChecked=memberPermOverride(m);orgTab="invites";savePref("org-tab",orgTab);render();var sec=document.getElementById("inviteFormSection");if(sec&&sec.scrollIntoView)sec.scrollIntoView({block:"start",behavior:"smooth"});};});
    /* ورژن 2.45: member/invitee search+filters+show more. */
    Array.prototype.forEach.call(document.querySelectorAll("[data-member-filter]"),function(el){
      var parts=el.getAttribute("data-member-filter").split(":");
      var apply=function(){
        memberFilters[parts[0]][parts[1]]=el.value;
        memberFilters[parts[0]].shown=WGMemberSearch.PAGE;
        var id=el.id, pos=el.selectionStart||0;
        render();
        var again=document.getElementById(id);
        if(again&&again.type==="search"){ again.focus();
          try{ again.setSelectionRange(pos,pos); }catch(e){} }
      };
      el.addEventListener(el.type==="search"?"input":"change",apply);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-member-more]"),function(btn){
      btn.onclick=function(){
        memberFilters[btn.getAttribute("data-member-more")].shown+=WGMemberSearch.PAGE;
        render();
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-retry-invitees]"),function(btn){btn.onclick=function(){btn.disabled=true;loadOrgData().then(render).catch(function(){render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-member]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-member");var m=findMemberRow(id);if(m&&m._synthetic){ensureMemberLink(m).then(function(){editingMemberId=m.id;render();loadInviteeOrgs(m);}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});return;}editingMemberId=editingMemberId===id?null:id;render();if(editingMemberId&&m)loadInviteeOrgs(m);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-member-edit]"),function(btn){btn.onclick=function(){editingMemberId=null;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-member]"),function(btn){btn.onclick=function(){var m=findMemberRow(btn.getAttribute("data-save-member"));if(!m||!isMyInviteeMember(m))return;var f={first_name:(document.getElementById("memberEditFirst")||{}).value||"",last_name:(document.getElementById("memberEditLast")||{}).value||"",email:((document.getElementById("memberEditEmail")||{}).value||"").trim().toLowerCase()};f.first_name=f.first_name.trim();f.last_name=f.last_name.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)){fieldError("memberEditEmail",t("errInvalidEmail"));return;}var roleEl=document.getElementById("memberEditRole");var branchList=document.getElementById("memberEditBranchList");var branchIds=branchList?readBranchChecklist("memberEditBranch"):undefined;if(branchIds&&!branchIds.length){fieldError("memberEditBranchList",t("branchPickOne"));return;}ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.updateDescendantMember(m.membership_id,f,roleEl?roleEl.value:m.role,branchIds,!!branchList,undefined):WGSupa.updateMyInviteeLink(m.id,f,roleEl?roleEl.value:m.role,branchIds,!!branchList,undefined);}).then(function(){var photoEl=document.getElementById("memberEditPhotoPolicy"),locEl=document.getElementById("memberEditLocationPolicy");if(m.membership_id&&photoEl&&locEl)return WGSupa.setMemberClockPolicies(m.membership_id,photoEl.checked?"required":"off",locEl.checked?"required":"off");}).then(function(){editingMemberId=null;msgSeq++;msg=t("memberSaved").replace("{name}",WGProfile.composeName(f.first_name,f.last_name)||memberEmail(m));msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=/set_member_branches|branch_ids/i.test(e.message||"")?t("branchScopeSetup"):/update_my_invitee_link|update_descendant_member|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-email-invite]"),function(btn){btn.onclick=function(){var o=selectedOrg();var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-email-invite");});if(!o||!inv||!canInvite()||(inviteEmailState[inv.id]&&inviteEmailState[inv.id].busy))return;inviteEmailState[inv.id]={busy:true,msg:t("emailSending"),err:false};render();scrollInviteEmailStatus(inv.id);WGSupa.inviteLinkInfo(inv.id).then(function(rw){var r2=Array.isArray(rw)?rw[0]:rw;return !!(r2&&r2.has_account);}).catch(function(){return knownExistingEmail(inv.email);}).then(function(existing){return WGSupa.sendInvitationEmail(inv.id,inviteSubject(orgById(inv.org_id)||o,inv.language),inviteTextFor(o,inv,existing));}).then(function(){inviteEmailState[inv.id]={busy:false,msg:t("emailSentTo").replace("{email}",inv.email),err:false};render();scrollInviteEmailStatus(inv.id);}).catch(function(e){inviteEmailState[inv.id]={busy:false,msg:t("emailSendFailed")+" ("+friendly(e)+")",err:true};render();scrollInviteEmailStatus(inv.id);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-accept-invite]"),function(btn){btn.onclick=function(){var invId=btn.getAttribute("data-accept-invite");var inv=myInviteRows.find(function(x){return x.id===invId;})||{};btn.disabled=true;WGSupa.acceptInvitation(invId).then(function(){clearInviteParam();msgSeq++;msg=t("inviteAccepted");msgErr=false;/* ورژن 2.29: after accepting, switch into the accepted organization and reload state so the new role menus (دعوت‌ها/بخش‌ها/تنظیمات) appear at once, no manual reopen (Davoud Dec 20). Staying on the personal space hid them. */if(inv.org_id){selectedOrgId=inv.org_id;selectedSpace=inv.org_id;orgTab="clock";savePref("selected-org",inv.org_id);savePref("selected-space",inv.org_id);savePref("org-tab",orgTab);}return loadSpaces();}).then(function(){renderInPlaceMessage();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    if((b=document.getElementById("branchSave")))b.onclick=saveBranch;
    if((b=document.getElementById("branchCancelEdit")))b.onclick=function(){editingBranch=null;render();};
    if((b=document.getElementById("branchLocate")))b.onclick=function(){if(!navigator.geolocation){msgSeq++;msg=t("locationFailed");msgErr=true;render();return;}navigator.geolocation.getCurrentPosition(function(pos){document.getElementById("branchLat").value=pos.coords.latitude.toFixed(6);document.getElementById("branchLng").value=pos.coords.longitude.toFixed(6);},function(){msgSeq++;msg=t("locationFailed");msgErr=true;render();});};
    function closeChoiceSheet(id){
      var list=document.querySelector('[data-choice-list="'+id+'"]');
      var btn=document.querySelector('[data-choice-btn="'+id+'"]');
      if(list)list.hidden=true;
      if(btn)btn.setAttribute("aria-expanded","false");
      try{document.body.style.overflow=orgPickerOpen?"hidden":"";}catch(e){}
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-choice-btn]"),function(btn){btn.onclick=function(){
      var id=btn.getAttribute("data-choice-btn"), list=document.querySelector('[data-choice-list="'+id+'"]');
      Array.prototype.forEach.call(document.querySelectorAll("[data-choice-list]"),function(x){if(x!==list){x.hidden=true;var xb=document.querySelector('[data-choice-btn="'+x.getAttribute("data-choice-list")+'"]');if(xb)xb.setAttribute("aria-expanded","false");}});
      if(list){list.hidden=!list.hidden;btn.setAttribute("aria-expanded",list.hidden?"false":"true");
        if(list.getAttribute("data-hybrid-sheet")){try{document.body.style.overflow=list.hidden?(orgPickerOpen?"hidden":""):"hidden";}catch(e){}}
        if(!list.hidden){var search=list.querySelector("[data-choice-search]");if(search){search.value="";search.dispatchEvent(new Event("input"));setTimeout(function(){search.focus();},30);}
          var sel=list.querySelector(".choiceItem.sel");if(sel&&sel.scrollIntoView)sel.scrollIntoView({block:"center"});}}
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-choice-close]"),function(btn){btn.onclick=function(){closeChoiceSheet(btn.getAttribute("data-choice-close"));};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-hybrid-sheet]"),function(sheet){
      sheet.onclick=function(ev){if(ev.target===sheet)closeChoiceSheet(sheet.getAttribute("data-choice-list"));};
      sheet.onkeydown=function(ev){if(ev.key==="Escape")closeChoiceSheet(sheet.getAttribute("data-choice-list"));};
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-choice-clear]"),function(btn){btn.onclick=function(){
      var id=btn.getAttribute("data-choice-clear");
      var search=document.querySelector('[data-choice-search="'+id+'"]');
      if(search){search.value="";search.dispatchEvent(new Event("input"));search.focus();}
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-choice-search]"),function(input){
      input.addEventListener("input",function(){
        var id=input.getAttribute("data-choice-search");
        var q=input.value.trim().toLowerCase().replace(/[_\s-]+/g," ");
        var list=document.querySelector('[data-choice-list="'+id+'"]');if(!list)return;
        var shown=0;
        Array.prototype.forEach.call(list.querySelectorAll(".choiceItem"),function(item){
          var hay=((item.getAttribute("data-choice-value")||"")+" "+(item.getAttribute("data-choice-text")||"")).toLowerCase().replace(/[_\s-]+/g," ");
          var on=!q||hay.indexOf(q)>=0;
          item.hidden=!on;if(on)shown++;
        });
        var none=list.querySelector("[data-choice-nomatch]");
        if(none)none.hidden=shown>0;
        var clear=list.querySelector("[data-choice-clear]");
        if(clear)clear.hidden=!input.value;
        var count=list.querySelector("[data-choice-count]");
        if(count)count.textContent=t("memberCount").replace("{shown}",shown).replace("{total}",count.getAttribute("data-choice-total"));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-choice-id]"),function(item){item.onclick=function(){
      var id=item.getAttribute("data-choice-id"), input=document.getElementById(id);
      if(input){input.value=item.getAttribute("data-choice-value");input.dispatchEvent(new Event("change",{bubbles:true}));}
      var label=document.querySelector('[data-choice-label="'+id+'"]'); if(label)label.textContent=item.getAttribute("data-choice-text");
      var primary=document.querySelector('[data-choice-primary="'+id+'"]'); if(primary)primary.textContent=item.getAttribute("data-choice-primary-text")||item.getAttribute("data-choice-text");
      var meta=document.querySelector('[data-choice-meta="'+id+'"]'); if(meta){meta.textContent=item.getAttribute("data-choice-meta-text")||"";meta.hidden=!meta.textContent;}
      var list=document.querySelector('[data-choice-list="'+id+'"]');
      if(list){Array.prototype.forEach.call(list.querySelectorAll(".choiceItem"),function(x){var on=x===item;x.classList.toggle("sel",on);x.classList.toggle("isSelected",on);x.setAttribute("aria-selected",on?"true":"false");var check=x.querySelector("[data-choice-check]")||x.lastElementChild;if(check)check.textContent=on?"✓":"";});}
      closeChoiceSheet(id);
      if(id==="manualEmployee"){
        manualEmployeeSel=item.getAttribute("data-choice-value");render();return;
      }
      if(id==="payItemEmployee"){
        payItemEmployeeSel=item.getAttribute("data-choice-value");
        editingPayItemId=null;render();return;
      }
      if(id==="accessPersonChoice"){
        accessPersonSel=item.getAttribute("data-choice-value");
        editingFinancialId=null; render(); return;
      }
      if(id==="accessPersonTypeChoice"){
        accessPersonTypeSel=item.getAttribute("data-choice-value");
        render(); return;
      }
      if(id==="accessTypeChoice"||id==="accessRoleChoice"){
        if(id==="accessTypeChoice")
          accessTypeSel=item.getAttribute("data-choice-value");
        else {
          accessRoleSel=item.getAttribute("data-choice-value");
          var cr=customRoleOf(selectedOrg(),accessRoleSel);
          editingCustomRoleId=cr?cr.id:null;
        }
        render(); return;
      }
      if(id==="inviteTemplateLang"){
        syncInviteDraftFromDom();
        var o=selectedOrg(), d=ensureInviteDraft(o);
        d.settingsLang=item.getAttribute("data-choice-value");
        if(d.settingsTexts[d.settingsLang]==null)
          d.settingsTexts[d.settingsLang]=inviteTemplateFor(o,d.settingsLang);
        render(); return;
      }
      if(id==="inviteSendLang"){
        syncInviteDraftFromDom();
        var so=selectedOrg(), sd=ensureInviteDraft(so);
        var target=orgById(sd.orgChoiceId)||so;
        sd.lang=item.getAttribute("data-choice-value");
        sd.texts={};
        sd.texts[sd.lang]=inviteTemplateFor(target,sd.lang);
        render(); return;
      }
      if(id==="inviteOrg"){
        syncInviteDraftFromDom();
        var oo=selectedOrg(), dd=ensureInviteDraft(oo);
        dd.orgChoiceId=item.getAttribute("data-choice-value");
        applyOrgInviteLang(dd,orgById(dd.orgChoiceId)||oo);
        render(); return;
      }
      if(id==="branchKind"){ var w=document.getElementById("branchCustomWrap"); if(w) w.hidden=item.getAttribute("data-choice-value")!=="custom"; }
      if(id==="inviteRole") updateInvitePreview();
      if(id==="supaGender") updatePwState();
      if(["weekStartSelect","photoLangSelect"].indexOf(id)>=0){
        var w=document.getElementById("settingsUnsaved");
        if(w) w.textContent=ps("unsavedSettings"); }
    };});
    if((b=document.getElementById("inviteSend")))b.onclick=sendInvite;
    ["inviteName","inviteEmail","inviteTemplate"].forEach(function(id){
      var el=document.getElementById(id);
      if(el) el.addEventListener("input", function(){
        updateInvitePreview();
        if(id==="inviteEmail") checkInviteEmailMember();
      });
    });
    if((b=document.getElementById("inviteEmailTick")))b.onchange=function(){syncInviteDraftFromDom();};
    Array.prototype.forEach.call(document.querySelectorAll("[data-branch-all],[data-branch-check]"),function(el){el.onchange=function(){
      var prefix=el.getAttribute("data-branch-all")||el.getAttribute("data-branch-check");
      var allEl=document.getElementById(prefix+"All");
      var checks=document.querySelectorAll('[data-branch-check="'+prefix+'"]');
      if(el===allEl&&el.checked) Array.prototype.forEach.call(checks,function(c){c.checked=false;});
      if(el!==allEl&&el.checked&&allEl) allEl.checked=false;
      if(prefix==="inviteBranch") updateInvitePreview();
    };});
    if(document.getElementById("inviteEmailTick")) checkInviteEmailMember();
    Array.prototype.forEach.call(document.querySelectorAll("[data-insert-var]"),function(btn){btn.onclick=function(){
      var ta=document.getElementById("inviteTemplate"); if(!ta)return;
      var token="{{"+btn.getAttribute("data-insert-var")+"}}";
      var start=ta.selectionStart==null?ta.value.length:ta.selectionStart;
      var end=ta.selectionEnd==null?ta.value.length:ta.selectionEnd;
      ta.value=ta.value.slice(0,start)+token+ta.value.slice(end);
      ta.focus(); try{ta.setSelectionRange(start+token.length,start+token.length);}catch(e){}
      updateInvitePreview();
    };});
    if((b=document.getElementById("inviteCopy")))b.onclick=function(){copyInviteMessage();};
    if((b=document.getElementById("inviteShare")))b.onclick=function(){shareInviteMessage();};
    if((b=document.getElementById("inviteTemplateSave")))b.onclick=function(){saveInviteTemplate(false);};
    if((b=document.getElementById("inviteTemplateReset")))b.onclick=function(){saveInviteTemplate(true);};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-org]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-org");editingOrgId=editingOrgId===id?null:id;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-org]"),function(btn){btn.onclick=function(){saveOrgEdit(btn.getAttribute("data-save-org"));};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-block-org]"),function(btn){btn.onclick=function(){toggleBlockOrg(btn.getAttribute("data-block-org"));};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-org]"),function(btn){btn.onclick=function(){deleteOrg(btn.getAttribute("data-delete-org"));};});
    /* ورژن 2.64: capture this input itself. The shared b variable is
       reassigned by later bindings, so b.value was another field's
       value and the typed query was lost (both orgs stayed shown). */
    var orgListInput=document.getElementById("orgListSearch");
    if(orgListInput)orgListInput.addEventListener("input",function(ev){
      orgListSearch=ev.target.value;orgListShown=WGMemberSearch.PAGE;
      var pos=ev.target.selectionStart;render();
      var again=document.getElementById("orgListSearch");
      if(again){again.focus();try{again.setSelectionRange(pos,pos);}catch(e){}}
    });
    var orgListClear=document.getElementById("orgListSearchClear");
    if(orgListClear)orgListClear.onclick=function(){
      orgListSearch="";orgListShown=WGMemberSearch.PAGE;render();
      var again=document.getElementById("orgListSearch");if(again)again.focus();
    };
    if((b=document.getElementById("orgListMore")))b.onclick=function(){orgListShown+=WGMemberSearch.PAGE;render();};
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-user-perms]"),function(btn){btn.onclick=function(){var o=selectedOrg();if(!o||!canManageAccess())return;var id=btn.getAttribute("data-save-user-perms");var m=(orgMemberRows||[]).find(function(x){return (x.membership_id||x.id)===id;});if(!m)return;var type=accessTypeOf(accessPersonTypeSel);var viewEl=document.getElementById("accessPersonViewTick");var accessEl=document.getElementById("accessPersonAccessTick");var accessOn=!!(accessEl&&accessEl.checked);var viewOn=accessOn||!!(viewEl&&viewEl.checked);btn.disabled=true;WGSupa.setMemberAccessType(id,type.id,viewOn,accessOn).then(function(){var defaults=rolePermsOf(o,m.role);var over=Object.assign({},m.perms||{});[[type.view,viewOn],[type.access,accessOn]].forEach(function(pair){if(pair[1]===!!defaults[pair[0]])delete over[pair[0]];else over[pair[0]]=pair[1];});m.perms=over;var row=(memberAccessPermRows||[]).find(function(x){return x.membership_id===id;});if(row)row.perms=over;else memberAccessPermRows.push({membership_id:id,perms:over});msgSeq++;msg=t("userPermsSaved");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    if((b=document.getElementById("manualClockSave")))b.onclick=function(){if(!canManualClock())return;var date=(document.getElementById("manualDate")||{}).value||"";var tin=((document.getElementById("manualIn")||{}).value||"").trim();var tout=((document.getElementById("manualOut")||{}).value||"").trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){fieldError("manualDate",t("clockDate"));return;}if(!/^\d{1,2}:\d{2}$/.test(tin)){fieldError("manualIn",t("clockIn"));return;}if(!/^\d{1,2}:\d{2}$/.test(tout)){fieldError("manualOut",t("clockOut"));return;}b.disabled=true;WGSupa.saveManualClock(manualEmployeeSel,(document.getElementById("manualBranch")||{}).value||null,date,tin,tout).then(function(){msgSeq++;msg=t("manualSave");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};
    if((b=document.getElementById("saleSave")))b.onclick=function(){var date=(document.getElementById("saleDate")||{}).value||"";var amount=Number((document.getElementById("saleAmount")||{}).value);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){fieldError("saleDate",t("clockDate"));return;}if(!(amount>=0)){fieldError("saleAmount",t("payAmount"));return;}b.disabled=true;WGSupa.saveOwnSale(editingSaleId,activeOrg().id,(document.getElementById("saleBranch")||{}).value||null,date,((document.getElementById("saleInvoice")||{}).value||"").trim(),amount,!!(document.getElementById("saleCash")||{}).checked).then(function(){editingSaleId=null;msgSeq++;msg=t("saleSave");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};
    if((b=document.getElementById("saleCancel")))b.onclick=function(){editingSaleId=null;render();};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-sale]"),function(btn){btn.onclick=function(){editingSaleId=btn.getAttribute("data-edit-sale");render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-sale]"),function(btn){btn.onclick=function(){if(!confirm(t("confirmDeleteBranch")))return;WGSupa.deleteOwnSale(btn.getAttribute("data-delete-sale")).then(function(){editingSaleId=null;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-report-view]"),function(btn){btn.onclick=function(){reportView=btn.getAttribute("data-report-view");reportOffset=0;loadPayReport().then(render);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-report-period]"),function(btn){btn.onclick=function(){var v=Number(btn.getAttribute("data-report-period"));reportOffset=v===0?0:reportOffset+v;loadPayReport().then(render);};});
    if((b=document.getElementById("reportApply")))b.onclick=function(){reportFrom=(document.getElementById("reportFrom")||{}).value||"";reportTo=(document.getElementById("reportTo")||{}).value||"";loadPayReport().then(render);};
    if((b=document.getElementById("payItemSave")))b.onclick=function(){if(!canManagePayItems())return;var title=((document.getElementById("payItemTitle")||{}).value||"").trim();var amount=Number((document.getElementById("payItemAmount")||{}).value);var date=(document.getElementById("payItemDate")||{}).value||"";if(!title){fieldError("payItemTitle",t("payTitle"));return;}if(!(amount>=0)){fieldError("payItemAmount",t("payAmount"));return;}if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){fieldError("payItemDate",t("clockDate"));return;}b.disabled=true;WGSupa.savePayItem(editingPayItemId,payItemEmployeeSel,(document.getElementById("payItemType")||{}).value||"deduction",title,amount,date,!!(document.getElementById("payItemRecurring")||{}).checked).then(function(){editingPayItemId=null;msgSeq++;msg=t("paySaveItem");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};
    if((b=document.getElementById("payItemCancel")))b.onclick=function(){editingPayItemId=null;render();};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-pay-item]"),function(btn){btn.onclick=function(){editingPayItemId=btn.getAttribute("data-edit-pay-item");var r=(payItemRows||[]).find(function(x){return x.id===editingPayItemId;});if(r)payItemEmployeeSel=r.membership_id;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-pay-item]"),function(btn){btn.onclick=function(){if(!canManagePayItems()||!confirm(t("confirmDeleteBranch")))return;WGSupa.deletePayItem(btn.getAttribute("data-delete-pay-item")).then(function(){editingPayItemId=null;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-view]"),function(btn){btn.onclick=function(){clockView=btn.getAttribute("data-clock-view");clockPeriodOffset=0;loadClockRows().then(render);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-period]"),function(btn){btn.onclick=function(){var v=Number(btn.getAttribute("data-clock-period"));clockPeriodOffset=v===0?0:clockPeriodOffset+v;loadClockRows().then(render);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-clock-policy]"),function(btn){btn.onclick=function(){if(!(canManageAccess()||canEditUsers()))return;var id=btn.getAttribute("data-save-clock-policy");var photoEl=document.getElementById("accessPhotoPolicy"),locEl=document.getElementById("accessLocationPolicy");if(!photoEl||!locEl)return;btn.disabled=true;WGSupa.setMemberClockPolicies(id,photoEl.checked?"required":"off",locEl.checked?"required":"off").then(function(){msgSeq++;msg=t("userPermsSaved");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-financial]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-financial");editingFinancialId=editingFinancialId===id?null:id;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-financial]"),function(btn){btn.onclick=function(){editingFinancialId=null;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-financial]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-save-financial");var m=(financialRows||[]).find(function(x){return (x.membership_id||x.id)===id;})||(orgMemberRows||[]).find(function(x){return (x.membership_id||x.id)===id;});if(!m)return;var pay;try{pay=readMemberPay("financialEdit");}catch(e){msgSeq++;msg=e.message;msgErr=true;render();return;}btn.disabled=true;WGSupa.setMemberPaySettings(id,pay).then(function(){m.pay_settings=pay;var o=activeOrg();if(o&&o.membership&&o.membership.id===id)o.membership.pay_settings=pay;editingFinancialId=null;msgSeq++;msg=t("financialSaved");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    [["accessAccessTick","accessViewTick"],
     ["accessPersonAccessTick","accessPersonViewTick"]]
    .forEach(function(pair){
      var a=document.getElementById(pair[0]);
      if(a)a.onchange=function(){
        var v=document.getElementById(pair[1]);
        if(v){ if(a.checked){v.checked=true;v.disabled=true;}
          else v.disabled=false; }
      };
    });
    if((b=document.getElementById("accessMatrixSave")))b.onclick=saveAccessMatrix;
    if((b=document.getElementById("customRoleSave")))b.onclick=saveCustomRole;
    if((b=document.getElementById("customRoleCancel")))b.onclick=function(){editingCustomRoleId=null;render();};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-custom-role]"),function(btn){
      btn.onclick=function(){var id=btn.getAttribute("data-edit-custom-role");
        editingCustomRoleId=editingCustomRoleId===id?null:id;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-custom-role]"),function(btn){
      btn.onclick=function(){deleteCustomRole(btn.getAttribute("data-delete-custom-role"));};});
    /* ورژن 2.53: تنظیمات قبلی عینا، شخصی برای هر کاربر. */
    [].forEach(function(id){
      var el=document.getElementById(id);
      if(el) el.addEventListener("input",function(){
        var w=document.getElementById("settingsUnsaved");
        if(w) w.textContent=ps("unsavedSettings");});
      if(el) el.addEventListener("change",function(){
        var w=document.getElementById("settingsUnsaved");
        if(w) w.textContent=ps("unsavedSettings");});
    });
    if((b=document.getElementById("saveSettingsBtn")))b.onclick=function(){
      var values; try{ values=readPersonalSettingsForm(); }
      catch(e){ msgSeq++;msg=e.message; msgErr=true; render(); return; }
      savePersonalSettings(values).then(function(){
        msgSeq++;msg=ps("settingsSaved"); msgErr=false; render();
      }).catch(function(e){ msgSeq++;msg=settingsSaveError(e); msgErr=true; render(); });
    };
    if((b=document.getElementById("resetSettingsBtn")))b.onclick=function(){
      if(!confirm(ps("confirmResetSettings"))) return;
      var resetValues=Object.assign(WGPersonalSettings.defaults("en"),WGPersonalSettings.normalizePay(personalSettings(),lang()));
      savePersonalSettings(resetValues).then(function(){
        msgSeq++;msg=ps("resetSettingsDone"); msgErr=false; render();
      }).catch(function(e){ msgSeq++;msg=settingsSaveError(e); msgErr=true; render(); });
    };


  }
  function updateOrgCount(){
    var el=document.getElementById("orgCount"); if(!el||!spaces) return;
    var orgs=spaces.orgs||[];
    var shown=WGOrgSearch.search(orgs,orgSearch,pinnedOrgIds,recentOrgIds,selectedOrgId).matches.length;
    el.textContent=orgSearch ? shown+" / "+orgs.length+" "+t("orgCount") : orgs.length+" "+t("orgCount");
  }
  function refreshOrgRows(){
    var rows=document.getElementById("orgRows");
    if(rows) rows.innerHTML=orgItemsHtml();
    var personal=document.getElementById("personalSpaceItem");
    if(personal) personal.hidden=!personalMatchesSearch();
    var clear=document.getElementById("orgSearchClear");
    if(clear) clear.hidden=!orgSearch;
    updateOrgCount(); bindOrgRows();
  }
  function bindOrgSearch(){
    var input=document.getElementById("orgSearch");
    if(input) input.addEventListener("input",function(){ orgSearch=input.value; refreshOrgRows(); });
    var clear=document.getElementById("orgSearchClear");
    if(clear) clear.onclick=function(){
      orgSearch="";
      var el=document.getElementById("orgSearch");
      if(el){ el.value=""; el.focus(); }
      refreshOrgRows();
    };
    updateOrgCount();
  }
  function scrollInviteEmailStatus(id){
    var el=document.getElementById("inviteEmailStatus-"+id);
    if(el&&el.getBoundingClientRect){var r=el.getBoundingClientRect(),vh=window.innerHeight||600;
      if((r.top<70||r.bottom>vh-90)&&el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"});}
  }
  /* ورژن 2.39: کمبو کامل دیده شود — panel height fits the space
     left below the button (above bottom nav), scrolls inside. */
  function fitOrgPicker(){
    var panel=document.getElementById("orgPickerPanel"), btn=document.getElementById("orgPickerBtn");
    if(!panel||!btn) return;
    var vh=window.innerHeight||document.documentElement.clientHeight||600;
    var top=btn.getBoundingClientRect().bottom+6;
    var avail=Math.max(180, vh-top-96);
    panel.style.maxHeight=avail+"px";
    var items=document.getElementById("orgRows");
    if(items) items.style.maxHeight=Math.max(90,avail-150)+"px";
  }
  function bindOrgRows(){
    var pickerBtn=document.getElementById("orgPickerBtn");
    if(pickerBtn) pickerBtn.onclick=function(ev){
      ev.stopPropagation(); orgPickerOpen=!orgPickerOpen; render();
    };
    try{ document.body.style.overflow=orgPickerOpen?"hidden":""; }catch(e){}
    var panel=document.getElementById("orgPickerPanel");
    if(panel) panel.onclick=function(ev){
      if(ev.target===panel){ orgPickerOpen=false; render(); }
      ev.stopPropagation();
    };
    var closeBtn=document.getElementById("orgSheetClose");
    if(closeBtn) closeBtn.onclick=function(ev){
      ev.stopPropagation(); orgPickerOpen=false; render();
    };
    document.onclick=function(ev){
      if(orgPickerOpen && !ev.target.closest("#orgPicker")){ orgPickerOpen=false; render(); }
    };
    document.onkeydown=function(ev){
      if(ev.key==="Escape" && orgPickerOpen){ orgPickerOpen=false; render(); }
    };
    Array.prototype.forEach.call(document.querySelectorAll("[data-select-personal]"),function(btn){btn.onclick=function(){
      if(!PERSONAL_SPACE_ENABLED) return;
      selectedSpace="personal"; orgPickerOpen=false; orgSearch="";
      savePref("selected-space","personal");
      editingBranch=null; render();
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-select-org]"),function(btn){btn.onclick=function(){
      selectedOrgId=btn.getAttribute("data-select-org"); selectedSpace=selectedOrgId;
      orgPickerOpen=false; orgSearch="";
      recentOrgIds=WGOrgSearch.touchRecent(recentOrgIds,selectedOrgId,8); saveOrgPrefs();
      savePref("selected-org",selectedOrgId);
      savePref("selected-space",selectedOrgId);
      editingBranch=null; loadOrgData().then(render);
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-pin-org]"),function(btn){btn.onclick=function(){
      pinnedOrgIds=WGOrgSearch.togglePinned(pinnedOrgIds,btn.getAttribute("data-pin-org"));
      saveOrgPrefs(); refreshOrgRows();
    };});
  }
  function saveKeep() {
    /* The invited email is fixed by the link; never let a re-render
       or a blank DOM field make it disappear. */
    if (inviteCanRegister()) keep.email = inviteLink.email;
    else {
      var e = document.getElementById("supaEmail");
      if (e && e.value) keep.email = e.value;
    }
    if (document.getElementById("supaFirst")) {
      var f = readProfileFields("supa");
      keep.first = f.first_name; keep.last = f.last_name;
      keep.phone = f.phone; keep.gender = f.gender;
    }
  }
  /* ورژن 2.15: the saved username must be the email, never the phone
     number (Davoud Dec 20 11:56). Registration previously marked the
     locked email as plain email, so Android's password manager
     picked the phone field as the username. The email field is now
     name/autocomplete="username" in both forms, the phone field is
     name/autocomplete="tel", and where supported we also store the
     credential explicitly with id=email. Best-effort only: a refusal
     or unsupported browser never blocks sign-in/registration. */
  function saveEmailCredential(email, pass, profile) {
    try {
      if (!email || !pass || !navigator.credentials ||
          typeof window.PasswordCredential !== "function") return Promise.resolve();
      var name = profile ? WGProfile.composeName(profile.first_name, profile.last_name) : "";
      var cred = new window.PasswordCredential({
        id: email, name: name || email, password: pass });
      return navigator.credentials.store(cred).catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }
  function go(signup) {
    if (signup && !canRegister()) { mode = "in"; render(); return; }
    saveKeep();
    var email = signup && inviteCanRegister() ? inviteLink.email : document.getElementById("supaEmail").value.trim();
    var pass = document.getElementById("supaPass").value;
    var profile = signup ? readProfileFields("supa") : null;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldError("supaEmail", t(email?"errInvalidEmail":"needEmail")); return;
    }
    if (!pass) { fieldError("supaPass", t("pwWeak")); return; }
    if (signup && pass !== document.getElementById("supaPass2").value) {
      fieldError("supaPass2", t("mismatch")); return;
    }
    if (signup && (typeof WGPassword==="undefined" || !WGPassword.strong(pass))) {
      fieldError("supaPass", t("pwWeak")); return;
    }
    (signup ? WGSupa.signUp(email, pass, profile, inviteCanRegister() ? personalInviteLink(inviteLinkId) : personalInviteLink("")) : WGSupa.signIn(email, pass))
      .then(function (data) {
        if (!signup)
          return saveEmailCredential(email, pass, null)
            .then(function () { return WGSupa.ensureProfile(profile, lang()).catch(function () {}); })
            .then(function () { clearInviteParam(); location.reload(); });
        /* ورژن 2.15: account created -> login page (Davoud Dec 20
           11:53). Save the profile while the auto-session exists,
           then sign out so the login form shows, email prefilled
           and password empty. Confirmation-required signups land
           on the same login page with the confirmation message. */
        var finish = function (needsConfirm) {
          keep.email = email;
          bootstrapNeeded = false;
          clearInviteParam();
          spaces = null;
          msgSeq++;msg = t(needsConfirm ? "accountCreatedConfirm" : "accountCreated");
          msgErr = false;
          renderInPlaceMessage();
        };
        if (!data.access_token)
          return saveEmailCredential(email, pass, profile).then(function () { finish(true); });
        return saveEmailCredential(email, pass, profile)
          .then(function () { return WGSupa.ensureProfile(profile, lang()).catch(function () {}); })
          .then(function () { return WGSupa.claimFirstProgramManager().catch(function () {}); })
          .then(function () { bootstrapNeeded = false; return WGSupa.signOut().catch(function () {}); })
          .then(function () { finish(false); });
      })
      .catch(function (e) { msgSeq++;msg = friendly(e); msgErr = true; render(); });
  }

  var claimedLinkKeys = {};
  function loadOrgData(opts){
    var preserveMsg=!!(opts&&opts.preserveMsg);
    /* ورژن 2.37: re-link my children (parent email + organization
       + child email) before reading invitees/pending invitations.
       ورژن 2.62: once per user+organization per session, not on
       every reload after a delete (that made deletes take seconds). */
    var claimKey = ((WGSupa.user()||{}).id||"") + ":" + selectedOrgId;
    var claim = claimedLinkKeys[claimKey] ? Promise.resolve()
      : WGSupa.claimMyInviteeLinks().then(function(){ claimedLinkKeys[claimKey]=1; });
    if(preserveMsg) claim=claim.catch(function(){});
    return claim.then(function(){
      var o=selectedOrg(); branchRows=[]; inviteRows=[]; memberRows=[]; orgMemberRows=[]; financialRows=[]; financialLoadFailed=false;
      var jobs=[];
      if(o && WGSupa.isUuid(o.id) && !(isOrgBlocked(o) && !(spaces&&spaces.owner))){
        if(!isProgramManager()) jobs.push(WGSupa.branches(o.id).then(function(r){branchRows=r||[];}).catch(function(e){branchRows=[];if(!preserveMsg&&canSeeBranches()){lastActionAnchor="";lastActionSection="branchesCard";msgSeq++;msg=friendly(e);msgErr=true;}}));
        if(canSeeOrgMembers()) jobs.push(WGSupa.orgMembersBelow(o.id).then(function(r){orgMemberRows=r||[];}).catch(function(){orgMemberRows=[];}));
        if(canManageAccess()) jobs.push(WGSupa.memberAccessPerms(o.id).then(function(r){memberAccessPermRows=r||[];}).catch(function(){memberAccessPermRows=[];}));
        if(!isProgramManager()&&(canInvite()||canManageAccess()||canEditUsers())) jobs.push(WGSupa.memberClockPolicies(o.id).then(function(r){memberClockPolicyRows=r||[];}).catch(function(){memberClockPolicyRows=[];}));
        if(!isProgramManager()) jobs.push(WGSupa.financialMembers(o.id).then(function(r){financialRows=r||[];financialLoadFailed=false;var self=financialRows.find(function(m){return m.is_self;});if(self&&o.membership)o.membership.pay_settings=self.pay_settings;}).catch(function(){financialRows=[];financialLoadFailed=!(o.membership&&o.membership.pay_settings);}));
        if(canClock()) jobs.push(loadClockRows());
        if(canClock()) jobs.push(loadPayReport());
        if(canManualClock()||canManagePayItems()) jobs.push(WGSupa.manualClockEmployees(o.id).then(function(r){manualClockRows=r||[];}).catch(function(){manualClockRows=[];}));
        if(canInvite()) jobs.push(WGSupa.invitations(o.id).then(function(r){inviteRows=r||[];}).catch(function(){}));
      }
      jobs.push(WGSupa.myAllInvitees().catch(function(){return WGSupa.myAllInvitees();}).then(function(r){memberRows=r||[];inviteeLoadFailed=false;}).catch(function(){return WGSupa.myInviteesFallback().then(function(r){memberRows=r||[];inviteeLoadFailed=true;}).catch(function(){memberRows=[];inviteeLoadFailed=true;});}));
      jobs.push(WGSupa.myInvitations().then(function(r){myInviteRows=r||[];inviteSetupNeeded=false;}).catch(function(){myInviteRows=[];inviteSetupNeeded=true;}));
      return Promise.all(jobs);
    });
  }
  function saveBranch(){
    var o=selectedOrg(); if(!o||!canManageBranches())return;
    var name=document.getElementById("branchName").value.trim();
    var latRaw=document.getElementById("branchLat").value.trim(), lngRaw=document.getElementById("branchLng").value.trim();
    var radius=parseInt(document.getElementById("branchRadius").value,10);
    if(!name){fieldError("branchName",t("branchNameRequired"));return;}
    if((!latRaw)!==(!lngRaw)){fieldError(latRaw?"branchLng":"branchLat",t("badCoords"));return;}
    var lat=latRaw?Number(latRaw):null, lng=lngRaw?Number(lngRaw):null;
    if(latRaw&&(isNaN(lat)||isNaN(lng)||lat<-90||lat>90||lng<-180||lng>180)){fieldError(isNaN(lat)||lat<-90||lat>90?"branchLat":"branchLng",t("badCoords"));return;}
    if(!radius||radius<1){fieldError("branchRadius",t("badRadius"));return;}
    var kind=document.getElementById("branchKind").value;
    if(kind==="custom"){ var ck=document.getElementById("branchCustomKind"); kind=ck?ck.value.trim():"";
      if(!kind){fieldError("branchCustomKind",t("customTypeRequired"));return;} kind=kind.slice(0,60); }
    if(!canManageBranches()){msgSeq++;msg=t("branchOwnerOnly");msgErr=true;render();return;}
    var row={org_id:o.id,name:name,kind:kind,address:document.getElementById("branchAddress").value.trim()||null,lat:lat,lng:lng,radius_m:radius};
    var wasEdit=!!editingBranch;
    (wasEdit?WGSupa.updateBranch(editingBranch.id,row):WGSupa.createBranch(row)).then(function(rows){
      var notSaved=rows&&rows[0]&&rows[0]._addressNotSaved;
      msgSeq++;msg=notSaved?t("addressNotSaved"):t(wasEdit?"branchUpdated":"branchSaved");msgErr=!!notSaved;editingBranch=null;return loadOrgData({preserveMsg:true}).catch(function(){});
    }).then(render).catch(function(e){msgSeq++;msg=/branches_kind_check|check constraint/i.test(e.message||"")?t("deptSetup"):friendly(e);msgErr=true;render();});
  }

  function copyInviteMessage(){
    updateInvitePreview();
    var o=selectedOrg(); if(!o)return Promise.resolve(false);
    var text=invitePreviewText(o);
    function fallback(){
      var ta=document.createElement("textarea"); ta.value=text;
      ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok=false; try{ok=document.execCommand("copy");}catch(e){}
      document.body.removeChild(ta); return ok;
    }
    var done=function(ok){msgSeq++;msg=ok?t("copied"):t("copyFailed");msgErr=!ok;render();return ok;};
    if(navigator.clipboard&&navigator.clipboard.writeText)
      return navigator.clipboard.writeText(text).then(function(){return done(true);})
        .catch(function(){return done(fallback());});
    return Promise.resolve(done(fallback()));
  }
  function shareInviteMessage(){
    updateInvitePreview();
    var o=selectedOrg(); if(!o)return;
    var text=invitePreviewText(o);
    if(navigator.share){
      navigator.share({title:t("inviteMsg")+" · "+o.name,text:text}).catch(function(e){
        if(e&&e.name==="AbortError")return;
        copyInviteMessage();
      });
    } else copyInviteMessage();
  }
  function saveMySettings(o,patch){
    var next=Object.assign({},mySettingsOf(o),patch);
    return WGSupa.saveUserSettings(o.id,next).then(function(){
      o.mySettings=next;
      if(o.myRole==="manager") o.effectiveInviteRoles=next.inviteRoles||o.effectiveInviteRoles;
      return next;
    });
  }
  function settingsSaveError(e){
    return /user_settings|set_effective_invite_roles|schema cache|404|relation/i.test(e.message||"")
      ? t("settingsSetup") : friendly(e);
  }
  function saveInviteTemplate(reset){
    var o=selectedOrg(); if(!o||!canManageOrg())return;
    syncInviteDraftFromDom();
    var d=ensureInviteDraft(o);
    if(reset) d.settingsTexts[d.settingsLang]=WGInvite.defaultTemplate(d.settingsLang);
    var templates=Object.assign({},savedTemplates(o));
    if(reset) delete templates[d.settingsLang];
    else templates[d.settingsLang]=d.settingsTexts[d.settingsLang];
    saveMySettings(o,{inviteTemplates:templates,inviteTemplateLang:d.settingsLang})
    .then(function(){
      if((d.orgChoiceId||o.id)===o.id) applyOrgInviteLang(d,o,d.settingsLang);
      msgSeq++;msg=t(reset?"templateReset":"templateSaved");msgErr=false;render();
    }).catch(function(e){msgSeq++;msg=settingsSaveError(e);msgErr=true;render();});
  }
  function customRoleError(e){
    var text=String((e&&e.message)||"");
    if(/organization_roles|schema cache|relation|404/i.test(text))
      return t("customRoleSetup");
    if(/in use|still used|custom_role_in_use/i.test(text))
      return t("customRoleInUse");
    return friendly(e);
  }
  function saveCustomRole(){
    var o=selectedOrg(); if(!o||!canManageAccess())return;
    var name=((document.getElementById("customRoleName")||{}).value||"").trim();
    var level=parseInt((document.getElementById("customRoleLevel")||{}).value,10);
    if(!name){fieldError("customRoleName",t("customRoleNameRequired"));return;}
    if(!level||level<1)level=9;
    if(level>20)level=20;
    var editing=customRoleOf(o,accessRoleSel)||
      customRolesOf(o).find(function(r){
        return r.id===editingCustomRoleId;})||null;
    var perms=Object.assign({},editing?rolePermsOf(o,editing.role_key):{});
    var row={org_id:o.id,name:name.slice(0,80),rank_level:level,
      perms:perms,can_invite:!!perms.can_invite,
      updated_at:new Date().toISOString()};
    var job;
    if(editing){
      job=WGSupa.updateOrganizationRole(editing.id,row);
    }else{
      var id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():
        "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){
          var r=Math.random()*16|0,v=c==="x"?r:(r&0x3|0x8);
          return v.toString(16);});
      row.id=id; row.role_key="custom:"+id;
      row.created_by=(WGSupa.user()||{}).id||null;
      job=WGSupa.createOrganizationRole(row);
    }
    job.then(function(rows){
      var saved=Array.isArray(rows)?rows[0]:rows;
      if(saved&&saved.id){
        o.customRoles=customRolesOf(o).filter(function(r){
          return r.id!==saved.id;}).concat([saved])
          .sort(function(a,b){return a.rank_level-b.rank_level||
            a.name.localeCompare(b.name);});
      }
      editingCustomRoleId=saved&&saved.id?saved.id:null;
      if(saved&&saved.role_key)accessRoleSel=saved.role_key;
      msgSeq++;msg=t("customRoleSaved");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=customRoleError(e);msgErr=true;render();
    });
  }
  function deleteCustomRole(id){
    var o=selectedOrg(); if(!o||!canManageAccess())return;
    var role=customRolesOf(o).find(function(r){return r.id===id;});
    if(!role)return;
    if(!confirm(t("confirmDeleteCustomRole").replace("{name}",role.name)))return;
    WGSupa.deleteOrganizationRole(id).then(function(){
      o.customRoles=customRolesOf(o).filter(function(r){return r.id!==id;});
      if(editingCustomRoleId===id)editingCustomRoleId=null;
      if(accessRoleSel===role.role_key)accessRoleSel="employee";
      msgSeq++;msg=t("customRoleDeleted");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=customRoleError(e);msgErr=true;render();
    });
  }
  function saveAccessMatrix(){
    var o=selectedOrg(); if(!o||!canManageAccess())return;
    var type=accessTypeOf(accessTypeSel), role=accessRoleSel;
    if(role==="manager")return;
    var viewEl=document.getElementById("accessViewTick");
    var accessEl=document.getElementById("accessAccessTick");
    var perms=Object.assign({},rolePermsOf(o,role));
    perms[type.access]=!!(accessEl&&accessEl.checked);
    perms[type.view]=perms[type.access]||!!(viewEl&&viewEl.checked);
    var done=function(saved){
      if(saved&&typeof saved==="object"&&!Array.isArray(saved))
        o.effectiveRolePermissions=saved;
      var policy=Object.assign({},o.effectiveRolePermissions||{});
      policy[role]=perms; o.effectiveRolePermissions=policy;
      if(type.access==="can_invite"){
        var roles=Object.assign({},inviteRolesOf(o));
        roles[role]=perms.can_invite; o.effectiveInviteRoles=roles;
      }
      var cr=customRoleOf(o,role);
      if(cr){cr.perms=perms;cr.can_invite=!!perms.can_invite;}
      msgSeq++;msg=t("accessSaved");msgErr=false;render();
    };
    var fallback=function(){
      var cr=customRoleOf(o,role);
      if(cr)return WGSupa.updateOrganizationRole(cr.id,
        {perms:perms,can_invite:!!perms.can_invite,
         updated_at:new Date().toISOString()}).then(done);
      if(o.myRole!=="manager")throw new Error(t("errAuthGeneric"));
      var policy=Object.assign({},
        mySettingsOf(o).rolePermissions||{});
      policy[role]=perms;
      var patch={rolePermissions:policy};
      if(type.access==="can_invite"){
        var roles=Object.assign({},inviteRolesOf(o));
        roles[role]=perms.can_invite; patch.inviteRoles=roles;
      }
      return saveMySettings(o,patch).then(function(){done(policy);});
    };
    WGSupa.setRolePermissions(o.id,role,perms)
      .then(done)
      .catch(function(){return fallback();})
      .catch(function(e){
        msgSeq++;msg=settingsSaveError(e);msgErr=true;render();
      });
  }
  function orgById(id){ return ((spaces&&spaces.orgs)||[]).find(function(o){return o.id===id;}); }
  function saveOrgEdit(id){
    var o=orgById(id); if(!o||!(spaces&&spaces.owner))return;
    var name=document.getElementById("editOrgName-"+id).value.trim();
    if(!name){fieldError("editOrgName-"+id,t("orgNameRequired"));return;}
    var orgLang=document.getElementById("editOrgLanguage-"+id).value;
    if(WGInvite.LANGUAGES.indexOf(orgLang)<0) orgLang=defaultInviteLang(o);
    WGSupa.updateOrganization(o.id,{name:name,
      currency:document.getElementById("editOrgCurrency-"+id).value,
      timezone:document.getElementById("editOrgTz-"+id).value,
      payroll_rules:Object.assign({},o.payroll_rules||{},
        {organizationLanguage:orgLang,inviteTemplateLang:orgLang})})
      .then(function(rows){
        var row=Array.isArray(rows)?rows[0]:rows;
        if(!row) throw new Error(t("orgNameRequired"));
        Object.assign(o,row); if(inviteDraft.orgId===o.id) inviteDraft={}; editingOrgId=""; msgSeq++;msg=t("orgSaved");msgErr=false;render();
      }).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});
  }
  function inviteSubject(o,code){
    var useLang=code||ensureInviteDraft(o).lang;
    if(useLang==="tr") return o.name+" daveti";
    if(useLang==="fa") return "دعوت به "+o.name;
    return "Invitation to "+o.name;
  }
  function inviteTextFor(o,inv,existing){
    syncInviteDraftFromDom();
    var d=ensureInviteDraft(o);
    var old={name:d.name,email:d.email,role:d.role,branches:d.branches,inviteId:d.inviteId,lang:d.lang,orgChoiceId:d.orgChoiceId,texts:d.texts};
    d.email=inv.email; d.role=inv.role; d.branches=memberBranchIds(inv); d.inviteId=inv.id||"";
    d.orgChoiceId=inv.org_id||o.id;
    if(inv.invitee_name) d.name=inv.invitee_name;
    else if(String(old.email).toLowerCase()!==String(inv.email).toLowerCase()) d.name="";
    var targetOrg=orgById(d.orgChoiceId)||o;
    applyOrgInviteLang(d,targetOrg,inv.language);
    var text=invitePreviewText(targetOrg,existing);
    d.name=old.name; d.email=old.email; d.role=old.role; d.branches=old.branches; d.inviteId=old.inviteId; d.lang=old.lang; d.orgChoiceId=old.orgChoiceId; d.texts=old.texts;
    return text;
  }
  function sendInvite(){
    var o=selectedOrg(); if(!o||!canInvite())return;
    syncInviteDraftFromDom();
    var d=ensureInviteDraft(o);
    var email=document.getElementById("inviteEmail").value.trim();
    if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){fieldError("inviteEmail",t(email?"errInvalidEmail":"needEmail"));return;}
    var role=isProgramManager()?"manager":document.getElementById("inviteRole").value;
    if(role==="manager"&&!(spaces&&spaces.owner)){msgSeq++;msg=t("ownerOnlyOrg");msgErr=true;render();return;}
    var targetOrg=((d.draftId||d.pendingEditId)&&d.orgChoiceId&&orgById(d.orgChoiceId))||o;
    var branches=!canSeeBranches()?null:readBranchChecklist("inviteBranch");
    if(branches&&!branches.length&&branchScopeRows().length){fieldError("inviteBranchList",t("branchPickOne"));return;}
    if(branches&&!branches.length) branches=null;
    var wasDraft=!!d.draftId;
    var wasPending=!!d.pendingEditId;
    var emailChanged=wasPending&&email.trim().toLowerCase()!==String(d.pendingOriginalEmail||"").trim().toLowerCase();
    var save;
    if(wasDraft||wasPending){
      var row={org_id:targetOrg.id,email:email,role:role,status:"pending",
        invited_by:(WGSupa.user()||{}).id||null,
        invited_by_email:String((WGSupa.user()||{}).email||"").toLowerCase(),
        invitee_name:String(d.name||"").trim(),language:d.lang,
        branch_id:branches?branches[0]:null,branch_ids:branches,
        expires_at:(wasPending&&!emailChanged&&d.pendingExpiresAt)?d.pendingExpiresAt:new Date(Date.now()+7*24*60*60*1000).toISOString()};
      save=WGSupa.updateInvitation(d.draftId||d.pendingEditId,row);
    } else {
      save=WGSupa.invite(o.id,email,role,branches,"",
        {status:"pending",name:d.name,language:d.lang});
    }
    save.then(function(rows){
        if(rows&&rows.message)throw new Error(rows.message);
        var row=Array.isArray(rows)?rows[0]:rows;
        if(!row||!row.id)throw new Error(t("inviteSaved"));
        var tickEl=document.getElementById("inviteEmailTick");
        var wantEmail=wasDraft||emailChanged||(!wasPending&&(!tickEl||tickEl.checked));
        if(!wantEmail){msgSeq++;msg=t(wasPending?"inviteEdited":"inviteSaved");msgErr=false;return null;}
        return WGSupa.inviteLinkInfo(row.id).then(function(rows2){
            var r2=Array.isArray(rows2)?rows2[0]:rows2;
            return !!(r2&&r2.has_account);
          }).catch(function(){return knownExistingEmail(email);})
          .then(function(existing){
            return WGSupa.sendInvitationEmail(row.id,inviteSubject(targetOrg,d.lang),
              inviteTextFor(targetOrg,{id:row.id,org_id:targetOrg.id,email:email,role:role,branch_ids:branches,invitee_name:d.name,language:d.lang},existing));
          })
          .then(function(){msgSeq++;msg=t(wasPending?"inviteEditedEmailSent":"inviteEmailSent").replace("{email}",email);msgErr=false;},
                function(e){msgSeq++;msg=t("inviteEmailFailed")+" ("+friendly(e)+")";msgErr=true;});
      })
      .then(function(){
        if(wasDraft||wasPending){
          d.draftId=""; d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt=""; d.inviteId="";
          if(targetOrg.id!==selectedOrgId){
            selectedOrgId=targetOrg.id; selectedSpace=targetOrg.id;
            savePref("selected-org",targetOrg.id); savePref("selected-space",targetOrg.id);
            return loadSpaces();
          }
        }
        return loadOrgData();
      })
      .then(function(){render();})
      .catch(function(e){
        msgSeq++;msg=/draft|invitee_name|language|status|check constraint|column|schema cache/i.test(e.message||"")?t("draftSetup"):friendly(e);
        msgErr=true;render();
      });
  }
  function toggleBlockOrg(id){
    var o=orgById(id); if(!o||!(spaces&&spaces.owner))return;
    var next=!o.blocked;
    if(!confirm(t(next?"confirmBlockOrg":"confirmUnblockOrg")))return;
    WGSupa.setOrganizationBlocked(o.id,next).then(function(rows){
      var row=Array.isArray(rows)?rows[0]:rows;
      if(row)Object.assign(o,row); else o.blocked=next;
      msgSeq++;msg=t(next?"orgNowBlocked":"orgUnblocked");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=/blocked|column|schema cache|function|404/i.test(e.message)?t("blockSetup"):friendly(e);
      msgErr=true;render();
    });
  }
  function deleteOrg(id){
    var o=orgById(id); if(!o||!(spaces&&spaces.owner))return;
    /* ورژن 2.58: typing the name kept failing («حذف نمیشود»,
       name mismatch); a clear confirmation showing the name. */
    if(!confirm(t("confirmDeleteOrg").replace("{name}",o.name)))return;
    /* ورژن 2.62: optimistic — the organization leaves the list at
       once; no full loadSpaces reload after a delete. */
    spaces.orgs=spaces.orgs.filter(function(x){return x.id!==o.id;});
    editingOrgId="";
    if(selectedOrgId===o.id){ selectedOrgId=spaces.orgs.length?spaces.orgs[0].id:"";
      selectedSpace=selectedOrgId||(PERSONAL_SPACE_ENABLED?"personal":"");
      if(selectedSpace) savePref("selected-space",selectedSpace); else removePref("selected-space");
      if(selectedOrgId)savePref("selected-org",selectedOrgId);else removePref("selected-org"); }
    render();
    WGSupa.deleteOrganization(o.id).then(function(){
      msgSeq++;msg=t("orgDeleted");msgErr=false;
      return loadOrgData().then(render);
    }).catch(function(e){
      msgSeq++;msg=/delete_organization|function|schema cache|404/i.test(e.message)?t("deleteSetup"):friendly(e);
      msgErr=true;return loadSpaces();
    });
  }
  /* ورژن 2.45: if the signed-in user is blocked or deleted, sign
     them out of the portal promptly: checked on load (loadSpaces),
     on focus/visibility return, and every 30 seconds. */
  var accountGuardBusy = false, accountGuardDone = false, lastFocusLoad = 0;
  function forceSignOut(reason) {
    if (accountGuardDone) return Promise.resolve();
    accountGuardDone = true;
    return WGSupa.signOut().catch(function () {}).then(function () {
      spaces = null; branchRows = []; inviteRows = []; myInviteRows = []; financialRows = [];
      memberRows = []; orgMemberRows = []; financialRows = []; editingFinancialId = null; mode = "in";
      msgSeq++;msg = t(reason === "deleted" ? "deletedLoginMsg" : "blockedLoginMsg");
      msgErr = true; render();
    });
  }
  function checkAccountGuard() {
    if (accountGuardBusy || !WGSupa.user()) return Promise.resolve();
    accountGuardBusy = true;
    return WGSupa.checkAccount().then(function (r) {
      accountGuardBusy = false;
      if (r && r.signedIn && !r.blocked) accountGuardDone = false;
      if (r && r.deleted) return forceSignOut("deleted");
      if (r && r.blocked) return forceSignOut("blocked");
    }).catch(function () { accountGuardBusy = false; /* network: retry next poll */ });
  }
  setInterval(checkAccountGuard, 30000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) checkAccountGuard();
  });
  window.addEventListener("focus", function(){ checkAccountGuard();
    /* ورژن 2.45: invite permission changed in settings (or a
       per-person exception) shows/hides دعوت‌ها on return to the
       portal, without reopening the app. Skip while typing. */
    var ae=document.activeElement;
    if(spaces && WGSupa.user() && !(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)) &&
       Date.now()-lastFocusLoad>30000){ lastFocusLoad=Date.now(); loadSpaces(); }
  });
  window.addEventListener("pageshow", checkAccountGuard);
  window.addEventListener("wg-account-blocked", function () { forceSignOut("blocked"); });
  window.addEventListener("wg-account-deleted", function () { forceSignOut("deleted"); });
  function loadSpaces() {
    loadUserPrefs();
    var u = WGSupa.user(); if (!u) { spaces = null; render(); return Promise.resolve(); }
    /* ورژن 2.23: a blocked account cannot enter. Check before anything
       loads; sign out and show the blocked message in app language. */
    return WGSupa.checkAccount().catch(function () { return {}; }).then(function (r) {
        if (!r || (!r.blocked && !r.deleted)) { accountGuardDone = false; return null; }
        return forceSignOut(r.deleted ? "deleted" : "blocked").then(function () {
          var err = new Error(r.deleted ? "deleted" : "blocked");
          err.accountBlocked = true; throw err;
        });
      })
      .then(function () { return WGSupa.ensureProfile(null, lang()).catch(function (e) {
        if (e && e.sessionExpired) throw e;
      }); })
      .then(function () { return WGSupa.claimFirstProgramManager().catch(function () {}); })
      .then(function () { return WGSupa.myProfile().then(function(profile){
          var owner=!!(profile&&profile.platform_owner);
          return Promise.all([profile, WGSupa.myOrganizations(),
            owner?WGSupa.allOrganizations().catch(function(){return [];}):Promise.resolve([])]);
        }); })
      .then(function (r) {
        var mine=r[1]||[], byId={};
        mine.forEach(function(o){byId[o.id]=o;});
        (r[2]||[]).forEach(function(o){ if(byId[o.id])Object.assign(byId[o.id],o); else {o.myRole="";mine.push(o);byId[o.id]=o;} });
        mine = dedupeOrgs(mine);
        spaces = { owner: !!(r[0] && r[0].platform_owner), profile: r[0] || null, orgs: mine };
        return Promise.all([
          WGSupa.myUserSettings().catch(function(){return [];}),
          /* ورژن 2.62: only the selected organization's invite
             roles are read, not one request per organization. */
          Promise.all(spaces.owner?[]:mine.filter(function(o){return o.id===selectedOrgId;}).map(function(o){
            return Promise.all([
              WGSupa.effectiveInviteRoles(o.id)
                .then(function(roles){ o.effectiveInviteRoles=roles||null; })
                .catch(function(){ o.effectiveInviteRoles=null; }),
              WGSupa.effectiveRolePermissions(o.id)
                .then(function(p){ o.effectiveRolePermissions=p||null; })
                .catch(function(){ o.effectiveRolePermissions=null; })
            ]);
          })),
          /* ورژن 2.69: custom roles are per organization; load each
             visible organization's own list so invite/member edit
             never mixes another organization's roles. */
          Promise.all(spaces.owner?mine.map(function(o){o.customRoles=[];o.customRolesSetup=false;return null;}):mine.map(function(o){
            return WGSupa.organizationRoles(o.id)
              .then(function(rows){ o.customRoles=rows||[]; o.customRolesSetup=false; })
              .catch(function(){ o.customRoles=[]; o.customRolesSetup=true; });
          }))
        ]).then(function(sr){
          var byOrg={};
          (sr[0]||[]).forEach(function(row){ byOrg[row.org_id]=row.settings||{}; });
          mine.forEach(function(o){ o.mySettings=byOrg[o.id]||{}; });
        });
      }).then(function () {
        var mine=spaces.orgs;
        normalizeSelectedSpace(mine);
        if (selectedOrgId) { recentOrgIds=WGOrgSearch.touchRecent(recentOrgIds,selectedOrgId,8); saveOrgPrefs(); }
        return loadOrgData().then(render);
      })
      .catch(function (e) {
        if (e && e.accountBlocked) return;
        if (e && e.sessionExpired) {
          spaces = null; branchRows = []; inviteRows = []; myInviteRows = []; financialRows = [];
              status = t("connected"); msgSeq++;msg = t("sessionExpired"); msgErr = true; render(); return;
        }
        spaces = { owner: false, orgs: [] }; msgSeq++;msg = friendly(e); msgErr = true; render();
      });
  }
  function createOrg() {
    if(!(spaces&&spaces.owner)){ msgSeq++;msg=t("ownerOnlyOrg"); msgErr=true; render(); return; }
    var name = document.getElementById("newOrgName").value.trim();
    var currency = document.getElementById("newOrgCurrency").value;
    var tz = document.getElementById("newOrgTz").value;
    var mgr = document.getElementById("newOrgMgr").value.trim();
    var mgrName = (document.getElementById("newOrgMgrName")||{}).value || "";
    mgrName = mgrName.trim();
    if (!name) { fieldError("newOrgName", t("orgNameRequired")); return; }
    if (mgr && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mgr)) {
      fieldError("newOrgMgr", t("errInvalidEmail")); return;
    }
    var u = WGSupa.user();
    /* ورژن 2.61: a manager email equal to his own was silently
       skipped, so the organization was created with no invitation
       and دعوت‌ها showed nothing. Say so before creating anything. */
    if (mgr && mgr.toLowerCase() === String(u.email).toLowerCase()) {
      msgSeq++;msg= t("managerInviteSelf"); msgErr = true; render(); return;
    }
    var createdOrg = null, managerInvite = null;
    var newOrgLang=(document.getElementById("newOrgLanguage")||{}).value;
    if(WGInvite.LANGUAGES.indexOf(newOrgLang)<0) newOrgLang=WGInvite.LANGUAGES.indexOf(lang())>=0?lang():"en";
    WGSupa.createOrganization(name, null, {organizationLanguage:newOrgLang,inviteTemplateLang:newOrgLang})
      .then(function (rows) {
        var org = Array.isArray(rows) ? rows[0] : null;
        if (!org || !org.id) throw new Error((rows && (rows.message || rows.msg)) || "Create failed");
        createdOrg = org;
        selectedOrgId = org.id; selectedSpace = org.id; createOrgOpen = false; orgPickerOpen = false;
        savePref("selected-org", org.id); savePref("selected-space", org.id);
        /* Program manager is not an organization member and is not
           subordinate to its manager. Platform access stays separate;
           no membership row is created for him. */
        return WGSupa.request("PATCH", "/rest/v1/organizations?id=eq." + org.id,
            { currency: currency, timezone: tz }, { "Prefer": "return=minimal" })
        .then(function () {
          if (!mgr) return null;
          var orgRow = Object.assign({}, org, { currency: currency, timezone: tz,
            payroll_rules:{organizationLanguage:newOrgLang,inviteTemplateLang:newOrgLang} });
          var draftLang = defaultInviteLang(orgRow);
          return WGSupa.invite(org.id, mgr, "manager", null, null,
            { status: "draft", name: mgrName, language: draftLang })
          .then(function (rows2) {
            var row = Array.isArray(rows2) ? rows2[0] : rows2;
            if (!row || !row.id)
              throw new Error((rows2 && (rows2.message || rows2.msg)) || t("draftSaved"));
            managerInvite = row;
            return true;
          });
        });
      })
      .then(function () {
        if (managerInvite) {
          orgTab = "invites"; savePref("org-tab", "invites");
          msgSeq++;msg= t("managerInviteSaved").replace("{email}", mgr); msgErr = false;
        } else { msgSeq++;msg= t("created"); msgErr = false; }
        return loadSpaces();
      })
      .then(function () {
        if (!managerInvite) return;
        var inv = inviteRows.find(function(x){return x.id===managerInvite.id;}) || managerInvite;
        loadDraftIntoForm(inv);
        renderInPlaceMessage();
      })
      .catch(function (e) {
        /* Organization may already exist when the invite step fails:
           reload so it and any pending invitation are visible. */
        msgSeq++;msg= /draft|invitee_name|language|status|check constraint|column|schema cache/i.test(e.message||"") ? t("draftSetup") : friendly(e); msgErr = true;
        if (createdOrg) return loadSpaces().then(render);
        render();
      });
  }
  document.addEventListener("wg-lang-change", render);
  status = t("checking"); render();
  if (inviteLink && WGSupa.user()) clearInviteParam();
  else if (!inviteLink && !WGSupa.user()) {
    WGSupa.appNeedsBootstrap().then(function (needed) {
      bootstrapNeeded = needed === true;
      if (bootstrapNeeded) { mode = "up"; inviteLogin = false; }
      render();
    }).catch(function () { bootstrapNeeded = false; render(); });
  }
  else if (inviteLink) {
    WGSupa.inviteLinkInfo(inviteLinkId).then(function (rows) {
      var r = Array.isArray(rows) ? rows[0] : rows;
      if (r && r.status === "pending" && r.email) {
        inviteLink = {state:"valid", email:r.email, org:r.org_name||"", hasAccount:!!r.has_account};
        mode = r.has_account ? "in" : "up"; inviteLogin = !!r.has_account; keep.email = r.email;
      } else { clearInviteParam(); inviteLink = {state:"invalid", email:"", org:""}; }
      render();
    }).catch(function (e) {
      var st = (e && (e.status===404 || /function|404|PGRST/i.test(e.message||""))) ? "setup" : "invalid";
      clearInviteParam(); inviteLink = {state:st, email:"", org:""};
      render();
    });
  }
  /* Returning from a confirmation-email link signs the user in directly. */
  WGSupa.captureRedirect().then(function (r) {
    if (r && r.error) { msgSeq++;msg = friendly({message:r.error}); msgErr = true; render(); }
    else if (r && r.signedIn) { clearInviteParam(); render(); loadSpaces(); }
  }).catch(function () {});
  WGSupa.health().then(function () { return WGSupa.tablesReady(); })
    .then(function (ready) {
      status = ready ? t("connected") : t("tablesMissing"); render();
      if (ready) return loadSpaces();
    })
    .catch(function (e) {
      if (e && e.sessionExpired) {
        spaces = null; status = t("connected");
        msgSeq++;msg = t("sessionExpired"); msgErr = true; render(); return;
      }
      status = friendly(e); render();
    });
})();
