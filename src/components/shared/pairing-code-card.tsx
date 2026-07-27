import { MaterialIcon } from "@/components/ui/material-icon";

export function PairingCodeCard({ code = "482915" }: { code?: string }) {
  return (
    <section className="soft-card flex w-full max-w-2xl flex-col items-center gap-8 p-8 text-center md:p-12">
      <span className="grid size-20 place-items-center rounded-full bg-primary-fixed text-primary">
        <MaterialIcon name="devices_other" className="text-4xl" />
      </span>
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">رمز الربط</h1>
        <p className="mt-2 text-lg text-muted">
          رمز تجريبي للمعاينة فقط؛ الربط الفعلي غير متاح حالياً
        </p>
      </div>
      <div className="flex gap-2" dir="ltr" aria-label={`رمز الربط ${code}`}>
        {code.split("").map((digit, index) => (
          <span
            key={`${digit}-${index}`}
            className="grid size-12 place-items-center rounded-xl border border-outline-variant bg-surface-container text-2xl font-bold text-primary md:size-16 md:text-3xl"
          >
            {digit}
          </span>
        ))}
      </div>
      <p className="flex items-center gap-2 rounded-xl bg-surface-low px-4 py-3 text-muted">
        <MaterialIcon name="timer" />
        ميزة الربط ستتوفر في مرحلة لاحقة
      </p>
    </section>
  );
}
