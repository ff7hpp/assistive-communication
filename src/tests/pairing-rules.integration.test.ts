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
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const projectId = "demo-wesal";
const patientUid = "pairing-patient";
const anotherPatientUid = "another-patient";
const caregiverUid = "pairing-caregiver";
const unrelatedCaregiverUid = "unrelated-caregiver";

let environment: RulesTestEnvironment;

async function seedProfiles() {
  await environment.withSecurityRulesDisabled(async (context) => {
    const database = context.firestore();

    for (const uid of [patientUid, anotherPatientUid]) {
      await setDoc(doc(database, "users", uid), {
        role: "patient",
        displayName: "مستخدم الاختبار",
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
      await setDoc(doc(database, "patients", uid), {
        authUid: uid,
        displayName: "مستخدم الاختبار",
        active: true,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
    }

    for (const uid of [caregiverUid, unrelatedCaregiverUid]) {
      const email = `${uid}@example.com`;

      await setDoc(doc(database, "users", uid), {
        role: "caregiver",
        displayName: "مقدم الرعاية",
        email,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
      await setDoc(doc(database, "caregivers", uid), {
        authUid: uid,
        displayName: "مقدم الرعاية",
        email,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
    }
  });
}

function caregiverDatabase(uid = caregiverUid) {
  return environment
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      firebase: { sign_in_provider: "password" },
    })
    .firestore();
}

function patientDatabase(uid = patientUid) {
  return environment
    .authenticatedContext(uid, {
      firebase: { sign_in_provider: "anonymous" },
    })
    .firestore();
}

function validCodeDocument(uid = patientUid) {
  return {
    uid,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(Date.now() + 10 * 60 * 1000),
    used: false,
  };
}

describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)(
  "pairing code rules",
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
      await seedProfiles();
    });

    afterAll(async () => {
      await environment?.cleanup();
    });

    it("allows a patient to create, query, and delete their own unused code", async () => {
      const database = patientDatabase();
      const reference = doc(database, "pairingCodes", "482915");

      await assertSucceeds(setDoc(reference, validCodeDocument()));
      await assertSucceeds(
        getDocs(
          query(
            collection(database, "pairingCodes"),
            where("uid", "==", patientUid),
            where("used", "==", false),
          ),
        ),
      );
      await assertSucceeds(deleteDoc(reference));
    });

    it("denies public access and access from another patient", async () => {
      const ownerDatabase = patientDatabase();
      await assertSucceeds(
        setDoc(
          doc(ownerDatabase, "pairingCodes", "482915"),
          validCodeDocument(),
        ),
      );

      const publicDatabase = environment.unauthenticatedContext().firestore();
      await assertFails(
        getDoc(doc(publicDatabase, "pairingCodes", "482915")),
      );
      await assertFails(
        deleteDoc(
          doc(patientDatabase(anotherPatientUid), "pairingCodes", "482915"),
        ),
      );
    });

    it("rejects client-selected creation times and overlong expiry", async () => {
      const database = patientDatabase();

      await assertFails(
        setDoc(doc(database, "pairingCodes", "482915"), {
          uid: patientUid,
          createdAt: Timestamp.fromMillis(1),
          expiresAt: Timestamp.fromMillis(Date.now() + 30 * 60 * 1000),
          used: false,
        }),
      );
    });

    it("allows a caregiver to atomically consume a valid code and create one link", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "pairingCodes", "482915"),
          validCodeDocument(),
        ),
      );
      const database = caregiverDatabase();
      const batch = writeBatch(database);

      batch.set(
        doc(
          database,
          "patientCaregiverLinks",
          `${patientUid}_${caregiverUid}`,
        ),
        {
          patientUid,
          caregiverUid,
          caregiverDisplayName: "مقدم الرعاية",
          pairingCode: "482915",
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );
      batch.update(doc(database, "pairingCodes", "482915"), {
        used: true,
        usedAt: serverTimestamp(),
        usedBy: caregiverUid,
      });

      await assertSucceeds(batch.commit());
      await assertSucceeds(
        getDoc(
          doc(
            database,
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
        ),
      );
      await assertSucceeds(
        getDoc(doc(database, "patients", patientUid)),
      );
      await assertSucceeds(
        getDocs(
          query(
            collection(database, "patientCaregiverLinks"),
            where("caregiverUid", "==", caregiverUid),
            where("active", "==", true),
          ),
        ),
      );
      await assertSucceeds(
        getDocs(
          query(
            collection(
              patientDatabase(),
              "patientCaregiverLinks",
            ),
            where("patientUid", "==", patientUid),
            where("active", "==", true),
          ),
        ),
      );
    });

    it("allows first-time pairing lookup without reading the missing link document", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "pairingCodes", "333333"),
          validCodeDocument(),
        ),
      );
      const database = caregiverDatabase();

      await assertFails(
        getDoc(
          doc(
            database,
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
        ),
      );
      await assertSucceeds(
        getDocs(
          query(
            collection(database, "patientCaregiverLinks"),
            where("caregiverUid", "==", caregiverUid),
            where("patientUid", "==", patientUid),
            where("active", "==", true),
          ),
        ),
      );
    });

    it("allows an existing active link to consume a new code without editing the link", async () => {
      await environment.withSecurityRulesDisabled(async (context) => {
        const database = context.firestore();

        await setDoc(
          doc(
            database,
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
          {
            patientUid,
            caregiverUid,
            caregiverDisplayName: "مقدم الرعاية",
            pairingCode: "111111",
            active: true,
            createdAt: Timestamp.fromMillis(1),
            updatedAt: Timestamp.fromMillis(1),
          },
        );
      });
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "pairingCodes", "444444"),
          validCodeDocument(),
        ),
      );
      const database = caregiverDatabase();

      await assertSucceeds(
        getDocs(
          query(
            collection(database, "patientCaregiverLinks"),
            where("caregiverUid", "==", caregiverUid),
            where("patientUid", "==", patientUid),
            where("active", "==", true),
          ),
        ),
      );
      await assertSucceeds(
        setDoc(
          doc(database, "pairingCodes", "444444"),
          {
            used: true,
            usedAt: serverTimestamp(),
            usedBy: caregiverUid,
          },
          { merge: true },
        ),
      );
    });

    it("denies an unrelated caregiver from reading an existing relationship", async () => {
      await environment.withSecurityRulesDisabled(async (context) => {
        await setDoc(
          doc(
            context.firestore(),
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
          {
            patientUid,
            caregiverUid,
            caregiverDisplayName: "مقدم الرعاية",
            pairingCode: "111111",
            active: true,
            createdAt: Timestamp.fromMillis(1),
            updatedAt: Timestamp.fromMillis(1),
          },
        );
      });

      await assertFails(
        getDoc(
          doc(
            caregiverDatabase(unrelatedCaregiverUid),
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
        ),
      );
    });

    it("denies caregiver code enumeration and a non-atomic claim", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "pairingCodes", "482915"),
          validCodeDocument(),
        ),
      );
      const database = caregiverDatabase();

      await assertSucceeds(
        getDoc(doc(database, "pairingCodes", "482915")),
      );
      await assertFails(getDocs(collection(database, "pairingCodes")));
      await assertFails(
        setDoc(
          doc(
            database,
            "patientCaregiverLinks",
            `${patientUid}_${caregiverUid}`,
          ),
          {
            patientUid,
            caregiverUid,
            caregiverDisplayName: "مقدم الرعاية",
            pairingCode: "482915",
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        ),
      );
    });

    it("rejects a spoofed caregiver name in the relationship", async () => {
      await assertSucceeds(
        setDoc(
          doc(patientDatabase(), "pairingCodes", "654321"),
          validCodeDocument(),
        ),
      );
      const database = caregiverDatabase();
      const batch = writeBatch(database);

      batch.set(
        doc(
          database,
          "patientCaregiverLinks",
          `${patientUid}_${caregiverUid}`,
        ),
        {
          patientUid,
          caregiverUid,
          caregiverDisplayName: "اسم مزيف",
          pairingCode: "654321",
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );
      batch.update(doc(database, "pairingCodes", "654321"), {
        used: true,
        usedAt: serverTimestamp(),
        usedBy: caregiverUid,
      });

      await assertFails(batch.commit());
    });

    it("denies expired codes and prevents a second caregiver from reusing a code", async () => {
      await environment.withSecurityRulesDisabled(async (context) => {
        await setDoc(
          doc(context.firestore(), "pairingCodes", "111111"),
          {
            uid: patientUid,
            createdAt: Timestamp.fromMillis(1),
            expiresAt: Timestamp.fromMillis(2),
            used: false,
          },
        );
      });

      await assertFails(
        getDoc(doc(caregiverDatabase(), "pairingCodes", "111111")),
      );

      await environment.withSecurityRulesDisabled(async (context) => {
        await setDoc(
          doc(context.firestore(), "pairingCodes", "222222"),
          {
            uid: patientUid,
            createdAt: Timestamp.fromMillis(1),
            expiresAt: Timestamp.fromMillis(Date.now() + 10 * 60 * 1000),
            used: true,
            usedBy: "other-caregiver",
            usedAt: Timestamp.fromMillis(Date.now()),
          },
        );
      });

      await assertFails(
        getDoc(doc(caregiverDatabase(), "pairingCodes", "222222")),
      );
    });
  },
);
