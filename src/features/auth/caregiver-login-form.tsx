"use client";

import { useState, type FormEvent } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/material-icon";
import { useAuth } from "@/features/auth/auth-provider";
import {
  createAuthFailure,
  logSafeAuthError,
  type AuthFailure,
  type AuthStage,
} from "@/features/auth/auth-diagnostics";
import { AuthFailureFeedback } from "@/features/auth/auth-failure-feedback";
import { configureAuthPersistence } from "@/features/auth/auth-persistence";
import { caregiverLoginSchema } from "@/features/auth/auth-schemas";
import { getUserProfile } from "@/features/auth/firestore-profiles";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { useHydrated } from "@/features/auth/use-hydrated";

type FieldErrors = {
  email?: string;
  password?: string;
};

export function CaregiverLoginForm() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const hydrated = useHydrated();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState<AuthFailure | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setAuthError(null);

    const formData = new FormData(event.currentTarget);
    const parsed = caregiverLoginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: errors.email?.[0],
        password: errors.password?.[0],
      });
      return;
    }

    setPending(true);
    let auth: ReturnType<typeof getFirebaseClientAuth> | null = null;
    let stage: AuthStage = "initializing";

    try {
      auth = getFirebaseClientAuth();
      await configureAuthPersistence(
        auth,
        formData.get("remember") === "on" ? "local" : "session",
      );
      stage = "authenticating";
      const credential = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password,
      );
      stage = "loading session";
      const profile = await getUserProfile(
        credential.user.uid,
        "caregiver",
      );

      if (profile?.role !== "caregiver") {
        await signOut(auth);
        setAuthError({
          message: "هذا الحساب غير مسجل كمقدم رعاية.",
          code: "failed-precondition",
          stage,
        });
        setPending(false);
        return;
      }

      await refreshProfile({ throwOnError: true });
      router.replace("/caregiver/dashboard");
    } catch (error) {
      if (auth?.currentUser) {
        await signOut(auth).catch(() => undefined);
      }
      const failure = createAuthFailure(error, stage);
      logSafeAuthError(failure);
      setAuthError(failure);
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-5" noValidate>
        <label className="grid gap-2 font-bold" htmlFor="email">
          البريد الإلكتروني
          <span className="relative">
            <MaterialIcon
              name="mail"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="email"
              name="email"
              type="email"
              dir="ltr"
              placeholder="name@example.com"
              autoComplete="email"
              disabled={!hydrated || pending}
              required
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "login-email-error" : undefined
              }
              className="min-h-14 w-full rounded-xl border-0 bg-surface-container px-12 text-left focus:ring-2 focus:ring-primary"
            />
          </span>
          {fieldErrors.email ? (
            <span
              id="login-email-error"
              className="text-sm font-normal text-error"
            >
              {fieldErrors.email}
            </span>
          ) : null}
        </label>
        <div className="grid gap-2 font-bold">
          <label htmlFor="password">كلمة المرور</label>
          <span className="relative">
            <MaterialIcon
              name="lock"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              disabled={!hydrated || pending}
              required
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
              className="min-h-14 w-full rounded-xl border-0 bg-surface-container px-12 text-left focus:ring-2 focus:ring-primary"
            />
          </span>
          {fieldErrors.password ? (
            <span
              id="login-password-error"
              className="text-sm font-normal text-error"
            >
              {fieldErrors.password}
            </span>
          ) : null}
        </div>
        <label className="flex min-h-12 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="remember"
            defaultChecked
            disabled={!hydrated || pending}
            className="size-5 accent-primary"
          />
          تذكرني
        </label>
        {authError ? (
          <AuthFailureFeedback failure={authError} />
        ) : null}
        <button
          type="submit"
          disabled={!hydrated || pending}
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary shadow-lg disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
          <MaterialIcon name="login" />
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        ليس لديك حساب؟{" "}
        <Link href="/caregiver/register" className="font-bold text-primary">
          إنشاء حساب
        </Link>
      </p>
    </>
  );
}
