"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import { CaregiverShell } from "@/components/caregiver/caregiver-shell";
import { DashboardMetric } from "@/components/caregiver/dashboard-metric";
import { RequestList } from "@/components/caregiver/request-list";
import { LinkedPatientsList } from "@/components/shared/linked-family-lists";
import { MaterialIcon } from "@/components/ui/material-icon";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/ui/feedback-states";
import { useAuth } from "@/features/auth/auth-provider";
import { getSafeFirebaseErrorCode } from "@/features/auth/firebase-errors";
import { subscribeToCaregiverRequests } from "@/lib/requests/request-service";
import type { CareRequest } from "@/types";

type LiveRequestState = "loading" | "ready" | "empty" | "permission" | "connection";

function useLiveCaregiverRequests() {
  const { user, profile, loading } = useAuth();
  const userUid = user?.uid;
  const [requests, setRequests] = useState<CareRequest[]>([]);
  const [state, setState] = useState<LiveRequestState>("loading");

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!userUid || profile?.role !== "caregiver") {
      return;
    }

    return subscribeToCaregiverRequests(
      userUid,
      (nextRequests) => {
        setRequests(nextRequests);
        setState(nextRequests.length ? "ready" : "empty");
      },
      (error) => {
        setRequests([]);
        setState(
          getSafeFirebaseErrorCode(error) === "permission-denied"
            ? "permission"
            : "connection",
        );
      },
    );
  }, [loading, profile?.role, userUid]);

  const unauthorized = !loading && (!userUid || profile?.role !== "caregiver");
  return {
    requests: unauthorized ? [] : requests,
    state: loading ? "loading" : unauthorized ? "permission" : state,
  };
}

function RequestStateView({ state }: { state: LiveRequestState }) {
  if (state === "loading") {
    return <LoadingSkeleton label="جارٍ تحميل الطلبات" />;
  }

  if (state === "permission") {
    return (
      <ErrorState
        title="ليست لديك صلاحية لعرض الطلبات"
        description="تأكد من تسجيل الدخول بحساب مقدم رعاية مرتبط."
        actionHref="/caregiver/dashboard"
        actionLabel="العودة للرئيسية"
      />
    );
  }

  if (state === "connection") {
    return (
      <ErrorState
        title="تعذر الاتصال بالطلبات"
        description="تحقق من الاتصال ثم حاول فتح الصفحة مرة أخرى."
        actionHref="/caregiver/dashboard"
        actionLabel="العودة للرئيسية"
      />
    );
  }

  return (
    <EmptyState
      title="لا توجد طلبات جديدة"
      description="ستظهر الطلبات هنا بعد أن يرسل المستخدم طلباً جديداً."
    />
  );
}

export function LiveCaregiverDashboard() {
  const { requests, state } = useLiveCaregiverRequests();
  const metrics = useMemo(
    () => ({
      total: requests.length,
      newCount: requests.filter((request) => request.status === "new").length,
      acknowledgedCount: requests.filter(
        (request) => request.status === "acknowledged",
      ).length,
      completedCount: requests.filter(
        (request) => request.status === "completed",
      ).length,
    }),
    [requests],
  );

  return (
    <CaregiverShell active="dashboard" title="الرئيسية">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">أهلاً بك</h2>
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

      <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
        <DashboardMetric
          icon="notifications_active"
          value={metrics.newCount.toLocaleString("ar-EG")}
          label="طلبات جديدة"
          description={metrics.total ? "تحديث مباشر" : "لا توجد طلبات حالياً"}
        />
        <DashboardMetric
          icon="pending_actions"
          value={metrics.acknowledgedCount.toLocaleString("ar-EG")}
          label="قيد المساعدة"
          description="يقوم أحد أفراد العائلة بالمساعدة"
          tone="warning"
        />
        <div className="hidden md:block">
          <DashboardMetric
            icon="task_alt"
            value={metrics.completedCount.toLocaleString("ar-EG")}
            label="تمت المساعدة"
            description="طلبات مكتملة"
            tone="success"
          />
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="soft-card p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">آخر الطلبات</h2>
            <Link href="/caregiver/requests" className="font-bold text-primary">
              عرض الكل
            </Link>
          </div>
          {state === "ready" ? (
            <div className="grid gap-4">
              {requests.slice(0, 3).map((request) => (
                <CaregiverRequestCard key={request.id} request={request} compact />
              ))}
            </div>
          ) : (
            <RequestStateView state={state} />
          )}
        </section>
        <section className="soft-card p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">الأشخاص المرتبطون</h2>
            <Link href="/caregiver/patients" className="font-bold text-primary">
              عرض الكل
            </Link>
          </div>
          <LinkedPatientsList />
        </section>
      </div>
    </CaregiverShell>
  );
}

export function LiveCaregiverRequestsPage() {
  const { requests, state } = useLiveCaregiverRequests();

  return (
    <CaregiverShell active="requests" title="الطلبات">
      <header>
        <h2 className="text-3xl font-bold">الطلبات</h2>
      </header>
      <div className="mt-5">
        {state === "ready" ? <RequestList requests={requests} /> : <RequestStateView state={state} />}
      </div>
    </CaregiverShell>
  );
}
