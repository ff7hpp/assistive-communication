import { MaterialIcon } from "@/components/ui/material-icon";

interface DashboardMetricProps {
  icon: string;
  value: string;
  label: string;
  description: string;
  tone?: "primary" | "warning" | "success";
}

const tones = {
  primary: "bg-primary-fixed text-primary",
  warning: "bg-warning-container text-warning",
  success: "bg-success-container text-success",
};

export function DashboardMetric({
  icon,
  value,
  label,
  description,
  tone = "primary",
}: DashboardMetricProps) {
  return (
    <article className="soft-card flex min-h-40 flex-col justify-between gap-4 p-5">
      <span className={`grid size-12 place-items-center rounded-xl ${tones[tone]}`}>
        <MaterialIcon name={icon} className="text-3xl" />
      </span>
      <div>
        <p className="text-3xl font-bold">{value}</p>
        <h2 className="font-bold">{label}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
    </article>
  );
}
