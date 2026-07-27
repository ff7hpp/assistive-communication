import type { Metadata } from "next";
import { LiveCaregiverRequestDetails } from "@/components/caregiver/live-request-details";

export const metadata: Metadata = {
  title: "تفاصيل الطلب",
};

export default async function RequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveCaregiverRequestDetails requestId={id} />;
}
