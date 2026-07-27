export type PatientRequestId =
  | "water"
  | "food"
  | "bathroom"
  | "pain"
  | "help"
  | "come";

export type RequestStatus = "new" | "acknowledged" | "completed";

export type ConnectionStatus = "online" | "offline";

export interface PatientRequestDefinition {
  id: PatientRequestId;
  label: string;
  text: string;
  icon: string;
}

export interface Patient {
  id: string;
  name: string;
  relationship: string;
  connection: ConnectionStatus;
  lastSeen: string;
  latestRequestId: PatientRequestId;
}

export interface CareRequest {
  id: string;
  patientUid: string;
  patientDisplayName: string;
  caregiverUids: string[];
  buttonId: PatientRequestId;
  label: string;
  text: string;
  status: RequestStatus;
  idempotencyKey: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  acknowledgedAt: Date | null;
  acknowledgedBy: string | null;
  acknowledgedByName: string | null;
  completedAt: Date | null;
  completedBy: string | null;
  completedByName: string | null;
}

export interface ActivityItem {
  id: string;
  label: string;
  time: string;
  complete: boolean;
}
