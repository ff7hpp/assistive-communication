import type { Metadata } from "next";
import { NotificationActions } from "@/components/caregiver/notification-actions";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "التنبيهات",
};

export default function NotificationsPage() {
  return (
    <>
      <AppHeader title="التنبيهات" backHref="/caregiver/settings" />
      <main className="page-shell flex items-center justify-center">
        <section className="flex w-full max-w-md flex-col items-center gap-7 text-center">
          <span className="grid size-40 place-items-center rounded-full border-2 border-white bg-primary-fixed text-primary shadow-lg">
            <MaterialIcon name="notifications_active" className="text-7xl" />
          </span>
          <div>
            <h1 className="text-3xl font-bold">ابقَ قريباً من عائلتك</h1>
            <p className="mt-3 text-lg leading-8 text-muted">
              تنبيهات الطلبات غير متاحة حالياً. ستُضاف في مرحلة لاحقة.
            </p>
          </div>
          <aside className="soft-card w-full p-5 text-right">
            <div className="flex items-start gap-3">
              <MaterialIcon name="info" className="text-3xl text-primary" />
              <p className="leading-7 text-muted">
                لن يطلب وصال إذن المتصفح، ولن يدّعي وصول تنبيه قبل تشغيل
                الخدمة الفعلية.
              </p>
            </div>
          </aside>
          <NotificationActions />
        </section>
      </main>
    </>
  );
}
