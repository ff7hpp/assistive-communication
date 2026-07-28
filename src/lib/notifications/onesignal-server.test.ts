import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  sendRequestPush,
  sendTestPush,
  verifySubscriptionOwner,
} from "@/lib/notifications/onesignal-server";

describe("OneSignal server API", () => {
  beforeEach(() => {
    process.env.ONESIGNAL_APP_API_KEY = "server-secret";
    process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID =
      "00000000-0000-4000-8000-000000000000";
    process.env.APP_BASE_URL = "https://wesal.example";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.ONESIGNAL_APP_API_KEY;
    delete process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    delete process.env.APP_BASE_URL;
  });

  it("sends one shared push to all caregiver External IDs", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "notification-1" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await sendRequestPush({
      requestId: "request-1",
      caregiverUids: [
        "caregiver-1",
        "caregiver-2",
        "caregiver-3",
        "caregiver-4",
      ],
      patientDisplayName: "أحمد",
      text: "أريد ماء من فضلك",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({
      app_id: "00000000-0000-4000-8000-000000000000",
      target_channel: "push",
      include_aliases: {
        external_id: [
          "caregiver-1",
          "caregiver-2",
          "caregiver-3",
          "caregiver-4",
        ],
      },
      url: "https://wesal.example/caregiver/requests/request-1",
      headings: {
        ar: "طلب جديد من أحمد",
      },
      contents: {
        ar: "أريد ماء من فضلك",
      },
    });
  });

  it("verifies test subscription External ID before sending", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            identity: { external_id: "caregiver-1" },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      ),
    );

    await expect(
      verifySubscriptionOwner(
        "11111111-1111-4111-8111-111111111111",
        "caregiver-1",
      ),
    ).resolves.toBe(true);
  });

  it("targets only current subscription for test notification", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "notification-2" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await sendTestPush("11111111-1111-4111-8111-111111111111");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({
      include_subscription_ids: [
        "11111111-1111-4111-8111-111111111111",
      ],
      target_channel: "push",
    });
  });
});
