import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase/admin";

const REQUEST_RATE_WINDOW_MS = 60_000;
const REQUEST_RATE_MAX = 12;
const TEST_RATE_WINDOW_MS = 60_000;

export type DeliveryClaim = "claimed" | "duplicate" | "rate-limited";
export type TestClaim = "claimed" | "rate-limited";

export async function loadRequestDocument(
  requestId: string,
): Promise<Record<string, unknown> | null> {
  const snapshot = await getFirebaseAdminFirestore()
    .collection("requests")
    .doc(requestId)
    .get();

  return snapshot.exists
    ? (snapshot.data() as Record<string, unknown>)
    : null;
}

export async function loadUserDocument(
  uid: string,
): Promise<Record<string, unknown> | null> {
  const snapshot = await getFirebaseAdminFirestore()
    .collection("users")
    .doc(uid)
    .get();

  return snapshot.exists
    ? (snapshot.data() as Record<string, unknown>)
    : null;
}

export async function getVerifiedCaregiverUids(
  patientUid: string,
  caregiverUids: string[],
): Promise<string[]> {
  const uniqueCaregiverUids = Array.from(new Set(caregiverUids)).slice(0, 20);
  if (uniqueCaregiverUids.length === 0) {
    return [];
  }

  const database = getFirebaseAdminFirestore();
  const references = uniqueCaregiverUids.map((caregiverUid) =>
    database
      .collection("patientCaregiverLinks")
      .doc(`${patientUid}_${caregiverUid}`),
  );
  const snapshots = await database.getAll(...references);

  return snapshots.flatMap((snapshot, index) => {
    const data = snapshot.data();
    const caregiverUid = uniqueCaregiverUids[index];
    return snapshot.exists &&
      data?.active === true &&
      data.patientUid === patientUid &&
      data.caregiverUid === caregiverUid
      ? [caregiverUid]
      : [];
  });
}

export async function claimRequestNotification(
  requestId: string,
  patientUid: string,
): Promise<DeliveryClaim> {
  const database = getFirebaseAdminFirestore();
  const deliveryReference = database
    .collection("notificationDeliveries")
    .doc(requestId);
  const rateReference = database
    .collection("notificationRateLimits")
    .doc(`request-${patientUid}`);

  return database.runTransaction(async (transaction) => {
    const [deliverySnapshot, rateSnapshot] = await Promise.all([
      transaction.get(deliveryReference),
      transaction.get(rateReference),
    ]);

    if (deliverySnapshot.exists) {
      return "duplicate";
    }

    const now = Timestamp.now();
    const rate = rateSnapshot.data();
    const previousWindow =
      rate?.windowStartedAt instanceof Timestamp
        ? rate.windowStartedAt.toMillis()
        : 0;
    const sameWindow = now.toMillis() - previousWindow < REQUEST_RATE_WINDOW_MS;
    const count = sameWindow && typeof rate?.count === "number" ? rate.count : 0;

    if (count >= REQUEST_RATE_MAX) {
      return "rate-limited";
    }

    transaction.create(deliveryReference, {
      requestId,
      patientUid,
      status: "sending",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(rateReference, {
      windowStartedAt: sameWindow
        ? rate?.windowStartedAt
        : now,
      count: count + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return "claimed";
  });
}

export async function markRequestNotification(
  requestId: string,
  status: "failed" | "sent",
  details: {
    category?: string;
    notificationId?: string;
  },
): Promise<void> {
  await getFirebaseAdminFirestore()
    .collection("notificationDeliveries")
    .doc(requestId)
    .set(
      {
        status,
        ...(details.category ? { category: details.category } : {}),
        ...(details.notificationId
          ? { oneSignalNotificationId: details.notificationId }
          : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
}

export async function claimTestNotification(uid: string): Promise<TestClaim> {
  const database = getFirebaseAdminFirestore();
  const rateReference = database
    .collection("notificationTestRateLimits")
    .doc(uid);

  return database.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(rateReference);
    const data = snapshot.data();
    const now = Timestamp.now();
    const lastSentAt =
      data?.lastSentAt instanceof Timestamp ? data.lastSentAt.toMillis() : 0;

    if (now.toMillis() - lastSentAt < TEST_RATE_WINDOW_MS) {
      return "rate-limited";
    }

    transaction.set(rateReference, {
      lastSentAt: now,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return "claimed";
  });
}
