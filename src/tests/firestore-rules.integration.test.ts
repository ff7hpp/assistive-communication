import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const projectId = "demo-wesal";
const uid = "anonymous-patient";
const displayName = "أحمد عبد الله";

let environment: RulesTestEnvironment;

function patientContext() {
  return environment.authenticatedContext(uid, {
    firebase: { sign_in_provider: "anonymous" },
  });
}

async function seedPatientDocuments(options?: {
  user?: boolean;
  patient?: boolean;
}) {
  await environment.withSecurityRulesDisabled(async (context) => {
    const database = context.firestore();
    const includeUser = options?.user ?? true;
    const includePatient = options?.patient ?? true;

    if (includeUser) {
      await setDoc(doc(database, "users", uid), {
        role: "patient",
        displayName,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
    }

    if (includePatient) {
      await setDoc(doc(database, "patients", uid), {
        authUid: uid,
        displayName,
        active: true,
        createdAt: Timestamp.fromMillis(1),
        updatedAt: Timestamp.fromMillis(1),
      });
    }
  });
}

describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)(
  "deployed Firestore profile contract",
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
    });

    afterAll(async () => {
      await environment?.cleanup();
    });

    it("accepts serverTimestamp fields when an anonymous owner creates both profiles", async () => {
      const database = patientContext().firestore();
      const batch = writeBatch(database);

      batch.set(doc(database, "users", uid), {
        role: "patient",
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(database, "patients", uid), {
        authUid: uid,
        displayName,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await assertSucceeds(batch.commit());
    });

    it("restores a returning anonymous owner and reads both existing profiles", async () => {
      await seedPatientDocuments();
      const restoredDatabase = patientContext().firestore();

      await assertSucceeds(getDoc(doc(restoredDatabase, "users", uid)));
      await assertSucceeds(getDoc(doc(restoredDatabase, "patients", uid)));
    });

    it("allows recovery of only the missing patient profile", async () => {
      await seedPatientDocuments({ patient: false });
      const database = patientContext().firestore();

      await assertSucceeds(
        setDoc(doc(database, "patients", uid), {
          authUid: uid,
          displayName,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      );
    });

    it("allows recovery of only the missing user profile", async () => {
      await seedPatientDocuments({ user: false });
      const database = patientContext().firestore();

      await assertSucceeds(
        setDoc(doc(database, "users", uid), {
          role: "patient",
          displayName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      );
    });

    it("allows only synchronized display-name updates", async () => {
      await seedPatientDocuments();
      const database = patientContext().firestore();
      const batch = writeBatch(database);

      batch.update(doc(database, "users", uid), {
        displayName: "محمد خالد",
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(database, "patients", uid), {
        displayName: "محمد خالد",
        updatedAt: serverTimestamp(),
      });

      await assertSucceeds(batch.commit());
      await assertFails(
        updateDoc(doc(database, "users", uid), {
          role: "caregiver",
          updatedAt: serverTimestamp(),
        }),
      );
      await assertFails(
        updateDoc(doc(database, "patients", uid), {
          authUid: "another-user",
          updatedAt: serverTimestamp(),
        }),
      );
    });

    it("denies public reads and client-selected creation timestamps", async () => {
      await seedPatientDocuments();
      const publicDatabase = environment.unauthenticatedContext().firestore();

      await assertFails(getDoc(doc(publicDatabase, "users", uid)));

      const anotherUid = "another-anonymous-patient";
      const database = environment
        .authenticatedContext(anotherUid, {
          firebase: { sign_in_provider: "anonymous" },
        })
        .firestore();

      await assertFails(
        setDoc(doc(database, "users", anotherUid), {
          role: "patient",
          displayName,
          createdAt: Timestamp.fromMillis(1),
          updatedAt: Timestamp.fromMillis(1),
        }),
      );
    });

    it("denies browser access to server-only notification control documents", async () => {
      const database = patientContext().firestore();
      const publicDatabase = environment.unauthenticatedContext().firestore();
      const deliveryReference = doc(
        database,
        "notificationDeliveries",
        "request-1",
      );

      await assertFails(getDoc(deliveryReference));
      await assertFails(
        setDoc(deliveryReference, {
          requestId: "request-1",
          patientUid: uid,
          status: "sent",
        }),
      );
      await assertFails(
        getDoc(
          doc(
            publicDatabase,
            "notificationRateLimits",
            `request-${uid}`,
          ),
        ),
      );
    });
  },
);
