import { afterEach, describe, expect, it, vi } from "vitest";
import { generatePairingCode } from "@/lib/pairing/utils";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generatePairingCode", () => {
  it("returns the lowest six-digit code", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(generatePairingCode()).toBe("100000");
  });

  it("returns the highest six-digit code", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.999999999);

    expect(generatePairingCode()).toBe("999999");
  });

  it("always returns exactly six ASCII digits", () => {
    for (let index = 0; index < 100; index += 1) {
      expect(generatePairingCode()).toMatch(/^\d{6}$/);
    }
  });
});
