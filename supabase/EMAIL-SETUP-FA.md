# راه‌اندازی ارسال ایمیل دعوت با Gmail شخصی

این تنظیم یک‌باره است. بعد از آن، دکمه‌ی «ارسال دعوت» در Payroll ایمیل را
از david.dehvan@gmail.com می‌فرستد. رمز برنامه را هرگز در چت نفرستید؛
فقط داخل Supabase ذخیره می‌شود.

## ۱. رمز برنامه‌ی گوگل

1. با david.dehvan@gmail.com وارد شوید و مطمئن شوید تأیید دومرحله‌ای
   (2-Step Verification) روشن است.
2. این صفحه را باز کنید: https://myaccount.google.com/apppasswords
3. نامش را Payroll بگذارید و Create را بزنید.
4. رمز ۱۶ حرفی را نگه دارید؛ فقط همین یک بار نشان داده می‌شود.

## ۲. ذخیره‌ی رمز در Supabase

در Supabase، پروژه‌ی workhours-group را باز کنید، بعد
Edge Functions > Secrets و این سه مورد را ذخیره کنید:

- GMAIL_USER = david.dehvan@gmail.com
- GMAIL_APP_PASSWORD = رمز ۱۶ حرفی، بدون فاصله
- MAIL_FROM_NAME = Davoud Dehvan

## ۳. ساخت تابع ارسال

1. در Supabase به Edge Functions بروید و Deploy a new function را بزنید.
2. گزینه‌ی Via Editor را انتخاب کنید.
3. نام تابع را دقیقاً send-invite-email بگذارید.
4. کد فایل functions/send-invite-email/index.ts را کامل بچسبانید.
5. Deploy را بزنید. بررسی ورود (JWT verification) روشن بماند.

## ۴. تست

در Payroll، کنار دعوت در انتظارِ dehvan.davoud@gmail.com دکمه‌ی
«ارسال ایمیل» را بزنید. ایمیل باید از david.dehvan@gmail.com به آن
آدرس برسد؛ پوشه‌ی Spam را هم نگاه کنید.

اگر خطا آمد، متن خطای داخل برنامه را همین‌جا بفرستید. رمز برنامه را
نفرستید.
