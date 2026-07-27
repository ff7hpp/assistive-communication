"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { getFirebaseClientFirestore } from "@/lib/firebase/client";
import { generatePairingCode } from "@/lib/pairing/utils";

const pairingCodeLifetimeMs = 10 * 60 * 1000;

export type ActivePairingCode = {
  code: string;
  expiresAt: Date;
};

export type PairingErrorCode =
  | "invalid-code"
  | "used-code"
  | "expired-code";

export class PairingError extends Error {
  constructor(public readonly code: PairingErrorCode) {
    super(code);
    this.name = "PairingError";
  }
}

type PairingCodeDocument = {
  uid: string;
  used: boolean;
  expiresAt: {
    toDate(): Date;
  };
};

type ExistingActiveLink = {
  patientUid: string;
  caregiverUid: string;
  active: true;
};

export type LinkedCaregiver = {
  uid: string;
  displayName: string;
};

export type LinkedPatient = {
  uid: string;
  displayName: string;
  active: boolean;
};

export async function createPairingCode(
  patientUid: string,
  now = new Date(),
): Promise<ActivePairingCode> {
  const database = getFirebaseClientFirestore();
  const code = generatePairingCode();
  const expiresAt = new Date(now.getTime() + pairingCodeLifetimeMs);
  const oldCodes = await getDocs(
    query(
      collection(database, "pairingCodes"),
      where("uid", "==", patientUid),
      where("used", "==", false),
    ),
  );
  const batch = writeBatch(database);

  for (const oldCode of oldCodes.docs) {
    batch.delete(oldCode.ref);
  }

  batch.set(doc(database, "pairingCodes", code), {
    uid: patientUid,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(expiresAt.getTime()),
    used: false,
  });
  await batch.commit();

  return { code, expiresAt };
}

function isPairingCodeDocument(
  value: Record<string, unknown> | undefined,
): value is PairingCodeDocument {
  const expiresAt = value?.expiresAt;

  return (
    typeof value?.uid === "string" &&
    value.uid.length > 0 &&
    typeof value.used === "boolean" &&
    typeof expiresAt === "object" &&
    expiresAt !== null &&
    "toDate" in expiresAt &&
    typeof expiresAt.toDate === "function"
  );
}

export async function redeemPairingCode(
  caregiverUid: string,
  code: string,
  now = new Date(),
): Promise<{ patientUid: string }> {
  if (!/^\d{6}$/.test(code)) {
    throw new PairingError("invalid-code");
  }

  const database = getFirebaseClientFirestore();
  const codeReference = doc(database, "pairingCodes", code);
  const codeSnapshot = await getDoc(codeReference);
  const initialCodeData = codeSnapshot.data();

  if (!codeSnapshot.exists() || !isPairingCodeDocument(initialCodeData)) {
    throw new PairingError("invalid-code");
  }

  if (initialCodeData.used) {
    throw new PairingError("used-code");
  }

  if (initialCodeData.expiresAt.toDate().getTime() <= now.getTime()) {
    throw new PairingError("expired-code");
  }

  const patientUid = initialCodeData.uid;
  const existingLinks = await getDocs(
    query(
      collection(database, "patientCaregiverLinks"),
      where("caregiverUid", "==", caregiverUid),
      where("patientUid", "==", patientUid),
      where("active", "==", true),
      limit(1),
    ),
  );
  const existingActiveLink = existingLinks.docs
    .map((snapshot) => snapshot.data())
    .find((link): link is ExistingActiveLink =>
      link.patientUid === patientUid &&
      link.caregiverUid === caregiverUid &&
      link.active === true,
    );

  return runTransaction(database, async (transaction) => {
    const transactionCodeSnapshot = await transaction.get(codeReference);
    const codeData = transactionCodeSnapshot.data();

    if (
      !transactionCodeSnapshot.exists() ||
      !isPairingCodeDocument(codeData)
    ) {
      throw new PairingError("invalid-code");
    }

    if (codeData.used) {
      throw new PairingError("used-code");
    }

    if (codeData.expiresAt.toDate().getTime() <= now.getTime()) {
      throw new PairingError("expired-code");
    }

    if (codeData.uid !== patientUid) {
      throw new PairingError("invalid-code");
    }

    const caregiverProfileReference = doc(database, "users", caregiverUid);
    const caregiverProfileSnapshot = await transaction.get(
      caregiverProfileReference,
    );
    const caregiverProfile = caregiverProfileSnapshot.data();

    if (
      !caregiverProfileSnapshot.exists() ||
      caregiverProfile?.role !== "caregiver" ||
      typeof caregiverProfile.displayName !== "string"
    ) {
      throw new PairingError("invalid-code");
    }

    const linkReference = doc(
      database,
      "patientCaregiverLinks",
      `${patientUid}_${caregiverUid}`,
    );

    if (!existingActiveLink) {
      transaction.set(linkReference, {
        patientUid,
        caregiverUid,
        caregiverDisplayName: caregiverProfile.displayName,
        pairingCode: code,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    transaction.update(codeReference, {
      used: true,
      usedAt: serverTimestamp(),
      usedBy: caregiverUid,
    });

    return { patientUid };
  });
}

export async function listLinkedCaregivers(
  patientUid: string,
): Promise<LinkedCaregiver[]> {
  const database = getFirebaseClientFirestore();
  const links = await getDocs(
    query(
      collection(database, "patientCaregiverLinks"),
      where("patientUid", "==", patientUid),
      where("active", "==", true),
    ),
  );

  return links.docs.flatMap((snapshot) => {
    const data = snapshot.data();

    if (
      typeof data.caregiverUid !== "string" ||
      typeof data.caregiverDisplayName !== "string"
    ) {
      return [];
    }

    return [{
      uid: data.caregiverUid,
      displayName: data.caregiverDisplayName,
    }];
  });
}

export async function listLinkedPatients(
  caregiverUid: string,
): Promise<LinkedPatient[]> {
  const database = getFirebaseClientFirestore();
  const links = await getDocs(
    query(
      collection(database, "patientCaregiverLinks"),
      where("caregiverUid", "==", caregiverUid),
      where("active", "==", true),
    ),
  );
  const patients = await Promise.all(
    links.docs.map(async (snapshot) => {
      const link = snapshot.data();

      if (typeof link.patientUid !== "string") {
        return null;
      }

      const patient = await getDoc(
        doc(database, "patients", link.patientUid),
      );
      const data = patient.data();

      if (
        !patient.exists() ||
        data?.authUid !== link.patientUid ||
        typeof data.displayName !== "string" ||
        typeof data.active !== "boolean"
      ) {
        return null;
      }

      return {
        uid: link.patientUid,
        displayName: data.displayName,
        active: data.active,
      };
    }),
  );

  return patients.filter(
    (patient): patient is LinkedPatient => patient !== null,
  );
}
