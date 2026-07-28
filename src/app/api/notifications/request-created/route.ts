import { handleRequestCreatedNotification } from "@/lib/notifications/request-notification-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleRequestCreatedNotification(request);
}
