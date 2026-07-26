import { MaterialIcon } from "@/components/ui/material-icon";
import type { PatientRequestDefinition } from "@/types";

interface PatientRequestCardProps {
  request: PatientRequestDefinition;
  onSelect?: (request: PatientRequestDefinition) => void;
}

export function PatientRequestCard({
  request,
  onSelect,
}: PatientRequestCardProps) {
  return (
    <button
      className="patient-request-card"
      data-kind={request.id}
      onClick={() => onSelect?.(request)}
      aria-label={`${request.label}: ${request.message}`}
    >
      <span className="patient-request-icon">
        <MaterialIcon name={request.icon} />
      </span>
      <span className="patient-request-label">{request.label}</span>
      <span className="patient-request-message">{request.message}</span>
    </button>
  );
}
