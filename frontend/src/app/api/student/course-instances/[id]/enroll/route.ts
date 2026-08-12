import { getBackendBaseUrl } from "@/lib/backend-url";
import { extractBackendError } from "@/lib/backend-error";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Course instance id is required" }, { status: 400 });
  }

  const response = await fetch(`${getBackendBaseUrl()}/course-instances/${id}/enroll`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(body, "Failed to enroll in course");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(body);
}

