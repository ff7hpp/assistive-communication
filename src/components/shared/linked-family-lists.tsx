"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import {
  listLinkedCaregivers,
  listLinkedPatients,
  type LinkedCaregiver,
  type LinkedPatient,
} from "@/lib/pairing/pairing-service";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/ui/feedback-states";
import { MaterialIcon } from "@/components/ui/material-icon";

export function LinkedCaregiversList() {
  const { user, profile } = useAuth();
  const [caregivers, setCaregivers] = useState<LinkedCaregiver[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!user || profile?.role !== "patient") return;

    listLinkedCaregivers(user.uid)
      .then((result) => {
        if (active) setCaregivers(result);
      })
      .catch((loadError) => {
        if (active) setError(getFirebaseAuthErrorMessage(loadError));
      });

    return () => {
      active = false;
    };
  }, [profile?.role, user]);

  if (error) {
    return <ErrorState title="تعذر تحميل أفراد العائلة" description={error} />;
  }

  if (caregivers === null) {
    return <LoadingSkeleton label="جارٍ تحميل أفراد العائلة" />;
  }

  if (caregivers.length === 0) {
    return (
      <EmptyState
        title="لم يتم ربط أي شخص بعد"
        description="ستظهر هنا أسماء أفراد العائلة بعد اكتمال الربط."
        actionHref="/patient/pairing"
        actionLabel="إضافة فرد من العائلة"
      />
    );
  }

  return (
    <section className="grid gap-4 md:grid-cols-2">
      {caregivers.map((caregiver) => (
        <article key={caregiver.uid} className="soft-card flex items-center gap-4 p-5">
          <span className="grid size-14 place-items-center rounded-full bg-primary-fixed text-primary">
            <MaterialIcon name="person" className="text-3xl" />
          </span>
          <div>
            <h2 className="text-xl font-bold">{caregiver.displayName}</h2>
            <p className="text-muted">فرد من العائلة</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function LinkedPatientsList() {
  const { user, profile } = useAuth();
  const [patients, setPatients] = useState<LinkedPatient[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!user || profile?.role !== "caregiver") return;

    listLinkedPatients(user.uid)
      .then((result) => {
        if (active) setPatients(result);
      })
      .catch((loadError) => {
        if (active) setError(getFirebaseAuthErrorMessage(loadError));
      });

    return () => {
      active = false;
    };
  }, [profile?.role, user]);

  if (error) {
    return <ErrorState title="تعذر تحميل الأشخاص المرتبطين" description={error} />;
  }

  if (patients === null) {
    return <LoadingSkeleton label="جارٍ تحميل الأشخاص المرتبطين" />;
  }

  if (patients.length === 0) {
    return (
      <EmptyState
        title="لم يتم ربط أي شخص بعد"
        description="سيظهر الأشخاص هنا بعد اكتمال الربط."
        actionHref="/caregiver/pair"
        actionLabel="ربط مستخدم جديد"
      />
    );
  }

  return (
    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {patients.map((patient) => (
        <article key={patient.uid} className="soft-card p-5">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-primary-fixed text-primary">
              <MaterialIcon name="person" className="text-3xl" />
            </span>
            <div>
              <h3 className="text-xl font-bold">{patient.displayName}</h3>
              <p className={patient.active ? "text-success" : "text-muted"}>
                {patient.active ? "نشط" : "غير نشط"}
              </p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
