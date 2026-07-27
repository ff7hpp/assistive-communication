import { describe, expect, it } from "vitest";
import {
  getFirebaseAuthErrorMessage,
  getSafeFirebaseErrorCode,
} from "@/features/auth/firebase-errors";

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

  it.each([
    ["auth/unauthorized-domain", "هذا النطاق غير مصرح له في Firebase Authentication."],
    ["auth/operation-not-allowed", "طريقة تسجيل الدخول غير مفعلة في Firebase."],
    ["auth/network-request-failed", "تعذر الاتصال بالشبكة. حاول مرة أخرى."],
    ["auth/too-many-requests", "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى."],
    ["auth/invalid-credential", "البريد الإلكتروني أو كلمة المرور غير صحيحة."],
    ["auth/invalid-email", "أدخل بريداً إلكترونياً صحيحاً."],
    ["auth/weak-password", "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل."],
    ["permission-denied", "ليس لديك صلاحية لإتمام هذه العملية."],
    ["unavailable", "الخدمة غير متاحة حالياً. حاول مرة أخرى."],
    ["failed-precondition", "إعداد الخدمة غير مكتمل. راجع إعداد Firebase."],
  ])("maps %s without exposing provider details", (code, message) => {
    expect(getFirebaseAuthErrorMessage({ code })).toBe(message);
  });

  it("returns only syntactically safe Firebase error codes", () => {
    expect(
      getSafeFirebaseErrorCode({ code: "auth/network-request-failed" }),
    ).toBe("auth/network-request-failed");
    expect(
      getSafeFirebaseErrorCode({ code: "auth/bad\nsecret=value" }),
    ).toBeUndefined();
  });
});
