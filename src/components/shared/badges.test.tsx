import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "@/components/shared/badges";
import type { RequestStatus } from "@/types";

const labels: Record<RequestStatus, string> = {
  new: "جديد",
  acknowledged: "قيد المساعدة",
  completed: "تمت المساعدة",
};

describe("StatusBadge", () => {
  it.each(Object.entries(labels) as [RequestStatus, string][])(
    "renders the canonical label for %s",
    (status, label) => {
      render(<StatusBadge status={status} />);
      expect(screen.getByText(label)).toBeVisible();
    },
  );
});
