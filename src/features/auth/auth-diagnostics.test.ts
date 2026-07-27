import { describe, expect, it } from "vitest";
import { getSafeAuthDiagnostics } from "@/features/auth/auth-diagnostics";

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
});
