import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProfileDisplayName } from "@/features/auth/profile-display-name";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

describe("ProfileDisplayName", () => {
  it("renders the authenticated profile name", () => {
    mocks.useAuth.mockReturnValue({
      profile: { role: "patient", displayName: "سارة أحمد" },
    });

    render(<ProfileDisplayName fallback="المستخدم" />);

    expect(screen.getByText("سارة أحمد")).toBeVisible();
  });

  it("uses honest generic copy while a profile is unavailable", () => {
    mocks.useAuth.mockReturnValue({ profile: null });

    render(<ProfileDisplayName fallback="المستخدم" />);

    expect(screen.getByText("المستخدم")).toBeVisible();
  });
});
