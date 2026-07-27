import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getSafeAuthDiagnostics,
  logSafeAuthError,
} from "@/features/auth/auth-diagnostics";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("getSafeAuthDiagnostics", () => {
  it("accepts a private LAN hostname without treating it as an error", () => {
    const diagnostics = getSafeAuthDiagnostics("authenticating", {
      hostname: "192.168.1.139",
      secureContext: false,
    });

    expect(diagnostics.hostname).toBe("192.168.1.139");
    expect(diagnostics.secureContext).toBe(false);
    expect(diagnostics.stage).toBe("authenticating");
  });

  it("contains only environment presence booleans", () => {
    const diagnostics = getSafeAuthDiagnostics("initializing");

    expect(
      Object.values(diagnostics.environmentPresent).every(
        (value) => typeof value === "boolean",
      ),
    ).toBe(true);
    expect(JSON.stringify(diagnostics)).not.toContain("AIza");
    expect(JSON.stringify(diagnostics)).not.toContain("token");
  });

  it("does not write authentication diagnostics in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    logSafeAuthError({
      message: "تعذر إكمال العملية.",
      code: "auth/network-request-failed",
      stage: "authenticating",
    });

    expect(consoleError).not.toHaveBeenCalled();
  });
});
