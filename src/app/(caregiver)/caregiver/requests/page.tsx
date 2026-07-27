import type { Metadata } from "next";
import { RequestList } from "@/components/caregiver/request-list";
import {
  CaregiverShell,
} from "@/components/caregiver/caregiver-shell";
import {
  CollectionState,
  DevelopmentPreviewNotice,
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
  searchParams: Promise<{ preview?: string; state?: string }>;
}) {
  const { preview, state: requestedState } = await searchParams;
  const developmentPreview =
    process.env.NODE_ENV === "development" && preview === "development";
  const state = states.has(requestedState ?? "")
    ? (requestedState as CollectionPreview)
    : developmentPreview
      ? undefined
      : "empty";
  const showPreview = developmentPreview && !state;

  return (
    <CaregiverShell active="requests" title="الطلبات">
      <header>
        <h2 className="text-3xl font-bold">الطلبات</h2>
      </header>
      <div className="mt-5">
        <CollectionState
          state={state}
          emptyTitle="لا توجد طلبات جديدة"
          emptyDescription="ستظهر الطلبات هنا بعد ربط المستخدم."
        />
      </div>
      {showPreview ? (
        <>
          <div className="mt-5">
            <DevelopmentPreviewNotice />
          </div>
          <RequestList requests={careRequests} developmentPreview />
        </>
      ) : null}
    </CaregiverShell>
  );
}
