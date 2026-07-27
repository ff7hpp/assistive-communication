import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ensurePatientProfile,
  getUserProfile,
  updatePatientDisplayName,
} from "@/features/auth/firestore-profiles";

type StoredDocument = Record<string, unknown> | null;

const mocks = vi.hoisted(() => ({
  documents: new Map<string, StoredDocument>(),
  getDoc: vi.fn(),
  set: vi.fn(),
  update: vi.fn(),
  serverTimestamp: { kind: "server-timestamp" },
}));

function snapshot(path: string) {
  const data = mocks.documents.get(path) ?? null;
  return {
    exists: () => data !== null,
    data: () => data ?? undefined,
  };
}

vi.mock("firebase/firestore", () => ({
  doc: (_database: unknown, collection: string, uid: string) => ({
    path: `${collection}/${uid}`,
  }),
  getDoc: mocks.getDoc,
  runTransaction: async (
    _database: unknown,
    operation: (transaction: {
      get: (reference: { path: string }) => Promise<ReturnType<typeof snapshot>>;
      set: typeof mocks.set;
      update: typeof mocks.update;
    }) => Promise<unknown>,
  ) =>
    operation({
      get: async (reference) => snapshot(reference.path),
      set: mocks.set,
      update: mocks.update,
    }),
  serverTimestamp: () => mocks.serverTimestamp,
  writeBatch: vi.fn(),
}));

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseClientFirestore: () => ({ name: "test-database" }),
}));

const patientUser = {
  role: "patient",
  displayName: "أحمد عبد الله",
};

const patientDocument = {
  authUid: "patient-1",
  displayName: "أحمد عبد الله",
  active: true,
};

describe("patient Firestore profile recovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.documents.clear();
    mocks.getDoc.mockImplementation(
      async (reference: { path: string }) => snapshot(reference.path),
    );
  });

  it("creates both profile documents for a first anonymous patient", async () => {
    await ensurePatientProfile("patient-1", "أحمد عبد الله");

    expect(mocks.set).toHaveBeenCalledTimes(2);
    expect(mocks.set).toHaveBeenCalledWith(
      { path: "users/patient-1" },
      expect.objectContaining({
        role: "patient",
        displayName: "أحمد عبد الله",
        createdAt: mocks.serverTimestamp,
        updatedAt: mocks.serverTimestamp,
      }),
    );
    expect(mocks.set).toHaveBeenCalledWith(
      { path: "patients/patient-1" },
      expect.objectContaining({
        authUid: "patient-1",
        displayName: "أحمد عبد الله",
        active: true,
        createdAt: mocks.serverTimestamp,
        updatedAt: mocks.serverTimestamp,
      }),
    );
  });

  it("does not recreate existing patient profiles", async () => {
    mocks.documents.set("users/patient-1", patientUser);
    mocks.documents.set("patients/patient-1", patientDocument);

    const result = await ensurePatientProfile("patient-1", "اسم جديد");

    expect(result).toEqual(patientUser);
    expect(mocks.set).not.toHaveBeenCalled();
  });

  it("loads both documents for a returning anonymous patient", async () => {
    mocks.documents.set("users/patient-1", patientUser);
    mocks.documents.set("patients/patient-1", patientDocument);

    await expect(
      getUserProfile("patient-1", "patient"),
    ).resolves.toEqual(patientUser);
    expect(mocks.getDoc).toHaveBeenCalledTimes(2);
  });

  it("does not report a complete profile when one document is missing", async () => {
    mocks.documents.set("users/patient-1", patientUser);

    await expect(
      getUserProfile("patient-1", "patient"),
    ).resolves.toBeNull();
  });

  it.each([
    {
      missingPath: "patients/patient-1",
      existingPath: "users/patient-1",
      existingDocument: patientUser,
    },
    {
      missingPath: "users/patient-1",
      existingPath: "patients/patient-1",
      existingDocument: patientDocument,
    },
  ])(
    "creates only missing document $missingPath",
    async ({ existingPath, existingDocument, missingPath }) => {
      mocks.documents.set(existingPath, existingDocument);

      await ensurePatientProfile("patient-1", "اسم غير مستخدم");

      expect(mocks.set).toHaveBeenCalledTimes(1);
      expect(mocks.set.mock.calls[0]?.[0]).toEqual({ path: missingPath });
      expect(mocks.set.mock.calls[0]?.[1]).toEqual(
        expect.objectContaining({ displayName: "أحمد عبد الله" }),
      );
    },
  );

  it("updates only displayName and updatedAt on both documents", async () => {
    mocks.documents.set("users/patient-1", patientUser);
    mocks.documents.set("patients/patient-1", patientDocument);

    await updatePatientDisplayName("patient-1", "محمد خالد");

    expect(mocks.update).toHaveBeenCalledTimes(2);
    for (const [, changes] of mocks.update.mock.calls) {
      expect(Object.keys(changes).sort()).toEqual([
        "displayName",
        "updatedAt",
      ]);
      expect(changes).toEqual({
        displayName: "محمد خالد",
        updatedAt: mocks.serverTimestamp,
      });
    }
  });

  it("rejects ownership data that does not match authenticated uid", async () => {
    mocks.documents.set("users/patient-1", patientUser);
    mocks.documents.set("patients/patient-1", {
      ...patientDocument,
      authUid: "another-user",
    });

    await expect(
      updatePatientDisplayName("patient-1", "محمد خالد"),
    ).rejects.toMatchObject({ code: "failed-precondition" });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects a non-patient role instead of overwriting it", async () => {
    mocks.documents.set("users/patient-1", {
      role: "caregiver",
      displayName: "أحمد عبد الله",
      email: "family@example.com",
    });

    await expect(
      ensurePatientProfile("patient-1", "محمد خالد"),
    ).rejects.toMatchObject({ code: "failed-precondition" });
    expect(mocks.set).not.toHaveBeenCalled();
  });
});
