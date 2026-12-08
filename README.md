# بنيان | ملفات GitHub

هذه حزمة واجهة الموقع. فك الضغط وارفع محتويات الحزمة إلى جذر مستودع `bunyan` في GitHub على فرع `main`.

## ربط واجهة بنيان

بعد تهيئة مشروع Supabase باستخدام الحزمة المنفصلة `Bunyan-Supabase.zip`، ضع عنوان المشروع والمفتاح المنشور في `js/config.js`:

- `supabaseUrl` لقيمة **Project URL**.
- `publishableKey` لقيمة **Publishable key**.

واجهة بنيان تعرض أن الموقع بانتظار التهيئة إلى أن تضيف القيمتين. كلمة مرور قاعدة البيانات ومفاتيح الخدمة تبقى في Supabase.

## نشر الواجهة

1. ارفع `index.html` و`assets/` و`js/` و`vendor/` وملف `.nojekyll` الموجود مع الحزمة.
2. داخل المستودع افتح **Settings → Pages** واختَر **Deploy from a branch**.
3. اختَر **main** و **/ (root)** واضغط **Save**. افتح رابط **Visit site** بعد اكتمال النشر.

استخدم رابط الموقع كـ **Site URL** في Supabase وأضف رابط `index.html` إلى **Redirect URLs** إذا فعّلت الاسترجاع بالبريد.
