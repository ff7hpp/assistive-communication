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
          onClick={() => setMessage("تم تحديث المعاينة على هذا الجهاز فقط.")}
        >
          سأساعد
        </Button>
        <ConfirmDialog
          triggerLabel="تمت المساعدة"
          title="تأكيد المساعدة"
          description="هذا تحديث محلي للمعاينة فقط، ولن يُرسل إلى أفراد العائلة."
          confirmLabel="تأكيد المساعدة"
          onConfirm={() => setMessage("تم تحديث المعاينة على هذا الجهاز فقط.")}
        />
      </div>
      <Toast message={message} visible={Boolean(message)} />
    </>
  );
}
