"use client";

import { useEffect, useState } from "react";
import { ActivityTimeline } from "@/components/caregiver/activity-timeline";
import { CaregiverShell } from "@/components/caregiver/caregiver-shell";
import { RequestActions } from "@/components/caregiver/request-actions";
import { StatusBadge } from "@/components/shared/badges";
import { MaterialIcon } from "@/components/ui/material-icon";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/ui/feedback-states";
import { PATIENT_REQUEST_BY_ID } from "@/constants/patient-requests";
import { getSafeFirebaseErrorCode } from "@/features/auth/firebase-errors";
import {
  buildRequestActivity,
  formatRequestTime,
  subscribeToCaregiverRequest,
} from "@/lib/requests/request-service";
import type { CareRequest } from "@/types";

export function LiveCaregiverRequestDetails({ requestId }: { requestId: string }) {
  const [request, setRequest] = useState<CareRequest | null | undefined>(undefined);
  const [errorState, setErrorState] = useState<"permission" | "connection" | null>(null);

  useEffect(() => {
    return subscribeToCaregiverRequest(
      requestId,
      (nextRequest) => {
        setRequest(nextRequest);
        setErrorState(null);
      },
      (error) => {
        setErrorState(
          getSafeFirebaseErrorCode(error) === "permission-denied"
            ? "permission"
            : "connection",
        );
      },
    );
  }, [requestId]);

  if (request === undefined && !errorState) {
    return (
      <CaregiverShell active="requests" title="تفاصيل الطلب">
        <LoadingSkeleton label="جارٍ تحميل تفاصيل الطلب" />
      </CaregiverShell>
    );
  }

  if (errorState === "permission") {
    return (
      <CaregiverShell active="requests" title="تفاصيل الطلب">
        <ErrorState
          title="ليست لديك صلاحية لعرض الطلب"
          description="هذا الطلب غير مرتبط بحسابك الحالي."
          actionHref="/caregiver/requests"
          actionLabel="العودة إلى الطلبات"
        />
      </CaregiverShell>
    );
  }

  if (errorState === "connection") {
    return (
      <CaregiverShell active="requests" title="تفاصيل الطلب">
        <ErrorState
          title="تعذر تحميل تفاصيل الطلب"
          description="تحقق من الاتصال ثم حاول مرة أخرى."
          actionHref="/caregiver/requests"
          actionLabel="العودة إلى الطلبات"
        />
      </CaregiverShell>
    );
  }

  if (!request) {
    return (
      <CaregiverShell active="requests" title="تفاصيل الطلب">
        <EmptyState
          title="تفاصيل الطلب غير متاحة"
          description="ربما تمت إزالة الطلب أو لم يعد متاحاً."
          actionHref="/caregiver/requests"
          actionLabel="العودة إلى الطلبات"
        />
      </CaregiverShell>
    );
  }

  const definition = PATIENT_REQUEST_BY_ID[request.buttonId];

  return (
    <CaregiverShell active="requests" title="تفاصيل الطلب">
      <div className="mx-auto grid w-full max-w-2xl gap-6">
        <section className="soft-card p-6 text-center md:p-8">
          <div className="flex items-start justify-between gap-3 text-right">
            <div>
              <h2 className="text-2xl font-bold">{request.patientDisplayName}</h2>
              <p className="text-muted">
                {request.status === "acknowledged" && request.acknowledgedByName
                  ? `يقوم بالمساعدة: ${request.acknowledgedByName}`
                  : "طلب مباشر"}
              </p>
            </div>
            <StatusBadge status={request.status} />
          </div>
          <span className="mx-auto mt-7 grid size-20 place-items-center rounded-full bg-primary text-white">
            <MaterialIcon name={definition.icon} className="text-5xl" />
          </span>
          <p className="mt-4 text-3xl font-bold text-primary">{request.text}</p>
          <time className="mt-3 inline-flex items-center gap-2 text-muted">
            <MaterialIcon name="schedule" />
            {formatRequestTime(request.createdAt)}
          </time>
        </section>
        <section className="soft-card p-6">
          <h2 className="mb-6 text-2xl font-bold">سجل الحالة</h2>
          <ActivityTimeline items={buildRequestActivity(request)} />
        </section>
        <RequestActions request={request} />
      </div>
    </CaregiverShell>
  );
}
