import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  cert,
  deleteApp,
  initializeApp,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const repositoryRoot = process.cwd();
const modeArgument = process.argv.find((argument) =>
  argument.startsWith("--mode="),
);
const mode = modeArgument?.split("=", 2)[1] ?? "local";
const skipCommands = process.argv.includes("--skip-commands");
const productionOrigin =
  "https://assistive-communication-five.vercel.app";
const requiredEnvironment = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "NEXT_PUBLIC_ONESIGNAL_APP_ID",
  "ONESIGNAL_APP_API_KEY",
  "APP_BASE_URL",
];
const failures = [];

if (mode !== "local" && mode !== "production") {
  console.error("FAIL mode: use local or production");
  process.exit(1);
}

function result(name, passed, evidence = "") {
  const suffix = evidence ? ` - ${evidence}` : "";
  console.log(`${passed ? "PASS" : "FAIL"} ${name}${suffix}`);
  if (!passed) failures.push(name);
}

function parseEnvironmentFile(filePath) {
  try {
    const parsed = {};
    for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
      const match = rawLine.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) continue;
      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      parsed[match[1]] = value;
    }
    return parsed;
  } catch {
    return {};
  }
}

function loadEnvironment() {
  const nodeEnvironment = mode === "production" ? "production" : "development";
  const files = [
    ".env",
    `.env.${nodeEnvironment}`,
    ".env.local",
    `.env.${nodeEnvironment}.local`,
  ];
  const loaded = Object.assign(
    {},
    ...files.map((file) =>
      parseEnvironmentFile(path.join(repositoryRoot, file)),
    ),
  );
  return { ...loaded, ...process.env };
}

function run(command, args, name) {
  const useNpmCli =
    process.platform === "win32" &&
    command === "npm" &&
    Boolean(process.env.npm_execpath);
  const executable = useNpmCli ? process.execPath : command;
  const commandArguments = useNpmCli
    ? [process.env.npm_execpath, ...args]
    : args;
  const child = spawnSync(executable, commandArguments, {
    cwd: repositoryRoot,
    stdio: "inherit",
  });
  const evidence = child.error
    ? child.error.code ?? child.error.name
    : `exit ${child.status ?? "unknown"}`;
  result(name, child.status === 0, evidence);
}

function git(args) {
  return spawnSync("git", args, {
    cwd: repositoryRoot,
    encoding: "utf8",
  });
}

function trackedFiles() {
  const response = git(["ls-files", "-z"]);
  if (response.status !== 0) return [];
  return response.stdout.split("\0").filter(Boolean);
}

async function verifyEnvironment(environment) {
  for (const name of requiredEnvironment) {
    result(`environment ${name}`, Boolean(environment[name]?.trim()));
  }

  const projectId = environment.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = environment.NEXT_PUBLIC_FIREBASE_APP_ID ?? "";
  const senderId = environment.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appIdMatch = appId.match(/^1:(\d+):web:[0-9a-f]+$/i);
  result(
    "Firebase project IDs match",
    Boolean(projectId && projectId === environment.FIREBASE_PROJECT_ID),
  );
  result("Firebase App ID format", Boolean(appIdMatch));
  result(
    "Firebase sender matches App ID",
    Boolean(appIdMatch && appIdMatch[1] === senderId),
  );
  result(
    "Firebase auth domain",
    environment.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ===
      `${projectId}.firebaseapp.com`,
  );
  result(
    "Firebase storage bucket",
    [
      `${projectId}.appspot.com`,
      `${projectId}.firebasestorage.app`,
    ].includes(environment.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
  );
  const privateKey = (environment.FIREBASE_PRIVATE_KEY ?? "").replace(
    /\\n/g,
    "\n",
  );
  result(
    "Firebase private key structure",
    privateKey.includes("-----BEGIN PRIVATE KEY-----") &&
      privateKey.includes("-----END PRIVATE KEY-----") &&
      privateKey.includes("\n"),
  );
  result(
    "OneSignal App ID format",
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      environment.NEXT_PUBLIC_ONESIGNAL_APP_ID ?? "",
    ),
  );
  result(
    "legacy OneSignal key absent",
    !environment.ONESIGNAL_REST_API_KEY,
  );
  result(
    "legacy public app URL absent",
    !environment.NEXT_PUBLIC_APP_URL,
  );

  let configuredOrigin = "";
  try {
    configuredOrigin = new URL(environment.APP_BASE_URL).origin;
  } catch {
    configuredOrigin = "";
  }
  const expectedOrigin =
    mode === "production" ? productionOrigin : "http://localhost:3000";
  result("APP_BASE_URL", configuredOrigin === expectedOrigin);
}

function verifyRepositorySafety() {
  const ignore = git(["check-ignore", "-q", ".env.local"]);
  result(".env.local ignored", ignore.status === 0);
  const tracked = git(["ls-files", "--error-unmatch", ".env.local"]);
  result(".env.local untracked", tracked.status !== 0);

  const secretPatterns = [
    /-----BEGIN PRIVATE KEY-----/,
    /os_v2_app_[A-Za-z0-9]{20,}/,
    /AIza[0-9A-Za-z_-]{30,}/,
  ];
  const secretFiles = trackedFiles().filter((file) => {
    try {
      const source = readFileSync(path.join(repositoryRoot, file), "utf8");
      return secretPatterns.some((pattern) => pattern.test(source));
    } catch {
      return false;
    }
  });
  result(
    "tracked secret scan",
    secretFiles.length === 0,
    secretFiles.length === 0
      ? "no credential patterns"
      : `review ${secretFiles.join(", ")}`,
  );

  const workerPath = path.join(
    repositoryRoot,
    "public",
    "push",
    "onesignal",
    "OneSignalSDKWorker.js",
  );
  let worker = "";
  try {
    worker = readFileSync(workerPath, "utf8");
  } catch {
    worker = "";
  }
  result("OneSignal worker exists", Boolean(worker));
  result("OneSignal worker is JavaScript", Boolean(worker) && !/<html/i.test(worker));
  result(
    "OneSignal worker imports v16 SDK",
    worker.includes(
      'importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js")',
    ),
  );

  const clientPath = path.join(
    repositoryRoot,
    "src",
    "features",
    "notifications",
    "onesignal-client.ts",
  );
  const client = readFileSync(clientPath, "utf8");
  result(
    "worker path matches client",
    client.includes('"push/onesignal/OneSignalSDKWorker.js"') &&
      client.includes('"/push/onesignal/"'),
  );
}

async function verifyFirebase(environment) {
  const name = `wesal-system-verification-${Date.now()}`;
  let app;
  try {
    app = initializeApp(
      {
        credential: cert({
          projectId: environment.FIREBASE_PROJECT_ID,
          clientEmail: environment.FIREBASE_CLIENT_EMAIL,
          privateKey: environment.FIREBASE_PRIVATE_KEY.replace(
            /\\n/g,
            "\n",
          ),
        }),
      },
      name,
    );
    const accessToken = await app.options.credential.getAccessToken();
    result(
      "Firebase Admin access token",
      Boolean(accessToken?.access_token),
    );
    const users = await getAuth(app).listUsers(1);
    result("Firebase Auth read", Array.isArray(users.users));
    const collections = await getFirestore(app).listCollections();
    result("Firestore read", Array.isArray(collections));
  } catch (error) {
    const code =
      error &&
      typeof error === "object" &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : "unknown";
    result("Firebase live checks", false, code);
  } finally {
    if (app) await deleteApp(app).catch(() => undefined);
  }
}

async function verifyOneSignal(environment) {
  try {
    const appId = encodeURIComponent(
      environment.NEXT_PUBLIC_ONESIGNAL_APP_ID,
    );
    const authenticationProbe = await fetch(
      `https://api.onesignal.com/apps/${appId}/subscriptions/00000000-0000-4000-8000-000000000000/user/identity`,
      {
        headers: {
          Authorization: `Key ${environment.ONESIGNAL_APP_API_KEY}`,
        },
        signal: AbortSignal.timeout(10_000),
      },
    );
    result(
      "OneSignal API authentication",
      authenticationProbe.status === 404,
      `HTTP ${authenticationProbe.status}`,
    );

    const configurationResponse = await fetch(
      `https://api.onesignal.com/sync/${appId}/web`,
      { signal: AbortSignal.timeout(10_000) },
    );
    const body = await configurationResponse.json().catch(() => null);
    if (
      !configurationResponse.ok ||
      !body ||
      typeof body !== "object"
    ) {
      result(
        "OneSignal Web Push configured",
        false,
        `HTTP ${configurationResponse.status}`,
      );
      return;
    }

    const expectedOrigin =
      mode === "production"
        ? productionOrigin
        : new URL(environment.APP_BASE_URL).origin;
    const configuration =
      "config" in body &&
      body.config &&
      typeof body.config === "object"
        ? body.config
        : null;
    const configuredOrigin =
      configuration &&
      "origin" in configuration &&
      typeof configuration.origin === "string"
        ? configuration.origin
        : "";
    result(
      "OneSignal Web Push configured",
      "app_id" in body &&
        body.app_id === environment.NEXT_PUBLIC_ONESIGNAL_APP_ID &&
        Boolean(configuredOrigin),
    );
    result(
      "OneSignal origin matches environment",
      configuredOrigin === expectedOrigin,
    );
  } catch (error) {
    result(
      "OneSignal live checks",
      false,
      error instanceof Error ? error.name : "unknown",
    );
  }
}

async function waitForServer(origin, child) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (child.exitCode !== null) return false;
    try {
      const response = await fetch(origin, {
        signal: AbortSignal.timeout(1_000),
      });
      if (response.ok) return true;
    } catch {
      // Server may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

async function verifyRoutes() {
  const port = 3100;
  const origin = `http://127.0.0.1:${port}`;
  const nextBinary = path.join(
    repositoryRoot,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );
  const child = spawn(
    process.execPath,
    [nextBinary, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: repositoryRoot,
      stdio: "ignore",
    },
  );

  try {
    const started = await waitForServer(origin, child);
    result("production server starts", started);
    if (!started) return;

    const checks = [
      ["/", 200, "root route"],
      ["/caregiver/notifications", 200, "notification route"],
      [
        "/push/onesignal/OneSignalSDKWorker.js",
        200,
        "OneSignal worker route",
      ],
    ];
    for (const [route, expectedStatus, name] of checks) {
      const response = await fetch(`${origin}${route}`, {
        redirect: "manual",
      });
      result(name, response.status === expectedStatus, `HTTP ${response.status}`);
      if (route.endsWith(".js")) {
        result(
          "worker content type",
          response.headers.get("content-type")?.includes("javascript") === true,
        );
        result("worker is not HTML", !/<html/i.test(await response.text()));
      }
    }

    const unauthorizedTest = await fetch(
      `${origin}/api/notifications/test`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      },
    );
    result(
      "test API rejects unauthenticated request",
      unauthorizedTest.status === 401,
      `HTTP ${unauthorizedTest.status}`,
    );

    const unauthorizedDelivery = await fetch(
      `${origin}/api/notifications/request-created`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      },
    );
    result(
      "request API rejects unauthenticated request",
      unauthorizedDelivery.status === 401,
      `HTTP ${unauthorizedDelivery.status}`,
    );
  } finally {
    child.kill();
  }
}

const environment = loadEnvironment();
await verifyEnvironment(environment);
verifyRepositorySafety();
await verifyFirebase(environment);
await verifyOneSignal(environment);

if (!skipCommands) {
  run("npm", ["run", "lint"], "lint");
  run("npm", ["run", "typecheck"], "typecheck");
  run("npm", ["run", "test"], "tests");
  run("npm", ["run", "build"], "build");
  await verifyRoutes();
}

console.log(
  failures.length === 0
    ? "SYSTEM VERIFICATION PASSED"
    : `SYSTEM VERIFICATION FAILED (${failures.length})`,
);
process.exitCode = failures.length === 0 ? 0 : 1;
