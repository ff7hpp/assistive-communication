"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/material-icon";
import { AuthLoadingScreen } from "@/features/auth/auth-feedback";
import { useAuth } from "@/features/auth/auth-provider";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";

type ConfirmAction = "patient" | "caregiver" | "logout" | null;

const roleLabel = {
  patient: "مستخدم",
  caregiver: "مقدم رعاية",
} as const;

export function AccountSwitchPanel() {
  const router = useRouter();
  const { user, profile, loading, logout } = useAuth();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (loading) {
    return <AuthLoadingScreen />;
  }

  async function signOutThenGo(destination: string) {
    setPending(true);
    setError("");

    try {
      window.dispatchEvent(new Event("wesal:session-ending"));
      await logout();
      router.replace(destination);
    } catch (switchError) {
      setError(getFirebaseAuthErrorMessage(switchError));
      setPending(false);
    }
  }

  function continueAsPatient() {
    if (profile?.role === "patient") {
      router.replace("/patient");
      return;
    }

    if (profile?.role === "caregiver") {
      setConfirmAction("patient");
      return;
    }

    router.replace("/patient/setup");
  }

  function continueAsCaregiver() {
    if (profile?.role === "caregiver") {
      router.replace("/caregiver/dashboard");
      return;
    }

    if (profile?.role === "patient") {
      setConfirmAction("caregiver");
      return;
    }

    router.replace("/caregiver/login");
  }

  async function confirm() {
    if (confirmAction === "patient") {
      await signOutThenGo("/");
      return;
    }

    if (confirmAction === "caregiver") {
      await signOutThenGo("/caregiver/login");
      return;
    }

    if (confirmAction === "logout") {
      await signOutThenGo("/");
    }
  }

  const activeAccount = profile
    ? `${roleLabel[profile.role]}: ${profile.displayName}`
    : user
      ? "جلسة مسجلة بدون ملف مكتمل"
      : "لا توجد جلسة نشطة";
  const patientWarning = profile?.role === "patient";
  const caregiverWarning = profile?.role === "caregiver";

  return (
    <main className="page-shell flex items-center justify-center">
      <section className="soft-card grid w-full max-w-2xl gap-6 p-6 md:p-8">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-full bg-primary-fixed text-primary">
            <MaterialIcon name="manage_accounts" className="text-3xl" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">تبديل الحساب أو نوع الاستخدام</h1>
            <p className="mt-1 text-muted">الحساب النشط حالياً: {activeAccount}</p>
          </div>
        </div>

        {patientWarning ? (
          <p className="rounded-2xl bg-warning-container px-4 py-3 leading-7 text-foreground">
            هذا مستخدم مجهول على هذا الجهاز. قد يؤدي تبديل الحساب إلى إنشاء
            مستخدم جديد على هذا الجهاز. لن يتم حذف ملف المستخدم من وصال.
          </p>
        ) : null}

        {caregiverWarning ? (
          <p className="rounded-2xl bg-surface-container px-4 py-3 leading-7 text-muted">
            للتبديل إلى وضع المستخدم، سيتم تسجيل الخروج من حساب مقدم الرعاية
            ثم الرجوع لاختيار نوع الاستخدام.
          </p>
        ) : null}

        {confirmAction ? (
          <div role="alertdialog" aria-modal="true" className="grid gap-4 rounded-3xl border border-outline-variant bg-surface-low p-5">
            <h2 className="text-xl font-bold">تأكيد التبديل</h2>
            <p className="leading-7 text-muted">
              سيتم تسجيل الخروج من الحساب النشط قبل المتابعة. لا يتم حذف أي
              ملف في Firestore.
            </p>
            {error ? <p className="text-sm font-bold text-error">{error}</p> : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => void confirm()}
                className="min-h-14 rounded-xl bg-primary px-5 font-bold text-on-primary disabled:cursor-wait disabled:opacity-70"
              >
                {pending ? "جارٍ التبديل..." : "تأكيد"}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmAction(null)}
                className="min-h-14 rounded-xl bg-surface-container px-5 font-bold"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            <button
              type="button"
              onClick={continueAsPatient}
              className="flex min-h-16 items-center gap-3 rounded-xl bg-primary px-5 font-bold text-on-primary"
            >
              <MaterialIcon name="accessible_forward" />
              المتابعة كمستخدم
            </button>
            <button
              type="button"
              onClick={continueAsCaregiver}
              className="flex min-h-16 items-center gap-3 rounded-xl bg-secondary-container px-5 font-bold text-foreground"
            >
              <MaterialIcon name="family_restroom" />
              المتابعة كمقدم رعاية
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction("logout")}
              className="flex min-h-16 items-center gap-3 rounded-xl bg-error-container px-5 font-bold text-error"
            >
              <MaterialIcon name="logout" />
              تسجيل الخروج
            </button>
            <Link
              href="/"
              className="flex min-h-16 items-center gap-3 rounded-xl bg-surface-container px-5 font-bold"
            >
              <MaterialIcon name="home" />
              العودة لاختيار نوع الاستخدام
            </Link>
            <button
              type="button"
              onClick={() => router.back()}
              className="min-h-14 rounded-xl bg-surface-low px-5 font-bold text-muted"
            >
              إلغاء
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
