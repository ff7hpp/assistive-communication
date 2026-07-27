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
  emptyDescription = "ستظهر العناصر الجديدة هنا عند توفرها.",
}: {
  state?: CollectionPreview;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (state === "loading") return <LoadingSkeleton />;
  if (state === "empty") {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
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

export function DevelopmentPreviewNotice() {
  return (
    <aside
      className="rounded-2xl border border-warning/30 bg-warning-container p-4 font-bold text-warning"
      role="status"
    >
      معاينة تطويرية ببيانات تجريبية على هذا الجهاز فقط.
    </aside>
  );
}
