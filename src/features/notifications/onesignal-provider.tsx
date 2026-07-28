"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/auth-provider";
import {
  logSafeOneSignalClientError,
  readOneSignalDeviceSnapshot,
  requestOneSignalPermission,
  retryOneSignalInitialization,
  syncOneSignalIdentity,
  type OneSignalAvailability,
  type OneSignalDeviceSnapshot,
} from "@/features/notifications/onesignal-client";

export type OneSignalUiStatus =
  | "denied"
  | "disabled"
  | "enabled"
  | "error"
  | "loading"
  | "unconfigured"
  | "unsupported";

type OneSignalContextValue = {
  status: OneSignalUiStatus;
  pending: boolean;
  permission: NotificationPermission | null;
  optedIn: boolean;
  subscriptionId: string | null;
  requestPermission: () => Promise<void>;
  retry: () => Promise<void>;
};

const emptySnapshot: OneSignalDeviceSnapshot = {
  permission: "default",
  optedIn: false,
  subscriptionId: null,
};
const OneSignalContext = createContext<OneSignalContextValue | null>(null);

function statusFor(
  availability: OneSignalAvailability,
  snapshot: OneSignalDeviceSnapshot,
): OneSignalUiStatus {
  if (availability.kind === "unconfigured") return "unconfigured";
  if (availability.kind === "unsupported" || availability.kind === "server") {
    return "unsupported";
  }
  if (availability.kind === "error") return "error";
  if (snapshot.permission === "denied") return "denied";
  if (
    snapshot.permission === "granted" &&
    snapshot.optedIn &&
    snapshot.subscriptionId
  ) {
    return "enabled";
  }
  return "disabled";
}

export function OneSignalProvider({ children }: { children: ReactNode }) {
  const { user, profile, loading: authLoading } = useAuth();
  const [availability, setAvailability] = useState<OneSignalAvailability>({
    kind: "server",
  });
  const [snapshot, setSnapshot] =
    useState<OneSignalDeviceSnapshot>(emptySnapshot);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshFromSdk = useCallback((next: OneSignalAvailability) => {
    setAvailability(next);
    if (next.kind === "ready") {
      setSnapshot(readOneSignalDeviceSnapshot(next.sdk));
    }
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    let cancelled = false;
    let cleanup = () => {};

    async function synchronize() {
      setLoading(true);
      const caregiverUid =
        user &&
        !user.isAnonymous &&
        profile?.role === "caregiver"
          ? user.uid
          : null;

      try {
        const next = await syncOneSignalIdentity(caregiverUid);
        if (cancelled) return;
        refreshFromSdk(next);

        if (next.kind === "ready") {
          const update = () => {
            if (!cancelled) {
              setSnapshot(readOneSignalDeviceSnapshot(next.sdk));
            }
          };
          next.sdk.Notifications.addEventListener("permissionChange", update);
          next.sdk.User.PushSubscription.addEventListener("change", update);
          cleanup = () => {
            next.sdk.Notifications.removeEventListener(
              "permissionChange",
              update,
            );
            next.sdk.User.PushSubscription.removeEventListener(
              "change",
              update,
            );
          };
        }
      } catch (error) {
        logSafeOneSignalClientError("synchronizing identity", error);
        if (!cancelled) {
          setAvailability({ kind: "error" });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void synchronize();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [authLoading, profile?.role, refreshFromSdk, user]);

  const requestPermission = useCallback(async () => {
    setPending(true);
    try {
      const next = await requestOneSignalPermission();
      refreshFromSdk(next);
    } catch (error) {
      logSafeOneSignalClientError("requesting permission", error);
      setAvailability({ kind: "error" });
    } finally {
      setPending(false);
    }
  }, [refreshFromSdk]);

  const retry = useCallback(async () => {
    setPending(true);
    try {
      const next = await retryOneSignalInitialization();
      refreshFromSdk(next);
    } finally {
      setPending(false);
    }
  }, [refreshFromSdk]);

  const value = useMemo<OneSignalContextValue>(
    () => ({
      status: loading ? "loading" : statusFor(availability, snapshot),
      pending,
      permission:
        availability.kind === "ready" ? snapshot.permission : null,
      optedIn: snapshot.optedIn,
      subscriptionId: snapshot.subscriptionId,
      requestPermission,
      retry,
    }),
    [
      availability,
      loading,
      pending,
      requestPermission,
      retry,
      snapshot,
    ],
  );

  return (
    <OneSignalContext.Provider value={value}>
      {children}
    </OneSignalContext.Provider>
  );
}

export function useOneSignal(): OneSignalContextValue {
  const context = useContext(OneSignalContext);
  if (!context) {
    throw new Error("useOneSignal must be used inside OneSignalProvider.");
  }
  return context;
}
