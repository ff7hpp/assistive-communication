import { describe, expect, it } from "vitest";
import {
  caregiverLoginSchema,
  caregiverRegistrationSchema,
  patientSetupSchema,
} from "@/features/auth/auth-schemas";

describe("patientSetupSchema", () => {
  it("trims and accepts a valid patient name", () => {
    expect(patientSetupSchema.parse({ displayName: "  أحمد  " })).toEqual({
      displayName: "أحمد",
    });
  });

  it("rejects a name shorter than two characters", () => {
    const result = patientSetupSchema.safeParse({ displayName: "أ" });

    expect(result.success).toBe(false);
  });
});

describe("caregiverRegistrationSchema", () => {
  it("accepts matching passwords and normalizes the email", () => {
    const result = caregiverRegistrationSchema.parse({
      displayName: "  أحمد عبدالله  ",
      email: "  CARER@example.com ",
      password: "secure-pass-123",
      passwordConfirmation: "secure-pass-123",
    });

    expect(result.displayName).toBe("أحمد عبدالله");
    expect(result.email).toBe("carer@example.com");
  });

  it("rejects mismatched passwords", () => {
    const result = caregiverRegistrationSchema.safeParse({
      displayName: "أحمد عبدالله",
      email: "carer@example.com",
      password: "secure-pass-123",
      passwordConfirmation: "different-pass",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.passwordConfirmation).toContain(
        "كلمتا المرور غير متطابقتين.",
      );
    }
  });
});

describe("caregiverLoginSchema", () => {
  it("rejects an invalid email address", () => {
    expect(
      caregiverLoginSchema.safeParse({
        email: "invalid",
        password: "secure-pass-123",
      }).success,
    ).toBe(false);
  });

  it("rejects oversized credentials before calling Firebase", () => {
    expect(
      caregiverLoginSchema.safeParse({
        email: `${"a".repeat(250)}@example.com`,
        password: "secure-pass-123",
      }).success,
    ).toBe(false);
    expect(
      caregiverLoginSchema.safeParse({
        email: "carer@example.com",
        password: "a".repeat(129),
      }).success,
    ).toBe(false);
  });
});
