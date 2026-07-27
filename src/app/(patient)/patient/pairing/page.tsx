import Link from "next/link";
import type { Metadata } from "next";
import { PairingCodeCard } from "@/components/shared/pairing-code-card";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "رمز الربط",
};

export default function PatientPairingPage() {
  return (
    <main className="page-shell flex items-center justify-center">
      <div className="flex w-full max-w-2xl flex-col items-center gap-6">
        <PairingCodeCard />
        <p className="flex items-center gap-2 rounded-xl bg-surface-container px-5 py-3 text-muted">
          <MaterialIcon name="group" />
          عدد أفراد العائلة المرتبطين: ٢
        </p>
        <div className="grid w-full grid-cols-1 gap-3">
          <Link
            href="/patient/settings"
            className="flex min-h-16 items-center justify-center rounded-xl bg-surface-container px-5 font-bold"
          >
            رجوع
          </Link>
        </div>
      </div>
    </main>
  );
}
