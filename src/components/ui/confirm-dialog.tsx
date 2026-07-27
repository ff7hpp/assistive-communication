"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  triggerLabel,
  title,
  description,
  confirmLabel,
  disabled = false,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);

  function close() {
    dialogRef.current?.close();
  }

  async function confirm() {
    setSubmitting(true);

    try {
      await onConfirm();
      close();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button disabled={disabled} onClick={() => dialogRef.current?.showModal()}>
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        className="m-auto w-[min(90vw,420px)] rounded-3xl border border-outline-variant bg-white p-0 text-right text-foreground shadow-2xl backdrop:bg-inverse-surface/40"
        aria-labelledby="confirm-title"
      >
        <div className="p-6">
          <h2 id="confirm-title" className="text-2xl font-bold">
            {title}
          </h2>
          <p className="mt-3 leading-7 text-muted">{description}</p>
          <div className="mt-6 flex gap-3">
            <Button disabled={submitting} onClick={confirm}>
              {confirmLabel}
            </Button>
            <Button variant="secondary" disabled={submitting} onClick={close}>
              إلغاء
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
