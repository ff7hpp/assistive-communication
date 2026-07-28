"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/auth-provider";
import {
  clearOneSignalIdentity,
  logSafeOneSignalClientError,
  readOneSignalDeviceSnapshot,
  requestOneSignalPermission,
  retryOneSignalInitialization,
  syncOneSignalIdentity,
  type OneSignalAvailability,
  type OneSignalDeviceSnapshot,
} from "@/features/notifications/onesignal-client";

export type OneSignalUiStatus =
  | "configuration-error"
  | "denied"
  | "disabled"
  | "enabled"
  | "error"
  | "loading"
  | "sdk-unavailable"
  | "service-worker-error"
  | "unconfigured"
  | "unsubscribed"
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
  if (availability.kind === "error") {
    if (
      availability.reason === "app-unconfigured" ||
      availability.reason === "origin-mismatch"
    ) {
      return "configuration-error";
    }
    if (availability.reason === "sdk-unavailable") return "sdk-unavailable";
    if (availability.reason === "service-worker") {
      return "service-worker-error";
    }
    return "error";
  }
  if (snapshot.permission === "denied") return "denied";
  if (
    snapshot.permission === "granted" &&
    snapshot.optedIn &&
    snapshot.subscriptionId
  ) {
    return "enabled";
  }
  if (snapshot.permission === "granted") return "unsubscribed";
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
  const hadCaregiverSession = useRef(false);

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

    const caregiverUid =
      user && !user.isAnonymous && profile?.role === "caregiver"
        ? user.uid
        : null;
    if (!caregiverUid) {
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        setLoading(false);
        setAvailability({ kind: "server" });
        setSnapshot(emptySnapshot);
      });
      if (hadCaregiverSession.current) {
        hadCaregiverSession.current = false;
        void clearOneSignalIdentity().catch((error) => {
          logSafeOneSignalClientError("logging out identity", error);
        });
      }
      return () => {
        cancelled = true;
      };
    }
    hadCaregiverSession.current = true;

    let cancelled = false;
    let cleanup = () => {};

    async function synchronize() {
      setLoading(true);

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
          setAvailability({ kind: "error", reason: "initialization" });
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
      setAvailability({ kind: "error", reason: "initialization" });
    } finally {
      setPending(false);
    }
  }, [refreshFromSdk]);

  const retry = useCallback(async () => {
    setPending(true);
    try {
      const next = await retryOneSignalInitialization();
      refreshFromSdk(next);
    } catch (error) {
      logSafeOneSignalClientError("retrying initialization", error);
      setAvailability({ kind: "error", reason: "initialization" });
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
