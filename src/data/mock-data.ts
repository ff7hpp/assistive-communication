import type {
  ActivityItem,
  Caregiver,
  CareRequest,
  Patient,
} from "@/types";

export const caregiverProfile = {
  id: "caregiver-mohammed",
  name: "محمد خالد",
  role: "فرد من العائلة",
};

export const patients: Patient[] = [
  {
    id: "ahmed",
    name: "أحمد عبد الله",
    relationship: "والدي",
    connection: "online",
    lastSeen: "نشط الآن",
    latestRequestId: "water",
  },
  {
    id: "fatimah",
    name: "فاطمة علي",
    relationship: "والدتي",
    connection: "online",
    lastSeen: "منذ ٥ دقائق",
    latestRequestId: "pain",
  },
  {
    id: "mahmoud",
    name: "محمود سعيد",
    relationship: "أخي",
    connection: "offline",
    lastSeen: "أمس",
    latestRequestId: "bathroom",
  },
];

export const careRequests: CareRequest[] = [
  {
    id: "req-water",
    patientId: "ahmed",
    requestId: "water",
    status: "new",
    createdAt: "2026-07-27T08:28:00Z",
    relativeTime: "منذ دقيقتين",
  },
  {
    id: "req-pain",
    patientId: "fatimah",
    requestId: "pain",
    status: "responding",
    createdAt: "2026-07-27T08:15:00Z",
    relativeTime: "منذ ١٥ دقيقة",
  },
  {
    id: "req-bathroom",
    patientId: "mahmoud",
    requestId: "bathroom",
    status: "completed",
    createdAt: "2026-07-27T08:00:00Z",
    relativeTime: "منذ ٣٠ دقيقة",
  },
  {
    id: "req-help",
    patientId: "ahmed",
    requestId: "help",
    status: "queued",
    createdAt: "2026-07-27T07:30:00Z",
    relativeTime: "منذ ساعة",
  },
];

export const linkedCaregivers: Caregiver[] = [
  {
    id: "mohammed",
    name: "محمد خالد",
    relation: "أخي",
    connection: "online",
  },
  {
    id: "fatimah-caregiver",
    name: "فاطمة أحمد",
    relation: "ابنتي",
    connection: "offline",
  },
];

export const requestActivity: ActivityItem[] = [
  {
    id: "seen",
    label: "تم اختيار الطلب في المعاينة",
    time: "منذ لحظات",
    complete: true,
  },
  {
    id: "sent",
    label: "تم إنشاء السجل التجريبي محلياً",
    time: "منذ دقيقتين",
    complete: true,
  },
];

export function getPatient(id: string): Patient {
  return patients.find((patient) => patient.id === id) ?? patients[0];
}

export function getCareRequest(id: string): CareRequest {
  return careRequests.find((request) => request.id === id) ?? careRequests[0];
}
