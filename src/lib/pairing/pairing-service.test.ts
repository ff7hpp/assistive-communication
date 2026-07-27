import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createPairingCode,
  listLinkedCaregivers,
  listLinkedPatients,
  redeemPairingCode,
} from "@/lib/pairing/pairing-service";

const mocks = vi.hoisted(() => ({
  batchCommit: vi.fn(),
  batchDelete: vi.fn(),
  batchSet: vi.fn(),
  documents: new Map<string, Record<string, unknown>>(),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  serverTimestamp: { kind: "server-timestamp" },
  transactionSet: vi.fn(),
  transactionUpdate: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: (_database: unknown, name: string) => ({ path: name }),
  deleteField: vi.fn(),
  doc: (_database: unknown, collectionName: string, id: string) => ({
    path: `${collectionName}/${id}`,
  }),
  getDocs: mocks.getDocs,
  getDoc: mocks.getDoc,
  limit: (value: number) => ({ type: "limit", value }),
  query: (...constraints: unknown[]) => ({ constraints }),
  runTransaction: async (
    _database: unknown,
    operation: (transaction: {
      get: (reference: { path: string }) => Promise<{
        data: () => Record<string, unknown> | undefined;
        exists: () => boolean;
      }>;
      set: typeof mocks.transactionSet;
      update: typeof mocks.transactionUpdate;
    }) => Promise<unknown>,
  ) =>
    operation({
      get: async (reference) => {
        const data = mocks.documents.get(reference.path);
        return {
          data: () => data,
          exists: () => Boolean(data),
        };
      },
      set: mocks.transactionSet,
      update: mocks.transactionUpdate,
    }),
  serverTimestamp: () => mocks.serverTimestamp,
  Timestamp: {
    fromMillis: (value: number) => ({ kind: "timestamp", value }),
  },
  where: (field: string, operation: string, value: unknown) => ({
    field,
    operation,
    value,
  }),
  writeBatch: () => ({
    commit: mocks.batchCommit,
    delete: mocks.batchDelete,
    set: mocks.batchSet,
  }),
}));

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseClientFirestore: () => ({ name: "test-database" }),
}));

vi.mock("@/lib/pairing/utils", () => ({
  generatePairingCode: () => "482915",
}));

describe("createPairingCode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.documents.clear();
    mocks.getDocs.mockResolvedValue({
      docs: [
        { ref: { path: "pairingCodes/111111" } },
        { ref: { path: "pairingCodes/222222" } },
      ],
    });
    mocks.batchCommit.mockResolvedValue(undefined);
  });

  it("replaces all old unused patient codes with one ten-minute code", async () => {
    const now = new Date("2026-07-27T08:00:00.000Z");

    const result = await createPairingCode("patient-1", now);

    expect(result).toEqual({
      code: "482915",
      expiresAt: new Date("2026-07-27T08:10:00.000Z"),
    });
    expect(mocks.batchDelete).toHaveBeenCalledTimes(2);
    expect(mocks.batchSet).toHaveBeenCalledWith(
      { path: "pairingCodes/482915" },
      {
        uid: "patient-1",
        createdAt: mocks.serverTimestamp,
        expiresAt: {
          kind: "timestamp",
          value: now.getTime() + 10 * 60 * 1000,
        },
        used: false,
      },
    );
    expect(mocks.batchCommit).toHaveBeenCalledTimes(1);
  });

  it("queries only unused codes owned by the patient", async () => {
    await createPairingCode("patient-1");

    const queryArgument = mocks.getDocs.mock.calls[0]?.[0];
    expect(queryArgument).toEqual({
      constraints: [
        { path: "pairingCodes" },
        {
          field: "uid",
          operation: "==",
          value: "patient-1",
        },
        {
          field: "used",
          operation: "==",
          value: false,
        },
      ],
    });
  });
});

describe("redeemPairingCode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.documents.clear();
    mocks.getDocs.mockResolvedValue({ docs: [] });
    mocks.getDoc.mockImplementation(async (reference: { path: string }) => {
      const data = mocks.documents.get(reference.path);
      return {
        data: () => data,
        exists: () => Boolean(data),
      };
    });
  });

  it("reads the missing link by owner-constrained query and creates the relationship", async () => {
    mocks.documents.set("pairingCodes/482915", {
      uid: "patient-1",
      used: false,
      expiresAt: {
        toDate: () => new Date("2026-07-27T08:10:00.000Z"),
      },
    });
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });

    const result = await redeemPairingCode(
      "caregiver-1",
      "482915",
      new Date("2026-07-27T08:05:00.000Z"),
    );

    expect(result).toEqual({ patientUid: "patient-1" });
    expect(mocks.getDocs).toHaveBeenCalledWith({
      constraints: [
        { path: "patientCaregiverLinks" },
        { field: "caregiverUid", operation: "==", value: "caregiver-1" },
        { field: "patientUid", operation: "==", value: "patient-1" },
        { field: "active", operation: "==", value: true },
        { type: "limit", value: 1 },
      ],
    });
    expect(mocks.transactionSet).toHaveBeenCalledWith(
      { path: "patientCaregiverLinks/patient-1_caregiver-1" },
      {
        patientUid: "patient-1",
        caregiverUid: "caregiver-1",
        caregiverDisplayName: "سارة",
        pairingCode: "482915",
        active: true,
        createdAt: mocks.serverTimestamp,
        updatedAt: mocks.serverTimestamp,
      },
    );
    expect(mocks.transactionSet).toHaveBeenCalledTimes(1);
    expect(mocks.transactionUpdate).toHaveBeenCalledWith(
      { path: "pairingCodes/482915" },
      {
        used: true,
        usedAt: mocks.serverTimestamp,
        usedBy: "caregiver-1",
      },
    );
  });

  it.each([
    {
      name: "missing",
      document: undefined,
      expectedCode: "invalid-code",
    },
    {
      name: "used",
      document: {
        uid: "patient-1",
        used: true,
        expiresAt: {
          toDate: () => new Date("2026-07-27T08:10:00.000Z"),
        },
      },
      expectedCode: "used-code",
    },
    {
      name: "expired",
      document: {
        uid: "patient-1",
        used: false,
        expiresAt: {
          toDate: () => new Date("2026-07-27T08:00:00.000Z"),
        },
      },
      expectedCode: "expired-code",
    },
  ])(
    "rejects a $name pairing code without writing",
    async ({ document, expectedCode }) => {
      if (document) {
        mocks.documents.set("pairingCodes/482915", document);
      }

      await expect(
        redeemPairingCode(
          "caregiver-1",
          "482915",
          new Date("2026-07-27T08:05:00.000Z"),
        ),
      ).rejects.toMatchObject({ code: expectedCode });
      expect(mocks.transactionSet).not.toHaveBeenCalled();
      expect(mocks.transactionUpdate).not.toHaveBeenCalled();
    },
  );

  it("rejects malformed input before reading Firestore", async () => {
    await expect(
      redeemPairingCode("caregiver-1", "123"),
    ).rejects.toMatchObject({ code: "invalid-code" });
    expect(mocks.transactionSet).not.toHaveBeenCalled();
  });

  it("does not recreate an existing active relationship", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [
        {
          data: () => ({
            patientUid: "patient-1",
            caregiverUid: "caregiver-1",
            active: true,
          }),
        },
      ],
    });
    mocks.documents.set("pairingCodes/482915", {
      uid: "patient-1",
      used: false,
      expiresAt: {
        toDate: () => new Date("2026-07-27T08:10:00.000Z"),
      },
    });
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });

    await redeemPairingCode(
      "caregiver-1",
      "482915",
      new Date("2026-07-27T08:05:00.000Z"),
    );

    expect(mocks.transactionSet).not.toHaveBeenCalled();
    expect(mocks.transactionUpdate).toHaveBeenCalledWith(
      { path: "pairingCodes/482915" },
      expect.objectContaining({ used: true, usedBy: "caregiver-1" }),
    );
  });

  it("does not transaction-read a missing deterministic link", async () => {
    mocks.documents.set("pairingCodes/482915", {
      uid: "patient-1",
      used: false,
      expiresAt: {
        toDate: () => new Date("2026-07-27T08:10:00.000Z"),
      },
    });
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });

    await redeemPairingCode(
      "caregiver-1",
      "482915",
      new Date("2026-07-27T08:05:00.000Z"),
    );

    expect(mocks.transactionSet).toHaveBeenCalledTimes(1);
  });
});

describe("linked family lists", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getDocs.mockReset();
    mocks.getDoc.mockReset();
  });

  it("lists caregiver names from active links without exposing email", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [
        {
          data: () => ({
            caregiverUid: "caregiver-1",
            caregiverDisplayName: "سارة",
            active: true,
          }),
        },
      ],
    });

    await expect(listLinkedCaregivers("patient-1")).resolves.toEqual([
      { uid: "caregiver-1", displayName: "سارة" },
    ]);
  });

  it("lists linked patient profiles for the caregiver", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [
        {
          data: () => ({
            patientUid: "patient-1",
            caregiverUid: "caregiver-1",
            active: true,
          }),
        },
      ],
    });
    mocks.getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        authUid: "patient-1",
        displayName: "أحمد",
        active: true,
      }),
    });

    await expect(listLinkedPatients("caregiver-1")).resolves.toEqual([
      { uid: "patient-1", displayName: "أحمد", active: true },
    ]);
    expect(mocks.getDoc).toHaveBeenCalledWith({
      path: "patients/patient-1",
    });
  });
});
