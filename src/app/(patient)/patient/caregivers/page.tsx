import Link from "next/link";
import type { Metadata } from "next";
import { CaregiverProfileCard } from "@/components/patient/caregiver-profile-card";
import { AppHeader } from "@/components/shared/app-header";
import { linkedCaregivers } from "@/data/mock-data";
import { MaterialIcon } from "@/components/ui/material-icon";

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
            الأشخاص المرتبطون بحسابك ويمكنهم استقبال طلباتك.
          </p>
          <section className="grid gap-5">
            {linkedCaregivers.map((caregiver) => (
              <CaregiverProfileCard key={caregiver.id} caregiver={caregiver} />
            ))}
          </section>
          <Link
            href="/patient/pairing"
            className="mt-6 flex min-h-16 items-center justify-center gap-3 rounded-2xl bg-primary px-6 text-lg font-bold text-on-primary"
          >
            <MaterialIcon name="person_add" className="text-3xl" />
            إضافة فرد من العائلة
          </Link>
        </div>
      </main>
    </>
  );
}
