# السبطين | ملفات GitHub

هذه حزمة واجهة الموقع. فك الضغط وارفع محتويات الحزمة إلى جذر مستودع `bunyan` في GitHub على فرع `main`.

## ربط واجهة السبطين

بعد تهيئة مشروع Supabase باستخدام الحزمة المنفصلة `Bunyan-Supabase.zip`، ضع عنوان المشروع والمفتاح المنشور في `config.js`:

- `supabaseUrl` لقيمة **Project URL**.
- `publishableKey` لقيمة **Publishable key**.

واجهة السبطين تعرض أن الموقع بانتظار التهيئة إلى أن تضيف القيمتين. كلمة مرور قاعدة البيانات ومفاتيح الخدمة تبقى في Supabase.

## نشر الواجهة

1. ارفع الملفات المستخرجة مباشرةً إلى جذر المستودع. إذا رفعت الملفات سابقاً، حدّث `index.html` و`auth.js` و`leaflet.css` و`README.md`.
2. داخل المستودع افتح **Settings → Pages** واختَر **Deploy from a branch**.
3. اختَر **main** و **/ (root)** واضغط **Save**. افتح رابط **Visit site** بعد اكتمال النشر.

استخدم رابط الموقع كـ **Site URL** في Supabase وأضف رابط `index.html` إلى **Redirect URLs** إذا فعّلت الاسترجاع بالبريد.

## سياسة الخصوصية

ارفع `privacy-policy.html` إلى جذر المستودع. رابطها بعد النشر هو [سياسة خصوصية السبطين](https://hakarblaa.github.io/bunyan/privacy-policy.html).
بريد الدعم المنشور في الصفحة هو `basr66887@gmail.com`. رابط طلب حذف الحساب هو [قسم طلب حذف الحساب](https://hakarblaa.github.io/bunyan/privacy-policy.html#account-deletion).
