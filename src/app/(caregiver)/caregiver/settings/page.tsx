import Link from "next/link";
import type { Metadata } from "next";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import { MaterialIcon } from "@/components/ui/material-icon";
import { LogoutButton } from "@/features/auth/logout-button";
import { ProfileDisplayName } from "@/features/auth/profile-display-name";

export const metadata: Metadata = {
  title: "الإعدادات",
};

const settings = [
  {
    href: "/caregiver/patients",
    icon: "group",
    label: "الأشخاص المرتبطون",
  },
  {
    href: "/caregiver/pair",
    icon: "person_add",
    label: "ربط مستخدم جديد",
  },
  {
    href: "/switch-account",
    icon: "manage_accounts",
    label: "تبديل الحساب أو نوع الاستخدام",
  },
  {
    href: "/caregiver/notifications",
    icon: "notifications_active",
    label: "تنبيهات التطبيق",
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
            <h2 className="text-2xl font-bold">
              <ProfileDisplayName fallback="فرد من العائلة" />
            </h2>
            <p className="text-muted">حساب فرد من العائلة</p>
          </div>
        </section>
        <nav className="soft-card mt-6 overflow-hidden">
          <label className="flex min-h-18 items-center gap-4 border-b border-outline-variant/50 px-5 py-4 hover:bg-surface-low">
            <span className="grid size-11 place-items-center rounded-full bg-primary-fixed text-primary">
              <MaterialIcon name="volume_up" className="text-2xl" />
            </span>
            <strong>إعدادات الصوت</strong>
            <input
              type="checkbox"
              defaultChecked
              aria-label="إعدادات الصوت"
              className="mr-auto size-6 accent-primary"
            />
          </label>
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
                <MaterialIcon name="chevron_left" />
              </span>
            </Link>
          ))}
          <LogoutButton />
        </nav>
      </div>
    </CaregiverShell>
  );
}
