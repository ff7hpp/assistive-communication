import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CaregiverDashboardPage from "@/app/(caregiver)/caregiver/dashboard/page";
import CaregiverPatientsPage from "@/app/(caregiver)/caregiver/patients/page";
import CaregiverSettingsPage from "@/app/(caregiver)/caregiver/settings/page";
import PatientSettingsPage from "@/app/(patient)/patient/settings/page";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import { CaregiverShell } from "@/components/caregiver/caregiver-shell";
import { careRequests } from "@/data/mock-data";

vi.mock("@/features/auth/logout-button", () => ({
  LogoutButton: () => <button type="button">تسجيل الخروج</button>,
}));

const hospitalTerms = /مريض|المرضى|غرفة|جناح|مستشفى|عيادة|نظام إدارة الرعاية/;

describe("family-home product language", () => {
  it("uses the required caregiver navigation labels", () => {
    render(
      <CaregiverShell active="dashboard" title="الرئيسية">
        <p>المحتوى</p>
      </CaregiverShell>,
    );

    for (const label of ["الرئيسية", "الطلبات", "الأشخاص", "الإعدادات"]) {
      expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(
        0,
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
    render(
      await CaregiverDashboardPage({
        searchParams: Promise.resolve({}),
      }),
    );

    expect(
      screen.getByText("تابع طلبات أفراد عائلتك بسهولة"),
    ).toBeInTheDocument();
    expect(screen.getByText("الأشخاص المتصلون")).toBeInTheDocument();
    expect(screen.getAllByText("تمت المساعدة").length).toBeGreaterThan(0);
    expect(screen.queryByText(hospitalTerms)).not.toBeInTheDocument();
  });

  it("renders linked people and request cards without room or ward data", async () => {
    const { container, unmount } = render(
      await CaregiverPatientsPage({
        searchParams: Promise.resolve({}),
      }),
    );
    expect(screen.getAllByText("الأشخاص المرتبطون").length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(hospitalTerms);
    unmount();

    const requestCard = render(
      <CaregiverRequestCard request={careRequests[0]} />,
    );
    expect(requestCard.container.textContent).not.toMatch(hospitalTerms);
  });
});
