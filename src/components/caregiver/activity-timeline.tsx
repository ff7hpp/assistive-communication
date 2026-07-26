import { MaterialIcon } from "@/components/ui/material-icon";
import type { ActivityItem } from "@/types";

export function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  return (
    <ol className="grid gap-0" aria-label="سجل الحالة">
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
          {index < items.length - 1 ? (
            <span className="absolute right-[15px] top-8 h-[calc(100%-18px)] w-px bg-outline-variant" />
          ) : null}
          <span
            className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full ${
              item.complete
                ? "bg-primary text-white"
                : "bg-surface-highest text-muted"
            }`}
          >
            <MaterialIcon
              name={item.complete ? "check" : "schedule"}
              className="text-lg"
            />
          </span>
          <div>
            <p className="font-bold">{item.label}</p>
            <p className="text-sm text-muted">{item.time}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
