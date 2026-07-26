import { MaterialIcon } from "@/components/ui/material-icon";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 font-bold text-primary">
      <span
        className={`grid place-items-center rounded-xl bg-primary text-on-primary ${compact ? "size-10" : "size-14"}`}
      >
        <MaterialIcon
          name="diversity_1"
          className={compact ? "text-2xl" : "text-3xl"}
        />
      </span>
      <span className={compact ? "text-xl" : "text-3xl"}>وصال</span>
    </span>
  );
}
