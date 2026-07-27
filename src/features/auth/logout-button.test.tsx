import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LogoutButton } from "@/features/auth/logout-button";

const mocks = vi.hoisted(() => ({
  logout: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({ logout: mocks.logout }),
}));

describe("LogoutButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.logout.mockResolvedValue(undefined);
  });

  it("signs out through AuthProvider and returns to caregiver login", async () => {
    render(<LogoutButton />);

    fireEvent.click(screen.getByRole("button", { name: "تسجيل الخروج" }));

    await waitFor(() => expect(mocks.logout).toHaveBeenCalledTimes(1));
    expect(mocks.replace).toHaveBeenCalledWith("/caregiver/login");
  });

  it("restores the action and shows Arabic feedback after logout failure", async () => {
    mocks.logout.mockRejectedValue({ code: "auth/network-request-failed" });
    render(<LogoutButton />);

    fireEvent.click(screen.getByRole("button", { name: "تسجيل الخروج" }));

    expect(
      await screen.findByText("تعذر الاتصال بالشبكة. حاول مرة أخرى."),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "تسجيل الخروج" })).toBeEnabled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
