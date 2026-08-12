import { extractBackendError } from "@/lib/backend-error";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, context: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await context.params;
  const body = (await request.json().catch(() => null)) as { question?: string } | null;
  const question = body?.question?.trim() ?? "";
  if (!question) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const response = await fetch(`${getBackendBaseUrl()}/share/chapter/${encodeURIComponent(shareId)}/ask`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question }),
    cache: "no-store"
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(payload, "Failed to get answer");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(payload);
}
