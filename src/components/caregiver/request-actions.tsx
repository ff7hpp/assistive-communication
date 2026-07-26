"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";

export function RequestActions() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 2200);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => setMessage("تم تحديث الحالة إلى قيد الاستجابة")}
        >
          سأقوم بذلك
        </Button>
        <ConfirmDialog
          triggerLabel="تم التنفيذ"
          title="تأكيد اكتمال الطلب"
          description="سيظهر الطلب كمكتمل لجميع مقدمي الرعاية."
          confirmLabel="تأكيد الاكتمال"
          onConfirm={() => setMessage("تم تحديث الحالة إلى مكتمل")}
        />
      </div>
      <Toast message={message} visible={Boolean(message)} />
    </>
  );
}
