"use client";

import { useState, type FormEvent } from "react";
import { signInAnonymously, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { patientSetupSchema } from "@/features/auth/auth-schemas";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import { createPatientProfile } from "@/features/auth/firestore-profiles";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { patients } from "@/data/mock-data";

export function PatientSetupForm() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [nameError, setNameError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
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

    try {
      auth = getFirebaseClientAuth();
      const existingAnonymousUser = auth.currentUser?.isAnonymous
        ? auth.currentUser
        : null;
      const credential =
        existingAnonymousUser
          ? { user: existingAnonymousUser }
          : await signInAnonymously(auth);
      createdAnonymousSession = !existingAnonymousUser;

      await createPatientProfile(
        credential.user.uid,
        parsed.data.displayName,
      );
      await refreshProfile();
      router.replace("/patient");
    } catch (error) {
      if (createdAnonymousSession && auth?.currentUser?.isAnonymous) {
        await signOut(auth).catch(() => undefined);
      }
      setAuthError(getFirebaseAuthErrorMessage(error));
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
          defaultValue={patients[0].name}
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
        <p className="text-sm font-bold text-error" role="alert">
          {authError}
        </p>
      ) : null}
      <button
        disabled={pending}
        className="min-h-16 rounded-xl bg-primary px-6 text-xl font-bold text-on-primary shadow-lg disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "جارٍ بدء الاستخدام..." : "بدء الاستخدام"}
      </button>
    </form>
  );
}
