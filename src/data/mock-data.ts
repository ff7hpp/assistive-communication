import type {
  ActivityItem,
  CareRequest,
  Patient,
} from "@/types";

// Development-only preview fixtures. Default application routes never render
// these records as Firebase-backed people or requests.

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
    patientUid: "ahmed",
    patientDisplayName: "أحمد عبد الله",
    caregiverUids: ["preview-caregiver"],
    buttonId: "water",
    label: "ماء",
    text: "أريد ماء من فضلك",
    status: "new",
    idempotencyKey: "preview-1",
    createdAt: new Date("2026-07-27T08:28:00Z"),
    updatedAt: new Date("2026-07-27T08:28:00Z"),
    acknowledgedAt: null,
    acknowledgedBy: null,
    acknowledgedByName: null,
    completedAt: null,
    completedBy: null,
    completedByName: null,
  },
  {
    id: "req-pain",
    patientUid: "fatimah",
    patientDisplayName: "فاطمة علي",
    caregiverUids: ["preview-caregiver"],
    buttonId: "pain",
    label: "ألم",
    text: "أشعر بألم",
    status: "acknowledged",
    idempotencyKey: "preview-2",
    createdAt: new Date("2026-07-27T08:15:00Z"),
    updatedAt: new Date("2026-07-27T08:18:00Z"),
    acknowledgedAt: new Date("2026-07-27T08:18:00Z"),
    acknowledgedBy: "preview-caregiver",
    acknowledgedByName: "فرد من العائلة",
    completedAt: null,
    completedBy: null,
    completedByName: null,
  },
  {
    id: "req-bathroom",
    patientUid: "mahmoud",
    patientDisplayName: "محمود سعيد",
    caregiverUids: ["preview-caregiver"],
    buttonId: "bathroom",
    label: "الحمام",
    text: "أريد الذهاب إلى الحمام",
    status: "completed",
    idempotencyKey: "preview-3",
    createdAt: new Date("2026-07-27T08:00:00Z"),
    updatedAt: new Date("2026-07-27T08:20:00Z"),
    acknowledgedAt: new Date("2026-07-27T08:10:00Z"),
    acknowledgedBy: "preview-caregiver",
    acknowledgedByName: "فرد من العائلة",
    completedAt: new Date("2026-07-27T08:20:00Z"),
    completedBy: "preview-caregiver",
    completedByName: "فرد من العائلة",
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
