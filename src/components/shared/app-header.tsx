import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shared/brand-mark";
import { MaterialIcon } from "@/components/ui/material-icon";

interface AppHeaderProps {
  title?: string;
  backHref?: string;
  action?: ReactNode;
}

export function AppHeader({ title, backHref, action }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant/70 bg-surface/95 px-4 py-3 backdrop-blur md:px-10">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="رجوع"
              className="grid size-12 shrink-0 place-items-center rounded-full text-primary hover:bg-surface-container"
            >
              <MaterialIcon name="arrow_forward" className="text-2xl" />
            </Link>
          ) : (
            <BrandMark compact />
          )}
          {title ? (
            <h1 className="truncate text-xl font-bold text-foreground md:text-2xl">
              {title}
            </h1>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}
