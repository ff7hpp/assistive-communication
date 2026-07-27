import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSwitchPanel } from "@/features/auth/account-switch-panel";

const mocks = vi.hoisted(() => ({
  back: vi.fn(),
  replace: vi.fn(),
  logout: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: mocks.back,
    replace: mocks.replace,
  }),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

describe("AccountSwitchPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.logout.mockResolvedValue(undefined);
  });

  it("lets caregiver return to role selection without redirecting away", () => {
    mockSession("caregiver");

    render(<AccountSwitchPanel />);
    fireEvent.click(screen.getByRole("link", { name: /العودة لاختيار نوع الاستخدام/ }));

    expect(mocks.logout).not.toHaveBeenCalled();
  });

  it("signs caregiver out before choosing patient mode", async () => {
    mockSession("caregiver");

    render(<AccountSwitchPanel />);
    fireEvent.click(screen.getByRole("button", { name: "المتابعة كمستخدم" }));
    expect(screen.getByText("تأكيد التبديل")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "تأكيد" }));

    await waitFor(() => expect(mocks.logout).toHaveBeenCalledTimes(1));
    expect(mocks.replace).toHaveBeenCalledWith("/");
  });

  it("warns anonymous patient before switching to caregiver login", async () => {
    mockSession("patient");

    render(<AccountSwitchPanel />);

    expect(
      screen.getByText(/قد يؤدي تبديل الحساب إلى إنشاء مستخدم جديد/),
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "المتابعة كمقدم رعاية" }));
    fireEvent.click(screen.getByRole("button", { name: "تأكيد" }));

    await waitFor(() => expect(mocks.logout).toHaveBeenCalledTimes(1));
    expect(mocks.replace).toHaveBeenCalledWith("/caregiver/login");
  });

  it("does not delete profiles when switching account", async () => {
    mockSession("patient");

    render(<AccountSwitchPanel />);
    fireEvent.click(screen.getByRole("button", { name: "تسجيل الخروج" }));

    expect(screen.getByText(/لا يتم حذف أي ملف في Firestore/)).toBeVisible();
  });
});

function mockSession(role: "patient" | "caregiver") {
  mocks.useAuth.mockReturnValue({
    user: { uid: `${role}-1`, isAnonymous: role === "patient" },
    profile: {
      role,
      displayName: role === "patient" ? "أحمد" : "سارة",
    },
    loading: false,
    error: null,
    refreshProfile: vi.fn(),
    logout: mocks.logout,
  });
}
