import type { Metadata } from "next";
import { PatientHome } from "@/components/patient/patient-home";
import type { PatientRequestState } from "@/components/patient/request-status-overlay";

export const metadata: Metadata = {
  title: "طلبات المستخدم",
};

const previews = new Set(["sending", "sent", "acknowledged", "completed", "failure"]);

export default async function PatientPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const { preview: requestedPreview } = await searchParams;
  const preview =
    process.env.NODE_ENV === "development" &&
    requestedPreview &&
    previews.has(requestedPreview)
      ? (requestedPreview as Exclude<PatientRequestState, "idle">)
      : undefined;

  return <PatientHome preview={preview} />;
}
