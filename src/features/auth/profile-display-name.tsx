"use client";

import { useAuth } from "@/features/auth/auth-provider";

export function ProfileDisplayName({ fallback }: { fallback: string }) {
  const { profile } = useAuth();

  return <>{profile?.displayName ?? fallback}</>;
}
