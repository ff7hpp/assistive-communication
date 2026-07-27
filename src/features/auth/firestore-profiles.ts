"use client";

import type { User } from "firebase/auth";
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  writeBatch,
  type DocumentSnapshot,
} from "firebase/firestore";
import { z } from "zod";
import { getFirebaseClientFirestore } from "@/lib/firebase/client";
import type { UserProfile } from "@/features/auth/profile-types";

const patientUserProfileSchema = z.object({
  role: z.literal("patient"),
  displayName: z.string().min(2).max(80),
});

const patientDisplayNameSchema = z.string().trim().min(2).max(80);

const caregiverUserProfileSchema = z.object({
  role: z.literal("caregiver"),
  displayName: z.string().min(2).max(80),
  email: z.string().email(),
});

const userProfileSchema = z.discriminatedUnion("role", [
  patientUserProfileSchema,
  caregiverUserProfileSchema,
]);

const patientDocumentSchema = z.object({
  authUid: z.string().min(1),
  displayName: z.string().min(2).max(80),
  active: z.boolean(),
});

type PatientUserProfile = z.infer<typeof patientUserProfileSchema>;
type PatientDocument = z.infer<typeof patientDocumentSchema>;

type PatientProfileDocuments = {
  user: PatientUserProfile | null;
  patient: PatientDocument | null;
};

function invalidProfileError() {
  return { code: "failed-precondition" };
}

function parsePatientDocuments(
  uid: string,
  userSnapshot: Pick<DocumentSnapshot, "data" | "exists">,
  patientSnapshot: Pick<DocumentSnapshot, "data" | "exists">,
): PatientProfileDocuments {
  let user: PatientUserProfile | null = null;
  let patient: PatientDocument | null = null;

  if (userSnapshot.exists()) {
    const parsedUser = patientUserProfileSchema.safeParse(userSnapshot.data());
    if (!parsedUser.success) {
      throw invalidProfileError();
    }
    user = parsedUser.data;
  }

  if (patientSnapshot.exists()) {
    const parsedPatient = patientDocumentSchema.safeParse(
      patientSnapshot.data(),
    );
    if (!parsedPatient.success || parsedPatient.data.authUid !== uid) {
      throw invalidProfileError();
    }
    patient = parsedPatient.data;
  }

  return { user, patient };
}

export async function getPatientProfileDocuments(
  uid: string,
): Promise<PatientProfileDocuments> {
  const database = getFirebaseClientFirestore();
  const [userSnapshot, patientSnapshot] = await Promise.all([
    getDoc(doc(database, "users", uid)),
    getDoc(doc(database, "patients", uid)),
  ]);

  return parsePatientDocuments(uid, userSnapshot, patientSnapshot);
}

export async function ensurePatientProfile(
  uid: string,
  displayName: string,
): Promise<PatientUserProfile> {
  const database = getFirebaseClientFirestore();
  const userReference = doc(database, "users", uid);
  const patientReference = doc(database, "patients", uid);
  const requestedName = patientDisplayNameSchema.parse(displayName);

  return runTransaction(database, async (transaction) => {
    const [userSnapshot, patientSnapshot] = await Promise.all([
      transaction.get(userReference),
      transaction.get(patientReference),
    ]);
    const profiles = parsePatientDocuments(
      uid,
      userSnapshot,
      patientSnapshot,
    );
    const canonicalName =
      profiles.user?.displayName ??
      profiles.patient?.displayName ??
      requestedName;

    if (!profiles.user) {
      transaction.set(userReference, {
        role: "patient",
        displayName: canonicalName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!profiles.patient) {
      transaction.set(patientReference, {
        authUid: uid,
        displayName: canonicalName,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      role: "patient",
      displayName: canonicalName,
    };
  });
}

export async function updatePatientDisplayName(
  uid: string,
  displayName: string,
): Promise<void> {
  const database = getFirebaseClientFirestore();
  const userReference = doc(database, "users", uid);
  const patientReference = doc(database, "patients", uid);
  const nextDisplayName = patientDisplayNameSchema.parse(displayName);

  await runTransaction(database, async (transaction) => {
    const [userSnapshot, patientSnapshot] = await Promise.all([
      transaction.get(userReference),
      transaction.get(patientReference),
    ]);
    const profiles = parsePatientDocuments(
      uid,
      userSnapshot,
      patientSnapshot,
    );

    if (!profiles.user || !profiles.patient) {
      throw invalidProfileError();
    }

    const timestamp = serverTimestamp();
    transaction.update(userReference, {
      displayName: nextDisplayName,
      updatedAt: timestamp,
    });
    transaction.update(patientReference, {
      displayName: nextDisplayName,
      updatedAt: timestamp,
    });
  });
}

export async function getUserProfile(
  uid: string,
  expectedRole?: "patient" | "caregiver",
): Promise<UserProfile | null> {
  if (expectedRole === "patient") {
    const profiles = await getPatientProfileDocuments(uid);
    return profiles.user && profiles.patient ? profiles.user : null;
  }

  const database = getFirebaseClientFirestore();
  const snapshot = await getDoc(doc(database, "users", uid));

  if (!snapshot.exists()) {
    return null;
  }

  const parsed = userProfileSchema.safeParse(snapshot.data());
  if (!parsed.success || (expectedRole && parsed.data.role !== expectedRole)) {
    return null;
  }

  if (parsed.data.role === "patient") {
    const patientSnapshot = await getDoc(doc(database, "patients", uid));
    const profiles = parsePatientDocuments(uid, snapshot, patientSnapshot);
    return profiles.patient ? profiles.user : null;
  }

  return parsed.data;
}

export async function createCaregiverProfile(
  user: User,
  displayName: string,
): Promise<void> {
  if (!user.email) {
    throw new Error("تعذر قراءة البريد الإلكتروني للحساب.");
  }

  const database = getFirebaseClientFirestore();
  const batch = writeBatch(database);
  const timestamps = {
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(doc(database, "users", user.uid), {
    role: "caregiver",
    displayName,
    email: user.email,
    ...timestamps,
  });
  batch.set(doc(database, "caregivers", user.uid), {
    authUid: user.uid,
    displayName,
    email: user.email,
    ...timestamps,
  });

  await batch.commit();
}
