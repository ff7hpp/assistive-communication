import { z } from "zod";

const bearerTokenPattern = /^Bearer ([A-Za-z0-9._~-]{20,8192})$/;

export function readBearerToken(request: Request): string | null {
  const authorization = request.headers.get("authorization")?.trim() ?? "";
  return bearerTokenPattern.exec(authorization)?.[1] ?? null;
}

export async function readJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<T | null> {
  try {
    return schema.parse(await request.json());
  } catch {
    return null;
  }
}

export function arabicJson(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
