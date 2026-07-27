import type { Metadata } from "next";
import { LiveCaregiverDashboard } from "@/components/caregiver/live-request-sections";

export const metadata: Metadata = {
  title: "الرئيسية",
};

export default function CaregiverDashboardPage() {
  return <LiveCaregiverDashboard />;
}
