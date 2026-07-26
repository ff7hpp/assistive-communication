import Link from "next/link";
import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "إنشاء حساب",
};

const fields = [
  { id: "name", label: "الاسم الكامل", type: "text", icon: "person" },
  { id: "email", label: "البريد الإلكتروني", type: "email", icon: "mail" },
  { id: "password", label: "كلمة المرور", type: "password", icon: "lock" },
  {
    id: "confirm-password",
    label: "تأكيد كلمة المرور",
    type: "password",
    icon: "lock",
  },
];

export default function CaregiverRegisterPage() {
  return (
    <>
      <AppHeader />
      <main className="page-shell flex items-center justify-center">
        <section className="soft-card w-full max-w-lg p-7 md:p-9">
          <header>
            <h1 className="text-3xl font-bold text-primary">إنشاء حساب</h1>
            <p className="mt-2 text-muted">
              سجل كمقدم رعاية للبدء في استخدام وصال
            </p>
          </header>
          <form action="/caregiver/notifications" className="mt-7 grid gap-4">
            {fields.map((field) => (
              <label key={field.id} className="grid gap-2 font-bold" htmlFor={field.id}>
                {field.label}
                <span className="relative">
                  <MaterialIcon
                    name={field.icon}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    id={field.id}
                    name={field.id}
                    type={field.type}
                    required
                    dir={field.type === "email" ? "ltr" : undefined}
                    className="min-h-14 w-full rounded-xl border border-outline-variant bg-surface-low px-12 focus:border-primary focus:ring-2 focus:ring-primary/25"
                  />
                </span>
              </label>
            ))}
            <button className="mt-2 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary shadow-lg">
              إنشاء حساب
              <MaterialIcon name="arrow_forward" />
            </button>
          </form>
          <p className="mt-6 text-center text-muted">
            لديك حساب بالفعل؟{" "}
            <Link href="/caregiver/login" className="font-bold text-primary">
              تسجيل الدخول
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
