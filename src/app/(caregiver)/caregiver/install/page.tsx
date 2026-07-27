import Link from "next/link";
import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "تثبيت التطبيق",
};

const steps = [
  {
    number: "١",
    icon: "more_vert",
    title: "افتح قائمة المتصفح",
    description: "اضغط على النقاط الثلاث في أعلى الشاشة.",
  },
  {
    number: "٢",
    icon: "add_to_home_screen",
    title: "اختر تثبيت التطبيق",
    description: 'أو اختر "إضافة إلى الشاشة الرئيسية" من القائمة.',
  },
];

export default function InstallGuidePage() {
  return (
    <>
      <AppHeader title="تثبيت التطبيق" backHref="/caregiver/settings" />
      <main className="page-shell flex items-center justify-center">
        <section className="soft-card w-full max-w-md overflow-hidden">
          <header className="flex flex-col items-center gap-3 border-b border-outline-variant bg-surface-low p-7 text-center">
            <span className="grid size-20 place-items-center rounded-2xl bg-primary-fixed text-primary">
              <MaterialIcon name="family_home" className="text-5xl" />
            </span>
            <h2 className="text-3xl font-bold">تطبيق وصال</h2>
            <p className="leading-7 text-muted">
              ابقَ قريباً من عائلتك. ثبّت التطبيق للوصول السريع.
            </p>
          </header>
          <div className="p-7">
            <h2 className="text-xl font-bold">خطوات التثبيت (أندرويد)</h2>
            <ol className="mt-5 grid gap-4">
              {steps.map((step) => (
                <li
                  key={step.number}
                  className="flex gap-3 rounded-2xl bg-surface-low p-4"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-white">
                    {step.number}
                  </span>
                  <MaterialIcon name={step.icon} className="text-3xl text-primary" />
                  <div>
                    <h3 className="font-bold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              href="/caregiver/settings"
              className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary"
            >
              <MaterialIcon name="done" />
              فهمت، شكراً
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
