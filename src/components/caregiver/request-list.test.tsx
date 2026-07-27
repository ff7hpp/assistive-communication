import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RequestList } from "@/components/caregiver/request-list";
import { careRequests } from "@/data/mock-data";

describe("RequestList", () => {
  it("filters cards using the visible family statuses", () => {
    render(<RequestList requests={careRequests} />);

    expect(screen.getAllByRole("article")).toHaveLength(careRequests.length);
    fireEvent.click(screen.getByRole("button", { name: "قيد المساعدة" }));

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("أشعر بألم")).toBeVisible();
  });

  it("restores all cards when the all filter is selected", () => {
    render(<RequestList requests={careRequests} />);

    fireEvent.click(screen.getByRole("button", { name: "تمت المساعدة" }));
    fireEvent.click(screen.getByRole("button", { name: "الكل" }));

    expect(screen.getAllByRole("article")).toHaveLength(careRequests.length);
  });
});
