"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConnectionBadge } from "@/components/shared/badges";
import { PatientRequestGrid } from "@/components/patient/patient-request-grid";
import {
  RequestStatusOverlay,
  type PatientRequestState,
} from "@/components/patient/request-status-overlay";
import { MaterialIcon } from "@/components/ui/material-icon";
import { PATIENT_REQUESTS } from "@/constants/patient-requests";
import { useAuth } from "@/features/auth/auth-provider";
import type { PatientRequestDefinition } from "@/types";

interface PatientHomeProps {
  preview?: Exclude<PatientRequestState, "idle">;
}

export function PatientHome({ preview }: PatientHomeProps) {
  const { profile } = useAuth();
  const [online, setOnline] = useState(true);
  const [state, setState] = useState<PatientRequestState>(preview ?? "idle");
  const [selectedRequest, setSelectedRequest] =
    useState<PatientRequestDefinition>(PATIENT_REQUESTS[0]);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
    },
    [],
  );

  useEffect(() => {
    const updateOnlineStatus = () => setOnline(window.navigator.onLine);
    updateOnlineStatus();
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  function send(request: PatientRequestDefinition) {
    timers.current.forEach(window.clearTimeout);
    setSelectedRequest(request);
    setState("sending");

    timers.current = [
      window.setTimeout(() => setState("success"), 700),
      window.setTimeout(() => setState("idle"), 5700),
    ];
  }

  if (state !== "idle") {
    return (
      <RequestStatusOverlay
        state={state}
        request={selectedRequest}
        onRetry={() => send(selectedRequest)}
        onBack={() => setState("idle")}
      />
    );
  }

  return (
    <div className="patient-home">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-outline-variant/60 bg-white px-4 py-3 md:px-10 md:py-4">
        <h1 className="sr-only">طلبات التواصل</h1>
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-fixed text-primary md:size-14">
            <MaterialIcon name="account_circle" className="text-3xl md:text-4xl" />
          </span>
          <p className="truncate text-lg font-bold md:text-2xl">
            مرحباً، {profile?.displayName ?? "المستخدم"}
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <ConnectionBadge status={online ? "online" : "offline"} />
          <Link
            href="/patient/settings"
            aria-label="الإعدادات"
            className="grid size-12 place-items-center rounded-full bg-surface-container text-muted opacity-50 transition hover:opacity-100 md:size-14"
          >
            <MaterialIcon name="settings" className="text-3xl" />
          </Link>
        </div>
      </header>
      <PatientRequestGrid onSelect={send} />
    </div>
  );
}
