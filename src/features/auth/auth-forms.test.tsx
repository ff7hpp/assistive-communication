import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CaregiverLoginForm } from "@/features/auth/caregiver-login-form";
import { CaregiverRegisterForm } from "@/features/auth/caregiver-register-form";
import { PatientSetupForm } from "@/features/auth/patient-setup-form";

const mocks = vi.hoisted(() => ({
  auth: {
    currentUser: null as null | {
      uid: string;
      isAnonymous: boolean;
    },
  },
  authContext: {
    user: null as null | { uid: string; isAnonymous: boolean },
    profile: null as null | {
      role: "patient" | "caregiver";
      displayName: string;
    },
    loading: false,
  },
  configurePersistence: vi.fn(),
  createCaregiverProfile: vi.fn(),
  ensurePatientProfile: vi.fn(),
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  getUserProfile: vi.fn(),
  refreshProfile: vi.fn(),
  replace: vi.fn(),
  signInAnonymously: vi.fn(),
  signInWithEmail: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: mocks.createUser,
  deleteUser: mocks.deleteUser,
  signInAnonymously: mocks.signInAnonymously,
  signInWithEmailAndPassword: mocks.signInWithEmail,
  signOut: mocks.signOut,
  updateProfile: mocks.updateProfile,
}));

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseClientAuth: () => mocks.auth,
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({
    ...mocks.authContext,
    refreshProfile: mocks.refreshProfile,
  }),
}));

vi.mock("@/features/auth/firestore-profiles", () => ({
  createCaregiverProfile: mocks.createCaregiverProfile,
  ensurePatientProfile: mocks.ensurePatientProfile,
  getUserProfile: mocks.getUserProfile,
}));

vi.mock("@/features/auth/auth-persistence", () => ({
  configureAuthPersistence: mocks.configurePersistence,
}));

function dispatchSubmit(form: HTMLFormElement) {
  const event = new Event("submit", { bubbles: true, cancelable: true });
  act(() => {
    form.dispatchEvent(event);
  });
  return event;
}

describe("Firebase authentication forms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.currentUser = null;
    mocks.authContext.user = null;
    mocks.authContext.profile = null;
    mocks.authContext.loading = false;
    mocks.configurePersistence.mockResolvedValue("local");
    mocks.deleteUser.mockResolvedValue(undefined);
    mocks.refreshProfile.mockResolvedValue(null);
    mocks.signOut.mockResolvedValue(undefined);
    mocks.updateProfile.mockResolvedValue(undefined);
  });

  it.each([
    ["patient", <PatientSetupForm key="patient" />],
    ["caregiver login", <CaregiverLoginForm key="login" />],
    ["caregiver registration", <CaregiverRegisterForm key="register" />],
  ])("disables %s submission controls before hydration", (_, form) => {
    const html = renderToString(form);

    expect(html).toMatch(/<button[^>]*disabled=""/);
    expect(html).toMatch(/<input[^>]*disabled=""/);
  });

  it("prevents normal patient submission and distinguishes Firestore failure", async () => {
    mocks.signInAnonymously.mockResolvedValue({
      user: { uid: "patient-1", isAnonymous: true },
    });
    mocks.ensurePatientProfile.mockRejectedValue({
      code: "permission-denied",
    });

    render(<PatientSetupForm />);
    fireEvent.change(screen.getByLabelText("اسم المستخدم"), {
      target: { value: "أحمد عبد الله" },
    });
    const form = screen.getByRole("button", { name: "بدء الاستخدام" })
      .closest("form") as HTMLFormElement;

    expect(dispatchSubmit(form).defaultPrevented).toBe(true);
    expect(
      await screen.findByText(/نجحت المصادقة، لكن تعذر حفظ ملف المستخدم/),
    ).toBeVisible();
    expect(screen.queryByText("permission-denied")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "بدء الاستخدام" })).toBeEnabled();
    expect(mocks.configurePersistence).toHaveBeenCalledWith(
      mocks.auth,
      "local",
    );
  });

  it("creates a first anonymous patient profile once", async () => {
    const anonymousUser = { uid: "patient-1", isAnonymous: true };
    mocks.signInAnonymously.mockResolvedValue({ user: anonymousUser });
    mocks.ensurePatientProfile.mockResolvedValue({
      role: "patient",
      displayName: "أحمد عبد الله",
    });
    mocks.refreshProfile.mockResolvedValue({
      role: "patient",
      displayName: "أحمد عبد الله",
    });

    render(<PatientSetupForm />);
    fireEvent.change(screen.getByLabelText("اسم المستخدم"), {
      target: { value: "أحمد عبد الله" },
    });
    const form = screen.getByRole("button", { name: "بدء الاستخدام" })
      .closest("form") as HTMLFormElement;
    dispatchSubmit(form);

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/patient"),
    );
    expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(mocks.ensurePatientProfile).toHaveBeenCalledTimes(1);
    expect(mocks.ensurePatientProfile).toHaveBeenCalledWith(
      "patient-1",
      expect.any(String),
    );
  });

  it("redirects a returning patient without signing in or rewriting profiles", async () => {
    mocks.authContext.user = {
      uid: "patient-1",
      isAnonymous: true,
    };
    mocks.authContext.profile = {
      role: "patient",
      displayName: "أحمد عبد الله",
    };

    render(<PatientSetupForm />);

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/patient"),
    );
    expect(mocks.signInAnonymously).not.toHaveBeenCalled();
    expect(mocks.ensurePatientProfile).not.toHaveBeenCalled();
  });

  it("prevents normal caregiver login and restores submit after auth failure", async () => {
    mocks.signInWithEmail.mockRejectedValue({
      code: "auth/network-request-failed",
    });

    render(<CaregiverLoginForm />);
    fireEvent.change(document.querySelector("#email") as HTMLInputElement, {
      target: { value: "family@example.com" },
    });
    fireEvent.change(document.querySelector("#password") as HTMLInputElement, {
      target: { value: "password-123" },
    });
    const form = screen.getByRole("button", { name: /تسجيل الدخول/ })
      .closest("form") as HTMLFormElement;

    expect(dispatchSubmit(form).defaultPrevented).toBe(true);
    expect(
      await screen.findByText("تعذر الاتصال بالشبكة. حاول مرة أخرى."),
    ).toBeVisible();
    expect(
      screen.queryByText("auth/network-request-failed"),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /تسجيل الدخول/ }),
      ).toBeEnabled(),
    );
    expect(mocks.configurePersistence).toHaveBeenCalledWith(
      mocks.auth,
      "local",
    );
  });

  it("prevents normal caregiver registration and restores submit after failure", async () => {
    mocks.createUser.mockRejectedValue({
      code: "auth/email-already-in-use",
    });

    render(<CaregiverRegisterForm />);
    fireEvent.change(document.querySelector("#name") as HTMLInputElement, {
      target: { value: "محمد خالد" },
    });
    fireEvent.change(document.querySelector("#email") as HTMLInputElement, {
      target: { value: "family@example.com" },
    });
    fireEvent.change(document.querySelector("#password") as HTMLInputElement, {
      target: { value: "password-123" },
    });
    fireEvent.change(
      document.querySelector("#confirm-password") as HTMLInputElement,
      {
        target: { value: "password-123" },
      },
    );
    const form = screen.getByRole("button", { name: /إنشاء حساب/ })
      .closest("form") as HTMLFormElement;

    expect(dispatchSubmit(form).defaultPrevented).toBe(true);
    expect(
      await screen.findByText("البريد الإلكتروني مستخدم بالفعل."),
    ).toBeVisible();
    expect(
      screen.queryByText("auth/email-already-in-use"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /إنشاء حساب/ }),
    ).toBeEnabled();
  });
});
