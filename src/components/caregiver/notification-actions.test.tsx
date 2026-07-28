import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationActions } from "@/components/caregiver/notification-actions";
import type { OneSignalUiStatus } from "@/features/notifications/onesignal-provider";

const mocks = vi.hoisted(() => ({
  requestPermission: vi.fn(),
  retry: vi.fn(),
  useAuth: vi.fn(),
  useOneSignal: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/features/notifications/onesignal-provider", () => ({
  useOneSignal: mocks.useOneSignal,
}));

describe("NotificationActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({
      user: {
        uid: "caregiver-1",
        isAnonymous: false,
        getIdToken: vi.fn().mockResolvedValue("firebase-token"),
      },
      profile: { role: "caregiver", displayName: "سارة" },
    });
    mockOneSignal("disabled");
  });

  it("shows real disabled state and prompts only after caregiver action", () => {
    render(<NotificationActions />);

    expect(screen.getByText("التنبيهات غير مفعّلة")).toBeVisible();
    expect(mocks.requestPermission).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "تفعيل التنبيهات" }),
    );
    expect(mocks.requestPermission).toHaveBeenCalledTimes(1);
  });

  it("shows unsupported-browser state without permission action", () => {
    mockOneSignal("unsupported");
    render(<NotificationActions />);

    expect(screen.getByText("المتصفح لا يدعم التنبيهات")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "تفعيل التنبيهات" }),
    ).not.toBeInTheDocument();
  });

  it("shows denied instructions without requesting permission again", () => {
    mockOneSignal("denied");
    render(<NotificationActions />);

    expect(screen.getByText("تم رفض الإذن")).toBeVisible();
    expect(
      screen.getByText(/افتح إعدادات الموقع في Chrome/),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "إعادة التحقق" }));
    expect(mocks.requestPermission).not.toHaveBeenCalled();
    expect(mocks.retry).toHaveBeenCalledTimes(1);
  });

  it("explains when client-side blocking prevents SDK loading", () => {
    mockOneSignal("sdk-unavailable");
    render(<NotificationActions />);

    expect(screen.getByText("تعذر تحميل خدمة التنبيهات")).toBeVisible();
    expect(screen.getByText(/أوقف حجب OneSignal/)).toBeVisible();
  });

  it("offers opt-in completion after permission without a subscription", () => {
    mockOneSignal("unsubscribed");
    render(<NotificationActions />);

    fireEvent.click(
      screen.getByRole("button", { name: "إكمال تفعيل التنبيهات" }),
    );
    expect(mocks.requestPermission).toHaveBeenCalledTimes(1);
  });

  it("sends authenticated test notification only for subscribed device", async () => {
    mockOneSignal("enabled", true);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: "تم إرسال التنبيه التجريبي إلى هذا الجهاز.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    render(<NotificationActions />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "إرسال تنبيه تجريبي لهذا الجهاز",
      }),
    );

    await waitFor(() =>
      expect(
        screen.getByText("تم إرسال التنبيه التجريبي إلى هذا الجهاز."),
      ).toBeVisible(),
    );
    expect(fetch).toHaveBeenCalledWith(
      "/api/notifications/test",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer firebase-token",
        }),
        body: JSON.stringify({
          subscriptionId: "11111111-1111-4111-8111-111111111111",
        }),
      }),
    );
  });
});

function mockOneSignal(
  status: OneSignalUiStatus,
  subscribed = false,
) {
  mocks.useOneSignal.mockReturnValue({
    status,
    pending: false,
    optedIn: subscribed,
    subscriptionId: subscribed
      ? "11111111-1111-4111-8111-111111111111"
      : null,
    requestPermission: mocks.requestPermission,
    retry: mocks.retry,
  });
}
