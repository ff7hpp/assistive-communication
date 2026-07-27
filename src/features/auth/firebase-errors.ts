const arabicAuthErrors: Record<string, string> = {
  "auth/email-already-in-use": "البريد الإلكتروني مستخدم بالفعل.",
  "auth/unauthorized-domain":
    "هذا النطاق غير مصرح له في Firebase Authentication.",
  "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "auth/invalid-email": "أدخل بريداً إلكترونياً صحيحاً.",
  "auth/network-request-failed": "تعذر الاتصال بالشبكة. حاول مرة أخرى.",
  "auth/operation-not-allowed": "طريقة تسجيل الدخول غير مفعلة في Firebase.",
  "auth/too-many-requests": "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.",
  "auth/user-disabled": "تم تعطيل هذا الحساب.",
  "auth/user-not-found": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "auth/weak-password": "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.",
  "auth/wrong-password": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "permission-denied": "ليس لديك صلاحية لإتمام هذه العملية.",
  unavailable: "الخدمة غير متاحة حالياً. حاول مرة أخرى.",
  "failed-precondition": "إعداد الخدمة غير مكتمل. راجع إعداد Firebase.",
};

export function getSafeFirebaseErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    const code = error.code;
    return /^[a-z][a-z0-9-]*(?:\/[a-z][a-z0-9-]*)?$/.test(code)
      ? code
      : undefined;
  }

  return undefined;
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code = getSafeFirebaseErrorCode(error);

  return (
    (code ? arabicAuthErrors[code] : undefined) ??
    "تعذر إكمال العملية. حاول مرة أخرى."
  );
}
