"use client";

import type { IOneSignalOneSignal } from "react-onesignal";

export const ONE_SIGNAL_WORKER_PATH =
  "push/onesignal/OneSignalSDKWorker.js";
export const ONE_SIGNAL_WORKER_SCOPE = "/push/onesignal/";

export type OneSignalReady = {
  kind: "ready";
  sdk: IOneSignalOneSignal;
};

export type OneSignalAvailability =
  | OneSignalReady
  | { kind: "server" }
  | { kind: "unconfigured" }
  | { kind: "unsupported" }
  | { kind: "error" };

export type OneSignalDeviceSnapshot = {
  permission: NotificationPermission;
  optedIn: boolean;
  subscriptionId: string | null;
};

let initializationPromise: Promise<OneSignalAvailability> | undefined;
let identityOperation = Promise.resolve();

function supportsWebPush(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.Notification !== "undefined" &&
    typeof navigator.serviceWorker !== "undefined" &&
    typeof window.PushManager !== "undefined"
  );
}

function safeClientErrorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  return error instanceof Error ? error.name : "unknown";
}

export function logSafeOneSignalClientError(
  stage: string,
  error: unknown,
): void {
  console.error("OneSignal client operation failed", {
    stage,
    code: safeClientErrorCode(error),
  });
}

export function initializeOneSignalClient(): Promise<OneSignalAvailability> {
  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    if (typeof window === "undefined") {
      return { kind: "server" } as const;
    }

    const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID?.trim();
    if (!appId) {
      return { kind: "unconfigured" } as const;
    }

    if (!supportsWebPush()) {
      return { kind: "unsupported" } as const;
    }

    try {
      const { default: OneSignal } = await import("react-onesignal");
      await OneSignal.init({
        appId,
        serviceWorkerPath: ONE_SIGNAL_WORKER_PATH,
        serviceWorkerParam: {
          scope: ONE_SIGNAL_WORKER_SCOPE,
        },
        autoRegister: false,
        allowLocalhostAsSecureOrigin: process.env.NODE_ENV !== "production",
        welcomeNotification: {
          disable: true,
          message: "",
        },
      });

      if (!OneSignal.Notifications.isPushSupported()) {
        return { kind: "unsupported" } as const;
      }

      return { kind: "ready", sdk: OneSignal } as const;
    } catch (error) {
      logSafeOneSignalClientError("initializing", error);
      return { kind: "error" } as const;
    }
  })();

  return initializationPromise;
}

export async function retryOneSignalInitialization(): Promise<OneSignalAvailability> {
  const current = await initializeOneSignalClient();
  if (current.kind !== "error") {
    return current;
  }

  initializationPromise = undefined;
  return initializeOneSignalClient();
}

export function readOneSignalDeviceSnapshot(
  sdk: IOneSignalOneSignal,
): OneSignalDeviceSnapshot {
  return {
    permission: sdk.Notifications.permissionNative,
    optedIn: sdk.User.PushSubscription.optedIn === true,
    subscriptionId: sdk.User.PushSubscription.id ?? null,
  };
}

export async function syncOneSignalIdentity(
  caregiverUid: string | null,
): Promise<OneSignalAvailability> {
  const availability = await initializeOneSignalClient();
  if (availability.kind !== "ready") {
    return availability;
  }

  const operation = identityOperation
    .catch(() => undefined)
    .then(async () => {
      if (caregiverUid) {
        await availability.sdk.login(caregiverUid);
      } else if (availability.sdk.User.externalId) {
        await availability.sdk.logout();
      }
    });
  identityOperation = operation.catch(() => undefined);
  await operation;

  return availability;
}

export async function clearOneSignalIdentity(): Promise<void> {
  const availability = await initializeOneSignalClient();
  if (availability.kind === "ready") {
    const operation = identityOperation
      .catch(() => undefined)
      .then(() => availability.sdk.logout());
    identityOperation = operation.catch(() => undefined);
    await operation;
  }
}

export async function requestOneSignalPermission(): Promise<
  OneSignalAvailability
> {
  const availability = await initializeOneSignalClient();
  if (availability.kind !== "ready") {
    return availability;
  }

  await availability.sdk.Notifications.requestPermission();
  if (
    availability.sdk.Notifications.permissionNative === "granted" &&
    availability.sdk.User.PushSubscription.optedIn !== true
  ) {
    await availability.sdk.User.PushSubscription.optIn();
  }

  return availability;
}
