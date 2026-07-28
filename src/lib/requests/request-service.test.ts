import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  acknowledgeRequest,
  completeRequest,
  createPatientRequest,
  subscribeToCaregiverRequests,
} from "@/lib/requests/request-service";

const mocks = vi.hoisted(() => ({
  documents: new Map<string, Record<string, unknown>>(),
  docCounter: 0,
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  onSnapshot: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: { kind: "server-timestamp" },
  setDoc: vi.fn(),
  transactionUpdate: vi.fn(),
  triggerRequestCreatedNotification: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: (_database: unknown, name: string) => ({ path: name }),
  doc: (
    referenceOrDatabase: { path?: string } | unknown,
    collectionName?: string,
    id?: string,
  ) => {
    if (
      typeof referenceOrDatabase === "object" &&
      referenceOrDatabase !== null &&
      "path" in referenceOrDatabase &&
      !collectionName
    ) {
      mocks.docCounter += 1;
      return { id: `generated-${mocks.docCounter}`, path: `${referenceOrDatabase.path}/generated-${mocks.docCounter}` };
    }

    return {
      id,
      path: `${collectionName}/${id}`,
    };
  },
  getDoc: mocks.getDoc,
  getDocs: mocks.getDocs,
  limit: (value: number) => ({ type: "limit", value }),
  onSnapshot: mocks.onSnapshot,
  orderBy: (field: string, direction: string) => ({ type: "orderBy", field, direction }),
  query: (...constraints: unknown[]) => ({ constraints }),
  runTransaction: async (
    _database: unknown,
    operation: (transaction: {
      get: (reference: { path: string; id?: string }) => Promise<{
        data: () => Record<string, unknown> | undefined;
        exists: () => boolean;
        id: string;
      }>;
      update: typeof mocks.transactionUpdate;
    }) => Promise<unknown>,
  ) =>
    operation({
      get: async (reference) => {
        const data = mocks.documents.get(reference.path);
        return {
          id: reference.id ?? reference.path.split("/").pop() ?? "",
          data: () => data,
          exists: () => Boolean(data),
        };
      },
      update: mocks.transactionUpdate,
    }),
  serverTimestamp: () => mocks.serverTimestamp,
  setDoc: mocks.setDoc,
  where: (field: string, operation: string, value: unknown) => ({
    field,
    operation,
    value,
  }),
}));

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseClientFirestore: () => ({ name: "test-database" }),
}));

vi.mock("@/lib/notifications/client-delivery", () => ({
  triggerRequestCreatedNotification:
    mocks.triggerRequestCreatedNotification,
}));

describe("request-service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.documents.clear();
    mocks.docCounter = 0;
    mocks.getDoc.mockImplementation(async (reference: { path: string; id?: string }) => {
      const data = mocks.documents.get(reference.path);
      return {
        id: reference.id ?? reference.path.split("/").pop() ?? "",
        data: () => data,
        exists: () => Boolean(data),
      };
    });
    mocks.getDocs.mockResolvedValue({ docs: [] });
    mocks.setDoc.mockResolvedValue(undefined);
    mocks.triggerRequestCreatedNotification.mockResolvedValue(undefined);
  });

  it("creates a valid patient request with linked caregiver ids", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [
        { data: () => ({ caregiverUid: "caregiver-1" }) },
        { data: () => ({ caregiverUid: "caregiver-2" }) },
      ],
    });

    const result = await createPatientRequest({
      patientUid: "patient-1",
      patientDisplayName: "أحمد",
      buttonId: "water",
      idempotencyKey: "press-1",
    });

    expect(result).toEqual({ requestId: "generated-1" });
    expect(mocks.setDoc).toHaveBeenCalledWith(
      { id: "generated-1", path: "requests/generated-1" },
      expect.objectContaining({
        patientUid: "patient-1",
        patientDisplayName: "أحمد",
        caregiverUids: ["caregiver-1", "caregiver-2"],
        buttonId: "water",
        label: "ماء",
        text: "أريد ماء من فضلك",
        status: "new",
        idempotencyKey: "press-1",
      }),
    );
    expect(mocks.triggerRequestCreatedNotification).toHaveBeenCalledWith(
      "generated-1",
    );
  });

  it("keeps Firestore request successful when push trigger fails", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [{ data: () => ({ caregiverUid: "caregiver-1" }) }],
    });
    mocks.triggerRequestCreatedNotification.mockRejectedValue(
      new Error("push unavailable"),
    );

    await expect(
      createPatientRequest({
        patientUid: "patient-1",
        patientDisplayName: "أحمد",
        buttonId: "help",
        idempotencyKey: "press-push-failure",
      }),
    ).resolves.toEqual({ requestId: "generated-1" });

    expect(mocks.setDoc).toHaveBeenCalledTimes(1);
  });

  it("creates one shared request document for four linked caregivers", async () => {
    mocks.getDocs.mockResolvedValue({
      docs: [
        { data: () => ({ caregiverUid: "caregiver-1" }) },
        { data: () => ({ caregiverUid: "caregiver-2" }) },
        { data: () => ({ caregiverUid: "caregiver-3" }) },
        { data: () => ({ caregiverUid: "caregiver-4" }) },
        { data: () => ({ caregiverUid: "caregiver-4" }) },
      ],
    });

    await createPatientRequest({
      patientUid: "patient-1",
      patientDisplayName: "أحمد",
      buttonId: "bathroom",
      idempotencyKey: "press-4",
    });

    expect(mocks.setDoc).toHaveBeenCalledTimes(1);
    expect(mocks.setDoc).toHaveBeenCalledWith(
      { id: "generated-1", path: "requests/generated-1" },
      expect.objectContaining({
        caregiverUids: [
          "caregiver-1",
          "caregiver-2",
          "caregiver-3",
          "caregiver-4",
        ],
      }),
    );
  });

  it("subscribes caregivers with array-contains so multiple patients can appear", () => {
    mocks.onSnapshot.mockReturnValue(() => undefined);

    subscribeToCaregiverRequests(
      "caregiver-1",
      vi.fn(),
      vi.fn(),
    );

    expect(mocks.onSnapshot).toHaveBeenCalledWith(
      expect.objectContaining({
        constraints: expect.arrayContaining([
          expect.objectContaining({
            field: "caregiverUids",
            operation: "array-contains",
            value: "caregiver-1",
          }),
        ]),
      }),
      expect.any(Function),
      expect.any(Function),
    );
  });

  it("rejects unknown button ids before writing", async () => {
    await expect(
      createPatientRequest({
        patientUid: "patient-1",
        patientDisplayName: "أحمد",
        buttonId: "unknown" as never,
        idempotencyKey: "press-1",
      }),
    ).rejects.toMatchObject({ code: "invalid-button" });
    expect(mocks.setDoc).not.toHaveBeenCalled();
  });

  it("rejects patient request creation when no caregiver is linked", async () => {
    await expect(
      createPatientRequest({
        patientUid: "patient-1",
        patientDisplayName: "أحمد",
        buttonId: "help",
        idempotencyKey: "press-2",
      }),
    ).rejects.toMatchObject({ code: "no-caregiver" });
    expect(mocks.setDoc).not.toHaveBeenCalled();
  });

  it("acknowledges a new request for linked caregiver", async () => {
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });
    mocks.documents.set("requests/request-1", {
      patientUid: "patient-1",
      patientDisplayName: "أحمد",
      caregiverUids: ["caregiver-1"],
      buttonId: "water",
      label: "ماء",
      text: "أريد ماء من فضلك",
      status: "new",
      idempotencyKey: "press-1",
      createdAt: { toDate: () => new Date("2026-07-27T08:00:00Z") },
      updatedAt: { toDate: () => new Date("2026-07-27T08:00:00Z") },
      acknowledgedAt: null,
      acknowledgedBy: null,
      acknowledgedByName: null,
      completedAt: null,
      completedBy: null,
      completedByName: null,
    });

    await acknowledgeRequest("caregiver-1", "request-1");

    expect(mocks.transactionUpdate).toHaveBeenCalledWith(
      { id: "request-1", path: "requests/request-1" },
      expect.objectContaining({
        status: "acknowledged",
        acknowledgedBy: "caregiver-1",
        acknowledgedByName: "سارة",
      }),
    );
  });

  it("completes an acknowledged request for linked caregiver", async () => {
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });
    mocks.documents.set("requests/request-1", {
      patientUid: "patient-1",
      patientDisplayName: "أحمد",
      caregiverUids: ["caregiver-1"],
      buttonId: "water",
      label: "ماء",
      text: "أريد ماء من فضلك",
      status: "acknowledged",
      idempotencyKey: "press-1",
      createdAt: { toDate: () => new Date("2026-07-27T08:00:00Z") },
      updatedAt: { toDate: () => new Date("2026-07-27T08:05:00Z") },
      acknowledgedAt: { toDate: () => new Date("2026-07-27T08:05:00Z") },
      acknowledgedBy: "caregiver-1",
      acknowledgedByName: "سارة",
      completedAt: null,
      completedBy: null,
      completedByName: null,
    });

    await completeRequest("caregiver-1", "request-1");

    expect(mocks.transactionUpdate).toHaveBeenCalledWith(
      { id: "request-1", path: "requests/request-1" },
      expect.objectContaining({
        status: "completed",
        completedBy: "caregiver-1",
        completedByName: "سارة",
      }),
    );
  });

  it("rejects invalid completion transition", async () => {
    mocks.documents.set("users/caregiver-1", {
      role: "caregiver",
      displayName: "سارة",
    });
    mocks.documents.set("requests/request-1", {
      patientUid: "patient-1",
      patientDisplayName: "أحمد",
      caregiverUids: ["caregiver-1"],
      buttonId: "water",
      label: "ماء",
      text: "أريد ماء من فضلك",
      status: "new",
      idempotencyKey: "press-1",
      createdAt: { toDate: () => new Date("2026-07-27T08:00:00Z") },
      updatedAt: { toDate: () => new Date("2026-07-27T08:00:00Z") },
      acknowledgedAt: null,
      acknowledgedBy: null,
      acknowledgedByName: null,
      completedAt: null,
      completedBy: null,
      completedByName: null,
    });

    await expect(
      completeRequest("caregiver-1", "request-1"),
    ).rejects.toMatchObject({ code: "invalid-transition" });
  });
});
