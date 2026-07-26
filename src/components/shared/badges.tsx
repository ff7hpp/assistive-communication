import { MaterialIcon } from "@/components/ui/material-icon";
import type { ConnectionStatus, RequestStatus } from "@/types";

const statusDetails: Record<
  RequestStatus,
  { label: string; icon: string; className: string }
> = {
  new: {
    label: "جديد",
    icon: "fiber_new",
    className: "bg-error-container text-error",
  },
  responding: {
    label: "قيد الاستجابة",
    icon: "pending_actions",
    className: "bg-warning-container text-warning",
  },
  completed: {
    label: "مكتمل",
    icon: "check_circle",
    className: "bg-success-container text-success",
  },
  failed: {
    label: "فشل الإرسال",
    icon: "error",
    className: "bg-error-container text-error",
  },
  queued: {
    label: "محفوظ دون اتصال",
    icon: "cloud_off",
    className: "bg-surface-highest text-muted",
  },
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  const details = statusDetails[status];

  return (
    <span
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${details.className}`}
    >
      <MaterialIcon name={details.icon} className="text-lg" />
      {details.label}
    </span>
  );
}

export function ConnectionBadge({
  status,
  compact = false,
}: {
  status: ConnectionStatus;
  compact?: boolean;
}) {
  const online = status === "online";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
        online
          ? "bg-success-container text-success"
          : "bg-error-container text-error"
      }`}
    >
      <MaterialIcon
        name={online ? "wifi" : "wifi_off"}
        className="text-lg"
      />
      {compact ? null : online ? "متصل" : "غير متصل"}
    </span>
  );
}
