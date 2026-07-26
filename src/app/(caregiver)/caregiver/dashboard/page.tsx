import Link from "next/link";
import type { Metadata } from "next";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import {
  CollectionState,
  type CollectionPreview,
} from "@/components/caregiver/collection-state";
import { DashboardMetric } from "@/components/caregiver/dashboard-metric";
import { MaterialIcon } from "@/components/ui/material-icon";
import { careRequests, patients } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "لوحة مقدم الرعاية",
};

const stateValues = new Set(["loading", "empty", "error", "offline"]);

export default async function CaregiverDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state: requestedState } = await searchParams;
  const state = stateValues.has(requestedState ?? "")
    ? (requestedState as CollectionPreview)
    : undefined;
  const blockingState =
    state === "loading" || state === "empty" || state === "error";

  return (
    <CaregiverShell active="dashboard" title="لوحة التحكم">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">أهلاً بك، محمد</h2>
          <p className="mt-2 text-muted">إليك نظرة عامة على حالة الرعاية اليوم.</p>
        </div>
        <Link
          href="/caregiver/pair"
          className="flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary"
        >
          <MaterialIcon name="person_add" />
          ربط مستخدم جديد
        </Link>
      </header>
      <CollectionState state={state} emptyTitle="لا توجد تحديثات اليوم" />
      {!blockingState ? (
        <>
          <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            <DashboardMetric
              icon="notifications_active"
              value="٢"
              label="طلبات جديدة"
              description="تحتاج لتدخل فوري"
            />
            <DashboardMetric
              icon="pending_actions"
              value="١"
              label="قيد الاستجابة"
              description="يتم التعامل معها الآن"
              tone="warning"
            />
            <div className="hidden md:block">
              <DashboardMetric
                icon="task_alt"
                value="١٥"
                label="مكتمل"
                description="تم إنجازها اليوم"
                tone="success"
              />
            </div>
          </section>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <section className="soft-card p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">الطلبات الحديثة</h2>
                <Link href="/caregiver/requests" className="font-bold text-primary">
                  عرض الكل
                </Link>
              </div>
              <div className="grid gap-4">
                {careRequests.slice(0, 2).map((request) => (
                  <CaregiverRequestCard
                    key={request.id}
                    request={request}
                    compact
                  />
                ))}
              </div>
            </section>
            <section className="soft-card p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-2xl font-bold">المرضى المتصلون</h2>
                <Link href="/caregiver/patients" className="font-bold text-primary">
                  عرض الكل
                </Link>
              </div>
              <div className="grid gap-3">
                {patients.slice(0, 2).map((patient) => (
                  <Link
                    key={patient.id}
                    href={`/caregiver/patients/${patient.id}`}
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
