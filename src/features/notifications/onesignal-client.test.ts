import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const pushSubscription = {
    id: "11111111-1111-4111-8111-111111111111" as string | null,
    token: "push-token" as string | null,
    optedIn: true as boolean | undefined,
    optIn: vi.fn(async () => {
      pushSubscription.optedIn = true;
    }),
    optOut: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  const notifications = {
    permissionNative: "granted" as NotificationPermission,
    permission: true,
    isPushSupported: vi.fn(() => true),
    requestPermission: vi.fn(async () => true),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  const user = {
    externalId: undefined as string | undefined,
    PushSubscription: pushSubscription,
  };
  const sdk = {
    init: vi.fn(),
    login: vi.fn(async (uid: string) => {
      user.externalId = uid;
    }),
    logout: vi.fn(async () => {
      user.externalId = undefined;
    }),
    Notifications: notifications,
    User: user,
  };

  return { notifications, pushSubscription, sdk, user };
});

vi.mock("react-onesignal", () => ({
  default: mocks.sdk,
}));

describe("OneSignal browser client", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete (
      window as Window & {
        __wesalOneSignalIdentityOperation?: Promise<void>;
        __wesalOneSignalInitialization?: Promise<unknown>;
      }
    ).__wesalOneSignalIdentityOperation;
    delete (
      window as Window & {
        __wesalOneSignalInitialization?: Promise<unknown>;
      }
    ).__wesalOneSignalInitialization;
    process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID =
      "00000000-0000-4000-8000-000000000000";
    vi.stubGlobal("Notification", { permission: "granted" });
    vi.stubGlobal("PushManager", class PushManager {});
    Object.defineProperty(window.navigator, "serviceWorker", {
      configurable: true,
      value: {},
    });
    mocks.user.externalId = undefined;
    mocks.notifications.permissionNative = "granted";
    mocks.pushSubscription.optedIn = true;
    mocks.pushSubscription.id =
      "11111111-1111-4111-8111-111111111111";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
  });

  it("initializes SDK once with dedicated worker path and scope", async () => {
    const { initializeOneSignalClient } = await import(
      "@/features/notifications/onesignal-client"
    );

    await Promise.all([
      initializeOneSignalClient(),
      initializeOneSignalClient(),
      initializeOneSignalClient(),
    ]);

    expect(mocks.sdk.init).toHaveBeenCalledTimes(1);
    expect(mocks.sdk.init).toHaveBeenCalledWith(
      expect.objectContaining({
        appId: "00000000-0000-4000-8000-000000000000",
        serviceWorkerPath: "push/onesignal/OneSignalSDKWorker.js",
        serviceWorkerParam: { scope: "/push/onesignal/" },
        autoRegister: false,
        autoResubscribe: true,
      }),
    );
    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();
  });

  it("fails safely when public App ID is missing", async () => {
    delete process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    const { initializeOneSignalClient } = await import(
      "@/features/notifications/onesignal-client"
    );

    await expect(initializeOneSignalClient()).resolves.toEqual({
      kind: "unconfigured",
    });
    expect(mocks.sdk.init).not.toHaveBeenCalled();
  });

  it("reports unsupported browser without loading SDK", async () => {
    vi.stubGlobal("PushManager", undefined);
    const { initializeOneSignalClient } = await import(
      "@/features/notifications/onesignal-client"
    );

    await expect(initializeOneSignalClient()).resolves.toEqual({
      kind: "unsupported",
    });
    expect(mocks.sdk.init).not.toHaveBeenCalled();
  });

  it("requests permission only after explicit action", async () => {
    mocks.notifications.permissionNative = "default";
    mocks.notifications.requestPermission.mockImplementationOnce(async () => {
      mocks.notifications.permissionNative = "granted";
      return true;
    });
    const {
      initializeOneSignalClient,
      requestOneSignalPermission,
    } = await import("@/features/notifications/onesignal-client");

    await initializeOneSignalClient();
    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();

    await requestOneSignalPermission();
    expect(mocks.notifications.requestPermission).toHaveBeenCalledTimes(1);
  });

  it("does not request permission again after browser denial", async () => {
    mocks.notifications.permissionNative = "denied";
    const { requestOneSignalPermission } = await import(
      "@/features/notifications/onesignal-client"
    );

    await requestOneSignalPermission();

    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();
    expect(mocks.pushSubscription.optIn).not.toHaveBeenCalled();
  });

  it("classifies safe initialization failure states", async () => {
    const { classifyOneSignalInitializationFailure } = await import(
      "@/features/notifications/onesignal-client"
    );

    expect(
      classifyOneSignalInitializationFailure(
        new Error("OneSignal script failed to load."),
      ),
    ).toBe("sdk-unavailable");
    expect(
      classifyOneSignalInitializationFailure(
        new Error("App not configured for web push"),
      ),
    ).toBe("app-unconfigured");
    expect(
      classifyOneSignalInitializationFailure(
        new Error("AppID doesn't match existing apps"),
      ),
    ).toBe("origin-mismatch");
    expect(
      classifyOneSignalInitializationFailure(
        new Error("Registration of a Service Worker failed."),
      ),
    ).toBe("service-worker");
  });

  it("logs in restored caregiver, switches identity, then logs out", async () => {
    const {
      clearOneSignalIdentity,
      syncOneSignalIdentity,
    } = await import("@/features/notifications/onesignal-client");

    await syncOneSignalIdentity("caregiver-one");
    await syncOneSignalIdentity("caregiver-two");
    await clearOneSignalIdentity();

    expect(mocks.sdk.login).toHaveBeenNthCalledWith(1, "caregiver-one");
    expect(mocks.sdk.login).toHaveBeenNthCalledWith(2, "caregiver-two");
    expect(mocks.sdk.logout).toHaveBeenCalledTimes(1);
  });

  it("does not repeat login for the same caregiver identity", async () => {
    const { syncOneSignalIdentity } = await import(
      "@/features/notifications/onesignal-client"
    );

    await syncOneSignalIdentity("caregiver-one");
    await syncOneSignalIdentity("caregiver-one");

    expect(mocks.sdk.login).toHaveBeenCalledTimes(1);
  });

  it("does not login an anonymous patient", async () => {
    const { syncOneSignalIdentity } = await import(
      "@/features/notifications/onesignal-client"
    );

    await syncOneSignalIdentity(null);

    expect(mocks.sdk.login).not.toHaveBeenCalled();
    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();
  });
});
