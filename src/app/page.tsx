import Link from "next/link";
import { BrandMark } from "@/components/shared/brand-mark";
import { MaterialIcon } from "@/components/ui/material-icon";

export default function WelcomePage() {
  return (
    <main className="page-shell flex items-center justify-center">
      <div className="flex w-full max-w-lg flex-col items-center gap-10 text-center">
        <header className="flex flex-col items-center gap-4">
          <h1 className="sr-only">وصال - اختر دورك</h1>
          <BrandMark />
          <p className="text-lg leading-8 text-muted">
            تواصل بسيط وواضح بين أفراد العائلة.
          </p>
        </header>
        <section className="grid w-full gap-4" aria-label="اختر دورك">
          <Link
            href="/patient/setup"
            className="soft-card group flex min-h-40 flex-col items-center justify-center gap-4 border-2 border-transparent p-7 transition hover:border-primary-fixed-dim active:scale-[0.99]"
          >
            <span className="grid size-16 place-items-center rounded-full bg-primary-fixed text-primary">
              <MaterialIcon name="accessible_forward" className="text-4xl" />
            </span>
            <strong className="text-2xl">أنا المستخدم</strong>
          </Link>
          <Link
            href="/caregiver/login"
            className="soft-card group flex min-h-40 flex-col items-center justify-center gap-4 border-2 border-transparent p-7 transition hover:border-secondary-container active:scale-[0.99]"
          >
            <span className="grid size-16 place-items-center rounded-full bg-warning-container text-secondary">
              <MaterialIcon name="family_restroom" className="text-4xl" />
            </span>
            <strong className="text-2xl">أنا من أفراد العائلة</strong>
          </Link>
        </section>
      </div>
    </main>
  );
}
