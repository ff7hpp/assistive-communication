import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthFailureFeedback } from "@/features/auth/auth-failure-feedback";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("AuthFailureFeedback", () => {
  it("keeps safe diagnostics available in development", () => {
    vi.stubEnv("NODE_ENV", "development");

    render(
      <AuthFailureFeedback
        failure={{
          message: "تعذر الاتصال بالشبكة. حاول مرة أخرى.",
          code: "auth/network-request-failed",
          stage: "authenticating",
        }}
      />,
    );

    expect(
      screen.getAllByText("auth/network-request-failed").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("تشخيص المصادقة الآمن")).toBeVisible();
  });

  it("hides raw codes and diagnostics from production users", () => {
    vi.stubEnv("NODE_ENV", "production");

    render(
      <AuthFailureFeedback
        failure={{
          message: "تعذر الاتصال بالشبكة. حاول مرة أخرى.",
          code: "auth/network-request-failed",
          stage: "authenticating",
        }}
      />,
    );

    expect(
      screen.getByText("تعذر الاتصال بالشبكة. حاول مرة أخرى."),
    ).toBeVisible();
    expect(
      screen.queryByText("auth/network-request-failed"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("تشخيص المصادقة الآمن")).not.toBeInTheDocument();
  });
});
