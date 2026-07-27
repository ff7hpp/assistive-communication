import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PatientHome } from "@/components/patient/patient-home";
import { RequestError } from "@/lib/requests/request-service";
import type { CareRequest } from "@/types";

const mocks = vi.hoisted(() => ({
  createPatientRequest: vi.fn(),
  createRequestIdempotencyKey: vi.fn(() => "press-1"),
  subscribeToPatientRequest: vi.fn(),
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
    createPatientRequest: mocks.createPatientRequest,
    createRequestIdempotencyKey: mocks.createRequestIdempotencyKey,
    subscribeToPatientRequest: mocks.subscribeToPatientRequest,
  };
});

describe("PatientHome", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1" },
      profile: { role: "patient", displayName: "أحمد" },
    });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel: vi.fn(),
        speak: vi.fn(),
      },
    });
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        lang = "";
        constructor(public readonly text: string) {}
      },
    );
  });

  it("shows no-caregiver error when patient has no linked family member", async () => {
    mocks.createPatientRequest.mockRejectedValue(new RequestError("no-caregiver"));

    render(<PatientHome />);
    fireEvent.click(screen.getByRole("button", { name: "ماء: أريد ماء من فضلك" }));

    expect(
      await screen.findByText("يجب ربط أحد أفراد العائلة قبل إرسال الطلب"),
    ).toBeVisible();
  });

  it("prevents duplicate taps from creating duplicate requests", async () => {
    let resolveRequest: ((value: { requestId: string }) => void) | undefined;
    mocks.createPatientRequest.mockImplementation(
      () =>
        new Promise<{ requestId: string }>((resolve) => {
          resolveRequest = resolve;
        }),
    );
    mocks.subscribeToPatientRequest.mockReturnValue(() => undefined);

    render(<PatientHome />);
    const button = screen.getByRole("button", { name: "ماء: أريد ماء من فضلك" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(mocks.createPatientRequest).toHaveBeenCalledTimes(1);
    resolveRequest?.({ requestId: "request-1" });
  });

  it("updates patient overlay from new to acknowledged to completed", async () => {
    let onValue: ((request: CareRequest | null) => void) | undefined;

    mocks.createPatientRequest.mockResolvedValue({ requestId: "request-1" });
    mocks.subscribeToPatientRequest.mockImplementation(
      (_requestId: string, next: (request: CareRequest | null) => void) => {
        onValue = next;
        return () => undefined;
      },
    );

    render(<PatientHome />);
    fireEvent.click(screen.getByRole("button", { name: "ماء: أريد ماء من فضلك" }));

    await waitFor(() =>
      expect(mocks.createPatientRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          buttonId: "water",
          patientUid: "patient-1",
        }),
      ),
    );

    onValue?.(buildRequest("new"));
    expect((await screen.findAllByText("تم إرسال طلبك"))[0]).toBeVisible();

    onValue?.(buildRequest("acknowledged"));
    expect(
      (await screen.findAllByText("يقوم أحد أفراد العائلة بمساعدتك"))[0],
    ).toBeVisible();

    onValue?.(buildRequest("completed"));
    expect((await screen.findAllByText("تمت المساعدة"))[0]).toBeVisible();
  });
});

function buildRequest(status: CareRequest["status"]): CareRequest {
  return {
    id: "request-1",
    patientUid: "patient-1",
    patientDisplayName: "أحمد",
    caregiverUids: ["caregiver-1"],
    buttonId: "water",
    label: "ماء",
    text: "أريد ماء من فضلك",
    status,
    idempotencyKey: "press-1",
    createdAt: new Date("2026-07-27T08:00:00Z"),
    updatedAt: new Date("2026-07-27T08:00:00Z"),
    acknowledgedAt:
      status === "acknowledged" || status === "completed"
        ? new Date("2026-07-27T08:01:00Z")
        : null,
    acknowledgedBy:
      status === "acknowledged" || status === "completed"
        ? "caregiver-1"
        : null,
    acknowledgedByName:
      status === "acknowledged" || status === "completed"
        ? "سارة"
        : null,
    completedAt:
      status === "completed" ? new Date("2026-07-27T08:02:00Z") : null,
    completedBy: status === "completed" ? "caregiver-1" : null,
    completedByName: status === "completed" ? "سارة" : null,
  };
}
