"use client";

import { usePathname } from "next/navigation";
import { RoleGuard } from "@/features/auth/role-guard";

const publicCaregiverPaths = new Set([
  "/caregiver/login",
  "/caregiver/register",
]);

export default function CaregiverLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  if (publicCaregiverPaths.has(pathname)) {
    return children;
  }

  return <RoleGuard role="caregiver">{children}</RoleGuard>;
}
