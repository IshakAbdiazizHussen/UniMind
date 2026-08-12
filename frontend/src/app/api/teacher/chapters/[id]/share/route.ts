import { extractBackendError } from "@/lib/backend-error";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { whatsappGroupInviteUrl?: string } | null;

  const response = await fetch(`${getBackendBaseUrl()}/chapters/${id}/share`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ whatsappGroupInviteUrl: body?.whatsappGroupInviteUrl?.trim() ?? "" }),
    cache: "no-store"
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(payload, "Failed to create share link");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(payload);
}
