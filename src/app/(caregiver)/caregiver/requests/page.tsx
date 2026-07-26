import type { Metadata } from "next";
import { CaregiverRequestCard } from "@/components/caregiver/caregiver-request-card";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import {
  CollectionState,
  type CollectionPreview,
} from "@/components/caregiver/collection-state";
import { careRequests } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "الطلبات",
};

const states = new Set(["loading", "empty", "error", "offline"]);
const filters = ["الكل", "جديدة", "قيد الاستجابة", "مكتملة"];

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state: requestedState } = await searchParams;
  const state = states.has(requestedState ?? "")
    ? (requestedState as CollectionPreview)
    : undefined;
  const hideList = state === "loading" || state === "empty" || state === "error";

  return (
    <CaregiverShell active="requests" title="الطلبات">
      <header>
        <h2 className="text-3xl font-bold">الطلبات</h2>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="تصفية الطلبات">
          {filters.map((filter, index) => (
            <button
              key={filter}
              className={`min-h-11 shrink-0 rounded-full px-5 font-bold ${
                index === 0
                  ? "bg-primary text-on-primary"
                  : "border border-outline-variant bg-surface-container text-muted"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </header>
      <div className="mt-5">
        <CollectionState state={state} emptyTitle="لا توجد طلبات حالياً" />
      </div>
      {!hideList ? (
        <section className="mt-5 grid gap-4 lg:grid-cols-2">
          {careRequests.map((request) => (
            <CaregiverRequestCard key={request.id} request={request} />
          ))}
        </section>
      ) : null}
    </CaregiverShell>
  );
}
