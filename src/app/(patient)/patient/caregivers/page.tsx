import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { EmptyState } from "@/components/ui/feedback-states";

export const metadata: Metadata = {
  title: "أفراد العائلة المرتبطون",
};

export default function LinkedCaregiversPage() {
  return (
    <>
      <AppHeader title="أفراد العائلة المرتبطون" backHref="/patient/settings" />
      <main className="page-shell">
        <div className="mx-auto w-full max-w-4xl">
          <p className="mb-6 text-lg leading-8 text-muted">
            سيظهر هنا أفراد العائلة المرتبطون بحسابك بعد توفر ميزة الربط.
          </p>
          <EmptyState
            title="لم يتم ربط أي شخص بعد"
            description="ستظهر هنا أسماء أفراد العائلة بعد اكتمال الربط."
            actionHref="/patient/pairing"
            actionLabel="إضافة فرد من العائلة"
          />
        </div>
      </main>
    </>
  );
}
