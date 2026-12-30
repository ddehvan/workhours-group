"use strict";
/* Public landing + email auth + the signed-in user's own spaces.
   No organization data is shown before sign-in. */
(function () {
  var host = document.getElementById("authCard");
  if (!host || typeof WGSupa === "undefined") return;
  var STR = {
    en: { manualClock:"Manual clock entry",manualClockPerson:"Person",manualClockDate:"Date",manualClockIn:"Clock in time",manualClockOut:"Clock out time",manualClockSave:"Save manual time",manualClockSaved:"Manual time saved.",manualClockEdit:"Edit clock time",manualClockList:"Clock times",manualRecordedBy:"Recorded by",manualClockNone:"No clock times yet.",manualClockDeleted:"Clock time deleted.",manualClockDeleteConfirm:"Delete this clock time?",manualClockPersonRequired:"Choose a person.",manualClockDateRequired:"Enter the date.",manualClockTimeRequired:"Enter both times.",payItemsManage:"Manage deductions and additions",payItemPerson:"Person",payItemType:"Type",payDeduction:"Deduction",payAddition:"Addition",payItemTitle:"Title",payItemAmount:"Amount",payItemMonthlyAmount:"Monthly amount",payItemByMonthly:"Enter monthly amount",payItemByMonths:"Enter number of months",payItemMonths:"Number of months",payItemMonthsRequired:"Enter a whole number of months and the total amount.",payItemTotalAmount:"Total amount (optional)",payItemTotalHelp:"Leave empty to repeat with no end. With a total, enter either the monthly amount or number of months. It stops automatically; a remainder under 100 merges into the previous payment.",payItemTotalRequired:"Total must be greater than zero, or leave it empty.",payItemInstallments:"{count} payments",payItemFinal:"final {amount}",payItemEnds:"ends {date}",payItemDate:"Date",payItemRecurring:"Repeat every month",payItemOneTime:"One time only",payItemRepeat:"Repeat",payItemAdd:"Add deduction / addition",payItemEdit:"Edit deduction / addition",payItemSave:"Save",payItemSaved:"Saved.",payItemDeleted:"Deleted.",payItemDeleteConfirm:"Delete this item?",payItemNone:"No deductions or additions yet.",payItemTitleRequired:"Enter a title.",payItemAmountRequired:"Enter an amount greater than zero.",payItemDateRequired:"Enter the date.",payItemPersonRequired:"Choose a person.",payReport:"My pay and sales report",payTotalHours:"Total hours",payBase:"Base amount (hours × hourly rate)",paySalesTotal:"Sales total",payCommission:"Commission",payDeductions:"Total deductions",payAdditions:"Total additions",payNet:"Net pay",paySales:"My sales",payNoSales:"No sales in this period.",payCash:"Cash",payCard:"Card",payTax:"Tax",payInvoice:"Invoice",payNoInvoice:"No invoice",payDeductionList:"Deductions",payAdditionList:"Additions",saleAdd:"Add sale",saleEdit:"Edit sale",saleSave:"Save sale",saleSaved:"Sale saved.",saleDeleted:"Sale deleted.",saleAmount:"Amount",saleDate:"Sale date",saleKind:"Payment type",saleCashNote:"Cash sale, no tax charged",saleCardNote:"Card sale, tax included",saleBranch:"Department",saleDeleteConfirm:"Delete this sale?",saleAmountRequired:"Enter an amount greater than zero.",saleDateRequired:"Enter the sale date.",saleCommission:"Commission percent",saleCommissionCap:"Default and maximum: {cap}%. You can only lower it.",saleCommissionRequired:"Commission must be between 0 and {cap}%.",reportTab:"Report",reportPerson:"Person",reportClockOf:"Clock times",reportPayOf:"Pay and sales report",reportSalesOf:"Sales",clockPhoto:"Photo",viewPhoto:"View photo",photoIn:"In photo",photoOut:"Out photo",clockTab:"Main",clockTitle:"Clock in / out",clockIn:"Clock in",clockOut:"Clock out",clockWorking:"You are clocked in",clockNotIn:"Not clocked in",clockSaved:"Clock time saved.",clockPhotoFailed:"Clock time saved, but the photo was not saved.",clockPhotoPreview:"Check your photo",clockPhotoKeep:"Use this photo",clockPhotoRetake:"Retake",clockPhotoTaking:"Taking photo...",clockTable:"My clock times",clockWeekly:"Weekly",clockBiweekly:"Biweekly",clockMonthly:"Monthly",clockRange:"Date range",clockFrom:"From date",clockTo:"To date",clockRangeApply:"Show",clockRangeInvalid:"Choose a valid from and to date.",clockDate:"Date",clockHours:"Hours",clockTotal:"Total",clockNone:"No clock times in this period.",clockPrev:"Previous",clockNext:"Next", welcome: "Welcome to Work Hours Group",
      intro: "Clock in and out, record sales, and calculate pay for your team. Sign in with your email. New team members join with their personal invitation link.",
      signInTitle: "Sign in", checking: "Checking server...",
      connected: "Server connected.", sessionExpired: "Your session expired. Please sign in again.", tablesMissing: "Server reachable, but tables are not ready yet.",
      name: "Name", email: "Email", password: "Password", confirmPassword: "Confirm password", showPassword: "Show password", hidePassword: "Hide password", mismatch: "Passwords do not match.", signIn: "Sign in", signUp: "Create account",
      signOut: "Sign out", userTab:"User", editProfile:"Edit profile", displayName:"Display name", saveProfile:"Save profile", profileSaved:"Profile saved.", needEmail: "Enter your email first.", confirm: "Confirmation email sent; tap its link, then sign in.",
      mySpaces: "My spaces", personal: "Personal space", searchOrg:"Search organizations by name", clearSearch:"Clear search", noOrgMatch:"No organization matches your search.", pinOrg:"Pin organization", unpinOrg:"Unpin organization", pinned:"Pinned", selectedOrg:"Selected organization", orgCount:"organizations", currentSpace:"Current space", chooseSpace:"Choose space", organizations:"Organizations", showCreateOrg:"＋ Create organization",  allOrganizations:"All organizations",
      noOrgs: "You have no organization yet. Create your first organization below, or wait for an invitation from your manager.",
      noOrgsUser: "You have no organization yet. When your manager invites you, it will appear here.", inviteLinkInvalid:"This invitation link is not valid anymore. Sign in if you already have an account, or ask for a new invitation.", inviteLinkFor:"You are invited to {org}. Create your account with this email:", inviteLinkExisting:"You are invited to {org}. You already have an account: sign in with this email and accept the invitation. No need to register again.", inviteLinkSetup:"The invitation link check is not set up on the server yet. Please ask the person who invited you to finish the setup, then open this link again.", noOrgNotice:"You are not a member of any organization yet. When an invitation is created for this account ({email}), it will appear here under \"Invitations for me\". The invitation does not have to come by email; it may come by text message, or there may be no message at all and it will only appear in the app.",
      createOrg: "Create organization", orgName: "Organization name", currency: "Currency",
      timezone: "Timezone", managerEmail: "Manager invite email (optional)", create: "Create",
      created: "Organization created.", role: "Role",
      branches:"Departments", selectOrg:"Select", selected:"Selected", addBranch:"Add department", editBranch:"Edit", branchName:"Name", branchType:"Type", branch:"Store", storage:"Warehouse", otherType:"Other type", customType:"Custom type name", customTypeRequired:"Enter the custom type name.", deptSetup:"Custom department types need the one-time database update in supabase/block-organization.sql. Run that file once in Supabase SQL Editor, then save again.", address:"Address (optional)", latitude:"Latitude (required)", longitude:"Longitude (required)", radius:"Allowed radius (metres)", useLocation:"Use my current location", saveBranch:"Save department", updateBranch:"Update department", cancelEdit:"Cancel edit", deleteBranch:"Delete", noBranches:"No departments yet. Add the first department below.", branchSaved:"Department saved.", branchUpdated:"Department updated.", branchDeleted:"Department deleted.", confirmDeleteBranch:"Delete this department?", branchNameRequired:"Enter a name.", badCoords:"Department location is required: enter both latitude and longitude.", badRadius:"Radius must be a positive number.", addressNotSaved:"Department saved, but address needs the one-time database update in supabase/invitations.sql.", locationFailed:"Location could not be read.", invites:"Invitations", inviteEmail:"Email", inviteRole:"Role", inviteBranch:"Department scope", allBranches:"All departments", sendInvite:"Send invitation", inviteSaved:"Invitation saved. Copy or share the invitation message below so the person can open their link.", inviteEmailSent:"Invitation saved and emailed to {email}.", inviteEmailFailed:"Invitation saved, but the email was not sent. Copy or share the message, or finish the email setup.", emailInvite:"Send email", emailSending:"Sending email...", emailSentTo:"Email sent to {email}.", emailSendFailed:"Email was not sent. Copy or share the message instead.", pendingInvites:"Pending invitations", noPending:"No pending invitations.", cancelInvite:"Cancel invitation", inviteCancelled:"Invitation cancelled.", myInvites:"Invitations for me", acceptInvite:"Accept invitation", inviteAccepted:"Invitation accepted.", manager:"Organization manager", platformManager:"Platform manager", deleteOrg:"Delete organization", confirmDeleteOrg:"Delete {name} permanently? All its departments, memberships, invitations and records will be deleted. This cannot be undone.",  orgDeleted:"Organization deleted.", deleteSetup:"Deleting needs the one-time database update in supabase/block-organization.sql.", sales_manager:"Sales manager", accountant:"Accountant", store_manager:"Store manager", supervisor:"Supervisor", assistant_manager:"Assistant manager", employee:"Employee", inviteSetup:"Invitation acceptance needs the one-time database update in supabase/invitations.sql.", transferNote:"The invited person becomes the organization manager. The platform manager remains platform manager; no management transfer is needed.", editOrg:"Edit organization", saveOrg:"Save organization", orgSaved:"Organization saved.", orgNameRequired:"Enter the organization name.", inviteName:"Person name", inviteMsg:"Invitation message", templateLang:"Message language", templateText:"Message template (editable)", variables:"Automatic variables (tap to insert):", preview:"Preview", copyMsg:"Copy message", shareMsg:"Share message", saveTemplate:"Save template for this organization", resetTemplate:"Reset to default", templateSaved:"Template saved for this organization.", templateReset:"Template reset to default.", copied:"Message copied.", copyFailed:"Copy failed; select the preview text and copy it manually.", sendNote:"The invitation is emailed automatically. You can also copy or share this message.", settings:"Settings", templateLangNote:"Message language: controls only the invitation email/message for this organization, not the app menus. App language can be changed at the top of the page.", editTemplateSettings:"Edit invitation message in Settings", templateInSettings:"The invitation message template is in the Settings tab.", myInvitees:"People I invited", noMyInvitees:"You have not invited anyone to this organization yet.", memberActive:"Active", memberBlocked:"Blocked", removeMember:"Remove from organization", blockMember:"Block", unblockMember:"Unblock", confirmRemoveMember:"Remove {name} from {org}? Only this organization membership is deleted; their account and other organizations stay.",blockedLoginMsg:"Your account is blocked. You are signed in, but organizations are hidden. Please contact the program manager.",inviteeOrgs:"Their organizations",removeFromOrg:"Remove from organization",confirmRemoveFromOrg:"Remove {name} from {org} only? Their account and other organizations stay.",memberAccountSetup:"This needs the one-time database update in supabase/delete-block-user.sql. Run that file once in Supabase SQL Editor, then try again.", confirmRemoveManager:" {name} is the organization manager. After removal the organization has no manager until you invite a new one.", confirmBlockMember:"Block {name}? Their whole account is blocked and they cannot sign in. You can unblock them later.", memberRemoved:"{name} was removed from {org}.", memberBlockedMsg:"{name} is blocked in {org}.", memberUnblockedMsg:"{name} is unblocked in {org}.", cannotRemoveSelf:"You cannot remove or block yourself.", editMember:"Edit",editInvitation:"Edit invitation", saveMember:"Save", memberSaved:"{name} was updated.", memberEditSetup:"Editing needs the one-time database update in supabase/edit-my-invitee.sql. Run that file once in Supabase SQL Editor, then save again.", memberSetup:"This needs the one-time database update in supabase/block-organization.sql. Run that file once in Supabase SQL Editor, then try again.",
      blockedOrg:"Blocked", blockOrg:"Block organization", unblockOrg:"Unblock organization", confirmBlockOrg:"Block this organization? Members and its manager will lose access until you unblock it. Data is preserved.", confirmUnblockOrg:"Unblock this organization and restore access?", orgBlockedMsg:"This organization is blocked by the platform owner. Access is closed; data is preserved.", orgNowBlocked:"Organization blocked. Members and its manager cannot access it; data is preserved.", orgUnblocked:"Organization unblocked. Access is restored.", blockSetup:"Blocking needs the one-time database update in supabase/block-organization.sql.", ownerOnlyOrg:"Only the platform owner can create or block organizations.", branchOwnerOnly:"The organization manager can create, edit and delete departments in this organization." },
    fa: { manualClock:"ثبت دستی ورود و خروج",manualClockPerson:"شخص",manualClockDate:"تاریخ",manualClockIn:"ساعت ورود",manualClockOut:"ساعت خروج",manualClockSave:"ذخیره ساعت دستی",manualClockSaved:"ساعت دستی ذخیره شد.",manualClockEdit:"ویرایش ساعت",manualClockList:"ساعت‌های ورود و خروج",manualRecordedBy:"ثبت‌کننده",manualClockNone:"هنوز ساعتی نیست.",manualClockDeleted:"ساعت حذف شد.",manualClockDeleteConfirm:"این ساعت حذف شود؟",manualClockPersonRequired:"شخص را انتخاب کنید.",manualClockDateRequired:"تاریخ را وارد کنید.",manualClockTimeRequired:"هر دو ساعت را وارد کنید.",payItemsManage:"مدیریت کسورات و اضافات",payItemPerson:"شخص",payItemType:"نوع",payDeduction:"کسورات",payAddition:"اضافات",payItemTitle:"عنوان",payItemAmount:"مبلغ",payItemMonthlyAmount:"مبلغ ماهانه",payItemByMonthly:"مبلغ ماهانه را وارد می‌کنم",payItemByMonths:"تعداد ماه را وارد می‌کنم",payItemMonths:"تعداد ماه",payItemMonthsRequired:"تعداد ماه و مبلغ کل را وارد کنید.",payItemTotalAmount:"مبلغ کل (اختیاری)",payItemTotalHelp:"اگر خالی باشد بدون پایان تکرار می‌شود. با مبلغ کل، یا مبلغ ماهانه یا تعداد ماه را وارد کنید. خودکار تمام می‌شود و مانده کمتر از ۱۰۰ با قسط قبلی یکی می‌شود.",payItemTotalRequired:"مبلغ کل باید بزرگ‌تر از صفر باشد یا خالی بماند.",payItemInstallments:"{count} قسط",payItemFinal:"قسط آخر {amount}",payItemEnds:"پایان {date}",payItemDate:"تاریخ",payItemRecurring:"هر ماه تکرار شود",payItemOneTime:"فقط یک‌بار",payItemRepeat:"تکرار",payItemAdd:"افزودن کسورات / اضافات",payItemEdit:"ویرایش کسورات / اضافات",payItemSave:"ذخیره",payItemSaved:"ذخیره شد.",payItemDeleted:"حذف شد.",payItemDeleteConfirm:"این مورد حذف شود؟",payItemNone:"هنوز کسورات یا اضافاتی نیست.",payItemTitleRequired:"عنوان را وارد کنید.",payItemAmountRequired:"مبلغ بزرگ‌تر از صفر وارد کنید.",payItemDateRequired:"تاریخ را وارد کنید.",payItemPersonRequired:"شخص را انتخاب کنید.",payReport:"گزارش حقوق و فروش من",payTotalHours:"مجموع ساعت",payBase:"مبلغ پایه (ساعت × نرخ ساعتی)",paySalesTotal:"جمع فروش",payCommission:"پورسانت",payDeductions:"جمع کسورات",payAdditions:"جمع اضافات",payNet:"مبلغ خالص",paySales:"فروش‌های من",payNoSales:"در این دوره فروشی نیست.",payCash:"نقدی",payCard:"کارتی",payTax:"تکس",payInvoice:"فاکتور",payNoInvoice:"بدون فاکتور",payDeductionList:"کسورات",payAdditionList:"اضافات",saleAdd:"افزودن فروش",saleEdit:"ویرایش فروش",saleSave:"ذخیره فروش",saleSaved:"فروش ذخیره شد.",saleDeleted:"فروش حذف شد.",saleAmount:"مبلغ",saleDate:"تاریخ فروش",saleKind:"نوع پرداخت",saleCashNote:"فروش نقدی است، تکس گرفته نشده",saleCardNote:"فروش کارتی است، تکس داخل مبلغ است",saleBranch:"بخش",saleDeleteConfirm:"این فروش حذف شود؟",saleAmountRequired:"مبلغ بزرگ‌تر از صفر وارد کنید.",saleDateRequired:"تاریخ فروش را وارد کنید.",saleCommission:"درصد پورسانت",saleCommissionCap:"پیش‌فرض و سقف: {cap}٪. فقط می‌توانید کمترش کنید.",saleCommissionRequired:"پورسانت باید بین ۰ و {cap}٪ باشد.",reportTab:"گزارش",reportPerson:"شخص",reportClockOf:"ساعت‌های ورود و خروج",reportPayOf:"گزارش حقوق و فروش",reportSalesOf:"فروش‌ها",clockPhoto:"عکس",viewPhoto:"دیدن عکس",photoIn:"عکس ورود",photoOut:"عکس خروج",clockTab:"اصلی",clockTitle:"ورود و خروج",clockIn:"ورود",clockOut:"خروج",clockWorking:"وارد شده‌اید",clockNotIn:"وارد نشده‌اید",clockSaved:"ساعت ثبت شد.",clockPhotoFailed:"ساعت ثبت شد، ولی عکس ذخیره نشد.",clockPhotoPreview:"عکس را بررسی کنید",clockPhotoKeep:"همین عکس باشد",clockPhotoRetake:"دوباره گرفتن",clockPhotoTaking:"در حال گرفتن عکس...",clockTable:"ساعت‌های ورود و خروج من",clockWeekly:"هفتگی",clockBiweekly:"دو هفته‌ای",clockMonthly:"ماهانه",clockRange:"از تاریخ تا تاریخ",clockFrom:"از تاریخ",clockTo:"تا تاریخ",clockRangeApply:"نمایش",clockRangeInvalid:"از تاریخ و تا تاریخ درست انتخاب کنید.",clockDate:"تاریخ",clockHours:"ساعت",clockTotal:"جمع",clockNone:"در این دوره ساعت ورود و خروجی نیست.",clockPrev:"قبلی",clockNext:"بعدی", welcome: "به ساعت کاری گروهی خوش آمدید",
      intro: "ورود و خروج، ثبت فروش و محاسبه‌ی حقوق تیم شما. با ایمیل خودتان وارد شوید. اعضای جدید با لینک دعوت مخصوص خودشان می‌آیند.",
      signInTitle: "ورود", checking: "در حال بررسی سرور...",
      connected: "سرور وصل است.", sessionExpired: "نشست شما تمام شده است. لطفاً دوباره وارد شوید.", tablesMissing: "سرور در دسترس است، ولی جدول‌ها هنوز آماده نیستند.",
      name: "نام", email: "ایمیل", password: "رمز", confirmPassword: "تکرار رمز", showPassword: "نمایش رمز", hidePassword: "پنهان کردن رمز", mismatch: "رمزها مطابقت ندارند.", signIn: "ورود", signUp: "ایجاد حساب",
      signOut: "خروج", userTab:"کاربر", editProfile:"ویرایش پروفایل", displayName:"نام نمایشی", saveProfile:"ذخیره پروفایل", profileSaved:"پروفایل ذخیره شد.", needEmail: "اول ایمیل خودتان را وارد کنید.", confirm: "ایمیل تأیید برایتان فرستاده شد؛ روی لینک آن بزنید و بعد وارد شوید.",
      mySpaces: "فضاهای من", personal: "فضای شخصی", searchOrg:"جستجوی مجموعه با نام", clearSearch:"پاک کردن جستجو", noOrgMatch:"مجموعه‌ای با این جستجو پیدا نشد.", pinOrg:"سنجاق کردن مجموعه", unpinOrg:"برداشتن سنجاق مجموعه", pinned:"سنجاق‌شده", selectedOrg:"مجموعه‌ی انتخاب‌شده", orgCount:"مجموعه", currentSpace:"فضای فعلی", chooseSpace:"انتخاب فضا", organizations:"مجموعه‌ها", showCreateOrg:"＋ ساخت مجموعه",  allOrganizations:"همه مجموعه‌ها",
      noOrgs: "هنوز مجموعه‌ای ندارید. اولین مجموعه‌ی خود را پایین بسازید، یا منتظر دعوت مدیرتان بمانید.",
      noOrgsUser: "هنوز مجموعه‌ای ندارید. وقتی مدیرتان دعوت کند، اینجا دیده می‌شود.", inviteLinkInvalid:"این لینک دعوت دیگر معتبر نیست. اگر حساب دارید وارد شوید، یا دعوت تازه بخواهید.", inviteLinkFor:"شما به {org} دعوت شده‌اید. حساب خود را با این ایمیل بسازید:", inviteLinkExisting:"شما به {org} دعوت شده‌اید. از قبل حساب دارید: با این ایمیل وارد شوید و دعوت را قبول کنید. نیازی به ثبت‌نام دوباره نیست.", inviteLinkSetup:"بررسی لینک دعوت هنوز روی سرور راه‌اندازی نشده است. از کسی که شما را دعوت کرده بخواهید راه‌اندازی را تمام کند، بعد این لینک را دوباره باز کنید.", noOrgNotice:"هنوز عضو هیچ مجموعه‌ای نیستید. وقتی برای این حساب ({email}) دعوتی ثبت شود، اینجا در بخش «دعوت‌های من» دیده می‌شود. دعوت لزوماً با ایمیل نیست؛ ممکن است پیامکی باشد یا اصلاً پیامی نیاید و فقط داخل برنامه دیده شود.",
      createOrg: "ساخت مجموعه", orgName: "نام مجموعه", currency: "ارز",
      timezone: "منطقه‌ی زمانی", managerEmail: "ایمیل دعوت مدیر (اختیاری)", create: "بساز",
      created: "مجموعه ساخته شد.", role: "نقش",
      branches:"بخش‌ها", selectOrg:"انتخاب", selected:"انتخاب‌شده", addBranch:"افزودن بخش", editBranch:"ویرایش", branchName:"نام", branchType:"نوع", branch:"مغازه", storage:"انبار", otherType:"نوع دیگر", customType:"نام نوع دلخواه", customTypeRequired:"نام نوع دلخواه را وارد کنید.", deptSetup:"نوع دلخواه بخش به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.", address:"آدرس (اختیاری)", latitude:"عرض جغرافیایی (ضروری)", longitude:"طول جغرافیایی (ضروری)", radius:"شعاع مجاز (متر)", useLocation:"استفاده از موقعیت فعلی من", saveBranch:"ذخیره بخش", updateBranch:"به‌روزرسانی بخش", cancelEdit:"لغو ویرایش", deleteBranch:"حذف", noBranches:"هنوز بخشی نیست. اولین بخش را پایین اضافه کنید.", branchSaved:"بخش ذخیره شد.", branchUpdated:"بخش به‌روزرسانی شد.", branchDeleted:"بخش حذف شد.", confirmDeleteBranch:"این بخش حذف شود؟", branchNameRequired:"نام را وارد کنید.", badCoords:"هر دو مختصات را وارد کنید یا هر دو را خالی بگذارید.", badRadius:"شعاع باید عدد مثبت باشد.", addressNotSaved:"بخش ذخیره شد، ولی آدرس به به‌روزرسانی یک‌باره دیتابیس در supabase/invitations.sql نیاز دارد.", locationFailed:"موقعیت خوانده نشد.", invites:"دعوت‌ها", inviteEmail:"ایمیل", inviteRole:"نقش", inviteBranch:"محدوده بخش", allBranches:"همه بخش‌ها", sendInvite:"ارسال دعوت", inviteSaved:"دعوت ذخیره شد. متن دعوت را کپی یا اشتراک‌گذاری کنید تا شخص لینک خودش را باز کند.", inviteEmailSent:"دعوت ذخیره و به {email} ایمیل شد.", inviteEmailFailed:"دعوت ذخیره شد، ولی ایمیل فرستاده نشد. متن را کپی یا اشتراک‌گذاری کنید، یا راه‌اندازی ایمیل را کامل کنید.", emailInvite:"ارسال ایمیل", emailSending:"در حال ارسال ایمیل...", emailSentTo:"ایمیل به {email} فرستاده شد.", emailSendFailed:"ایمیل فرستاده نشد. متن را کپی یا اشتراک‌گذاری کنید.", pendingInvites:"دعوت‌های در انتظار", noPending:"دعوت در انتظاری نیست.", cancelInvite:"لغو دعوت", inviteCancelled:"دعوت لغو شد.", myInvites:"دعوت‌های من", acceptInvite:"پذیرفتن دعوت", inviteAccepted:"دعوت پذیرفته شد.", manager:"مدیر مجموعه", platformManager:"مدیر برنامه", deleteOrg:"حذف مجموعه", confirmDeleteOrg:"مجموعه‌ی {name} برای همیشه حذف شود؟ همه بخش‌ها، عضویت‌ها، دعوت‌ها و رکوردهایش حذف می‌شود و برگشت ندارد.",  orgDeleted:"مجموعه حذف شد.", deleteSetup:"حذف مجموعه به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد.", sales_manager:"مدیر فروش", accountant:"حسابدار", store_manager:"مدیر فروشگاه", supervisor:"سرپرست", assistant_manager:"معاون مدیر", employee:"کارمند", inviteSetup:"پذیرش دعوت به به‌روزرسانی یک‌باره دیتابیس در supabase/invitations.sql نیاز دارد.", transferNote:"شخص دعوت‌شده مدیر مجموعه می‌شود. مدیر برنامه همان مدیر برنامه می‌ماند و انتقال مدیریت لازم نیست.", editOrg:"ویرایش مجموعه", saveOrg:"ذخیره مجموعه", orgSaved:"مجموعه ذخیره شد.", orgNameRequired:"نام مجموعه را وارد کنید.", inviteName:"نام شخص", inviteMsg:"متن دعوت", templateLang:"زبان متن", templateText:"قالب متن (قابل ویرایش)", variables:"متغیرهای خودکار (برای درج بزنید):", preview:"پیش‌نمایش", copyMsg:"کپی متن", shareMsg:"اشتراک‌گذاری متن", saveTemplate:"ذخیره قالب برای این مجموعه", resetTemplate:"برگرداندن به حالت پیش‌فرض", templateSaved:"قالب برای این مجموعه ذخیره شد.", templateReset:"قالب به حالت پیش‌فرض برگشت.", copied:"متن کپی شد.", copyFailed:"کپی نشد؛ متن پیش‌نمایش را انتخاب و دستی کپی کنید.", sendNote:"دعوت خودکار ایمیل می‌شود. این متن را هم می‌توانید کپی یا اشتراک‌گذاری کنید.", settings:"تنظیمات", templateLangNote:"زبان متن: فقط زبان ایمیل و متن دعوت این مجموعه را تغییر می‌دهد، نه منوهای برنامه را. زبان برنامه از بالای صفحه قابل تغییر است.", editTemplateSettings:"ویرایش متن دعوت در تنظیمات", templateInSettings:"قالب متن دعوت در زبانه‌ی تنظیمات است.", myInvitees:"کسانی که من دعوت کرده‌ام", noMyInvitees:"هنوز کسی را به این مجموعه دعوت نکرده‌اید.", memberActive:"فعال", memberBlocked:"بلاک‌شده", removeMember:"حذف از مجموعه", blockMember:"بلاک", unblockMember:"رفع بلاک", confirmRemoveMember:"{name} از {org} حذف شود؟ فقط عضویتش در همین مجموعه حذف می‌شود؛ حسابش و مجموعه‌های دیگرش می‌ماند.",blockedLoginMsg:"حساب شما بلاک شده است. وارد شده‌اید، ولی مجموعه‌ها دیده نمی‌شوند. با مدیر برنامه تماس بگیرید.",inviteeOrgs:"مجموعه‌های او",removeFromOrg:"حذف از مجموعه",confirmRemoveFromOrg:"{name} فقط از {org} حذف شود؟ حسابش و مجموعه‌های دیگرش می‌ماند.",memberAccountSetup:"این کار به به‌روزرسانی یک‌باره دیتابیس در supabase/delete-block-user.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.", confirmRemoveManager:" {name} مدیر این مجموعه است. بعد از حذف، مجموعه مدیر ندارد تا وقتی مدیر جدید دعوت کنید.", confirmBlockMember:"{name} بلاک شود؟ کل حسابش بلاک می‌شود و نمی‌تواند وارد شود. بعداً می‌توانید رفع بلاک کنید.", memberRemoved:"{name} از {org} حذف شد.", memberBlockedMsg:"{name} در {org} بلاک شد.", memberUnblockedMsg:"بلاک {name} در {org} برداشته شد.", cannotRemoveSelf:"نمی‌توانید خودتان را حذف یا بلاک کنید.", editMember:"ویرایش",editInvitation:"ویرایش دعوتنامه", saveMember:"ذخیره", memberSaved:"{name} به‌روز شد.", memberEditSetup:"ویرایش به به‌روزرسانی یک‌باره دیتابیس در supabase/edit-my-invitee.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.", memberSetup:"این کار به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.",
      blockedOrg:"بلاک‌شده", blockOrg:"بلاک کردن مجموعه", unblockOrg:"رفع بلاک مجموعه", confirmBlockOrg:"این مجموعه بلاک شود؟ اعضا و مدیرش تا رفع بلاک دسترسی ندارند. اطلاعات حفظ می‌شود.", confirmUnblockOrg:"بلاک این مجموعه برداشته و دسترسی برگردد؟", orgBlockedMsg:"این مجموعه توسط مدیر اصلی برنامه بلاک شده است. دسترسی بسته است و اطلاعات حفظ شده.", orgNowBlocked:"مجموعه بلاک شد. اعضا و مدیرش دسترسی ندارند و اطلاعات حفظ شده است.", orgUnblocked:"بلاک مجموعه برداشته شد و دسترسی برگشت.", blockSetup:"بلاک مجموعه به به‌روزرسانی یک‌باره دیتابیس در supabase/block-organization.sql نیاز دارد.", ownerOnlyOrg:"ساخت و بلاک مجموعه فقط برای مدیر اصلی برنامه است.", branchOwnerOnly:"مدیر مجموعه می‌تواند بخش‌های این مجموعه را بسازد، ویرایش و حذف کند." },
    tr: { manualClock:"Elle giriş çıkış kaydı",manualClockPerson:"Kişi",manualClockDate:"Tarih",manualClockIn:"Giriş saati",manualClockOut:"Çıkış saati",manualClockSave:"Elle saati kaydet",manualClockSaved:"Elle saat kaydedildi.",manualClockEdit:"Saati düzenle",manualClockList:"Giriş çıkış saatleri",manualRecordedBy:"Kaydeden",manualClockNone:"Henüz saat yok.",manualClockDeleted:"Saat silindi.",manualClockDeleteConfirm:"Bu saat silinsin mi?",manualClockPersonRequired:"Kişi seçin.",manualClockDateRequired:"Tarihi girin.",manualClockTimeRequired:"İki saati de girin.",payItemsManage:"Kesinti ve ekleri yönet",payItemPerson:"Kişi",payItemType:"Tür",payDeduction:"Kesinti",payAddition:"Ek",payItemTitle:"Başlık",payItemAmount:"Tutar",payItemMonthlyAmount:"Aylık tutar",payItemByMonthly:"Aylık tutarı girerim",payItemByMonths:"Ay sayısını girerim",payItemMonths:"Ay sayısı",payItemMonthsRequired:"Ay sayısını ve toplam tutarı girin.",payItemTotalAmount:"Toplam tutar (isteğe bağlı)",payItemTotalHelp:"Boş bırakılırsa bitiş olmadan tekrarlanır. Toplam ile aylık tutarı veya ay sayısını girin. Kendiliğinden biter; 100 altındaki kalan önceki ödemeye eklenir.",payItemTotalRequired:"Toplam sıfırdan büyük olmalı veya boş kalmalıdır.",payItemInstallments:"{count} ödeme",payItemFinal:"son {amount}",payItemEnds:"bitiş {date}",payItemDate:"Tarih",payItemRecurring:"Her ay tekrarla",payItemOneTime:"Yalnızca bir kez",payItemRepeat:"Tekrar",payItemAdd:"Kesinti / ek ekle",payItemEdit:"Kesinti / eki düzenle",payItemSave:"Kaydet",payItemSaved:"Kaydedildi.",payItemDeleted:"Silindi.",payItemDeleteConfirm:"Bu kayıt silinsin mi?",payItemNone:"Henüz kesinti veya ek yok.",payItemTitleRequired:"Başlık girin.",payItemAmountRequired:"Sıfırdan büyük tutar girin.",payItemDateRequired:"Tarihi girin.",payItemPersonRequired:"Kişi seçin.",payReport:"Ücret ve satış raporum",payTotalHours:"Toplam saat",payBase:"Temel tutar (saat × saat ücreti)",paySalesTotal:"Satış toplamı",payCommission:"Komisyon",payDeductions:"Toplam kesintiler",payAdditions:"Toplam ekler",payNet:"Net tutar",paySales:"Satışlarım",payNoSales:"Bu dönemde satış yok.",payCash:"Nakit",payCard:"Kart",payTax:"Vergi",payInvoice:"Fatura",payNoInvoice:"Faturasız",payDeductionList:"Kesintiler",payAdditionList:"Ekler",saleAdd:"Satış ekle",saleEdit:"Satışı düzenle",saleSave:"Satışı kaydet",saleSaved:"Satış kaydedildi.",saleDeleted:"Satış silindi.",saleAmount:"Tutar",saleDate:"Satış tarihi",saleKind:"Ödeme türü",saleCashNote:"Nakit satış, vergi alınmadı",saleCardNote:"Kartlı satış, vergi tutara dahil",saleBranch:"Bölüm",saleDeleteConfirm:"Bu satış silinsin mi?",saleAmountRequired:"Sıfırdan büyük bir tutar girin.",saleDateRequired:"Satış tarihini girin.",saleCommission:"Komisyon yüzdesi",saleCommissionCap:"Varsayılan ve üst sınır: %{cap}. Yalnızca azaltabilirsiniz.",saleCommissionRequired:"Komisyon 0 ile %{cap} arasında olmalıdır.",reportTab:"Rapor",reportPerson:"Kişi",reportClockOf:"Giriş çıkış saatleri",reportPayOf:"Ücret ve satış raporu",reportSalesOf:"Satışlar",clockPhoto:"Fotoğraf",viewPhoto:"Fotoğrafı gör",photoIn:"Giriş fotoğrafı",photoOut:"Çıkış fotoğrafı",clockTab:"Ana",clockTitle:"Giriş / çıkış",clockIn:"Giriş",clockOut:"Çıkış",clockWorking:"Giriş yaptınız",clockNotIn:"Giriş yapılmadı",clockSaved:"Saat kaydedildi.",clockPhotoFailed:"Saat kaydedildi, ancak fotoğraf kaydedilemedi.",clockPhotoPreview:"Fotoğrafınızı kontrol edin",clockPhotoKeep:"Bu fotoğrafı kullan",clockPhotoRetake:"Yeniden çek",clockPhotoTaking:"Fotoğraf çekiliyor...",clockTable:"Giriş çıkış saatlerim",clockWeekly:"Haftalık",clockBiweekly:"İki haftalık",clockMonthly:"Aylık",clockRange:"Tarih aralığı",clockFrom:"Başlangıç tarihi",clockTo:"Bitiş tarihi",clockRangeApply:"Göster",clockRangeInvalid:"Geçerli başlangıç ve bitiş tarihi seçin.",clockDate:"Tarih",clockHours:"Saat",clockTotal:"Toplam",clockNone:"Bu dönemde giriş çıkış yok.",clockPrev:"Önceki",clockNext:"Sonraki", welcome: "Grup Çalışma Saatlerine hoş geldiniz",
      intro: "Giriş çıkış, satış kaydı ve ekibiniz için ücret hesaplama. E-postanızla giriş yapın. Yeni üyeler kendi davet bağlantılarıyla katılır.",
      signInTitle: "Giriş", checking: "Sunucu kontrol ediliyor...",
      connected: "Sunucu bağlı.", sessionExpired: "Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.", tablesMissing: "Sunucuya ulaşılıyor ama tablolar hazır değil.",
      name: "Ad", email: "E-posta", password: "Şifre", confirmPassword: "Şifreyi tekrar girin", showPassword: "Şifreyi göster", hidePassword: "Şifreyi gizle", mismatch: "Şifreler uyuşmuyor.", signIn: "Giriş yap", signUp: "Hesap oluştur",
      signOut: "Çıkış yap", userTab:"Kullanıcı", editProfile:"Profili düzenle", displayName:"Görünen ad", saveProfile:"Profili kaydet", profileSaved:"Profil kaydedildi.", needEmail: "Önce e-postanızı girin.", confirm: "Onay e-postası gönderildi; bağlantıya dokunup giriş yapın.",
      mySpaces: "Alanlarım", personal: "Kişisel alan", searchOrg:"Kuruluşları ada göre ara", clearSearch:"Aramayı temizle", noOrgMatch:"Aramanızla eşleşen kuruluş yok.", pinOrg:"Kuruluşu sabitle", unpinOrg:"Sabitlemeyi kaldır", pinned:"Sabitlendi", selectedOrg:"Seçili kuruluş", orgCount:"kuruluş", currentSpace:"Geçerli alan", chooseSpace:"Alan seç", organizations:"Kuruluşlar", showCreateOrg:"＋ Kuruluş oluştur",  allOrganizations:"Tüm kuruluşlar",
      noOrgs: "Henüz kuruluşunuz yok. İlk kuruluşunuzu aşağıda oluşturun veya yöneticinizin davetini bekleyin.",
      noOrgsUser: "Henüz kuruluşunuz yok. Yöneticiniz davet edince burada görünür.", inviteLinkInvalid:"Bu davet bağlantısı artık geçerli değil. Hesabınız varsa giriş yapın veya yeni davet isteyin.", inviteLinkFor:"{org} davetlisiniz. Hesabınızı bu e-posta ile oluşturun:", inviteLinkExisting:"{org} davetiniz var. Zaten hesabınız var: bu e-posta ile giriş yapın ve daveti kabul edin. Yeniden kayıt gerekmez.", inviteLinkSetup:"Davet bağlantısı denetimi sunucuda henüz kurulmadı. Sizi davet eden kişiden kurulumu bitirmesini isteyin, sonra bu bağlantıyı tekrar açın.", noOrgNotice:"Henüz hiçbir kuruluşun üyesi değilsiniz. Bu hesap ({email}) için bir davet oluşturulduğunda burada \"Bana gelen davetler\" bölümünde görünür. Davetin e-postayla gelmesi gerekmez; kısa mesajla gelebilir ya da hiç mesaj gelmeyip yalnızca uygulamada görünebilir.",
      createOrg: "Kuruluş oluştur", orgName: "Kuruluş adı", currency: "Para birimi",
      timezone: "Saat dilimi", managerEmail: "Yönetici davet e-postası (isteğe bağlı)", create: "Oluştur",
      created: "Kuruluş oluşturuldu.", role: "Rol",
      branches:"Bölümler", selectOrg:"Seç", selected:"Seçili", addBranch:"Bölüm ekle", editBranch:"Düzenle", branchName:"Ad", branchType:"Tür", branch:"Mağaza", storage:"Depo", otherType:"Diğer tür", customType:"Özel tür adı", customTypeRequired:"Özel tür adını girin.", deptSetup:"Özel bölüm türleri için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar kaydedin.", address:"Adres (isteğe bağlı)", latitude:"Enlem (zorunlu)", longitude:"Boylam (zorunlu)", radius:"İzin verilen yarıçap (metre)", useLocation:"Mevcut konumumu kullan", saveBranch:"Bölümü kaydet", updateBranch:"Bölümü güncelle", cancelEdit:"Düzenlemeyi iptal et", deleteBranch:"Sil", noBranches:"Henüz bölüm yok. İlk bölümü aşağıdan ekleyin.", branchSaved:"Bölüm kaydedildi.", branchUpdated:"Bölüm güncellendi.", branchDeleted:"Bölüm silindi.", confirmDeleteBranch:"Bu bölüm silinsin mi?", branchNameRequired:"Bir ad girin.", badCoords:"Enlem ve boylamın ikisini de girin veya ikisini de boş bırakın.", badRadius:"Yarıçap pozitif bir sayı olmalı.", addressNotSaved:"Bölüm kaydedildi ama adres için supabase/invitations.sql tek seferlik veritabanı güncellemesi gerekir.", locationFailed:"Konum okunamadı.", invites:"Davetler", inviteEmail:"E-posta", inviteRole:"Rol", inviteBranch:"Bölüm kapsamı", allBranches:"Tüm bölümler", sendInvite:"Davet gönder", inviteSaved:"Davet kaydedildi. Kişinin kendi bağlantısını açması için davet mesajını kopyalayın veya paylaşın.", inviteEmailSent:"Davet kaydedildi ve {email} adresine e-posta gönderildi.", inviteEmailFailed:"Davet kaydedildi ama e-posta gönderilemedi. Mesajı kopyalayın veya paylaşın ya da e-posta kurulumunu tamamlayın.", emailInvite:"E-posta gönder", emailSending:"E-posta gönderiliyor...", emailSentTo:"E-posta {email} adresine gönderildi.", emailSendFailed:"E-posta gönderilemedi. Mesajı kopyalayın veya paylaşın.", pendingInvites:"Bekleyen davetler", noPending:"Bekleyen davet yok.", cancelInvite:"Daveti iptal et", inviteCancelled:"Davet iptal edildi.", myInvites:"Bana gelen davetler", acceptInvite:"Daveti kabul et", inviteAccepted:"Davet kabul edildi.", manager:"Kuruluş yöneticisi", platformManager:"Platform yöneticisi", deleteOrg:"Kuruluşu sil", confirmDeleteOrg:"{name} kalıcı olarak silinsin mi? Tüm bölümler, üyelikler, davetler ve kayıtlar silinir. Geri alınamaz.",  orgDeleted:"Kuruluş silindi.", deleteSetup:"Silme için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir.", sales_manager:"Satış yöneticisi", accountant:"Muhasebeci", store_manager:"Mağaza yöneticisi", supervisor:"Süpervizör", assistant_manager:"Yönetici yardımcısı", employee:"Çalışan", inviteSetup:"Davet kabulü için supabase/invitations.sql tek seferlik veritabanı güncellemesi gerekir.", transferNote:"Davet edilen kişi kuruluş yöneticisi olur. Platform yöneticisi platform yöneticisi olarak kalır; yönetim aktarımı gerekmez.", editOrg:"Kuruluşu düzenle", saveOrg:"Kuruluşu kaydet", orgSaved:"Kuruluş kaydedildi.", orgNameRequired:"Kuruluş adını girin.", inviteName:"Kişi adı", inviteMsg:"Davet mesajı", templateLang:"Mesaj dili", templateText:"Mesaj şablonu (düzenlenebilir)", variables:"Otomatik değişkenler (eklemek için dokunun):", preview:"Önizleme", copyMsg:"Mesajı kopyala", shareMsg:"Mesajı paylaş", saveTemplate:"Şablonu bu kuruluş için kaydet", resetTemplate:"Varsayılana döndür", templateSaved:"Şablon bu kuruluş için kaydedildi.", templateReset:"Şablon varsayılana döndürüldü.", copied:"Mesaj kopyalandı.", copyFailed:"Kopyalanamadı; önizleme metnini seçip elle kopyalayın.", sendNote:"Davet otomatik e-posta ile gönderilir. Bu mesajı kopyalayıp paylaşabilirsiniz de.", settings:"Ayarlar", templateLangNote:"Mesaj dili: yalnızca bu kuruluşun davet e-postasını/mesajını değiştirir, uygulama menülerini değiştirmez. Uygulama dili sayfanın üstünden değiştirilebilir.", editTemplateSettings:"Davet mesajını Ayarlar’da düzenle", templateInSettings:"Davet mesajı şablonu Ayarlar sekmesindedir.", myInvitees:"Davet ettiklerim", noMyInvitees:"Bu kuruluşa henüz kimseyi davet etmediniz.", memberActive:"Aktif", memberBlocked:"Engelli", removeMember:"Kuruluştan kaldır", blockMember:"Engelle", unblockMember:"Engeli kaldır", confirmRemoveMember:"{name}, {org} kuruluşundan kaldırılsın mı? Yalnızca bu üyelik silinir; hesabı ve diğer kuruluşları kalır.",blockedLoginMsg:"Hesabınız engellendi. Giriş yaptınız ancak kuruluşlar görünmüyor. Lütfen program yöneticisiyle iletişime geçin.",inviteeOrgs:"Kuruluşları",removeFromOrg:"Kuruluştan kaldır",confirmRemoveFromOrg:"{name} yalnızca {org} kuruluşundan kaldırılsın mı? Hesabı ve diğer kuruluşları kalır.",memberAccountSetup:"Bu işlem için supabase/delete-block-user.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar deneyin.", confirmRemoveManager:" {name} bu kuruluşun yöneticisi. Kaldırdıktan sonra yeni yönetici davet edene kadar kuruluş yöneticisiz kalır.", confirmBlockMember:"{name} engellensin mi? Hesabının tamamı engellenir ve giriş yapamaz. Sonra engeli kaldırabilirsiniz.", memberRemoved:"{name}, {org} kuruluşundan kaldırıldı.", memberBlockedMsg:"{name}, {org} içinde engellendi.", memberUnblockedMsg:"{name} için {org} engeli kaldırıldı.", cannotRemoveSelf:"Kendinizi kaldıramaz veya engelleyemezsiniz.", editMember:"Düzenle",editInvitation:"Davetiyeyi düzenle", saveMember:"Kaydet", memberSaved:"{name} güncellendi.", memberEditSetup:"Düzenleme için supabase/edit-my-invitee.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar kaydedin.", memberSetup:"Bu işlem için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar deneyin.",
      blockedOrg:"Engellendi", blockOrg:"Kuruluşu engelle", unblockOrg:"Kuruluş engelini kaldır", confirmBlockOrg:"Bu kuruluş engellensin mi? Üyeler ve yöneticisi engel kaldırılana kadar erişemez. Veriler korunur.", confirmUnblockOrg:"Kuruluş engeli kaldırılıp erişim geri gelsin mi?", orgBlockedMsg:"Bu kuruluş platform sahibi tarafından engellendi. Erişim kapalı; veriler korunuyor.", orgNowBlocked:"Kuruluş engellendi. Üyeler ve yöneticisi erişemez; veriler korunuyor.", orgUnblocked:"Kuruluş engeli kaldırıldı. Erişim geri geldi.", blockSetup:"Engelleme için supabase/block-organization.sql tek seferlik veritabanı güncellemesi gerekir.", ownerOnlyOrg:"Kuruluş oluşturma ve engelleme yalnızca platform sahibine aittir.", branchOwnerOnly:"Kuruluş yöneticisi bu kuruluşun bölümlerini oluşturabilir, düzenleyebilir ve silebilir." }
  };

  /* Department strings for the other 11 app languages (EN/FA/TR live in STR). */
  var DEPT_STR = {
    fr:{inviteLinkExisting:"Vous êtes invité à {org}. Vous avez déjà un compte : connectez-vous avec ce courriel et acceptez l’invitation.",myInvitees:"Personnes que j’ai invitées", noMyInvitees:"Vous n’avez encore invité personne dans cette organisation.", memberActive:"Actif", memberBlocked:"Bloqué", removeMember:"Retirer de l'organisation", blockMember:"Bloquer", unblockMember:"Débloquer", confirmRemoveMember:"Retirer {name} de {org} ? Seule cette adhésion est supprimée ; son compte et ses autres organisations restent.",blockedLoginMsg:"Votre compte est bloqué. Vous êtes connecté, mais les organisations sont masquées. Contactez le responsable du programme.",inviteeOrgs:"Ses organisations",removeFromOrg:"Retirer de l'organisation",confirmRemoveFromOrg:"Retirer {name} de {org} seulement ? Son compte et ses autres organisations restent.",memberAccountSetup:"Ceci nécessite la mise à jour unique de la base dans supabase/delete-block-user.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis réessayez.", confirmRemoveManager:" {name} est le responsable de l’organisation. Après le retrait, elle n’aura plus de responsable jusqu’à une nouvelle invitation.", confirmBlockMember:"Bloquer {name} ? Tout son compte est bloqué et il ne pourra pas se connecter. Vous pourrez le débloquer plus tard.", memberRemoved:"{name} a été retiré de {org}.", memberBlockedMsg:"{name} est bloqué dans {org}.", memberUnblockedMsg:"{name} est débloqué dans {org}.", cannotRemoveSelf:"Vous ne pouvez pas vous retirer ni vous bloquer.", editMember:"Modifier",editInvitation:"Modifier l’invitation", saveMember:"Enregistrer", memberSaved:"{name} a été mis à jour.", memberEditSetup:"La modification demande la mise à jour unique de la base dans supabase/edit-my-invitee.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez à nouveau.", memberSetup:"Il faut la mise à jour unique de la base dans supabase/block-organization.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis réessayez.", inviteLinkInvalid:"Ce lien d’invitation n’est plus valable. Connectez-vous si vous avez déjà un compte ou demandez une nouvelle invitation.", inviteLinkFor:"Vous êtes invité à {org}. Créez votre compte avec cet e-mail :", inviteLinkSetup:"La vérification du lien d’invitation n’est pas encore configurée sur le serveur. Demandez à la personne qui vous a invité de terminer la configuration, puis rouvrez ce lien.", noOrgNotice:"Vous n’êtes encore membre d’aucune organisation. Lorsqu’une invitation sera créée pour ce compte ({email}), elle apparaîtra ici sous « Invitations pour moi ». L’invitation n’a pas à arriver par courriel; elle peut arriver par message texte, ou il peut n’y avoir aucun message et elle apparaîtra seulement dans l’application.",userTab:"Utilisateur",editProfile:"Modifier le profil",displayName:"Nom affiché",saveProfile:"Enregistrer le profil",profileSaved:"Profil enregistré.",signOut:"Se déconnecter",invites:"Invitations",settings:"Paramètres",branches:"Départements",branch:"Magasin",storage:"Entrepôt",otherType:"Autre type",customType:"Nom du type personnalisé",customTypeRequired:"Entrez le nom du type personnalisé.",addBranch:"Ajouter un département",saveBranch:"Enregistrer le département",updateBranch:"Mettre à jour le département",noBranches:"Aucun département pour le moment. Ajoutez le premier ci-dessous.",inviteBranch:"Portée du département",allBranches:"Tous les départements"},
    az:{inviteLinkExisting:"{org} təşkilatına dəvət olunmusunuz. Artıq hesabınız var: bu e-poçtla daxil olun və dəvəti qəbul edin.",myInvitees:"Dəvət etdiklərim", noMyInvitees:"Bu təşkilata hələ heç kimi dəvət etməmisiniz.", memberActive:"Aktiv", memberBlocked:"Bloklanıb", removeMember:"Təşkilatdan sil", blockMember:"Blokla", unblockMember:"Bloku aç", confirmRemoveMember:"{name} {org} təşkilatından silinsin? Yalnız bu üzvlük silinir; hesabı və digər təşkilatları qalır.",blockedLoginMsg:"Hesabınız bloklanıb. Daxil olmusunuz, lakin təşkilatlar görünmür. Proqram meneceri ilə əlaqə saxlayın.",inviteeOrgs:"Təşkilatları",removeFromOrg:"Təşkilatdan sil",confirmRemoveFromOrg:"{name} yalnız {org} təşkilatından silinsin? Hesabı və digər təşkilatları qalır.",memberAccountSetup:"Bu, supabase/delete-block-user.sql birdəfəlik verilənlər bazası yeniləməsini tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən cəhd edin.", confirmRemoveManager:" {name} bu təşkilatın meneceridir. Silindikdən sonra yeni menecer dəvət edənə qədər təşkilat menecersiz qalacaq.", confirmBlockMember:"{name} bloklansın? Bütün hesabı bloklanır və daxil ola bilməz. Sonra bloku aça bilərsiniz.", memberRemoved:"{name} {org} təşkilatından silindi.", memberBlockedMsg:"{name} {org} içində bloklandı.", memberUnblockedMsg:"{name} üçün {org} bloku açıldı.", cannotRemoveSelf:"Özünüzü silə və ya bloklaya bilməzsiniz.", editMember:"Düzəliş et",editInvitation:"Dəvəti düzəlt", saveMember:"Yadda saxla", memberSaved:"{name} yeniləndi.", memberEditSetup:"Düzəliş üçün supabase/edit-my-invitee.sql birdəfəlik verilənlər bazası yeniləməsi lazımdır. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən yadda saxlayın.", memberSetup:"Bu iş üçün supabase/block-organization.sql birdəfəlik verilənlər bazası yeniləməsi lazımdır. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən cəhd edin.", inviteLinkInvalid:"Bu dəvət linki artıq keçərli deyil. Hesabınız varsa daxil olun və ya yeni dəvət istəyin.", inviteLinkFor:"{org} dəvətlisiniz. Hesabınızı bu e-poçtla yaradın:", inviteLinkSetup:"Dəvət linki yoxlaması serverdə hələ qurulmayıb. Sizi dəvət edən şəxsdən qurulumu bitirməsini istəyin, sonra bu linki yenidən açın.", noOrgNotice:"Hələ heç bir təşkilatın üzvü deyilsiniz. Bu hesab ({email}) üçün dəvət yaradıldıqda burada «Mənə gələn dəvətlər» bölməsində görünəcək. Dəvətin e-poçtla gəlməsi vacib deyil; SMS ilə gələ bilər və ya heç mesaj gəlməyib yalnız tətbiqdə görünə bilər.",userTab:"İstifadəçi",editProfile:"Profili redaktə et",displayName:"Göstərilən ad",saveProfile:"Profili yadda saxla",profileSaved:"Profil yadda saxlanıldı.",signOut:"Çıxış",invites:"Dəvətlər",settings:"Parametrlər",branches:"Bölmələr",branch:"Mağaza",storage:"Anbar",otherType:"Digər növ",customType:"Xüsusi növ adı",customTypeRequired:"Xüsusi növ adını daxil edin.",addBranch:"Bölmə əlavə et",saveBranch:"Bölməni yadda saxla",updateBranch:"Bölməni yenilə",noBranches:"Hələ bölmə yoxdur. Birinci bölməni aşağıdan əlavə edin.",inviteBranch:"Bölmə əhatəsi",allBranches:"Bütün bölmələr"},
    es:{inviteLinkExisting:"Le han invitado a {org}. Ya tiene una cuenta: inicie sesión con este correo y acepte la invitación.",myInvitees:"Personas que invité", noMyInvitees:"Aún no has invitado a nadie a esta organización.", memberActive:"Activo", memberBlocked:"Bloqueado", removeMember:"Quitar de la organización", blockMember:"Bloquear", unblockMember:"Desbloquear", confirmRemoveMember:"¿Quitar a {name} de {org}? Solo se borra esta membresía; su cuenta y otras organizaciones quedan.",blockedLoginMsg:"Su cuenta está bloqueada. Ha iniciado sesión, pero las organizaciones están ocultas. Contacte al administrador del programa.",inviteeOrgs:"Sus organizaciones",removeFromOrg:"Quitar de la organización",confirmRemoveFromOrg:"¿Quitar a {name} solo de {org}? Su cuenta y otras organizaciones quedan.",memberAccountSetup:"Esto necesita la actualización única de la base en supabase/delete-block-user.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a intentarlo.", confirmRemoveManager:" {name} es el gerente de la organización. Tras quitarlo, no habrá gerente hasta que invites a uno nuevo.", confirmBlockMember:"¿Bloquear a {name}? Toda su cuenta queda bloqueada y no podrá iniciar sesión. Podrá desbloquearla después.", memberRemoved:"{name} fue quitado de {org}.", memberBlockedMsg:"{name} está bloqueado en {org}.", memberUnblockedMsg:"{name} fue desbloqueado en {org}.", cannotRemoveSelf:"No puedes quitarte ni bloquearte.", editMember:"Editar",editInvitation:"Editar invitación", saveMember:"Guardar", memberSaved:"{name} se actualizó.", memberEditSetup:"Editar necesita la actualización única de la base en supabase/edit-my-invitee.sql. Ejecute ese archivo una vez en Supabase SQL Editor y vuelva a guardar.", memberSetup:"Esto necesita la actualización única de la base en supabase/block-organization.sql. Ejecuta ese archivo una vez en Supabase SQL Editor y vuelve a intentarlo.", inviteLinkInvalid:"Este enlace de invitación ya no es válido. Inicia sesión si ya tienes una cuenta o pide una nueva invitación.", inviteLinkFor:"Estás invitado a {org}. Crea tu cuenta con este correo:", inviteLinkSetup:"La comprobación del enlace de invitación aún no está configurada en el servidor. Pide a quien te invitó que termine la configuración y vuelve a abrir este enlace.", noOrgNotice:"Aún no es miembro de ninguna organización. Cuando se cree una invitación para esta cuenta ({email}), aparecerá aquí en «Invitaciones para mí». La invitación no tiene que llegar por correo; puede llegar por mensaje de texto, o puede no llegar ningún mensaje y aparecer solo en la aplicación.",userTab:"Usuario",editProfile:"Editar perfil",displayName:"Nombre para mostrar",saveProfile:"Guardar perfil",profileSaved:"Perfil guardado.",signOut:"Cerrar sesión",invites:"Invitaciones",settings:"Configuración",branches:"Departamentos",branch:"Tienda",storage:"Almacén",otherType:"Otro tipo",customType:"Nombre del tipo personalizado",customTypeRequired:"Ingrese el nombre del tipo personalizado.",addBranch:"Agregar departamento",saveBranch:"Guardar departamento",updateBranch:"Actualizar departamento",noBranches:"Aún no hay departamentos. Agregue el primero abajo.",inviteBranch:"Alcance del departamento",allBranches:"Todos los departamentos"},
    ru:{inviteLinkExisting:"Вас пригласили в {org}. У вас уже есть учётная запись: войдите с этой почтой и примите приглашение.",myInvitees:"Кого я пригласил", noMyInvitees:"Вы ещё никого не приглашали в эту организацию.", memberActive:"Активен", memberBlocked:"Заблокирован", removeMember:"Убрать из организации", blockMember:"Заблокировать", unblockMember:"Разблокировать", confirmRemoveMember:"Удалить {name} из {org}? Удаляется только это членство; аккаунт и другие организации остаются.",blockedLoginMsg:"Ваш аккаунт заблокирован. Вы вошли, но организации скрыты. Свяжитесь с менеджером программы.",inviteeOrgs:"Его организации",removeFromOrg:"Убрать из организации",confirmRemoveFromOrg:"Убрать {name} только из {org}? Аккаунт и другие организации останутся.",memberAccountSetup:"Нужна одноразовая обновление базы в supabase/delete-block-user.sql. Выполните файл один раз в Supabase SQL Editor и попробуйте снова.", confirmRemoveManager:" {name} — менеджер организации. После удаления менеджера не будет, пока вы не пригласите нового.", confirmBlockMember:"Заблокировать {name}? Весь аккаунт будет заблокирован, войти нельзя. Позже можно разблокировать.", memberRemoved:"{name} удалён из {org}.", memberBlockedMsg:"{name} заблокирован в {org}.", memberUnblockedMsg:"{name} разблокирован в {org}.", cannotRemoveSelf:"Нельзя удалить или заблокировать себя.", editMember:"Изменить",editInvitation:"Изменить приглашение", saveMember:"Сохранить", memberSaved:"{name} обновлён.", memberEditSetup:"Для изменения нужно одноразовое обновление базы в supabase/edit-my-invitee.sql. Выполните файл один раз в Supabase SQL Editor и сохраните снова.", memberSetup:"Нужна одноразовая обновление базы в supabase/block-organization.sql. Выполните файл один раз в Supabase SQL Editor и попробуйте снова.", inviteLinkInvalid:"Эта ссылка-приглашение больше не действительна. Войдите, если у вас уже есть аккаунт, или попросите новое приглашение.", inviteLinkFor:"Вы приглашены в {org}. Создайте аккаунт с этой почтой:", inviteLinkSetup:"Проверка ссылки-приглашения ещё не настроена на сервере. Попросите пригласившего завершить настройку и откройте ссылку снова.", noOrgNotice:"Вы пока не состоите ни в одной организации. Когда для этой учётной записи ({email}) будет создано приглашение, оно появится здесь в разделе «Приглашения для меня». Приглашение не обязательно должно прийти по электронной почте; оно может прийти по SMS, или сообщения может не быть вовсе и приглашение появится только в приложении.",userTab:"Пользователь",editProfile:"Редактировать профиль",displayName:"Отображаемое имя",saveProfile:"Сохранить профиль",profileSaved:"Профиль сохранён.",signOut:"Выйти",invites:"Приглашения",settings:"Настройки",branches:"Отделы",branch:"Магазин",storage:"Склад",otherType:"Другой тип",customType:"Название своего типа",customTypeRequired:"Введите название своего типа.",addBranch:"Добавить отдел",saveBranch:"Сохранить отдел",updateBranch:"Обновить отдел",noBranches:"Отделов пока нет. Добавьте первый отдел ниже.",inviteBranch:"Отдел",allBranches:"Все отделы"},
    ar:{inviteLinkExisting:"تمت دعوتك إلى {org}. لديك حساب بالفعل: سجّل الدخول بهذا البريد واقبل الدعوة.",myInvitees:"من دعوتهم", noMyInvitees:"لم تدعُ أحدا إلى هذه المنظمة بعد.", memberActive:"نشط", memberBlocked:"محظور", removeMember:"إزالة من المنظمة", blockMember:"حظر", unblockMember:"رفع الحظر", confirmRemoveMember:"حذف {name} من {org}؟ تحذف هذه العضوية فقط؛ يبقى حسابه ومنظماته الأخرى.",blockedLoginMsg:"حسابك محظور. سجلت الدخول، لكن المنظمات مخفية. تواصل مع مدير البرنامج.",inviteeOrgs:"منظماته",removeFromOrg:"إزالة من المنظمة",confirmRemoveFromOrg:"إزالة {name} من {org} فقط؟ يبقى حسابه ومنظماته الأخرى.",memberAccountSetup:"يحتاج هذا إلى تحديث قاعدة البيانات لمرة واحدة في supabase/delete-block-user.sql. شغّل الملف مرة في Supabase SQL Editor ثم حاول مجددا.", confirmRemoveManager:" {name} هو مدير المنظمة. بعد الحذف لن يكون لها مدير حتى تدعو مديرا جديدا.", confirmBlockMember:"حظر {name}؟ سيحظر حسابه بالكامل ولن يستطيع تسجيل الدخول. يمكنك إلغاء الحظر لاحقا.", memberRemoved:"حذف {name} من {org}.", memberBlockedMsg:"حظر {name} في {org}.", memberUnblockedMsg:"رفع حظر {name} في {org}.", cannotRemoveSelf:"لا يمكنك حذف أو حظر نفسك.", editMember:"تعديل",editInvitation:"تعديل الدعوة", saveMember:"حفظ", memberSaved:"تم تحديث {name}.", memberEditSetup:"التعديل يحتاج إلى تحديث قاعدة البيانات مرة واحدة في supabase/edit-my-invitee.sql. شغل الملف مرة في Supabase SQL Editor ثم احفظ مجددا.", memberSetup:"يحتاج هذا إلى تحديث قاعدة البيانات مرة واحدة في supabase/block-organization.sql. شغل الملف مرة في Supabase SQL Editor ثم حاول مجددا.", inviteLinkInvalid:"رابط الدعوة هذا لم يعد صالحا. سجل الدخول إذا كان لديك حساب أو اطلب دعوة جديدة.", inviteLinkFor:"أنت مدعو إلى {org}. أنشئ حسابك بهذا البريد:", inviteLinkSetup:"فحص رابط الدعوة غير معد بعد على الخادم. اطلب ممن دعاك إكمال الإعداد ثم افتح هذا الرابط مجددا.", noOrgNotice:"لست عضواً في أي منظمة بعد. عندما تُنشأ دعوة لهذا الحساب ({email})، ستظهر هنا في قسم «الدعوات الموجّهة إليّ». لا يلزم أن تصل الدعوة بالبريد الإلكتروني؛ فقد تصل برسالة نصية، أو قد لا تصل أي رسالة وتظهر الدعوة داخل التطبيق فقط.",userTab:"المستخدم",editProfile:"تعديل الملف الشخصي",displayName:"الاسم المعروض",saveProfile:"حفظ الملف الشخصي",profileSaved:"تم حفظ الملف الشخصي.",signOut:"تسجيل الخروج",invites:"الدعوات",settings:"الإعدادات",branches:"الأقسام",branch:"متجر",storage:"مستودع",otherType:"نوع آخر",customType:"اسم النوع المخصص",customTypeRequired:"أدخل اسم النوع المخصص.",addBranch:"إضافة قسم",saveBranch:"حفظ القسم",updateBranch:"تحديث القسم",noBranches:"لا توجد أقسام بعد. أضف القسم الأول أدناه.",inviteBranch:"نطاق القسم",allBranches:"جميع الأقسام"},
    pa:{inviteLinkExisting:"ਤੁਹਾਨੂੰ {org} ਵਿੱਚ ਸੱਦਾ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਤੁਹਾਡਾ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ: ਇਸ ਈਮੇਲ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ ਅਤੇ ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ।",myInvitees:"ਜਿਨ੍ਹਾਂ ਨੂੰ ਮੈਂ ਸੱਦਿਆ", noMyInvitees:"ਤੁਸੀਂ ਇਸ ਸੰਸਥਾ ਵਿੱਚ ਅਜੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਸੱਦਿਆ।", memberActive:"ਸਰਗਰਮ", memberBlocked:"ਬਲੌਕ", removeMember:"ਸੰਸਥਾ ਤੋਂ ਹਟਾਓ", blockMember:"ਬਲੌਕ ਕਰੋ", unblockMember:"ਬਲੌਕ ਹਟਾਓ", confirmRemoveMember:"{name} ਨੂੰ {org} ਤੋਂ ਹਟਾਈਏ? ਸਿਰਫ਼ ਇਹ ਮੈਂਬਰਸ਼ਿਪ ਮਿਟੇਗੀ; ਖਾਤਾ ਅਤੇ ਹੋਰ ਸੰਸਥਾਵਾਂ ਰਹਿਣਗੀਆਂ।",blockedLoginMsg:"ਤੁਹਾਡਾ ਖਾਤਾ ਬਲਾਕ ਹੈ। ਤੁਸੀਂ ਲਾਗਇਨ ਹੋ, ਪਰ ਸੰਸਥਾਵਾਂ ਨਹੀਂ ਦਿਖਦੀਆਂ। ਪ੍ਰੋਗਰਾਮ ਮੈਨੇਜਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",inviteeOrgs:"ਉਸਦੀਆਂ ਸੰਸਥਾਵਾਂ",removeFromOrg:"ਸੰਸਥਾ ਤੋਂ ਹਟਾਓ",confirmRemoveFromOrg:"{name} ਨੂੰ ਸਿਰਫ਼ {org} ਤੋਂ ਹਟਾਈਏ? ਖਾਤਾ ਅਤੇ ਹੋਰ ਸੰਸਥਾਵਾਂ ਰਹਿਣਗੀਆਂ।",memberAccountSetup:"ਇਸ ਲਈ supabase/delete-block-user.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।", confirmRemoveManager:" {name} ਇਸ ਸੰਸਥਾ ਦਾ ਮੈਨੇਜਰ ਹੈ। ਹਟਾਉਣ ਤੋਂ ਬਾਅਦ ਨਵਾਂ ਮੈਨੇਜਰ ਸੱਦਣ ਤੱਕ ਸੰਸਥਾ ਬਿਨਾਂ ਮੈਨੇਜਰ ਰਹੇਗੀ।", confirmBlockMember:"{name} ਨੂੰ ਬਲਾਕ ਕਰੀਏ? ਪੂਰਾ ਖਾਤਾ ਬਲਾਕ ਹੋ ਜਾਵੇਗਾ ਅਤੇ ਉਹ ਲਾਗਇਨ ਨਹੀਂ ਕਰ ਸਕੇਗਾ। ਬਾਅਦ ਵਿੱਚ ਅਨਬਲਾਕ ਕਰ ਸਕਦੇ ਹੋ।", memberRemoved:"{name} ਨੂੰ {org} ਤੋਂ ਹਟਾਇਆ ਗਿਆ।", memberBlockedMsg:"{name} {org} ਵਿੱਚ ਬਲੌਕ ਹੈ।", memberUnblockedMsg:"{name} ਦਾ {org} ਵਿੱਚ ਬਲੌਕ ਹਟਾਇਆ ਗਿਆ।", cannotRemoveSelf:"ਤੁਸੀਂ ਆਪਣੇ ਆਪ ਨੂੰ ਹਟਾ ਜਾਂ ਬਲੌਕ ਨਹੀਂ ਕਰ ਸਕਦੇ।", editMember:"ਬਦਲੋ",editInvitation:"ਸੱਦਾ ਬਦਲੋ", saveMember:"ਸੰਭਾਲੋ", memberSaved:"{name} ਅੱਪਡੇਟ ਹੋ ਗਿਆ।", memberEditSetup:"ਬਦਲਣ ਲਈ supabase/edit-my-invitee.sql ਇੱਕ ਵਾਰ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਸੰਭਾਲੋ।", memberSetup:"ਇਸ ਲਈ supabase/block-organization.sql ਇੱਕ ਵਾਰ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।", inviteLinkInvalid:"ਇਹ ਸੱਦਾ ਲਿੰਕ ਹੁਣ ਠੀਕ ਨਹੀਂ ਹੈ। ਜੇ ਖਾਤਾ ਹੈ ਤਾਂ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਨਵਾਂ ਸੱਦਾ ਮੰਗੋ।", inviteLinkFor:"ਤੁਹਾਨੂੰ {org} ਵਿੱਚ ਸੱਦਿਆ ਗਿਆ ਹੈ। ਇਸ ਈਮੇਲ ਨਾਲ ਖਾਤਾ ਬਣਾਓ:", inviteLinkSetup:"ਸੱਦਾ ਲਿੰਕ ਜਾਂਚ ਅਜੇ ਸਰਵਰ ਉੱਤੇ ਨਹੀਂ ਲੱਗੀ। ਸੱਦਣ ਵਾਲੇ ਨੂੰ ਸੈੱਟਅੱਪ ਪੂਰਾ ਕਰਨ ਲਈ ਕਹੋ, ਫਿਰ ਲਿੰਕ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।", noOrgNotice:"ਤੁਸੀਂ ਅਜੇ ਕਿਸੇ ਸੰਸਥਾ ਦੇ ਮੈਂਬਰ ਨਹੀਂ ਹੋ। ਜਦੋਂ ਇਸ ਖਾਤੇ ({email}) ਲਈ ਸੱਦਾ ਬਣਾਇਆ ਜਾਵੇਗਾ, ਇਹ ਇੱਥੇ «ਮੇਰੇ ਲਈ ਸੱਦੇ» ਵਿੱਚ ਦਿਖੇਗਾ। ਸੱਦਾ ਈਮੇਲ ਰਾਹੀਂ ਆਉਣਾ ਜ਼ਰੂਰੀ ਨਹੀਂ ਹੈ; ਇਹ ਟੈਕਸਟ ਸੁਨੇਹੇ ਰਾਹੀਂ ਆ ਸਕਦਾ ਹੈ, ਜਾਂ ਕੋਈ ਸੁਨੇਹਾ ਨਾ ਆਵੇ ਅਤੇ ਸੱਦਾ ਸਿਰਫ਼ ਐਪ ਵਿੱਚ ਦਿਖੇ।",userTab:"ਉਪਭੋਗਤਾ",editProfile:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੋਧੋ",displayName:"ਦਿਖਾਇਆ ਜਾਣ ਵਾਲਾ ਨਾਮ",saveProfile:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੰਭਾਲੋ",profileSaved:"ਪ੍ਰੋਫ਼ਾਈਲ ਸੰਭਾਲੀ ਗਈ।",signOut:"ਸਾਈਨ ਆਉਟ",invites:"ਸੱਦੇ",settings:"ਸੈਟਿੰਗਾਂ",branches:"ਵਿਭਾਗ",branch:"ਦੁਕਾਨ",storage:"ਗੋਦਾਮ",otherType:"ਹੋਰ ਕਿਸਮ",customType:"ਕਸਟਮ ਕਿਸਮ ਦਾ ਨਾਮ",customTypeRequired:"ਕਸਟਮ ਕਿਸਮ ਦਾ ਨਾਮ ਦਰਜ ਕਰੋ।",addBranch:"ਵਿਭਾਗ ਸ਼ਾਮਲ ਕਰੋ",saveBranch:"ਵਿਭਾਗ ਸੰਭਾਲੋ",updateBranch:"ਵਿਭਾਗ ਅਪਡੇਟ ਕਰੋ",noBranches:"ਅਜੇ ਕੋਈ ਵਿਭਾਗ ਨਹੀਂ। ਪਹਿਲਾ ਵਿਭਾਗ ਹੇਠਾਂ ਸ਼ਾਮਲ ਕਰੋ।",inviteBranch:"ਵਿਭਾਗ ਦਾ ਦਾਇਰਾ",allBranches:"ਸਾਰੇ ਵਿਭਾਗ"},
    hi:{inviteLinkExisting:"आपको {org} में आमंत्रित किया गया है। आपका खाता पहले से है: इस ईमेल से साइन इन करें और निमंत्रण स्वीकार करें।",myInvitees:"जिन्हें मैंने बुलाया", noMyInvitees:"आपने इस संगठन में अभी किसी को नहीं बुलाया।", memberActive:"सक्रिय", memberBlocked:"ब्लॉक", removeMember:"संगठन से हटाएँ", blockMember:"ब्लॉक करें", unblockMember:"ब्लॉक हटाएँ", confirmRemoveMember:"{name} को {org} से हटाएँ? केवल यह सदस्यता मिटेगी; खाता और अन्य संगठन रहेंगे।",blockedLoginMsg:"आपका खाता ब्लॉक है। आप लॉगिन हैं, लेकिन संगठन नहीं दिखते। कार्यक्रम प्रबंधक से संपर्क करें।",inviteeOrgs:"उसके संगठन",removeFromOrg:"संगठन से हटाएँ",confirmRemoveFromOrg:"{name} को केवल {org} से हटाएँ? खाता और अन्य संगठन रहेंगे।",memberAccountSetup:"इसके लिए supabase/delete-block-user.sql में एक बार का डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ, फिर दोबारा कोशिश करें।", confirmRemoveManager:" {name} इस संगठन का प्रबंधक है। हटाने के बाद नया प्रबंधक बुलाने तक संगठन बिना प्रबंधक रहेगा।", confirmBlockMember:"{name} को ब्लॉक करें? पूरा खाता ब्लॉक होगा और वह लॉगिन नहीं कर पाएगा। बाद में अनब्लॉक कर सकते हैं।", memberRemoved:"{name} को {org} से हटाया गया।", memberBlockedMsg:"{name} {org} में ब्लॉक है।", memberUnblockedMsg:"{name} का {org} में ब्लॉक हटाया गया।", cannotRemoveSelf:"आप खुद को हटा या ब्लॉक नहीं कर सकते।", editMember:"बदलें",editInvitation:"निमंत्रण बदलें", saveMember:"सहेजें", memberSaved:"{name} अपडेट हो गया।", memberEditSetup:"बदलने के लिए supabase/edit-my-invitee.sql एक बार डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर सहेजें।", memberSetup:"इसके लिए supabase/block-organization.sql एक बार डेटाबेस अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर कोशिश करें।", inviteLinkInvalid:"यह निमंत्रण लिंक अब मान्य नहीं है। खाता है तो लॉगिन करें या नया निमंत्रण मांगें।", inviteLinkFor:"आपको {org} में आमंत्रित किया गया है। इस ईमेल से खाता बनाएं:", inviteLinkSetup:"निमंत्रण लिंक जांच अभी सर्वर पर तैयार नहीं है। आमंत्रित करने वाले से सेटअप पूरा करने को कहें, फिर लिंक फिर खोलें।", noOrgNotice:"आप अभी किसी संगठन के सदस्य नहीं हैं। जब इस खाते ({email}) के लिए निमंत्रण बनाया जाएगा, तो वह यहाँ «मेरे लिए निमंत्रण» में दिखेगा। निमंत्रण का ईमेल से आना आवश्यक नहीं है; यह टेक्स्ट संदेश से आ सकता है, या कोई संदेश न आए और निमंत्रण केवल ऐप में दिखे।",userTab:"उपयोगकर्ता",editProfile:"प्रोफ़ाइल संपादित करें",displayName:"प्रदर्शित नाम",saveProfile:"प्रोफ़ाइल सहेजें",profileSaved:"प्रोफ़ाइल सहेजी गई।",signOut:"साइन आउट",invites:"निमंत्रण",settings:"सेटिंग्स",branches:"विभाग",branch:"दुकान",storage:"गोदाम",otherType:"अन्य प्रकार",customType:"कस्टम प्रकार का नाम",customTypeRequired:"कस्टम प्रकार का नाम दर्ज करें।",addBranch:"विभाग जोड़ें",saveBranch:"विभाग सहेजें",updateBranch:"विभाग अपडेट करें",noBranches:"अभी कोई विभाग नहीं है। पहला विभाग नीचे जोड़ें।",inviteBranch:"विभाग का दायरा",allBranches:"सभी विभाग"},
    zh:{inviteLinkExisting:"您受邀加入 {org}。您已经有账户：使用此电子邮件登录并接受邀请。",myInvitees:"我邀请的人", noMyInvitees:"您还没有邀请任何人加入此组织。", memberActive:"活跃", memberBlocked:"已屏蔽", removeMember:"从组织中移除", blockMember:"屏蔽", unblockMember:"解除屏蔽", confirmRemoveMember:"将 {name} 从 {org} 移除？只删除此成员资格；其帐户和其他组织保留。",blockedLoginMsg:"您的帐户已被封锁。您已登录，但组织不会显示。请联系程序管理员。",inviteeOrgs:"其组织",removeFromOrg:"从组织中移除",confirmRemoveFromOrg:"仅将 {name} 从 {org} 移除？其帐户和其他组织保留。",memberAccountSetup:"这需要 supabase/delete-block-user.sql 中的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重试。", confirmRemoveManager:" {name} 是该组织的管理者。移除后，在您邀请新管理者之前该组织没有管理者。", confirmBlockMember:"封锁 {name}？其整个帐户将被封锁且无法登录。之后可以解除封锁。", memberRemoved:"{name} 已从 {org} 移除。", memberBlockedMsg:"{name} 已在 {org} 中被屏蔽。", memberUnblockedMsg:"{name} 已在 {org} 中解除屏蔽。", cannotRemoveSelf:"您不能移除或屏蔽自己。", editMember:"编辑",editInvitation:"编辑邀请", saveMember:"保存", memberSaved:"{name} 已更新。", memberEditSetup:"编辑需要 supabase/edit-my-invitee.sql 的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重新保存。", memberSetup:"这需要 supabase/block-organization.sql 的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重试。", inviteLinkInvalid:"此邀请链接已失效。如已有帐户请登录，或索取新邀请。", inviteLinkFor:"您被邀请加入 {org}。请用此邮箱创建帐户：", inviteLinkSetup:"服务器尚未设置邀请链接验证。请让邀请您的人完成设置，然后重新打开此链接。", noOrgNotice:"您尚不是任何组织的成员。当为此账户（{email}）创建邀请后，邀请会显示在这里的「给我的邀请」中。邀请不一定要通过电子邮件发送；它可能通过短信发送，也可能完全没有消息，只显示在应用中。",userTab:"用户",editProfile:"编辑个人资料",displayName:"显示名称",saveProfile:"保存个人资料",profileSaved:"个人资料已保存。",signOut:"退出登录",invites:"邀请",settings:"设置",branches:"部门",branch:"商店",storage:"仓库",otherType:"其他类型",customType:"自定义类型名称",customTypeRequired:"请输入自定义类型名称。",addBranch:"添加部门",saveBranch:"保存部门",updateBranch:"更新部门",noBranches:"尚无部门。请在下方添加第一个部门。",inviteBranch:"部门范围",allBranches:"所有部门"},
    it:{inviteLinkExisting:"Sei stato invitato in {org}. Hai già un account: accedi con questa e-mail e accetta l’invito.",myInvitees:"Persone che ho invitato", noMyInvitees:"Non hai ancora invitato nessuno in questa organizzazione.", memberActive:"Attivo", memberBlocked:"Bloccato", removeMember:"Rimuovi dall'organizzazione", blockMember:"Blocca", unblockMember:"Sblocca", confirmRemoveMember:"Rimuovere {name} da {org}? Viene cancellata solo questa iscrizione; account e altre organizzazioni restano.",blockedLoginMsg:"Il tuo account è bloccato. Hai effettuato l'accesso, ma le organizzazioni sono nascoste. Contatta il responsabile del programma.",inviteeOrgs:"Le sue organizzazioni",removeFromOrg:"Rimuovi dall'organizzazione",confirmRemoveFromOrg:"Rimuovere {name} solo da {org}? Account e altre organizzazioni restano.",memberAccountSetup:"Serve l'aggiornamento unico del database in supabase/delete-block-user.sql. Esegui il file una volta in Supabase SQL Editor e riprova.", confirmRemoveManager:" {name} è il responsabile dell’organizzazione. Dopo la rimozione non ci sarà un responsabile finché non ne inviti uno nuovo.", confirmBlockMember:"Bloccare {name}? L'intero account viene bloccato e non potrà accedere. Potrai sbloccarlo in seguito.", memberRemoved:"{name} è stato rimosso da {org}.", memberBlockedMsg:"{name} è bloccato in {org}.", memberUnblockedMsg:"{name} è sbloccato in {org}.", cannotRemoveSelf:"Non puoi rimuovere o bloccare te stesso.", editMember:"Modifica",editInvitation:"Modifica invito", saveMember:"Salva", memberSaved:"{name} è stato aggiornato.", memberEditSetup:"La modifica richiede l’aggiornamento unico del database in supabase/edit-my-invitee.sql. Esegui il file una volta in Supabase SQL Editor e salva di nuovo.", memberSetup:"Serve l’aggiornamento unico del database in supabase/block-organization.sql. Esegui il file una volta in Supabase SQL Editor e riprova.", inviteLinkInvalid:"Questo link di invito non è più valido. Accedi se hai già un account o chiedi un nuovo invito.", inviteLinkFor:"Sei invitato a {org}. Crea il tuo account con questa e-mail:", inviteLinkSetup:"Il controllo del link di invito non è ancora configurato sul server. Chiedi a chi ti ha invitato di completare la configurazione e riapri il link.", noOrgNotice:"Non sei ancora membro di nessuna organizzazione. Quando verrà creato un invito per questo account ({email}), apparirà qui in «Inviti per me». L’invito non deve necessariamente arrivare via e-mail; può arrivare con un messaggio di testo, oppure può non arrivare alcun messaggio e apparire solo nell’app.",userTab:"Utente",editProfile:"Modifica profilo",displayName:"Nome visualizzato",saveProfile:"Salva profilo",profileSaved:"Profilo salvato.",signOut:"Esci",invites:"Inviti",settings:"Impostazioni",branches:"Reparti",branch:"Negozio",storage:"Magazzino",otherType:"Altro tipo",customType:"Nome del tipo personalizzato",customTypeRequired:"Inserisci il nome del tipo personalizzato.",addBranch:"Aggiungi reparto",saveBranch:"Salva reparto",updateBranch:"Aggiorna reparto",noBranches:"Nessun reparto ancora. Aggiungi il primo reparto qui sotto.",inviteBranch:"Ambito reparto",allBranches:"Tutti i reparti"},
    tl:{inviteLinkExisting:"Inaanyayahan ka sa {org}. May account ka na: mag-sign in gamit ang email na ito at tanggapin ang imbitasyon.",myInvitees:"Mga inimbitahan ko", noMyInvitees:"Wala ka pang inimbitahan sa organisasyong ito.", memberActive:"Aktibo", memberBlocked:"Naka-block", removeMember:"Tanggalin sa organisasyon", blockMember:"I-block", unblockMember:"I-unblock", confirmRemoveMember:"Alisin si {name} sa {org}? Ang membership lang na ito ang mabubura; mananatili ang account at ibang organisasyon niya.",blockedLoginMsg:"Naka-block ang account mo. Naka-sign in ka, pero nakatago ang mga organisasyon. Makipag-ugnayan sa program manager.",inviteeOrgs:"Mga organisasyon niya",removeFromOrg:"Tanggalin sa organisasyon",confirmRemoveFromOrg:"Alisin si {name} sa {org} lang? Mananatili ang account at ibang organisasyon niya.",memberAccountSetup:"Kailangan nito ang one-time database update sa supabase/delete-block-user.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos subukan ulit.", confirmRemoveManager:" Si {name} ang manager ng organisasyon. Pagkatapos alisin, walang manager hanggang mag-imbita ka ng bago.", confirmBlockMember:"I-block si {name}? Maba-block ang buong account niya at hindi siya makakapag-sign in. Maaari mong i-unblock mamaya.", memberRemoved:"Inalis si {name} sa {org}.", memberBlockedMsg:"Naka-block si {name} sa {org}.", memberUnblockedMsg:"Na-unblock si {name} sa {org}.", cannotRemoveSelf:"Hindi mo maaaring alisin o i-block ang sarili mo.", editMember:"I-edit",editInvitation:"I-edit ang imbitasyon", saveMember:"I-save", memberSaved:"Na-update si {name}.", memberEditSetup:"Kailangan ng pag-edit ang one-time database update sa supabase/edit-my-invitee.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos i-save ulit.", memberSetup:"Kailangan nito ang one-time database update sa supabase/block-organization.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos subukan ulit.", inviteLinkInvalid:"Hindi na balido ang link ng imbitasyong ito. Mag-sign in kung may account ka na, o humingi ng bagong imbitasyon.", inviteLinkFor:"Inimbitahan ka sa {org}. Gawin ang account mo gamit ang email na ito:", inviteLinkSetup:"Hindi pa naka-setup sa server ang pagsuri ng link ng imbitasyon. Pakisabi sa nag-imbita na tapusin ang setup, tapos buksan ulit ang link.", noOrgNotice:"Hindi ka pa miyembro ng anumang organisasyon. Kapag may ginawang imbitasyon para sa account na ito ({email}), lalabas ito rito sa «Mga imbitasyon para sa akin». Hindi kailangang dumating ang imbitasyon sa email; maaari itong dumating sa text message, o maaaring walang mensahe at sa app lang ito lalabas.",userTab:"User",editProfile:"I-edit ang profile",displayName:"Display name",saveProfile:"I-save ang profile",profileSaved:"Na-save ang profile.",signOut:"Mag-sign out",invites:"Mga imbitasyon",settings:"Mga setting",branches:"Mga departamento",branch:"Tindahan",storage:"Bodega",otherType:"Ibang uri",customType:"Pangalan ng custom na uri",customTypeRequired:"Ilagay ang pangalan ng custom na uri.",addBranch:"Magdagdag ng departamento",saveBranch:"I-save ang departamento",updateBranch:"I-update ang departamento",noBranches:"Wala pang departamento. Idagdag ang una sa ibaba.",inviteBranch:"Saklaw ng departamento",allBranches:"Lahat ng departamento"},
    uk:{inviteLinkExisting:"Вас запросили до {org}. У вас уже є обліковий запис: увійдіть із цією поштою та прийміть запрошення.",myInvitees:"Кого я запросив", noMyInvitees:"Ви ще нікого не запрошували до цієї організації.", memberActive:"Активний", memberBlocked:"Заблокований", removeMember:"Прибрати з організації", blockMember:"Заблокувати", unblockMember:"Розблокувати", confirmRemoveMember:"Видалити {name} з {org}? Видаляється лише це членство; акаунт та інші організації залишаються.",blockedLoginMsg:"Ваш акаунт заблоковано. Ви увійшли, але організації приховані. Зв'яжіться з менеджером програми.",inviteeOrgs:"Його організації",removeFromOrg:"Прибрати з організації",confirmRemoveFromOrg:"Прибрати {name} лише з {org}? Акаунт та інші організації залишаться.",memberAccountSetup:"Потрібне одноразове оновлення бази в supabase/delete-block-user.sql. Виконайте файл один раз у Supabase SQL Editor і спробуйте знову.", confirmRemoveManager:" {name} — менеджер організації. Після видалення менеджера не буде, доки ви не запросите нового.", confirmBlockMember:"Заблокувати {name}? Весь акаунт буде заблоковано, увійти не можна. Пізніше можна розблокувати.", memberRemoved:"{name} видалено з {org}.", memberBlockedMsg:"{name} заблоковано в {org}.", memberUnblockedMsg:"{name} розблоковано в {org}.", cannotRemoveSelf:"Не можна видалити або заблокувати себе.", editMember:"Змінити",editInvitation:"Змінити запрошення", saveMember:"Зберегти", memberSaved:"{name} оновлено.", memberEditSetup:"Для зміни потрібне одноразове оновлення бази в supabase/edit-my-invitee.sql. Виконайте файл один раз у Supabase SQL Editor і збережіть знову.", memberSetup:"Потрібне одноразове оновлення бази в supabase/block-organization.sql. Виконайте файл один раз у Supabase SQL Editor і спробуйте знову.", inviteLinkInvalid:"Це посилання-запрошення більше не дійсне. Увійдіть, якщо вже маєте акаунт, або попросіть нове запрошення.", inviteLinkFor:"Вас запрошено до {org}. Створіть акаунт із цією поштою:", inviteLinkSetup:"Перевірку посилання-запрошення ще не налаштовано на сервері. Попросіть того, хто запросив, завершити налаштування і відкрийте посилання знову.", noOrgNotice:"Ви ще не є учасником жодної організації. Коли для цього облікового запису ({email}) буде створено запрошення, воно з’явиться тут у розділі «Запрошення для мене». Запрошення не обов’язково має надійти електронною поштою; воно може надійти SMS, або повідомлення може не бути зовсім і запрошення з’явиться лише в застосунку.",userTab:"Користувач",editProfile:"Редагувати профіль",displayName:"Ім’я для показу",saveProfile:"Зберегти профіль",profileSaved:"Профіль збережено.",signOut:"Вийти",invites:"Запрошення",settings:"Налаштування",branches:"Відділи",branch:"Магазин",storage:"Склад",otherType:"Інший тип",customType:"Назва власного типу",customTypeRequired:"Введіть назву власного типу.",addBranch:"Додати відділ",saveBranch:"Зберегти відділ",updateBranch:"Оновити відділ",noBranches:"Відділів ще немає. Додайте перший відділ нижче.",inviteBranch:"Відділ",allBranches:"Усі відділи"}
  };
  /* Password strings, all 14 app languages. */
  var MEMBER_EMAIL_STR = {
    en:{memberEmail:"Email",memberNameEmailReadonly:"Name and email cannot be changed here."}, fa:{memberEmail:"ایمیل",memberNameEmailReadonly:"نام و ایمیل در اینجا قابل تغییر نیست."}, tr:{memberEmail:"E-posta",memberNameEmailReadonly:"Ad ve e-posta burada değiştirilemez."},
    fr:{memberEmail:"E-mail",memberNameEmailReadonly:"Le nom et l’e-mail ne peuvent pas être modifiés ici."}, az:{memberEmail:"E-poçt",memberNameEmailReadonly:"Ad və e-poçt burada dəyişdirilə bilməz."}, es:{memberEmail:"Correo electrónico",memberNameEmailReadonly:"El nombre y el correo electrónico no se pueden cambiar aquí."},
    ru:{memberEmail:"Почта",memberNameEmailReadonly:"Имя и почту здесь изменить нельзя."}, ar:{memberEmail:"البريد الإلكتروني",memberNameEmailReadonly:"لا يمكن تغيير الاسم والبريد الإلكتروني هنا."}, pa:{memberEmail:"ਈਮੇਲ",memberNameEmailReadonly:"ਨਾਮ ਅਤੇ ਈਮੇਲ ਇੱਥੇ ਨਹੀਂ ਬਦਲੇ ਜਾ ਸਕਦੇ।"},
    hi:{memberEmail:"ईमेल",memberNameEmailReadonly:"नाम और ईमेल यहाँ नहीं बदले जा सकते।"}, zh:{memberEmail:"邮箱",memberNameEmailReadonly:"姓名和邮箱不能在此修改。"}, it:{memberEmail:"E-mail",memberNameEmailReadonly:"Nome ed e-mail non possono essere modificati qui."},
    tl:{memberEmail:"Email",memberNameEmailReadonly:"Hindi maaaring baguhin dito ang pangalan at email."}, uk:{memberEmail:"Пошта",memberNameEmailReadonly:"Ім’я та пошту тут змінити не можна."}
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
    en:{appLinkOnlyNotSent:"This person is already a member of this organization with the same role. Email is off, so no email was sent.",inviteEmailTick:"Send email",inviteEmailTickMember:"This email already has an account. Tick to email the invitation too.",inviteEmailTickNew:"New email: the invitation email is always sent."},
    fa:{appLinkOnlyNotSent:"این شخص با همین نقش عضو این مجموعه است. تیک ایمیل خاموش است، پس ایمیلی فرستاده نشد.",inviteEmailTick:"ارسال ایمیل",inviteEmailTickMember:"این ایمیل از قبل حساب دارد. اگر می‌خواهید دعوتنامه ایمیل هم شود، تیک بزنید.",inviteEmailTickNew:"ایمیل جدید است؛ دعوتنامه حتما ایمیل می‌شود."},
    tr:{appLinkOnlyNotSent:"Bu kişi aynı rolle zaten bu kuruluşun üyesi. E-posta kapalı olduğu için e-posta gönderilmedi.",inviteEmailTick:"E-posta gönder",inviteEmailTickMember:"Bu e-postanın zaten hesabı var. Davetin e-postayla da gitmesi için işaretleyin.",inviteEmailTickNew:"Yeni e-posta: davet e-postası her zaman gönderilir."},
    fr:{appLinkOnlyNotSent:"Cette personne est déjà membre de cette organisation avec le même rôle. Le courriel est désactivé, donc aucun courriel n’a été envoyé.",inviteEmailTick:"Envoyer un e-mail",inviteEmailTickMember:"Cet e-mail a déjà un compte. Cochez pour envoyer aussi l’invitation par e-mail.",inviteEmailTickNew:"Nouvel e-mail : l’invitation est toujours envoyée par e-mail."},
    az:{appLinkOnlyNotSent:"Bu şəxs eyni rolla artıq bu təşkilatın üzvüdür. E-poçt bağlı olduğu üçün e-poçt göndərilmədi.",inviteEmailTick:"E-poçt göndər",inviteEmailTickMember:"Bu e-poçtun artıq hesabı var. Dəvətin e-poçtla da getməsi üçün işarələyin.",inviteEmailTickNew:"Yeni e-poçt: dəvət e-poçtu həmişə göndərilir."},
    es:{appLinkOnlyNotSent:"Esta persona ya es miembro de esta organización con el mismo rol. El correo está desactivado, así que no se envió ningún correo.",inviteEmailTick:"Enviar correo",inviteEmailTickMember:"Este correo ya tiene una cuenta. Marque para enviar también la invitación por correo.",inviteEmailTickNew:"Correo nuevo: la invitación siempre se envía por correo."},
    ru:{appLinkOnlyNotSent:"Этот человек уже состоит в этой организации в той же роли. Почта отключена, поэтому письмо не отправлено.",inviteEmailTick:"Отправить письмо",inviteEmailTickMember:"У этой почты уже есть аккаунт. Отметьте, чтобы приглашение пришло и по почте.",inviteEmailTickNew:"Новая почта: письмо с приглашением отправляется всегда."},
    ar:{appLinkOnlyNotSent:"هذا الشخص عضو بالفعل في هذه المؤسسة بالدور نفسه. البريد متوقف، لذلك لم يرسل أي بريد.",inviteEmailTick:"إرسال بريد",inviteEmailTickMember:"هذا البريد لديه حساب بالفعل. ضع علامة لإرسال الدعوة بالبريد أيضا.",inviteEmailTickNew:"بريد جديد: رسالة الدعوة ترسل دائما."},
    pa:{appLinkOnlyNotSent:"ਇਹ ਵਿਅਕਤੀ ਉਸੇ ਭੂਮਿਕਾ ਨਾਲ ਪਹਿਲਾਂ ਹੀ ਇਸ ਸੰਸਥਾ ਦਾ ਮੈਂਬਰ ਹੈ। ਈਮੇਲ ਬੰਦ ਹੈ, ਇਸ ਲਈ ਕੋਈ ਈਮੇਲ ਨਹੀਂ ਭੇਜੀ ਗਈ।",inviteEmailTick:"ਈਮੇਲ ਭੇਜੋ",inviteEmailTickMember:"ਇਸ ਈਮੇਲ ਦਾ ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਹੈ। ਸੱਦਾ ਈਮੇਲ ਨਾਲ ਵੀ ਭੇਜਣ ਲਈ ਨਿਸ਼ਾਨ ਲਗਾਓ।",inviteEmailTickNew:"ਨਵੀਂ ਈਮੇਲ: ਸੱਦੇ ਦੀ ਈਮੇਲ ਹਮੇਸ਼ਾ ਭੇਜੀ ਜਾਂਦੀ ਹੈ।"},
    hi:{appLinkOnlyNotSent:"यह व्यक्ति उसी भूमिका के साथ पहले से इस संगठन का सदस्य है। ईमेल बंद है, इसलिए कोई ईमेल नहीं भेजा गया।",inviteEmailTick:"ईमेल भेजें",inviteEmailTickMember:"इस ईमेल का पहले से खाता है। निमंत्रण ईमेल से भी भेजने के लिए टिक करें।",inviteEmailTickNew:"नया ईमेल: निमंत्रण ईमेल हमेशा भेजा जाता है।"},
    zh:{appLinkOnlyNotSent:"此人已以相同角色加入此组织。邮件已关闭，因此未发送邮件。",inviteEmailTick:"发送邮件",inviteEmailTickMember:"此邮箱已有账户。勾选后邀请也会通过邮件发送。",inviteEmailTickNew:"新邮箱：邀请邮件一定会发送。"},
    it:{appLinkOnlyNotSent:"Questa persona è già membro di questa organizzazione con lo stesso ruolo. L’e-mail è disattivata, quindi non è stata inviata alcuna e-mail.",inviteEmailTick:"Invia e-mail",inviteEmailTickMember:"Questa e-mail ha già un account. Seleziona per inviare l’invito anche via e-mail.",inviteEmailTickNew:"Nuova e-mail: l’invito viene sempre inviato via e-mail."},
    tl:{appLinkOnlyNotSent:"Miyembro na ang taong ito ng organisasyong ito na may parehong tungkulin. Naka-off ang email, kaya walang email na ipinadala.",inviteEmailTick:"Magpadala ng email",inviteEmailTickMember:"May account na ang email na ito. Lagyan ng tsek para ma-email din ang imbitasyon.",inviteEmailTickNew:"Bagong email: laging ipinapadala ang email ng imbitasyon."},
    uk:{appLinkOnlyNotSent:"Ця людина вже є членом цієї організації з тією самою роллю. Пошту вимкнено, тому лист не надіслано.",inviteEmailTick:"Надіслати лист",inviteEmailTickMember:"Ця пошта вже має обліковий запис. Позначте, щоб запрошення надійшло і поштою.",inviteEmailTickNew:"Нова пошта: лист із запрошенням надсилається завжди."}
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
    en:{permTitle:"This person's permissions",permInviteCheck:"Can invite",permNote:"The checkbox default comes from the organization settings for this role. Changing it sets an exception for this person only; returning it to the default clears the exception.",permManageAccess:"Manage access",permEditFinancial:"Edit financial settings",financialSettingsTitle:"Financial",payItemsTitle:"Additions and deductions",financialReportsTitle:"Financial reports",financialSettingsNote:"The organization manager can see and edit their own and every member’s financial settings. A person with this permission can see and edit only their own, lower-ranked people, and their own invitees; never higher-ranked people.",financialSelf:"You",editFinancial:"Edit financial settings",saveFinancial:"Save financial settings",financialSaved:"Financial settings saved.",userPermsTitle:"User permissions",userDefinitionsTitle:"User definitions",memberUserRoleSettings:"User and role settings",userPermsNote:"Set each person’s permissions here. Only the organization manager can grant access management.",saveUserPerms:"Save permissions",userPermsSaved:"Permissions saved.",noAccessUsers:"No user yet."},
    fa:{permTitle:"دسترسی‌های این شخص",permInviteCheck:"امکان دعوت دارد",permNote:"تیک پیش‌فرض از تنظیمات مجموعه و نسبت به نقش برداشته می‌شود؛ تغییر آن برای این شخص استثنا می‌گذارد و برگرداندن به پیش‌فرض استثنا را پاک می‌کند.",permManageAccess:"مدیریت دسترسی‌ها",permEditFinancial:"تغییر مالی",financialSettingsTitle:"مالی",payItemsTitle:"اضافات و کسورات",financialReportsTitle:"گزارشات مالی",financialSettingsNote:"مدیر مجموعه اطلاعات مالی خودش و همه اعضا را می‌بیند و تغییر می‌دهد. شخص دارای این دسترسی فقط اطلاعات مالی خودش، افراد پایین‌تر و دعوت‌شده‌های خودش را می‌بیند و تغییر می‌دهد؛ افراد بالاتر را نمی‌بیند.",financialSelf:"خودتان",editFinancial:"ویرایش مالی",saveFinancial:"ذخیره مالی",financialSaved:"مالی ذخیره شد.",userPermsTitle:"دسترسی‌های کاربران",userDefinitionsTitle:"تعاریف کاربران",memberUserRoleSettings:"تنظیمات کاربر و نقش",userPermsNote:"دسترسی هر شخص را اینجا تنظیم کنید. فقط مدیر مجموعه می‌تواند مدیریت دسترسی‌ها را بدهد.",saveUserPerms:"ذخیره دسترسی‌ها",userPermsSaved:"دسترسی‌ها ذخیره شد.",noAccessUsers:"هنوز کاربری نیست."},
    tr:{permTitle:"Bu kişinin yetkileri",permInviteCheck:"Davet edebilir",permNote:"Onay kutusunun varsayılanı bu rol için kuruluş ayarlarından gelir. Değiştirmek yalnızca bu kişi için istisna koyar; varsayılana döndürmek istisnayı kaldırır.",permManageAccess:"İzinleri yönetme",permEditFinancial:"Mali ayarları düzenleme",financialSettingsTitle:"Mali",payItemsTitle:"Ekler ve kesintiler",financialReportsTitle:"Mali raporlar",financialSettingsNote:"Kuruluş yöneticisi kendi ve tüm üyelerin mali ayarlarını görebilir ve düzenleyebilir. Bu izne sahip kişi yalnızca kendisinin, altındakilerin ve kendi davetlilerinin ayarlarını görebilir ve düzenleyebilir; üsttekileri göremez.",financialSelf:"Siz",editFinancial:"Mali ayarları düzenle",saveFinancial:"Mali ayarları kaydet",financialSaved:"Mali ayarlar kaydedildi.",userPermsTitle:"Kullanıcı izinleri",userDefinitionsTitle:"Kullanıcı tanımları",memberUserRoleSettings:"Kullanıcı ve rol ayarları",userPermsNote:"Her kişinin izinlerini burada ayarlayın. İzin yönetimini yalnızca kuruluş yöneticisi verebilir.",saveUserPerms:"İzinleri kaydet",userPermsSaved:"İzinler kaydedildi.",noAccessUsers:"Henüz kullanıcı yok."},
    fr:{permTitle:"Autorisations de cette personne",permInviteCheck:"Peut inviter",permNote:"La case par défaut vient des réglages de l’organisation pour ce rôle. La changer met une exception pour cette personne seulement ; revenir au défaut efface l’exception.",permManageAccess:"Gérer les autorisations",permEditFinancial:"Modifier les réglages financiers",financialSettingsTitle:"Finances",payItemsTitle:"Ajouts et retenues",financialReportsTitle:"Rapports financiers",financialSettingsNote:"Le responsable de l’organisation peut voir et modifier ses réglages financiers et ceux de tous les membres. Une personne autorisée ne peut voir et modifier que les siens, ceux des personnes de rang inférieur et de ses invités ; jamais ceux des rangs supérieurs.",financialSelf:"Vous",editFinancial:"Modifier les réglages financiers",saveFinancial:"Enregistrer les réglages financiers",financialSaved:"Réglages financiers enregistrés.",userPermsTitle:"Autorisations des utilisateurs",userDefinitionsTitle:"Définitions des utilisateurs",memberUserRoleSettings:"Réglages utilisateur et rôle",userPermsNote:"Réglez ici les autorisations de chaque personne. Seul le responsable de l’organisation peut accorder la gestion des autorisations.",saveUserPerms:"Enregistrer les autorisations",userPermsSaved:"Autorisations enregistrées.",noAccessUsers:"Aucun utilisateur pour le moment."},
    az:{permTitle:"Bu şəxsin icazələri",permInviteCheck:"Dəvət edə bilər",permNote:"İşarənin standartı bu rol üçün təşkilat ayarlarından gəlir. Dəyişmək yalnız bu şəxs üçün istisna qoyur; standarta qaytarmaq istisnanı silir.",permManageAccess:"İcazələri idarə etmək",permEditFinancial:"Maliyyə parametrlərini dəyişmək",financialSettingsTitle:"Maliyyə",payItemsTitle:"Əlavələr və çıxılmalar",financialReportsTitle:"Maliyyə hesabatları",financialSettingsNote:"Təşkilat rəhbəri özünün və bütün üzvlərin maliyyə parametrlərini görə və dəyişə bilər. Bu icazəsi olan şəxs yalnız özünün, aşağı vəzifəlilərin və öz dəvətlilərinin parametrlərini görə və dəyişə bilər; yuxarı vəzifəliləri görə bilməz.",financialSelf:"Siz",editFinancial:"Maliyyə parametrlərini dəyiş",saveFinancial:"Maliyyə parametrlərini yadda saxla",financialSaved:"Maliyyə parametrləri yadda saxlanıldı.",userPermsTitle:"İstifadəçi icazələri",userDefinitionsTitle:"İstifadəçi tərifləri",memberUserRoleSettings:"İstifadəçi və rol ayarları",userPermsNote:"Hər şəxsin icazələrini burada təyin edin. İcazə idarəetməsini yalnız təşkilat rəhbəri verə bilər.",saveUserPerms:"İcazələri yadda saxla",userPermsSaved:"İcazələr yadda saxlanıldı.",noAccessUsers:"Hələ istifadəçi yoxdur."},
    es:{permTitle:"Permisos de esta persona",permInviteCheck:"Puede invitar",permNote:"La casilla por defecto viene de los ajustes de la organización para este rol. Cambiarla pone una excepción solo para esta persona; volver al defecto borra la excepción.",permManageAccess:"Gestionar permisos",permEditFinancial:"Editar ajustes financieros",financialSettingsTitle:"Finanzas",payItemsTitle:"Adiciones y deducciones",financialReportsTitle:"Informes financieros",financialSettingsNote:"El gerente de la organización puede ver y editar sus ajustes financieros y los de todos los miembros. Una persona con este permiso solo puede ver y editar los suyos, los de personas de rango inferior y los de sus invitados; nunca los de rangos superiores.",financialSelf:"Usted",editFinancial:"Editar ajustes financieros",saveFinancial:"Guardar ajustes financieros",financialSaved:"Ajustes financieros guardados.",userPermsTitle:"Permisos de usuarios",userDefinitionsTitle:"Definiciones de usuarios",memberUserRoleSettings:"Ajustes de usuario y rol",userPermsNote:"Ajuste aquí los permisos de cada persona. Solo el gerente de la organización puede conceder la gestión de permisos.",saveUserPerms:"Guardar permisos",userPermsSaved:"Permisos guardados.",noAccessUsers:"Aún no hay usuarios."},
    ru:{permTitle:"Права этого человека",permInviteCheck:"Может приглашать",permNote:"Галочка по умолчанию берётся из настроек организации для этой роли. Изменение делает исключение только для этого человека; возврат к значению по умолчанию убирает исключение.",permManageAccess:"Управление доступами",permEditFinancial:"Изменение финансовых настроек",financialSettingsTitle:"Финансы",payItemsTitle:"Надбавки и удержания",financialReportsTitle:"Финансовые отчёты",financialSettingsNote:"Руководитель организации может видеть и изменять свои финансовые настройки и настройки всех участников. Человек с этим разрешением может видеть и изменять только свои, людей ниже по иерархии и своих приглашённых; людей выше он не видит.",financialSelf:"Вы",editFinancial:"Изменить финансовые настройки",saveFinancial:"Сохранить финансовые настройки",financialSaved:"Финансовые настройки сохранены.",userPermsTitle:"Права пользователей",userDefinitionsTitle:"Определения пользователей",memberUserRoleSettings:"Настройки пользователя и роли",userPermsNote:"Настраивайте права каждого человека здесь. Управление доступами может дать только руководитель организации.",saveUserPerms:"Сохранить права",userPermsSaved:"Права сохранены.",noAccessUsers:"Пользователей пока нет."},
    ar:{permTitle:"صلاحيات هذا الشخص",permInviteCheck:"يمكنه الدعوة",permNote:"علامة الاختيار الافتراضية تأتي من إعدادات المنظمة لهذا الدور. تغييرها يضع استثناء لهذا الشخص فقط؛ وإعادتها إلى الافتراضي تمسح الاستثناء.",permManageAccess:"إدارة الصلاحيات",permEditFinancial:"تعديل الإعدادات المالية",financialSettingsTitle:"المالية",payItemsTitle:"الإضافات والخصومات",financialReportsTitle:"التقارير المالية",financialSettingsNote:"يمكن لمدير المنظمة رؤية وتعديل إعداداته المالية وإعدادات جميع الأعضاء. ويمكن للشخص صاحب هذه الصلاحية رؤية وتعديل إعداداته وإعدادات من هم أدنى منه ومدعويه فقط؛ ولا يرى من هم أعلى منه.",financialSelf:"أنت",editFinancial:"تعديل الإعدادات المالية",saveFinancial:"حفظ الإعدادات المالية",financialSaved:"تم حفظ الإعدادات المالية.",userPermsTitle:"صلاحيات المستخدمين",userDefinitionsTitle:"تعريفات المستخدمين",memberUserRoleSettings:"إعدادات المستخدم والدور",userPermsNote:"اضبط صلاحيات كل شخص هنا. لا يمكن منح إدارة الصلاحيات إلا لمدير المنظمة.",saveUserPerms:"حفظ الصلاحيات",userPermsSaved:"تم حفظ الصلاحيات.",noAccessUsers:"لا يوجد مستخدم بعد."},
    pa:{permTitle:"ਇਸ ਵਿਅਕਤੀ ਦੀਆਂ ਇਜਾਜ਼ਤਾਂ",permInviteCheck:"ਸੱਦਾ ਦੇ ਸਕਦਾ ਹੈ",permNote:"ਚੈੱਕ ਦਾ ਡਿਫਾਲਟ ਇਸ ਭੂਮਿਕਾ ਲਈ ਸੰਸਥਾ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਤੋਂ ਆਉਂਦਾ ਹੈ। ਬਦਲਣ ਨਾਲ ਸਿਰਫ਼ ਇਸ ਵਿਅਕਤੀ ਲਈ ਛੋਟ ਲੱਗਦੀ ਹੈ; ਡਿਫਾਲਟ ਤੇ ਵਾਪਸ ਕਰਨ ਨਾਲ ਛੋਟ ਮਿਟ ਜਾਂਦੀ ਹੈ।",permManageAccess:"ਇਜਾਜ਼ਤਾਂ ਦਾ ਪ੍ਰਬੰਧ",permEditFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਬਦਲਣਾ",financialSettingsTitle:"ਵਿੱਤੀ",payItemsTitle:"ਵਾਧੇ ਅਤੇ ਕਟੌਤੀਆਂ",financialReportsTitle:"ਵਿੱਤੀ ਰਿਪੋਰਟਾਂ",financialSettingsNote:"ਸੰਸਥਾ ਮੈਨੇਜਰ ਆਪਣੀਆਂ ਅਤੇ ਸਾਰੇ ਮੈਂਬਰਾਂ ਦੀਆਂ ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ। ਇਸ ਇਜਾਜ਼ਤ ਵਾਲਾ ਵਿਅਕਤੀ ਸਿਰਫ਼ ਆਪਣੀਆਂ, ਹੇਠਲੇ ਦਰਜੇ ਵਾਲਿਆਂ ਅਤੇ ਆਪਣੇ ਸੱਦੇ ਹੋਇਆਂ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ; ਉੱਪਰਲੇ ਦਰਜੇ ਵਾਲਿਆਂ ਨੂੰ ਨਹੀਂ ਦੇਖ ਸਕਦਾ।",financialSelf:"ਤੁਸੀਂ",editFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਬਦਲੋ",saveFinancial:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੋ",financialSaved:"ਵਿੱਤੀ ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ।",userPermsTitle:"ਵਰਤੋਂਕਾਰ ਇਜਾਜ਼ਤਾਂ",userDefinitionsTitle:"ਵਰਤੋਂਕਾਰ ਪਰਿਭਾਸ਼ਾਵਾਂ",memberUserRoleSettings:"ਵਰਤੋਂਕਾਰ ਅਤੇ ਭੂਮਿਕਾ ਸੈਟਿੰਗਾਂ",userPermsNote:"ਹਰ ਵਿਅਕਤੀ ਦੀਆਂ ਇਜਾਜ਼ਤਾਂ ਇੱਥੇ ਤੈਅ ਕਰੋ। ਇਜਾਜ਼ਤ ਪ੍ਰਬੰਧ ਸਿਰਫ਼ ਸੰਸਥਾ ਮੈਨੇਜਰ ਦੇ ਸਕਦਾ ਹੈ।",saveUserPerms:"ਇਜਾਜ਼ਤਾਂ ਸੰਭਾਲੋ",userPermsSaved:"ਇਜਾਜ਼ਤਾਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ।",noAccessUsers:"ਅਜੇ ਕੋਈ ਵਰਤੋਂਕਾਰ ਨਹੀਂ।"},
    hi:{permTitle:"इस व्यक्ति की अनुमतियाँ",permInviteCheck:"आमंत्रित कर सकता है",permNote:"चेक का डिफ़ॉल्ट इस भूमिका के लिए संगठन की सेटिंग से आता है। बदलने से केवल इस व्यक्ति के लिए अपवाद लगता है; डिफ़ॉल्ट पर लौटाने से अपवाद मिट जाता है।",permManageAccess:"अनुमतियाँ प्रबंधित करें",permEditFinancial:"वित्तीय सेटिंग बदलना",financialSettingsTitle:"वित्तीय",payItemsTitle:"अतिरिक्त राशि और कटौतियाँ",financialReportsTitle:"वित्तीय रिपोर्ट",financialSettingsNote:"संगठन प्रबंधक अपनी और सभी सदस्यों की वित्तीय सेटिंग देख और बदल सकता है। इस अनुमति वाला व्यक्ति केवल अपनी, निम्न श्रेणी के लोगों और अपने आमंत्रितों की सेटिंग देख और बदल सकता है; उच्च श्रेणी के लोगों को नहीं देख सकता।",financialSelf:"आप",editFinancial:"वित्तीय सेटिंग बदलें",saveFinancial:"वित्तीय सेटिंग सहेजें",financialSaved:"वित्तीय सेटिंग सहेजी गई।",userPermsTitle:"उपयोगकर्ता अनुमतियाँ",userDefinitionsTitle:"उपयोगकर्ता परिभाषाएँ",memberUserRoleSettings:"उपयोगकर्ता और भूमिका सेटिंग",userPermsNote:"हर व्यक्ति की अनुमतियाँ यहाँ तय करें। अनुमति प्रबंधन केवल संगठन प्रबंधक दे सकता है।",saveUserPerms:"अनुमतियाँ सहेजें",userPermsSaved:"अनुमतियाँ सहेजी गईं।",noAccessUsers:"अभी कोई उपयोगकर्ता नहीं है।"},
    zh:{permTitle:"此人的权限",permInviteCheck:"可以邀请",permNote:"勾选默认值来自组织对该角色的设置。更改只为此人设置例外；恢复默认会清除例外。",permManageAccess:"管理权限",permEditFinancial:"编辑财务设置",financialSettingsTitle:"财务",payItemsTitle:"加款和扣款",financialReportsTitle:"财务报告",financialSettingsNote:"组织经理可以查看和编辑自己及所有成员的财务设置。拥有此权限的人只能查看和编辑自己、级别较低者及其邀请者的设置；不能查看级别较高者。",financialSelf:"您",editFinancial:"编辑财务设置",saveFinancial:"保存财务设置",financialSaved:"财务设置已保存。",userPermsTitle:"用户权限",userDefinitionsTitle:"用户定义",memberUserRoleSettings:"用户和角色设置",userPermsNote:"在此设置每个人的权限。只有组织经理可以授予权限管理。",saveUserPerms:"保存权限",userPermsSaved:"权限已保存。",noAccessUsers:"尚无用户。"},
    it:{permTitle:"Autorizzazioni di questa persona",permInviteCheck:"Può invitare",permNote:"La spunta predefinita viene dalle impostazioni dell’organizzazione per questo ruolo. Cambiarla mette un’eccezione solo per questa persona; tornare al predefinito cancella l’eccezione.",permManageAccess:"Gestisci permessi",permEditFinancial:"Modifica impostazioni finanziarie",financialSettingsTitle:"Finanze",payItemsTitle:"Voci aggiuntive e detrazioni",financialReportsTitle:"Rapporti finanziari",financialSettingsNote:"Il responsabile dell’organizzazione può vedere e modificare le proprie impostazioni finanziarie e quelle di tutti i membri. Chi ha questo permesso può vedere e modificare solo le proprie, quelle delle persone di rango inferiore e dei propri invitati; mai quelle dei ranghi superiori.",financialSelf:"Tu",editFinancial:"Modifica impostazioni finanziarie",saveFinancial:"Salva impostazioni finanziarie",financialSaved:"Impostazioni finanziarie salvate.",userPermsTitle:"Permessi utenti",userDefinitionsTitle:"Definizioni utenti",memberUserRoleSettings:"Impostazioni utente e ruolo",userPermsNote:"Imposta qui i permessi di ogni persona. Solo il responsabile dell’organizzazione può concedere la gestione dei permessi.",saveUserPerms:"Salva permessi",userPermsSaved:"Permessi salvati.",noAccessUsers:"Nessun utente per ora."},
    tl:{permTitle:"Mga pahintulot ng taong ito",permInviteCheck:"Maaaring mag-imbita",permNote:"Ang default ng check ay galing sa settings ng organisasyon para sa role na ito. Ang pagbabago ay exception para sa taong ito lang; ang pagbabalik sa default ay nagbubura ng exception.",permManageAccess:"Pamahalaan ang mga pahintulot",permEditFinancial:"I-edit ang mga setting ng pananalapi",financialSettingsTitle:"Pananalapi",payItemsTitle:"Mga dagdag at kaltas",financialReportsTitle:"Mga ulat pananalapi",financialSettingsNote:"Maaaring makita at i-edit ng manager ng organisasyon ang sarili niyang mga setting ng pananalapi at ng lahat ng miyembro. Ang taong may pahintulot na ito ay maaari lamang makita at i-edit ang sa sarili, sa mas mababang ranggo, at sa sarili niyang mga inimbita; hindi kailanman ang mas mataas na ranggo.",financialSelf:"Ikaw",editFinancial:"I-edit ang mga setting ng pananalapi",saveFinancial:"I-save ang mga setting ng pananalapi",financialSaved:"Na-save ang mga setting ng pananalapi.",userPermsTitle:"Mga pahintulot ng user",userDefinitionsTitle:"Mga kahulugan ng user",memberUserRoleSettings:"Settings ng user at role",userPermsNote:"Itakda dito ang pahintulot ng bawat tao. Tanging manager ng organisasyon ang maaaring magbigay ng pamamahala ng pahintulot.",saveUserPerms:"I-save ang mga pahintulot",userPermsSaved:"Na-save ang mga pahintulot.",noAccessUsers:"Wala pang user."},
    uk:{permTitle:"Дозволи цієї людини",permInviteCheck:"Може запрошувати",permNote:"Позначка за замовчуванням береться з налаштувань організації для цієї ролі. Зміна робить виняток лише для цієї людини; повернення до значення за замовчуванням прибирає виняток.",permManageAccess:"Керування доступами",permEditFinancial:"Зміна фінансових налаштувань",financialSettingsTitle:"Фінанси",payItemsTitle:"Додаткові нарахування та відрахування",financialReportsTitle:"Фінансові звіти",financialSettingsNote:"Керівник організації може бачити й змінювати свої фінансові налаштування та налаштування всіх учасників. Особа з цим дозволом може бачити й змінювати лише свої, людей нижчого рангу та своїх запрошених; людей вищого рангу вона не бачить.",financialSelf:"Ви",editFinancial:"Змінити фінансові налаштування",saveFinancial:"Зберегти фінансові налаштування",financialSaved:"Фінансові налаштування збережено.",userPermsTitle:"Дозволи користувачів",userDefinitionsTitle:"Визначення користувачів",memberUserRoleSettings:"Налаштування користувача і ролі",userPermsNote:"Налаштовуйте дозволи кожної людини тут. Керування доступами може надати лише керівник організації.",saveUserPerms:"Зберегти дозволи",userPermsSaved:"Дозволи збережено.",noAccessUsers:"Користувачів ще немає."}
  };
  /* ورژن 2.41: مدیر بالایی افراد زیری را با دعوت‌کننده‌شان می‌بیند
     (Davoud: «مدیر بالایی امکان مشاهده هم افراد زیری به همراه اینکه
     عضو را چه کسی دعوت کرده را ببیند»). */
  var ORG_MEMBERS_STR = {
    en:{orgMembersTitle:"Organization members",membersReportTitle:"Organization members report",memberListTitle:"Member list",invitedByLabel:"Invited by",noOrgMembers:"No members.",noInvitedMembers:"You have not invited anyone."},
    fa:{orgMembersTitle:"اعضای مجموعه",membersReportTitle:"گزارش اعضای مجموعه",memberListTitle:"فهرست اعضا",invitedByLabel:"دعوت‌کننده",noOrgMembers:"عضوی وجود ندارد.",noInvitedMembers:"کسی را دعوت نکرده اید."},
    tr:{orgMembersTitle:"Kuruluş üyeleri",membersReportTitle:"Kuruluş üyeleri raporu",memberListTitle:"Üye listesi",invitedByLabel:"Davet eden",noOrgMembers:"Üye yok.",noInvitedMembers:"Kimseyi davet etmediniz."},
    fr:{orgMembersTitle:"Membres de l’organisation",membersReportTitle:"Rapport des membres de l’organisation",invitedByLabel:"Invité par",noOrgMembers:"Aucun membre.",noInvitedMembers:"Vous n’avez invité personne."},
    az:{orgMembersTitle:"Təşkilat üzvləri",membersReportTitle:"Təşkilat üzvləri hesabatı",invitedByLabel:"Dəvət edən",noOrgMembers:"Üzv yoxdur.",noInvitedMembers:"Heç kimi dəvət etməmisiniz."},
    es:{orgMembersTitle:"Miembros de la organización",membersReportTitle:"Informe de miembros de la organización",invitedByLabel:"Invitado por",noOrgMembers:"No hay miembros.",noInvitedMembers:"No ha invitado a nadie."},
    ru:{orgMembersTitle:"Участники организации",membersReportTitle:"Отчёт по участникам организации",invitedByLabel:"Пригласил",noOrgMembers:"Участников нет.",noInvitedMembers:"Вы никого не приглашали."},
    ar:{orgMembersTitle:"أعضاء المنظمة",membersReportTitle:"تقرير أعضاء المنظمة",invitedByLabel:"دعاه",noOrgMembers:"لا يوجد أعضاء.",noInvitedMembers:"لم تدع أحدا."},
    pa:{orgMembersTitle:"ਸੰਸਥਾ ਦੇ ਮੈਂਬਰ",membersReportTitle:"ਸੰਸਥਾ ਮੈਂਬਰ ਰਿਪੋਰਟ",invitedByLabel:"ਸੱਦਾ ਦੇਣ ਵਾਲਾ",noOrgMembers:"ਕੋਈ ਮੈਂਬਰ ਨਹੀਂ।",noInvitedMembers:"ਤੁਸੀਂ ਕਿਸੇ ਨੂੰ ਸੱਦਾ ਨਹੀਂ ਦਿੱਤਾ।"},
    hi:{orgMembersTitle:"संगठन के सदस्य",membersReportTitle:"संगठन सदस्य रिपोर्ट",invitedByLabel:"आमंत्रित करने वाला",noOrgMembers:"कोई सदस्य नहीं है।",noInvitedMembers:"आपने किसी को आमंत्रित नहीं किया है।"},
    zh:{orgMembersTitle:"组织成员",membersReportTitle:"组织成员报告",invitedByLabel:"邀请人",noOrgMembers:"没有成员。",noInvitedMembers:"您还没有邀请任何人。"},
    it:{orgMembersTitle:"Membri dell’organizzazione",membersReportTitle:"Rapporto membri dell’organizzazione",invitedByLabel:"Invitato da",noOrgMembers:"Nessun membro.",noInvitedMembers:"Non hai invitato nessuno."},
    tl:{orgMembersTitle:"Mga miyembro ng organisasyon",membersReportTitle:"Ulat ng mga miyembro ng organisasyon",invitedByLabel:"Nag-imbita",noOrgMembers:"Walang miyembro.",noInvitedMembers:"Wala kang inimbitahan."},
    uk:{orgMembersTitle:"Учасники організації",membersReportTitle:"Звіт по учасниках організації",invitedByLabel:"Запросив",noOrgMembers:"Учасників немає.",noInvitedMembers:"Ви нікого не запрошували."}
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
    en:{settingsSetup:"Saving your personal settings needs the one-time database update in supabase/per-user-settings.sql and supabase/invite-roles-govern.sql. Run those files once in Supabase SQL Editor, then save again.",reportPhotoLanguageSetup:"Saving the shared language needs the one-time database update in supabase/report-photo-language.sql. Run that file once in Supabase SQL Editor, then save again."},
    fa:{settingsSetup:"ذخیره تنظیمات شخصی شما به به‌روزرسانی یک‌باره دیتابیس در supabase/per-user-settings.sql و supabase/invite-roles-govern.sql نیاز دارد. آن فایل‌ها را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.",reportPhotoLanguageSetup:"ذخیره زبان مشترک به به‌روزرسانی یک‌باره دیتابیس در supabase/report-photo-language.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید، بعد دوباره ذخیره کنید."},
    tr:{settingsSetup:"Kişisel ayarlarınızı kaydetmek için supabase/per-user-settings.sql ve supabase/invite-roles-govern.sql tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar kaydedin.",reportPhotoLanguageSetup:"Ortak dili kaydetmek, supabase/report-photo-language.sql içindeki tek seferlik veritabanı güncellemesini gerektirir. Dosyayı Supabase SQL Editor içinde bir kez çalıştırın, sonra tekrar kaydedin."},
    fr:{reportPhotoLanguageSetup:"Enregistrer la langue commune demande la mise à jour unique dans supabase/report-photo-language.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez de nouveau."},
    az:{reportPhotoLanguageSetup:"Ortaq dili saxlamaq supabase/report-photo-language.sql faylındakı birdəfəlik yeniləməni tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən saxlayın."},
    es:{reportPhotoLanguageSetup:"Guardar el idioma común necesita la actualización única de supabase/report-photo-language.sql. Ejecute ese archivo una vez en Supabase SQL Editor y guarde de nuevo."},
    ru:{reportPhotoLanguageSetup:"Для сохранения общего языка нужно разовое обновление из supabase/report-photo-language.sql. Выполните файл один раз в Supabase SQL Editor и сохраните снова."},
    ar:{reportPhotoLanguageSetup:"حفظ اللغة المشتركة يحتاج إلى التحديث لمرة واحدة في supabase/report-photo-language.sql. شغل الملف مرة واحدة في Supabase SQL Editor ثم احفظ من جديد."},
    pa:{reportPhotoLanguageSetup:"ਸਾਂਝੀ ਭਾਸ਼ਾ ਸੰਭਾਲਣ ਲਈ supabase/report-photo-language.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ ਅਤੇ ਫਿਰ ਸੰਭਾਲੋ।"},
    hi:{reportPhotoLanguageSetup:"साझा भाषा सहेजने के लिए supabase/report-photo-language.sql में एक बार का अपडेट चाहिए। फ़ाइल Supabase SQL Editor में एक बार चलाएँ और फिर सहेजें।"},
    zh:{reportPhotoLanguageSetup:"保存共同语言需要 supabase/report-photo-language.sql 中的一次性更新。请在 Supabase SQL Editor 中运行该文件一次，然后重新保存。"},
    it:{reportPhotoLanguageSetup:"Salvare la lingua comune richiede l’aggiornamento unico in supabase/report-photo-language.sql. Esegui il file una volta in Supabase SQL Editor, poi salva di nuovo."},
    tl:{reportPhotoLanguageSetup:"Ang pag-save ng pinagsamang wika ay nangangailangan ng isang beses na update sa supabase/report-photo-language.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, tapos i-save ulit."},
    uk:{reportPhotoLanguageSetup:"Для збереження спільної мови потрібне разове оновлення з supabase/report-photo-language.sql. Виконайте файл один раз у Supabase SQL Editor і збережіть знову."}
  };
  /* ورژن 2.55: مجموعه‌ها برای مدیر برنامه (Davoud Dec 20:
     «مجموعه ها را نشان دهد و حذف ویرایش و بلاک داشته باشد»). */
  var ORG_LIST_STR={
    en:{accessTab:"Permissions",definitionsTab:"Definitions",orgsTab:"Organizations",orgListSearch:"Search organizations by name",orgListNoMatch:"No organization matches your search.",orgName:"Organization name",currency:"Currency",timezone:"Timezone",editOrg:"Edit organization",saveOrg:"Save organization",orgDelete:"Delete organization",orgBlock:"Block",orgUnblock:"Unblock",orgBlockedChip:"Blocked",closeSheet:"Close"},
    fa:{accessTab:"دسترسی‌ها",definitionsTab:"تعاریف",orgsTab:"مجموعه‌ها",orgListSearch:"جستجوی مجموعه با نام",orgListNoMatch:"مجموعه‌ای با این جستجو پیدا نشد.",orgName:"نام مجموعه",currency:"ارز",timezone:"منطقه‌ی زمانی",editOrg:"ویرایش مجموعه",saveOrg:"ذخیره مجموعه",orgDelete:"حذف مجموعه",orgBlock:"بلاک",orgUnblock:"رفع بلاک",orgBlockedChip:"بلاک‌شده",closeSheet:"بستن"},
    tr:{accessTab:"İzinler",definitionsTab:"Tanımlar",orgsTab:"Kuruluşlar",orgListSearch:"Kuruluşları ada göre ara",orgListNoMatch:"Aramanızla eşleşen kuruluş yok.",orgName:"Kuruluş adı",currency:"Para birimi",timezone:"Saat dilimi",editOrg:"Kuruluşu düzenle",saveOrg:"Kuruluşu kaydet",orgDelete:"Kuruluşu sil",orgBlock:"Engelle",orgUnblock:"Engeli kaldır",orgBlockedChip:"Engellendi",closeSheet:"Kapat"},
    fr:{accessTab:"Autorisations",definitionsTab:"Définitions",orgsTab:"Organisations",orgListSearch:"Rechercher une organisation par nom",orgListNoMatch:"Aucune organisation ne correspond.",orgName:"Nom de l’organisation",currency:"Devise",timezone:"Fuseau horaire",editOrg:"Modifier l’organisation",saveOrg:"Enregistrer l’organisation",orgDelete:"Supprimer l’organisation",orgBlock:"Bloquer",orgUnblock:"Débloquer",orgBlockedChip:"Bloquée",closeSheet:"Fermer"},
    az:{accessTab:"İcazələr",definitionsTab:"Təriflər",orgsTab:"Təşkilatlar",orgListSearch:"Təşkilatı ada görə axtar",orgListNoMatch:"Axtarışa uyğun təşkilat yoxdur.",orgName:"Təşkilat adı",currency:"Valyuta",timezone:"Saat qurşağı",editOrg:"Təşkilatı redaktə et",saveOrg:"Təşkilatı yadda saxla",orgDelete:"Təşkilatı sil",orgBlock:"Blokla",orgUnblock:"Bloku aç",orgBlockedChip:"Bloklanıb",closeSheet:"Bağla"},
    es:{accessTab:"Permisos",definitionsTab:"Definiciones",orgsTab:"Organizaciones",orgListSearch:"Buscar organizaciones por nombre",orgListNoMatch:"Ninguna organización coincide.",orgName:"Nombre de la organización",currency:"Moneda",timezone:"Zona horaria",editOrg:"Editar organización",saveOrg:"Guardar organización",orgDelete:"Eliminar organización",orgBlock:"Bloquear",orgUnblock:"Desbloquear",orgBlockedChip:"Bloqueada",closeSheet:"Cerrar"},
    ru:{accessTab:"Разрешения",definitionsTab:"Определения",orgsTab:"Организации",orgListSearch:"Поиск организации по названию",orgListNoMatch:"Организация не найдена.",orgName:"Название организации",currency:"Валюта",timezone:"Часовой пояс",editOrg:"Изменить организацию",saveOrg:"Сохранить организацию",orgDelete:"Удалить организацию",orgBlock:"Заблокировать",orgUnblock:"Разблокировать",orgBlockedChip:"Заблокирована",closeSheet:"Закрыть"},
    ar:{accessTab:"الصلاحيات",definitionsTab:"التعريفات",orgsTab:"المنظمات",orgListSearch:"ابحث عن منظمة بالاسم",orgListNoMatch:"لا توجد منظمة مطابقة.",orgName:"اسم المنظمة",currency:"العملة",timezone:"المنطقة الزمنية",editOrg:"تعديل المنظمة",saveOrg:"حفظ المنظمة",orgDelete:"حذف المنظمة",orgBlock:"حظر",orgUnblock:"إلغاء الحظر",orgBlockedChip:"محظورة",closeSheet:"إغلاق"},
    pa:{accessTab:"ਇਜਾਜ਼ਤਾਂ",definitionsTab:"ਪਰਿਭਾਸ਼ਾਵਾਂ",orgsTab:"ਸੰਸਥਾਵਾਂ",orgListSearch:"ਨਾਂ ਨਾਲ ਸੰਸਥਾ ਲੱਭੋ",orgListNoMatch:"ਕੋਈ ਸੰਸਥਾ ਮੇਲ ਨਹੀਂ ਖਾਂਦੀ।",orgName:"ਸੰਸਥਾ ਦਾ ਨਾਂ",currency:"ਮੁਦਰਾ",timezone:"ਸਮਾਂ ਖੇਤਰ",editOrg:"ਸੰਸਥਾ ਬਦਲੋ",saveOrg:"ਸੰਸਥਾ ਸੰਭਾਲੋ",orgDelete:"ਸੰਸਥਾ ਮਿਟਾਓ",orgBlock:"ਬਲਾਕ",orgUnblock:"ਬਲਾਕ ਹਟਾਓ",orgBlockedChip:"ਬਲਾਕ ਕੀਤੀ",closeSheet:"ਬੰਦ ਕਰੋ"},
    hi:{accessTab:"अनुमतियाँ",definitionsTab:"परिभाषाएँ",orgsTab:"संगठन",orgListSearch:"नाम से संगठन खोजें",orgListNoMatch:"कोई संगठन मेल नहीं खाता।",orgName:"संगठन का नाम",currency:"मुद्रा",timezone:"समय क्षेत्र",editOrg:"संगठन बदलें",saveOrg:"संगठन सहेजें",orgDelete:"संगठन हटाएँ",orgBlock:"ब्लॉक",orgUnblock:"ब्लॉक हटाएँ",orgBlockedChip:"ब्लॉक किया गया",closeSheet:"बंद करें"},
    zh:{accessTab:"权限",definitionsTab:"定义",orgsTab:"组织",orgListSearch:"按名称搜索组织",orgListNoMatch:"没有符合的组织。",orgName:"组织名称",currency:"货币",timezone:"时区",editOrg:"编辑组织",saveOrg:"保存组织",orgDelete:"删除组织",orgBlock:"封锁",orgUnblock:"解除封锁",orgBlockedChip:"已封锁",closeSheet:"关闭"},
    it:{accessTab:"Permessi",definitionsTab:"Definizioni",orgsTab:"Organizzazioni",orgListSearch:"Cerca organizzazioni per nome",orgListNoMatch:"Nessuna organizzazione corrisponde.",orgName:"Nome organizzazione",currency:"Valuta",timezone:"Fuso orario",editOrg:"Modifica organizzazione",saveOrg:"Salva organizzazione",orgDelete:"Elimina organizzazione",orgBlock:"Blocca",orgUnblock:"Sblocca",orgBlockedChip:"Bloccata",closeSheet:"Chiudi"},
    tl:{accessTab:"Pahintulot",definitionsTab:"Kahulugan",orgsTab:"Mga organisasyon",orgListSearch:"Maghanap ng organisasyon ayon sa pangalan",orgListNoMatch:"Walang organisasyong tumutugma.",orgName:"Pangalan ng organisasyon",currency:"Pera",timezone:"Time zone",editOrg:"I-edit ang organisasyon",saveOrg:"I-save ang organisasyon",orgDelete:"Tanggalin ang organisasyon",orgBlock:"I-block",orgUnblock:"Alisin ang block",orgBlockedChip:"Naka-block",closeSheet:"Isara"},
    uk:{accessTab:"Дозволи",definitionsTab:"Визначення",orgsTab:"Організації",orgListSearch:"Пошук організації за назвою",orgListNoMatch:"Організацію не знайдено.",orgName:"Назва організації",currency:"Валюта",timezone:"Часовий пояс",editOrg:"Редагувати організацію",saveOrg:"Зберегти організацію",orgDelete:"Видалити організацію",orgBlock:"Заблокувати",orgUnblock:"Розблокувати",orgBlockedChip:"Заблоковано",closeSheet:"Закрити"}
  };
  /* ورژن 2.69: نقش‌های عمومی و اختصاصی مجموعه‌ها (Davoud Dec 21:
     «نقش های عمومی و همگانی را که در مجموعه ها وجود دارد وارد کن
     درضمن امکان ایجاد نقش های اختصاصی برای مدیران مجموعه ها را
     هم فراهم کن»). مدیر برنامه fixed/separate, never an org role. */
  /* ورژن 2.71: زبان مجموعه در فرم ساخت/ویرایش (Davoud Dec 21:
     «زبان را اینجا اضافه کنی میشود زبان مجموعه»). */
  var ORG_LANG_STR={
    en:{orgLanguage:"Shared organization language",orgLanguageNote:"One shared default for clock-photo/report and invitation language. Each department follows it; the organization manager can edit a department default.",branchLanguage:"Shared department language",branchLanguageNote:"One shared default for this department’s clock-photo/report and invitations. Leave it following to follow the organization language.",branchLanguageInherited:"Follow organization",inviteDefaultManagerNote:"Edit the invitation template text here. The default language comes from the organization, or from the selected department.",inviteLangDefaultNote:"The default follows the selected department; with all or several departments it follows the organization. You can change it for this invitation only."},
    fa:{orgLanguage:"زبان مشترک مجموعه",orgLanguageNote:"یک پیش‌فرض مشترک برای زبان عکس و گزارش ورود و خروج و دعوت‌نامه. هر بخش همان پیش‌فرض را می‌گیرد و مدیر مجموعه می‌تواند پیش‌فرض هر بخش را ویرایش کند.",branchLanguage:"زبان مشترک بخش",branchLanguageNote:"یک پیش‌فرض مشترک برای زبان عکس و گزارش و دعوت‌نامه‌های همین بخش. اگر همان پیش‌فرض بماند، زبان مجموعه می‌شود.",branchLanguageInherited:"همان پیش‌فرض مجموعه",inviteDefaultManagerNote:"متن قالب دعوت‌نامه را اینجا ویرایش کنید. زبان پیش‌فرض از مجموعه یا بخش انتخاب‌شده می‌آید.",inviteLangDefaultNote:"پیش‌فرض از بخش انتخاب‌شده می‌آید؛ برای همه یا چند بخش، از مجموعه می‌آید. می‌توانید فقط برای همین دعوت عوضش کنید."},
    tr:{orgLanguage:"Ortak kuruluş dili",orgLanguageNote:"Giriş-çıkış fotoğrafı/raporu ve davet dili için tek ortak varsayılan. Her bölüm bunu takip eder; kuruluş yöneticisi bölüm varsayılanını düzenleyebilir.",branchLanguage:"Ortak bölüm dili",branchLanguageNote:"Bu bölümün giriş-çıkış fotoğrafı/raporu ve davetleri için tek ortak varsayılan. Takip olarak bırakılırsa kuruluş dilini izler.",branchLanguageInherited:"Kuruluş varsayılanı",inviteDefaultManagerNote:"Davet şablonu metnini burada düzenleyin. Varsayılan dil kuruluştan veya seçili bölümden gelir.",inviteLangDefaultNote:"Varsayılan seçili bölümü izler; tümü veya birkaç bölümde kuruluşu izler. Yalnızca bu davet için değiştirebilirsiniz."},
    fr:{orgLanguage:"Langue commune de l’organisation",orgLanguageNote:"Un seul défaut commun pour la photo/rapport de pointage et l’invitation. Chaque département le suit; le responsable peut modifier le défaut d’un département.",branchLanguage:"Langue commune du département",branchLanguageNote:"Un seul défaut commun pour la photo/rapport de pointage et les invitations de ce département. Laissez le suivi pour suivre l’organisation.",branchLanguageInherited:"Suivre l’organisation",inviteDefaultManagerNote:"Modifiez ici le texte du modèle d’invitation. La langue par défaut vient de l’organisation ou du département choisi.",inviteLangDefaultNote:"Le défaut suit le département choisi; pour tous ou plusieurs, il suit l’organisation. Vous pouvez le changer pour cette invitation seulement."},
    az:{orgLanguage:"Təşkilatın ortaq dili",orgLanguageNote:"Giriş-çıxış fotosu/hesabatı və dəvət dili üçün bir ortaq standart. Hər bölmə onu izləyir; təşkilat rəhbəri bölmə standartını redaktə edə bilər.",branchLanguage:"Bölmənin ortaq dili",branchLanguageNote:"Bu bölmənin giriş-çıxış fotosu/hesabatı və dəvətləri üçün bir ortaq standart. İzləmə kimi qalarsa təşkilat dilini izləyir.",branchLanguageInherited:"Təşkilatı izlə",inviteDefaultManagerNote:"Dəvət şablonu mətnini burada redaktə edin. Standart dil təşkilatdan və ya seçilmiş bölmədən gəlir.",inviteLangDefaultNote:"Standart seçilmiş bölməni izləyir; hamısı və ya bir neçə bölmədə təşkilatı izləyir. Yalnız bu dəvət üçün dəyişə bilərsiniz."},
    es:{orgLanguage:"Idioma común de la organización",orgLanguageNote:"Un único valor común para la foto/informe de fichaje y la invitación. Cada departamento lo sigue; el gerente puede editar el valor de un departamento.",branchLanguage:"Idioma común del departamento",branchLanguageNote:"Un único valor común para la foto/informe de fichaje y las invitaciones de este departamento. Déjelo siguiendo para seguir a la organización.",branchLanguageInherited:"Seguir a la organización",inviteDefaultManagerNote:"Edite aquí el texto de la plantilla. El idioma predeterminado viene de la organización o del departamento elegido.",inviteLangDefaultNote:"El valor sigue al departamento elegido; con todos o varios sigue a la organización. Puede cambiarlo solo para esta invitación."},
    ru:{orgLanguage:"Общий язык организации",orgLanguageNote:"Один общий язык по умолчанию для фото/отчёта отметок и приглашения. Каждый отдел следует ему; руководитель может изменить значение отдела.",branchLanguage:"Общий язык отдела",branchLanguageNote:"Один общий язык по умолчанию для фото/отчёта отметок и приглашений этого отдела. Оставьте следование, чтобы следовать организации.",branchLanguageInherited:"Следовать организации",inviteDefaultManagerNote:"Здесь редактируется текст шаблона приглашения. Язык по умолчанию берётся из организации или выбранного отдела.",inviteLangDefaultNote:"Значение следует выбранному отделу; для всех или нескольких — организации. Его можно изменить только для этого приглашения."},
    ar:{orgLanguage:"لغة المنظمة المشتركة",orgLanguageNote:"افتراضي واحد مشترك للغة صورة/تقرير الحضور والدعوة. يتبعه كل قسم، ويمكن لمدير المنظمة تعديل افتراضي القسم.",branchLanguage:"لغة القسم المشتركة",branchLanguageNote:"افتراضي واحد مشترك لصورة/تقرير الحضور ودعوات هذا القسم. اتركه متابَعًا ليتبع لغة المنظمة.",branchLanguageInherited:"اتباع المؤسسة",inviteDefaultManagerNote:"عدّل نص قالب الدعوة هنا. تأتي اللغة الافتراضية من المنظمة أو القسم المحدد.",inviteLangDefaultNote:"يتبع الافتراضي القسم المحدد؛ ومع الكل أو عدة أقسام يتبع المنظمة. يمكنك تغييره لهذه الدعوة فقط."},
    pa:{orgLanguage:"ਸੰਸਥਾ ਦੀ ਸਾਂਝੀ ਭਾਸ਼ਾ",orgLanguageNote:"ਕਲਾਕ ਫੋਟੋ/ਰਿਪੋਰਟ ਅਤੇ ਸੱਦੇ ਲਈ ਇੱਕ ਸਾਂਝਾ ਮੂਲ। ਹਰ ਵਿਭਾਗ ਇਸਦੀ ਪਾਲਣਾ ਕਰਦਾ ਹੈ; ਮੈਨੇਜਰ ਵਿਭਾਗ ਦਾ ਮੂਲ ਬਦਲ ਸਕਦਾ ਹੈ।",branchLanguage:"ਵਿਭਾਗ ਦੀ ਸਾਂਝੀ ਭਾਸ਼ਾ",branchLanguageNote:"ਇਸ ਵਿਭਾਗ ਦੀ ਕਲਾਕ ਫੋਟੋ/ਰਿਪੋਰਟ ਅਤੇ ਸੱਦਿਆਂ ਲਈ ਇੱਕ ਸਾਂਝਾ ਮੂਲ। ਪਾਲਣਾ ਵਿੱਚ ਰੱਖਣ ਤੇ ਸੰਸਥਾ ਦੀ ਭਾਸ਼ਾ ਚੱਲੇਗੀ।",branchLanguageInherited:"ਸੰਸਥਾ ਦੀ ਪਾਲਣਾ",inviteDefaultManagerNote:"ਸੱਦਾ ਟੈਂਪਲੇਟ ਦਾ ਪਾਠ ਇੱਥੇ ਬਦਲੋ। ਮੂਲ ਭਾਸ਼ਾ ਸੰਸਥਾ ਜਾਂ ਚੁਣੇ ਵਿਭਾਗ ਤੋਂ ਆਉਂਦੀ ਹੈ।",inviteLangDefaultNote:"ਮੂਲ ਚੁਣੇ ਵਿਭਾਗ ਅਨੁਸਾਰ ਹੈ; ਸਭ ਜਾਂ ਕਈ ਵਿਭਾਗਾਂ ਲਈ ਸੰਸਥਾ ਅਨੁਸਾਰ। ਸਿਰਫ਼ ਇਸ ਸੱਦੇ ਲਈ ਬਦਲ ਸਕਦੇ ਹੋ।"},
    hi:{orgLanguage:"संगठन की साझा भाषा",orgLanguageNote:"क्लॉक फोटो/रिपोर्ट और निमंत्रण के लिए एक साझा डिफ़ॉल्ट। हर विभाग इसका पालन करता है; प्रबंधक विभाग का डिफ़ॉल्ट बदल सकता है।",branchLanguage:"विभाग की साझा भाषा",branchLanguageNote:"इस विभाग की क्लॉक फोटो/रिपोर्ट और निमंत्रणों के लिए एक साझा डिफ़ॉल्ट। पालन में छोड़ने पर संगठन की भाषा चलेगी।",branchLanguageInherited:"संगठन का पालन",inviteDefaultManagerNote:"निमंत्रण टेम्पलेट का पाठ यहाँ बदलें। डिफ़ॉल्ट भाषा संगठन या चुने विभाग से आती है।",inviteLangDefaultNote:"डिफ़ॉल्ट चुने विभाग के अनुसार है; सभी या कई विभागों के लिए संगठन के अनुसार। केवल इस निमंत्रण के लिए बदल सकते हैं।"},
    zh:{orgLanguage:"组织共同语言",orgLanguageNote:"打卡照片/报告和邀请共用一个默认语言。每个部门跟随它；组织经理可编辑部门默认值。",branchLanguage:"部门共同语言",branchLanguageNote:"此部门的打卡照片/报告和邀请共用一个默认语言。保持跟随则跟随组织语言。",branchLanguageInherited:"跟随组织",inviteDefaultManagerNote:"在此编辑邀请模板文本。默认语言来自组织或所选部门。",inviteLangDefaultNote:"默认值跟随所选部门；全部或多个部门时跟随组织。只能为本次邀请更改。"},
    it:{orgLanguage:"Lingua comune dell’organizzazione",orgLanguageNote:"Un unico valore comune per foto/report di timbratura e invito. Ogni reparto lo segue; il responsabile può modificare il valore del reparto.",branchLanguage:"Lingua comune del reparto",branchLanguageNote:"Un unico valore comune per foto/report di timbratura e inviti di questo reparto. Lascia Segui per seguire l’organizzazione.",branchLanguageInherited:"Segui l’organizzazione",inviteDefaultManagerNote:"Modifica qui il testo del modello di invito. La lingua predefinita viene dall’organizzazione o dal reparto scelto.",inviteLangDefaultNote:"Il valore segue il reparto scelto; con tutti o più reparti segue l’organizzazione. Puoi cambiarlo solo per questo invito."},
    tl:{orgLanguage:"Pinagsamang wika ng organisasyon",orgLanguageNote:"Isang pinagsamang default para sa clock photo/report at imbitasyon. Sumusunod dito ang bawat departamento; maaaring baguhin ng manager ang default ng departamento.",branchLanguage:"Pinagsamang wika ng departamento",branchLanguageNote:"Isang pinagsamang default para sa clock photo/report at mga imbitasyon ng departamentong ito. Iwanang sumusunod upang sumunod sa organisasyon.",branchLanguageInherited:"Sundin ang organisasyon",inviteDefaultManagerNote:"I-edit dito ang teksto ng template ng imbitasyon. Ang default na wika ay mula sa organisasyon o napiling departamento.",inviteLangDefaultNote:"Sumusunod ang default sa napiling departamento; sa lahat o ilan, sa organisasyon. Maaari itong baguhin para sa imbitasyong ito lang."},
    uk:{orgLanguage:"Спільна мова організації",orgLanguageNote:"Одне спільне значення для фото/звіту відміток і запрошення. Кожен відділ слідує йому; керівник може змінити значення відділу.",branchLanguage:"Спільна мова відділу",branchLanguageNote:"Одне спільне значення для фото/звіту відміток і запрошень цього відділу. Залиште слідування, щоб слідувати організації.",branchLanguageInherited:"Слідувати організації",inviteDefaultManagerNote:"Тут редагується текст шаблону запрошення. Мова за замовчуванням береться з організації або вибраного відділу.",inviteLangDefaultNote:"Значення слідує вибраному відділу; для всіх або кількох — організації. Його можна змінити лише для цього запрошення."}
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
  var COMMON_ROLE_STR={
    en:{hr:"HR / Human resources",salesperson:"Salesperson",warehouse_worker:"Warehouse worker",driver:"Driver",installer:"Installer",commonRolesTitle:"Common roles",commonRolesNote:"These roles exist in every organization. The program manager is separate and is not an organization role.",customRolesTitle:"Custom roles for this organization",customRolesNote:"Only this organization sees these roles. Its manager can create, edit and delete them.",customRoleName:"Custom role name",customRoleLevel:"Hierarchy level (1 is highest below the organization manager)",customRolePerms:"Permissions",permViewMembers:"View members",permViewReports:"View reports",permEditRecords:"Edit records",permDeleteRecords:"Delete records",permManageBranches:"Manage departments",permExportPayroll:"Export payroll",addCustomRole:"Add custom role",saveCustomRole:"Save custom role",customRoleSaved:"Custom role saved.",customRoleDeleted:"Custom role deleted.",confirmDeleteCustomRole:"Delete custom role {name}?",customRoleNameRequired:"Enter the custom role name.",customRoleSetup:"Custom roles need the one-time database update in supabase/custom-roles.sql. Run that file once in Supabase SQL Editor, then try again.",customRoleInUse:"This custom role is still used by a member or invitation. Change their role first, then delete it.",noCustomRoles:"No custom role yet.",roleLevel:"Level {level}",accessType:"Access type",accessRole:"Role",accessPerson:"Person",accessView:"View",accessAccess:"Access",accessSave:"Save access",accessSaved:"Access saved.",accessNote:"Choose an access type and a role. Access automatically includes view. These are role defaults for new users; personal exceptions stay.",accessManagerFixed:"The organization manager always has view and access.",accessCommonRole:"Common role",accessCustomRole:"Custom role",accessInvite:"Invitations",accessMembers:"Members",accessReports:"Reports and payroll export",accessRecords:"Records",accessDeleteRecords:"Delete records",accessBranches:"Departments",accessFinancial:"Financial",accessManage:"Access management",accessOnlyManagerGrant:"Only the organization manager can grant this access."},
    fa:{hr:"منابع انسانی",salesperson:"فروشنده",warehouse_worker:"انباردار",driver:"راننده",installer:"نصاب",commonRolesTitle:"نقش‌های عمومی",commonRolesNote:"این نقش‌ها در همه‌ی مجموعه‌ها هستند. مدیر برنامه جدا است و نقش مجموعه نیست.",customRolesTitle:"نقش‌های اختصاصی این مجموعه",customRolesNote:"فقط همین مجموعه این نقش‌ها را می‌بیند. مدیر همین مجموعه می‌تواند آن‌ها را بسازد، ویرایش و حذف کند.",customRoleName:"نام نقش اختصاصی",customRoleLevel:"سطح سلسله‌مراتب (۱ بالاترین سطح زیر مدیر مجموعه است)",customRolePerms:"دسترسی‌ها",permViewMembers:"دیدن اعضا",permViewReports:"دیدن گزارش‌ها",permEditRecords:"ویرایش رکوردها",permDeleteRecords:"حذف رکوردها",permManageBranches:"مدیریت بخش‌ها",permExportPayroll:"خروجی حقوق",addCustomRole:"افزودن نقش اختصاصی",saveCustomRole:"ذخیره نقش اختصاصی",customRoleSaved:"نقش اختصاصی ذخیره شد.",customRoleDeleted:"نقش اختصاصی حذف شد.",confirmDeleteCustomRole:"نقش اختصاصی {name} حذف شود؟",customRoleNameRequired:"نام نقش اختصاصی را وارد کنید.",customRoleSetup:"نقش‌های اختصاصی به به‌روزرسانی یک‌باره دیتابیس در supabase/custom-roles.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره تلاش کنید.",customRoleInUse:"این نقش اختصاصی هنوز برای یک عضو یا دعوتنامه استفاده می‌شود. اول نقش او را عوض کنید، بعد حذف کنید.",noCustomRoles:"هنوز نقش اختصاصی نیست.",roleLevel:"سطح {level}",accessType:"نوع دسترسی",accessRole:"نقش",accessPerson:"شخص",accessView:"مشاهده",accessAccess:"دسترسی",accessSave:"ذخیره دسترسی",accessSaved:"دسترسی ذخیره شد.",accessNote:"نوع دسترسی و نقش را انتخاب کنید. دسترسی، مشاهده را خودکار شامل می‌شود. این‌ها پیش‌فرض نقش برای کاربران جدید است و استثنای شخصی می‌ماند.",accessManagerFixed:"مدیر مجموعه همیشه مشاهده و دسترسی دارد.",accessCommonRole:"نقش عمومی",accessCustomRole:"نقش اختصاصی",accessInvite:"دعوت‌ها",accessMembers:"اعضا",accessReports:"گزارش‌ها و خروجی حقوق",accessRecords:"رکوردها",accessDeleteRecords:"حذف رکوردها",accessBranches:"بخش‌ها",accessFinancial:"مالی",accessManage:"مدیریت دسترسی‌ها",accessOnlyManagerGrant:"فقط مدیر مجموعه می‌تواند این دسترسی را بدهد."},
    tr:{hr:"İnsan kaynakları",salesperson:"Satış elemanı",warehouse_worker:"Depo görevlisi",driver:"Şoför",installer:"Montajcı",commonRolesTitle:"Genel roller",commonRolesNote:"Bu roller her kuruluşta vardır. Program yöneticisi ayrıdır ve kuruluş rolü değildir.",customRolesTitle:"Bu kuruluşa özel roller",customRolesNote:"Bu rolleri yalnızca bu kuruluş görür. Yöneticisi oluşturabilir, düzenleyebilir ve silebilir.",customRoleName:"Özel rol adı",customRoleLevel:"Hiyerarşi seviyesi (1, kuruluş yöneticisinin altındaki en yüksek seviyedir)",customRolePerms:"İzinler",permViewMembers:"Üyeleri görme",permViewReports:"Raporları görme",permEditRecords:"Kayıtları düzenleme",permDeleteRecords:"Kayıtları silme",permManageBranches:"Bölümleri yönetme",permExportPayroll:"Ücret çıktısı",addCustomRole:"Özel rol ekle",saveCustomRole:"Özel rolü kaydet",customRoleSaved:"Özel rol kaydedildi.",customRoleDeleted:"Özel rol silindi.",confirmDeleteCustomRole:"{name} özel rolü silinsin mi?",customRoleNameRequired:"Özel rol adını girin.",customRoleSetup:"Özel roller için supabase/custom-roles.sql dosyasındaki tek seferlik veritabanı güncellemesi gerekir. Dosyayı Supabase SQL Editor’da bir kez çalıştırıp tekrar deneyin.",customRoleInUse:"Bu özel rol hâlâ bir üye veya davette kullanılıyor. Önce rolünü değiştirin, sonra silin.",noCustomRoles:"Henüz özel rol yok.",roleLevel:"Seviye {level}"}
  };
  var INVITE_NOTICE_STR={
    en:{inviteNoticeTitle:"You have an invitation",inviteNoticeBody:"{org} invited you as {role}. Please accept the invitation below.",inviteNoticeClose:"Close and show invitation"},
    fa:{inviteNoticeTitle:"دعوتنامه دارید",inviteNoticeBody:"{org} شما را با نقش {role} دعوت کرده است. لطفا دعوت پایین را تایید کنید.",inviteNoticeClose:"بستن و نشان دادن دعوت"},
    tr:{inviteNoticeTitle:"Bir davetiniz var",inviteNoticeBody:"{org} sizi {role} olarak davet etti. Lütfen aşağıdaki daveti kabul edin.",inviteNoticeClose:"Kapat ve daveti göster"},
    fr:{inviteNoticeTitle:"Vous avez une invitation",inviteNoticeBody:"{org} vous a invité comme {role}. Veuillez accepter l’invitation ci-dessous.",inviteNoticeClose:"Fermer et montrer l’invitation"},
    az:{inviteNoticeTitle:"Dəvətiniz var",inviteNoticeBody:"{org} sizi {role} kimi dəvət edib. Zəhmət olmasa aşağıdakı dəvəti qəbul edin.",inviteNoticeClose:"Bağla və dəvəti göstər"},
    es:{inviteNoticeTitle:"Tiene una invitación",inviteNoticeBody:"{org} le invitó como {role}. Acepte la invitación siguiente.",inviteNoticeClose:"Cerrar y mostrar la invitación"},
    ru:{inviteNoticeTitle:"У вас приглашение",inviteNoticeBody:"{org} пригласил вас как {role}. Примите приглашение ниже.",inviteNoticeClose:"Закрыть и показать приглашение"},
    ar:{inviteNoticeTitle:"لديك دعوة",inviteNoticeBody:"دعاك {org} بصفة {role}. يرجى قبول الدعوة أدناه.",inviteNoticeClose:"إغلاق وإظهار الدعوة"},
    pa:{inviteNoticeTitle:"ਤੁਹਾਡੇ ਕੋਲ ਸੱਦਾ ਹੈ",inviteNoticeBody:"{org} ਨੇ ਤੁਹਾਨੂੰ {role} ਵਜੋਂ ਸੱਦਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ।",inviteNoticeClose:"ਬੰਦ ਕਰੋ ਅਤੇ ਸੱਦਾ ਦਿਖਾਓ"},
    hi:{inviteNoticeTitle:"आपके पास निमंत्रण है",inviteNoticeBody:"{org} ने आपको {role} के रूप में आमंत्रित किया है। कृपया नीचे का निमंत्रण स्वीकार करें।",inviteNoticeClose:"बंद करें और निमंत्रण दिखाएँ"},
    zh:{inviteNoticeTitle:"您有一份邀请",inviteNoticeBody:"{org} 邀请您担任 {role}。请接受下面的邀请。",inviteNoticeClose:"关闭并显示邀请"},
    it:{inviteNoticeTitle:"Hai un invito",inviteNoticeBody:"{org} ti ha invitato come {role}. Accetta l’invito qui sotto.",inviteNoticeClose:"Chiudi e mostra l’invito"},
    tl:{inviteNoticeTitle:"May imbitasyon ka",inviteNoticeBody:"Inimbitahan ka ng {org} bilang {role}. Tanggapin ang imbitasyon sa ibaba.",inviteNoticeClose:"Isara at ipakita ang imbitasyon"},
    uk:{inviteNoticeTitle:"У вас є запрошення",inviteNoticeBody:"{org} запросив вас як {role}. Прийміть запрошення нижче.",inviteNoticeClose:"Закрити і показати запрошення"}
  };
  /* Davoud Dec 23: مسیج‌باکس‌ها شکیل و متناظر با تم انتخابی؛
     پس‌زمینه صفحه تیره و مشکی نیست، لایه روشن هم‌رنگ تم است. */
  var MSG_BOX_STR={
    en:{msgBoxYes:"Yes, continue",msgBoxCancel:"Cancel",geofenceOnPunch:"Clock in/out only inside the selected department area",outsideGeofence:"You are not inside the allowed area.",branchLocationRequired:"Department location is required: enter latitude, longitude and radius.",branchLocationNotDefinedEmployee:"This department location has not been defined. Please contact the organization manager to define it.",branchLocationCompleteManager:"This department location is incomplete. Please complete its latitude, longitude and allowed radius in Definitions, Departments.",geofenceLocationFailed:"Your location could not be read, so clock in/out was not recorded.",geofenceLocationPrompt:"Turn on phone location and allow location access for clock in/out. Without it, no photo is taken and clock in/out is not recorded.",geofenceLocationRetry:"Try again",viewOnMap:"View on map",closePhoto:"Close photo",mapIn:"Clock-in location on map",mapOut:"Clock-out location on map"},
    fa:{msgBoxYes:"بله، ادامه بده",msgBoxCancel:"انصراف",geofenceOnPunch:"ورود و خروج فقط در محدوده بخش انتخاب‌شده",outsideGeofence:"شما در محدوده نیستید",branchLocationRequired:"لوکیشن بخش ضروری است: عرض و طول جغرافیایی و شعاع را وارد کنید.",branchLocationNotDefinedEmployee:"لوکیشن این بخش تعریف نشده است. لطفا با مدیر مجموعه تماس بگیرید تا آن را تعریف کند.",branchLocationCompleteManager:"لوکیشن این بخش کامل نیست. لطفا در تعاریف، بخش‌ها، عرض و طول جغرافیایی و شعاع مجاز را کامل کنید.",geofenceLocationFailed:"موقعیت شما خوانده نشد و ورود و خروج ثبت نشد.",geofenceLocationPrompt:"لوکیشن گوشی را روشن کنید و برای ورود و خروج اجازه موقعیت بدهید. بدون آن عکس گرفته نمی‌شود و ورود و خروج ثبت نمی‌شود.",geofenceLocationRetry:"تلاش دوباره",viewOnMap:"مشاهده روی نقشه",closePhoto:"بستن عکس",mapIn:"لوکیشن ورود روی نقشه",mapOut:"لوکیشن خروج روی نقشه"},
    tr:{msgBoxYes:"Evet, devam et",msgBoxCancel:"Vazgeç",geofenceOnPunch:"Giriş/çıkış yalnızca seçili bölüm alanında",outsideGeofence:"İzin verilen alanın içinde değilsiniz.",branchLocationRequired:"Bölüm konumu zorunludur: enlem, boylam ve yarıçapı girin.",branchLocationNotDefinedEmployee:"Bu bölümün konumu tanımlanmamış. Tanımlaması için lütfen kuruluş yöneticisiyle iletişime geçin.",branchLocationCompleteManager:"Bu bölümün konumu eksik. Lütfen Tanımlar, Bölümler altında enlem, boylam ve izin verilen yarıçapı tamamlayın.",geofenceLocationFailed:"Konumunuz okunamadı, giriş/çıkış kaydedilmedi.",geofenceLocationPrompt:"Giriş/çıkış için telefon konumunu açın ve konum izni verin. Konum olmadan fotoğraf çekilmez ve giriş/çıkış kaydedilmez.",geofenceLocationRetry:"Tekrar dene",viewOnMap:"Haritada gör",closePhoto:"Fotoğrafı kapat",mapIn:"Giriş konumunu haritada gör",mapOut:"Çıkış konumunu haritada gör"},
    fr:{msgBoxYes:"Oui, continuer",msgBoxCancel:"Annuler"},
    az:{msgBoxYes:"Bəli, davam et",msgBoxCancel:"Ləğv et"},
    es:{msgBoxYes:"Sí, continuar",msgBoxCancel:"Cancelar"},
    ru:{msgBoxYes:"Да, продолжить",msgBoxCancel:"Отмена"},
    ar:{msgBoxYes:"نعم، متابعة",msgBoxCancel:"إلغاء"},
    pa:{msgBoxYes:"ਹਾਂ, ਜਾਰੀ ਰੱਖੋ",msgBoxCancel:"ਰੱਦ ਕਰੋ"},
    hi:{msgBoxYes:"हाँ, जारी रखें",msgBoxCancel:"रद्द करें"},
    zh:{msgBoxYes:"是，继续",msgBoxCancel:"取消"},
    it:{msgBoxYes:"Sì, continua",msgBoxCancel:"Annulla"},
    tl:{msgBoxYes:"Oo, magpatuloy",msgBoxCancel:"Kanselahin"},
    uk:{msgBoxYes:"Так, продовжити",msgBoxCancel:"Скасувати"}
  };
  var PROMOTE_MANAGER_STR={
    en:{confirmPromoteManager:"A manager already exists ({name}). The previous manager will become assistant manager. Continue?"},
    fa:{confirmPromoteManager:"مدیر وجود دارد ({name}) و قبلی تبدیل به معاون می‌شود. ادامه می‌دهید؟"},
    tr:{confirmPromoteManager:"Zaten bir yönetici var ({name}). Önceki yönetici yönetici yardımcısı olacak. Devam edilsin mi?"},
    fr:{confirmPromoteManager:"Un gestionnaire existe déjà ({name}). L’ancien gestionnaire deviendra gestionnaire adjoint. Continuer ?"},
    az:{confirmPromoteManager:"Artıq menecer var ({name}). Əvvəlki menecer menecer köməkçisi olacaq. Davam edilsin?"},
    es:{confirmPromoteManager:"Ya existe un gerente ({name}). El gerente anterior pasará a gerente asistente. ¿Continuar?"},
    ru:{confirmPromoteManager:"Менеджер уже есть ({name}). Прежний менеджер станет заместителем. Продолжить?"},
    ar:{confirmPromoteManager:"يوجد مدير بالفعل ({name}). سيصبح المدير السابق نائب مدير. هل تريد المتابعة؟"},
    pa:{confirmPromoteManager:"ਇੱਕ ਮੈਨੇਜਰ ਪਹਿਲਾਂ ਹੀ ਹੈ ({name})। ਪਿਛਲਾ ਮੈਨੇਜਰ ਸਹਾਇਕ ਮੈਨੇਜਰ ਬਣ ਜਾਵੇਗਾ। ਜਾਰੀ ਰੱਖੀਏ?"},
    hi:{confirmPromoteManager:"एक प्रबंधक पहले से है ({name})। पिछला प्रबंधक सहायक प्रबंधक बन जाएगा। जारी रखें?"},
    zh:{confirmPromoteManager:"已有经理（{name}）。原经理将成为副经理。继续吗？"},
    it:{confirmPromoteManager:"Esiste già un manager ({name}). Il manager precedente diventerà vice manager. Continuare?"},
    tl:{confirmPromoteManager:"May manager na ({name}). Ang dating manager ay magiging assistant manager. Magpatuloy?"},
    uk:{confirmPromoteManager:"Менеджер уже є ({name}). Попередній менеджер стане заступником. Продовжити?"}
  };
  /* Full UI coverage for all 14 languages (4.44/DEV 2.55). */
  var UI14_STR={"en":{"developerTitle":"Developer Mode","developerNote":"Separate programmer-mode version with programming-language errors.","openDeveloper":"Open Developer Mode","returnNormalPayroll":"Return to normal Payroll","exitDeveloperTitle":"Exit Developer Mode","returnMainApp":"Return to the main app"},"fr":{"sessionExpired":"Votre session a expiré. Veuillez vous connecter de nouveau.","clockPhotoFailed":"L'heure de pointage a été enregistrée, mais la photo ne l'a pas été.","welcome":"Bienvenue dans Work Hours Group","intro":"Pointez vos entrées et sorties, enregistrez les ventes et calculez la paie de votre équipe. Connectez-vous avec votre courriel. Les nouveaux membres de l'équipe se joignent avec leur lien d'invitation personnel.","platformManager":"Gestionnaire de la plateforme","role":"Rôle","blockedOrg":"Bloquée","pinned":"Épinglée","noOrgMatch":"Aucune organisation ne correspond à votre recherche.","organizations":"Organisations","personal":"Espace personnel","noOrgsUser":"Vous n'avez pas encore d'organisation. Lorsque votre gestionnaire vous invitera, elle apparaîtra ici.","chooseSpace":"Choisir un espace","mySpaces":"Mes espaces","searchOrg":"Rechercher des organisations par nom","clearSearch":"Effacer la recherche","checking":"Vérification du serveur...","noOrgs":"Vous n'avez pas encore d'organisation. Créez votre première organisation ci-dessous, ou attendez une invitation de votre gestionnaire.","geofenceOnPunch":"Pointage d'entrée/sortie seulement dans la zone du département sélectionné","inviteRole":"Rôle","showCreateOrg":"＋ Créer une organisation","managerEmail":"Courriel d'invitation du gestionnaire (facultatif)","create":"Créer","accessNote":"Choisissez un type d'accès et un rôle. L'accès comprend automatiquement la consultation. Ce sont les valeurs par défaut du rôle pour les nouveaux utilisateurs; les exceptions personnelles restent en place.","accessType":"Type d'accès","accessRole":"Rôle","accessView":"Consultation","accessAccess":"Accès","accessManagerFixed":"Le gestionnaire de l'organisation a toujours la consultation et l'accès.","accessOnlyManagerGrant":"Seul le gestionnaire de l'organisation peut accorder cet accès.","accessSave":"Enregistrer l'accès","customRolesTitle":"Rôles personnalisés de cette organisation","customRolesNote":"Seule cette organisation voit ces rôles. Son gestionnaire peut les créer, les modifier et les supprimer.","customRoleName":"Nom du rôle personnalisé","customRoleLevel":"Niveau hiérarchique (1 est le plus élevé sous le gestionnaire de l'organisation)","deleteBranch":"Supprimer","accessPerson":"Personne","clockTitle":"Pointage d'entrée / de sortie","reportSalesOf":"Ventes","inviteMsg":"Message d'invitation","sendNote":"L'invitation est envoyée automatiquement par courriel. Vous pouvez aussi copier ou partager ce message.","templateLang":"Langue du message","templateLangNote":"Langue du message : contrôle seulement le courriel/message d'invitation de cette organisation, pas les menus de l'application. La langue de l'application peut être changée en haut de la page.","templateText":"Modèle de message (modifiable)","variables":"Variables automatiques (touchez pour insérer) :","preview":"Aperçu","copyMsg":"Copier le message","shareMsg":"Partager le message","saveTemplate":"Enregistrer le modèle pour cette organisation","resetTemplate":"Rétablir la valeur par défaut","acceptInvite":"Accepter l'invitation","myInvites":"Invitations pour moi","viewOnMap":"Voir sur la carte","clockPhoto":"Photo","closePhoto":"Fermer la photo","viewPhoto":"Voir la photo","editBranch":"Modifier","clockHours":"Heures","clockIn":"Pointer l'entrée","photoIn":"Photo d'entrée","mapIn":"Lieu du pointage d'entrée sur la carte","clockOut":"Pointer la sortie","photoOut":"Photo de sortie","mapOut":"Lieu du pointage de sortie sur la carte","manualRecordedBy":"Enregistré par","clockNone":"Aucune heure de pointage dans cette période.","clockFrom":"Date de début","clockTo":"Date de fin","clockRangeApply":"Afficher","clockPrev":"Précédent","clockNext":"Suivant","clockTable":"Mes heures de pointage","reportClockOf":"Heures de pointage","clockTotal":"Total","payItemTotalAmount":"Montant total (facultatif)","payItemInstallments":"{count} paiements","payItemFinal":"dernier {amount}","payItemEnds":"se termine le {date}","payInvoice":"Facture","payNoInvoice":"Sans facture","payTax":"Taxe","payCommission":"Commission","payNoSales":"Aucune vente dans cette période.","payItemRecurring":"Répéter chaque mois","payTotalHours":"Total des heures","payBase":"Montant de base (heures × taux horaire)","paySalesTotal":"Total des ventes","payDeductions":"Total des déductions","payAdditions":"Total des ajouts","payNet":"Paie nette","saleBranch":"Département","saleDate":"Date de la vente","saleAmount":"Montant","saleCommission":"Pourcentage de commission","saleCommissionCap":"Par défaut et maximum : {cap}%. Vous pouvez seulement le réduire.","saleKind":"Type de paiement","saleCashNote":"Vente en espèces, aucune taxe facturée","saleCardNote":"Vente par carte, taxe incluse","saleSave":"Enregistrer la vente","cancelEdit":"Annuler la modification","saleDateRequired":"Entrez la date de la vente.","saleAmountRequired":"Entrez un montant supérieur à zéro.","saleCommissionRequired":"La commission doit être entre 0 et {cap}%.","saleSaved":"Vente enregistrée.","saleDeleteConfirm":"Supprimer cette vente?","saleDeleted":"Vente supprimée.","payItemNone":"Aucune déduction ni aucun ajout pour le moment.","payItemTitle":"Titre","payItemDate":"Date","payItemRepeat":"Répétition","payItemOneTime":"Une seule fois","payItemTotalHelp":"Laissez vide pour répéter sans fin. Avec un total, entrez soit le montant mensuel, soit le nombre de mois. Cela s'arrête automatiquement; un reste inférieur à 100 est fusionné avec le paiement précédent.","payItemByMonthly":"Entrer le montant mensuel","payItemByMonths":"Entrer le nombre de mois","payItemMonths":"Nombre de mois","payItemSave":"Enregistrer","payItemTitleRequired":"Entrez un titre.","payItemAmountRequired":"Entrez un montant supérieur à zéro.","payItemDateRequired":"Entrez la date.","payItemTotalRequired":"Le total doit être supérieur à zéro, ou laissez-le vide.","payItemMonthsRequired":"Entrez un nombre entier de mois et le montant total.","payItemSaved":"Enregistré.","payItemDeleteConfirm":"Supprimer cet élément?","payItemDeleted":"Supprimé.","manualClockPerson":"Personne","manualClockDate":"Date","manualClockIn":"Heure d'entrée","manualClockOut":"Heure de sortie","manualClockSave":"Enregistrer l'heure manuelle","manualClockPersonRequired":"Choisissez une personne.","manualClockDateRequired":"Entrez la date.","manualClockTimeRequired":"Entrez les deux heures.","manualClockSaved":"Heure manuelle enregistrée.","manualClockDeleteConfirm":"Supprimer cette heure de pointage?","manualClockDeleted":"Heure de pointage supprimée.","clockWorking":"Vous avez pointé votre entrée","clockNotIn":"Entrée non pointée","clockPhotoTaking":"Prise de photo...","clockPhotoPreview":"Vérifiez votre photo","clockPhotoKeep":"Utiliser cette photo","clockPhotoRetake":"Reprendre","reportPerson":"Personne","memberListTitle":"Liste des membres","reportPayOf":"Rapport de paie et de ventes","clockSaved":"Heure de pointage enregistrée.","branchLocationCompleteManager":"L'emplacement de ce département est incomplet. Veuillez compléter sa latitude, sa longitude et le rayon autorisé dans Définitions, Départements.","branchLocationNotDefinedEmployee":"L'emplacement de ce département n'a pas été défini. Veuillez contacter le gestionnaire de l'organisation pour le définir.","geofenceLocationPrompt":"Activez la localisation du téléphone et autorisez l'accès à la localisation pour le pointage d'entrée/sortie. Sans cela, aucune photo n'est prise et le pointage n'est pas enregistré.","geofenceLocationRetry":"Réessayer","geofenceLocationFailed":"Votre localisation n'a pas pu être lue, donc le pointage d'entrée/sortie n'a pas été enregistré.","outsideGeofence":"Vous n'êtes pas dans la zone autorisée.","clockTab":"Principal","reportTab":"Rapport","inviteeNoOrg":"Aucune organisation maintenant","inviteeAllNote":"Personnes que vous avez invitées dans l'organisation sélectionnée.","branchOwnerOnly":"Le gestionnaire de l'organisation peut créer, modifier et supprimer des départements dans cette organisation.","branchName":"Nom","branchType":"Type","address":"Adresse (facultatif)","latitude":"Latitude (obligatoire)","longitude":"Longitude (obligatoire)","useLocation":"Utiliser ma position actuelle","radius":"Rayon autorisé (mètres)","orgBlockedMsg":"Cette organisation est bloquée par le propriétaire de la plateforme. L'accès est fermé; les données sont conservées.","cancelInvite":"Annuler l'invitation","noPending":"Aucune invitation en attente.","sendInvite":"Envoyer l'invitation","transferNote":"La personne invitée devient le gestionnaire de l'organisation. Le gestionnaire de la plateforme reste gestionnaire de la plateforme; aucun transfert de gestion n'est nécessaire.","pendingInvites":"Invitations en attente","inviteName":"Nom de la personne","inviteEmail":"Courriel","templateInSettings":"Le modèle de message d'invitation se trouve dans l'onglet Paramètres.","editTemplateSettings":"Modifier le message d'invitation dans Paramètres","showPassword":"Afficher le mot de passe","email":"Courriel","signUp":"Créer un compte","signIn":"Se connecter","clockRangeInvalid":"Choisissez une date de début et de fin valides.","mismatch":"Les mots de passe ne correspondent pas.","confirmDeleteBranch":"Supprimer ce département?","branchDeleted":"Département supprimé.","inviteCancelled":"Invitation annulée.","emailSending":"Envoi du courriel...","emailSentTo":"Courriel envoyé à {email}.","emailSendFailed":"Le courriel n'a pas été envoyé. Copiez ou partagez le message à la place.","inviteAccepted":"Invitation acceptée.","locationFailed":"La localisation n'a pas pu être lue.","orgCount":"organisations","branchNameRequired":"Entrez un nom.","branchLocationRequired":"L'emplacement du département est obligatoire : entrez la latitude, la longitude et le rayon.","badCoords":"L'emplacement du département est obligatoire : entrez la latitude et la longitude.","badRadius":"Le rayon doit être un nombre positif.","addressNotSaved":"Département enregistré, mais l'adresse nécessite la mise à jour unique de la base de données dans supabase/invitations.sql.","deptSetup":"Les types de départements personnalisés nécessitent la mise à jour unique de la base de données dans supabase/block-organization.sql. Exécutez ce fichier une fois dans l'éditeur SQL de Supabase, puis enregistrez de nouveau.","copied":"Message copié.","copyFailed":"La copie a échoué; sélectionnez le texte de l'aperçu et copiez-le manuellement.","settingsSetup":"L'enregistrement de vos paramètres personnels nécessite la mise à jour unique de la base de données dans supabase/per-user-settings.sql et supabase/invite-roles-govern.sql. Exécutez ces fichiers une fois dans l'éditeur SQL de Supabase, puis enregistrez de nouveau.","customRoleSetup":"Les rôles personnalisés nécessitent la mise à jour unique de la base de données dans supabase/custom-roles.sql. Exécutez ce fichier une fois dans l'éditeur SQL de Supabase, puis réessayez.","customRoleInUse":"Ce rôle personnalisé est encore utilisé par un membre ou une invitation. Changez d'abord leur rôle, puis supprimez-le.","customRoleNameRequired":"Entrez le nom du rôle personnalisé.","customRoleSaved":"Rôle personnalisé enregistré.","confirmDeleteCustomRole":"Supprimer le rôle personnalisé {name}?","customRoleDeleted":"Rôle personnalisé supprimé.","accessSaved":"Accès enregistré.","orgNameRequired":"Entrez le nom de l'organisation.","orgSaved":"Organisation enregistrée.","ownerOnlyOrg":"Seul le propriétaire de la plateforme peut créer ou bloquer des organisations.","inviteSaved":"Invitation enregistrée. Copiez ou partagez le message d'invitation ci-dessous pour que la personne puisse ouvrir son lien.","inviteEmailFailed":"Invitation enregistrée, mais le courriel n'a pas été envoyé. Copiez ou partagez le message, ou terminez la configuration du courriel.","blockSetup":"Le blocage nécessite la mise à jour unique de la base de données dans supabase/block-organization.sql.","confirmDeleteOrg":"Supprimer {name} définitivement? Tous ses départements, adhésions, invitations et enregistrements seront supprimés. Cette action est irréversible.","orgDeleted":"Organisation supprimée.","deleteSetup":"La suppression nécessite la mise à jour unique de la base de données dans supabase/block-organization.sql.","connected":"Serveur connecté.","created":"Organisation créée.","tablesMissing":"Serveur joignable, mais les tables ne sont pas encore prêtes.","developerTitle":"Mode développeur","developerNote":"Version séparée en mode développeur avec erreurs en langage de programmation.","openDeveloper":"Ouvrir le mode développeur","returnNormalPayroll":"Retourner à la version normale de Payroll","exitDeveloperTitle":"Quitter le mode développeur","returnMainApp":"Retour à l'application principale"},"tr":{"accessNote":"Bir erişim türü ve bir rol seçin. Erişim, görüntülemeyi otomatik olarak içerir. Bunlar yeni kullanıcılar için rol varsayılanlarıdır; kişisel istisnalar kalır.","accessType":"Erişim türü","accessRole":"Rol","accessView":"Görüntüleme","accessAccess":"Erişim","accessManagerFixed":"Organizasyon yöneticisi her zaman görüntüleme ve erişime sahiptir.","accessOnlyManagerGrant":"Bu erişimi yalnızca organizasyon yöneticisi verebilir.","accessSave":"Erişimi kaydet","accessPerson":"Kişi","accessSaved":"Erişim kaydedildi.","developerTitle":"Geliştirici modu","developerNote":"Programlama dili hatalarını gösteren ayrı geliştirici modu sürümü.","openDeveloper":"Geliştirici modunu aç","returnNormalPayroll":"Normal Payroll sürümüne dön","exitDeveloperTitle":"Geliştirici modundan çık","returnMainApp":"Ana uygulamaya dön"},"fa":{"developerTitle":"حالت برنامه‌نویس","developerNote":"نسخه حالت برنامه‌نویس جدا است و خطاها را به زبان برنامه‌نویسی نشان می‌دهد.","openDeveloper":"باز کردن حالت برنامه‌نویس","returnNormalPayroll":"بازگشت به نسخه عادی Payroll","exitDeveloperTitle":"خروج از حالت برنامه‌نویس","returnMainApp":"بازگشت به برنامه اصلی"},"az":{"sessionExpired":"Sessiyanızın vaxtı bitdi. Zəhmət olmasa yenidən daxil olun.","clockPhotoFailed":"Giriş-çıxış vaxtı yadda saxlanıldı, amma foto yadda saxlanılmadı.","welcome":"Work Hours Group-a xoş gəldiniz","intro":"Giriş və çıxışınızı qeyd edin, satışları yazın və komandanızın maaşını hesablayın. E-poçtunuzla daxil olun. Komandanın yeni üzvləri şəxsi dəvət keçidləri ilə qoşulurlar.","platformManager":"Platforma meneceri","role":"Rol","blockedOrg":"Bloklanıb","pinned":"Sancılıb","noOrgMatch":"Axtarışınıza uyğun təşkilat tapılmadı.","organizations":"Təşkilatlar","personal":"Şəxsi məkan","noOrgsUser":"Hələ təşkilatınız yoxdur. Meneceriniz sizi dəvət edəndə burada görünəcək.","chooseSpace":"Məkan seçin","mySpaces":"Məkanlarım","searchOrg":"Təşkilatları ada görə axtarın","clearSearch":"Axtarışı təmizlə","checking":"Server yoxlanılır...","noOrgs":"Hələ təşkilatınız yoxdur. Aşağıda ilk təşkilatınızı yaradın və ya menecerinizdən dəvət gözləyin.","geofenceOnPunch":"Giriş/çıxış yalnız seçilmiş şöbə ərazisinin içində","inviteRole":"Rol","showCreateOrg":"＋ Təşkilat yarat","managerEmail":"Menecer dəvəti e-poçtu (istəyə bağlı)","create":"Yarat","accessNote":"Giriş növü və rol seçin. Giriş avtomatik olaraq baxışı da əhatə edir. Bunlar yeni istifadəçilər üçün rolun standart dəyərləridir; şəxsi istisnalar qalır.","accessType":"Giriş növü","accessRole":"Rol","accessView":"Baxış","accessAccess":"Giriş","accessManagerFixed":"Təşkilat menecerinin həmişə baxış və giriş imkanı var.","accessOnlyManagerGrant":"Bu girişi yalnız təşkilat meneceri verə bilər.","accessSave":"Girişi yadda saxla","customRolesTitle":"Bu təşkilat üçün xüsusi rollar","customRolesNote":"Bu rolları yalnız bu təşkilat görür. Onun meneceri onları yarada, redaktə edə və silə bilər.","customRoleName":"Xüsusi rol adı","customRoleLevel":"İyerarxiya səviyyəsi (1 təşkilat menecerindən aşağıda ən yüksəkdir)","deleteBranch":"Sil","accessPerson":"Şəxs","clockTitle":"Giriş / çıxış","reportSalesOf":"Satışlar","inviteMsg":"Dəvət mesajı","sendNote":"Dəvət avtomatik olaraq e-poçtla göndərilir. Bu mesajı köçürə və ya paylaşa da bilərsiniz.","templateLang":"Mesaj dili","templateLangNote":"Mesaj dili: yalnız bu təşkilatın dəvət e-poçtunu/mesajını idarə edir, tətbiq menyularını yox. Tətbiq dilini səhifənin yuxarısından dəyişmək olar.","templateText":"Mesaj şablonu (redaktə edilə bilər)","variables":"Avtomatik dəyişənlər (əlavə etmək üçün toxunun):","preview":"Ön baxış","copyMsg":"Mesajı köçür","shareMsg":"Mesajı paylaş","saveTemplate":"Şablonu bu təşkilat üçün yadda saxla","resetTemplate":"Standart vəziyyətə qaytar","acceptInvite":"Dəvəti qəbul et","myInvites":"Mənim üçün dəvətlər","viewOnMap":"Xəritədə bax","clockPhoto":"Foto","closePhoto":"Fotonu bağla","viewPhoto":"Fotoya bax","editBranch":"Redaktə et","clockHours":"Saatlar","clockIn":"Girişi qeyd et","photoIn":"Giriş fotosu","mapIn":"Giriş yeri xəritədə","clockOut":"Çıxışı qeyd et","photoOut":"Çıxış fotosu","mapOut":"Çıxış yeri xəritədə","manualRecordedBy":"Qeyd edən","clockNone":"Bu dövrdə giriş-çıxış vaxtı yoxdur.","clockFrom":"Başlanğıc tarixi","clockTo":"Bitmə tarixi","clockRangeApply":"Göstər","clockPrev":"Əvvəlki","clockNext":"Növbəti","clockTable":"Giriş-çıxış vaxtlarım","reportClockOf":"Giriş-çıxış vaxtları","clockTotal":"Cəmi","payItemTotalAmount":"Ümumi məbləğ (istəyə bağlı)","payItemInstallments":"{count} ödəniş","payItemFinal":"sonuncu {amount}","payItemEnds":"{date} tarixində bitir","payInvoice":"Qaimə","payNoInvoice":"Qaiməsiz","payTax":"Vergi","payCommission":"Komissiya","payNoSales":"Bu dövrdə satış yoxdur.","payItemRecurring":"Hər ay təkrarla","payTotalHours":"Ümumi saatlar","payBase":"Əsas məbləğ (saatlar × saatlıq tarif)","paySalesTotal":"Satışların cəmi","payDeductions":"Ümumi tutulmalar","payAdditions":"Ümumi əlavələr","payNet":"Xalis maaş","saleBranch":"Şöbə","saleDate":"Satış tarixi","saleAmount":"Məbləğ","saleCommission":"Komissiya faizi","saleCommissionCap":"Standart və maksimum: {cap}%. Yalnız azalda bilərsiniz.","saleKind":"Ödəniş növü","saleCashNote":"Nağd satış, vergi tutulmur","saleCardNote":"Kartla satış, vergi daxildir","saleSave":"Satışı yadda saxla","cancelEdit":"Redaktəni ləğv et","saleDateRequired":"Satış tarixini daxil edin.","saleAmountRequired":"Sıfırdan böyük məbləğ daxil edin.","saleCommissionRequired":"Komissiya 0 ilə {cap}% arasında olmalıdır.","saleSaved":"Satış yadda saxlanıldı.","saleDeleteConfirm":"Bu satış silinsin?","saleDeleted":"Satış silindi.","payItemNone":"Hələ tutulma və ya əlavə yoxdur.","payItemTitle":"Başlıq","payItemDate":"Tarix","payItemRepeat":"Təkrar","payItemOneTime":"Yalnız bir dəfə","payItemTotalHelp":"Sonu olmadan təkrarlanması üçün boş buraxın. Ümumi məbləğ varsa, ya aylıq məbləği, ya da ayların sayını daxil edin. Avtomatik dayanır; 100-dən az qalıq əvvəlki ödənişə birləşir.","payItemByMonthly":"Aylıq məbləği daxil et","payItemByMonths":"Ayların sayını daxil et","payItemMonths":"Ayların sayı","payItemSave":"Yadda saxla","payItemTitleRequired":"Başlıq daxil edin.","payItemAmountRequired":"Sıfırdan böyük məbləğ daxil edin.","payItemDateRequired":"Tarixi daxil edin.","payItemTotalRequired":"Ümumi məbləğ sıfırdan böyük olmalıdır və ya boş buraxın.","payItemMonthsRequired":"Ayların tam sayını və ümumi məbləği daxil edin.","payItemSaved":"Yadda saxlanıldı.","payItemDeleteConfirm":"Bu element silinsin?","payItemDeleted":"Silindi.","manualClockPerson":"Şəxs","manualClockDate":"Tarix","manualClockIn":"Giriş vaxtı","manualClockOut":"Çıxış vaxtı","manualClockSave":"Əl ilə vaxtı yadda saxla","manualClockPersonRequired":"Şəxs seçin.","manualClockDateRequired":"Tarixi daxil edin.","manualClockTimeRequired":"Hər iki vaxtı daxil edin.","manualClockSaved":"Əl ilə vaxt yadda saxlanıldı.","manualClockDeleteConfirm":"Bu giriş-çıxış vaxtı silinsin?","manualClockDeleted":"Giriş-çıxış vaxtı silindi.","clockWorking":"Girişiniz qeyd olunub","clockNotIn":"Giriş qeyd olunmayıb","clockPhotoTaking":"Foto çəkilir...","clockPhotoPreview":"Fotonuzu yoxlayın","clockPhotoKeep":"Bu fotodan istifadə et","clockPhotoRetake":"Yenidən çək","reportPerson":"Şəxs","memberListTitle":"Üzvlərin siyahısı","reportPayOf":"Maaş və satış hesabatı","clockSaved":"Giriş-çıxış vaxtı yadda saxlanıldı.","branchLocationCompleteManager":"Bu şöbənin yeri natamamdır. Zəhmət olmasa Təriflər, Şöbələr bölməsində onun enliyini, uzunluğunu və icazə verilən radiusu tamamlayın.","branchLocationNotDefinedEmployee":"Bu şöbənin yeri müəyyən edilməyib. Onu müəyyən etmək üçün təşkilat meneceri ilə əlaqə saxlayın.","geofenceLocationPrompt":"Telefonun yerləşməsini yandırın və giriş/çıxış üçün yerləşmə girişinə icazə verin. Bu olmadan foto çəkilmir və giriş/çıxış qeyd olunmur.","geofenceLocationRetry":"Yenidən cəhd et","geofenceLocationFailed":"Yeriniz oxuna bilmədi, ona görə giriş/çıxış qeyd olunmadı.","outsideGeofence":"İcazə verilən ərazinin içində deyilsiniz.","clockTab":"Əsas","reportTab":"Hesabat","inviteeNoOrg":"İndi təşkilat yoxdur","inviteeAllNote":"Seçilmiş təşkilata dəvət etdiyiniz şəxslər.","branchOwnerOnly":"Təşkilat meneceri bu təşkilatda şöbələr yarada, redaktə edə və silə bilər.","branchName":"Ad","branchType":"Növ","address":"Ünvan (istəyə bağlı)","latitude":"Enlik (tələb olunur)","longitude":"Uzunluq (tələb olunur)","useLocation":"Cari yerimdən istifadə et","radius":"İcazə verilən radius (metr)","orgBlockedMsg":"Bu təşkilat platforma sahibi tərəfindən bloklanıb. Giriş bağlıdır; məlumatlar qorunur.","cancelInvite":"Dəvəti ləğv et","noPending":"Gözləyən dəvət yoxdur.","sendInvite":"Dəvət göndər","transferNote":"Dəvət olunan şəxs təşkilat meneceri olur. Platforma meneceri platforma meneceri olaraq qalır; idarəetmə ötürülməsinə ehtiyac yoxdur.","pendingInvites":"Gözləyən dəvətlər","inviteName":"Şəxsin adı","inviteEmail":"E-poçt","templateInSettings":"Dəvət mesajı şablonu Parametrlər bölməsindədir.","editTemplateSettings":"Dəvət mesajını Parametrlərdə redaktə et","showPassword":"Şifrəni göstər","email":"E-poçt","signUp":"Hesab yarat","signIn":"Daxil ol","clockRangeInvalid":"Düzgün başlanğıc və bitmə tarixi seçin.","mismatch":"Şifrələr uyğun gəlmir.","confirmDeleteBranch":"Bu şöbə silinsin?","branchDeleted":"Şöbə silindi.","inviteCancelled":"Dəvət ləğv edildi.","emailSending":"E-poçt göndərilir...","emailSentTo":"E-poçt {email} ünvanına göndərildi.","emailSendFailed":"E-poçt göndərilmədi. Bunun əvəzinə mesajı köçürün və ya paylaşın.","inviteAccepted":"Dəvət qəbul edildi.","locationFailed":"Yer oxuna bilmədi.","orgCount":"təşkilat","branchNameRequired":"Ad daxil edin.","branchLocationRequired":"Şöbənin yeri tələb olunur: enliyi, uzunluğu və radiusu daxil edin.","badCoords":"Şöbənin yeri tələb olunur: həm enliyi, həm də uzunluğu daxil edin.","badRadius":"Radius müsbət rəqəm olmalıdır.","addressNotSaved":"Şöbə yadda saxlanıldı, amma ünvan supabase/invitations.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir.","deptSetup":"Xüsusi şöbə növləri supabase/block-organization.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Həmin faylı Supabase SQL Editor-da bir dəfə işlədin, sonra yenidən yadda saxlayın.","copied":"Mesaj köçürüldü.","copyFailed":"Köçürmə alınmadı; ön baxış mətnini seçib əl ilə köçürün.","settingsSetup":"Şəxsi parametrlərinizi yadda saxlamaq supabase/per-user-settings.sql və supabase/invite-roles-govern.sql fayllarındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Həmin faylları Supabase SQL Editor-da bir dəfə işlədin, sonra yenidən yadda saxlayın.","customRoleSetup":"Xüsusi rollar supabase/custom-roles.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Həmin faylı Supabase SQL Editor-da bir dəfə işlədin, sonra yenidən cəhd edin.","customRoleInUse":"Bu xüsusi roldan hələ üzv və ya dəvət istifadə edir. Əvvəlcə onların rolunu dəyişin, sonra onu silin.","customRoleNameRequired":"Xüsusi rol adını daxil edin.","customRoleSaved":"Xüsusi rol yadda saxlanıldı.","confirmDeleteCustomRole":"{name} xüsusi rolu silinsin?","customRoleDeleted":"Xüsusi rol silindi.","accessSaved":"Giriş yadda saxlanıldı.","orgNameRequired":"Təşkilat adını daxil edin.","orgSaved":"Təşkilat yadda saxlanıldı.","ownerOnlyOrg":"Təşkilatları yalnız platforma sahibi yarada və ya bloklaya bilər.","inviteSaved":"Dəvət yadda saxlanıldı. Şəxsin keçidini aça bilməsi üçün aşağıdakı dəvət mesajını köçürün və ya paylaşın.","inviteEmailFailed":"Dəvət yadda saxlanıldı, amma e-poçt göndərilmədi. Mesajı köçürün və ya paylaşın, yaxud e-poçt quraşdırmasını tamamlayın.","blockSetup":"Bloklama supabase/block-organization.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir.","confirmDeleteOrg":"{name} həmişəlik silinsin? Onun bütün şöbələri, üzvlükləri, dəvətləri və qeydləri silinəcək. Bunu geri qaytarmaq olmaz.","orgDeleted":"Təşkilat silindi.","deleteSetup":"Silmə supabase/block-organization.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir.","connected":"Server qoşuldu.","created":"Təşkilat yaradıldı.","tablesMissing":"Serverə çatmaq olur, amma cədvəllər hələ hazır deyil.","developerTitle":"Tərtibatçı rejimi","developerNote":"Proqramlaşdırma dili xətaları göstərən ayrıca tərtibatçı rejimi versiyası.","openDeveloper":"Tərtibatçı rejimini aç","returnNormalPayroll":"Adi Payroll versiyasına qayıt","exitDeveloperTitle":"Tərtibatçı rejimindən çıx","returnMainApp":"Əsas proqrama qayıt"},"es":{"sessionExpired":"Tu sesión caducó. Inicia sesión de nuevo.","clockPhotoFailed":"La hora de fichaje se guardó, pero la foto no se guardó.","welcome":"Bienvenido a Work Hours Group","intro":"Ficha la entrada y la salida, registra ventas y calcula el pago de tu equipo. Inicia sesión con tu correo electrónico. Los nuevos miembros del equipo se unen con su enlace personal de invitación.","platformManager":"Administrador de la plataforma","role":"Rol","blockedOrg":"Bloqueada","pinned":"Fijada","noOrgMatch":"Ninguna organización coincide con tu búsqueda.","organizations":"Organizaciones","personal":"Espacio personal","noOrgsUser":"Aún no tienes ninguna organización. Cuando tu administrador te invite, aparecerá aquí.","chooseSpace":"Elige un espacio","mySpaces":"Mis espacios","searchOrg":"Buscar organizaciones por nombre","clearSearch":"Borrar búsqueda","checking":"Comprobando el servidor...","noOrgs":"Aún no tienes ninguna organización. Crea tu primera organización abajo o espera una invitación de tu administrador.","geofenceOnPunch":"Fichar la entrada/salida solo dentro del área del departamento seleccionado","inviteRole":"Rol","showCreateOrg":"＋ Crear organización","managerEmail":"Correo electrónico de invitación del administrador (opcional)","create":"Crear","accessNote":"Elige un tipo de acceso y un rol. El acceso incluye automáticamente la visualización. Estos son los valores predeterminados del rol para los nuevos usuarios; las excepciones personales se mantienen.","accessType":"Tipo de acceso","accessRole":"Rol","accessView":"Ver","accessAccess":"Acceso","accessManagerFixed":"El administrador de la organización siempre tiene visualización y acceso.","accessOnlyManagerGrant":"Solo el administrador de la organización puede conceder este acceso.","accessSave":"Guardar acceso","customRolesTitle":"Roles personalizados para esta organización","customRolesNote":"Solo esta organización ve estos roles. Su administrador puede crearlos, editarlos y eliminarlos.","customRoleName":"Nombre del rol personalizado","customRoleLevel":"Nivel jerárquico (1 es el más alto por debajo del administrador de la organización)","deleteBranch":"Eliminar","accessPerson":"Persona","clockTitle":"Fichar entrada / salida","reportSalesOf":"Ventas","inviteMsg":"Mensaje de invitación","sendNote":"La invitación se envía por correo electrónico automáticamente. También puedes copiar o compartir este mensaje.","templateLang":"Idioma del mensaje","templateLangNote":"Idioma del mensaje: controla solo el correo electrónico/mensaje de invitación de esta organización, no los menús de la aplicación. El idioma de la aplicación se puede cambiar en la parte superior de la página.","templateText":"Plantilla del mensaje (editable)","variables":"Variables automáticas (toca para insertar):","preview":"Vista previa","copyMsg":"Copiar mensaje","shareMsg":"Compartir mensaje","saveTemplate":"Guardar plantilla para esta organización","resetTemplate":"Restablecer valores predeterminados","acceptInvite":"Aceptar invitación","myInvites":"Invitaciones para mí","viewOnMap":"Ver en el mapa","clockPhoto":"Foto","closePhoto":"Cerrar foto","viewPhoto":"Ver foto","editBranch":"Editar","clockHours":"Horas","clockIn":"Fichar entrada","photoIn":"Foto de entrada","mapIn":"Ubicación de la entrada en el mapa","clockOut":"Fichar salida","photoOut":"Foto de salida","mapOut":"Ubicación de la salida en el mapa","manualRecordedBy":"Registrado por","clockNone":"No hay fichajes en este período.","clockFrom":"Fecha desde","clockTo":"Fecha hasta","clockRangeApply":"Mostrar","clockPrev":"Anterior","clockNext":"Siguiente","clockTable":"Mis fichajes","reportClockOf":"Fichajes","clockTotal":"Total","payItemTotalAmount":"Importe total (opcional)","payItemInstallments":"{count} pagos","payItemFinal":"último {amount}","payItemEnds":"termina el {date}","payInvoice":"Factura","payNoInvoice":"Sin factura","payTax":"Impuesto","payCommission":"Comisión","payNoSales":"No hay ventas en este período.","payItemRecurring":"Repetir cada mes","payTotalHours":"Horas totales","payBase":"Importe base (horas × tarifa por hora)","paySalesTotal":"Total de ventas","payDeductions":"Deducciones totales","payAdditions":"Adiciones totales","payNet":"Pago neto","saleBranch":"Departamento","saleDate":"Fecha de la venta","saleAmount":"Importe","saleCommission":"Porcentaje de comisión","saleCommissionCap":"Predeterminado y máximo: {cap}%. Solo puedes reducirlo.","saleKind":"Tipo de pago","saleCashNote":"Venta en efectivo, sin impuesto cobrado","saleCardNote":"Venta con tarjeta, impuesto incluido","saleSave":"Guardar venta","cancelEdit":"Cancelar edición","saleDateRequired":"Introduce la fecha de la venta.","saleAmountRequired":"Introduce un importe mayor que cero.","saleCommissionRequired":"La comisión debe estar entre 0 y {cap}%.","saleSaved":"Venta guardada.","saleDeleteConfirm":"¿Eliminar esta venta?","saleDeleted":"Venta eliminada.","payItemNone":"Aún no hay deducciones ni adiciones.","payItemTitle":"Título","payItemDate":"Fecha","payItemRepeat":"Repetir","payItemOneTime":"Solo una vez","payItemTotalHelp":"Déjalo vacío para repetir sin fin. Con un total, introduce el importe mensual o el número de meses. Se detiene automáticamente; un resto inferior a 100 se fusiona con el pago anterior.","payItemByMonthly":"Introduce el importe mensual","payItemByMonths":"Introduce el número de meses","payItemMonths":"Número de meses","payItemSave":"Guardar","payItemTitleRequired":"Introduce un título.","payItemAmountRequired":"Introduce un importe mayor que cero.","payItemDateRequired":"Introduce la fecha.","payItemTotalRequired":"El total debe ser mayor que cero, o déjalo vacío.","payItemMonthsRequired":"Introduce un número entero de meses y el importe total.","payItemSaved":"Guardado.","payItemDeleteConfirm":"¿Eliminar este elemento?","payItemDeleted":"Eliminado.","manualClockPerson":"Persona","manualClockDate":"Fecha","manualClockIn":"Hora de entrada","manualClockOut":"Hora de salida","manualClockSave":"Guardar hora manual","manualClockPersonRequired":"Elige una persona.","manualClockDateRequired":"Introduce la fecha.","manualClockTimeRequired":"Introduce ambas horas.","manualClockSaved":"Hora manual guardada.","manualClockDeleteConfirm":"¿Eliminar este fichaje?","manualClockDeleted":"Fichaje eliminado.","clockWorking":"Has fichado la entrada","clockNotIn":"No has fichado la entrada","clockPhotoTaking":"Tomando la foto...","clockPhotoPreview":"Revisa tu foto","clockPhotoKeep":"Usar esta foto","clockPhotoRetake":"Volver a tomar","reportPerson":"Persona","memberListTitle":"Lista de miembros","reportPayOf":"Informe de pago y ventas","clockSaved":"Fichaje guardado.","branchLocationCompleteManager":"La ubicación de este departamento está incompleta. Completa su latitud, longitud y radio permitido en Definiciones, Departamentos.","branchLocationNotDefinedEmployee":"La ubicación de este departamento no se ha definido. Ponte en contacto con el administrador de la organización para definirla.","geofenceLocationPrompt":"Activa la ubicación del teléfono y permite el acceso a la ubicación para fichar la entrada/salida. Sin ella, no se toma ninguna foto y no se registra la entrada/salida.","geofenceLocationRetry":"Intentar de nuevo","geofenceLocationFailed":"No se pudo leer tu ubicación, por lo que no se registró la entrada/salida.","outsideGeofence":"No estás dentro del área permitida.","clockTab":"Principal","reportTab":"Informe","inviteeNoOrg":"Sin organización ahora","inviteeAllNote":"Personas que invitaste a la organización seleccionada.","branchOwnerOnly":"El administrador de la organización puede crear, editar y eliminar departamentos en esta organización.","branchName":"Nombre","branchType":"Tipo","address":"Dirección (opcional)","latitude":"Latitud (obligatorio)","longitude":"Longitud (obligatorio)","useLocation":"Usar mi ubicación actual","radius":"Radio permitido (metros)","orgBlockedMsg":"Esta organización está bloqueada por el propietario de la plataforma. El acceso está cerrado; los datos se conservan.","cancelInvite":"Cancelar invitación","noPending":"No hay invitaciones pendientes.","sendInvite":"Enviar invitación","transferNote":"La persona invitada se convierte en administradora de la organización. El administrador de la plataforma sigue siendo administrador de la plataforma; no es necesaria ninguna transferencia de gestión.","pendingInvites":"Invitaciones pendientes","inviteName":"Nombre de la persona","inviteEmail":"Correo electrónico","templateInSettings":"La plantilla del mensaje de invitación está en la pestaña Ajustes.","editTemplateSettings":"Editar el mensaje de invitación en Ajustes","showPassword":"Mostrar contraseña","email":"Correo electrónico","signUp":"Crear cuenta","signIn":"Iniciar sesión","clockRangeInvalid":"Elige una fecha desde y hasta válidas.","mismatch":"Las contraseñas no coinciden.","confirmDeleteBranch":"¿Eliminar este departamento?","branchDeleted":"Departamento eliminado.","inviteCancelled":"Invitación cancelada.","emailSending":"Enviando correo electrónico...","emailSentTo":"Correo electrónico enviado a {email}.","emailSendFailed":"No se envió el correo electrónico. Copia o comparte el mensaje en su lugar.","inviteAccepted":"Invitación aceptada.","locationFailed":"No se pudo leer la ubicación.","orgCount":"organizaciones","branchNameRequired":"Introduce un nombre.","branchLocationRequired":"La ubicación del departamento es obligatoria: introduce latitud, longitud y radio.","badCoords":"La ubicación del departamento es obligatoria: introduce tanto la latitud como la longitud.","badRadius":"El radio debe ser un número positivo.","addressNotSaved":"Departamento guardado, pero la dirección necesita la actualización única de la base de datos en supabase/invitations.sql.","deptSetup":"Los tipos de departamento personalizados necesitan la actualización única de la base de datos en supabase/block-organization.sql. Ejecuta ese archivo una vez en el Editor SQL de Supabase y luego vuelve a guardar.","copied":"Mensaje copiado.","copyFailed":"La copia falló; selecciona el texto de la vista previa y cópialo manualmente.","settingsSetup":"Guardar tus ajustes personales necesita la actualización única de la base de datos en supabase/per-user-settings.sql y supabase/invite-roles-govern.sql. Ejecuta esos archivos una vez en el Editor SQL de Supabase y luego vuelve a guardar.","customRoleSetup":"Los roles personalizados necesitan la actualización única de la base de datos en supabase/custom-roles.sql. Ejecuta ese archivo una vez en el Editor SQL de Supabase y luego inténtalo de nuevo.","customRoleInUse":"Este rol personalizado todavía lo usa un miembro o una invitación. Cambia primero su rol y luego elimínalo.","customRoleNameRequired":"Introduce el nombre del rol personalizado.","customRoleSaved":"Rol personalizado guardado.","confirmDeleteCustomRole":"¿Eliminar el rol personalizado {name}?","customRoleDeleted":"Rol personalizado eliminado.","accessSaved":"Acceso guardado.","orgNameRequired":"Introduce el nombre de la organización.","orgSaved":"Organización guardada.","ownerOnlyOrg":"Solo el propietario de la plataforma puede crear o bloquear organizaciones.","inviteSaved":"Invitación guardada. Copia o comparte el mensaje de invitación de abajo para que la persona pueda abrir su enlace.","inviteEmailFailed":"Invitación guardada, pero no se envió el correo electrónico. Copia o comparte el mensaje, o completa la configuración del correo electrónico.","blockSetup":"El bloqueo necesita la actualización única de la base de datos en supabase/block-organization.sql.","confirmDeleteOrg":"¿Eliminar {name} permanentemente? Se eliminarán todos sus departamentos, membresías, invitaciones y registros. Esto no se puede deshacer.","orgDeleted":"Organización eliminada.","deleteSetup":"La eliminación necesita la actualización única de la base de datos en supabase/block-organization.sql.","connected":"Servidor conectado.","created":"Organización creada.","tablesMissing":"Servidor accesible, pero las tablas aún no están listas.","developerTitle":"Modo desarrollador","developerNote":"Versión separada en modo desarrollador con errores en lenguaje de programación.","openDeveloper":"Abrir modo desarrollador","returnNormalPayroll":"Volver a la versión normal de Payroll","exitDeveloperTitle":"Salir del modo desarrollador","returnMainApp":"Volver a la aplicación principal"},"ru":{"sessionExpired":"Ваша сессия истекла. Войдите снова.","clockPhotoFailed":"Время отметки сохранено, но фото не сохранено.","welcome":"Добро пожаловать в Work Hours Group","intro":"Отмечайте приход и уход, записывайте продажи и рассчитывайте оплату для своей команды. Войдите с помощью электронной почты. Новые члены команды присоединяются по своей личной ссылке-приглашению.","platformManager":"Менеджер платформы","role":"Роль","blockedOrg":"Заблокирована","pinned":"Закреплена","noOrgMatch":"Ни одна организация не соответствует вашему поиску.","organizations":"Организации","personal":"Личное пространство","noOrgsUser":"У вас пока нет организации. Когда менеджер пригласит вас, она появится здесь.","chooseSpace":"Выберите пространство","mySpaces":"Мои пространства","searchOrg":"Поиск организаций по названию","clearSearch":"Очистить поиск","checking":"Проверка сервера...","noOrgs":"У вас пока нет организации. Создайте первую организацию ниже или дождитесь приглашения от менеджера.","geofenceOnPunch":"Отметка прихода/ухода только внутри зоны выбранного отдела","inviteRole":"Роль","showCreateOrg":"＋ Создать организацию","managerEmail":"Электронная почта для приглашения менеджера (необязательно)","create":"Создать","accessNote":"Выберите тип доступа и роль. Доступ автоматически включает просмотр. Это значения роли по умолчанию для новых пользователей; личные исключения сохраняются.","accessType":"Тип доступа","accessRole":"Роль","accessView":"Просмотр","accessAccess":"Доступ","accessManagerFixed":"Менеджер организации всегда имеет просмотр и доступ.","accessOnlyManagerGrant":"Только менеджер организации может предоставить этот доступ.","accessSave":"Сохранить доступ","customRolesTitle":"Пользовательские роли для этой организации","customRolesNote":"Эти роли видит только эта организация. Её менеджер может создавать, редактировать и удалять их.","customRoleName":"Название пользовательской роли","customRoleLevel":"Уровень иерархии (1 — самый высокий ниже менеджера организации)","deleteBranch":"Удалить","accessPerson":"Человек","clockTitle":"Отметка прихода / ухода","reportSalesOf":"Продажи","inviteMsg":"Сообщение-приглашение","sendNote":"Приглашение отправляется по электронной почте автоматически. Вы также можете скопировать или поделиться этим сообщением.","templateLang":"Язык сообщения","templateLangNote":"Язык сообщения: управляет только письмом/сообщением-приглашением для этой организации, а не меню приложения. Язык приложения можно изменить в верхней части страницы.","templateText":"Шаблон сообщения (редактируемый)","variables":"Автоматические переменные (нажмите, чтобы вставить):","preview":"Предпросмотр","copyMsg":"Копировать сообщение","shareMsg":"Поделиться сообщением","saveTemplate":"Сохранить шаблон для этой организации","resetTemplate":"Сбросить к значениям по умолчанию","acceptInvite":"Принять приглашение","myInvites":"Приглашения для меня","viewOnMap":"Посмотреть на карте","clockPhoto":"Фото","closePhoto":"Закрыть фото","viewPhoto":"Посмотреть фото","editBranch":"Редактировать","clockHours":"Часы","clockIn":"Отметить приход","photoIn":"Фото прихода","mapIn":"Местоположение прихода на карте","clockOut":"Отметить уход","photoOut":"Фото ухода","mapOut":"Местоположение ухода на карте","manualRecordedBy":"Записано","clockNone":"В этом периоде нет отметок времени.","clockFrom":"Дата с","clockTo":"Дата по","clockRangeApply":"Показать","clockPrev":"Предыдущий","clockNext":"Следующий","clockTable":"Мои отметки времени","reportClockOf":"Отметки времени","clockTotal":"Итого","payItemTotalAmount":"Общая сумма (необязательно)","payItemInstallments":"{count} платежей","payItemFinal":"последний {amount}","payItemEnds":"заканчивается {date}","payInvoice":"Счёт","payNoInvoice":"Без счёта","payTax":"Налог","payCommission":"Комиссия","payNoSales":"В этом периоде нет продаж.","payItemRecurring":"Повторять каждый месяц","payTotalHours":"Всего часов","payBase":"Базовая сумма (часы × почасовая ставка)","paySalesTotal":"Итого продаж","payDeductions":"Всего удержаний","payAdditions":"Всего надбавок","payNet":"Чистая оплата","saleBranch":"Отдел","saleDate":"Дата продажи","saleAmount":"Сумма","saleCommission":"Процент комиссии","saleCommissionCap":"По умолчанию и максимум: {cap}%. Вы можете только снизить его.","saleKind":"Тип оплаты","saleCashNote":"Продажа за наличные, налог не взимается","saleCardNote":"Продажа по карте, налог включён","saleSave":"Сохранить продажу","cancelEdit":"Отменить редактирование","saleDateRequired":"Введите дату продажи.","saleAmountRequired":"Введите сумму больше нуля.","saleCommissionRequired":"Комиссия должна быть от 0 до {cap}%.","saleSaved":"Продажа сохранена.","saleDeleteConfirm":"Удалить эту продажу?","saleDeleted":"Продажа удалена.","payItemNone":"Пока нет удержаний или надбавок.","payItemTitle":"Название","payItemDate":"Дата","payItemRepeat":"Повтор","payItemOneTime":"Только один раз","payItemTotalHelp":"Оставьте пустым, чтобы повторять без окончания. С общей суммой введите либо ежемесячную сумму, либо количество месяцев. Останавливается автоматически; остаток менее 100 объединяется с предыдущим платежом.","payItemByMonthly":"Введите ежемесячную сумму","payItemByMonths":"Введите количество месяцев","payItemMonths":"Количество месяцев","payItemSave":"Сохранить","payItemTitleRequired":"Введите название.","payItemAmountRequired":"Введите сумму больше нуля.","payItemDateRequired":"Введите дату.","payItemTotalRequired":"Общая сумма должна быть больше нуля, или оставьте пустым.","payItemMonthsRequired":"Введите целое количество месяцев и общую сумму.","payItemSaved":"Сохранено.","payItemDeleteConfirm":"Удалить этот элемент?","payItemDeleted":"Удалено.","manualClockPerson":"Человек","manualClockDate":"Дата","manualClockIn":"Время прихода","manualClockOut":"Время ухода","manualClockSave":"Сохранить время вручную","manualClockPersonRequired":"Выберите человека.","manualClockDateRequired":"Введите дату.","manualClockTimeRequired":"Введите оба времени.","manualClockSaved":"Время вручную сохранено.","manualClockDeleteConfirm":"Удалить эту отметку времени?","manualClockDeleted":"Отметка времени удалена.","clockWorking":"Вы отметили приход","clockNotIn":"Приход не отмечен","clockPhotoTaking":"Съёмка фото...","clockPhotoPreview":"Проверьте фото","clockPhotoKeep":"Использовать это фото","clockPhotoRetake":"Переснять","reportPerson":"Человек","memberListTitle":"Список участников","reportPayOf":"Отчёт об оплате и продажах","clockSaved":"Отметка времени сохранена.","branchLocationCompleteManager":"Местоположение этого отдела неполное. Заполните его широту, долготу и разрешённый радиус в Определениях, Отделах.","branchLocationNotDefinedEmployee":"Местоположение этого отдела не определено. Обратитесь к менеджеру организации, чтобы определить его.","geofenceLocationPrompt":"Включите геолокацию телефона и разрешите доступ к местоположению для отметки прихода/ухода. Без этого фото не делается и приход/уход не записывается.","geofenceLocationRetry":"Попробовать снова","geofenceLocationFailed":"Не удалось определить ваше местоположение, поэтому приход/уход не записан.","outsideGeofence":"Вы не находитесь внутри разрешённой зоны.","clockTab":"Главная","reportTab":"Отчёт","inviteeNoOrg":"Сейчас без организации","inviteeAllNote":"Люди, которых вы пригласили в выбранную организацию.","branchOwnerOnly":"Менеджер организации может создавать, редактировать и удалять отделы в этой организации.","branchName":"Название","branchType":"Тип","address":"Адрес (необязательно)","latitude":"Широта (обязательно)","longitude":"Долгота (обязательно)","useLocation":"Использовать моё текущее местоположение","radius":"Разрешённый радиус (метры)","orgBlockedMsg":"Эта организация заблокирована владельцем платформы. Доступ закрыт; данные сохранены.","cancelInvite":"Отменить приглашение","noPending":"Нет ожидающих приглашений.","sendInvite":"Отправить приглашение","transferNote":"Приглашённый человек становится менеджером организации. Менеджер платформы остаётся менеджером платформы; передача управления не нужна.","pendingInvites":"Ожидающие приглашения","inviteName":"Имя человека","inviteEmail":"Электронная почта","templateInSettings":"Шаблон сообщения-приглашения находится на вкладке Настройки.","editTemplateSettings":"Редактировать сообщение-приглашение в Настройках","showPassword":"Показать пароль","email":"Электронная почта","signUp":"Создать учётную запись","signIn":"Войти","clockRangeInvalid":"Выберите действительные даты с и по.","mismatch":"Пароли не совпадают.","confirmDeleteBranch":"Удалить этот отдел?","branchDeleted":"Отдел удалён.","inviteCancelled":"Приглашение отменено.","emailSending":"Отправка письма...","emailSentTo":"Письмо отправлено на {email}.","emailSendFailed":"Письмо не отправлено. Вместо этого скопируйте или поделитесь сообщением.","inviteAccepted":"Приглашение принято.","locationFailed":"Не удалось определить местоположение.","orgCount":"организаций","branchNameRequired":"Введите название.","branchLocationRequired":"Местоположение отдела обязательно: введите широту, долготу и радиус.","badCoords":"Местоположение отдела обязательно: введите широту и долготу.","badRadius":"Радиус должен быть положительным числом.","addressNotSaved":"Отдел сохранён, но для адреса нужно одноразовое обновление базы данных в supabase/invitations.sql.","deptSetup":"Для пользовательских типов отделов нужно одноразовое обновление базы данных в supabase/block-organization.sql. Запустите этот файл один раз в SQL Editor Supabase, затем сохраните снова.","copied":"Сообщение скопировано.","copyFailed":"Не удалось скопировать; выделите текст предпросмотра и скопируйте его вручную.","settingsSetup":"Для сохранения ваших личных настроек нужно одноразовое обновление базы данных в supabase/per-user-settings.sql и supabase/invite-roles-govern.sql. Запустите эти файлы один раз в SQL Editor Supabase, затем сохраните снова.","customRoleSetup":"Для пользовательских ролей нужно одноразовое обновление базы данных в supabase/custom-roles.sql. Запустите этот файл один раз в SQL Editor Supabase, затем попробуйте снова.","customRoleInUse":"Эта пользовательская роль всё ещё используется участником или приглашением. Сначала измените их роль, затем удалите её.","customRoleNameRequired":"Введите название пользовательской роли.","customRoleSaved":"Пользовательская роль сохранена.","confirmDeleteCustomRole":"Удалить пользовательскую роль {name}?","customRoleDeleted":"Пользовательская роль удалена.","accessSaved":"Доступ сохранён.","orgNameRequired":"Введите название организации.","orgSaved":"Организация сохранена.","ownerOnlyOrg":"Только владелец платформы может создавать или блокировать организации.","inviteSaved":"Приглашение сохранено. Скопируйте или поделитесь сообщением-приглашением ниже, чтобы человек мог открыть свою ссылку.","inviteEmailFailed":"Приглашение сохранено, но письмо не отправлено. Скопируйте или поделитесь сообщением, или завершите настройку электронной почты.","blockSetup":"Для блокировки нужно одноразовое обновление базы данных в supabase/block-organization.sql.","confirmDeleteOrg":"Удалить {name} навсегда? Все её отделы, членства, приглашения и записи будут удалены. Это нельзя отменить.","orgDeleted":"Организация удалена.","deleteSetup":"Для удаления нужно одноразовое обновление базы данных в supabase/block-organization.sql.","connected":"Сервер подключён.","created":"Организация создана.","tablesMissing":"Сервер доступен, но таблицы ещё не готовы.","developerTitle":"Режим разработчика","developerNote":"Отдельная версия в режиме разработчика с ошибками на языке программирования.","openDeveloper":"Открыть режим разработчика","returnNormalPayroll":"Вернуться к обычной версии Payroll","exitDeveloperTitle":"Выйти из режима разработчика","returnMainApp":"Вернуться в основное приложение"},"ar":{"sessionExpired":"انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.","clockPhotoFailed":"تم حفظ وقت الحضور، لكن لم يتم حفظ الصورة.","welcome":"مرحبًا بك في Work Hours Group","intro":"سجّل الحضور والانصراف، وسجّل المبيعات، واحسب أجور فريقك. سجّل الدخول ببريدك الإلكتروني. ينضم أعضاء الفريق الجدد عبر رابط الدعوة الشخصي الخاص بهم.","platformManager":"مدير المنصة","role":"الدور","blockedOrg":"محظورة","pinned":"مثبّتة","noOrgMatch":"لا توجد منظمة تطابق بحثك.","organizations":"المنظمات","personal":"المساحة الشخصية","noOrgsUser":"ليس لديك منظمة بعد. عندما يدعوك مديرك، ستظهر هنا.","chooseSpace":"اختر المساحة","mySpaces":"مساحاتي","searchOrg":"ابحث عن المنظمات بالاسم","clearSearch":"مسح البحث","checking":"جارٍ التحقق من الخادم...","noOrgs":"ليس لديك منظمة بعد. أنشئ منظمتك الأولى أدناه، أو انتظر دعوة من مديرك.","geofenceOnPunch":"تسجيل الحضور/الانصراف فقط داخل منطقة القسم المحدد","inviteRole":"الدور","showCreateOrg":"＋ إنشاء منظمة","managerEmail":"البريد الإلكتروني لدعوة المدير (اختياري)","create":"إنشاء","accessNote":"اختر نوع الوصول ودورًا. يشمل الوصول العرض تلقائيًا. هذه هي الإعدادات الافتراضية للأدوار للمستخدمين الجدد؛ وتبقى الاستثناءات الشخصية كما هي.","accessType":"نوع الوصول","accessRole":"الدور","accessView":"العرض","accessAccess":"الوصول","accessManagerFixed":"يملك مدير المنظمة دائمًا حق العرض والوصول.","accessOnlyManagerGrant":"يمكن لمدير المنظمة فقط منح هذا الوصول.","accessSave":"حفظ الوصول","customRolesTitle":"أدوار مخصصة لهذه المنظمة","customRolesNote":"ترى هذه المنظمة فقط هذه الأدوار. ويمكن لمديرها إنشاءها وتعديلها وحذفها.","customRoleName":"اسم الدور المخصص","customRoleLevel":"مستوى التسلسل الهرمي (1 هو الأعلى تحت مدير المنظمة)","deleteBranch":"حذف","accessPerson":"الشخص","clockTitle":"تسجيل الحضور / الانصراف","reportSalesOf":"المبيعات","inviteMsg":"رسالة الدعوة","sendNote":"تُرسل الدعوة بالبريد الإلكتروني تلقائيًا. يمكنك أيضًا نسخ هذه الرسالة أو مشاركتها.","templateLang":"لغة الرسالة","templateLangNote":"لغة الرسالة: تتحكم فقط في بريد/رسالة الدعوة لهذه المنظمة، وليس في قوائم التطبيق. يمكن تغيير لغة التطبيق من أعلى الصفحة.","templateText":"قالب الرسالة (قابل للتعديل)","variables":"متغيرات تلقائية (اضغط للإدراج):","preview":"معاينة","copyMsg":"نسخ الرسالة","shareMsg":"مشاركة الرسالة","saveTemplate":"حفظ القالب لهذه المنظمة","resetTemplate":"إعادة التعيين إلى الافتراضي","acceptInvite":"قبول الدعوة","myInvites":"الدعوات الموجّهة إليّ","viewOnMap":"عرض على الخريطة","clockPhoto":"الصورة","closePhoto":"إغلاق الصورة","viewPhoto":"عرض الصورة","editBranch":"تعديل","clockHours":"الساعات","clockIn":"تسجيل الحضور","photoIn":"صورة الحضور","mapIn":"موقع تسجيل الحضور على الخريطة","clockOut":"تسجيل الانصراف","photoOut":"صورة الانصراف","mapOut":"موقع تسجيل الانصراف على الخريطة","manualRecordedBy":"سجّله","clockNone":"لا توجد أوقات حضور في هذه الفترة.","clockFrom":"من تاريخ","clockTo":"إلى تاريخ","clockRangeApply":"عرض","clockPrev":"السابق","clockNext":"التالي","clockTable":"أوقات حضوري","reportClockOf":"أوقات الحضور","clockTotal":"المجموع","payItemTotalAmount":"المبلغ الإجمالي (اختياري)","payItemInstallments":"{count} دفعات","payItemFinal":"الأخيرة {amount}","payItemEnds":"ينتهي في {date}","payInvoice":"فاتورة","payNoInvoice":"بدون فاتورة","payTax":"الضريبة","payCommission":"العمولة","payNoSales":"لا توجد مبيعات في هذه الفترة.","payItemRecurring":"التكرار كل شهر","payTotalHours":"إجمالي الساعات","payBase":"المبلغ الأساسي (الساعات × أجر الساعة)","paySalesTotal":"إجمالي المبيعات","payDeductions":"إجمالي الخصومات","payAdditions":"إجمالي الإضافات","payNet":"صافي الأجر","saleBranch":"القسم","saleDate":"تاريخ البيع","saleAmount":"المبلغ","saleCommission":"نسبة العمولة","saleCommissionCap":"الافتراضي والحد الأقصى: {cap}%. يمكنك خفضها فقط.","saleKind":"نوع الدفع","saleCashNote":"بيع نقدي، بدون ضريبة","saleCardNote":"بيع بالبطاقة، الضريبة مشمولة","saleSave":"حفظ البيع","cancelEdit":"إلغاء التعديل","saleDateRequired":"أدخل تاريخ البيع.","saleAmountRequired":"أدخل مبلغًا أكبر من صفر.","saleCommissionRequired":"يجب أن تكون العمولة بين 0 و{cap}%.","saleSaved":"تم حفظ البيع.","saleDeleteConfirm":"حذف هذا البيع؟","saleDeleted":"تم حذف البيع.","payItemNone":"لا توجد خصومات أو إضافات بعد.","payItemTitle":"العنوان","payItemDate":"التاريخ","payItemRepeat":"التكرار","payItemOneTime":"مرة واحدة فقط","payItemTotalHelp":"اتركه فارغًا للتكرار دون نهاية. مع وجود إجمالي، أدخل إما المبلغ الشهري أو عدد الأشهر. يتوقف تلقائيًا؛ ويُدمج الباقي الأقل من 100 في الدفعة السابقة.","payItemByMonthly":"أدخل المبلغ الشهري","payItemByMonths":"أدخل عدد الأشهر","payItemMonths":"عدد الأشهر","payItemSave":"حفظ","payItemTitleRequired":"أدخل عنوانًا.","payItemAmountRequired":"أدخل مبلغًا أكبر من صفر.","payItemDateRequired":"أدخل التاريخ.","payItemTotalRequired":"يجب أن يكون الإجمالي أكبر من صفر، أو اتركه فارغًا.","payItemMonthsRequired":"أدخل عددًا صحيحًا من الأشهر والمبلغ الإجمالي.","payItemSaved":"تم الحفظ.","payItemDeleteConfirm":"حذف هذا العنصر؟","payItemDeleted":"تم الحذف.","manualClockPerson":"الشخص","manualClockDate":"التاريخ","manualClockIn":"وقت تسجيل الحضور","manualClockOut":"وقت تسجيل الانصراف","manualClockSave":"حفظ الوقت اليدوي","manualClockPersonRequired":"اختر شخصًا.","manualClockDateRequired":"أدخل التاريخ.","manualClockTimeRequired":"أدخل الوقتين.","manualClockSaved":"تم حفظ الوقت اليدوي.","manualClockDeleteConfirm":"حذف وقت الحضور هذا؟","manualClockDeleted":"تم حذف وقت الحضور.","clockWorking":"لقد سجّلت حضورك","clockNotIn":"لم تسجّل حضورك","clockPhotoTaking":"جارٍ التقاط الصورة...","clockPhotoPreview":"تحقق من صورتك","clockPhotoKeep":"استخدام هذه الصورة","clockPhotoRetake":"إعادة الالتقاط","reportPerson":"الشخص","memberListTitle":"قائمة الأعضاء","reportPayOf":"تقرير الأجور والمبيعات","clockSaved":"تم حفظ وقت الحضور.","branchLocationCompleteManager":"موقع هذا القسم غير مكتمل. يرجى إكمال خط العرض وخط الطول ونصف القطر المسموح به في التعريفات، الأقسام.","branchLocationNotDefinedEmployee":"لم يتم تحديد موقع هذا القسم. يرجى التواصل مع مدير المنظمة لتحديده.","geofenceLocationPrompt":"شغّل موقع الهاتف واسمح بالوصول إلى الموقع لتسجيل الحضور/الانصراف. بدونه، لن تُؤخذ صورة ولن يُسجّل الحضور/الانصراف.","geofenceLocationRetry":"حاول مرة أخرى","geofenceLocationFailed":"تعذّرت قراءة موقعك، لذا لم يُسجّل الحضور/الانصراف.","outsideGeofence":"أنت لست داخل المنطقة المسموح بها.","clockTab":"الرئيسية","reportTab":"التقرير","inviteeNoOrg":"لا توجد منظمة الآن","inviteeAllNote":"الأشخاص الذين دعوتهم إلى المنظمة المحددة.","branchOwnerOnly":"يمكن لمدير المنظمة إنشاء الأقسام وتعديلها وحذفها في هذه المنظمة.","branchName":"الاسم","branchType":"النوع","address":"العنوان (اختياري)","latitude":"خط العرض (مطلوب)","longitude":"خط الطول (مطلوب)","useLocation":"استخدام موقعي الحالي","radius":"نصف القطر المسموح به (بالأمتار)","orgBlockedMsg":"هذه المنظمة محظورة من مالك المنصة. الوصول مغلق؛ والبيانات محفوظة.","cancelInvite":"إلغاء الدعوة","noPending":"لا توجد دعوات معلّقة.","sendInvite":"إرسال الدعوة","transferNote":"يصبح الشخص المدعو مدير المنظمة. ويبقى مدير المنصة مديرًا للمنصة؛ ولا حاجة لنقل الإدارة.","pendingInvites":"الدعوات المعلّقة","inviteName":"اسم الشخص","inviteEmail":"البريد الإلكتروني","templateInSettings":"قالب رسالة الدعوة موجود في علامة تبويب الإعدادات.","editTemplateSettings":"تعديل رسالة الدعوة في الإعدادات","showPassword":"إظهار كلمة المرور","email":"البريد الإلكتروني","signUp":"إنشاء حساب","signIn":"تسجيل الدخول","clockRangeInvalid":"اختر تاريخ بداية ونهاية صالحين.","mismatch":"كلمتا المرور غير متطابقتين.","confirmDeleteBranch":"حذف هذا القسم؟","branchDeleted":"تم حذف القسم.","inviteCancelled":"تم إلغاء الدعوة.","emailSending":"جارٍ إرسال البريد الإلكتروني...","emailSentTo":"تم إرسال البريد الإلكتروني إلى {email}.","emailSendFailed":"لم يتم إرسال البريد الإلكتروني. انسخ الرسالة أو شاركها بدلًا من ذلك.","inviteAccepted":"تم قبول الدعوة.","locationFailed":"تعذّرت قراءة الموقع.","orgCount":"منظمات","branchNameRequired":"أدخل اسمًا.","branchLocationRequired":"موقع القسم مطلوب: أدخل خط العرض وخط الطول ونصف القطر.","badCoords":"موقع القسم مطلوب: أدخل خط العرض وخط الطول معًا.","badRadius":"يجب أن يكون نصف القطر رقمًا موجبًا.","addressNotSaved":"تم حفظ القسم، لكن العنوان يحتاج إلى تحديث قاعدة البيانات لمرة واحدة في supabase/invitations.sql.","deptSetup":"تحتاج أنواع الأقسام المخصصة إلى تحديث قاعدة البيانات لمرة واحدة في supabase/block-organization.sql. شغّل ذلك الملف مرة واحدة في Supabase SQL Editor، ثم احفظ مرة أخرى.","copied":"تم نسخ الرسالة.","copyFailed":"فشل النسخ؛ حدّد نص المعاينة وانسخه يدويًا.","settingsSetup":"يحتاج حفظ إعداداتك الشخصية إلى تحديث قاعدة البيانات لمرة واحدة في supabase/per-user-settings.sql وsupabase/invite-roles-govern.sql. شغّل هذين الملفين مرة واحدة في Supabase SQL Editor، ثم احفظ مرة أخرى.","customRoleSetup":"تحتاج الأدوار المخصصة إلى تحديث قاعدة البيانات لمرة واحدة في supabase/custom-roles.sql. شغّل ذلك الملف مرة واحدة في Supabase SQL Editor، ثم حاول مرة أخرى.","customRoleInUse":"لا يزال هذا الدور المخصص مستخدمًا من عضو أو دعوة. غيّر دوره أولًا، ثم احذفه.","customRoleNameRequired":"أدخل اسم الدور المخصص.","customRoleSaved":"تم حفظ الدور المخصص.","confirmDeleteCustomRole":"حذف الدور المخصص {name}؟","customRoleDeleted":"تم حذف الدور المخصص.","accessSaved":"تم حفظ الوصول.","orgNameRequired":"أدخل اسم المنظمة.","orgSaved":"تم حفظ المنظمة.","ownerOnlyOrg":"يمكن لمالك المنصة فقط إنشاء المنظمات أو حظرها.","inviteSaved":"تم حفظ الدعوة. انسخ رسالة الدعوة أدناه أو شاركها حتى يتمكن الشخص من فتح رابطه.","inviteEmailFailed":"تم حفظ الدعوة، لكن لم يتم إرسال البريد الإلكتروني. انسخ الرسالة أو شاركها، أو أكمل إعداد البريد الإلكتروني.","blockSetup":"يحتاج الحظر إلى تحديث قاعدة البيانات لمرة واحدة في supabase/block-organization.sql.","confirmDeleteOrg":"حذف {name} نهائيًا؟ سيتم حذف جميع أقسامها وعضوياتها ودعواتها وسجلاتها. لا يمكن التراجع عن هذا.","orgDeleted":"تم حذف المنظمة.","deleteSetup":"يحتاج الحذف إلى تحديث قاعدة البيانات لمرة واحدة في supabase/block-organization.sql.","connected":"تم الاتصال بالخادم.","created":"تم إنشاء المنظمة.","tablesMissing":"الخادم متاح، لكن الجداول ليست جاهزة بعد.","developerTitle":"وضع المطور","developerNote":"نسخة منفصلة بوضع المطور تعرض الأخطاء بلغة البرمجة.","openDeveloper":"فتح وضع المطور","returnNormalPayroll":"العودة إلى نسخة Payroll العادية","exitDeveloperTitle":"الخروج من وضع المطور","returnMainApp":"العودة إلى التطبيق الرئيسي"},"pa":{"sessionExpired":"ਤੁਹਾਡਾ ਸੈਸ਼ਨ ਖਤਮ ਹੋ ਗਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਸਾਈਨ ਇਨ ਕਰੋ।","clockPhotoFailed":"ਕਲਾਕ ਸਮਾਂ ਸੇਵ ਹੋ ਗਿਆ, ਪਰ ਫੋਟੋ ਸੇਵ ਨਹੀਂ ਹੋਈ।","welcome":"Work Hours Group ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ","intro":"ਕਲਾਕ ਇਨ ਅਤੇ ਆਊਟ ਕਰੋ, ਵਿਕਰੀ ਦਰਜ ਕਰੋ, ਅਤੇ ਆਪਣੀ ਟੀਮ ਦੀ ਤਨਖਾਹ ਦਾ ਹਿਸਾਬ ਲਗਾਓ। ਆਪਣੀ ਈਮੇਲ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ। ਨਵੇਂ ਟੀਮ ਮੈਂਬਰ ਆਪਣੇ ਨਿੱਜੀ ਸੱਦਾ ਲਿੰਕ ਨਾਲ ਸ਼ਾਮਲ ਹੁੰਦੇ ਹਨ।","platformManager":"ਪਲੇਟਫਾਰਮ ਮੈਨੇਜਰ","role":"ਭੂਮਿਕਾ","blockedOrg":"ਬਲੌਕ ਕੀਤੀ","pinned":"ਪਿੰਨ ਕੀਤੀ","noOrgMatch":"ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੋਈ ਸੰਸਥਾ ਮੇਲ ਨਹੀਂ ਖਾਂਦੀ।","organizations":"ਸੰਸਥਾਵਾਂ","personal":"ਨਿੱਜੀ ਥਾਂ","noOrgsUser":"ਤੁਹਾਡੀ ਅਜੇ ਕੋਈ ਸੰਸਥਾ ਨਹੀਂ ਹੈ। ਜਦੋਂ ਤੁਹਾਡਾ ਮੈਨੇਜਰ ਤੁਹਾਨੂੰ ਸੱਦਾ ਦੇਵੇਗਾ, ਇਹ ਇੱਥੇ ਦਿਖਾਈ ਦੇਵੇਗੀ।","chooseSpace":"ਥਾਂ ਚੁਣੋ","mySpaces":"ਮੇਰੀਆਂ ਥਾਵਾਂ","searchOrg":"ਨਾਮ ਨਾਲ ਸੰਸਥਾਵਾਂ ਖੋਜੋ","clearSearch":"ਖੋਜ ਸਾਫ਼ ਕਰੋ","checking":"ਸਰਵਰ ਦੀ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ...","noOrgs":"ਤੁਹਾਡੀ ਅਜੇ ਕੋਈ ਸੰਸਥਾ ਨਹੀਂ ਹੈ। ਹੇਠਾਂ ਆਪਣੀ ਪਹਿਲੀ ਸੰਸਥਾ ਬਣਾਓ, ਜਾਂ ਆਪਣੇ ਮੈਨੇਜਰ ਦੇ ਸੱਦੇ ਦੀ ਉਡੀਕ ਕਰੋ।","geofenceOnPunch":"ਕਲਾਕ ਇਨ/ਆਊਟ ਸਿਰਫ਼ ਚੁਣੇ ਵਿਭਾਗ ਦੇ ਖੇਤਰ ਅੰਦਰ","inviteRole":"ਭੂਮਿਕਾ","showCreateOrg":"＋ ਸੰਸਥਾ ਬਣਾਓ","managerEmail":"ਮੈਨੇਜਰ ਸੱਦਾ ਈਮੇਲ (ਵਿਕਲਪਿਕ)","create":"ਬਣਾਓ","accessNote":"ਪਹੁੰਚ ਦੀ ਕਿਸਮ ਅਤੇ ਭੂਮਿਕਾ ਚੁਣੋ। ਪਹੁੰਚ ਵਿੱਚ ਦੇਖਣਾ ਆਪਣੇ ਆਪ ਸ਼ਾਮਲ ਹੁੰਦਾ ਹੈ। ਇਹ ਨਵੇਂ ਵਰਤੋਂਕਾਰਾਂ ਲਈ ਭੂਮਿਕਾ ਦੇ ਮੂਲ ਸੈਟਿੰਗ ਹਨ; ਨਿੱਜੀ ਅਪਵਾਦ ਬਣੇ ਰਹਿੰਦੇ ਹਨ।","accessType":"ਪਹੁੰਚ ਦੀ ਕਿਸਮ","accessRole":"ਭੂਮਿਕਾ","accessView":"ਦੇਖੋ","accessAccess":"ਪਹੁੰਚ","accessManagerFixed":"ਸੰਸਥਾ ਮੈਨੇਜਰ ਕੋਲ ਹਮੇਸ਼ਾ ਦੇਖਣ ਅਤੇ ਪਹੁੰਚ ਦਾ ਹੱਕ ਹੁੰਦਾ ਹੈ।","accessOnlyManagerGrant":"ਇਹ ਪਹੁੰਚ ਸਿਰਫ਼ ਸੰਸਥਾ ਮੈਨੇਜਰ ਹੀ ਦੇ ਸਕਦਾ ਹੈ।","accessSave":"ਪਹੁੰਚ ਸੇਵ ਕਰੋ","customRolesTitle":"ਇਸ ਸੰਸਥਾ ਲਈ ਕਸਟਮ ਭੂਮਿਕਾਵਾਂ","customRolesNote":"ਇਹ ਭੂਮਿਕਾਵਾਂ ਸਿਰਫ਼ ਇਹ ਸੰਸਥਾ ਹੀ ਦੇਖਦੀ ਹੈ। ਇਸਦਾ ਮੈਨੇਜਰ ਉਨ੍ਹਾਂ ਨੂੰ ਬਣਾ, ਬਦਲ ਅਤੇ ਮਿਟਾ ਸਕਦਾ ਹੈ।","customRoleName":"ਕਸਟਮ ਭੂਮਿਕਾ ਦਾ ਨਾਮ","customRoleLevel":"ਦਰਜਾਬੰਦੀ ਪੱਧਰ (1 ਸੰਸਥਾ ਮੈਨੇਜਰ ਤੋਂ ਹੇਠਾਂ ਸਭ ਤੋਂ ਉੱਚਾ ਹੈ)","deleteBranch":"ਮਿਟਾਓ","accessPerson":"ਵਿਅਕਤੀ","clockTitle":"ਕਲਾਕ ਇਨ / ਆਊਟ","reportSalesOf":"ਵਿਕਰੀ","inviteMsg":"ਸੱਦਾ ਸੁਨੇਹਾ","sendNote":"ਸੱਦਾ ਆਪਣੇ ਆਪ ਈਮੇਲ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਤੁਸੀਂ ਇਹ ਸੁਨੇਹਾ ਕਾਪੀ ਜਾਂ ਸਾਂਝਾ ਵੀ ਕਰ ਸਕਦੇ ਹੋ।","templateLang":"ਸੁਨੇਹੇ ਦੀ ਭਾਸ਼ਾ","templateLangNote":"ਸੁਨੇਹੇ ਦੀ ਭਾਸ਼ਾ: ਇਹ ਸਿਰਫ਼ ਇਸ ਸੰਸਥਾ ਦੇ ਸੱਦਾ ਈਮੇਲ/ਸੁਨੇਹੇ ਨੂੰ ਕੰਟਰੋਲ ਕਰਦੀ ਹੈ, ਐਪ ਦੇ ਮੀਨੂਆਂ ਨੂੰ ਨਹੀਂ। ਐਪ ਦੀ ਭਾਸ਼ਾ ਪੰਨੇ ਦੇ ਸਿਖਰ ਤੋਂ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ।","templateText":"ਸੁਨੇਹਾ ਟੈਂਪਲੇਟ (ਬਦਲਣਯੋਗ)","variables":"ਆਟੋਮੈਟਿਕ ਵੇਰੀਏਬਲ (ਪਾਉਣ ਲਈ ਦਬਾਓ):","preview":"ਪੂਰਵਦਰਸ਼ਨ","copyMsg":"ਸੁਨੇਹਾ ਕਾਪੀ ਕਰੋ","shareMsg":"ਸੁਨੇਹਾ ਸਾਂਝਾ ਕਰੋ","saveTemplate":"ਇਸ ਸੰਸਥਾ ਲਈ ਟੈਂਪਲੇਟ ਸੇਵ ਕਰੋ","resetTemplate":"ਮੂਲ 'ਤੇ ਰੀਸੈੱਟ ਕਰੋ","acceptInvite":"ਸੱਦਾ ਸਵੀਕਾਰ ਕਰੋ","myInvites":"ਮੇਰੇ ਲਈ ਸੱਦੇ","viewOnMap":"ਨਕਸ਼ੇ 'ਤੇ ਦੇਖੋ","clockPhoto":"ਫੋਟੋ","closePhoto":"ਫੋਟੋ ਬੰਦ ਕਰੋ","viewPhoto":"ਫੋਟੋ ਦੇਖੋ","editBranch":"ਬਦਲੋ","clockHours":"ਘੰਟੇ","clockIn":"ਕਲਾਕ ਇਨ","photoIn":"ਇਨ ਫੋਟੋ","mapIn":"ਨਕਸ਼ੇ 'ਤੇ ਕਲਾਕ-ਇਨ ਟਿਕਾਣਾ","clockOut":"ਕਲਾਕ ਆਊਟ","photoOut":"ਆਊਟ ਫੋਟੋ","mapOut":"ਨਕਸ਼ੇ 'ਤੇ ਕਲਾਕ-ਆਊਟ ਟਿਕਾਣਾ","manualRecordedBy":"ਦਰਜ ਕੀਤਾ","clockNone":"ਇਸ ਸਮੇਂ ਵਿੱਚ ਕੋਈ ਕਲਾਕ ਸਮਾਂ ਨਹੀਂ ਹੈ।","clockFrom":"ਤਾਰੀਖ਼ ਤੋਂ","clockTo":"ਤਾਰੀਖ਼ ਤੱਕ","clockRangeApply":"ਦਿਖਾਓ","clockPrev":"ਪਿਛਲਾ","clockNext":"ਅਗਲਾ","clockTable":"ਮੇਰੇ ਕਲਾਕ ਸਮੇਂ","reportClockOf":"ਕਲਾਕ ਸਮੇਂ","clockTotal":"ਕੁੱਲ","payItemTotalAmount":"ਕੁੱਲ ਰਕਮ (ਵਿਕਲਪਿਕ)","payItemInstallments":"{count} ਭੁਗਤਾਨ","payItemFinal":"ਅੰਤਿਮ {amount}","payItemEnds":"{date} ਨੂੰ ਖਤਮ ਹੁੰਦਾ ਹੈ","payInvoice":"ਇਨਵੌਇਸ","payNoInvoice":"ਕੋਈ ਇਨਵੌਇਸ ਨਹੀਂ","payTax":"ਟੈਕਸ","payCommission":"ਕਮਿਸ਼ਨ","payNoSales":"ਇਸ ਸਮੇਂ ਵਿੱਚ ਕੋਈ ਵਿਕਰੀ ਨਹੀਂ ਹੈ।","payItemRecurring":"ਹਰ ਮਹੀਨੇ ਦੁਹਰਾਓ","payTotalHours":"ਕੁੱਲ ਘੰਟੇ","payBase":"ਮੂਲ ਰਕਮ (ਘੰਟੇ × ਪ੍ਰਤੀ ਘੰਟਾ ਦਰ)","paySalesTotal":"ਵਿਕਰੀ ਦਾ ਕੁੱਲ","payDeductions":"ਕੁੱਲ ਕਟੌਤੀਆਂ","payAdditions":"ਕੁੱਲ ਵਾਧੇ","payNet":"ਸ਼ੁੱਧ ਤਨਖਾਹ","saleBranch":"ਵਿਭਾਗ","saleDate":"ਵਿਕਰੀ ਦੀ ਤਾਰੀਖ਼","saleAmount":"ਰਕਮ","saleCommission":"ਕਮਿਸ਼ਨ ਫ਼ੀਸਦ","saleCommissionCap":"ਮੂਲ ਅਤੇ ਵੱਧ ਤੋਂ ਵੱਧ: {cap}%. ਤੁਸੀਂ ਇਸਨੂੰ ਸਿਰਫ਼ ਘਟਾ ਸਕਦੇ ਹੋ।","saleKind":"ਭੁਗਤਾਨ ਦੀ ਕਿਸਮ","saleCashNote":"ਨਕਦ ਵਿਕਰੀ, ਕੋਈ ਟੈਕਸ ਨਹੀਂ ਲੱਗਾ","saleCardNote":"ਕਾਰਡ ਵਿਕਰੀ, ਟੈਕਸ ਸ਼ਾਮਲ ਹੈ","saleSave":"ਵਿਕਰੀ ਸੇਵ ਕਰੋ","cancelEdit":"ਬਦਲਾਅ ਰੱਦ ਕਰੋ","saleDateRequired":"ਵਿਕਰੀ ਦੀ ਤਾਰੀਖ਼ ਪਾਓ।","saleAmountRequired":"ਸਿਫ਼ਰ ਤੋਂ ਵੱਧ ਰਕਮ ਪਾਓ।","saleCommissionRequired":"ਕਮਿਸ਼ਨ 0 ਅਤੇ {cap}% ਦੇ ਵਿਚਕਾਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।","saleSaved":"ਵਿਕਰੀ ਸੇਵ ਹੋ ਗਈ।","saleDeleteConfirm":"ਇਹ ਵਿਕਰੀ ਮਿਟਾਉਣੀ ਹੈ?","saleDeleted":"ਵਿਕਰੀ ਮਿਟਾ ਦਿੱਤੀ ਗਈ।","payItemNone":"ਅਜੇ ਕੋਈ ਕਟੌਤੀ ਜਾਂ ਵਾਧਾ ਨਹੀਂ ਹੈ।","payItemTitle":"ਸਿਰਲੇਖ","payItemDate":"ਤਾਰੀਖ਼","payItemRepeat":"ਦੁਹਰਾਓ","payItemOneTime":"ਸਿਰਫ਼ ਇੱਕ ਵਾਰ","payItemTotalHelp":"ਬਿਨਾਂ ਅੰਤ ਦੁਹਰਾਉਣ ਲਈ ਖਾਲੀ ਛੱਡੋ। ਕੁੱਲ ਹੋਣ 'ਤੇ, ਮਹੀਨਾਵਾਰ ਰਕਮ ਜਾਂ ਮਹੀਨਿਆਂ ਦੀ ਗਿਣਤੀ ਪਾਓ। ਇਹ ਆਪਣੇ ਆਪ ਰੁਕ ਜਾਂਦਾ ਹੈ; 100 ਤੋਂ ਘੱਟ ਬਚੀ ਰਕਮ ਪਿਛਲੇ ਭੁਗਤਾਨ ਵਿੱਚ ਮਿਲ ਜਾਂਦੀ ਹੈ।","payItemByMonthly":"ਮਹੀਨਾਵਾਰ ਰਕਮ ਪਾਓ","payItemByMonths":"ਮਹੀਨਿਆਂ ਦੀ ਗਿਣਤੀ ਪਾਓ","payItemMonths":"ਮਹੀਨਿਆਂ ਦੀ ਗਿਣਤੀ","payItemSave":"ਸੇਵ ਕਰੋ","payItemTitleRequired":"ਸਿਰਲੇਖ ਪਾਓ।","payItemAmountRequired":"ਸਿਫ਼ਰ ਤੋਂ ਵੱਧ ਰਕਮ ਪਾਓ।","payItemDateRequired":"ਤਾਰੀਖ਼ ਪਾਓ।","payItemTotalRequired":"ਕੁੱਲ ਸਿਫ਼ਰ ਤੋਂ ਵੱਧ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ, ਜਾਂ ਇਸਨੂੰ ਖਾਲੀ ਛੱਡੋ।","payItemMonthsRequired":"ਮਹੀਨਿਆਂ ਦੀ ਪੂਰੀ ਗਿਣਤੀ ਅਤੇ ਕੁੱਲ ਰਕਮ ਪਾਓ।","payItemSaved":"ਸੇਵ ਹੋ ਗਿਆ।","payItemDeleteConfirm":"ਇਹ ਆਈਟਮ ਮਿਟਾਉਣੀ ਹੈ?","payItemDeleted":"ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ।","manualClockPerson":"ਵਿਅਕਤੀ","manualClockDate":"ਤਾਰੀਖ਼","manualClockIn":"ਕਲਾਕ ਇਨ ਸਮਾਂ","manualClockOut":"ਕਲਾਕ ਆਊਟ ਸਮਾਂ","manualClockSave":"ਮੈਨੂਅਲ ਸਮਾਂ ਸੇਵ ਕਰੋ","manualClockPersonRequired":"ਵਿਅਕਤੀ ਚੁਣੋ।","manualClockDateRequired":"ਤਾਰੀਖ਼ ਪਾਓ।","manualClockTimeRequired":"ਦੋਵੇਂ ਸਮੇਂ ਪਾਓ।","manualClockSaved":"ਮੈਨੂਅਲ ਸਮਾਂ ਸੇਵ ਹੋ ਗਿਆ।","manualClockDeleteConfirm":"ਇਹ ਕਲਾਕ ਸਮਾਂ ਮਿਟਾਉਣਾ ਹੈ?","manualClockDeleted":"ਕਲਾਕ ਸਮਾਂ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ।","clockWorking":"ਤੁਸੀਂ ਕਲਾਕ ਇਨ ਹੋ","clockNotIn":"ਕਲਾਕ ਇਨ ਨਹੀਂ ਹੋ","clockPhotoTaking":"ਫੋਟੋ ਲਈ ਜਾ ਰਹੀ ਹੈ...","clockPhotoPreview":"ਆਪਣੀ ਫੋਟੋ ਜਾਂਚੋ","clockPhotoKeep":"ਇਹ ਫੋਟੋ ਵਰਤੋ","clockPhotoRetake":"ਦੁਬਾਰਾ ਲਓ","reportPerson":"ਵਿਅਕਤੀ","memberListTitle":"ਮੈਂਬਰ ਸੂਚੀ","reportPayOf":"ਤਨਖਾਹ ਅਤੇ ਵਿਕਰੀ ਰਿਪੋਰਟ","clockSaved":"ਕਲਾਕ ਸਮਾਂ ਸੇਵ ਹੋ ਗਿਆ।","branchLocationCompleteManager":"ਇਸ ਵਿਭਾਗ ਦਾ ਟਿਕਾਣਾ ਅਧੂਰਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਪਰਿਭਾਸ਼ਾਵਾਂ, ਵਿਭਾਗਾਂ ਵਿੱਚ ਇਸਦਾ ਅਕਸ਼ਾਂਸ਼, ਦੇਸ਼ਾਂਤਰ ਅਤੇ ਮਨਜ਼ੂਰ ਘੇਰਾ ਪੂਰਾ ਕਰੋ।","branchLocationNotDefinedEmployee":"ਇਸ ਵਿਭਾਗ ਦਾ ਟਿਕਾਣਾ ਤੈਅ ਨਹੀਂ ਕੀਤਾ ਗਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇਸਨੂੰ ਤੈਅ ਕਰਨ ਲਈ ਸੰਸਥਾ ਮੈਨੇਜਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।","geofenceLocationPrompt":"ਫ਼ੋਨ ਦਾ ਟਿਕਾਣਾ ਚਾਲੂ ਕਰੋ ਅਤੇ ਕਲਾਕ ਇਨ/ਆਊਟ ਲਈ ਟਿਕਾਣੇ ਦੀ ਪਹੁੰਚ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ। ਇਸ ਤੋਂ ਬਿਨਾਂ, ਕੋਈ ਫੋਟੋ ਨਹੀਂ ਲਈ ਜਾਂਦੀ ਅਤੇ ਕਲਾਕ ਇਨ/ਆਊਟ ਦਰਜ ਨਹੀਂ ਹੁੰਦਾ।","geofenceLocationRetry":"ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ","geofenceLocationFailed":"ਤੁਹਾਡਾ ਟਿਕਾਣਾ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ, ਇਸ ਲਈ ਕਲਾਕ ਇਨ/ਆਊਟ ਦਰਜ ਨਹੀਂ ਹੋਇਆ।","outsideGeofence":"ਤੁਸੀਂ ਮਨਜ਼ੂਰ ਖੇਤਰ ਦੇ ਅੰਦਰ ਨਹੀਂ ਹੋ।","clockTab":"ਮੁੱਖ","reportTab":"ਰਿਪੋਰਟ","inviteeNoOrg":"ਹੁਣ ਕੋਈ ਸੰਸਥਾ ਨਹੀਂ","inviteeAllNote":"ਉਹ ਲੋਕ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਚੁਣੀ ਸੰਸਥਾ ਵਿੱਚ ਸੱਦਾ ਦਿੱਤਾ।","branchOwnerOnly":"ਸੰਸਥਾ ਮੈਨੇਜਰ ਇਸ ਸੰਸਥਾ ਵਿੱਚ ਵਿਭਾਗ ਬਣਾ, ਬਦਲ ਅਤੇ ਮਿਟਾ ਸਕਦਾ ਹੈ।","branchName":"ਨਾਮ","branchType":"ਕਿਸਮ","address":"ਪਤਾ (ਵਿਕਲਪਿਕ)","latitude":"ਅਕਸ਼ਾਂਸ਼ (ਲੋੜੀਂਦਾ)","longitude":"ਦੇਸ਼ਾਂਤਰ (ਲੋੜੀਂਦਾ)","useLocation":"ਮੇਰਾ ਮੌਜੂਦਾ ਟਿਕਾਣਾ ਵਰਤੋ","radius":"ਮਨਜ਼ੂਰ ਘੇਰਾ (ਮੀਟਰ)","orgBlockedMsg":"ਇਹ ਸੰਸਥਾ ਪਲੇਟਫਾਰਮ ਮਾਲਕ ਵੱਲੋਂ ਬਲੌਕ ਕੀਤੀ ਗਈ ਹੈ। ਪਹੁੰਚ ਬੰਦ ਹੈ; ਡਾਟਾ ਸੁਰੱਖਿਅਤ ਹੈ।","cancelInvite":"ਸੱਦਾ ਰੱਦ ਕਰੋ","noPending":"ਕੋਈ ਬਕਾਇਆ ਸੱਦਾ ਨਹੀਂ ਹੈ।","sendInvite":"ਸੱਦਾ ਭੇਜੋ","transferNote":"ਸੱਦਾ ਪਾਇਆ ਵਿਅਕਤੀ ਸੰਸਥਾ ਮੈਨੇਜਰ ਬਣ ਜਾਂਦਾ ਹੈ। ਪਲੇਟਫਾਰਮ ਮੈਨੇਜਰ ਪਲੇਟਫਾਰਮ ਮੈਨੇਜਰ ਹੀ ਰਹਿੰਦਾ ਹੈ; ਪ੍ਰਬੰਧਨ ਤਬਦੀਲੀ ਦੀ ਕੋਈ ਲੋੜ ਨਹੀਂ ਹੈ।","pendingInvites":"ਬਕਾਇਆ ਸੱਦੇ","inviteName":"ਵਿਅਕਤੀ ਦਾ ਨਾਮ","inviteEmail":"ਈਮੇਲ","templateInSettings":"ਸੱਦਾ ਸੁਨੇਹਾ ਟੈਂਪਲੇਟ ਸੈਟਿੰਗਜ਼ ਟੈਬ ਵਿੱਚ ਹੈ।","editTemplateSettings":"ਸੈਟਿੰਗਜ਼ ਵਿੱਚ ਸੱਦਾ ਸੁਨੇਹਾ ਬਦਲੋ","showPassword":"ਪਾਸਵਰਡ ਦਿਖਾਓ","email":"ਈਮੇਲ","signUp":"ਖਾਤਾ ਬਣਾਓ","signIn":"ਸਾਈਨ ਇਨ ਕਰੋ","clockRangeInvalid":"ਸਹੀ ਸ਼ੁਰੂ ਅਤੇ ਅੰਤ ਤਾਰੀਖ਼ ਚੁਣੋ।","mismatch":"ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।","confirmDeleteBranch":"ਇਹ ਵਿਭਾਗ ਮਿਟਾਉਣਾ ਹੈ?","branchDeleted":"ਵਿਭਾਗ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ।","inviteCancelled":"ਸੱਦਾ ਰੱਦ ਕਰ ਦਿੱਤਾ ਗਿਆ।","emailSending":"ਈਮੇਲ ਭੇਜੀ ਜਾ ਰਹੀ ਹੈ...","emailSentTo":"{email} ਨੂੰ ਈਮੇਲ ਭੇਜ ਦਿੱਤੀ ਗਈ।","emailSendFailed":"ਈਮੇਲ ਨਹੀਂ ਭੇਜੀ ਗਈ। ਇਸ ਦੀ ਬਜਾਏ ਸੁਨੇਹਾ ਕਾਪੀ ਜਾਂ ਸਾਂਝਾ ਕਰੋ।","inviteAccepted":"ਸੱਦਾ ਸਵੀਕਾਰ ਕਰ ਲਿਆ ਗਿਆ।","locationFailed":"ਟਿਕਾਣਾ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ।","orgCount":"ਸੰਸਥਾਵਾਂ","branchNameRequired":"ਨਾਮ ਪਾਓ।","branchLocationRequired":"ਵਿਭਾਗ ਦਾ ਟਿਕਾਣਾ ਲੋੜੀਂਦਾ ਹੈ: ਅਕਸ਼ਾਂਸ਼, ਦੇਸ਼ਾਂਤਰ ਅਤੇ ਘੇਰਾ ਪਾਓ।","badCoords":"ਵਿਭਾਗ ਦਾ ਟਿਕਾਣਾ ਲੋੜੀਂਦਾ ਹੈ: ਅਕਸ਼ਾਂਸ਼ ਅਤੇ ਦੇਸ਼ਾਂਤਰ ਦੋਵੇਂ ਪਾਓ।","badRadius":"ਘੇਰਾ ਇੱਕ ਸਕਾਰਾਤਮਕ ਗਿਣਤੀ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ।","addressNotSaved":"ਵਿਭਾਗ ਸੇਵ ਹੋ ਗਿਆ, ਪਰ ਪਤੇ ਲਈ supabase/invitations.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ।","deptSetup":"ਕਸਟਮ ਵਿਭਾਗ ਕਿਸਮਾਂ ਲਈ supabase/block-organization.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਉਹ ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ, ਫਿਰ ਦੁਬਾਰਾ ਸੇਵ ਕਰੋ।","copied":"ਸੁਨੇਹਾ ਕਾਪੀ ਹੋ ਗਿਆ।","copyFailed":"ਕਾਪੀ ਅਸਫ਼ਲ ਰਹੀ; ਪੂਰਵਦਰਸ਼ਨ ਪਾਠ ਚੁਣੋ ਅਤੇ ਇਸਨੂੰ ਹੱਥੀਂ ਕਾਪੀ ਕਰੋ।","settingsSetup":"ਤੁਹਾਡੀਆਂ ਨਿੱਜੀ ਸੈਟਿੰਗਜ਼ ਸੇਵ ਕਰਨ ਲਈ supabase/per-user-settings.sql ਅਤੇ supabase/invite-roles-govern.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਉਹ ਫਾਈਲਾਂ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ, ਫਿਰ ਦੁਬਾਰਾ ਸੇਵ ਕਰੋ।","customRoleSetup":"ਕਸਟਮ ਭੂਮਿਕਾਵਾਂ ਲਈ supabase/custom-roles.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਉਹ ਫਾਈਲ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾਓ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","customRoleInUse":"ਇਹ ਕਸਟਮ ਭੂਮਿਕਾ ਅਜੇ ਵੀ ਕਿਸੇ ਮੈਂਬਰ ਜਾਂ ਸੱਦੇ ਵੱਲੋਂ ਵਰਤੀ ਜਾ ਰਹੀ ਹੈ। ਪਹਿਲਾਂ ਉਨ੍ਹਾਂ ਦੀ ਭੂਮਿਕਾ ਬਦਲੋ, ਫਿਰ ਇਸਨੂੰ ਮਿਟਾਓ।","customRoleNameRequired":"ਕਸਟਮ ਭੂਮਿਕਾ ਦਾ ਨਾਮ ਪਾਓ।","customRoleSaved":"ਕਸਟਮ ਭੂਮਿਕਾ ਸੇਵ ਹੋ ਗਈ।","confirmDeleteCustomRole":"ਕਸਟਮ ਭੂਮਿਕਾ {name} ਮਿਟਾਉਣੀ ਹੈ?","customRoleDeleted":"ਕਸਟਮ ਭੂਮਿਕਾ ਮਿਟਾ ਦਿੱਤੀ ਗਈ।","accessSaved":"ਪਹੁੰਚ ਸੇਵ ਹੋ ਗਈ।","orgNameRequired":"ਸੰਸਥਾ ਦਾ ਨਾਮ ਪਾਓ।","orgSaved":"ਸੰਸਥਾ ਸੇਵ ਹੋ ਗਈ।","ownerOnlyOrg":"ਸਿਰਫ਼ ਪਲੇਟਫਾਰਮ ਮਾਲਕ ਹੀ ਸੰਸਥਾਵਾਂ ਬਣਾ ਜਾਂ ਬਲੌਕ ਕਰ ਸਕਦਾ ਹੈ।","inviteSaved":"ਸੱਦਾ ਸੇਵ ਹੋ ਗਿਆ। ਹੇਠਾਂ ਸੱਦਾ ਸੁਨੇਹਾ ਕਾਪੀ ਜਾਂ ਸਾਂਝਾ ਕਰੋ ਤਾਂ ਜੋ ਵਿਅਕਤੀ ਆਪਣਾ ਲਿੰਕ ਖੋਲ੍ਹ ਸਕੇ।","inviteEmailFailed":"ਸੱਦਾ ਸੇਵ ਹੋ ਗਿਆ, ਪਰ ਈਮੇਲ ਨਹੀਂ ਭੇਜੀ ਗਈ। ਸੁਨੇਹਾ ਕਾਪੀ ਜਾਂ ਸਾਂਝਾ ਕਰੋ, ਜਾਂ ਈਮੇਲ ਸੈਟਅੱਪ ਪੂਰਾ ਕਰੋ।","blockSetup":"ਬਲੌਕ ਕਰਨ ਲਈ supabase/block-organization.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ।","confirmDeleteOrg":"{name} ਨੂੰ ਸਥਾਈ ਤੌਰ 'ਤੇ ਮਿਟਾਉਣਾ ਹੈ? ਇਸਦੇ ਸਾਰੇ ਵਿਭਾਗ, ਮੈਂਬਰਸ਼ਿਪਾਂ, ਸੱਦੇ ਅਤੇ ਰਿਕਾਰਡ ਮਿਟਾ ਦਿੱਤੇ ਜਾਣਗੇ। ਇਸਨੂੰ ਵਾਪਸ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ।","orgDeleted":"ਸੰਸਥਾ ਮਿਟਾ ਦਿੱਤੀ ਗਈ।","deleteSetup":"ਮਿਟਾਉਣ ਲਈ supabase/block-organization.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ।","connected":"ਸਰਵਰ ਜੁੜ ਗਿਆ।","created":"ਸੰਸਥਾ ਬਣ ਗਈ।","tablesMissing":"ਸਰਵਰ ਪਹੁੰਚਯੋਗ ਹੈ, ਪਰ ਟੇਬਲ ਅਜੇ ਤਿਆਰ ਨਹੀਂ ਹਨ।","developerTitle":"ਡਿਵੈਲਪਰ ਮੋਡ","developerNote":"ਪ੍ਰੋਗਰਾਮਿੰਗ ਭਾਸ਼ਾ ਦੀਆਂ ਗਲਤੀਆਂ ਵਾਲਾ ਵੱਖਰਾ ਡਿਵੈਲਪਰ ਮੋਡ ਸੰਸਕਰਣ।","openDeveloper":"ਡਿਵੈਲਪਰ ਮੋਡ ਖੋਲ੍ਹੋ","returnNormalPayroll":"ਆਮ Payroll ਸੰਸਕਰਣ ’ਤੇ ਵਾਪਸ ਜਾਓ","exitDeveloperTitle":"ਡਿਵੈਲਪਰ ਮੋਡ ਤੋਂ ਬਾਹਰ ਨਿਕਲੋ","returnMainApp":"ਮੁੱਖ ਐਪ 'ਤੇ ਵਾਪਸ ਜਾਓ"},"hi":{"sessionExpired":"आपका सत्र समाप्त हो गया है। कृपया फिर से साइन इन करें।","clockPhotoFailed":"क्लॉक समय सहेजा गया, लेकिन फ़ोटो सहेजी नहीं गई।","welcome":"Work Hours Group में आपका स्वागत है","intro":"क्लॉक इन और आउट करें, बिक्री दर्ज करें और अपनी टीम के वेतन की गणना करें। अपने ईमेल से साइन इन करें। नए टीम सदस्य अपने निजी निमंत्रण लिंक से जुड़ते हैं।","platformManager":"प्लेटफ़ॉर्म प्रबंधक","role":"भूमिका","blockedOrg":"अवरुद्ध","pinned":"पिन किया गया","noOrgMatch":"आपकी खोज से कोई संगठन मेल नहीं खाता।","organizations":"संगठन","personal":"निजी स्थान","noOrgsUser":"अभी आपका कोई संगठन नहीं है। जब आपका प्रबंधक आपको आमंत्रित करेगा, तो वह यहाँ दिखाई देगा।","chooseSpace":"स्थान चुनें","mySpaces":"मेरे स्थान","searchOrg":"नाम से संगठन खोजें","clearSearch":"खोज साफ़ करें","checking":"सर्वर जाँच रहे हैं...","noOrgs":"अभी आपका कोई संगठन नहीं है। नीचे अपना पहला संगठन बनाएँ, या अपने प्रबंधक के निमंत्रण की प्रतीक्षा करें।","geofenceOnPunch":"केवल चयनित विभाग क्षेत्र के अंदर ही क्लॉक इन/आउट करें","inviteRole":"भूमिका","showCreateOrg":"＋ संगठन बनाएँ","managerEmail":"प्रबंधक निमंत्रण ईमेल (वैकल्पिक)","create":"बनाएँ","accessNote":"पहुँच का प्रकार और भूमिका चुनें। पहुँच में देखने की अनुमति स्वतः शामिल होती है। ये नए उपयोगकर्ताओं के लिए भूमिका के डिफ़ॉल्ट हैं; निजी अपवाद बने रहेंगे।","accessType":"पहुँच का प्रकार","accessRole":"भूमिका","accessView":"देखें","accessAccess":"पहुँच","accessManagerFixed":"संगठन प्रबंधक के पास हमेशा देखने और पहुँच की अनुमति होती है।","accessOnlyManagerGrant":"केवल संगठन प्रबंधक ही यह पहुँच दे सकता है।","accessSave":"पहुँच सहेजें","customRolesTitle":"इस संगठन के लिए कस्टम भूमिकाएँ","customRolesNote":"ये भूमिकाएँ केवल यह संगठन देखता है। इसका प्रबंधक इन्हें बना, संपादित और हटा सकता है।","customRoleName":"कस्टम भूमिका का नाम","customRoleLevel":"पदानुक्रम स्तर (1 संगठन प्रबंधक के नीचे सबसे ऊँचा है)","deleteBranch":"हटाएँ","accessPerson":"व्यक्ति","clockTitle":"क्लॉक इन / आउट","reportSalesOf":"बिक्री","inviteMsg":"निमंत्रण संदेश","sendNote":"निमंत्रण स्वतः ईमेल किया जाता है। आप इस संदेश को कॉपी या साझा भी कर सकते हैं।","templateLang":"संदेश की भाषा","templateLangNote":"संदेश की भाषा: केवल इस संगठन के निमंत्रण ईमेल/संदेश को नियंत्रित करती है, ऐप मेनू को नहीं। ऐप की भाषा पृष्ठ के शीर्ष पर बदली जा सकती है।","templateText":"संदेश टेम्पलेट (संपादन योग्य)","variables":"स्वचालित चर (डालने के लिए टैप करें):","preview":"पूर्वावलोकन","copyMsg":"संदेश कॉपी करें","shareMsg":"संदेश साझा करें","saveTemplate":"इस संगठन के लिए टेम्पलेट सहेजें","resetTemplate":"डिफ़ॉल्ट पर रीसेट करें","acceptInvite":"निमंत्रण स्वीकार करें","myInvites":"मेरे लिए निमंत्रण","viewOnMap":"मानचित्र पर देखें","clockPhoto":"फ़ोटो","closePhoto":"फ़ोटो बंद करें","viewPhoto":"फ़ोटो देखें","editBranch":"संपादित करें","clockHours":"घंटे","clockIn":"क्लॉक इन","photoIn":"आने की फ़ोटो","mapIn":"मानचित्र पर क्लॉक-इन स्थान","clockOut":"क्लॉक आउट","photoOut":"जाने की फ़ोटो","mapOut":"मानचित्र पर क्लॉक-आउट स्थान","manualRecordedBy":"द्वारा दर्ज किया गया","clockNone":"इस अवधि में कोई क्लॉक समय नहीं है।","clockFrom":"आरंभ तिथि","clockTo":"अंत तिथि","clockRangeApply":"दिखाएँ","clockPrev":"पिछला","clockNext":"अगला","clockTable":"मेरे क्लॉक समय","reportClockOf":"क्लॉक समय","clockTotal":"कुल","payItemTotalAmount":"कुल राशि (वैकल्पिक)","payItemInstallments":"{count} भुगतान","payItemFinal":"अंतिम {amount}","payItemEnds":"{date} को समाप्त","payInvoice":"चालान","payNoInvoice":"कोई चालान नहीं","payTax":"कर","payCommission":"कमीशन","payNoSales":"इस अवधि में कोई बिक्री नहीं है।","payItemRecurring":"हर महीने दोहराएँ","payTotalHours":"कुल घंटे","payBase":"आधार राशि (घंटे × प्रति घंटा दर)","paySalesTotal":"कुल बिक्री","payDeductions":"कुल कटौतियाँ","payAdditions":"कुल अतिरिक्त राशियाँ","payNet":"शुद्ध वेतन","saleBranch":"विभाग","saleDate":"बिक्री की तिथि","saleAmount":"राशि","saleCommission":"कमीशन प्रतिशत","saleCommissionCap":"डिफ़ॉल्ट और अधिकतम: {cap}%। आप इसे केवल कम कर सकते हैं।","saleKind":"भुगतान का प्रकार","saleCashNote":"नकद बिक्री, कोई कर नहीं लिया गया","saleCardNote":"कार्ड बिक्री, कर शामिल है","saleSave":"बिक्री सहेजें","cancelEdit":"संपादन रद्द करें","saleDateRequired":"बिक्री की तिथि दर्ज करें।","saleAmountRequired":"शून्य से अधिक राशि दर्ज करें।","saleCommissionRequired":"कमीशन 0 और {cap}% के बीच होना चाहिए।","saleSaved":"बिक्री सहेजी गई।","saleDeleteConfirm":"यह बिक्री हटाएँ?","saleDeleted":"बिक्री हटाई गई।","payItemNone":"अभी कोई कटौती या अतिरिक्त राशि नहीं है।","payItemTitle":"शीर्षक","payItemDate":"तिथि","payItemRepeat":"दोहराएँ","payItemOneTime":"केवल एक बार","payItemTotalHelp":"बिना अंत के दोहराने के लिए खाली छोड़ दें। कुल राशि के साथ, मासिक राशि या महीनों की संख्या में से कोई एक दर्ज करें। यह स्वतः रुक जाता है; 100 से कम शेष राशि पिछले भुगतान में मिल जाती है।","payItemByMonthly":"मासिक राशि दर्ज करें","payItemByMonths":"महीनों की संख्या दर्ज करें","payItemMonths":"महीनों की संख्या","payItemSave":"सहेजें","payItemTitleRequired":"शीर्षक दर्ज करें।","payItemAmountRequired":"शून्य से अधिक राशि दर्ज करें।","payItemDateRequired":"तिथि दर्ज करें।","payItemTotalRequired":"कुल राशि शून्य से अधिक होनी चाहिए, या इसे खाली छोड़ दें।","payItemMonthsRequired":"महीनों की पूर्ण संख्या और कुल राशि दर्ज करें।","payItemSaved":"सहेजा गया।","payItemDeleteConfirm":"यह आइटम हटाएँ?","payItemDeleted":"हटाया गया।","manualClockPerson":"व्यक्ति","manualClockDate":"तिथि","manualClockIn":"क्लॉक इन समय","manualClockOut":"क्लॉक आउट समय","manualClockSave":"मैन्युअल समय सहेजें","manualClockPersonRequired":"व्यक्ति चुनें।","manualClockDateRequired":"तिथि दर्ज करें।","manualClockTimeRequired":"दोनों समय दर्ज करें।","manualClockSaved":"मैन्युअल समय सहेजा गया।","manualClockDeleteConfirm":"यह क्लॉक समय हटाएँ?","manualClockDeleted":"क्लॉक समय हटाया गया।","clockWorking":"आप क्लॉक इन हैं","clockNotIn":"क्लॉक इन नहीं हैं","clockPhotoTaking":"फ़ोटो ली जा रही है...","clockPhotoPreview":"अपनी फ़ोटो जाँचें","clockPhotoKeep":"यह फ़ोटो उपयोग करें","clockPhotoRetake":"फिर से लें","reportPerson":"व्यक्ति","memberListTitle":"सदस्य सूची","reportPayOf":"वेतन और बिक्री रिपोर्ट","clockSaved":"क्लॉक समय सहेजा गया।","branchLocationCompleteManager":"इस विभाग का स्थान अधूरा है। कृपया परिभाषाएँ, विभागों में इसका अक्षांश, देशांतर और अनुमत त्रिज्या पूरा करें।","branchLocationNotDefinedEmployee":"इस विभाग का स्थान परिभाषित नहीं किया गया है। कृपया इसे परिभाषित करने के लिए संगठन प्रबंधक से संपर्क करें।","geofenceLocationPrompt":"फ़ोन का स्थान चालू करें और क्लॉक इन/आउट के लिए स्थान पहुँच की अनुमति दें। इसके बिना, कोई फ़ोटो नहीं ली जाती और क्लॉक इन/आउट दर्ज नहीं होता।","geofenceLocationRetry":"फिर से प्रयास करें","geofenceLocationFailed":"आपका स्थान पढ़ा नहीं जा सका, इसलिए क्लॉक इन/आउट दर्ज नहीं किया गया।","outsideGeofence":"आप अनुमत क्षेत्र के अंदर नहीं हैं।","clockTab":"मुख्य","reportTab":"रिपोर्ट","inviteeNoOrg":"अभी कोई संगठन नहीं","inviteeAllNote":"चयनित संगठन में आपके द्वारा आमंत्रित लोग।","branchOwnerOnly":"संगठन प्रबंधक इस संगठन में विभाग बना, संपादित और हटा सकता है।","branchName":"नाम","branchType":"प्रकार","address":"पता (वैकल्पिक)","latitude":"अक्षांश (आवश्यक)","longitude":"देशांतर (आवश्यक)","useLocation":"मेरा वर्तमान स्थान उपयोग करें","radius":"अनुमत त्रिज्या (मीटर)","orgBlockedMsg":"यह संगठन प्लेटफ़ॉर्म स्वामी द्वारा अवरुद्ध है। पहुँच बंद है; डेटा संरक्षित है।","cancelInvite":"निमंत्रण रद्द करें","noPending":"कोई लंबित निमंत्रण नहीं है।","sendInvite":"निमंत्रण भेजें","transferNote":"आमंत्रित व्यक्ति संगठन प्रबंधक बन जाता है। प्लेटफ़ॉर्म प्रबंधक प्लेटफ़ॉर्म प्रबंधक ही रहता है; प्रबंधन हस्तांतरण की आवश्यकता नहीं है।","pendingInvites":"लंबित निमंत्रण","inviteName":"व्यक्ति का नाम","inviteEmail":"ईमेल","templateInSettings":"निमंत्रण संदेश टेम्पलेट सेटिंग्स टैब में है।","editTemplateSettings":"सेटिंग्स में निमंत्रण संदेश संपादित करें","showPassword":"पासवर्ड दिखाएँ","email":"ईमेल","signUp":"खाता बनाएँ","signIn":"साइन इन करें","clockRangeInvalid":"मान्य आरंभ और अंत तिथि चुनें।","mismatch":"पासवर्ड मेल नहीं खाते।","confirmDeleteBranch":"यह विभाग हटाएँ?","branchDeleted":"विभाग हटाया गया।","inviteCancelled":"निमंत्रण रद्द किया गया।","emailSending":"ईमेल भेजा जा रहा है...","emailSentTo":"{email} को ईमेल भेजा गया।","emailSendFailed":"ईमेल नहीं भेजा गया। इसके बजाय संदेश कॉपी या साझा करें।","inviteAccepted":"निमंत्रण स्वीकार किया गया।","locationFailed":"स्थान पढ़ा नहीं जा सका।","orgCount":"संगठन","branchNameRequired":"नाम दर्ज करें।","branchLocationRequired":"विभाग का स्थान आवश्यक है: अक्षांश, देशांतर और त्रिज्या दर्ज करें।","badCoords":"विभाग का स्थान आवश्यक है: अक्षांश और देशांतर दोनों दर्ज करें।","badRadius":"त्रिज्या धनात्मक संख्या होनी चाहिए।","addressNotSaved":"विभाग सहेजा गया, लेकिन पते के लिए supabase/invitations.sql में एक बार का डेटाबेस अपडेट आवश्यक है।","deptSetup":"कस्टम विभाग प्रकारों के लिए supabase/block-organization.sql में एक बार का डेटाबेस अपडेट आवश्यक है। उस फ़ाइल को Supabase SQL Editor में एक बार चलाएँ, फिर फिर से सहेजें।","copied":"संदेश कॉपी किया गया।","copyFailed":"कॉपी विफल; पूर्वावलोकन पाठ चुनें और उसे मैन्युअल रूप से कॉपी करें।","settingsSetup":"आपकी निजी सेटिंग्स सहेजने के लिए supabase/per-user-settings.sql और supabase/invite-roles-govern.sql में एक बार का डेटाबेस अपडेट आवश्यक है। उन फ़ाइलों को Supabase SQL Editor में एक बार चलाएँ, फिर फिर से सहेजें।","customRoleSetup":"कस्टम भूमिकाओं के लिए supabase/custom-roles.sql में एक बार का डेटाबेस अपडेट आवश्यक है। उस फ़ाइल को Supabase SQL Editor में एक बार चलाएँ, फिर फिर से प्रयास करें।","customRoleInUse":"यह कस्टम भूमिका अभी भी किसी सदस्य या निमंत्रण द्वारा उपयोग की जा रही है। पहले उनकी भूमिका बदलें, फिर इसे हटाएँ।","customRoleNameRequired":"कस्टम भूमिका का नाम दर्ज करें।","customRoleSaved":"कस्टम भूमिका सहेजी गई।","confirmDeleteCustomRole":"कस्टम भूमिका {name} हटाएँ?","customRoleDeleted":"कस्टम भूमिका हटाई गई।","accessSaved":"पहुँच सहेजी गई।","orgNameRequired":"संगठन का नाम दर्ज करें।","orgSaved":"संगठन सहेजा गया।","ownerOnlyOrg":"केवल प्लेटफ़ॉर्म स्वामी ही संगठन बना या अवरुद्ध कर सकता है।","inviteSaved":"निमंत्रण सहेजा गया। नीचे दिया गया निमंत्रण संदेश कॉपी या साझा करें ताकि व्यक्ति अपना लिंक खोल सके।","inviteEmailFailed":"निमंत्रण सहेजा गया, लेकिन ईमेल नहीं भेजा गया। संदेश कॉपी या साझा करें, या ईमेल सेटअप पूरा करें।","blockSetup":"अवरुद्ध करने के लिए supabase/block-organization.sql में एक बार का डेटाबेस अपडेट आवश्यक है।","confirmDeleteOrg":"{name} को स्थायी रूप से हटाएँ? इसके सभी विभाग, सदस्यताएँ, निमंत्रण और रिकॉर्ड हटा दिए जाएँगे। इसे पूर्ववत नहीं किया जा सकता।","orgDeleted":"संगठन हटाया गया।","deleteSetup":"हटाने के लिए supabase/block-organization.sql में एक बार का डेटाबेस अपडेट आवश्यक है।","connected":"सर्वर जुड़ गया।","created":"संगठन बनाया गया।","tablesMissing":"सर्वर तक पहुँच संभव है, लेकिन तालिकाएँ अभी तैयार नहीं हैं।","developerTitle":"डेवलपर मोड","developerNote":"प्रोग्रामिंग भाषा की त्रुटियों वाला अलग डेवलपर मोड संस्करण।","openDeveloper":"डेवलपर मोड खोलें","returnNormalPayroll":"सामान्य Payroll संस्करण पर वापस जाएं","exitDeveloperTitle":"डेवलपर मोड से बाहर निकलें","returnMainApp":"मुख्य ऐप पर वापस जाएँ"},"zh":{"sessionExpired":"您的会话已过期。请重新登录。","clockPhotoFailed":"打卡时间已保存，但照片未保存。","welcome":"欢迎使用 Work Hours Group","intro":"上下班打卡、记录销售并计算团队薪酬。使用您的电子邮箱登录。新团队成员通过其个人邀请链接加入。","platformManager":"平台管理员","role":"角色","blockedOrg":"已封锁","pinned":"已置顶","noOrgMatch":"没有组织与您的搜索匹配。","organizations":"组织","personal":"个人空间","noOrgsUser":"您尚无组织。当您的管理员邀请您时，它将显示在此处。","chooseSpace":"选择空间","mySpaces":"我的空间","searchOrg":"按名称搜索组织","clearSearch":"清除搜索","checking":"正在检查服务器...","noOrgs":"您尚无组织。在下方创建您的第一个组织，或等待管理员的邀请。","geofenceOnPunch":"仅在所选部门区域内上下班打卡","inviteRole":"角色","showCreateOrg":"＋ 创建组织","managerEmail":"管理员邀请电子邮箱（可选）","create":"创建","accessNote":"选择访问类型和角色。访问自动包括查看。这些是新用户的角色默认设置；个人例外将保留。","accessType":"访问类型","accessRole":"角色","accessView":"查看","accessAccess":"访问","accessManagerFixed":"组织管理员始终拥有查看和访问权限。","accessOnlyManagerGrant":"只有组织管理员可以授予此访问权限。","accessSave":"保存访问权限","customRolesTitle":"此组织的自定义角色","customRolesNote":"只有此组织能看到这些角色。其管理员可以创建、编辑和删除它们。","customRoleName":"自定义角色名称","customRoleLevel":"层级（1 为组织管理员之下的最高级别）","deleteBranch":"删除","accessPerson":"人员","clockTitle":"上下班打卡","reportSalesOf":"销售","inviteMsg":"邀请消息","sendNote":"邀请将自动通过电子邮箱发送。您也可以复制或分享此消息。","templateLang":"消息语言","templateLangNote":"消息语言：仅控制此组织的邀请电子邮箱/消息，不控制应用菜单。应用语言可在页面顶部更改。","templateText":"消息模板（可编辑）","variables":"自动变量（点按插入）：","preview":"预览","copyMsg":"复制消息","shareMsg":"分享消息","saveTemplate":"为此组织保存模板","resetTemplate":"重置为默认","acceptInvite":"接受邀请","myInvites":"给我的邀请","viewOnMap":"在地图上查看","clockPhoto":"照片","closePhoto":"关闭照片","viewPhoto":"查看照片","editBranch":"编辑","clockHours":"小时","clockIn":"上班打卡","photoIn":"上班照片","mapIn":"地图上的上班打卡位置","clockOut":"下班打卡","photoOut":"下班照片","mapOut":"地图上的下班打卡位置","manualRecordedBy":"记录人","clockNone":"此期间没有打卡时间。","clockFrom":"开始日期","clockTo":"结束日期","clockRangeApply":"显示","clockPrev":"上一页","clockNext":"下一页","clockTable":"我的打卡时间","reportClockOf":"打卡时间","clockTotal":"总计","payItemTotalAmount":"总金额（可选）","payItemInstallments":"{count} 次付款","payItemFinal":"最后一笔 {amount}","payItemEnds":"于 {date} 结束","payInvoice":"发票","payNoInvoice":"无发票","payTax":"税","payCommission":"佣金","payNoSales":"此期间没有销售。","payItemRecurring":"每月重复","payTotalHours":"总小时数","payBase":"基本金额（小时 × 小时费率）","paySalesTotal":"销售总额","payDeductions":"扣除总额","payAdditions":"附加总额","payNet":"净薪酬","saleBranch":"部门","saleDate":"销售日期","saleAmount":"金额","saleCommission":"佣金百分比","saleCommissionCap":"默认值和最大值：{cap}%。您只能将其调低。","saleKind":"付款类型","saleCashNote":"现金销售，未收取税款","saleCardNote":"刷卡销售，含税","saleSave":"保存销售","cancelEdit":"取消编辑","saleDateRequired":"请输入销售日期。","saleAmountRequired":"请输入大于零的金额。","saleCommissionRequired":"佣金必须介于 0 和 {cap}% 之间。","saleSaved":"销售已保存。","saleDeleteConfirm":"删除此销售记录？","saleDeleted":"销售记录已删除。","payItemNone":"尚无扣除或附加项。","payItemTitle":"标题","payItemDate":"日期","payItemRepeat":"重复","payItemOneTime":"仅一次","payItemTotalHelp":"留空则无结束地重复。填写总额时，请输入每月金额或月数。它会自动停止；低于 100 的余款会并入上一笔付款。","payItemByMonthly":"输入每月金额","payItemByMonths":"输入月数","payItemMonths":"月数","payItemSave":"保存","payItemTitleRequired":"请输入标题。","payItemAmountRequired":"请输入大于零的金额。","payItemDateRequired":"请输入日期。","payItemTotalRequired":"总额必须大于零，或将其留空。","payItemMonthsRequired":"请输入整数月数和总金额。","payItemSaved":"已保存。","payItemDeleteConfirm":"删除此项？","payItemDeleted":"已删除。","manualClockPerson":"人员","manualClockDate":"日期","manualClockIn":"上班打卡时间","manualClockOut":"下班打卡时间","manualClockSave":"保存手动时间","manualClockPersonRequired":"请选择人员。","manualClockDateRequired":"请输入日期。","manualClockTimeRequired":"请输入两个时间。","manualClockSaved":"手动时间已保存。","manualClockDeleteConfirm":"删除此打卡时间？","manualClockDeleted":"打卡时间已删除。","clockWorking":"您已上班打卡","clockNotIn":"未上班打卡","clockPhotoTaking":"正在拍照...","clockPhotoPreview":"检查您的照片","clockPhotoKeep":"使用此照片","clockPhotoRetake":"重新拍摄","reportPerson":"人员","memberListTitle":"成员列表","reportPayOf":"薪酬和销售报告","clockSaved":"打卡时间已保存。","branchLocationCompleteManager":"此部门位置不完整。请在“定义、部门”中补全其纬度、经度和允许半径。","branchLocationNotDefinedEmployee":"此部门位置尚未定义。请联系组织管理员进行定义。","geofenceLocationPrompt":"打开手机定位并允许上下班打卡的位置访问。否则不会拍照，也不会记录上下班打卡。","geofenceLocationRetry":"重试","geofenceLocationFailed":"无法读取您的位置，因此未记录上下班打卡。","outsideGeofence":"您不在允许区域内。","clockTab":"主页","reportTab":"报告","inviteeNoOrg":"目前无组织","inviteeAllNote":"您邀请加入所选组织的人员。","branchOwnerOnly":"组织管理员可以在此组织中创建、编辑和删除部门。","branchName":"名称","branchType":"类型","address":"地址（可选）","latitude":"纬度（必填）","longitude":"经度（必填）","useLocation":"使用我的当前位置","radius":"允许半径（米）","orgBlockedMsg":"此组织已被平台所有者封锁。访问已关闭；数据已保留。","cancelInvite":"取消邀请","noPending":"没有待处理的邀请。","sendInvite":"发送邀请","transferNote":"受邀人成为组织管理员。平台管理员仍为平台管理员；无需转移管理权。","pendingInvites":"待处理的邀请","inviteName":"人员姓名","inviteEmail":"电子邮箱","templateInSettings":"邀请消息模板位于“设置”选项卡中。","editTemplateSettings":"在设置中编辑邀请消息","showPassword":"显示密码","email":"电子邮箱","signUp":"创建账户","signIn":"登录","clockRangeInvalid":"请选择有效的开始和结束日期。","mismatch":"密码不匹配。","confirmDeleteBranch":"删除此部门？","branchDeleted":"部门已删除。","inviteCancelled":"邀请已取消。","emailSending":"正在发送电子邮箱...","emailSentTo":"电子邮箱已发送至 {email}。","emailSendFailed":"电子邮箱未发送。请改为复制或分享消息。","inviteAccepted":"邀请已接受。","locationFailed":"无法读取位置。","orgCount":"组织","branchNameRequired":"请输入名称。","branchLocationRequired":"部门位置为必填项：请输入纬度、经度和半径。","badCoords":"部门位置为必填项：请输入纬度和经度。","badRadius":"半径必须为正数。","addressNotSaved":"部门已保存，但地址需要 supabase/invitations.sql 中的一次性数据库更新。","deptSetup":"自定义部门类型需要 supabase/block-organization.sql 中的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后再次保存。","copied":"消息已复制。","copyFailed":"复制失败；请选择预览文本并手动复制。","settingsSetup":"保存您的个人设置需要 supabase/per-user-settings.sql 和 supabase/invite-roles-govern.sql 中的一次性数据库更新。在 Supabase SQL Editor 中运行这些文件一次，然后再次保存。","customRoleSetup":"自定义角色需要 supabase/custom-roles.sql 中的一次性数据库更新。在 Supabase SQL Editor 中运行该文件一次，然后重试。","customRoleInUse":"此自定义角色仍被成员或邀请使用。请先更改其角色，然后删除它。","customRoleNameRequired":"请输入自定义角色名称。","customRoleSaved":"自定义角色已保存。","confirmDeleteCustomRole":"删除自定义角色 {name}？","customRoleDeleted":"自定义角色已删除。","accessSaved":"访问权限已保存。","orgNameRequired":"请输入组织名称。","orgSaved":"组织已保存。","ownerOnlyOrg":"只有平台所有者可以创建或封锁组织。","inviteSaved":"邀请已保存。复制或分享下方邀请消息，以便对方打开其链接。","inviteEmailFailed":"邀请已保存，但电子邮箱未发送。请复制或分享消息，或完成电子邮箱设置。","blockSetup":"封锁需要 supabase/block-organization.sql 中的一次性数据库更新。","confirmDeleteOrg":"永久删除 {name}？其所有部门、成员资格、邀请和记录都将被删除。此操作无法撤销。","orgDeleted":"组织已删除。","deleteSetup":"删除需要 supabase/block-organization.sql 中的一次性数据库更新。","connected":"服务器已连接。","created":"组织已创建。","tablesMissing":"服务器可达，但数据表尚未准备好。","developerTitle":"开发者模式","developerNote":"单独的开发者模式版本，以编程语言显示错误。","openDeveloper":"打开开发者模式","returnNormalPayroll":"返回普通版 Payroll","exitDeveloperTitle":"退出开发者模式","returnMainApp":"返回主应用"},"it":{"sessionExpired":"La tua sessione è scaduta. Accedi di nuovo.","clockPhotoFailed":"Orario di timbratura salvato, ma la foto non è stata salvata.","welcome":"Benvenuto in Work Hours Group","intro":"Timbra l'entrata e l'uscita, registra le vendite e calcola la paga del tuo team. Accedi con la tua email. I nuovi membri del team si uniscono con il loro link di invito personale.","platformManager":"Responsabile della piattaforma","role":"Ruolo","blockedOrg":"Bloccata","pinned":"Fissata","noOrgMatch":"Nessuna organizzazione corrisponde alla tua ricerca.","organizations":"Organizzazioni","personal":"Spazio personale","noOrgsUser":"Non hai ancora un'organizzazione. Quando il tuo responsabile ti inviterà, apparirà qui.","chooseSpace":"Scegli spazio","mySpaces":"I miei spazi","searchOrg":"Cerca organizzazioni per nome","clearSearch":"Cancella ricerca","checking":"Controllo del server...","noOrgs":"Non hai ancora un'organizzazione. Crea la tua prima organizzazione qui sotto, oppure attendi un invito dal tuo responsabile.","geofenceOnPunch":"Timbra l'entrata/uscita solo all'interno dell'area del reparto selezionato","inviteRole":"Ruolo","showCreateOrg":"＋ Crea organizzazione","managerEmail":"Email di invito del responsabile (facoltativa)","create":"Crea","accessNote":"Scegli un tipo di accesso e un ruolo. L'accesso include automaticamente la visualizzazione. Queste sono le impostazioni predefinite del ruolo per i nuovi utenti; le eccezioni personali restano.","accessType":"Tipo di accesso","accessRole":"Ruolo","accessView":"Visualizzazione","accessAccess":"Accesso","accessManagerFixed":"Il responsabile dell'organizzazione ha sempre visualizzazione e accesso.","accessOnlyManagerGrant":"Solo il responsabile dell'organizzazione può concedere questo accesso.","accessSave":"Salva accesso","customRolesTitle":"Ruoli personalizzati per questa organizzazione","customRolesNote":"Solo questa organizzazione vede questi ruoli. Il suo responsabile può crearli, modificarli ed eliminarli.","customRoleName":"Nome del ruolo personalizzato","customRoleLevel":"Livello gerarchico (1 è il più alto sotto il responsabile dell'organizzazione)","deleteBranch":"Elimina","accessPerson":"Persona","clockTitle":"Entrata / uscita","reportSalesOf":"Vendite","inviteMsg":"Messaggio di invito","sendNote":"L'invito viene inviato automaticamente via email. Puoi anche copiare o condividere questo messaggio.","templateLang":"Lingua del messaggio","templateLangNote":"Lingua del messaggio: controlla solo l'email/messaggio di invito per questa organizzazione, non i menu dell'app. La lingua dell'app può essere cambiata in alto nella pagina.","templateText":"Modello del messaggio (modificabile)","variables":"Variabili automatiche (tocca per inserire):","preview":"Anteprima","copyMsg":"Copia messaggio","shareMsg":"Condividi messaggio","saveTemplate":"Salva modello per questa organizzazione","resetTemplate":"Ripristina predefinito","acceptInvite":"Accetta invito","myInvites":"Inviti per me","viewOnMap":"Vedi sulla mappa","clockPhoto":"Foto","closePhoto":"Chiudi foto","viewPhoto":"Vedi foto","editBranch":"Modifica","clockHours":"Ore","clockIn":"Timbra entrata","photoIn":"Foto entrata","mapIn":"Posizione di entrata sulla mappa","clockOut":"Timbra uscita","photoOut":"Foto uscita","mapOut":"Posizione di uscita sulla mappa","manualRecordedBy":"Registrato da","clockNone":"Nessun orario di timbratura in questo periodo.","clockFrom":"Data di inizio","clockTo":"Data di fine","clockRangeApply":"Mostra","clockPrev":"Precedente","clockNext":"Successivo","clockTable":"I miei orari di timbratura","reportClockOf":"Orari di timbratura","clockTotal":"Totale","payItemTotalAmount":"Importo totale (facoltativo)","payItemInstallments":"{count} pagamenti","payItemFinal":"finale {amount}","payItemEnds":"termina il {date}","payInvoice":"Fattura","payNoInvoice":"Nessuna fattura","payTax":"Imposta","payCommission":"Commissione","payNoSales":"Nessuna vendita in questo periodo.","payItemRecurring":"Ripeti ogni mese","payTotalHours":"Ore totali","payBase":"Importo base (ore × tariffa oraria)","paySalesTotal":"Totale vendite","payDeductions":"Totale detrazioni","payAdditions":"Totale aggiunte","payNet":"Paga netta","saleBranch":"Reparto","saleDate":"Data di vendita","saleAmount":"Importo","saleCommission":"Percentuale di commissione","saleCommissionCap":"Predefinito e massimo: {cap}%. Puoi solo ridurlo.","saleKind":"Tipo di pagamento","saleCashNote":"Vendita in contanti, nessuna imposta applicata","saleCardNote":"Vendita con carta, imposta inclusa","saleSave":"Salva vendita","cancelEdit":"Annulla modifica","saleDateRequired":"Inserisci la data di vendita.","saleAmountRequired":"Inserisci un importo maggiore di zero.","saleCommissionRequired":"La commissione deve essere tra 0 e {cap}%.","saleSaved":"Vendita salvata.","saleDeleteConfirm":"Eliminare questa vendita?","saleDeleted":"Vendita eliminata.","payItemNone":"Ancora nessuna detrazione o aggiunta.","payItemTitle":"Titolo","payItemDate":"Data","payItemRepeat":"Ripeti","payItemOneTime":"Solo una volta","payItemTotalHelp":"Lascia vuoto per ripetere senza fine. Con un totale, inserisci l'importo mensile oppure il numero di mesi. Si interrompe automaticamente; un resto inferiore a 100 si unisce al pagamento precedente.","payItemByMonthly":"Inserisci importo mensile","payItemByMonths":"Inserisci numero di mesi","payItemMonths":"Numero di mesi","payItemSave":"Salva","payItemTitleRequired":"Inserisci un titolo.","payItemAmountRequired":"Inserisci un importo maggiore di zero.","payItemDateRequired":"Inserisci la data.","payItemTotalRequired":"Il totale deve essere maggiore di zero, oppure lascialo vuoto.","payItemMonthsRequired":"Inserisci un numero intero di mesi e l'importo totale.","payItemSaved":"Salvato.","payItemDeleteConfirm":"Eliminare questo elemento?","payItemDeleted":"Eliminato.","manualClockPerson":"Persona","manualClockDate":"Data","manualClockIn":"Ora di entrata","manualClockOut":"Ora di uscita","manualClockSave":"Salva orario manuale","manualClockPersonRequired":"Scegli una persona.","manualClockDateRequired":"Inserisci la data.","manualClockTimeRequired":"Inserisci entrambi gli orari.","manualClockSaved":"Orario manuale salvato.","manualClockDeleteConfirm":"Eliminare questo orario di timbratura?","manualClockDeleted":"Orario di timbratura eliminato.","clockWorking":"Hai timbrato l'entrata","clockNotIn":"Entrata non timbrata","clockPhotoTaking":"Scatto della foto...","clockPhotoPreview":"Controlla la tua foto","clockPhotoKeep":"Usa questa foto","clockPhotoRetake":"Riscatta","reportPerson":"Persona","memberListTitle":"Elenco membri","reportPayOf":"Rapporto paga e vendite","clockSaved":"Orario di timbratura salvato.","branchLocationCompleteManager":"La posizione di questo reparto è incompleta. Completa latitudine, longitudine e raggio consentito in Definizioni, Reparti.","branchLocationNotDefinedEmployee":"La posizione di questo reparto non è stata definita. Contatta il responsabile dell'organizzazione per definirla.","geofenceLocationPrompt":"Attiva la posizione del telefono e consenti l'accesso alla posizione per timbrare entrata/uscita. Senza, non viene scattata nessuna foto e l'entrata/uscita non viene registrata.","geofenceLocationRetry":"Riprova","geofenceLocationFailed":"Non è stato possibile leggere la tua posizione, quindi l'entrata/uscita non è stata registrata.","outsideGeofence":"Non sei all'interno dell'area consentita.","clockTab":"Principale","reportTab":"Rapporto","inviteeNoOrg":"Nessuna organizzazione ora","inviteeAllNote":"Persone che hai invitato nell'organizzazione selezionata.","branchOwnerOnly":"Il responsabile dell'organizzazione può creare, modificare ed eliminare i reparti in questa organizzazione.","branchName":"Nome","branchType":"Tipo","address":"Indirizzo (facoltativo)","latitude":"Latitudine (obbligatoria)","longitude":"Longitudine (obbligatoria)","useLocation":"Usa la mia posizione attuale","radius":"Raggio consentito (metri)","orgBlockedMsg":"Questa organizzazione è bloccata dal proprietario della piattaforma. L'accesso è chiuso; i dati sono conservati.","cancelInvite":"Annulla invito","noPending":"Nessun invito in attesa.","sendInvite":"Invia invito","transferNote":"La persona invitata diventa il responsabile dell'organizzazione. Il responsabile della piattaforma resta responsabile della piattaforma; non è necessario alcun trasferimento di gestione.","pendingInvites":"Inviti in attesa","inviteName":"Nome della persona","inviteEmail":"Email","templateInSettings":"Il modello del messaggio di invito si trova nella scheda Impostazioni.","editTemplateSettings":"Modifica messaggio di invito in Impostazioni","showPassword":"Mostra password","email":"Email","signUp":"Crea account","signIn":"Accedi","clockRangeInvalid":"Scegli una data di inizio e di fine valida.","mismatch":"Le password non coincidono.","confirmDeleteBranch":"Eliminare questo reparto?","branchDeleted":"Reparto eliminato.","inviteCancelled":"Invito annullato.","emailSending":"Invio email...","emailSentTo":"Email inviata a {email}.","emailSendFailed":"L'email non è stata inviata. Copia o condividi il messaggio.","inviteAccepted":"Invito accettato.","locationFailed":"Non è stato possibile leggere la posizione.","orgCount":"organizzazioni","branchNameRequired":"Inserisci un nome.","branchLocationRequired":"La posizione del reparto è obbligatoria: inserisci latitudine, longitudine e raggio.","badCoords":"La posizione del reparto è obbligatoria: inserisci sia latitudine che longitudine.","badRadius":"Il raggio deve essere un numero positivo.","addressNotSaved":"Reparto salvato, ma l'indirizzo richiede l'aggiornamento una tantum del database in supabase/invitations.sql.","deptSetup":"I tipi di reparto personalizzati richiedono l'aggiornamento una tantum del database in supabase/block-organization.sql. Esegui quel file una volta in Supabase SQL Editor, poi salva di nuovo.","copied":"Messaggio copiato.","copyFailed":"Copia non riuscita; seleziona il testo di anteprima e copialo manualmente.","settingsSetup":"Per salvare le tue impostazioni personali è necessario l'aggiornamento una tantum del database in supabase/per-user-settings.sql e supabase/invite-roles-govern.sql. Esegui quei file una volta in Supabase SQL Editor, poi salva di nuovo.","customRoleSetup":"I ruoli personalizzati richiedono l'aggiornamento una tantum del database in supabase/custom-roles.sql. Esegui quel file una volta in Supabase SQL Editor, poi riprova.","customRoleInUse":"Questo ruolo personalizzato è ancora usato da un membro o da un invito. Cambia prima il loro ruolo, poi eliminalo.","customRoleNameRequired":"Inserisci il nome del ruolo personalizzato.","customRoleSaved":"Ruolo personalizzato salvato.","confirmDeleteCustomRole":"Eliminare il ruolo personalizzato {name}?","customRoleDeleted":"Ruolo personalizzato eliminato.","accessSaved":"Accesso salvato.","orgNameRequired":"Inserisci il nome dell'organizzazione.","orgSaved":"Organizzazione salvata.","ownerOnlyOrg":"Solo il proprietario della piattaforma può creare o bloccare le organizzazioni.","inviteSaved":"Invito salvato. Copia o condividi il messaggio di invito qui sotto così la persona può aprire il suo link.","inviteEmailFailed":"Invito salvato, ma l'email non è stata inviata. Copia o condividi il messaggio, oppure completa la configurazione email.","blockSetup":"Il blocco richiede l'aggiornamento una tantum del database in supabase/block-organization.sql.","confirmDeleteOrg":"Eliminare definitivamente {name}? Tutti i suoi reparti, le iscrizioni, gli inviti e i registri saranno eliminati. Questa operazione non può essere annullata.","orgDeleted":"Organizzazione eliminata.","deleteSetup":"L'eliminazione richiede l'aggiornamento una tantum del database in supabase/block-organization.sql.","connected":"Server connesso.","created":"Organizzazione creata.","tablesMissing":"Server raggiungibile, ma le tabelle non sono ancora pronte.","developerTitle":"Modalità sviluppatore","developerNote":"Versione separata in modalità sviluppatore con errori in linguaggio di programmazione.","openDeveloper":"Apri modalità sviluppatore","returnNormalPayroll":"Torna alla versione normale di Payroll","exitDeveloperTitle":"Esci dalla modalità sviluppatore","returnMainApp":"Torna all'app principale"},"tl":{"sessionExpired":"Nag-expire na ang iyong session. Mag-sign in ulit.","clockPhotoFailed":"Na-save ang oras ng pag-clock, pero hindi na-save ang larawan.","welcome":"Maligayang pagdating sa Work Hours Group","intro":"Mag-clock in at out, magtala ng mga benta, at kalkulahin ang sahod ng iyong team. Mag-sign in gamit ang iyong email. Sumasali ang mga bagong miyembro ng team gamit ang kanilang personal na link ng imbitasyon.","platformManager":"Tagapamahala ng platform","role":"Tungkulin","blockedOrg":"Naka-block","pinned":"Naka-pin","noOrgMatch":"Walang organisasyong tumutugma sa iyong paghahanap.","organizations":"Mga organisasyon","personal":"Personal na espasyo","noOrgsUser":"Wala ka pang organisasyon. Kapag inimbitahan ka ng iyong tagapamahala, lalabas ito rito.","chooseSpace":"Pumili ng espasyo","mySpaces":"Aking mga espasyo","searchOrg":"Maghanap ng mga organisasyon ayon sa pangalan","clearSearch":"I-clear ang paghahanap","checking":"Sinusuri ang server...","noOrgs":"Wala ka pang organisasyon. Gumawa ng iyong unang organisasyon sa ibaba, o maghintay ng imbitasyon mula sa iyong tagapamahala.","geofenceOnPunch":"Mag-clock in/out lamang sa loob ng lugar ng napiling departamento","inviteRole":"Tungkulin","showCreateOrg":"＋ Gumawa ng organisasyon","managerEmail":"Email ng imbitasyon para sa tagapamahala (opsyonal)","create":"Gumawa","accessNote":"Pumili ng uri ng access at tungkulin. Awtomatikong kasama sa access ang pagtingin. Ito ang mga default ng tungkulin para sa mga bagong user; mananatili ang mga personal na exception.","accessType":"Uri ng access","accessRole":"Tungkulin","accessView":"Pagtingin","accessAccess":"Access","accessManagerFixed":"Laging may pagtingin at access ang tagapamahala ng organisasyon.","accessOnlyManagerGrant":"Ang tagapamahala lang ng organisasyon ang maaaring magbigay ng access na ito.","accessSave":"I-save ang access","customRolesTitle":"Mga custom na tungkulin para sa organisasyong ito","customRolesNote":"Ang organisasyong ito lang ang nakakakita ng mga tungkuling ito. Maaaring gumawa, mag-edit, at mag-delete nito ang tagapamahala nito.","customRoleName":"Pangalan ng custom na tungkulin","customRoleLevel":"Antas sa hierarchy (1 ang pinakamataas sa ilalim ng tagapamahala ng organisasyon)","deleteBranch":"I-delete","accessPerson":"Tao","clockTitle":"Clock in / out","reportSalesOf":"Mga benta","inviteMsg":"Mensahe ng imbitasyon","sendNote":"Awtomatikong ipinapadala sa email ang imbitasyon. Maaari mo ring kopyahin o i-share ang mensaheng ito.","templateLang":"Wika ng mensahe","templateLangNote":"Wika ng mensahe: kinokontrol lang nito ang email/mensahe ng imbitasyon para sa organisasyong ito, hindi ang mga menu ng app. Maaaring baguhin ang wika ng app sa itaas ng page.","templateText":"Template ng mensahe (maaaring i-edit)","variables":"Mga awtomatikong variable (i-tap para ipasok):","preview":"Preview","copyMsg":"Kopyahin ang mensahe","shareMsg":"I-share ang mensahe","saveTemplate":"I-save ang template para sa organisasyong ito","resetTemplate":"I-reset sa default","acceptInvite":"Tanggapin ang imbitasyon","myInvites":"Mga imbitasyon para sa akin","viewOnMap":"Tingnan sa mapa","clockPhoto":"Larawan","closePhoto":"Isara ang larawan","viewPhoto":"Tingnan ang larawan","editBranch":"I-edit","clockHours":"Mga oras","clockIn":"Mag-clock in","photoIn":"Larawan ng pagpasok","mapIn":"Lokasyon ng clock-in sa mapa","clockOut":"Mag-clock out","photoOut":"Larawan ng paglabas","mapOut":"Lokasyon ng clock-out sa mapa","manualRecordedBy":"Naitala ni","clockNone":"Walang mga oras ng pag-clock sa panahong ito.","clockFrom":"Mula sa petsa","clockTo":"Hanggang petsa","clockRangeApply":"Ipakita","clockPrev":"Nakaraan","clockNext":"Susunod","clockTable":"Aking mga oras ng pag-clock","reportClockOf":"Mga oras ng pag-clock","clockTotal":"Kabuuan","payItemTotalAmount":"Kabuuang halaga (opsyonal)","payItemInstallments":"{count} bayad","payItemFinal":"huling {amount}","payItemEnds":"magtatapos sa {date}","payInvoice":"Invoice","payNoInvoice":"Walang invoice","payTax":"Buwis","payCommission":"Komisyon","payNoSales":"Walang benta sa panahong ito.","payItemRecurring":"Ulitin bawat buwan","payTotalHours":"Kabuuang oras","payBase":"Base na halaga (oras × rate kada oras)","paySalesTotal":"Kabuuang benta","payDeductions":"Kabuuang bawas","payAdditions":"Kabuuang dagdag","payNet":"Net na sahod","saleBranch":"Departamento","saleDate":"Petsa ng benta","saleAmount":"Halaga","saleCommission":"Porsyento ng komisyon","saleCommissionCap":"Default at maximum: {cap}%. Maaari mo lang itong babaan.","saleKind":"Uri ng bayad","saleCashNote":"Benta na cash, walang buwis na siningil","saleCardNote":"Benta gamit ang card, kasama ang buwis","saleSave":"I-save ang benta","cancelEdit":"Kanselahin ang pag-edit","saleDateRequired":"Ilagay ang petsa ng benta.","saleAmountRequired":"Maglagay ng halagang higit sa zero.","saleCommissionRequired":"Dapat nasa pagitan ng 0 at {cap}% ang komisyon.","saleSaved":"Na-save ang benta.","saleDeleteConfirm":"I-delete ang bentang ito?","saleDeleted":"Na-delete ang benta.","payItemNone":"Wala pang bawas o dagdag.","payItemTitle":"Pamagat","payItemDate":"Petsa","payItemRepeat":"Ulitin","payItemOneTime":"Isang beses lang","payItemTotalHelp":"Iwanang blangko para umulit nang walang katapusan. Kung may kabuuan, ilagay ang buwanang halaga o bilang ng buwan. Awtomatiko itong hihinto; ang natitirang mas mababa sa 100 ay isasama sa nakaraang bayad.","payItemByMonthly":"Ilagay ang buwanang halaga","payItemByMonths":"Ilagay ang bilang ng buwan","payItemMonths":"Bilang ng buwan","payItemSave":"I-save","payItemTitleRequired":"Maglagay ng pamagat.","payItemAmountRequired":"Maglagay ng halagang higit sa zero.","payItemDateRequired":"Ilagay ang petsa.","payItemTotalRequired":"Dapat higit sa zero ang kabuuan, o iwan itong blangko.","payItemMonthsRequired":"Maglagay ng buong bilang ng buwan at kabuuang halaga.","payItemSaved":"Na-save.","payItemDeleteConfirm":"I-delete ang item na ito?","payItemDeleted":"Na-delete.","manualClockPerson":"Tao","manualClockDate":"Petsa","manualClockIn":"Oras ng clock in","manualClockOut":"Oras ng clock out","manualClockSave":"I-save ang manual na oras","manualClockPersonRequired":"Pumili ng tao.","manualClockDateRequired":"Ilagay ang petsa.","manualClockTimeRequired":"Ilagay ang dalawang oras.","manualClockSaved":"Na-save ang manual na oras.","manualClockDeleteConfirm":"I-delete ang oras ng pag-clock na ito?","manualClockDeleted":"Na-delete ang oras ng pag-clock.","clockWorking":"Naka-clock in ka","clockNotIn":"Hindi naka-clock in","clockPhotoTaking":"Kumukuha ng larawan...","clockPhotoPreview":"Suriin ang iyong larawan","clockPhotoKeep":"Gamitin ang larawang ito","clockPhotoRetake":"Kunan ulit","reportPerson":"Tao","memberListTitle":"Listahan ng mga miyembro","reportPayOf":"Ulat ng sahod at benta","clockSaved":"Na-save ang oras ng pag-clock.","branchLocationCompleteManager":"Hindi kumpleto ang lokasyon ng departamentong ito. Kumpletuhin ang latitude, longitude, at pinapayagang radius nito sa Definitions, Departments.","branchLocationNotDefinedEmployee":"Hindi pa natutukoy ang lokasyon ng departamentong ito. Makipag-ugnayan sa tagapamahala ng organisasyon para tukuyin ito.","geofenceLocationPrompt":"I-on ang lokasyon ng telepono at payagan ang access sa lokasyon para sa clock in/out. Kung wala ito, walang larawang kukunan at hindi maitatala ang clock in/out.","geofenceLocationRetry":"Subukan ulit","geofenceLocationFailed":"Hindi nabasa ang iyong lokasyon, kaya hindi naitala ang clock in/out.","outsideGeofence":"Wala ka sa loob ng pinapayagang lugar.","clockTab":"Pangunahin","reportTab":"Ulat","inviteeNoOrg":"Walang organisasyon ngayon","inviteeAllNote":"Mga taong inimbitahan mo sa napiling organisasyon.","branchOwnerOnly":"Maaaring gumawa, mag-edit, at mag-delete ng mga departamento sa organisasyong ito ang tagapamahala ng organisasyon.","branchName":"Pangalan","branchType":"Uri","address":"Address (opsyonal)","latitude":"Latitude (kinakailangan)","longitude":"Longitude (kinakailangan)","useLocation":"Gamitin ang aking kasalukuyang lokasyon","radius":"Pinapayagang radius (metro)","orgBlockedMsg":"Naka-block ang organisasyong ito ng may-ari ng platform. Sarado ang access; napanatili ang data.","cancelInvite":"Kanselahin ang imbitasyon","noPending":"Walang nakabinbing imbitasyon.","sendInvite":"Magpadala ng imbitasyon","transferNote":"Ang inimbitahang tao ang magiging tagapamahala ng organisasyon. Mananatiling tagapamahala ng platform ang tagapamahala ng platform; hindi kailangan ng paglilipat ng pamamahala.","pendingInvites":"Mga nakabinbing imbitasyon","inviteName":"Pangalan ng tao","inviteEmail":"Email","templateInSettings":"Nasa tab na Settings ang template ng mensahe ng imbitasyon.","editTemplateSettings":"I-edit ang mensahe ng imbitasyon sa Settings","showPassword":"Ipakita ang password","email":"Email","signUp":"Gumawa ng account","signIn":"Mag-sign in","clockRangeInvalid":"Pumili ng wastong petsa ng simula at pagtatapos.","mismatch":"Hindi magkatugma ang mga password.","confirmDeleteBranch":"I-delete ang departamentong ito?","branchDeleted":"Na-delete ang departamento.","inviteCancelled":"Nakansela ang imbitasyon.","emailSending":"Nagpapadala ng email...","emailSentTo":"Naipadala ang email sa {email}.","emailSendFailed":"Hindi naipadala ang email. Kopyahin o i-share na lang ang mensahe.","inviteAccepted":"Tinanggap ang imbitasyon.","locationFailed":"Hindi nabasa ang lokasyon.","orgCount":"mga organisasyon","branchNameRequired":"Maglagay ng pangalan.","branchLocationRequired":"Kinakailangan ang lokasyon ng departamento: ilagay ang latitude, longitude, at radius.","badCoords":"Kinakailangan ang lokasyon ng departamento: ilagay ang latitude at longitude.","badRadius":"Dapat positibong numero ang radius.","addressNotSaved":"Na-save ang departamento, pero kailangan ng address ang minsananang update ng database sa supabase/invitations.sql.","deptSetup":"Kailangan ng mga custom na uri ng departamento ang minsananang update ng database sa supabase/block-organization.sql. Patakbuhin ang file na iyon nang isang beses sa Supabase SQL Editor, pagkatapos ay i-save ulit.","copied":"Nakopya ang mensahe.","copyFailed":"Hindi nakopya; piliin ang teksto ng preview at kopyahin ito nang manual.","settingsSetup":"Para i-save ang iyong personal na settings, kailangan ang minsananang update ng database sa supabase/per-user-settings.sql at supabase/invite-roles-govern.sql. Patakbuhin ang mga file na iyon nang isang beses sa Supabase SQL Editor, pagkatapos ay i-save ulit.","customRoleSetup":"Kailangan ng mga custom na tungkulin ang minsananang update ng database sa supabase/custom-roles.sql. Patakbuhin ang file na iyon nang isang beses sa Supabase SQL Editor, pagkatapos ay subukan ulit.","customRoleInUse":"Ginagamit pa rin ng isang miyembro o imbitasyon ang custom na tungkuling ito. Baguhin muna ang kanilang tungkulin, pagkatapos ay i-delete ito.","customRoleNameRequired":"Ilagay ang pangalan ng custom na tungkulin.","customRoleSaved":"Na-save ang custom na tungkulin.","confirmDeleteCustomRole":"I-delete ang custom na tungkuling {name}?","customRoleDeleted":"Na-delete ang custom na tungkulin.","accessSaved":"Na-save ang access.","orgNameRequired":"Ilagay ang pangalan ng organisasyon.","orgSaved":"Na-save ang organisasyon.","ownerOnlyOrg":"Ang may-ari lang ng platform ang maaaring gumawa o mag-block ng mga organisasyon.","inviteSaved":"Na-save ang imbitasyon. Kopyahin o i-share ang mensahe ng imbitasyon sa ibaba para mabuksan ng tao ang kanyang link.","inviteEmailFailed":"Na-save ang imbitasyon, pero hindi naipadala ang email. Kopyahin o i-share ang mensahe, o kumpletuhin ang pag-setup ng email.","blockSetup":"Kailangan ng pag-block ang minsananang update ng database sa supabase/block-organization.sql.","confirmDeleteOrg":"Permanenteng i-delete ang {name}? Made-delete ang lahat ng departamento, membership, imbitasyon, at tala nito. Hindi na ito maibabalik.","orgDeleted":"Na-delete ang organisasyon.","deleteSetup":"Kailangan ng pag-delete ang minsananang update ng database sa supabase/block-organization.sql.","connected":"Nakakonekta ang server.","created":"Nagawa ang organisasyon.","tablesMissing":"Naaabot ang server, pero hindi pa handa ang mga table.","developerTitle":"Developer Mode","developerNote":"Hiwalay na Developer Mode na bersyon na may programming-language errors.","openDeveloper":"Buksan ang Developer Mode","returnNormalPayroll":"Bumalik sa normal na Payroll","exitDeveloperTitle":"Lumabas sa Developer Mode","returnMainApp":"Bumalik sa pangunahing app"},"uk":{"sessionExpired":"Термін дії вашого сеансу закінчився. Увійдіть знову.","clockPhotoFailed":"Час відмітки збережено, але фото не збережено.","welcome":"Ласкаво просимо до Work Hours Group","intro":"Відмічайте прихід і відхід, записуйте продажі та розраховуйте оплату для своєї команди. Увійдіть за допомогою електронної пошти. Нові члени команди приєднуються за особистим посиланням-запрошенням.","platformManager":"Менеджер платформи","role":"Роль","blockedOrg":"Заблоковано","pinned":"Закріплено","noOrgMatch":"Жодна організація не відповідає вашому пошуку.","organizations":"Організації","personal":"Особистий простір","noOrgsUser":"У вас ще немає організації. Коли менеджер запросить вас, вона з’явиться тут.","chooseSpace":"Виберіть простір","mySpaces":"Мої простори","searchOrg":"Пошук організацій за назвою","clearSearch":"Очистити пошук","checking":"Перевірка сервера...","noOrgs":"У вас ще немає організації. Створіть першу організацію нижче або дочекайтеся запрошення від менеджера.","geofenceOnPunch":"Відмітка приходу/відходу лише в межах вибраного відділу","inviteRole":"Роль","showCreateOrg":"＋ Створити організацію","managerEmail":"Електронна пошта для запрошення менеджера (необов’язково)","create":"Створити","accessNote":"Виберіть тип доступу та роль. Доступ автоматично включає перегляд. Це значення ролей за замовчуванням для нових користувачів; особисті винятки зберігаються.","accessType":"Тип доступу","accessRole":"Роль","accessView":"Перегляд","accessAccess":"Доступ","accessManagerFixed":"Менеджер організації завжди має перегляд і доступ.","accessOnlyManagerGrant":"Лише менеджер організації може надати цей доступ.","accessSave":"Зберегти доступ","customRolesTitle":"Користувацькі ролі для цієї організації","customRolesNote":"Ці ролі бачить лише ця організація. Її менеджер може створювати, редагувати та видаляти їх.","customRoleName":"Назва користувацької ролі","customRoleLevel":"Рівень в ієрархії (1 — найвищий нижче менеджера організації)","deleteBranch":"Видалити","accessPerson":"Особа","clockTitle":"Прихід / відхід","reportSalesOf":"Продажі","inviteMsg":"Повідомлення-запрошення","sendNote":"Запрошення надсилається електронною поштою автоматично. Ви також можете скопіювати або поділитися цим повідомленням.","templateLang":"Мова повідомлення","templateLangNote":"Мова повідомлення: визначає лише мову електронного листа/повідомлення-запрошення для цієї організації, а не меню застосунку. Мову застосунку можна змінити вгорі сторінки.","templateText":"Шаблон повідомлення (можна редагувати)","variables":"Автоматичні змінні (натисніть, щоб вставити):","preview":"Попередній перегляд","copyMsg":"Копіювати повідомлення","shareMsg":"Поділитися повідомленням","saveTemplate":"Зберегти шаблон для цієї організації","resetTemplate":"Скинути до стандартного","acceptInvite":"Прийняти запрошення","myInvites":"Запрошення для мене","viewOnMap":"Переглянути на карті","clockPhoto":"Фото","closePhoto":"Закрити фото","viewPhoto":"Переглянути фото","editBranch":"Редагувати","clockHours":"Години","clockIn":"Відмітити прихід","photoIn":"Фото приходу","mapIn":"Місце відмітки приходу на карті","clockOut":"Відмітити відхід","photoOut":"Фото відходу","mapOut":"Місце відмітки відходу на карті","manualRecordedBy":"Ким записано","clockNone":"У цьому періоді немає відміток часу.","clockFrom":"Дата від","clockTo":"Дата до","clockRangeApply":"Показати","clockPrev":"Попередня","clockNext":"Наступна","clockTable":"Мої відмітки часу","reportClockOf":"Відмітки часу","clockTotal":"Разом","payItemTotalAmount":"Загальна сума (необов’язково)","payItemInstallments":"{count} платежів","payItemFinal":"останній {amount}","payItemEnds":"закінчується {date}","payInvoice":"Рахунок","payNoInvoice":"Без рахунку","payTax":"Податок","payCommission":"Комісія","payNoSales":"У цьому періоді немає продажів.","payItemRecurring":"Повторювати щомісяця","payTotalHours":"Загальна кількість годин","payBase":"Базова сума (години × погодинна ставка)","paySalesTotal":"Загальна сума продажів","payDeductions":"Загальні відрахування","payAdditions":"Загальні додаткові нарахування","payNet":"Оплата до виплати","saleBranch":"Відділ","saleDate":"Дата продажу","saleAmount":"Сума","saleCommission":"Відсоток комісії","saleCommissionCap":"За замовчуванням і максимум: {cap}%. Ви можете лише зменшити його.","saleKind":"Тип оплати","saleCashNote":"Продаж за готівку, податок не стягується","saleCardNote":"Продаж за карткою, податок включено","saleSave":"Зберегти продаж","cancelEdit":"Скасувати редагування","saleDateRequired":"Введіть дату продажу.","saleAmountRequired":"Введіть суму, більшу за нуль.","saleCommissionRequired":"Комісія має бути від 0 до {cap}%.","saleSaved":"Продаж збережено.","saleDeleteConfirm":"Видалити цей продаж?","saleDeleted":"Продаж видалено.","payItemNone":"Ще немає відрахувань або додаткових нарахувань.","payItemTitle":"Назва","payItemDate":"Дата","payItemRepeat":"Повторення","payItemOneTime":"Лише один раз","payItemTotalHelp":"Залиште порожнім, щоб повторювалося без закінчення. Якщо вказано загальну суму, введіть щомісячну суму або кількість місяців. Це припиниться автоматично; залишок, менший за 100, додається до попереднього платежу.","payItemByMonthly":"Ввести щомісячну суму","payItemByMonths":"Ввести кількість місяців","payItemMonths":"Кількість місяців","payItemSave":"Зберегти","payItemTitleRequired":"Введіть назву.","payItemAmountRequired":"Введіть суму, більшу за нуль.","payItemDateRequired":"Введіть дату.","payItemTotalRequired":"Загальна сума має бути більшою за нуль або залиште поле порожнім.","payItemMonthsRequired":"Введіть цілу кількість місяців і загальну суму.","payItemSaved":"Збережено.","payItemDeleteConfirm":"Видалити цей пункт?","payItemDeleted":"Видалено.","manualClockPerson":"Особа","manualClockDate":"Дата","manualClockIn":"Час приходу","manualClockOut":"Час відходу","manualClockSave":"Зберегти час вручну","manualClockPersonRequired":"Виберіть особу.","manualClockDateRequired":"Введіть дату.","manualClockTimeRequired":"Введіть обидва значення часу.","manualClockSaved":"Час, введений вручну, збережено.","manualClockDeleteConfirm":"Видалити цю відмітку часу?","manualClockDeleted":"Відмітку часу видалено.","clockWorking":"Ви відмітили прихід","clockNotIn":"Прихід не відмічено","clockPhotoTaking":"Зйомка фото...","clockPhotoPreview":"Перевірте своє фото","clockPhotoKeep":"Використати це фото","clockPhotoRetake":"Перефотографувати","reportPerson":"Особа","memberListTitle":"Список учасників","reportPayOf":"Звіт про оплату та продажі","clockSaved":"Відмітку часу збережено.","branchLocationCompleteManager":"Місцезнаходження цього відділу неповне. Заповніть його широту, довготу та дозволений радіус у розділі «Визначення», «Відділи».","branchLocationNotDefinedEmployee":"Місцезнаходження цього відділу не визначено. Зверніться до менеджера організації, щоб він його визначив.","geofenceLocationPrompt":"Увімкніть визначення місцезнаходження на телефоні та дозвольте доступ до місцезнаходження для відмітки приходу/відходу. Без цього фото не робиться, а відмітка приходу/відходу не записується.","geofenceLocationRetry":"Спробувати знову","geofenceLocationFailed":"Не вдалося визначити ваше місцезнаходження, тому відмітку приходу/відходу не записано.","outsideGeofence":"Ви перебуваєте поза дозволеною зоною.","clockTab":"Головна","reportTab":"Звіт","inviteeNoOrg":"Зараз без організації","inviteeAllNote":"Люди, яких ви запросили до вибраної організації.","branchOwnerOnly":"Менеджер організації може створювати, редагувати та видаляти відділи в цій організації.","branchName":"Назва","branchType":"Тип","address":"Адреса (необов’язково)","latitude":"Широта (обов’язково)","longitude":"Довгота (обов’язково)","useLocation":"Використати моє поточне місцезнаходження","radius":"Дозволений радіус (метри)","orgBlockedMsg":"Цю організацію заблоковано власником платформи. Доступ закрито; дані збережено.","cancelInvite":"Скасувати запрошення","noPending":"Немає запрошень, що очікують.","sendInvite":"Надіслати запрошення","transferNote":"Запрошена особа стає менеджером організації. Менеджер платформи залишається менеджером платформи; передача управління не потрібна.","pendingInvites":"Запрошення, що очікують","inviteName":"Ім’я особи","inviteEmail":"Електронна пошта","templateInSettings":"Шаблон повідомлення-запрошення знаходиться на вкладці «Налаштування».","editTemplateSettings":"Редагувати повідомлення-запрошення в налаштуваннях","showPassword":"Показати пароль","email":"Електронна пошта","signUp":"Створити обліковий запис","signIn":"Увійти","clockRangeInvalid":"Виберіть дійсні початкову та кінцеву дати.","mismatch":"Паролі не збігаються.","confirmDeleteBranch":"Видалити цей відділ?","branchDeleted":"Відділ видалено.","inviteCancelled":"Запрошення скасовано.","emailSending":"Надсилання електронного листа...","emailSentTo":"Електронний лист надіслано на {email}.","emailSendFailed":"Електронний лист не надіслано. Натомість скопіюйте повідомлення або поділіться ним.","inviteAccepted":"Запрошення прийнято.","locationFailed":"Не вдалося визначити місцезнаходження.","orgCount":"організацій","branchNameRequired":"Введіть назву.","branchLocationRequired":"Місцезнаходження відділу обов’язкове: введіть широту, довготу та радіус.","badCoords":"Місцезнаходження відділу обов’язкове: введіть і широту, і довготу.","badRadius":"Радіус має бути додатним числом.","addressNotSaved":"Відділ збережено, але для адреси потрібне одноразове оновлення бази даних у supabase/invitations.sql.","deptSetup":"Для користувацьких типів відділів потрібне одноразове оновлення бази даних у supabase/block-organization.sql. Запустіть цей файл один раз у Supabase SQL Editor, а потім збережіть знову.","copied":"Повідомлення скопійовано.","copyFailed":"Не вдалося скопіювати; виділіть текст попереднього перегляду та скопіюйте його вручну.","settingsSetup":"Для збереження ваших особистих налаштувань потрібне одноразове оновлення бази даних у supabase/per-user-settings.sql і supabase/invite-roles-govern.sql. Запустіть ці файли один раз у Supabase SQL Editor, а потім збережіть знову.","customRoleSetup":"Для користувацьких ролей потрібне одноразове оновлення бази даних у supabase/custom-roles.sql. Запустіть цей файл один раз у Supabase SQL Editor, а потім спробуйте знову.","customRoleInUse":"Цю користувацьку роль досі використовує учасник або запрошення. Спочатку змініть їхню роль, а потім видаліть її.","customRoleNameRequired":"Введіть назву користувацької ролі.","customRoleSaved":"Користувацьку роль збережено.","confirmDeleteCustomRole":"Видалити користувацьку роль {name}?","customRoleDeleted":"Користувацьку роль видалено.","accessSaved":"Доступ збережено.","orgNameRequired":"Введіть назву організації.","orgSaved":"Організацію збережено.","ownerOnlyOrg":"Лише власник платформи може створювати або блокувати організації.","inviteSaved":"Запрошення збережено. Скопіюйте повідомлення-запрошення нижче або поділіться ним, щоб особа могла відкрити своє посилання.","inviteEmailFailed":"Запрошення збережено, але електронний лист не надіслано. Скопіюйте повідомлення або поділіться ним, або завершіть налаштування електронної пошти.","blockSetup":"Для блокування потрібне одноразове оновлення бази даних у supabase/block-organization.sql.","confirmDeleteOrg":"Видалити {name} назавжди? Усі її відділи, членства, запрошення та записи буде видалено. Це не можна скасувати.","orgDeleted":"Організацію видалено.","deleteSetup":"Для видалення потрібне одноразове оновлення бази даних у supabase/block-organization.sql.","connected":"Сервер підключено.","created":"Організацію створено.","tablesMissing":"Сервер доступний, але таблиці ще не готові.","developerTitle":"Режим розробника","developerNote":"Окрема версія в режимі розробника з помилками мовою програмування.","openDeveloper":"Відкрити режим розробника","returnNormalPayroll":"Повернутися до звичайної версії Payroll","exitDeveloperTitle":"Вийти з режиму розробника","returnMainApp":"Повернутися до основного застосунку"}};
  var UI14B_STR={"it":{"manualClock":"Registrazione manuale dell'orario","manualClockEdit":"Modifica orario registrato","payItemAmount":"Importo","payItemMonthlyAmount":"Importo mensile","payCash":"Contanti","payCard":"Carta","payDeductionList":"Detrazioni","payAdditionList":"Voci aggiuntive","saleAdd":"Aggiungi vendita","saleEdit":"Modifica vendita","clockWeekly":"Settimanale","clockBiweekly":"Ogni due settimane","clockMonthly":"Mensile","clockRange":"Intervallo di date","signInTitle":"Accedi","password":"Password","confirmPassword":"Conferma password","hidePassword":"Nascondi password","needEmail":"Inserisci prima la tua email.","pinOrg":"Fissa organizzazione","unpinOrg":"Rimuovi organizzazione dai fissati","allOrganizations":"Tutte le organizzazioni","branchSaved":"Reparto salvato.","branchUpdated":"Reparto aggiornato.","inviteEmailSent":"Invito salvato e inviato via email a {email}.","emailInvite":"Invia email","manager":"Responsabile dell'organizzazione","sales_manager":"Responsabile vendite","accountant":"Contabile","store_manager":"Responsabile del negozio","supervisor":"Supervisore","assistant_manager":"Vice responsabile","employee":"Dipendente","templateSaved":"Modello salvato per questa organizzazione.","templateReset":"Modello ripristinato alle impostazioni predefinite.","confirmBlockOrg":"Bloccare questa organizzazione? I membri e il suo responsabile perderanno l'accesso finché non la sblocchi. I dati saranno conservati.","confirmUnblockOrg":"Sbloccare questa organizzazione e ripristinare l'accesso?","orgNowBlocked":"Organizzazione bloccata. I membri e il suo responsabile non possono accedervi; i dati sono conservati.","orgUnblocked":"Organizzazione sbloccata. Accesso ripristinato.","hr":"HR / Risorse umane","salesperson":"Addetto alle vendite","warehouse_worker":"Magazziniere","driver":"Autista","installer":"Installatore","addCustomRole":"Aggiungi ruolo personalizzato","saveCustomRole":"Salva ruolo personalizzato","accessCommonRole":"Ruolo comune","accessCustomRole":"Ruolo personalizzato","accessInvite":"Inviti","accessMembers":"Membri","accessReports":"Rapporti ed esportazione buste paga","accessRecords":"Registrazioni","accessDeleteRecords":"Elimina registrazioni","accessBranches":"Reparti","accessFinancial":"Area finanziaria","accessManage":"Gestione accessi"},"tl":{"manualClock":"Manwal na pagtatala ng oras","manualClockEdit":"I-edit ang oras ng pagtatala","payItemAmount":"Halaga","payItemMonthlyAmount":"Buwanang halaga","payCash":"Cash","payCard":"Card","payDeductionList":"Mga kaltas","payAdditionList":"Mga dagdag","saleAdd":"Magdagdag ng benta","saleEdit":"I-edit ang benta","clockWeekly":"Lingguhan","clockBiweekly":"Kada dalawang linggo","clockMonthly":"Buwanan","clockRange":"Saklaw ng petsa","signInTitle":"Mag-sign in","password":"Password","confirmPassword":"Kumpirmahin ang password","hidePassword":"Itago ang password","needEmail":"Ilagay muna ang iyong email.","pinOrg":"I-pin ang organisasyon","unpinOrg":"I-unpin ang organisasyon","allOrganizations":"Lahat ng organisasyon","branchSaved":"Na-save ang departamento.","branchUpdated":"Na-update ang departamento.","inviteEmailSent":"Na-save ang imbitasyon at na-email sa {email}.","emailInvite":"Magpadala ng email","manager":"Manager ng organisasyon","sales_manager":"Sales manager","accountant":"Accountant","store_manager":"Store manager","supervisor":"Supervisor","assistant_manager":"Assistant manager","employee":"Empleyado","templateSaved":"Na-save ang template para sa organisasyong ito.","templateReset":"Na-reset ang template sa default.","confirmBlockOrg":"I-block ang organisasyong ito? Mawawalan ng access ang mga miyembro at ang manager nito hanggang i-unblock mo ito. Mananatili ang data.","confirmUnblockOrg":"I-unblock ang organisasyong ito at ibalik ang access?","orgNowBlocked":"Naka-block ang organisasyon. Hindi ito ma-access ng mga miyembro at ng manager nito; mananatili ang data.","orgUnblocked":"Na-unblock ang organisasyon. Naibalik na ang access.","hr":"HR / Human resources","salesperson":"Salesperson","warehouse_worker":"Manggagawa sa warehouse","driver":"Driver","installer":"Installer","addCustomRole":"Magdagdag ng custom na role","saveCustomRole":"I-save ang custom na role","accessCommonRole":"Karaniwang role","accessCustomRole":"Custom na role","accessInvite":"Mga imbitasyon","accessMembers":"Mga miyembro","accessReports":"Mga report at pag-export ng payroll","accessRecords":"Mga record","accessDeleteRecords":"Mag-delete ng mga record","accessBranches":"Mga departamento","accessFinancial":"Pinansyal","accessManage":"Pamamahala ng access"},"uk":{"manualClock":"Ручне введення часу","manualClockEdit":"Редагувати час запису","payItemAmount":"Сума","payItemMonthlyAmount":"Щомісячна сума","payCash":"Готівка","payCard":"Картка","payDeductionList":"Відрахування","payAdditionList":"Додаткові нарахування","saleAdd":"Додати продаж","saleEdit":"Редагувати продаж","clockWeekly":"Щотижня","clockBiweekly":"Кожні два тижні","clockMonthly":"Щомісяця","clockRange":"Діапазон дат","signInTitle":"Увійти","password":"Пароль","confirmPassword":"Підтвердити пароль","hidePassword":"Приховати пароль","needEmail":"Спочатку введіть свою електронну пошту.","pinOrg":"Закріпити організацію","unpinOrg":"Відкріпити організацію","allOrganizations":"Усі організації","branchSaved":"Відділ збережено.","branchUpdated":"Відділ оновлено.","inviteEmailSent":"Запрошення збережено та надіслано на {email}.","emailInvite":"Надіслати електронний лист","manager":"Керівник організації","sales_manager":"Керівник з продажу","accountant":"Бухгалтер","store_manager":"Керівник магазину","supervisor":"Супервайзер","assistant_manager":"Заступник керівника","employee":"Працівник","templateSaved":"Шаблон збережено для цієї організації.","templateReset":"Шаблон скинуто до стандартного.","confirmBlockOrg":"Заблокувати цю організацію? Учасники та її керівник втратять доступ, доки ви її не розблокуєте. Дані буде збережено.","confirmUnblockOrg":"Розблокувати цю організацію та відновити доступ?","orgNowBlocked":"Організацію заблоковано. Учасники та її керівник не мають до неї доступу; дані збережено.","orgUnblocked":"Організацію розблоковано. Доступ відновлено.","hr":"HR / Людські ресурси","salesperson":"Продавець","warehouse_worker":"Працівник складу","driver":"Водій","installer":"Монтажник","addCustomRole":"Додати власну роль","saveCustomRole":"Зберегти власну роль","accessCommonRole":"Загальна роль","accessCustomRole":"Власна роль","accessInvite":"Запрошення","accessMembers":"Учасники","accessReports":"Звіти та експорт зарплати","accessRecords":"Записи","accessDeleteRecords":"Видалення записів","accessBranches":"Відділи","accessFinancial":"Фінанси","accessManage":"Керування доступом"},"tr":{"accessCommonRole":"Ortak rol","accessCustomRole":"Özel rol","accessInvite":"Davetler","accessMembers":"Üyeler","accessReports":"Raporlar ve bordro dışa aktarımı","accessRecords":"Kayıtlar","accessDeleteRecords":"Kayıtları silme","accessBranches":"Departmanlar","accessFinancial":"Finansal","accessManage":"Erişim yönetimi"},"ar":{"manualClock":"إدخال وقت الحضور يدويًا","manualClockEdit":"تعديل وقت الحضور","payItemAmount":"المبلغ","payItemMonthlyAmount":"المبلغ الشهري","payCash":"نقدًا","payCard":"بطاقة","payDeductionList":"الخصومات","payAdditionList":"الإضافات","saleAdd":"إضافة عملية بيع","saleEdit":"تعديل عملية البيع","clockWeekly":"أسبوعي","clockBiweekly":"كل أسبوعين","clockMonthly":"شهري","clockRange":"نطاق التاريخ","signInTitle":"تسجيل الدخول","password":"كلمة المرور","confirmPassword":"تأكيد كلمة المرور","hidePassword":"إخفاء كلمة المرور","needEmail":"أدخل بريدك الإلكتروني أولًا.","pinOrg":"تثبيت المؤسسة","unpinOrg":"إلغاء تثبيت المؤسسة","allOrganizations":"جميع المؤسسات","branchSaved":"تم حفظ القسم.","branchUpdated":"تم تحديث القسم.","inviteEmailSent":"تم حفظ الدعوة وإرسالها بالبريد الإلكتروني إلى {email}.","emailInvite":"إرسال بريد إلكتروني","manager":"مدير المؤسسة","sales_manager":"مدير المبيعات","accountant":"محاسب","store_manager":"مدير المتجر","supervisor":"مشرف","assistant_manager":"مساعد المدير","employee":"موظف","templateSaved":"تم حفظ القالب لهذه المؤسسة.","templateReset":"تمت إعادة تعيين القالب إلى الإعداد الافتراضي.","confirmBlockOrg":"حظر هذه المؤسسة؟ سيفقد الأعضاء ومديرها حق الوصول حتى تلغي الحظر. سيتم الاحتفاظ بالبيانات.","confirmUnblockOrg":"إلغاء حظر هذه المؤسسة واستعادة حق الوصول؟","orgNowBlocked":"تم حظر المؤسسة. لا يمكن للأعضاء ومديرها الوصول إليها، وسيتم الاحتفاظ بالبيانات.","orgUnblocked":"تم إلغاء حظر المؤسسة واستعادة حق الوصول.","hr":"الموارد البشرية","salesperson":"مندوب مبيعات","warehouse_worker":"عامل مستودع","driver":"سائق","installer":"فني تركيب","addCustomRole":"إضافة دور مخصص","saveCustomRole":"حفظ الدور المخصص","accessCommonRole":"دور شائع","accessCustomRole":"دور مخصص","accessInvite":"الدعوات","accessMembers":"الأعضاء","accessReports":"التقارير وتصدير الرواتب","accessRecords":"السجلات","accessDeleteRecords":"حذف السجلات","accessBranches":"الأقسام","accessFinancial":"المالية","accessManage":"إدارة الصلاحيات"},"hi":{"manualClock":"हाथ से हाज़िरी का समय दर्ज करें","manualClockEdit":"हाज़िरी का समय बदलें","payItemAmount":"राशि","payItemMonthlyAmount":"मासिक राशि","payCash":"नकद","payCard":"कार्ड","payDeductionList":"कटौतियाँ","payAdditionList":"अतिरिक्त राशि","saleAdd":"बिक्री जोड़ें","saleEdit":"बिक्री बदलें","clockWeekly":"साप्ताहिक","clockBiweekly":"हर दो सप्ताह","clockMonthly":"मासिक","clockRange":"तारीख़ की सीमा","signInTitle":"साइन इन करें","password":"पासवर्ड","confirmPassword":"पासवर्ड की पुष्टि करें","hidePassword":"पासवर्ड छिपाएँ","needEmail":"पहले अपना ईमेल दर्ज करें।","pinOrg":"संगठन पिन करें","unpinOrg":"संगठन अनपिन करें","allOrganizations":"सभी संगठन","branchSaved":"विभाग सहेजा गया।","branchUpdated":"विभाग अपडेट किया गया।","inviteEmailSent":"निमंत्रण सहेजा गया और {email} पर ईमेल किया गया।","emailInvite":"ईमेल भेजें","manager":"संगठन प्रबंधक","sales_manager":"बिक्री प्रबंधक","accountant":"लेखाकार","store_manager":"स्टोर प्रबंधक","supervisor":"पर्यवेक्षक","assistant_manager":"सहायक प्रबंधक","employee":"कर्मचारी","templateSaved":"इस संगठन के लिए टेम्पलेट सहेजा गया।","templateReset":"टेम्पलेट डिफ़ॉल्ट पर रीसेट किया गया।","confirmBlockOrg":"इस संगठन को ब्लॉक करें? जब तक आप अनब्लॉक नहीं करते, सदस्य और इसका प्रबंधक पहुँच खो देंगे। डेटा सुरक्षित रहेगा।","confirmUnblockOrg":"इस संगठन को अनब्लॉक करके पहुँच बहाल करें?","orgNowBlocked":"संगठन ब्लॉक कर दिया गया है। सदस्य और इसका प्रबंधक इस तक नहीं पहुँच सकते; डेटा सुरक्षित रहेगा।","orgUnblocked":"संगठन अनब्लॉक कर दिया गया है। पहुँच बहाल हो गई है।","hr":"HR / मानव संसाधन","salesperson":"बिक्री कर्मचारी","warehouse_worker":"गोदाम कर्मचारी","driver":"चालक","installer":"इंस्टॉलर","addCustomRole":"कस्टम भूमिका जोड़ें","saveCustomRole":"कस्टम भूमिका सहेजें","accessCommonRole":"सामान्य भूमिका","accessCustomRole":"कस्टम भूमिका","accessInvite":"निमंत्रण","accessMembers":"सदस्य","accessReports":"रिपोर्ट और पेरोल निर्यात","accessRecords":"रिकॉर्ड","accessDeleteRecords":"रिकॉर्ड हटाएँ","accessBranches":"विभाग","accessFinancial":"वित्तीय","accessManage":"पहुँच प्रबंधन"},"pa":{"manualClock":"ਹੱਥੀਂ ਹਾਜ਼ਰੀ ਦਾ ਸਮਾਂ ਦਰਜ ਕਰੋ","manualClockEdit":"ਹਾਜ਼ਰੀ ਦਾ ਸਮਾਂ ਬਦਲੋ","payItemAmount":"ਰਕਮ","payItemMonthlyAmount":"ਮਾਸਿਕ ਰਕਮ","payCash":"ਨਕਦ","payCard":"ਕਾਰਡ","payDeductionList":"ਕਟੌਤੀਆਂ","payAdditionList":"ਵਾਧੇ","saleAdd":"ਵਿਕਰੀ ਜੋੜੋ","saleEdit":"ਵਿਕਰੀ ਬਦਲੋ","clockWeekly":"ਹਫ਼ਤਾਵਾਰੀ","clockBiweekly":"ਹਰ ਦੋ ਹਫ਼ਤਿਆਂ ਬਾਅਦ","clockMonthly":"ਮਾਸਿਕ","clockRange":"ਤਾਰੀਖ਼ ਦੀ ਸੀਮਾ","signInTitle":"ਸਾਈਨ ਇਨ ਕਰੋ","password":"ਪਾਸਵਰਡ","confirmPassword":"ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ","hidePassword":"ਪਾਸਵਰਡ ਲੁਕਾਓ","needEmail":"ਪਹਿਲਾਂ ਆਪਣਾ ਈਮੇਲ ਦਰਜ ਕਰੋ।","pinOrg":"ਸੰਸਥਾ ਪਿੰਨ ਕਰੋ","unpinOrg":"ਸੰਸਥਾ ਅਨਪਿੰਨ ਕਰੋ","allOrganizations":"ਸਾਰੀਆਂ ਸੰਸਥਾਵਾਂ","branchSaved":"ਵਿਭਾਗ ਸੰਭਾਲਿਆ ਗਿਆ।","branchUpdated":"ਵਿਭਾਗ ਅਪਡੇਟ ਕੀਤਾ ਗਿਆ।","inviteEmailSent":"ਸੱਦਾ ਸੰਭਾਲਿਆ ਗਿਆ ਅਤੇ {email} 'ਤੇ ਈਮੇਲ ਕੀਤਾ ਗਿਆ।","emailInvite":"ਈਮੇਲ ਭੇਜੋ","manager":"ਸੰਸਥਾ ਮੈਨੇਜਰ","sales_manager":"ਸੇਲਜ਼ ਮੈਨੇਜਰ","accountant":"ਲੇਖਾਕਾਰ","store_manager":"ਸਟੋਰ ਮੈਨੇਜਰ","supervisor":"ਸੁਪਰਵਾਈਜ਼ਰ","assistant_manager":"ਸਹਾਇਕ ਮੈਨੇਜਰ","employee":"ਕਰਮਚਾਰੀ","templateSaved":"ਇਸ ਸੰਸਥਾ ਲਈ ਟੈਂਪਲੇਟ ਸੰਭਾਲਿਆ ਗਿਆ।","templateReset":"ਟੈਂਪਲੇਟ ਡਿਫ਼ਾਲਟ 'ਤੇ ਰੀਸੈਟ ਕੀਤਾ ਗਿਆ।","confirmBlockOrg":"ਇਸ ਸੰਸਥਾ ਨੂੰ ਬਲੌਕ ਕਰੀਏ? ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਅਨਬਲੌਕ ਨਹੀਂ ਕਰਦੇ, ਮੈਂਬਰ ਅਤੇ ਇਸ ਦਾ ਮੈਨੇਜਰ ਪਹੁੰਚ ਗੁਆ ਦੇਣਗੇ। ਡੇਟਾ ਸੰਭਾਲਿਆ ਰਹੇਗਾ।","confirmUnblockOrg":"ਇਸ ਸੰਸਥਾ ਨੂੰ ਅਨਬਲੌਕ ਕਰਕੇ ਪਹੁੰਚ ਬਹਾਲ ਕਰੀਏ?","orgNowBlocked":"ਸੰਸਥਾ ਬਲੌਕ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ। ਮੈਂਬਰ ਅਤੇ ਇਸ ਦਾ ਮੈਨੇਜਰ ਇਸ ਤੱਕ ਪਹੁੰਚ ਨਹੀਂ ਸਕਦੇ; ਡੇਟਾ ਸੰਭਾਲਿਆ ਰਹੇਗਾ।","orgUnblocked":"ਸੰਸਥਾ ਅਨਬਲੌਕ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ। ਪਹੁੰਚ ਬਹਾਲ ਹੋ ਗਈ ਹੈ।","hr":"HR / ਮਨੁੱਖੀ ਸਰੋਤ","salesperson":"ਵਿਕਰੀ ਕਰਮਚਾਰੀ","warehouse_worker":"ਗੋਦਾਮ ਕਰਮਚਾਰੀ","driver":"ਡਰਾਈਵਰ","installer":"ਇੰਸਟਾਲਰ","addCustomRole":"ਕਸਟਮ ਭੂਮਿਕਾ ਜੋੜੋ","saveCustomRole":"ਕਸਟਮ ਭੂਮਿਕਾ ਸੰਭਾਲੋ","accessCommonRole":"ਆਮ ਭੂਮਿਕਾ","accessCustomRole":"ਕਸਟਮ ਭੂਮਿਕਾ","accessInvite":"ਸੱਦੇ","accessMembers":"ਮੈਂਬਰ","accessReports":"ਰਿਪੋਰਟਾਂ ਅਤੇ ਪੇਰੋਲ ਐਕਸਪੋਰਟ","accessRecords":"ਰਿਕਾਰਡ","accessDeleteRecords":"ਰਿਕਾਰਡ ਮਿਟਾਓ","accessBranches":"ਵਿਭਾਗ","accessFinancial":"ਵਿੱਤੀ","accessManage":"ਪਹੁੰਚ ਪ੍ਰਬੰਧਨ"},"zh":{"manualClock":"手动打卡","manualClockEdit":"修改打卡时间","payItemAmount":"金额","payItemMonthlyAmount":"每月金额","payCash":"现金","payCard":"刷卡","payDeductionList":"扣款","payAdditionList":"加款","saleAdd":"添加销售","saleEdit":"修改销售","clockWeekly":"每周","clockBiweekly":"每两周","clockMonthly":"每月","clockRange":"日期范围","signInTitle":"登录","password":"密码","confirmPassword":"确认密码","hidePassword":"隐藏密码","needEmail":"请先输入您的邮箱。","pinOrg":"置顶组织","unpinOrg":"取消置顶组织","allOrganizations":"所有组织","branchSaved":"部门已保存。","branchUpdated":"部门已更新。","inviteEmailSent":"邀请已保存，并已发送邮件至 {email}。","emailInvite":"发送邮件","manager":"组织管理员","sales_manager":"销售经理","accountant":"会计","store_manager":"店长","supervisor":"主管","assistant_manager":"副经理","employee":"员工","templateSaved":"已为此组织保存模板。","templateReset":"模板已恢复为默认设置。","confirmBlockOrg":"要封锁此组织吗？在您解除封锁之前，成员及其管理员将无法访问。数据会保留。","confirmUnblockOrg":"要解除封锁此组织并恢复访问吗？","orgNowBlocked":"组织已被封锁。成员及其管理员无法访问；数据会保留。","orgUnblocked":"组织已解除封锁，访问已恢复。","hr":"人力资源","salesperson":"销售人员","warehouse_worker":"仓库员工","driver":"司机","installer":"安装人员","addCustomRole":"添加自定义角色","saveCustomRole":"保存自定义角色","accessCommonRole":"常用角色","accessCustomRole":"自定义角色","accessInvite":"邀请","accessMembers":"成员","accessReports":"报告和工资导出","accessRecords":"记录","accessDeleteRecords":"删除记录","accessBranches":"部门","accessFinancial":"财务","accessManage":"权限管理"},"az":{"accessBranches":"Şöbələr","accessCommonRole":"Ümumi rol","accessCustomRole":"Xüsusi rol","accessDeleteRecords":"Qeydləri sil","accessFinancial":"Maliyyə","accessInvite":"Dəvətlər","accessManage":"Girişin idarə edilməsi","accessMembers":"Üzvlər","accessRecords":"Qeydlər","accessReports":"Hesabatlar və əməkhaqqı ixracı","accountant":"Mühasib","addCustomRole":"Xüsusi rol əlavə et","allOrganizations":"Bütün təşkilatlar","assistant_manager":"Rəhbər köməkçisi","branchSaved":"Şöbə yadda saxlanıldı.","branchUpdated":"Şöbə yeniləndi.","clockBiweekly":"İki həftəlik","clockMonthly":"Aylıq","clockRange":"Tarix aralığı","clockWeekly":"Həftəlik","confirmBlockOrg":"Bu təşkilat bloklansın? Üzvlər və rəhbər siz bloku götürənədək giriş hüququnu itirəcəklər. Məlumatlar saxlanılır.","confirmPassword":"Şifrəni təsdiqlə","confirmUnblockOrg":"Bu təşkilatın blokunu götürüb giriş bərpa olunsun?","driver":"Sürücü","emailInvite":"E-poçt göndər","employee":"Əməkdaş","hidePassword":"Şifrəni gizlət","hr":"İK / İnsan resursları","installer":"Quraşdırıcı","inviteEmailSent":"Dəvət yadda saxlanıldı və {email} ünvanına göndərildi.","manager":"Təşkilat rəhbəri","manualClock":"Əl ilə giriş-çıxış qeydi","manualClockEdit":"Giriş-çıxış vaxtını redaktə et","needEmail":"Əvvəlcə e-poçtunuzu daxil edin.","orgNowBlocked":"Təşkilat bloklandı. Üzvlər və rəhbər daxil ola bilməzlər; məlumatlar saxlanılır.","orgUnblocked":"Təşkilatın bloku götürüldü. Giriş bərpa olundu.","password":"Şifrə","payAdditionList":"Əlavələr","payCard":"Kart","payCash":"Nağd","payDeductionList":"Çıxılmalar","payItemAmount":"Məbləğ","payItemMonthlyAmount":"Aylıq məbləğ","pinOrg":"Təşkilatı sabitləmək","saleAdd":"Satış əlavə et","saleEdit":"Satışı redaktə et","sales_manager":"Satış rəhbəri","salesperson":"Satıcı","saveCustomRole":"Xüsusi rolu yadda saxla","signInTitle":"Daxil ol","store_manager":"Mağaza rəhbəri","supervisor":"Nəzarətçi","templateReset":"Şablon standart vəziyyətə qaytarıldı.","templateSaved":"Şablon bu təşkilat üçün yadda saxlanıldı.","unpinOrg":"Təşkilatın sabitliyini götür","warehouse_worker":"Anbar işçisi"},"es":{"accessBranches":"Departamentos","accessCommonRole":"Rol común","accessCustomRole":"Rol personalizado","accessDeleteRecords":"Eliminar registros","accessFinancial":"Finanzas","accessInvite":"Invitaciones","accessManage":"Gestión de acceso","accessMembers":"Miembros","accessRecords":"Registros","accessReports":"Informes y exportación de nómina","accountant":"Contador","addCustomRole":"Añadir rol personalizado","allOrganizations":"Todas las organizaciones","assistant_manager":"Subgerente","branchSaved":"Departamento guardado.","branchUpdated":"Departamento actualizado.","clockBiweekly":"Quincenal","clockMonthly":"Mensual","clockRange":"Rango de fechas","clockWeekly":"Semanal","confirmBlockOrg":"¿Bloquear esta organización? Los miembros y su gerente perderán el acceso hasta que la desbloquees. Los datos se conservan.","confirmPassword":"Confirmar contraseña","confirmUnblockOrg":"¿Desbloquear esta organización y restaurar el acceso?","driver":"Conductor","emailInvite":"Enviar correo","employee":"Empleado","hidePassword":"Ocultar contraseña","hr":"RR. HH. / Recursos humanos","installer":"Instalador","inviteEmailSent":"Invitación guardada y enviada por correo a {email}.","manager":"Gerente de la organización","manualClock":"Registro manual de horas","manualClockEdit":"Editar hora de registro","needEmail":"Ingresa primero tu correo electrónico.","orgNowBlocked":"Organización bloqueada. Los miembros y su gerente no pueden acceder; los datos se conservan.","orgUnblocked":"Organización desbloqueada. El acceso se ha restaurado.","password":"Contraseña","payAdditionList":"Adiciones","payCard":"Tarjeta","payCash":"Efectivo","payDeductionList":"Deducciones","payItemAmount":"Importe","payItemMonthlyAmount":"Importe mensual","pinOrg":"Fijar organización","saleAdd":"Añadir venta","saleEdit":"Editar venta","sales_manager":"Gerente de ventas","salesperson":"Vendedor","saveCustomRole":"Guardar rol personalizado","signInTitle":"Iniciar sesión","store_manager":"Gerente de tienda","supervisor":"Supervisor","templateReset":"Plantilla restablecida a la predeterminada.","templateSaved":"Plantilla guardada para esta organización.","unpinOrg":"Desfijar organización","warehouse_worker":"Trabajador de almacén"},"fr":{"accessBranches":"Services","accessCommonRole":"Rôle courant","accessCustomRole":"Rôle personnalisé","accessDeleteRecords":"Supprimer les enregistrements","accessFinancial":"Finances","accessInvite":"Invitations","accessManage":"Gestion des accès","accessMembers":"Membres","accessRecords":"Enregistrements","accessReports":"Rapports et exportation de la paie","accountant":"Comptable","addCustomRole":"Ajouter un rôle personnalisé","allOrganizations":"Toutes les organisations","assistant_manager":"Gestionnaire adjoint","branchSaved":"Service enregistré.","branchUpdated":"Service mis à jour.","clockBiweekly":"Aux deux semaines","clockMonthly":"Mensuel","clockRange":"Plage de dates","clockWeekly":"Hebdomadaire","confirmBlockOrg":"Bloquer cette organisation? Les membres et son gestionnaire perdront l’accès jusqu’à ce que vous la débloquiez. Les données sont conservées.","confirmPassword":"Confirmer le mot de passe","confirmUnblockOrg":"Débloquer cette organisation et rétablir l’accès?","driver":"Chauffeur","emailInvite":"Envoyer un courriel","employee":"Employé","hidePassword":"Masquer le mot de passe","hr":"RH / Ressources humaines","installer":"Installateur","inviteEmailSent":"Invitation enregistrée et envoyée par courriel à {email}.","manager":"Gestionnaire de l’organisation","manualClock":"Saisie manuelle des heures","manualClockEdit":"Modifier l’heure de pointage","needEmail":"Entrez d’abord votre courriel.","orgNowBlocked":"Organisation bloquée. Les membres et son gestionnaire ne peuvent pas y accéder; les données sont conservées.","orgUnblocked":"Organisation débloquée. L’accès est rétabli.","password":"Mot de passe","payAdditionList":"Ajouts","payCard":"Carte","payCash":"Espèces","payDeductionList":"Retenues","payItemAmount":"Montant","payItemMonthlyAmount":"Montant mensuel","pinOrg":"Épingler l’organisation","saleAdd":"Ajouter une vente","saleEdit":"Modifier la vente","sales_manager":"Gestionnaire des ventes","salesperson":"Vendeur","saveCustomRole":"Enregistrer le rôle personnalisé","signInTitle":"Se connecter","store_manager":"Gestionnaire du magasin","supervisor":"Superviseur","templateReset":"Modèle rétabli par défaut.","templateSaved":"Modèle enregistré pour cette organisation.","unpinOrg":"Désépingler l’organisation","warehouse_worker":"Employé d’entrepôt"},"ru":{"accessBranches":"Отделы","accessCommonRole":"Обычная роль","accessCustomRole":"Пользовательская роль","accessDeleteRecords":"Удаление записей","accessFinancial":"Финансы","accessInvite":"Приглашения","accessManage":"Управление доступом","accessMembers":"Участники","accessRecords":"Записи","accessReports":"Отчёты и экспорт зарплаты","accountant":"Бухгалтер","addCustomRole":"Добавить пользовательскую роль","allOrganizations":"Все организации","assistant_manager":"Заместитель руководителя","branchSaved":"Отдел сохранён.","branchUpdated":"Отдел обновлён.","clockBiweekly":"Раз в две недели","clockMonthly":"Ежемесячно","clockRange":"Диапазон дат","clockWeekly":"Еженедельно","confirmBlockOrg":"Заблокировать эту организацию? Участники и её руководитель потеряют доступ, пока вы её не разблокируете. Данные сохранятся.","confirmPassword":"Подтвердите пароль","confirmUnblockOrg":"Разблокировать эту организацию и восстановить доступ?","driver":"Водитель","emailInvite":"Отправить письмо","employee":"Сотрудник","hidePassword":"Скрыть пароль","hr":"HR / Кадры","installer":"Монтажник","inviteEmailSent":"Приглашение сохранено и отправлено на {email}.","manager":"Руководитель организации","manualClock":"Ручной ввод времени","manualClockEdit":"Изменить время отметки","needEmail":"Сначала введите адрес электронной почты.","orgNowBlocked":"Организация заблокирована. Участники и её руководитель не могут получить доступ; данные сохранены.","orgUnblocked":"Организация разблокирована. Доступ восстановлен.","password":"Пароль","payAdditionList":"Надбавки","payCard":"Карта","payCash":"Наличные","payDeductionList":"Удержания","payItemAmount":"Сумма","payItemMonthlyAmount":"Сумма в месяц","pinOrg":"Закрепить организацию","saleAdd":"Добавить продажу","saleEdit":"Изменить продажу","sales_manager":"Руководитель продаж","salesperson":"Продавец","saveCustomRole":"Сохранить пользовательскую роль","signInTitle":"Войти","store_manager":"Руководитель магазина","supervisor":"Супервайзер","templateReset":"Шаблон сброшен к стандартному.","templateSaved":"Шаблон сохранён для этой организации.","unpinOrg":"Открепить организацию","warehouse_worker":"Работник склада"}};
  var DUPLICATE_INVITE_STR={"en":{"alreadyMemberSameRole":"This person is already a member of this organization with the same role, so no new acceptance is needed.","appLinkOnlySent":"This person is already a member of this organization with the same role, so only the app link was emailed to {email}; no invitation or acceptance was sent."},"fr":{"alreadyMemberSameRole":"Cette personne est déjà membre de cette organisation avec le même rôle; aucune nouvelle acceptation n’est nécessaire.","appLinkOnlySent":"Cette personne est déjà membre de cette organisation avec le même rôle; seul le lien de l’application a été envoyé à {email}, sans invitation ni acceptation."},"tr":{"alreadyMemberSameRole":"Bu kişi aynı rolle zaten bu kuruluşun üyesi; yeniden kabul etmesi gerekmiyor.","appLinkOnlySent":"Bu kişi aynı rolle zaten bu kuruluşun üyesi; {email} adresine yalnızca uygulama bağlantısı gönderildi, davet veya kabul gönderilmedi."},"fa":{"alreadyMemberSameRole":"این شخص با همین نقش عضو این مجموعه است و نیازی به پذیرش دوباره ندارد.","appLinkOnlySent":"این شخص با همین نقش عضو این مجموعه است؛ فقط لینک برنامه برای {email} ایمیل شد و دعوتنامه یا پذیرشی فرستاده نشد."},"az":{"alreadyMemberSameRole":"Bu şəxs eyni rolla artıq bu təşkilatın üzvüdür; yenidən qəbul etməsinə ehtiyac yoxdur.","appLinkOnlySent":"Bu şəxs eyni rolla artıq bu təşkilatın üzvüdür; {email} ünvanına yalnız tətbiq keçidi göndərildi, dəvət və ya qəbul göndərilmədi."},"es":{"alreadyMemberSameRole":"Esta persona ya es miembro de esta organización con el mismo rol; no necesita aceptar de nuevo.","appLinkOnlySent":"Esta persona ya es miembro de esta organización con el mismo rol; solo se envió el enlace de la aplicación a {email}, sin invitación ni aceptación."},"ru":{"alreadyMemberSameRole":"Этот человек уже состоит в этой организации в той же роли; повторное принятие не требуется.","appLinkOnlySent":"Этот человек уже состоит в этой организации в той же роли; на {email} отправлена только ссылка на приложение, без приглашения и принятия."},"ar":{"alreadyMemberSameRole":"هذا الشخص عضو بالفعل في هذه المؤسسة بالدور نفسه، ولا يحتاج إلى القبول مرة أخرى.","appLinkOnlySent":"هذا الشخص عضو بالفعل في هذه المؤسسة بالدور نفسه؛ أرسل رابط التطبيق فقط إلى {email}، دون دعوة أو قبول."},"pa":{"alreadyMemberSameRole":"ਇਹ ਵਿਅਕਤੀ ਉਸੇ ਭੂਮਿਕਾ ਨਾਲ ਪਹਿਲਾਂ ਹੀ ਇਸ ਸੰਸਥਾ ਦਾ ਮੈਂਬਰ ਹੈ; ਦੁਬਾਰਾ ਸਵੀਕਾਰ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ।","appLinkOnlySent":"ਇਹ ਵਿਅਕਤੀ ਉਸੇ ਭੂਮਿਕਾ ਨਾਲ ਪਹਿਲਾਂ ਹੀ ਇਸ ਸੰਸਥਾ ਦਾ ਮੈਂਬਰ ਹੈ; {email} ਨੂੰ ਸਿਰਫ਼ ਐਪ ਲਿੰਕ ਭੇਜਿਆ ਗਿਆ, ਕੋਈ ਸੱਦਾ ਜਾਂ ਸਵੀਕਾਰ ਨਹੀਂ।"},"hi":{"alreadyMemberSameRole":"यह व्यक्ति उसी भूमिका के साथ पहले से इस संगठन का सदस्य है; फिर से स्वीकार करने की आवश्यकता नहीं है।","appLinkOnlySent":"यह व्यक्ति उसी भूमिका के साथ पहले से इस संगठन का सदस्य है; {email} को केवल ऐप लिंक भेजा गया, कोई निमंत्रण या स्वीकृति नहीं।"},"zh":{"alreadyMemberSameRole":"此人已经以相同角色加入该组织，无需再次接受。","appLinkOnlySent":"此人已经以相同角色加入该组织；仅将应用链接发送到 {email}，没有发送邀请或接受请求。"},"it":{"alreadyMemberSameRole":"Questa persona è già membro di questa organizzazione con lo stesso ruolo; non deve accettare di nuovo.","appLinkOnlySent":"Questa persona è già membro di questa organizzazione con lo stesso ruolo; a {email} è stato inviato solo il link dell’app, senza invito né accettazione."},"tl":{"alreadyMemberSameRole":"Miyembro na ng organisasyong ito ang taong ito sa parehong tungkulin; hindi na kailangang tanggapin muli.","appLinkOnlySent":"Miyembro na ng organisasyong ito ang taong ito sa parehong tungkulin; link lang ng app ang ipinadala sa {email}, walang imbitasyon o pagtanggap."},"uk":{"alreadyMemberSameRole":"Ця людина вже є членом цієї організації з тією самою роллю; повторне прийняття не потрібне.","appLinkOnlySent":"Ця людина вже є членом цієї організації з тією самою роллю; на {email} надіслано лише посилання на застосунок, без запрошення і прийняття."}};
  var SPECIAL_COMMISSION_STR={"en":{"specialCommission":"Special commission","specialCommissionNote":"For a date or date range, in one branch or the whole organization. This percent is the default and maximum; the seller can enter less, never more. A branch rule wins over a whole-organization rule.","specialCommissionScope":"Scope","specialCommissionScopeRequired":"Choose a scope.","specialCommissionFrom":"From date","specialCommissionTo":"To date","specialCommissionPercent":"Special percent (maximum)","specialCommissionSave":"Save special commission","specialCommissionSaved":"Special commission saved.","specialCommissionDeleted":"Special commission deleted.","specialCommissionNone":"No special commission yet.","specialCommissionDateRequired":"Enter a valid date range.","specialCommissionPercentRequired":"Enter a percent between 0 and 100.","specialCommissionDeleteConfirm":"Delete this special commission?","specialCommissionCap":"Special commission for this date: default and maximum {cap}%. You can only decrease it.","specialCommissionSetup":"Special commission is not set up on the server yet."},"fr":{"specialCommission":"Commission spéciale","specialCommissionNote":"Pour une date ou une période, dans une succursale ou toute l’organisation. Ce pourcentage est la valeur par défaut et le maximum; le vendeur peut entrer moins, jamais plus. Une règle de succursale l’emporte sur celle de l’organisation.","specialCommissionScope":"Portée","specialCommissionScopeRequired":"Choisissez une portée.","specialCommissionFrom":"Date de début","specialCommissionTo":"Date de fin","specialCommissionPercent":"Pourcentage spécial (maximum)","specialCommissionSave":"Enregistrer la commission spéciale","specialCommissionSaved":"Commission spéciale enregistrée.","specialCommissionDeleted":"Commission spéciale supprimée.","specialCommissionNone":"Aucune commission spéciale.","specialCommissionDateRequired":"Entrez une période valide.","specialCommissionPercentRequired":"Entrez un pourcentage entre 0 et 100.","specialCommissionDeleteConfirm":"Supprimer cette commission spéciale?","specialCommissionCap":"Commission spéciale pour cette date : par défaut et maximum {cap} %. Vous pouvez seulement la réduire.","specialCommissionSetup":"La commission spéciale n’est pas encore configurée sur le serveur."},"tr":{"specialCommission":"Özel komisyon","specialCommissionNote":"Bir tarih veya tarih aralığı için, bir şubede ya da tüm kuruluşta. Bu yüzde varsayılan ve üst sınırdır; satıcı daha az girebilir, daha fazla giremez. Şube kuralı kuruluş kuralından önce gelir.","specialCommissionScope":"Kapsam","specialCommissionScopeRequired":"Bir kapsam seçin.","specialCommissionFrom":"Başlangıç tarihi","specialCommissionTo":"Bitiş tarihi","specialCommissionPercent":"Özel yüzde (üst sınır)","specialCommissionSave":"Özel komisyonu kaydet","specialCommissionSaved":"Özel komisyon kaydedildi.","specialCommissionDeleted":"Özel komisyon silindi.","specialCommissionNone":"Henüz özel komisyon yok.","specialCommissionDateRequired":"Geçerli bir tarih aralığı girin.","specialCommissionPercentRequired":"0 ile 100 arasında bir yüzde girin.","specialCommissionDeleteConfirm":"Bu özel komisyon silinsin mi?","specialCommissionCap":"Bu tarih için özel komisyon: varsayılan ve üst sınır %{cap}. Yalnızca azaltabilirsiniz.","specialCommissionSetup":"Özel komisyon sunucuda henüz kurulmadı."},"fa":{"specialCommission":"پورسانت ویژه","specialCommissionNote":"برای یک تاریخ یا بازه تاریخ، در یک بخش یا کل مجموعه. این درصد پیش‌فرض و سقف است؛ فروشنده می‌تواند کمتر وارد کند، بیشتر نمی‌تواند. قانون بخش بر قانون کل مجموعه مقدم است.","specialCommissionScope":"محدوده","specialCommissionScopeRequired":"محدوده را انتخاب کنید.","specialCommissionFrom":"از تاریخ","specialCommissionTo":"تا تاریخ","specialCommissionPercent":"درصد ویژه (سقف)","specialCommissionSave":"ذخیره پورسانت ویژه","specialCommissionSaved":"پورسانت ویژه ذخیره شد.","specialCommissionDeleted":"پورسانت ویژه حذف شد.","specialCommissionNone":"هنوز پورسانت ویژه‌ای نیست.","specialCommissionDateRequired":"بازه تاریخ درست وارد کنید.","specialCommissionPercentRequired":"درصدی بین ۰ و ۱۰۰ وارد کنید.","specialCommissionDeleteConfirm":"این پورسانت ویژه حذف شود؟","specialCommissionCap":"پورسانت ویژه این تاریخ: پیش‌فرض و سقف {cap}٪ است. فقط می‌توانید کمترش کنید.","specialCommissionSetup":"پورسانت ویژه هنوز روی سرور تنظیم نشده است."},"az":{"specialCommission":"Xüsusi komissiya","specialCommissionNote":"Bir tarix və ya tarix aralığı üçün, bir şöbədə və ya bütün təşkilatda. Bu faiz standart və maksimumdur; satıcı daha az daxil edə bilər, daha çox yox. Şöbə qaydası təşkilat qaydasından üstündür.","specialCommissionScope":"Əhatə","specialCommissionScopeRequired":"Əhatə dairəsini seçin.","specialCommissionFrom":"Başlanğıc tarixi","specialCommissionTo":"Bitmə tarixi","specialCommissionPercent":"Xüsusi faiz (maksimum)","specialCommissionSave":"Xüsusi komissiyanı yadda saxla","specialCommissionSaved":"Xüsusi komissiya yadda saxlanıldı.","specialCommissionDeleted":"Xüsusi komissiya silindi.","specialCommissionNone":"Hələ xüsusi komissiya yoxdur.","specialCommissionDateRequired":"Düzgün tarix aralığı daxil edin.","specialCommissionPercentRequired":"0 ilə 100 arasında faiz daxil edin.","specialCommissionDeleteConfirm":"Bu xüsusi komissiya silinsin?","specialCommissionCap":"Bu tarix üçün xüsusi komissiya: standart və maksimum {cap}%. Yalnız azalda bilərsiniz.","specialCommissionSetup":"Xüsusi komissiya serverdə hələ qurulmayıb."},"es":{"specialCommission":"Comisión especial","specialCommissionNote":"Para una fecha o período, en una sucursal o en toda la organización. Este porcentaje es el predeterminado y máximo; el vendedor puede ingresar menos, nunca más. La regla de la sucursal prevalece sobre la de la organización.","specialCommissionScope":"Alcance","specialCommissionScopeRequired":"Elige un alcance.","specialCommissionFrom":"Fecha desde","specialCommissionTo":"Fecha hasta","specialCommissionPercent":"Porcentaje especial (máximo)","specialCommissionSave":"Guardar comisión especial","specialCommissionSaved":"Comisión especial guardada.","specialCommissionDeleted":"Comisión especial eliminada.","specialCommissionNone":"Aún no hay comisión especial.","specialCommissionDateRequired":"Ingrese un período válido.","specialCommissionPercentRequired":"Ingrese un porcentaje entre 0 y 100.","specialCommissionDeleteConfirm":"¿Eliminar esta comisión especial?","specialCommissionCap":"Comisión especial para esta fecha: predeterminado y máximo {cap}%. Solo puede reducirlo.","specialCommissionSetup":"La comisión especial aún no está configurada en el servidor."},"ru":{"specialCommission":"Специальная комиссия","specialCommissionNote":"На дату или период, в одном филиале или всей организации. Этот процент — значение по умолчанию и максимум; продавец может ввести меньше, но не больше. Правило филиала важнее правила организации.","specialCommissionScope":"Область","specialCommissionScopeRequired":"Выберите область.","specialCommissionFrom":"Дата начала","specialCommissionTo":"Дата окончания","specialCommissionPercent":"Специальный процент (максимум)","specialCommissionSave":"Сохранить специальную комиссию","specialCommissionSaved":"Специальная комиссия сохранена.","specialCommissionDeleted":"Специальная комиссия удалена.","specialCommissionNone":"Специальной комиссии пока нет.","specialCommissionDateRequired":"Введите правильный период.","specialCommissionPercentRequired":"Введите процент от 0 до 100.","specialCommissionDeleteConfirm":"Удалить эту специальную комиссию?","specialCommissionCap":"Специальная комиссия на эту дату: по умолчанию и максимум {cap}%. Можно только уменьшить.","specialCommissionSetup":"Специальная комиссия ещё не настроена на сервере."},"ar":{"specialCommission":"عمولة خاصة","specialCommissionNote":"لتاريخ أو فترة، في فرع واحد أو المنظمة كلها. هذه النسبة هي الافتراضية والحد الأقصى؛ يمكن للبائع إدخال أقل، ولا يمكنه إدخال أكثر. قاعدة الفرع تتقدم على قاعدة المنظمة.","specialCommissionScope":"النطاق","specialCommissionScopeRequired":"اختر النطاق.","specialCommissionFrom":"من تاريخ","specialCommissionTo":"إلى تاريخ","specialCommissionPercent":"النسبة الخاصة (الحد الأقصى)","specialCommissionSave":"حفظ العمولة الخاصة","specialCommissionSaved":"تم حفظ العمولة الخاصة.","specialCommissionDeleted":"تم حذف العمولة الخاصة.","specialCommissionNone":"لا توجد عمولة خاصة بعد.","specialCommissionDateRequired":"أدخل فترة صحيحة.","specialCommissionPercentRequired":"أدخل نسبة بين 0 و100.","specialCommissionDeleteConfirm":"حذف هذه العمولة الخاصة؟","specialCommissionCap":"العمولة الخاصة لهذا التاريخ: الافتراضي والحد الأقصى {cap}٪. يمكنك تقليلها فقط.","specialCommissionSetup":"العمولة الخاصة غير مهيأة على الخادم بعد."},"pa":{"specialCommission":"ਖ਼ਾਸ ਕਮਿਸ਼ਨ","specialCommissionNote":"ਇੱਕ ਤਾਰੀਖ਼ ਜਾਂ ਸਮੇਂ ਲਈ, ਇੱਕ ਸ਼ਾਖਾ ਜਾਂ ਪੂਰੀ ਸੰਸਥਾ ਵਿੱਚ। ਇਹ ਫ਼ੀਸਦ ਮੂਲ ਅਤੇ ਵੱਧ ਤੋਂ ਵੱਧ ਹੈ; ਵਿਕਰੇਤਾ ਘੱਟ ਦਰਜ ਕਰ ਸਕਦਾ ਹੈ, ਵੱਧ ਨਹੀਂ। ਸ਼ਾਖਾ ਦਾ ਨਿਯਮ ਸੰਸਥਾ ਦੇ ਨਿਯਮ ਤੋਂ ਉੱਪਰ ਹੈ।","specialCommissionScope":"ਦਾਇਰਾ","specialCommissionScopeRequired":"ਸਕੋਪ ਚੁਣੋ।","specialCommissionFrom":"ਸ਼ੁਰੂ ਤਾਰੀਖ਼","specialCommissionTo":"ਅੰਤ ਤਾਰੀਖ਼","specialCommissionPercent":"ਖ਼ਾਸ ਫ਼ੀਸਦ (ਵੱਧ ਤੋਂ ਵੱਧ)","specialCommissionSave":"ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਸੰਭਾਲੋ","specialCommissionSaved":"ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਸੰਭਾਲਿਆ ਗਿਆ।","specialCommissionDeleted":"ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਮਿਟਾਇਆ ਗਿਆ।","specialCommissionNone":"ਅਜੇ ਕੋਈ ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਨਹੀਂ।","specialCommissionDateRequired":"ਸਹੀ ਤਾਰੀਖ਼ ਦਾਇਰਾ ਦਰਜ ਕਰੋ।","specialCommissionPercentRequired":"0 ਅਤੇ 100 ਵਿਚਕਾਰ ਫ਼ੀਸਦ ਦਰਜ ਕਰੋ।","specialCommissionDeleteConfirm":"ਇਹ ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਮਿਟਾਇਆ ਜਾਵੇ?","specialCommissionCap":"ਇਸ ਤਾਰੀਖ਼ ਲਈ ਖ਼ਾਸ ਕਮਿਸ਼ਨ: ਮੂਲ ਅਤੇ ਵੱਧ ਤੋਂ ਵੱਧ {cap}%। ਤੁਸੀਂ ਸਿਰਫ਼ ਘਟਾ ਸਕਦੇ ਹੋ।","specialCommissionSetup":"ਖ਼ਾਸ ਕਮਿਸ਼ਨ ਅਜੇ ਸਰਵਰ ਉੱਤੇ ਸੈੱਟ ਨਹੀਂ ਹੈ।"},"hi":{"specialCommission":"विशेष कमीशन","specialCommissionNote":"एक तारीख या अवधि के लिए, एक शाखा या पूरे संगठन में। यह प्रतिशत डिफ़ॉल्ट और अधिकतम है; विक्रेता कम दर्ज कर सकता है, अधिक नहीं। शाखा का नियम संगठन के नियम से ऊपर है।","specialCommissionScope":"दायरा","specialCommissionScopeRequired":"दायरा चुनें।","specialCommissionFrom":"शुरू तारीख","specialCommissionTo":"अंत तारीख","specialCommissionPercent":"विशेष प्रतिशत (अधिकतम)","specialCommissionSave":"विशेष कमीशन सहेजें","specialCommissionSaved":"विशेष कमीशन सहेजा गया।","specialCommissionDeleted":"विशेष कमीशन हटाया गया।","specialCommissionNone":"अभी कोई विशेष कमीशन नहीं है।","specialCommissionDateRequired":"सही तारीख अवधि दर्ज करें।","specialCommissionPercentRequired":"0 और 100 के बीच प्रतिशत दर्ज करें।","specialCommissionDeleteConfirm":"यह विशेष कमीशन हटाया जाए?","specialCommissionCap":"इस तारीख के लिए विशेष कमीशन: डिफ़ॉल्ट और अधिकतम {cap}%। आप केवल कम कर सकते हैं।","specialCommissionSetup":"विशेष कमीशन अभी सर्वर पर सेट नहीं है।"},"zh":{"specialCommission":"特殊佣金","specialCommissionNote":"适用于某个日期或日期范围，可用于一个分支或整个组织。此百分比是默认值和最大值；销售人员只能输入更低，不能更高。分支规则优先于组织规则。","specialCommissionScope":"范围","specialCommissionScopeRequired":"请选择范围。","specialCommissionFrom":"开始日期","specialCommissionTo":"结束日期","specialCommissionPercent":"特殊百分比（最大值）","specialCommissionSave":"保存特殊佣金","specialCommissionSaved":"特殊佣金已保存。","specialCommissionDeleted":"特殊佣金已删除。","specialCommissionNone":"尚无特殊佣金。","specialCommissionDateRequired":"请输入有效的日期范围。","specialCommissionPercentRequired":"请输入 0 到 100 之间的百分比。","specialCommissionDeleteConfirm":"删除此特殊佣金？","specialCommissionCap":"此日期的特殊佣金：默认值和最大值 {cap}%。只能降低。","specialCommissionSetup":"服务器尚未设置特殊佣金。"},"it":{"specialCommission":"Commissione speciale","specialCommissionNote":"Per una data o un periodo, in una filiale o in tutta l’organizzazione. Questa percentuale è predefinita e massima; il venditore può inserire meno, mai di più. La regola della filiale prevale su quella dell’organizzazione.","specialCommissionScope":"Ambito","specialCommissionScopeRequired":"Scegli un ambito.","specialCommissionFrom":"Data iniziale","specialCommissionTo":"Data finale","specialCommissionPercent":"Percentuale speciale (massimo)","specialCommissionSave":"Salva commissione speciale","specialCommissionSaved":"Commissione speciale salvata.","specialCommissionDeleted":"Commissione speciale eliminata.","specialCommissionNone":"Nessuna commissione speciale.","specialCommissionDateRequired":"Inserisci un periodo valido.","specialCommissionPercentRequired":"Inserisci una percentuale tra 0 e 100.","specialCommissionDeleteConfirm":"Eliminare questa commissione speciale?","specialCommissionCap":"Commissione speciale per questa data: predefinita e massima {cap}%. Puoi solo ridurla.","specialCommissionSetup":"La commissione speciale non è ancora configurata sul server."},"tl":{"specialCommission":"Espesyal na komisyon","specialCommissionNote":"Para sa isang petsa o panahon, sa isang sangay o buong organisasyon. Ang porsyentong ito ang default at maximum; maaaring mas mababa ang ilagay ng nagbebenta, hindi mas mataas. Nauuna ang patakaran ng sangay kaysa organisasyon.","specialCommissionScope":"Saklaw","specialCommissionScopeRequired":"Pumili ng saklaw.","specialCommissionFrom":"Petsa mula","specialCommissionTo":"Petsa hanggang","specialCommissionPercent":"Espesyal na porsyento (maximum)","specialCommissionSave":"I-save ang espesyal na komisyon","specialCommissionSaved":"Na-save ang espesyal na komisyon.","specialCommissionDeleted":"Natanggal ang espesyal na komisyon.","specialCommissionNone":"Wala pang espesyal na komisyon.","specialCommissionDateRequired":"Maglagay ng wastong panahon.","specialCommissionPercentRequired":"Maglagay ng porsyento mula 0 hanggang 100.","specialCommissionDeleteConfirm":"Tanggalin ang espesyal na komisyong ito?","specialCommissionCap":"Espesyal na komisyon sa petsang ito: default at maximum {cap}%. Maaari mo lamang itong bawasan.","specialCommissionSetup":"Hindi pa naka-set up sa server ang espesyal na komisyon."},"uk":{"specialCommission":"Спеціальна комісія","specialCommissionNote":"На дату або період, в одній філії чи всій організації. Цей відсоток є значенням за замовчуванням і максимумом; продавець може ввести менше, але не більше. Правило філії важливіше за правило організації.","specialCommissionScope":"Область","specialCommissionScopeRequired":"Виберіть область.","specialCommissionFrom":"Дата початку","specialCommissionTo":"Дата закінчення","specialCommissionPercent":"Спеціальний відсоток (максимум)","specialCommissionSave":"Зберегти спеціальну комісію","specialCommissionSaved":"Спеціальну комісію збережено.","specialCommissionDeleted":"Спеціальну комісію видалено.","specialCommissionNone":"Спеціальної комісії ще немає.","specialCommissionDateRequired":"Введіть правильний період.","specialCommissionPercentRequired":"Введіть відсоток від 0 до 100.","specialCommissionDeleteConfirm":"Видалити цю спеціальну комісію?","specialCommissionCap":"Спеціальна комісія на цю дату: за замовчуванням і максимум {cap}%. Можна лише зменшити.","specialCommissionSetup":"Спеціальну комісію ще не налаштовано на сервері."}};
  var PASSWORD_RESET_STR={"en":{"forgotPassword":"Forgot password?","resetPasswordTitle":"Reset password","resetPasswordNote":"Enter your account email. If an account exists, we will email you a password reset link. Check Spam too.","sendResetLink":"Send reset link","resetLinkSent":"If an account exists for {email}, a password reset link has been sent. Check Spam too.","backToSignIn":"Back to sign in","saveNewPassword":"Save new password","passwordResetDone":"Your password has been changed. Sign in with the new password.","passwordKeptDone":"This is your previous password and it is still valid. Sign in with the same password.","recoveryNote":"Choose a new password for your account."},"fr":{"forgotPassword":"Mot de passe oublié ?","resetPasswordTitle":"Réinitialiser le mot de passe","resetPasswordNote":"Entrez le courriel de votre compte. Si un compte existe, nous vous enverrons un lien de réinitialisation. Vérifiez aussi les indésirables.","sendResetLink":"Envoyer le lien","resetLinkSent":"Si un compte existe pour {email}, un lien de réinitialisation a été envoyé. Vérifiez aussi les indésirables.","backToSignIn":"Retour à la connexion","saveNewPassword":"Enregistrer le nouveau mot de passe","passwordResetDone":"Votre mot de passe a été changé. Connectez-vous avec le nouveau mot de passe.","passwordKeptDone":"C’est votre mot de passe précédent et il est toujours valide. Connectez-vous avec le même mot de passe.","recoveryNote":"Choisissez un nouveau mot de passe pour votre compte."},"tr":{"forgotPassword":"Şifremi unuttum?","resetPasswordTitle":"Şifreyi sıfırla","resetPasswordNote":"Hesap e-postanızı girin. Hesap varsa şifre sıfırlama bağlantısını e-postayla göndereceğiz. Spam klasörünü de kontrol edin.","sendResetLink":"Sıfırlama bağlantısı gönder","resetLinkSent":"{email} için bir hesap varsa şifre sıfırlama bağlantısı gönderildi. Spam klasörünü de kontrol edin.","backToSignIn":"Girişe dön","saveNewPassword":"Yeni şifreyi kaydet","passwordResetDone":"Şifreniz değiştirildi. Yeni şifreyle giriş yapın.","passwordKeptDone":"Bu önceki şifrenizdir ve hâlâ geçerlidir. Aynı şifreyle giriş yapın.","recoveryNote":"Hesabınız için yeni bir şifre seçin."},"fa":{"forgotPassword":"رمز را فراموش کرده‌ام؟","resetPasswordTitle":"بازیابی رمز","resetPasswordNote":"ایمیل حسابتان را وارد کنید. اگر حساب وجود داشته باشد، لینک بازیابی رمز ایمیل می‌شود. اسپم را هم چک کنید.","sendResetLink":"ارسال لینک بازیابی","resetLinkSent":"اگر برای {email} حسابی وجود داشته باشد، لینک بازیابی رمز فرستاده شد. اسپم را هم چک کنید.","backToSignIn":"برگشت به ورود","saveNewPassword":"ذخیره رمز تازه","passwordResetDone":"رمز شما عوض شد. با رمز تازه وارد شوید.","passwordKeptDone":"این همان رمز قبلی است و همچنان معتبر است. با همان رمز وارد شوید.","recoveryNote":"برای حسابتان یک رمز تازه انتخاب کنید."},"az":{"forgotPassword":"Şifrəni unutmuşam?","resetPasswordTitle":"Şifrəni bərpa et","resetPasswordNote":"Hesab e-poçtunuzu daxil edin. Hesab varsa, şifrə bərpa keçidini e-poçtla göndərəcəyik. Spamı da yoxlayın.","sendResetLink":"Bərpa keçidi göndər","resetLinkSent":"{email} üçün hesab varsa, şifrə bərpa keçidi göndərildi. Spamı da yoxlayın.","backToSignIn":"Girişə qayıt","saveNewPassword":"Yeni şifrəni saxla","passwordResetDone":"Şifrəniz dəyişdirildi. Yeni şifrə ilə daxil olun.","passwordKeptDone":"Bu əvvəlki şifrənizdir və hələ də keçərlidir. Eyni şifrə ilə daxil olun.","recoveryNote":"Hesabınız üçün yeni şifrə seçin."},"es":{"forgotPassword":"¿Olvidaste tu contraseña?","resetPasswordTitle":"Restablecer contraseña","resetPasswordNote":"Introduce el correo de tu cuenta. Si existe una cuenta, te enviaremos un enlace para restablecer la contraseña. Revisa también Spam.","sendResetLink":"Enviar enlace","resetLinkSent":"Si existe una cuenta para {email}, se envió un enlace para restablecer la contraseña. Revisa también Spam.","backToSignIn":"Volver a iniciar sesión","saveNewPassword":"Guardar nueva contraseña","passwordResetDone":"Tu contraseña se cambió. Inicia sesión con la nueva contraseña.","passwordKeptDone":"Esta es tu contraseña anterior y sigue siendo válida. Inicia sesión con la misma contraseña.","recoveryNote":"Elige una nueva contraseña para tu cuenta."},"ru":{"forgotPassword":"Забыли пароль?","resetPasswordTitle":"Сброс пароля","resetPasswordNote":"Введите адрес электронной почты аккаунта. Если аккаунт существует, мы отправим ссылку для сброса пароля. Проверьте также папку «Спам».","sendResetLink":"Отправить ссылку","resetLinkSent":"Если аккаунт для {email} существует, ссылка для сброса пароля отправлена. Проверьте также папку «Спам».","backToSignIn":"Вернуться ко входу","saveNewPassword":"Сохранить новый пароль","passwordResetDone":"Ваш пароль изменён. Войдите с новым паролем.","passwordKeptDone":"Это ваш прежний пароль, и он по-прежнему действует. Войдите с тем же паролем.","recoveryNote":"Выберите новый пароль для аккаунта."},"ar":{"forgotPassword":"نسيت كلمة المرور؟","resetPasswordTitle":"استعادة كلمة المرور","resetPasswordNote":"أدخل بريد حسابك الإلكتروني. إذا كان الحساب موجودًا، سنرسل إليك رابط استعادة كلمة المرور. تحقق من البريد غير المرغوب فيه أيضًا.","sendResetLink":"إرسال رابط الاستعادة","resetLinkSent":"إذا كان هناك حساب لـ {email}، فقد أُرسل رابط استعادة كلمة المرور. تحقق من البريد غير المرغوب فيه أيضًا.","backToSignIn":"العودة إلى تسجيل الدخول","saveNewPassword":"حفظ كلمة المرور الجديدة","passwordResetDone":"تم تغيير كلمة المرور. سجل الدخول بكلمة المرور الجديدة.","passwordKeptDone":"هذه كلمة مرورك السابقة وما زالت صالحة. سجل الدخول بكلمة المرور نفسها.","recoveryNote":"اختر كلمة مرور جديدة لحسابك."},"pa":{"forgotPassword":"ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?","resetPasswordTitle":"ਪਾਸਵਰਡ ਰੀਸੈੱਟ ਕਰੋ","resetPasswordNote":"ਆਪਣੇ ਖਾਤੇ ਦੀ ਈਮੇਲ ਦਰਜ ਕਰੋ। ਜੇ ਖਾਤਾ ਮੌਜੂਦ ਹੈ, ਤਾਂ ਅਸੀਂ ਪਾਸਵਰਡ ਰੀਸੈੱਟ ਲਿੰਕ ਈਮੇਲ ਕਰਾਂਗੇ। ਸਪੈਮ ਵੀ ਜਾਂਚੋ।","sendResetLink":"ਰੀਸੈੱਟ ਲਿੰਕ ਭੇਜੋ","resetLinkSent":"ਜੇ {email} ਲਈ ਖਾਤਾ ਮੌਜੂਦ ਹੈ, ਤਾਂ ਪਾਸਵਰਡ ਰੀਸੈੱਟ ਲਿੰਕ ਭੇਜਿਆ ਗਿਆ ਹੈ। ਸਪੈਮ ਵੀ ਜਾਂਚੋ।","backToSignIn":"ਸਾਈਨ ਇਨ ਵੱਲ ਵਾਪਸ","saveNewPassword":"ਨਵਾਂ ਪਾਸਵਰਡ ਸੰਭਾਲੋ","passwordResetDone":"ਤੁਹਾਡਾ ਪਾਸਵਰਡ ਬਦਲ ਗਿਆ ਹੈ। ਨਵੇਂ ਪਾਸਵਰਡ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ।","passwordKeptDone":"ਇਹ ਤੁਹਾਡਾ ਪੁਰਾਣਾ ਪਾਸਵਰਡ ਹੈ ਅਤੇ ਅਜੇ ਵੀ ਵੈਧ ਹੈ। ਉਸੇ ਪਾਸਵਰਡ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ।","recoveryNote":"ਆਪਣੇ ਖਾਤੇ ਲਈ ਨਵਾਂ ਪਾਸਵਰਡ ਚੁਣੋ।"},"hi":{"forgotPassword":"पासवर्ड भूल गए?","resetPasswordTitle":"पासवर्ड रीसेट करें","resetPasswordNote":"अपने खाते का ईमेल डालें। यदि खाता मौजूद है, तो हम पासवर्ड रीसेट लिंक ईमेल करेंगे। स्पैम भी जांचें।","sendResetLink":"रीसेट लिंक भेजें","resetLinkSent":"यदि {email} के लिए खाता मौजूद है, तो पासवर्ड रीसेट लिंक भेज दिया गया है। स्पैम भी जांचें।","backToSignIn":"साइन इन पर वापस जाएं","saveNewPassword":"नया पासवर्ड सहेजें","passwordResetDone":"आपका पासवर्ड बदल दिया गया है। नए पासवर्ड से साइन इन करें।","passwordKeptDone":"यह आपका पिछला पासवर्ड है और अभी भी मान्य है। उसी पासवर्ड से साइन इन करें।","recoveryNote":"अपने खाते के लिए नया पासवर्ड चुनें।"},"zh":{"forgotPassword":"忘记密码？","resetPasswordTitle":"重置密码","resetPasswordNote":"请输入账户邮箱。如果账户存在，我们会通过电子邮件发送密码重置链接。也请检查垃圾邮件。","sendResetLink":"发送重置链接","resetLinkSent":"如果 {email} 存在账户，密码重置链接已发送。也请检查垃圾邮件。","backToSignIn":"返回登录","saveNewPassword":"保存新密码","passwordResetDone":"密码已更改。请使用新密码登录。","passwordKeptDone":"这是您之前的密码，仍然有效。请使用同一密码登录。","recoveryNote":"为您的账户选择一个新密码。"},"it":{"forgotPassword":"Password dimenticata?","resetPasswordTitle":"Reimposta password","resetPasswordNote":"Inserisci l’email del tuo account. Se esiste un account, ti invieremo un link per reimpostare la password. Controlla anche lo Spam.","sendResetLink":"Invia link di reimpostazione","resetLinkSent":"Se esiste un account per {email}, è stato inviato un link per reimpostare la password. Controlla anche lo Spam.","backToSignIn":"Torna all’accesso","saveNewPassword":"Salva nuova password","passwordResetDone":"La password è stata cambiata. Accedi con la nuova password.","passwordKeptDone":"Questa è la tua password precedente ed è ancora valida. Accedi con la stessa password.","recoveryNote":"Scegli una nuova password per il tuo account."},"tl":{"forgotPassword":"Nakalimutan ang password?","resetPasswordTitle":"I-reset ang password","resetPasswordNote":"Ilagay ang email ng iyong account. Kung may account, magpapadala kami ng password reset link sa email. Tingnan din ang Spam.","sendResetLink":"Ipadala ang reset link","resetLinkSent":"Kung may account para sa {email}, naipadala ang password reset link. Tingnan din ang Spam.","backToSignIn":"Bumalik sa sign in","saveNewPassword":"I-save ang bagong password","passwordResetDone":"Napalitan na ang iyong password. Mag-sign in gamit ang bagong password.","passwordKeptDone":"Ito ang dati mong password at balido pa rin ito. Mag-sign in gamit ang parehong password.","recoveryNote":"Pumili ng bagong password para sa iyong account."},"uk":{"forgotPassword":"Забули пароль?","resetPasswordTitle":"Скидання пароля","resetPasswordNote":"Введіть електронну пошту облікового запису. Якщо обліковий запис існує, ми надішлемо посилання для скидання пароля. Перевірте також папку «Спам».","sendResetLink":"Надіслати посилання","resetLinkSent":"Якщо обліковий запис для {email} існує, посилання для скидання пароля надіслано. Перевірте також папку «Спам».","backToSignIn":"Повернутися до входу","saveNewPassword":"Зберегти новий пароль","passwordResetDone":"Ваш пароль змінено. Увійдіть із новим паролем.","passwordKeptDone":"Це ваш попередній пароль, і він досі дійсний. Увійдіть із тим самим паролем.","recoveryNote":"Виберіть новий пароль для облікового запису."}};
  var MAP_PICKER_STR={"en":{"chooseOnMap":"Select on map","mapTitle":"Select location on map","mapSearchPlaceholder":"Search address or place","mapSearch":"Search","mapClose":"Close","mapCancel":"Cancel","mapSave":"Save location","mapHint":"Drag the map so the fixed marker is on the point you want.","mapCurrentFailed":"Your current location could not be read. Search or tap the map instead.","mapCurrentLocation":"Current location","mapLocating":"Locating…","mapSearchFailed":"Search failed. You can still tap the map.","mapNoResults":"No place was found. You can still tap the map.","mapReverseFailed":"Coordinates were filled, but the address could not be found.","mapFailed":"The map could not load. Search still works, and you can save the shown point.","mapRadius":"Allowed radius: {radius} m","mapRadiusInvalid":"The allowed radius is not set or is invalid, so no circle is shown.","mapSearching":"Searching…","showOnMap":"Show on map","branchMapNoCoords":"This department has no saved map location yet.","branchMapViewHint":"Drag or zoom the map to look around. This view does not change the department.","mapPasteGoogle":"Paste map address or link","mapPasteInvalid":"That link or address could not be read. In Google Maps use Share > Copy link, or copy the place name/address, then paste it here.","mapPasteShortFailed":"That short Google link could not be opened here. Use Share > Copy link again, or copy the place name/address and paste it here.","mapPasteHint":"In Google Maps: Share > Copy link, or copy the place name/address. Paste it here; you do not need to copy coordinates.","mapGoogleWebHint":"View the place and address here. Close this window, then paste the address or link, or search the address in the map picker. The selected point does not return automatically.","mapUseAddress":"Use this address","mapGoogleSearchPlaceholder":"Address, place, postal code or link","mapGoogleUseNotFound":"Google shows this place, but its exact point could not be read here. Tap Open in Maps, then Share > Copy link, return here and paste the link.","mapPastePostalApprox":"Only the postal-code area was found. Check the exact point on the map.","mapPasteClipboardDenied":"Clipboard access was not allowed. Tap the search box and paste manually."},"fa":{"chooseOnMap":"انتخاب از روی نقشه","mapTitle":"انتخاب موقعیت از روی نقشه","mapSearchPlaceholder":"جست‌وجوی آدرس یا مکان","mapSearch":"جست‌وجو","mapClose":"بستن","mapCancel":"لغو","mapSave":"ذخیره موقعیت","mapHint":"نقشه را بکشید تا نشانگر ثابت روی نقطه موردنظر قرار بگیرد.","mapCurrentFailed":"موقعیت فعلی شما خوانده نشد. جست‌وجو کنید یا روی نقشه بزنید.","mapCurrentLocation":"مکان فعلی","mapLocating":"در حال پیدا کردن مکان…","mapSearchFailed":"جست‌وجو انجام نشد. هنوز می‌توانید روی نقشه بزنید.","mapNoResults":"مکانی پیدا نشد. هنوز می‌توانید روی نقشه بزنید.","mapReverseFailed":"طول و عرض جغرافیایی پر شد، ولی آدرس پیدا نشد.","mapFailed":"نقشه بارگذاری نشد. جست‌وجو کار می‌کند و می‌توانید نقطه نشان‌داده‌شده را ذخیره کنید.","mapRadius":"شعاع محدوده: {radius} متر","mapRadiusInvalid":"شعاع محدوده تنظیم نشده یا معتبر نیست؛ دایره نشان داده نمی‌شود.","mapSearching":"در حال جستجو…","showOnMap":"نمایش روی نقشه","branchMapNoCoords":"برای این بخش هنوز موقعیت روی نقشه ذخیره نشده است.","branchMapViewHint":"نقشه را بکشید یا بزرگ کنید. این نمایش بخش را تغییر نمی‌دهد.","mapPasteGoogle":"چسباندن آدرس یا لینک نقشه","mapPasteInvalid":"این لینک یا آدرس خوانده نشد. در گوگل‌مپ از اشتراک‌گذاری > کپی لینک استفاده کنید یا نام و آدرس مکان را کپی کنید و اینجا بچسبانید.","mapPasteShortFailed":"این لینک کوتاه گوگل اینجا باز نشد. دوباره اشتراک‌گذاری > کپی لینک را بزنید یا نام و آدرس مکان را کپی کنید و اینجا بچسبانید.","mapPasteHint":"در گوگل‌مپ: اشتراک‌گذاری > کپی لینک، یا نام و آدرس مکان را کپی کنید و اینجا بچسبانید؛ نیازی به کپی مختصات نیست.","mapGoogleWebHint":"مکان و آدرس را اینجا ببینید. این پنجره را ببندید، بعد آدرس یا لینک را بچسبانید یا آدرس را در جستجوی نقشه برنامه پیدا کنید. نقطه انتخاب‌شده خودکار برنمی‌گردد.","mapUseAddress":"استفاده از این آدرس","mapGoogleSearchPlaceholder":"آدرس، مکان، کد پستی یا لینک","mapGoogleUseNotFound":"گوگل این مکان را نشان می‌دهد، ولی نقطه دقیقش اینجا خوانده نشد. Open in Maps را بزنید، بعد Share > Copy link، برگردید و لینک را اینجا بچسبانید.","mapPastePostalApprox":"فقط محدوده کد پستی پیدا شد. نقطه دقیق را روی نقشه بررسی کنید.","mapPasteClipboardDenied":"دسترسی به حافظه موقت داده نشد. روی کادر جستجو بزنید و دستی بچسبانید."},"tr":{"chooseOnMap":"Haritadan seç","mapTitle":"Haritada konum seç","mapSearchPlaceholder":"Adres veya yer ara","mapSearch":"Ara","mapClose":"Kapat","mapCancel":"İptal","mapSave":"Konumu kaydet","mapHint":"Sabit işaret istediğiniz noktaya gelene kadar haritayı sürükleyin.","mapCurrentFailed":"Mevcut konumunuz okunamadı. Arama yapın veya haritaya dokunun.","mapCurrentLocation":"Mevcut konum","mapLocating":"Konum bulunuyor…","mapSearchFailed":"Arama başarısız oldu. Yine de haritaya dokunabilirsiniz.","mapNoResults":"Yer bulunamadı. Yine de haritaya dokunabilirsiniz.","mapReverseFailed":"Koordinatlar dolduruldu, ancak adres bulunamadı.","mapFailed":"Harita yüklenemedi. Arama çalışır ve gösterilen noktayı kaydedebilirsiniz.","mapRadius":"İzin verilen yarıçap: {radius} m","mapRadiusInvalid":"İzin verilen yarıçap ayarlı değil veya geçersiz; bu yüzden daire gösterilmiyor.","mapSearching":"Aranıyor…","showOnMap":"Haritada göster","branchMapNoCoords":"Bu bölüm için henüz harita konumu kaydedilmedi.","branchMapViewHint":"Etrafı görmek için haritayı sürükleyin veya yakınlaştırın. Bu görünüm bölümü değiştirmez.","mapPasteGoogle":"Harita adresini veya bağlantısını yapıştır","mapPasteInvalid":"Bu bağlantı veya adres okunamadı. Google Haritalar’da Paylaş > Bağlantıyı kopyala kullanın veya yerin adını/adresini kopyalayıp buraya yapıştırın.","mapPasteShortFailed":"Bu kısa Google bağlantısı burada açılamadı. Yine Paylaş > Bağlantıyı kopyala kullanın veya yerin adını/adresini kopyalayıp buraya yapıştırın.","mapPasteHint":"Google Haritalar’da: Paylaş > Bağlantıyı kopyala veya yerin adını/adresini kopyalayın. Buraya yapıştırın; koordinat kopyalamanız gerekmez.","mapGoogleWebHint":"Yeri ve adresi burada görün. Bu pencereyi kapatın, sonra adresi veya bağlantıyı yapıştırın ya da adresi harita aramasında arayın. Seçilen nokta otomatik olarak dönmez.","mapUseAddress":"Bu adresi kullan","mapGoogleSearchPlaceholder":"Adres, yer, posta kodu veya bağlantı","mapGoogleUseNotFound":"Google bu yeri gösteriyor ancak tam noktası burada okunamadı. Open in Maps, ardından Share > Copy link seçin, geri dönüp bağlantıyı buraya yapıştırın.","mapPastePostalApprox":"Yalnızca posta kodu alanı bulundu. Haritadaki tam noktayı kontrol edin.","mapPasteClipboardDenied":"Pano erişimine izin verilmedi. Arama kutusuna dokunun ve elle yapıştırın."},"fr":{"chooseOnMap":"Choisir sur la carte","mapTitle":"Choisir le lieu sur la carte","mapSearchPlaceholder":"Rechercher une adresse ou un lieu","mapSearch":"Rechercher","mapClose":"Fermer","mapCancel":"Annuler","mapSave":"Enregistrer le lieu","mapHint":"Faites glisser la carte pour placer le repère fixe sur le point voulu.","mapCurrentFailed":"Votre position actuelle est introuvable. Recherchez ou touchez la carte.","mapCurrentLocation":"Position actuelle","mapLocating":"Localisation…","mapSearchFailed":"La recherche a échoué. Vous pouvez toujours toucher la carte.","mapNoResults":"Aucun lieu trouvé. Vous pouvez toujours toucher la carte.","mapReverseFailed":"Les coordonnées sont remplies, mais l’adresse est introuvable.","mapFailed":"La carte n’a pas pu se charger. La recherche fonctionne et vous pouvez enregistrer le point affiché.","mapRadius":"Rayon autorisé : {radius} m","mapRadiusInvalid":"Le rayon autorisé n’est pas défini ou est invalide ; aucun cercle n’est affiché.","mapSearching":"Recherche…","showOnMap":"Afficher sur la carte","branchMapNoCoords":"Aucun emplacement cartographique n’est encore enregistré pour ce département.","branchMapViewHint":"Faites glisser ou zoomez la carte pour regarder autour. Cette vue ne modifie pas le département.","mapPasteGoogle":"Coller l’adresse ou le lien de carte","mapPasteInvalid":"Ce lien ou cette adresse n’a pas pu être lu. Dans Google Maps, utilisez Partager > Copier le lien, ou copiez le nom/l’adresse du lieu puis collez-le ici.","mapPasteShortFailed":"Ce lien Google court n’a pas pu être ouvert ici. Utilisez encore Partager > Copier le lien, ou copiez le nom/l’adresse du lieu et collez-le ici.","mapPasteHint":"Dans Google Maps : Partager > Copier le lien, ou copiez le nom/l’adresse du lieu. Collez-le ici ; inutile de copier les coordonnées.","mapGoogleWebHint":"Voyez le lieu et l’adresse ici. Fermez cette fenêtre, puis collez l’adresse ou le lien, ou recherchez l’adresse dans le sélecteur de carte. Le point choisi ne revient pas automatiquement.","mapUseAddress":"Utiliser cette adresse","mapGoogleSearchPlaceholder":"Adresse, lieu, code postal ou lien","mapGoogleUseNotFound":"Google montre ce lieu, mais son point exact n’a pas pu être lu ici. Touchez Open in Maps, puis Share > Copy link, revenez et collez le lien.","mapPastePostalApprox":"Seule la zone du code postal a été trouvée. Vérifiez le point exact sur la carte.","mapPasteClipboardDenied":"L’accès au presse-papiers n’a pas été autorisé. Touchez le champ de recherche et collez manuellement."},"az":{"chooseOnMap":"Xəritədən seç","mapTitle":"Xəritədə yer seç","mapSearchPlaceholder":"Ünvan və ya yer axtar","mapSearch":"Axtar","mapClose":"Bağla","mapCancel":"Ləğv et","mapSave":"Yeri saxla","mapHint":"Sabit işarə istədiyiniz nöqtəyə gələnə qədər xəritəni sürükləyin.","mapCurrentFailed":"Cari yeriniz oxuna bilmədi. Axtarın və ya xəritəyə toxunun.","mapCurrentLocation":"Cari yer","mapLocating":"Yer tapılır…","mapSearchFailed":"Axtarış alınmadı. Yenə xəritəyə toxuna bilərsiniz.","mapNoResults":"Yer tapılmadı. Yenə xəritəyə toxuna bilərsiniz.","mapReverseFailed":"Koordinatlar dolduruldu, amma ünvan tapılmadı.","mapFailed":"Xəritə yüklənmədi. Axtarış işləyir və göstərilən nöqtəni saxlaya bilərsiniz.","mapRadius":"İcazə verilən radius: {radius} m","mapRadiusInvalid":"İcazə verilən radius təyin edilməyib və ya etibarsızdır; dairə göstərilmir.","mapSearching":"Axtarılır…","showOnMap":"Xəritədə göstər","branchMapNoCoords":"Bu şöbə üçün hələ xəritə yeri saxlanmayıb.","branchMapViewHint":"Ətrafa baxmaq üçün xəritəni sürükləyin və ya böyüdün. Bu görünüş şöbəni dəyişmir.","mapPasteGoogle":"Xəritə ünvanını və ya keçidini yapışdır","mapPasteInvalid":"Bu keçid və ya ünvan oxuna bilmədi. Google Xəritələrdə Paylaş > Keçidi köçür istifadə edin və ya yerin adını/ünvanını köçürüb bura yapışdırın.","mapPasteShortFailed":"Bu qısa Google keçidi burada açıla bilmədi. Yenə Paylaş > Keçidi köçür istifadə edin və ya yerin adını/ünvanını köçürüb bura yapışdırın.","mapPasteHint":"Google Xəritələrdə: Paylaş > Keçidi köçür və ya yerin adını/ünvanını köçürün. Bura yapışdırın; koordinatları köçürmək lazım deyil.","mapGoogleWebHint":"Yeri və ünvanı burada görün. Bu pəncərəni bağlayın, sonra ünvanı və ya keçidi yapışdırın ya da ünvanı xəritə axtarışında axtarın. Seçilən nöqtə avtomatik qayıtmır.","mapUseAddress":"Bu ünvandan istifadə et","mapGoogleSearchPlaceholder":"Ünvan, yer, poçt kodu və ya keçid","mapGoogleUseNotFound":"Google bu yeri göstərir, lakin dəqiq nöqtəsi burada oxunmadı. Open in Maps, sonra Share > Copy link seçin, qayıdıb keçidi bura yapışdırın.","mapPastePostalApprox":"Yalnız poçt kodu ərazisi tapıldı. Xəritədə dəqiq nöqtəni yoxlayın.","mapPasteClipboardDenied":"Mübadilə buferinə girişə icazə verilmədi. Axtarış qutusuna toxunun və əl ilə yapışdırın."},"es":{"chooseOnMap":"Elegir en el mapa","mapTitle":"Elegir la ubicación en el mapa","mapSearchPlaceholder":"Buscar dirección o lugar","mapSearch":"Buscar","mapClose":"Cerrar","mapCancel":"Cancelar","mapSave":"Guardar ubicación","mapHint":"Arrastra el mapa hasta que el marcador fijo quede en el punto que quieres.","mapCurrentFailed":"No se pudo leer tu ubicación actual. Busca o toca el mapa.","mapCurrentLocation":"Ubicación actual","mapLocating":"Buscando ubicación…","mapSearchFailed":"La búsqueda falló. Aun así puedes tocar el mapa.","mapNoResults":"No se encontró ningún lugar. Aun así puedes tocar el mapa.","mapReverseFailed":"Se completaron las coordenadas, pero no se encontró la dirección.","mapFailed":"El mapa no pudo cargarse. La búsqueda funciona y puedes guardar el punto mostrado.","mapRadius":"Radio permitido: {radius} m","mapRadiusInvalid":"El radio permitido no está definido o no es válido; no se muestra ningún círculo.","mapSearching":"Buscando…","showOnMap":"Mostrar en el mapa","branchMapNoCoords":"Aún no se ha guardado una ubicación en el mapa para este departamento.","branchMapViewHint":"Arrastra o amplía el mapa para mirar alrededor. Esta vista no cambia el departamento.","mapPasteGoogle":"Pegar dirección o enlace del mapa","mapPasteInvalid":"No se pudo leer ese enlace o dirección. En Google Maps usa Compartir > Copiar enlace, o copia el nombre/dirección del lugar y pégalo aquí.","mapPasteShortFailed":"Ese enlace corto de Google no se pudo abrir aquí. Usa otra vez Compartir > Copiar enlace, o copia el nombre/dirección del lugar y pégalo aquí.","mapPasteHint":"En Google Maps: Compartir > Copiar enlace, o copia el nombre/dirección del lugar. Pégalo aquí; no necesitas copiar coordenadas.","mapGoogleWebHint":"Consulta aquí el lugar y la dirección. Cierra esta ventana y luego pega la dirección o el enlace, o busca la dirección en el selector de mapa. El punto elegido no vuelve automáticamente.","mapUseAddress":"Usar esta dirección","mapGoogleSearchPlaceholder":"Dirección, lugar, código postal o enlace","mapGoogleUseNotFound":"Google muestra este lugar, pero su punto exacto no se pudo leer aquí. Toca Open in Maps, luego Share > Copy link, vuelve y pega el enlace.","mapPastePostalApprox":"Solo se encontró la zona del código postal. Revisa el punto exacto en el mapa.","mapPasteClipboardDenied":"No se permitió el acceso al portapapeles. Toca el cuadro de búsqueda y pega manualmente."},"ru":{"chooseOnMap":"Выбрать на карте","mapTitle":"Выбрать место на карте","mapSearchPlaceholder":"Найти адрес или место","mapSearch":"Найти","mapClose":"Закрыть","mapCancel":"Отмена","mapSave":"Сохранить место","mapHint":"Перетаскивайте карту, пока неподвижная метка не окажется в нужной точке.","mapCurrentFailed":"Не удалось определить ваше текущее место. Найдите адрес или коснитесь карты.","mapCurrentLocation":"Текущее место","mapLocating":"Определение места…","mapSearchFailed":"Поиск не удался. Вы всё равно можете коснуться карты.","mapNoResults":"Место не найдено. Вы всё равно можете коснуться карты.","mapReverseFailed":"Координаты заполнены, но адрес не найден.","mapFailed":"Карта не загрузилась. Поиск работает, и показанную точку можно сохранить.","mapRadius":"Допустимый радиус: {radius} м","mapRadiusInvalid":"Допустимый радиус не задан или неверен, поэтому круг не показан.","mapSearching":"Поиск…","showOnMap":"Показать на карте","branchMapNoCoords":"Для этого отдела ещё не сохранено место на карте.","branchMapViewHint":"Перетаскивайте или масштабируйте карту. Этот просмотр не изменяет отдел.","mapPasteGoogle":"Вставить адрес или ссылку карты","mapPasteInvalid":"Эту ссылку или адрес не удалось прочитать. В Google Картах используйте Поделиться > Копировать ссылку или скопируйте название/адрес места и вставьте сюда.","mapPasteShortFailed":"Эту короткую ссылку Google не удалось открыть здесь. Снова используйте Поделиться > Копировать ссылку или скопируйте название/адрес места и вставьте сюда.","mapPasteHint":"В Google Картах: Поделиться > Копировать ссылку или скопируйте название/адрес места. Вставьте сюда; координаты копировать не нужно.","mapGoogleWebHint":"Посмотрите место и адрес здесь. Закройте это окно, затем вставьте адрес или ссылку либо найдите адрес в поиске карты. Выбранная точка не возвращается автоматически.","mapUseAddress":"Использовать этот адрес","mapGoogleSearchPlaceholder":"Адрес, место, почтовый индекс или ссылка","mapGoogleUseNotFound":"Google показывает это место, но его точную точку здесь прочитать не удалось. Нажмите Open in Maps, затем Share > Copy link, вернитесь и вставьте ссылку.","mapPastePostalApprox":"Найдена только область почтового индекса. Проверьте точную точку на карте.","mapPasteClipboardDenied":"Доступ к буферу обмена не разрешён. Коснитесь поля поиска и вставьте вручную."},"ar":{"chooseOnMap":"الاختيار من الخريطة","mapTitle":"اختيار الموقع من الخريطة","mapSearchPlaceholder":"البحث عن عنوان أو مكان","mapSearch":"بحث","mapClose":"إغلاق","mapCancel":"إلغاء","mapSave":"حفظ الموقع","mapHint":"اسحب الخريطة حتى تصبح العلامة الثابتة على النقطة المطلوبة.","mapCurrentFailed":"تعذّرت قراءة موقعك الحالي. ابحث أو اضغط على الخريطة.","mapCurrentLocation":"الموقع الحالي","mapLocating":"جارٍ تحديد الموقع…","mapSearchFailed":"فشل البحث. ما زال بإمكانك الضغط على الخريطة.","mapNoResults":"لم يتم العثور على مكان. ما زال بإمكانك الضغط على الخريطة.","mapReverseFailed":"تم ملء الإحداثيات، لكن لم يتم العثور على العنوان.","mapFailed":"تعذّر تحميل الخريطة. البحث يعمل ويمكنك حفظ النقطة المعروضة.","mapRadius":"نصف قطر النطاق المسموح: {radius} م","mapRadiusInvalid":"نصف قطر النطاق المسموح غير مضبوط أو غير صالح؛ لا تظهر دائرة.","mapSearching":"جارٍ البحث…","showOnMap":"العرض على الخريطة","branchMapNoCoords":"لم يتم حفظ موقع على الخريطة لهذا القسم بعد.","branchMapViewHint":"اسحب الخريطة أو كبّرها للنظر حولك. هذا العرض لا يغيّر القسم.","mapPasteGoogle":"لصق عنوان أو رابط الخريطة","mapPasteInvalid":"تعذّرت قراءة هذا الرابط أو العنوان. في خرائط Google استخدم مشاركة > نسخ الرابط، أو انسخ اسم/عنوان المكان والصقه هنا.","mapPasteShortFailed":"تعذّر فتح رابط Google القصير هنا. استخدم مرة أخرى مشاركة > نسخ الرابط، أو انسخ اسم/عنوان المكان والصقه هنا.","mapPasteHint":"في خرائط Google: مشاركة > نسخ الرابط، أو انسخ اسم/عنوان المكان. الصقه هنا؛ لا تحتاج إلى نسخ الإحداثيات.","mapGoogleWebHint":"شاهد المكان والعنوان هنا. أغلق هذه النافذة، ثم الصق العنوان أو الرابط أو ابحث عن العنوان في منتقي الخريطة. النقطة المختارة لا تعود تلقائيًا.","mapUseAddress":"استخدام هذا العنوان","mapGoogleSearchPlaceholder":"العنوان أو المكان أو الرمز البريدي أو الرابط","mapGoogleUseNotFound":"يُظهر Google هذا المكان، لكن تعذّرت قراءة نقطته الدقيقة هنا. اضغط Open in Maps ثم Share > Copy link، وارجع والصق الرابط.","mapPastePostalApprox":"تم العثور على منطقة الرمز البريدي فقط. تحقق من النقطة الدقيقة على الخريطة.","mapPasteClipboardDenied":"لم يُسمح بالوصول إلى الحافظة. اضغط على مربع البحث والصق يدويًا."},"pa":{"chooseOnMap":"ਨਕਸ਼ੇ ਤੋਂ ਚੁਣੋ","mapTitle":"ਨਕਸ਼ੇ ਉੱਤੇ ਥਾਂ ਚੁਣੋ","mapSearchPlaceholder":"ਪਤਾ ਜਾਂ ਥਾਂ ਲੱਭੋ","mapSearch":"ਲੱਭੋ","mapClose":"ਬੰਦ ਕਰੋ","mapCancel":"ਰੱਦ ਕਰੋ","mapSave":"ਥਾਂ ਸੰਭਾਲੋ","mapHint":"ਨਕਸ਼ਾ ਖਿੱਚੋ ਜਦੋਂ ਤੱਕ ਸਥਿਰ ਨਿਸ਼ਾਨ ਲੋੜੀਂਦੇ ਬਿੰਦੂ ਉੱਤੇ ਨਾ ਆ ਜਾਵੇ।","mapCurrentFailed":"ਤੁਹਾਡੀ ਮੌਜੂਦਾ ਥਾਂ ਨਹੀਂ ਪੜ੍ਹੀ ਗਈ। ਲੱਭੋ ਜਾਂ ਨਕਸ਼ੇ ਨੂੰ ਛੂਹੋ।","mapCurrentLocation":"ਮੌਜੂਦਾ ਥਾਂ","mapLocating":"ਥਾਂ ਲੱਭੀ ਜਾ ਰਹੀ ਹੈ…","mapSearchFailed":"ਖੋਜ ਅਸਫਲ ਰਹੀ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਨਕਸ਼ੇ ਨੂੰ ਛੂਹ ਸਕਦੇ ਹੋ।","mapNoResults":"ਕੋਈ ਥਾਂ ਨਹੀਂ ਮਿਲੀ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਨਕਸ਼ੇ ਨੂੰ ਛੂਹ ਸਕਦੇ ਹੋ।","mapReverseFailed":"ਕੋਆਰਡੀਨੇਟ ਭਰ ਗਏ, ਪਰ ਪਤਾ ਨਹੀਂ ਮਿਲਿਆ।","mapFailed":"ਨਕਸ਼ਾ ਲੋਡ ਨਹੀਂ ਹੋਇਆ। ਖੋਜ ਕੰਮ ਕਰਦੀ ਹੈ ਅਤੇ ਦਿਖਾਇਆ ਬਿੰਦੂ ਸੰਭਾਲਿਆ ਜਾ ਸਕਦਾ ਹੈ।","mapRadius":"ਮਨਜ਼ੂਰ ਘੇਰਾ: {radius} ਮੀਟਰ","mapRadiusInvalid":"ਮਨਜ਼ੂਰ ਘੇਰਾ ਤੈਅ ਨਹੀਂ ਹੈ ਜਾਂ ਸਹੀ ਨਹੀਂ ਹੈ; ਕੋਈ ਘੇਰਾ ਨਹੀਂ ਦਿਖਾਇਆ ਗਿਆ।","mapSearching":"ਖੋਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…","showOnMap":"ਨਕਸ਼ੇ ਉੱਤੇ ਦਿਖਾਓ","branchMapNoCoords":"ਇਸ ਵਿਭਾਗ ਲਈ ਅਜੇ ਨਕਸ਼ੇ ਦੀ ਥਾਂ ਸੰਭਾਲੀ ਨਹੀਂ ਗਈ।","branchMapViewHint":"ਆਲੇ-ਦੁਆਲੇ ਵੇਖਣ ਲਈ ਨਕਸ਼ਾ ਖਿੱਚੋ ਜਾਂ ਵੱਡਾ ਕਰੋ। ਇਹ ਦ੍ਰਿਸ਼ ਵਿਭਾਗ ਨੂੰ ਨਹੀਂ ਬਦਲਦਾ।","mapPasteGoogle":"ਨਕਸ਼ੇ ਦਾ ਪਤਾ ਜਾਂ ਲਿੰਕ ਪੇਸਟ ਕਰੋ","mapPasteInvalid":"ਇਹ ਲਿੰਕ ਜਾਂ ਪਤਾ ਨਹੀਂ ਪੜ੍ਹਿਆ ਗਿਆ। Google Maps ਵਿੱਚ ਸਾਂਝਾ ਕਰੋ > ਲਿੰਕ ਕਾਪੀ ਕਰੋ ਵਰਤੋ, ਜਾਂ ਥਾਂ ਦਾ ਨਾਮ/ਪਤਾ ਕਾਪੀ ਕਰਕੇ ਇੱਥੇ ਪੇਸਟ ਕਰੋ।","mapPasteShortFailed":"ਇਹ ਛੋਟਾ Google ਲਿੰਕ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਫਿਰ ਸਾਂਝਾ ਕਰੋ > ਲਿੰਕ ਕਾਪੀ ਕਰੋ ਵਰਤੋ, ਜਾਂ ਥਾਂ ਦਾ ਨਾਮ/ਪਤਾ ਕਾਪੀ ਕਰਕੇ ਇੱਥੇ ਪੇਸਟ ਕਰੋ।","mapPasteHint":"Google Maps ਵਿੱਚ: ਸਾਂਝਾ ਕਰੋ > ਲਿੰਕ ਕਾਪੀ ਕਰੋ, ਜਾਂ ਥਾਂ ਦਾ ਨਾਮ/ਪਤਾ ਕਾਪੀ ਕਰੋ। ਇੱਥੇ ਪੇਸਟ ਕਰੋ; ਕੋਆਰਡੀਨੇਟ ਕਾਪੀ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ।","mapGoogleWebHint":"ਥਾਂ ਅਤੇ ਪਤਾ ਇੱਥੇ ਵੇਖੋ। ਇਹ ਵਿੰਡੋ ਬੰਦ ਕਰੋ, ਫਿਰ ਪਤਾ ਜਾਂ ਲਿੰਕ ਪੇਸਟ ਕਰੋ ਜਾਂ ਨਕਸ਼ਾ ਚੋਣਕਰਤਾ ਵਿੱਚ ਪਤਾ ਲੱਭੋ। ਚੁਣਿਆ ਬਿੰਦੂ ਆਪਣੇ ਆਪ ਵਾਪਸ ਨਹੀਂ ਆਉਂਦਾ।","mapUseAddress":"ਇਹ ਪਤਾ ਵਰਤੋ","mapGoogleSearchPlaceholder":"ਪਤਾ, ਥਾਂ, ਪੋਸਟਲ ਕੋਡ ਜਾਂ ਲਿੰਕ","mapGoogleUseNotFound":"Google ਇਹ ਥਾਂ ਦਿਖਾਉਂਦਾ ਹੈ, ਪਰ ਇਸ ਦਾ ਸਹੀ ਬਿੰਦੂ ਇੱਥੇ ਨਹੀਂ ਪੜ੍ਹਿਆ ਜਾ ਸਕਿਆ। Open in Maps, ਫਿਰ Share > Copy link ਦਬਾਓ, ਵਾਪਸ ਆ ਕੇ ਲਿੰਕ ਪੇਸਟ ਕਰੋ।","mapPastePostalApprox":"ਸਿਰਫ਼ ਪੋਸਟਲ ਕੋਡ ਖੇਤਰ ਮਿਲਿਆ। ਨਕਸ਼ੇ ਉੱਤੇ ਸਹੀ ਬਿੰਦੂ ਜਾਂਚੋ।","mapPasteClipboardDenied":"ਕਲਿੱਪਬੋਰਡ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮਿਲੀ। ਖੋਜ ਬਾਕਸ ਨੂੰ ਛੂਹੋ ਅਤੇ ਹੱਥੀਂ ਪੇਸਟ ਕਰੋ।"},"hi":{"chooseOnMap":"मानचित्र से चुनें","mapTitle":"मानचित्र पर स्थान चुनें","mapSearchPlaceholder":"पता या स्थान खोजें","mapSearch":"खोजें","mapClose":"बंद करें","mapCancel":"रद्द करें","mapSave":"स्थान सहेजें","mapHint":"मानचित्र खींचें जब तक स्थिर निशान चाहे गए बिंदु पर न आ जाए।","mapCurrentFailed":"आपका वर्तमान स्थान नहीं पढ़ा जा सका। खोजें या मानचित्र छुएँ।","mapCurrentLocation":"वर्तमान स्थान","mapLocating":"स्थान खोजा जा रहा है…","mapSearchFailed":"खोज विफल रही। आप फिर भी मानचित्र छू सकते हैं।","mapNoResults":"कोई स्थान नहीं मिला। आप फिर भी मानचित्र छू सकते हैं।","mapReverseFailed":"निर्देशांक भर गए, लेकिन पता नहीं मिला।","mapFailed":"मानचित्र लोड नहीं हुआ। खोज काम करती है और दिखाया बिंदु सहेजा जा सकता है।","mapRadius":"अनुमत त्रिज्या: {radius} मीटर","mapRadiusInvalid":"अनुमत त्रिज्या तय नहीं है या मान्य नहीं है; कोई वृत्त नहीं दिखाया गया है।","mapSearching":"खोजा जा रहा है…","showOnMap":"मानचित्र पर दिखाएँ","branchMapNoCoords":"इस विभाग के लिए अभी मानचित्र स्थान सहेजा नहीं गया है।","branchMapViewHint":"आसपास देखने के लिए मानचित्र खींचें या बड़ा करें। यह दृश्य विभाग को नहीं बदलता।","mapPasteGoogle":"मानचित्र पता या लिंक चिपकाएँ","mapPasteInvalid":"यह लिंक या पता पढ़ा नहीं जा सका। Google Maps में साझा करें > लिंक कॉपी करें उपयोग करें, या स्थान का नाम/पता कॉपी करके यहाँ चिपकाएँ।","mapPasteShortFailed":"यह छोटा Google लिंक यहाँ नहीं खुला। फिर साझा करें > लिंक कॉपी करें उपयोग करें, या स्थान का नाम/पता कॉपी करके यहाँ चिपकाएँ।","mapPasteHint":"Google Maps में: साझा करें > लिंक कॉपी करें, या स्थान का नाम/पता कॉपी करें। यहाँ चिपकाएँ; निर्देशांक कॉपी करने की आवश्यकता नहीं है।","mapGoogleWebHint":"स्थान और पता यहाँ देखें। यह विंडो बंद करें, फिर पता या लिंक चिपकाएँ या मानचित्र चयनकर्ता में पता खोजें। चुना गया बिंदु अपने आप वापस नहीं आता।","mapUseAddress":"इस पते का उपयोग करें","mapGoogleSearchPlaceholder":"पता, स्थान, पिन कोड या लिंक","mapGoogleUseNotFound":"Google यह स्थान दिखाता है, लेकिन इसका सटीक बिंदु यहाँ नहीं पढ़ा जा सका। Open in Maps, फिर Share > Copy link दबाएँ, वापस आकर लिंक चिपकाएँ।","mapPastePostalApprox":"केवल पोस्टल कोड क्षेत्र मिला। मानचित्र पर सही बिंदु जाँचें।","mapPasteClipboardDenied":"क्लिपबोर्ड की अनुमति नहीं मिली। खोज बॉक्स छुएँ और स्वयं चिपकाएँ।"},"zh":{"chooseOnMap":"在地图上选择","mapTitle":"在地图上选择位置","mapSearchPlaceholder":"搜索地址或地点","mapSearch":"搜索","mapClose":"关闭","mapCancel":"取消","mapSave":"保存位置","mapHint":"拖动地图，使固定标记位于您想要的位置。","mapCurrentFailed":"无法读取您的当前位置。请搜索或点按地图。","mapCurrentLocation":"当前位置","mapLocating":"正在定位…","mapSearchFailed":"搜索失败。您仍可点按地图。","mapNoResults":"未找到地点。您仍可点按地图。","mapReverseFailed":"坐标已填入，但未找到地址。","mapFailed":"地图无法加载。搜索仍可使用，您可以保存显示的位置。","mapRadius":"允许半径：{radius} 米","mapRadiusInvalid":"允许半径未设置或无效，因此不显示圆圈。","mapSearching":"正在搜索…","showOnMap":"在地图上显示","branchMapNoCoords":"此部门尚未保存地图位置。","branchMapViewHint":"拖动或缩放地图查看周围。此视图不会更改部门。","mapPasteGoogle":"粘贴地图地址或链接","mapPasteInvalid":"无法读取此链接或地址。在 Google 地图中使用“分享 > 复制链接”，或复制地点名称/地址并粘贴到这里。","mapPasteShortFailed":"无法在这里打开这个 Google 短链接。请再次使用“分享 > 复制链接”，或复制地点名称/地址并粘贴到这里。","mapPasteHint":"在 Google 地图中：分享 > 复制链接，或复制地点名称/地址。粘贴到这里；无需复制坐标。","mapGoogleWebHint":"在这里查看地点和地址。关闭此窗口，然后粘贴地址或链接，或在地图选择器中搜索地址。所选点不会自动返回。","mapUseAddress":"使用此地址","mapGoogleSearchPlaceholder":"地址、地点、邮政编码或链接","mapGoogleUseNotFound":"Google 显示了此地点，但这里无法读取其准确位置。请点按 Open in Maps，然后选择 Share > Copy link，返回后粘贴链接。","mapPastePostalApprox":"仅找到邮政编码区域。请在地图上检查准确位置。","mapPasteClipboardDenied":"未允许访问剪贴板。请点按搜索框并手动粘贴。"},"it":{"chooseOnMap":"Scegli sulla mappa","mapTitle":"Scegli la posizione sulla mappa","mapSearchPlaceholder":"Cerca indirizzo o luogo","mapSearch":"Cerca","mapClose":"Chiudi","mapCancel":"Annulla","mapSave":"Salva posizione","mapHint":"Trascina la mappa finché il segnaposto fisso non è sul punto desiderato.","mapCurrentFailed":"La posizione attuale non è stata letta. Cerca o tocca la mappa.","mapCurrentLocation":"Posizione attuale","mapLocating":"Ricerca della posizione…","mapSearchFailed":"Ricerca non riuscita. Puoi comunque toccare la mappa.","mapNoResults":"Nessun luogo trovato. Puoi comunque toccare la mappa.","mapReverseFailed":"Le coordinate sono state inserite, ma l’indirizzo non è stato trovato.","mapFailed":"La mappa non si è caricata. La ricerca funziona e puoi salvare il punto mostrato.","mapRadius":"Raggio consentito: {radius} m","mapRadiusInvalid":"Il raggio consentito non è impostato o non è valido; non viene mostrato alcun cerchio.","mapSearching":"Ricerca…","showOnMap":"Mostra sulla mappa","branchMapNoCoords":"Per questo reparto non è ancora stata salvata una posizione sulla mappa.","branchMapViewHint":"Trascina o ingrandisci la mappa per guardarti intorno. Questa vista non modifica il reparto.","mapPasteGoogle":"Incolla indirizzo o link della mappa","mapPasteInvalid":"Questo link o indirizzo non è stato letto. In Google Maps usa Condividi > Copia link, oppure copia nome/indirizzo del luogo e incollalo qui.","mapPasteShortFailed":"Questo link breve Google non si è aperto qui. Usa ancora Condividi > Copia link, oppure copia nome/indirizzo del luogo e incollalo qui.","mapPasteHint":"In Google Maps: Condividi > Copia link, oppure copia nome/indirizzo del luogo. Incollalo qui; non devi copiare le coordinate.","mapGoogleWebHint":"Guarda qui luogo e indirizzo. Chiudi questa finestra, poi incolla indirizzo o link oppure cerca l’indirizzo nel selettore mappa. Il punto scelto non torna automaticamente.","mapUseAddress":"Usa questo indirizzo","mapGoogleSearchPlaceholder":"Indirizzo, luogo, CAP o link","mapGoogleUseNotFound":"Google mostra questo luogo, ma il punto esatto non è stato letto qui. Tocca Open in Maps, poi Share > Copy link, torna e incolla il link.","mapPastePostalApprox":"È stata trovata solo l’area del codice postale. Controlla il punto esatto sulla mappa.","mapPasteClipboardDenied":"Accesso agli appunti non consentito. Tocca la casella di ricerca e incolla manualmente."},"tl":{"chooseOnMap":"Pumili sa mapa","mapTitle":"Pumili ng lokasyon sa mapa","mapSearchPlaceholder":"Maghanap ng address o lugar","mapSearch":"Hanapin","mapClose":"Isara","mapCancel":"Kanselahin","mapSave":"I-save ang lokasyon","mapHint":"I-drag ang mapa hanggang ang nakapirming pin ay nasa gustong punto.","mapCurrentFailed":"Hindi nabasa ang kasalukuyang lokasyon mo. Maghanap o i-tap ang mapa.","mapCurrentLocation":"Kasalukuyang lokasyon","mapLocating":"Hinahanap ang lokasyon…","mapSearchFailed":"Nabigo ang paghahanap. Maaari mo pa ring i-tap ang mapa.","mapNoResults":"Walang lugar na nahanap. Maaari mo pa ring i-tap ang mapa.","mapReverseFailed":"Napunan ang coordinates, pero hindi nahanap ang address.","mapFailed":"Hindi na-load ang mapa. Gumagana ang paghahanap at maaari mong i-save ang ipinapakitang punto.","mapRadius":"Pinapayagang radius: {radius} m","mapRadiusInvalid":"Hindi nakatakda o hindi wasto ang pinapayagang radius; walang bilog na ipinapakita.","mapSearching":"Naghahanap…","showOnMap":"Ipakita sa mapa","branchMapNoCoords":"Wala pang naka-save na lokasyon sa mapa para sa departamentong ito.","branchMapViewHint":"I-drag o i-zoom ang mapa para tumingin sa paligid. Hindi binabago ng view na ito ang departamento.","mapPasteGoogle":"I-paste ang address o link ng mapa","mapPasteInvalid":"Hindi nabasa ang link o address na iyon. Sa Google Maps gamitin ang Ibahagi > Kopyahin ang link, o kopyahin ang pangalan/address ng lugar at i-paste dito.","mapPasteShortFailed":"Hindi nabuksan dito ang maikling Google link na iyon. Gamitin ulit ang Ibahagi > Kopyahin ang link, o kopyahin ang pangalan/address ng lugar at i-paste dito.","mapPasteHint":"Sa Google Maps: Ibahagi > Kopyahin ang link, o kopyahin ang pangalan/address ng lugar. I-paste dito; hindi mo kailangang kopyahin ang coordinates.","mapGoogleWebHint":"Tingnan dito ang lugar at address. Isara ang window na ito, pagkatapos i-paste ang address o link, o hanapin ang address sa map picker. Hindi awtomatikong bumabalik ang napiling punto.","mapUseAddress":"Gamitin ang address na ito","mapGoogleSearchPlaceholder":"Address, lugar, postal code o link","mapGoogleUseNotFound":"Ipinapakita ng Google ang lugar na ito, ngunit hindi nabasa rito ang eksaktong punto. I-tap ang Open in Maps, pagkatapos Share > Copy link, bumalik at i-paste ang link.","mapPastePostalApprox":"Postal code area lang ang nahanap. Suriin ang eksaktong punto sa mapa.","mapPasteClipboardDenied":"Hindi pinayagan ang clipboard. I-tap ang search box at manu-manong i-paste."},"uk":{"chooseOnMap":"Вибрати на карті","mapTitle":"Вибрати місце на карті","mapSearchPlaceholder":"Знайти адресу або місце","mapSearch":"Знайти","mapClose":"Закрити","mapCancel":"Скасувати","mapSave":"Зберегти місце","mapHint":"Перетягуйте карту, доки нерухома позначка не опиниться в потрібній точці.","mapCurrentFailed":"Не вдалося визначити ваше поточне місце. Знайдіть адресу або торкніться карти.","mapCurrentLocation":"Поточне місце","mapLocating":"Визначення місця…","mapSearchFailed":"Пошук не вдався. Ви все одно можете торкнутися карти.","mapNoResults":"Місце не знайдено. Ви все одно можете торкнутися карти.","mapReverseFailed":"Координати заповнено, але адресу не знайдено.","mapFailed":"Карта не завантажилася. Пошук працює, і показану точку можна зберегти.","mapRadius":"Дозволений радіус: {radius} м","mapRadiusInvalid":"Дозволений радіус не задано або він недійсний, тому коло не показано.","mapSearching":"Пошук…","showOnMap":"Показати на карті","branchMapNoCoords":"Для цього відділу ще не збережено місце на карті.","branchMapViewHint":"Перетягуйте або масштабуйте карту. Цей перегляд не змінює відділ.","mapPasteGoogle":"Вставити адресу або посилання карти","mapPasteInvalid":"Це посилання або адресу не вдалося прочитати. У Google Картах використайте Поділитися > Копіювати посилання або скопіюйте назву/адресу місця й вставте сюди.","mapPasteShortFailed":"Це коротке посилання Google не відкрилося тут. Знову використайте Поділитися > Копіювати посилання або скопіюйте назву/адресу місця й вставте сюди.","mapPasteHint":"У Google Картах: Поділитися > Копіювати посилання або скопіюйте назву/адресу місця. Вставте сюди; координати копіювати не потрібно.","mapGoogleWebHint":"Перегляньте місце й адресу тут. Закрийте це вікно, потім вставте адресу або посилання чи знайдіть адресу в пошуку карти. Вибрана точка не повертається автоматично.","mapUseAddress":"Використати цю адресу","mapGoogleSearchPlaceholder":"Адреса, місце, поштовий індекс або посилання","mapGoogleUseNotFound":"Google показує це місце, але його точну точку тут прочитати не вдалося. Натисніть Open in Maps, потім Share > Copy link, поверніться й вставте посилання.","mapPastePostalApprox":"Знайдено лише область поштового індексу. Перевірте точну точку на карті.","mapPasteClipboardDenied":"Доступ до буфера обміну не дозволено. Торкніться поля пошуку й вставте вручну."}};
  var SALE_DELIVERY_STR={"en":{"saleDelivery":"Delivery amount (before tax)","saleDeliveryInvalid":"Delivery cannot be negative or more than the amount before tax.","saleCommissionBase":"Commission base (after removing tax and delivery with its tax)","saleHasDelivery":"Has delivery"},"fa":{"saleDelivery":"مبلغ دلیوری (بدون تکس)","saleDeliveryInvalid":"دلیوری نمی‌تواند منفی یا بیشتر از مبلغ بدون تکس باشد.","saleCommissionBase":"مبنای پورسانت (بعد از کم کردن تکس و دلیوری با تکسش)","saleHasDelivery":"دلیوری دارد"},"tr":{"saleDelivery":"Teslimat tutarı (vergi öncesi)","saleDeliveryInvalid":"Teslimat negatif olamaz ve vergi öncesi tutardan fazla olamaz.","saleCommissionBase":"Komisyon matrahı (vergi ve vergisiyle teslimat düşüldükten sonra)","saleHasDelivery":"Teslimat var"},"fr":{"saleDelivery":"Montant de livraison (avant taxe)","saleDeliveryInvalid":"La livraison ne peut pas être négative ni dépasser le montant avant taxe.","saleCommissionBase":"Base de commission (après retrait de la taxe et de la livraison avec sa taxe)","saleHasDelivery":"Il y a une livraison"},"az":{"saleDelivery":"Çatdırılma məbləği (vergidən əvvəl)","saleDeliveryInvalid":"Çatdırılma mənfi ola bilməz və vergidən əvvəlki məbləğdən çox ola bilməz.","saleCommissionBase":"Komissiya bazası (vergi və vergisi ilə çatdırılma çıxıldıqdan sonra)","saleHasDelivery":"Çatdırılma var"},"es":{"saleDelivery":"Importe de entrega (antes de impuestos)","saleDeliveryInvalid":"La entrega no puede ser negativa ni mayor que el importe antes de impuestos.","saleCommissionBase":"Base de comisión (después de quitar impuestos y la entrega con su impuesto)","saleHasDelivery":"Hay entrega"},"ru":{"saleDelivery":"Сумма доставки (до налога)","saleDeliveryInvalid":"Доставка не может быть отрицательной или больше суммы до налога.","saleCommissionBase":"База комиссии (после вычета налога и доставки с её налогом)","saleHasDelivery":"Есть доставка"},"ar":{"saleDelivery":"مبلغ التوصيل (قبل الضريبة)","saleDeliveryInvalid":"لا يمكن أن يكون التوصيل سالبًا أو أكبر من المبلغ قبل الضريبة.","saleCommissionBase":"أساس العمولة (بعد خصم الضريبة والتوصيل مع ضريبته)","saleHasDelivery":"يوجد توصيل"},"pa":{"saleDelivery":"ਡਿਲਿਵਰੀ ਦੀ ਰਕਮ (ਟੈਕਸ ਤੋਂ ਪਹਿਲਾਂ)","saleDeliveryInvalid":"ਡਿਲਿਵਰੀ ਨਕਾਰਾਤਮਕ ਨਹੀਂ ਹੋ ਸਕਦੀ ਅਤੇ ਟੈਕਸ ਤੋਂ ਪਹਿਲਾਂ ਦੀ ਰਕਮ ਤੋਂ ਵੱਧ ਨਹੀਂ ਹੋ ਸਕਦੀ।","saleCommissionBase":"ਕਮਿਸ਼ਨ ਦਾ ਆਧਾਰ (ਟੈਕਸ ਅਤੇ ਟੈਕਸ ਸਮੇਤ ਡਿਲਿਵਰੀ ਕੱਟਣ ਤੋਂ ਬਾਅਦ)","saleHasDelivery":"ਡਿਲਿਵਰੀ ਹੈ"},"hi":{"saleDelivery":"डिलीवरी राशि (कर से पहले)","saleDeliveryInvalid":"डिलीवरी ऋणात्मक नहीं हो सकती और कर से पहले की राशि से अधिक नहीं हो सकती।","saleCommissionBase":"कमीशन का आधार (कर और कर सहित डिलीवरी घटाने के बाद)","saleHasDelivery":"डिलीवरी है"},"zh":{"saleDelivery":"送货金额（税前）","saleDeliveryInvalid":"送货费不能为负数，也不能超过税前金额。","saleCommissionBase":"佣金基数（扣除税以及含税送货费后）","saleHasDelivery":"有送货"},"it":{"saleDelivery":"Importo consegna (prima delle tasse)","saleDeliveryInvalid":"La consegna non può essere negativa né superiore all'importo prima delle tasse.","saleCommissionBase":"Base della commissione (dopo aver tolto tasse e consegna con la sua tassa)","saleHasDelivery":"C'è la consegna"},"tl":{"saleDelivery":"Halaga ng delivery (bago ang buwis)","saleDeliveryInvalid":"Hindi maaaring negatibo ang delivery o higit sa halaga bago ang buwis.","saleCommissionBase":"Base ng komisyon (pagkatapos ibawas ang buwis at delivery kasama ang buwis nito)","saleHasDelivery":"May delivery"},"uk":{"saleDelivery":"Сума доставки (до податку)","saleDeliveryInvalid":"Доставка не може бути від’ємною або більшою за суму до податку.","saleCommissionBase":"База комісії (після вирахування податку та доставки з її податком)","saleHasDelivery":"Є доставка"}};
  var PHOTO_SHARE_STR={"en":{"sharePhoto":"Share","savePhoto":"Save","photoShareFailed":"The photo could not be shared. Try again.","photoSaveFailed":"The photo could not be saved. Try again.","photoSaved":"Photo saving started.","photoSaveHint":"Press and hold the photo, then choose Save Image."},"fa":{"sharePhoto":"اشتراک","savePhoto":"ذخیره","photoShareFailed":"اشتراک عکس انجام نشد. دوباره تلاش کنید.","photoSaveFailed":"ذخیره عکس انجام نشد. دوباره تلاش کنید.","photoSaved":"ذخیره عکس شروع شد.","photoSaveHint":"عکس را نگه دارید و «Save Image» را انتخاب کنید."},"tr":{"sharePhoto":"Paylaş","savePhoto":"Kaydet","photoShareFailed":"Fotoğraf paylaşılamadı. Tekrar deneyin.","photoSaveFailed":"Fotoğraf kaydedilemedi. Tekrar deneyin.","photoSaved":"Fotoğraf kaydetme başladı.","photoSaveHint":"Fotoğrafa basılı tutun ve Save Image seçeneğini seçin."},"fr":{"sharePhoto":"Partager","savePhoto":"Enregistrer","photoShareFailed":"La photo n’a pas pu être partagée. Réessayez.","photoSaveFailed":"La photo n’a pas pu être enregistrée. Réessayez.","photoSaved":"Enregistrement de la photo commencé.","photoSaveHint":"Appuyez longuement sur la photo, puis choisissez Enregistrer l’image."},"az":{"sharePhoto":"Paylaş","savePhoto":"Yadda saxla","photoShareFailed":"Foto paylaşılmadı. Yenidən cəhd edin.","photoSaveFailed":"Foto yadda saxlanılmadı. Yenidən cəhd edin.","photoSaved":"Fotonun yadda saxlanılması başladı.","photoSaveHint":"Fotoya basıb saxlayın və Save Image seçin."},"es":{"sharePhoto":"Compartir","savePhoto":"Guardar","photoShareFailed":"No se pudo compartir la foto. Inténtelo de nuevo.","photoSaveFailed":"No se pudo guardar la foto. Inténtelo de nuevo.","photoSaved":"Se inició el guardado de la foto.","photoSaveHint":"Mantenga pulsada la foto y elija Guardar imagen."},"ru":{"sharePhoto":"Поделиться","savePhoto":"Сохранить","photoShareFailed":"Не удалось поделиться фото. Попробуйте ещё раз.","photoSaveFailed":"Не удалось сохранить фото. Попробуйте ещё раз.","photoSaved":"Сохранение фото началось.","photoSaveHint":"Нажмите и удерживайте фото, затем выберите «Сохранить изображение»."},"ar":{"sharePhoto":"مشاركة","savePhoto":"حفظ","photoShareFailed":"تعذرت مشاركة الصورة. حاول مرة أخرى.","photoSaveFailed":"تعذر حفظ الصورة. حاول مرة أخرى.","photoSaved":"بدأ حفظ الصورة.","photoSaveHint":"اضغط مطولاً على الصورة ثم اختر حفظ الصورة."},"pa":{"sharePhoto":"ਸਾਂਝਾ ਕਰੋ","savePhoto":"ਸੇਵ ਕਰੋ","photoShareFailed":"ਫੋਟੋ ਸਾਂਝੀ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","photoSaveFailed":"ਫੋਟੋ ਸੇਵ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","photoSaved":"ਫੋਟੋ ਸੇਵ ਕਰਨਾ ਸ਼ੁਰੂ ਹੋ ਗਿਆ।","photoSaveHint":"ਫੋਟੋ ਨੂੰ ਦਬਾ ਕੇ ਰੱਖੋ, ਫਿਰ Save Image ਚੁਣੋ।"},"hi":{"sharePhoto":"साझा करें","savePhoto":"सहेजें","photoShareFailed":"फ़ोटो साझा नहीं हो सकी। फिर कोशिश करें।","photoSaveFailed":"फ़ोटो सहेजी नहीं जा सकी। फिर कोशिश करें।","photoSaved":"फ़ोटो सहेजना शुरू हो गया।","photoSaveHint":"फ़ोटो को दबाकर रखें, फिर Save Image चुनें।"},"zh":{"sharePhoto":"分享","savePhoto":"保存","photoShareFailed":"无法分享照片，请重试。","photoSaveFailed":"无法保存照片，请重试。","photoSaved":"已开始保存照片。","photoSaveHint":"长按照片，然后选择“存储图像”。"},"it":{"sharePhoto":"Condividi","savePhoto":"Salva","photoShareFailed":"Impossibile condividere la foto. Riprova.","photoSaveFailed":"Impossibile salvare la foto. Riprova.","photoSaved":"Salvataggio della foto iniziato.","photoSaveHint":"Tieni premuta la foto, poi scegli Salva immagine."},"tl":{"sharePhoto":"Ibahagi","savePhoto":"I-save","photoShareFailed":"Hindi maibahagi ang litrato. Subukan ulit.","photoSaveFailed":"Hindi ma-save ang litrato. Subukan ulit.","photoSaved":"Nagsimula ang pag-save ng litrato.","photoSaveHint":"Pindutin nang matagal ang litrato, pagkatapos piliin ang Save Image."},"uk":{"sharePhoto":"Поділитися","savePhoto":"Зберегти","photoShareFailed":"Не вдалося поділитися фото. Спробуйте ще раз.","photoSaveFailed":"Не вдалося зберегти фото. Спробуйте ще раз.","photoSaved":"Збереження фото розпочато.","photoSaveHint":"Натисніть і утримуйте фото, потім виберіть «Зберегти зображення»."}};

  /* Davoud Dec 30: «همه» all-time report period + report search. */
  var REPORT_ALL_STR={
    en:{clockAll:"All",reportSearchSales:"Search invoice, date, amount or department",reportSearchClock:"Search date or department",reportNoMatch:"Nothing found.",reportMatchCount:"{count} matching records",reportRecordCount:"{count} records in all",reportFilteredSales:"Matching sales total",reportFilteredHours:"Matching hours"},
    fa:{clockAll:"همه",reportSearchSales:"جستجوی فاکتور، تاریخ، مبلغ یا بخش",reportSearchClock:"جستجوی تاریخ یا بخش",reportNoMatch:"چیزی پیدا نشد.",reportMatchCount:"{count} رکورد پیدا شد",reportRecordCount:"در کل {count} رکورد",reportFilteredSales:"مجموع فروش‌های پیدا شده",reportFilteredHours:"ساعت‌های پیدا شده"},
    tr:{clockAll:"Tümü",reportSearchSales:"Fatura, tarih, tutar veya bölüm ara",reportSearchClock:"Tarih veya bölüm ara",reportNoMatch:"Hiçbir şey bulunamadı.",reportMatchCount:"{count} eşleşen kayıt",reportRecordCount:"Toplam {count} kayıt",reportFilteredSales:"Eşleşen satış toplamı",reportFilteredHours:"Eşleşen saatler"},
    fr:{clockAll:"Tout",reportSearchSales:"Rechercher facture, date, montant ou service",reportSearchClock:"Rechercher date ou service",reportNoMatch:"Rien trouvé.",reportMatchCount:"{count} enregistrements trouvés",reportRecordCount:"{count} enregistrements au total",reportFilteredSales:"Total des ventes trouvées",reportFilteredHours:"Heures trouvées"},
    az:{clockAll:"Hamısı",reportSearchSales:"Qaimə, tarix, məbləğ və ya şöbə axtar",reportSearchClock:"Tarix və ya şöbə axtar",reportNoMatch:"Heç nə tapılmadı.",reportMatchCount:"{count} uyğun qeyd",reportRecordCount:"Cəmi {count} qeyd",reportFilteredSales:"Tapılan satışların cəmi",reportFilteredHours:"Tapılan saatlar"},
    es:{clockAll:"Todo",reportSearchSales:"Buscar factura, fecha, importe o departamento",reportSearchClock:"Buscar fecha o departamento",reportNoMatch:"No se encontró nada.",reportMatchCount:"{count} registros coincidentes",reportRecordCount:"{count} registros en total",reportFilteredSales:"Total de ventas coincidentes",reportFilteredHours:"Horas coincidentes"},
    ru:{clockAll:"Всё",reportSearchSales:"Поиск: счёт, дата, сумма или отдел",reportSearchClock:"Поиск: дата или отдел",reportNoMatch:"Ничего не найдено.",reportMatchCount:"Найдено записей: {count}",reportRecordCount:"Всего записей: {count}",reportFilteredSales:"Сумма найденных продаж",reportFilteredHours:"Найденные часы"},
    ar:{clockAll:"الكل",reportSearchSales:"ابحث عن فاتورة أو تاريخ أو مبلغ أو قسم",reportSearchClock:"ابحث عن تاريخ أو قسم",reportNoMatch:"لم يتم العثور على شيء.",reportMatchCount:"{count} سجل مطابق",reportRecordCount:"{count} سجل في المجموع",reportFilteredSales:"مجموع المبيعات المطابقة",reportFilteredHours:"الساعات المطابقة"},
    pa:{clockAll:"ਸਭ",reportSearchSales:"ਇਨਵੌਇਸ, ਤਾਰੀਖ਼, ਰਕਮ ਜਾਂ ਵਿਭਾਗ ਖੋਜੋ",reportSearchClock:"ਤਾਰੀਖ਼ ਜਾਂ ਵਿਭਾਗ ਖੋਜੋ",reportNoMatch:"ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।",reportMatchCount:"{count} ਮੇਲ ਖਾਂਦੇ ਰਿਕਾਰਡ",reportRecordCount:"ਕੁੱਲ {count} ਰਿਕਾਰਡ",reportFilteredSales:"ਮੇਲ ਖਾਂਦੀ ਵਿਕਰੀ ਦਾ ਕੁੱਲ",reportFilteredHours:"ਮੇਲ ਖਾਂਦੇ ਘੰਟੇ"},
    hi:{clockAll:"सभी",reportSearchSales:"चालान, तारीख, राशि या विभाग खोजें",reportSearchClock:"तारीख या विभाग खोजें",reportNoMatch:"कुछ नहीं मिला।",reportMatchCount:"{count} मिलते रिकॉर्ड",reportRecordCount:"कुल {count} रिकॉर्ड",reportFilteredSales:"मिलती बिक्री का कुल",reportFilteredHours:"मिलते घंटे"},
    zh:{clockAll:"全部",reportSearchSales:"搜索发票、日期、金额或部门",reportSearchClock:"搜索日期或部门",reportNoMatch:"未找到任何内容。",reportMatchCount:"找到 {count} 条记录",reportRecordCount:"共 {count} 条记录",reportFilteredSales:"匹配销售总额",reportFilteredHours:"匹配小时数"},
    it:{clockAll:"Tutto",reportSearchSales:"Cerca fattura, data, importo o reparto",reportSearchClock:"Cerca data o reparto",reportNoMatch:"Nessun risultato.",reportMatchCount:"{count} record corrispondenti",reportRecordCount:"{count} record in totale",reportFilteredSales:"Totale vendite corrispondenti",reportFilteredHours:"Ore corrispondenti"},
    tl:{clockAll:"Lahat",reportSearchSales:"Maghanap ng invoice, petsa, halaga o departamento",reportSearchClock:"Maghanap ng petsa o departamento",reportNoMatch:"Walang nahanap.",reportMatchCount:"{count} tumutugmang record",reportRecordCount:"{count} record sa kabuuan",reportFilteredSales:"Kabuuan ng tumutugmang benta",reportFilteredHours:"Tumutugmang oras"},
    uk:{clockAll:"Усе",reportSearchSales:"Пошук: рахунок, дата, сума або відділ",reportSearchClock:"Пошук: дата або відділ",reportNoMatch:"Нічого не знайдено.",reportMatchCount:"Знайдено записів: {count}",reportRecordCount:"Усього записів: {count}",reportFilteredSales:"Сума знайдених продажів",reportFilteredHours:"Знайдені години"}
  };

  /* Davoud Dec 30: pay-period hierarchy org -> branch -> person. */
  var PAY_PERIOD_STR={
    en:{payPeriodTitle:"Pay period",payPeriodOrgDefault:"Organization default",payPeriodBranch:"Department pay period",payPeriodType:"Pay period type",payPeriodDaily:"Daily",payPeriodWeekly:"Weekly",payPeriodBiweekly:"Every two weeks",payPeriodMonthly:"Monthly",payPeriodWeekStart:"Week starts on",payPeriodAnchor:"Period start date",payPeriodInherited:"Following",payPeriodCustom:"Custom",payPeriodInheritOrg:"Follow organization",payPeriodInheritBranch:"Follow department",payPeriodEffective:"Effective",payPeriodSave:"Save pay period",payPeriodSaved:"Pay period saved.",payPeriodAnchorRequired:"Enter the period start date.",payPeriodSetup:"Pay period needs the one-time database update in supabase/pay-period.sql. Run that file once in Supabase SQL Editor, then save again.",payPeriodNote:"The organization default applies to every department. A department can have its own, and a person can have their own. No custom setting means it follows the level above.",clockDaily:"Daily"},
    fa:{payPeriodTitle:"دوره پرداخت",payPeriodOrgDefault:"پیش‌فرض مجموعه",payPeriodBranch:"دوره پرداخت بخش",payPeriodType:"نوع دوره پرداخت",payPeriodDaily:"روزانه",payPeriodWeekly:"هفتگی",payPeriodBiweekly:"دو هفته‌ای",payPeriodMonthly:"ماهانه",payPeriodWeekStart:"روز شروع هفته",payPeriodAnchor:"تاریخ شروع دوره",payPeriodInherited:"همان پیش‌فرض",payPeriodCustom:"جداگانه",payPeriodInheritOrg:"همان پیش‌فرض مجموعه",payPeriodInheritBranch:"همان پیش‌فرض بخش",payPeriodEffective:"دوره مؤثر",payPeriodSave:"ذخیره دوره پرداخت",payPeriodSaved:"دوره پرداخت ذخیره شد.",payPeriodAnchorRequired:"تاریخ شروع دوره را وارد کنید.",payPeriodSetup:"دوره پرداخت به به‌روزرسانی یک‌باره دیتابیس در supabase/pay-period.sql نیاز دارد. آن فایل را یک بار در Supabase SQL Editor اجرا کنید و دوباره ذخیره کنید.",payPeriodNote:"پیش‌فرض مجموعه برای همه بخش‌ها اعمال می‌شود. هر بخش می‌تواند جداگانه داشته باشد و هر شخص هم جداگانه. اگر جداگانه نباشد همان پیش‌فرض سطح بالاتر می‌شود.",clockDaily:"روزانه"},
    tr:{payPeriodTitle:"Ödeme dönemi",payPeriodOrgDefault:"Kuruluş varsayılanı",payPeriodBranch:"Bölüm ödeme dönemi",payPeriodType:"Ödeme dönemi türü",payPeriodDaily:"Günlük",payPeriodWeekly:"Haftalık",payPeriodBiweekly:"İki haftalık",payPeriodMonthly:"Aylık",payPeriodWeekStart:"Hafta başlangıcı",payPeriodAnchor:"Dönem başlangıç tarihi",payPeriodInherited:"Varsayılan",payPeriodCustom:"Özel",payPeriodInheritOrg:"Kuruluş varsayılanı",payPeriodInheritBranch:"Departman varsayılanı",payPeriodEffective:"Geçerli",payPeriodSave:"Ödeme dönemini kaydet",payPeriodSaved:"Ödeme dönemi kaydedildi.",payPeriodAnchorRequired:"Dönem başlangıç tarihini girin.",payPeriodSetup:"Ödeme dönemi, supabase/pay-period.sql içindeki tek seferlik veritabanı güncellemesini gerektirir. Dosyayı Supabase SQL Editor'da bir kez çalıştırıp tekrar kaydedin.",payPeriodNote:"Kuruluş varsayılanı her bölüme uygulanır. Bir bölümün ve bir kişinin kendi ayarı olabilir. Özel ayar yoksa üst düzeyi takip eder.",clockDaily:"Günlük"},
    fr:{payPeriodTitle:"Période de paie",payPeriodOrgDefault:"Valeur par défaut de l’organisation",payPeriodBranch:"Période de paie du service",payPeriodType:"Type de période de paie",payPeriodDaily:"Quotidienne",payPeriodWeekly:"Hebdomadaire",payPeriodBiweekly:"Toutes les deux semaines",payPeriodMonthly:"Mensuelle",payPeriodWeekStart:"La semaine commence le",payPeriodAnchor:"Date de début de période",payPeriodInherited:"Suivi",payPeriodCustom:"Personnalisé",payPeriodInheritOrg:"Suivre l’organisation",payPeriodInheritBranch:"Suivre le service",payPeriodEffective:"En vigueur",payPeriodSave:"Enregistrer la période de paie",payPeriodSaved:"Période de paie enregistrée.",payPeriodAnchorRequired:"Saisissez la date de début de période.",payPeriodSetup:"La période de paie nécessite la mise à jour unique de la base dans supabase/pay-period.sql. Exécutez ce fichier une fois dans Supabase SQL Editor, puis enregistrez à nouveau.",payPeriodNote:"La valeur de l’organisation s’applique à chaque service. Un service et une personne peuvent avoir la leur. Sans réglage personnalisé, elle suit le niveau supérieur.",clockDaily:"Quotidien"},
    az:{payPeriodTitle:"Ödəniş dövrü",payPeriodOrgDefault:"Təşkilatın standartı",payPeriodBranch:"Şöbənin ödəniş dövrü",payPeriodType:"Ödəniş dövrünün növü",payPeriodDaily:"Gündəlik",payPeriodWeekly:"Həftəlik",payPeriodBiweekly:"İki həftəlik",payPeriodMonthly:"Aylıq",payPeriodWeekStart:"Həftənin başlanğıcı",payPeriodAnchor:"Dövrün başlanğıc tarixi",payPeriodInherited:"İzlənir",payPeriodCustom:"Ayrıca",payPeriodInheritOrg:"Təşkilatı izlə",payPeriodInheritBranch:"Şöbəni izlə",payPeriodEffective:"Qüvvədə olan",payPeriodSave:"Ödəniş dövrünü saxla",payPeriodSaved:"Ödəniş dövrü saxlanıldı.",payPeriodAnchorRequired:"Dövrün başlanğıc tarixini daxil edin.",payPeriodSetup:"Ödəniş dövrü supabase/pay-period.sql faylındakı birdəfəlik verilənlər bazası yeniləməsini tələb edir. Faylı Supabase SQL Editor-da bir dəfə işlədib yenidən saxlayın.",payPeriodNote:"Təşkilatın standartı hər şöbəyə tətbiq olunur. Şöbənin və şəxsin ayrıca ayarı ola bilər. Ayrıca ayar yoxdursa yuxarı səviyyəni izləyir.",clockDaily:"Gündəlik"},
    es:{payPeriodTitle:"Período de pago",payPeriodOrgDefault:"Valor predeterminado de la organización",payPeriodBranch:"Período de pago del departamento",payPeriodType:"Tipo de período de pago",payPeriodDaily:"Diario",payPeriodWeekly:"Semanal",payPeriodBiweekly:"Cada dos semanas",payPeriodMonthly:"Mensual",payPeriodWeekStart:"La semana empieza el",payPeriodAnchor:"Fecha de inicio del período",payPeriodInherited:"Siguiendo",payPeriodCustom:"Personalizado",payPeriodInheritOrg:"Seguir a la organización",payPeriodInheritBranch:"Seguir al departamento",payPeriodEffective:"Vigente",payPeriodSave:"Guardar período de pago",payPeriodSaved:"Período de pago guardado.",payPeriodAnchorRequired:"Ingrese la fecha de inicio del período.",payPeriodSetup:"El período de pago necesita la actualización única de la base de datos en supabase/pay-period.sql. Ejecute ese archivo una vez en Supabase SQL Editor y guarde de nuevo.",payPeriodNote:"El valor de la organización se aplica a cada departamento. Un departamento y una persona pueden tener el suyo. Sin ajuste personalizado sigue al nivel superior.",clockDaily:"Diario"},
    ru:{payPeriodTitle:"Период оплаты",payPeriodOrgDefault:"По умолчанию для организации",payPeriodBranch:"Период оплаты отдела",payPeriodType:"Тип периода оплаты",payPeriodDaily:"Ежедневно",payPeriodWeekly:"Еженедельно",payPeriodBiweekly:"Каждые две недели",payPeriodMonthly:"Ежемесячно",payPeriodWeekStart:"Первый день недели",payPeriodAnchor:"Дата начала периода",payPeriodInherited:"Следует",payPeriodCustom:"Отдельно",payPeriodInheritOrg:"Следовать организации",payPeriodInheritBranch:"Следовать отделу",payPeriodEffective:"Действующий",payPeriodSave:"Сохранить период оплаты",payPeriodSaved:"Период оплаты сохранён.",payPeriodAnchorRequired:"Введите дату начала периода.",payPeriodSetup:"Периоду оплаты нужно одноразовое обновление базы из supabase/pay-period.sql. Выполните файл один раз в Supabase SQL Editor и сохраните снова.",payPeriodNote:"Значение организации применяется к каждому отделу. У отдела и у человека может быть своё. Без отдельной настройки следует за верхним уровнем.",clockDaily:"Ежедневно"},
    ar:{payPeriodTitle:"فترة الدفع",payPeriodOrgDefault:"الافتراضي للمؤسسة",payPeriodBranch:"فترة دفع القسم",payPeriodType:"نوع فترة الدفع",payPeriodDaily:"يومي",payPeriodWeekly:"أسبوعي",payPeriodBiweekly:"كل أسبوعين",payPeriodMonthly:"شهري",payPeriodWeekStart:"يبدأ الأسبوع يوم",payPeriodAnchor:"تاريخ بدء الفترة",payPeriodInherited:"يتبع",payPeriodCustom:"خاص",payPeriodInheritOrg:"اتباع المؤسسة",payPeriodInheritBranch:"اتباع القسم",payPeriodEffective:"الساري",payPeriodSave:"حفظ فترة الدفع",payPeriodSaved:"تم حفظ فترة الدفع.",payPeriodAnchorRequired:"أدخل تاريخ بدء الفترة.",payPeriodSetup:"تحتاج فترة الدفع إلى تحديث قاعدة البيانات لمرة واحدة في supabase/pay-period.sql. شغّل الملف مرة واحدة في Supabase SQL Editor ثم احفظ مجددًا.",payPeriodNote:"ينطبق افتراضي المؤسسة على كل قسم. يمكن أن يكون للقسم وللشخص إعداد خاص. بدون إعداد خاص يتبع المستوى الأعلى.",clockDaily:"يومي"},
    pa:{payPeriodTitle:"ਭੁਗਤਾਨ ਮਿਆਦ",payPeriodOrgDefault:"ਸੰਸਥਾ ਦਾ ਮੂਲ",payPeriodBranch:"ਵਿਭਾਗ ਦੀ ਭੁਗਤਾਨ ਮਿਆਦ",payPeriodType:"ਭੁਗਤਾਨ ਮਿਆਦ ਦੀ ਕਿਸਮ",payPeriodDaily:"ਰੋਜ਼ਾਨਾ",payPeriodWeekly:"ਹਫ਼ਤਾਵਾਰੀ",payPeriodBiweekly:"ਹਰ ਦੋ ਹਫ਼ਤੇ",payPeriodMonthly:"ਮਹੀਨਾਵਾਰ",payPeriodWeekStart:"ਹਫ਼ਤਾ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ",payPeriodAnchor:"ਮਿਆਦ ਸ਼ੁਰੂ ਹੋਣ ਦੀ ਤਾਰੀਖ਼",payPeriodInherited:"ਪਾਲਣਾ",payPeriodCustom:"ਅਲੱਗ",payPeriodInheritOrg:"ਸੰਸਥਾ ਦੀ ਪਾਲਣਾ",payPeriodInheritBranch:"ਵਿਭਾਗ ਦੀ ਪਾਲਣਾ",payPeriodEffective:"ਲਾਗੂ",payPeriodSave:"ਭੁਗਤਾਨ ਮਿਆਦ ਸੰਭਾਲੋ",payPeriodSaved:"ਭੁਗਤਾਨ ਮਿਆਦ ਸੰਭਾਲੀ ਗਈ।",payPeriodAnchorRequired:"ਮਿਆਦ ਸ਼ੁਰੂ ਹੋਣ ਦੀ ਤਾਰੀਖ਼ ਪਾਓ।",payPeriodSetup:"ਭੁਗਤਾਨ ਮਿਆਦ ਲਈ supabase/pay-period.sql ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਾ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਚਾਹੀਦਾ ਹੈ। ਫਾਈਲ ਨੂੰ Supabase SQL Editor ਵਿੱਚ ਇੱਕ ਵਾਰ ਚਲਾ ਕੇ ਦੁਬਾਰਾ ਸੰਭਾਲੋ।",payPeriodNote:"ਸੰਸਥਾ ਦਾ ਮੂਲ ਹਰ ਵਿਭਾਗ ਉੱਤੇ ਲਾਗੂ ਹੁੰਦਾ ਹੈ। ਵਿਭਾਗ ਅਤੇ ਵਿਅਕਤੀ ਦੀ ਅਲੱਗ ਸੈਟਿੰਗ ਹੋ ਸਕਦੀ ਹੈ। ਅਲੱਗ ਸੈਟਿੰਗ ਨਾ ਹੋਵੇ ਤਾਂ ਉੱਪਰਲੇ ਪੱਧਰ ਦੀ ਪਾਲਣਾ ਕਰਦਾ ਹੈ।",clockDaily:"ਰੋਜ਼ਾਨਾ"},
    hi:{payPeriodTitle:"भुगतान अवधि",payPeriodOrgDefault:"संगठन का डिफ़ॉल्ट",payPeriodBranch:"विभाग की भुगतान अवधि",payPeriodType:"भुगतान अवधि का प्रकार",payPeriodDaily:"दैनिक",payPeriodWeekly:"साप्ताहिक",payPeriodBiweekly:"हर दो सप्ताह",payPeriodMonthly:"मासिक",payPeriodWeekStart:"सप्ताह शुरू होता है",payPeriodAnchor:"अवधि शुरू होने की तारीख",payPeriodInherited:"पालन",payPeriodCustom:"अलग",payPeriodInheritOrg:"संगठन का पालन",payPeriodInheritBranch:"विभाग का पालन",payPeriodEffective:"लागू",payPeriodSave:"भुगतान अवधि सहेजें",payPeriodSaved:"भुगतान अवधि सहेजी गई।",payPeriodAnchorRequired:"अवधि शुरू होने की तारीख डालें।",payPeriodSetup:"भुगतान अवधि के लिए supabase/pay-period.sql में एक बार का डेटाबेस अपडेट चाहिए। फ़ाइल को Supabase SQL Editor में एक बार चलाकर फिर सहेजें।",payPeriodNote:"संगठन का डिफ़ॉल्ट हर विभाग पर लागू होता है। विभाग और व्यक्ति की अलग सेटिंग हो सकती है। अलग सेटिंग न हो तो ऊपर के स्तर का पालन करता है।",clockDaily:"दैनिक"},
    zh:{payPeriodTitle:"付款周期",payPeriodOrgDefault:"组织默认",payPeriodBranch:"部门付款周期",payPeriodType:"付款周期类型",payPeriodDaily:"每日",payPeriodWeekly:"每周",payPeriodBiweekly:"每两周",payPeriodMonthly:"每月",payPeriodWeekStart:"一周开始于",payPeriodAnchor:"周期开始日期",payPeriodInherited:"跟随",payPeriodCustom:"单独设置",payPeriodInheritOrg:"跟随组织",payPeriodInheritBranch:"跟随部门",payPeriodEffective:"生效中",payPeriodSave:"保存付款周期",payPeriodSaved:"付款周期已保存。",payPeriodAnchorRequired:"请输入周期开始日期。",payPeriodSetup:"付款周期需要 supabase/pay-period.sql 中的一次性数据库更新。请在 Supabase SQL Editor 中运行该文件一次，然后重新保存。",payPeriodNote:"组织默认适用于每个部门。部门和个人可以有自己的设置。没有单独设置时跟随上一级。",clockDaily:"每日"},
    it:{payPeriodTitle:"Periodo di paga",payPeriodOrgDefault:"Predefinito dell’organizzazione",payPeriodBranch:"Periodo di paga del reparto",payPeriodType:"Tipo di periodo di paga",payPeriodDaily:"Giornaliero",payPeriodWeekly:"Settimanale",payPeriodBiweekly:"Ogni due settimane",payPeriodMonthly:"Mensile",payPeriodWeekStart:"La settimana inizia di",payPeriodAnchor:"Data di inizio periodo",payPeriodInherited:"Segue",payPeriodCustom:"Personalizzato",payPeriodInheritOrg:"Segui l’organizzazione",payPeriodInheritBranch:"Segui il reparto",payPeriodEffective:"In vigore",payPeriodSave:"Salva periodo di paga",payPeriodSaved:"Periodo di paga salvato.",payPeriodAnchorRequired:"Inserisci la data di inizio periodo.",payPeriodSetup:"Il periodo di paga richiede l’aggiornamento unico del database in supabase/pay-period.sql. Esegui il file una volta in Supabase SQL Editor, poi salva di nuovo.",payPeriodNote:"Il predefinito dell’organizzazione vale per ogni reparto. Un reparto e una persona possono avere il proprio. Senza impostazione personalizzata segue il livello superiore.",clockDaily:"Giornaliero"},
    tl:{payPeriodTitle:"Panahon ng bayad",payPeriodOrgDefault:"Default ng organisasyon",payPeriodBranch:"Panahon ng bayad ng departamento",payPeriodType:"Uri ng panahon ng bayad",payPeriodDaily:"Araw-araw",payPeriodWeekly:"Lingguhan",payPeriodBiweekly:"Tuwing dalawang linggo",payPeriodMonthly:"Buwanan",payPeriodWeekStart:"Nagsisimula ang linggo sa",payPeriodAnchor:"Petsa ng simula ng panahon",payPeriodInherited:"Sumusunod",payPeriodCustom:"Sarili",payPeriodInheritOrg:"Sundin ang organisasyon",payPeriodInheritBranch:"Sundin ang departamento",payPeriodEffective:"Epektibo",payPeriodSave:"I-save ang panahon ng bayad",payPeriodSaved:"Na-save ang panahon ng bayad.",payPeriodAnchorRequired:"Ilagay ang petsa ng simula ng panahon.",payPeriodSetup:"Kailangan ng panahon ng bayad ang isang beses na update ng database sa supabase/pay-period.sql. Patakbuhin ang file nang isang beses sa Supabase SQL Editor, pagkatapos ay i-save muli.",payPeriodNote:"Ang default ng organisasyon ay para sa bawat departamento. Maaaring may sarili ang departamento at ang tao. Kung walang sarili, sumusunod ito sa itaas.",clockDaily:"Araw-araw"},
    uk:{payPeriodTitle:"Період оплати",payPeriodOrgDefault:"За замовчуванням для організації",payPeriodBranch:"Період оплати відділу",payPeriodType:"Тип періоду оплати",payPeriodDaily:"Щоденно",payPeriodWeekly:"Щотижня",payPeriodBiweekly:"Кожні два тижні",payPeriodMonthly:"Щомісяця",payPeriodWeekStart:"Тиждень починається з",payPeriodAnchor:"Дата початку періоду",payPeriodInherited:"Слідує",payPeriodCustom:"Окремо",payPeriodInheritOrg:"Слідувати організації",payPeriodInheritBranch:"Слідувати відділу",payPeriodEffective:"Діючий",payPeriodSave:"Зберегти період оплати",payPeriodSaved:"Період оплати збережено.",payPeriodAnchorRequired:"Введіть дату початку періоду.",payPeriodSetup:"Періоду оплати потрібне одноразове оновлення бази з supabase/pay-period.sql. Виконайте файл один раз у Supabase SQL Editor і збережіть знову.",payPeriodNote:"Значення організації діє для кожного відділу. У відділу та в людини може бути своє. Без окремого налаштування слідує за верхнім рівнем.",clockDaily:"Щоденно"}
  };

  /* Davoud Dec 30: «همیشه باید این باشد» — every save/action
     button gives visible feedback under itself. */
  var FEEDBACK_STR={
    en:{actionWorking:"Working…",actionSaved:"Saved.",actionTimeout:"No answer from the server. Check your connection and try again."},
    fa:{actionWorking:"در حال انجام…",actionSaved:"ذخیره شد.",actionTimeout:"از سرور پاسخی نیامد. اینترنت را بررسی کنید و دوباره تلاش کنید."},
    tr:{actionWorking:"İşleniyor…",actionSaved:"Kaydedildi.",actionTimeout:"Sunucudan cevap gelmedi. Bağlantınızı kontrol edip tekrar deneyin."},
    fr:{actionWorking:"En cours…",actionSaved:"Enregistré.",actionTimeout:"Pas de réponse du serveur. Vérifiez votre connexion et réessayez."},
    az:{actionWorking:"İşlənir…",actionSaved:"Saxlanıldı.",actionTimeout:"Serverdən cavab gəlmədi. İnterneti yoxlayıb yenidən cəhd edin."},
    es:{actionWorking:"Procesando…",actionSaved:"Guardado.",actionTimeout:"Sin respuesta del servidor. Revise su conexión e inténtelo de nuevo."},
    ru:{actionWorking:"Выполняется…",actionSaved:"Сохранено.",actionTimeout:"Сервер не ответил. Проверьте соединение и попробуйте снова."},
    ar:{actionWorking:"جارٍ التنفيذ…",actionSaved:"تم الحفظ.",actionTimeout:"لا رد من الخادم. تحقق من الاتصال وحاول مرة أخرى."},
    pa:{actionWorking:"ਕੰਮ ਚੱਲ ਰਿਹਾ ਹੈ…",actionSaved:"ਸੰਭਾਲਿਆ ਗਿਆ।",actionTimeout:"ਸਰਵਰ ਤੋਂ ਜਵਾਬ ਨਹੀਂ ਆਇਆ। ਇੰਟਰਨੈੱਟ ਜਾਂਚ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।"},
    hi:{actionWorking:"काम चल रहा है…",actionSaved:"सहेजा गया।",actionTimeout:"सर्वर से जवाब नहीं आया। इंटरनेट जांचकर फिर कोशिश करें।"},
    zh:{actionWorking:"处理中…",actionSaved:"已保存。",actionTimeout:"服务器没有响应。请检查网络后重试。"},
    it:{actionWorking:"Elaborazione…",actionSaved:"Salvato.",actionTimeout:"Nessuna risposta dal server. Controlla la connessione e riprova."},
    tl:{actionWorking:"Pinoproseso…",actionSaved:"Na-save.",actionTimeout:"Walang sagot ang server. Suriin ang connection at subukan ulit."},
    uk:{actionWorking:"Виконується…",actionSaved:"Збережено.",actionTimeout:"Сервер не відповів. Перевірте з’єднання і спробуйте ще раз."}
  };
  function t(k) { return (FEEDBACK_STR[lang()] && FEEDBACK_STR[lang()][k]) || (PAY_PERIOD_STR[lang()] && PAY_PERIOD_STR[lang()][k]) || (REPORT_ALL_STR[lang()] && REPORT_ALL_STR[lang()][k]) || (SALE_DELIVERY_STR[lang()] && SALE_DELIVERY_STR[lang()][k]) || (PHOTO_SHARE_STR[lang()] && PHOTO_SHARE_STR[lang()][k]) || (MAP_PICKER_STR[lang()] && MAP_PICKER_STR[lang()][k]) || (PASSWORD_RESET_STR[lang()] && PASSWORD_RESET_STR[lang()][k]) || (SPECIAL_COMMISSION_STR[lang()] && SPECIAL_COMMISSION_STR[lang()][k]) || (DUPLICATE_INVITE_STR[lang()] && DUPLICATE_INVITE_STR[lang()][k]) || (UI14B_STR[lang()] && UI14B_STR[lang()][k]) || (UI14_STR[lang()] && UI14_STR[lang()][k]) || (MSG_BOX_STR[lang()] && MSG_BOX_STR[lang()][k]) || (PROMOTE_MANAGER_STR[lang()] && PROMOTE_MANAGER_STR[lang()][k]) || (INVITE_NOTICE_STR[lang()] && INVITE_NOTICE_STR[lang()][k]) || (CHOICE_SEARCH_STR[lang()] && CHOICE_SEARCH_STR[lang()][k]) || (ORG_LANG_STR[lang()] && ORG_LANG_STR[lang()][k]) || (COMMON_ROLE_STR[lang()] && COMMON_ROLE_STR[lang()][k]) || (typeof WGRestore!=="undefined" && WGRestore.STR[lang()] && WGRestore.STR[lang()][k]) || (AUTH_ERR_STR[lang()] && AUTH_ERR_STR[lang()][k]) || (LOGIN_LINK_STR[lang()] && LOGIN_LINK_STR[lang()][k]) || (SIGNUP_STR[lang()] && SIGNUP_STR[lang()][k]) || (PF_STR[lang()] && PF_STR[lang()][k]) || (DRAFT_STR[lang()] && DRAFT_STR[lang()][k]) || (CREATE_ORG_INVITE_STR[lang()] && CREATE_ORG_INVITE_STR[lang()][k]) || (MEMBER_SEARCH_STR[lang()] && MEMBER_SEARCH_STR[lang()][k]) || (ORG_MEMBERS_STR[lang()] && ORG_MEMBERS_STR[lang()][k]) || (PERM_STR[lang()] && PERM_STR[lang()][k]) || (INVITE_ROLES_STR[lang()] && INVITE_ROLES_STR[lang()][k]) || (SETTINGS_STR[lang()] && SETTINGS_STR[lang()][k]) || (ORG_LIST_STR[lang()] && ORG_LIST_STR[lang()][k]) || (BRANCH_SCOPE_STR[lang()] && BRANCH_SCOPE_STR[lang()][k]) || (FIRST_RUN_STR[lang()] && FIRST_RUN_STR[lang()][k]) || (DELETED_STR[lang()] && DELETED_STR[lang()][k]) || (EMAIL_TICK_STR[lang()] && EMAIL_TICK_STR[lang()][k]) || (INVITEE_ALL_STR[lang()] && INVITEE_ALL_STR[lang()][k]) || (SEND_INVITATION_STR[lang()] && SEND_INVITATION_STR[lang()][k]) || (MEMBER_EMAIL_STR[lang()] && MEMBER_EMAIL_STR[lang()][k]) || (PW_STR[lang()] && PW_STR[lang()][k]) || (STR[lang()] && STR[lang()][k]) || (DEPT_STR[lang()] && DEPT_STR[lang()][k]) || MAP_PICKER_STR.en[k] || MSG_BOX_STR.en[k] || PROMOTE_MANAGER_STR.en[k] || INVITE_NOTICE_STR.en[k] || COMMON_ROLE_STR.en[k] || (typeof WGRestore!=="undefined" && WGRestore.STR.en[k]) || AUTH_ERR_STR.en[k] || DRAFT_STR.en[k] || CREATE_ORG_INVITE_STR.en[k] || MEMBER_SEARCH_STR.en[k] || ORG_MEMBERS_STR.en[k] || PERM_STR.en[k] || INVITE_ROLES_STR.en[k] || SETTINGS_STR.en[k] || ORG_LIST_STR.en[k] || BRANCH_SCOPE_STR.en[k] || FIRST_RUN_STR.en[k] || DELETED_STR.en[k] || EMAIL_TICK_STR.en[k] || INVITEE_ALL_STR.en[k] || SIGNUP_STR.en[k] || PF_STR.en[k] || SEND_INVITATION_STR.en[k] || MEMBER_EMAIL_STR.en[k] || PW_STR.en[k] || STR.en[k] || DUPLICATE_INVITE_STR.en[k] || PASSWORD_RESET_STR.en[k] || k; }
  function isSamePasswordError(e) {
    var raw = String((e && e.message) || e || "");
    var code = String((e && (e.code || (e.data && (e.data.code || e.data.error_code)))) || "");
    return /same_password|new password should be different|new password must be different|password.*same as.*(old|current)/i.test(code + " " + raw);
  }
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
    if (/same_password|new password should be different|new password must be different|password.*same as.*(old|current)/.test(hay)) return t("pwSame");
    if (/weak_password|password.*(weak|too short|at least|should be)/.test(hay)) return t("errWeakPassword");
    if (/email_address_invalid|invalid email|unable to validate email|invalid format/.test(hay)) return t("errInvalidEmail");
    if (/rate_limit|too many requests|over_email_send_rate_limit|over_request_rate_limit/.test(hay) || (e && e.status === 429)) return t("errRateLimit");
    if (/signup_disabled|signups not allowed|signup.*disabled/.test(hay)) return t("errSignupsDisabled");
    if ((e && e.status >= 500) || (e && e.sessionRefreshDeferred) || /session_refresh_deferred|failed to fetch|networkerror|load failed|network request failed|request_timeout|aborterror|55p03|lock timeout|statement timeout|canceling statement/.test(hay)) return t("errNetwork");
    if (/^clock_photo/.test(String(e&&e.step||""))) return t("clockPhotoFailed");
    return t("errAuthGeneric");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function askConfirm(text,yesLabel,cancelLabel){
    return new Promise(function(resolve){
      var old=document.querySelector(".msgBoxBackdrop");
      if(old)old.remove();
      var wrap=document.createElement("div");
      wrap.className="msgBoxBackdrop";
      wrap.setAttribute("role","alertdialog");
      wrap.setAttribute("aria-modal","true");
      wrap.innerHTML='<div class="msgBox"><div class="msgBoxIcon" aria-hidden="true">!</div>'+
        '<p class="msgBoxText"></p><div class="msgBoxBtns">'+
        '<button type="button" class="msgBoxCancel"></button>'+
        '<button type="button" class="msgBoxYes"></button></div></div>';
      wrap.querySelector(".msgBoxText").textContent=String(text||"");
      wrap.querySelector(".msgBoxYes").textContent=yesLabel||t("msgBoxYes");
      wrap.querySelector(".msgBoxCancel").textContent=cancelLabel||t("msgBoxCancel");
      document.body.appendChild(wrap);
      var prev=document.activeElement;
      function done(v){
        document.removeEventListener("keydown",onKey,true);
        wrap.remove();
        if(prev&&prev.focus)try{prev.focus({preventScroll:true});}catch(e){}
        resolve(v);
      }
      function onKey(e){
        if(e.key==="Escape"){e.preventDefault();done(false);}
        if(e.key==="Enter"){e.preventDefault();done(true);}
      }
      document.addEventListener("keydown",onKey,true);
      wrap.querySelector(".msgBoxYes").onclick=function(){done(true);};
      wrap.querySelector(".msgBoxCancel").onclick=function(){done(false);};
      wrap.addEventListener("click",function(e){if(e.target===wrap)done(false);});
      wrap.querySelector(".msgBoxCancel").focus();
    });
  }
  var status = "", statusKey = "", serverCheckFailed = false, serverCheckBusy = false, serverRetryTimer = null, serverRetryAttempt = 0, msg = "", msgErr = false, spaces = null, accountBlocked = false, mode = "in", keep = {first:"",last:"",phone:"",gender:"",email:""};
  /* Wallet asset state must exist before the first loadUserPrefs()
     call below: loadUserPrefs -> applyTheme starts loading the
     theme wallet immediately. Initialising these only beside the
     wallet renderer (much later in the file) made that first call
     throw on undefined state and stopped auth.js before render(),
     leaving a blank page with no wallet (5.01 / DEV 3.11). */
  var walletLoadingAssets = {}, walletLoadingPromises = {};
  /* ورژن 2.82: Davoud liked the email-sent message under its
     invitation and said every message should be like that, not in a
     top banner. Remember the clicked action and its section; after
     each render the green/red message is inserted under that action
     (or at the end of its section if the row is gone) and scrolled
     into view only when it is off-screen. msgSeq bumps on each msg
     assignment so re-renders of the same message do not yank. */
  var msgSeq = 0, shownMsgSeq = 0;
  var lastActionAnchor = "", lastActionSection = "";
  /* Busy feedback for the tapped action button: a busy
     message under it at once, re-inserted after any re-render
     while the action runs, replaced by success/error. The
     button text itself never changes. */
  var actionFeedback = null;
  var ACTION_BUTTONS = "#orgPayPeriodSave,#branchPayPeriodSave,"+
    "[data-save-pay-period],[data-save-financial],#branchSave,"+
    "[data-save-org],[data-save-member],[data-save-access-card],"+
    "[data-save-photo-location],#accessMatrixSave,#customRoleSave,"+
    "#specialCommissionSave,#inviteSend,#inviteCopy,#inviteShare,"+
    "#inviteTemplateSave,#inviteTemplateReset,#saleSaveBtn,"+
    "#manualClockSaveBtn,[data-save-pay-item],#clockPunchBtn,"+
    "#clockPhotoKeepBtn,#profileSave,#saveSettingsBtn,#pwChangeBtn,"+
    "#createOrgBtn,#backupBtn,#emailBackupBtn,#importBtn,"+
    "#restoreConfirmBtn,[data-accept-invite],[data-send-pending],"+
    "#supaIn,#supaUp,#supaResetSend,#supaResetSave";
  function insertActionFeedback(){
    if(!actionFeedback)return;
    /* 5.60: «دکمه متنش تغییر نکند» — the button keeps its own
       text (disabled while working); the single busy indication
       is the message under the button, replaced by the
       success/error message when the action finishes. */
    var target=null;
    try{target=actionFeedback.anchor?
      document.querySelector(actionFeedback.anchor):null;}catch(e){}
    if(target){
      target.disabled=true;
      target.setAttribute("aria-busy","true");
    }
    var old=document.getElementById("actionFeedback");
    if(old&&old.parentNode)old.parentNode.removeChild(old);
    var el=document.createElement("div");
    el.id="actionFeedback";
    el.className="msg inlineMsg busy";
    el.setAttribute("role","status");
    el.textContent=t("actionWorking");
    var row=target&&target.closest?
      target.closest(".branchRow,.spaceRow,.orgItem"):null;
    if(row&&row.parentNode)row.parentNode.insertBefore(el,row.nextSibling);
    else if(target&&target.parentNode)
      target.parentNode.insertBefore(el,target.nextSibling);
    else{
      var sec=(actionFeedback.section&&
        document.getElementById(actionFeedback.section))||host;
      if(sec)sec.appendChild(el);
    }
    openFoldAncestors(el);
  }
  function beginActionFeedback(el,seqAtClick){
    if(msgSeq!==seqAtClick)return; /* already finished with a message */
    actionFeedback={anchor:lastActionAnchor,section:lastActionSection};
    insertActionFeedback();
    /* 5.60: a save must never sit on «در حال انجام…» forever
       (Davoud: «ولی گیر کرده»). If no success/error message has
       replaced the busy note within 30s, show a plain timeout
       error under the button instead. Backup/restore may
       legitimately run longer, so they are exempt. */
    var mine=actionFeedback;
    if(!/#(backupBtn|importBtn|restoreConfirmBtn|emailBackupBtn)$/
        .test(mine.anchor||""))
      setTimeout(function(){
        if(actionFeedback===mine&&!msg){
          actionFeedback=null;
          msgSeq++;msg=t("actionTimeout");msgErr=true;render();
        }
      },30000);
  }
  /* Bounded wait for a save chain: resolves/rejects with the
     chain, or rejects with ACTION_TIMEOUT after ms. */
  function withTimeout(promise,ms){
    return new Promise(function(resolve,reject){
      var done=false;
      var timer=setTimeout(function(){
        if(done)return; done=true;
        var err=new Error("ACTION_TIMEOUT");
        err.code="ACTION_TIMEOUT"; err.timeout=true; reject(err);
      },ms);
      Promise.resolve(promise).then(function(v){
        if(done)return; done=true; clearTimeout(timer); resolve(v);
      },function(e){
        if(done)return; done=true; clearTimeout(timer); reject(e);
      });
    });
  }
  function cssEsc(v){ return window.CSS&&CSS.escape?CSS.escape(v):String(v).replace(/["\\]/g,"\\$&"); }
  host.addEventListener("input",function(ev){
    var el=ev.target;
    if(msg&&!msgErr&&el&&el.type!=="search"){
      msg="";var gm=document.getElementById("globalMsg");
      if(gm&&gm.parentNode)gm.parentNode.removeChild(gm);
    }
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
    if(el.hasAttribute&&el.hasAttribute("data-org-tab")){
      /* 5.56: bottom nav is delegated here, once, so a render/bind
         failure in one tab can never leave the nav dead. Switch and
         mark selected immediately, then render. */
      lastActionAnchor=""; lastActionSection="";
      var tabId=el.getAttribute("data-org-tab");
      if(tabId&&tabId!==orgTab){
        try{ syncInviteDraftFromDom(); }catch(e){}
        orgTab=tabId; savePref("org-tab",orgTab);
        Array.prototype.forEach.call(
          document.querySelectorAll("[data-org-tab]"),function(b){
            var on=b.getAttribute("data-org-tab")===tabId;
            b.classList.toggle("on",on); b.classList.toggle("sel",on);
            b.setAttribute("aria-selected",on?"true":"false"); });
        try{ render(); }catch(e){
          if(window.console)console.error("tab render",tabId,e); }
        if(orgTab==="user") scrollUserPanel();
        else window.scrollTo({top:0,behavior:"smooth"});
      }
      return; }
    var sec=el.closest?el.closest("section[id],.card[id],form[id]"):null;
    if(sec)lastActionSection=sec.id;
    if(el.matches&&el.matches(ACTION_BUTTONS)&&!el.disabled){
      var seqAtClick=msgSeq, btnEl=el;
      setTimeout(function(){beginActionFeedback(btnEl,seqAtClick);},0);
    }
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
  var branchRows = [], inviteRows = [], myInviteRows = [], memberRows = [], orgMemberRows = [], inviteMemberRows = [], inviteMemberLoadFailed = false, photoPolicyRows = [], locationPolicyRows = [], geofencePolicyRows = [], financialRows = [], financialLoadFailed = false, specialCommissionRows = [], editingSpecialCommissionId = "", specialCommissionBusy = false, editingFinancialId = null, editingBranch = null, editingMemberId = null, editingCustomRoleId = null, accessTypeSel = "invite", accessRoleSel = "employee", accessPersonSel = "", accessPersonTypeSel = "invite", memberAccessPermRows = [], inviteSetupNeeded = false, inviteeOrgRows = {}, inviteeLoadFailed = false;
  var inviteEmailState = {};
  var inviteNoticeOpen=false, inviteNoticeShownFor="", inviteNoticeId="";
  /* ورژن 2.35: پشتیبان‌گیری / برگرداندن پشتیبان (restore-backup.js) */
  var backupState = {dest:"",branch:"",branches:{},parsed:null,fileName:"",
    busy:false,status:"",statusErr:false,emailTick:false,email:""};
  var orgSearch = "";
  var orgListSearch="", orgListShown=50, editingOrgId="";
  var memberFilters = {invitees:{q:"",role:"",branch:"",inviter:"",shown:50},orgMembers:{q:"",role:"",branch:"",inviter:"",shown:50},inviteMembers:{q:"",role:"",branch:"",inviter:"",shown:50}};
  var orgPickerOpen = false, createOrgOpen = false;
  /* ورژن 2.34: per-user preferences (Davoud Dec 20 19:43: he pinned
     Berre and the pin showed in Elina's account on the same device).
     Pins/recents/selected org/space/tab were stored under shared
     device keys, so every account on the phone shared them. They are
     now keyed by the signed-in user id; the old shared keys are
     removed (not migrated: whose pin it was is unknown, and giving
     it to whoever loads first would keep the leak). Language is
     handled the same way in app.js. */
  var selectedOrgId = "", selectedSpace = "", orgTab = "clock", entryTabPending = true, entryFocusPending = false;
  /* Update-refresh restore: snapshot taken just before an update
     reload (see checkAppVersion below) so the user's place, open
     sections and typed-but-unsaved fields survive the refresh.
     Passwords and files are never snapshotted. */
  var updateRestoreKey = "wg-update-restore:" + location.pathname;
  var updateRestore = null;
  try {
    updateRestore = JSON.parse(sessionStorage.getItem(updateRestoreKey) || "null");
    if (!updateRestore || Date.now() - (updateRestore.at || 0) > 10 * 60 * 1000)
      updateRestore = null;
  } catch (e) { updateRestore = null; }
  var updateRestoreFieldsDone = {}, updateRestoreStateDone = false, updateRestoreScrollDone = false;
  var updateRestoreRevealed = false;
  /* Unsaved fields captured just before switching organization
     (فضاهای من) and restored once after the new org renders, so
     typed-but-unsaved values survive the switch everywhere.
     Passwords/files and transient searches are never captured;
     the per-organization invite template text is not carried. */
  var orgSwitchFields = null;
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
  /* Davoud Dec 23: تم در تنظیمات، کشوی تنظیمات ظاهری؛
     per-user saved, light cheerful themes only. */
  var THEMES=["mint","sky","sunny","lavender","rose","turquoise","purple","sunset","pink","gold","forest","ocean","gray","night"];
  var THEME_STR={
    en:{title:"Appearance settings",note:"Choose a theme. It is saved for your account on this device.",
      mint:"Mint",sky:"Sky blue",sunny:"Sunny peach",lavender:"Lavender",rose:"Rose",turquoise:"Turquoise",purple:"Purple",sunset:"Sunset orange",pink:"Pink",gold:"Gold",forest:"Forest green",ocean:"Ocean blue",gray:"Modern gray",night:"Night dark",saved:"Theme saved."},
    fa:{title:"تنظیمات ظاهری",note:"یک تم انتخاب کنید. برای حساب شما روی همین گوشی ذخیره می‌شود.",
      mint:"نعنایی",sky:"آبی آسمانی",sunny:"هلویی آفتابی",lavender:"یاسی",rose:"صورتی",turquoise:"فیروزه‌ای",purple:"بنفش",sunset:"غروب نارنجی",pink:"صورتی",gold:"طلایی",forest:"سبز جنگلی",ocean:"آبی اقیانوسی",gray:"خاکستری مدرن",night:"تیره شب",saved:"تم ذخیره شد."},
    tr:{title:"Görünüm ayarları",note:"Bir tema seçin. Hesabınız için bu cihazda kaydedilir.",
      mint:"Nane",sky:"Gök mavisi",sunny:"Güneşli şeftali",lavender:"Lavanta",rose:"Gül",turquoise:"Turkuaz",purple:"Mor",sunset:"Gün batımı turuncusu",pink:"Pembe",gold:"Altın",forest:"Orman yeşili",ocean:"Okyanus mavisi",gray:"Modern gri",night:"Gece koyu",saved:"Tema kaydedildi."},
    fr:{"title":"Paramètres d’apparence","note":"Choisissez un thème. Il est enregistré pour votre compte sur cet appareil.","mint":"Menthe","sky":"Bleu ciel","sunny":"Pêche ensoleillée","lavender":"Lavande","rose":"Rose","turquoise":"Turquoise","purple":"Violet","sunset":"Orange couchant","pink":"Rose","gold":"Doré","forest":"Vert forêt","ocean":"Bleu océan","gray":"Gris moderne","night":"Nuit sombre","saved":"Thème enregistré."},
    az:{"title":"Görünüş parametrləri","note":"Tema seçin. Hesabınız üçün bu cihazda saxlanılır.","mint":"Nanə","sky":"Səma mavisi","sunny":"Günəşli şaftalı","lavender":"Lavanda","rose":"Çəhrayı","turquoise":"Firuzəyi","purple":"Bənövşəyi","sunset":"Gün batımı narıncısı","pink":"Çəhrayı","gold":"Qızılı","forest":"Meşə yaşılı","ocean":"Okean mavisi","gray":"Müasir boz","night":"Gecə tünd","saved":"Tema saxlanıldı."},
    es:{"title":"Ajustes de apariencia","note":"Elige un tema. Se guarda para tu cuenta en este dispositivo.","mint":"Menta","sky":"Azul cielo","sunny":"Melocotón soleado","lavender":"Lavanda","rose":"Rosa","turquoise":"Turquesa","purple":"Púrpura","sunset":"Naranja atardecer","pink":"Rosa","gold":"Dorado","forest":"Verde bosque","ocean":"Azul océano","gray":"Gris moderno","night":"Noche oscura","saved":"Tema guardado."},
    ru:{"title":"Настройки внешнего вида","note":"Выберите тему. Она сохраняется для вашей учётной записи на этом устройстве.","mint":"Мятная","sky":"Небесно-голубая","sunny":"Солнечный персик","lavender":"Лавандовая","rose":"Розовая","turquoise":"Бирюзовая","purple":"Фиолетовая","sunset":"Закатная оранжевая","pink":"Розовая","gold":"Золотая","forest":"Лесная зелёная","ocean":"Океанская синяя","gray":"Современная серая","night":"Тёмная ночь","saved":"Тема сохранена."},
    ar:{"title":"إعدادات المظهر","note":"اختر سمة. تُحفظ لحسابك على هذا الجهاز.","mint":"نعناعي","sky":"أزرق سماوي","sunny":"خوخي مشمس","lavender":"خزامي","rose":"وردي","turquoise":"فيروزي","purple":"بنفسجي","sunset":"برتقالي الغروب","pink":"وردي","gold":"ذهبي","forest":"أخضر غابي","ocean":"أزرق محيطي","gray":"رمادي حديث","night":"ليلي داكن","saved":"حُفظت السمة."},
    pa:{"title":"ਦਿੱਖ ਸੈਟਿੰਗਾਂ","note":"ਥੀਮ ਚੁਣੋ। ਇਹ ਇਸ ਡਿਵਾਈਸ ਤੇ ਤੁਹਾਡੇ ਖਾਤੇ ਲਈ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ।","mint":"ਪੁਦੀਨਾ","sky":"ਅਸਮਾਨੀ ਨੀਲਾ","sunny":"ਧੁੱਪ ਵਾਲਾ ਆੜੂ","lavender":"ਲੈਵੈਂਡਰ","rose":"ਗੁਲਾਬੀ","turquoise":"ਫਿਰੋਜ਼ੀ","purple":"ਜਾਮਨੀ","sunset":"ਸੂਰਜ ਡੁੱਬਣ ਸੰਤਰੀ","pink":"ਗੁਲਾਬੀ","gold":"ਸੁਨਹਿਰੀ","forest":"ਜੰਗਲੀ ਹਰਾ","ocean":"ਸਮੁੰਦਰੀ ਨੀਲਾ","gray":"ਆਧੁਨਿਕ ਸਲੇਟੀ","night":"ਰਾਤ ਹਨੇਰੀ","saved":"ਥੀਮ ਸੰਭਾਲਿਆ ਗਿਆ।"},
    hi:{"title":"रूप सेटिंग","note":"थीम चुनें। यह इस डिवाइस पर आपके खाते के लिए सहेजी जाती है।","mint":"पुदीना","sky":"आसमानी नीला","sunny":"धूप वाला आड़ू","lavender":"लैवेंडर","rose":"गुलाबी","turquoise":"फ़िरोज़ी","purple":"बैंगनी","sunset":"सूर्यास्त नारंगी","pink":"गुलाबी","gold":"सुनहरी","forest":"जंगल हरी","ocean":"समुद्री नीली","gray":"आधुनिक धूसर","night":"रात गहरी","saved":"थीम सहेजी गई।"},
    zh:{"title":"外观设置","note":"选择主题。它会为您的账户保存在此设备上。","mint":"薄荷","sky":"天蓝","sunny":"阳光桃","lavender":"薰衣草","rose":"玫瑰","turquoise":"青绿","purple":"紫色","sunset":"日落橙","pink":"粉色","gold":"金色","forest":"森林绿","ocean":"海洋蓝","gray":"现代灰","night":"深夜","saved":"主题已保存。"},
    it:{"title":"Impostazioni aspetto","note":"Scegli un tema. Viene salvato per il tuo account su questo dispositivo.","mint":"Menta","sky":"Azzurro cielo","sunny":"Pesca soleggiata","lavender":"Lavanda","rose":"Rosa","turquoise":"Turchese","purple":"Viola","sunset":"Arancio tramonto","pink":"Rosa","gold":"Oro","forest":"Verde foresta","ocean":"Blu oceano","gray":"Grigio moderno","night":"Notte scura","saved":"Tema salvato."},
    tl:{"title":"Mga setting ng hitsura","note":"Pumili ng tema. Naka-save ito para sa account mo sa device na ito.","mint":"Mint","sky":"Asul langit","sunny":"Maliwanag na peach","lavender":"Lavender","rose":"Rosas","turquoise":"Turquoise","purple":"Lila","sunset":"Kahel na paglubog","pink":"Rosas","gold":"Ginto","forest":"Berdeng gubat","ocean":"Asul karagatan","gray":"Modernong abo","night":"Madilim na gabi","saved":"Na-save ang tema."},
    uk:{"title":"Налаштування вигляду","note":"Виберіть тему. Вона зберігається для вашого облікового запису на цьому пристрої.","mint":"М’ятна","sky":"Небесно-блакитна","sunny":"Сонячний персик","lavender":"Лавандова","rose":"Рожева","turquoise":"Бірюзова","purple":"Фіолетова","sunset":"Західна помаранчева","pink":"Рожева","gold":"Золота","forest":"Лісова зелена","ocean":"Океанська синя","gray":"Сучасна сіра","night":"Темна ніч","saved":"Тему збережено."}};
  function themeStr(k){ var d=THEME_STR[lang()]||THEME_STR.en;
    return d[k]||THEME_STR.en[k]||k; }
  function currentTheme(){
    var v=""; try{ var k=prefKey("theme");
      v=k?localStorage.getItem(k)||"":""; }catch(e){}
    return THEMES.indexOf(v)>=0?v:"mint"; }
  function applyTheme(){
    try{ document.documentElement.setAttribute("data-theme",
      currentTheme()); }catch(e){}
    if(typeof loadWalletLoadingAssets==="function")
      loadWalletLoadingAssets(currentTheme()); }

  /* Davoud Dec 27: sectional themes like Windows — user picks an
     accent colour per main tab/section; base theme remains. */
  var SECTION_IDS=["clock","report","invites","orgs","definitions","settings","user"];
  var SECTION_LABEL_KEY={clock:"clockTab",report:"reportTab",invites:"invites",
    orgs:"orgsTab",definitions:"definitionsTab",settings:"settings",user:"userTab"};
  var SECTION_PRESETS=["#00897b","#1e88e5","#8e24aa","#d81b60","#fb8c00","#43a047","#c49002","#546e7a"];
  var SECTION_STR={"en": {"title": "Section colours", "note": "Pick a colour for each section, like Windows. The base theme stays.", "custom": "Custom", "reset": "Reset", "resetAll": "Reset all sections"}, "fa": {"title": "رنگ بخش‌ها", "note": "برای هر بخش یک رنگ انتخاب کنید، مثل ویندوز. تم اصلی می‌ماند.", "custom": "دلخواه", "reset": "بازنشانی", "resetAll": "بازنشانی همه بخش‌ها"}, "tr": {"title": "Bölüm renkleri", "note": "Windows gibi her bölüm için bir renk seçin. Ana tema kalır.", "custom": "Özel", "reset": "Sıfırla", "resetAll": "Tüm bölümleri sıfırla"}, "fr": {"title": "Couleurs des sections", "note": "Choisissez une couleur par section, comme Windows. Le thème de base reste.", "custom": "Personnalisée", "reset": "Réinitialiser", "resetAll": "Tout réinitialiser"}, "az": {"title": "Bölmə rəngləri", "note": "Windows kimi hər bölmə üçün rəng seçin. Əsas tema qalır.", "custom": "Fərdi", "reset": "Sıfırla", "resetAll": "Bütün bölmələri sıfırla"}, "es": {"title": "Colores de sección", "note": "Elige un color para cada sección, como Windows. El tema base se mantiene.", "custom": "Personalizado", "reset": "Restablecer", "resetAll": "Restablecer todo"}, "ru": {"title": "Цвета разделов", "note": "Выберите цвет для каждого раздела, как в Windows. Базовая тема остаётся.", "custom": "Свой", "reset": "Сбросить", "resetAll": "Сбросить все разделы"}, "ar": {"title": "ألوان الأقسام", "note": "اختر لونًا لكل قسم، مثل ويندوز. تبقى السمة الأساسية.", "custom": "مخصص", "reset": "إعادة تعيين", "resetAll": "إعادة تعيين الكل"}, "pa": {"title": "ਭਾਗ ਰੰਗ", "note": "Windows ਵਾਂਗ ਹਰ ਭਾਗ ਲਈ ਰੰਗ ਚੁਣੋ। ਮੁੱਖ ਥੀਮ ਰਹਿੰਦੀ ਹੈ।", "custom": "ਕਸਟਮ", "reset": "ਰੀਸੈੱਟ", "resetAll": "ਸਾਰੇ ਭਾਗ ਰੀਸੈੱਟ ਕਰੋ"}, "hi": {"title": "खंड रंग", "note": "Windows की तरह हर खंड के लिए रंग चुनें। मूल थीम रहती है।", "custom": "कस्टम", "reset": "रीसेट", "resetAll": "सभी खंड रीसेट करें"}, "zh": {"title": "分区颜色", "note": "像 Windows 一样为每个分区选择颜色。基础主题保持不变。", "custom": "自定义", "reset": "重置", "resetAll": "重置所有分区"}, "it": {"title": "Colori sezioni", "note": "Scegli un colore per ogni sezione, come Windows. Il tema base resta.", "custom": "Personalizzato", "reset": "Ripristina", "resetAll": "Ripristina tutto"}, "tl": {"title": "Kulay ng seksyon", "note": "Pumili ng kulay para sa bawat seksyon, tulad ng Windows. Mananatili ang base theme.", "custom": "Custom", "reset": "I-reset", "resetAll": "I-reset lahat"}, "uk": {"title": "Кольори розділів", "note": "Оберіть колір для кожного розділу, як у Windows. Базова тема лишається.", "custom": "Власний", "reset": "Скинути", "resetAll": "Скинути всі розділи"}};
  function sectionStr(k){ var d=SECTION_STR[lang()]||SECTION_STR.en;
    return d[k]||SECTION_STR.en[k]||k; }
  function sectionAccents(){
    try{ var k=prefKey("section-accents");
      var v=k?JSON.parse(localStorage.getItem(k)||"{}"):{};
      return (v&&typeof v==="object")?v:{}; }catch(e){ return {}; } }
  function saveSectionAccents(v){ savePref("section-accents",JSON.stringify(v)); }
  function sectionAccent(id){
    var v=sectionAccents()[id||orgTab];
    return /^#[0-9a-fA-F]{6}$/.test(v||"")?v:""; }
  function accentOnColor(hex){
    var c=[1,3,5].map(function(i){return parseInt(hex.substr(i,2),16)/255;})
      .map(function(x){return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);});
    var lum=0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
    return lum>0.35?"#1a1a1a":"#ffffff"; }
  function applySectionAccent(){
    try{
      var root=document.documentElement, acc=sectionAccent(orgTab);
      root.setAttribute("data-section",orgTab||"");
      if(acc){ root.setAttribute("data-section-accent","1");
        root.style.setProperty("--th-accent",acc);
        root.style.setProperty("--th-accent2",acc);
        root.style.setProperty("--th-border",acc);
        root.style.setProperty("--sec-on",accentOnColor(acc));
      } else { root.removeAttribute("data-section-accent");
        root.style.removeProperty("--th-accent");
        root.style.removeProperty("--th-accent2");
        root.style.removeProperty("--th-border");
        root.style.removeProperty("--sec-on"); }
    }catch(e){}
  }
  function sectionAccentsHtml(){
    var acc=sectionAccents();
    var rows=SECTION_IDS.map(function(id){
      var cur=acc[id]||"";
      var sw=SECTION_PRESETS.map(function(c){
        return '<button type="button" class="sectionSwatch'+
          (cur.toLowerCase()===c?" sel":"")+'" style="background:'+c+'"'+
          ' data-section-preset="'+id+'" data-color="'+c+'"'+
          ' aria-label="'+esc(t(SECTION_LABEL_KEY[id]))+" "+c+'"></button>';
      }).join("");
      return '<div class="sectionAccentRow"><span class="sectionAccentName">'+
        esc(t(SECTION_LABEL_KEY[id]))+'</span><span class="sectionSwatches">'+sw+
        '<label class="sectionCustom" title="'+esc(sectionStr("custom"))+'">'+
        '<input type="color" data-section-custom="'+id+'" value="'+(cur||"#00897b")+'"'+
        ' aria-label="'+esc(t(SECTION_LABEL_KEY[id]))+" "+esc(sectionStr("custom"))+'"></label>'+
        (cur?'<button type="button" class="smallBtn sectionReset" data-section-reset="'+id+'">'+
          esc(sectionStr("reset"))+'</button>':"")+
        '</span></div>';
    }).join("");
    return '<h3>'+esc(sectionStr("title"))+'</h3><p class="small">'+
      esc(sectionStr("note"))+'</p>'+rows+
      '<button type="button" class="smallBtn" id="sectionResetAll">'+
      esc(sectionStr("resetAll"))+'</button>';
  }
  function appearanceHtml(){
    var cur=currentTheme();
    var sw=THEMES.map(function(id){
      return '<button type="button" class="themeSwatch'+
        (id===cur?" sel":"")+'" data-theme-choice="'+id+'"'+
        ' aria-pressed="'+(id===cur)+'">'+
        '<span class="themeDots" data-theme-preview="'+id+'">'+
        '<i></i><i></i><i></i></span>'+
        '<span>'+esc(themeStr(id))+'</span>'+
        (id===cur?'<span class="themeCheck">✓</span>':"")+
        '</button>'; }).join("");
    return '<section class="card" id="appearanceCard">'+
      memberNestedFold("appearanceFold",themeStr("title"),
        '<p class="small">'+esc(themeStr("note"))+'</p>'+
        '<div class="themeGrid">'+sw+'</div>'+sectionAccentsHtml())+'</section>';
  }
  /* Davoud Dec 23: دکمه رفتن به دولوپر را همه کاربران ببینند،
     مدیر برنامه هم؛ در تنظیمات زیر تم ظاهری است. */
  function developerCardHtml(){
    return '<section class="card" id="developerCard"><h2>'+esc(t("developerTitle"))+'</h2>'+
      '<p class="small">'+esc(t("developerNote"))+'</p>'+
      '<a class="bigBtn light" href="https://ddehvan.github.io/workhours-group-dev/">'+esc(t("openDeveloper"))+'</a></section>';
  }
  function savePref(name, value){ var k=prefKey(name); if(!k) return;
    try { localStorage.setItem(k, value); } catch(e) {} }
  function removePref(name){ var k=prefKey(name); if(!k) return;
    try { localStorage.removeItem(k); } catch(e) {} }
  function loadUserPrefs(){
    var u=WGSupa.user(), uid=(u && u.id) || "";
    if(uid===prefsUserId) return;
    prefsUserId=uid;
    applyTheme();
    try { ["wg-pinned-orgs","wg-recent-orgs","wg-selected-org",
      "wg-selected-space","wg-org-tab"].forEach(function(k){
        localStorage.removeItem(k); }); } catch(e) {}
    selectedOrgId=""; selectedSpace=""; orgTab="clock"; entryTabPending=!!uid; entryFocusPending=false;
    pinnedOrgIds=[]; recentOrgIds=[];
    /* ورژن 2.51: همه تنظیمات مختص کاربر است و جدا ذخیره می‌شود
       (Davoud Dec 20: «کاربر ۲ تنظیمات را دستکاری میکند تنظیمات
       کاربر ۱ به هم میخورد»). Nothing of the previous signed-in
       user may leak into the next account on the same device:
       invite draft/template, filters, backup form, editing rows. */
    inviteDraft={orgId:"",name:"",email:"",role:"manager",branches:null,lang:"",langTouched:false,texts:{},settingsLang:"",settingsTouched:false,settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",pendingSendMode:false,orgChoiceId:"",emailMember:false,emailTick:false,emailTickFor:""};
    memberFilters={invitees:{q:"",role:"",branch:"",inviter:"",shown:50},orgMembers:{q:"",role:"",branch:"",inviter:"",shown:50},inviteMembers:{q:"",role:"",branch:"",inviter:"",shown:50}};
    backupState={dest:"",branch:"",branches:{},parsed:null,fileName:"",busy:false,status:"",statusErr:false,emailTick:false,email:""};
    orgSearch=""; orgPickerOpen=false; createOrgOpen=false;
    orgListSearch=""; orgListShown=50; editingOrgId="";
    editingBranch=null; editingMemberId=null; editingCustomRoleId=null; accessTypeSel="invite"; accessRoleSel="employee"; inviteeOrgRows={};
    inviteEmailState={}; branchRows=[]; inviteRows=[]; orgMemberRows=[]; inviteMemberRows=[]; inviteMemberLoadFailed=false;
    if(uid){
      try { selectedOrgId=localStorage.getItem(prefKey("selected-org"))||"";
        selectedSpace=localStorage.getItem(prefKey("selected-space"))||"";
        if(!PERSONAL_SPACE_ENABLED&&selectedSpace==="personal") selectedSpace="";
        orgTab="clock";
        if(updateRestore && updateRestore.uid===uid){
          if(updateRestore.orgTab) orgTab=updateRestore.orgTab;
          if(updateRestore.selectedOrgId) selectedOrgId=updateRestore.selectedOrgId;
          if(updateRestore.selectedSpace) selectedSpace=updateRestore.selectedSpace;
          entryTabPending=false; entryFocusPending=false;
          orgSearch=updateRestore.orgSearch||"";
          orgListSearch=updateRestore.orgListSearch||"";
          if(updateRestore.orgListShown)orgListShown=updateRestore.orgListShown;
          createOrgOpen=!!updateRestore.createOrgOpen;
          inviteNoticeOpen=!!updateRestore.inviteNoticeOpen;
          inviteNoticeShownFor=updateRestore.inviteNoticeShownFor||"";
          inviteNoticeId=updateRestore.inviteNoticeId||"";
          editingOrgId=updateRestore.editingOrgId||"";
          editingMemberId=updateRestore.editingMemberId||null;
          editingCustomRoleId=updateRestore.editingCustomRoleId||null;
          editingSpecialCommissionId=updateRestore.editingSpecialCommissionId||"";
          editingFinancialId=updateRestore.editingFinancialId||null;
          if(updateRestore.accessTypeSel)accessTypeSel=updateRestore.accessTypeSel;
          if(updateRestore.accessRoleSel)accessRoleSel=updateRestore.accessRoleSel;
          if(updateRestore.accessPersonSel)accessPersonSel=updateRestore.accessPersonSel;
          if(updateRestore.accessPersonTypeSel)accessPersonTypeSel=updateRestore.accessPersonTypeSel;
          msg=updateRestore.msg||""; msgErr=!!updateRestore.msgErr;
          lastActionAnchor=updateRestore.lastActionAnchor||"";
          lastActionSection=updateRestore.lastActionSection||"";
        } } catch(e) {}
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
  var inviteDraft = {orgId:"",name:"",email:"",role:"manager",branches:null,lang:"",langTouched:false,texts:{},settingsLang:"",settingsTouched:false,settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",pendingSendMode:false,orgChoiceId:"",emailMember:false,emailTick:false,emailTickFor:""};
  /* Personal invitation link (?invite=<uuid>): registration shows only for
     a valid pending invitation; public landing is sign-in only. */
  var inviteLinkId=""; try{ inviteLinkId=new URLSearchParams(location.search).get("invite")||""; }catch(e){}
  var inviteLink = inviteLinkId ? {state:"checking",email:"",org:""} : null;
  var forgotPassword = false, passwordRecovery = false, resetBusy = false;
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
    var base="https://ddehvan.github.io/workhours-group/";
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
      '<label class="f" for="orgPickerBtn">' + t("mySpaces") + '</label>' +
      '<button class="orgPickerBtn hybridChoiceBtn" id="orgPickerBtn" data-hybrid-choice="1" type="button" aria-haspopup="dialog" aria-expanded="' + orgPickerOpen + '">' +
      '<span class="orgPickerText"><strong>' + esc(currentSpaceLabel()) + '</strong>' +
      '<span>' + esc(currentSpaceMeta()) + '</span></span>' +
      '<span class="orgPickerChevron" aria-hidden="true">▾</span></button>' + sheet + '</div>';
  }
  /* ورژن 3.66: فضاهای من روی هدر است و تاشو نیست؛ انتخاب
     شخص در گزارش هم همیشه دیده می‌شود و تاشو نیست. */
  /* Exact approved GIF artwork, split into rear wallet / coins /
     front wallet so every coin is the same 38x38 dollar coin,
     falls in from above the frame at one constant speed with no
     standing pause, and disappears only after it has fully
     entered behind the wallet front. Stage is the GIF panel
     cropped to 240 wide and extended upward: 240x420. */
  var WALLET_COIN_SRC="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACYAAAAmCAYAAACoPemuAAAKj0lEQVR42pWYW2xcV7nHf2vtNXtvj2PHdiZO4kubOHFqTypyo0RNQHUCQrwUVWrhAQQIhEBFQqIPRYiLeOEIRBG8IHQ4N8RN4py0UtWKB6hamZa0CuA0aZNJiF0njWNn6kzixI7nsi9rnYe19/aMLwKWtB9mz17r+6/v8v8uolw1rLfiOKYtHxOGDu+88APuvfMrJicuE4UeKtfA9QVdPZ7p7HTYmm/de7MKi4sxd243RFA32Z7ePp/+D36bHY9+ic3uZoK6shuEXCNfrAZmjP3t+SHzp89y7U+fyQDlOwLu25k3A/11encourvAcdc52Gh0DLdvQa3mcPGC4NrVqgjq9uwU4MjjTxM0XIwxCCE2BpZ+4HoBl557hgsvfIegbnB9weFi3gwWIwrbEhCRhhj0+gpHCBAOkDzBYszUlOH1UzoDePCT32PHo18iL3owsWi5YAbMGIN0NHGuxvkfHmZy4nJ6OzN2wlDYAUSgA7tRKkCtgNTJgZJV76Om710LcPxPHlOXlgXA8OG97HrsJFv2jlCrOjiOswIs1ZT27mWgUi3t/1CEdEA3msBoqNzUzN+IaCz4LCzUW7TV3e3jdVtzF7YkewKN1itnlM4GmfZ6+3wOPHmazl370LFECIEoVzUYg3AM535SzEAdPSZN8ZDC1BLVAkFozVGeXguiea0GO3zIo38gzi4IIPNQuQHPPxtk4E588zJRV58FV16Ocf2IS889w5v/9+0WULoKMvHJIDrADXMwE7ZDvAlmArfdWTeq4oZm4Q7M34iyi7zvmKKwTWIaGmNAelCZXwE3fHgv+58qYbRE3I4bzJ8+y8s/PgLA2IedVlCbupiVT9G/b3iN8HdffYn7cr/Y0PlRgJQE90KmpgylizmKoyHF/QoTYMHlYWba4Q+/r4mgbjj4ye8x8vjTyLvBXd7+3SMA7BlpN8X9irgGUtpompVP0T/0fqhFa577H3qCa+HnEdgIFGLlATAhmIbG9R2K+xVHHpaULuYonYsQrv1OV2FwKOboMWkALrzwHW5dvoS88eJ/MD9Xx/UFY480ILaRpTUEjQOJpm6tzwnc4v6HjsOmLtBpSK6iDAEmtr41uNMwdsKsAWdqMPKgorfPp7rkcuX5TyAnn/83AI4ek8btdNARCE8yW3ZafGrD1aYI7uwkCGLCxsacJiXouqawTWbgKvMg3MSkDoydMCbfETA5cRl5L6jR2+fzwKiNQKkgXNZMnmnwT62aJapf/TLmP/+9gdZW22Yd4m0GVxwNeetURFi1MnUDCtsk9+3ME4UeMgo9dm93jONJe5iSTE5GK5H3T2jM7bpKmhNl3jq0cBJwZh1wkeaBUZsnJyejFUI2mtF9xqhcA5nvCBgsRqA1Ulptladh+xC4+bPMXpiENrUuoDQyS3+tEIUe5SXDmy8rSmciKreaUtIqcCIGx5NsH4LytJUpFRBC346Y3j4f1dXj0bPFQGhTRnnOASKGhxWE0O/+hNkLTXRRi6BN8e6rL3HyR//L7XCZpSVFR4eV/t/PBXRutmiG+kIee8KlsMUGQBqtQth0NTysKE9HlG86DN4foyNw8tDZ6SA7Ox0jlcySceWKoLvbJ5dPbnrvDv1L3yV47YdWe4mWfv79/+F2uAyQgQLYO2DNsrQkOHtRUas5VmtrGBhyeZs5KleaKgstGeivGzXQXwdcpIA4gIWFOtuHAOFi0NktXXWWrbcmoO7w0i8DIAfAQE/Ao4/nefG5KlHo8anPQ62mqFwRTJSq2XerlwGEkHjddcrTEAcKR1g/6+jyUB1dntWzA3E9thXFDkVWLqTLAddxiANIy5alJcGeo+0MDkXZZ4UtgIwZHIL9H3KJGzE0mbFlaSurPB0RhzGO70AM2woBqq0tzpxzcdn6V2d7vBZY8ls0maWjw3Dp7YiB/qj1W2VLJBmDzLH2rOxMbWUlsgt+6oMOkn9haQ3ShT0j7SzetbcpLxl+c9Lh+m2X8pLhv34e8McXFTPXEt+Sa6PyHy1jYtS/skEIWygeH4u4djXi3N/dFscHmJ7Lce7vEeOvbxyV/1iOg6zVHFtsaTK1vldx140kIax5ch584csuT34h4tCDku0drRJTsGcvKsZfEetHZeK371VcYEU2wN17IJfuNEBY1ndy9oT03frXsbcnguIhxROfNjz5VRudAGNHcxnQzs2CM+e1zYnOOmlKSCsLK9vEFmyt5iCvz/rC2tV2PN3dPo0FH4zewP5WiMwDgS1bcp79b3uH4KOPRnzkY63BsCGXGU1jwae728dJknkCVsjFxZi4obNKtbDLsLBQJ1iO172lBp49KXjzZUVQj7MmY3Vp3ZK92ixlrL5csByzsFCnsMuAWbHQ9VkfNT9XZ+GOR2ErmMDmqklgaspQPCAhXqu5uXcN46cC9p52yHcEdPV4XL/tAoZnfys5cz60FHDXcGA0otDrYoJVzq8kU1NWs307LD2llc3iokFFocdMSYnCcW2M0Tj+SnIdHtbWTKuw5TsChHSZnAOjFRDTudlKHT8VI6S9/YFRG5XN2kq5sLlYcDyJrmukL5k8H4j5uRilcg0mSgEPfsDF8Wwp/MCoZePzf1EcPK4xjZXU5Djw2c85TE1FXJ/101EA03O5BExEV49HcTRk5EHXEmUTVRgDQknOvyaBiAdGFTrSmc+VLuaIQoXa5LZxr17j/F+UOPjhyOiqDYL3HVOMvxJTuCoZHLJOLqXVnus7FA9B8VDq5C4/e6ZBFHp88SsuOMbSfz0BIpoIOg8z04J3yjFjJxROznKj9CUzV4WYn6uiciCHH/sWABOlKpUbltl1AIVeOPKw5PQbmplpx0ZhcmMTW6DpQ9Kdl5cMutH0PuG+NIDSjuj0G5ojD0sKvUlnr2y7d/oNq7nhw3uRuz/+DYYP7yWoG8ZfEUJrMMIGwuBOk4ErnYkgByLXWscn7oTrCwZ6AkzTe2MSjeVskVE6E2WgBncaTDpucOGt15WYn6uzyW1j12MnV/rK0z8d415Q4+FD7aQmFcI2JjNXRdYDpE0rxg5VSOr7KLGqUonpkvYPIam8p3nrVJR15YM7zUrTm4fSmUiMvxxng5aRx59GzC5FtOXjrBNPml6Kh5RJzSE9yzkX/uqxsFCnu9unsMuwrRDg5pOUJiTIBKyBoBrzXsWlckVke/Y91MBtd1rGBDPTjvjD72uknfj7v/42QV2tzC6axwTN4AhAR8kwRELlJsyUVMtsonl+sXpu0d3tM1iMKGy12tVRYn5/Lajhr/2ZvOhJZhdVY80iBEJq3nnhBxm4PSPtHB+LTK5jxZmla/NlWIXyTYelO401TO911+no8ti+Nc5K9Gx85YGO4dxrSkyUqhmo3V99lU2q0DztMU1DO9aA6+3zrbPeHxtgZeYgk6pZyLV5NX0XWopIAeFA5QZi/BXB/Fw9i8AUVBTSOh9rnSiC64VZQNxZ1qhcgz0j7YzuM/QPxEaqJuffYKqYmt6Gp6YyjzjzN8W1q1WaJ4q7P/4Ny3GJpjacwaa3d/2IW5cvceX5T7QMhXv7fHZvd1LnN07OwfESx09YXscQ1WMWlx2RjqGmb2iqSy4q12D48F7ue+TX9B45QKOeS+intab7fw4jgBs5U4wBAAAAAElFTkSuQmCC";
  /* walletLoadingAssets/Promises are initialised near the top,
     before loadUserPrefs() first runs; do not reset them here or
     an in-flight theme-asset load would be forgotten. */
  function loadWalletLoadingAssets(theme){
    if(!walletLoadingAssets) walletLoadingAssets={};
    if(!walletLoadingPromises) walletLoadingPromises={};
    if(walletLoadingAssets[theme]) return Promise.resolve(walletLoadingAssets[theme]);
    if(walletLoadingPromises[theme]) return walletLoadingPromises[theme];
    walletLoadingPromises[theme]=fetch("wallet-loading-"+theme+".json")
      .then(function(r){ if(!r.ok) throw new Error("wallet loading asset"); return r.json(); })
      .then(function(data){ walletLoadingAssets[theme]=data;
        var el=document.getElementById("globalWalletLoading");
        if(el&&currentTheme()===theme){ el.dataset.theme=theme; el.innerHTML=walletLoadingHtml(); }
        return data; })
      .catch(function(){ delete walletLoadingPromises[theme]; return null; });
    return walletLoadingPromises[theme];
  }

  var sectionWalletCache={};
  function recolorWalletSrc(src,accent,darken){
    return new Promise(function(resolve){
      var img=new Image();
      img.onload=function(){ try{
        var cv=document.createElement("canvas");cv.width=img.width;cv.height=img.height;
        var ctx=cv.getContext("2d");ctx.drawImage(img,0,0);
        var d=ctx.getImageData(0,0,cv.width,cv.height),px=d.data;
        var tr=parseInt(accent.substr(1,2),16),tg=parseInt(accent.substr(3,2),16),tb=parseInt(accent.substr(5,2),16);
        for(var i=0;i<px.length;i+=4){ if(!px[i+3])continue;
          var r=px[i],g=px[i+1],b=px[i+2];
          if(r>210&&g>180&&b<215&&r>b+35)continue;
          var lum=(r*299+g*587+b*114)/1000, f=Math.max(.3,Math.min(1.5,lum/110))*darken;
          px[i]=Math.min(255,tr*f);px[i+1]=Math.min(255,tg*f);px[i+2]=Math.min(255,tb*f); }
        ctx.putImageData(d,0,0);resolve(cv.toDataURL("image/png"));
      }catch(e){resolve(src);} };
      img.onerror=function(){resolve(src);}; img.src=src;
    });
  }
  function sectionWalletAssets(theme,assets){
    var acc=sectionAccent(orgTab); if(!acc||!assets.rear)return assets;
    var key=theme+"|"+acc;
    if(sectionWalletCache[key])return sectionWalletCache[key];
    sectionWalletCache[key]={rear:assets.rear,front:assets.front};
    Promise.all([recolorWalletSrc(assets.rear,acc,.55),
                 recolorWalletSrc(assets.front,acc,1)]).then(function(r){
      sectionWalletCache[key]={rear:r[0],front:r[1]};
      var el=document.getElementById("globalWalletLoading");
      if(el&&sectionAccent(orgTab)===acc)el.innerHTML=walletLoadingHtml();
    });
    return sectionWalletCache[key];
  }
  function walletLoadingHtml(){
    var theme=currentTheme(), assets=sectionWalletAssets(theme,walletLoadingAssets[theme]||{});
    if(!assets.rear) loadWalletLoadingAssets(theme);
    var coins=[["coinLane1","coinPhase1"],["coinLane2","coinPhase2"],
      ["coinLane3","coinPhase3"],["coinLane1","coinPhase4"],
      ["coinLane2","coinPhase5"],["coinLane3","coinPhase6"]].map(function(c){
        return '<img class="walletCoinGif '+c[0]+' '+c[1]+'" src="'+WALLET_COIN_SRC+'" alt="" draggable="false">';
      }).join("");
    return '<span class="walletLoading" aria-hidden="true">'+
      (assets.rear?'<img class="walletRearGif" src="'+assets.rear+'" alt="" draggable="false">':"")+
      coins+
      (assets.front?'<img class="walletFrontGif" src="'+assets.front+'" alt="" draggable="false">':"")+'</span>';
  }
  function serverLoadingHtml(){ return walletLoadingHtml(); }
  /* Davoud Dec 25: the approved coins-into-wallet animation is the
     loading sign everywhere a wait can happen, with no
     "checking server" text beside it. Network waits come from
     supabase-client (wg-loading); local waits (camera/GPS, email,
     backup, saves) are read from the busy flags on every render.
     Only one wallet is shown, centred and half the former
     size; there are no inline copies in header, card or photo.
     Davoud Dec 25: full load is wallet only on an empty screen
     until loading is complete; small load keeps the elements
     visible under a small wallet overlay. */
  var networkLoading = false, fullLoadingCount = 0;
  function beginFullLoading(){
    fullLoadingCount++;
    var done=false;
    return function(){ if(done)return; done=true;
      fullLoadingCount=Math.max(0,fullLoadingCount-1);
      syncGlobalLoading(); };
  }
  function localLoadingBusy(){
    if (typeof clockPhotoCapturing !== "undefined" && clockPhotoCapturing)
      return true;
    if (typeof clockBusy !== "undefined" && clockBusy &&
        !(typeof clockPhotoPreview !== "undefined" && clockPhotoPreview))
      return true;
    if (typeof saleBusy !== "undefined" && saleBusy) return true;
    if (typeof payItemBusy !== "undefined" && payItemBusy) return true;
    if (typeof manualClockBusy !== "undefined" && manualClockBusy)
      return true;
    if (typeof specialCommissionBusy !== "undefined" &&
        specialCommissionBusy) return true;
    if (typeof mapPickerBusy !== "undefined" && mapPickerBusy)
      return true;
    if (typeof resetBusy !== "undefined" && resetBusy) return true;
    if (backupState && backupState.busy) return true;
    if (Object.keys(inviteEmailState || {}).some(function (id) {
      return inviteEmailState[id] && inviteEmailState[id].busy;
    })) return true;
    if (typeof clockPhotoBusy !== "undefined" &&
        Object.keys(clockPhotoBusy || {}).some(function (path) {
          return clockPhotoBusy[path];
        })) return true;
    if (typeof clockPhotoActionBusy !== "undefined" &&
        Object.keys(clockPhotoActionBusy || {}).length) return true;
    return false;
  }
  function syncGlobalLoading(){
    var el = document.getElementById("globalWalletLoading");
    if (!el) {
      el = document.createElement("div");
      el.id = "globalWalletLoading";
      el.className = "globalWalletLoading";
      el.setAttribute("role", "status");
      el.setAttribute("aria-busy", "true");
      document.body.appendChild(el);
    }
    var theme = currentTheme();
    if (el.dataset.theme !== theme) {
      if (walletLoadingAssets[theme]) {
        el.dataset.theme = theme;
        el.innerHTML = walletLoadingHtml();
      } else {
        /* Keep the complete boot wallet; never replace it with
           coins alone while the theme wallet is still loading. */
        loadWalletLoadingAssets(theme);
      }
    }
    if (!el.innerHTML) el.innerHTML = walletLoadingHtml();
    el.setAttribute("aria-label", t("checking"));
    /* Full load: startup/server check and a signed-in user whose
       spaces/org data have not fully loaded yet. Password recovery
       is a form, not a full load, once its link check is done. */
    var initialServerCheck = !spaces && !serverCheckFailed &&
      !passwordRecovery &&
      (statusKey === "checking" || !!WGSupa.user());
    /* Davoud Dec 27: a version refresh is a full refresh, so the
       coin-wallet animation MUST show while the new version loads
       and the saved place is restored; it leaves at reveal. */
    var updateWallet = !!(updateRestore && !updateRestoreRevealed);
    var fullLoading = updateWallet ||
      !!(fullLoadingCount > 0 || initialServerCheck);
    var smallLoading = !updateWallet &&
      !!(networkLoading || localLoadingBusy());
    var loadingActive = fullLoading || smallLoading;
    el.setAttribute("aria-busy", loadingActive ? "true" : "false");
    el.classList.toggle("walletOverlay", !fullLoading && smallLoading);
    if (loadingActive) {
      if (document.body) {
        if (fullLoading) {
          /* Elements leave before the wallet appears. */
          document.body.classList.add("walletLoadingExclusive");
          Array.prototype.forEach.call(document.body.children,
            function (child) { if (child !== el) child.inert = true; });
        } else {
          /* Small load: elements stay visible and usable. */
          document.body.classList.remove("walletLoadingExclusive");
          Array.prototype.forEach.call(document.body.children,
            function (child) { if (child !== el) child.inert = false; });
        }
      }
      el.hidden = false;
    } else {
      /* Wallet leaves before the elements appear. */
      el.hidden = true;
      el.classList.remove("walletOverlay");
      if (document.body) {
        document.body.classList.remove("walletLoadingExclusive");
        Array.prototype.forEach.call(document.body.children,
          function (child) { if (child !== el) child.inert = false; });
      }
    }
  }
  window.addEventListener("wg-loading", function (event) {
    networkLoading = !!(event && event.detail && event.detail.active);
    syncGlobalLoading();
  });
  function headerSpacesHtml() {
    if (!spaces) return "";
    if (accountBlocked || spaces.blocked)
      return '<div class="msg err" role="status">' + esc(t("blockedLoginMsg")) + "</div>";
    var orgs = spaces.orgs || [];
    normalizeSelectedSpace(orgs);
    var empty = orgs.length ? "" : (spaces.owner
      ? '<p class="small">' + t("noOrgs") + "</p>"
      : '<div class="msg ok" role="status">' + esc(t("noOrgNotice").replace("{email}", (WGSupa.user()||{}).email || "")) + "</div>");
    return orgPickerHtml(orgs) + empty;
  }
  function syncHeaderSpaces(u){
    var el=document.getElementById("headerSpaces"); if(!el)return;
    el.hidden=!u;
    el.innerHTML=u?headerSpacesHtml():"";
  }
  function serverRetryHtml() {
    return '<div class="serverRetryInline" role="status"><span>' +
      esc(status || t("errNetwork")) + "</span>" +
      '<button class="smallBtn" id="retryLoadBtn" type="button">' +
      esc(t("geofenceLocationRetry")) + "</button></div>";
  }
  function spacesHtml() {
    if (!spaces) {
      if (!serverCheckFailed) return "";
      var u = WGSupa.user();
      /* Initial signed-in load failure must never leave a blank page:
         keep a real signed-in shell (account + inline retry + sign
         out) under the header while background retry continues. */
      return '<section class="card" id="serverRetryShell" data-no-fold="1">' +
        (u && u.email ? '<h2 dir="ltr">' + esc(u.email) + "</h2>" : "") +
        serverRetryHtml() +
        (u ? '<button class="bigBtn light" id="retrySignOutBtn" type="button">' +
          esc(t("signOut")) + "</button>" : "") + "</section>";
    }
    var nav=bottomNavHtml(normalizeOrgTab());
    /* ورژن 3.78: ورود و خروج در صفحه اصلی همیشه پنل بالایی است. */
    var retryBanner = serverCheckFailed ? serverRetryHtml() : "";
    if(orgTab==="clock") return retryBanner + orgPanelsHtml() + myInvitesHtml() + nav;
    return retryBanner + myInvitesHtml() + orgPanelsHtml() + (orgTab==="invites"?inviteMembersHtml():"") + nav;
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
    assistant_manager:{can_invite:true,manage_access:true,edit_financial_settings:true,view_members:true,view_reports:true,edit_records:true,delete_records:true,manage_branches:true,export_payroll:true},
    sales_manager:{can_invite:true,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    store_manager:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:true,delete_records:false,manage_branches:false,export_payroll:false},
    supervisor:{can_invite:false,manage_access:false,edit_financial_settings:false,view_members:true,view_reports:true,edit_records:false,delete_records:false,manage_branches:false,export_payroll:false},
    accountant:{can_invite:false,manage_access:false,edit_financial_settings:true,view_members:true,view_reports:true,edit_records:false,delete_records:false,manage_branches:false,export_payroll:true},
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
    if(m&&(m.role==="manager"||m.role==="assistant_manager"))ACCESS_TYPES.forEach(function(x){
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
    if(o.myRole==="manager"||o.myRole==="assistant_manager") return true;
    var ov=myManageAccessOverride(o);
    return !!myPermsOf(o).manage_access; }
  function canDesignateAccess(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&(o.myRole==="manager"||o.myRole==="assistant_manager")); }
  function canEditUsers(){ var o=activeOrg();
    return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&
      (o.myRole==="manager"||o.myRole==="assistant_manager"||!!myPermsOf(o).manage_members)); }
  /* Davoud Dec 25: «کسانی که دعوت کرده ام دیده نشود»؛ اعضای
     مجموعه در دعوت‌ها فقط برای کاربر دارای دسترسی مدیریت
     اعضا دیده می‌شود و فقط حذف از مجموعه، ویرایش دعوتنامه
     و بلاک دارد. مدیر برنامه فقط مدیر و معاونانی را می‌بیند
     که خودش دعوت کرده است، نه بقیه اعضا را. */
  function canSeeInviteMembers(){ var o=activeOrg();
    return !!(o&&!isOrgBlocked(o)&&(isProgramManager()||canEditUsers()||
      o.myRole==="accountant"||o.myRole==="sales_manager")); }
  /* Davoud Dec 25: a member who is not a subordinate is still
     visible, view-only. Remove-from-organization, edit-invitation
     and block are only for the organization manager, assistant
     manager and sales manager, and only on subordinates, never
     on superiors or self. The program manager keeps only the
     managers/deputies he invited. */
  function canActOnInviteMember(m,allRows){
    var o=activeOrg(),u=WGSupa.user()||{};
    if(!o||!m||m.user_id===u.id) return false;
    if(isProgramManager()) return (m.role==="manager"||m.role==="assistant_manager")&&
      (m.invited_by===u.id||String(m.inviter_email||"").toLowerCase()===
        String(u.email||"").toLowerCase());
    if(["manager","assistant_manager","sales_manager"].indexOf(o.myRole)<0)
      return false;
    if(roleRankOf(o,m.role)<=roleRankOf(o,o.myRole)) return false;
    if(o.myRole==="manager") return true;
    var byUser={};(allRows||[]).forEach(function(x){if(x.user_id)byUser[x.user_id]=x;});
    var cur=m,seen={};
    while(cur&&cur.invited_by&&!seen[cur.invited_by]){
      if(cur.invited_by===u.id) return true;
      seen[cur.invited_by]=1;cur=byUser[cur.invited_by];
    }
    return false;
  }
  function canSelectReportPhotoLanguage(){ var o=activeOrg();
    if(!(spaces&&o)||spaces.owner||isOrgBlocked(o)) return false;
    if(o.myRole==="manager") return true;
    var perms=myPermsOf(o);
    return !!(perms.view_reports||perms.export_payroll); }
  function photoPolicyRow(m){
    var id=m&&(m.membership_id||m.id);
    return (photoPolicyRows||[]).find(function(r){
      return (r.membership_id||r.id)===id;})||null; }
  function canSetPhotoPolicy(m){
    var o=activeOrg();
    if(!(spaces&&o&&m&&m.membership_id)||spaces.owner||
      isOrgBlocked(o)||m.membership_org_id!==o.id) return false;
    var row=photoPolicyRow(m);
    if(row&&typeof row.can_set==="boolean") return row.can_set;
    if(o.myRole==="manager") return true;
    if(m.role==="manager") return false;
    return canManageAccess()||canEditUsers(); }
  function photoPolicyHtml(m,inputId){
    var row=photoPolicyRow(m);
    var policy=(row&&row.photo_policy)||m.photo_policy||"required";
    var canSet=canSetPhotoPolicy(m);
    return '<label class="checkRow"><input type="checkbox" id="'+
      inputId+'"'+(policy!=="off"?" checked":"")+
      (canSet?"":" disabled")+'><span>'+esc(ps("photoOnPunch"))+
      '</span></label>'; }
  function locationPolicyRow(m){
    var id=m&&(m.membership_id||m.id);
    return (locationPolicyRows||[]).find(function(r){
      return (r.membership_id||r.id)===id;})||null; }
  function canSetLocationPolicy(m){
    var o=activeOrg();
    if(!(spaces&&o&&m&&m.membership_id)||spaces.owner||
      isOrgBlocked(o)||m.membership_org_id!==o.id) return false;
    var row=locationPolicyRow(m);
    if(row&&typeof row.can_set==="boolean") return row.can_set;
    if(o.myRole==="manager") return true;
    if(m.role==="manager") return false;
    return canManageAccess()||canEditUsers(); }
  function locationPolicyHtml(m,inputId){
    var row=locationPolicyRow(m);
    var policy=(row&&row.location_policy)||m.location_policy||"required";
    var canSet=canSetLocationPolicy(m);
    return '<label class="checkRow"><input type="checkbox" id="'+
      inputId+'"'+(policy!=="off"?" checked":"")+
      (canSet?"":" disabled")+'><span>'+esc(ps("locationOnPunch"))+
      '</span></label>'; }
  function geofencePolicyRow(m){
    var id=m&&(m.membership_id||m.id);
    return (geofencePolicyRows||[]).find(function(r){
      return (r.membership_id||r.id)===id;})||null; }
  function canSetGeofencePolicy(m){
    var o=activeOrg();
    if(!(spaces&&o&&m&&m.membership_id)||spaces.owner||
      isOrgBlocked(o)||m.membership_org_id!==o.id) return false;
    var row=geofencePolicyRow(m);
    if(row&&typeof row.can_set==="boolean") return row.can_set;
    if(o.myRole==="manager") return true;
    if(m.role==="manager") return false;
    return canManageAccess()||canEditUsers(); }
  function geofenceRequiredFor(m){
    var row=geofencePolicyRow(m);
    if(row&&typeof row.geofence_required==="boolean")
      return row.geofence_required;
    if(m&&typeof m.geofence_required==="boolean")
      return m.geofence_required;
    return true; }
  function geofencePolicyHtml(m,inputId){
    return '<label class="checkRow"><input type="checkbox" id="'+
      inputId+'"'+(geofenceRequiredFor(m)?" checked":"")+
      (canSetGeofencePolicy(m)?"":" disabled")+'><span>'+
      esc(t("geofenceOnPunch"))+'</span></label>'; }
  function myGeofenceRequired(o){
    o=o||activeOrg();
    if(!(o&&o.membership))return true;
    return geofenceRequiredFor({membership_id:o.membership.id,
      geofence_required:o.membership.geofence_required}); }
  function myFinancialOverride(o){
    var perms=o&&o.membership&&o.membership.perms;
    return perms&&typeof perms.edit_financial_settings==="boolean"?perms.edit_financial_settings:null;
  }
  function hasFinancialPermission(o){
    o=o||activeOrg();
    if(!(spaces&&o)||spaces.owner||isOrgBlocked(o)) return false;
    if(o.myRole==="manager"||o.myRole==="assistant_manager"||o.myRole==="accountant") return true;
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
  /* «تعاریف» جای بخش‌ها است؛ «تعاریف کاربران» داخل تنظیمات
     است (Davoud Dec 23). */
  function canManageSpecialCommission(){ var o=activeOrg();
    return !!(o&&!spaces.owner&&!isOrgBlocked(o)&&
      (["manager","assistant_manager","accountant"].indexOf(o.myRole)>=0||
       hasFinancialPermission(o))); }
  function canSeeDefinitionsTab(){ var o=activeOrg();
    return !!(o&&(canManageBranches()||canSeeAccessTab()||canSeeOrgMembers()||canManageSpecialCommission()||canSetPayPeriod(o))); }
  /* Davoud Dec 23: «حذف مجموعه باید فقط دست مدیر برنامه باشد» —
     no organization-manager delete card in Definitions; the
     platform manager deletes from the Organizations list. */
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
    /* Davoud Dec 23: معاون هم‌سطح مدیر است ولی مالی مدیر را
       نمی‌بیند؛ فقط حسابدار به مالی مدیر دسترسی دارد. */
    if(o.myRole==="assistant_manager"&&m.role==="manager") return false;
    if(o.myRole==="accountant"&&m.role==="manager") return true;
    if(o.myRole==="assistant_manager") return true;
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
  function canSeeBranches(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole); }
  /* ورژن 2.58: مدیر برنامه شعبه‌ها را اصلا نمی‌بیند (Davoud Dec 21:
     «پس نباید شعبه ها را هم ببینم») — no محدوده بخش checklist in
     invite/edit forms, no branch names anywhere for him; inviting
     مدیر مجموعه means all branches implicitly (null scope). */
  function isProgramManager(){ return !!(spaces&&spaces.owner); }
  function canCreateBranch(){ return canManageBranches(); }
  function canCreateStorage(){ return canManageBranches(); }
  function canWriteBranchRow(b){ return canManageBranches(); }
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
    var cur=options.find(function(o){return o.value===selected;})||options[0];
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
    var effective=(o && o.inviteMessageSettings) || {};
    return Object.assign({},
      mySettingsOf(o).inviteTemplates || {},
      (o && o.payroll_rules && o.payroll_rules.inviteTemplates) || {},
      effective.inviteTemplates || {});
  }
  function orgLanguage(o){
    var saved=o && o.payroll_rules &&
      (o.payroll_rules.sharedLanguage ||
       o.payroll_rules.organizationLanguage ||
       o.payroll_rules.inviteDefaultLanguage ||
       o.payroll_rules.inviteTemplateLang);
    return saved && WGInvite.LANGUAGES.indexOf(saved)>=0 ? saved : "";
  }
  function branchLanguageFor(branch,o){
    var saved=branch && branch.default_language;
    if(saved && WGInvite.LANGUAGES.indexOf(saved)>=0) return saved;
    return orgLanguage(o);
  }
  function defaultInviteLang(o,branchIds){
    if(!branchIds){
      var scope=myBranchScope();
      if(scope && scope.length===1) branchIds=scope;
    }
    if(branchIds && branchIds.length===1){
      var branch=(branchRows||[]).find(function(b){
        return b.id===branchIds[0];});
      var branchLang=branchLanguageFor(branch,o);
      if(branchLang) return branchLang;
    }
    var saved=orgLanguage(o) || mySettingsOf(o).inviteTemplateLang;
    if(saved && WGInvite.LANGUAGES.indexOf(saved)>=0) return saved;
    return WGInvite.LANGUAGES.indexOf(lang())>=0 ? lang() : "en";
  }
  function sharedLanguageForClock(o,branchId){
    var branch=(branchRows||[]).find(function(b){return b.id===branchId;});
    return branchLanguageFor(branch,o) ||
      personalSettings().photoLang || "en";
  }
  function inviteTemplateFor(o,code){
    return savedTemplates(o)[code] || WGInvite.defaultTemplate(code);
  }
  function applyOrgInviteLang(d,o,override,branchIds){
    d.lang=(override && WGInvite.LANGUAGES.indexOf(override)>=0)
      ? override : defaultInviteLang(o,branchIds||d.branches);
    d.langTouched=!!override;
    d.texts={};
    d.texts[d.lang]=inviteTemplateFor(o,d.lang);
    return d;
  }
  function refreshInviteMessageSettings(o,after){
    if(!o||!WGSupa.isUuid(o.id)) return Promise.resolve();
    return WGSupa.effectiveInviteMessageSettings(o.id).then(function(v){
      o.inviteMessageSettings=v||null;
      if(after) after();
    }).catch(function(){});
  }
  function ensureInviteDraft(o){
    if(!o) return inviteDraft;
    if(inviteDraft.orgId!==o.id){
      /* Davoud Dec 23: فیلدها را پر کرده بودم وقتی مجموعه را از
         بالا تغییر دادم فیلدها خالی شد. Typed-but-unsaved invite
         name/email/role carry to the newly selected organization;
         only organization-bound state (branch scope, draft/pending
         identity, template language/text) resets to that org. */
      var keepName=inviteDraft.name||"", keepEmail=inviteDraft.email||"",
          keepRole=inviteDraft.role||"manager";
      inviteDraft={orgId:o.id,name:keepName,email:keepEmail,role:keepRole,branches:null,lang:defaultInviteLang(o),langTouched:false,texts:{},settingsLang:defaultInviteLang(o),settingsTouched:false,settingsTexts:{},inviteId:"",draftId:"",pendingEditId:"",pendingOriginalEmail:"",pendingExpiresAt:"",pendingSendMode:false,orgChoiceId:o.id,emailMember:false,emailTick:false,emailTickFor:""};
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
  /* Davoud Dec 22: User tab opens at top while profile is incomplete;
     with a complete profile it lands at the bottom, on Sign out. */
  function scrollUserPanel(){
    if(profileMissing().length){ window.scrollTo({top:0,behavior:"smooth"}); return; }
    var out=document.getElementById("supaOut");
    if(!out){ window.scrollTo({top:0,behavior:"smooth"}); return; }
    var y=out.getBoundingClientRect().bottom+window.scrollY-window.innerHeight+120;
    window.scrollTo({top:Math.max(0,y),behavior:"smooth"});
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
    var branchName=!isProgramManager()&&d.branches&&d.branches.length ? branchNamesOf(d.branches) : "";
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
    return (memberRows||[]).concat(orgMemberRows||[]).some(function(m){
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
    if(document.getElementById("inviteSendPreview")||document.getElementById("invitePreview")) updateInvitePreview();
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
  function pendingInviteFor(org,email,role){
    email=String(email||"").trim().toLowerCase();
    return (inviteRows||[]).find(function(x){return x&&x.org_id===(org&&org.id)&&x.status==="pending"&&String(x.email||"").toLowerCase()===email&&x.role===role;})||null;
  }
  function inviteStateFor(org,email,role,branches){
    if(existingMemberSameRole(org,email,role,branches||null)) return "accepted";
    return pendingInviteFor(org,email,role) ? "pending" : "new";
  }
  function invitePreviewText(o, existing, langOverride, textOverride){
    var d=ensureInviteDraft(o);
    var useLang=langOverride||d.lang;
    var text=textOverride!=null?textOverride:(d.texts[useLang]||"");
    /* ورژن 2.31: existing account -> sign in and accept, no re-register.
       Only the untouched default swaps; a custom saved template stays. */
    if(existing==null) existing=knownExistingEmail(d.email)||!!d.emailMember;
    var inviteState=inviteStateFor(orgById(d.orgChoiceId)||o,d.email,d.role,d.branches||null);
    if(text===WGInvite.defaultTemplate(useLang)||text===WGInvite.defaultTemplate(useLang,true))
      text=WGInvite.defaultTemplate(useLang,existing,inviteState);
    /* Davoud Dec 23: duplicate (same person, same role, same org)
       gets ONLY the app link - no invitation, no acceptance. The
       in-app preview shows exactly that link, nothing else. */
    if(!langOverride&&textOverride==null&&existingMemberSameRole(orgById(d.orgChoiceId)||o,d.email,d.role,d.branches||null))
      return personalInviteLink("");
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
    if(!o) return appearanceHtml()+developerCardHtml();
    return appearanceHtml()+'<section class="card" id="inviteTemplateSettings">'+inviteMessageHtml(o)+'</section>'+developerCardHtml();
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
      esc(editing?editing.rank_level:9)+'" dir="ltr">'+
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
    return order.map(function(id){return byId[id];})
      .sort(function(a,b){
        if(!!a.is_self!==!!b.is_self)return a.is_self?-1:1;
        return String(a.name||a.email||"")
          .localeCompare(String(b.name||b.email||""));});
  }
  function accessPersonHtml(o,part){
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
    var combo='<div id="userDefinitionsCombo">'+
      '<label class="f">'+t("accessPerson")+'</label>'+
      hybridChoiceHtml("accessPersonChoice",opts,id,
        t("accessPerson"),null,true)+'</div>';
    if(part==="combo")return combo;
    var html='<div id="accessPersonSettings">';
    var canSaveAccessType=false;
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
          t("accessOnlyManagerGrant")+'</p>':"");
      canSaveAccessType=!fixedAccess&&!grantLocked;
    }
    /* Davoud Dec 23: photo/location ticks are not in دسترسی‌ها;
       they live in تنظیمات کاربر و نقش for the selected user. */
    if(canManageAccess()&&canSaveAccessType)
      html+='<button class="bigBtn teal" type="button" '+
        'data-save-access-card="'+esc(id)+'">'+
        t("saveUserPerms")+'</button>';
    var finIds=(financialRows||[]).map(function(x){
      return x.membership_id||x.id;});
    var canFin=(canEditFinancialMember(m)||(finIds.indexOf(id)>=0&&!(o&&o.myRole==="assistant_manager"&&m.role==="manager")))||
      (m.is_self&&canEditOwnFinancial());
    if(part==="access")return html+'</div>';
    var fin="";
    if(canFin){
      fin='<div id="userFinancialSettings">'+
        '<div class="memberEditForm">'+
        memberPayHtml(m,"financialEdit")+
        '<button class="bigBtn teal" type="button" '+
        'data-save-financial="'+esc(id)+'">'+
        t("saveFinancial")+'</button></div></div>';
    }else if(canSetPayPeriodFor(m)){
      var inhP=inheritedPayPeriod(o,m);
      fin='<div id="userFinancialSettings"><div class="memberEditForm">'+
        payPeriodEditorHtml("financialEditPayPeriod",
          personPayPeriodRaw(m),inhP.setting,
          t(inhP.source==="branch"?"payPeriodInheritBranch":
            "payPeriodInheritOrg"))+
        '<button class="bigBtn teal" type="button" '+
        'data-save-pay-period="'+esc(id)+'">'+
        t("payPeriodSave")+'</button></div></div>';
    }
    if(part==="financial")return fin;
    return combo+html+'</div>'+fin;
  }
  function memberNestedFold(id,title,body,boxed){
    if(!body) body='<p class="small">'+t("noAccessUsers")+'</p>';
    return '<details class="memberNestedFold'+(boxed?" boxedFold":"")+'" id="'+id+'"'+
      (memberFoldOpen[id]?" open":"")+'><summary><h3>'+
      esc(title)+'</h3></summary>'+body+'</details>';
  }
  function selectedMemberRoleHtml(o){
    /* Davoud Dec 23: تنظیمات کاربر و نقش shows the selected
       user's own settings/role editing, not the member list. */
    var row=(orgMemberRows||[]).find(function(m){
      return m.membership_id===accessPersonSel;});
    var m=row?orgMemberAsMember(row):
      (memberRows||[]).find(function(x){
        return x.membership_id===accessPersonSel;});
    var me=(WGSupa.user()||{}).id;
    if(!m||m.user_id===me){
      var person=(accessPeople(o)||[]).find(function(x){
        return (x.membership_id||x.id)===accessPersonSel;})||{};
      var selfM={membership_id:accessPersonSel,
        membership_org_id:o.id,user_id:me,role:person.role||o.myRole};
      var ticks=(canSetPhotoPolicy(selfM)?
          photoPolicyHtml(selfM,"memberEditPhotoPolicy"):"")+
        (canSetLocationPolicy(selfM)?
          locationPolicyHtml(selfM,"memberEditLocationPolicy"):"")+
        (canSetGeofencePolicy(selfM)?
          geofencePolicyHtml(selfM,"memberEditGeofencePolicy"):"");
      return '<p class="small"><bdi>'+
        esc(person.name||person.email||"")+'</bdi>'+
        (person.email?' · <bdi>'+esc(person.email)+'</bdi>':"")+
        ' · '+esc(roleLabelFor(o,person.role||""))+'</p>'+ticks+
        (ticks?'<button class="bigBtn teal" type="button" '+
          'data-save-photo-location="'+esc(accessPersonSel)+'">'+
          t("saveMember")+'</button>':"");
    }
    if(o.myRole==="assistant_manager"&&m.role==="manager")
      return '<p class="small"><bdi>'+esc(memberName(m)||memberEmail(m))+'</bdi> · '+esc(roleLabelFor(o,m.role))+'</p>';
    if(memberFoldOpen.memberUserRoleFold&&
       !(m.id in inviteeOrgRows))loadInviteeOrgs(m);
    return memberEditFormHtml(m,true);
  }
  function removeSelectedMemberHtml(o){
    /* Davoud Dec 24: «حذف از مجموعه» at the bottom of
       تنظیمات کاربر و نقش, for the selected member only. */
    if(!o||!spaces||spaces.owner) return "";
    var row=(orgMemberRows||[]).find(function(m){return m.membership_id===accessPersonSel;});
    var m=row?orgMemberAsMember(row):(memberRows||[]).find(function(x){return x.membership_id===accessPersonSel;});
    if(!m||!m.membership_id) return "";
    if(!canActOnInviteMember(m,(orgMemberRows||[]).map(orgMemberAsMember))) return "";
    return '<button class="bigBtn danger" type="button" data-remove-member="'+esc(m.id)+'">'+t("removeFromOrg")+'</button>';
  }
  function accessHtml(o){
    if(!o||!(canSeeAccessTab()||canSeeOrgMembers())) return "";
    /* Davoud Dec 23: inside تعاریف one closed collapsible
       «اعضای مجموعه»; opened, the user combo is at the top and
       then nested collapsibles for that one selected user:
       دسترسی‌ها، ویرایش مالی، ورود و خروج، فروش‌ها،
       مالی، تنظیمات کاربر و نقش. Each once. */
    var people=accessPeople(o);
    var ids=people.map(function(m){return m.membership_id||m.id;});
    if(ids.indexOf(accessPersonSel)<0&&ids.indexOf(reportPersonId)>=0)
      accessPersonSel=reportPersonId;
    if(ids.indexOf(accessPersonSel)>=0){
      reportPersonId=accessPersonSel; rememberReportPerson(o,reportPersonId);
    }
    var person=selectedReportPerson(o);
    var personKnown=person.is_self||
      (reportPeople||[]).some(function(m){
        return m.membership_id===accessPersonSel;});
    var clockBody="",salesBody="",financialBody="";
    if(canClock()&&personKnown){
      if(editingManualClockId)memberFoldOpen.memberManualClockFold=true;
      /* Davoud Dec 23: ثبت دستی inside ورود و خروج, first;
         ساعت‌های ورود و خروج below it. */
      clockBody=(person.can_manage?memberNestedFold(
          "memberManualClockFold",
          t(editingManualClockId?"manualClockEdit":"manualClock")+
          (!person.is_self?" · "+reportPersonName(o):""),
          manualClockHtml(o,true,true),true):"")+
        clockTableHtml(o);
      /* Davoud Dec 23: گزارش حقوق و فروش is a report; it lives
         in گزارش, inside گزارش اعضای مجموعه, not in تعاریف. */
      salesBody=person.can_manage?saleFormHtml(o,true):"";
      financialBody=payItemsManageHtml(o);
    }
    var accessBody=accessPersonHtml(o,"access");
    var financialEditBody=accessPersonHtml(o,"financial");
    var roleBody=selectedMemberRoleHtml(o);
    var roleDefaultsBody=accessMatrixHtml(o)+
      (canManageAccess()?customRolesHtml(o):"");
    return '<section class="card" id="accessSettings" data-no-fold="1">'+
      '<details class="memberOuterFold" id="orgMembersFold"'+
      (memberFoldOpen.orgMembersFold?" open":"")+'><summary><h2>'+
      t("orgMembersTitle")+'</h2></summary>'+
      accessPersonHtml(o,"combo")+
      (accessBody.indexOf("accessPersonTypeChoice")>=0?
        memberNestedFold("memberAccessFold",t("accessTab"),
          accessBody):"")+
      ((financialEditBody||financialBody)?memberNestedFold(
        "memberFinancialEditFold",t("editFinancial"),
        (financialEditBody?memberNestedFold(
          "memberPaySettingsFold",ps("paySettings"),
          financialEditBody,true):"")+financialBody):"")+
      (clockBody?memberNestedFold("memberClockFold",
        t("clockTitle"),clockBody):"")+
      (salesBody?memberNestedFold("memberSalesFold",
        t("reportSalesOf"),salesBody):"")+
      memberNestedFold("memberUserRoleFold",t("memberUserRoleSettings"),
        roleBody+removeSelectedMemberHtml(o))+
      '</details></section>'+
      /* Davoud Dec 23: role defaults/custom roles are not about
         one member; own collapsible in تعاریف, outside اعضای مجموعه. */
      (roleDefaultsBody?'<section class="card" '+
        'id="roleDefaultsSettings" data-no-fold="1">'+
        memberNestedFold("roleDefaultsFold",
        t("accessTab"),roleDefaultsBody)+
        '</section>':"");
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
    return '<h2>'+t("inviteMsg")+'</h2><p class="small">'+t("sendNote")+'</p>'+
      '<label class="f">'+t("templateLang")+'</label><p class="small langHelp">'+t("inviteDefaultManagerNote")+'</p>'+hybridChoiceHtml("inviteTemplateLang",langOpts,d.settingsLang,t("templateLang"))+
      '<label class="f" for="inviteTemplate">'+t("templateText")+'</label>'+
      '<textarea id="inviteTemplate" name="invite-template" autocomplete="off" rows="9" dir="auto">'+esc(d.settingsTexts[d.settingsLang])+'</textarea>'+
      '<p class="small">'+t("variables")+'</p><p>'+vars+'</p>'+
      '<label class="f">'+t("preview")+'</label><div id="invitePreview" class="previewBox" dir="auto">'+esc(invitePreviewText(o,null,d.settingsLang,d.settingsTexts[d.settingsLang]))+'</div>'+
      '<button class="bigBtn teal" id="inviteCopy" type="button">'+t("copyMsg")+'</button>'+
      '<button class="bigBtn light" id="inviteShare" type="button">'+t("shareMsg")+'</button>'+
      (canManageOrg()?'<button class="bigBtn light" id="inviteTemplateSave" type="button">'+t("saveTemplate")+'</button>'+
      '<button class="bigBtn light" id="inviteTemplateReset" type="button">'+t("resetTemplate")+'</button>':'');
  }
  /* ورژن 3.78: pending invitation = red notification, never
     collapsible. Every login/app open shows a message until it is
     accepted; closing it stands on that invitation. */

  function sameBranchScope(a,b){
    function norm(x){return !x||!x.length?null:x.slice().sort().join(",");}
    return norm(a)===norm(b);
  }
  function duplicateInviteForMe(inv){
    var o=inv&&orgById(inv.org_id);
    return !!(o&&o.membership&&o.membership.active!==false&&
      o.membership.status!=="blocked"&&o.myRole===inv.role);
  }
  function visibleMyInviteRows(){
    return (myInviteRows||[]).filter(function(inv){return !duplicateInviteForMe(inv);});
  }
  function existingMemberSameRole(org,email,role,branches){
    if(!org)return null;
    var wanted=String(email||"").trim().toLowerCase();
    var rows=(orgMemberRows||[]).concat(inviteMemberRows||[]).map(orgMemberAsMember).concat(memberRows||[]);
    return rows.find(function(m){
      return m&&m.user_id&&m.membership_id&&m.membership_org_id===org.id&&m.role===role&&
        String(memberEmail(m)||"").trim().toLowerCase()===wanted&&
        !memberBlocked(m)&&m.status!=="pending";
    })||null;
  }
  function inviteNoticeHtml(){
    var visible=visibleMyInviteRows();
    if(!inviteNoticeOpen||!visible.length)return "";
    var inv=visible.find(function(x){return x.id===inviteNoticeId;})||visible[0];
    var body=t("inviteNoticeBody").replace("{org}",inv.org_name||"")
      .replace("{role}",roleLabelFor(orgById(inv.org_id)||selectedOrg(),inv.role));
    return '<div class="inviteNoticeBackdrop" role="dialog" aria-modal="true" aria-label="'+esc(t("inviteNoticeTitle"))+'">'+
      '<div class="inviteNoticeBox"><div class="inviteBadge" aria-hidden="true">!</div>'+
      '<h2>'+esc(t("inviteNoticeTitle"))+'</h2><p>'+esc(body)+'</p>'+
      '<button class="bigBtn teal" id="inviteNoticeClose" type="button">'+esc(t("inviteNoticeClose"))+'</button></div></div>';
  }
  function myInvitesHtml(){
    var visible=visibleMyInviteRows();
    if(!visible.length && !inviteSetupNeeded) return "";
    var page=listPage("myInvites",visible); var rows=page.rows.map(function(inv){return '<div class="spaceRow inviteAlertRow" id="myInvite-'+esc(inv.id)+'"><span><span class="inviteBadge" aria-hidden="true">!</span> '+esc(inv.org_name||"")+' · '+esc(roleLabelFor(orgById(inv.org_id)||selectedOrg(),inv.role))+'</span><button class="smallBtn" type="button" data-accept-invite="'+esc(inv.id)+'">'+t("acceptInvite")+'</button></div>';}).join("");
    return inviteNoticeHtml()+'<section class="card inviteAlertCard" id="myInvitesCard" data-no-fold="1" role="alert"><h2><span class="inviteBadge" aria-hidden="true">'+myInviteRows.length+'</span> '+t("myInvites")+'</h2>'+rows+page.moreHtml+(inviteSetupNeeded?'<div class="msg err" role="status">'+esc(t("errAuthGeneric"))+'</div>':'')+'</section>';
  }

  /* Minimal clock in/out only (rollback base + clock). */
  var clockRows=[], clockTableRows=[], payReportRows=[], clockBusy=false, clockPeriod="week", clockOffset=0, clockRangeFrom="", clockRangeTo="";
  var reportSearchClock="", reportSearchSales="";
  var clockBranchId="", clockBranchManual=false, clockGps=null, clockGpsAt=0, clockGpsOrg="", clockGpsPromise=null;
  var editingSaleId="", saleBusy=false;
  var clockPhotoUrls={}, clockPhotoBusy={}, clockPhotoFailed={}, clockPhotoPreview=null, clockPhotoCapturing=false;
  var payItemRows=[], payItemTargets=[], editingPayItemId="", payItemBusy=false;
  var manualClockTargets=[], manualClockRows=[], editingManualClockId="", manualClockBusy=false;
  var reportPeople=[], reportPersonId="", reportPersonOrgId="";
  var REPORT_PAGE=10, reportClockShown=REPORT_PAGE, reportSalesShown=REPORT_PAGE;
  var reportClockOpen=false, reportSalesOpen=false, reportPayItemsOpen=false, reportPayItemsShown=REPORT_PAGE;
  var reportDeductionsOpen=false, reportAdditionsOpen=false, reportDeductionsShown=REPORT_PAGE, reportAdditionsShown=REPORT_PAGE;
  if(updateRestore){
    reportClockOpen=!!updateRestore.reportClockOpen;
    reportSalesOpen=!!updateRestore.reportSalesOpen;
    reportPayItemsOpen=!!updateRestore.reportPayItemsOpen;
    if(updateRestore.reportClockShown)reportClockShown=updateRestore.reportClockShown;
    if(updateRestore.reportSalesShown)reportSalesShown=updateRestore.reportSalesShown;
    if(updateRestore.reportPayItemsShown)reportPayItemsShown=updateRestore.reportPayItemsShown;
    reportDeductionsOpen=!!updateRestore.reportDeductionsOpen;
    reportAdditionsOpen=!!updateRestore.reportAdditionsOpen;
    if(updateRestore.reportDeductionsShown)reportDeductionsShown=updateRestore.reportDeductionsShown;
    if(updateRestore.reportAdditionsShown)reportAdditionsShown=updateRestore.reportAdditionsShown;
    if(updateRestore.clockPeriod)clockPeriod=updateRestore.clockPeriod;
    if(typeof updateRestore.clockOffset==="number")clockOffset=updateRestore.clockOffset;
    clockRangeFrom=updateRestore.clockRangeFrom||""; clockRangeTo=updateRestore.clockRangeTo||"";
    reportSearchClock=updateRestore.reportSearchClock||""; reportSearchSales=updateRestore.reportSearchSales||"";
    clockBranchId=updateRestore.clockBranchId||""; clockBranchManual=!!updateRestore.clockBranchManual;
  }
  function resetReportShown(){reportClockShown=REPORT_PAGE;reportSalesShown=REPORT_PAGE;reportPayItemsShown=REPORT_PAGE;reportDeductionsShown=REPORT_PAGE;reportAdditionsShown=REPORT_PAGE;}
  function reportMoreHtml(kind,shown,total){
    if(total<=shown)return "";
    return '<p class="small">'+esc(t("memberCount").replace("{shown}",shown).replace("{total}",total))+'</p>'+
      '<button class="bigBtn light" type="button" data-report-more="'+kind+'">'+esc(t("showMore"))+'</button>';
  }
  var listShown=(updateRestore&&updateRestore.listShown)||{};
  function listPage(kind,rows,keepId){
    rows=rows||[];
    var key=kind+":"+(selectedOrgId||"");
    var shown=Math.min(listShown[key]||REPORT_PAGE,rows.length);
    var out=rows.slice(0,shown);
    if(keepId&&!out.some(function(r){return r.id===keepId;})){
      var keep=rows.find(function(r){return r.id===keepId;});
      if(keep)out.push(keep);
    }
    return {rows:out,shown:out.length,total:rows.length,
      moreHtml:rows.length>shown?'<p class="small">'+esc(t("memberCount").replace("{shown}",out.length).replace("{total}",rows.length))+'</p><button class="bigBtn light" type="button" data-list-more="'+kind+'">'+esc(t("showMore"))+'</button>':""};
  }
  function canClock(){ var o=activeOrg(); return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole); }
  function canManagePayItems(o){
    o=o||activeOrg();
    if(!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole)) return false;
    if(o.myRole==="manager"||o.myRole==="accountant") return true;
    var p=myPermsOf(o);
    return !!(p.edit_financial_settings||p.edit_records||p.manage_members);
  }
  function loadPayItems(){
    var o=activeOrg();
    if(!o||!canManagePayItems(o)){payItemRows=[];payItemTargets=[];return Promise.resolve();}
    var person=selectedReportPerson(o);
    return Promise.all([
      WGSupa.payItemTargets(o.id),
      WGSupa.listReportPayItems(o.id,person.membership_id)
    ]).then(function(all){
      payItemTargets=all[0]||[];payItemRows=all[1]||[];
    }).catch(function(){payItemRows=[];payItemTargets=[];});
  }
  function canManualClock(o){
    o=o||activeOrg();
    if(!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole)) return false;
    if(["manager","assistant_manager","accountant","hr","store_manager"].indexOf(o.myRole)>=0) return true;
    var p=myPermsOf(o);
    return !!(p.edit_records||p.manage_members);
  }
  function canReportOthers(o){
    o=o||activeOrg();
    if(!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&o.myRole)) return false;
    if(["manager","assistant_manager","sales_manager","store_manager","supervisor","accountant","hr"].indexOf(o.myRole)>=0) return true;
    var p=myPermsOf(o);
    return !!(p.view_reports||p.export_payroll||p.edit_records||p.delete_records||p.manage_members);
  }
  function selectedReportPerson(o){
    o=o||activeOrg();
    var found=(reportPeople||[]).find(function(m){return m.membership_id===reportPersonId;});
    if(found)return Object.assign({},found,{
      is_self:!!found.user_id&&
        found.user_id===(WGSupa.user()||{}).id});
    var uid=(WGSupa.user()||{}).id;
    return {membership_id:o&&o.membership&&o.membership.id,user_id:uid,
      name:"",email:(WGSupa.user()||{}).email||"",role:o&&o.myRole,
      scope:o&&o.membership&&o.membership.scope,branch_ids:[],
      is_self:true,can_manage:true,can_delete:true,pay_settings:null};
  }
  function reportPersonName(o){
    var m=selectedReportPerson(o);
    return m.name||m.email||"";
  }
  function reportHeading(tag,title,name){
    return '<'+tag+' class="reportHeading"><span>'+esc(title)+'</span>'+
      (name?'<bdi class="reportHeadingName">'+esc(name)+'</bdi>':"")+
      '</'+tag+'>';
  }
  function rememberReportPerson(o,id){
    if(o&&id)savePref("report-person:"+o.id,id);
  }
  function loadReportPeople(){
    var o=activeOrg();
    if(!o||!canReportOthers(o)){reportPeople=[];reportPersonOrgId=o?o.id:"";return Promise.resolve();}
    if(reportPersonOrgId!==o.id){
      var saved="";
      try{var k=prefKey("report-person:"+o.id);
        saved=k?localStorage.getItem(k)||"":"";}catch(e){}
      reportPersonId=saved;editingSaleId="";editingManualClockId="";
    }
    reportPersonOrgId=o.id;
    return WGSupa.reportPeople(o.id).then(function(rows){
      reportPeople=rows||[];
      var ppKey=o.id+":"+(reportPersonId||"");
      if(payPeriodPersonKey!==ppKey){
        payPeriodPersonKey=ppKey;
        var effT=effectivePayPeriod(o,selectedReportPerson(o)).setting.type;
        clockPeriod={daily:"day",weekly:"week",biweekly:"biweekly",monthly:"month"}[effT]||"week";
        clockOffset=0;
      }
      if(!reportPersonId&&reportPeople.length){
        var self=reportPeople.find(function(m){return m.is_self;});
        reportPersonId=self?self.membership_id:reportPeople[0].membership_id;
        rememberReportPerson(o,reportPersonId);
      }
    }).catch(function(){/* keep selected person on transient failure */});
  }
  function recordedByName(r){
    if(!r)return "";
    if(r.recorded_by_name||r.recorded_by_email)
      return r.recorded_by_name||r.recorded_by_email;
    var uid=r.recorded_by||(!r.manual?r.user_id:"");
    if(!uid)return "";
    var found=(reportPeople||[]).concat(manualClockTargets||[])
      .find(function(m){return m.user_id===uid;});
    if(found)return found.name||found.email||"";
    var me=WGSupa.user()||{};
    if(uid===me.id){
      var prof=(spaces&&spaces.profile)||{};
      return prof.display_name||
        [prof.first_name,prof.last_name].filter(Boolean).join(" ")||
        me.email||"";
    }
    return "";
  }
  function loadManualClockTargets(){
    var o=activeOrg();
    if(!o||!canManualClock(o)){
      manualClockTargets=[];manualClockRows=[];
      editingManualClockId="";return Promise.resolve();
    }
    return Promise.all([
      WGSupa.manualClockEmployees(o.id),
      WGSupa.listManualClock(o.id)
        .catch(function(){return [];})
    ]).then(function(all){
      manualClockTargets=all[0]||[];
      manualClockRows=all[1]||[];
      if(editingManualClockId&&!manualClockRows.some(
        function(r){return r.id===editingManualClockId;}))
        editingManualClockId="";
    }).catch(function(){
      manualClockTargets=[];manualClockRows=[];
    });
  }
  function clockDateKey(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function clockTodayKey(){ return clockDateKey(new Date()); }
  function clockParseKey(k){ var a=String(k||"").split("-"); return a.length===3?new Date(+a[0],+a[1]-1,+a[2]):null; }
  function clockAddDays(d,n){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()+n); return x; }
  function clockValidKey(k){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(k||"")))return false;
    var d=clockParseKey(k); return !!(d&&!isNaN(d)&&clockDateKey(d)===k);
  }
  /* Davoud Dec 30: pay-period hierarchy. Organization default
     (تعاریف, not تنظیمات مجموعه) -> branch override -> person
     override; no override = inherit. Only مدیر مجموعه، معاون،
     مدیر فروش، حسابدار may change any level (server enforces
     the same in supabase/pay-period.sql). */
  var payPeriodBranchSel="", payPeriodRows={}, payPeriodPersonKey="";
  function normalizePayPeriod(v){
    if(!v||typeof v!=="object")return null;
    if(v.type==="daily")return {type:"daily"};
    if(v.type==="weekly"){
      var ws=Number(v.weekStart);
      return {type:"weekly",weekStart:(ws>=0&&ws<=6&&Math.floor(ws)===ws)?ws:1};
    }
    if(v.type==="biweekly"||v.type==="monthly"){
      return clockValidKey(v.anchor)?{type:v.type,anchor:v.anchor}:null;
    }
    return null;
  }
  function orgPayPeriod(o){
    var saved=normalizePayPeriod(o&&o.payroll_rules&&o.payroll_rules.payPeriod);
    if(saved)return saved;
    var ws=Number(o&&o.payroll_rules&&o.payroll_rules.weekStart);
    return {type:"weekly",weekStart:[0,1,6].indexOf(ws)>=0?ws:1};
  }
  function branchPayPeriodRaw(b){ return normalizePayPeriod(b&&b.pay_period); }
  function personPayPeriodRaw(m){
    if(!m)return null;
    var raw=normalizePayPeriod(m.pay_period)||
      normalizePayPeriod(m.pay_settings&&m.pay_settings.payPeriod);
    if(raw)return raw;
    var id=m.membership_id||m.id;
    return normalizePayPeriod(id&&payPeriodRows[id]);
  }
  function memberBranchForPayPeriod(m){
    var ids=memberBranchIds(m||{})||[];
    if(ids.length!==1){
      var row=(orgMemberRows||[]).concat(reportPeople||[]).find(function(x){
        return (x.membership_id||x.id)===(m&&(m.membership_id||m.id));});
      if(row)ids=memberBranchIds(row)||[];
    }
    if(ids.length!==1)return null;
    return (branchRows||[]).find(function(b){return b.id===ids[0];})||null;
  }
  function inheritedPayPeriod(o,m){
    var branch=memberBranchForPayPeriod(m);
    var raw=branchPayPeriodRaw(branch);
    if(raw)return {setting:raw,source:"branch",branch:branch};
    return {setting:orgPayPeriod(o),source:"org",branch:branch};
  }
  function effectivePayPeriod(o,m){
    var raw=personPayPeriodRaw(m);
    if(raw)return {setting:raw,source:"person",
      branch:memberBranchForPayPeriod(m)};
    return inheritedPayPeriod(o,m);
  }
  function canSetPayPeriod(o){
    o=o||activeOrg();
    return !!(spaces&&o&&!spaces.owner&&!isOrgBlocked(o)&&
      ["manager","assistant_manager","sales_manager","accountant"]
        .indexOf(o.myRole)>=0);
  }
  function canSetPayPeriodFor(m){
    var o=activeOrg();
    if(!canSetPayPeriod(o)||!m)return false;
    if(o.myRole==="assistant_manager"&&m.role==="manager")return false;
    return true;
  }
  function payPeriodTypeLabel(type){
    return t(type==="daily"?"payPeriodDaily":type==="weekly"?"payPeriodWeekly":
      type==="biweekly"?"payPeriodBiweekly":"payPeriodMonthly");
  }
  function weekdayLabel(day){
    try{
      return new Intl.DateTimeFormat(lang()||"en",{weekday:"long"})
        .format(new Date(2024,0,7+Number(day)));
    }catch(e){return String(day);}
  }
  function payPeriodSummary(s){
    s=normalizePayPeriod(s); if(!s)return "";
    if(s.type==="weekly")
      return payPeriodTypeLabel(s.type)+" · "+weekdayLabel(s.weekStart);
    if(s.type==="biweekly"||s.type==="monthly")
      return payPeriodTypeLabel(s.type)+" · "+s.anchor;
    return payPeriodTypeLabel(s.type);
  }
  function addMonthsClamped(anchor,k){
    var a=clockParseKey(anchor);
    var first=new Date(a.getFullYear(),a.getMonth()+k,1);
    var last=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
    return new Date(first.getFullYear(),first.getMonth(),
      Math.min(a.getDate(),last));
  }
  function payPeriodRange(s,offset,today){
    s=normalizePayPeriod(s)||{type:"weekly",weekStart:1};
    offset=Number(offset)||0;
    today=today?new Date(today.getFullYear(),today.getMonth(),today.getDate())
      :new Date(); today=new Date(today.getFullYear(),today.getMonth(),today.getDate());
    var start,end;
    if(s.type==="daily"){
      start=clockAddDays(today,offset); end=start;
    }else if(s.type==="weekly"){
      start=clockAddDays(today,-((today.getDay()-s.weekStart+7)%7)+offset*7);
      end=clockAddDays(start,6);
    }else if(s.type==="biweekly"){
      var anchor=clockParseKey(s.anchor);
      var cycle=Math.floor((today-anchor)/86400000/14)+offset;
      start=clockAddDays(anchor,cycle*14); end=clockAddDays(start,13);
    }else{
      var a=clockParseKey(s.anchor);
      var k=(today.getFullYear()-a.getFullYear())*12+
        (today.getMonth()-a.getMonth());
      while(addMonthsClamped(s.anchor,k)>today)k--;
      while(addMonthsClamped(s.anchor,k+1)<=today)k++;
      start=addMonthsClamped(s.anchor,k+offset);
      end=clockAddDays(addMonthsClamped(s.anchor,k+offset+1),-1);
    }
    return {from:clockDateKey(start),to:clockDateKey(end)};
  }
  function payPeriodEditorHtml(prefix,raw,inheritSetting,inheritLabel){
    var cur=normalizePayPeriod(raw);
    var base=cur||normalizePayPeriod(inheritSetting)||
      {type:"weekly",weekStart:1};
    var mode=cur?"custom":"inherit";
    var typeOpts=["daily","weekly","biweekly","monthly"].map(function(x){
      return {value:x,label:payPeriodTypeLabel(x)};});
    var dayOpts=[0,1,2,3,4,5,6].map(function(d){
      return {value:String(d),label:weekdayLabel(d)};});
    var html="";
    if(inheritSetting){
      html+='<label class="f">'+esc(t("payPeriodTitle"))+'</label>'+
        choiceHtml(prefix+"Mode",[
          {value:"inherit",label:inheritLabel},
          {value:"custom",label:t("payPeriodCustom")}],
          mode,'data-pay-period-editor="'+prefix+'"',
          t("payPeriodTitle"))+
        '<p class="small">'+esc(t("payPeriodEffective"))+": "+
        esc(payPeriodSummary(cur||inheritSetting))+
        (cur?"":" ("+esc(t("payPeriodInherited"))+")")+"</p>";
    }
    html+='<div id="'+prefix+'CustomWrap"'+
      (inheritSetting&&mode==="inherit"?" hidden":"")+'>'+
      '<label class="f">'+esc(t("payPeriodType"))+'</label>'+
      choiceHtml(prefix+"Type",typeOpts,base.type,
        'data-pay-period-editor="'+prefix+'"',t("payPeriodType"))+
      '<div id="'+prefix+'WeekWrap"'+(base.type==="weekly"?"":" hidden")+'>'+
      '<label class="f">'+esc(t("payPeriodWeekStart"))+'</label>'+
      choiceHtml(prefix+"WeekStart",dayOpts,
        String(base.weekStart==null?1:base.weekStart),null,
        t("payPeriodWeekStart"))+"</div>"+
      '<div id="'+prefix+'AnchorWrap"'+
      ((base.type==="biweekly"||base.type==="monthly")?"":" hidden")+'>'+
      '<label class="f" for="'+prefix+'Anchor">'+
      esc(t("payPeriodAnchor"))+'</label>'+
      '<input id="'+prefix+'Anchor" type="date" dir="ltr" value="'+
      esc(base.anchor||clockTodayKey())+'"></div></div>';
    return html;
  }
  function syncPayPeriodEditor(prefix){
    var modeEl=document.getElementById(prefix+"Mode");
    var typeEl=document.getElementById(prefix+"Type");
    if(!typeEl)return;
    var custom=document.getElementById(prefix+"CustomWrap");
    if(custom)custom.hidden=!!(modeEl&&modeEl.value==="inherit");
    var week=document.getElementById(prefix+"WeekWrap");
    if(week)week.hidden=typeEl.value!=="weekly";
    var anchor=document.getElementById(prefix+"AnchorWrap");
    if(anchor)anchor.hidden=
      !(typeEl.value==="biweekly"||typeEl.value==="monthly");
  }
  function readPayPeriodEditor(prefix,allowInherit){
    var modeEl=document.getElementById(prefix+"Mode");
    if(allowInherit&&modeEl&&modeEl.value==="inherit")return null;
    var type=(document.getElementById(prefix+"Type")||{}).value||"weekly";
    if(type==="daily")return {type:"daily"};
    if(type==="weekly")return {type:"weekly",
      weekStart:Number((document.getElementById(prefix+"WeekStart")||{}).value||1)};
    var anchor=(document.getElementById(prefix+"Anchor")||{}).value||"";
    if(!clockValidKey(anchor)){
      var e=new Error(t("payPeriodAnchorRequired"));
      e.fieldId=prefix+"Anchor"; throw e;
    }
    return {type:type,anchor:anchor};
  }
  function payPeriodSettingsHtml(o){
    if(!canSetPayPeriod(o))return "";
    var orgRaw=normalizePayPeriod(o.payroll_rules&&o.payroll_rules.payPeriod);
    var branches=branchRows||[];
    if(!branches.some(function(b){return b.id===payPeriodBranchSel;}))
      payPeriodBranchSel=branches.length?branches[0].id:"";
    var branch=branches.find(function(b){return b.id===payPeriodBranchSel;});
    var body='<p class="small">'+esc(t("payPeriodNote"))+"</p>"+
      "<h3>"+esc(t("payPeriodOrgDefault"))+"</h3>"+
      payPeriodEditorHtml("orgPayPeriod",orgRaw||orgPayPeriod(o),null,"")+
      '<button class="bigBtn teal" type="button" id="orgPayPeriodSave">'+
      esc(t("payPeriodSave"))+"</button>";
    if(branch){
      body+="<h3>"+esc(t("payPeriodBranch"))+"</h3>"+
        '<label class="f">'+esc(t("branches"))+"</label>"+
        choiceHtml("payPeriodBranchChoice",branches.map(function(b){
          return {value:b.id,label:branchLabel(b),primary:b.name,
            meta:branchKindLabel(b)};}),branch.id,null,t("branches"))+
        payPeriodEditorHtml("branchPayPeriod",branchPayPeriodRaw(branch),
          orgPayPeriod(o),t("payPeriodInheritOrg"))+
        '<button class="bigBtn teal" type="button" id="branchPayPeriodSave">'+
        esc(t("payPeriodSave"))+"</button>";
    }
    return '<section class="card" id="payPeriodSettings" data-no-fold="1">'+
      memberNestedFold("payPeriodFold",t("payPeriodTitle"),body,true)+
      "</section>";
  }
  function payPeriodSaveError(e){
    if(e&&(e.code==="ACTION_TIMEOUT"||e.timeout))
      return t("actionTimeout");
    return /pay_period|payPeriod|set_org_pay_period|set_branch_pay_period|set_member_pay_period|schema cache|function/i
      .test((e&&e.message)||"")?t("payPeriodSetup"):friendly(e);
  }
  function clockRange(o){
    var today=new Date(); today=new Date(today.getFullYear(),today.getMonth(),today.getDate());
    var start,end;
    if(clockPeriod==="all"){
      return {from:"2000-01-01",to:"9999-12-31"};
    }else if(clockPeriod==="range"){
      if(!clockValidKey(clockRangeFrom)||!clockValidKey(clockRangeTo)){
        clockRangeFrom=clockDateKey(new Date(today.getFullYear(),today.getMonth(),1));
        clockRangeTo=clockDateKey(new Date(today.getFullYear(),today.getMonth()+1,0));
      }
      return clockRangeFrom<=clockRangeTo?
        {from:clockRangeFrom,to:clockRangeTo}:
        {from:clockRangeTo,to:clockRangeFrom};
    }else if(clockPeriod==="day"||clockPeriod==="week"||
             clockPeriod==="biweekly"||clockPeriod==="month"){
      var eff=effectivePayPeriod(o,selectedReportPerson(o)).setting;
      var want={day:"daily",week:"weekly",biweekly:"biweekly",
        month:"monthly"}[clockPeriod];
      var setting=eff.type===want?eff:
        want==="daily"?{type:"daily"}:
        want==="weekly"?{type:"weekly",
          weekStart:orgPayPeriod(o).weekStart==null?1:orgPayPeriod(o).weekStart}:
        want==="biweekly"?{type:"biweekly",
          anchor:eff.anchor||clockDateKey(new Date(today.getFullYear(),today.getMonth(),1))}:
        {type:"monthly",
          anchor:eff.anchor||clockDateKey(new Date(today.getFullYear(),today.getMonth(),1))};
      return payPeriodRange(setting,clockOffset,today);
    }else{
      var ws=Number(o&&o.payroll_rules&&o.payroll_rules.weekStart); if([0,1,6].indexOf(ws)<0)ws=1;
      start=clockAddDays(today,-((today.getDay()-ws+7)%7)+clockOffset*7); end=clockAddDays(start,6);
    }
    return {from:clockDateKey(start),to:clockDateKey(end)};
  }
  function loadClockRows(){
    var o=activeOrg(); if(!o||!canClock()){clockRows=[];clockTableRows=[];payReportRows=[];return Promise.resolve();}
    var today=clockTodayKey(), range=clockRange(o), uid=(WGSupa.user()||{}).id;
    var person=selectedReportPerson(o);
    var reportJob=person.is_self||!person.membership_id?
      Promise.all([
        WGSupa.reportRecords(o.id,range.from,range.to,null,uid),
        clockPeriod==="all"?Promise.resolve([]):WGSupa.reportRecords(o.id,"2000-01-01",range.to,null,uid)]):
      Promise.all([
        WGSupa.reportPersonRecords(person.membership_id,range.from,range.to),
        clockPeriod==="all"?Promise.resolve([]):WGSupa.reportPersonRecords(person.membership_id,"2000-01-01",range.to)]);
    return Promise.all([
      WGSupa.openClockRecord(o.id,uid),
      reportJob.then(function(x){return x[0];}),
      reportJob.then(function(x){return x[1];})
    ]).then(function(all){
      clockRows=all[0]?[all[0]]:[];
      payReportRows=(all[1]||[]).slice()
        .sort(function(a,b){return String(a.record_date||"").localeCompare(String(b.record_date||""));});
      (all[2]||[]).forEach(function(x){
        if(x.recurring&&(x.type==="deduction"||x.type==="addition")&&
           !payReportRows.some(function(y){return y.id===x.id;}))
          payReportRows.push(x);
      });
      clockTableRows=payReportRows.filter(function(x){return x.type==="shift";})
        .sort(function(a,b){return String(a.clock_in||a.record_date).localeCompare(String(b.clock_in||b.record_date));});
      preloadClockPhotos(clockTableRows);
    }).catch(function(e){
      if(selectedReportPerson(o).is_self){
        clockRows=clockRows||[];clockTableRows=clockTableRows||[];payReportRows=payReportRows||[];
      }else{
        clockTableRows=[];payReportRows=[];msgSeq++;msg=friendly(e);msgErr=true;
        lastActionSection="reportPersonCard";
      }
    });
  }
  function clockTime(v){ if(!v)return "—"; var d=new Date(v); return isNaN(d)?"—":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
  function clockDuration(r){ if(!r.clock_in||!r.clock_out)return null; var ms=new Date(r.clock_out)-new Date(r.clock_in); return ms>=0?ms/3600000:null; }
  function clockPhotoPaths(r){
    var inPath=r.clock_in_photo_path||(!r.clock_out_photo_path?r.photo_path:"")||"";
    var outPath=r.clock_out_photo_path&&r.clock_out_photo_path!==inPath?r.clock_out_photo_path:"";
    return {inPath:inPath,outPath:outPath};
  }
  function preloadClockPhotos(rows){
    var paths=[];
    (rows||[]).forEach(function(r){
      var x=clockPhotoPaths(r);
      [x.inPath,x.outPath].forEach(function(path){
        if(path&&paths.indexOf(path)<0)paths.push(path);
      });
    });
    paths.forEach(function(path){
      if(clockPhotoUrls[path]||clockPhotoBusy[path]||clockPhotoFailed[path])return;
      clockPhotoBusy[path]=true;
      WGSupa.clockPhotoUrl(path).then(function(url){
        clockPhotoUrls[path]=url;clockPhotoBusy[path]=false;render();
      }).catch(function(){
        clockPhotoBusy[path]=false;clockPhotoFailed[path]=true;render();
      });
    });
  }
  function clockMapHtml(lat,lng,label,branchId){
    if(lat==null||lng==null)return "";
    lat=Number(lat);lng=Number(lng);
    if(!isFinite(lat)||!isFinite(lng)||lat<-90||lat>90||lng<-180||lng>180)return "";
    var branch=(branchRows||[]).find(function(b){
      return branchId&&b.id===branchId;})||null;
    return '<button type="button" class="clockMapLink" data-clock-map '+
      'data-clock-map-lat="'+esc(lat)+'" data-clock-map-lng="'+esc(lng)+
      '" data-clock-map-title="'+esc(label||t("viewOnMap"))+
      '" data-clock-map-address="'+esc(branch&&branch.address||"")+
      '" data-clock-map-radius="'+esc(branch&&branch.radius_m||"")+
      '" aria-label="'+esc(label)+'"><span>📍 '+esc(t("viewOnMap"))+
      '</span></button>';
  }

  /* Davoud Dec 26: clock-photo Share/Save. iOS file-share sheet
     includes Save Image, so Share alone there; Android/Windows
     get Share + Save; no file-share gets Save/download only. */
  var clockPhotoActionBusy={}, clockPhotoBlobCache={};
  function clockPhotoIsIOS(){
    var nav=window.navigator||{}, ua=String(nav.userAgent||"");
    return /iPad|iPhone|iPod/i.test(ua)||
      (nav.platform==="MacIntel"&&Number(nav.maxTouchPoints||0)>1);
  }
  function clockPhotoCanShareFiles(){
    try{
      if(!navigator.share||!navigator.canShare||typeof File==="undefined")
        return false;
      return !!navigator.canShare({files:[
        new File([""],"payroll-photo.jpg",{type:"image/jpeg"})]});
    }catch(e){return false;}
  }
  function clockPhotoActions(){
    var share=clockPhotoCanShareFiles();
    if(share&&clockPhotoIsIOS())return ["share"];
    return share?["share","save"]:["save"];
  }
  function clockPhotoFileName(meta,blob,path){
    meta=meta||{};
    var ext="jpg", type=String(blob&&blob.type||"").toLowerCase();
    if(type.indexOf("png")>=0)ext="png";
    else if(type.indexOf("webp")>=0)ext="webp";
    else if(type.indexOf("heic")>=0)ext="heic";
    else{
      var m=String(path||"").match(/\.(jpe?g|png|webp|heic)(?:\?|$)/i);
      if(m)ext=m[1].toLowerCase().replace("jpeg","jpg");
    }
    var parts=[meta.person||"Payroll",meta.date||"",meta.time||"",
      meta.kind==="out"?"clock-out":"clock-in"];
    var name=parts.join("-").replace(/[:]/g,"-")
      .replace(/[\\/:*?"<>|#%&{}$!'@+=`~]/g,"-")
      .replace(/\s+/g,"-").replace(/-+/g,"-")
      .replace(/^-|-$/g,"").slice(0,120);
    return (name||"Payroll-clock-photo")+"."+ext;
  }
  function clockPhotoFetchBlob(path){
    if(clockPhotoBlobCache[path])return Promise.resolve(clockPhotoBlobCache[path]);
    function grab(url){
      return fetch(url,{credentials:"omit"}).then(function(r){
        if(!r.ok)throw new Error("photo download "+r.status);
        return r.blob();
      }).then(function(blob){
        if(!blob||!blob.size)throw new Error("photo empty");
        clockPhotoBlobCache[path]=blob;return blob;
      });
    }
    var url=clockPhotoUrls[path];
    var first=url?grab(url):Promise.reject(new Error("photo unavailable"));
    return first.catch(function(){
      return WGSupa.clockPhotoUrl(path).then(function(fresh){
        clockPhotoUrls[path]=fresh;return grab(fresh);
      });
    });
  }
  function clockPhotoActionMsg(btn,text,err){
    var box=btn&&btn.closest?
      btn.closest(".clockPunch,.clockPhotoViewer"):null;
    if(!box)return;
    var el=box.querySelector(".clockPhotoActionMsg");
    if(!el){
      el=document.createElement("p");
      el.className="clockPhotoActionMsg";el.setAttribute("role","status");
      var actions=box.querySelector(".clockPhotoActions");
      if(actions&&actions.parentNode)
        actions.parentNode.insertBefore(el,actions.nextSibling);
      else box.appendChild(el);
    }
    el.textContent=text||"";el.hidden=!text;
    el.classList.toggle("err",!!err);
  }
  function clockPhotoSetBusy(btn,busy){
    var box=btn&&btn.closest?
      btn.closest(".clockPunch,.clockPhotoViewer"):null;
    if(box)Array.prototype.forEach.call(
      box.querySelectorAll("[data-clock-photo-action]"),
      function(b){b.disabled=!!busy;b.setAttribute("aria-busy",busy?"true":"false");});
  }
  function saveClockPhotoBlob(blob,name){
    if(window.showSaveFilePicker){
      var ext=(name.split(".").pop()||"jpg").toLowerCase();
      var mime=blob.type||(ext==="png"?"image/png":"image/jpeg");
      var accept={};accept[mime]=["."+ext];
      return window.showSaveFilePicker({suggestedName:name,
        types:[{description:"Image",accept:accept}]})
        .then(function(handle){return handle.createWritable();})
        .then(function(writable){
          return writable.write(blob).then(function(){return writable.close();});
        });
    }
    return new Promise(function(resolve){
      var url=URL.createObjectURL(blob), a=document.createElement("a");
      a.href=url;a.download=name;a.rel="noopener";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(url);},4000);
      resolve();
    });
  }
  function doClockPhotoAction(btn){
    var action=btn.getAttribute("data-clock-photo-action");
    var path=btn.getAttribute("data-clock-photo-path")||"";
    if(!path||clockPhotoActionBusy[path])return;
    var meta={person:btn.getAttribute("data-clock-photo-person")||"",
      date:btn.getAttribute("data-clock-photo-date")||"",
      time:btn.getAttribute("data-clock-photo-time")||"",
      kind:btn.getAttribute("data-clock-photo-kind")||"in",
      label:btn.getAttribute("data-clock-photo-label")||t("clockPhoto")};
    clockPhotoActionBusy[path]=action;
    clockPhotoSetBusy(btn,true);clockPhotoActionMsg(btn,"",false);
    syncGlobalLoading();
    clockPhotoFetchBlob(path).then(function(blob){
      var name=clockPhotoFileName(meta,blob,path);
      if(action==="share"){
        var file=new File([blob],name,
          {type:blob.type||"image/jpeg",lastModified:Date.now()});
        if(!navigator.canShare||!navigator.canShare({files:[file]}))
          throw new Error("file share unsupported");
        return navigator.share({files:[file],title:meta.label});
      }
      return saveClockPhotoBlob(blob,name).then(function(){
        clockPhotoActionMsg(btn,
          clockPhotoIsIOS()&&!window.showSaveFilePicker?
            t("photoSaveHint"):t("photoSaved"),false);
      });
    }).catch(function(e){
      if(e&&(e.name==="AbortError"||/abort|cancel/i.test(e.message||"")))
        return;
      clockPhotoActionMsg(btn,
        action==="share"?t("photoShareFailed"):t("photoSaveFailed"),true);
    }).then(function(){
      delete clockPhotoActionBusy[path];
      clockPhotoSetBusy(btn,false);syncGlobalLoading();
    });
  }
  function clockPhotoActionsHtml(path,meta){
    if(!path||!clockPhotoUrls[path])return "";
    meta=meta||{};
    var icons={
      share:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v13M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
    return '<div class="clockPhotoActions">'+clockPhotoActions().map(function(action){
      var label=t(action==="share"?"sharePhoto":"savePhoto");
      return '<button type="button" class="clockPhotoActionBtn" '+
        'data-clock-photo-action="'+action+'" '+
        'data-clock-photo-path="'+esc(path)+'" '+
        'data-clock-photo-person="'+esc(meta.person||"")+'" '+
        'data-clock-photo-date="'+esc(meta.date||"")+'" '+
        'data-clock-photo-time="'+esc(meta.time||"")+'" '+
        'data-clock-photo-kind="'+esc(meta.kind||"in")+'" '+
        'data-clock-photo-label="'+esc(meta.label||"")+'" '+
        'aria-label="'+esc(label+": "+(meta.label||""))+'">'+
        icons[action]+'<span>'+esc(label)+'</span></button>';
    }).join("")+'</div><p class="clockPhotoActionMsg" role="status" hidden></p>';
  }
  function openClockPhotoViewer(url,label,path,meta){
    if(!url)return;
    var old=document.querySelector(".clockPhotoViewer"); if(old)old.remove();
    var prev=document.activeElement;
    var wrap=document.createElement("div");
    wrap.className="clockPhotoViewer";wrap.setAttribute("role","dialog");
    wrap.setAttribute("aria-modal","true");wrap.setAttribute("aria-label",label||t("clockPhoto"));
    wrap.innerHTML='<div class="clockPhotoViewerBar"><span></span>'+
      '<button type="button" class="clockPhotoViewerClose" aria-label="'+esc(t("closePhoto"))+'">\u00d7</button></div>'+
      '<img alt="">'+
      (path?'<div class="clockPhotoViewerActions">'+
        clockPhotoActionsHtml(path,Object.assign({},meta||{},{label:label}))+
        '</div>':"");
    wrap.querySelector(".clockPhotoViewerBar span").textContent=label||t("clockPhoto");
    var img=wrap.querySelector("img");img.src=url;img.alt=label||t("clockPhoto");
    function done(){
      document.removeEventListener("keydown",onKey,true);wrap.remove();
      if(prev&&prev.focus)try{prev.focus({preventScroll:true});}catch(e){}
    }
    function onKey(e){if(e.key==="Escape"){e.preventDefault();done();}}
    wrap.querySelector(".clockPhotoViewerClose").onclick=done;
    Array.prototype.forEach.call(
      wrap.querySelectorAll("[data-clock-photo-action]"),function(btn){
        btn.onclick=function(e){e.stopPropagation();doClockPhotoAction(btn);};
      });
    var longPressAt=0;
    wrap.addEventListener("contextmenu",function(){longPressAt=Date.now();});
    wrap.addEventListener("click",function(e){
      if(longPressAt&&Date.now()-longPressAt<1500){longPressAt=0;return;}
      if(e.target===wrap||e.target===img)done();
    });
    document.addEventListener("keydown",onKey,true);
    document.body.appendChild(wrap);
    wrap.querySelector(".clockPhotoViewerClose").focus();
  }
  function clockPunchHtml(label,time,photoLabel,path,lat,lng,mapLabel,branchId,meta){
    var url=path?clockPhotoUrls[path]:"";
    var photo=url?
      '<figure class="clockPunchPhoto"><button type="button" class="clockPunchPhotoBtn" data-clock-photo="'+esc(path)+'" data-clock-photo-label="'+esc(photoLabel)+'" data-clock-photo-person="'+esc(meta&&meta.person||"")+'" data-clock-photo-date="'+esc(meta&&meta.date||"")+'" data-clock-photo-time="'+esc(meta&&meta.time||"")+'" data-clock-photo-kind="'+esc(meta&&meta.kind||"in")+'" aria-label="'+esc(t("viewPhoto"))+': '+esc(photoLabel)+'"><img src="'+esc(url)+'" alt="'+esc(photoLabel)+'"></button><figcaption>'+esc(photoLabel)+'</figcaption></figure>':
      '<div class="clockPunchPhoto clockPunchPhotoEmpty" aria-label="'+esc(photoLabel)+'"><span>'+esc(photoLabel)+'</span>'+'<b>—</b>' +'</div>';
    return '<section class="clockPunch"><div class="clockPunchHead"><span>'+esc(label)+'</span><b dir="ltr">'+esc(time)+'</b></div>'+photo+(url?clockPhotoActionsHtml(path,Object.assign({},meta||{},{label:photoLabel})):"")+clockMapHtml(lat,lng,mapLabel,branchId)+'</section>';
  }

  /* Report search: Persian/Arabic-Indic digits match Latin digits,
     case-insensitive substring over invoice/date/amount/branch/person. */
  function reportSearchNorm(v){
    return String(v==null?"":v)
      .replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-1776);})
      .replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-1632);})
      .toLowerCase().trim();
  }
  function reportSearchMatch(query,parts){
    var q=reportSearchNorm(query); if(!q)return true;
    var hay=parts.map(reportSearchNorm).join(" ");
    return q.split(/\s+/).every(function(w){return hay.indexOf(w)>=0;});
  }
  function reportDateParts(key){
    var p=String(key||"").split("-");
    return p.length===3?[key,p[2]+"/"+p[1]+"/"+p[0],p[1]+"/"+p[2]+"/"+p[0]]:[key];
  }
  function reportSearchHtml(id,value,placeholderKey){
    return '<div class="orgSearchWrap reportSearchWrap"><span class="orgSearchIcon" aria-hidden="true">⌕</span>'+
      '<input id="'+id+'" type="search" autocomplete="off" value="'+esc(value)+
      '" placeholder="'+esc(t(placeholderKey))+'" aria-label="'+esc(t(placeholderKey))+'">'+
      '<button class="orgSearchClear" type="button" data-report-search-clear="'+id+
      '" aria-label="'+esc(t("clearSearch"))+'" title="'+esc(t("clearSearch"))+'"'+
      (value?"":" hidden")+'>×</button></div>';
  }
  function periodShortLabel(period,key){
    var short={en:{range:"Range",day:"Daily",week:"Weekly",biweekly:"2 weeks",month:"Monthly",all:"All"},fa:{range:"بازه",day:"روزانه",week:"هفتگی",biweekly:"دو هفته",month:"ماهانه",all:"همه"},tr:{range:"Aralık",day:"Günlük",week:"Haftalık",biweekly:"2 hafta",month:"Aylık",all:"Tümü"}};
    return (short[lang()]&&short[lang()][period])||t(key);
  }
  function clockTableHtml(o,viewOnly){
    var range=clockRange(o), total=0;
    var branchName={}; (branchRows||[]).forEach(function(b){branchName[b.id]=b.name;});
    var person=selectedReportPerson(o);
    var clockRowsAll=clockTableRows.filter(function(r){return !person.user_id||!r.user_id||r.user_id===person.user_id;});
    clockRowsAll.forEach(function(r){var h=clockDuration(r);if(h!=null)total+=h;});
    /* Totals above are over the whole period; search only filters
       which rows are listed, with its own labelled match count/hours. */
    var clockFiltered=clockRowsAll.filter(function(r){
      return reportSearchMatch(reportSearchClock,
        reportDateParts(r.record_date).concat([branchName[r.branch_id]||"",reportPersonName(o)]));});
    var clockFilteredHours=0;
    clockFiltered.forEach(function(r){var h=clockDuration(r);if(h!=null)clockFilteredHours+=h;});
    var clockShown=Math.min(reportClockShown,clockFiltered.length);
    var body=clockFiltered.slice(0,clockShown).map(function(r){
      var h=clockDuration(r);
      var canEditPunch=!viewOnly&&(person.is_self?canManualClock(o):person.can_manage);
      var actions=canEditPunch?
        '<div class="saleActions"><button class="smallBtn" type="button" data-edit-manual-clock="'+esc(r.id)+'"'+(manualClockBusy?" disabled":"")+'>'+esc(t("editBranch"))+'</button>'+
        (person.can_delete?'<button class="smallBtn danger" type="button" data-delete-manual-clock="'+esc(r.id)+'"'+(manualClockBusy?" disabled":"")+'>'+esc(t("deleteBranch"))+'</button>':"")+'</div>':"";
      var recorder=recordedByName(r);
      var photos=clockPhotoPaths(r);
      return '<article class="clockRecord"><div class="clockRecordHead"><strong dir="ltr">'+esc(r.record_date||"")+'</strong><strong dir="ltr">'+(h==null?"—":h.toFixed(2))+' '+esc(t("clockHours"))+'</strong></div>'+
        '<div class="clockRecordPunches">'+
        clockPunchHtml(t("clockIn"),clockTime(r.clock_in),t("photoIn"),photos.inPath,r.clock_in_lat!=null?r.clock_in_lat:(!r.clock_out?r.lat:null),r.clock_in_lng!=null?r.clock_in_lng:(!r.clock_out?r.lng:null),t("mapIn"),r.branch_id,{person:reportPersonName(o),date:r.record_date||"",time:clockTime(r.clock_in),kind:"in"})+
        clockPunchHtml(t("clockOut"),clockTime(r.clock_out),t("photoOut"),photos.outPath,r.clock_out_lat!=null?r.clock_out_lat:(r.clock_out?r.lat:null),r.clock_out_lng!=null?r.clock_out_lng:(r.clock_out?r.lng:null),t("mapOut"),r.branch_id,{person:reportPersonName(o),date:r.record_date||"",time:clockTime(r.clock_out),kind:"out"})+'</div>'+
        ((branchName[r.branch_id]||recorder)?'<div class="clockRecordMeta">'+(branchName[r.branch_id]?'<span>'+esc(t("branches"))+': <bdi>'+esc(branchName[r.branch_id])+'</bdi></span>':"")+
        (recorder?'<span>'+esc(t("manualRecordedBy"))+': <bdi>'+esc(recorder)+'</bdi></span>':"")+'</div>':"")+
        actions+'</article>';
    }).join("");
    if(!body) body='<p class="small">'+esc(reportSearchClock?t("reportNoMatch"):t("clockNone"))+'</p>';
    return '<section class="card" id="clockTableCard"><details class="reportFold" id="reportClockDetails"'+(reportClockOpen?" open":"")+'><summary>'+reportHeading("h2",person.is_self?t("clockTable"):t("reportClockOf"),viewOnly||person.is_self?"":reportPersonName(o))+'<span class="reportFoldTotal" dir="ltr">'+total.toFixed(2)+' '+esc(t("clockHours"))+'</span></summary>'+
      (viewOnly?"":reportPeriodHtml(o))+reportSearchHtml("reportSearchClock",reportSearchClock,"reportSearchClock")+
      (reportSearchClock?'<p class="small">'+esc(t("reportMatchCount").replace("{count}",clockFiltered.length))+' · '+esc(t("reportFilteredHours"))+': <span dir="ltr">'+clockFilteredHours.toFixed(2)+'</span></p>':
        (clockPeriod==="all"?'<p class="small">'+esc(t("reportRecordCount").replace("{count}",clockRowsAll.length))+'</p>':""))+
      '<div class="reportListScroll clockRecords" id="reportClockScroll">'+body+'</div>'+reportMoreHtml("clock",clockShown,clockFiltered.length)+'<div class="clockRecordTotal"><span>'+esc(t("clockTotal"))+'</span><strong dir="ltr">'+total.toFixed(2)+'</strong></div></div></details></section>';
  }

  function payNum(v){ var n=Number(v); return isFinite(n)?n:0; }
  function payMoney(o,v){
    var cur=String((o&&o.currency)||"CAD").toUpperCase();
    try{ return new Intl.NumberFormat(lang(),{style:"currency",currency:cur}).format(payNum(v)); }
    catch(e){ return payNum(v).toFixed(2)+" "+cur; }
  }
  function paySaleTax(r,taxRate){
    if(r.cash)return 0;
    var rate=Math.max(0,payNum(taxRate));
    return payNum(r.amount)-payNum(r.amount)/(1+rate/100);
  }
  /* Davoud Dec 29: commission is on the total minus tax and
     minus delivery. Delivery is the pre-tax invoice amount. */
  function paySaleBase(r,taxRate){
    var preTax=r.cash?payNum(r.amount):
      payNum(r.amount)-paySaleTax(r,taxRate);
    return Math.max(0,preTax-Math.max(0,payNum(r.delivery)));
  }
  function paySaleCommission(r,pay){
    var pct=(r.commission_pct==null?pay.percent:r.commission_pct);
    return paySaleBase(r,pay.taxRate)*
      Math.max(0,payNum(pct))/100;
  }
  function saleTaxRateFor(person){
    var pay=person&&person.is_self?personalSettings():
      WGPersonalSettings.normalizePay(
        (person&&person.pay_settings)||{},lang());
    return Math.max(0,payNum(pay.taxRate));
  }
  function updateSalePreview(){
    var box=document.getElementById("salePreview");
    if(!box)return;
    var amount=Number((document.getElementById("saleAmount")||{}).value);
    var hasDelivery=document.getElementById("saleHasDelivery");
    var deliveryWrap=document.getElementById("saleDeliveryWrap");
    if(deliveryWrap)deliveryWrap.hidden=!(hasDelivery&&hasDelivery.checked);
    var delivery=hasDelivery&&hasDelivery.checked?
      Number((document.getElementById("saleDelivery")||{}).value):0;
    var pct=Number((document.getElementById("saleCommission")||{}).value);
    var cash=(document.getElementById("saleKind")||{}).value!=="card";
    var base=paySaleBase({amount:isFinite(amount)?amount:0,cash:cash,
      delivery:isFinite(delivery)?delivery:0},
      Number(box.getAttribute("data-tax-rate")));
    var org={currency:box.getAttribute("data-currency")||"CAD"};
    var baseEl=document.getElementById("salePreviewBase");
    var commEl=document.getElementById("salePreviewCommission");
    if(baseEl)baseEl.textContent=payMoney(org,base);
    if(commEl)commEl.textContent=payMoney(org,
      base*Math.max(0,isFinite(pct)?pct:0)/100);
  }
  function saleCommissionCap(o,person){
    if(person&&person.commission_cap!=null)
      return Math.max(0,payNum(person.commission_cap));
    if(person&&person.pay_settings&&person.pay_settings.percent!=null)
      return Math.max(0,payNum(person.pay_settings.percent));
    if(person&&person.is_self){
      var selfRow=o&&(financialRows||[]).find(function(m){
        return m.membership_org_id===o.id&&m.is_self;});
      var pay=(selfRow&&selfRow.pay_settings)||
        (o&&o.membership&&o.membership.pay_settings);
      if(pay&&pay.percent!=null)return Math.max(0,payNum(pay.percent));
    }
    return 0;
  }
  function specialCommissionRule(date,branchId){
    var rows=(specialCommissionRows||[]).filter(function(r){
      return date>=r.starts_on&&date<=r.ends_on&&
        (!r.branch_id||r.branch_id===branchId);});
    rows.sort(function(a,b){
      var ab=a.branch_id?1:0,bb=b.branch_id?1:0;
      if(ab!==bb)return bb-ab;
      return String(b.updated_at||b.created_at||"")
        .localeCompare(String(a.updated_at||a.created_at||""));});
    return rows[0]||null;
  }
  function effectiveSaleCommissionCap(o,person,date,branchId){
    var rule=specialCommissionRule(date,branchId);
    return rule?Math.max(0,payNum(rule.percent)):saleCommissionCap(o,person);
  }
  function paySumLine(label,value,cls){
    return '<div class="paySumLine'+(cls?" "+cls:"")+'"><span>'+esc(label)+
      '</span><span dir="ltr">'+esc(value)+'</span></div>';
  }
  function payItemSchedule(r){
    var monthly=Math.max(0,payNum(r.amount));
    var total=r.total_amount==null?null:Math.max(0,payNum(r.total_amount));
    if(!r.recurring||!total||!monthly)return null;
    var count=Number(r.installment_count)||
      Math.ceil((total-0.0000001)/monthly);
    var final=Math.round((total-monthly*(count-1))*100)/100;
    if(!r.installment_count&&count>1&&final<100){
      count--; final=Math.round((monthly+final)*100)/100;
    }
    var start=String(r.record_date||"").slice(0,7).split("-");
    var endIndex=(+start[0])*12+(+start[1]-1)+count-1;
    var endYear=Math.floor(endIndex/12),endMonth=endIndex%12+1;
    return {total:total,monthly:monthly,count:count,final:final,
      end:endYear+"-"+String(endMonth).padStart(2,"0")};
  }
  function payItemOccurrences(r,range){
    if(!r.recurring)return 1;
    var start=String(r.record_date||"").slice(0,7);
    var from=range.from.slice(0,7),to=range.to.slice(0,7);
    if(to>"9999-12")to=clockTodayKey().slice(0,7);
    if(!start||start>to)return 0;
    var schedule=payItemSchedule(r);
    if(schedule&&to>schedule.end)to=schedule.end;
    if(start>to)return 0;
    var first=start>from?start:from;
    var a=first.split("-"),b=to.split("-");
    return Math.max(0,(+b[0]-+a[0])*12+(+b[1]-+a[1])+1);
  }
  function payItemAmountInRange(r,range){
    var monthly=Math.max(0,payNum(r.amount));
    if(!r.recurring)return monthly;
    var count=payItemOccurrences(r,range),schedule=payItemSchedule(r);
    if(!count)return 0;
    if(!schedule)return monthly*count;
    var start=String(r.record_date||"").slice(0,7);
    var first=start>range.from.slice(0,7)?start:range.from.slice(0,7);
    var a=start.split("-"),b=first.split("-");
    var firstIndex=(+b[0]-+a[0])*12+(+b[1]-+a[1]);
    var sum=0;
    for(var i=0;i<count;i++){
      var index=firstIndex+i;
      sum+=index===schedule.count-1?schedule.final:schedule.monthly;
    }
    return Math.round(sum*100)/100;
  }
  function payItemScheduleText(o,r){
    var schedule=payItemSchedule(r); if(!schedule)return "";
    return t("payItemTotalAmount").replace(" (optional)","")
      .replace(" (اختیاری)","").replace(" (isteğe bağlı)","")+": "+
      payMoney(o,schedule.total)+" · "+
      t("payItemInstallments").replace("{count}",schedule.count)+" · "+
      t("payItemFinal").replace("{amount}",payMoney(o,schedule.final))+" · "+
      t("payItemEnds").replace("{date}",schedule.end);
  }
  function ownPayReportHtml(o,part){
    var person=selectedReportPerson(o);
    var pay=person.is_self?personalSettings():
      Object.assign(WGPersonalSettings.normalize(null,lang()),
        WGPersonalSettings.normalizePay(person.pay_settings||{},lang()));
    var rows=(payReportRows||[]).filter(function(r){return !person.user_id||!r.user_id||r.user_id===person.user_id;});
    var hours=0,salesTotal=0,commission=0,deductions=0,additions=0;
    var sales=[],dedRows=[],addRows=[];
    rows.forEach(function(r){
      if(r.type==="shift"){
        var h=clockDuration(r);
        hours+=h==null?Math.max(0,payNum(r.hours)):h;
      }else if(r.type==="sale"){
        sales.push(r); salesTotal+=payNum(r.amount);
        commission+=paySaleCommission(r,pay);
      }else if(r.type==="deduction"||r.type==="addition"){
        var count=payItemOccurrences(r,clockRange(o));
        if(!count)return;
        r._payCount=count;
        if(r.type==="deduction"){dedRows.push(r);deductions+=payItemAmountInRange(r,clockRange(o));}
        else{addRows.push(r);additions+=payItemAmountInRange(r,clockRange(o));}
      }
    });
    var base=hours*Math.max(0,payNum(pay.rate));
    var net=base+commission-deductions+additions;
    var range=clockRange(o);
    var branchName={}; (branchRows||[]).forEach(function(b){branchName[b.id]=b.name;});
    var salesFiltered=sales.filter(function(r){
      return reportSearchMatch(reportSearchSales,
        [r.invoice||""].concat(reportDateParts(r.record_date))
        .concat([String(payNum(r.amount)),branchName[r.branch_id]||"",reportPersonName(o)]));});
    var salesFilteredTotal=0;
    salesFiltered.forEach(function(r){salesFilteredTotal+=payNum(r.amount);});
    var salesShown=Math.min(reportSalesShown,salesFiltered.length);
    var saleHtml=salesFiltered.length?salesFiltered.slice(0,salesShown).map(function(r){
      return '<div class="payRecordRow"><div class="payRecordHead"><span>'+
        esc(r.invoice?t("payInvoice")+" "+r.invoice:t("payNoInvoice"))+
        ' · <span dir="ltr">'+esc(r.record_date||"")+'</span></span><span dir="ltr">'+
        esc(payMoney(o,r.amount))+'</span></div><div class="small">'+
        esc(t(r.cash?"payCash":"payCard"))+
        (branchName[r.branch_id]?' · '+esc(branchName[r.branch_id]):"")+
        ' · '+esc(t("payTax"))+': '+
        '<span dir="ltr">'+esc(payMoney(o,paySaleTax(r,pay.taxRate)))+'</span>'+
        (payNum(r.delivery)>0?' · '+esc(t("saleDelivery"))+': '+
        '<span dir="ltr">'+esc(payMoney(o,r.delivery))+'</span>':"")+
        ' · '+esc(t("payCommission"))+': <span dir="ltr">'+
        esc(payMoney(o,paySaleCommission(r,pay)))+' ('+payNum(r.commission_pct==null?pay.percent:r.commission_pct)+'%)</span></div>'+
        (person.can_manage?'<div class="saleActions"><button class="smallBtn" type="button" data-edit-sale="'+esc(r.id)+'"'+(saleBusy?" disabled":"")+'>'+esc(t("editBranch"))+'</button>'+
        (person.can_delete?'<button class="smallBtn danger" type="button" data-delete-sale="'+esc(r.id)+'"'+(saleBusy?" disabled":"")+'>'+esc(t("deleteBranch"))+'</button>':"")+'</div>':"")+'</div>';
    }).join(""):'<p class="small">'+esc(reportSearchSales?t("reportNoMatch"):t("payNoSales"))+'</p>';
    function itemRows(list,sign){
      return list.map(function(r){
        return '<div class="payRecordRow"><div class="payRecordHead"><span>'+
          esc(r.title||"")+(r.recurring?' · '+esc(t("payItemRecurring"))+
          (r._payCount>1?' ×'+r._payCount:""):"")+
          ' · <span dir="ltr">'+esc(r.record_date||"")+
          '</span></span><span dir="ltr">'+sign+
          esc(payMoney(o,payItemAmountInRange(r,range)))+
          '</span></div></div>';
      }).join("");
    }
    /* Davoud Dec 23: گزارش حقوق و فروش direct under گزارشات مالی;
       فروش‌ها holds only the sales list. */
    if(part==="sales")return reportSearchHtml("reportSearchSales",reportSearchSales,"reportSearchSales")+
      (reportSearchSales?'<p class="small">'+esc(t("reportMatchCount").replace("{count}",salesFiltered.length))+' · '+esc(t("reportFilteredSales"))+': <span dir="ltr">'+esc(payMoney(o,salesFilteredTotal))+'</span></p>':
        (clockPeriod==="all"?'<p class="small">'+esc(t("reportRecordCount").replace("{count}",sales.length))+'</p>':""))+
      '<div class="reportListScroll" id="reportSalesScroll">'+saleHtml+'</div>'+reportMoreHtml("sales",salesShown,salesFiltered.length);
    return (clockPeriod==="all"?'<p class="small">'+esc(t("clockAll"))+' · '+esc(t("reportRecordCount").replace("{count}",rows.length))+'</p>':
      '<p class="small" dir="ltr">'+range.from+' — '+range.to+'</p>')+
      '<div class="paySummary">'+
      paySumLine(t("payTotalHours"),hours.toFixed(2))+
      paySumLine(t("payBase")+" ("+payMoney(o,pay.rate)+")",payMoney(o,base))+
      paySumLine(t("paySalesTotal"),payMoney(o,salesTotal))+
      paySumLine(t("payCommission")+" ("+payNum(pay.percent)+"%)","+"+payMoney(o,commission))+
      paySumLine(t("payDeductions"),"-"+payMoney(o,deductions))+
      paySumLine(t("payAdditions"),"+"+payMoney(o,additions))+
      paySumLine(t("payNet"),payMoney(o,net),"net")+'</div>';
  }

  function reportBranchRows(o){
    var person=selectedReportPerson(o), rows=branchScopeRows().slice();
    if(!person.is_self&&person.scope==="branch")
      rows=rows.filter(function(b){return (person.branch_ids||[]).indexOf(b.id)>=0;});
    return rows;
  }
  function saleFormHtml(o,reportMode){
    var person=reportMode?selectedReportPerson(o):
      {is_self:true,user_id:(WGSupa.user()||{}).id};
    var editing=(payReportRows||[]).find(function(r){
      return r.id===editingSaleId&&r.type==="sale"&&
        r.user_id===person.user_id;});
    var rows=reportMode?reportBranchRows(o):branchScopeRows();
    if(editing&&editing.branch_id&&!rows.some(function(b){return b.id===editing.branch_id;})){
      var oldBranch=(branchRows||[]).find(function(b){return b.id===editing.branch_id;});
      if(oldBranch)rows.push(oldBranch);
    }
    var branchId=editing&&rows.some(function(b){
      return b.id===editing.branch_id;})?editing.branch_id:
      (rows[0]&&rows[0].id)||"";
    var saleDateValue=editing?editing.record_date:clockTodayKey();
    var baseCommissionCap=saleCommissionCap(o,person);
    var specialRule=specialCommissionRule(saleDateValue,branchId);
    var commissionCap=specialRule?Math.max(0,payNum(specialRule.percent)):baseCommissionCap;
    var commissionValue=editing&&editing.commission_pct!=null?
      payNum(editing.commission_pct):commissionCap;
    var saleTaxRate=saleTaxRateFor(person);
    var saleCash=!editing||!!editing.cash;
    var saleBase=paySaleBase({amount:editing?editing.amount:0,
      cash:saleCash,delivery:editing?editing.delivery:0},saleTaxRate);
    var branchHtml=rows.length?
      '<label class="f">'+esc(t("saleBranch"))+'</label>'+
      hybridChoiceHtml("saleBranch",rows.map(function(b){
        return {value:b.id,label:branchLabel(b),
          primary:b.name,meta:branchKindLabel(b)};}),
        branchId,t("saleBranch")):
      '<input type="hidden" id="saleBranch" value="">'+
      (branchRows.length?'<p class="small">'+
        esc(t("branchPickOne"))+'</p>':"");
    return '<section class="card" id="saleCard">'+
      reportHeading("h2",t(editing?"saleEdit":"saleAdd"),person.is_self?"":reportPersonName(o))+
      '<label class="f" for="saleDate">'+esc(t("saleDate"))+
      '</label><input id="saleDate" type="date" value="'+
      esc(saleDateValue)+'">'+
      '<label class="f" for="saleInvoice">'+
      esc(t("payInvoice"))+'</label>'+
      '<input id="saleInvoice" type="text" autocomplete="off" value="'+
      esc(editing?editing.invoice||"":"")+'">'+
      '<label class="f" for="saleAmount">'+esc(t("saleAmount"))+
      '</label><input id="saleAmount" type="number" min="0.01" '+
      'step="0.01" inputmode="decimal" value="'+
      esc(editing?editing.amount:"")+'" dir="ltr">'+
      '<label class="f">'+esc(t("saleKind"))+'</label>'+
      hybridChoiceHtml("saleKind",[
        {value:"cash",label:t("saleCashNote")},
        {value:"card",label:t("saleCardNote")}],
        editing&&!editing.cash?"card":"cash",t("saleKind"))+
      '<label class="checkRow"><input type="checkbox" '+
      'id="saleHasDelivery"'+
      (editing&&payNum(editing.delivery)>0?" checked":"")+
      '><span>'+esc(t("saleHasDelivery"))+'</span></label>'+
      '<div id="saleDeliveryWrap"'+
      (editing&&payNum(editing.delivery)>0?"":" hidden")+'>'+
      '<label class="f" for="saleDelivery">'+
      esc(t("saleDelivery"))+'</label>'+
      '<input id="saleDelivery" type="number" min="0" '+
      'step="0.01" inputmode="decimal" value="'+
      esc(editing&&payNum(editing.delivery)>0?editing.delivery:"")+
      '" dir="ltr"></div>'+
      '<label class="f" for="saleCommission">'+
      esc(t("saleCommission"))+'</label>'+
      '<input id="saleCommission" type="number" min="0" max="'+
      commissionCap+'" step="0.01" inputmode="decimal" value="'+
      commissionValue+'" dir="ltr" data-base-cap="'+baseCommissionCap+
      '" data-current-cap="'+commissionCap+'">'+
      '<p class="small" id="saleCommissionNote">'+esc(t(specialRule?
        "specialCommissionCap":"saleCommissionCap")
        .replace("{cap}",commissionCap))+'</p>'+
      '<div class="paySummary" id="salePreview" data-tax-rate="'+
      saleTaxRate+'" data-currency="'+esc(o.currency||"CAD")+'">'+
      '<div class="paySumLine"><span>'+esc(t("saleCommissionBase"))+
      '</span><span dir="ltr" id="salePreviewBase">'+
      esc(payMoney(o,saleBase))+'</span></div>'+
      '<div class="paySumLine"><span>'+esc(t("payCommission"))+
      '</span><span dir="ltr" id="salePreviewCommission">'+
      esc(payMoney(o,saleBase*Math.max(0,commissionValue)/100))+
      '</span></div></div>'+
      branchHtml+
      '<button class="bigBtn teal" id="saleSaveBtn" type="button"'+
      (saleBusy?" disabled":"")+'>'+esc(t("saleSave"))+'</button>'+
      (editing?'<button class="bigBtn light" id="saleCancelBtn" '+
        'type="button">'+esc(t("cancelEdit"))+'</button>':"")+
      '</section>';
  }
  function saveOwnSale(){
    var o=activeOrg(); if(!o||!canClock()||saleBusy)return;
    var date=(document.getElementById("saleDate")||{}).value||"";
    var amount=Number((document.getElementById("saleAmount")||{}).value);
    var branchId=(document.getElementById("saleBranch")||{}).value||null;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||
       isNaN(clockParseKey(date))){
      fieldError("saleDate",t("saleDateRequired"));return;}
    if(!isFinite(amount)||amount<=0){
      fieldError("saleAmount",t("saleAmountRequired"));return;}
    var hasDeliveryEl=document.getElementById("saleHasDelivery");
    var deliveryRaw=hasDeliveryEl&&hasDeliveryEl.checked?
      ((document.getElementById("saleDelivery")||{}).value||"").trim():"";
    var delivery=deliveryRaw===""?0:Number(deliveryRaw);
    var person=selectedReportPerson(o);
    /* Member sale form is in definitions for the selected
       member (report is view-only); own form is in clock. */
    var reportMode=!person.is_self&&person.can_manage&&
      (orgTab==="definitions"||orgTab==="report");
    if(!reportMode)person={is_self:true,
      user_id:(WGSupa.user()||{}).id};
    var commissionCap=effectiveSaleCommissionCap(o,person,date,branchId);
    var commissionPct=Number(
      (document.getElementById("saleCommission")||{}).value);
    if(!isFinite(commissionPct)||commissionPct<0||
       commissionPct>commissionCap){
      fieldError("saleCommission",t("saleCommissionRequired")
        .replace("{cap}",commissionCap));return;}
    var saleCash=(document.getElementById("saleKind")||{}).value!=="card";
    var salePreTax=saleCash?amount:
      amount-paySaleTax({amount:amount,cash:false},
        saleTaxRateFor(person));
    if(!isFinite(delivery)||delivery<0||delivery>salePreTax+0.005){
      fieldError("saleDelivery",t("saleDeliveryInvalid"));return;}
    if((reportMode?reportBranchRows(o):branchScopeRows()).length&&!branchId){
      fieldError("saleBranch",t("branchPickOne"));return;}
    var row={org_id:o.id,branch_id:branchId,type:"sale",
      record_date:date,
      invoice:((document.getElementById("saleInvoice")||{}).value||"")
        .trim()||null,
      amount:amount,delivery:delivery,commission_pct:commissionPct,
      cash:saleCash};
    saleBusy=true; render();
    var job=reportMode?
      WGSupa.saveReportSale(editingSaleId||null,person.membership_id,
        branchId,date,row.invoice,amount,row.cash,commissionPct,
        delivery):
      editingSaleId?WGSupa.updateOwnSale(editingSaleId,row):
      WGSupa.insertRecord(Object.assign({client_id:"sale:"+
        Date.now()+":"+Math.random().toString(36).slice(2)},row));
    job.then(function(){
      editingSaleId="";saleBusy=false;msgSeq++;
      msg=t("saleSaved");msgErr=false;lastActionSection="saleCard";
      return loadClockRows();
    }).then(render).catch(function(e){
      saleBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection="saleCard";render();});
  }
  async function deleteOwnSale(id){
    var o=activeOrg();
    if(!o||!canClock()||saleBusy||!await askConfirm(t("saleDeleteConfirm")))
      return;
    saleBusy=true; render();
    (selectedReportPerson(o).is_self?
      WGSupa.deleteOwnSale(id,o.id):WGSupa.deleteReportSale(id)).then(function(){
      if(editingSaleId===id)editingSaleId="";
      saleBusy=false;msgSeq++;msg=t("saleDeleted");msgErr=false;
      lastActionSection="ownPayReportCard";return loadClockRows();
    }).then(render).catch(function(e){
      saleBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection="ownPayReportCard";render();});
  }

  /* Davoud Dec 23: کسورات و اضافات کامل از هم جدا هستند؛
     یک کشویی کسورات و یک کشویی اضافات، هر کدام فیلدها،
     فهرست و ذخیره خودش. فیلدها یکی نیستند: کسورات مبلغ کل
     و قسط و تعداد ماه دارد، اضافات فقط عنوان و مبلغ و
     تاریخ و تکرار. علت ثبت نشدن اضافات هم همین بود:
     نوع بعد از render خوانده می‌شد و فرم به پیش‌فرض کسورات
     برمی‌گشت، پس اضافات به اسم کسورات ذخیره می‌شد. */
  function payItemSectionHtml(o,person,type,viewOnly){
    var isDed=type==="deduction", p=isDed?"deduction":"addition";
    var editing=(payItemRows||[]).find(function(r){
      return r.id===editingPayItemId&&r.type===type&&
        r.membership_id===person.membership_id;});
    var rowsAll=(payItemRows||[]).filter(function(r){
      return r.type===type&&r.membership_id===person.membership_id;});
    var shownCount=isDed?reportDeductionsShown:reportAdditionsShown;
    var shown=Math.min(shownCount,rowsAll.length);
    var range=clockRange(o), periodTotal=0;
    rowsAll.forEach(function(r){
      periodTotal+=(isDed?-1:1)*payItemAmountInRange(r,range);});
    var rows=rowsAll.slice(0,shown).map(function(r){
      return '<div class="payRecordRow"><div class="payRecordHead"><span>'+
        esc(r.title||"")+'</span><span dir="ltr">'+
        (isDed?"-":"+")+esc(payMoney(o,r.amount))+'</span></div>'+
        '<div class="small"><span dir="ltr">'+esc(r.record_date||"")+
        '</span> · '+esc(t(r.recurring?
          "payItemRecurring":"payItemOneTime"))+
        (isDed&&payItemScheduleText(o,r)?
          '<br>'+esc(payItemScheduleText(o,r)):"")+
        '</div>'+(viewOnly?"":'<div class="saleActions">'+
        '<button class="smallBtn" type="button" data-edit-pay-item="'+
        esc(r.id)+'"'+(payItemBusy?" disabled":"")+'>'+
        esc(t("editBranch"))+'</button>'+
        '<button class="smallBtn danger" type="button" '+
        'data-delete-pay-item="'+esc(r.id)+'"'+
        (payItemBusy?" disabled":"")+'>'+esc(t("deleteBranch"))+
        '</button></div>')+'</div>';
    }).join("");
    var title=t(isDed?"payDeductionList":"payAdditionList");
    var list='<div class="reportListScroll" id="'+p+'Scroll">'+
      (rows||'<p class="small">'+esc(t("payItemNone"))+'</p>')+'</div>'+
      reportMoreHtml(p+"s",shown,rowsAll.length);
    if(viewOnly)return '<section class="card" id="'+p+'Card">'+
      '<details class="reportFold" id="'+p+'Details"'+
      ((isDed?reportDeductionsOpen:reportAdditionsOpen)?" open":"")+'>'+
      '<summary>'+reportHeading("h3",title,"")+
      '<span class="reportFoldTotal" dir="ltr">'+
      esc(payMoney(o,periodTotal))+'</span></summary>'+list+
      '</details></section>';
    var form='<label class="f" for="'+p+'Title">'+
      esc(t("payItemTitle"))+'</label>'+
      '<input id="'+p+'Title" type="text" autocomplete="off" value="'+
      esc(editing?editing.title||"":"")+'">'+
      '<label class="f" for="'+p+'Amount">'+
      esc(t(isDed&&editing&&editing.recurring?
        "payItemMonthlyAmount":"payItemAmount"))+'</label>'+
      '<input id="'+p+'Amount" type="number" min="0.01" step="0.01" '+
      'inputmode="decimal" value="'+esc(editing?editing.amount:"")+
      '" dir="ltr">'+
      '<label class="f" for="'+p+'Date">'+esc(t("payItemDate"))+
      '</label><input id="'+p+'Date" type="date" value="'+
      esc(editing?editing.record_date:clockTodayKey())+'">'+
      '<label class="f">'+esc(t("payItemRepeat"))+'</label>'+
      hybridChoiceHtml(p+"Repeat",[
        {value:"once",label:t("payItemOneTime")},
        {value:"monthly",label:t("payItemRecurring")}],
        editing&&editing.recurring?"monthly":"once",
        t("payItemRepeat"));
    if(isDed)form+=
      '<label class="f" for="deductionTotalAmount">'+
      esc(t("payItemTotalAmount"))+'</label>'+
      '<input id="deductionTotalAmount" type="number" min="0.01" '+
      'step="0.01" inputmode="decimal" value="'+
      esc(editing&&editing.total_amount!=null?editing.total_amount:"")+
      '" dir="ltr">'+
      '<p class="small">'+esc(t("payItemTotalHelp"))+'</p>'+
      '<label class="f">'+esc(t("payItemRepeat"))+'</label>'+
      hybridChoiceHtml("deductionScheduleMode",[
        {value:"monthly",label:t("payItemByMonthly")},
        {value:"months",label:t("payItemByMonths")}],
        editing&&editing.installment_count?"months":"monthly",
        t("payItemRepeat"))+
      '<label class="f" for="deductionMonths">'+
      esc(t("payItemMonths"))+'</label>'+
      '<input id="deductionMonths" type="number" min="1" step="1" '+
      'inputmode="numeric" value="'+
      esc(editing&&editing.installment_count?
        editing.installment_count:"")+'" dir="ltr">';
    form+='<button class="bigBtn teal" type="button" '+
      'data-save-pay-item="'+type+'"'+(payItemBusy?" disabled":"")+'>'+
      esc(t("payItemSave"))+'</button>'+
      (editing?'<button class="bigBtn light" type="button" '+
        'data-cancel-pay-item="1">'+esc(t("cancelEdit"))+
        '</button>':"");
    return '<section class="card" id="'+p+'Card">'+
      '<details class="reportFold" id="'+p+'Details"'+
      (((isDed?reportDeductionsOpen:reportAdditionsOpen)||editing)?
        " open":"")+'>'+
      '<summary>'+reportHeading("h3",title,
        person.is_self?"":reportPersonName(o))+
      '<span class="reportFoldTotal" dir="ltr">'+
      esc(payMoney(o,periodTotal))+'</span></summary>'+
      form+list+'</details></section>';
  }
  function payItemsManageHtml(o,viewOnly){
    if(!canManagePayItems(o))return "";
    var person=selectedReportPerson(o);
    var target=(payItemTargets||[]).find(function(m){
      return m.membership_id===person.membership_id;});
    if(!target)return "";
    return payItemSectionHtml(o,person,"deduction",viewOnly)+
      payItemSectionHtml(o,person,"addition",viewOnly);
  }
  function savePayItem(type){
    var o=activeOrg();
    if(!o||!canManagePayItems(o)||payItemBusy)return;
    var isDed=type==="deduction", p=isDed?"deduction":"addition";
    var person=selectedReportPerson(o).membership_id||"";
    var authorized=(payItemTargets||[]).some(function(m){
      return m.membership_id===person;});
    /* همه فیلدها قبل از render خوانده می‌شوند. */
    var title=((document.getElementById(p+"Title")||{}).value||"").trim();
    var amount=Number((document.getElementById(p+"Amount")||{}).value);
    var date=(document.getElementById(p+"Date")||{}).value||"";
    var recurring=(document.getElementById(p+"Repeat")||{}).value==="monthly";
    var totalText=isDed?
      ((document.getElementById("deductionTotalAmount")||{}).value||"").trim():"";
    var totalAmount=isDed&&recurring&&totalText?Number(totalText):null;
    var byMonths=isDed&&recurring&&
      (document.getElementById("deductionScheduleMode")||{}).value==="months";
    var months=byMonths?Number(
      (document.getElementById("deductionMonths")||{}).value):null;
    if(!person||!authorized)return;
    if(!title){fieldError(p+"Title",t("payItemTitleRequired"));return;}
    if(!byMonths&&(!isFinite(amount)||amount<=0)){
      fieldError(p+"Amount",t("payItemAmountRequired"));return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(clockParseKey(date))){
      fieldError(p+"Date",t("payItemDateRequired"));return;}
    if(isDed&&recurring&&totalText&&
       (!isFinite(totalAmount)||totalAmount<=0)){
      fieldError("deductionTotalAmount",t("payItemTotalRequired"));return;}
    if(byMonths&&(!totalAmount||!Number.isInteger(months)||months<1)){
      fieldError("deductionMonths",t("payItemMonthsRequired"));return;}
    if(byMonths)amount=Math.floor(totalAmount/months*100)/100;
    payItemBusy=true;render();
    WGSupa.savePayItem(editingPayItemId||null,person,type,
      title,amount,date,recurring,totalAmount,byMonths?months:null)
    .then(function(){
      editingPayItemId="";payItemBusy=false;msgSeq++;
      msg=t("payItemSaved");msgErr=false;lastActionSection=p+"Card";
      return Promise.all([loadPayItems(),loadClockRows()]);
    }).then(render).catch(function(e){
      payItemBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection=p+"Card";render();});
  }
  async function deletePayItem(id){
    var o=activeOrg();
    if(!o||!canManagePayItems(o)||payItemBusy||
       !await askConfirm(t("payItemDeleteConfirm")))return;
    payItemBusy=true;render();
    WGSupa.deletePayItem(id).then(function(){
      if(editingPayItemId===id)editingPayItemId="";
      payItemBusy=false;msgSeq++;msg=t("payItemDeleted");msgErr=false;
      lastActionSection="deductionCard";
      return Promise.all([loadPayItems(),loadClockRows()]);
    }).then(render).catch(function(e){
      payItemBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection="deductionCard";render();});
  }
  function manualClockTime(v,o){
    if(!v)return "";
    try{
      var parts=new Intl.DateTimeFormat("en-GB",{
        timeZone:(o&&o.timezone)||"America/Toronto",
        hour:"2-digit",minute:"2-digit",hourCycle:"h23"
      }).formatToParts(new Date(v));
      var h="",m="";
      parts.forEach(function(x){
        if(x.type==="hour")h=x.value;
        if(x.type==="minute")m=x.value;
      });
      if(h&&m)return h.padStart(2,"0")+":"+m;
    }catch(e){}
    return clockTime(v)==="—"?"":clockTime(v);
  }
  function manualClockHtml(o,reportMode,noHeading){
    var person=selectedReportPerson(o);
    if(reportMode&&!person.can_manage)return "";
    if(!canManualClock(o)||!manualClockTargets.length)return "";
    var editing=(manualClockRows||[]).find(function(r){
      return r.id===editingManualClockId&&
        (!reportMode||r.membership_id===person.membership_id);});
    if(!editing&&editingManualClockId){
      var reportRow=(clockTableRows||[]).find(function(r){
        return r.id===editingManualClockId;});
      if(reportRow)editing=Object.assign({},reportRow,{
        membership_id:person.membership_id,
        branch_name:((branchRows||[]).find(function(b){
          return b.id===reportRow.branch_id;})||{}).name||""});
    }
    var targetId=reportMode?person.membership_id:
      editing?editing.membership_id:
      manualClockTargets[0].membership_id;
    var personOpts=manualClockTargets.map(function(m){
      var label=(m.name||m.email||"")+" · "+roleLabelFor(o,m.role);
      return {value:m.membership_id,label:label,
        primary:m.name||m.email||"",meta:roleLabelFor(o,m.role)};
    });
    var rows=reportMode?reportBranchRows(o):branchScopeRows().slice();
    if(editing&&editing.branch_id&&!rows.some(function(b){
      return b.id===editing.branch_id;}))
      rows.push({id:editing.branch_id,
        name:editing.branch_name||t("saleBranch"),kind:""});
    var branchId=editing?(editing.branch_id||""):
      (rows.length?rows[0].id:"");
    var branchHtml=rows.length?
      '<label class="f">'+esc(t("saleBranch"))+'</label>'+
      hybridChoiceHtml("manualClockBranch",rows.map(function(b){
        return {value:b.id,label:branchLabel(b),
          primary:b.name,meta:branchKindLabel(b)};}),
        branchId,t("saleBranch")):
      '<input type="hidden" id="manualClockBranch" value="">';
    return '<section class="card" id="manualClockCard">'+
      (noHeading?"":reportHeading("h2",t(editing?"manualClockEdit":"manualClock"),reportMode&&!person.is_self?reportPersonName(o):""))+
      (reportMode?
        '<input type="hidden" id="manualClockPerson" value="'+esc(targetId)+'">':
        '<label class="f">'+esc(t("manualClockPerson"))+'</label>'+
        hybridChoiceHtml("manualClockPerson",personOpts,
          targetId,t("manualClockPerson"),null,true))+
      '<label class="f" for="manualClockDate">'+
      esc(t("manualClockDate"))+'</label>'+
      '<input id="manualClockDate" type="date" value="'+
      esc(editing?editing.record_date||clockTodayKey():
        clockTodayKey())+'">'+
      '<label class="f" for="manualClockIn">'+
      esc(t("manualClockIn"))+'</label>'+
      '<input id="manualClockIn" type="time" value="'+
      esc(editing?manualClockTime(editing.clock_in,o):"")+'">'+
      '<label class="f" for="manualClockOut">'+
      esc(t("manualClockOut"))+'</label>'+
      '<input id="manualClockOut" type="time" value="'+
      esc(editing?manualClockTime(editing.clock_out,o):"")+'">'+
      branchHtml+
      (editing?'<div class="clockEditMaps">'+
        clockMapHtml(editing.clock_in_lat!=null?editing.clock_in_lat:(!editing.clock_out?editing.lat:null),editing.clock_in_lng!=null?editing.clock_in_lng:(!editing.clock_out?editing.lng:null),t("mapIn"),editing.branch_id)+
        clockMapHtml(editing.clock_out_lat!=null?editing.clock_out_lat:(editing.clock_out?editing.lat:null),editing.clock_out_lng!=null?editing.clock_out_lng:(editing.clock_out?editing.lng:null),t("mapOut"),editing.branch_id)+
        '</div>':"")+
      '<button class="bigBtn teal" id="manualClockSaveBtn" type="button"'+
      (manualClockBusy?" disabled":"")+'>'+
      esc(t("manualClockSave"))+'</button>'+
      (editing?'<button class="bigBtn light" '+
        'id="manualClockCancelBtn" type="button">'+
        esc(t("cancelEdit"))+'</button>':"")+
      '</section>';
  }
  function saveManualClock(){
    var o=activeOrg();
    if(!o||!canManualClock(o)||manualClockBusy)return;
    var reportMode=orgTab==="report";
    var selectedPerson=selectedReportPerson(o);
    var person=reportMode?selectedPerson.membership_id:
      (document.getElementById("manualClockPerson")||{}).value||"";
    var date=(document.getElementById("manualClockDate")||{}).value||"";
    var tin=(document.getElementById("manualClockIn")||{}).value||"";
    var tout=(document.getElementById("manualClockOut")||{}).value||"";
    var branchId=(document.getElementById("manualClockBranch")||{}).value||null;
    if(!person){fieldError("manualClockPerson",t("manualClockPersonRequired"));return;}
    if(!clockValidKey(date)){
      fieldError("manualClockDate",t("manualClockDateRequired"));return;}
    if(!/^\d{2}:\d{2}$/.test(tin)){
      fieldError("manualClockIn",t("manualClockTimeRequired"));return;}
    if(!/^\d{2}:\d{2}$/.test(tout)){
      fieldError("manualClockOut",t("manualClockTimeRequired"));return;}
    if(branchScopeRows().length&&!branchId){
      fieldError("manualClockBranch",t("branchPickOne"));return;}
    if(reportMode){reportPersonId=person;rememberReportPerson(o,person);}
    manualClockBusy=true;render();
    var job=reportMode?(editingManualClockId?
      WGSupa.updateReportManualClock(editingManualClockId,
        person,branchId,date,tin,tout):
      WGSupa.saveReportManualClock(person,branchId,date,tin,tout)):
      editingManualClockId?
      WGSupa.updateManualClock(editingManualClockId,
        person,branchId,date,tin,tout):
      WGSupa.saveManualClock(person,branchId,date,tin,tout);
    job.then(function(){
      editingManualClockId="";manualClockBusy=false;msgSeq++;
      msg=t("manualClockSaved");msgErr=false;
      lastActionSection="manualClockCard";
      if(reportMode)reportPersonId=person;
      return Promise.all([
        loadManualClockTargets(),
        reportMode?loadReportPeople().then(loadClockRows):loadClockRows()]);
    }).then(function(){if(reportMode)reportPersonId=person;render();})
    .catch(function(e){
      if(reportMode)reportPersonId=person;
      manualClockBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection="manualClockCard";render();});
  }
  async function deleteManualClock(id){
    var o=activeOrg();
    if(!o||!canManualClock(o)||manualClockBusy||
       !await askConfirm(t("manualClockDeleteConfirm")))return;
    manualClockBusy=true;render();
    WGSupa.deleteManualClock(id).then(function(){
      if(editingManualClockId===id)editingManualClockId="";
      manualClockBusy=false;msgSeq++;
      msg=t("manualClockDeleted");msgErr=false;
      lastActionSection="manualClockCard";
      return Promise.all([
        loadManualClockTargets(),loadClockRows()]);
    }).then(render).catch(function(e){
      manualClockBusy=false;msgSeq++;msg=friendly(e);msgErr=true;
      lastActionSection="manualClockCard";render();});
  }
  function allowedClockBranches(o){
    var rows=(branchRows||[]).slice(), scope=myBranchScope();
    if(scope) rows=rows.filter(function(b){return scope.indexOf(b.id)>=0;});
    return rows;
  }
  function clockDistanceM(a,b){
    if(!a||b.lat==null||b.lng==null)return Infinity;
    var r=6371000,la1=a.lat*Math.PI/180,la2=Number(b.lat)*Math.PI/180;
    var dla=la2-la1,dlo=(Number(b.lng)-a.lng)*Math.PI/180;
    var h=Math.sin(dla/2)*Math.sin(dla/2)+Math.cos(la1)*Math.cos(la2)*Math.sin(dlo/2)*Math.sin(dlo/2);
    return 2*r*Math.asin(Math.min(1,Math.sqrt(h)));
  }
  function nearestClockBranch(o,rows){
    if(!clockGps)return null; var best=null,bd=Infinity;
    (rows||allowedClockBranches(o)).forEach(function(b){var d=clockDistanceM(clockGps,b);if(d<bd){bd=d;best=b;}});
    return isFinite(bd)?best:null;
  }
  function ensureClockGps(o,fresh){
    if(!o||!canClock()||(!myGeofenceRequired(o)&&o.membership&&o.membership.location_policy==="off"))return Promise.resolve(null);
    if(!fresh&&clockGps&&clockGpsOrg===o.id&&Date.now()-clockGpsAt<120000)return Promise.resolve(clockGps);
    if(fresh&&clockGps&&clockGpsOrg===o.id&&Date.now()-clockGpsAt<30000)return Promise.resolve(clockGps);
    if(clockGpsPromise&&clockGpsOrg===o.id)return clockGpsPromise;
    if(!navigator.geolocation)return Promise.resolve(null);
    clockGpsOrg=o.id;
    clockGpsPromise=new Promise(function(resolve){
      navigator.geolocation.getCurrentPosition(function(pos){
        clockGps={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy};clockGpsAt=Date.now();clockGpsPromise=null;
        if(!clockBusy&&!clockBranchManual){var near=nearestClockBranch(o);if(near&&near.id!==clockBranchId){clockBranchId=near.id;render();}}
        resolve(clockGps);
      },function(){clockGpsAt=Date.now();clockGpsPromise=null;resolve(null);},
      {enableHighAccuracy:!!fresh,timeout:fresh?8000:2500,maximumAge:fresh?0:60000});
    });
    return clockGpsPromise;
  }
  function requestFreshClockGps(o){
    /* Davoud Dec 23: with geofence on, every punch attempt asks
       the phone for location again. Never reuse a cached position:
       location may have been turned off or permission denied since
       the last reading. Failure resolves null and clears the cache,
       so no photo and no punch can follow from a stale position. */
    clockGps=null;clockGpsAt=0;clockGpsOrg=o.id;
    if(!navigator.geolocation)return Promise.resolve(null);
    return new Promise(function(resolve){
      navigator.geolocation.getCurrentPosition(function(pos){
        clockGps={lat:pos.coords.latitude,lng:pos.coords.longitude,
          accuracy:pos.coords.accuracy};
        clockGpsAt=Date.now();resolve(clockGps);
      },function(){clockGps=null;clockGpsAt=0;resolve(null);},
      {enableHighAccuracy:true,timeout:10000,maximumAge:0});
    });
  }
  function clockOpen(){ var open=null; clockRows.forEach(function(r){ if(r.clock_in&&!r.clock_out&&(!open||r.clock_in>open.clock_in))open=r; }); return open; }
  function clockHtml(o){
    var open=clockOpen();
    var rows=allowedClockBranches(o);
    ensureClockGps(o);
    var near=nearestClockBranch(o,rows);
    if(!clockBranchManual&&near)clockBranchId=near.id;
    if(!rows.some(function(b){return b.id===clockBranchId;}))
      clockBranchId=(open&&rows.some(function(b){return b.id===open.branch_id;})?open.branch_id:(rows[0]&&rows[0].id)||"");
    var branchHtml=rows.length?'<label class="f" for="clockBranch">'+esc(t("branches"))+'</label><select id="clockBranch"'+(clockBusy?' disabled':'')+'>'+rows.map(function(b){return '<option value="'+esc(b.id)+'"'+(b.id===clockBranchId?" selected":"")+'>'+esc(b.name)+'</option>';}).join("")+'</select>':"";
    var status=open?t("clockWorking"):t("clockNotIn");
    var previewHtml="";
    if(clockPhotoCapturing)
      previewHtml='<div class="clockPhotoPreview" id="clockPhotoPreview" role="status"><p>'+esc(t("clockPhotoTaking"))+'</p></div>';
    else if(clockPhotoPreview&&clockPhotoPreview.orgId===o.id)
      previewHtml='<div class="clockPhotoPreview" id="clockPhotoPreview"><h3>'+esc(t("clockPhotoPreview"))+'</h3>'+
        '<img class="clockPhotoNoCallout" src="'+esc(clockPhotoPreview.url)+'" alt="'+esc(t("clockPhotoPreview"))+'" draggable="false">'+
        (clockPhotoPreview.error?'<div class="msg err" role="status">'+esc(friendly(clockPhotoPreview.error))+'</div>':'')+
        '<button class="bigBtn teal" id="clockPhotoKeepBtn" type="button">'+esc(t("clockPhotoKeep"))+'</button>'+
        '<button class="bigBtn light" id="clockPhotoRetakeBtn" type="button">'+esc(t("clockPhotoRetake"))+'</button></div>';
    return '<section class="card" id="clockCard" data-no-fold="1"><h2>'+esc(t("clockTitle"))+'</h2>'+
      '<p class="small">'+esc(clockTodayKey())+'</p><div class="clockStatus">'+esc(status)+'</div>'+branchHtml+
      '<button class="bigBtn '+(open?"clockOutBtn":"clockInBtn")+'" id="clockPunchBtn" type="button"'+(clockBusy?" disabled":"")+'>'+esc(t(open?"clockOut":"clockIn"))+'</button>'+previewHtml+'</section>'+saleFormHtml(o);
  }
  /* Davoud Dec 30: period selector sits at the top of
     گزارشات مالی under the person selector, always visible
     whichever financial fold is open; not inside ورود و خروج. */
  function reportPeriodHtml(o){
    var range=clockRange(o);
    var periods=[["range","clockRange"],["day","clockDaily"],["week","clockWeekly"],["biweekly","clockBiweekly"],["month","clockMonthly"],["all","clockAll"]];
    var navRtl=(lang()==="fa"||lang()==="ar");
    var periodNav=clockPeriod==="all"?"":clockPeriod==="range"?
      '<div class="clockRangeFields"><div><label class="f" for="clockRangeFrom">'+esc(t("clockFrom"))+'</label><input id="clockRangeFrom" type="date" value="'+esc(range.from)+'"></div>'+
      '<div><label class="f" for="clockRangeTo">'+esc(t("clockTo"))+'</label><input id="clockRangeTo" type="date" value="'+esc(range.to)+'"></div>'+
      '<button type="button" class="smallBtn sel" id="clockRangeApply">'+esc(t("clockRangeApply"))+'</button></div>':
      '<div class="clockPeriodNav"><button type="button" class="smallBtn clockNavBtn" data-clock-nav="-1" aria-label="'+esc(t("clockPrev"))+'" title="'+esc(t("clockPrev"))+'"><span aria-hidden="true" dir="ltr">'+(navRtl?"›":"‹")+'</span></button><span class="clockPeriodRange" dir="ltr">'+range.from+' — '+range.to+'</span><button type="button" class="smallBtn clockNavBtn" data-clock-nav="1" aria-label="'+esc(t("clockNext"))+'" title="'+esc(t("clockNext"))+'"><span aria-hidden="true" dir="ltr">'+(navRtl?"‹":"›")+'</span></button></div>';
    return '<div id="reportPeriodCard" data-no-fold="1">'+
      '<div class="clockPeriodBar" role="group">'+periods.map(function(p){return '<button type="button" class="smallBtn'+(clockPeriod===p[0]?" sel":"")+'" data-clock-period="'+p[0]+'" aria-pressed="'+(clockPeriod===p[0])+'">'+esc(periodShortLabel(p[0],p[1]))+'</button>';}).join("")+'</div>'+periodNav+'</div>';
  }
  function reportPersonHtml(o){
    if(!canReportOthers(o)||reportPeople.length<2)return "";
    var person=selectedReportPerson(o);
    /* Davoud Dec 23: شخص combo sits inside گزارشات مالی;
       no outer گزارش اعضای مجموعه card around it. */
    return '<div id="reportPersonCard" data-no-fold="1"><label class="f">'+
      esc(t("reportPerson"))+'</label>'+
      hybridChoiceHtml("reportPerson",reportPeople.map(function(m){
        var name=m.name||m.email||"";
        return {value:m.membership_id,
          label:name+" · "+roleLabelFor(o,m.role),
          primary:name,meta:roleLabelFor(o,m.role)};
      }),person.membership_id,t("reportPerson"),null,true)+'</div>';
  }
  function reportHtml(o){
    /* Davoud Dec 23: گزارش‌ها همان ساختار تعاریف را دارند،
       ولی اینجا گزارش و مشاهده است و آنجا ورود اطلاعات و
       ثبت. کومبوی شخص بالا، بعد کشویی‌های ورود و خروج،
       فروش‌ها و اضافات و کسورات فقط برای مشاهده؛ فرم‌های ثبت
       دستی، افزودن فروش و کسورات فقط در تعاریف هستند. */
    var payItems=payItemsManageHtml(o,true);
    /* Davoud Dec 23: گزارشات مالی and فهرست اعضا both stand
       outside as separate uniform boxes; شخص is inside
       گزارشات مالی, at the top of its body. */
    return memberNestedFold("reportFinancialReportsFold",
        t("financialReportsTitle"),
        reportPersonHtml(o)+reportPeriodHtml(o)+
        memberNestedFold("reportClockFold",t("clockTitle"),
          (editingManualClockId&&selectedReportPerson(o).can_manage?
            manualClockHtml(o,true):"")+
          clockTableHtml(o,true))+
        memberNestedFold("reportPayFold",
          t("reportPayOf"),
          ownPayReportHtml(o,"summary"))+
        memberNestedFold("reportSalesFold",t("reportSalesOf"),
          (editingSaleId&&selectedReportPerson(o).can_manage?
            saleFormHtml(o,true):"")+
          ownPayReportHtml(o,"sales"))+
        (payItems?memberNestedFold("reportPayItemsFold",
          t("payItemsTitle"),payItems):""));
  }

  /* Dual-camera photo: rear is the main photo and the front selfie is
     small at bottom-right. Capture rear first, stop it, then capture
     front; simultaneous streams on iOS can leave only the selfie. */
  function clockPhotoTimeout(promise,ms){
    return Promise.race([promise,new Promise(function(_,reject){
      setTimeout(function(){reject(new Error("camera timeout"));},ms);})]);
  }
  function stopCameraStream(stream){
    try{(stream&&stream.getTracks?stream.getTracks():[]).forEach(function(tr){tr.stop();});}catch(e){}
  }
  function clockPhotoError(step,e){
    var err=e instanceof Error?e:new Error(String(e||"photo failed"));
    err.step=step; err.code=err.code||err.name||"";
    if(err.message.indexOf(step+":")!==0)err.message=step+": "+err.message;
    return err;
  }
  function openCameraStream(video,facing){
    /* Permission prompt can take longer than the old 3s race; timing
       out abandoned the request and silently produced no photo. */
    return clockPhotoTimeout(navigator.mediaDevices.getUserMedia({
      audio:false,video:Object.assign({},video,
        {width:{ideal:960},height:{ideal:720}})}),15000)
      .then(function(stream){
        var track=stream&&stream.getVideoTracks?stream.getVideoTracks()[0]:null;
        var settings=track&&track.getSettings?track.getSettings():null;
        var actual=settings&&settings.facingMode;
        /* iOS Safari can ignore an ideal facingMode and quietly return
           the selfie camera for the rear request. Never accept a track
           that reports the opposite side. */
        if(actual&&actual!==facing){
          stopCameraStream(stream);
          throw new Error("wrong camera facingMode "+actual+" for "+facing);
        }
        return stream;
      });
  }
  function cameraStreamByLabel(facing){
    if(!navigator.mediaDevices.enumerateDevices)
      return Promise.reject(new Error("enumerateDevices unavailable"));
    return navigator.mediaDevices.enumerateDevices().then(function(devices){
      var rear=facing==="environment";
      var candidates=(devices||[]).filter(function(d){
        if(d.kind!=="videoinput"||!d.deviceId)return false;
        var label=String(d.label||"").toLowerCase();
        return rear?/(back|rear|environment)/.test(label):
          /(front|user|selfie|facetime)/.test(label);
      }).sort(function(a,b){
        function score(d){
          var label=String(d.label||"").toLowerCase(),s=0;
          if(rear&&/^(back|rear) camera$/.test(label))s-=4;
          if(!rear&&/^(front|facetime) camera$/.test(label))s-=4;
          if(/(ultra|telephoto|wide|depth|true ?depth)/.test(label))s+=3;
          return s;
        }
        return score(a)-score(b);
      });
      if(!candidates.length)throw new Error("no labelled "+facing+" camera");
      return openCameraStream({deviceId:{exact:candidates[0].deviceId}},facing);
    });
  }
  function cameraStream(facing){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)
      return Promise.reject(clockPhotoError("clock_photo_camera_unavailable",new Error("camera unavailable")));
    /* Exact first: on iPhone an ideal environment request may return
       only the front camera. Label/deviceId and ideal are fallbacks for
       browsers that reject exact, with the returned side checked. */
    return openCameraStream({facingMode:{exact:facing}},facing)
      .catch(function(){return cameraStreamByLabel(facing);})
      .catch(function(){return openCameraStream({facingMode:{ideal:facing}},facing);})
      .catch(function(){return cameraStreamByLabel(facing);})
      .catch(function(e){throw clockPhotoError("clock_photo_get_user_media_"+facing,e);});
  }
  function captureCameraCanvas(stream,mirror){
    return new Promise(function(resolve){
      var video=document.createElement("video"),done=false;
      function finish(canvas){if(done)return;done=true;stopCameraStream(stream);
        try{video.pause();video.srcObject=null;if(video.parentNode)video.parentNode.removeChild(video);}catch(e){}resolve(canvas||null);}
      var timer=setTimeout(function(){finish(null);},7000);
      video.muted=true;video.autoplay=true;video.playsInline=true;
      video.setAttribute("playsinline","");video.setAttribute("autoplay","");
      video.style.cssText="position:fixed;right:12px;bottom:92px;width:128px;max-height:180px;object-fit:cover;border-radius:14px;z-index:9999;box-shadow:0 4px 18px rgba(0,0,0,.35);background:#000";
      try{document.body.appendChild(video);}catch(e){}
      video.onloadedmetadata=function(){
        var play=video.play();if(play&&play.catch)play.catch(function(){});
        /* iOS may report metadata before a real rear-camera frame is
           available. Wait for decoded frames, then give exposure a
           moment, instead of drawing after a fixed 350ms. */
        var waitStarted=Date.now();
        (function waitForFrame(){
          if(done)return;
          if(video.readyState<2||!video.videoWidth||!video.videoHeight||
             (video.currentTime||0)<=0){
            if(Date.now()-waitStarted<4500){setTimeout(waitForFrame,100);return;}
          }
          setTimeout(function(){
          try{
            var vw=video.videoWidth||960,vh=video.videoHeight||720;
            var scale=Math.min(1,960/Math.max(vw,vh));
            var canvas=document.createElement("canvas");
            canvas.width=Math.max(1,Math.round(vw*scale));
            canvas.height=Math.max(1,Math.round(vh*scale));
            var ctx=canvas.getContext("2d");
            if(mirror){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
            ctx.drawImage(video,0,0,canvas.width,canvas.height);
            clearTimeout(timer);finish(canvas);
          }catch(e){clearTimeout(timer);finish(null);}
          },450);
        })();
      };
      video.onerror=function(){clearTimeout(timer);finish(null);};
      try{video.srcObject=stream;}catch(e){clearTimeout(timer);finish(null);}
    });
  }
  function captureOneCamera(facing,mirror){
    return cameraStream(facing).then(function(stream){
      return captureCameraCanvas(stream,mirror);
    });
  }
  function captureDualCamera(){
    var firstError=null;
    function note(e){if(!firstError&&e)firstError=e;return null;}
    function one(facing,mirror){
      return captureOneCamera(facing,mirror).catch(function(e){note(e);return null;});
    }
    /* Sequential, rear first. Opening both streams together on iOS
       Safari leaves only the selfie camera; stopping the rear stream
       before opening the front camera gives both frames reliably. */
    return one("environment",false).then(function(rear){
      var rearReady=rear?Promise.resolve(rear):one("environment",false);
      return rearReady.then(function(rearAgain){
        return one("user",true).then(function(front){
          return [rearAgain,front];
        });
      });
    }).then(function(pair){
      if(!pair[0]&&!pair[1])
        throw clockPhotoError("clock_photo_capture",firstError||new Error("no camera frame"));
      return pair;
    });
  }
  /* Photo stamp words follow the selected department shared
     language, inherited from the organization when the department
     has no explicit value, never the app language. */
  var CLOCK_STAMP_STR={
    en:["Clock in","Clock out","Location"],fa:["ورود","خروج","موقعیت"],
    tr:["Giriş","Çıkış","Konum"],fr:["Entrée","Sortie","Position"],
    es:["Entrada","Salida","Ubicación"],ru:["Вход","Выход","Местоположение"],
    az:["Giriş","Çıxış","Məkan"],ar:["دخول","خروج","الموقع"],
    pa:["ਆਮਦ","ਰਵਾਨਗੀ","ਸਥਾਨ"],hi:["प्रवेश","निकास","स्थान"],
    zh:["上班","下班","位置"],it:["Entrata","Uscita","Posizione"],
    tl:["Pasok","Labas","Lokasyon"],uk:["Вхід","Вихід","Місцезнаходження"]};
  function clockStampText(o,branchId,isOut,when,gps){
    var photoLang=sharedLanguageForClock(o,branchId);
    var words=CLOCK_STAMP_STR[photoLang]||CLOCK_STAMP_STR.en;
    var branch=(branchRows||[]).find(function(b){return b.id===branchId;});
    var place=branch?branch.name:o.name;
    var loc="";
    if(!(o&&o.membership&&o.membership.location_policy==="off")){
      if(gps&&isFinite(gps.lat)&&isFinite(gps.lng))
        loc=Number(gps.lat).toFixed(6)+", "+Number(gps.lng).toFixed(6);
      else if(branch&&branch.address) loc=branch.address;
      else if(branch&&branch.lat!=null&&branch.lng!=null)
        loc=Number(branch.lat).toFixed(6)+", "+Number(branch.lng).toFixed(6);
    }
    return {photoLang:photoLang,
      line1:clockDateKey(when)+"  "+clockTime(when.toISOString())+"  "+
        words[isOut?1:0]+"  "+place,
      line2:loc?words[2]+": "+loc:""};
  }
  function dualCameraBlob(o,branchId,isOut,when,gpsPromise){
    var policy=(o&&o.membership&&o.membership.photo_policy)||"required";
    if(policy==="off")return Promise.resolve(null);
    /* Camera starts in the tap; GPS is awaited only for the stamp
       text, with the same short race as the punch itself. */
    var gpsRace=Promise.race([Promise.resolve(gpsPromise).catch(function(){return null;}),
      new Promise(function(resolve){setTimeout(function(){resolve(clockGps);},1200);})]);
    return Promise.all([captureDualCamera(),gpsRace]).then(function(res){
      var pair=res[0],gps=res[1];
      var rear=pair[0],front=pair[1],main=rear||front;
      if(!main)throw clockPhotoError("clock_photo_capture",new Error("no camera frame"));
      var w=main.width,h=main.height,band=Math.max(88,Math.round(h*0.17));
      var canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
      var ctx=canvas.getContext("2d");ctx.drawImage(main,0,0,w,h);
      if(rear&&front){
        var iw=Math.round(w*0.28),ih=Math.round(iw*front.height/front.width);
        var ix=w-iw-16,iy=h-ih-band-12;
        ctx.fillStyle="#ffffff";ctx.fillRect(ix-4,iy-4,iw+8,ih+8);
        ctx.drawImage(front,ix,iy,iw,ih);
      }
      ctx.fillStyle="rgba(0,0,0,.72)";ctx.fillRect(0,h-band,w,band);
      var stamp=clockStampText(o,branchId,isOut,when,gps);
      var rtl=stamp.photoLang==="fa"||stamp.photoLang==="ar";
      ctx.fillStyle="#ffffff";ctx.textAlign=rtl?"right":"left";ctx.textBaseline="middle";
      ctx.font="bold "+Math.max(22,Math.round(band*0.30))+"px sans-serif";
      var stampX=rtl?w-18:18;
      if(stamp.line2){
        ctx.fillText(stamp.line1,stampX,h-band*0.72,w-36);
        ctx.font="bold "+Math.max(18,Math.round(band*0.24))+"px sans-serif";
        ctx.fillText(stamp.line2,stampX,h-band*0.28,w-36);
      }else ctx.fillText(stamp.line1,stampX,h-band/2,w-36);
      return new Promise(function(resolve,reject){
        if(canvas.toBlob)canvas.toBlob(function(blob){
          if(blob)resolve(blob);
          else reject(clockPhotoError("clock_photo_encode",new Error("jpeg encode failed")));},"image/jpeg",0.82);
        else reject(clockPhotoError("clock_photo_encode",new Error("canvas.toBlob unavailable")));
      });
    });
  }
  function uploadDualCameraPhoto(o,blob,isOut){
    if(!blob)return Promise.resolve(null);
    if(!WGSupa.uploadClockPhoto)
      return Promise.reject(clockPhotoError("clock_photo_upload",new Error("upload unavailable")));
    var uid=(WGSupa.user()||{}).id;
    if(!uid)return Promise.reject(clockPhotoError("clock_photo_upload",new Error("no signed-in user")));
    var path=o.id+"/"+uid+"/"+Date.now()+"-"+(isOut?"out":"in")+".jpg";
    return clockPhotoTimeout(WGSupa.uploadClockPhoto(blob,path),15000)
      .then(function(){return path;})
      .catch(function(e){throw clockPhotoError("clock_photo_upload",e);});
  }
  function clearClockPhotoPreview(){
    if(clockPhotoPreview&&clockPhotoPreview.url){
      try{URL.revokeObjectURL(clockPhotoPreview.url);}catch(e){}
    }
    clockPhotoPreview=null;
  }
  function scrollClockPhotoPreview(){
    var el=document.getElementById("clockPhotoPreview");
    if(el&&el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"});
  }
  function clockPhotoPendingCurrent(pending){
    var o=activeOrg(),u=WGSupa.user()||{};
    return !!(pending&&o&&pending.orgId===o.id&&pending.userId===u.id);
  }
  function showClockPhotoPreview(pending,blob){
    clearClockPhotoPreview();
    pending.blob=blob;pending.error=null;
    pending.url=URL.createObjectURL(blob);
    clockPhotoPreview=pending;clockPhotoCapturing=false;clockBusy=true;
    render();scrollClockPhotoPreview();
  }
  function captureClockPhotoPreview(pending,capturePromise,previous){
    capturePromise.then(function(blob){
      if(!blob)throw clockPhotoError("clock_photo_capture",new Error("no camera frame"));
      if(previous&&previous.url&&previous!==pending){
        try{URL.revokeObjectURL(previous.url);}catch(e){}
      }
      showClockPhotoPreview(pending,blob);
    }).catch(function(e){
      clockPhotoCapturing=false;
      if(previous&&previous.blob){
        previous.error=e;clockPhotoPreview=previous;clockBusy=true;
        render();scrollClockPhotoPreview();return;
      }
      clearClockPhotoPreview();
      finishClockPunch(pending,null,e);
    });
  }
  function keepClockPhoto(){
    var pending=clockPhotoPreview;
    if(!pending||clockPhotoCapturing)return;
    var blob=pending.blob;
    clearClockPhotoPreview();
    if(!clockPhotoPendingCurrent(pending)){clockBusy=false;render();return;}
    finishClockPunch(pending,blob,null);
  }
  function retakeClockPhoto(){
    var previous=clockPhotoPreview;
    if(!previous||clockPhotoCapturing)return;
    if(!clockPhotoPendingCurrent(previous)){
      clearClockPhotoPreview();clockBusy=false;render();return;
    }
    var pending={o:previous.o,orgId:previous.orgId,userId:previous.userId,
      open:previous.open,isOut:previous.isOut,when:previous.when,
      branchId:previous.branchId,gpsPromise:previous.gpsPromise};
    /* Start the camera in this tap, before render, for user activation.
       The previous photo stays available if retaking fails. */
    var capturePromise=dualCameraBlob(pending.o,pending.branchId,pending.isOut,pending.when,previous.gpsPromise);
    clockPhotoPreview=null;clockPhotoCapturing=true;clockBusy=true;render();
    captureClockPhotoPreview(pending,capturePromise,previous);
  }
  function finishClockPunch(pending,photoBlob,photoError){
    var o=pending.o,open=pending.open,isOut=pending.isOut,when=pending.when;
    var now=when.toISOString(),branchId=pending.branchId;
    clockBusy=true;render();
    /* Upload starts only after the user keeps the previewed photo. */
    var photoPromise=photoBlob?uploadDualCameraPhoto(o,photoBlob,isOut):Promise.resolve(null);
    pending.gpsPromise.then(function(gps){
      var clientId="shift:"+(isOut?"out:":"in:")+Date.now()+":"+Math.random().toString(36).slice(2);
      function fallback(){
        if(isOut){
          return WGSupa.request("PATCH","/rest/v1/records?id=eq."+open.id,
            {clock_out:now,branch_id:branchId,lat:gps?gps.lat:open.lat,lng:gps?gps.lng:open.lng},
            {"Prefer":"return=representation"}).then(function(r){
              var row=Array.isArray(r)?r[0]:r;
              if(!row||!row.clock_out)throw new Error("clock_out_not_saved");
              return row;});
        }
        return WGSupa.insertRecord({client_id:clientId,org_id:o.id,branch_id:branchId,
          type:"shift",record_date:clockDateKey(when),clock_in:now,
          lat:gps?gps.lat:null,lng:gps?gps.lng:null}).then(function(r){
            var row=Array.isArray(r)?r[0]:r;
            if(!row||!row.clock_in)throw new Error("clock_in_not_saved");
            return row;});
      }
      return WGSupa.clockPunch(o.id,branchId,isOut?"out":"in",clientId,now,
        gps?gps.lat:null,gps?gps.lng:null).catch(function(e){
          if(/clock_punch|function|schema cache|404/i.test((e&&e.message)||""))return fallback();
          throw e;});
    }).then(function(row){
      if(!row||(isOut?!row.clock_out:!!row.clock_out))
        throw new Error(isOut?"clock_out_not_saved":"clock_in_not_saved");
      clockBusy=false;msgSeq++;msg=t("clockSaved");msgErr=false;lastActionSection="clockCard";
      clockRows=isOut?[]:[row];
      render();
      photoPromise.then(function(path){
        if(path&&WGSupa.attachClockPhoto)
          return WGSupa.attachClockPhoto(row.id,isOut?"out":"in",path)
            .catch(function(e){throw clockPhotoError("clock_photo_attach",e);});
      }).then(function(){
        if(photoError)throw photoError;
      }).catch(function(e){
        msgSeq++;msg=friendly(e);msgErr=true;lastActionSection="clockCard";render();});
      return loadClockRows().then(render).catch(function(){});
    }).catch(function(e){
      clockBusy=false;msgSeq++;msg=friendly(e);msgErr=true;lastActionSection="clockCard";render();});
  }
  function doClockPunch(){
    var o=activeOrg(); if(!o||!canClock()||clockBusy)return;
    var open=clockOpen(), isOut=!!open, when=new Date();
    var rows=allowedClockBranches(o);
    var branchId=(document.getElementById("clockBranch")||{}).value||clockBranchId||(open&&open.branch_id)||(rows[0]&&rows[0].id)||null;
    if(rows.length&&!rows.some(function(b){return b.id===branchId;}))branchId=rows[0].id;
    clockBranchId=branchId||"";
    var branch=rows.find(function(b){return b.id===branchId;})||null;
    var pending={o:o,orgId:o.id,userId:(WGSupa.user()||{}).id,open:open,
      isOut:isOut,when:when,branchId:branchId,gpsPromise:null};
    function start(gps){
      pending.gpsPromise=Promise.resolve(gps||null);
      var policy=(o.membership&&o.membership.photo_policy)||"required";
      if(policy==="off"){finishClockPunch(pending,null,null);return;}
      var capturePromise=dualCameraBlob(o,branchId,isOut,when,pending.gpsPromise);
      clockPhotoCapturing=true;clockBusy=true;render();
      captureClockPhotoPreview(pending,capturePromise,null);
    }
    if(myGeofenceRequired(o)){
      /* Davoud Dec 23: check the selected branch radius before
         any photo or punch. Outside: message only, no clock/photo. */
      if(!branch||branch.lat==null||branch.lng==null||
         !(Number(branch.radius_m)>0)){
        /* Davoud Dec 23: an employee cannot define the branch
           location, so do not tell them to enter coordinates.
           Send them to the manager; a branch manager is taken
           straight to that branch edit form to complete it. */
        msgSeq++;msgErr=true;
        if(canManageBranches()){
          editingBranch=branch||null;
          orgTab="definitions";savePref("org-tab",orgTab);
          msg=t("branchLocationCompleteManager");
          lastActionSection="branchesCard";render();
          scrollToEditSelector(branch?"#addBranchFold":"#branchesCard");
        }else{
          msg=t("branchLocationNotDefinedEmployee");
          lastActionSection="clockCard";render();
        }
        return;
      }
      clockBusy=true;render();
      /* Ask again on every attempt. If location is off or denied,
         show the enable-location prompt; retry asks the phone
         again, cancel records nothing and takes no photo. */
      (async function attemptGeofence(){
        var gps=await requestFreshClockGps(o);
        if(!gps){
          var retry=await askConfirm(t("geofenceLocationPrompt"),
            t("geofenceLocationRetry"),t("msgBoxCancel"));
          if(retry){attemptGeofence();return;}
          clockBusy=false;msgSeq++;
          msg=t("geofenceLocationFailed");msgErr=true;
          lastActionSection="clockCard";render();return;
        }
        if(clockDistanceM(gps,branch)>Number(branch.radius_m)){
          clockBusy=false;msgSeq++;msg=t("outsideGeofence");
          msgErr=true;lastActionSection="clockCard";render();return;
        }
        clockBusy=false;start(gps);
      })();
      return;
    }
    pending.gpsPromise=Promise.race([ensureClockGps(o),
      new Promise(function(resolve){setTimeout(function(){resolve(clockGps);},1200);})]);
    pending.gpsPromise.then(start);
  }
  function settingsHasContent(){
    if(!spaces) return false;
    /* Appearance/theme settings are for every signed-in user. */
    return true;
  }
  function tabHasContent(id){
    if(id==="user") return true;
    if(!spaces) return false;
    var o=activeOrg();
    if(id==="clock"||id==="report") return canClock();
    if(id==="invites") return !!(o&&(canManageOrg()||canInvite()||canSeeInviteMembers()));
    if(id==="orgs") return !!spaces.owner;
    if(id==="definitions") return canSeeDefinitionsTab();
    if(id==="settings") return settingsHasContent();
    return false;
  }
  /* Short bottom-nav labels (5.34): full words wrapped on iPhone
     (Definitions -> Definition/s). Headings keep full wording. */
  var NAV_LABEL_STR={
    en:{clock:"Main",report:"Report",invites:"Invites",orgs:"Orgs",definitions:"Define",settings:"Settings",user:"User"},
    fr:{clock:"Accueil",report:"Rapport",invites:"Invités",orgs:"Orgs",definitions:"Définir",settings:"Réglages",user:"Profil"},
    tr:{clock:"Ana",report:"Rapor",invites:"Davetler",orgs:"Kurumlar",definitions:"Tanımlar",settings:"Ayarlar",user:"Kullanıcı"},
    fa:{clock:"اصلی",report:"گزارش",invites:"دعوت‌ها",orgs:"مجموعه‌ها",definitions:"تعاریف",settings:"تنظیمات",user:"کاربر"},
    az:{clock:"Əsas",report:"Hesabat",invites:"Dəvətlər",orgs:"Qurumlar",definitions:"Təriflər",settings:"Ayarlar",user:"Profil"},
    es:{clock:"Inicio",report:"Informe",invites:"Invitar",orgs:"Empresas",definitions:"Definir",settings:"Ajustes",user:"Usuario"},
    ru:{clock:"Главная",report:"Отчёт",invites:"Приглаш.",orgs:"Орг-ции",definitions:"Определ.",settings:"Настройки",user:"Профиль"},
    ar:{clock:"الرئيسية",report:"التقرير",invites:"الدعوات",orgs:"المنظمات",definitions:"التعريفات",settings:"الإعدادات",user:"المستخدم"},
    pa:{clock:"ਮੁੱਖ",report:"ਰਿਪੋਰਟ",invites:"ਸੱਦੇ",orgs:"ਸੰਸਥਾਵਾਂ",definitions:"ਪਰਿਭਾਸ਼ਾ",settings:"ਸੈਟਿੰਗਾਂ",user:"ਪ੍ਰੋਫ਼ਾਈਲ"},
    hi:{clock:"मुख्य",report:"रिपोर्ट",invites:"निमंत्रण",orgs:"संगठन",definitions:"परिभाषा",settings:"सेटिंग्स",user:"प्रोफ़ाइल"},
    zh:{clock:"主页",report:"报告",invites:"邀请",orgs:"组织",definitions:"定义",settings:"设置",user:"用户"},
    it:{clock:"Home",report:"Rapporto",invites:"Inviti",orgs:"Aziende",definitions:"Definisci",settings:"Opzioni",user:"Utente"},
    tl:{clock:"Main",report:"Ulat",invites:"Imbitasyon",orgs:"Organis.",definitions:"Kahulugan",settings:"Setting",user:"User"},
    uk:{clock:"Головна",report:"Звіт",invites:"Запрош.",orgs:"Орг-ції",definitions:"Визнач.",settings:"Налашт.",user:"Профіль"}
  };
  function navLabel(id,fallback){
    var m=NAV_LABEL_STR[lang()]||NAV_LABEL_STR.en;
    return m[id]||fallback;
  }
  function bottomTabs(){
    var settings=["settings",t("settings")];
    if(!spaces) return [["user",t("userTab")]];
    var tabs=[];
    if(canClock()) tabs.push(["clock",t("clockTab")],["report",t("reportTab")]);
    if(canManageOrg()||canInvite()||canSeeInviteMembers()) tabs.push(["invites",t("invites")]);
    if(spaces.owner) tabs.push(["orgs",t("orgsTab")]);
    if(canSeeDefinitionsTab())
      tabs.push(["definitions",t("definitionsTab")]);
    tabs.push(settings,["user",t("userTab")]);
    /* Davoud Dec 22: «اگر تبی خالی بود نمایش داده نشود». */
    return tabs.filter(function(tab){return tabHasContent(tab[0]);});
  }
  function normalizeOrgTab(tabs){
    tabs=tabs||bottomTabs();
    /* ورژن 3.70: تب‌های قبلی بخش‌ها/دسترسی‌ها به «تعاریف»
       می‌روند و پشتیبان فعلا حذف شده است؛ نه صفحه‌ی خالی. */
    if(orgTab==="branches")
      orgTab=tabs.some(function(tab){return tab[0]==="definitions";})?
        "definitions":tabs[0][0];
    if(orgTab==="access")
      orgTab=tabs.some(function(tab){return tab[0]==="definitions";})?
        "definitions":tabs[0][0];
    if(orgTab==="backup") orgTab=tabs[0][0];
    if(!tabs.some(function(tab){return tab[0]===orgTab;}))
      orgTab=tabs[0][0];
    return tabs;
  }
  var NAV_ICONS={
    clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    report:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5z"/><path d="M8 17V9M12 17V6M16 17v-5"/></svg>',
    invites:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v11H4z"/><path d="m4 7 8 6 8-6"/></svg>',
    orgs:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10"/><path d="M2 21h20"/><path d="M8 7h4M8 11h4M8 15h4"/></svg>',
    definitions:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/></svg>',
    user:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/></svg>'
  };
  function bottomNavHtml(tabs){
    tabs=normalizeOrgTab(tabs);
    return '<nav class="orgTabs bottomNav" data-count="'+tabs.length+'" dir="'+((lang()==="fa"||lang()==="ar")?"rtl":"ltr")+'" role="tablist" aria-label="'+esc(t("userTab"))+'">'+tabs.map(function(tab){
      return '<button type="button" role="tab" aria-selected="'+(orgTab===tab[0])+'" aria-label="'+esc(tab[1])+'" title="'+esc(tab[1])+'" class="'+(orgTab===tab[0]?"on sel":"")+'" data-org-tab="'+tab[0]+'">'+(NAV_ICONS[tab[0]]||"")+'<span>'+esc(navLabel(tab[0],tab[1]))+'</span></button>';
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
    if(backupState.dest!=="personal"&&!isProgramManager()&&backupState.branch){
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
    if(isProgramManager()) backupState.branch="";
    var branches=backupState.dest==="personal"||isProgramManager()?[]:(backupState.branches[backupState.dest]||[]);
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
    if(!WGSupa.isUuid(dest)||isProgramManager()||backupState.branches[dest]) return;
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
    /* Davoud Dec 23: no کاربر drawer (it held only the email);
       name with email under it, then ویرایش پروفایل and تغییر رمز
       as two uniform drawers inside this one card. */
    var myName=inviterName();
    return '<section class="card userAccountCard" id="userCard" data-no-fold="1">'+
      '<div class="userIdentity"><strong>'+esc(myName)+'</strong>'+
      '<p class="small">'+esc(u.email||"")+'</p></div>'+
      (profileMissing().length?'<div class="msg err" role="status">'+esc(t("profileIncomplete"))+'</div>':'')+
      '<details class="sectionFold userFold" data-section-fold="userCard:1:H2"'+(sectionFoldOpen["userCard:1:H2"]?" open":"")+'><summary><h2>'+t("editProfile")+'</h2></summary>'+
      /* ورژن 2.10: profile fields live in their own autocomplete=off
         form, separate from the password fields below. Sharing one
         non-form section made Android offer saved username/password
         credentials on the phone field (Davoud Dec 20 11:40). */
      '<form id="profileForm" autocomplete="off" novalidate onsubmit="return false">'+
      profileFieldsHtml("profile", f)+
      '<button class="bigBtn teal" id="profileSave" type="button">'+t("saveProfile")+'</button></form></details>'+
      '<details class="sectionFold userFold" data-section-fold="userCard:2:H2"'+(sectionFoldOpen["userCard:2:H2"]?" open":"")+'><summary><h2>'+t("changePassword")+'</h2></summary>'+
      '<form id="passwordForm" autocomplete="off" novalidate onsubmit="return false">'+
      '<input type="hidden" name="username" autocomplete="username" value="'+esc(u.email||"")+'">'+
      passwordField("pwCurrent","currentPassword","current-password")+
      passwordField("pwNew","newPassword","new-password")+
      pwChecklistHtml("pwRules")+
      passwordField("pwNew2","confirmNewPassword","new-password")+pwMismatchHtml("pwMismatchMsg")+
      '<button class="bigBtn teal" id="pwChangeBtn" type="button" disabled>'+t("changePassword")+'</button></form></details>'+
      '</section>'+
      /* خروج: one single box, no card around a boxed button. */
      '<button class="card signOutBtn" id="supaOut" type="button">'+t("signOut")+'</button>';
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
      org_names:o?o.name:"", inviter_name:m.inviter_name||"", invited_by:m.invited_by||"",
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
      (inviteMemberRows||[]).map(orgMemberAsMember)
        .find(function(x){return x.id===id;}) ||
      orgMemberRows.map(orgMemberAsMember)
        .find(function(x){return x.id===id;});
  }
  /* ورژن 2.23: the invitee's organizations, each removable on its own
     (حذف مجموعه) without deleting the whole user. Loaded when the edit
     form opens; see supabase/delete-block-user.sql. */
  /* ورژن 3.78: organization isolation — a non-program-manager
     sees only the selected organization's membership here; other
     organizations' names/roles never show and cannot be removed. */
  function visibleInviteeOrgs(m){
    var rows=inviteeOrgRows[m.id]||[];
    if(isProgramManager()) return rows;
    var o=selectedOrg();
    return o?rows.filter(function(r){return r.org_id===o.id;}):[];
  }
  function inviteeOrgsHtml(m){
    var rows=inviteeOrgRows[m.id]?visibleInviteeOrgs(m):null;
    if(!rows) return "";
    var name=memberName(m)||memberEmail(m);
    var list=rows.length?rows.map(function(r){
      return '<div class="branchRow"><div><strong>'+esc(r.org_name)+'</strong> <span class="chip">'+esc(t(r.status==="blocked"?"memberBlocked":"memberActive"))+'</span>'+
        '<div class="small">'+esc(roleLabelFor(selectedOrg(),r.role))+'</div></div>'+
        '<button class="smallBtn danger" type="button" data-remove-org-member="'+esc(r.membership_id)+'" data-anchor-member="'+esc(m.id)+'" data-member-name="'+esc(name)+'" data-org-name="'+esc(r.org_name)+'" data-org-id="'+esc(r.org_id)+'">'+t("removeFromOrg")+'</button></div>';
    }).join(""):'<p class="small">'+t("inviteeNoOrg")+'</p>';
    return '<label class="f">'+t("inviteeOrgs")+'</label>'+list;
  }
  function loadInviteeOrgs(m){
    return (m.fromOrgMembers?WGSupa.descendantMemberOrgs(m.membership_id)
      :String(m.id).indexOf(":")>=0?Promise.resolve([])
      :WGSupa.myInviteeLinkOrgs(m.id)).then(function(r){
      inviteeOrgRows[m.id]=(r||[]).filter(function(x){return isProgramManager()||(selectedOrg()&&x.org_id===selectedOrg().id);}); render();
    }).catch(function(){ inviteeOrgRows[m.id]=[]; });
  }
  /* مالی فقط در تب دسترسی‌ها برای شخص انتخاب‌شده
     ویرایش می‌شود؛ در فرم ویرایش دعوت‌شده/عضو نیست. */
  function memberPay(m){
    return WGPersonalSettings.normalizePay(m&&m.pay_settings,lang());
  }
  function memberPayHtml(m,prefix){
    prefix=prefix||"memberEdit";
    var v=memberPay(m);
    return ''+
      '<label class="f" for="'+prefix+'Rate">'+esc(ps("hourlyRate"))+'</label>'+
      '<input type="number" id="'+prefix+'Rate" min="0" step="0.01" inputmode="decimal" placeholder="25" value="'+esc(v.rate||"")+'" dir="ltr">'+
      '<label class="f" for="'+prefix+'Percent">'+esc(ps("commissionPercent"))+'</label>'+
      '<input type="number" id="'+prefix+'Percent" min="0" step="0.01" inputmode="decimal" placeholder="5" value="'+esc(v.percent||"")+'" dir="ltr">'+
      '<label class="f" for="'+prefix+'TaxRate">'+esc(ps("taxRate"))+'</label>'+
      '<input type="number" id="'+prefix+'TaxRate" min="0" step="0.01" inputmode="decimal" placeholder="13" value="'+esc(v.taxRate)+'" dir="ltr">'+
      (function(){
        var inh=inheritedPayPeriod(activeOrg(),m);
        return payPeriodEditorHtml(prefix+"PayPeriod",
          personPayPeriodRaw(m),inh.setting,
          t(inh.source==="branch"?"payPeriodInheritBranch":
            "payPeriodInheritOrg"));
      })();
  }
  function readMemberPay(prefix){
    prefix=prefix||"memberEdit";
    var val=function(id){var el=document.getElementById(id);return el?el.value:"";};
    var rate=Number(val(prefix+"Rate")||0),percent=Number(val(prefix+"Percent")||0),tax=Number(val(prefix+"TaxRate")||0);
    if(!isFinite(rate)||rate<0) throw new Error(ps("enterRate"));
    if(!isFinite(percent)||percent<0) throw new Error(ps("enterPercent"));
    if(!isFinite(tax)||tax<0) throw new Error(ps("enterTaxRate"));
    return WGPersonalSettings.normalizePay({rate:rate,percent:percent,taxRate:tax,anchor:val(prefix+"Anchor")||undefined},lang());
  }
  function memberEditFormHtml(m,hideCancel,inviteOnly){
    var p=m.profiles||{};
    var branchIds=memberBranchIds(m); var nameParts=String(m.invitee_name||"").trim().split(/\s+/); var first=m.first_name||p.first_name||nameParts[0]||""; var last=m.last_name||p.last_name||nameParts.slice(1).join(" "); var identityReadonly=!isProgramManager()&&!!m.user_id; var showBranch=!isProgramManager()&&!!(selectedOrg()&&m.membership_org_id===selectedOrg().id&&(m.membership_id||m.pending_count||m.status==="pending"));
    /* ورژن 2.19: Davoud Dec 20 — no gender, no phone in invitee edit;
       email instead (prefilled, required). Name/role/بخش stay. */
    return '<div class="memberEditForm">'+
      '<label class="f" for="memberEditFirst">'+t("firstName")+'</label>'+
      '<input id="memberEditFirst" name="given-name" type="text" autocomplete="given-name" autocapitalize="words" value="'+esc(first)+'"'+(identityReadonly?' readonly disabled':'')+'>'+
      '<label class="f" for="memberEditLast">'+t("lastName")+'</label>'+
      '<input id="memberEditLast" name="family-name" type="text" autocomplete="family-name" autocapitalize="words" value="'+esc(last)+'"'+(identityReadonly?' readonly disabled':'')+'>'+
      '<label class="f" for="memberEditEmail">'+t("memberEmail")+'</label>'+
      '<input id="memberEditEmail" name="member-email" type="email" inputmode="email" autocomplete="off" dir="ltr" required value="'+esc(memberEmail(m))+'"'+(identityReadonly?' readonly disabled':'')+'>'+
      (identityReadonly?'<p class="small">'+t("memberNameEmailReadonly")+'</p>':'')+
      '<label class="f">'+t("inviteRole")+'</label>'+
      choiceHtml("memberEditRole",(function(){var mo=memberOrg(m);var rs=isProgramManager()?["manager","assistant_manager"]:allRolesOf(mo);if(inviteOnly&&(!selectedOrg()||selectedOrg().myRole!=="manager"))rs=rs.filter(function(r){return r!=="manager";});if(m.role&&rs.indexOf(m.role)<0)rs.push(m.role);return rs.map(function(r){return {value:r,label:roleLabelFor(mo,r)};});})(),m.role,null,t("inviteRole"))+
      (showBranch?'<label class="f">'+t("inviteBranch")+'</label>'+
      branchChecklistHtml("memberEditBranch",branchIds):'')+
      (!inviteOnly&&canSetPhotoPolicy(m)?photoPolicyHtml(m,"memberEditPhotoPolicy"):'')+
      (!inviteOnly&&canSetLocationPolicy(m)?locationPolicyHtml(m,"memberEditLocationPolicy"):'')+
      (!inviteOnly&&canSetGeofencePolicy(m)?geofencePolicyHtml(m,"memberEditGeofencePolicy"):'')+
      (!inviteOnly&&isProgramManager()?inviteeOrgsHtml(m):"")+
      '<button class="bigBtn teal" type="button" data-save-member="'+esc(m.id)+'">'+t("saveMember")+'</button>'+
      (hideCancel?"":'<button class="bigBtn light" type="button" data-cancel-member-edit="1">'+t("cancelEdit")+'</button>')+'</div>';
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
      (!isProgramManager()&&branchRows.length?sel("mf-"+key+"-branch",t("inviteBranch"),[{value:"",label:t("filterBranch")}].concat(branchRows.map(function(b){return {value:b.id,label:branchLabel(b)};})),f.branch):"")+
      (invs.length>1?sel("mf-"+key+"-inviter",t("invitedByLabel"),[{value:"",label:t("filterInviter")}].concat(invs.map(function(v){return {value:v,label:v};})),f.inviter):"")+
      '</div>';
  }
  function memberListPage(key, normRows){
    if(!memberFilters[key])memberFilters[key]={q:"",role:"",branch:"",inviter:"",shown:50};
    var f=memberFilters[key];
    var b=isProgramManager()?null:branchRows.find(function(x){return x.id===f.branch;});
    var filtered=WGMemberSearch.filter(normRows,
      {q:f.q,role:f.role,branch:isProgramManager()?"":f.branch,branchName:b?b.name:"",inviter:f.inviter});
    var pg=WGMemberSearch.page(filtered,f.shown);
    var footer='<p class="small">'+t("memberCount").replace("{shown}",pg.rows.length).replace("{total}",pg.total)+'</p>'+
      (pg.hasMore?'<button class="bigBtn light" type="button" data-member-more="'+key+'">'+t("showMore")+'</button>':"");
    return {rows:pg.rows,total:pg.total,footer:footer,
      controls:memberFilterControls(key,normRows)};
  }
  /* Davoud Dec 24: «یک اعضای مجموعه هم در دعوت ها قرار بده
     فقط قسمت مربوط به مجموعه و عضویت و ویرایش و حذف و دعوت
     آنجا باشد». Membership only here: organization, role,
     branch scope, inviter, remove/edit-invitation/block. Access,
     financial, clock and sales stay in تعاریف. Program manager
     does not see organization members. */
  function inviteMembersHtml(){
    var o=activeOrg();
    if(!o||!canSeeInviteMembers()) return "";
    var sourceRows=(inviteMemberRows&&inviteMemberRows.length)?inviteMemberRows:(inviteMemberLoadFailed?(orgMemberRows||[]):[]);
    var rows=sourceRows.map(orgMemberAsMember).filter(function(m){
      return !!m.membership_id&&m.membership_org_id===o.id&&
        (!isProgramManager()||((m.role==="manager"||m.role==="assistant_manager")&&
          (m.invited_by===(WGSupa.user()||{}).id||
           String(m.inviter_email||"").toLowerCase()===
             String((WGSupa.user()||{}).email||"").toLowerCase())));
    });
    var norm=rows.map(function(m){return {src:m,name:memberName(m),email:memberEmail(m),
      role:m.role||"",branchId:m.branch_id||((m.membership_branches||[])[0]||{}).branch_id||"",
      branchIds:memberBranchIds(m)||[],
      branchNames:branchNamesOf(memberBranchIds(m)),
      inviter:[m.inviter_name,m.inviter_email].filter(Boolean).join(" · ")};});
    var page=memberListPage("inviteMembers",norm);
    var list=page.rows.length?page.rows.map(function(x){var m=x.src;
      var name=memberName(m),email=memberEmail(m),blocked=memberBlocked(m);
      var canEdit=canActOnInviteMember(m,rows);
      var branches=isProgramManager()?"":(branchNamesOf(memberBranchIds(m))||t("allBranches"));
      return '<div class="branchRow"><div><strong>'+esc(name||email)+'</strong> <span class="chip">'+t(blocked?"memberBlocked":"memberActive")+'</span>'+
        '<div class="small">'+esc(email)+(email?' · ':'')+esc(roleLabelFor(o,m.role))+'</div>'+
        '<div class="small">'+esc(o.name)+(branches?' · '+esc(branches):"")+
        (x.inviter?' · '+esc(t("invitedByLabel"))+': '+esc(x.inviter):"")+'</div></div>'+
        '<span>'+(canEdit?'<button class="smallBtn danger" type="button" data-remove-member="'+esc(m.id)+'">'+t("removeMember")+'</button> '+
        '<button class="smallBtn" type="button" data-edit-member="'+esc(m.id)+'">'+t("editInvitation")+'</button> '+
        '<button class="smallBtn" type="button" data-block-member="'+esc(m.id)+'">'+t(blocked?"unblockMember":"blockMember")+'</button>':"")+
        '</span></div>'+
        (editingMemberId===m.id&&canEdit?memberEditFormHtml(m,false,true):"");
    }).join(""):'<p class="small">'+t(isProgramManager()?"noInvitedMembers":"noOrgMembers")+'</p>';
    return '<section class="card" id="inviteMembersCard"><h2>'+t("orgMembersTitle")+'</h2>'+
      (rows.length?page.controls:"")+list+(rows.length?page.footer:"")+'</section>';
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
    if(o){var orgWeek=Number(o.payroll_rules&&o.payroll_rules.weekStart);v.weekStart=[0,1,6].indexOf(orgWeek)>=0?orgWeek:1;}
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
      var saveOrgWeek=(spaces&&!spaces.owner&&o.myRole==="manager")?
        WGSupa.setOrgWeekStart(o.id,values.weekStart).then(function(){
          o.payroll_rules=Object.assign({},o.payroll_rules||{},{weekStart:values.weekStart});
        }):Promise.resolve();
      return saveOrgWeek.then(function(){return saveMySettings(o,{personalSettings:values});}).then(done);
    }
    try{ localStorage.setItem(prefKey("personal-settings"),JSON.stringify(values)); }catch(e){}
    done(); return Promise.resolve(values);
  }
  function personalSettingsHtml(){
    var o=activeOrg();
    var manager=!!(o&&spaces&&!spaces.owner&&o.myRole==="manager");
    var showReportLang=canSelectReportPhotoLanguage();
    var v=personalSettings();
    var langOpts=WGPersonalSettings.LANGS.map(function(code){
      var label=(typeof WGLangNames!=="undefined"&&WGLangNames[lang()]&&WGLangNames[lang()][code])||code.toUpperCase();
      return {value:code,label:label,primary:label.replace(/\s*\([A-Z]{2}\)\s*$/,""),meta:code.toUpperCase()};});
    var check=function(id,key,on){
      return '<label class="checkRow"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+'><span>'+esc(ps(key))+'</span></label>';};
    return appearanceHtml()+((manager||showReportLang)?'<section class="card" id="settingsCard"><h2 id="settingsTitle">'+esc(ps("settingsTitle"))+'</h2>'+
      (manager?'<label class="f">'+esc(ps("weekStart"))+'</label>'+
      choiceHtml("weekStartSelect",[{value:"6",label:ps("saturday")},{value:"0",label:ps("sunday")},{value:"1",label:ps("monday")}],String(v.weekStart),null,ps("weekStart")):'')+
      (showReportLang?'<label class="f">'+esc(ps("photoLang"))+'</label>'+hybridChoiceHtml("photoLangSelect",langOpts,v.photoLang,ps("photoLang")):'')+
      '<div class="unsavedWarning" id="settingsUnsaved" role="status"></div>'+
      '<button type="button" class="btn" id="saveSettingsBtn">'+esc(ps("saveSettings"))+'</button>'+
      '</section>':'')+(withReset===false?'':resetSettingsHtml());
  }
  function readPersonalSettingsForm(){
    var val=function(id){ var el=document.getElementById(id); return el?el.value:""; };
    var chk=function(id){ var el=document.getElementById(id); return !!(el&&el.checked); };
    var cur=personalSettings();
    return WGPersonalSettings.normalize({rate:cur.rate,percent:cur.percent,taxRate:cur.taxRate,
      anchor:cur.anchor,weekStart:document.getElementById("weekStartSelect")?Number(val("weekStartSelect")):cur.weekStart,
      photoOnPunch:true,locationOnPunch:true,
      savePhotoToGallery:cur.savePhotoToGallery,savePhotoInApp:true,
      appLang:lang(),photoLang:document.getElementById("photoLangSelect")?val("photoLangSelect"):cur.photoLang},lang());
  }
  /* Davoud Dec 23: «ارسال دعوتنامه» fills ارسال دعوت, opens its
     drawer and stands on it. Opening must happen after render,
     because render captures the closed fold state first. */
  function showInviteForm(){
    orgTab="invites"; savePref("org-tab",orgTab); render();
    var sec=document.getElementById("inviteFormSection");
    var field=document.getElementById("inviteName");
    if(field)openFoldAncestors(field);
    if(sec)scrollToEditBox(sec);
  }
  function loadDraftIntoForm(inv){
    var o=selectedOrg(); if(!o||!inv)return;
    var d=ensureInviteDraft(o);
    d.draftId=inv.id; d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt=""; d.pendingSendMode=false;
    d.inviteId=inv.id; d.orgChoiceId=inv.org_id||o.id;
    d.name=inv.invitee_name||""; d.email=inv.email||""; d.role=inv.role||"employee";
    d.branches=memberBranchIds(inv);
    applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
    refreshInviteMessageSettings(orgById(d.orgChoiceId)||o,function(){
      if(d.draftId===inv.id){
        applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
        render(); scrollToEditSelector("#inviteFormSection");
      }
    });
    d.emailMember=knownExistingEmail(d.email); d.emailTick=false; d.emailTickFor="";
    d.permInviteChecked=(inv.perms&&typeof inv.perms.can_invite==="boolean")?inv.perms.can_invite:null;
    showInviteForm();
    checkInviteEmailMember();
  }
  function loadPendingIntoForm(inv,sendMode){
    var o=selectedOrg(); if(!o||!inv||inv.status!=="pending")return;
    var d=ensureInviteDraft(o);
    d.draftId=""; d.pendingEditId=inv.id;
    d.pendingOriginalEmail=String(inv.email||"").trim().toLowerCase();
    d.pendingExpiresAt=inv.expires_at||""; d.pendingSendMode=!!sendMode;
    d.inviteId=inv.id; d.orgChoiceId=inv.org_id||o.id;
    d.name=inv.invitee_name||""; d.email=inv.email||""; d.role=inv.role||"employee";
    d.branches=memberBranchIds(inv);
    applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
    refreshInviteMessageSettings(orgById(d.orgChoiceId)||o,function(){
      if(d.pendingEditId===inv.id){
        applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language);
        render(); scrollToEditSelector("#inviteFormSection");
      }
    });
    d.emailMember=knownExistingEmail(d.email);
    d.emailTick=false; d.emailTickFor="";
    d.permInviteChecked=(inv.perms&&typeof inv.perms.can_invite==="boolean")?inv.perms.can_invite:null;
    showInviteForm();
    checkInviteEmailMember();
  }
  function cancelPendingEdit(){
    var o=selectedOrg(); if(!o)return;
    var d=ensureInviteDraft(o);
    d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt=""; d.pendingSendMode=false;
    d.inviteId=""; d.name=""; d.email=""; d.role="manager"; d.branches=null;
    d.orgChoiceId=o.id; d.emailMember=false; d.emailTick=false; d.emailTickFor="";
    applyOrgInviteLang(d,o); render();
  }
  function cancelDraftById(id){
    var inv=inviteRows.find(function(x){return x.id===id;});
    if(!inv||inv.status!=="draft")return;
    inviteRows=inviteRows.filter(function(x){return x.id!==id;});
    var d=ensureInviteDraft(selectedOrg());
    if(d.draftId===id){d.draftId="";d.inviteId="";d.pendingEditId="";d.pendingOriginalEmail="";d.pendingExpiresAt="";d.pendingSendMode=false;}
    render();
    WGSupa.cancelInvitation(id).then(function(){
      msgSeq++;msg=t("draftCancelled");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=/draft|status|check constraint|column|schema cache/i.test(e.message||"")?t("draftSetup"):friendly(e);
      msgErr=true;return loadOrgData().then(render);
    });
  }
  function specialCommissionHtml(o){
    if(!canManageSpecialCommission())return "";
    var editing=(specialCommissionRows||[]).find(function(r){
      return r.id===editingSpecialCommissionId;});
    var scopeOptions=[{value:"__none",label:"—",primary:"—",meta:""},
      {value:"",label:t("allBranches"),
      primary:t("allBranches"),meta:o.name}].concat(
      (branchRows||[]).map(function(b){return {value:b.id,
        label:branchLabel(b),primary:b.name,meta:branchKindLabel(b)};}));
    var list=(specialCommissionRows||[]).length?
      specialCommissionRows.map(function(r){
        var branch=(branchRows||[]).find(function(b){
          return b.id===r.branch_id;});
        return '<div class="branchRow"><div><strong dir="ltr">'+
          esc(r.starts_on)+(r.ends_on!==r.starts_on?
            " — "+esc(r.ends_on):"")+'</strong> <span class="chip" dir="ltr">'+
          esc(r.percent)+'%</span><div class="small">'+
          esc(branch?branchLabel(branch):t("allBranches"))+
          '</div></div><span><button class="smallBtn" type="button" '+
          'data-edit-special-commission="'+esc(r.id)+'">'+
          esc(t("editBranch"))+'</button> <button class="smallBtn danger" '+
          'type="button" data-delete-special-commission="'+esc(r.id)+'">'+
          esc(t("deleteBranch"))+'</button></span></div>';}).join(""):
      '<p class="small">'+esc(t("specialCommissionNone"))+'</p>';
    var body='<p class="small">'+esc(t("specialCommissionNote"))+'</p>'+list+
      '<label class="f">'+esc(t("specialCommissionScope"))+'</label>'+
      hybridChoiceHtml("specialCommissionBranch",scopeOptions,
        editing?(editing.branch_id||""):"__none",
        t("specialCommissionScope"))+
      '<label class="f" for="specialCommissionFrom">'+
      esc(t("specialCommissionFrom"))+'</label>'+
      '<input id="specialCommissionFrom" type="date" value="'+
      esc(editing?editing.starts_on:"")+'">'+
      '<label class="f" for="specialCommissionTo">'+
      esc(t("specialCommissionTo"))+'</label>'+
      '<input id="specialCommissionTo" type="date" value="'+
      esc(editing?editing.ends_on:"")+'">'+
      '<label class="f" for="specialCommissionPercent">'+
      esc(t("specialCommissionPercent"))+'</label>'+
      '<input id="specialCommissionPercent" type="number" min="0" max="100" '+
      'step="0.01" inputmode="decimal" value="'+
      esc(editing?editing.percent:"")+'" dir="ltr">'+
      '<button class="bigBtn teal" id="specialCommissionSave" type="button"'+
      (specialCommissionBusy?" disabled":"")+'>'+
      esc(t("specialCommissionSave"))+'</button>'+
      (editing?'<button class="bigBtn light" id="specialCommissionCancel" '+
        'type="button">'+esc(t("cancelEdit"))+'</button>':"");
    if(editing)memberFoldOpen.specialCommissionFold=true;
    return '<section class="card" id="specialCommissionCard" data-no-fold="1">'+
      memberNestedFold("specialCommissionFold",t("specialCommission"),body)+
      '</section>';
  }
  function saveSpecialCommission(){
    var o=activeOrg(); if(!o||!canManageSpecialCommission()||
      specialCommissionBusy)return;
    var from=(document.getElementById("specialCommissionFrom")||{}).value||"";
    var to=(document.getElementById("specialCommissionTo")||{}).value||"";
    var percentText=String((document.getElementById(
      "specialCommissionPercent")||{}).value||"").trim();
    var percent=Number(percentText);
    var branchValue=(document.getElementById(
      "specialCommissionBranch")||{}).value;
    if(!branchValue&&branchValue!==""){
      fieldError("specialCommissionBranch",
        t("specialCommissionScopeRequired"));return;}
    if(branchValue==="__none"){
      fieldError("specialCommissionBranch",
        t("specialCommissionScopeRequired"));return;}
    var branchId=branchValue||null;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||isNaN(clockParseKey(from))){
      fieldError("specialCommissionFrom",t("specialCommissionDateRequired"));return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(to)||isNaN(clockParseKey(to))||to<from){
      fieldError("specialCommissionTo",t("specialCommissionDateRequired"));return;}
    if(!percentText||!isFinite(percent)||percent<0||percent>100){
      fieldError("specialCommissionPercent",
        t("specialCommissionPercentRequired"));return;}
    specialCommissionBusy=true; render();
    WGSupa.saveSpecialCommission(editingSpecialCommissionId||null,o.id,
      branchId,from,to,percent).then(function(){
        editingSpecialCommissionId="";specialCommissionBusy=false;
        msgSeq++;msg=t("specialCommissionSaved");msgErr=false;
        lastActionSection="specialCommissionCard";
        return loadOrgData({preserveMsg:true}).catch(function(){});
      }).then(render).catch(function(e){
        specialCommissionBusy=false;msgSeq++;
        msg=/special_commission|schema cache|function/i.test(e.message||"")?
          t("specialCommissionSetup"):friendly(e);msgErr=true;
        lastActionSection="specialCommissionCard";render();});
  }

  /* Davoud Dec 25: branch latitude/longitude are chosen on an
     in-app map. The picker starts at the phone location, can
     search, and only fills the branch fields on Save; closing
     changes nothing and the branch itself is not saved here. */
  var mapPickerBusy=false, branchMapPicker=null, mapRuntimePromise=null;
  function setMapPickerBusy(on){
    mapPickerBusy=!!on;
    if(typeof syncGlobalLoading==="function") syncGlobalLoading();
  }
  /* Phone Back closes the top map modal instead of leaving the
     app. Each modal pushes one history entry; closing it from
     the screen pops that entry and the resulting popstate is
     ignored so a parent modal underneath stays open. */
  var mapModalStack=[],mapModalIgnorePop=0,mapModalPopBound=false;
  function registerMapModalHistory(close){
    var entry={close:close,closed:false,pushed:false};
    mapModalStack.push(entry);
    if(!mapModalPopBound){
      mapModalPopBound=true;
      window.addEventListener("popstate",function(){
        if(mapModalIgnorePop>0){mapModalIgnorePop--;return;}
        var top=mapModalStack[mapModalStack.length-1];
        if(top&&!top.closed)top.close(true);
      });
    }
    try{
      history.pushState({wgMapModal:1},"",location.href);
      entry.pushed=true;
    }catch(e){}
    return function(fromPop){
      if(entry.closed)return;
      entry.closed=true;
      var i=mapModalStack.indexOf(entry);
      if(i>=0)mapModalStack.splice(i,1);
      if(entry.pushed&&!fromPop){
        mapModalIgnorePop++;
        try{history.back();}
        catch(e){mapModalIgnorePop--;}
      }
    };
  }
  function loadMapRuntime(){
    if(window.MapHelpers&&window.HatchMaps) return Promise.resolve();
    if(mapRuntimePromise) return mapRuntimePromise;
    mapRuntimePromise=new Promise(function(resolve,reject){
      if(!document.getElementById("hatchMapsCss")){
        var link=document.createElement("link");
        link.id="hatchMapsCss"; link.rel="stylesheet";
        link.href="hatch-maps.css"; document.head.appendChild(link);
      }
      function script(src){
        return new Promise(function(res,rej){
          var el=document.createElement("script");
          el.src=src; el.onload=res; el.onerror=rej;
          document.head.appendChild(el);
        });
      }
      script("hatch-maps.js").then(function(){
        return script("map_helpers.js");
      }).then(resolve).catch(function(e){
        mapRuntimePromise=null; reject(e);
      });
    });
    return mapRuntimePromise;
  }
  function mapWorldPoint(lat,lng,zoom){
    var size=256*Math.pow(2,zoom), rad=lat*Math.PI/180;
    return {x:(lng+180)/360*size,
      y:(1-Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2*size,
      size:size};
  }
  function mapPointFromPixel(center,zoom,width,height,x,y){
    var c=mapWorldPoint(center.lat,center.lng,zoom);
    var wx=c.x+(x-width/2), wy=c.y+(y-height/2);
    wx=((wx%c.size)+c.size)%c.size;
    wy=Math.max(0,Math.min(c.size,wy));
    var lng=wx/c.size*360-180;
    var lat=Math.atan(Math.sinh(Math.PI*(1-2*wy/c.size)))*180/Math.PI;
    return {lat:Math.max(-85,Math.min(85,lat)),
      lng:Math.max(-180,Math.min(180,lng))};
  }
  function mapPixelFromPoint(center,point,zoom,width,height){
    var c=mapWorldPoint(center.lat,center.lng,zoom);
    var p=mapWorldPoint(point.lat,point.lng,zoom);
    var dx=p.x-c.x;
    if(dx>c.size/2)dx-=c.size;
    if(dx<-c.size/2)dx+=c.size;
    return {x:width/2+dx,y:height/2+(p.y-c.y)};
  }
  function mapRadiusDiameterPx(radiusM,lat,zoom){
    var radius=Number(radiusM);
    if(!isFinite(radius)||radius<=0)return 0;
    var metersPerPixel=156543.03392*
      Math.cos(lat*Math.PI/180)/Math.pow(2,zoom);
    if(!(metersPerPixel>0))return 0;
    return 2*radius/metersPerPixel;
  }
  function mapFetchJson(url,externalSignal){
    var ctrl=window.AbortController?new AbortController():null;
    if(ctrl&&externalSignal){
      if(externalSignal.aborted)ctrl.abort();
      else if(externalSignal.addEventListener)
        externalSignal.addEventListener("abort",function(){ctrl.abort();},
          {once:true});
    }
    var timer=ctrl?setTimeout(function(){ctrl.abort();},12000):null;
    return fetch(url,{headers:{"Accept":"application/json"},
      signal:ctrl?ctrl.signal:undefined}).then(function(r){
        if(timer)clearTimeout(timer);
        if(!r.ok)throw new Error("map lookup "+r.status);
        return r.json();
      }).catch(function(e){ if(timer)clearTimeout(timer); throw e; });
  }

  function mapTextDirection(text,appLanguage){
    var value=String(text||"").trim();
    if(!value)return (appLanguage==="fa"||appLanguage==="ar")?"rtl":"ltr";
    for(var i=0;i<value.length;i++){
      var code=value.charCodeAt(i);
      if((code>=0x0590&&code<=0x08ff)||(code>=0xfb1d&&code<=0xfdff)||
        (code>=0xfe70&&code<=0xfeff))return "rtl";
      if((code>=48&&code<=57)||(code>=65&&code<=90)||
        (code>=97&&code<=122)||code>=0x00c0)return "ltr";
    }
    return (appLanguage==="fa"||appLanguage==="ar")?"rtl":"ltr";
  }
  function mapKeyboardDirection(data){
    /* Direction evidence comes from a keyboard/input event, not from
       whatever text happens to remain in the field. */
    var value=String(data||"");
    for(var i=0;i<value.length;i++){
      var code=value.charCodeAt(i);
      if((code>=0x0590&&code<=0x08ff)||(code>=0xfb1d&&code<=0xfdff)||
        (code>=0xfe70&&code<=0xfeff))return "rtl";
      if((code>=48&&code<=57)||(code>=65&&code<=90)||
        (code>=97&&code<=122)||code>=0x00c0)return "ltr";
    }
    return null;
  }
  function mapSearchDirectionAfterEvent(current,data,inputType){
    if(inputType&&inputType!=="insertText"&&
      inputType!=="insertCompositionText")return current;
    return mapKeyboardDirection(data)||current;
  }
  function mapKeyboardLayoutDirection(values){
    var rtl=0,ltr=0;
    (values||[]).forEach(function(value){
      var dir=mapKeyboardDirection(value);
      if(dir==="rtl")rtl++;else if(dir==="ltr")ltr++;
    });
    return rtl>ltr?"rtl":(ltr>rtl?"ltr":null);
  }

  var branchNameKeyboardDirection="", branchNameKeyboardKey="";
  function bindKeyboardDirectionInput(input,initialDirection,onChange){
    if(!input||input.dataset.keyboardDirectionBound)return;
    input.dataset.keyboardDirectionBound="1";
    var direction=initialDirection==="rtl"?"rtl":"ltr";
    function apply(){
      input.dir=direction;
      input.dataset.keyboardDirection=direction;
      input.style.textAlign=direction==="rtl"?"right":"left";
      if(onChange)onChange(direction);
      return direction;
    }
    function note(data,inputType){
      var next=mapSearchDirectionAfterEvent(direction,data,inputType);
      if(next&&next!==direction){direction=next;apply();}
      else apply();
    }
    function probe(){
      if(!navigator.keyboard||
        typeof navigator.keyboard.getLayoutMap!=="function")return;
      try{
        navigator.keyboard.getLayoutMap().then(function(layout){
          if(!layout||typeof layout.forEach!=="function")return;
          var values=[];layout.forEach(function(v){values.push(v);});
          var next=mapKeyboardLayoutDirection(values);
          if(next){direction=next;apply();}
        }).catch(function(){});
      }catch(e){}
    }
    input._setKeyboardDirection=function(next){
      direction=next==="rtl"?"rtl":"ltr";return apply();};
    apply();probe();
    input.addEventListener("beforeinput",function(e){
      note(e.data,e.inputType);});
    ["compositionstart","compositionupdate","compositionend"].forEach(
      function(type){input.addEventListener(type,function(e){
        note(e.data,"insertCompositionText");});});
    input.addEventListener("keydown",function(e){
      if(e.key&&e.key.length===1)note(e.key,"insertText");});
    input.addEventListener("input",function(e){
      note(e.data,e.inputType);});
    input.addEventListener("paste",function(){apply();});
    input.addEventListener("focus",probe);
  }

  var keyboardDirectionByField={};
  function keyboardDirectionFieldKey(input){
    if(!input)return "";
    return input.id||input.getAttribute("data-choice-search")||
      input.getAttribute("data-member-filter")||input.name||
      input.getAttribute("aria-label")||input.className||"";
  }
  function isFixedKeyboardDirectionField(input){
    if(!input)return true;
    var tag=String(input.tagName||"").toLowerCase();
    var type=String(input.type||"").toLowerCase();
    if(tag!=="input"&&tag!=="textarea")return true;
    if(tag==="input"&&["email","password","tel","number","date","time",
      "datetime-local","month","week","file","checkbox","radio","hidden",
      "color","range"].indexOf(type)>=0)return true;
    var hay=[input.id,input.name,input.autocomplete,
      input.getAttribute&&input.getAttribute("inputmode"),
      input.className].join(" ").toLowerCase();
    return /(email|password|passwd|phone|tel|postal|zip|latitude|longitude|branchlat|branchlng|radius|amount|percent|rate|taxrate|anchor|invoice|username)/.test(hay);
  }
  function isKeyboardDirectionField(input){
    if(!input||input.id==="branchName")return false;
    if(input.closest&&input.closest(".branchMapPicker"))return false;
    var tag=String(input.tagName||"").toLowerCase();
    var type=String(input.type||"").toLowerCase();
    if(tag==="textarea")return !isFixedKeyboardDirectionField(input);
    return tag==="input"&&(!type||type==="text"||type==="search")&&
      !isFixedKeyboardDirectionField(input);
  }
  function bindAllKeyboardDirectionFields(root){
    var scope=root&&root.querySelectorAll?root:document;
    Array.prototype.forEach.call(
      scope.querySelectorAll("input,textarea"),function(input){
        if(isFixedKeyboardDirectionField(input)){
          if(String(input.tagName||"").toLowerCase()==="input"){
            input.dir="ltr";input.style.textAlign="left";
          }
          return;
        }
        if(!isKeyboardDirectionField(input)||
          input.dataset.keyboardDirectionBound)return;
        var key=keyboardDirectionFieldKey(input);
        var saved=key?keyboardDirectionByField[key]:null;
        var initial=saved&&(!input.value||saved.value===input.value)?
          saved.direction:mapTextDirection(input.value,lang());
        bindKeyboardDirectionInput(input,initial,function(dir){
          if(key)keyboardDirectionByField[key]={
            direction:dir,value:input.value};
        });
        input.addEventListener("input",function(){
          if(key)keyboardDirectionByField[key]={
            direction:input.dataset.keyboardDirection||initial,
            value:input.value};
        });
      });
    if(!bindAllKeyboardDirectionFields._observer&&
      typeof MutationObserver!=="undefined"&&document.body){
      bindAllKeyboardDirectionFields._observer=new MutationObserver(
        function(){bindAllKeyboardDirectionFields(document);});
      bindAllKeyboardDirectionFields._observer.observe(document.body,
        {childList:true,subtree:true});
    }
  }
  function mapPlaceLabelKey(place){
    return String(place&&place.name||"").trim().toLowerCase()+"|"+
      Number(place&&place.lat).toFixed(5)+","+
      Number(place&&place.lng).toFixed(5);
  }
  function normalizeMapPlaceLabels(rows){
    var seen={},out=[];
    (rows||[]).forEach(function(row){
      var tags=(row&&row.tags)||{};
      var name=String(tags.name||row.name||"").trim();
      var lat=Number(row.lat!=null?row.lat:
        (row.center&&row.center.lat));
      var lng=Number(row.lon!=null?row.lon:
        (row.lng!=null?row.lng:(row.center&&row.center.lon)));
      if(!name||!isFinite(lat)||!isFinite(lng)||
        lat<-90||lat>90||lng<-180||lng>180)return;
      var place={name:name,lat:lat,lng:lng,own:false};
      var key=mapPlaceLabelKey(place);
      if(seen[key])return;seen[key]=1;out.push(place);
    });
    return out;
  }
  function mapOverpassPlacesQuery(bounds){
    var bbox=[bounds.south,bounds.west,bounds.north,bounds.east]
      .map(function(v){return Number(v).toFixed(6);}).join(",");
    var kinds=["shop","amenity","tourism","leisure","office","craft",
      "healthcare"];
    return "[out:json][timeout:12];("+
      kinds.map(function(kind){
        return 'nwr[name]["'+kind+'"]('+bbox+");";
      }).join("")+
      'nwr[name]["brand"]('+bbox+");"+
      ");out center 90;";
  }
  function mapOwnBranchLabels(org,rows){
    if(!org)return [];
    return (rows||[]).filter(function(b){
      return b&&(!b.org_id||b.org_id===org.id)&&
        b.lat!=null&&b.lng!=null&&
        isFinite(Number(b.lat))&&isFinite(Number(b.lng));
    }).map(function(b){
      var branchName=String(b.name||"").trim();
      var orgName=String(org.name||"").trim();
      return {name:orgName&&branchName&&
          orgName.toLowerCase()!==branchName.toLowerCase()?
          orgName+" · "+branchName:(branchName||orgName),
        lat:Number(b.lat),lng:Number(b.lng),own:true};
    }).filter(function(p){return !!p.name;});
  }
  function mapSavedBranchMatch(org,rows,query){
    if(!org)return null;
    function tokens(text){
      return mapImportedNormalize(text).split(" ").filter(function(x){
        return x.length>=3;
      });
    }
    var qTokens=tokens(query);
    if(!qTokens.length)return null;
    var best=null,bestScore=0;
    (rows||[]).forEach(function(b){
      if(!b||(b.org_id&&b.org_id!==org.id))return;
      var point=mapValidPoint(b.lat,b.lng);
      if(!point||!mapSavedBranchPointTrusted(org,b))return;
      var candidate=[org.name,b.name,b.address].filter(Boolean).join(" ");
      var cTokens=tokens(candidate);
      var matched=0;
      qTokens.forEach(function(q){
        var hit=cTokens.some(function(c){
          return c===q||(q.length>=5&&c.indexOf(q)===0)||
            (c.length>=5&&q.indexOf(c)===0);
        });
        if(hit)matched++;
      });
      var score=qTokens.length?matched/qTokens.length:0;
      if(matched>=2&&score>=0.66&&score>bestScore){
        bestScore=score;
        var branchLabel=String(b.name||"").trim();
        if(!/[A-Za-z\u00c0-\uffff]/.test(branchLabel))branchLabel="";
        best={point:point,
          address:mapStreetAddressOnly(b.address||""),
          label:[org.name,branchLabel].filter(Boolean).join(" · ")};
      }
    });
    return best;
  }
  function enhanceMapPoiLayers(map){
    var changed=0;
    try{
      if(!map||typeof map.getStyle!=="function")return 0;
      var style=map.getStyle()||{};
      (style.layers||[]).forEach(function(layer){
        if(!layer||layer.type!=="symbol")return;
        var hay=(String(layer.id||"")+" "+
          String(layer["source-layer"]||"")).toLowerCase();
        if(!/(poi|place|business|shop|amenity|landmark)/.test(hay))
          return;
        try{
          if(typeof map.setLayoutProperty==="function"){
            map.setLayoutProperty(layer.id,"visibility","visible");
            map.setLayoutProperty(layer.id,"text-allow-overlap",false);
            map.setLayoutProperty(layer.id,"icon-allow-overlap",false);
          }
          if(typeof map.setLayerZoomRange==="function"){
            var min=Number(layer.minzoom);
            map.setLayerZoomRange(layer.id,
              isFinite(min)?Math.min(min,14):14,
              isFinite(Number(layer.maxzoom))?Number(layer.maxzoom):24);
          }
          changed++;
        }catch(e){}
      });
    }catch(e){}
    return changed;
  }
  var mapPlaceLabelCache={};
  function createMapPlaceLabelOverlay(container,getState){
    var places=[],own=[],timer=null,seq=0,controller=null,destroyed=false;
    var lastFetchKey="";
    function bounds(){
      var st=getState(),map=st.nativeMap;
      try{
        if(map&&typeof map.getBounds==="function"){
          var b=map.getBounds();
          return {west:b.getWest(),south:b.getSouth(),
            east:b.getEast(),north:b.getNorth()};
        }
      }catch(e){}
      var w=container.clientWidth||390,h=container.clientHeight||420;
      var nw=mapPointFromPixel(st.center,st.zoom,w,h,0,0);
      var se=mapPointFromPixel(st.center,st.zoom,w,h,w,h);
      return {west:nw.lng,south:se.lat,east:se.lng,north:nw.lat};
    }
    function project(place){
      var st=getState(),map=st.nativeMap;
      try{
        if(map&&typeof map.project==="function"){
          var p=map.project([place.lng,place.lat]);
          return {x:p.x,y:p.y};
        }
      }catch(e){}
      return mapPixelFromPoint(st.center,place,st.zoom,
        container.clientWidth||390,container.clientHeight||420);
    }
    function render(){
      if(destroyed)return;
      var st=getState();
      if(st.zoom<14){container.innerHTML="";return;}
      var w=container.clientWidth||390,h=container.clientHeight||420;
      var all=own.concat(places).map(function(p){
        var px=project(p);
        return {place:p,x:px.x,y:px.y,
          dist:Math.pow(px.x-w/2,2)+Math.pow(px.y-h/2,2)};
      }).filter(function(r){
        return r.x>-80&&r.x<w+80&&r.y>-40&&r.y<h+40;
      }).sort(function(a,b){
        if(!!a.place.own!==!!b.place.own)return a.place.own?-1:1;
        return a.dist-b.dist;
      });
      var accepted=[],html="";
      all.forEach(function(r){
        if(accepted.length>=36)return;
        var labelW=Math.min(230,Math.max(54,
          String(r.place.name).length*7.2+20));
        var rect={x1:r.x-labelW/2,x2:r.x+labelW/2,
          y1:r.y-(r.place.own?58:42),y2:r.y-8};
        var clash=accepted.some(function(a){
          return rect.x1<a.x2&&rect.x2>a.x1&&
            rect.y1<a.y2&&rect.y2>a.y1;
        });
        if(clash&&!r.place.own)return;
        accepted.push(rect);
        html+='<span class="branchMapPlaceLabel'+
          (r.place.own?" own":"")+'" dir="'+
          mapTextDirection(r.place.name,lang())+
          '" style="left:'+r.x.toFixed(1)+'px;top:'+
          r.y.toFixed(1)+'px">'+esc(r.place.name)+'</span>';
      });
      container.innerHTML=html;
    }
    function scheduleFetch(){
      if(destroyed)return;
      var st=getState();
      if(st.zoom<14){places=[];render();return;}
      if(timer)clearTimeout(timer);
      timer=setTimeout(function(){
        if(destroyed||getState().closed)return;
        var b=bounds();
        var key=[b.west,b.south,b.east,b.north].map(function(v){
          return Number(v).toFixed(3);}).join(",");
        if(key===lastFetchKey){render();return;}
        lastFetchKey=key;
        if(mapPlaceLabelCache[key]){
          places=mapPlaceLabelCache[key];render();return;
        }
        var mySeq=++seq;
        if(controller)controller.abort();
        controller=window.AbortController?new AbortController():null;
        var body=new URLSearchParams();
        body.set("data",mapOverpassPlacesQuery(b));
        fetch("https://overpass-api.de/api/interpreter",{
          method:"POST",body:body,
          headers:{"Accept":"application/json"},
          signal:controller?controller.signal:undefined
        }).then(function(r){
          if(!r.ok)throw new Error("places "+r.status);
          return r.json();
        }).then(function(data){
          if(destroyed||mySeq!==seq)return;
          places=normalizeMapPlaceLabels(data&&data.elements);
          mapPlaceLabelCache[key]=places;
          render();
        }).catch(function(){});
      },650);
    }
    return {
      setOwn:function(rows){own=rows||[];render();},
      render:render,
      scheduleFetch:scheduleFetch,
      destroy:function(){
        destroyed=true;seq++;
        if(timer)clearTimeout(timer);
        if(controller)controller.abort();
        container.innerHTML="";
      }
    };
  }
  function normalizeMapSearchQuery(query){
    var value=String(query||"").trim().replace(/\s+/g," ");
    var compact=value.replace(/[\s-]+/g,"").toUpperCase();
    if(/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(compact))
      return compact.slice(0,3)+" "+compact.slice(3);
    if(/^[A-Z]\d[A-Z](\d([A-Z]\d?)?)?$/.test(compact)&&compact.length<=6)
      return compact.length>3?compact.slice(0,3)+" "+compact.slice(3):compact;
    if(/^\d{5}(-\d{4})?$/.test(value))return value;
    return value;
  }
  function mapSearchUrl(query,center,language){
    var normalized=normalizeMapSearchQuery(query);
    var params=["format=jsonv2","limit=6","addressdetails=1",
      "namedetails=1","dedupe=1",
      "accept-language="+encodeURIComponent(language||"en")];
    if(center&&isFinite(center.lat)&&isFinite(center.lng)){
      params.push("viewbox="+encodeURIComponent(
        (center.lng-0.75)+","+(center.lat+0.5)+","+
        (center.lng+0.75)+","+(center.lat-0.5)));
      params.push("bounded=0");
    }
    if(/^[A-Z]\d[A-Z]( \d([A-Z]\d?)?)?$/.test(normalized))
      params.push("countrycodes=ca");
    else if(/^\d{5}(-\d{4})?$/.test(normalized))
      params.push("countrycodes=us");
    params.push("q="+encodeURIComponent(normalized));
    return "https://nominatim.openstreetmap.org/search?"+params.join("&");
  }
  function mapSuggestionParts(row){
    var address=(row&&row.address)||{};
    var display=String((row&&row.display_name)||"");
    var street=[address.house_number,address.road].filter(Boolean).join(" ");
    var primary=(row&&row.name)||street||address.amenity||address.shop||
      address.building||address.suburb||address.city||address.town||
      address.village||display.split(",")[0]||"";
    var locality=[address.city||address.town||address.village||
      address.municipality||address.county,address.state,
      address.postcode,address.country].filter(Boolean);
    var seen={},secondary=[];
    locality.forEach(function(part){
      if(part&&part!==primary&&!seen[part]){seen[part]=1;secondary.push(part);}
    });
    if(!secondary.length&&display.indexOf(",")>=0)
      secondary=[display.slice(display.indexOf(",")+1).trim()];
    return {primary:String(primary).trim(),
      secondary:secondary.join(", ")};
  }
  function mapCurrentLocationZoom(radiusM,lat){
    if(!(radiusM>0))return 16;
    for(var zoom=17;zoom>14;zoom--){
      if(mapRadiusDiameterPx(radiusM,lat,zoom)<=280)return zoom;
    }
    return 14;
  }

  function mapValidPoint(lat,lng){
    lat=Number(lat);lng=Number(lng);
    return isFinite(lat)&&isFinite(lng)&&lat>=-90&&lat<=90&&
      lng>=-180&&lng<=180?{lat:lat,lng:lng}:null;
  }
  function mapGoogleMapsEmbedUrl(point,zoom){
    var z=Math.max(17,Math.min(21,Math.round(Number(zoom)||17)));
    var coords=point.lat.toFixed(6)+","+point.lng.toFixed(6);
    return "https://maps.google.com/maps?q="+
      encodeURIComponent(coords)+"&ll="+encodeURIComponent(coords)+
      "&z="+z+"&output=embed";
  }

  function mapGoogleMapsSearchEmbedUrl(query,zoom){
    var z=Math.max(17,Math.min(21,Math.round(Number(zoom)||17)));
    return "https://maps.google.com/maps?q="+
      encodeURIComponent(String(query||"").trim())+
      "&z="+z+"&output=embed";
  }
  function mapGoogleEmbedQuery(text,reference){
    var raw=String(text||"").trim();
    var parsed=mapParseGooglePaste(raw,reference);
    if(parsed.type==="point")
      return parsed.point.lat.toFixed(6)+","+parsed.point.lng.toFixed(6);
    if(parsed.type==="short")return parsed.query||raw;
    if(parsed.type==="search")return parsed.query||raw;
    return raw;
  }

  function mapDecodePlusCode(code,reference){
    var alphabet="23456789CFGHJMPQRVWX";
    var value=String(code||"").trim().toUpperCase().replace(/\s+/g,"");
    var plus=value.indexOf("+");
    if(plus<0)return null;
    var shortPrefix=0;
    if(plus<8){
      if(!reference)return null;
      shortPrefix=8-plus;
      var refLat=Math.min(90,Math.max(-90,reference.lat))+90;
      var refLng=((reference.lng+180)%360+360)%360;
      var pairRes=[20,1,0.05,0.0025,0.000125];
      var resolution=pairRes[shortPrefix/2-1];
      if(!resolution)return null;
      var prefix="";
      var latRem=refLat,lngRem=refLng;
      for(var i=0;i<shortPrefix/2;i++){
        var latDigit=Math.floor(latRem/pairRes[i]);
        var lngDigit=Math.floor(lngRem/pairRes[i]);
        prefix+=alphabet[latDigit]+alphabet[lngDigit];
        latRem-=latDigit*pairRes[i];lngRem-=lngDigit*pairRes[i];
      }
      value=prefix+value;
      plus=value.indexOf("+");
    }
    var clean=value.replace("+","").replace(/0+$/,"");
    if(clean.length<2||clean.length>15)return null;
    for(var c=0;c<clean.length;c++)
      if(alphabet.indexOf(clean[c])<0)return null;
    var pairResolutions=[20,1,0.05,0.0025,0.000125];
    var lat=-90,lng=-180,latRes=0,lngRes=0;
    var pairLength=Math.min(clean.length,10);
    for(var p=0;p<pairLength;p+=2){
      var res=pairResolutions[p/2];
      lat+=alphabet.indexOf(clean[p])*res;
      if(p+1<clean.length)lng+=alphabet.indexOf(clean[p+1])*res;
      latRes=res;lngRes=res;
    }
    if(clean.length>10){
      var rows=5,cols=4;
      latRes=pairResolutions[4]/rows;
      lngRes=pairResolutions[4]/cols;
      for(var g=10;g<clean.length;g++){
        var digit=alphabet.indexOf(clean[g]);
        lat+=Math.floor(digit/cols)*latRes;
        lng+=(digit%cols)*lngRes;
        if(g+1<clean.length){latRes/=rows;lngRes/=cols;}
      }
    }
    var point=mapValidPoint(lat+latRes/2,lng+lngRes/2);
    if(point&&shortPrefix&&reference){
      var res2=pairResolutions[shortPrefix/2-1];
      if(point.lat-reference.lat>res2/2)point.lat-=res2;
      else if(reference.lat-point.lat>res2/2)point.lat+=res2;
      if(point.lng-reference.lng>res2/2)point.lng-=res2;
      else if(reference.lng-point.lng>res2/2)point.lng+=res2;
      point=mapValidPoint(point.lat,point.lng);
    }
    return point;
  }
  function mapParseCoordinatePair(text){
    var m=String(text||"").trim().match(
      /^(-?\d{1,2}(?:\.\d+)?)\s*(?:,|;|\s)\s*(-?\d{1,3}(?:\.\d+)?)$/);
    return m?mapValidPoint(m[1],m[2]):null;
  }
  function mapPointFromGoogleUrl(rawUrl){
    var url=String(rawUrl||"").trim();
    var decoded=url;
    try{decoded=decodeURIComponent(url);}catch(e){}
    var m=decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/i);
    if(m)return mapValidPoint(m[1],m[2]);
    m=decoded.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,|\/|$)/);
    if(m)return mapValidPoint(m[1],m[2]);
    try{
      var parsed=new URL(url);
      var names=["q","query","ll","center","destination","daddr"];
      for(var i=0;i<names.length;i++){
        var point=mapParseCoordinatePair(parsed.searchParams.get(names[i])||"");
        if(point)return point;
      }
      var place=parsed.pathname.match(/\/maps\/place\/([^/]+)/);
      if(place){
        var placeText=decodeURIComponent(place[1]).replace(/\+/g," ");
        point=mapParseCoordinatePair(placeText);
        if(point)return point;
      }
    }catch(e){}
    m=decoded.match(/[?&](?:q|query|ll|center|destination|daddr)=(-?\d+(?:\.\d+)?)(?:,|%2C|\s)(-?\d+(?:\.\d+)?)/i);
    return m?mapValidPoint(m[1],m[2]):null;
  }
  function mapGooglePlaceText(rawUrl){
    try{
      var parsed=new URL(rawUrl);
      var place=parsed.pathname.match(/\/maps\/place\/([^/]+)/);
      if(place)return decodeURIComponent(place[1]).replace(/\+/g," ").trim();
      return String(parsed.searchParams.get("q")||
        parsed.searchParams.get("query")||"").trim();
    }catch(e){return "";}
  }
  function mapParseGooglePaste(text,reference){
    var raw=String(text||"").trim();
    if(!raw)return {type:"invalid"};
    var point=mapParseCoordinatePair(raw);
    if(point)return {type:"point",point:point,source:"coordinates"};
    var urls=raw.match(/https?:\/\/[^\s<>"']+/gi)||[];
    for(var i=0;i<urls.length;i++){
      var url=urls[i].replace(/[),.;]+$/,"");
      var host="";
      try{host=new URL(url).hostname.toLowerCase();}catch(e){}
      if(host==="maps.app.goo.gl"||host==="goo.gl"||
        host==="maps.google.com"&&/\/maps\/.*[?&]cid=/.test(url)){
        var shareText=raw.replace(url,"").replace(/\s+/g," ").trim();
        return {type:"short",url:url,query:shareText};
      }
      if(/(^|\.)google\.[a-z.]+$/.test(host)||host==="maps.google.com"){
        point=mapPointFromGoogleUrl(url);
        if(point)return {type:"point",point:point,source:"google-url",
          address:mapGooglePlaceText(url)};
        var placeText=mapGooglePlaceText(url);
        if(placeText&&!mapParseCoordinatePair(placeText))
          return {type:"search",query:placeText};
        return {type:"invalid"};
      }
    }
    if(urls.length)return {type:"invalid"};
    var plus=raw.match(/\b[23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{2,7}\b/i);
    if(plus){
      point=mapDecodePlusCode(plus[0],reference);
      if(point)return {type:"point",point:point,source:"plus-code"};
      return {type:"invalid"};
    }
    if(/^-?[\d\s,.;+-]+$/.test(raw))return {type:"invalid"};
    return {type:"search",query:raw.replace(/\s+/g," ")};
  }

  function mapImportedClean(text){
    return String(text||"").replace(/\r/g,"\n")
      .replace(/[ \t]+/g," ").replace(/\n{2,}/g,"\n").trim();
  }
  function mapImportedStripUnit(text){
    return String(text||"")
      .replace(/\b(?:unit|suite|ste|apt|apartment)\.?\s*#?\s*[A-Za-z0-9-]+\b/gi,"")
      .replace(/#\s*[A-Za-z0-9-]+\b/g,"")
      .replace(/\s*,\s*,/g,", ").replace(/\s+/g," ")
      .replace(/\s+,/g,",").trim().replace(/,$/,"");
  }
  function mapImportedAddressParts(text){
    var raw=mapImportedClean(text);
    var postalMatch=raw.toUpperCase().match(
      /\b([A-Z]\d[A-Z])\s*-?\s*(\d[A-Z]\d)\b/);
    var postal=postalMatch?postalMatch[1]+" "+postalMatch[2]:"";
    var addressMatch=raw.match(
      /(?:^|[\n,])\s*(\d{1,6}[A-Za-z]?\s+[^,\n]+)/);
    var streetRaw=addressMatch?addressMatch[1].trim():"";
    var street=mapImportedStripUnit(streetRaw)
      .replace(/\b(?:ON|Ontario)\b.*$/i,"").trim();
    var houseMatch=street.match(/^(\d{1,6}[A-Za-z]?)\s+(.+)$/);
    var house=houseMatch?houseMatch[1].toLowerCase():"";
    var road=houseMatch?houseMatch[2].trim():"";
    var address="";
    if(addressMatch){
      address=raw.slice(raw.indexOf(streetRaw)).replace(/\n/g,", ")
        .replace(/\s+/g," ").trim();
    }
    var name="";
    if(addressMatch){
      name=raw.slice(0,raw.indexOf(streetRaw))
        .replace(/\n/g," ").trim().replace(/,$/,"").trim();
    }else{
      name=raw.split("\n")[0].trim();
    }
    var segments=address.split(",").map(function(s){return s.trim();})
      .filter(Boolean);
    var city="",province="";
    segments.slice(1).forEach(function(seg){
      var clean=seg.replace(/\b[A-Z]\d[A-Z]\s*-?\s*\d[A-Z]\d\b/i,"")
        .trim();
      if(/^(ON|Ontario)$/i.test(clean))province="ON";
      else if(clean&&!city&&!/^(Canada|CA)$/i.test(clean)&&
        !/^(unit|suite|ste|apt|apartment)\b/i.test(clean))city=clean;
      if(/\bON\b/i.test(seg))province="ON";
    });
    return {raw:raw,name:name,address:address||raw,streetRaw:streetRaw,
      street:street,house:house,road:road,city:city,province:province,
      postal:postal};
  }
  function mapImportedSearchPlan(text){
    var p=mapImportedAddressParts(text),queries=[],seen={};
    function add(q){
      q=String(q||"").replace(/\s+/g," ").replace(/\s+,/g,",")
        .replace(/,\s*,/g,", ").trim().replace(/^,|,$/g,"");
      var key=q.toLowerCase();
      if(q.length>=3&&!seen[key]){seen[key]=1;queries.push(q);}
    }
    if(p.address)add(p.address);
    if(p.name&&p.address&&p.address!==p.raw)
      add(p.name+", "+mapImportedStripUnit(p.address));
    if(p.address)add(mapImportedStripUnit(p.address));
    if(p.street&&p.city)
      add([p.street,p.city,p.province,p.postal].filter(Boolean).join(", "));
    if(p.street&&p.city&&p.postal)
      add([p.street,p.city,p.postal].join(", "));
    if(p.name&&p.street&&p.city)
      add([p.name,p.street,p.city].filter(Boolean).join(", "));
    if(p.name&&p.city&&!p.street)add(p.name+", "+p.city);
    if(!p.street&&p.raw)add(mapImportedStripUnit(p.raw));
    if(p.postal)add(p.postal);
    return {parts:p,queries:queries};
  }
  function mapImportedNormalize(text){
    return String(text||"").toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
      .replace(/\bstreet\b/g,"st").replace(/\broad\b/g,"rd")
      .replace(/\bavenue\b/g,"ave").replace(/\bboulevard\b/g,"blvd")
      .replace(/\bdrive\b/g,"dr").replace(/\bcourt\b/g,"crt")
      .replace(/\bplace\b/g,"pl").replace(/[^a-z0-9]+/g," ").trim();
  }
  function mapStreetAddressOnly(text){
    var raw=mapImportedClean(text).replace(/\n/g,", ");
    var m=raw.match(/(?:^|,)\s*(\d{1,6}[A-Za-z]?\s+[^,]+(?:,.*)?)$/);
    return (m?m[1]:raw).replace(/\s+/g," ").trim();
  }
  function mapReverseStreetAddress(row){
    var address=(row&&row.address)||{};
    var street=[address.house_number,address.road].filter(Boolean).join(" ");
    var locality=[address.city||address.town||address.village||
      address.municipality||address.county,address.state,
      address.postcode,address.country].filter(Boolean);
    var seen={},parts=[];
    [street].concat(locality).forEach(function(part){
      part=String(part||"").trim();
      if(part&&!seen[part]){seen[part]=1;parts.push(part);}
    });
    return parts.join(", ");
  }
  function mapSuggestionMatchesQuery(row,query){
    var q=mapImportedNormalize(normalizeMapSearchQuery(query));
    if(!q)return false;
    var address=(row&&row.address)||{};
    var hay=mapImportedNormalize([row&&row.name,row&&row.display_name,
      address.house_number,address.road,address.city,address.town,
      address.village,address.state,address.postcode,address.country]
      .filter(Boolean).join(" "));
    var hayTokens=hay.split(" ").filter(Boolean);
    var generic={furniture:1,store:1,shop:1,canada:1,ontario:1,on:1,
      the:1,and:1,inc:1,ltd:1};
    return q.split(" ").filter(function(token){
      return token.length>=2&&!generic[token];
    }).every(function(token){
      return hayTokens.some(function(hayToken){
        return hayToken===token||hayToken.indexOf(token)===0||
          (hayToken.length>=5&&token.indexOf(hayToken)===0);
      });
    });
  }
  function mapSavedBranchPointTrusted(org,b){
    var address=String((b&&b.address)||"").trim();
    if(!address)return true;
    var first=address.split(",")[0].trim();
    if(/^\d/.test(first)||/^unit\b/i.test(first))return true;
    var generic={furniture:1,store:1,shop:1,canada:1,ontario:1,on:1,
      the:1,and:1,inc:1,ltd:1,unit:1};
    var own={};
    mapImportedNormalize([org&&org.name,b&&b.name].filter(Boolean).join(" "))
      .split(" ").forEach(function(token){if(token)own[token]=1;});
    var foreign=mapImportedNormalize(first).split(" ").filter(function(token){
      return token.length>=3&&!generic[token]&&!own[token];
    });
    /* A saved address naming another business (Canada Computers) means
       its coordinates were captured from that nearby POI. Never present
       that point as this branch; fall back to share-link guidance. */
    return !foreign.length;
  }
  function mapSavedBranchSuggestions(org,rows,query){
    if(!org)return [];
    var qTokens=mapImportedNormalize(query).split(" ").filter(function(x){
      return x.length>=2;
    });
    if(!qTokens.length)return [];
    return (rows||[]).filter(function(b){
      if(!b||(b.org_id&&b.org_id!==org.id))return false;
      var point=mapValidPoint(b.lat,b.lng);
      if(!point||!mapSavedBranchPointTrusted(org,b))return false;
      var candidate=mapImportedNormalize(
        [org.name,b.name,b.address].filter(Boolean).join(" "));
      var cTokens=candidate.split(" ");
      return qTokens.every(function(q){
        return cTokens.some(function(c){
          return c===q||c.indexOf(q)===0||
            (c.length>=5&&q.indexOf(c)===0);
        });
      });
    }).map(function(b){
      var branchLabel=String(b.name||"").trim();
      if(!/[A-Za-z\u00c0-\uffff]/.test(branchLabel))branchLabel="";
      var label=[org.name,branchLabel].filter(Boolean).join(" · ");
      return {point:mapValidPoint(b.lat,b.lng),
        address:mapStreetAddressOnly(b.address||""),label:label,
        primary:label,secondary:mapStreetAddressOnly(b.address||""),
        source:"saved"};
    });
  }
  function mapImportedResultScore(row,parts,postalOnly){
    var address=(row&&row.address)||{};
    var display=mapImportedNormalize((row&&row.display_name)||"");
    var rowName=mapImportedNormalize((row&&row.name)||address.amenity||
      address.shop||address.building||"");
    var rowRoad=mapImportedNormalize(address.road||"");
    var rowCity=mapImportedNormalize(address.city||address.town||
      address.village||address.municipality||"");
    var rowPostal=String(address.postcode||"").toUpperCase()
      .replace(/\s+/g,"");
    var postal=String(parts.postal||"").replace(/\s+/g,"");
    if(postalOnly)return postal&&rowPostal===postal?100:-1;
    var score=0,road=mapImportedNormalize(parts.road);
    var roadCore=road.replace(/\b(st|rd|ave|blvd|dr|crt|pl|ln|hwy)\b/g,"")
      .replace(/\s+/g," ").trim();
    if(parts.house&&String(address.house_number||"").toLowerCase()===
      parts.house)score+=50;
    if(roadCore&&(rowRoad.indexOf(roadCore)>=0||
      display.indexOf(roadCore)>=0))score+=35;
    var cityMatch=!!(parts.city&&
      rowCity===mapImportedNormalize(parts.city));
    var postalMatch=!!(postal&&rowPostal===postal);
    if(cityMatch)score+=20;
    if(postalMatch)score+=25;
    var name=mapImportedNormalize(parts.name);
    if(name.length>=3&&(rowName.indexOf(name)>=0||
      display.indexOf(name)>=0))score+=15;
    var generic={furniture:1,store:1,shop:1,canada:1,ontario:1,on:1,
      the:1,and:1,inc:1,ltd:1};
    if(parts.city)generic[mapImportedNormalize(parts.city)]=1;
    [rowCity,address.state,address.country].forEach(function(locality){
      mapImportedNormalize(locality||"").split(" ").forEach(function(token){
        if(token)generic[token]=1;
      });
    });
    var nameTokens=name.split(" ").filter(function(token){
      return token.length>=3&&!generic[token];
    });
    var rowTokens=(rowName+" "+display).split(" ");
    var distinctiveMatch=nameTokens.some(function(token){
      return rowTokens.some(function(rowToken){
        return rowToken===token||
          (token.length>=5&&rowToken.indexOf(token)===0)||
          (rowToken.length>=5&&token.indexOf(rowToken)===0);
      });
    });
    if(distinctiveMatch)score+=30;
    if(row&&(row.class==="building"||row.class==="amenity"||
      row.class==="shop"||row.class==="office"))score+=5;
    var localityOk=(!parts.city||cityMatch)&&(!postal||postalMatch);
    var exactAddress=parts.house&&score>=85&&localityOk;
    var streetAddress=parts.house&&score>=70&&localityOk;
    var namedPlace=!parts.house&&name&&distinctiveMatch&&score>=35;
    return exactAddress||streetAddress||namedPlace?score:-1;
  }
  function mapBestImportedResult(rows,parts,postalOnly){
    var best=null,bestScore=-1;
    (rows||[]).forEach(function(row){
      var point=mapValidPoint(row&&row.lat,row&&row.lon);
      if(!point)return;
      var score=mapImportedResultScore(row,parts,postalOnly);
      if(score>bestScore){bestScore=score;best={row:row,point:point,score:score};}
    });
    return best;
  }
  function mapLooksLikeImportedAddress(text){
    var p=mapImportedAddressParts(text);
    return !!(p.street&&(p.city||p.postal)||p.postal||
      /\n/.test(String(text||""))&&p.name);
  }
  function mapResolveGoogleShortLink(url){
    if(typeof WGSupa==="undefined"||!WGSupa.request)
      return Promise.reject(new Error("resolver unavailable"));
    var timeout=new Promise(function(resolve,reject){
      setTimeout(function(){reject(new Error("resolver timeout"));},9000);
    });
    return Promise.race([
      WGSupa.request("POST","/functions/v1/resolve-google-map-link",{url:url}),
      timeout
    ]).then(function(data){
      var point=data&&mapValidPoint(data.lat,data.lng);
      var address=String((data&&data.address)||"").trim();
      if(!point&&!address)throw new Error("resolver returned no point");
      return {point:point,address:address};
    });
  }
  function branchMapGoogleDraftKey(){
    return "wg-branch-map-google-draft:"+
      String(location.pathname||"").replace(/\/+$/,"");
  }
  function saveBranchMapGoogleDraft(state,searchValue){
    try{
      var org=activeOrg(),user=WGSupa.user()||{};
      var fields={};
      ["branchName","branchKind","branchCustomKind","branchAddress",
        "branchLat","branchLng","branchRadius"].forEach(function(id){
          var el=document.getElementById(id);
          fields[id]=el?el.value:"";
        });
      sessionStorage.setItem(branchMapGoogleDraftKey(),JSON.stringify({
        at:Date.now(),uid:user.id||"",orgId:org?org.id:"",
        editingBranchId:editingBranch?editingBranch.id:"",
        fields:fields,center:state.selected,zoom:state.zoom,
        search:String(searchValue||"")
      }));
    }catch(e){}
  }
  function maybeRestoreBranchMapGoogleDraft(){
    if(branchMapPicker)return;
    var draft=null;
    try{
      draft=JSON.parse(sessionStorage.getItem(
        branchMapGoogleDraftKey())||"null");
    }catch(e){}
    if(!draft||Date.now()-Number(draft.at||0)>30*60*1000)return;
    var org=activeOrg(),user=WGSupa.user()||{};
    if(!org||draft.orgId!==org.id||draft.uid!==(user.id||""))return;
    if(draft.editingBranchId&&
      (!editingBranch||editingBranch.id!==draft.editingBranchId)){
      var row=branchRows.find(function(x){
        return x.id===draft.editingBranchId;});
      if(!row)return;
      editingBranch=row;memberFoldOpen.addBranchFold=true;render();return;
    }
    if(!document.getElementById("branchMapPick"))return;
    try{sessionStorage.removeItem(branchMapGoogleDraftKey());}catch(e){}
    Object.keys(draft.fields||{}).forEach(function(id){
      var el=document.getElementById(id);
      if(el)el.value=draft.fields[id];
    });
    var kind=document.getElementById("branchKind");
    var customWrap=document.getElementById("branchCustomWrap");
    if(customWrap)customWrap.hidden=!kind||kind.value!=="custom";
    memberFoldOpen.addBranchFold=true;
    openBranchMapPicker({restoreDraft:draft});
  }
  function openBranchMapPicker(options){
    if(branchMapPicker) return;
    var addressEl=document.getElementById("branchAddress");
    var latEl=document.getElementById("branchLat");
    var lngEl=document.getElementById("branchLng");
    var radiusEl=document.getElementById("branchRadius");
    var openBtn=document.getElementById("branchMapPick");
    if(!addressEl||!latEl||!lngEl) return;
    var oldLat=parseFloat(latEl.value), oldLng=parseFloat(lngEl.value);
    var hasOld=isFinite(oldLat)&&isFinite(oldLng)&&
      oldLat>=-90&&oldLat<=90&&oldLng>=-180&&oldLng<=180;
    var radiusRaw=radiusEl?String(radiusEl.value).trim():"";
    var radiusValue=radiusRaw?Number(radiusRaw):NaN;
    var radiusM=isFinite(radiusValue)&&radiusValue>0?radiusValue:0;
    var fallback={lat:43.6532,lng:-79.3832};
    var restoreDraft=options&&options.restoreDraft;
    var restoredPoint=restoreDraft&&restoreDraft.center?
      mapValidPoint(restoreDraft.center.lat,restoreDraft.center.lng):null;
    var state={
      center:restoredPoint||(hasOld?{lat:oldLat,lng:oldLng}:fallback),
      selected:restoredPoint||(hasOld?{lat:oldLat,lng:oldLng}:fallback),
      zoom:restoredPoint?Math.max(3,Math.min(19,Number(restoreDraft.zoom)||16)):(hasOld?16:12),
      touched:!!restoredPoint,closed:false,map:null,nativeMap:null,busy:0,locating:false,locateSeq:0,
      importSeq:0,activeImportSeq:0,importedAddress:"",radiusM:radiusM,googleWeb:null
    };
    var wrap=document.createElement("div");
    wrap.className="branchMapBackdrop";
    wrap.innerHTML='<div class="branchMapBox" role="dialog" aria-modal="true" aria-label="'+esc(t("mapTitle"))+'">'+
      '<div class="branchMapHead"><h2 tabindex="-1">'+esc(t("mapTitle"))+'</h2>'+
      '<button type="button" class="branchMapClose" aria-label="'+esc(t("mapClose"))+'">×</button></div>'+
      '<div class="branchMapSearchWrap"><form class="branchMapSearch">'+
      '<input type="search" autocomplete="off" dir="'+
      mapTextDirection("",lang())+'" role="combobox" aria-expanded="false" '+
      'aria-controls="branchMapResults" aria-autocomplete="list" placeholder="'+
      esc(t("mapSearchPlaceholder"))+'" aria-label="'+
      esc(t("mapSearchPlaceholder"))+'">'+
      '<button type="submit" class="branchMapSearchBtn">'+esc(t("mapSearch"))+'</button></form>'+
      '<div class="branchMapResults" id="branchMapResults" role="listbox" hidden></div></div>'+
      '<button type="button" class="branchMapPasteBtn">'+esc(t("mapPasteGoogle"))+'</button>'+
      '<p class="branchMapHint branchMapPasteHint">'+esc(t("mapPasteHint"))+'</p>'+
      '<div class="branchMapWrap"><div class="branchMapCanvas"></div>'+
      '<div class="branchMapRadiusCircle" aria-hidden="true"'+
      (state.radiusM>0?'':' hidden')+'></div>'+
      '<div class="branchMapPlaceLabels" aria-hidden="true"></div>'+
      '<div class="branchMapPin" aria-hidden="true"><span></span></div>'+
      '<div class="branchMapExactPoint" aria-hidden="true"></div>'+
      '<div class="branchMapZoom"><button type="button" data-map-zoom="1" aria-label="+">+</button>'+
      '<button type="button" data-map-zoom="-1" aria-label="−">−</button></div>'+
      '<button type="button" class="branchMapCurrentBtn" aria-busy="false" aria-label="'+
      esc(t("mapCurrentLocation"))+'" title="'+esc(t("mapCurrentLocation"))+'">'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"></circle>'+
      '<circle cx="12" cy="12" r="1.8" class="branchMapCurrentDot"></circle>'+
      '<path d="M12 2v4M12 18v4M2 12h4M18 12h4"></path></svg></button>'+
      '<button type="button" class="branchMapGoogleBtn" dir="ltr" aria-label="Google Maps" title="Google Maps">'+
      '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="branchMapGooglePinClip">'+
      '<path d="M24 44S10 30.8 10 20a14 14 0 1 1 28 0c0 10.8-14 24-14 24z"></path></clipPath></defs>'+
      '<g clip-path="url(#branchMapGooglePinClip)"><path fill="#4285f4" d="M8 28l16 18 7-8-9-12z"></path>'+
      '<path fill="#34a853" d="M22 26l18-4v26H24z"></path>'+
      '<path fill="#fbbc04" d="M24 4l16 10-8 14-13-8z"></path>'+
      '<path fill="#ea4335" d="M8 22L16 4h14L20 24z"></path></g>'+
      '<circle cx="24" cy="20" r="6.6" fill="#fff"></circle><circle cx="24" cy="20" r="3.1" fill="#4285f4"></circle></svg></button></div>'+
      '<p class="branchMapHint">'+esc(t("mapHint"))+'</p>'+
      '<p class="branchMapCoords" dir="ltr"></p>'+
      '<p class="branchMapRadius" role="status"></p>'+
      '<p class="branchMapMsg" role="status" hidden></p>'+
      '<p class="branchMapCredit">© OpenStreetMap contributors</p>'+
      '<div class="branchMapActions"><button type="button" class="bigBtn light branchMapCancel">'+esc(t("mapCancel"))+'</button>'+
      '<button type="button" class="bigBtn teal branchMapSave">'+esc(t("mapSave"))+'</button></div></div>';
    document.body.appendChild(wrap);
    document.body.classList.add("branchMapOpen");
    branchMapPicker=state;
    var canvas=wrap.querySelector(".branchMapCanvas");
    var pin=wrap.querySelector(".branchMapPin");
    var exactPoint=wrap.querySelector(".branchMapExactPoint");
    var coords=wrap.querySelector(".branchMapCoords");
    var radiusCircle=wrap.querySelector(".branchMapRadiusCircle");
    var radiusLabel=wrap.querySelector(".branchMapRadius");
    var message=wrap.querySelector(".branchMapMsg");
    var results=wrap.querySelector(".branchMapResults");
    var placeLabels=createMapPlaceLabelOverlay(
      wrap.querySelector(".branchMapPlaceLabels"),
      function(){return state;});
    placeLabels.setOwn(mapOwnBranchLabels(activeOrg(),branchRows));
    var searchWrap=wrap.querySelector(".branchMapSearchWrap");
    var searchInput=wrap.querySelector(".branchMapSearch input");
    var searchTimer=null,searchSeq=0,searchRows=[],searchActive=-1;
    var searchCache={},searchController=null,lastSearchQuery="";
    var saveBtn=wrap.querySelector(".branchMapSave");
    var currentBtn=wrap.querySelector(".branchMapCurrentBtn");
    var googleBtn=wrap.querySelector(".branchMapGoogleBtn");
    var pasteBtn=wrap.querySelector(".branchMapPasteBtn");
    function busy(delta){
      state.busy=Math.max(0,state.busy+delta);
      setMapPickerBusy(state.busy>0&&!state.closed);
    }
    function formatMapRadius(){
      try{
        return new Intl.NumberFormat(lang(),
          {maximumFractionDigits:2}).format(state.radiusM);
      }catch(e){return String(state.radiusM);}
    }
    radiusLabel.textContent=state.radiusM>0?
      t("mapRadius").replace("{radius}",formatMapRadius()):
      t("mapRadiusInvalid");
    radiusLabel.classList.toggle("invalid",!(state.radiusM>0));
    function showMsg(text){
      message.textContent=text||"";
      message.hidden=!text;
    }
    function positionPin(){
      pin.style.left="50%";
      pin.style.top="50%";
      exactPoint.style.left="50%";
      exactPoint.style.top="50%";
      if(state.radiusM>0){
        var diameter=Math.min(6000,mapRadiusDiameterPx(
          state.radiusM,state.selected.lat,state.zoom));
        radiusCircle.hidden=false;
        radiusCircle.style.width=diameter+"px";
        radiusCircle.style.height=diameter+"px";
        radiusCircle.style.left="50%";
        radiusCircle.style.top="50%";
      }else{
        radiusCircle.hidden=true;
      }
      placeLabels.render();
      coords.textContent=state.selected.lat.toFixed(6)+", "+
        state.selected.lng.toFixed(6);
    }
    function mount(){
      if(state.closed)return;
      if(state.map&&state.map.destroy)state.map.destroy();
      state.map=null; state.nativeMap=null; canvas.innerHTML="";
      positionPin();
      busy(1);
      loadMapRuntime().then(function(){
        if(state.closed)return;
        state.map=MapHelpers.mountMap(canvas,{
          places:[{label:"",lat:state.selected.lat,lng:state.selected.lng}],
          center:state.center,zoom:state.zoom,baseStyle:"light",
          marker:function(){return '<div class="branchMapNativePin"></div>';},
          onMapReady:function(map){
            if(state.closed)return;
            state.nativeMap=map;
            if(map.dragRotate)map.dragRotate.disable();
            if(map.touchZoomRotate&&map.touchZoomRotate.disableRotation)
              map.touchZoomRotate.disableRotation();
            enhanceMapPoiLayers(map);
            if(map.on)map.on("styledata",function(){
              enhanceMapPoiLayers(map);});
            function syncFromMap(){
              if(state.closed)return;
              var center=map.getCenter();
              state.center={lat:center.lat,lng:center.lng};
              state.selected={lat:center.lat,lng:center.lng};
              if(state.importedPoint&&
                (Math.abs(center.lat-state.importedPoint.lat)>0.000001||
                 Math.abs(center.lng-state.importedPoint.lng)>0.000001))
                state.importedAddress="";
              state.zoom=map.getZoom();
              positionPin();
            }
            map.on("move",syncFromMap);
            map.on("zoom",syncFromMap);
            map.on("moveend",function(){
              syncFromMap();placeLabels.scheduleFetch();});
            map.on("click",function(e){
              if(state.closed||!e.lngLat)return;
              state.touched=true;
              map.easeTo({center:[e.lngLat.lng,e.lngLat.lat],
                zoom:state.zoom,duration:250});
            });
            syncFromMap();placeLabels.scheduleFetch();
          }
        },function(){ if(!state.closed)showMsg(t("mapFailed")); });
        requestAnimationFrame(positionPin);
      }).catch(function(){
        if(!state.closed)showMsg(t("mapFailed"));
      }).then(function(){busy(-1);});
    }
    function setPoint(point,zoom,moveMap){
      state.selected={lat:point.lat,lng:point.lng};
      state.center={lat:point.lat,lng:point.lng};
      if(zoom)state.zoom=Math.max(3,Math.min(19,zoom));
      positionPin();
      if(moveMap){
        if(state.nativeMap&&state.nativeMap.jumpTo){
          state.nativeMap.jumpTo({center:[point.lng,point.lat],
            zoom:state.zoom});
        }else{
          mount();
        }
      }
    }
    var releaseHistory=registerMapModalHistory(function(fromPop){
      cleanup(fromPop);});
    function cleanup(fromPop){
      if(state.closed)return;
      state.closed=true;
      try{closeGoogleWeb(false);}catch(e){}
      searchSeq++; state.locateSeq++; state.importSeq++; state.locating=false;
      try{placeLabels.destroy();}catch(e){}
      if(searchTimer)clearTimeout(searchTimer);
      if(searchController)try{searchController.abort();}catch(e){}
      try{if(state.map&&state.map.destroy)state.map.destroy();}catch(e){}
      state.map=null; state.nativeMap=null;
      document.removeEventListener("keydown",onKey,true);
      if(navigator.keyboard&&navigator.keyboard.removeEventListener)
        navigator.keyboard.removeEventListener("layoutchange",
          onKeyboardLayoutChange);
      window.removeEventListener("resize",positionPin);
      if(wrap.parentNode)wrap.parentNode.removeChild(wrap);
      document.body.classList.remove("branchMapOpen");
      branchMapPicker=null;
      setMapPickerBusy(false);
      releaseHistory(fromPop===true);
      if(openBtn)try{openBtn.focus();}catch(e){}
    }
    function onKey(e){
      if(e.key==="Escape"){
        e.preventDefault();
        if(state.googleWeb)closeGoogleWeb(true);
        else if(!results.hidden){closeSuggestions();searchInput.focus();}
        else cleanup();
      }
    }
    document.addEventListener("keydown",onKey,true);
    window.addEventListener("resize",positionPin);
    wrap.addEventListener("click",function(e){
      if(!results.hidden&&searchWrap&&!searchWrap.contains(e.target))
        closeSuggestions();
      if(e.target===wrap)cleanup();
    });
    wrap.querySelector(".branchMapClose").onclick=function(){cleanup(false);};
    wrap.querySelector(".branchMapCancel").onclick=function(){cleanup(false);};
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-map-zoom]"),
      function(btn){btn.onclick=function(){
        state.touched=true;
        var nextZoom=Math.max(3,Math.min(19,
          state.zoom+parseInt(btn.getAttribute("data-map-zoom"),10)));
        if(state.nativeMap&&state.nativeMap.easeTo){
          state.nativeMap.easeTo({center:[state.selected.lng,
            state.selected.lat],zoom:nextZoom,duration:250});
        }else{
          state.zoom=nextZoom;
          positionPin();
          mount();
        }
      };});
    var searchDirection=mapTextDirection("",lang());
    function applySearchDirection(){
      /* Davoud: keyboard language, not remaining text. This state is
         retained after deleting/clearing until opposite-script input. */
      searchInput.dir=searchDirection;
      searchInput.style.textAlign=searchDirection==="rtl"?"right":"left";
      return searchDirection;
    }
    function setSearchDirection(dir){
      if(dir!=="rtl"&&dir!=="ltr")return searchDirection;
      searchDirection=dir;
      return applySearchDirection();
    }
    function noteKeyboardInput(data,inputType){
      return setSearchDirection(mapSearchDirectionAfterEvent(
        searchDirection,data,inputType));
    }
    function probeKeyboardLayout(){
      /* Keyboard API layout maps exist in some desktop browsers. Phone
         browsers generally do not expose virtual-keyboard language. */
      if(state.closed||!navigator.keyboard||
        typeof navigator.keyboard.getLayoutMap!=="function")return;
      try{
        navigator.keyboard.getLayoutMap().then(function(layout){
          if(state.closed||!layout||typeof layout.forEach!=="function")
            return;
          var values=[];
          layout.forEach(function(value){values.push(value);});
          setSearchDirection(mapKeyboardLayoutDirection(values));
        }).catch(function(){});
      }catch(e){}
    }
    function onKeyboardLayoutChange(){probeKeyboardLayout();}
    if(navigator.keyboard&&navigator.keyboard.addEventListener)
      navigator.keyboard.addEventListener("layoutchange",
        onKeyboardLayoutChange);
    function closeSuggestions(){
      results.hidden=true; results.innerHTML=""; searchActive=-1;
      searchInput.setAttribute("aria-expanded","false");
      searchInput.removeAttribute("aria-activedescendant");
    }
    function suggestionLabel(row){
      var parts=mapSuggestionParts(row);
      return parts.primary+(parts.secondary?", "+parts.secondary:"");
    }
    function renderSuggestions(){
      if(!searchRows.length){closeSuggestions();return;}
      results.innerHTML=searchRows.map(function(r,i){
        var parts=mapSuggestionParts(r);
        var dir=mapTextDirection(parts.primary+" "+parts.secondary,lang());
        return '<button type="button" role="option" id="branchMapResult'+i+
          '" aria-selected="'+(i===searchActive)+'" data-map-result="'+i+
          '" dir="'+dir+'" class="'+(i===searchActive?"active":"")+'">'+
          '<span class="branchMapResultPrimary">'+esc(parts.primary)+'</span>'+
          (parts.secondary?'<span class="branchMapResultSecondary">'+
            esc(parts.secondary)+'</span>':'')+'</button>';
      }).join("");
      results.hidden=false;
      searchInput.setAttribute("aria-expanded","true");
      if(searchActive>=0)
        searchInput.setAttribute("aria-activedescendant",
          "branchMapResult"+searchActive);
      else searchInput.removeAttribute("aria-activedescendant");
      Array.prototype.forEach.call(
        results.querySelectorAll("[data-map-result]"),function(btn){
          btn.onclick=function(){
            chooseSuggestion(parseInt(
              btn.getAttribute("data-map-result"),10));
          };
        });
    }
    function showSearchNote(text){
      searchRows=[]; searchActive=-1;
      results.innerHTML='<div class="branchMapSearchNote" role="status" dir="'+
        mapTextDirection("",lang())+'">'+esc(text)+'</div>';
      results.hidden=false;
      searchInput.setAttribute("aria-expanded","true");
    }
    function chooseSuggestion(index){
      var r=searchRows[index]; if(!r)return false;
      var point={lat:parseFloat(r.lat),lng:parseFloat(r.lon)};
      if(!isFinite(point.lat)||!isFinite(point.lng))return false;
      searchSeq++;
      if(searchTimer)clearTimeout(searchTimer);
      if(searchController)searchController.abort();
      searchInput.value=suggestionLabel(r);
      lastSearchQuery=normalizeMapSearchQuery(searchInput.value);
      if(mapTextDirection(searchInput.value,lang())==="ltr")
        setSearchDirection("ltr");
      else applySearchDirection();
      closeSuggestions(); showMsg("");
      state.touched=true;
      setPoint(point,Math.max(16,state.zoom),true);
      return true;
    }
    function runMapSearch(rawQuery,chooseFirst){
      var q=normalizeMapSearchQuery(rawQuery);
      if(q.length<3){closeSuggestions();return Promise.resolve(false);}
      var cacheKey=q.toLowerCase()+"|"+
        state.center.lat.toFixed(1)+","+state.center.lng.toFixed(1);
      if(searchCache[cacheKey]){
        searchRows=searchCache[cacheKey]; searchActive=-1;
        lastSearchQuery=q; showMsg("");
        if(chooseFirst&&searchRows.length)return Promise.resolve(
          chooseSuggestion(0));
        if(searchRows.length)renderSuggestions();
        else showSearchNote(t("mapNoResults"));
        return Promise.resolve(!!searchRows.length);
      }
      var seq=++searchSeq;
      if(searchController)searchController.abort();
      searchController=window.AbortController?new AbortController():null;
      lastSearchQuery=q; showMsg("");
      results.setAttribute("aria-busy","true");
      showSearchNote(t("mapSearching"));
      return mapFetchJson(mapSearchUrl(q,state.center,"en"),
        searchController?searchController.signal:null).then(function(rows){
          if(state.closed||seq!==searchSeq)return false;
          var seen={};
          searchRows=(rows||[]).filter(function(r){
            var key=(r.osm_type||"")+":"+(r.osm_id||"")+":"+
              r.lat+","+r.lon+":"+(r.display_name||"");
            if(seen[key])return false; seen[key]=1; return true;
          }).slice(0,6);
          searchCache[cacheKey]=searchRows; searchActive=-1;
          if(chooseFirst&&searchRows.length)return chooseSuggestion(0);
          if(searchRows.length)renderSuggestions();
          else showSearchNote(t("mapNoResults"));
          return !!searchRows.length;
        }).catch(function(e){
          if(state.closed||seq!==searchSeq||
            (e&&e.name==="AbortError"))return false;
          showSearchNote(t("mapSearchFailed"));
          return false;
        }).then(function(done){
          if(seq===searchSeq)results.removeAttribute("aria-busy");
          return done;
        });
    }
    if(restoreDraft&&restoreDraft.search)
      searchInput.value=restoreDraft.search;
    applySearchDirection(); probeKeyboardLayout();
    searchInput.addEventListener("beforeinput",function(e){
      noteKeyboardInput(e.data,e.inputType);
    });
    ["compositionstart","compositionupdate","compositionend"].forEach(
      function(type){
        searchInput.addEventListener(type,function(e){
          noteKeyboardInput(e.data,"insertCompositionText");
        });
      });
    searchInput.addEventListener("paste",function(e){
      /* Paste/autofill is not keyboard-language evidence. */
      applySearchDirection();
      var text=e.clipboardData&&e.clipboardData.getData?
        e.clipboardData.getData("text"):"";
      if(!text)return;
      var parsed=mapParseGooglePaste(text,state.selected);
      if(parsed.type==="point"||parsed.type==="short"||
        (parsed.type==="search"&&mapLooksLikeImportedAddress(text))){
        e.preventDefault();
        searchInput.value=text;applySearchDirection();
        importGooglePaste(text);
      }
    });
    searchInput.addEventListener("input",function(e){
      noteKeyboardInput(e.data,e.inputType); showMsg("");
      if(searchTimer)clearTimeout(searchTimer);
      var parsedInput=mapParseGooglePaste(searchInput.value,state.selected);
      if(parsedInput.type==="point"||parsedInput.type==="short"){
        searchSeq++;closeSuggestions();return;
      }
      var q=normalizeMapSearchQuery(searchInput.value);
      if(q.length<3){searchSeq++;closeSuggestions();return;}
      searchTimer=setTimeout(function(){
        if(!state.closed)runMapSearch(searchInput.value,false);
      },350);
    });
    searchInput.addEventListener("focus",function(){
      probeKeyboardLayout();
      if(searchRows.length&&
        normalizeMapSearchQuery(searchInput.value).length>=3)
        renderSuggestions();
    });
    searchInput.addEventListener("keydown",function(e){
      if(e.key&&e.key.length===1)noteKeyboardInput(e.key,"insertText");
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        if(results.hidden||!searchRows.length)return;
        e.preventDefault();
        searchActive=e.key==="ArrowDown"?
          Math.min(searchRows.length-1,searchActive+1):
          Math.max(0,searchActive-1);
        renderSuggestions();
      }else if(e.key==="Enter"&&searchActive>=0){
        e.preventDefault(); chooseSuggestion(searchActive);
      }
    });
    wrap.querySelector(".branchMapSearch").addEventListener("submit",
      function(e){
        e.preventDefault(); applySearchDirection();
        var q=normalizeMapSearchQuery(searchInput.value);
        if(!q){searchInput.focus();return;}
        if(searchTimer)clearTimeout(searchTimer);
        var parsedSubmit=mapParseGooglePaste(searchInput.value,state.selected);
        if(parsedSubmit.type==="point"||parsedSubmit.type==="short"||
          parsedSubmit.type==="search"&&mapLooksLikeImportedAddress(searchInput.value)||
          parsedSubmit.type==="invalid"&&/https?:|^-?[\d\s,.;+-]+$/.test(searchInput.value.trim())){
          importGooglePaste(searchInput.value);return;
        }
        if(searchActive>=0){chooseSuggestion(searchActive);return;}
        if(searchRows.length&&lastSearchQuery===q){
          chooseSuggestion(0);return;
        }
        runMapSearch(q,true);
      });

    function acceptImportedPoint(point,address,label){
      if(state.closed)return false;
      var valid=mapValidPoint(point&&point.lat,point&&point.lng);
      if(!valid){showMsg(t("mapPasteInvalid"));return false;}
      searchSeq++;state.importSeq++;
      pasteBtn.disabled=false;pasteBtn.setAttribute("aria-busy","false");
      if(searchTimer)clearTimeout(searchTimer);
      if(searchController)searchController.abort();
      closeSuggestions();showMsg("");
      state.touched=true;
      state.importedPoint={lat:valid.lat,lng:valid.lng};
      state.importedAddress=mapStreetAddressOnly(address||"");
      searchInput.value=label||state.importedAddress||
        valid.lat.toFixed(6)+", "+valid.lng.toFixed(6);
      if(mapTextDirection(searchInput.value,lang())==="ltr")
        setSearchDirection("ltr");
      else applySearchDirection();
      setPoint(valid,Math.max(16,state.zoom),true);
      placeLabels.scheduleFetch();
      return true;
    }
    function runImportedAddressSearch(rawText){
      var plan=mapImportedSearchPlan(rawText);
      var seq=++state.importSeq;state.activeImportSeq=seq;
      pasteBtn.disabled=true;pasteBtn.setAttribute("aria-busy","true");
      showMsg("");busy(1);showSearchNote(t("mapSearching"));
      var index=0;
      function finish(found){
        busy(-1);
        if(seq===state.activeImportSeq){
          state.activeImportSeq=0;
          if(!state.closed){
            pasteBtn.disabled=false;
            pasteBtn.setAttribute("aria-busy","false");
          }
        }
        return found;
      }
      function next(){
        if(state.closed||seq!==state.importSeq)return finish(false);
        if(index>=plan.queries.length){
          closeSuggestions();return finish(false);
        }
        var query=plan.queries[index++];
        var postalOnly=!!plan.parts.postal&&
          normalizeMapSearchQuery(query)===plan.parts.postal;
        return mapFetchJson(mapSearchUrl(query,state.center,"en"))
          .then(function(rows){
            if(state.closed||seq!==state.importSeq)return finish(false);
            var best=mapBestImportedResult(rows,plan.parts,postalOnly);
            if(!best){
              if(index>=plan.queries.length){
                closeSuggestions();return finish(false);
              }
              return new Promise(function(resolve){
                setTimeout(resolve,1100);
              }).then(next);
            }
            var label=(plan.parts.name&&plan.parts.address&&
              plan.parts.address!==plan.parts.raw?
              plan.parts.name+", "+plan.parts.address:
              plan.parts.address||plan.parts.raw);
            var accepted=acceptImportedPoint(best.point,
              plan.parts.address||label,label);
            if(accepted&&postalOnly)showMsg(t("mapPastePostalApprox"));
            return finish(accepted);
          }).catch(function(){
            if(state.closed||seq!==state.importSeq)return finish(false);
            if(index>=plan.queries.length){
              closeSuggestions();return finish(false);
            }
            return new Promise(function(resolve){
              setTimeout(resolve,1100);
            }).then(next);
          });
      }
      return next();
    }
    function importGooglePaste(rawText){
      if(state.closed)return Promise.resolve(false);
      var parsed=mapParseGooglePaste(rawText,state.selected);
      if(parsed.type==="point"){
        return Promise.resolve(acceptImportedPoint(
          parsed.point,parsed.address,
          parsed.address||parsed.point.lat.toFixed(6)+", "+
            parsed.point.lng.toFixed(6)));
      }
      if(parsed.type==="short"){
        var tryResolver=function(){
          var seq=++state.importSeq;state.activeImportSeq=seq;
          pasteBtn.disabled=true;pasteBtn.setAttribute("aria-busy","true");
          showMsg("");closeSuggestions();busy(1);
          return mapResolveGoogleShortLink(parsed.url).then(function(result){
            if(state.closed||seq!==state.importSeq)return false;
            if(result.point){
              return acceptImportedPoint(result.point,
                result.address||parsed.query,
                result.address||parsed.query||result.point.lat.toFixed(6)+
                  ", "+result.point.lng.toFixed(6));
            }
            if(result.address)return runImportedAddressSearch(result.address);
            showMsg(t("mapPasteShortFailed"));return false;
          }).catch(function(){
            if(state.closed||seq!==state.importSeq)return false;
            showMsg(t("mapPasteShortFailed"));
            return false;
          }).then(function(done){
            busy(-1);
            if(seq===state.activeImportSeq){
              state.activeImportSeq=0;
              if(!state.closed){
                pasteBtn.disabled=false;
                pasteBtn.setAttribute("aria-busy","false");
              }
            }
            return done;
          });
        };
        if(parsed.query&&mapLooksLikeImportedAddress(parsed.query)){
          return runImportedAddressSearch(parsed.query).then(function(found){
            if(found||state.closed)return found;
            return tryResolver();
          });
        }
        return tryResolver();
      }
      if(parsed.type==="search"&&parsed.query){
        searchInput.value=parsed.query;applySearchDirection();
        return runImportedAddressSearch(parsed.query);
      }
      showMsg(t("mapPasteInvalid"));
      return Promise.resolve(false);
    }
    pasteBtn.onclick=function(){
      if(state.closed)return;
      showMsg("");
      if(!navigator.clipboard||!navigator.clipboard.readText){
        searchInput.focus();showMsg(t("mapPasteClipboardDenied"));return;
      }
      navigator.clipboard.readText().then(function(text){
        if(state.closed)return;
        if(!String(text||"").trim()){
          searchInput.focus();showMsg(t("mapPasteClipboardDenied"));return;
        }
        searchInput.value=text;applySearchDirection();
        importGooglePaste(text);
      }).catch(function(){
        if(state.closed)return;
        searchInput.focus();showMsg(t("mapPasteClipboardDenied"));
      });
    };
    function closeGoogleWeb(restoreFocus,fromPop){
      if(!state.googleWeb)return;
      if(state.googleReleaseHistory){
        var releaseGoogle=state.googleReleaseHistory;
        state.googleReleaseHistory=null;
        releaseGoogle(fromPop===true);
      }
      var frame=state.googleWeb.querySelector("iframe");
      if(frame)frame.src="about:blank";
      if(state.googleWeb.parentNode)
        state.googleWeb.parentNode.removeChild(state.googleWeb);
      state.googleWeb=null;
      if(restoreFocus&&!state.closed&&googleBtn)googleBtn.focus();
    }
    function openGoogleWeb(){
      if(state.closed||state.googleWeb)return;
      closeSuggestions();showMsg("");
      var initialValue=String(state.importedAddress||
        addressEl.value||"").trim();
      if(!initialValue&&searchInput.value.trim()){
        var pickerParsed=mapParseGooglePaste(searchInput.value,state.selected);
        if(pickerParsed.type!=="invalid"||
          mapLooksLikeImportedAddress(searchInput.value))
          initialValue=searchInput.value.trim();
      }
      var googleZoom=Math.max(17,state.zoom);
      var initialSrc=initialValue?
        mapGoogleMapsSearchEmbedUrl(
          mapGoogleEmbedQuery(initialValue,state.selected),googleZoom):
        mapGoogleMapsEmbedUrl(state.selected,googleZoom);
      var overlay=document.createElement("div");
      overlay.className="branchMapGoogleBackdrop";
      overlay.innerHTML='<div class="branchMapGoogleBox" role="dialog" aria-modal="true" aria-label="Google Maps">'+
        '<div class="branchMapGoogleHead"><h2 dir="ltr">Google Maps</h2>'+
        '<button type="button" class="branchMapGoogleClose" aria-label="'+
        esc(t("mapClose"))+'" title="'+esc(t("mapClose"))+'">×</button></div>'+
        '<div class="branchMapGoogleSearchWrap"><form class="branchMapGoogleSearch">'+
        '<input type="search" autocomplete="off" role="combobox" aria-expanded="false" '+
        'aria-controls="branchMapGoogleResults" aria-autocomplete="list" value="'+esc(initialValue)+
        '" placeholder="'+esc(t("mapGoogleSearchPlaceholder"))+
        '" aria-label="'+esc(t("mapGoogleSearchPlaceholder"))+'">'+
        '<button type="submit" class="branchMapGoogleSearchBtn">'+
        esc(t("mapSearch"))+'</button></form>'+
        '<div class="branchMapResults branchMapGoogleResults" id="branchMapGoogleResults" role="listbox" hidden></div></div>'+
        '<div class="branchMapGoogleActions">'+
        '<button type="button" class="bigBtn teal branchMapGoogleUse" aria-busy="false">'+
        esc(t("mapUseAddress"))+'</button>'+
        '<p class="branchMapGoogleMsg" role="status" hidden></p></div>'+
        '<div class="branchMapGoogleFrameWrap">'+
        '<iframe class="branchMapGoogleFrame" title="Google Maps" src="'+
        esc(initialSrc)+'" '+
        'sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" '+
        'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>'+
        '</div></div>';
      wrap.appendChild(overlay);
      state.googleWeb=overlay;
      state.googleReleaseHistory=registerMapModalHistory(function(fromPop){closeGoogleWeb(true,fromPop);});
      var frame=overlay.querySelector(".branchMapGoogleFrame");
      var googleInput=overlay.querySelector(".branchMapGoogleSearch input");
      var useBtn=overlay.querySelector(".branchMapGoogleUse");
      var googleMsg=overlay.querySelector(".branchMapGoogleMsg");
      var modalDirection=searchDirection;
      var usingAddress=false;
      var googleResults=overlay.querySelector(".branchMapGoogleResults");
      var googleSearchWrap=overlay.querySelector(".branchMapGoogleSearchWrap");
      var googleRows=[],googleActive=-1,googleSeq=0,googleTimer=null;
      var googleController=null,googleCache={},googleLastQuery="";
      var selectedGoogleSuggestion=null;
      function applyModalDirection(){
        googleInput.dir=modalDirection;
        googleInput.style.textAlign=modalDirection==="rtl"?"right":"left";
      }
      function noteModalKeyboard(data,inputType){
        modalDirection=mapSearchDirectionAfterEvent(
          modalDirection,data,inputType);
        applyModalDirection();
      }
      function showGoogleMsg(text){
        googleMsg.textContent=text||"";
        googleMsg.hidden=!text;
      }
      function closeGoogleSuggestions(){
        googleRows=[];googleActive=-1;
        googleResults.hidden=true;googleResults.innerHTML="";
        googleInput.setAttribute("aria-expanded","false");
        googleInput.removeAttribute("aria-activedescendant");
      }
      function showGoogleSearchNote(text){
        googleRows=[];googleActive=-1;
        googleResults.innerHTML='<div class="branchMapSearchNote" role="status" dir="'+
          mapTextDirection("",lang())+'">'+esc(text)+'</div>';
        googleResults.hidden=false;
        googleInput.setAttribute("aria-expanded","true");
      }
      function renderGoogleSuggestions(){
        if(!googleRows.length){closeGoogleSuggestions();return;}
        googleResults.innerHTML=googleRows.map(function(r,i){
          var dir=mapTextDirection(r.primary+" "+r.secondary,lang());
          return '<button type="button" role="option" id="branchMapGoogleResult'+i+
            '" aria-selected="'+(i===googleActive)+'" data-google-result="'+i+
            '" dir="'+dir+'" class="'+(i===googleActive?"active":"")+'">'+
            '<span class="branchMapResultPrimary">'+esc(r.primary)+'</span>'+
            (r.secondary?'<span class="branchMapResultSecondary">'+
              esc(r.secondary)+'</span>':'')+'</button>';
        }).join("");
        googleResults.hidden=false;
        googleInput.setAttribute("aria-expanded","true");
        if(googleActive>=0)
          googleInput.setAttribute("aria-activedescendant",
            "branchMapGoogleResult"+googleActive);
        else googleInput.removeAttribute("aria-activedescendant");
        Array.prototype.forEach.call(
          googleResults.querySelectorAll("[data-google-result]"),
          function(btn){
            btn.onclick=function(){
              chooseGoogleSuggestion(parseInt(
                btn.getAttribute("data-google-result"),10));
            };
          });
      }
      function chooseGoogleSuggestion(index){
        var r=googleRows[index];if(!r)return false;
        googleSeq++;
        if(googleTimer)clearTimeout(googleTimer);
        if(googleController)googleController.abort();
        selectedGoogleSuggestion=r;
        googleInput.value=r.label;
        if(mapTextDirection(r.label,lang())==="ltr"){
          modalDirection="ltr";applyModalDirection();
        }
        closeGoogleSuggestions();showGoogleMsg("");
        frame.src=mapGoogleMapsEmbedUrl(r.point,googleZoom);
        return true;
      }
      function runGoogleSuggestions(rawQuery){
        var q=normalizeMapSearchQuery(rawQuery);
        if(q.length<3){closeGoogleSuggestions();return Promise.resolve(false);}
        var parsed=mapParseGooglePaste(rawQuery,state.selected);
        if(parsed.type==="point"||parsed.type==="short"||
          /https?:\/\//i.test(rawQuery)){
          closeGoogleSuggestions();return Promise.resolve(false);
        }
        var cacheKey=q.toLowerCase()+"|"+
          state.selected.lat.toFixed(1)+","+state.selected.lng.toFixed(1);
        if(googleCache[cacheKey]){
          googleRows=googleCache[cacheKey];googleActive=-1;
          googleLastQuery=q;
          if(googleRows.length)renderGoogleSuggestions();
          else showGoogleSearchNote(t("mapNoResults"));
          return Promise.resolve(!!googleRows.length);
        }
        var seq=++googleSeq;
        if(googleController)googleController.abort();
        googleController=window.AbortController?new AbortController():null;
        googleLastQuery=q;
        googleResults.setAttribute("aria-busy","true");
        showGoogleSearchNote(t("mapSearching"));
        return mapFetchJson(mapSearchUrl(q,state.selected,"en"),
          googleController?googleController.signal:null).then(function(rows){
            if(state.closed||state.googleWeb!==overlay||seq!==googleSeq)
              return false;
            var seen={},out=mapSavedBranchSuggestions(
              activeOrg(),branchRows,q);
            out.forEach(function(r){
              seen[r.label+"|"+r.point.lat+","+r.point.lng]=1;
            });
            (rows||[]).forEach(function(row){
              var point=mapValidPoint(row&&row.lat,row&&row.lon);
              if(!point||!mapSuggestionMatchesQuery(row,q))return;
              var parts=mapSuggestionParts(row);
              var label=parts.primary+
                (parts.secondary?", "+parts.secondary:"");
              var key=label+"|"+point.lat+","+point.lng;
              if(seen[key])return;seen[key]=1;
              out.push({point:point,
                address:mapStreetAddressOnly(label),label:label,
                primary:parts.primary,secondary:parts.secondary,
                source:"search"});
            });
            googleRows=out.slice(0,6);googleActive=-1;
            googleCache[cacheKey]=googleRows;
            if(googleRows.length)renderGoogleSuggestions();
            else showGoogleSearchNote(t("mapNoResults"));
            return !!googleRows.length;
          }).catch(function(e){
            if(state.closed||state.googleWeb!==overlay||seq!==googleSeq||
              (e&&e.name==="AbortError"))return false;
            var savedOnly=mapSavedBranchSuggestions(
              activeOrg(),branchRows,q);
            if(savedOnly.length){
              googleRows=savedOnly.slice(0,6);googleActive=-1;
              renderGoogleSuggestions();return true;
            }
            showGoogleSearchNote(t("mapSearchFailed"));
            return false;
          }).then(function(done){
            if(seq===googleSeq)googleResults.removeAttribute("aria-busy");
            return done;
          });
      }
      function reloadGoogle(){
        var text=googleInput.value.trim();
        if(!text){showGoogleMsg(t("mapPasteInvalid"));googleInput.focus();return false;}
        showGoogleMsg("");
        if(selectedGoogleSuggestion&&text===selectedGoogleSuggestion.label)
          frame.src=mapGoogleMapsEmbedUrl(
            selectedGoogleSuggestion.point,googleZoom);
        else
          frame.src=mapGoogleMapsSearchEmbedUrl(
            mapGoogleEmbedQuery(text,state.selected),googleZoom);
        return true;
      }
      applyModalDirection();
      overlay.addEventListener("click",function(e){
        if(!googleResults.hidden&&googleSearchWrap&&
          !googleSearchWrap.contains(e.target))
          closeGoogleSuggestions();
        if(e.target===overlay&&!usingAddress)closeGoogleWeb(true);
      });
      var closeBtn=overlay.querySelector(".branchMapGoogleClose");
      closeBtn.onclick=function(){if(!usingAddress)closeGoogleWeb(true);};
      overlay.querySelector(".branchMapGoogleSearch")
        .addEventListener("submit",function(e){
          e.preventDefault();applyModalDirection();
          if(googleActive>=0){chooseGoogleSuggestion(googleActive);return;}
          var q=normalizeMapSearchQuery(googleInput.value);
          if(googleRows.length&&googleLastQuery===q){
            chooseGoogleSuggestion(0);return;
          }
          if(!(selectedGoogleSuggestion&&
            googleInput.value.trim()===selectedGoogleSuggestion.label))
            selectedGoogleSuggestion=null;
          closeGoogleSuggestions();
          reloadGoogle();
        });
      googleInput.addEventListener("beforeinput",function(e){
        noteModalKeyboard(e.data,e.inputType);
      });
      ["compositionstart","compositionupdate","compositionend"].forEach(
        function(type){
          googleInput.addEventListener(type,function(e){
            noteModalKeyboard(e.data,"insertCompositionText");
          });
        });
      googleInput.addEventListener("keydown",function(e){
        if(e.key&&e.key.length===1)noteModalKeyboard(e.key,"insertText");
        if(e.key==="ArrowDown"||e.key==="ArrowUp"){
          if(googleResults.hidden||!googleRows.length)return;
          e.preventDefault();
          googleActive=e.key==="ArrowDown"?
            Math.min(googleRows.length-1,googleActive+1):
            Math.max(0,googleActive-1);
          renderGoogleSuggestions();
        }else if(e.key==="Enter"&&googleActive>=0){
          e.preventDefault();chooseGoogleSuggestion(googleActive);
        }else if(e.key==="Escape"&&!googleResults.hidden){
          e.preventDefault();e.stopPropagation();
          closeGoogleSuggestions();
        }
      });
      googleInput.addEventListener("input",function(e){
        noteModalKeyboard(e.data,e.inputType);
        selectedGoogleSuggestion=null;showGoogleMsg("");
        if(googleTimer)clearTimeout(googleTimer);
        if(e.inputType==="insertFromPaste"){
          googleSeq++;closeGoogleSuggestions();return;
        }
        var parsedInput=mapParseGooglePaste(googleInput.value,state.selected);
        if(parsedInput.type==="point"||parsedInput.type==="short"||
          /https?:\/\//i.test(googleInput.value)){
          googleSeq++;closeGoogleSuggestions();return;
        }
        if(normalizeMapSearchQuery(googleInput.value).length<3){
          googleSeq++;closeGoogleSuggestions();return;
        }
        googleTimer=setTimeout(function(){
          if(state.googleWeb===overlay&&!state.closed)
            runGoogleSuggestions(googleInput.value);
        },350);
      });
      googleInput.addEventListener("focus",function(){
        if(googleRows.length&&
          normalizeMapSearchQuery(googleInput.value).length>=3)
          renderGoogleSuggestions();
      });
      googleInput.addEventListener("paste",function(){
        /* Paste is not keyboard-language evidence and must not
           trigger suggestions for a link or coordinates. */
        selectedGoogleSuggestion=null;
        googleSeq++;closeGoogleSuggestions();
        applyModalDirection();
        setTimeout(function(){
          if(state.googleWeb===overlay&&googleInput.value.trim())
            reloadGoogle();
        },0);
      });
      useBtn.onclick=function(){
        if(usingAddress||state.closed)return;
        var text=googleInput.value.trim();
        if(!text){
          text=String(state.importedAddress||addressEl.value||"").trim();
          if(text)googleInput.value=text;
        }
        if(!text){
          state.touched=true;
          setPoint(state.selected,googleZoom,true);
          closeGoogleWeb(true);
          return;
        }
        usingAddress=true;
        useBtn.disabled=true;useBtn.setAttribute("aria-busy","true");
        showGoogleMsg(t("mapSearching"));
        if(selectedGoogleSuggestion&&
          googleInput.value.trim()===selectedGoogleSuggestion.label){
          var chosen=selectedGoogleSuggestion;
          Promise.resolve(acceptImportedPoint(
            chosen.point,chosen.address,chosen.label)).then(function(found){
              if(state.closed)return;
              if(found){
                setPoint(state.selected,Math.max(17,state.zoom),true);
                closeGoogleWeb(true);return;
              }
              usingAddress=false;
              useBtn.disabled=false;useBtn.setAttribute("aria-busy","false");
              showGoogleMsg(t("mapGoogleUseNotFound"));
            });
          return;
        }
        var saved=mapSavedBranchMatch(activeOrg(),branchRows,text);
        var usePromise=saved?Promise.resolve(
          acceptImportedPoint(saved.point,saved.address,saved.label)):
          importGooglePaste(text).then(function(found){
            if(found||state.closed)return found;
            var parsed=mapParseGooglePaste(text,state.selected);
            if(parsed.type!=="search"||!parsed.query)return false;
            var variants=[parsed.query+", Canada",
              parsed.query+", Ontario, Canada"];
            var variantIndex=0;
            function tryVariant(){
              if(state.closed||variantIndex>=variants.length)
                return Promise.resolve(false);
              return runImportedAddressSearch(variants[variantIndex++])
                .then(function(ok){return ok||tryVariant();});
            }
            return tryVariant();
          });
        usePromise.then(function(found){
          if(state.closed)return;
          if(found){
            setPoint(state.selected,
              Math.max(17,state.zoom),true);
            closeGoogleWeb(true);
            return;
          }
          usingAddress=false;
          useBtn.disabled=false;useBtn.setAttribute("aria-busy","false");
          showGoogleMsg(t("mapGoogleUseNotFound"));
          showMsg("");closeSuggestions();
          googleInput.focus();
        }).catch(function(){
          if(state.closed)return;
          usingAddress=false;
          useBtn.disabled=false;useBtn.setAttribute("aria-busy","false");
          showGoogleMsg(t("mapSearchFailed"));
        });
      };
      googleInput.focus();
    }
    googleBtn.onclick=openGoogleWeb;
    saveBtn.onclick=function(){
      if(state.closed)return;
      var point={lat:state.selected.lat,lng:state.selected.lng};
      latEl.value=point.lat.toFixed(6);
      lngEl.value=point.lng.toFixed(6);
      if(addressEl.value.trim()){cleanup();return;}
      if(state.importedAddress){
        addressEl.value=state.importedAddress;
        if(addressEl._setKeyboardDirection)
          addressEl._setKeyboardDirection("ltr");
        else{addressEl.dir="ltr";addressEl.style.textAlign="left";}
        cleanup();return;
      }
      saveBtn.disabled=true; busy(1);
      var url="https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=en"+"&lat="+encodeURIComponent(point.lat)+
        "&lon="+encodeURIComponent(point.lng);
      mapFetchJson(url).then(function(r){
        var reverseAddress=mapReverseStreetAddress(r);
        if(!addressEl.value.trim()&&reverseAddress){
          addressEl.value=reverseAddress;
          if(addressEl._setKeyboardDirection)
            addressEl._setKeyboardDirection("ltr");
          else{addressEl.dir="ltr";addressEl.style.textAlign="left";}
        }
        cleanup();
      }).catch(function(){
        cleanup();
        var note=document.createElement("p");
        note.className="msg err branchMapReverseMsg";
        note.setAttribute("role","status");
        note.textContent=t("mapReverseFailed");
        if(openBtn&&openBtn.parentNode)
          openBtn.parentNode.insertBefore(note,openBtn.nextSibling);
      }).then(function(){busy(-1);});
    };
    function setLocating(on){
      state.locating=!!on;
      currentBtn.disabled=!!on;
      currentBtn.setAttribute("aria-busy",on?"true":"false");
      currentBtn.classList.toggle("locating",!!on);
      currentBtn.setAttribute("aria-label",
        on?t("mapLocating"):t("mapCurrentLocation"));
      currentBtn.title=on?t("mapLocating"):t("mapCurrentLocation");
    }
    function requestCurrentLocation(fromButton){
      if(state.closed)return;
      if(fromButton&&state.locating)return;
      var seq=++state.locateSeq;
      if(fromButton){showMsg("");closeSuggestions();}
      setLocating(true); busy(1);
      function finish(){
        busy(-1);
        if(seq===state.locateSeq&&!state.closed)setLocating(false);
      }
      if(!navigator.geolocation){
        finish();
        if(!state.closed&&seq===state.locateSeq)
          showMsg(t("mapCurrentFailed"));
        return;
      }
      navigator.geolocation.getCurrentPosition(function(pos){
        finish();
        if(state.closed||seq!==state.locateSeq)return;
        if(!fromButton&&state.touched)return;
        var point={lat:pos&&pos.coords?pos.coords.latitude:NaN,
          lng:pos&&pos.coords?pos.coords.longitude:NaN};
        if(!isFinite(point.lat)||!isFinite(point.lng)||
          point.lat<-90||point.lat>90||point.lng<-180||point.lng>180){
          showMsg(t("mapCurrentFailed"));return;
        }
        state.touched=true; showMsg("");
        setPoint(point,mapCurrentLocationZoom(state.radiusM,point.lat),true);
        placeLabels.scheduleFetch();
      },function(){
        finish();
        if(!state.closed&&seq===state.locateSeq)
          showMsg(t("mapCurrentFailed"));
      },{enableHighAccuracy:true,timeout:10000,
        maximumAge:fromButton?0:60000});
    }
    currentBtn.onclick=function(){requestCurrentLocation(true);};
    mount();
    wrap.querySelector("h2").focus();
    if(!restoredPoint)requestCurrentLocation(false);
  }

  function openSharedMapView(options,openBtn){
    if(branchMapPicker||!options)return;
    var branch=options;
    var lat=Number(branch.lat),lng=Number(branch.lng);
    if(!isFinite(lat)||!isFinite(lng)||lat<-90||lat>90||
      lng<-180||lng>180)return;
    var radiusValue=Number(branch.radius_m!=null?branch.radius_m:branch.radiusM);
    var state={center:{lat:lat,lng:lng},selected:{lat:lat,lng:lng},
      zoom:16,closed:false,map:null,nativeMap:null,busy:0,
      radiusM:isFinite(radiusValue)&&radiusValue>0?radiusValue:0};
    var wrap=document.createElement("div");
    wrap.className="branchMapBackdrop";
    wrap.innerHTML='<div class="branchMapBox" role="dialog" aria-modal="true" aria-label="'+
      esc(t("showOnMap"))+'">'+
      '<div class="branchMapHead"><h2 tabindex="-1">'+esc(branch.title||branch.name||"")+'</h2>'+
      '<button type="button" class="branchMapClose" aria-label="'+
      esc(t("mapClose"))+'">×</button></div>'+
      (branch.address?'<p class="branchMapViewAddress" dir="ltr">'+
        esc(branch.address)+'</p>':"")+
      '<div class="branchMapWrap"><div class="branchMapCanvas"></div>'+
      '<div class="branchMapRadiusCircle" aria-hidden="true"'+
      (state.radiusM>0?'':' hidden')+'></div>'+
      '<div class="branchMapPlaceLabels" aria-hidden="true"></div>'+
      '<div class="branchMapPin" aria-hidden="true"><span></span></div>'+
      '<div class="branchMapExactPoint" aria-hidden="true"></div>'+
      '<div class="branchMapZoom"><button type="button" data-map-zoom="1" aria-label="+">+</button>'+
      '<button type="button" data-map-zoom="-1" aria-label="−">−</button></div></div>'+
      '<p class="branchMapHint">'+esc(t("branchMapViewHint"))+'</p>'+
      '<p class="branchMapCoords" dir="ltr">'+lat.toFixed(6)+", "+
      lng.toFixed(6)+'</p>'+
      '<p class="branchMapRadius" role="status"></p>'+
      '<p class="branchMapMsg" role="status" hidden></p>'+
      '<p class="branchMapCredit">© OpenStreetMap contributors</p>'+
      '<div class="branchMapActions branchMapViewActions">'+
      '<button type="button" class="bigBtn teal branchMapCancel">'+
      esc(t("mapClose"))+'</button></div></div>';
    document.body.appendChild(wrap);
    document.body.classList.add("branchMapOpen");
    branchMapPicker=state;
    var canvas=wrap.querySelector(".branchMapCanvas");
    var mapWrap=wrap.querySelector(".branchMapWrap");
    var pin=wrap.querySelector(".branchMapPin");
    var exactPoint=wrap.querySelector(".branchMapExactPoint");
    var radiusCircle=wrap.querySelector(".branchMapRadiusCircle");
    var radiusLabel=wrap.querySelector(".branchMapRadius");
    var message=wrap.querySelector(".branchMapMsg");
    var labels=createMapPlaceLabelOverlay(
      wrap.querySelector(".branchMapPlaceLabels"),
      function(){return state;});
    labels.setOwn(mapOwnBranchLabels(activeOrg(),branchRows));
    function busy(delta){
      state.busy=Math.max(0,state.busy+delta);
      setMapPickerBusy(state.busy>0&&!state.closed);
    }
    function formatMapRadius(){
      try{return new Intl.NumberFormat(lang(),
        {maximumFractionDigits:2}).format(state.radiusM);}
      catch(e){return String(state.radiusM);}
    }
    radiusLabel.textContent=state.radiusM>0?
      t("mapRadius").replace("{radius}",formatMapRadius()):
      t("mapRadiusInvalid");
    radiusLabel.classList.toggle("invalid",!(state.radiusM>0));
    function positionBranch(){
      var px=null;
      try{
        if(state.nativeMap&&state.nativeMap.project)
          px=state.nativeMap.project([lng,lat]);
      }catch(e){}
      if(!px)px=mapPixelFromPoint(state.center,state.selected,
        state.zoom,mapWrap.clientWidth||390,mapWrap.clientHeight||420);
      pin.style.left=px.x+"px";pin.style.top=px.y+"px";
      exactPoint.style.left=px.x+"px";exactPoint.style.top=px.y+"px";
      if(state.radiusM>0){
        var diameter=Math.min(6000,mapRadiusDiameterPx(
          state.radiusM,lat,state.zoom));
        radiusCircle.hidden=false;
        radiusCircle.style.width=diameter+"px";
        radiusCircle.style.height=diameter+"px";
        radiusCircle.style.left=px.x+"px";
        radiusCircle.style.top=px.y+"px";
      }else radiusCircle.hidden=true;
      labels.render();
    }
    var releaseHistory=registerMapModalHistory(function(fromPop){
      cleanup(fromPop);});
    function cleanup(fromPop){
      if(state.closed)return;
      /* No closeGoogleWeb here: that helper lives inside the
         branch picker only. Calling it from this shared view
         threw before the modal was removed, so X, Close,
         backdrop and Escape all appeared dead. */
      state.closed=true;
      try{labels.destroy();}catch(e){}
      try{if(state.map&&state.map.destroy)state.map.destroy();}catch(e){}
      state.map=null;state.nativeMap=null;
      document.removeEventListener("keydown",onKey,true);
      window.removeEventListener("resize",positionBranch);
      if(wrap.parentNode)wrap.parentNode.removeChild(wrap);
      document.body.classList.remove("branchMapOpen");
      branchMapPicker=null;setMapPickerBusy(false);
      releaseHistory(fromPop===true);
      if(openBtn)try{openBtn.focus();}catch(e){}
    }
    function onKey(e){
      if(e.key==="Escape"){e.preventDefault();cleanup();}
    }
    document.addEventListener("keydown",onKey,true);
    window.addEventListener("resize",positionBranch);
    wrap.addEventListener("click",function(e){
      if(e.target===wrap)cleanup();});
    wrap.querySelector(".branchMapClose").onclick=function(){cleanup(false);};
    wrap.querySelector(".branchMapCancel").onclick=function(){cleanup(false);};
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-map-zoom]"),
      function(btn){btn.onclick=function(){
        var next=Math.max(3,Math.min(19,state.zoom+
          parseInt(btn.getAttribute("data-map-zoom"),10)));
        if(state.nativeMap&&state.nativeMap.easeTo)
          state.nativeMap.easeTo({center:[state.center.lng,
            state.center.lat],zoom:next,duration:250});
        else{state.zoom=next;positionBranch();}
      };});
    positionBranch();busy(1);
    loadMapRuntime().then(function(){
      if(state.closed)return;
      state.map=MapHelpers.mountMap(canvas,{
        places:[{label:branch.title||branch.name||"",lat:lat,lng:lng}],
        center:state.center,zoom:state.zoom,baseStyle:"light",
        marker:function(){return '<div class="branchMapNativePin"></div>';},
        onMapReady:function(map){
          if(state.closed)return;
          state.nativeMap=map;
          if(map.dragRotate)map.dragRotate.disable();
          if(map.touchZoomRotate&&map.touchZoomRotate.disableRotation)
            map.touchZoomRotate.disableRotation();
          enhanceMapPoiLayers(map);
          if(map.on)map.on("styledata",function(){
            enhanceMapPoiLayers(map);});
          function sync(){
            if(state.closed)return;
            var c=map.getCenter();
            state.center={lat:c.lat,lng:c.lng};
            state.zoom=map.getZoom();
            positionBranch();
          }
          map.on("move",sync);map.on("zoom",sync);
          map.on("moveend",function(){sync();labels.scheduleFetch();});
          sync();labels.scheduleFetch();
        }
      },function(){
        if(!state.closed){
          message.textContent=t("mapFailed");message.hidden=false;
        }
      });
      requestAnimationFrame(positionBranch);
    }).catch(function(){
      if(!state.closed){
        message.textContent=t("mapFailed");message.hidden=false;
      }
    }).then(function(){busy(-1);});
    wrap.querySelector("h2").focus();
  }
  function openBranchMapView(branch,openBtn){
    openSharedMapView(branch,openBtn);
  }
  function branchesPanelHtml(o){
    /* Davoud Dec 23: افزودن بخش inside بخش‌ها fold only; its
       heading must not make a sibling fold visible while closed. */
    var branchPage=listPage("branches",branchRows,editingBranch&&editingBranch.id); var list=branchPage.rows.length?branchPage.rows.map(function(b){
      return '<div class="branchRow" data-branch-row="'+esc(b.id)+'"><div class="branchInfo"><strong>'+esc(b.name)+'</strong> <span class="chip">'+esc(branchKindLabel(b))+'</span><div class="small"><span dir="ltr" style="text-align:left">'+esc(b.address||"")+'</span>'+(b.lat!=null&&b.lng!=null?' '+esc(b.lat)+', '+esc(b.lng):'')+' · '+esc(b.radius_m||50)+' m · '+esc(WGInvite.languageLabel(lang(),branchLanguageFor(b,o)||defaultInviteLang(o),typeof WGLangNames!=="undefined"?WGLangNames:null))+'</div><div class="small">'+esc(t("payPeriodTitle"))+': '+esc(payPeriodSummary(branchPayPeriodRaw(b)||orgPayPeriod(o)))+' ('+esc(t(branchPayPeriodRaw(b)?"payPeriodCustom":"payPeriodInherited"))+')</div></div>'+
      '<span class="branchActions"><button class="smallBtn branchShowMap" type="button" data-show-branch-map="'+esc(b.id)+'">'+t("showOnMap")+'</button>'+
      (canWriteBranchRow(b)?'<button class="smallBtn" type="button" data-edit-branch="'+esc(b.id)+'">'+t("editBranch")+'</button><button class="smallBtn danger" type="button" data-delete-branch="'+esc(b.id)+'">'+t("deleteBranch")+'</button>':'')+
      '</span><p class="msg err branchMapNoCoords" data-branch-map-msg="'+esc(b.id)+'" role="status" hidden></p></div>';
    }).join("")+branchPage.moreHtml:'<p class="small">'+t("noBranches")+'</p>';
    var e=editingBranch||{};
    var kindOptions=[{value:"branch",label:t("branch")},{value:"storage",label:t("storage")},{value:"custom",label:t("otherType")}];
    var kindSel=(e.kind==="branch"||e.kind==="storage")?e.kind:(e.kind?"custom":"branch");
    var branchNameKey=editingBranch?String(editingBranch.id):"new";
    if(branchNameKeyboardKey!==branchNameKey){
      branchNameKeyboardKey=branchNameKey;
      branchNameKeyboardDirection=mapTextDirection(e.name||"",lang());
    }
    var formBody=(canManageBranches()&&(!editingBranch||canWriteBranchRow(editingBranch)))?'<p class="small">'+t("branchOwnerOnly")+'</p>'+
      '<label class="f">'+t("branchName")+'</label><input id="branchName" name="branch-name" autocomplete="off" dir="'+branchNameKeyboardDirection+'" style="text-align:'+(branchNameKeyboardDirection==="rtl"?"right":"left")+'" value="'+esc(e.name||"")+'">'+
      '<label class="f">'+t("branchType")+'</label>'+choiceHtml("branchKind",kindOptions,kindSel,null,t("branchType"))+
      '<div id="branchCustomWrap"'+(kindSel==="custom"?'':' hidden')+'><label class="f" for="branchCustomKind">'+t("customType")+'</label><input id="branchCustomKind" name="branch-type" autocomplete="off" maxlength="60" value="'+esc(kindSel==="custom"?e.kind:"")+'"></div>'+
      '<label class="f">'+t("address")+'</label><input id="branchAddress" name="branch-address" autocomplete="off" value="'+esc(e.address||"")+'">'+
      '<label class="f">'+t("latitude")+'</label><div class="coordWrap"><input id="branchLat" name="latitude" autocomplete="off" type="text" inputmode="text" dir="ltr" pattern="-?[0-9]*[.]?[0-9]*" value="'+esc(e.lat==null?"":e.lat)+'"></div>'+
      '<label class="f">'+t("longitude")+'</label><div class="coordWrap"><input id="branchLng" name="longitude" autocomplete="off" type="text" inputmode="text" dir="ltr" pattern="-?[0-9]*[.]?[0-9]*" value="'+esc(e.lng==null?"":e.lng)+'"></div>'+
      '<button class="bigBtn light" id="branchMapPick" type="button">'+t("chooseOnMap")+'</button>'+
      '<label class="f">'+t("branchLanguage")+'</label><p class="small langHelp">'+t("branchLanguageNote")+'</p>'+hybridChoiceHtml("branchDefaultLanguage",[{value:"",label:t("branchLanguageInherited")+" ("+WGInvite.languageLabel(lang(),orgLanguage(o)||defaultInviteLang(o),typeof WGLangNames!=="undefined"?WGLangNames:null)+")",primary:t("branchLanguageInherited"),meta:(orgLanguage(o)||defaultInviteLang(o)).toUpperCase()}].concat(inviteLangOptions()),e.default_language||"",t("branchLanguage"))+
      '<label class="f">'+t("radius")+'</label><input id="branchRadius" name="radius" autocomplete="off" type="number" min="1" step="1" value="'+esc(e.radius_m||50)+'" dir="ltr">'+
      '<button class="bigBtn teal" id="branchSave" type="button">'+(editingBranch?t("updateBranch"):t("saveBranch"))+'</button>'+
      (editingBranch?'<button class="bigBtn light" id="branchCancelEdit" type="button">'+t("cancelEdit")+'</button>':''):'';
    if(editingBranch)memberFoldOpen.addBranchFold=true;
    var form=formBody?memberNestedFold("addBranchFold",editingBranch?t("editBranch"):t("addBranch"),formBody,true):'';
    return '<section class="card" id="branchesCard"><h2>'+t("branches")+'</h2>'+list+form+'</section>';
  }
  function orgPanelsHtml(){
    normalizeOrgTab();
    if(orgTab==="user") return userPanelHtml();
    var o=activeOrg();
    if(orgTab==="orgs") return organizationsHtml();
    if(orgTab==="clock"&&o&&canClock()) return clockHtml(o);
    if(orgTab==="report"&&o&&canClock()) return reportHtml(o);
    if(orgTab==="definitions"&&o&&canSeeDefinitionsTab())
      return (canManageBranches()?branchesPanelHtml(o):"")+payPeriodSettingsHtml(o)+specialCommissionHtml(o)+accessHtml(o);
    if(orgTab==="definitions"){orgTab=bottomTabs()[0][0];return orgPanelsHtml();}
    if(orgTab==="settings"){
      /* Davoud Dec 23: تنظیمات تم ظاهری و دکمه حالت برنامه‌نویس است؛
         برگشت به تنظیمات اولیه موقتا برداشته شد. دکمه حالت برنامه‌نویس
         برای همه کاربران و مدیر برنامه دیده می‌شود. */
      return appearanceHtml()+
        (o&&canManageOrg()
          ? '<section class="card" id="inviteTemplateSettings">'+
            inviteMessageHtml(o)+'</section>' : '')+
        developerCardHtml();
    }
    if(!o) return "";
    if(isOrgBlocked(o) && !(spaces&&spaces.owner))
      return '<section class="card blockedOrg" id="blockedOrgCard"><h2>'+esc(o.name)+' · '+t("blockedOrg")+'</h2><p>'+t("orgBlockedMsg")+'</p></section>';
    var manage=canManageOrg(); var inviteManage=canInvite();
    var meId=(WGSupa.user()||{}).id;
    /* Pending list is scoped to invitations the signed-in user created:
       the program manager does not see the org manager's invitees (e.g.
       Elina, invited by the second account), and vice versa. */
    var meEmail=String((WGSupa.user()||{}).email||"").toLowerCase();
    var mineInvite=function(i){return (!!meId&&i.invited_by===meId)||(!!meEmail&&String(i.invited_by_email||"").toLowerCase()===meEmail);};
    var inviteDraftNow=ensureInviteDraft(o); var drafts=inviteRows.filter(function(i){return i.status==="draft"&&mineInvite(i)&&(!isProgramManager()||i.role==="manager");});
    var draftPage=listPage("draftInvites",drafts,inviteDraftNow.draftId); var draftList=draftPage.rows.length?draftPage.rows.map(function(i){
      var langLabel=WGInvite.languageLabel(lang(),i.language||defaultInviteLang(o),typeof WGLangNames!=="undefined"?WGLangNames:null);
      return '<div class="branchRow"><div><strong>'+esc(i.invitee_name||i.email)+'</strong> <span class="chip">'+t("draftInvites")+'</span>'+
      '<div class="small">'+esc(i.email)+' · '+esc(roleLabelFor(o,i.role))+' · '+esc(o.name)+' · '+esc(langLabel)+'</div></div>'+
      '<span><button class="smallBtn" type="button" data-edit-draft="'+esc(i.id)+'">'+t("editDraft")+'</button> '+
      '<button class="smallBtn danger" type="button" data-cancel-draft="'+esc(i.id)+'">'+t("cancelDraft")+'</button></span></div>';
    }).join("")+draftPage.moreHtml:'<p class="small">'+t("noDraftInvites")+'</p>';
    var pending=inviteRows.filter(function(i){return i.status==="pending"&&mineInvite(i)&&(!isProgramManager()||i.role==="manager")&&!existingMemberSameRole(orgById(i.org_id)||o,i.email,i.role,i.branch_ids||null);});
    var pendingPage=listPage("pendingInvites",pending,inviteDraftNow.pendingEditId); var invList=pendingPage.rows.length?pendingPage.rows.map(function(i){var canSend=inviteManage;return '<div class="branchRow"><div><strong>'+esc(i.invitee_name||i.email)+'</strong><div class="small">'+esc(i.email)+' · '+esc(roleLabelFor(o,i.role))+(isProgramManager()?'':' · '+esc(branchNamesOf(memberBranchIds(i))))+'</div></div><span><button class="smallBtn" type="button" data-edit-pending="'+esc(i.id)+'">'+t("editPending")+'</button> '+(canSend?'<button class="smallBtn" type="button" data-send-pending="'+esc(i.id)+'">'+t("sendInvitationBtn")+'</button> ':'')+'<button class="smallBtn danger" type="button" data-cancel-invite="'+esc(i.id)+'">'+t("cancelInvite")+'</button></span></div>';}).join("")+pendingPage.moreHtml:'<p class="small">'+t("noPending")+'</p>';
    var d=ensureInviteDraft(o);
    var inviteForm=inviteManage?'<section class="card" id="inviteFormSection"><h2>'+t("sendInvite")+'</h2>'+((spaces&&spaces.owner)?'<p class="small">'+t("transferNote")+'</p>':'')+(d.draftId?'<p class="small"><strong>'+t("draftInvites")+'</strong> · '+t("draftInviteNote")+'</p>':'')+(d.pendingEditId?'<p class="small"><strong>'+t("pendingInvites")+'</strong> · '+t(d.pendingSendMode?"pendingSentNote":"pendingEditNote")+'</p>':'')+
      '<label class="f" for="inviteName">'+t("inviteName")+'</label><input id="inviteName" name="invite-name" autocomplete="off" value="'+esc(d.name)+'">'+
      '<label class="f" for="inviteEmail">'+t("inviteEmail")+'</label><input id="inviteEmail" name="invite-email" type="email" inputmode="email" autocomplete="off" value="'+esc(d.email)+'">'+
      ((d.draftId||d.pendingEditId)?'<label class="f">'+t("orgName")+'</label>'+choiceHtml("inviteOrg",dedupeOrgs(spaces.orgs||[]).map(function(x){return {value:x.id,label:x.name,meta:x.currency||""};}),d.orgChoiceId||o.id,null,t("orgName")):'')+
      '<label class="f">'+t("inviteRole")+'</label>'+roleChoice(d.role,orgById(d.orgChoiceId)||o)+
      (isProgramManager()?'':'<label class="f">'+t("inviteBranch")+'</label>'+branchChoice())+
      '<label class="f">'+t("templateLang")+'</label><p class="small langHelp">'+t("inviteLangDefaultNote")+'</p>'+hybridChoiceHtml("inviteSendLang",inviteLangOptions(),d.lang,t("templateLang"))+
      ((d.pendingEditId&&!d.pendingSendMode)?'':(function(){var st=inviteEmailTickState(d);return '<label class="checkRow"><input type="checkbox" id="inviteEmailTick"'+(st.checked?" checked":"")+(st.disabled?" disabled":"")+'><span>'+t("inviteEmailTick")+'</span></label><p class="small" id="inviteEmailTickNote">'+t(st.member?"inviteEmailTickMember":"inviteEmailTickNew")+'</p>';})())+
      '<label class="f">'+t("preview")+'</label><div id="inviteSendPreview" class="previewBox" dir="auto">'+esc(invitePreviewText(o))+'</div>'+
      '<button class="bigBtn teal" id="inviteSend" type="button">'+t((d.pendingEditId&&!d.pendingSendMode)?"saveInviteEdit":d.draftId?"sendDraft":"sendInvite")+'</button>'+
      (d.draftId?'<button class="bigBtn light" id="inviteDraftCancel" type="button">'+t("cancelDraft")+'</button>':'')+(d.pendingEditId?'<button class="bigBtn light" id="invitePendingEditCancel" type="button">'+t("cancelEdit")+'</button>':'')+
      (manage?'<p class="small">'+t("templateInSettings")+'</p>'+
      '<button class="bigBtn light" id="openTemplateSettings" type="button">'+t("editTemplateSettings")+'</button>':'')+
      '<h2>'+t("draftInvites")+'</h2><p class="small">'+t("draftInviteNote")+'</p>'+draftList+
      '<h2>'+t("pendingInvites")+'</h2><p class="small">'+t("pendingSentNote")+'</p>'+invList+'</section>':'';
    return inviteManage?inviteForm:"";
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
    markPwMismatch("resetPass","resetPass2","resetPwMismatch");
    if(up){
      var strong=updatePwChecklist("supaPass","supaPwRules");
      var p2=document.getElementById("supaPass2");
      up.disabled=!(strong && p2 && document.getElementById("supaPass").value===p2.value);
    }
    var resetBtn=document.getElementById("supaResetSave");
    if(resetBtn){
      var resetOk=updatePwChecklist("resetPass","resetPwRules");
      var rp=document.getElementById("resetPass"), rp2=document.getElementById("resetPass2");
      /* A previous password may no longer pass today's checklist;
         allow submitting it so the server can verify it is current.
         A different weak password is still rejected below. */
      resetBtn.disabled=resetBusy || !(rp && rp2 && rp.value && rp.value===rp2.value);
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
    var ids={invites:["inviteFormSection","inviteMembersCard","myInvitesCard"],
      orgs:["organizationsCard"],branches:["branchesCard"],
      access:["accessSettings"],
      settings:["appearanceCard"],
      backup:["backupCard"],user:["userCard"]};
    var list=(typeof orgTab!=="undefined"&&ids[orgTab])||[];
    for(var i=0;i<list.length;i++){var el=document.getElementById(list[i]);if(el)return el;}
    return document.getElementById("authForm")||
      host.querySelector("section.card")||host;
  }
  function placeMessage(scroll){
    if(msg)actionFeedback=null;
    if(!msg){insertActionFeedback();return;}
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
    openFoldAncestors(el);
    if(scroll&&el.getBoundingClientRect){
      var r=el.getBoundingClientRect(),vh=window.innerHeight||600;
      if((r.top<70||r.bottom>vh-90)&&el.scrollIntoView)
        el.scrollIntoView({block:"center",behavior:"smooth"});
    }
  }

  /* ورژن 3.65: every section heading folds and every fold starts
     closed. Only a form the user just chose to edit (or the clock
     photo preview) opens itself; messages and field errors open
     their own fold. Open state survives rerenders. */
  var sectionFoldOpen=(updateRestore&&updateRestore.sectionFoldOpen)||{};
  var memberFoldOpen=(updateRestore&&updateRestore.memberFoldOpen)||{};
  function captureFoldState(){
    if(!host||!host.querySelectorAll)return;
    Array.prototype.forEach.call(host.querySelectorAll("details.memberOuterFold,details.memberNestedFold"),function(el){
      if(el.id)memberFoldOpen[el.id]=!!el.open;
    });
    Array.prototype.forEach.call(host.querySelectorAll("details.sectionFold[data-section-fold]"),function(el){
      sectionFoldOpen[el.getAttribute("data-section-fold")]=!!el.open;
    });
    var el;
    if((el=document.getElementById("reportClockDetails")))reportClockOpen=!!el.open;
    if((el=document.getElementById("reportSalesDetails")))reportSalesOpen=!!el.open;
    if((el=document.getElementById("deductionDetails")))reportDeductionsOpen=!!el.open;
    if((el=document.getElementById("additionDetails")))reportAdditionsOpen=!!el.open;
  }
  function foldTitle(h){
    var first=h.querySelector?h.querySelector("span"):null;
    return String((first&&h.classList.contains("reportHeading")?first.textContent:h.textContent)||"")
      .replace(/\s+/g," ").trim();
  }
  function foldDefaultOpen(card,ordinal,h){
    var id=card?(card.id||""):"";
    if(h.closest&&h.closest("#clockPhotoPreview"))return true;
    if(id==="saleCard")return !!editingSaleId;
    if(id==="manualClockCard")return !!editingManualClockId;
    if(id==="deductionCard"||id==="additionCard")return !!editingPayItemId;
    if(id==="organizationsCard"&&ordinal>0)return !!editingOrgId;
    if(id==="branchesCard"&&ordinal>0)return !!editingBranch;
    if(id==="accessSettings"&&ordinal>0)
      return !!(typeof editingFinancialId!=="undefined"&&editingFinancialId&&
        foldTitle(h)===t("financialSettingsTitle"));
    return false;
  }
  function applyCollapsibleSections(){
    if(!host||!host.querySelectorAll)return;
    var headings=Array.prototype.slice.call(
      host.querySelectorAll("section.card h2,section.card h3,div.card h2,div.card h3,section.hero h2"));
    var counts={};
    var items=headings.map(function(h){
      var card=h.closest?h.closest("section.card,div.card,section.hero"):null;
      var cardKey=card?(card.id||card.className):"page";
      var ordinal=counts[cardKey]||0; counts[cardKey]=ordinal+1;
      var parent=h.parentNode;
      var key=(parent&&parent.id&&parent!==card)
        ?parent.id+":"+foldTitle(h)
        :cardKey+":"+ordinal+":"+h.tagName;
      return {h:h,card:card,ordinal:ordinal,key:key};
    });
    items.reverse().forEach(function(item){
      if(item.h.getAttribute&&item.h.getAttribute("data-no-fold"))return;
      if(item.card&&item.card.getAttribute&&item.card.getAttribute("data-no-fold"))return;
      var h=item.h,parent=h.parentNode;
      if(!parent||(h.closest&&h.closest("summary")))return;
      if(parent.classList&&parent.classList.contains("sectionFold"))return;
      if(h.closest&&h.closest(".memberOuterFold,.memberNestedFold"))return;
      var details=document.createElement("details");
      details.className="sectionFold";
      details.setAttribute("data-section-fold",item.key);
      var forced=foldDefaultOpen(item.card,item.ordinal,h)&&
        (item.card&&["saleCard","manualClockCard","deductionCard","additionCard"].indexOf(item.card.id)>=0||
         h.closest&&h.closest("#clockPhotoPreview")||
         item.card&&item.card.id==="organizationsCard"&&item.ordinal>0||
         item.card&&item.card.id==="branchesCard"&&item.ordinal>0);
      details.open=forced||(item.key in sectionFoldOpen
        ?!!sectionFoldOpen[item.key]
        :foldDefaultOpen(item.card,item.ordinal,h));
      var summary=document.createElement("summary");
      parent.insertBefore(details,h);
      summary.appendChild(h);
      details.appendChild(summary);
      var node=details.nextSibling;
      while(node){
        var next=node.nextSibling;
        if(node.nodeType===1&&/^H[23]$/.test(node.tagName))break;
        if(node.nodeType===1&&node.tagName==="DETAILS"&&node.classList&&
           (node.classList.contains("sectionFold")||
            node.classList.contains("reportFold")))break;
        if(node.nodeType===1&&node.tagName==="SECTION")break;
        details.appendChild(node);
        node=next;
      }
      details.ontoggle=function(){
        sectionFoldOpen[item.key]=details.open;
      };
    });
    unwrapSingleNestedFolds();
    flattenDoubleCards();
  }

  /* Davoud Dec 23 general drawer rule: every drawer has the same
     style; if inside a nest there is only one other nest, that
     inner one is not a drawer/card at all, its content shows
     directly, no drawer, card or title layer. */
  /* Davoud Dec 23: چرا کادر در کادر است — audit every card.
     A card whose direct children are only folds (بخش‌ها,
     اعضای مجموعه, دسترسی‌ها, تنظیمات, دعوت‌ها, کاربر...)
     is just a wrapper: flatten it so the fold is the single
     card. A card mixing plain content with folds keeps its
     own card and its inner folds go flat. No box in box. */
  function flattenDoubleCards(){
    if(!host||!host.querySelectorAll)return;
    Array.prototype.forEach.call(
      host.querySelectorAll("section.card,div.card,section.hero"),
      function(card){
        var kids=Array.prototype.slice.call(card.childNodes)
          .filter(function(n){return n.nodeType===1;});
        var folds=kids.filter(function(n){
          return n.tagName==="DETAILS"&&n.classList&&
            (n.classList.contains("sectionFold")||
             n.classList.contains("reportFold")||
             n.classList.contains("memberOuterFold")||
             n.classList.contains("memberNestedFold"));});
        if(!folds.length)return;
        card.classList.add(folds.length===kids.length?
          "foldWrapCard":"cardWithFolds");
      });
  }
  function unwrapSingleNestedFolds(){
    if(!host||!host.querySelectorAll)return;
    var changed=true,guard=0;
    while(changed&&guard++<20){
      changed=false;
      var folds=Array.prototype.slice.call(
        host.querySelectorAll("details")).reverse();
      for(var i=0;i<folds.length;i++){
        var parent=folds[i];
        if(!parent.parentNode)continue;
        var kids=Array.prototype.slice.call(parent.childNodes)
          .filter(function(n){
            return n.nodeType===1&&n.tagName!=="SUMMARY"||
              (n.nodeType===3&&/\S/.test(n.textContent));});
        if(kids.length!==1)continue;
        var inner=kids[0];
        /* sole wrapper card holding one fold counts as that fold */
        if(inner.nodeType===1&&inner.tagName!=="DETAILS"&&
           inner.classList&&inner.classList.contains("card")){
          var innerKids=Array.prototype.slice.call(inner.childNodes)
            .filter(function(n){return n.nodeType===1;});
          if(innerKids.length===1&&innerKids[0].tagName==="DETAILS")
            inner=innerKids[0];
        }
        if(!inner||inner.tagName!=="DETAILS")continue;
        var wrap=inner.parentNode;
        var summary=null;
        Array.prototype.forEach.call(inner.childNodes,function(n){
          if(n.nodeType===1&&n.tagName==="SUMMARY")summary=n;});
        /* no title layer either: content directly. */
        while(inner.firstChild){
          var node=inner.firstChild;
          if(node===summary){inner.removeChild(node);continue;}
          wrap.insertBefore(node,inner);
        }
        wrap.removeChild(inner);
        if(wrap!==parent&&wrap.parentNode&&
           !/\S/.test(wrap.textContent||"")&&
           !wrap.querySelector("input,select,textarea,button"))
          wrap.parentNode.removeChild(wrap);
        changed=true;
      }
    }
  }
  function openFoldAncestors(el){
    var node=el;
    while(node&&node!==host){
      if(node.tagName==="DETAILS")node.open=true;
      node=node.parentNode;
    }
  }
  /* Davoud Dec 23: tapping ویرایش opens the edit box AND moves
     the page to it («باید انتقال پیدا کنه اون کادر ویرایش») —
     every edit button, not only sale/manual/pay-item. The box is
     focused (no keyboard pop) and scrolled below the sticky
     header so its top is visible. */
  function scrollToEditBox(el){
    if(!el)return;
    openFoldAncestors(el);
    if(el.tagName==="DETAILS")el.open=true;
    try{el.setAttribute("tabindex","-1");}catch(e){}
    var go=function(){
      var head=document.querySelector("header");
      var off=(head?head.getBoundingClientRect().height:0)+8;
      var y=el.getBoundingClientRect().top+(window.pageYOffset||0)-off;
      try{window.scrollTo({top:Math.max(0,y),behavior:"smooth"});}
      catch(e){window.scrollTo(0,Math.max(0,y));}
      if(el.focus)try{el.focus({preventScroll:true});}catch(e){}
    };
    if(window.requestAnimationFrame)requestAnimationFrame(go);else go();
    setTimeout(go,140);
  }
  function scrollToEditSelector(sel){
    scrollToEditBox(document.querySelector(sel));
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
      openFoldAncestors(f);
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
    /* 5.56: one tab's render error must never kill the page/nav;
       keep the previous DOM (delegated bottom nav still switches)
       and log the real error for DEV. */
    try { renderInner(); }
    catch (e) { if (window.console) console.error("render", orgTab, e); }
  }
  function renderInner() {
    /* Show the one wallet before rebuilding the page, so a slow
       first load is never a blank body with no loading sign. */
    syncGlobalLoading();
    captureFoldState();
    loadUserPrefs();
    applySectionAccent();
    saveKeep();
    var u = WGSupa.user();
    var signupForm = canRegister() && !inviteLogin;
    var recoveryForm = passwordRecovery && !!u;
    var forgotForm = forgotPassword && !u && !recoveryForm;
    var authTitle = recoveryForm || forgotForm ? "resetPasswordTitle" :
      (signupForm ? "signUp" : "signInTitle");
    syncHeaderUser(u);
    syncHeaderSpaces(u);
    host.innerHTML = ((u && !recoveryForm) ? "" : publicHtml()) +
      ((u && !recoveryForm) ? "" : '<section class="card" id="authSection" data-no-fold="1"><h2>' + t(authTitle) + "</h2>") +
      ((u && !recoveryForm) || statusKey === "checking" ? "" : '<p class="small">' + esc(status) + "</p>") +
      ((u && !recoveryForm) ? ""
         : recoveryForm ?
           '<p class="small">' + t("recoveryNote") + "</p>" +
           '<form id="authForm" autocomplete="on" novalidate onsubmit="return false">' +
           '<label class="f" for="supaEmail">' + t("email") + '</label><input id="supaEmail" name="username" type="email" inputmode="email" autocomplete="username" readonly aria-readonly="true" class="lockedEmail" value="' + esc(u.email || keep.email) + '">' +
           passwordField("resetPass", "newPassword", "new-password") +
           passwordField("resetPass2", "confirmNewPassword", "new-password") +
           pwMismatchHtml("resetPwMismatch") + pwChecklistHtml("resetPwRules") +
           '<button class="bigBtn teal" id="supaResetSave" type="button">' + t("saveNewPassword") + "</button></form>"
         : forgotForm ?
           '<p class="small">' + t("resetPasswordNote") + "</p>" +
           '<form id="authForm" autocomplete="on" novalidate onsubmit="return false">' +
           '<label class="f" for="supaEmail">' + t("email") + '</label><input id="supaEmail" name="username" type="email" inputmode="email" autocomplete="username" value="' + esc(keep.email) + '">' +
           '<button class="bigBtn teal" id="supaResetSend" type="button"' + (resetBusy ? ' disabled aria-busy="true"' : "") + ">" + t("sendResetLink") + "</button>" +
           '<button class="bigBtn" id="supaForgotBack" type="button">' + t("backToSignIn") + "</button></form>"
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
                       : '<button class="bigBtn" id="supaForgot" type="button">' + t("forgotPassword") + "</button>" +
                         (canRegister() ? '<button class="bigBtn" id="supaBackRegister" type="button">' + t("backToRegister") + "</button>" : "")) +
           "</form>") +
      ((u && !recoveryForm) ? "" : "</section>") + ((u && !recoveryForm) ? spacesHtml() : "");
    applyCollapsibleSections();
    syncGlobalLoading();
    bind();
    restoreUpdateState();
    if(orgSwitchFields){ var osf=orgSwitchFields; orgSwitchFields=null;
      applyFieldValues(osf,{}); syncInviteDraftFromDom(); }
    if(entryFocusPending){
      var entryBtn=document.querySelector('[data-org-tab="'+orgTab+'"]');
      if(entryBtn){ entryFocusPending=false;
        try{ entryBtn.focus({preventScroll:true}); }catch(e){ entryBtn.focus(); } }
    }
    /* ورژن 2.82: message under its action/section, never on top. */
    var freshMsg=msgSeq!==shownMsgSeq;
    shownMsgSeq=msgSeq;
    placeMessage(freshMsg);
  }
  function bind() {
    bindAllKeyboardDirectionFields(document);
    var b;
    if ((b = document.getElementById("retryLoadBtn"))) b.onclick = function () {
      serverRetryAttempt = 0;
      if (serverRetryTimer) { clearTimeout(serverRetryTimer); serverRetryTimer = null; }
      checkServerAndLoad({background:true});
    };
    if ((b = document.getElementById("retrySignOutBtn"))) b.onclick = function () {
      clearServerRetry(); serverCheckFailed = false; spaces = null;
      WGSupa.signOut().catch(function () {}).then(render);
    };
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-photo]"),function(btn){
      btn.onclick=function(){
        if(btn._clockPhotoLongPressAt&&Date.now()-btn._clockPhotoLongPressAt<1500){btn._clockPhotoLongPressAt=0;return;}
        openClockPhotoViewer(clockPhotoUrls[btn.getAttribute("data-clock-photo")],btn.getAttribute("data-clock-photo-label"),btn.getAttribute("data-clock-photo"),{person:btn.getAttribute("data-clock-photo-person")||"",date:btn.getAttribute("data-clock-photo-date")||"",time:btn.getAttribute("data-clock-photo-time")||"",kind:btn.getAttribute("data-clock-photo-kind")||"in"});
      };
      btn.oncontextmenu=function(){btn._clockPhotoLongPressAt=Date.now();};
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-photo-action]"),function(btn){
      btn.onclick=function(){doClockPhotoAction(btn);};
    });
    Array.prototype.forEach.call(document.querySelectorAll(".clockPhotoNoCallout"),function(img){
      img.oncontextmenu=function(e){e.preventDefault();return false;};
    });
    if ((b = document.getElementById("clockPunchBtn"))) b.onclick = doClockPunch;
    if ((b = document.getElementById("clockPhotoKeepBtn"))) b.onclick = keepClockPhoto;
    if ((b = document.getElementById("clockPhotoRetakeBtn"))) b.onclick = retakeClockPhoto;
    if ((b = document.getElementById("clockBranch"))) (function(el){el.onchange = function(){clockBranchId=el.value;clockBranchManual=true;};})(b);
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-period]"),function(btn){btn.onclick=function(){clockPeriod=btn.getAttribute("data-clock-period");clockOffset=0;resetReportShown();loadClockRows().then(render);};});

    ["reportSearchClock","reportSearchSales"].forEach(function(id){
      var el=document.getElementById(id); if(!el)return;
      el.addEventListener("input",function(){
        if(id==="reportSearchClock"){reportSearchClock=el.value;reportClockShown=REPORT_PAGE;}
        else{reportSearchSales=el.value;reportSalesShown=REPORT_PAGE;}
        var caret=el.selectionStart; render();
        var next=document.getElementById(id);
        if(next){next.focus();try{next.setSelectionRange(caret,caret);}catch(e){}}
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-report-search-clear]"),function(btn){
      btn.onclick=function(){
        var id=btn.getAttribute("data-report-search-clear");
        if(id==="reportSearchClock"){reportSearchClock="";reportClockShown=REPORT_PAGE;}
        else{reportSearchSales="";reportSalesShown=REPORT_PAGE;}
        render();
        var next=document.getElementById(id); if(next)next.focus();
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-nav]"),function(btn){btn.onclick=function(){clockOffset+=Number(btn.getAttribute("data-clock-nav"))||0;resetReportShown();loadClockRows().then(render);};});
    if ((b = document.getElementById("clockRangeApply"))) b.onclick = function(){
      var fromEl=document.getElementById("clockRangeFrom"),toEl=document.getElementById("clockRangeTo");
      var from=fromEl?fromEl.value:"",to=toEl?toEl.value:"";
      if(!clockValidKey(from)){fieldError("clockRangeFrom",t("clockRangeInvalid"));return;}
      if(!clockValidKey(to)||from>to){fieldError("clockRangeTo",t("clockRangeInvalid"));return;}
      clockRangeFrom=from;clockRangeTo=to;clockPeriod="range";clockOffset=0;resetReportShown();
      loadClockRows().then(render);
    };
    Array.prototype.forEach.call(document.querySelectorAll("[data-report-more]"),function(btn){btn.onclick=function(){
      if(btn.getAttribute("data-report-more")==="clock")reportClockShown+=REPORT_PAGE;
      else if(btn.getAttribute("data-report-more")==="deductions")reportDeductionsShown+=REPORT_PAGE;
      else if(btn.getAttribute("data-report-more")==="additions")reportAdditionsShown+=REPORT_PAGE;
      else reportSalesShown+=REPORT_PAGE;
      render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-list-more]"),function(btn){btn.onclick=function(){
      var key=btn.getAttribute("data-list-more")+":"+(selectedOrgId||"");
      listShown[key]=(listShown[key]||REPORT_PAGE)+REPORT_PAGE;render();};});
    if((b=document.getElementById("reportClockDetails")))(function(el){el.ontoggle=function(){reportClockOpen=el.open;};})(b);
    if((b=document.getElementById("reportSalesDetails")))(function(el){el.ontoggle=function(){reportSalesOpen=el.open;};})(b);
    if((b=document.getElementById("deductionDetails")))(function(el){el.ontoggle=function(){reportDeductionsOpen=el.open;};})(b);
    if((b=document.getElementById("additionDetails")))(function(el){el.ontoggle=function(){reportAdditionsOpen=el.open;};})(b);
    if ((b = document.getElementById("reportPerson"))) (function(el){el.onchange = function(){
      reportPersonId=el.value;payPeriodPersonKey="";rememberReportPerson(activeOrg(),el.value);resetReportShown();reportClockOpen=false;reportSalesOpen=false;reportPayItemsOpen=false;reportDeductionsOpen=false;reportAdditionsOpen=false;editingSaleId="";editingManualClockId="";editingPayItemId="";clockTableRows=[];payReportRows=[];clockPhotoUrls={};clockPhotoBusy={};clockPhotoFailed={};clockPhotoBlobCache={};render();
      Promise.all([loadClockRows(),loadPayItems()]).then(render);};})(b);
    if ((b = document.getElementById("saleCommission"))) {
      var commissionInput = b;
      var lastValidCommission = commissionInput.value;
      var clampCommission = function(){
        var cap = Number(commissionInput.max);
        if (!isFinite(cap)) return;
        var num = Number(commissionInput.value);
        if (commissionInput.value === "" ||
            (isFinite(num) && num >= 0 && num <= cap)) {
          lastValidCommission = commissionInput.value;
        } else {
          commissionInput.value = lastValidCommission;
        }
      };
      commissionInput.addEventListener("beforeinput", function(ev){
        var cap = Number(commissionInput.max);
        if (!isFinite(cap) || !ev.data) return;
        if (ev.data.indexOf("-") >= 0) { ev.preventDefault(); return; }
        var start = commissionInput.selectionStart, end = commissionInput.selectionEnd;
        if (start == null || end == null) return;
        var next = commissionInput.value.slice(0, start) + ev.data + commissionInput.value.slice(end);
        var num = Number(next);
        if (next !== "" && next !== "." && isFinite(num) &&
            (num > cap || num < 0)) ev.preventDefault();
      });
      commissionInput.addEventListener("paste", function(ev){
        var cap = Number(commissionInput.max);
        var text = ev.clipboardData &&
          ev.clipboardData.getData("text");
        if (!isFinite(cap) || !text) return;
        var start = commissionInput.selectionStart, end = commissionInput.selectionEnd;
        var next = (start == null || end == null) ? text :
          commissionInput.value.slice(0, start) + text +
          commissionInput.value.slice(end);
        var num = Number(next);
        if (!isFinite(num) || num > cap || num < 0)
          ev.preventDefault();
      });
      commissionInput.addEventListener("input", clampCommission);
      commissionInput.addEventListener("change", clampCommission);
    }
    var refreshSaleCommissionCap=function(){
      var input=document.getElementById("saleCommission");
      var dateEl=document.getElementById("saleDate");
      var branchEl=document.getElementById("saleBranch");
      if(!input||!dateEl)return;
      var oldCap=Number(input.getAttribute("data-current-cap"));
      var baseCap=Number(input.getAttribute("data-base-cap"))||0;
      var rule=specialCommissionRule(dateEl.value,
        branchEl?branchEl.value||null:null);
      var cap=rule?Math.max(0,payNum(rule.percent)):baseCap;
      var value=Number(input.value);
      input.max=cap; input.setAttribute("data-current-cap",cap);
      if(!isFinite(value)||value>cap||value===oldCap)input.value=cap;
      var note=document.getElementById("saleCommissionNote");
      if(note)note.textContent=t(rule?"specialCommissionCap":
        "saleCommissionCap").replace("{cap}",cap);
      updateSalePreview();
    };
    if((b=document.getElementById("saleDate"))){
      b.addEventListener("change",refreshSaleCommissionCap);
      b.addEventListener("input",refreshSaleCommissionCap);}
    if((b=document.getElementById("saleBranch")))
      b.addEventListener("change",refreshSaleCommissionCap);
    ["saleAmount","saleDelivery","saleHasDelivery",
       "saleCommission","saleKind"]
      .forEach(function(id){
        var el=document.getElementById(id);
        if(el){el.addEventListener("input",updateSalePreview);
          el.addEventListener("change",updateSalePreview);}});
    updateSalePreview();
    if((b=document.getElementById("specialCommissionSave")))
      b.onclick=saveSpecialCommission;
    if((b=document.getElementById("specialCommissionCancel")))
      b.onclick=function(){editingSpecialCommissionId="";render();};
    Array.prototype.forEach.call(document.querySelectorAll(
      "[data-edit-special-commission]"),function(btn){
        btn.onclick=function(){
          editingSpecialCommissionId=btn.getAttribute(
            "data-edit-special-commission");
          memberFoldOpen.specialCommissionFold=true;render();
          scrollToEditSelector("#specialCommissionCard");};});
    Array.prototype.forEach.call(document.querySelectorAll(
      "[data-delete-special-commission]"),function(btn){
        btn.onclick=async function(){
          if(specialCommissionBusy||!await askConfirm(
            t("specialCommissionDeleteConfirm")))return;
          specialCommissionBusy=true;render();
          WGSupa.deleteSpecialCommission(btn.getAttribute(
            "data-delete-special-commission")).then(function(){
              if(editingSpecialCommissionId===btn.getAttribute(
                "data-delete-special-commission"))
                editingSpecialCommissionId="";
              specialCommissionBusy=false;msgSeq++;
              msg=t("specialCommissionDeleted");msgErr=false;
              lastActionSection="specialCommissionCard";
              return loadOrgData({preserveMsg:true}).catch(function(){});
            }).then(render).catch(function(e){
              specialCommissionBusy=false;msgSeq++;msg=friendly(e);
              msgErr=true;lastActionSection="specialCommissionCard";
              render();});};});
    if ((b = document.getElementById("saleSaveBtn"))) b.onclick = saveOwnSale;
    if ((b = document.getElementById("saleCancelBtn"))) b.onclick = function(){editingSaleId="";render();if(orgTab==="report")scrollToEditSelector("#reportSalesFold");};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-sale]"),function(btn){btn.onclick=function(){editingSaleId=btn.getAttribute("data-edit-sale");if(orgTab==="report"){memberFoldOpen.reportFinancialReportsFold=true;memberFoldOpen.reportSalesFold=true;}else if(orgTab==="definitions"){memberFoldOpen.orgMembersFold=true;memberFoldOpen.memberSalesFold=true;}else if(selectedReportPerson(activeOrg()).is_self){orgTab="clock";savePref("org-tab",orgTab);}render();scrollToEditSelector("#saleCard");};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-sale]"),function(btn){btn.onclick=function(){deleteOwnSale(btn.getAttribute("data-delete-sale"));};});
    if ((b = document.getElementById("manualClockSaveBtn"))) b.onclick = saveManualClock;
    if ((b = document.getElementById("manualClockCancelBtn"))) b.onclick = function(){editingManualClockId="";render();if(orgTab==="report")scrollToEditSelector("#reportClockFold");};
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-manual-clock]"),function(btn){btn.onclick=function(){editingManualClockId=btn.getAttribute("data-edit-manual-clock");if(orgTab==="report"){memberFoldOpen.reportFinancialReportsFold=true;memberFoldOpen.reportClockFold=true;}else if(orgTab==="definitions"){memberFoldOpen.orgMembersFold=true;memberFoldOpen.memberClockFold=true;memberFoldOpen.memberManualClockFold=true;}render();scrollToEditSelector("#manualClockCard");};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-manual-clock]"),function(btn){btn.onclick=function(){deleteManualClock(btn.getAttribute("data-delete-manual-clock"));};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-pay-item]"),function(btn){btn.onclick=function(){savePayItem(btn.getAttribute("data-save-pay-item"));};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-pay-item]"),function(btn){btn.onclick=function(){editingPayItemId="";render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-pay-item]"),function(btn){btn.onclick=function(){editingPayItemId=btn.getAttribute("data-edit-pay-item");var row=(payItemRows||[]).find(function(r){return r.id===editingPayItemId;});if(row&&row.type==="addition")reportAdditionsOpen=true;else reportDeductionsOpen=true;render();scrollToEditSelector(row&&row.type==="addition"?"#additionCard":"#deductionCard");};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-pay-item]"),function(btn){btn.onclick=function(){deletePayItem(btn.getAttribute("data-delete-pay-item"));};});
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
    if ((b = document.getElementById("supaForgot"))) b.onclick = function () {
      saveKeep(); forgotPassword = true; msgSeq++;msg = ""; msgErr = false; render();
      var emailEl = document.getElementById("supaEmail");
      if (emailEl) emailEl.focus();
    };
    if ((b = document.getElementById("supaForgotBack"))) b.onclick = function () {
      forgotPassword = false; msgSeq++;msg = ""; msgErr = false; render(); };
    if ((b = document.getElementById("supaResetSend"))) b.onclick = function () {
      var email = document.getElementById("supaEmail").value.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fieldError("supaEmail", t(email ? "errInvalidEmail" : "needEmail")); return;
      }
      keep.email = email; resetBusy = true;
      lastActionAnchor = "#supaResetSend"; lastActionSection = "authSection";
      msgSeq++;msg = ""; msgErr = false; render();
      WGSupa.requestPasswordReset(email).then(function () {
        resetBusy = false; msgSeq++;
        msg = t("resetLinkSent").replace("{email}", email); msgErr = false;
        renderInPlaceMessage();
      }).catch(function (e) {
        resetBusy = false; msgSeq++;msg = friendly(e); msgErr = true;
        renderInPlaceMessage();
      });
    };
    if ((b = document.getElementById("supaResetSave"))) b.onclick = function () {
      var nw = document.getElementById("resetPass").value;
      if (!nw) { fieldError("resetPass", t("pwWeak")); return; }
      if (nw !== document.getElementById("resetPass2").value) {
        fieldError("resetPass2", t("mismatch")); return;
      }
      resetBusy = true;
      lastActionAnchor = "#supaResetSave"; lastActionSection = "authSection";
      render();
      /* Recovery must not bypass the account guard: a user deleted
         or blocked after the email was sent gets that message and
         cannot finish resetting the password. Previous passwords do
         not expire: entering the current one again keeps it valid.
         Supabase refuses a no-op update with same_password; that is
         success here, not a weak-password error. If the current
         password no longer passes today's checklist, verify it with
         the server instead of rejecting it locally. A different
         weak password remains rejected. */
      WGSupa.checkAccount().then(function (r) {
        if (r && r.deleted) return forceSignOut("deleted");
        if (r && r.blocked) {
          passwordRecovery = false; forgotPassword = false; resetBusy = false;
          enterBlockedAccount(); return;
        }
        if (r && r.sessionInvalid) return forceSignOut("deleted");
        var email = (WGSupa.user() || {}).email || keep.email;
        var strong = typeof WGPassword !== "undefined" && WGPassword.strong(nw);
        var attempt = strong ? WGSupa.resetPassword(nw).then(function () {
          return false;
        }).catch(function (e) {
          if (isSamePasswordError(e)) return true;
          throw e;
        }) : WGSupa.verifyPassword(email, nw).then(function () {
          return true;
        }).catch(function (e) {
          var raw = String((e && e.message) || e || "");
          var code = String((e && (e.code || (e.data && (e.data.code || e.data.error_code)))) || "");
          if (/invalid_credentials|invalid login credentials|invalid grant/i.test(code + " " + raw)) {
            var weak = new Error("weak_password"); weak.code = "weak_password"; throw weak;
          }
          throw e;
        });
        return attempt.then(function (keptPrevious) {
          return saveEmailCredential(email, nw, null).then(function () {
            return keptPrevious;
          });
        }).then(function (keptPrevious) {
          return WGSupa.signOut().catch(function () {}).then(function () {
            return keptPrevious;
          });
        }).then(function (keptPrevious) {
          passwordRecovery = false; forgotPassword = false; resetBusy = false;
          spaces = null; keep.email = email; mode = "in";
          msgSeq++;msg = t(keptPrevious ? "passwordKeptDone" : "passwordResetDone");
          msgErr = false; render();
        });
      }).catch(function (e) {
        resetBusy = false; msgSeq++;
        msg = isSamePasswordError(e) ? t("passwordKeptDone") : friendly(e);
        msgErr = !isSamePasswordError(e);
        renderInPlaceMessage();
      });
    };
    ["supaPass","supaPass2","resetPass","resetPass2","pwCurrent","pwNew","pwNew2","supaFirst","supaLast","supaPhone","supaGender"].forEach(function(id){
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
    /* bottom nav clicks: delegated on host (see click capture) */
    if((b=document.getElementById("headerUser")))b.onclick=function(){
      orgTab="user"; savePref("org-tab",orgTab);
      render(); scrollUserPanel();
    };
    if((b=document.getElementById("openTemplateSettings")))b.onclick=function(){
      syncInviteDraftFromDom(); orgTab="settings";
      savePref("org-tab",orgTab);
      render();
      scrollToEditSelector("#inviteTemplateSettings");
    };

    bindOrgRows(); bindOrgSearch();
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-branch]"),function(btn){btn.onclick=function(){editingBranch=branchRows.find(function(x){return x.id===btn.getAttribute("data-edit-branch");})||null;render();if(editingBranch)scrollToEditSelector("#addBranchFold");};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-delete-branch]"),function(btn){btn.onclick=async function(){var row=branchRows.find(function(x){return x.id===btn.getAttribute("data-delete-branch");});if(!canWriteBranchRow(row)){msgSeq++;msg=t("branchOwnerOnly");msgErr=true;render();return;}if(!await askConfirm(t("confirmDeleteBranch")))return;var bid=btn.getAttribute("data-delete-branch");branchRows=branchRows.filter(function(x){return x.id!==bid;});editingBranch=null;render();WGSupa.deleteBranch(bid).then(function(){msgSeq++;msg=t("branchDeleted");msgErr=false;render();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-invite]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-cancel-invite");});if(!inv||(inv.invited_by!==(WGSupa.user()||{}).id&&String(inv.invited_by_email||"").toLowerCase()!==String((WGSupa.user()||{}).email||"").toLowerCase()))return;var iid=btn.getAttribute("data-cancel-invite");inviteRows=inviteRows.filter(function(x){return x.id!==iid;});render();WGSupa.cancelInvitation(iid).then(function(){msgSeq++;msg=t("inviteCancelled");msgErr=false;render();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-draft]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-edit-draft");});loadDraftIntoForm(inv);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-pending]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-edit-pending");});loadPendingIntoForm(inv);};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-draft]"),function(btn){btn.onclick=function(){cancelDraftById(btn.getAttribute("data-cancel-draft"));};});
    if((b=document.getElementById("inviteDraftCancel")))b.onclick=function(){var d=ensureInviteDraft(selectedOrg());if(d.draftId)cancelDraftById(d.draftId);};
    if((b=document.getElementById("invitePendingEditCancel")))b.onclick=cancelPendingEdit;
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove-member]"),function(btn){btn.onclick=async function(){var m=findMemberRow(btn.getAttribute("data-remove-member"));if(!m||!isMyInviteeMember(m))return;var o=activeOrg();if(!o||(m.membership_org_id&&m.membership_org_id!==o.id))return;var name=memberName(m)||memberEmail(m);var text=t("confirmRemoveMember").replace("{name}",name).replace("{org}",o.name||"");if(m.role==="manager")text+=t("confirmRemoveManager").replace("{name}",name);if(!await askConfirm(text))return;memberRows=memberRows.filter(function(x){return x!==m&&x.id!==m.id&&(!m.membership_id||x.membership_id!==m.membership_id);});orgMemberRows=orgMemberRows.filter(function(x){return x!==m&&x.membership_id!==m.membership_id;});inviteMemberRows=inviteMemberRows.filter(function(x){return x!==m&&x.membership_id!==m.membership_id;});editingMemberId=null;render();ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.removeDescendantOrg(m.membership_id,m.membership_id):WGSupa.removeInviteeLinkCurrentOrg(m.id,o.id);}).then(function(){msgSeq++;msg=t("memberRemoved").replace("{name}",name).replace("{org}",o.name||"");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=/remove_descendant_org|remove_invitee_link_current_org|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;return loadOrgData().then(render);});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove-org-member]"),function(btn){btn.onclick=async function(){var anchor=findMemberRow(btn.getAttribute("data-anchor-member"));if(!anchor||!isMyInviteeMember(anchor))return;if(!isProgramManager()&&btn.getAttribute("data-org-id")!==(selectedOrg()||{}).id)return;var name=btn.getAttribute("data-member-name")||"";var org=btn.getAttribute("data-org-name")||"";if(!await askConfirm(t("confirmRemoveFromOrg").replace("{name}",name).replace("{org}",org)))return;(anchor.fromOrgMembers?WGSupa.removeDescendantOrg(anchor.membership_id,btn.getAttribute("data-remove-org-member")):WGSupa.removeInviteeLinkOrg(anchor.id,btn.getAttribute("data-remove-org-member"))).then(function(){msgSeq++;msg=t("memberRemoved").replace("{name}",name).replace("{org}",org);msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(function(){var m2=findMemberRow(anchor.id);if(m2)return loadInviteeOrgs(m2);editingMemberId=null;render();}).catch(function(e){msgSeq++;msg=/remove_invitee_link_org|remove_descendant_org|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-block-member]"),function(btn){btn.onclick=async function(){var m=findMemberRow(btn.getAttribute("data-block-member"));if(!m||!isMyInviteeMember(m)||!m.user_id)return;var name=memberName(m)||memberEmail(m);var blocked=!memberBlocked(m);if(blocked&&!await askConfirm(t("confirmBlockMember").replace("{name}",name)))return;m.blocked=blocked;m.status=blocked?"blocked":"active";m.active=!blocked;[inviteMemberRows,orgMemberRows].forEach(function(rows){(rows||[]).forEach(function(x){if(x.membership_id===m.membership_id){x.blocked=blocked;x.status=blocked?"blocked":"active";x.active=!blocked;}});});render();ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.setDescendantBlocked(m.membership_id,blocked):WGSupa.setInviteeLinkBlocked(m.id,blocked);}).then(function(){msgSeq++;msg=t(blocked?"memberBlockedMsg":"memberUnblockedMsg").replace("{name}",name).replace("{org}",m.org_names||"");msgErr=false;render();}).catch(function(e){msgSeq++;msg=/set_invitee_link_blocked|set_descendant_blocked|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;return loadOrgData().then(render);});};});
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
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-member]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-member");var m=findMemberRow(id);if(m&&m._synthetic){ensureMemberLink(m).then(function(){editingMemberId=m.id;render();scrollToEditSelector(".memberEditForm");loadInviteeOrgs(m);}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});return;}editingMemberId=editingMemberId===id?null:id;render();if(editingMemberId){scrollToEditSelector(".memberEditForm");if(m)loadInviteeOrgs(m);}};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-member-edit]"),function(btn){btn.onclick=function(){editingMemberId=null;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-member]"),function(btn){btn.onclick=async function(){var m=findMemberRow(btn.getAttribute("data-save-member"));if(!m||!isMyInviteeMember(m))return;var f={first_name:(document.getElementById("memberEditFirst")||{}).value||"",last_name:(document.getElementById("memberEditLast")||{}).value||"",email:((document.getElementById("memberEditEmail")||{}).value||"").trim().toLowerCase()};f.first_name=f.first_name.trim();f.last_name=f.last_name.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)){fieldError("memberEditEmail",t("errInvalidEmail"));return;}var roleEl=document.getElementById("memberEditRole");var branchList=document.getElementById("memberEditBranchList");var photoEl=document.getElementById("memberEditPhotoPolicy");var locationEl=document.getElementById("memberEditLocationPolicy");var geofenceEl=document.getElementById("memberEditGeofencePolicy");var branchIds=branchList?readBranchChecklist("memberEditBranch"):undefined;if(branchIds&&!branchIds.length){fieldError("memberEditBranchList",t("branchPickOne"));return;}var newRole=roleEl?roleEl.value:m.role;var otherMgrs=[];if(newRole==="manager"){var mgrOrgId=m.membership_org_id||(selectedOrg()&&selectedOrg().id)||"";var seenMgr={};memberRows.concat(orgMemberRows).forEach(function(x){if(x.role!=="manager"||!x.user_id||x.user_id===m.user_id)return;if(mgrOrgId&&x.membership_org_id&&x.membership_org_id!==mgrOrgId)return;if(seenMgr[x.user_id]){if(!seenMgr[x.user_id].membership_id&&x.membership_id)seenMgr[x.user_id]=x;return;}seenMgr[x.user_id]=x;});otherMgrs=Object.keys(seenMgr).map(function(k){return seenMgr[k];});if(otherMgrs.length&&!await askConfirm(t("confirmPromoteManager").replace("{name}",memberName(otherMgrs[0])||memberEmail(otherMgrs[0]))))return;}ensureMemberLink(m).then(function(){return m.fromOrgMembers?WGSupa.updateDescendantMember(m.membership_id,f,newRole,branchIds,!!branchList,undefined):WGSupa.updateMyInviteeLink(m.id,f,newRole,branchIds,!!branchList,undefined);}).then(function(){return otherMgrs.reduce(function(chain,x){return chain.then(function(){var p=x.profiles||{};var parts=String(memberName(x)||x.name||"").trim().split(/\s+/);var pf={first_name:x.first_name||p.first_name||parts[0]||"",last_name:x.last_name||p.last_name||parts.slice(1).join(" "),email:memberEmail(x)};if(x.membership_id)return WGSupa.updateDescendantMember(x.membership_id,pf,"assistant_manager",undefined,false,undefined);return ensureMemberLink(x).then(function(){return WGSupa.updateMyInviteeLink(x.id,pf,"assistant_manager",undefined,false,undefined);});});},Promise.resolve());}).then(function(){if(photoEl&&m.membership_id)return WGSupa.setMemberPhotoPolicy(m.membership_id,photoEl.checked?"required":"off");}).then(function(){if(locationEl&&m.membership_id)return WGSupa.setMemberLocationPolicy(m.membership_id,locationEl.checked?"required":"off");}).then(function(){if(geofenceEl&&m.membership_id)return WGSupa.setMemberGeofencePolicy(m.membership_id,geofenceEl.checked);}).then(function(){editingMemberId=null;msgSeq++;msg=t("memberSaved").replace("{name}",WGProfile.composeName(f.first_name,f.last_name)||memberEmail(m));msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=/set_member_branches|branch_ids/i.test(e.message||"")?t("branchScopeSetup"):/update_my_invitee_link|update_descendant_member|function|schema cache|not found/i.test(e.message||"")?t("inviteeLoadRetry"):friendly(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-send-pending]"),function(btn){btn.onclick=function(){var inv=inviteRows.find(function(x){return x.id===btn.getAttribute("data-send-pending")&&x.status==="pending";});if(!inv||!canInvite())return;loadPendingIntoForm(inv,true);};});
    var inc=document.getElementById("inviteNoticeClose");if(inc)inc.onclick=function(){inviteNoticeOpen=false;render();var el=document.getElementById("myInvite-"+inviteNoticeId)||document.getElementById("myInvitesCard");if(el){el.classList.add("inviteRowHighlight");if(el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"});var btn=el.querySelector("[data-accept-invite]");if(btn&&btn.focus)btn.focus({preventScroll:true});}};
    Array.prototype.forEach.call(document.querySelectorAll("[data-accept-invite]"),function(btn){btn.onclick=function(){var invId=btn.getAttribute("data-accept-invite");var inv=myInviteRows.find(function(x){return x.id===invId;})||{};btn.disabled=true;WGSupa.acceptInvitation(invId).then(function(){clearInviteParam();msgSeq++;msg=t("inviteAccepted");msgErr=false;/* ورژن 2.29: after accepting, switch into the accepted organization and reload state so the new role menus (دعوت‌ها/بخش‌ها/تنظیمات) appear at once, no manual reopen (Davoud Dec 20). Staying on the personal space hid them. */if(inv.org_id){selectedOrgId=inv.org_id;selectedSpace=inv.org_id;orgTab=(inv.role&&inv.role!=="employee")?"invites":"clock";savePref("selected-org",inv.org_id);savePref("selected-space",inv.org_id);savePref("org-tab",orgTab);}return loadSpaces();}).then(function(){renderInPlaceMessage();}).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});};});
    if((b=document.getElementById("branchSave")))b.onclick=saveBranch;
    if((b=document.getElementById("branchCancelEdit")))b.onclick=function(){editingBranch=null;render();};
    if((b=document.getElementById("branchMapPick"))){
      b.onclick=function(){openBranchMapPicker();};
      maybeRestoreBranchMapGoogleDraft();
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-show-branch-map]"),function(btn){btn.onclick=function(){
      var row=branchRows.find(function(x){return x.id===btn.getAttribute("data-show-branch-map");});
      var lat=row?Number(row.lat):NaN,lng=row?Number(row.lng):NaN;
      var note=document.querySelector('[data-branch-map-msg="'+btn.getAttribute("data-show-branch-map")+'"]');
      if(!row||!isFinite(lat)||!isFinite(lng)||lat<-90||lat>90||lng<-180||lng>180){
        if(note){note.textContent=t("branchMapNoCoords");note.hidden=false;}
        return;
      }
      if(note)note.hidden=true;
      openBranchMapView(row,btn);
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-clock-map]"),function(btn){btn.onclick=function(){
      openSharedMapView({
        title:btn.getAttribute("data-clock-map-title")||t("viewOnMap"),
        address:btn.getAttribute("data-clock-map-address")||"",
        lat:Number(btn.getAttribute("data-clock-map-lat")),
        lng:Number(btn.getAttribute("data-clock-map-lng")),
        radius_m:Number(btn.getAttribute("data-clock-map-radius"))||0
      },btn);
    };});
    var branchNameInput=document.getElementById("branchName");
    if(branchNameInput)bindKeyboardDirectionInput(branchNameInput,
      branchNameKeyboardDirection||mapTextDirection(branchNameInput.value,lang()),
      function(dir){branchNameKeyboardDirection=dir;});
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
      if(input){input.value=item.getAttribute("data-choice-value");input.dispatchEvent(new Event("change",{bubbles:true}));
        if(document.getElementById(id)!==input)return;}
      var label=document.querySelector('[data-choice-label="'+id+'"]'); if(label)label.textContent=item.getAttribute("data-choice-text");
      var primary=document.querySelector('[data-choice-primary="'+id+'"]'); if(primary)primary.textContent=item.getAttribute("data-choice-primary-text")||item.getAttribute("data-choice-text");
      var meta=document.querySelector('[data-choice-meta="'+id+'"]'); if(meta){meta.textContent=item.getAttribute("data-choice-meta-text")||"";meta.hidden=!meta.textContent;}
      var list=document.querySelector('[data-choice-list="'+id+'"]');
      if(list){Array.prototype.forEach.call(list.querySelectorAll(".choiceItem"),function(x){var on=x===item;x.classList.toggle("sel",on);x.classList.toggle("isSelected",on);x.setAttribute("aria-selected",on?"true":"false");var check=x.querySelector("[data-choice-check]")||x.lastElementChild;if(check)check.textContent=on?"✓":"";});}
      closeChoiceSheet(id);
      if(id==="accessPersonChoice"){
        accessPersonSel=item.getAttribute("data-choice-value");
        reportPersonId=accessPersonSel;
        rememberReportPerson(activeOrg(),reportPersonId);
        editingFinancialId=null; editingSaleId="";
        editingManualClockId=""; editingPayItemId="";
        resetReportShown();
        Promise.all([loadClockRows(),loadPayItems(),
          loadManualClockTargets()]).then(render)
          .catch(function(){render();});
        return;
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
        d.settingsTouched=true;
        if(d.settingsTexts[d.settingsLang]==null)
          d.settingsTexts[d.settingsLang]=inviteTemplateFor(o,d.settingsLang);
        render(); return;
      }
      if(id==="inviteSendLang"){
        syncInviteDraftFromDom();
        var so=selectedOrg(), sd=ensureInviteDraft(so);
        var target=orgById(sd.orgChoiceId)||so;
        sd.lang=item.getAttribute("data-choice-value");
        sd.langTouched=true;
        sd.texts={};
        sd.texts[sd.lang]=inviteTemplateFor(target,sd.lang);
        render(); return;
      }
      if(id==="inviteOrg"){
        syncInviteDraftFromDom();
        var oo=selectedOrg(), dd=ensureInviteDraft(oo);
        dd.orgChoiceId=item.getAttribute("data-choice-value");
        dd.branches=null; dd.langTouched=false;
        applyOrgInviteLang(dd,orgById(dd.orgChoiceId)||oo);
        refreshInviteMessageSettings(orgById(dd.orgChoiceId)||oo,function(){
          if(!dd.langTouched){
            applyOrgInviteLang(dd,orgById(dd.orgChoiceId)||oo);
            render();
          }
        });
        render(); return;
      }
      if(id==="payPeriodBranchChoice"){payPeriodBranchSel=item.getAttribute("data-choice-value");memberFoldOpen.payPeriodFold=true;render();return;}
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
      if(prefix==="inviteBranch"){
        syncInviteDraftFromDom();
        var io=selectedOrg(), idd=ensureInviteDraft(io);
        if(!idd.langTouched){
          applyOrgInviteLang(idd,orgById(idd.orgChoiceId)||io,null,idd.branches);
          render(); return;
        }
        updateInvitePreview();
      }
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
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-org]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-org");editingOrgId=editingOrgId===id?null:id;render();if(editingOrgId)scrollToEditSelector(".orgEditForm");};});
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
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-photo-location]"),function(btn){btn.onclick=function(){
      var id=btn.getAttribute("data-save-photo-location");
      var photoEl=document.getElementById("memberEditPhotoPolicy");
      var locationEl=document.getElementById("memberEditLocationPolicy");
      var geofenceEl=document.getElementById("memberEditGeofencePolicy");
      btn.disabled=true;
      var chain=Promise.resolve();
      if(photoEl)chain=chain.then(function(){
        return WGSupa.setMemberPhotoPolicy(id,photoEl.checked?"required":"off");});
      if(locationEl)chain=chain.then(function(){
        return WGSupa.setMemberLocationPolicy(id,locationEl.checked?"required":"off");});
      if(geofenceEl)chain=chain.then(function(){
        return WGSupa.setMemberGeofencePolicy(id,geofenceEl.checked);});
      chain.then(function(){msgSeq++;msg=t("memberSaved").replace("{name}","");msgErr=false;
        return loadOrgData({preserveMsg:true}).catch(function(){});})
      .then(render).catch(function(e){msgSeq++;msg=friendly(e);msgErr=true;render();});
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-access-card]"),function(btn){btn.onclick=function(){
      var o=selectedOrg();if(!o||!canManageAccess())return;
      var id=btn.getAttribute("data-save-access-card");
      var m=accessPeople(o).find(function(x){
        return (x.membership_id||x.id)===id;});
      if(!m)return;
      var type=accessTypeOf(accessPersonTypeSel);
      var fixedAccess=m.role==="manager";
      var grantLocked=fixedAccess||
        (!!type.managerGrant&&!canDesignateAccess());
      var jobs=[];
      if(!grantLocked){
        var viewEl=document.getElementById("accessPersonViewTick");
        var accessEl=document.getElementById(
          "accessPersonAccessTick");
        var accessOn=!!(accessEl&&accessEl.checked);
        var viewOn=accessOn||!!(viewEl&&viewEl.checked);
        jobs.push(function(){
          return WGSupa.setMemberAccessType(id,type.id,viewOn,
            accessOn).then(function(){
            var defaults=rolePermsOf(o,m.role);
            var over=Object.assign({},m.perms||{});
            [[type.view,viewOn],[type.access,accessOn]]
              .forEach(function(pair){
                if(pair[1]===!!defaults[pair[0]])
                  delete over[pair[0]];
                else over[pair[0]]=pair[1];});
            m.perms=over;
            var orgRow=(orgMemberRows||[]).find(function(x){
              return (x.membership_id||x.id)===id;});
            if(orgRow)orgRow.perms=over;
            var row=(memberAccessPermRows||[]).find(function(x){
              return x.membership_id===id;});
            if(row)row.perms=over;
            else memberAccessPermRows.push(
              {membership_id:id,perms:over});
          });});
      }
      if(!jobs.length)return;
      btn.disabled=true;
      var firstError=null,chain=Promise.resolve();
      jobs.forEach(function(job){
        chain=chain.then(job).catch(function(e){
          if(!firstError)firstError=e;});});
      chain.then(function(){
        if(firstError)throw firstError;
        msgSeq++;msg=t("userPermsSaved");msgErr=false;
        return loadOrgData({preserveMsg:true}).catch(function(){});
      }).then(render).catch(function(e){
        msgSeq++;msg=friendly(e);msgErr=true;
        return loadOrgData({preserveMsg:true})
          .catch(function(){}).then(render);});
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-financial]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-edit-financial");editingFinancialId=editingFinancialId===id?null:id;render();if(editingFinancialId)scrollToEditSelector("#userFinancialSettings");};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-cancel-financial]"),function(btn){btn.onclick=function(){editingFinancialId=null;render();};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-financial]"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-save-financial");var m=(financialRows||[]).find(function(x){return (x.membership_id||x.id)===id;})||(orgMemberRows||[]).find(function(x){return (x.membership_id||x.id)===id;});if(!m)return;var pay,period,hasPeriod=false;try{pay=readMemberPay("financialEdit");if(canSetPayPeriodFor(m)&&document.getElementById("financialEditPayPeriodType")){period=readPayPeriodEditor("financialEditPayPeriod",true);hasPeriod=true;}}catch(e){if(e.fieldId)fieldError(e.fieldId,e.message);else{msgSeq++;msg=e.message;msgErr=true;render();}return;}btn.disabled=true;WGSupa.setMemberPaySettings(id,pay).then(function(){return hasPeriod?WGSupa.setMemberPayPeriod(id,period):null;}).then(function(){if(hasPeriod){if(period)payPeriodRows[id]=period;else delete payPeriodRows[id];payPeriodPersonKey="";}m.pay_settings=Object.assign({},pay,hasPeriod&&period?{payPeriod:period}:{});if(hasPeriod&&!period)delete m.pay_settings.payPeriod;var o=activeOrg();if(o&&o.membership&&o.membership.id===id)o.membership.pay_settings=pay;editingFinancialId=null;msgSeq++;msg=t("financialSaved");msgErr=false;return loadOrgData({preserveMsg:true}).catch(function(){});}).then(render).catch(function(e){msgSeq++;msg=payPeriodSaveError(e);msgErr=true;render();});};});
    Array.prototype.forEach.call(document.querySelectorAll("[data-pay-period-editor]"),function(el){
      el.addEventListener("change",function(){
        syncPayPeriodEditor(el.getAttribute("data-pay-period-editor"));});});
    if((b=document.getElementById("orgPayPeriodSave")))b.onclick=function(){
      var o=activeOrg(); if(!o||!canSetPayPeriod(o))return;
      var period; try{period=readPayPeriodEditor("orgPayPeriod",false);}
      catch(e){fieldError(e.fieldId||"orgPayPeriodAnchor",e.message);return;}
      b.disabled=true;
      withTimeout(WGSupa.setOrgPayPeriod(o.id,period).then(function(){
        return WGSupa.myOrganizations().then(function(orgs){
          var fresh=(orgs||[]).find(function(x){return x.id===o.id;});
          var saved=normalizePayPeriod(fresh&&fresh.payroll_rules&&
            fresh.payroll_rules.payPeriod);
          if(JSON.stringify(saved)!==JSON.stringify(period))
            throw new Error(t("payPeriodSetup"));
          o.payroll_rules=fresh.payroll_rules;
        });
      }),20000).then(function(){
        o.payroll_rules=Object.assign({},o.payroll_rules||{},
          {payPeriod:period});
        if(period.type==="weekly")o.payroll_rules.weekStart=period.weekStart;
        memberFoldOpen.payPeriodFold=true;
        msgSeq++;msg=t("payPeriodSaved");msgErr=false;
        payPeriodPersonKey="";
        /* Show «ذخیره شد» at once; the full reload runs after, so
           a slow reload cannot leave the busy note hanging. */
        render();
        return loadOrgData({preserveMsg:true}).catch(function(){});
      }).then(render).catch(function(e){
        msgSeq++;msg=payPeriodSaveError(e);msgErr=true;render();});
    };
    if((b=document.getElementById("branchPayPeriodSave")))b.onclick=function(){
      var o=activeOrg(); if(!o||!canSetPayPeriod(o)||!payPeriodBranchSel)return;
      var period; try{period=readPayPeriodEditor("branchPayPeriod",true);}
      catch(e){fieldError(e.fieldId||"branchPayPeriodAnchor",e.message);return;}
      b.disabled=true;
      withTimeout(WGSupa.setBranchPayPeriod(payPeriodBranchSel,period),20000).then(function(){
        var br=(branchRows||[]).find(function(x){
          return x.id===payPeriodBranchSel;});
        if(br)br.pay_period=period;
        memberFoldOpen.payPeriodFold=true;
        msgSeq++;msg=t("payPeriodSaved");msgErr=false;
        payPeriodPersonKey="";
        render();
        return loadOrgData({preserveMsg:true}).catch(function(){});
      }).then(render).catch(function(e){
        msgSeq++;msg=payPeriodSaveError(e);msgErr=true;render();});
    };
    Array.prototype.forEach.call(document.querySelectorAll("[data-save-pay-period]"),function(btn){btn.onclick=function(){
      var id=btn.getAttribute("data-save-pay-period");
      var period; try{period=readPayPeriodEditor("financialEditPayPeriod",true);}
      catch(e){fieldError(e.fieldId||"financialEditPayPeriodAnchor",e.message);return;}
      btn.disabled=true;
      withTimeout(WGSupa.setMemberPayPeriod(id,period),20000).then(function(){
        if(period)payPeriodRows[id]=period; else delete payPeriodRows[id];
        msgSeq++;msg=t("payPeriodSaved");msgErr=false;
        payPeriodPersonKey="";
        render();
        return loadOrgData({preserveMsg:true}).catch(function(){});
      }).then(render).catch(function(e){
        msgSeq++;msg=payPeriodSaveError(e);msgErr=true;render();});
    };});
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
        editingCustomRoleId=editingCustomRoleId===id?null:id;render();if(editingCustomRoleId)scrollToEditSelector("#customRolesSettings");};});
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
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-theme-choice]"),function(btn){
      btn.onclick=function(){
        var id=btn.getAttribute("data-theme-choice");
        if(THEMES.indexOf(id)<0)return;
        savePref("theme",id); applyTheme();
        memberFoldOpen.appearanceFold=true;
        msgSeq++;msg=themeStr("saved");msgErr=false;render();
      };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-section-preset]"),function(btn){
      btn.onclick=function(){ var v=sectionAccents();
        v[btn.getAttribute("data-section-preset")]=btn.getAttribute("data-color");
        saveSectionAccents(v); applySectionAccent();
        memberFoldOpen.appearanceFold=true;
        msgSeq++;msg=t("actionSaved");msgErr=false;render(); };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-section-custom]"),function(inp){
      inp.onchange=function(){ var v=sectionAccents();
        v[inp.getAttribute("data-section-custom")]=inp.value;
        saveSectionAccents(v); applySectionAccent();
        memberFoldOpen.appearanceFold=true;
        msgSeq++;msg=t("actionSaved");msgErr=false;render(); };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-section-reset]"),function(btn){
      btn.onclick=function(){ var v=sectionAccents();
        delete v[btn.getAttribute("data-section-reset")];
        saveSectionAccents(v); applySectionAccent();
        memberFoldOpen.appearanceFold=true;
        msgSeq++;msg=t("actionSaved");msgErr=false;render(); };});
    if((b=document.getElementById("sectionResetAll")))b.onclick=function(){
      saveSectionAccents({}); applySectionAccent();
      memberFoldOpen.appearanceFold=true;
      msgSeq++;msg=t("actionSaved");msgErr=false;render(); };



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
      syncInviteDraftFromDom(); orgSwitchFields=captureFieldValues();
      selectedSpace="personal"; orgPickerOpen=false; orgSearch="";
      savePref("selected-space","personal");
      editingBranch=null; render();
    };});
    Array.prototype.forEach.call(document.querySelectorAll("[data-select-org]"),function(btn){btn.onclick=function(){
      /* Capture typed-but-unsaved fields under the old org first;
         they are restored after the new org renders (render()). */
      syncInviteDraftFromDom(); orgSwitchFields=captureFieldValues();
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
    claim=claim.catch(function(e){
      if(window.console)console.error("claim invitee links",e); });
    return claim.then(function(){
      var o=selectedOrg(); branchRows=[]; inviteRows=[]; memberRows=[]; orgMemberRows=[]; inviteMemberRows=[]; inviteMemberLoadFailed=false; payItemRows=[]; payItemTargets=[]; editingPayItemId=""; manualClockTargets=[]; manualClockRows=[]; editingManualClockId=""; photoPolicyRows=[]; locationPolicyRows=[]; geofencePolicyRows=[]; financialRows=[]; financialLoadFailed=false; specialCommissionRows=[];
      var jobs=[];
      if(o && WGSupa.isUuid(o.id) && !(isOrgBlocked(o) && !(spaces&&spaces.owner))){
        var branchJob=canSeeBranches()?WGSupa.branches(o.id).then(function(r){branchRows=r||[];}).catch(function(e){branchRows=[];if(!preserveMsg){lastActionAnchor="";lastActionSection="branchesCard";msgSeq++;msg=friendly(e);msgErr=true;}}):Promise.resolve();
        jobs.push(branchJob);
        if(canSeeOrgMembers()) jobs.push(WGSupa.orgMembersBelow(o.id).then(function(r){orgMemberRows=r||[];}).catch(function(){orgMemberRows=[];}));
        if(canSeeInviteMembers()) jobs.push(WGSupa.inviteOrgMembers(o.id).then(function(r){inviteMemberRows=r||[];inviteMemberLoadFailed=false;}).catch(function(){inviteMemberRows=[];inviteMemberLoadFailed=true;}));
        if(canManageAccess()) jobs.push(WGSupa.memberAccessPerms(o.id).then(function(r){memberAccessPermRows=r||[];}).catch(function(){memberAccessPermRows=[];}));
        if(canManageAccess()||canEditUsers()) jobs.push(WGSupa.memberPhotoPolicies(o.id).then(function(r){photoPolicyRows=r||[];}).catch(function(){photoPolicyRows=[];}));
        if(canManageAccess()||canEditUsers()) jobs.push(WGSupa.memberLocationPolicies(o.id).then(function(r){locationPolicyRows=r||[];}).catch(function(){locationPolicyRows=[];}));
        jobs.push(WGSupa.memberGeofencePolicies(o.id).then(function(r){geofencePolicyRows=r||[];}).catch(function(){geofencePolicyRows=[];}));
        jobs.push(WGSupa.effectiveInviteMessageSettings(o.id).then(function(v){
          o.inviteMessageSettings=v||null;
          if(inviteDraft.orgId===o.id&&!inviteDraft.draftId&&
             !inviteDraft.pendingEditId){
            if(!inviteDraft.langTouched) applyOrgInviteLang(inviteDraft,o,null,inviteDraft.branches);
            if(!inviteDraft.settingsTouched){
              inviteDraft.settingsLang=defaultInviteLang(o);
              inviteDraft.settingsTexts={};
              inviteDraft.settingsTexts[inviteDraft.settingsLang]=
                inviteTemplateFor(o,inviteDraft.settingsLang);
            }
          }
        }).catch(function(){}));
        if(!isProgramManager()) jobs.push(WGSupa.financialMembers(o.id).then(function(r){financialRows=r||[];financialLoadFailed=false;var self=financialRows.find(function(m){return m.is_self;});if(self&&o.membership)o.membership.pay_settings=self.pay_settings;}).catch(function(){financialRows=[];financialLoadFailed=!(o.membership&&o.membership.pay_settings);}));
        var payPeriodJob=WGSupa.payPeriods(o.id).then(function(r){payPeriodRows={};(r||[]).forEach(function(x){if(x.pay_period)payPeriodRows[x.membership_id]=x.pay_period;});}).catch(function(e){payPeriodRows={};if(window.console)console.error("pay_periods load",e);});
        jobs.push(payPeriodJob);
        if(!isProgramManager()) jobs.push(WGSupa.specialCommissions(o.id).then(function(r){specialCommissionRows=r||[];}).catch(function(){specialCommissionRows=[];}));
        if(canClock()) jobs.push(Promise.all([branchJob,payPeriodJob]).then(function(){
          return canReportOthers(o)?
          loadReportPeople().then(function(){
            return Promise.all([loadClockRows(),loadPayItems()]);
          }):Promise.all([loadClockRows(),loadPayItems()]);
        }).catch(function(e){
          /* 5.56: report/clock load failure must not fail the whole
             load (banner + dead tabs); degrade and log the real error. */
          if(window.console)console.error("clock/report load",e);
        }));
        else if(canManagePayItems(o)) jobs.push(loadPayItems());
        if(canManualClock(o)) jobs.push(loadManualClockTargets());
        if(canInvite()) jobs.push(WGSupa.invitations(o.id).then(function(r){inviteRows=r||[];}).catch(function(){}));
      }
      jobs.push(WGSupa.myAllInvitees().catch(function(){return WGSupa.myAllInvitees();}).then(function(r){memberRows=r||[];inviteeLoadFailed=false;}).catch(function(){return WGSupa.myInviteesFallback().then(function(r){memberRows=r||[];inviteeLoadFailed=true;}).catch(function(){memberRows=[];inviteeLoadFailed=true;});}));
      jobs.push(WGSupa.myInvitations().then(function(r){myInviteRows=r||[];inviteSetupNeeded=false;var uid=(WGSupa.user()||{}).id||"";var visible=visibleMyInviteRows();if(visible.length&&uid&&inviteNoticeShownFor!==uid){inviteNoticeShownFor=uid;inviteNoticeId=visible[0].id;inviteNoticeOpen=true;}}).catch(function(){myInviteRows=[];inviteSetupNeeded=true;}));
      return Promise.all(jobs);
    });
  }
  function saveBranch(){
    var o=selectedOrg(); if(!o||!canManageBranches())return;
    var name=document.getElementById("branchName").value.trim();
    var latRaw=document.getElementById("branchLat").value.trim(), lngRaw=document.getElementById("branchLng").value.trim();
    var radius=parseInt(document.getElementById("branchRadius").value,10);
    if(!name){fieldError("branchName",t("branchNameRequired"));return;}
    if(!latRaw||!lngRaw){fieldError(!latRaw?"branchLat":"branchLng",t("branchLocationRequired"));return;}
    var lat=Number(latRaw), lng=Number(lngRaw);
    if((isNaN(lat)||isNaN(lng)||lat<-90||lat>90||lng<-180||lng>180)){fieldError(isNaN(lat)||lat<-90||lat>90?"branchLat":"branchLng",t("badCoords"));return;}
    if(!radius||radius<1){fieldError("branchRadius",t("badRadius"));return;}
    var kind=document.getElementById("branchKind").value;
    if(kind==="custom"){ var ck=document.getElementById("branchCustomKind"); kind=ck?ck.value.trim():"";
      if(!kind){fieldError("branchCustomKind",t("customTypeRequired"));return;} kind=kind.slice(0,60); }
    if(!canManageBranches()){msgSeq++;msg=t("branchOwnerOnly");msgErr=true;render();return;}
    var branchLang=(document.getElementById("branchDefaultLanguage")||{}).value||"";var row={org_id:o.id,name:name,kind:kind,address:document.getElementById("branchAddress").value.trim()||null,lat:lat,lng:lng,radius_m:radius,default_language:WGInvite.LANGUAGES.indexOf(branchLang)>=0?branchLang:null};
    var wasEdit=!!editingBranch;
    (wasEdit?WGSupa.updateBranch(editingBranch.id,row):WGSupa.createBranch(row)).then(function(rows){
      var notSaved=rows&&rows[0]&&rows[0]._addressNotSaved;
      msgSeq++;msg=notSaved?t("addressNotSaved"):t(wasEdit?"branchUpdated":"branchSaved");msgErr=!!notSaved;editingBranch=null;return loadOrgData({preserveMsg:true}).catch(function(){});
    }).then(render).catch(function(e){msgSeq++;msg=/default_language|branches_default_language/i.test(e.message||"")?t("reportPhotoLanguageSetup"):/branches_kind_check|check constraint/i.test(e.message||"")?t("deptSetup"):friendly(e);msgErr=true;render();});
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
      navigator.share({title:t("inviteMsg")+" · "+o.name,text:text}).then(function(){
        msgSeq++;msg=t("actionSaved");msgErr=false;render();
      }).catch(function(e){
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
    WGSupa.setInviteMessageSettings(o.id,d.settingsLang,templates)
    .then(function(saved){
      o.inviteMessageSettings=saved || {inviteTemplates:templates};
      if(o.myRole==="manager"){
        o.mySettings=Object.assign({},mySettingsOf(o),{
          inviteTemplates:templates});
      }
      d.settingsTouched=false;
      msgSeq++;msg=t(reset?"templateReset":"templateSaved");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;
      msg=/effective_invite_message_settings|set_invite_message_settings|schema cache|404/i.test(e.message||"")
        ? t("reportPhotoLanguageSetup") : settingsSaveError(e);
      msgErr=true;render();
    });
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
  async function deleteCustomRole(id){
    var o=selectedOrg(); if(!o||!canManageAccess())return;
    var role=customRolesOf(o).find(function(r){return r.id===id;});
    if(!role)return;
    if(!await askConfirm(t("confirmDeleteCustomRole").replace("{name}",role.name)))return;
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
        {sharedLanguage:orgLang,organizationLanguage:orgLang,inviteTemplateLang:orgLang})})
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
    var branches=isProgramManager()?null:readBranchChecklist("inviteBranch");
    if(branches&&!branches.length&&branchScopeRows().length){fieldError("inviteBranchList",t("branchPickOne"));return;}
    if(branches&&!branches.length) branches=null;
    var wasDraft=!!d.draftId;
    var wasPending=!!d.pendingEditId;
    if(existingMemberSameRole(targetOrg,email,role,branches)){
      /* Davoud Dec 23: same person, same role, same organization is
         a duplicate - no invitation and no acceptance message; the
         person only receives the app link by email. */
      var finishDuplicate=function(ok,err){
        d.draftId=""; d.pendingEditId=""; d.pendingOriginalEmail="";
        d.pendingExpiresAt=""; d.pendingSendMode=false; d.inviteId="";
        msgSeq++;msg=ok?t("appLinkOnlySent").replace("{email}",email)
          :t("inviteEmailFailed")+" ("+friendly(err)+")";
        msgErr=!ok;
        return loadOrgData({preserveMsg:true}).catch(function(){}).then(render);
      };
      var cancelDup=(wasDraft||wasPending)
        ?WGSupa.cancelInvitation(d.draftId||d.pendingEditId).catch(function(){})
        :Promise.resolve();
      var dupTick=document.getElementById("inviteEmailTick");
      if(dupTick&&!dupTick.checked){
        cancelDup.then(function(){
          d.draftId=""; d.pendingEditId=""; d.pendingOriginalEmail="";
          d.pendingExpiresAt=""; d.pendingSendMode=false; d.inviteId="";
          msgSeq++;msg=t("appLinkOnlyNotSent");msgErr=false;
          return loadOrgData({preserveMsg:true}).catch(function(){}).then(render);
        });
        return;
      }
      cancelDup.then(function(){
        return WGSupa.sendAppLinkEmail(targetOrg.id,email,role,branches);
      }).then(function(){finishDuplicate(true);},
              function(e){finishDuplicate(false,e);});
      return;
    }
    var emailChanged=wasPending&&email.trim().toLowerCase()!==String(d.pendingOriginalEmail||"").trim().toLowerCase();
    var existingPending=(!wasDraft&&!wasPending)?pendingInviteFor(targetOrg,email,role):null;
    var save;
    if(wasDraft||wasPending||existingPending){
      var row={org_id:targetOrg.id,email:email,role:role,status:"pending",
        invited_by:(WGSupa.user()||{}).id||null,
        invited_by_email:String((WGSupa.user()||{}).email||"").toLowerCase(),
        invitee_name:String(d.name||"").trim(),language:d.lang,
        branch_id:branches?branches[0]:null,branch_ids:branches,
        expires_at:(wasPending&&!emailChanged&&d.pendingExpiresAt)?d.pendingExpiresAt:new Date(Date.now()+7*24*60*60*1000).toISOString()};
      save=WGSupa.updateInvitation(d.draftId||d.pendingEditId||existingPending.id,row);
    } else {
      save=WGSupa.invite(o.id,email,role,branches,"",
        {status:"pending",name:d.name,language:d.lang});
    }
    save.then(function(rows){
        if(rows&&rows.message)throw new Error(rows.message);
        var row=Array.isArray(rows)?rows[0]:rows;
        if(!row||!row.id)throw new Error(t("inviteSaved"));
        var tickEl=document.getElementById("inviteEmailTick");
        var wantEmail=tickEl?tickEl.checked:emailChanged;
        if(!wantEmail){msgSeq++;msg=t(wasPending?"inviteEdited":"inviteSaved");msgErr=false;return null;}
        return WGSupa.inviteLinkInfo(row.id).then(function(rows2){
            var r2=Array.isArray(rows2)?rows2[0]:rows2;
            return !!(r2&&r2.has_account);
          }).catch(function(){return knownExistingEmail(email);})
          .then(function(existing){
            return WGSupa.sendInvitationEmail(row.id,inviteSubject(targetOrg,d.lang),
              inviteTextFor(targetOrg,{id:row.id,org_id:targetOrg.id,email:email,role:role,branch_ids:branches,invitee_name:d.name,language:d.lang},existing),
              {org_id:targetOrg.id,org_name:targetOrg.name,email:email,role:role,branch_ids:branches,invitee_name:d.name,language:d.lang});
          })
          .then(function(){msgSeq++;msg=t(wasPending?"inviteEditedEmailSent":"inviteEmailSent").replace("{email}",email);msgErr=false;},
                function(e){msgSeq++;msg=t("inviteEmailFailed")+" ("+friendly(e)+")";msgErr=true;});
      })
      .then(function(){
        if(wasDraft||wasPending){
          d.draftId=""; d.pendingEditId=""; d.pendingOriginalEmail=""; d.pendingExpiresAt=""; d.pendingSendMode=false; d.inviteId="";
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
  async function toggleBlockOrg(id){
    var o=orgById(id); if(!o||!(spaces&&spaces.owner))return;
    var next=!o.blocked;
    if(!await askConfirm(t(next?"confirmBlockOrg":"confirmUnblockOrg")))return;
    WGSupa.setOrganizationBlocked(o.id,next).then(function(rows){
      var row=Array.isArray(rows)?rows[0]:rows;
      if(row)Object.assign(o,row); else o.blocked=next;
      msgSeq++;msg=t(next?"orgNowBlocked":"orgUnblocked");msgErr=false;render();
    }).catch(function(e){
      msgSeq++;msg=/blocked|column|schema cache|function|404/i.test(e.message)?t("blockSetup"):friendly(e);
      msgErr=true;render();
    });
  }
  async function deleteOrg(id){
    var o=orgById(id); if(!o||!(spaces&&spaces.owner))return;
    /* ورژن 2.58: typing the name kept failing («حذف نمیشود»,
       name mismatch); a clear confirmation showing the name. */
    if(!await askConfirm(t("confirmDeleteOrg").replace("{name}",o.name)))return;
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
  /* Account guard: deleted user is signed out; blocked user stays
     signed in with organizations hidden. Checked on load, focus /
     visibility return, and every 30 seconds. */
  var accountGuardBusy = false, accountGuardDone = false, lastFocusLoad = 0;
  /* Blocked user stays signed in, but sees no organization.
     Clear every organization-scoped row/selection so nothing from
     a previously loaded organization can remain on screen. */
  function enterBlockedAccount() {
    var profile = spaces && spaces.profile;
    var already = accountBlocked && spaces && spaces.blocked &&
      !(spaces.orgs || []).length;
    accountBlocked = true; accountGuardDone = false;
    branchRows = []; inviteRows = []; myInviteRows = []; financialRows = [];
    inviteNoticeOpen = false; inviteNoticeShownFor = ""; inviteNoticeId = "";
    memberRows = []; orgMemberRows = []; inviteMemberRows = []; inviteMemberLoadFailed = false; specialCommissionRows = [];
    selectedOrgId = ""; selectedSpace = "";
    spaces = { owner: false, profile: profile || null, orgs: [], blocked: true };
    if (!already) {
      msgSeq++; msg = t("blockedLoginMsg"); msgErr = true; render();
    }
  }
  function forceSignOut(reason) {
    if (accountGuardDone) return Promise.resolve();
    accountGuardDone = true;
    return WGSupa.signOut().catch(function () {}).then(function () {
      spaces = null; accountBlocked = false; branchRows = []; inviteRows = []; myInviteRows = []; financialRows = []; inviteNoticeOpen=false; inviteNoticeShownFor=""; inviteNoticeId="";
      memberRows = []; orgMemberRows = []; inviteMemberRows = []; inviteMemberLoadFailed = false; financialRows = []; editingFinancialId = null; mode = "in";
      passwordRecovery = false; forgotPassword = false; resetBusy = false;
      msgSeq++;msg = t(reason === "deleted" ? "deletedLoginMsg" : "blockedLoginMsg");
      msgErr = true; render();
    });
  }
  function checkAccountGuard() {
    if (accountGuardBusy || !WGSupa.user()) return Promise.resolve();
    accountGuardBusy = true;
    return WGSupa.checkAccount().then(function (r) {
      accountGuardBusy = false;
      if (r && r.signedIn && !r.blocked) {
        var wasBlocked = accountBlocked;
        accountBlocked = false; accountGuardDone = false;
        if (wasBlocked && !passwordRecovery) loadSpaces();
        /* iOS wake-up: if the first load hit a deferred token refresh,
           reload once the account check succeeds instead of leaving a
           signed-in user on an empty/login-looking screen. */
        if (!spaces && !passwordRecovery) loadSpaces();
      }
      if (r && r.deleted) return forceSignOut("deleted");
      if (r && r.blocked) {
        passwordRecovery = false; forgotPassword = false; resetBusy = false;
        enterBlockedAccount(); return;
      }
      if (r && r.sessionInvalid) return forceSignOut("deleted");
    }).catch(function () { accountGuardBusy = false; /* network: retry next poll */ });
  }
  /* Periodic check (every 30 seconds, and on return to the app):
     1) the signed-in user still exists and is not blocked/deleted
        (checkAccountGuard above; deleted is signed out, blocked
        stays signed in with organizations hidden), and
     2) a newer app version has been published. If so, snapshot
        the user's place first, then refresh; saved data is on the
        server/local storage and typed fields, open sections, tab,
        selected organization/person and scroll are restored after
        the refresh. Never refresh mid clock-photo preview or while
        a save is in flight; the next check retries. */
  var updateReloading = false;
  var updateRestoreUserMoved = false, updateRestoreRevealAt = 0;
  ["pointerdown","touchstart","wheel","keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () {
      if (updateRestore) updateRestoreUserMoved = true;
    }, { passive: true, capture: true });
  });
  function updateStableSelector(el) {
    if (!el || el === document.body) return "";
    if (el.id) return "#" + cssEsc(el.id);
    var attrs = ["data-section-fold","data-org-tab","data-choice-id",
      "data-clock-photo","data-report-more","data-list-more",
      "data-member-id","data-branch-id","data-org-id"];
    for (var i = 0; i < attrs.length; i++) {
      var v = el.getAttribute && el.getAttribute(attrs[i]);
      if (v) {
        var sel = "[" + attrs[i] + '="' + cssEsc(v) + '"]';
        try { if (document.querySelectorAll(sel).length === 1) return sel; }
        catch (e) {}
      }
    }
    var hostEl = el.closest && el.closest("section[id],.card[id],form[id],details[id]");
    if (hostEl && hostEl !== el) {
      var tag = el.tagName.toLowerCase();
      var peers = hostEl.querySelectorAll(tag);
      var idx = Array.prototype.indexOf.call(peers, el);
      if (idx >= 0) return "#" + cssEsc(hostEl.id) + " " + tag +
        ":nth-of-type(" + (idx + 1) + ")";
    }
    return "";
  }
  function captureUpdateAnchor() {
    var y = Math.max(80, Math.min(window.innerHeight * 0.38,
      window.innerHeight - 80));
    var x = Math.max(8, Math.min(window.innerWidth - 8,
      window.innerWidth / 2));
    var el = document.elementFromPoint(x, y);
    var ae = document.activeElement;
    if (ae && /INPUT|TEXTAREA|SELECT|BUTTON/.test(ae.tagName || "")) {
      var ar = ae.getBoundingClientRect();
      if (ar.bottom > 0 && ar.top < window.innerHeight) el = ae;
    }
    while (el && el !== document.body) {
      var sel = updateStableSelector(el);
      if (sel) {
        var r = el.getBoundingClientRect();
        return { selector: sel, offset: r.top - y,
          section: (el.closest && el.closest("section[id],.card[id]") || {}).id || "" };
      }
      el = el.parentElement;
    }
    return { selector: "", offset: 0, section: lastActionSection || "" };
  }
  function captureDetailsState() {
    var out = {};
    Array.prototype.forEach.call(document.querySelectorAll("details"),
      function (el, i) {
        var key = el.id ? "#" + el.id
          : el.getAttribute("data-section-fold")
            ? "section:" + el.getAttribute("data-section-fold")
            : updateStableSelector(el) || ("details:" + i);
        out[key] = !!el.open;
      });
    return out;
  }
  function applyDetailsState(map) {
    Object.keys(map || {}).forEach(function (key) {
      var el = null;
      if (key.charAt(0) === "#") el = document.getElementById(key.slice(1));
      else if (key.indexOf("section:") === 0)
        el = document.querySelector('[data-section-fold="' +
          cssEsc(key.slice(8)) + '"]');
      else { try { el = document.querySelector(key); } catch (e) {} }
      if (el && el.tagName === "DETAILS") el.open = !!map[key];
    });
  }
  function captureScrollBoxes() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll("*"), function (el) {
      if (!el || el === document.body || el === document.documentElement) return;
      if ((el.scrollLeft || el.scrollTop) &&
          (el.scrollWidth > el.clientWidth + 2 ||
           el.scrollHeight > el.clientHeight + 2)) {
        var sel = updateStableSelector(el);
        if (sel) out.push({ selector: sel, left: el.scrollLeft || 0,
          top: el.scrollTop || 0 });
      }
    });
    return out.slice(0, 30);
  }
  function fieldKey(el, counters) {
    if (el.id) return "#" + el.id;
    var bc = el.getAttribute("data-branch-check");
    if (bc) return "branch:" + bc + ":" + el.value;
    var cs = el.getAttribute("data-choice-search");
    if (cs) return "choice-search:" + cs;
    if (el.name) {
      var type = (el.type || "").toLowerCase();
      if (type === "checkbox" || type === "radio")
        return "name:" + el.name + ":" + el.value;
      counters[el.name] = (counters[el.name] || 0) + 1;
      return "name-index:" + el.name + ":" + (counters[el.name] - 1);
    }
    var sel = updateStableSelector(el);
    return sel ? "selector:" + sel : "";
  }
  function captureFieldValues() {
    var fields = {}, counters = {};
    Array.prototype.forEach.call(
      document.querySelectorAll("input,select,textarea"),
      function (el) {
        var type = (el.type || "").toLowerCase();
        if (type === "password" || type === "file") return;
        var key = fieldKey(el, counters);
        if (!key) return;
        fields[key] = (type === "checkbox" || type === "radio")
          ? { checked: !!el.checked }
          : { value: el.value, scrollLeft: el.scrollLeft || 0,
              scrollTop: el.scrollTop || 0,
              dir: el.getAttribute("dir") || "" };
      });
    return fields;
  }
  function findFieldByKey(key) {
    if (key.charAt(0) === "#") return document.getElementById(key.slice(1));
    if (key.indexOf("branch:") === 0) {
      var p = key.split(":");
      return document.querySelector('[data-branch-check="' + cssEsc(p[1]) +
        '"][value="' + cssEsc(p.slice(2).join(":")) + '"]');
    }
    if (key.indexOf("choice-search:") === 0)
      return document.querySelector('[data-choice-search="' +
        cssEsc(key.slice(14)) + '"]');
    if (key.indexOf("name-index:") === 0) {
      var q = key.split(":");
      return document.querySelectorAll('[name="' + cssEsc(q[1]) + '"]')
        [Number(q[2]) || 0] || null;
    }
    if (key.indexOf("name:") === 0) {
      var n = key.split(":");
      return document.querySelector('[name="' + cssEsc(n[1]) +
        '"][value="' + cssEsc(n.slice(2).join(":")) + '"]');
    }
    if (key.indexOf("selector:") === 0) {
      try { return document.querySelector(key.slice(9)); } catch (e) {}
    }
    return null;
  }
  function applyFieldValues(fields, done) {
    var pending = false;
    Object.keys(fields || {}).forEach(function (key) {
      if (done[key]) return;
      var el = findFieldByKey(key);
      if (!el) { pending = true; return; }
      var f = fields[key];
      if ("checked" in f) el.checked = !!f.checked;
      else if (el.tagName === "SELECT" &&
               !Array.prototype.some.call(el.options, function (o) {
                 return o.value === f.value; })) { pending = true; return; }
      else {
        el.value = f.value;
        if (f.dir) el.setAttribute("dir", f.dir);
        if (el.id) {
          var item = document.querySelector('[data-choice-id="' + cssEsc(el.id) +
            '"][data-choice-value="' + cssEsc(String(f.value)) + '"]');
          if (item) {
            var label = document.querySelector('[data-choice-label="' + cssEsc(el.id) + '"]');
            if (label) label.textContent = item.getAttribute("data-choice-text");
            var primary = document.querySelector('[data-choice-primary="' + cssEsc(el.id) + '"]');
            if (primary) primary.textContent =
              item.getAttribute("data-choice-primary-text") ||
              item.getAttribute("data-choice-text");
            var meta = document.querySelector('[data-choice-meta="' + cssEsc(el.id) + '"]');
            if (meta) { meta.textContent = item.getAttribute("data-choice-meta-text") || "";
              meta.hidden = !meta.textContent; }
          }
        }
        if ((el.type || "").toLowerCase() !== "hidden")
          try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
        if (f.scrollLeft) el.scrollLeft = f.scrollLeft;
        if (f.scrollTop) el.scrollTop = f.scrollTop;
      }
      done[key] = true;
    });
    return pending;
  }
  function updateUnsafeToReload() {
    if (passwordRecovery || clockPhotoPreview || clockPhotoCapturing ||
        clockBusy || saleBusy || payItemBusy || manualClockBusy ||
        specialCommissionBusy || mapPickerBusy || resetBusy ||
        branchMapPicker || orgPickerOpen || inviteNoticeOpen)
      return true;
    if (backupState && backupState.busy) return true;
    if (Object.keys(inviteEmailState || {}).some(function (id) {
      return inviteEmailState[id] && inviteEmailState[id].busy;
    })) return true;
    if (typeof clockPhotoActionBusy !== "undefined" &&
        Object.keys(clockPhotoActionBusy || {}).length) return true;
    if (typeof localLoadingBusy === "function" && localLoadingBusy())
      return true;
    return !!document.querySelector(
      ".msgBoxBackdrop,.clockPhotoViewer,.branchMapBackdrop," +
      ".choiceSheetBackdrop:not([hidden]),.orgSheetBackdrop:not([hidden])");
  }
  window.__wgCanReloadForUpdate = function () {
    return !updateReloading && !serverCheckFailed &&
      !(WGSupa.user() && !spaces) && !updateUnsafeToReload();
  };
  function snapshotUpdateState() {
    try {
      captureFoldState();
      var fields = captureFieldValues();
      var ae = document.activeElement;
      var u = WGSupa.user();
      sessionStorage.setItem(updateRestoreKey, JSON.stringify({
        at: Date.now(), uid: (u && u.id) || "",
        orgTab: orgTab, selectedOrgId: selectedOrgId,
        selectedSpace: selectedSpace, language: lang(),
        theme: currentTheme(),
        sectionFoldOpen: sectionFoldOpen, memberFoldOpen: memberFoldOpen,
        detailsOpen: captureDetailsState(),
        reportClockOpen: reportClockOpen, reportSalesOpen: reportSalesOpen,
        reportPayItemsOpen: reportPayItemsOpen,
        reportDeductionsOpen: reportDeductionsOpen,
        reportAdditionsOpen: reportAdditionsOpen,
        reportClockShown: reportClockShown, reportSalesShown: reportSalesShown,
        reportPayItemsShown: reportPayItemsShown,
        reportDeductionsShown: reportDeductionsShown,
        reportAdditionsShown: reportAdditionsShown, listShown: listShown,
        clockPeriod: clockPeriod, clockOffset: clockOffset,
        clockRangeFrom: clockRangeFrom, clockRangeTo: clockRangeTo,
        reportSearchClock: reportSearchClock, reportSearchSales: reportSearchSales,
        clockBranchId: clockBranchId, clockBranchManual: clockBranchManual,
        reportPersonId: reportPersonId, reportPersonOrgId: reportPersonOrgId,
        editingSaleId: editingSaleId, editingManualClockId: editingManualClockId,
        editingPayItemId: editingPayItemId, editingOrgId: editingOrgId,
        editingMemberId: editingMemberId,
        editingBranchId: editingBranch && editingBranch.id || "",
        editingCustomRoleId: editingCustomRoleId,
        editingSpecialCommissionId: editingSpecialCommissionId,
        editingFinancialId: editingFinancialId,
        accessTypeSel: accessTypeSel, accessRoleSel: accessRoleSel,
        accessPersonSel: accessPersonSel,
        accessPersonTypeSel: accessPersonTypeSel,
        orgSearch: orgSearch, orgListSearch: orgListSearch,
        orgListShown: orgListShown, createOrgOpen: createOrgOpen,
        inviteNoticeOpen: inviteNoticeOpen,
        inviteNoticeShownFor: inviteNoticeShownFor,
        inviteNoticeId: inviteNoticeId,
        inviteDraft: inviteDraft, memberFilters: memberFilters,
        msg: msg, msgErr: msgErr, lastActionAnchor: lastActionAnchor,
        lastActionSection: lastActionSection,
        anchor: captureUpdateAnchor(), scrollBoxes: captureScrollBoxes(),
        scrollX: window.scrollX || 0, scrollY: window.scrollY || 0,
        fields: fields,
        focusId: (ae && ae.id) || "",
        focusSelector: ae ? updateStableSelector(ae) : "",
        selStart: ae && typeof ae.selectionStart === "number" ? ae.selectionStart : null,
        selEnd: ae && typeof ae.selectionEnd === "number" ? ae.selectionEnd : null
      }));
    } catch (e) {}
  }
  function revealUpdateRestore() {
    document.documentElement.classList.remove("wg-update-restore");
    if (!updateRestoreRevealAt) updateRestoreRevealAt = Date.now();
    if (!updateRestoreRevealed) {
      updateRestoreRevealed = true;
      /* Wallet leaves only now that tab/collapsibles/scroll are back. */
      if (typeof syncGlobalLoading === "function") syncGlobalLoading();
    }
  }
  function applyUpdateScrollAndFocus() {
    if (!updateRestore || updateRestoreUserMoved) return;
    var anchor = updateRestore.anchor || {};
    var el = null;
    if (anchor.selector) {
      try { el = document.querySelector(anchor.selector); } catch (e) {}
    }
    if (!el && anchor.section) el = document.getElementById(anchor.section);
    if (el) {
      var y = Math.max(80, Math.min(window.innerHeight * 0.38,
        window.innerHeight - 80));
      var target = window.scrollY + el.getBoundingClientRect().top -
        y - (anchor.offset || 0);
      window.scrollTo(updateRestore.scrollX || 0, Math.max(0, target));
    } else {
      window.scrollTo(updateRestore.scrollX || 0, updateRestore.scrollY || 0);
    }
    (updateRestore.scrollBoxes || []).forEach(function (box) {
      try {
        var b = document.querySelector(box.selector);
        if (b) { b.scrollLeft = box.left || 0; b.scrollTop = box.top || 0; }
      } catch (e) {}
    });
    var fe = updateRestore.focusId &&
      document.getElementById(updateRestore.focusId);
    if (!fe && updateRestore.focusSelector) {
      try { fe = document.querySelector(updateRestore.focusSelector); }
      catch (e) {}
    }
    if (fe && fe.focus && document.activeElement !== fe) {
      try { fe.focus({ preventScroll: true }); } catch (e) { fe.focus(); }
      if (updateRestore.selStart != null && fe.setSelectionRange)
        try { fe.setSelectionRange(updateRestore.selStart,
          updateRestore.selEnd == null ? updateRestore.selStart
            : updateRestore.selEnd); } catch (e) {}
    }
  }
  function restoreUpdateState() {
    if (!updateRestore) { revealUpdateRestore(); return; }
    if (serverCheckFailed) revealUpdateRestore();
    var u = WGSupa.user();
    if (updateRestore.uid && (!u || u.id !== updateRestore.uid)) {
      revealUpdateRestore(); return;
    }
    if (!updateRestoreStateDone) {
      updateRestoreStateDone = true;
      entryTabPending = false; entryFocusPending = false;
      if (updateRestore.reportPersonId) {
        reportPersonId = updateRestore.reportPersonId;
        reportPersonOrgId = updateRestore.reportPersonOrgId || "";
      }
      editingSaleId = updateRestore.editingSaleId || "";
      editingManualClockId = updateRestore.editingManualClockId || "";
      editingPayItemId = updateRestore.editingPayItemId || "";
      editingOrgId = updateRestore.editingOrgId || "";
      editingMemberId = updateRestore.editingMemberId || null;
      editingCustomRoleId = updateRestore.editingCustomRoleId || null;
      editingSpecialCommissionId =
        updateRestore.editingSpecialCommissionId || "";
      editingFinancialId = updateRestore.editingFinancialId || null;
      if (updateRestore.accessTypeSel) accessTypeSel = updateRestore.accessTypeSel;
      if (updateRestore.accessRoleSel) accessRoleSel = updateRestore.accessRoleSel;
      if (updateRestore.accessPersonSel) accessPersonSel = updateRestore.accessPersonSel;
      if (updateRestore.accessPersonTypeSel)
        accessPersonTypeSel = updateRestore.accessPersonTypeSel;
      if (typeof updateRestore.orgSearch === "string")
        orgSearch = updateRestore.orgSearch;
      if (typeof updateRestore.orgListSearch === "string")
        orgListSearch = updateRestore.orgListSearch;
      if (updateRestore.orgListShown) orgListShown = updateRestore.orgListShown;
      createOrgOpen = !!updateRestore.createOrgOpen;
      inviteNoticeOpen = !!updateRestore.inviteNoticeOpen;
      inviteNoticeShownFor = updateRestore.inviteNoticeShownFor || "";
      inviteNoticeId = updateRestore.inviteNoticeId || "";
      clockBranchId = updateRestore.clockBranchId || clockBranchId;
      clockBranchManual = !!updateRestore.clockBranchManual;
      if (updateRestore.inviteDraft) inviteDraft = updateRestore.inviteDraft;
      if (updateRestore.memberFilters) memberFilters = updateRestore.memberFilters;
      msg = updateRestore.msg || ""; msgErr = !!updateRestore.msgErr;
      lastActionAnchor = updateRestore.lastActionAnchor || "";
      lastActionSection = updateRestore.lastActionSection || "";
      shownMsgSeq = msgSeq;
      if (updateRestore.theme && THEMES.indexOf(updateRestore.theme) >= 0) {
        savePref("theme", updateRestore.theme); applyTheme();
      }
    }
    if (updateRestore.editingBranchId && !editingBranch &&
        branchRows && branchRows.length) {
      editingBranch = branchRows.filter(function (b) {
        return b.id === updateRestore.editingBranchId;
      })[0] || null;
      if (editingBranch) {
        memberFoldOpen.addBranchFold = true;
        setTimeout(render, 0);
      }
    }
    applyDetailsState(updateRestore.detailsOpen);
    var pending = applyFieldValues(updateRestore.fields || {},
      updateRestoreFieldsDone);
    if (!u || spaces) {
      applyUpdateScrollAndFocus();
      requestAnimationFrame(function () {
        applyDetailsState(updateRestore && updateRestore.detailsOpen);
        applyUpdateScrollAndFocus();
        revealUpdateRestore();
        [50, 180, 500, 1100].forEach(function (ms) {
          setTimeout(function () {
            if (!updateRestore || updateRestoreUserMoved) return;
            applyDetailsState(updateRestore.detailsOpen);
            applyUpdateScrollAndFocus();
          }, ms);
        });
      });
    }
    if (!pending && (!u || spaces)) {
      var keep = updateRestore;
      setTimeout(function () {
        if (updateRestore === keep) {
          updateRestore = null;
          try { sessionStorage.removeItem(updateRestoreKey); } catch (e) {}
          revealUpdateRestore();
        }
      }, 1600);
    }
  }
  function currentAppVersion() {
    if (typeof WG_APP_VERSION !== "undefined" && WG_APP_VERSION)
      return String(WG_APP_VERSION);
    var el = document.getElementById("versionLabel");
    var m = el && String(el.textContent || "").match(/([0-9]+\.[0-9]+)/);
    return m ? m[1] : "";
  }
  function versionIsNewer(next, current) {
    var a = String(next || "").split(".").map(Number);
    var b = String(current || "").split(".").map(Number);
    if (!a.length || !b.length || a.some(isNaN) || b.some(isNaN)) return false;
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return false;
  }
  var versionCheckBusy = false;
  var versionCheckStartedAt = 0, versionCheckHiddenAt = 0;
  var versionCheckController = null, versionCheckGeneration = 0;
  var pendingUpdateVersion = "", pendingUpdateTimer = null;
  var lastVersionFallbackCheck = 0;
  function schedulePendingUpdate() {
    if (pendingUpdateTimer || !pendingUpdateVersion) return;
    pendingUpdateTimer = setTimeout(function () {
      pendingUpdateTimer = null;
      if (document.hidden || !pendingUpdateVersion) return;
      reloadForAppUpdate(pendingUpdateVersion);
    }, 500);
  }
  function reloadForAppUpdate(nextVersion) {
    /* Canonical version only, and only reload for a newer build.
       A stale localized label must never cause a reload loop that
       leaves a signed-in user on the blank server-check screen. */
    if (!versionIsNewer(nextVersion, currentAppVersion())) return;
    /* Never reload into a failed/empty startup or mid camera/modal/
       busy write; remember the update and retry every 500ms while
       visible instead of waiting for the next 2s check + refetch.
       Davoud Dec 27: on return to the app the refresh must land
       within about 2 seconds once the new version is served. */
    if (updateReloading || serverCheckFailed ||
        (WGSupa.user() && !spaces) || updateUnsafeToReload()) {
      pendingUpdateVersion = String(nextVersion);
      schedulePendingUpdate();
      return;
    }
    pendingUpdateVersion = "";
    updateReloading = true;
    snapshotUpdateState();
    /* Show the coin wallet for the refresh itself, then reload at
       once. Waiting for serviceWorker reg.update() here added an
       app-side delay (up to the old 3s fallback); the shell is
       network-first and version.json bypasses the SW cache, so a
       plain reload picks the new build. One painted frame lets the
       wallet appear before the page goes away. */
    if (!updateRestore) updateRestore = { at: Date.now() };
    updateRestoreRevealed = false;
    if (typeof syncGlobalLoading === "function") syncGlobalLoading();
    requestAnimationFrame(function () {
      setTimeout(function () { location.reload(); }, 30);
    });
  }
  function fetchVersionText(path, ctrl) {
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 1800) : null;
    return fetch(path + "?wg-check=" + Date.now() + "-" +
        Math.random().toString(36).slice(2),
        { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (timer) clearTimeout(timer); return r; },
        function (e) { if (timer) clearTimeout(timer); throw e; })
      .then(function (r) { return r && r.ok ? r.text() : ""; });
  }
  function checkAppVersion(allowFallback, forceFresh) {
    if (updateReloading || document.hidden) return Promise.resolve();
    if (versionCheckBusy) {
      /* Android freezes the page in the background: a check started
         before hiding can sit pending with its abort timer frozen,
         and every resume handler then no-ops on the busy flag until
         the dead fetch settles (the ~15s return delay). On resume,
         abort that stale check and start a fresh one at once. */
      var stale = versionCheckStartedAt < versionCheckHiddenAt ||
        Date.now() - versionCheckStartedAt > 2500;
      if (!forceFresh || !stale) return Promise.resolve();
      versionCheckGeneration++;
      if (versionCheckController) {
        try { versionCheckController.abort(); } catch (e) {}
      }
      versionCheckBusy = false;
    }
    var generation = ++versionCheckGeneration;
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    versionCheckBusy = true;
    versionCheckStartedAt = Date.now();
    versionCheckController = ctrl;
    return fetchVersionText("version.json", ctrl)
      .then(function (text) {
        if (generation !== versionCheckGeneration) return null;
        var data = null;
        try { data = JSON.parse(String(text || "")); } catch (e) {}
        var next = data && String(data.version || "");
        if (/^[0-9]+\.[0-9]+$/.test(next)) {
          reloadForAppUpdate(next);
          return null;
        }
        /* Missing/invalid version.json: use the old app.js source only
           on the 30-second/return-to-app path, never every 2 seconds. */
        if (!allowFallback || Date.now() - lastVersionFallbackCheck < 30000)
          return null;
        lastVersionFallbackCheck = Date.now();
        return fetchVersionText("app.js", ctrl).then(function (appText) {
          if (generation !== versionCheckGeneration) return;
          var m = String(appText || "").match(
              /WG_APP_VERSION\s*=\s*"([0-9]+\.[0-9]+)"/) ||
            String(appText || "").match(
              /version:"(?:Version|DEV|ورژن|Versiyon) ([0-9]+\.[0-9]+)"/);
          if (m) reloadForAppUpdate(m[1]);
        });
      })
      .catch(function () { /* offline/invalid/aborted: retry on a later check */ })
      .then(function () {
        if (generation === versionCheckGeneration) {
          versionCheckBusy = false; versionCheckController = null;
        }
      });
  }
  function resumeVersionCheck() {
    if (document.hidden) return;
    if (pendingUpdateVersion) reloadForAppUpdate(pendingUpdateVersion);
    checkAppVersion(true, true);
    startVersionCheckTimer();
  }
  if (navigator.serviceWorker)
    navigator.serviceWorker.addEventListener("controllerchange", snapshotUpdateState);
  function resumeServerRetry() {
    if (!serverCheckFailed || serverCheckBusy || passwordRecovery) return;
    if (serverRetryTimer) { clearTimeout(serverRetryTimer); serverRetryTimer = null; }
    checkServerAndLoad({background:true});
  }
  setInterval(function () {
    checkAccountGuard(); checkAppVersion(true);
    if (!document.hidden) startVersionCheckTimer();
    /* iOS may suspend/kill retry timers in the background; the
       periodic check is the recovery path, with no attempt cap. */
    if (serverCheckFailed && !serverRetryTimer) resumeServerRetry();
  }, 30000);
  var versionCheckTimer = null;
  function startVersionCheckTimer() {
    if (versionCheckTimer || document.hidden) return;
    versionCheckTimer = setInterval(function () {
      if (document.hidden) { stopVersionCheckTimer(); return; }
      checkAppVersion(false);
    }, 2000);
  }
  function stopVersionCheckTimer() {
    if (!versionCheckTimer) return;
    clearInterval(versionCheckTimer);
    versionCheckTimer = null;
  }
  startVersionCheckTimer();
  window.addEventListener("pagehide", function () {
    versionCheckHiddenAt = Date.now(); stopVersionCheckTimer();
  });
  document.addEventListener("freeze", function () {
    versionCheckHiddenAt = Date.now(); stopVersionCheckTimer();
  });
  document.addEventListener("resume", resumeVersionCheck);
  /* No blur stop: a visible app that merely lost window focus
     (keyboard, split screen, system sheet) is still on screen and
     must keep the 2s check. Hidden/pagehide/freeze stop it. */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      versionCheckHiddenAt = Date.now(); stopVersionCheckTimer(); return;
    }
    checkAccountGuard(); resumeVersionCheck(); resumeServerRetry();
  });
  window.addEventListener("online", resumeServerRetry);
  window.addEventListener("focus", function(){ checkAccountGuard(); resumeVersionCheck();
    resumeServerRetry();
    /* ورژن 2.45: invite permission changed in settings (or a
       per-person exception) shows/hides دعوت‌ها on return to the
       portal, without reopening the app. Skip while typing. */
    var ae=document.activeElement;
    if(spaces && WGSupa.user() && !(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)) &&
       Date.now()-lastFocusLoad>30000){ lastFocusLoad=Date.now(); loadSpaces(); }
  });
  window.addEventListener("pageshow", function(){ checkAccountGuard(); resumeVersionCheck(); resumeServerRetry(); });
  window.addEventListener("wg-account-blocked", function () { passwordRecovery = false; forgotPassword = false; resetBusy = false; enterBlockedAccount(); });
  window.addEventListener("wg-account-deleted", function () { forceSignOut("deleted"); });
  function scheduleServerRetry() {
    if (serverRetryTimer || passwordRecovery || !serverCheckFailed) return;
    /* No attempt cap: a temporary iPhone/Supabase failure must keep
       recovering in the background. Backoff caps at one minute. */
    var delays = [2000, 5000, 10000, 20000, 30000, 60000];
    var delay = delays[Math.min(serverRetryAttempt++, delays.length - 1)];
    serverRetryTimer = setTimeout(function () {
      serverRetryTimer = null;
      if (serverCheckFailed && !document.hidden)
        checkServerAndLoad({background:true});
      else if (serverCheckFailed) scheduleServerRetry();
    }, delay);
  }
  function clearServerRetry() {
    serverRetryAttempt = 0;
    if (serverRetryTimer) {
      clearTimeout(serverRetryTimer); serverRetryTimer = null;
    }
  }
  function checkServerAndLoad(options) {
    if (serverCheckBusy) return Promise.resolve(null);
    serverCheckBusy = true;
    var background = !!(options && options.background);
    /* Signed-in startup goes straight to the real data load. The
       extra health + tables probes were sequential gates: a slow
       Supabase auth-settings response (measured ~15s cold, at the
       request abort limit) failed startup before any content load. */
    if (WGSupa.user() && !passwordRecovery) {
      return Promise.resolve(loadSpaces()).then(function (v) {
        serverCheckBusy = false; return v;
      }, function (e) { serverCheckBusy = false; throw e; });
    }
    var doneFullLoading = background ? null : beginFullLoading();
    if (!background && !spaces) serverCheckFailed = false;
    statusKey = "checking"; status = t(statusKey); render();
    return WGSupa.health().then(function () { return WGSupa.tablesReady(); })
      .then(function (ready) {
        if (!ready) {
          serverCheckFailed = true;
          statusKey = "tablesMissing"; status = t(statusKey); render();
          scheduleServerRetry();
          return null;
        }
        clearServerRetry();
        serverCheckFailed = false;
        statusKey = "connected"; status = t(statusKey); render();
        return loadSpaces();
      })
      .catch(function (e) {
        if (e && e.sessionExpired) {
          clearServerRetry();
          spaces = null; serverCheckFailed = false;
          statusKey = "connected"; status = t(statusKey);
          msgSeq++;msg = t("sessionExpired"); msgErr = true;
          if (WGSupa.user()) return WGSupa.signOut().catch(function(){}).then(render);
          render(); return null;
        }
        /* Preserve any existing content/session/form state. */
        serverCheckFailed = true;
        statusKey = ""; status = friendly(e); render();
        scheduleServerRetry();
        if (WGSupa.user()) checkAccountGuard();
        return null;
      }).then(function (v) {
        serverCheckBusy = false;
        if (doneFullLoading) doneFullLoading();
        return v;
      }, function (e) {
        serverCheckBusy = false;
        if (doneFullLoading) doneFullLoading();
        throw e;
      });
  }
  function loadSpaces() {
    var hadSpaces = !!spaces;
    var doneFullLoading = (!hadSpaces && WGSupa.user() && !passwordRecovery) ? beginFullLoading() : null;
    /* Keep serverCheckFailed during a background retry so the
       shell/content stays visible with the small wallet overlay;
       only the first attempt uses the full-load wallet. */
    loadUserPrefs();
    var u = WGSupa.user(); if (!u) { spaces = null; render(); return Promise.resolve(); }
    if (passwordRecovery) { render(); return Promise.resolve(); }
    /* Blocked account enters signed in, but no organization loads. */
    return WGSupa.checkAccount().catch(function () { return {}; }).then(function (r) {
        if (!r || (!r.blocked && !r.deleted && !r.sessionInvalid)) {
          accountBlocked = false; accountGuardDone = false; return null;
        }
        if (r.blocked) {
          enterBlockedAccount();
          var blockedErr = new Error("blocked");
          blockedErr.accountBlocked = true; throw blockedErr;
        }
        return forceSignOut("deleted").then(function () {
          var err = new Error("deleted");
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
          Promise.all(mine.filter(function(o){return o.id===selectedOrgId;}).map(function(o){
            return Promise.all([
              WGSupa.effectiveInviteMessageSettings(o.id)
                .then(function(v){ o.inviteMessageSettings=v||null; })
                .catch(function(){ o.inviteMessageSettings=null; }),
              spaces.owner?Promise.resolve():WGSupa.effectiveInviteRoles(o.id)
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
        if(entryTabPending){
          var entryTabs=bottomTabs();
          orgTab=entryTabs.some(function(tab){return tab[0]==="clock";})?"clock":entryTabs[0][0];
          entryTabPending=false; entryFocusPending=true;
          savePref("org-tab",orgTab);
        }
        if (selectedOrgId) { recentOrgIds=WGOrgSearch.touchRecent(recentOrgIds,selectedOrgId,8); saveOrgPrefs(); }
        clearServerRetry(); serverCheckFailed = false;
        return loadOrgData().then(render);
      })
      .catch(function (e) {
        if (e && e.accountBlocked) return;
        if (e && e.sessionExpired) {
          spaces = null; branchRows = []; inviteRows = []; myInviteRows = []; financialRows = []; inviteNoticeOpen=false; inviteNoticeShownFor=""; inviteNoticeId="";
          serverCheckFailed = false; statusKey="connected"; status = t(statusKey); msgSeq++;msg = t("sessionExpired"); msgErr = true;
          if (WGSupa.user()) return WGSupa.signOut().catch(function(){}).then(render);
          render(); return;
        }
        if (!hadSpaces && !spaces) {
          serverCheckFailed = true;
          statusKey = ""; status = friendly(e); render();
          scheduleServerRetry(); return;
        }
        /* Existing or newly loaded content stays on screen; only a
           small in-place retry note is added above it. */
        serverCheckFailed = true;
        statusKey = ""; status = friendly(e); render();
        scheduleServerRetry(); return;
      }).then(function (v) { if (doneFullLoading) doneFullLoading(); return v; },
        function (e) { if (doneFullLoading) doneFullLoading(); throw e; });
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
    WGSupa.createOrganization(name, null, {sharedLanguage:newOrgLang,organizationLanguage:newOrgLang,inviteTemplateLang:newOrgLang})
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
            payroll_rules:{sharedLanguage:newOrgLang,organizationLanguage:newOrgLang,inviteTemplateLang:newOrgLang} });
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
  document.addEventListener("wg-lang-change", function(){ if(statusKey)status=t(statusKey); else if(status)status=""; msg=""; msgErr=false; inviteEmailState={}; if(typeof backupState!=="undefined")backupState.status=""; render(); });
  serverCheckFailed=false; statusKey="checking"; status = t(statusKey); render();
  if (inviteLink && WGSupa.user()) clearInviteParam();
  else if (!inviteLink && !WGSupa.user()) {
    var doneBootstrapLoading = beginFullLoading();
    WGSupa.appNeedsBootstrap().then(function (needed) {
      bootstrapNeeded = needed === true;
      if (bootstrapNeeded) { mode = "up"; inviteLogin = false; }
      render();
    }).catch(function () { bootstrapNeeded = false; render(); })
      .then(doneBootstrapLoading, doneBootstrapLoading);
  }
  else if (inviteLink) {
    var doneInviteLoading = beginFullLoading();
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
    }).then(doneInviteLoading, doneInviteLoading);
  }
  /* Returning from a confirmation-email link signs the user in directly. */
  var doneRedirectLoading = beginFullLoading();
  WGSupa.captureRedirect().then(function (r) {
    if (r && r.error) { msgSeq++;msg = friendly({message:r.error}); msgErr = true; render(); }
    else if (r && r.signedIn && r.recovery) {
      clearInviteParam(); passwordRecovery = true; forgotPassword = false;
      keep.email = (r.user && r.user.email) || keep.email;
      msgSeq++;msg = ""; msgErr = false; render();
      /* Immediate existence/block check; the 30-second guard keeps
         checking while the reset form is open. */
      checkAccountGuard();
    }
    else if (r && r.signedIn) { clearInviteParam(); render(); loadSpaces(); }
  }).catch(function () {}).then(doneRedirectLoading, doneRedirectLoading);
  checkServerAndLoad();
})();
