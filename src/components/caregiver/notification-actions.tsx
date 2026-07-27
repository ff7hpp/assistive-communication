"use client";

import { useState } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/material-icon";

export function NotificationActions() {
  const [message, setMessage] = useState("");

  return (
    <div className="grid w-full gap-3">
      <button
        type="button"
        onClick={() =>
          setMessage(
            "تنبيهات التطبيق غير متاحة حالياً. ستتوفر في مرحلة لاحقة.",
          )
        }
        className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-on-primary"
      >
        <MaterialIcon name="notifications" />
        معرفة حالة التنبيهات
      </button>
      {message ? (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 font-bold text-primary">
          {message}
        </p>
      ) : null}
      <Link
        href="/caregiver/dashboard"
        className="flex min-h-14 items-center justify-center rounded-xl font-bold text-primary hover:bg-surface-container"
      >
        لاحقاً
      </Link>
    </div>
  );
}
