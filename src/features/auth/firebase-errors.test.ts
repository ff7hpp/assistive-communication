import { describe, expect, it } from "vitest";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";

describe("getFirebaseAuthErrorMessage", () => {
  it("maps known Firebase errors to Arabic", () => {
    expect(
      getFirebaseAuthErrorMessage({ code: "auth/email-already-in-use" }),
    ).toBe("البريد الإلكتروني مستخدم بالفعل.");
  });

  it("does not expose unknown provider error details", () => {
    expect(
      getFirebaseAuthErrorMessage({
        code: "auth/internal-error",
        message: "sensitive provider detail",
      }),
    ).toBe("تعذر إكمال العملية. حاول مرة أخرى.");
  });
});
