import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PairingCodeCard } from "@/components/shared/pairing-code-card";

const mocks = vi.hoisted(() => ({
  createPairingCode: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/lib/pairing/pairing-service", () => ({
  createPairingCode: mocks.createPairingCode,
}));

describe("PairingCodeCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createPairingCode.mockReset();
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1", isAnonymous: true },
    });
    mocks.createPairingCode
      .mockResolvedValueOnce({
        code: "482915",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      })
      .mockResolvedValueOnce({
        code: "735104",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });
  });

  it("creates and displays a real code for the authenticated patient", async () => {
    render(<PairingCodeCard />);

    expect(
      await screen.findByLabelText("رمز الربط 482915"),
    ).toBeVisible();
    expect(mocks.createPairingCode).toHaveBeenCalledWith("patient-1");
    expect(
      screen.getByText("أعطِ هذا الرمز لفرد العائلة لربط جهازه"),
    ).toBeVisible();
  });

  it("replaces the code when the patient requests a new one", async () => {
    render(<PairingCodeCard />);
    await screen.findByLabelText("رمز الربط 482915");

    fireEvent.click(
      screen.getByRole("button", { name: "إنشاء رمز جديد" }),
    );

    expect(
      await screen.findByLabelText("رمز الربط 735104"),
    ).toBeVisible();
    await waitFor(() =>
      expect(mocks.createPairingCode).toHaveBeenCalledTimes(2),
    );
  });
});
