"use client";

import { getFirebaseClientAuth } from "@/lib/firebase/client";

class NotificationDeliveryClientError extends Error {
  constructor(public readonly code: string) {
    super(code);
    this.name = "NotificationDeliveryClientError";
  }
}

export async function triggerRequestCreatedNotification(
  requestId: string,
): Promise<void> {
  const currentUser = getFirebaseClientAuth().currentUser;
  if (!currentUser || !currentUser.isAnonymous) {
    throw new NotificationDeliveryClientError("missing-patient-session");
  }

  const idToken = await currentUser.getIdToken();
  const response = await fetch("/api/notifications/request-created", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ requestId }),
    cache: "no-store",
    keepalive: true,
  });

  if (!response.ok) {
    throw new NotificationDeliveryClientError(`http-${response.status}`);
  }
}
