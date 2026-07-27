import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const rules = readFileSync(
  resolve(process.cwd(), "firestore.rules"),
  "utf8",
);

describe("Firestore patient profile rules", () => {
  it("keeps role, ownership, and createdAt immutable on updates", () => {
    expect(rules).toContain(
      "request.resource.data.role == resource.data.role",
    );
    expect(rules).toContain(
      "request.resource.data.authUid == resource.data.authUid",
    );
    expect(rules).toContain(
      "request.resource.data.createdAt == resource.data.createdAt",
    );
  });

  it("allows patient updates only for displayName and updatedAt", () => {
    const patientRules = rules.match(
      /match \/patients\/\{uid\} \{([\s\S]*?)match \/caregivers/,
    )?.[1];

    expect(patientRules).toContain(
      ".hasOnly(['displayName', 'updatedAt'])",
    );
    expect(patientRules).not.toContain(
      ".hasOnly(['displayName', 'active', 'updatedAt'])",
    );
  });

  it("requires authenticated ownership and denies unspecified access", () => {
    expect(rules).toContain(
      "request.auth != null && request.auth.uid == uid",
    );
    expect(rules).toContain("allow read, write: if false;");
  });
});
