import { PatientRequestCard } from "@/components/patient/patient-request-card";
import { PATIENT_REQUESTS } from "@/constants/patient-requests";
import type { PatientRequestDefinition } from "@/types";

export function PatientRequestGrid({
  onSelect,
}: {
  onSelect?: (request: PatientRequestDefinition) => void;
}) {
  return (
    <main className="patient-grid" aria-label="طلبات التواصل">
      {PATIENT_REQUESTS.map((request) => (
        <PatientRequestCard
          key={request.id}
          request={request}
          onSelect={onSelect}
        />
      ))}
    </main>
  );
}
