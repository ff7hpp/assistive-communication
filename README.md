# وصال

واجهة عربية أولاً لتطبيق تواصل مساعد يربط المستخدم غير الناطق بمقدمي
الرعاية. هذه المرحلة تنفذ واجهة Stitch المعتمدة باستخدام بيانات تجريبية فقط.

## التشغيل

```powershell
npm install
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000).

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
- `src/components`: مكونات المستخدم ومقدم الرعاية والعناصر المشتركة.
- `src/constants`: الطلبات الستة الثابتة.
- `src/data`: البيانات التجريبية المكتوبة TypeScript.
- `design`: المصدر المرئي الأصلي، لا تعدله.
- `docs`: جرد التصميم والمسارات وخطة التنفيذ.

## حدود المرحلة

لا Firebase، لا OneSignal، لا مصادقة، لا API، لا قاعدة بيانات، ولا Service
Worker في هذه المرحلة.
