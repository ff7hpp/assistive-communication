"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import {
  createPairingCode,
  type ActivePairingCode,
} from "@/lib/pairing/pairing-service";
import { MaterialIcon } from "@/components/ui/material-icon";

function remainingTime(expiresAt: Date | null): string {
  if (!expiresAt) return "--:--";

  const seconds = Math.max(
    0,
    Math.ceil((expiresAt.getTime() - Date.now()) / 1000),
  );
  const minutes = Math.floor(seconds / 60);

  return `${minutes.toString().padStart(2, "0")}:${(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

export function PairingCodeCard() {
  const { user } = useAuth();
  const initialGenerationStarted = useRef(false);
  const [activeCode, setActiveCode] = useState<ActivePairingCode | null>(null);
  const [timer, setTimer] = useState("--:--");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateCode = useCallback(async () => {
    if (!user?.isAnonymous) {
      setError("تعذر التحقق من حساب المستخدم.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      const nextCode = await createPairingCode(user.uid);
      setActiveCode(nextCode);
      setTimer(remainingTime(nextCode.expiresAt));
    } catch (generationError) {
      setError(getFirebaseAuthErrorMessage(generationError));
    } finally {
      setPending(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.isAnonymous || initialGenerationStarted.current) return;

    initialGenerationStarted.current = true;
    void generateCode();
  }, [generateCode, user]);

  useEffect(() => {
    if (!activeCode) return;

    const updateTimer = () => setTimer(remainingTime(activeCode.expiresAt));
    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, [activeCode]);

  const displayedCode = activeCode?.code ?? "------";

  return (
    <section className="soft-card flex w-full max-w-2xl flex-col items-center gap-8 p-8 text-center md:p-12">
      <span className="grid size-20 place-items-center rounded-full bg-primary-fixed text-primary">
        <MaterialIcon name="devices_other" className="text-4xl" />
      </span>
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">رمز الربط</h1>
        <p className="mt-2 text-lg text-muted">
          أعطِ هذا الرمز لفرد العائلة لربط جهازه
        </p>
        <p className="mt-2 text-muted">
          أنشئ رمزاً جديداً لكل فرد من العائلة تريد ربطه.
        </p>
      </div>
      <div
        className="flex gap-2"
        dir="ltr"
        aria-label={
          activeCode ? `رمز الربط ${activeCode.code}` : "جارٍ إنشاء رمز الربط"
        }
      >
        {displayedCode.split("").map((digit, index) => (
          <span
            key={`${digit}-${index}`}
            className="grid size-12 place-items-center rounded-xl border border-outline-variant bg-surface-container text-2xl font-bold text-primary md:size-16 md:text-3xl"
          >
            {digit}
          </span>
        ))}
      </div>
      <p className="flex items-center gap-2 rounded-xl bg-surface-low px-4 py-3 text-muted">
        <MaterialIcon name="timer" />
        ينتهي الرمز خلال {timer} دقيقة
      </p>
      {error ? (
        <p role="alert" className="rounded-xl bg-error-container px-4 py-3 text-error">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() => void generateCode()}
        className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary shadow-lg disabled:cursor-wait disabled:opacity-70"
      >
        <MaterialIcon name="refresh" />
        {pending ? "جارٍ إنشاء الرمز..." : "إنشاء رمز جديد"}
      </button>
    </section>
  );
}
