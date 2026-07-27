"use client";

import { usePathname } from "next/navigation";
import { RoleGuard } from "@/features/auth/role-guard";

export default function PatientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  if (pathname === "/patient/setup") {
    return children;
  }

  return <RoleGuard role="patient">{children}</RoleGuard>;
}
