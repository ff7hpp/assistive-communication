"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { getFirebaseAuthErrorMessage } from "@/features/auth/firebase-errors";
import {
  acknowledgeRequest,
  completeRequest,
  RequestError,
} from "@/lib/requests/request-service";
import type { CareRequest } from "@/types";

const requestActionMessages: Record<string, string> = {
  "already-acknowledged": "سبق أن بدأ أحد أفراد العائلة بالمساعدة.",
  "already-completed": "تمت المساعدة بالفعل.",
  "invalid-transition": "لا يمكن تنفيذ هذه الخطوة على الطلب الحالي.",
};

export function RequestActions({ request }: { request: CareRequest }) {
  const { user, profile } = useAuth();
  const [message, setMessage] = useState("");
  const [pendingAction, setPendingAction] = useState<"acknowledge" | "complete" | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 2200);
    return () => window.clearTimeout(timer);
  }, [message]);

  async function runAction(action: "acknowledge" | "complete") {
    if (!user || profile?.role !== "caregiver") {
      setMessage("يجب تسجيل الدخول كمقدم رعاية.");
      return;
    }

    setPendingAction(action);

    try {
      if (action === "acknowledge") {
        await acknowledgeRequest(user.uid, request.id);
        setMessage("تم تسجيل أنك ستساعد.");
      } else {
        await completeRequest(user.uid, request.id);
        setMessage("تم تحديث الطلب إلى تمت المساعدة.");
      }
    } catch (actionError) {
      setMessage(
        actionError instanceof RequestError
          ? requestActionMessages[actionError.code] ??
              getFirebaseAuthErrorMessage(actionError)
          : getFirebaseAuthErrorMessage(actionError),
      );
    } finally {
      setPendingAction(null);
    }
  }

  const canAcknowledge = request.status === "new";
  const canComplete = request.status === "acknowledged";

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="secondary"
          fullWidth
          disabled={!canAcknowledge || pendingAction !== null}
          onClick={() => runAction("acknowledge")}
        >
          {pendingAction === "acknowledge" ? "جارٍ التحديث..." : "سأساعد"}
        </Button>
        <ConfirmDialog
          triggerLabel="تمت المساعدة"
          title="تأكيد المساعدة"
          description="سيتم تحديث حالة الطلب فوراً لدى المستخدم."
          confirmLabel="تأكيد المساعدة"
          disabled={!canComplete || pendingAction !== null}
          onConfirm={async () => runAction("complete")}
        />
      </div>
      <Toast message={message} visible={Boolean(message)} />
    </>
  );
}
