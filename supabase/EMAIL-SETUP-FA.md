# راه‌اندازی ارسال ایمیل دعوت از خود Gmail

ایمیل دعوت از جیمیل مخصوص برنامه،
payroll.elda.register@gmail.com، فرستاده می‌شود؛ نه از ایمیل
شخصی‌تان. فقط دعوت‌نامه‌های خودتان (مدیر برنامه) از این راه
می‌رود؛ مدیرهای مجموعه‌ها دکمه‌ی ارسال ایمیل ندارند و فقط متن
دعوت را کپی یا اشتراک‌گذاری می‌کنند.

رمز برنامه (App Password) را هرگز در چت نفرستید و از فرم
پرشده‌ی Secrets عکس نگیرید؛ فقط داخل Supabase ذخیره می‌شود.

## ۱. رمز برنامه در جیمیل جدید

1. با payroll.elda.register@gmail.com وارد حساب گوگل شوید.
2. تایید دو مرحله‌ای (2-Step Verification) را برای این حساب
   روشن کنید؛ بدون آن رمز برنامه ساخته نمی‌شود.
3. به https://myaccount.google.com/apppasswords بروید.
4. نامش را Payroll بگذارید و Create را بزنید.
5. رمز ۱۶ حرفی را نگه دارید؛ فقط همین یک بار نشان داده می‌شود.

## ۲. ذخیره در Supabase

در Supabase، پروژه‌ی workhours-group را باز کنید، بعد
Edge Functions > Secrets و این سه مورد را ذخیره کنید:

- GMAIL_USER = payroll.elda.register@gmail.com
- GMAIL_APP_PASSWORD = همان رمز ۱۶ حرفی، بدون فاصله
- MAIL_FROM_NAME = Payroll

اگر قبلا رمزهای Brevo را ذخیره کرده‌اید، دیگر لازم نیستند و
می‌توانید BREVO_API_KEY و MAIL_FROM_EMAIL را پاک کنید.

## ۳. به‌روزرسانی تابع ارسال

1. در Supabase به Edge Functions بروید و send-invite-email را
   باز کنید.
2. در زبانه‌ی Code همه‌ی کد فعلی را پاک کنید و کد تازه را کامل
   بچسبانید:
   https://raw.githubusercontent.com/ddehvan/workhours-group/main/supabase/functions/send-invite-email/index.ts
3. Deploy updates را بزنید. بررسی ورود (JWT verification)
   روشن بماند.

## ۴. تست

در Payroll با حساب مدیر برنامه، کنار یکی از دعوت‌های در
انتظارِ خودتان دکمه‌ی «ارسال ایمیل» را بزنید. ایمیل باید از
Payroll <payroll.elda.register@gmail.com> برسد و در پوشه‌ی
Sent همان جیمیل هم دیده شود؛ پوشه‌ی Spam گیرنده را هم نگاه
کنید.

اگر خطا آمد، متن خطای داخل برنامه را همین‌جا بفرستید. رمز
برنامه را نفرستید.
