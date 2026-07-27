"use client";

import type { User } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { z } from "zod";
import { getFirebaseClientFirestore } from "@/lib/firebase/client";
import type { UserProfile } from "@/features/auth/profile-types";

const userProfileSchema = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("patient"),
    displayName: z.string().min(1),
  }),
  z.object({
    role: z.literal("caregiver"),
    displayName: z.string().min(1),
    email: z.string().email(),
  }),
]);

export async function getUserProfile(
  uid: string,
): Promise<UserProfile | null> {
  const database = getFirebaseClientFirestore();
  const snapshot = await getDoc(doc(database, "users", uid));

  if (!snapshot.exists()) {
    return null;
  }

  const parsed = userProfileSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : null;
}

export async function createPatientProfile(
  uid: string,
  displayName: string,
): Promise<void> {
  const database = getFirebaseClientFirestore();
  const batch = writeBatch(database);
  const timestamps = {
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(doc(database, "users", uid), {
    role: "patient",
    displayName,
    ...timestamps,
  });
  batch.set(doc(database, "patients", uid), {
    authUid: uid,
    displayName,
    active: true,
    ...timestamps,
  });

  await batch.commit();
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
