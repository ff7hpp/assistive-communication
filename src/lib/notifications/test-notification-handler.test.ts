import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  createTestNotificationHandler,
  type TestNotificationDependencies,
} from "@/lib/notifications/test-notification-handler";

const subscriptionId = "11111111-1111-4111-8111-111111111111";
const validToken = "firebase-token-1234567890";

describe("test notification handler", () => {
  let dependencies: TestNotificationDependencies;

  beforeEach(() => {
    dependencies = {
      verifyToken: vi.fn().mockResolvedValue({ uid: "caregiver-1" }),
      loadUser: vi.fn().mockResolvedValue({ role: "caregiver" }),
      claimTest: vi.fn().mockResolvedValue("claimed"),
      verifyOwner: vi.fn().mockResolvedValue(true),
      sendPush: vi
        .fn()
        .mockResolvedValue({ notificationId: "notification-1" }),
    };
  });

  it("requires Firebase authentication", async () => {
    const response = await createTestNotificationHandler(dependencies)(
      testRequest(null),
    );

    expect(response.status).toBe(401);
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("allows only authenticated caregiver profile", async () => {
    vi.mocked(dependencies.loadUser).mockResolvedValue({ role: "patient" });

    const response = await createTestNotificationHandler(dependencies)(
      testRequest(),
    );

    expect(response.status).toBe(403);
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("verifies device subscription belongs to authenticated caregiver", async () => {
    vi.mocked(dependencies.verifyOwner).mockResolvedValue(false);

    const response = await createTestNotificationHandler(dependencies)(
      testRequest(),
    );

    expect(response.status).toBe(403);
    expect(dependencies.verifyOwner).toHaveBeenCalledWith(
      subscriptionId,
      "caregiver-1",
    );
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("sends only to verified current-device subscription", async () => {
    const response = await createTestNotificationHandler(dependencies)(
      testRequest(),
    );

    expect(response.status).toBe(200);
    expect(dependencies.sendPush).toHaveBeenCalledWith(subscriptionId);
  });

  it("rate-limits repeated test sends", async () => {
    vi.mocked(dependencies.claimTest).mockResolvedValue("rate-limited");

    const response = await createTestNotificationHandler(dependencies)(
      testRequest(),
    );

    expect(response.status).toBe(429);
    expect(dependencies.verifyOwner).not.toHaveBeenCalled();
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });
});

function testRequest(token: string | null = validToken): Request {
  return new Request("https://wesal.example/api/notifications/test", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ subscriptionId }),
  });
}
