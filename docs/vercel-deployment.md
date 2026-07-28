# نشر وصال على Vercel

## حدود النسخة الحالية

هذا المستودع يحتوي مصادقة Firebase وملفات Firestore وربط العائلة والطلبات
الحية وتنبيهات OneSignal. مسارات التنبيه تعمل على Node.js وتستخدم Firebase
Admin بصورة كسولة وقت الطلب.

مشروع Vercel الصحيح هو `assistive-communication` المرتبط بمستودع
`ff7hpp/assistive-communication`. تحقق من اسم المشروع والنطاق قبل كل نشر.

## متغيرات الإنتاج

أضف متغيرات Firebase Web التالية إلى Production وPreview:

```text
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_ONESIGNAL_APP_ID
```

هذه القيم عامة بطبيعتها وتُضمّن في حزمة المتصفح. لا تستخدمها لبيانات سرية.

أضف الأسماء التالية إلى Production كمتغيرات Sensitive:

```text
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
ONESIGNAL_APP_API_KEY
APP_BASE_URL
```

`APP_BASE_URL` هو أصل الإنتاج الكامل مثل `https://wesal.example`، دون مسار.
لا تضع `ONESIGNAL_APP_API_KEY` أو مفاتيح Firebase Admin في متغير
`NEXT_PUBLIC_*`.

يمكن لصق `FIREBASE_PRIVATE_KEY` متعدد الأسطر كما هو. إذا حفظته بسطر واحد،
استبدل فواصل الأسطر بـ `\n` الحرفية؛ وحدة التحقق تعيدها إلى أسطر فعلية.
لا تضع ملف JSON لحساب الخدمة في المستودع أو Vercel.

## استيراد المستودع

1. افتح Vercel Dashboard واختر Add New ثم Project.
2. استورد `ff7hpp/assistive-communication`، وليس `ff7hpp/WEB`.
3. اترك Root Directory على `.` لأن `package.json` في جذر المستودع.
4. تأكد أن Framework Preset هو Next.js.
5. أضف متغيرات Firebase Web العامة إلى Production وPreview. استخدم تطبيق
   OneSignal منفصلاً لكل أصل Preview؛ لا تنسخ App ID الإنتاج إلى أصل مختلف.
6. أضف أسرار Firebase Admin وOneSignal و`APP_BASE_URL` إلى Production.
7. اضغط Deploy.
8. افتح Deployment ثم Domains وانسخ نطاق Production النهائي.

Vercel ينشئ HTTPS تلقائياً. بعد تغيير أي متغير، افتح Deployments واختر
Redeploy؛ متغيرات `NEXT_PUBLIC_*` تُضمّن وقت البناء ولا تتغير في نسخة منشورة
بدون بناء جديد. يفشل بناء الإنتاج عمداً إذا غاب إعداد Firebase العام المطلوب،
ويعرض أسماء المتغيرات الناقصة فقط دون قيمها. غياب
`NEXT_PUBLIC_ONESIGNAL_APP_ID` لا يكسر البناء، لكنه يعرض حالة تعذر التفعيل
ويعطل التنبيهات بأمان.

## إعداد Firebase

1. Firebase Console ثم Authentication ثم Sign-in method:
   - فعّل Anonymous.
   - فعّل Email/Password.
2. Authentication ثم Settings ثم Authorized domains:
   - أضف نطاق Vercel النهائي بدون `https://` أو مسار.
3. تأكد أن قيم Web SDK تخص مشروع Firebase نفسه.
4. انشر قواعد Firestore والفهارس من جذر المستودع:

   ```powershell
   firebase login
   firebase deploy --only firestore --project <firebase-project-id>
   ```

الأمر يستبدل قواعد Firestore المنشورة بالقواعد المحلية. راجع المشروع المحدد
قبل التنفيذ. لا توجد `.firebaserc` مثبتة في المستودع عمداً.

## اختبار الإنتاج

1. افتح نطاق Production في Android Chrome وWindows من شبكتين مختلفتين.
2. أنشئ مستخدماً مجهولاً وتأكد من الوصول إلى `/patient`.
3. أغلق المتصفح وافتحه، وتأكد من استعادة الجلسة بدون إعادة إنشاء الملف.
4. أنشئ حساب فرد عائلة بالبريد وكلمة المرور، ثم سجّل الخروج والدخول.
5. تأكد أن مسارات المستخدم وفرد العائلة ترفض الدور الخطأ.
6. أنشئ رمزاً من جهاز المستخدم، واربطه من حساب فرد العائلة قبل انتهاء عشر
   دقائق، ثم تحقق من ظهوره في القائمتين.
7. تأكد أن الرمز المستخدم أو المنتهي لا يعمل، وأن إنشاء رمز جديد يلغي القديم.
8. فعّل تنبيهات مقدم الرعاية، أرسل تنبيهاً تجريبياً، ثم اختبر طلباً حقيقياً
   والمتصفح في الخلفية.
9. افحص Network وConsole: لا رموز Firebase خام، لا مراحل داخلية، لا tokens.
10. تحقق من الرؤوس:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy`
   - `Strict-Transport-Security`
11. اختبر الواجهة على الهاتف والكمبيوتر.

راجع `docs/onesignal-android-testing.md` لإعداد لوحة OneSignal والاختبار
الكامل على Android.

قبل النشر وبعده شغّل `npm run verify:system`. ملف `.vercelignore` يستبعد
ملفات البيئة والآثار المحلية من حزمة النشر. لا تعتبر البناء دليلاً على وصول
Push؛ يلزم اشتراك متصفح حقيقي ووصول تنبيه موجّه لذلك الجهاز.

## التراجع والمراقبة

- راقب Vercel Runtime Logs بعد النشر، مع عدم تسجيل tokens أو أسرار.
- عند خطأ إنتاجي، استخدم Rollback على آخر Deployment مستقر.
- أعد اختبار المصادقة وقراءة الملفات بعد التراجع.
- Content Security Policy مؤجل إلى سياسة Report-Only تُختبر مع Firebase
  وOneSignal قبل فرضها.

## مصادر رسمية

- [Vercel Git deployments](https://vercel.com/docs/git)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Next.js security headers](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers)
- [Firebase Admin setup](https://firebase.google.com/docs/admin/setup)
- [Firebase CLI](https://firebase.google.com/docs/cli)
