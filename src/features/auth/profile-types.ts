export type UserRole = "patient" | "caregiver";

export type UserProfile =
  | {
      role: "patient";
      displayName: string;
    }
  | {
      role: "caregiver";
      displayName: string;
      email: string;
    };
