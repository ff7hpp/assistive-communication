import "server-only";
import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getFirebaseAdminEnvironment } from "@/lib/env/firebase-admin-env";

const SERVER_APP_NAME = "wesal-server";

let adminApp: App | undefined;
let adminAuth: Auth | undefined;
let adminFirestore: Firestore | undefined;

function getFirebaseAdminApp(): App {
  if (adminApp) {
    return adminApp;
  }

  const existingApp = getApps().find((app) => app.name === SERVER_APP_NAME);
  if (existingApp) {
    adminApp = getApp(SERVER_APP_NAME);
    return adminApp;
  }

  const environment = getFirebaseAdminEnvironment();
  adminApp = initializeApp(
    {
      credential: cert({
        projectId: environment.projectId,
        clientEmail: environment.clientEmail,
        privateKey: environment.privateKey,
      }),
    },
    SERVER_APP_NAME,
  );

  return adminApp;
}

export function getFirebaseAdminAuth(): Auth {
  adminAuth ??= getAuth(getFirebaseAdminApp());
  return adminAuth;
}

export function getFirebaseAdminFirestore(): Firestore {
  adminFirestore ??= getFirestore(getFirebaseAdminApp());
  return adminFirestore;
}
