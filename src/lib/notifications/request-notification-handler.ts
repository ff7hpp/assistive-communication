import "server-only";
import { z } from "zod";
import { PATIENT_REQUEST_BY_ID, PATIENT_REQUESTS } from "@/constants/patient-requests";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import {
  claimRequestNotification,
  getVerifiedCaregiverUids,
  loadRequestDocument,
  markRequestNotification,
  type DeliveryClaim,
} from "@/lib/notifications/notification-store";
import {
  OneSignalServerError,
  sendRequestPush,
} from "@/lib/notifications/onesignal-server";
import {
  arabicJson,
  readBearerToken,
  readJsonBody,
} from "@/lib/notifications/route-helpers";
import type { PatientRequestId } from "@/types";

const approvedRequestIds = PATIENT_REQUESTS.map((request) => request.id) as [
  PatientRequestId,
  ...PatientRequestId[],
];
const requestBodySchema = z.object({
  requestId: z.string().trim().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/),
}).strict();
const requestDocumentSchema = z.object({
  patientUid: z.string().trim().min(1).max(128),
  patientDisplayName: z.string().trim().min(2).max(80),
  caregiverUids: z.array(z.string().trim().min(1).max(128)).min(1).max(20),
  buttonId: z.enum(approvedRequestIds),
  label: z.string().min(1).max(80),
  text: z.string().min(1).max(160),
  status: z.enum(["new", "acknowledged", "completed"]),
});

export type RequestNotificationDependencies = {
  verifyToken: (token: string) => Promise<{ uid: string }>;
  loadRequest: (
    requestId: string,
  ) => Promise<Record<string, unknown> | null>;
  verifyCaregivers: (
    patientUid: string,
    caregiverUids: string[],
  ) => Promise<string[]>;
  claimDelivery: (
    requestId: string,
    patientUid: string,
  ) => Promise<DeliveryClaim>;
  sendPush: typeof sendRequestPush;
  markDelivery: typeof markRequestNotification;
};

const defaultDependencies: RequestNotificationDependencies = {
  verifyToken: async (token) => getFirebaseAdminAuth().verifyIdToken(token, true),
  loadRequest: loadRequestDocument,
  verifyCaregivers: getVerifiedCaregiverUids,
  claimDelivery: claimRequestNotification,
  sendPush: sendRequestPush,
  markDelivery: markRequestNotification,
};

function safeLogFailure(
  requestId: string,
  status: number,
  category: string,
): void {
  console.error("OneSignal request notification failed", {
    requestId,
    status,
    category,
  });
}

export function createRequestNotificationHandler(
  dependencies: RequestNotificationDependencies = defaultDependencies,
) {
  return async function handleRequestNotification(
    request: Request,
  ): Promise<Response> {
    const token = readBearerToken(request);
    if (!token) {
      return arabicJson({ ok: false, message: "يجب تسجيل الدخول." }, 401);
    }

    const body = await readJsonBody(request, requestBodySchema);
    if (!body) {
      return arabicJson(
        { ok: false, message: "بيانات الطلب غير صالحة." },
        400,
      );
    }

    let authenticatedUid = "";
    try {
      authenticatedUid = (await dependencies.verifyToken(token)).uid;
    } catch {
      return arabicJson({ ok: false, message: "جلسة الدخول غير صالحة." }, 401);
    }

    let storedDocument: Record<string, unknown> | null;
    try {
      storedDocument = await dependencies.loadRequest(body.requestId);
    } catch {
      return arabicJson(
        { ok: false, message: "تعذر التحقق من الطلب حالياً." },
        503,
      );
    }

    if (!storedDocument) {
      return arabicJson(
        { ok: false, message: "تعذر العثور على الطلب." },
        404,
      );
    }

    const parsedRequest = requestDocumentSchema.safeParse(storedDocument);
    if (!parsedRequest.success) {
      return arabicJson(
        { ok: false, message: "بيانات الطلب المحفوظ غير صالحة." },
        409,
      );
    }

    const trustedRequest = parsedRequest.data;
    if (authenticatedUid !== trustedRequest.patientUid) {
      return arabicJson(
        { ok: false, message: "ليس لديك صلاحية لإرسال هذا التنبيه." },
        403,
      );
    }

    if (trustedRequest.status !== "new") {
      return arabicJson(
        { ok: false, message: "هذا الطلب لم يعد جديداً." },
        409,
      );
    }

    const approvedDefinition = PATIENT_REQUEST_BY_ID[trustedRequest.buttonId];
    if (
      !approvedDefinition ||
      trustedRequest.label !== approvedDefinition.label ||
      trustedRequest.text !== approvedDefinition.text
    ) {
      return arabicJson(
        { ok: false, message: "محتوى الطلب غير معتمد." },
        409,
      );
    }

    let verifiedCaregiverUids: string[];
    try {
      verifiedCaregiverUids = await dependencies.verifyCaregivers(
        trustedRequest.patientUid,
        trustedRequest.caregiverUids,
      );
    } catch {
      return arabicJson(
        { ok: false, message: "تعذر التحقق من أفراد العائلة." },
        503,
      );
    }

    if (verifiedCaregiverUids.length === 0) {
      return arabicJson(
        { ok: false, message: "لا يوجد مقدم رعاية مؤهل للتنبيه." },
        409,
      );
    }

    let claim: DeliveryClaim;
    try {
      claim = await dependencies.claimDelivery(
        body.requestId,
        trustedRequest.patientUid,
      );
    } catch {
      return arabicJson(
        { ok: false, message: "تعذر تجهيز التنبيه حالياً." },
        503,
      );
    }

    if (claim === "duplicate") {
      return arabicJson({
        ok: true,
        duplicate: true,
        message: "تمت معالجة التنبيه مسبقاً.",
      });
    }

    if (claim === "rate-limited") {
      return arabicJson(
        { ok: false, message: "يرجى الانتظار قبل إرسال طلب جديد." },
        429,
      );
    }

    try {
      const result = await dependencies.sendPush({
        requestId: body.requestId,
        caregiverUids: verifiedCaregiverUids,
        patientDisplayName: trustedRequest.patientDisplayName,
        text: trustedRequest.text,
      });
      await dependencies
        .markDelivery(body.requestId, "sent", {
          notificationId: result.notificationId,
        })
        .catch(() => undefined);

      return arabicJson({ ok: true, message: "تم إرسال التنبيه." });
    } catch (error) {
      const status =
        error instanceof OneSignalServerError ? error.httpStatus : 502;
      const category =
        error instanceof OneSignalServerError ? error.category : "upstream";
      safeLogFailure(body.requestId, status, category);
      await dependencies
        .markDelivery(body.requestId, "failed", { category })
        .catch(() => undefined);

      return arabicJson(
        { ok: false, message: "تعذر إرسال التنبيه حالياً." },
        502,
      );
    }
  };
}

export const handleRequestCreatedNotification =
  createRequestNotificationHandler();
