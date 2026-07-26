import Link from "next/link";
import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "الإشعارات",
};

function PermissionOnboarding() {
  return (
    <main className="page-shell flex items-center justify-center">
      <section className="flex w-full max-w-md flex-col items-center gap-7 text-center">
        <div className="relative">
          <span className="grid size-40 place-items-center rounded-full border-2 border-white bg-primary-fixed text-primary shadow-lg">
            <MaterialIcon name="notifications_active" className="text-7xl" />
          </span>
          <span className="absolute -left-1 top-2 grid size-8 place-items-center rounded-full bg-error font-bold text-white">
            ١
          </span>
        </div>
        <div>
          <h1 className="text-3xl font-bold">لا تفوت أي طلب!</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            فعّل الإشعارات لتلقي التنبيهات فور وصول طلب جديد.
          </p>
        </div>
        <aside className="soft-card w-full p-5 text-right">
          <div className="flex items-start gap-3">
            <MaterialIcon name="priority_high" className="text-3xl text-error" />
            <div>
              <p className="font-bold">طلب عاجل: ألم</p>
              <p className="mt-1 text-sm leading-6 text-muted">
                المريض أحمد يحتاج مساعدة فورية.
              </p>
            </div>
            <time className="mr-auto text-sm text-muted">الآن</time>
          </div>
        </aside>
        <div className="grid w-full gap-3">
          <Link
            href="/caregiver/dashboard"
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary"
          >
            <MaterialIcon name="notifications" />
            تفعيل الإشعارات
          </Link>
          <Link
            href="/caregiver/dashboard"
            className="flex min-h-14 items-center justify-center rounded-xl font-bold text-primary hover:bg-surface-container"
          >
            لاحقاً
          </Link>
        </div>
      </section>
    </main>
  );
}

function NotificationsDenied() {
  return (
    <main className="page-shell flex items-center justify-center">
      <section className="soft-card w-full max-w-md overflow-hidden border-t-4 border-t-warning p-7 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-error-container text-error">
          <MaterialIcon name="notifications_off" className="text-5xl" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">الإشعارات غير مفعلة</h1>
        <p className="mt-2 leading-7 text-muted">
          نحتاج إلى إذنك لإرسال تنبيهات هامة حول طلبات المرضى.
        </p>
        <div className="my-6 rounded-2xl bg-surface-low p-5 text-right">
          <h2 className="font-bold text-primary">كيفية التفعيل:</h2>
          <ol className="mt-3 grid gap-3 text-sm leading-6">
            <li>١. انقر على أيقونة القفل في شريط عنوان المتصفح.</li>
            <li>٢. ابحث عن الإشعارات (Notifications).</li>
            <li>٣. غيّر الإعداد إلى السماح (Allow).</li>
          </ol>
        </div>
        <div className="grid gap-3">
          <Link
            href="/caregiver/notifications"
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary"
          >
            <MaterialIcon name="refresh" />
            التحقق مرة أخرى
          </Link>
          <Link
            href="/caregiver/dashboard"
            className="flex min-h-12 items-center justify-center font-bold text-muted"
          >
            تخطي في الوقت الحالي
          </Link>
        </div>
      </section>
    </main>
  );
}

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;

  return (
    <>
      <AppHeader />
      {state === "denied" ? <NotificationsDenied /> : <PermissionOnboarding />}
    </>
  );
}
