import Link from "next/link";
import type { Metadata } from "next";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "إعدادات مقدم الرعاية",
};

const settings = [
  {
    href: "/caregiver/notifications",
    icon: "notifications_active",
    label: "تنبيهات التطبيق",
  },
  {
    href: "/caregiver/settings",
    icon: "volume_up",
    label: "إعدادات الصوت",
  },
  {
    href: "/caregiver/patients",
    icon: "devices",
    label: "الأجهزة المرتبطة",
  },
  {
    href: "/caregiver/settings",
    icon: "language",
    label: "اللغة",
    value: "العربية",
  },
  {
    href: "/caregiver/install",
    icon: "get_app",
    label: "تثبيت التطبيق",
  },
];

export default function CaregiverSettingsPage() {
  return (
    <CaregiverShell active="settings" title="الإعدادات">
      <div className="mx-auto w-full max-w-2xl">
        <section className="soft-card flex flex-col items-center gap-3 p-6 text-center">
          <span className="grid size-20 place-items-center rounded-full border-2 border-primary bg-primary-fixed text-primary">
            <MaterialIcon name="person" className="text-5xl" />
          </span>
          <div>
            <h2 className="text-2xl font-bold">أحمد عبدالله</h2>
            <p className="text-muted">مقدم رعاية</p>
          </div>
        </section>
        <nav className="soft-card mt-6 overflow-hidden">
          {settings.map((setting) => (
            <Link
              key={`${setting.icon}-${setting.label}`}
              href={setting.href}
              className="flex min-h-18 items-center gap-4 border-b border-outline-variant/50 px-5 py-4 last:border-0 hover:bg-surface-low"
            >
              <span className="grid size-11 place-items-center rounded-full bg-primary-fixed text-primary">
                <MaterialIcon name={setting.icon} className="text-2xl" />
              </span>
              <strong>{setting.label}</strong>
              <span className="mr-auto flex items-center gap-2 text-muted">
                {setting.value}
                <MaterialIcon name="chevron_left" />
              </span>
            </Link>
          ))}
          <Link
            href="/caregiver/login"
            className="flex min-h-18 items-center gap-4 px-5 py-4 font-bold text-error hover:bg-error-container/40"
          >
            <span className="grid size-11 place-items-center rounded-full bg-error-container">
              <MaterialIcon name="logout" />
            </span>
            تسجيل الخروج
          </Link>
        </nav>
      </div>
    </CaregiverShell>
  );
}
