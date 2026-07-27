"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import {
  AuthErrorScreen,
  AuthLoadingScreen,
} from "@/features/auth/auth-feedback";
import type { UserRole } from "@/features/auth/profile-types";

const roleHome: Record<UserRole, string> = {
  patient: "/patient",
  caregiver: "/caregiver/dashboard",
};

const roleEntry: Record<UserRole, string> = {
  patient: "/patient/setup",
  caregiver: "/caregiver/login",
};

export function RoleGuard({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const { user, profile, loading, error, refreshProfile } = useAuth();

  useEffect(() => {
    if (loading || error) {
      return;
    }

    if (!user || !profile) {
      router.replace(roleEntry[role]);
      return;
    }

    if (profile.role !== role) {
      router.replace(roleHome[profile.role]);
    }
  }, [error, loading, profile, role, router, user]);

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (error) {
    return (
      <AuthErrorScreen
        failure={error}
        onRetry={() => {
          void refreshProfile();
        }}
      />
    );
  }

  if (!user || !profile || profile.role !== role) {
    return <AuthLoadingScreen message="جارٍ تحويلك..." />;
  }

  return children;
}
