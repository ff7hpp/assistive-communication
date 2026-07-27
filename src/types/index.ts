export type PatientRequestId =
  | "water"
  | "food"
  | "bathroom"
  | "pain"
  | "help"
  | "come";

export type RequestStatus =
  | "new"
  | "seen"
  | "responding"
  | "completed"
  | "failed"
  | "queued";

export type ConnectionStatus = "online" | "offline";

export interface PatientRequestDefinition {
  id: PatientRequestId;
  label: string;
  message: string;
  icon: string;
}

export interface Caregiver {
  id: string;
  name: string;
  relation: string;
  connection: ConnectionStatus;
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
  patientId: string;
  requestId: PatientRequestId;
  status: RequestStatus;
  createdAt: string;
  relativeTime: string;
}

export interface ActivityItem {
  id: string;
  label: string;
  time: string;
  complete: boolean;
}
