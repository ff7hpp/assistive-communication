"use client";

import { useState, type FormEvent } from "react";
import { CodeInput } from "@/components/shared/code-input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import {
  getFirebaseAuthErrorMessage,
  getSafeFirebaseErrorCode,
} from "@/features/auth/firebase-errors";
import {
  PairingError,
  redeemPairingCode,
} from "@/lib/pairing/pairing-service";

const pairingErrorMessages: Record<string, string> = {
  "invalid-code": "رمز الربط غير صحيح.",
  "expired-code": "انتهت صلاحية رمز الربط. اطلب رمزاً جديداً.",
  "used-code": "تم استخدام رمز الربط من قبل.",
};

function logSafePairingError(error: unknown): void {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  console.error("[wesal-pairing]", {
    stage: "pairing",
    code: getSafeFirebaseErrorCode(error) ?? "unknown",
  });
}

export function PairingForm() {
  const { user, profile } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!user || profile?.role !== "caregiver") {
      setError("يجب تسجيل الدخول كمقدم رعاية لإتمام الربط.");
      return;
    }

    setSubmitting(true);

    try {
      await redeemPairingCode(user.uid, code);
      setSuccess(true);
    } catch (pairingError) {
      if (pairingError instanceof PairingError) {
        setError(pairingErrorMessages[pairingError.code]);
      } else {
        logSafePairingError(pairingError);
        setError(getFirebaseAuthErrorMessage(pairingError));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid w-full gap-7" onSubmit={submit}>
      <CodeInput onChange={setCode} />
      <Button
        type="submit"
        fullWidth
        disabled={code.length !== 6 || submitting}
      >
        {submitting ? "جارٍ الربط..." : "ربط المستخدم"}
      </Button>
      {success ? (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 font-bold text-primary">
          تم ربط المستخدم بنجاح
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-xl bg-error-container p-4 font-bold text-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
