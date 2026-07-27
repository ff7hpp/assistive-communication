"use client";

import { useState, type FormEvent } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/material-icon";
import { useAuth } from "@/features/auth/auth-provider";
import { caregiverLoginSchema } from "@/features/auth/auth-schemas";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import { getUserProfile } from "@/features/auth/firestore-profiles";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

type FieldErrors = {
  email?: string;
  password?: string;
};

export function CaregiverLoginForm() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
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

    try {
      auth = getFirebaseClientAuth();
      await setPersistence(
        auth,
        formData.get("remember") === "on"
          ? browserLocalPersistence
          : browserSessionPersistence,
      );
      const credential = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password,
      );
      const profile = await getUserProfile(credential.user.uid);

      if (profile?.role !== "caregiver") {
        await signOut(auth);
        setAuthError("هذا الحساب غير مسجل كمقدم رعاية.");
        setPending(false);
        return;
      }

      await refreshProfile();
      router.replace("/caregiver/dashboard");
    } catch (error) {
      if (auth?.currentUser) {
        await signOut(auth).catch(() => undefined);
      }
      setAuthError(getFirebaseAuthErrorMessage(error));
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
          <span className="flex justify-between gap-3">
            <label htmlFor="password">كلمة المرور</label>
            <button type="button" className="text-sm text-primary">
              نسيت كلمة المرور؟
            </button>
          </span>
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
            className="size-5 accent-primary"
          />
          تذكرني
        </label>
        {authError ? (
          <p className="text-sm font-bold text-error" role="alert">
            {authError}
          </p>
        ) : null}
        <button
          disabled={pending}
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
