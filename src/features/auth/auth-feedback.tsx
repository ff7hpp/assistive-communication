"use client";

import { MaterialIcon } from "@/components/ui/material-icon";
import { AuthFailureFeedback } from "@/features/auth/auth-failure-feedback";
import type { AuthFailure } from "@/features/auth/auth-diagnostics";

export function AuthLoadingScreen({
  message = "جارٍ استعادة الجلسة...",
}: {
  message?: string;
}) {
  return (
    <main
      className="page-shell flex items-center justify-center"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="soft-card grid max-w-md justify-items-center gap-4 p-8 text-center">
        <MaterialIcon
          name="progress_activity"
          className="animate-spin text-5xl text-primary"
        />
        <p className="font-bold">{message}</p>
      </div>
    </main>
  );
}

export function AuthErrorScreen({
  failure,
  onRetry,
}: {
  failure: AuthFailure;
  onRetry: () => void;
}) {
  return (
    <main className="page-shell flex items-center justify-center">
      <div
        className="soft-card grid max-w-md justify-items-center gap-4 p-8 text-center"
      >
        <MaterialIcon name="error" className="text-5xl text-error" />
        <AuthFailureFeedback failure={failure} />
        <button
          type="button"
          onClick={onRetry}
          className="min-h-12 rounded-xl bg-primary px-6 font-bold text-on-primary"
        >
          إعادة المحاولة
        </button>
      </div>
    </main>
  );
}
