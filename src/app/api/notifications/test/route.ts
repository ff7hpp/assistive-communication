import { handleTestNotification } from "@/lib/notifications/test-notification-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleTestNotification(request);
}
