# وصال

واجهة عربية لتواصل منزلي بسيط بين المستخدم غير الناطق وأفراد عائلته
الموثوقين. تحافظ الواجهة على تصميم Stitch المعتمد، وتستخدم مصادقة Firebase
وملفات المستخدم الأساسية وربط أفراد العائلة وطلبات Firestore المباشرة.

## التشغيل

```powershell
npm install
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000).

## إعداد Firebase

يقرأ التطبيق إعداد Firebase العام من `.env.local` عبر الأسماء التالية:

```text
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
```

`NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` اختياري في هذه المرحلة. لا تضع كلمات
مرور أو مفاتيح خادم في متغيرات `NEXT_PUBLIC_*`.

قبل التجربة اليدوية:

1. فعّل Anonymous وEmail/Password من Firebase Authentication.
2. أنشئ قاعدة Cloud Firestore.
3. انشر `firestore.rules` و`firestore.indexes.json` بعد اختيار مشروع Firebase
   محلياً. لا يحتوي المستودع على معرف مشروع ثابت.

راجع [توثيق المصادقة وملفات Firestore](docs/firebase-auth.md).
راجع أيضاً [نموذج الأمان وحدود الثقة](docs/security.md) و
[دليل النشر على Vercel](docs/vercel-deployment.md).

## الأوامر

```powershell
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

## الهيكل

- `src/app`: مسارات Next.js App Router.
- `src/components`: مكونات المستخدم، أفراد العائلة، والعناصر المشتركة.
- `src/constants`: الطلبات الستة الثابتة.
- `src/data`: البيانات التجريبية المكتوبة TypeScript.
- `src/features/auth`: المزود، النماذج، التحقق، وحماية المسارات.
- `src/lib/firebase`: تهيئة Firebase للمتصفح.
- `src/lib/pairing`: إنشاء رموز الربط واستهلاكها وقوائم العلاقات.
- `firestore.rules`: قواعد ملفات المستخدم والربط والطلبات.
- `design`: المصدر المرئي الأصلي، لا تعدله.
- `docs`: جرد التصميم والمسارات وخطة التنفيذ.

## حدود الإصدار الحالي

يدعم الإصدار المصادقة والملفات ورموز ربط صالحة لعشر دقائق وعلاقات
`patientCaregiverLinks` وطلبات Firestore مباشرة في `requests`. يكتب المستخدم
طلباً واحداً يحتوي لقطة `caregiverUids` لكل مقدمي الرعاية المرتبطين وقت
الإرسال. يرى كل مقدم رعاية مصرح له الطلب نفسه وحالته المباشرة. لا يوجد
OneSignal أو إشعارات دفع أو Firebase Admin أو API خادمي أو queue دون اتصال.
