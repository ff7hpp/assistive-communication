import Link from "next/link";
import type { Metadata } from "next";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import {
  CollectionState,
  DevelopmentPreviewNotice,
  type CollectionPreview,
} from "@/components/caregiver/collection-state";
import { PatientProfileCard } from "@/components/caregiver/patient-profile-card";
import { MaterialIcon } from "@/components/ui/material-icon";
import { patients } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "الأشخاص المرتبطون",
};

const states = new Set(["loading", "empty", "error", "offline"]);

export default async function CaregiverPatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; state?: string }>;
}) {
  const { preview, state: requestedState } = await searchParams;
  const developmentPreview =
    process.env.NODE_ENV === "development" && preview === "development";
  const state = states.has(requestedState ?? "")
    ? (requestedState as CollectionPreview)
    : developmentPreview
      ? undefined
      : "empty";
  const showPreview = developmentPreview && !state;

  return (
    <CaregiverShell active="patients" title="الأشخاص المرتبطون">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">الأشخاص المرتبطون</h2>
          <p className="mt-1 text-muted">تابع حالة الأشخاص المرتبطين بحسابك.</p>
        </div>
        <Link
          href="/caregiver/pair"
          className="flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 font-bold text-on-primary"
        >
          <MaterialIcon name="add" />
          ربط مستخدم جديد
        </Link>
      </header>
      <CollectionState
        state={state}
        emptyTitle="لم يتم ربط أي شخص بعد"
        emptyDescription="سيظهر الأشخاص هنا بعد اكتمال الربط."
      />
      {showPreview ? (
        <>
          <DevelopmentPreviewNotice />
          <section className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {patients.map((patient) => (
              <PatientProfileCard
                key={patient.id}
                patient={patient}
                developmentPreview
              />
            ))}
          </section>
        </>
      ) : null}
    </CaregiverShell>
  );
}
