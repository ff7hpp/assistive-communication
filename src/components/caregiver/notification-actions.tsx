"use client";

import { useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/material-icon";
import { useAuth } from "@/features/auth/auth-provider";
import { useOneSignal } from "@/features/notifications/onesignal-provider";

const statusMessage = {
  "configuration-error": "إعداد خدمة التنبيهات لا يطابق عنوان الموقع",
  denied: "تم رفض الإذن",
  disabled: "التنبيهات غير مفعّلة",
  enabled: "التنبيهات مفعّلة",
  error: "تعذر تفعيل التنبيهات",
  loading: "جارٍ التحقق من حالة التنبيهات...",
  "sdk-unavailable": "تعذر تحميل خدمة التنبيهات",
  "service-worker-error": "تعذر تشغيل خدمة التنبيهات في المتصفح",
  unconfigured: "خدمة التنبيهات غير مهيأة",
  unsubscribed: "تم منح الإذن لكن الاشتراك لم يكتمل",
  unsupported: "المتصفح لا يدعم التنبيهات",
} as const;

export function NotificationActions() {
  const { user, profile } = useAuth();
  const {
    status,
    pending,
    optedIn,
    subscriptionId,
    requestPermission,
    retry,
  } = useOneSignal();
  const [testPending, setTestPending] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const canTest =
    profile?.role === "caregiver" &&
    Boolean(user && !user.isAnonymous) &&
    status === "enabled" &&
    optedIn &&
    Boolean(subscriptionId);

  async function sendTestNotification() {
    if (!canTest || !user || !subscriptionId) return;

    setTestPending(true);
    setTestMessage("");
    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/notifications/test", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscriptionId }),
        cache: "no-store",
      });
      const result = (await response.json().catch(() => null)) as {
        message?: unknown;
      } | null;
      setTestMessage(
        typeof result?.message === "string"
          ? result.message
          : response.ok
            ? "تم إرسال التنبيه التجريبي."
            : "تعذر إرسال التنبيه التجريبي.",
      );
    } catch {
      setTestMessage("تعذر إرسال التنبيه التجريبي.");
    } finally {
      setTestPending(false);
    }
  }

  return (
    <div className="grid w-full gap-3">
      <div
        role="status"
        className="rounded-xl bg-primary-fixed p-4 font-bold text-primary"
      >
        <p>{statusMessage[status]}</p>
        <p className="mt-1 text-sm font-medium text-muted">
          حالة اشتراك هذا الجهاز:{" "}
          {optedIn && subscriptionId ? "مشترك" : "غير مشترك"}
        </p>
      </div>

      {status === "denied" ? (
        <p className="rounded-xl bg-error-container p-4 font-bold text-on-error-container">
          افتح إعدادات الموقع في Chrome، وغيّر الإشعارات إلى السماح، ثم
          اضغط إعادة التحقق.
        </p>
      ) : null}

      {status === "sdk-unavailable" ? (
        <p className="rounded-xl bg-error-container p-4 font-bold text-on-error-container">
          أوقف حجب OneSignal لهذا الموقع في إضافات أو حماية المتصفح، ثم
          أعد المحاولة.
        </p>
      ) : null}

      {status === "disabled" || status === "unsubscribed" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => void requestPermission()}
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary disabled:cursor-wait disabled:opacity-70"
        >
          <MaterialIcon name="notifications" />
          {pending
            ? "جارٍ التفعيل..."
            : status === "unsubscribed"
              ? "إكمال تفعيل التنبيهات"
              : "تفعيل التنبيهات"}
        </button>
      ) : null}

      {status === "denied" ||
      status === "configuration-error" ||
      status === "error" ||
      status === "sdk-unavailable" ||
      status === "service-worker-error" ||
      status === "unconfigured" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => void retry()}
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary disabled:cursor-wait disabled:opacity-70"
        >
          <MaterialIcon name="refresh" />
          {status === "denied" ? "إعادة التحقق" : "إعادة المحاولة"}
        </button>
      ) : null}

      {canTest ? (
        <button
          type="button"
          disabled={testPending}
          onClick={() => void sendTestNotification()}
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-secondary-container px-6 font-bold text-foreground disabled:cursor-wait disabled:opacity-70"
        >
          <MaterialIcon name="send" />
          {testPending
            ? "جارٍ إرسال التنبيه..."
            : "إرسال تنبيه تجريبي لهذا الجهاز"}
        </button>
      ) : null}

      {testMessage ? (
        <p
          role="status"
          className="rounded-xl bg-surface-container p-4 font-bold"
        >
          {testMessage}
        </p>
      ) : null}

      <Link
        href="/caregiver/dashboard"
        className="flex min-h-14 items-center justify-center rounded-xl font-bold text-primary hover:bg-surface-container"
      >
        ليس الآن
      </Link>
    </div>
  );
}
