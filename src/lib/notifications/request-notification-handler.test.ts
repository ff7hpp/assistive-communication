import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  createRequestNotificationHandler,
  type RequestNotificationDependencies,
} from "@/lib/notifications/request-notification-handler";
import { OneSignalServerError } from "@/lib/notifications/onesignal-server";

const validToken = "firebase-token-1234567890";
const validRequest = {
  patientUid: "patient-1",
  patientDisplayName: "أحمد",
  caregiverUids: [
    "caregiver-1",
    "caregiver-2",
    "caregiver-3",
    "caregiver-4",
  ],
  buttonId: "water",
  label: "ماء",
  text: "أريد ماء من فضلك",
  status: "new",
};

describe("request-created notification handler", () => {
  let dependencies: RequestNotificationDependencies;

  beforeEach(() => {
    vi.clearAllMocks();
    dependencies = {
      verifyToken: vi.fn().mockResolvedValue({ uid: "patient-1" }),
      loadRequest: vi.fn().mockResolvedValue(validRequest),
      verifyCaregivers: vi
        .fn()
        .mockImplementation(
          async (_patientUid: string, caregiverUids: string[]) =>
            caregiverUids,
        ),
      claimDelivery: vi.fn().mockResolvedValue("claimed"),
      sendPush: vi
        .fn()
        .mockResolvedValue({ notificationId: "notification-1" }),
      markDelivery: vi.fn().mockResolvedValue(undefined),
    };
  });

  it("rejects missing or invalid Firebase token", async () => {
    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }, null),
    );

    expect(response.status).toBe(401);
    expect(dependencies.loadRequest).not.toHaveBeenCalled();
  });

  it("lets patient notify only for their own stored request", async () => {
    const handler = createRequestNotificationHandler(dependencies);
    const response = await handler(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(response.status).toBe(200);
    expect(dependencies.loadRequest).toHaveBeenCalledWith("request-1");
    expect(dependencies.sendPush).toHaveBeenCalledWith({
      requestId: "request-1",
      caregiverUids: validRequest.caregiverUids,
      patientDisplayName: "أحمد",
      text: "أريد ماء من فضلك",
    });
  });

  it("denies unrelated authenticated user", async () => {
    vi.mocked(dependencies.verifyToken).mockResolvedValue({
      uid: "patient-other",
    });

    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(response.status).toBe(403);
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("rejects arbitrary caregiver recipients supplied by browser", async () => {
    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({
        requestId: "request-1",
        caregiverUids: ["attacker-choice"],
      }),
    );

    expect(response.status).toBe(400);
    expect(dependencies.loadRequest).not.toHaveBeenCalled();
  });

  it("selects every linked caregiver and removes unlinked caregiver", async () => {
    vi.mocked(dependencies.verifyCaregivers).mockResolvedValue([
      "caregiver-1",
      "caregiver-2",
      "caregiver-3",
    ]);

    await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(dependencies.sendPush).toHaveBeenCalledTimes(1);
    expect(dependencies.sendPush).toHaveBeenCalledWith(
      expect.objectContaining({
        caregiverUids: [
          "caregiver-1",
          "caregiver-2",
          "caregiver-3",
        ],
      }),
    );
  });

  it("prevents duplicate notification calls", async () => {
    vi.mocked(dependencies.claimDelivery).mockResolvedValue("duplicate");

    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ duplicate: true });
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("rate-limits repeated request notification calls", async () => {
    vi.mocked(dependencies.claimDelivery).mockResolvedValue("rate-limited");

    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(response.status).toBe(429);
    expect(dependencies.sendPush).not.toHaveBeenCalled();
  });

  it("records push failure without changing Firestore request", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.mocked(dependencies.sendPush).mockRejectedValue(
      new OneSignalServerError(503, "upstream"),
    );

    const response = await createRequestNotificationHandler(dependencies)(
      requestWithBody({ requestId: "request-1" }),
    );

    expect(response.status).toBe(502);
    expect(dependencies.markDelivery).toHaveBeenCalledWith(
      "request-1",
      "failed",
      { category: "upstream" },
    );
  });
});

function requestWithBody(
  body: Record<string, unknown>,
  token: string | null = validToken,
): Request {
  return new Request("https://wesal.example/api/notifications/request-created", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}
