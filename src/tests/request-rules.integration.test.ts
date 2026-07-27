import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const projectId = "demo-wesal";
const patientUid = "request-patient";
const caregiverUid = "request-caregiver";
const extraCaregiverUids = [
  "request-caregiver-2",
  "request-caregiver-3",
  "request-caregiver-4",
];
const unrelatedCaregiverUid = "other-caregiver";

let environment: RulesTestEnvironment;

async function seedProfilesAndLinks() {
  await environment.withSecurityRulesDisabled(async (context) => {
    const database = context.firestore();

    await setDoc(doc(database, "users", patientUid), {
      role: "patient",
      displayName: "أحمد",
      createdAt: Timestamp.fromMillis(1),
      updatedAt: Timestamp.fromMillis(1),
    });
    await setDoc(doc(database, "patients", patientUid), {
      authUid: patientUid,
      displayName: "أحمد",
      active: true,
      createdAt: Timestamp.fromMillis(1),
      updatedAt: Timestamp.fromMillis(1),
    });

    for (const uid of [caregiverUid, ...extraCaregiverUids, unrelatedCaregiverUid]) {
      await setDoc(doc(database, "users", uid), {
        role: "caregiver",
        displayName: "سارة",
        email: `${uid}@example.com`,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
      await setDoc(doc(database, "caregivers", uid), {
        authUid: uid,
        displayName: "سارة",
        email: `${uid}@example.com`,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
    }

    await setDoc(
      doc(database, "patientCaregiverLinks", `${patientUid}_${caregiverUid}`),
      {
        patientUid,
        caregiverUid,
        caregiverDisplayName: "سارة",
        pairingCode: "111111",
        active: true,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      },
    );

    for (const uid of extraCaregiverUids) {
      await setDoc(
        doc(database, "patientCaregiverLinks", `${patientUid}_${uid}`),
        {
          patientUid,
          caregiverUid: uid,
          caregiverDisplayName: "سارة",
          pairingCode: "111111",
          active: true,
          createdAt: Timestamp.fromMillis(1),
          updatedAt: Timestamp.fromMillis(1),
        },
      );
    }
  });
}

function patientDatabase(uid = patientUid) {
  return environment
    .authenticatedContext(uid, {
      firebase: { sign_in_provider: "anonymous" },
    })
    .firestore();
}

function caregiverDatabase(uid = caregiverUid) {
  return environment
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      firebase: { sign_in_provider: "password" },
    })
    .firestore();
}

function validRequestDocument(caregiverUids = [caregiverUid]) {
  return {
    patientUid,
    patientDisplayName: "أحمد",
    caregiverUids,
    buttonId: "water",
    label: "ماء",
    text: "أريد ماء من فضلك",
    status: "new",
    idempotencyKey: "press-12345678",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    acknowledgedAt: null,
    acknowledgedBy: null,
    acknowledgedByName: null,
    completedAt: null,
    completedBy: null,
    completedByName: null,
  };
}

describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)(
  "request rules",
  () => {
    beforeAll(async () => {
      environment = await initializeTestEnvironment({
        projectId,
        firestore: {
          rules: readFileSync(
            resolve(process.cwd(), "firestore.rules"),
            "utf8",
          ),
        },
      });
    });

    beforeEach(async () => {
      await environment.clearFirestore();
      await seedProfilesAndLinks();
    });

    afterAll(async () => {
      await environment?.cleanup();
    });

    it("allows patient to create valid request", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );
    });

    it("allows one shared request for four linked caregivers", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "requests", "request-1"),
          validRequestDocument([caregiverUid, ...extraCaregiverUids]),
        ),
      );

      for (const uid of [caregiverUid, ...extraCaregiverUids]) {
        await assertSucceeds(
          getDoc(doc(caregiverDatabase(uid), "requests", "request-1")),
        );
        await assertSucceeds(
          getDocs(
            query(
              collection(caregiverDatabase(uid), "requests"),
              where("caregiverUids", "array-contains", uid),
            ),
          ),
        );
      }
    });

    it("rejects request when any caregiver UID is not linked", async () => {
      await assertFails(
        setDoc(
          doc(patientDatabase(), "requests", "request-1"),
          validRequestDocument([caregiverUid, unrelatedCaregiverUid]),
        ),
      );
    });

    it("rejects unknown button ids", async () => {
      await assertFails(
        setDoc(doc(patientDatabase(), "requests", "request-1"), {
          ...validRequestDocument(),
          buttonId: "unknown",
        }),
      );
    });

    it("allows linked caregiver to receive request and query live list", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );

      const database = caregiverDatabase();
      await assertSucceeds(getDoc(doc(database, "requests", "request-1")));
      await assertSucceeds(
        getDocs(
          query(
            collection(database, "requests"),
            where("caregiverUids", "array-contains", caregiverUid),
          ),
        ),
      );
    });

    it("denies unrelated caregiver from reading request", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );

      await assertFails(
        getDoc(
          doc(caregiverDatabase(unrelatedCaregiverUid), "requests", "request-1"),
        ),
      );
    });

    it("prevents caregiver from adding themselves to a request", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );

      await assertFails(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          caregiverUids: [caregiverUid, unrelatedCaregiverUid],
        }),
      );
    });

    it("allows caregiver to acknowledge request", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );

      await assertSucceeds(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "acknowledged",
          updatedAt: serverTimestamp(),
          acknowledgedAt: serverTimestamp(),
          acknowledgedBy: caregiverUid,
          acknowledgedByName: "سارة",
        }),
      );
    });

    it("allows caregiver to complete acknowledged request", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );
      await assertSucceeds(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "acknowledged",
          updatedAt: serverTimestamp(),
          acknowledgedAt: serverTimestamp(),
          acknowledgedBy: caregiverUid,
          acknowledgedByName: "سارة",
        }),
      );

      await assertSucceeds(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "completed",
          updatedAt: serverTimestamp(),
          completedAt: serverTimestamp(),
          completedBy: caregiverUid,
          completedByName: "سارة",
        }),
      );
    });

    it("shares acknowledged and completed status with all linked caregivers", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "requests", "request-1"),
          validRequestDocument([caregiverUid, ...extraCaregiverUids]),
        ),
      );
      await assertSucceeds(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "acknowledged",
          updatedAt: serverTimestamp(),
          acknowledgedAt: serverTimestamp(),
          acknowledgedBy: caregiverUid,
          acknowledgedByName: "سارة",
        }),
      );

      for (const uid of extraCaregiverUids) {
        await assertSucceeds(
          getDoc(doc(caregiverDatabase(uid), "requests", "request-1")),
        );
      }

      await assertSucceeds(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "completed",
          updatedAt: serverTimestamp(),
          completedAt: serverTimestamp(),
          completedBy: caregiverUid,
          completedByName: "سارة",
        }),
      );

      for (const uid of extraCaregiverUids) {
        await assertSucceeds(
          getDoc(doc(caregiverDatabase(uid), "requests", "request-1")),
        );
      }
    });

    it("rejects invalid status transition", async () => {
      await assertSucceeds(
        setDoc(doc(patientDatabase(), "requests", "request-1"), validRequestDocument()),
      );

      await assertFails(
        updateDoc(doc(caregiverDatabase(), "requests", "request-1"), {
          status: "completed",
          updatedAt: serverTimestamp(),
          completedAt: serverTimestamp(),
          completedBy: caregiverUid,
          completedByName: "سارة",
        }),
      );
    });
  },
);
