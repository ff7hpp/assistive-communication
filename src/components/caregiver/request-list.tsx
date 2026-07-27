"use client";

import { useState } from "react";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import type { CareRequest, RequestStatus } from "@/types";

const filters: Array<{ label: string; status?: RequestStatus }> = [
  { label: "الكل" },
  { label: "جديدة", status: "new" },
  { label: "تمت المشاهدة", status: "seen" },
  { label: "قيد المساعدة", status: "responding" },
  { label: "تمت المساعدة", status: "completed" },
];

export function RequestList({
  requests,
  developmentPreview = false,
}: {
  requests: CareRequest[];
  developmentPreview?: boolean;
}) {
  const [activeStatus, setActiveStatus] = useState<RequestStatus | undefined>();
  const visibleRequests = activeStatus
    ? requests.filter((request) => request.status === activeStatus)
    : requests;

  return (
    <>
      <div
        className="mt-5 flex gap-2 overflow-x-auto pb-2"
        role="group"
        aria-label="تصفية الطلبات"
      >
        {filters.map((filter) => {
          const active = filter.status === activeStatus;

          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveStatus(filter.status)}
              className={`min-h-11 shrink-0 rounded-full px-5 font-bold ${
                active
                  ? "bg-primary text-on-primary"
                  : "border border-outline-variant bg-surface-container text-muted"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>
      <section className="mt-5 grid gap-4 lg:grid-cols-2">
        {visibleRequests.length ? (
          visibleRequests.map((request) => (
            <CaregiverRequestCard
              key={request.id}
              request={request}
              developmentPreview={developmentPreview}
            />
          ))
        ) : (
          <p className="soft-card p-8 text-center text-muted lg:col-span-2">
            لا توجد طلبات بهذه الحالة.
          </p>
        )}
      </section>
    </>
  );
}
