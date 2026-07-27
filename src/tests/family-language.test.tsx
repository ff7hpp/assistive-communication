import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CaregiverDashboardPage from "@/app/(caregiver)/caregiver/dashboard/page";
import CaregiverInstallGuidePage from "@/app/(caregiver)/caregiver/install/page";
import PatientDetailsPage from "@/app/(caregiver)/caregiver/patients/[id]/page";
import CaregiverPatientsPage from "@/app/(caregiver)/caregiver/patients/page";
import RequestDetailsPage from "@/app/(caregiver)/caregiver/requests/[id]/page";
import RequestsPage from "@/app/(caregiver)/caregiver/requests/page";
import CaregiverSettingsPage from "@/app/(caregiver)/caregiver/settings/page";
import LinkedCaregiversPage from "@/app/(patient)/patient/caregivers/page";
import PatientInstallGuidePage from "@/app/(patient)/patient/install/page";
import PatientSettingsPage from "@/app/(patient)/patient/settings/page";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import { CaregiverShell } from "@/components/caregiver/caregiver-shell";
import { careRequests } from "@/data/mock-data";

vi.mock("@/features/auth/logout-button", () => ({
  LogoutButton: () => <button type="button">تسجيل الخروج</button>,
}));

vi.mock("@/features/auth/profile-display-name", () => ({
  ProfileDisplayName: ({ fallback }: { fallback: string }) => <>{fallback}</>,
}));

vi.mock("@/components/shared/linked-family-lists", () => ({
  LinkedCaregiversList: () => <p>لم يتم ربط أي شخص بعد</p>,
  LinkedPatientsList: () => <p>لم يتم ربط أي شخص بعد</p>,
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({
    user: { uid: "caregiver-1" },
    profile: { role: "caregiver", displayName: "فرد من العائلة" },
    loading: false,
  }),
}));

vi.mock("@/lib/requests/request-service", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/lib/requests/request-service")>();

  return {
    ...original,
    subscribeToCaregiverRequests: (
      _uid: string,
      onValue: (requests: typeof careRequests) => void,
    ) => {
      onValue([]);
      return () => undefined;
    },
    subscribeToCaregiverRequest: (
      _requestId: string,
      onValue: (request: (typeof careRequests)[number] | null) => void,
    ) => {
      onValue(null);
      return () => undefined;
    },
  };
});

const hospitalTerms =
  /مريض|المرضى|غرفة|جناح|مستشفى|عيادة|طاقم طبي|نظام إدارة الرعاية|حالة الرعاية|القسم الطبي/;

describe("family-home product language", () => {
  it("uses the required caregiver navigation labels", () => {
    render(
      <CaregiverShell active="dashboard" title="الرئيسية">
        <p>المحتوى</p>
      </CaregiverShell>,
    );

    for (const label of ["الرئيسية", "الطلبات", "الأشخاص", "الإعدادات"]) {
      const links = screen.getAllByRole("link", { name: label });
      expect(links.length).toBeGreaterThan(0);
      expect(links[0]).toHaveAttribute(
        "href",
        {
          الرئيسية: "/caregiver/dashboard",
          الطلبات: "/caregiver/requests",
          الأشخاص: "/caregiver/patients",
          الإعدادات: "/caregiver/settings",
        }[label],
      );
    }
    expect(screen.queryByText(hospitalTerms)).not.toBeInTheDocument();
  });

  it("removes language selection from both settings pages", () => {
    const { unmount } = render(<PatientSettingsPage />);
    expect(screen.queryByText("اللغة")).not.toBeInTheDocument();
    expect(screen.queryByText("العربية")).not.toBeInTheDocument();
    unmount();

    render(<CaregiverSettingsPage />);
    expect(screen.queryByText("اللغة")).not.toBeInTheDocument();
    expect(screen.queryByText("العربية")).not.toBeInTheDocument();
  });

  it("uses family dashboard wording", async () => {
    render(await CaregiverDashboardPage());

    expect(
      screen.getByText("تابع طلبات أفراد عائلتك بسهولة"),
    ).toBeInTheDocument();
    expect(screen.getByText("لا توجد طلبات جديدة")).toBeInTheDocument();
    expect(screen.queryByText("أحمد عبد الله")).not.toBeInTheDocument();
    expect(screen.queryByText("الطلبات الحديثة")).not.toBeInTheDocument();
    expect(screen.queryByText(hospitalTerms)).not.toBeInTheDocument();
  });

  it("shows honest empty states instead of development people or requests", async () => {
    const { container, unmount } = render(<CaregiverPatientsPage />);
    expect(screen.getAllByText("الأشخاص المرتبطون").length).toBeGreaterThan(0);
    expect(screen.getByText("لم يتم ربط أي شخص بعد")).toBeInTheDocument();
    expect(screen.queryByText("أحمد عبد الله")).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(hospitalTerms);
    unmount();

    render(
      await RequestsPage(),
    );
    expect(screen.getByText("لا توجد طلبات جديدة")).toBeInTheDocument();
    expect(screen.queryByText("أريد ماء من فضلك")).not.toBeInTheDocument();
  });

  it("keeps development previews explicit and free of hospital wording", () => {
    const requestCard = render(
      <CaregiverRequestCard request={careRequests[0]} developmentPreview />,
    );

    expect(requestCard.container.textContent).not.toMatch(hospitalTerms);
    expect(
      screen.getByRole("link", { name: "عرض التفاصيل" }),
    ).toHaveAttribute("href", "/caregiver/requests/req-water?preview=development");
  });

  it("does not present fake linked caregivers or fake detail records", async () => {
    const { unmount } = render(<LinkedCaregiversPage />);
    expect(screen.getByText("لم يتم ربط أي شخص بعد")).toBeInTheDocument();
    expect(screen.queryByText("محمد خالد")).not.toBeInTheDocument();
    unmount();

    const patientDetails = render(
      await PatientDetailsPage({
        params: Promise.resolve({ id: "ahmed" }),
      }),
    );
    expect(screen.getByText("تفاصيل المستخدم غير متاحة")).toBeInTheDocument();
    expect(screen.queryByText("أحمد عبد الله")).not.toBeInTheDocument();
    patientDetails.unmount();

    render(
      await RequestDetailsPage({
        params: Promise.resolve({ id: "req-water" }),
      }),
    );
    expect(screen.getByText("تفاصيل الطلب غير متاحة")).toBeInTheDocument();
    expect(screen.queryByText("أريد ماء من فضلك")).not.toBeInTheDocument();
  });

  it("keeps installation guidance Arabic-only", () => {
    const { unmount } = render(<CaregiverInstallGuidePage />);
    expect(screen.queryByText(/Add to Home screen/i)).not.toBeInTheDocument();
    expect(screen.getByText(/إضافة إلى الشاشة الرئيسية/)).toBeInTheDocument();
    unmount();

    render(<PatientInstallGuidePage />);
    expect(screen.queryByText(/Add to Home screen/i)).not.toBeInTheDocument();
    expect(screen.getByText(/إضافة إلى الشاشة الرئيسية/)).toBeInTheDocument();
  });

  it("routes new linked users to the existing pairing screen", () => {
    render(<CaregiverSettingsPage />);

    expect(screen.getByRole("link", { name: /ربط مستخدم جديد/ })).toHaveAttribute(
      "href",
      "/caregiver/pair",
    );
  });
});
