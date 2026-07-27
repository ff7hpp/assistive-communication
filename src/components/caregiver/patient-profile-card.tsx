import Link from "next/link";
import { ConnectionBadge } from "@/components/shared/badges";
import { MaterialIcon } from "@/components/ui/material-icon";
import { PATIENT_REQUEST_BY_ID } from "@/constants/patient-requests";
import type { Patient } from "@/types";

export function PatientProfileCard({
  patient,
  developmentPreview = false,
}: {
  patient: Patient;
  developmentPreview?: boolean;
}) {
  const latestRequest = PATIENT_REQUEST_BY_ID[patient.latestRequestId];

  return (
    <article className="rounded-2xl border border-outline-variant bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-primary-fixed text-xl font-bold text-primary">
            {patient.name.charAt(0)}
          </span>
          <div>
            <h2 className="text-xl font-bold">{patient.name}</h2>
            <p className="text-sm text-muted">{patient.relationship}</p>
          </div>
        </div>
        <ConnectionBadge status={patient.connection} compact />
      </div>
      <div className="my-4 flex items-center justify-between gap-3 rounded-xl bg-surface-low p-3">
        <span className="flex items-center gap-2">
          <MaterialIcon name={latestRequest.icon} className="text-2xl text-primary" />
          <span>
            <small className="block text-muted">آخر طلب</small>
            <strong>{latestRequest.label}</strong>
          </span>
        </span>
        <span className="text-sm text-muted">{patient.lastSeen}</span>
      </div>
      <Link
        href={`/caregiver/patients/${patient.id}${
          developmentPreview ? "?preview=development" : ""
        }`}
        className="flex min-h-12 items-center justify-between rounded-xl px-3 font-bold text-primary hover:bg-surface-container"
      >
        عرض التفاصيل
        <MaterialIcon name="chevron_left" />
      </Link>
    </article>
  );
}
