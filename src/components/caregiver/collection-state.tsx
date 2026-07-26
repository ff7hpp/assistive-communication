import { OfflineBanner } from "@/components/shared/banners";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/ui/feedback-states";

export type CollectionPreview = "loading" | "empty" | "error" | "offline";

export function CollectionState({
  state,
  emptyTitle = "لا توجد عناصر حالياً",
}: {
  state?: CollectionPreview;
  emptyTitle?: string;
}) {
  if (state === "loading") return <LoadingSkeleton />;
  if (state === "empty") {
    return (
      <EmptyState
        title={emptyTitle}
        description="ستظهر العناصر الجديدة هنا عند توفرها."
      />
    );
  }
  if (state === "error") {
    return (
      <ErrorState
        title="تعذر تحميل البيانات"
        description="حدث خطأ مؤقت. حاول فتح الصفحة مرة أخرى."
        actionHref="/caregiver/dashboard"
        actionLabel="العودة للرئيسية"
      />
    );
  }
  if (state === "offline") return <OfflineBanner />;

  return null;
}
