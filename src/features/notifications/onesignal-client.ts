"use client";

import type { IOneSignalOneSignal } from "react-onesignal";

export const ONE_SIGNAL_WORKER_PATH =
  "push/onesignal/OneSignalSDKWorker.js";
export const ONE_SIGNAL_WORKER_SCOPE = "/push/onesignal/";

export type OneSignalInitializationFailure =
  | "app-unconfigured"
  | "initialization"
  | "origin-mismatch"
  | "sdk-unavailable"
  | "service-worker";

export type OneSignalReady = {
  kind: "ready";
  sdk: IOneSignalOneSignal;
};

export type OneSignalAvailability =
  | OneSignalReady
  | { kind: "server" }
  | { kind: "unconfigured" }
  | { kind: "unsupported" }
  | { kind: "error"; reason: OneSignalInitializationFailure };

export type OneSignalDeviceSnapshot = {
  permission: NotificationPermission;
  optedIn: boolean;
  subscriptionId: string | null;
};

type WesalWindow = Window & {
  __wesalOneSignalIdentityOperation?: Promise<void>;
  __wesalOneSignalInitialization?: Promise<OneSignalAvailability>;
};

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

export function classifyOneSignalInitializationFailure(
  error: unknown,
): OneSignalInitializationFailure {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const normalized = message.toLowerCase();

  if (normalized.includes("app not configured for web push")) {
    return "app-unconfigured";
  }
  if (
    normalized.includes("can only be used on") ||
    normalized.includes("appid doesn't match existing apps") ||
    normalized.includes("app id doesn't match existing apps")
  ) {
    return "origin-mismatch";
  }
  if (
    normalized.includes("service worker") ||
    normalized.includes("serviceworker")
  ) {
    return "service-worker";
  }
  if (
    normalized.includes("script failed to load") ||
    normalized.includes("failed to fetch") ||
    normalized.includes("networkerror") ||
    normalized.includes("err_blocked_by_client")
  ) {
    return "sdk-unavailable";
  }
  return "initialization";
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
  if (typeof window === "undefined") {
    return Promise.resolve({ kind: "server" });
  }

  const wesalWindow = window as WesalWindow;
  if (wesalWindow.__wesalOneSignalInitialization) {
    return wesalWindow.__wesalOneSignalInitialization;
  }

  wesalWindow.__wesalOneSignalInitialization = (async () => {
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
        autoResubscribe: true,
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
      return {
        kind: "error",
        reason: classifyOneSignalInitializationFailure(error),
      } as const;
    }
  })();

  return wesalWindow.__wesalOneSignalInitialization;
}

export async function retryOneSignalInitialization(): Promise<OneSignalAvailability> {
  const current = await initializeOneSignalClient();
  if (current.kind !== "error") {
    return current;
  }

  delete (window as WesalWindow).__wesalOneSignalInitialization;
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

  const wesalWindow = window as WesalWindow;
  const operation = (wesalWindow.__wesalOneSignalIdentityOperation ??
    Promise.resolve())
    .catch(() => undefined)
    .then(async () => {
      if (caregiverUid) {
        if (availability.sdk.User.externalId !== caregiverUid) {
          await availability.sdk.login(caregiverUid);
        }
      } else if (availability.sdk.User.externalId) {
        await availability.sdk.logout();
      }
    });
  wesalWindow.__wesalOneSignalIdentityOperation = operation.catch(
    () => undefined,
  );
  await operation;

  return availability;
}

export async function clearOneSignalIdentity(): Promise<void> {
  const availability = await initializeOneSignalClient();
  if (
    availability.kind === "ready" &&
    availability.sdk.User.externalId
  ) {
    const wesalWindow = window as WesalWindow;
    const operation = (wesalWindow.__wesalOneSignalIdentityOperation ??
      Promise.resolve())
      .catch(() => undefined)
      .then(() => availability.sdk.logout());
    wesalWindow.__wesalOneSignalIdentityOperation = operation.catch(
      () => undefined,
    );
    await operation;
  }
}

async function waitForOneSignalSubscription(
  sdk: IOneSignalOneSignal,
  timeoutMs = 10_000,
): Promise<void> {
  if (
    sdk.User.PushSubscription.optedIn === true &&
    sdk.User.PushSubscription.id
  ) {
    return;
  }

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      sdk.User.PushSubscription.removeEventListener("change", onChange);
      resolve();
    };
    const onChange = () => {
      if (
        sdk.User.PushSubscription.optedIn === true &&
        sdk.User.PushSubscription.id
      ) {
        finish();
      }
    };
    const timeout = window.setTimeout(finish, timeoutMs);
    sdk.User.PushSubscription.addEventListener("change", onChange);
    onChange();
  });
}

export async function requestOneSignalPermission(): Promise<
  OneSignalAvailability
> {
  const availability = await initializeOneSignalClient();
  if (availability.kind !== "ready") {
    return availability;
  }

  if (availability.sdk.Notifications.permissionNative === "denied") {
    return availability;
  }
  if (availability.sdk.Notifications.permissionNative === "default") {
    await availability.sdk.Notifications.requestPermission();
  }
  if (
    availability.sdk.Notifications.permissionNative === "granted" &&
    availability.sdk.User.PushSubscription.optedIn !== true
  ) {
    await availability.sdk.User.PushSubscription.optIn();
  }
  if (availability.sdk.Notifications.permissionNative === "granted") {
    await waitForOneSignalSubscription(availability.sdk);
  }

  return availability;
}
