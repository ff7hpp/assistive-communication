import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CodeInput } from "@/components/shared/code-input";

describe("CodeInput", () => {
  it("collects six digits and reports the complete code", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<CodeInput onComplete={onComplete} />);

    const inputs = screen.getAllByRole("textbox");
    for (const [index, digit] of [..."482915"].entries()) {
      await user.type(inputs[index], digit);
    }

    expect(onComplete).toHaveBeenCalledWith("482915");
  });
});
