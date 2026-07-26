import Link from "next/link";
import type { Metadata } from "next";
import { BrandMark } from "@/components/shared/brand-mark";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
};

export default function CaregiverLoginPage() {
  return (
    <main className="page-shell flex items-center justify-center">
      <section className="soft-card w-full max-w-md p-7 md:p-8">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="sr-only">تسجيل الدخول</h1>
          <BrandMark compact />
          <p className="text-muted">بوابة مقدمي الرعاية</p>
        </header>
        <form action="/caregiver/dashboard" className="mt-8 grid gap-5">
          <label className="grid gap-2 font-bold" htmlFor="email">
            البريد الإلكتروني
            <span className="relative">
              <MaterialIcon
                name="mail"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                id="email"
                name="email"
                type="email"
                dir="ltr"
                placeholder="name@example.com"
                required
                className="min-h-14 w-full rounded-xl border-0 bg-surface-container px-12 text-left focus:ring-2 focus:ring-primary"
              />
            </span>
          </label>
          <label className="grid gap-2 font-bold" htmlFor="password">
            <span className="flex justify-between gap-3">
              كلمة المرور
              <button type="button" className="text-sm text-primary">
                نسيت كلمة المرور؟
              </button>
            </span>
            <span className="relative">
              <MaterialIcon
                name="lock"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                id="password"
                name="password"
                type="password"
                dir="ltr"
                required
                className="min-h-14 w-full rounded-xl border-0 bg-surface-container px-12 text-left focus:ring-2 focus:ring-primary"
              />
            </span>
          </label>
          <label className="flex min-h-12 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5 accent-primary" />
            تذكرني
          </label>
          <button className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary shadow-lg">
            تسجيل الدخول
            <MaterialIcon name="login" />
          </button>
        </form>
        <p className="mt-6 text-center text-muted">
          ليس لديك حساب؟{" "}
          <Link href="/caregiver/register" className="font-bold text-primary">
            إنشاء حساب
          </Link>
        </p>
      </section>
    </main>
  );
}
