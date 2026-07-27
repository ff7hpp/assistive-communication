import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repositoryRoot = process.cwd();
const sourceRoot = path.join(repositoryRoot, "src");
const serverEnvironmentNames = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
];
const requiredExampleNames = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  ...serverEnvironmentNames,
];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return /\.(ts|tsx)$/.test(entry.name) && !entry.name.includes(".test.")
      ? [entryPath]
      : [];
  });
}

describe("production safety", () => {
  it("keeps server-only Firebase variables out of client modules", () => {
    for (const file of sourceFiles(sourceRoot)) {
      const source = readFileSync(file, "utf8");
      if (!source.startsWith('"use client"')) continue;

      for (const name of serverEnvironmentNames) {
        expect(source).not.toContain(`process.env.${name}`);
      }
    }
  });

  it("has no local or private-network URL in production source logic", () => {
    const forbidden = /(https?:\/\/(?:localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])))/;

    for (const file of sourceFiles(sourceRoot)) {
      expect(readFileSync(file, "utf8")).not.toMatch(forbidden);
    }
  });

  it("does not expose unprotected application Route Handlers", () => {
    const routeHandlers = sourceFiles(sourceRoot).filter((file) =>
      file.endsWith(`${path.sep}route.ts`),
    );

    expect(routeHandlers).toEqual([]);
  });

  it("documents only required production variables with placeholders", () => {
    const example = readFileSync(
      path.join(repositoryRoot, ".env.example"),
      "utf8",
    );
    const entries = example
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
    const names = entries.map((entry) => entry.split("=", 1)[0]);

    expect(names).toEqual(requiredExampleNames);
    expect(entries.every((entry) => entry.includes("=<"))).toBe(true);
  });
});
