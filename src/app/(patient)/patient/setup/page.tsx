import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";
import { PatientSetupForm } from "@/features/auth/patient-setup-form";

export const metadata: Metadata = {
  title: "إعداد المستخدم",
};

export default function PatientSetupPage() {
  return (
    <>
      <AppHeader title="إعداد المستخدم" backHref="/" />
      <main className="page-shell flex items-center justify-center">
        <section className="soft-card w-full max-w-xl p-7 md:p-10">
          <div className="text-center">
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-primary-fixed text-primary">
              <MaterialIcon name="person" className="text-5xl" />
            </span>
            <h2 className="mt-5 text-3xl font-bold">مرحباً بك في وصال</h2>
            <p className="mt-2 leading-7 text-muted">
              اكتب الاسم الذي سيظهر لمقدمي الرعاية.
            </p>
          </div>
          <PatientSetupForm />
        </section>
      </main>
    </>
  );
}
