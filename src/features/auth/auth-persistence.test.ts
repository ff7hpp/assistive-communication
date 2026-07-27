import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Auth } from "firebase/auth";
import { configureAuthPersistence } from "@/features/auth/auth-persistence";

const firebaseMocks = vi.hoisted(() => ({
  setPersistence: vi.fn(),
  local: { type: "LOCAL" },
  session: { type: "SESSION" },
}));

vi.mock("firebase/auth", () => ({
  setPersistence: firebaseMocks.setPersistence,
  browserLocalPersistence: firebaseMocks.local,
  browserSessionPersistence: firebaseMocks.session,
}));

describe("configureAuthPersistence", () => {
  beforeEach(() => {
    firebaseMocks.setPersistence.mockReset();
  });

  it("falls back from local to session persistence", async () => {
    firebaseMocks.setPersistence
      .mockRejectedValueOnce({ code: "auth/web-storage-unsupported" })
      .mockResolvedValueOnce(undefined);

    await expect(
      configureAuthPersistence({} as Auth, "local"),
    ).resolves.toBe("session");
    expect(firebaseMocks.setPersistence).toHaveBeenNthCalledWith(
      1,
      expect.anything(),
      firebaseMocks.local,
    );
    expect(firebaseMocks.setPersistence).toHaveBeenNthCalledWith(
      2,
      expect.anything(),
      firebaseMocks.session,
    );
  });

  it("does not block authentication when both persistence stores fail", async () => {
    firebaseMocks.setPersistence.mockRejectedValue({
      code: "auth/web-storage-unsupported",
    });

    await expect(
      configureAuthPersistence({} as Auth, "local"),
    ).resolves.toBe("default");
  });
});
