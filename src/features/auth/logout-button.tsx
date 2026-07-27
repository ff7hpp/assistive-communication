"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/material-icon";
import { useAuth } from "@/features/auth/auth-provider";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";

export function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setPending(true);
    setError(null);
    try {
      await logout();
      router.replace("/caregiver/login");
    } catch (logoutError) {
      setError(getFirebaseAuthErrorMessage(logoutError));
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          void handleLogout();
        }}
        className="flex min-h-18 w-full items-center gap-4 px-5 py-4 text-right font-bold text-error hover:bg-error-container/40 disabled:cursor-wait disabled:opacity-70"
      >
        <span className="grid size-11 place-items-center rounded-full bg-error-container">
          <MaterialIcon name="logout" />
        </span>
        {pending ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
      </button>
      {error ? (
        <p className="px-5 pb-4 text-sm font-bold text-error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
