import { describe, expect, it } from "vitest";
import nextConfig, {
  validateProductionEnvironment,
} from "../../next.config";

describe("production response headers", () => {
  it("sets required security headers without an untested CSP", async () => {
    expect(nextConfig.headers).toBeTypeOf("function");
    const entries = await nextConfig.headers!();
    const headers = Object.fromEntries(
      entries.flatMap((entry) =>
        entry.headers.map((header) => [header.key, header.value]),
      ),
    );

    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["Strict-Transport-Security"]).toContain("max-age=");
    expect(headers["Content-Security-Policy"]).toBeUndefined();
  });

  it("fails production builds when public Firebase configuration is missing", () => {
    expect(() =>
      validateProductionEnvironment("production", {}),
    ).toThrow("Missing required public Firebase environment variables");
    expect(() =>
      validateProductionEnvironment("development", {}),
    ).not.toThrow();
  });
});
