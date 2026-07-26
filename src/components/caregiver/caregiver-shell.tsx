import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shared/brand-mark";
import { MaterialIcon } from "@/components/ui/material-icon";

export type CaregiverDestination =
  | "dashboard"
  | "requests"
  | "patients"
  | "notifications"
  | "settings";

const destinations = [
  {
    id: "requests",
    href: "/caregiver/requests",
    label: "الطلبات",
    icon: "quick_reference",
  },
  {
    id: "patients",
    href: "/caregiver/patients",
    label: "المرضى",
    icon: "group",
  },
  {
    id: "notifications",
    href: "/caregiver/notifications",
    label: "الإشعارات",
    icon: "notifications",
  },
  {
    id: "settings",
    href: "/caregiver/settings",
    label: "الإعدادات",
    icon: "settings",
  },
] as const;

const desktopDestinations = [
  {
    id: "dashboard",
    href: "/caregiver/dashboard",
    label: "الرئيسية",
    icon: "home",
  },
  ...destinations.filter((destination) => destination.id !== "notifications"),
] as const;

function DestinationLink({
  destination,
  active,
}: {
  destination: (typeof destinations)[number] | (typeof desktopDestinations)[number];
  active: CaregiverDestination;
}) {
  const current = active === destination.id;

  return (
    <Link
      href={destination.href}
      aria-current={current ? "page" : undefined}
      className="flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3 font-bold text-muted transition hover:bg-surface-container hover:text-primary aria-[current=page]:bg-primary-fixed aria-[current=page]:text-primary"
    >
      <MaterialIcon name={destination.icon} className="text-2xl" />
      {destination.label}
    </Link>
  );
}

export function CaregiverBottomNavigation({
  active,
}: {
  active: CaregiverDestination;
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="تنقل مقدم الرعاية">
      {destinations.map((destination) => (
        <Link
          key={destination.id}
          href={destination.href}
          aria-current={active === destination.id ? "page" : undefined}
        >
          <MaterialIcon name={destination.icon} className="text-2xl" />
          <span>{destination.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function CaregiverShell({
  active,
  title,
  children,
}: {
  active: CaregiverDestination;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="caregiver-layout">
      <aside className="desktop-rail" aria-label="تنقل سطح المكتب">
        <BrandMark compact />
        <p className="mb-4 mt-1 text-sm text-muted">نظام إدارة الرعاية</p>
        <nav className="grid gap-2">
          {desktopDestinations.map((destination) => (
            <DestinationLink
              key={destination.id}
              destination={destination}
              active={active}
            />
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-white p-4 text-sm leading-6 text-muted">
          <MaterialIcon name="verified_user" className="mb-2 text-3xl text-primary" />
          <p className="font-bold text-foreground">وصال قريب دائماً</p>
          <p>البيئة مطمئنة ومستقرة.</p>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-outline-variant bg-white/95 px-4 backdrop-blur md:px-10">
        <div className="md:hidden">
          <BrandMark compact />
        </div>
        <h1 className="sr-only md:not-sr-only md:text-2xl md:font-bold">
          {title}
        </h1>
        <span className="grid size-11 place-items-center rounded-full bg-primary-fixed font-bold text-primary">
          م
        </span>
      </header>
      <main className="caregiver-main">{children}</main>
      <CaregiverBottomNavigation active={active} />
    </div>
  );
}
