import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  type Auth,
} from "firebase/auth";
import {
  createAuthFailure,
  logSafeAuthError,
} from "@/features/auth/auth-diagnostics";

export type PersistencePreference = "local" | "session";
export type PersistenceResult = PersistencePreference | "default";

export async function configureAuthPersistence(
  auth: Auth,
  preference: PersistencePreference = "local",
): Promise<PersistenceResult> {
  const preferredPersistence =
    preference === "local"
      ? browserLocalPersistence
      : browserSessionPersistence;

  try {
    await setPersistence(auth, preferredPersistence);
    return preference;
  } catch (preferredError) {
    logSafeAuthError(createAuthFailure(preferredError, "initializing"));
  }

  if (preference === "local") {
    try {
      await setPersistence(auth, browserSessionPersistence);
      return "session";
    } catch (fallbackError) {
      logSafeAuthError(createAuthFailure(fallbackError, "initializing"));
    }
  }

  return "default";
}
