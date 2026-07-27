"use client";

import type { AuthFailure } from "@/features/auth/auth-diagnostics";
import { getSafeAuthDiagnostics } from "@/features/auth/auth-diagnostics";

export function AuthFailureFeedback({ failure }: { failure: AuthFailure }) {
  const isDevelopment = process.env.NODE_ENV === "development";
  const diagnostics = isDevelopment
    ? getSafeAuthDiagnostics(failure.stage, undefined, failure.code)
    : null;

  return (
    <div className="grid gap-3" role="alert">
      <p className="text-sm font-bold text-error">
        {failure.message}
        {isDevelopment && failure.code ? (
          <span className="mt-1 block font-mono" dir="ltr">
            {failure.code}
          </span>
        ) : null}
      </p>
      {diagnostics ? (
        <details className="rounded-xl bg-surface-low p-3 text-xs leading-6 text-muted">
          <summary className="cursor-pointer font-bold">
            تشخيص المصادقة الآمن
          </summary>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-right">
            <dt>المضيف</dt>
            <dd dir="ltr">{diagnostics.hostname}</dd>
            <dt>سياق آمن</dt>
            <dd>{diagnostics.secureContext ? "نعم" : "لا"}</dd>
            <dt>المرحلة</dt>
            <dd dir="ltr">{diagnostics.stage}</dd>
            {Object.entries(diagnostics.environmentPresent).map(
              ([name, present]) => (
                <div key={name} className="contents">
                  <dt dir="ltr">{name}</dt>
                  <dd dir="ltr">{present ? "true" : "false"}</dd>
                </div>
              ),
            )}
            {diagnostics.authErrorCode ? (
              <>
                <dt>رمز Auth</dt>
                <dd dir="ltr">{diagnostics.authErrorCode}</dd>
              </>
            ) : null}
            {diagnostics.firestoreErrorCode ? (
              <>
                <dt>رمز Firestore</dt>
                <dd dir="ltr">{diagnostics.firestoreErrorCode}</dd>
              </>
            ) : null}
          </dl>
        </details>
      ) : null}
    </div>
  );
}
