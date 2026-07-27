import Link from "next/link";
import type { Metadata } from "next";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import {
  CollectionState,
  DevelopmentPreviewNotice,
  type CollectionPreview,
} from "@/components/caregiver/collection-state";
import { DashboardMetric } from "@/components/caregiver/dashboard-metric";
import { MaterialIcon } from "@/components/ui/material-icon";
import { careRequests, patients } from "@/data/mock-data";
import { ProfileDisplayName } from "@/features/auth/profile-display-name";

export const metadata: Metadata = {
  title: "الرئيسية",
};

const stateValues = new Set(["loading", "empty", "error", "offline"]);

export default async function CaregiverDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; state?: string }>;
}) {
  const { preview, state: requestedState } = await searchParams;
  const developmentPreview =
    process.env.NODE_ENV === "development" && preview === "development";
  const state = stateValues.has(requestedState ?? "")
    ? (requestedState as CollectionPreview)
    : developmentPreview
      ? undefined
      : "empty";
  const showPreview = developmentPreview && !state;

  return (
    <CaregiverShell active="dashboard" title="الرئيسية">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">
            أهلاً بك، <ProfileDisplayName fallback="فرد من العائلة" />
          </h2>
          <p className="mt-2 text-muted">تابع طلبات أفراد عائلتك بسهولة</p>
        </div>
        <Link
          href="/caregiver/pair"
          className="flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary"
        >
          <MaterialIcon name="person_add" />
          ربط مستخدم جديد
        </Link>
      </header>
      <CollectionState
        state={state}
        emptyTitle="لا توجد طلبات جديدة"
        emptyDescription="ستظهر الطلبات هنا بعد ربط المستخدم."
      />
      {showPreview ? (
        <>
          <DevelopmentPreviewNotice />
          <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            <DashboardMetric
              icon="notifications_active"
              value="٢"
              label="طلبات جديدة"
              description="بانتظار الاطلاع"
            />
            <DashboardMetric
              icon="pending_actions"
              value="١"
              label="قيد المساعدة"
              description="يقوم أحد أفراد العائلة بالمساعدة"
              tone="warning"
            />
            <div className="hidden md:block">
              <DashboardMetric
                icon="task_alt"
                value="١٥"
                label="تمت المساعدة"
                description="تمت مساعدتها اليوم"
                tone="success"
              />
            </div>
          </section>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <section className="soft-card p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">الطلبات الحديثة</h2>
                <Link
                  href="/caregiver/requests?preview=development"
                  className="font-bold text-primary"
                >
                  عرض الكل
                </Link>
              </div>
              <div className="grid gap-4">
                {careRequests.slice(0, 2).map((request) => (
                  <CaregiverRequestCard
                    key={request.id}
                    request={request}
                    compact
                    developmentPreview
                  />
                ))}
              </div>
            </section>
            <section className="soft-card p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-2xl font-bold">الأشخاص المتصلون</h2>
                <Link
                  href="/caregiver/patients?preview=development"
                  className="font-bold text-primary"
                >
                  عرض الكل
                </Link>
              </div>
              <div className="grid gap-3">
                {patients.slice(0, 2).map((patient) => (
                  <Link
                    key={patient.id}
                    href={`/caregiver/patients/${patient.id}?preview=development`}
                    className="flex min-h-16 items-center gap-3 rounded-xl bg-surface-low p-3 hover:bg-surface-container"
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-primary-fixed font-bold text-primary">
                      {patient.name.charAt(0)}
                    </span>
                    <span>
                      <strong className="block">{patient.name}</strong>
                      <small className="text-success">متصل</small>
                    </span>
                    <MaterialIcon name="chevron_left" className="mr-auto" />
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </CaregiverShell>
  );
}
