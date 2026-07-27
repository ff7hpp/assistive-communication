import Link from "next/link";
import { StatusBadge } from "@/components/shared/badges";
import { MaterialIcon } from "@/components/ui/material-icon";
import { PATIENT_REQUEST_BY_ID } from "@/constants/patient-requests";
import { formatRelativeArabicTime } from "@/lib/requests/request-service";
import type { CareRequest } from "@/types";

export function CaregiverRequestCard({
  request,
  compact = false,
  developmentPreview = false,
}: {
  request: CareRequest;
  compact?: boolean;
  developmentPreview?: boolean;
}) {
  const definition = PATIENT_REQUEST_BY_ID[request.buttonId];

  return (
    <article className="rounded-2xl border border-outline-variant/70 bg-white p-4 shadow-sm md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-fixed text-primary"
            aria-hidden="true"
          >
            {request.patientDisplayName.charAt(0)}
          </span>
          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold">
              {request.patientDisplayName}
            </h2>
            <p className="break-words text-sm text-muted">
              {request.status === "acknowledged" && request.acknowledgedByName
                ? `يقوم بالمساعدة: ${request.acknowledgedByName}`
                : "طلب مباشر"}
            </p>
          </div>
        </div>
        <StatusBadge status={request.status} />
      </div>
      <div className="my-4 flex items-center gap-3 rounded-xl bg-surface-low p-4">
        <span className="grid size-12 place-items-center rounded-full bg-primary text-white">
          <MaterialIcon name={definition.icon} className="text-3xl" />
        </span>
        <div>
          <p className="font-bold">{request.label}</p>
          <p className="text-primary">{request.text}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <time className="flex items-center gap-1 text-sm text-muted">
          <MaterialIcon name="schedule" className="text-lg" />
          {formatRelativeArabicTime(request.createdAt)}
        </time>
        <Link
          href={`/caregiver/requests/${request.id}${
            developmentPreview ? "?preview=development" : ""
          }`}
          className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-4 font-bold text-on-primary ${compact ? "text-sm" : ""}`}
        >
          عرض التفاصيل
        </Link>
      </div>
    </article>
  );
}
