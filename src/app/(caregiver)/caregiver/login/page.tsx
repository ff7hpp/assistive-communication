import type { Metadata } from "next";
import { BrandMark } from "@/components/shared/brand-mark";
import { CaregiverLoginForm } from "@/features/auth/caregiver-login-form";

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
        <CaregiverLoginForm />
      </section>
    </main>
  );
}
