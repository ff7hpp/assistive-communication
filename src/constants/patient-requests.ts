import type {
  PatientRequestDefinition,
  PatientRequestId,
} from "@/types";

export const PATIENT_REQUESTS = [
  {
    id: "water",
    label: "ماء",
    message: "أريد ماء من فضلك",
    icon: "water_drop",
  },
  {
    id: "food",
    label: "طعام",
    message: "أريد أن آكل",
    icon: "restaurant",
  },
  {
    id: "bathroom",
    label: "الحمام",
    message: "أريد الذهاب إلى الحمام",
    icon: "wc",
  },
  {
    id: "pain",
    label: "ألم",
    message: "أشعر بألم",
    icon: "monitoring",
  },
  {
    id: "help",
    label: "مساعدة",
    message: "أحتاج إلى مساعدة",
    icon: "front_hand",
  },
  {
    id: "come",
    label: "تعال إليّ",
    message: "أريدك أن تأتي إليّ",
    icon: "notifications_active",
  },
] as const satisfies readonly PatientRequestDefinition[];

export const PATIENT_REQUEST_BY_ID = Object.fromEntries(
  PATIENT_REQUESTS.map((request) => [request.id, request]),
) as Record<PatientRequestId, (typeof PATIENT_REQUESTS)[number]>;
