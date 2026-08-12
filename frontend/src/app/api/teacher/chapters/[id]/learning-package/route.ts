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
  const body = (await request.json().catch(() => null)) as { force?: boolean } | null;
  const force = body?.force === true;

  const response = await fetch(
    `${getBackendBaseUrl()}/chapters/${id}/generate-learning-package${force ? "?force=true" : ""}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(payload, "Failed to generate learning package");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(payload);
}

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const response = await fetch(`${getBackendBaseUrl()}/chapters/${id}/learning-package-progress`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(payload, "Failed to load learning package progress");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(payload);
}
