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
    const {
      initializeOneSignalClient,
      requestOneSignalPermission,
    } = await import("@/features/notifications/onesignal-client");

    await initializeOneSignalClient();
    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();

    await requestOneSignalPermission();
    expect(mocks.notifications.requestPermission).toHaveBeenCalledTimes(1);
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

  it("does not login an anonymous patient", async () => {
    const { syncOneSignalIdentity } = await import(
      "@/features/notifications/onesignal-client"
    );

    await syncOneSignalIdentity(null);

    expect(mocks.sdk.login).not.toHaveBeenCalled();
    expect(mocks.notifications.requestPermission).not.toHaveBeenCalled();
  });
});
