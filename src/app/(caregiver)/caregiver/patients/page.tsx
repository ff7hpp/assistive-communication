import Link from "next/link";
import type { Metadata } from "next";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import { LinkedPatientsList } from "@/components/shared/linked-family-lists";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "الأشخاص المرتبطون",
};

export default function CaregiverPatientsPage() {
  return (
    <CaregiverShell active="patients" title="الأشخاص المرتبطون">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">الأشخاص المرتبطون</h2>
          <p className="mt-1 text-muted">تابع حالة الأشخاص المرتبطين بحسابك.</p>
        </div>
        <Link
          href="/caregiver/pair"
          className="flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 font-bold text-on-primary"
        >
          <MaterialIcon name="add" />
          ربط مستخدم جديد
        </Link>
      </header>
      <LinkedPatientsList />
    </CaregiverShell>
  );
}
