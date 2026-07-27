import type { Metadata } from "next";
import { RequestList } from "@/components/caregiver/request-list";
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
      </header>
      <div className="mt-5">
        <CollectionState state={state} emptyTitle="لا توجد طلبات حالياً" />
      </div>
      {!hideList ? (
        <RequestList requests={careRequests} />
      ) : null}
    </CaregiverShell>
  );
}
