import type { Metadata } from "next";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import { DevelopmentPreviewNotice } from "@/components/caregiver/collection-state";
import { ConnectionBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/ui/feedback-states";
import { MaterialIcon } from "@/components/ui/material-icon";
import { careRequests, getPatient } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "تفاصيل المستخدم",
};

export default async function PatientDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ preview?: string }>;
}) {
  const developmentPreview =
    process.env.NODE_ENV === "development" &&
    (await searchParams)?.preview === "development";

  if (!developmentPreview) {
    return (
      <CaregiverShell active="patients" title="تفاصيل المستخدم">
        <EmptyState
          title="تفاصيل المستخدم غير متاحة"
          description="لم يتم ربط أي مستخدم حقيقي بعد."
          actionHref="/caregiver/patients"
          actionLabel="العودة إلى الأشخاص"
        />
      </CaregiverShell>
    );
  }

  const { id } = await params;
  const patient = getPatient(id);
  const recentRequests = careRequests
    .filter((request) => request.patientUid === patient.id)
    .slice(0, 2);

  return (
    <CaregiverShell active="patients" title="تفاصيل المستخدم">
      <div className="mb-5">
        <DevelopmentPreviewNotice />
      </div>
      <section className="soft-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="grid size-20 place-items-center rounded-full bg-primary-fixed text-3xl font-bold text-primary">
              {patient.name.charAt(0)}
            </span>
            <div>
              <p className="text-sm text-muted">ملف المستخدم</p>
              <h2 className="text-3xl font-bold">{patient.name}</h2>
              <p className="mt-1 flex items-center gap-2 text-muted">
                <MaterialIcon name="family_restroom" />
                {patient.relationship}
              </p>
            </div>
          </div>
          <ConnectionBadge status={patient.connection} />
        </div>
      </section>
      <section className="mt-7">
        <h2 className="mb-4 text-2xl font-bold">آخر النشاطات</h2>
        {recentRequests.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recentRequests.map((request) => (
              <CaregiverRequestCard
                key={request.id}
                request={request}
                compact
                developmentPreview
              />
            ))}
          </div>
        ) : (
          <div className="soft-card p-8 text-center text-muted">
            لا توجد طلبات حديثة لهذا المستخدم.
          </div>
        )}
      </section>
    </CaregiverShell>
  );
}
