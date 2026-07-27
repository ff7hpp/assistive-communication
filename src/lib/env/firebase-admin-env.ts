import "server-only";
import { z } from "zod";

const firebaseAdminEnvironmentSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().trim().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().trim().email(),
  FIREBASE_PRIVATE_KEY: z.string().min(1),
});

type FirebaseAdminEnvironmentSource = Record<string, string | undefined>;

export type FirebaseAdminEnvironment = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

export function getFirebaseAdminEnvironment(
  environment: FirebaseAdminEnvironmentSource = process.env,
): FirebaseAdminEnvironment {
  const parsed = firebaseAdminEnvironmentSchema.safeParse(environment);

  if (!parsed.success) {
    throw new Error("إعداد خادم Firebase غير مكتمل.");
  }

  return {
    projectId: parsed.data.FIREBASE_PROJECT_ID,
    clientEmail: parsed.data.FIREBASE_CLIENT_EMAIL,
    privateKey: parsed.data.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  };
}
