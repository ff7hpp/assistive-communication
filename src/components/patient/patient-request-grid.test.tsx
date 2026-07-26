import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PatientRequestGrid } from "@/components/patient/patient-request-grid";
import { PATIENT_REQUESTS } from "@/constants/patient-requests";

describe("PatientRequestGrid", () => {
  it("renders exactly six canonical requests in approved order", () => {
    render(<PatientRequestGrid />);

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(6);
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual(
      PATIENT_REQUESTS.map((request) => `${request.label}: ${request.message}`),
    );
  });

  it("keeps every approved Arabic message visible", () => {
    render(<PatientRequestGrid />);

    PATIENT_REQUESTS.forEach((request) => {
      expect(screen.getByText(request.message)).toBeVisible();
    });
  });
});
