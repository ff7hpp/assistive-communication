"use client";

import { useState, type FormEvent } from "react";
import { signInAnonymously, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import {
  createAuthFailure,
  logSafeAuthError,
  type AuthFailure,
  type AuthStage,
} from "@/features/auth/auth-diagnostics";
import { AuthFailureFeedback } from "@/features/auth/auth-failure-feedback";
import { configureAuthPersistence } from "@/features/auth/auth-persistence";
import { patientSetupSchema } from "@/features/auth/auth-schemas";
import { createPatientProfile } from "@/features/auth/firestore-profiles";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { patients } from "@/data/mock-data";
import { useHydrated } from "@/features/auth/use-hydrated";

export function PatientSetupForm() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const hydrated = useHydrated();
  const [nameError, setNameError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<AuthFailure | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameError(null);
    setAuthError(null);

    const formData = new FormData(event.currentTarget);
    const parsed = patientSetupSchema.safeParse({
      displayName: formData.get("name"),
    });

    if (!parsed.success) {
      setNameError(parsed.error.flatten().fieldErrors.displayName?.[0] ?? null);
      return;
    }

    setPending(true);
    let auth: ReturnType<typeof getFirebaseClientAuth> | null = null;
    let createdAnonymousSession = false;
    let stage: AuthStage = "initializing";

    try {
      auth = getFirebaseClientAuth();
      await configureAuthPersistence(auth, "local");
      stage = "authenticating";
      const existingAnonymousUser = auth.currentUser?.isAnonymous
        ? auth.currentUser
        : null;
      const credential =
        existingAnonymousUser
          ? { user: existingAnonymousUser }
          : await signInAnonymously(auth);
      createdAnonymousSession = !existingAnonymousUser;

      stage = "saving profile";
      await createPatientProfile(
        credential.user.uid,
        parsed.data.displayName,
      );
      stage = "loading session";
      const profile = await refreshProfile({ throwOnError: true });
      if (profile?.role !== "patient") {
        throw { code: "failed-precondition" };
      }
      router.replace("/patient");
    } catch (error) {
      if (
        stage !== "loading session" &&
        createdAnonymousSession &&
        auth?.currentUser?.isAnonymous
      ) {
        await signOut(auth).catch(() => undefined);
      }
      const failure = createAuthFailure(error, stage);
      logSafeAuthError(failure);
      setAuthError(failure);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid gap-5" noValidate>
      <label className="grid gap-2 font-bold" htmlFor="patient-name">
        اسم المستخدم
        <input
          id="patient-name"
          name="name"
          autoComplete="name"
          defaultValue={patients[0].name}
          disabled={!hydrated || pending}
          required
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "patient-name-error" : undefined}
          className="min-h-14 rounded-xl border border-outline-variant bg-surface-low px-4 text-lg focus:border-primary"
        />
        {nameError ? (
          <span
            id="patient-name-error"
            className="text-sm font-normal text-error"
          >
            {nameError}
          </span>
        ) : null}
      </label>
      {authError ? (
        <AuthFailureFeedback failure={authError} />
      ) : null}
      <button
        type="submit"
        disabled={!hydrated || pending}
        className="min-h-16 rounded-xl bg-primary px-6 text-xl font-bold text-on-primary shadow-lg disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "جارٍ بدء الاستخدام..." : "بدء الاستخدام"}
      </button>
    </form>
  );
}
