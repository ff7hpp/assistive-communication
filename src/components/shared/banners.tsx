import Link from "next/link";
import { MaterialIcon } from "@/components/ui/material-icon";

export function OfflineBanner() {
  return (
    <aside
      className="flex items-center gap-3 rounded-2xl border border-outline-variant bg-surface-highest p-4 text-muted"
      role="status"
    >
      <MaterialIcon name="cloud_off" className="text-3xl" />
      <div>
        <p className="font-bold">أنت غير متصل الآن</p>
        <p className="text-sm">قد لا تظهر الطلبات الجديدة حتى يعود الاتصال.</p>
      </div>
    </aside>
  );
}

export function NotificationBanner() {
  return (
    <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning-container p-4 text-warning">
      <span className="flex items-center gap-3 font-bold">
        <MaterialIcon name="notifications_off" className="text-3xl" />
        الإشعارات غير مفعلة
      </span>
      <Link
        href="/caregiver/notifications?state=denied"
        className="min-h-12 rounded-xl bg-white px-4 py-3 font-bold text-warning"
      >
        معرفة طريقة التفعيل
      </Link>
    </aside>
  );
}
