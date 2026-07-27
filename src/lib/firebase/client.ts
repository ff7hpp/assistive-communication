"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { z } from "zod";

const firebaseConfigSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  storageBucket: z.string().min(1).optional(),
  messagingSenderId: z.string().min(1),
  appId: z.string().min(1),
});

let firebaseApp: FirebaseApp | undefined;
let firebaseAuth: Auth | undefined;
let firestore: Firestore | undefined;

function readFirebaseConfig() {
  const result = firebaseConfigSchema.safeParse({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });

  if (!result.success) {
    throw new Error("إعداد Firebase العام غير مكتمل.");
  }

  return result.data;
}

export function getFirebaseClientApp(): FirebaseApp {
  firebaseApp ??=
    getApps().length > 0 ? getApp() : initializeApp(readFirebaseConfig());

  return firebaseApp;
}

export function getFirebaseClientAuth(): Auth {
  firebaseAuth ??= getAuth(getFirebaseClientApp());
  return firebaseAuth;
}

export function getFirebaseClientFirestore(): Firestore {
  firestore ??= getFirestore(getFirebaseClientApp());
  return firestore;
}
