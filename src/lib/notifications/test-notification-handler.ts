import "server-only";
import { z } from "zod";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import {
  claimTestNotification,
  loadUserDocument,
  type TestClaim,
} from "@/lib/notifications/notification-store";
import {
  OneSignalServerError,
  sendTestPush,
  verifySubscriptionOwner,
} from "@/lib/notifications/onesignal-server";
import {
  arabicJson,
  readBearerToken,
  readJsonBody,
} from "@/lib/notifications/route-helpers";

const testBodySchema = z.object({
  subscriptionId: z.string().uuid(),
}).strict();
const caregiverProfileSchema = z.object({
  role: z.literal("caregiver"),
});

export type TestNotificationDependencies = {
  verifyToken: (token: string) => Promise<{ uid: string }>;
  loadUser: (uid: string) => Promise<Record<string, unknown> | null>;
  claimTest: (uid: string) => Promise<TestClaim>;
  verifyOwner: (subscriptionId: string, uid: string) => Promise<boolean>;
  sendPush: typeof sendTestPush;
};

const defaultDependencies: TestNotificationDependencies = {
  verifyToken: async (token) => getFirebaseAdminAuth().verifyIdToken(token, true),
  loadUser: loadUserDocument,
  claimTest: claimTestNotification,
  verifyOwner: verifySubscriptionOwner,
  sendPush: sendTestPush,
};

export function createTestNotificationHandler(
  dependencies: TestNotificationDependencies = defaultDependencies,
) {
  return async function handleTestNotification(
    request: Request,
  ): Promise<Response> {
    const token = readBearerToken(request);
    if (!token) {
      return arabicJson({ ok: false, message: "يجب تسجيل الدخول." }, 401);
    }

    const body = await readJsonBody(request, testBodySchema);
    if (!body) {
      return arabicJson(
        { ok: false, message: "بيانات التنبيه غير صالحة." },
        400,
      );
    }

    let uid = "";
    try {
      uid = (await dependencies.verifyToken(token)).uid;
    } catch {
      return arabicJson({ ok: false, message: "جلسة الدخول غير صالحة." }, 401);
    }

    let userDocument: Record<string, unknown> | null;
    try {
      userDocument = await dependencies.loadUser(uid);
    } catch {
      return arabicJson(
        { ok: false, message: "تعذر التحقق من حساب مقدم الرعاية." },
        503,
      );
    }

    if (!caregiverProfileSchema.safeParse(userDocument).success) {
      return arabicJson(
        { ok: false, message: "هذا الإجراء متاح لمقدم الرعاية فقط." },
        403,
      );
    }

    const claim = await dependencies.claimTest(uid).catch(() => null);
    if (!claim) {
      return arabicJson(
        { ok: false, message: "تعذر تجهيز التنبيه التجريبي." },
        503,
      );
    }
    if (claim === "rate-limited") {
      return arabicJson(
        { ok: false, message: "يرجى الانتظار قبل إعادة التجربة." },
        429,
      );
    }

    try {
      const ownsSubscription = await dependencies.verifyOwner(
        body.subscriptionId,
        uid,
      );
      if (!ownsSubscription) {
        return arabicJson(
          { ok: false, message: "اشتراك هذا الجهاز غير مرتبط بالحساب." },
          403,
        );
      }

      await dependencies.sendPush(body.subscriptionId);
      return arabicJson({
        ok: true,
        message: "تم إرسال التنبيه التجريبي إلى هذا الجهاز.",
      });
    } catch (error) {
      const status =
        error instanceof OneSignalServerError ? error.httpStatus : 502;
      const category =
        error instanceof OneSignalServerError ? error.category : "upstream";
      console.error("OneSignal test notification failed", {
        requestId: "test",
        status,
        category,
      });
      return arabicJson(
        { ok: false, message: "تعذر إرسال التنبيه التجريبي." },
        502,
      );
    }
  };
}

export const handleTestNotification = createTestNotificationHandler();
