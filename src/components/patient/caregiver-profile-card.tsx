import { ConnectionBadge } from "@/components/shared/badges";
import { MaterialIcon } from "@/components/ui/material-icon";
import type { Caregiver } from "@/types";

export function CaregiverProfileCard({
  caregiver,
}: {
  caregiver: Caregiver;
}) {
  return (
    <article className="soft-card flex flex-wrap items-center justify-between gap-5 p-6">
      <div className="flex items-center gap-4">
        <span className="grid size-16 place-items-center rounded-full bg-primary-fixed text-primary">
          <MaterialIcon name="person" className="text-4xl" />
        </span>
        <div>
          <h2 className="text-xl font-bold">{caregiver.name}</h2>
          <p className="mt-1 text-muted">{caregiver.relation}</p>
        </div>
      </div>
      <ConnectionBadge status={caregiver.connection} />
    </article>
  );
}
