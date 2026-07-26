import Link from "next/link";
import type { Metadata } from "next";
import { PairingForm } from "@/components/caregiver/pairing-form";
import { AppHeader } from "@/components/shared/app-header";
import { MaterialIcon } from "@/components/ui/material-icon";

export const metadata: Metadata = {
  title: "إقران الجهاز",
};

function PairingSuccess() {
  return (
    <main className="page-shell flex items-center justify-center">
      <section className="soft-card flex w-full max-w-md flex-col items-center gap-7 p-8 text-center">
        <span className="grid size-28 place-items-center rounded-full bg-success-container text-success">
          <MaterialIcon name="check_circle" className="text-7xl" />
        </span>
        <div>
          <h2 className="text-3xl font-bold text-primary">
            تم ربط المستخدم بنجاح
          </h2>
          <p className="mt-3 text-lg leading-8 text-muted">
            تم إضافة المريض <strong className="text-foreground">أحمد</strong> إلى
            قائمة الرعاية الخاصة بك.
          </p>
        </div>
        <div className="grid w-full gap-3">
          <Link
            href="/caregiver/patients/ahmed"
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary"
          >
            <MaterialIcon name="visibility" />
            عرض المستخدم
          </Link>
          <Link
            href="/caregiver/dashboard"
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-surface-container px-6 font-bold text-primary"
          >
            <MaterialIcon name="home" />
            العودة للرئيسية
          </Link>
        </div>
      </section>
    </main>
  );
}

export default async function PairPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;

  return (
    <>
      <AppHeader title="ربط المستخدم" backHref="/caregiver/dashboard" />
      {state === "success" ? (
        <PairingSuccess />
      ) : (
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
            </div>
            <PairingForm />
            <Link
              href="/caregiver/dashboard"
              className="flex min-h-12 items-center justify-center font-bold text-primary"
            >
              إلغاء
            </Link>
          </section>
        </main>
      )}
    </>
  );
}
