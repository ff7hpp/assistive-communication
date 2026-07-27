import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.resetModules();
});

describe("getFirebaseAdminEnvironment", () => {
  it("normalizes escaped private-key line breaks without exposing values", async () => {
    const { getFirebaseAdminEnvironment } = await import(
      "@/lib/env/firebase-admin-env"
    );

    const environment = getFirebaseAdminEnvironment({
      FIREBASE_PROJECT_ID: "example-project",
      FIREBASE_CLIENT_EMAIL: "server@example.invalid",
      FIREBASE_PRIVATE_KEY: "line-one\\nline-two",
    });

    expect(environment.privateKey).toContain("\n");
    expect(environment.privateKey).not.toContain("\\n");
  });

  it("fails with a generic production-safe error when configuration is missing", async () => {
    const { getFirebaseAdminEnvironment } = await import(
      "@/lib/env/firebase-admin-env"
    );

    expect(() => getFirebaseAdminEnvironment({})).toThrow(
      "إعداد خادم Firebase غير مكتمل.",
    );
  });
});
