import type { Metadata } from "next";
import { AppHeader } from "@/components/shared/app-header";
import { LinkedCaregiversList } from "@/components/shared/linked-family-lists";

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
            أفراد العائلة الذين يمكنهم متابعة طلباتك.
          </p>
          <LinkedCaregiversList />
        </div>
      </main>
    </>
  );
}
