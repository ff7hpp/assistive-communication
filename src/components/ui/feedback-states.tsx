import Link from "next/link";
import { MaterialIcon } from "@/components/ui/material-icon";

interface FeedbackStateProps {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export function LoadingSkeleton({ label = "جارٍ التحميل" }: { label?: string }) {
  return (
    <div
      className="grid gap-4"
      aria-busy="true"
      aria-label={label}
      role="status"
    >
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-28 animate-pulse rounded-2xl border border-outline-variant/50 bg-surface-container"
        />
      ))}
    </div>
  );
}

function FeedbackState({
  icon,
  iconClassName,
  title,
  description,
  actionHref,
  actionLabel,
}: FeedbackStateProps & { icon: string; iconClassName: string }) {
  return (
    <section
      className="soft-card flex flex-col items-center gap-4 p-8 text-center"
      role="status"
    >
      <span
        className={`grid size-20 place-items-center rounded-full ${iconClassName}`}
      >
        <MaterialIcon name={icon} className="text-5xl" />
      </span>
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="mt-2 leading-7 text-muted">{description}</p>
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 py-3 font-bold text-on-primary"
        >
          {actionLabel}
        </Link>
      ) : null}
    </section>
  );
}

export function EmptyState(props: FeedbackStateProps) {
  return (
    <FeedbackState
      {...props}
      icon="inbox"
      iconClassName="bg-surface-container text-primary"
    />
  );
}

export function ErrorState(props: FeedbackStateProps) {
  return (
    <FeedbackState
      {...props}
      icon="error"
      iconClassName="bg-error-container text-error"
    />
  );
}

export function SuccessState(props: FeedbackStateProps) {
  return (
    <FeedbackState
      {...props}
      icon="check_circle"
      iconClassName="bg-success-container text-success"
    />
  );
}
