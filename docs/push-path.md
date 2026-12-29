# مسار الإشعارات من السيرفر للموبايل

المسار كامل ومتّصل. الملف ده بيوصف كل حلقة فيه، عشان أي حد يعدّل فيه بعد كده
يعرف يختبر من غير ما يخمّن.

## الحلقات

1. **المشتركون**: `src/lib/notifications.ts` بيطلب الإذن من زرار (الإعدادات أو
   صفحة التنبيهات)، بيعمل `pushManager.subscribe` بمفتاح VAPID العام، وبيحفظ
   الصف في `push_subscriptions` عن طريق `save_push_subscription_v2`.
   - المفتاح العام مكرر في تلات أماكن ولازم يفضلوا متطابقين:
     `src/lib/vapid.ts`، `public/push-sw.js`، `api/send-push.js`.
2. **التريجر**: أي صف جديد في `push_outbox` (من `drive_watch_apply` لماتريال
   جديد، أو من تريجر التدريبات/الإعلانات) بينادي `net.http_post` على
   `/api/send-push` ومعاه `id` و`secret` الصف (`docs/sql/push.sql`).
3. **الإرسال**: `api/send-push.js` بيسحب الصف بـ`push_claim`، بياخد
   الاشتراكات المطابقة، وبيبعت بـ`web-push` بالمفتاح الخاص
   (`VAPID_PRIVATE_KEY` في Vercel)، وبيسجّل النتيجة بـ`push_finish` وبيشيل
   الاشتراكات الميتة بـ`push_prune`.
4. **الاستقبال**: الـservice worker اللي المتصفح بيشغّله هو `dist/sw.js` اللي
   Workbox بيولّده. أول سطر فيه `importScripts('/push-sw.js')`، فالـ`push`
   و`notificationclick` و`pushsubscriptionchange` اللي في `public/push-sw.js`
   بيشتغلوا جواه. **مفيش `public/sw.js`** — أي worker تاني مش بينزل للمستخدم.
5. **الفتح**: ضغطة على الإشعار بتفتح رابط التنبيه. رابط برّه المنصة (ماتريال
   على Drive) بيتفتح في تاب جديد؛ الروابط الداخلية بتتنقل في التاب المفتوح.

## اختبار بحقيقي

1. من الإعدادات في المتصفح: فعّل الإشعارات (ده الضغط الوحيد المطلوب، مرة
   واحدة للجهاز). لازم الصف يظهر في `push_subscriptions`.
2. ارفع ملف في فولدر مادة على Drive **اتفحص قبل كده** (شوف تحت).
3. خلال ٥ دقايق الجدولة بتنادي `/api/scan-drive`، و`drive_watch_apply`
   بيكتب صف في `push_outbox`، والتريجر بيبعت.
4. المتابعة: `select * from push_outbox order by created_at desc limit 5;`
   العمود `result` بيقول كام اتبعت وكام فشل.

### الفخ: أول فحص للفولدر مش بيبعت

أول فحص ناجح لأي فولدر بيسجّل اللي موجود كـbaseline من غير إشعار. الفولدرات
المزروعة ١٨٨ فولدر والجدولة بتفحص ١٢ كل ٥ دقايق، فممكن فولدر لسه ما اتفحصش
يكون لسه في طور البذر. قبل اختبار الرفع:

```sql
select folder_id, baseline_done, last_scan_at from drive_watch
 where folder_id = '<id الفولدر>';
```

لازم `baseline_done = true` قبل ما تتوقع إشعار من أول ملف.

### فحص سريع للمفتاح على السيرفر

`GET https://dtu-app.vercel.app/api/send-push` بيرجّع
`key_pairs_with_public_key: true` لو المفتاح الخاص في Vercel مطابق للمفتاح
العام اللي في الكود. لو `false`، كل إرسال هيرجع 403 من خدمة البوش.
