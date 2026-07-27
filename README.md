# وصال

واجهة عربية لتواصل منزلي بسيط بين المستخدم غير الناطق وأفراد عائلته
الموثوقين. تحافظ الواجهة على تصميم Stitch المعتمد، وتستخدم مصادقة Firebase
وملفات المستخدم الأساسية في Firestore.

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
- `firestore.rules`: قواعد ملكية ملفات المستخدم.
- `design`: المصدر المرئي الأصلي، لا تعدله.
- `docs`: جرد التصميم والمسارات وخطة التنفيذ.

## حدود الإصدار الحالي

تقتصر Firebase على المصادقة وملفات `users` و`patients` و`caregivers`. لا
ربط فعلي، لا توصيل طلبات، لا OneSignal، لا إشعارات دفع، لا Firebase Admin،
ولا API خادمي في هذا المستودع. تعرض إجراءات الربط والطلبات والتنبيهات حالتها
التجريبية بوضوح ولا تدّعي نجاحاً من الخادم. يمكن نشر هذه الوظائف الحالية على
Vercel، لكن الربط والطلبات الفعلية يحتاجان مرحلة خادم مستقلة قبل ادعاء دعمهما.
