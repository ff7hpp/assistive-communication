import {
  getFirebaseAuthErrorMessage,
  getSafeFirebaseErrorCode,
} from "@/features/auth/firebase-errors";

export type AuthStage =
  | "initializing"
  | "authenticating"
  | "saving profile"
  | "loading session";

export type AuthFailure = {
  message: string;
  code?: string;
  stage: AuthStage;
};

type RuntimeOverrides = {
  hostname?: string;
  secureContext?: boolean;
};

const environmentPresence = {
  apiKey: Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: Boolean(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
  projectId: Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  messagingSenderId: Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ),
  appId: Boolean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
};

export function getSafeAuthDiagnostics(
  stage: AuthStage,
  overrides: RuntimeOverrides = {},
  code?: string,
) {
  const hostname =
    overrides.hostname ??
    (typeof window === "undefined" ? "غير متاح" : window.location.hostname);
  const secureContext =
    overrides.secureContext ??
    (typeof window === "undefined" ? false : window.isSecureContext);

  return {
    hostname,
    secureContext,
    environmentPresent: environmentPresence,
    stage,
    authErrorCode: code?.startsWith("auth/") ? code : undefined,
    firestoreErrorCode:
      code && !code.startsWith("auth/") ? code : undefined,
  };
}

export function createAuthFailure(
  error: unknown,
  stage: AuthStage,
): AuthFailure {
  const code = getSafeFirebaseErrorCode(error);
  const baseMessage = getFirebaseAuthErrorMessage(error);
  const prefix =
    stage === "saving profile"
      ? "نجحت المصادقة، لكن تعذر حفظ ملف المستخدم. "
      : stage === "loading session"
        ? "نجحت المصادقة، لكن تعذر تحميل ملف المستخدم. "
        : "";

  return {
    message: `${prefix}${baseMessage}`,
    code,
    stage,
  };
}

export function logSafeAuthError(failure: AuthFailure): void {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  const diagnostics = getSafeAuthDiagnostics(
    failure.stage,
    undefined,
    failure.code,
  );

  console.error("[wesal-auth]", {
    code: failure.code ?? "unknown",
    stage: failure.stage,
    hostname: diagnostics.hostname,
  });
}
