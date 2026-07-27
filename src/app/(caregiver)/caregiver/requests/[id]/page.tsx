import type { Metadata } from "next";
import { ActivityTimeline } from "@/components/caregiver/activity-timeline";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import { DevelopmentPreviewNotice } from "@/components/caregiver/collection-state";
import { RequestActions } from "@/components/caregiver/request-actions";
import { StatusBadge } from "@/components/shared/badges";
import { MaterialIcon } from "@/components/ui/material-icon";
import { EmptyState } from "@/components/ui/feedback-states";
import { PATIENT_REQUEST_BY_ID } from "@/constants/patient-requests";
import {
  getCareRequest,
  getPatient,
  requestActivity,
} from "@/data/mock-data";

export const metadata: Metadata = {
  title: "تفاصيل الطلب",
};

export default async function RequestDetailsPage({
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
      <CaregiverShell active="requests" title="تفاصيل الطلب">
        <EmptyState
          title="تفاصيل الطلب غير متاحة"
          description="لا يوجد طلب حقيقي لعرضه حالياً."
          actionHref="/caregiver/requests"
          actionLabel="العودة إلى الطلبات"
        />
      </CaregiverShell>
    );
  }

  const { id } = await params;
  const request = getCareRequest(id);
  const patient = getPatient(request.patientId);
  const definition = PATIENT_REQUEST_BY_ID[request.requestId];

  return (
    <CaregiverShell active="requests" title="تفاصيل الطلب">
      <div className="mx-auto grid w-full max-w-2xl gap-6">
        <DevelopmentPreviewNotice />
        <section className="soft-card p-6 text-center md:p-8">
          <div className="flex items-start justify-between gap-3 text-right">
            <div>
              <h2 className="text-2xl font-bold">{patient.name}</h2>
              <p className="text-muted">{patient.relationship}</p>
            </div>
            <StatusBadge status={request.status} />
          </div>
          <span className="mx-auto mt-7 grid size-20 place-items-center rounded-full bg-primary text-white">
            <MaterialIcon name={definition.icon} className="text-5xl" />
          </span>
          <p className="mt-4 text-3xl font-bold text-primary">
            {definition.message}
          </p>
          <time className="mt-3 inline-flex items-center gap-2 text-muted">
            <MaterialIcon name="schedule" />
            {request.relativeTime}
          </time>
        </section>
        <section className="soft-card p-6">
          <h2 className="mb-6 text-2xl font-bold">سجل الحالة</h2>
          <ActivityTimeline items={requestActivity} />
          <p className="mt-5 rounded-xl bg-primary-fixed p-4 text-sm leading-6 text-primary">
            هذا سجل تجريبي على هذا الجهاز فقط، ولا يثبت وصول طلب فعلي.
          </p>
        </section>
        <RequestActions />
      </div>
    </CaregiverShell>
  );
}
