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
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import {
  createPatientRequest,
  createRequestIdempotencyKey,
  getPatientStatusMessage,
  RequestError,
  subscribeToPatientRequest,
} from "@/lib/requests/request-service";
import type { PatientRequestDefinition } from "@/types";

interface PatientHomeProps {
  preview?: Exclude<PatientRequestState, "idle">;
}

export function PatientHome({ preview }: PatientHomeProps) {
  const { user, profile } = useAuth();
  const [online, setOnline] = useState(true);
  const [state, setState] = useState<PatientRequestState>(preview ?? "idle");
  const [selectedRequest, setSelectedRequest] =
    useState<PatientRequestDefinition>(PATIENT_REQUESTS[0]);
  const [statusMessage, setStatusMessage] = useState("");
  const autoReturnTimer = useRef<number | null>(null);
  const activeRequestId = useRef<string | null>(null);
  const requestUnsubscribe = useRef<(() => void) | null>(null);
  const sending = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    return () => {
      mounted.current = false;
      if (autoReturnTimer.current) {
        window.clearTimeout(autoReturnTimer.current);
      }
      requestUnsubscribe.current?.();
    };
  }, []);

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

  function announceRequest(request: PatientRequestDefinition) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(request.text);
    utterance.lang = "ar";
    window.speechSynthesis.speak(utterance);
  }

  function resetToHome() {
    if (autoReturnTimer.current) {
      window.clearTimeout(autoReturnTimer.current);
      autoReturnTimer.current = null;
    }
    requestUnsubscribe.current?.();
    requestUnsubscribe.current = null;
    activeRequestId.current = null;
    setStatusMessage("");
    setState("idle");
  }

  function stopAutoReturnTimer() {
    if (autoReturnTimer.current) {
      window.clearTimeout(autoReturnTimer.current);
      autoReturnTimer.current = null;
    }
  }

  function startAutoReturnTimer() {
    if (autoReturnTimer.current) {
      window.clearTimeout(autoReturnTimer.current);
    }

    autoReturnTimer.current = window.setTimeout(() => {
      if (mounted.current) {
        resetToHome();
      }
    }, 5000);
  }

  async function send(request: PatientRequestDefinition) {
    if (
      sending.current ||
      !user ||
      profile?.role !== "patient" ||
      !profile.displayName
    ) {
      return;
    }

    if (autoReturnTimer.current) {
      window.clearTimeout(autoReturnTimer.current);
      autoReturnTimer.current = null;
    }

    sending.current = true;
    setSelectedRequest(request);
    setStatusMessage("");
    setState("sending");
    announceRequest(request);

    try {
      const { requestId } = await createPatientRequest({
        patientUid: user.uid,
        patientDisplayName: profile.displayName,
        buttonId: request.id,
        idempotencyKey: createRequestIdempotencyKey(),
      });
      if (!mounted.current) {
        return;
      }

      activeRequestId.current = requestId;
      setStatusMessage("تم إرسال طلبك");
      setState("sent");
      startAutoReturnTimer();
      requestUnsubscribe.current?.();
      requestUnsubscribe.current = subscribeToPatientRequest(
        requestId,
        (liveRequest) => {
          if (!mounted.current) {
            return;
          }

          if (!liveRequest) {
            stopAutoReturnTimer();
            setState("failure");
            setStatusMessage("تعذر العثور على الطلب بعد إرساله.");
            return;
          }

          setStatusMessage(getPatientStatusMessage(liveRequest));
          if (liveRequest.status === "new") {
            setState("sent");
            return;
          }
          if (liveRequest.status === "acknowledged") {
            setState("acknowledged");
            return;
          }

          setState("completed");
        },
        (error) => {
          if (!mounted.current) {
            return;
          }
          stopAutoReturnTimer();
          setState("failure");
          setStatusMessage(getFirebaseAuthErrorMessage(error));
        },
      );
    } catch (sendError) {
      if (!mounted.current) {
        return;
      }
      setState("failure");
      setStatusMessage(
        sendError instanceof RequestError && sendError.code === "no-caregiver"
          ? "يجب ربط أحد أفراد العائلة قبل إرسال الطلب"
          : getFirebaseAuthErrorMessage(sendError),
      );
    } finally {
      if (mounted.current) {
        sending.current = false;
      }
    }
  }

  if (state !== "idle") {
    return (
      <RequestStatusOverlay
        state={state}
        request={selectedRequest}
        message={statusMessage}
        onRetry={() => send(selectedRequest)}
        onBack={resetToHome}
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
