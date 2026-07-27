import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LinkedCaregiversList,
  LinkedPatientsList,
} from "@/components/shared/linked-family-lists";

const mocks = vi.hoisted(() => ({
  listLinkedCaregivers: vi.fn(),
  listLinkedPatients: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/lib/pairing/pairing-service", () => ({
  listLinkedCaregivers: mocks.listLinkedCaregivers,
  listLinkedPatients: mocks.listLinkedPatients,
}));

describe("linked family lists", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows linked caregivers to the patient", async () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1" },
      profile: { role: "patient" },
    });
    mocks.listLinkedCaregivers.mockResolvedValue([
      { uid: "caregiver-1", displayName: "سارة" },
    ]);

    render(<LinkedCaregiversList />);

    expect(await screen.findByText("سارة")).toBeVisible();
    expect(mocks.listLinkedCaregivers).toHaveBeenCalledWith("patient-1");
  });

  it("renders every linked caregiver", async () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1" },
      profile: { role: "patient" },
    });
    mocks.listLinkedCaregivers.mockResolvedValue([
      { uid: "caregiver-1", displayName: "سارة" },
      { uid: "caregiver-2", displayName: "منى" },
      { uid: "caregiver-3", displayName: "ليلى" },
      { uid: "caregiver-4", displayName: "خالد" },
    ]);

    render(<LinkedCaregiversList />);

    expect(await screen.findByText("سارة")).toBeVisible();
    expect(screen.getByText("منى")).toBeVisible();
    expect(screen.getByText("ليلى")).toBeVisible();
    expect(screen.getByText("خالد")).toBeVisible();
  });

  it("shows linked patients to the caregiver", async () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "caregiver-1" },
      profile: { role: "caregiver" },
    });
    mocks.listLinkedPatients.mockResolvedValue([
      { uid: "patient-1", displayName: "أحمد", active: true },
    ]);

    render(<LinkedPatientsList />);

    expect(await screen.findByText("أحمد")).toBeVisible();
    expect(screen.getByText("نشط")).toBeVisible();
    expect(mocks.listLinkedPatients).toHaveBeenCalledWith("caregiver-1");
  });

  it("renders every linked patient", async () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "caregiver-1" },
      profile: { role: "caregiver" },
    });
    mocks.listLinkedPatients.mockResolvedValue([
      { uid: "patient-1", displayName: "أحمد", active: true },
      { uid: "patient-2", displayName: "فاطمة", active: true },
    ]);

    render(<LinkedPatientsList />);

    expect(await screen.findByText("أحمد")).toBeVisible();
    expect(screen.getByText("فاطمة")).toBeVisible();
  });

  it("shows the approved empty states", async () => {
    mocks.useAuth.mockReturnValue({
      user: { uid: "patient-1" },
      profile: { role: "patient" },
    });
    mocks.listLinkedCaregivers.mockResolvedValue([]);

    render(<LinkedCaregiversList />);

    expect(
      await screen.findByText("لم يتم ربط أي شخص بعد"),
    ).toBeVisible();
  });
});
