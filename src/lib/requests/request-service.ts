"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type DocumentData,
  type DocumentSnapshot,
  type FirestoreError,
  type QuerySnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { z } from "zod";
import { PATIENT_REQUEST_BY_ID, PATIENT_REQUESTS } from "@/constants/patient-requests";
import { getFirebaseClientFirestore } from "@/lib/firebase/client";
import { triggerRequestCreatedNotification } from "@/lib/notifications/client-delivery";
import type {
  ActivityItem,
  CareRequest,
  PatientRequestDefinition,
  PatientRequestId,
  RequestStatus,
} from "@/types";

const approvedRequestIds = PATIENT_REQUESTS.map((request) => request.id) as [
  PatientRequestId,
  ...PatientRequestId[],
];

const requestStatusSchema = z.enum(["new", "acknowledged", "completed"]);
const patientRequestIdSchema = z.enum(approvedRequestIds);
const timestampSchema = z.custom<{ toDate(): Date }>(
  (value) =>
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function",
);

const requestDocumentSchema = z.object({
  patientUid: z.string().min(1),
  patientDisplayName: z.string().min(2).max(80),
  caregiverUids: z.array(z.string().min(1)).min(1),
  buttonId: patientRequestIdSchema,
  label: z.string().min(1),
  text: z.string().min(1),
  status: requestStatusSchema,
  idempotencyKey: z.string().min(1),
  createdAt: timestampSchema.nullable(),
  updatedAt: timestampSchema.nullable(),
  acknowledgedAt: timestampSchema.nullable(),
  acknowledgedBy: z.string().min(1).nullable(),
  acknowledgedByName: z.string().min(2).max(80).nullable(),
  completedAt: timestampSchema.nullable(),
  completedBy: z.string().min(1).nullable(),
  completedByName: z.string().min(2).max(80).nullable(),
});

export type RequestErrorCode =
  | "invalid-button"
  | "no-caregiver"
  | "invalid-request"
  | "invalid-transition"
  | "already-acknowledged"
  | "already-completed";

export class RequestError extends Error {
  constructor(
    public readonly code: RequestErrorCode,
    public readonly metadata?: { helperName?: string },
  ) {
    super(code);
    this.name = "RequestError";
  }
}

export function createRequestIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toDate(value: z.infer<typeof timestampSchema> | null): Date | null {
  return value ? value.toDate() : null;
}

function parseRequestSnapshot(
  snapshot: Pick<DocumentSnapshot<DocumentData>, "data" | "exists" | "id">,
): CareRequest | null {
  if (!snapshot.exists()) {
    return null;
  }

  const parsed = requestDocumentSchema.safeParse(snapshot.data());
  if (!parsed.success) {
    throw { code: "failed-precondition" };
  }

  const request = parsed.data;

  return {
    id: snapshot.id,
    patientUid: request.patientUid,
    patientDisplayName: request.patientDisplayName,
    caregiverUids: request.caregiverUids,
    buttonId: request.buttonId,
    label: request.label,
    text: request.text,
    status: request.status,
    idempotencyKey: request.idempotencyKey,
    createdAt: toDate(request.createdAt),
    updatedAt: toDate(request.updatedAt),
    acknowledgedAt: toDate(request.acknowledgedAt),
    acknowledgedBy: request.acknowledgedBy,
    acknowledgedByName: request.acknowledgedByName,
    completedAt: toDate(request.completedAt),
    completedBy: request.completedBy,
    completedByName: request.completedByName,
  };
}

function parseRequestCollection(snapshot: QuerySnapshot<DocumentData>): CareRequest[] {
  return snapshot.docs.flatMap((documentSnapshot) => {
    const request = parseRequestSnapshot(documentSnapshot);
    return request ? [request] : [];
  });
}

function getRequestDefinition(buttonId: PatientRequestId): PatientRequestDefinition {
  const definition = PATIENT_REQUEST_BY_ID[buttonId];

  if (!definition) {
    throw new RequestError("invalid-button");
  }

  return definition;
}

export async function createPatientRequest(options: {
  patientUid: string;
  patientDisplayName: string;
  buttonId: PatientRequestId;
  idempotencyKey: string;
}): Promise<{ requestId: string }> {
  const database = getFirebaseClientFirestore();
  const definition = getRequestDefinition(options.buttonId);
  const links = await getDocs(
    query(
      collection(database, "patientCaregiverLinks"),
      where("patientUid", "==", options.patientUid),
      where("active", "==", true),
    ),
  );
  const caregiverUids = Array.from(
    new Set(
      links.docs.flatMap((snapshot) => {
        const caregiverUid = snapshot.data().caregiverUid;
        return typeof caregiverUid === "string" ? [caregiverUid] : [];
      }),
    ),
  );

  if (caregiverUids.length === 0) {
    throw new RequestError("no-caregiver");
  }

  const requestReference = doc(collection(database, "requests"));
  const timestamps = {
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(requestReference, {
    patientUid: options.patientUid,
    patientDisplayName: options.patientDisplayName,
    caregiverUids,
    buttonId: definition.id,
    label: definition.label,
    text: definition.text,
    status: "new",
    idempotencyKey: options.idempotencyKey,
    ...timestamps,
    acknowledgedAt: null,
    acknowledgedBy: null,
    acknowledgedByName: null,
    completedAt: null,
    completedBy: null,
    completedByName: null,
  });

  void triggerRequestCreatedNotification(requestReference.id).catch(
    () => undefined,
  );

  return { requestId: requestReference.id };
}

export function subscribeToPatientRequest(
  requestId: string,
  onValue: (request: CareRequest | null) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  const database = getFirebaseClientFirestore();

  return onSnapshot(
    doc(database, "requests", requestId),
    (snapshot) => onValue(parseRequestSnapshot(snapshot)),
    onError,
  );
}

export function subscribeToCaregiverRequests(
  caregiverUid: string,
  onValue: (requests: CareRequest[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  const database = getFirebaseClientFirestore();

  return onSnapshot(
    query(
      collection(database, "requests"),
      where("caregiverUids", "array-contains", caregiverUid),
      orderBy("createdAt", "desc"),
    ),
    (snapshot) => onValue(parseRequestCollection(snapshot)),
    onError,
  );
}

export function subscribeToCaregiverRequest(
  requestId: string,
  onValue: (request: CareRequest | null) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  const database = getFirebaseClientFirestore();

  return onSnapshot(
    doc(database, "requests", requestId),
    (snapshot) => onValue(parseRequestSnapshot(snapshot)),
    onError,
  );
}

async function readAuthorizedCaregiverName(caregiverUid: string) {
  const database = getFirebaseClientFirestore();
  const profileSnapshot = await getDoc(doc(database, "users", caregiverUid));
  const profile = profileSnapshot.data();

  if (
    !profileSnapshot.exists() ||
    profile?.role !== "caregiver" ||
    typeof profile.displayName !== "string"
  ) {
    throw new RequestError("invalid-request");
  }

  return profile.displayName;
}

function ensureCaregiverAssignment(request: CareRequest, caregiverUid: string) {
  if (!request.caregiverUids.includes(caregiverUid)) {
    throw new RequestError("invalid-request");
  }
}

export async function acknowledgeRequest(
  caregiverUid: string,
  requestId: string,
): Promise<void> {
  const database = getFirebaseClientFirestore();
  const caregiverName = await readAuthorizedCaregiverName(caregiverUid);
  const requestReference = doc(database, "requests", requestId);

  await runTransaction(database, async (transaction) => {
    const requestSnapshot = await transaction.get(requestReference);
    const request = parseRequestSnapshot(requestSnapshot);

    if (!request) {
      throw new RequestError("invalid-request");
    }

    ensureCaregiverAssignment(request, caregiverUid);

    if (request.status === "acknowledged") {
      throw new RequestError("already-acknowledged", {
        helperName: request.acknowledgedByName ?? "أحد أفراد العائلة",
      });
    }

    if (request.status === "completed") {
      throw new RequestError("already-completed");
    }

    transaction.update(requestReference, {
      status: "acknowledged",
      updatedAt: serverTimestamp(),
      acknowledgedAt: serverTimestamp(),
      acknowledgedBy: caregiverUid,
      acknowledgedByName: caregiverName,
    });
  });
}

export async function completeRequest(
  caregiverUid: string,
  requestId: string,
): Promise<void> {
  const database = getFirebaseClientFirestore();
  const caregiverName = await readAuthorizedCaregiverName(caregiverUid);
  const requestReference = doc(database, "requests", requestId);

  await runTransaction(database, async (transaction) => {
    const requestSnapshot = await transaction.get(requestReference);
    const request = parseRequestSnapshot(requestSnapshot);

    if (!request) {
      throw new RequestError("invalid-request");
    }

    ensureCaregiverAssignment(request, caregiverUid);

    if (request.status !== "acknowledged") {
      throw new RequestError(
        request.status === "completed"
          ? "already-completed"
          : "invalid-transition",
      );
    }

    transaction.update(requestReference, {
      status: "completed",
      updatedAt: serverTimestamp(),
      completedAt: serverTimestamp(),
      completedBy: caregiverUid,
      completedByName: caregiverName,
    });
  });
}

export function getRequestStatusLabel(status: RequestStatus): string {
  switch (status) {
    case "new":
      return "جديد";
    case "acknowledged":
      return "قيد المساعدة";
    case "completed":
      return "تمت المساعدة";
  }
}

export function getPatientStatusMessage(request: CareRequest): string {
  switch (request.status) {
    case "new":
      return "تم إرسال طلبك";
    case "acknowledged":
      return "يقوم أحد أفراد العائلة بمساعدتك";
    case "completed":
      return "تمت المساعدة";
  }
}

export function formatRequestTime(date: Date | null): string {
  if (!date) {
    return "الآن";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatRelativeArabicTime(
  date: Date | null,
  now = new Date(),
): string {
  if (!date) {
    return "الآن";
  }

  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return "الآن";
  }

  if (diffMinutes < 60) {
    return `منذ ${new Intl.NumberFormat("ar-EG").format(diffMinutes)} دقيقة`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) {
    return `منذ ${new Intl.NumberFormat("ar-EG").format(diffHours)} ساعة`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `منذ ${new Intl.NumberFormat("ar-EG").format(diffDays)} يوم`;
}

export function buildRequestActivity(request: CareRequest): ActivityItem[] {
  const items: ActivityItem[] = [
    {
      id: "new",
      label: "تم إرسال الطلب",
      time: formatRequestTime(request.createdAt),
      complete: true,
    },
  ];

  if (request.acknowledgedAt) {
    items.push({
      id: "acknowledged",
      label: request.acknowledgedByName
        ? `${request.acknowledgedByName} يقوم بالمساعدة`
        : "يقوم أحد أفراد العائلة بالمساعدة",
      time: formatRequestTime(request.acknowledgedAt),
      complete: true,
    });
  }

  if (request.completedAt) {
    items.push({
      id: "completed",
      label: "تمت المساعدة",
      time: formatRequestTime(request.completedAt),
      complete: true,
    });
  }

  return items;
}

export async function getMostRecentPatientRequest(
  patientUid: string,
): Promise<CareRequest | null> {
  const database = getFirebaseClientFirestore();
  const snapshot = await getDocs(
    query(
      collection(database, "requests"),
      where("patientUid", "==", patientUid),
      orderBy("createdAt", "desc"),
      limit(1),
    ),
  );

  return parseRequestCollection(snapshot)[0] ?? null;
}
