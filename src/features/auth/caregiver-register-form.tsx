"use client";

import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signOut,
  updateProfile,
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
import { caregiverRegistrationSchema } from "@/features/auth/auth-schemas";
import { createCaregiverProfile } from "@/features/auth/firestore-profiles";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { useHydrated } from "@/features/auth/use-hydrated";

const fields = [
  { id: "name", label: "الاسم الكامل", type: "text", icon: "person" },
  { id: "email", label: "البريد الإلكتروني", type: "email", icon: "mail" },
  { id: "password", label: "كلمة المرور", type: "password", icon: "lock" },
  {
    id: "confirm-password",
    label: "تأكيد كلمة المرور",
    type: "password",
    icon: "lock",
  },
] as const;

type FieldErrors = Partial<Record<(typeof fields)[number]["id"], string>>;

export function CaregiverRegisterForm() {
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
    const parsed = caregiverRegistrationSchema.safeParse({
      displayName: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      passwordConfirmation: formData.get("confirm-password"),
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        name: errors.displayName?.[0],
        email: errors.email?.[0],
        password: errors.password?.[0],
        "confirm-password": errors.passwordConfirmation?.[0],
      });
      return;
    }

    setPending(true);
    let auth: ReturnType<typeof getFirebaseClientAuth> | null = null;
    let createdUser: Awaited<
      ReturnType<typeof createUserWithEmailAndPassword>
    >["user"] | null = null;
    let stage: AuthStage = "initializing";
    let profileSaved = false;

    try {
      auth = getFirebaseClientAuth();
      await configureAuthPersistence(auth, "local");
      stage = "authenticating";
      const credential = await createUserWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password,
      );
      createdUser = credential.user;
      await updateProfile(createdUser, {
        displayName: parsed.data.displayName,
      });
      stage = "saving profile";
      await createCaregiverProfile(createdUser, parsed.data.displayName);
      profileSaved = true;
      stage = "loading session";
      const profile = await refreshProfile({ throwOnError: true });
      if (profile?.role !== "caregiver") {
        throw { code: "failed-precondition" };
      }
      router.replace("/caregiver/notifications");
    } catch (error) {
      if (createdUser && !profileSaved) {
        await deleteUser(createdUser).catch(async () => {
          if (auth) {
            await signOut(auth).catch(() => undefined);
          }
        });
      }
      const failure = createAuthFailure(error, stage);
      logSafeAuthError(failure);
      setAuthError(failure);
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-7 grid gap-4" noValidate>
        {fields.map((field) => {
          const error = fieldErrors[field.id];

          return (
            <label
              key={field.id}
              className="grid gap-2 font-bold"
              htmlFor={field.id}
            >
              {field.label}
              <span className="relative">
                <MaterialIcon
                  name={field.icon}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  id={field.id}
                  name={field.id}
                  type={field.type}
                  autoComplete={
                    field.id === "name"
                      ? "name"
                      : field.id === "email"
                        ? "email"
                        : "new-password"
                  }
                  disabled={!hydrated || pending}
                  required
                  dir={field.type === "email" ? "ltr" : undefined}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${field.id}-error` : undefined}
                  className="min-h-14 w-full rounded-xl border border-outline-variant bg-surface-low px-12 focus:border-primary focus:ring-2 focus:ring-primary/25"
                />
              </span>
              {error ? (
                <span
                  id={`${field.id}-error`}
                  className="text-sm font-normal text-error"
                >
                  {error}
                </span>
              ) : null}
            </label>
          );
        })}
        {authError ? (
          <AuthFailureFeedback failure={authError} />
        ) : null}
        <button
          type="submit"
          disabled={!hydrated || pending}
          className="mt-2 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary shadow-lg disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "جارٍ إنشاء الحساب..." : "إنشاء حساب"}
          <MaterialIcon name="arrow_forward" />
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        لديك حساب بالفعل؟{" "}
        <Link href="/caregiver/login" className="font-bold text-primary">
          تسجيل الدخول
        </Link>
      </p>
    </>
  );
}
