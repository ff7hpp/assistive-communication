import Link from "next/link";
import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";
import { ProfileDisplayName } from "@/features/auth/profile-display-name";

export const metadata: Metadata = {
  title: "إعدادات المستخدم",
};

const preferences = [
  {
    id: "sound",
    icon: "volume_up",
    title: "الصوت عند الضغط",
    defaultChecked: true,
  },
  {
    id: "speech",
    icon: "record_voice_over",
    title: "قراءة الطلب بصوت مرتفع",
    defaultChecked: true,
  },
  {
    id: "visual",
    icon: "visibility",
    title: "التأكيد المرئي",
    defaultChecked: false,
  },
];

export default function PatientSettingsPage() {
  return (
    <>
      <AppHeader title="الإعدادات" backHref="/patient" />
      <main className="page-shell">
        <div className="mx-auto grid w-full max-w-4xl gap-6">
          <section className="soft-card flex items-center gap-5 p-6 md:p-8">
            <div className="flex items-center gap-4">
              <span className="grid size-16 place-items-center rounded-full bg-primary-fixed text-primary">
                <MaterialIcon name="person" className="text-4xl" />
              </span>
              <div>
                <p className="text-sm text-muted">اسم المستخدم</p>
                <h2 className="text-2xl font-bold">
                  <ProfileDisplayName fallback="المستخدم" />
                </h2>
              </div>
            </div>
          </section>
          <section className="grid gap-6 md:grid-cols-2">
            {preferences.map((preference) => (
              <label
                key={preference.id}
                className="soft-card flex min-h-36 items-center justify-between gap-5 p-6"
              >
                <span className="flex items-center gap-4 text-xl font-bold">
                  <span className="grid size-14 place-items-center rounded-full bg-primary-fixed text-primary">
                    <MaterialIcon name={preference.icon} className="text-3xl" />
                  </span>
                  {preference.title}
                </span>
                <input
                  type="checkbox"
                  defaultChecked={preference.defaultChecked}
                  className="size-7 accent-primary"
                />
              </label>
            ))}
          </section>
          <nav className="soft-card overflow-hidden">
            <Link
              href="/patient/caregivers"
              className="flex min-h-20 items-center justify-between border-b border-outline-variant/50 px-6 font-bold hover:bg-surface-low"
            >
              <span className="flex items-center gap-3">
                <MaterialIcon name="group" className="text-3xl text-primary" />
                مقدمو الرعاية المرتبطون
              </span>
              <MaterialIcon name="chevron_left" />
            </Link>
            <Link
              href="/patient/pairing"
              className="flex min-h-20 items-center justify-between border-b border-outline-variant/50 px-6 font-bold hover:bg-surface-low"
            >
              <span className="flex items-center gap-3">
                <MaterialIcon name="person_add" className="text-3xl text-primary" />
                ربط فرد جديد
              </span>
              <MaterialIcon name="chevron_left" />
            </Link>
            <Link
              href="/switch-account"
              className="flex min-h-20 items-center justify-between border-b border-outline-variant/50 px-6 font-bold hover:bg-surface-low"
            >
              <span className="flex items-center gap-3">
                <MaterialIcon name="manage_accounts" className="text-3xl text-primary" />
                تبديل الحساب أو نوع الاستخدام
              </span>
              <MaterialIcon name="chevron_left" />
            </Link>
            <Link
              href="/patient/install"
              className="flex min-h-20 items-center justify-between px-6 font-bold hover:bg-surface-low"
            >
              <span className="flex items-center gap-3">
                <MaterialIcon name="get_app" className="text-3xl text-primary" />
                تثبيت التطبيق
              </span>
              <MaterialIcon name="chevron_left" />
            </Link>
          </nav>
        </div>
      </main>
    </>
  );
}
