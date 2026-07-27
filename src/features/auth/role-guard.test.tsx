import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RoleGuard } from "@/features/auth/role-guard";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

describe("RoleGuard", () => {
  beforeEach(() => {
    mocks.replace.mockReset();
  });

  it("does not redirect before the initial auth check finishes", () => {
    mocks.useAuth.mockReturnValue({
      user: null,
      profile: null,
      loading: true,
      error: null,
      refreshProfile: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <RoleGuard role="patient">
        <p>محتوى محمي</p>
      </RoleGuard>,
    );

    expect(screen.getByText("جارٍ استعادة الجلسة...")).toBeVisible();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("renders an authenticated patient without redirecting back to setup", () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1", isAnonymous: true },
      profile: {
        role: "patient",
        displayName: "أحمد عبد الله",
      },
      loading: false,
      error: null,
      refreshProfile: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <RoleGuard role="patient">
        <p>محتوى محمي</p>
      </RoleGuard>,
    );

    expect(screen.getByText("محتوى محمي")).toBeVisible();
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
