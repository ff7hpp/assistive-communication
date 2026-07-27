import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PairingForm } from "@/components/caregiver/pairing-form";
import { PairingError } from "@/lib/pairing/pairing-service";

const mocks = vi.hoisted(() => ({
  redeemPairingCode: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/lib/pairing/pairing-service", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/lib/pairing/pairing-service")>();

  return {
    ...original,
    redeemPairingCode: mocks.redeemPairingCode,
  };
});

async function enterCode(code: string) {
  const user = userEvent.setup();
  const inputs = screen.getAllByRole("textbox");

  for (const [index, digit] of [...code].entries()) {
    await user.type(inputs[index], digit);
  }

  return user;
}

describe("PairingForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({
      user: { uid: "caregiver-1", isAnonymous: false },
      profile: { role: "caregiver", displayName: "سارة" },
    });
  });

  it("redeems the entered code and confirms the linked patient", async () => {
    mocks.redeemPairingCode.mockResolvedValue({ patientUid: "patient-1" });
    const user = await enterCodeAfterRender("482915");

    await user.click(screen.getByRole("button", { name: "ربط المستخدم" }));

    expect(mocks.redeemPairingCode).toHaveBeenCalledWith(
      "caregiver-1",
      "482915",
    );
    expect(await screen.findByText("تم ربط المستخدم بنجاح")).toBeVisible();
  });

  it.each([
    ["invalid-code", "رمز الربط غير صحيح."],
    ["expired-code", "انتهت صلاحية رمز الربط. اطلب رمزاً جديداً."],
    ["used-code", "تم استخدام رمز الربط من قبل."],
  ] as const)("shows an Arabic %s error", async (code, message) => {
    mocks.redeemPairingCode.mockRejectedValue(new PairingError(code));
    const user = await enterCodeAfterRender("482915");

    await user.click(screen.getByRole("button", { name: "ربط المستخدم" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("button", { name: "ربط المستخدم" })).toBeEnabled();
  });

  it("maps permission-denied to a simple Arabic message and logs safe diagnostics", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    mocks.redeemPairingCode.mockRejectedValue({ code: "permission-denied" });
    const user = await enterCodeAfterRender("482915");

    await user.click(screen.getByRole("button", { name: "ربط المستخدم" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "ليس لديك صلاحية لإتمام هذه العملية.",
    );
    expect(screen.getByRole("button", { name: "ربط المستخدم" })).toBeEnabled();
    expect(consoleError).toHaveBeenCalledWith("[wesal-pairing]", {
      stage: "pairing",
      code: "permission-denied",
    });
    consoleError.mockRestore();
  });
});

async function enterCodeAfterRender(code: string) {
  render(<PairingForm />);
  return enterCode(code);
}
