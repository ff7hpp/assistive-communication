import Link from "next/link";
import type { Metadata } from "next";
import { PairingForm } from "@/components/caregiver/pairing-form";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "إقران الجهاز",
};

export default function PairPage() {
  return (
    <>
      <AppHeader title="ربط المستخدم" backHref="/caregiver/patients" />
      <main className="page-shell flex items-center justify-center">
        <section className="flex w-full max-w-md flex-col items-center gap-7 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-primary-fixed text-primary">
            <MaterialIcon name="devices_other" className="text-5xl" />
          </span>
          <div>
            <h2 className="text-3xl font-bold">إقران الجهاز</h2>
            <p className="mt-3 text-lg leading-8 text-muted">
              أدخل الرمز المكون من ٦ أرقام الظاهر على جهاز المستخدم
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              الربط الفعلي غير متاح حالياً. يمكنك تجربة إدخال الرمز فقط.
            </p>
          </div>
          <PairingForm />
          <Link
            href="/caregiver/patients"
            className="flex min-h-12 items-center justify-center font-bold text-primary"
          >
            إلغاء
          </Link>
        </section>
      </main>
    </>
  );
}
