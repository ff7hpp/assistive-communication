import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { CaregiverRegisterForm } from "@/features/auth/caregiver-register-form";

export const metadata: Metadata = {
  title: "إنشاء حساب",
};

export default function CaregiverRegisterPage() {
  return (
    <>
      <AppHeader />
      <main className="page-shell flex items-center justify-center">
        <section className="soft-card w-full max-w-lg p-7 md:p-9">
          <header>
            <h1 className="text-3xl font-bold text-primary">إنشاء حساب</h1>
            <p className="mt-2 text-muted">
              أنشئ حساباً لتبقى قريباً من أفراد عائلتك
            </p>
          </header>
          <CaregiverRegisterForm />
        </section>
      </main>
    </>
  );
}
