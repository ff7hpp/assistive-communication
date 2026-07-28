import "server-only";
import { z } from "zod";

const ONE_SIGNAL_API_URL = "https://api.onesignal.com";
const uuidSchema = z.string().uuid();
const externalIdSchema = z.string().trim().min(1).max(128);

const oneSignalEnvironmentSchema = z.object({
  ONESIGNAL_APP_API_KEY: z.string().trim().min(1),
  NEXT_PUBLIC_ONESIGNAL_APP_ID: z.string().trim().uuid(),
  APP_BASE_URL: z.string().trim().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().trim().optional(),
});

type EnvironmentSource = Record<string, string | undefined>;

export type OneSignalFailureCategory =
  | "authentication"
  | "invalid-request"
  | "network"
  | "no-subscribers"
  | "rate-limit"
  | "upstream";

export class OneSignalServerError extends Error {
  constructor(
    public readonly httpStatus: number,
    public readonly category: OneSignalFailureCategory,
  ) {
    super(category);
    this.name = "OneSignalServerError";
  }
}

type OneSignalEnvironment = {
  appId: string;
  apiKey: string;
  origin: string;
};

type RequestPushInput = {
  requestId: string;
  caregiverUids: string[];
  patientDisplayName: string;
  text: string;
};

type OneSignalSuccess = {
  notificationId: string;
};

function getOneSignalEnvironment(
  environment: EnvironmentSource = process.env,
): OneSignalEnvironment {
  const parsed = oneSignalEnvironmentSchema.safeParse(environment);
  if (!parsed.success) {
    throw new OneSignalServerError(500, "invalid-request");
  }

  const baseUrl =
    parsed.data.APP_BASE_URL ||
    (parsed.data.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${parsed.data.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");

  let origin = "";
  try {
    const url = new URL(baseUrl);
    const localhost =
      url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (
      (url.protocol !== "https:" && !(localhost && url.protocol === "http:")) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error("invalid protocol");
    }
    origin = url.origin;
  } catch {
    throw new OneSignalServerError(500, "invalid-request");
  }

  return {
    appId: parsed.data.NEXT_PUBLIC_ONESIGNAL_APP_ID,
    apiKey: parsed.data.ONESIGNAL_APP_API_KEY,
    origin,
  };
}

function categoryForStatus(status: number): OneSignalFailureCategory {
  if (status === 401 || status === 403) return "authentication";
  if (status === 429) return "rate-limit";
  if (status >= 400 && status < 500) return "invalid-request";
  return "upstream";
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function oneSignalFetch(
  path: string,
  init: RequestInit,
  environment: OneSignalEnvironment,
): Promise<Response> {
  try {
    return await fetch(`${ONE_SIGNAL_API_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Key ${environment.apiKey}`,
        ...init.headers,
      },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new OneSignalServerError(502, "network");
  }
}

async function postMessage(
  body: Record<string, unknown>,
  environment: OneSignalEnvironment,
): Promise<OneSignalSuccess> {
  const response = await oneSignalFetch(
    "/notifications",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    environment,
  );
  const result = await readJson(response);

  if (!response.ok) {
    throw new OneSignalServerError(
      response.status,
      categoryForStatus(response.status),
    );
  }

  const notificationId =
    typeof result === "object" &&
    result !== null &&
    "id" in result &&
    typeof result.id === "string"
      ? result.id
      : "";

  if (!notificationId) {
    throw new OneSignalServerError(502, "no-subscribers");
  }

  return { notificationId };
}

export async function sendRequestPush(
  input: RequestPushInput,
): Promise<OneSignalSuccess> {
  const environment = getOneSignalEnvironment();
  const caregiverUids = z
    .array(externalIdSchema)
    .min(1)
    .max(20)
    .parse(Array.from(new Set(input.caregiverUids)));
  const deepLink = new URL(
    `/caregiver/requests/${encodeURIComponent(input.requestId)}`,
    environment.origin,
  ).toString();
  const title = `طلب جديد من ${input.patientDisplayName}`;

  return postMessage(
    {
      app_id: environment.appId,
      target_channel: "push",
      include_aliases: {
        external_id: caregiverUids,
      },
      headings: {
        ar: title,
        en: title,
      },
      contents: {
        ar: input.text,
        en: input.text,
      },
      url: deepLink,
      data: {
        requestId: input.requestId,
      },
    },
    environment,
  );
}

export async function verifySubscriptionOwner(
  subscriptionId: string,
  caregiverUid: string,
): Promise<boolean> {
  const parsedSubscriptionId = uuidSchema.safeParse(subscriptionId);
  const parsedCaregiverUid = externalIdSchema.safeParse(caregiverUid);
  if (!parsedSubscriptionId.success || !parsedCaregiverUid.success) {
    return false;
  }

  const environment = getOneSignalEnvironment();
  const response = await oneSignalFetch(
    `/apps/${encodeURIComponent(environment.appId)}/subscriptions/${encodeURIComponent(parsedSubscriptionId.data)}/user/identity`,
    { method: "GET" },
    environment,
  );
  const result = await readJson(response);

  if (response.status === 404) {
    return false;
  }
  if (!response.ok) {
    throw new OneSignalServerError(
      response.status,
      categoryForStatus(response.status),
    );
  }

  return Boolean(
    typeof result === "object" &&
      result !== null &&
      "identity" in result &&
      typeof result.identity === "object" &&
      result.identity !== null &&
      "external_id" in result.identity &&
      result.identity.external_id === parsedCaregiverUid.data,
  );
}

export async function sendTestPush(
  subscriptionId: string,
): Promise<OneSignalSuccess> {
  const parsedSubscriptionId = uuidSchema.parse(subscriptionId);
  const environment = getOneSignalEnvironment();
  const title = "تنبيه تجريبي من وصال";
  const body = "التنبيهات مفعّلة على هذا الجهاز.";

  return postMessage(
    {
      app_id: environment.appId,
      target_channel: "push",
      include_subscription_ids: [parsedSubscriptionId],
      headings: {
        ar: title,
        en: title,
      },
      contents: {
        ar: body,
        en: body,
      },
      url: new URL("/caregiver/requests", environment.origin).toString(),
    },
    environment,
  );
}
