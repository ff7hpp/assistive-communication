import type { Metadata } from "next";
import { LiveCaregiverRequestsPage } from "@/components/caregiver/live-request-sections";

export const metadata: Metadata = {
  title: "الطلبات",
};

export default function RequestsPage() {
  return <LiveCaregiverRequestsPage />;
}
