import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveCaregiverRequestsPage } from "@/components/caregiver/live-request-sections";
import type { CareRequest } from "@/types";

const mocks = vi.hoisted(() => ({
  subscribeToCaregiverRequests: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/lib/requests/request-service", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/lib/requests/request-service")>();

  return {
    ...original,
    subscribeToCaregiverRequests: mocks.subscribeToCaregiverRequests,
  };
});

describe("LiveCaregiverRequestsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({
      user: { uid: "caregiver-1" },
      profile: { role: "caregiver", displayName: "سارة" },
      loading: false,
    });
  });

  it("updates caregiver request list from snapshot without refresh", async () => {
    let onValue: ((requests: CareRequest[]) => void) | undefined;

    mocks.subscribeToCaregiverRequests.mockImplementation(
      (_uid: string, next: (requests: CareRequest[]) => void) => {
        onValue = next;
        return () => undefined;
      },
    );

    render(<LiveCaregiverRequestsPage />);

    expect(screen.queryByText("أحمد عبد الله")).not.toBeInTheDocument();

    act(() => {
      onValue?.([buildRequest("request-1", "أحمد عبد الله", "new")]);
    });
    expect(await screen.findByText("أحمد عبد الله")).toBeVisible();
    expect(screen.getByText("أريد ماء من فضلك")).toBeVisible();

    act(() => {
      onValue?.([
        buildRequest("request-2", "فاطمة علي", "acknowledged"),
        buildRequest("request-1", "أحمد عبد الله", "new"),
      ]);
    });
    expect(await screen.findByText("فاطمة علي")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
});

function buildRequest(
  id: string,
  patientDisplayName: string,
  status: CareRequest["status"],
): CareRequest {
  return {
    id,
    patientUid: id,
    patientDisplayName,
    caregiverUids: ["caregiver-1"],
    buttonId: status === "acknowledged" ? "pain" : "water",
    label: status === "acknowledged" ? "ألم" : "ماء",
    text: status === "acknowledged" ? "أشعر بألم" : "أريد ماء من فضلك",
    status,
    idempotencyKey: `press-${id}`,
    createdAt: new Date("2026-07-27T08:00:00Z"),
    updatedAt: new Date("2026-07-27T08:00:00Z"),
    acknowledgedAt:
      status === "acknowledged" ? new Date("2026-07-27T08:01:00Z") : null,
    acknowledgedBy: status === "acknowledged" ? "caregiver-1" : null,
    acknowledgedByName: status === "acknowledged" ? "سارة" : null,
    completedAt: null,
    completedBy: null,
    completedByName: null,
  };
}
