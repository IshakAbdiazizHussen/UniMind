import { extractBackendError } from "@/lib/backend-error";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { NextResponse } from "next/server";

export async function GET(_request: Request, context: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await context.params;
  const response = await fetch(`${getBackendBaseUrl()}/share/chapter/${encodeURIComponent(shareId)}`, {
    cache: "no-store"
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(payload, "Shared chapter workspace not found");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(payload);
}
